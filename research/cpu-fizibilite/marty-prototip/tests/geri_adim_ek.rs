//! 0.6C.14B.2 ek geri adım sınamaları. Her senaryo için:
//! (1) baştan yeniden yürütme, (2) kayıttan geri yazma ve ileri, (3) fark günlüğüyle geri sarma.
//! Baytlar elle çevrildi.

use std::time::Instant;

use marty_prototip::geri::{capture, restore, Checkpoint};
use marty_prototip::gunluk::Journal;
use marty_prototip::ports::SharedPorts;
use marty_prototip::{Init, Machine};

fn fresh(code: &[u8], init: Init, inputs: &[(u16, &[u8])]) -> (Machine, SharedPorts) {
    let p = SharedPorts::with_inputs(inputs);
    let mut m = Machine::new_8086();
    m.load(code, init);
    m.attach_ports(Box::new(p.clone()));
    (m, p)
}

/// Üç yolu da sınar; adım sayısını döndürür.
fn check(name: &str, code: &[u8], init: Init, inputs: &[(u16, &[u8])]) -> Vec<Checkpoint> {
    let (mut m, p) = fresh(code, init, inputs);
    let mut cps = vec![capture(&mut m, &p)];
    while m.step() {
        cps.push(capture(&mut m, &p));
    }
    let n = cps.len() - 1;
    assert!(n > 0 && n < 1000, "{name}: adım {n}");
    // (1) yeniden yürütme
    for (k, want) in cps.iter().enumerate() {
        let (mut r, rp) = fresh(code, init, inputs);
        r.run(k);
        assert_eq!(&capture(&mut r, &rp), want, "{name}: yeniden yürütme {k}");
    }
    // (2) geri yazma ve ileri
    let (mut g, gp) = fresh(code, init, inputs);
    g.run(10_000);
    for k in (0..=n).rev() {
        restore(&mut g, &gp, &cps[k]);
        g.run(10_000);
        assert_eq!(capture(&mut g, &gp), cps[n], "{name}: {k}. adımdan ileri");
    }
    // (3) fark günlüğü
    let (mut j, jp) = fresh(code, init, inputs);
    let t = Instant::now();
    let mut journal = Journal::start(&mut j, &jp);
    while journal.step(&mut j, &jp) {}
    let dt = t.elapsed();
    for (k, want) in cps.iter().enumerate() {
        let mut s = journal.state_at(k);
        let mut w = want.clone();
        // REP ortasında kayıt IP'si REP başına çekiliyor; ikisi aynı kuralla kaydedilir.
        s.regs.instructions = 0;
        w.regs.instructions = 0;
        assert_eq!(s, w, "{name}: günlük {k}");
    }
    journal.rewind(&mut j, &jp, 0);
    j.run(10_000);
    assert_eq!(
        capture(&mut j, &jp),
        cps[n],
        "{name}: günlükle başa sarıp ileri"
    );
    println!(
        "{name}: {n} adım, günlükte {} bayt bellek farkı, günlüklü ileri {:?} ({:?}/adım)",
        journal.diff_bytes(),
        dt,
        dt / n as u32
    );
    cps
}

const INIT: Init = Init {
    ds: 0x0200,
    ss: 0x2000,
    sp: 0x0100,
};

#[test]
fn rep_ve_segment_oneki() {
    // ES:SI kaynaklı REP MOVSB (F3 26 A4): kaynak DS değil ES (0300h) segmentinden okunur.
    let code = [
        0xB8, 0x00, 0x03, // MOV AX, 0300h
        0x8E, 0xC0, //       MOV ES, AX
        0x26, 0xC6, 0x06, 0x10, 0x00, 0x11, // MOV BYTE ES:[0010h], 11h
        0x26, 0xC6, 0x06, 0x11, 0x00, 0x22, // MOV BYTE ES:[0011h], 22h
        0x26, 0xC6, 0x06, 0x12, 0x00, 0x33, // MOV BYTE ES:[0012h], 33h
        0xBE, 0x10, 0x00, // MOV SI, 0010h
        0xBF, 0x40, 0x00, // MOV DI, 0040h
        0xB9, 0x03, 0x00, // MOV CX, 3
        0xFC, //             CLD
        0xF3, 0x26, 0xA4, // REP ES: MOVSB   (ES:SI → ES:DI)
    ];
    let cps = check("REP + segment öneki", &code, INIT, &[]);
    let last = cps.last().unwrap();
    let es = 0x3000usize;
    assert_eq!(
        &last.mem[es + 0x40..es + 0x43],
        &[0x11, 0x22, 0x33],
        "ES kaynağından kopya"
    );
    assert_eq!(
        &last.mem[0x2000 + 0x40..0x2000 + 0x43],
        &[0, 0, 0],
        "DS:0040h'ye yazılmadı"
    );
    assert!(
        cps.iter().filter(|c| c.in_rep).count() >= 2,
        "REP ortası kayıtları sınandı"
    );
}

#[test]
fn ayni_adrese_art_arda_yazma() {
    let code = [
        0xB0, 0x01, 0xA2, 0x10, 0x00, // MOV AL,1 ; MOV [0010h],AL
        0xB0, 0x02, 0xA2, 0x10, 0x00, // MOV AL,2 ; MOV [0010h],AL
        0xFE, 0x06, 0x10, 0x00, //       INC BYTE [0010h]
        0xFE, 0x06, 0x10, 0x00, //       INC BYTE [0010h]
        0xC7, 0x06, 0x10, 0x00, 0xCD, 0xAB, // MOV WORD [0010h], 0ABCDh
    ];
    let cps = check("aynı adrese art arda yazma", &code, INIT, &[]);
    let vals: Vec<u8> = cps.iter().map(|c| c.mem[0x2010]).collect();
    assert_eq!(vals, vec![0, 0, 1, 1, 2, 3, 4, 0xCD]);
}

#[test]
fn ic_ice_call_ret() {
    // 0: CALL a ; 3: MOV DX,1 ; 6: JMP son ; a(8): CALL b ; INC CX ; RET ; b: INC BX ; RET ; son:
    let code = [
        0xE8, 0x05, 0x00, // 0000 CALL 0008
        0xBA, 0x01, 0x00, // 0003 MOV DX, 1
        0xEB, 0x08, //       0006 JMP 0010
        0xE8, 0x02, 0x00, // 0008 CALL 000D
        0x41, //             000B INC CX
        0xC3, //             000C RET
        0x43, //             000D INC BX
        0xC3, //             000E RET
        0x90, //             000F NOP (atlanır)
        0x90, //             0010 NOP
    ];
    let cps = check("iç içe CALL/RET", &code, INIT, &[]);
    let last = cps.last().unwrap();
    assert_eq!(
        (last.regs.bx, last.regs.cx, last.regs.dx, last.regs.sp),
        (1, 1, 1, 0x0100)
    );
    let deepest = cps.iter().map(|c| c.regs.sp).min().unwrap();
    assert_eq!(deepest, 0x00FC, "iki dönüş adresi yığında");
}

#[test]
fn sanal_port_girdilerinin_yeniden_yurutulmesi() {
    // Üç IN ile toplam ve her ara toplamı OUT ile dışarı ver.
    let code = [
        0x31, 0xDB, //       XOR BX, BX
        0xB9, 0x03, 0x00, // MOV CX, 3
        0xE4, 0x40, //       oku: IN AL, 40h
        0x00, 0xC3, //       ADD BL, AL
        0x88, 0xD8, //       MOV AL, BL
        0xE6, 0x41, //       OUT 41h, AL
        0xE2, 0xF6, //       LOOP oku
    ];
    let inputs: &[(u16, &[u8])] = &[(0x40, &[5, 7, 9])];
    let cps = check("sanal port girdileri", &code, INIT, inputs);
    let last = cps.last().unwrap();
    assert_eq!(last.regs.bx & 0xFF, 21);
    assert!(last.ports.inputs[&0x40].is_empty());
    // Ortadan geri dönünce kalan kuyruk da geri gelir.
    let mid = cps
        .iter()
        .find(|c| c.ports.inputs[&0x40].len() == 2)
        .unwrap();
    assert_eq!(
        mid.ports.inputs[&0x40].iter().copied().collect::<Vec<_>>(),
        vec![7, 9]
    );
}
