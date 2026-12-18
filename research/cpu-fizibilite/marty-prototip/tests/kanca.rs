//! 0.6C.14B.3 bellek yazma kancası ve günlükle geri adım sınamaları.
//! Bağımsız denetim: her adımda tam 1 MiB kopya alınır (yalnız burada); kanca kayıtları
//! adım öncesi kopyaya sırayla uygulanınca adım sonrası kopyanın aynısı çıkmalı ve
//! her kaydın "eski" değeri o andaki baytla eşleşmeli. Baytlar elle çevrildi.

use marty_core::bus::MemWrite;
use marty_core::cpu_common::Cpu;
use marty_prototip::geri::{capture, Checkpoint};
use marty_prototip::kanca::{Journal, Limits, Outcome, Policy, RewindError};
use marty_prototip::ports::SharedPorts;
use marty_prototip::{Init, Machine};

const INIT: Init = Init {
    ds: 0x0200,
    ss: 0x2000,
    sp: 0x0100,
};

fn fresh(code: &[u8], init: Init, inputs: &[(u16, &[u8])]) -> (Machine, SharedPorts) {
    let p = SharedPorts::with_inputs(inputs);
    let mut m = Machine::new_8086();
    m.load(code, init);
    m.attach_ports(Box::new(p.clone()));
    (m, p)
}

/// Her adımın ham kanca kayıtları ve tam durum kopyaları.
struct Run {
    cps: Vec<Checkpoint>,
    writes: Vec<Vec<MemWrite>>,
}

/// İleri yürütür, kancayı 1 MiB karşılaştırmayla denetler, sonra
/// geri (her adıma, sondan başa) – ileri (her adım) – rastgele sıra geri ve sona ileri.
fn check(name: &str, code: &[u8], init: Init, inputs: &[(u16, &[u8])]) -> Run {
    let (mut m, p) = fresh(code, init, inputs);
    let mut j = Journal::start(&mut m, Limits::default());
    let mut cps = vec![capture(&mut m, &p)];
    let mut writes = Vec::new();
    loop {
        let before = cps.last().unwrap().mem.clone();
        match j.step(&mut m, &p) {
            Outcome::Stepped => {}
            Outcome::End => break,
            Outcome::HistoryFull => panic!("{name}: sınır"),
        }
        let w = j.last_writes(&mut m).to_vec();
        let after = capture(&mut m, &p);
        let mut sim = before;
        for (i, x) in w.iter().enumerate() {
            assert_eq!(sim[x.addr as usize], x.old, "{name}: {i}. kaydın eski değeri");
            sim[x.addr as usize] = x.new;
        }
        assert!(sim == after.mem, "{name}: adım {} kanca bir yazımı kaçırdı", cps.len());
        // Öz denetim: değer değiştiren son kayıt atlanırsa karşılaştırma farkı yakalamalı.
        if let Some(i) = w.iter().rposition(|x| x.old != x.new) {
            let mut miss = cps.last().unwrap().mem.clone();
            for x in w.iter().enumerate().filter(|(k, _)| *k != i).map(|(_, x)| x) {
                miss[x.addr as usize] = x.new;
            }
            assert!(miss != after.mem, "{name}: öz denetim kaçan yazımı yakalamadı");
        }
        // Sözcük aktarımları: iki bayt, aynı sıra, ardışık adres, çift başlangıç.
        let mut i = 0;
        while i < w.len() {
            if w[i].width == 2 {
                assert!(i + 1 < w.len(), "{name}: yarım sözcük");
                assert_eq!(w[i].seq, w[i + 1].seq);
                assert_eq!(w[i + 1].width, 2);
                assert_eq!(w[i].addr % 2, 0, "{name}: sözcük aktarımı çift adreste");
                assert_eq!(w[i + 1].addr, w[i].addr + 1);
                i += 2;
            } else {
                assert_eq!(w[i].width, 1);
                i += 1;
            }
        }
        for k in 1..w.len() {
            assert!(w[k].seq >= w[k - 1].seq, "{name}: sıra artmalı");
        }
        writes.push(w);
        cps.push(after);
    }
    let n = cps.len() - 1;
    assert!(n > 0 && n < 5000, "{name}: adım {n}");
    assert_eq!(j.pos(), n as u64);

    // Geri: sondan başa her adım.
    for k in (0..n).rev() {
        j.back(&mut m, &p).unwrap();
        assert_eq!(capture(&mut m, &p), cps[k], "{name}: geri {k}");
    }
    // İleri: baştan sona her adım (yeniden yürütme).
    for (k, want) in cps.iter().enumerate().skip(1) {
        assert_eq!(j.step(&mut m, &p), Outcome::Stepped);
        assert_eq!(&capture(&mut m, &p), want, "{name}: ileri {k}");
    }
    assert_eq!(j.step(&mut m, &p), Outcome::End);
    // Karışık sıra: her hedefe atla, karşılaştır, sona ilerle.
    for s in 0..=n {
        let k = (s * 7919) % (n + 1);
        j.rewind_to(&mut m, &p, k as u64).unwrap();
        assert_eq!(capture(&mut m, &p), cps[k], "{name}: atla {k}");
        j.run(&mut m, &p, usize::MAX);
        assert_eq!(capture(&mut m, &p), cps[n], "{name}: {k}'dan sona");
    }
    assert_eq!(j.rewind_to(&mut m, &p, n as u64 + 1), Err(RewindError::Future));
    println!(
        "{name}: {n} adım, kanca {} yazım ({} aynı değer), günlük {} bayt, yeniden yürütülen {}, temiz olmayan sınır {}",
        j.stats.hook_writes,
        j.stats.same_value_writes,
        j.bytes(),
        j.stats.reexecuted_steps,
        j.stats.unclean_boundaries
    );
    j.stop(&mut m);
    Run { cps, writes }
}

#[test]
fn ayni_adres_ayni_deger_bayt_sozcuk_tek_cift() {
    let code = [
        0xC6, 0x06, 0x10, 0x00, 0x11, //       MOV BYTE [0010h], 11h
        0xC6, 0x06, 0x10, 0x00, 0x22, //       MOV BYTE [0010h], 22h
        0xC6, 0x06, 0x10, 0x00, 0x22, //       MOV BYTE [0010h], 22h (aynı değer)
        0xC7, 0x06, 0x20, 0x00, 0x34, 0x12, // MOV WORD [0020h], 1234h (çift)
        0xC7, 0x06, 0x21, 0x00, 0xCD, 0xAB, // MOV WORD [0021h], 0ABCDh (tek)
        0xC7, 0x06, 0x21, 0x00, 0xCD, 0xAB, // aynı sözcük yeniden
        0xFF, 0x06, 0x21, 0x00, //             INC WORD [0021h]
        0xFE, 0x06, 0x10, 0x00, //             INC BYTE [0010h]
    ];
    let r = check("aynı adres/değer, bayt/sözcük, tek/çift", &code, INIT, &[]);
    let w = &r.writes;
    let d = 0x2000u32;
    assert_eq!(w[0].len(), 1);
    assert_eq!((w[0][0].addr, w[0][0].old, w[0][0].new, w[0][0].width), (d + 0x10, 0, 0x11, 1));
    assert_eq!((w[1][0].old, w[1][0].new), (0x11, 0x22));
    assert_eq!((w[2][0].old, w[2][0].new), (0x22, 0x22), "aynı değer de kaydedilir");
    // Çift adres sözcük: tek aktarım (genişlik 2).
    assert_eq!(w[3].len(), 2);
    assert!(w[3].iter().all(|x| x.width == 2));
    assert_eq!((w[3][0].addr, w[3][0].new, w[3][1].new), (d + 0x20, 0x34, 0x12));
    // Tek adres sözcük: 8086 iki bayt aktarımı yapar (genişlik 1, ayrı sıra).
    assert_eq!(w[4].len(), 2);
    assert!(w[4].iter().all(|x| x.width == 1));
    assert_ne!(w[4][0].seq, w[4][1].seq);
    assert_eq!((w[4][0].addr, w[4][1].addr), (d + 0x21, d + 0x22));
    // 0021h'nin eski değeri 12h (önceki sözcüğün yüksek baytı).
    assert_eq!(w[4][0].old, 0x12);
    assert!(w[5].iter().all(|x| x.old == x.new));
    let last = r.cps.last().unwrap();
    assert_eq!(&last.mem[0x2020..0x2023], &[0x34, 0xCE, 0xAB]);
    assert_eq!(last.mem[0x2010], 0x23);
}

#[test]
fn yirmi_bit_sarma() {
    // DS=FFFFh: FFFF:000F = FFFFFh, FFFF:0010 = 100000h → 00000h.
    let init = Init {
        ds: 0xFFFF,
        ss: 0x2000,
        sp: 0x0100,
    };
    let code = [
        0xC7, 0x06, 0x0F, 0x00, 0x78, 0x56, // MOV WORD [000Fh], 5678h  → FFFFF, 00000
        0xC7, 0x06, 0x10, 0x00, 0xBC, 0x9A, // MOV WORD [0010h], 9ABCh  → 00000, 00001
        0xC6, 0x06, 0x0F, 0x00, 0xEE, //       MOV BYTE [000Fh], EEh    → FFFFF
    ];
    let r = check("20 bit sarma", &code, init, &[]);
    let a: Vec<Vec<u32>> = r.writes.iter().map(|w| w.iter().map(|x| x.addr).collect()).collect();
    assert_eq!(a, vec![vec![0xF_FFFF, 0], vec![0, 1], vec![0xF_FFFF]]);
    assert!(r.writes[1].iter().all(|x| x.width == 2), "sarılmış çift adres sözcük");
    let last = r.cps.last().unwrap();
    assert_eq!((last.mem[0xF_FFFF], last.mem[0], last.mem[1]), (0xEE, 0xBC, 0x9A));
}

#[test]
fn push_pop_tek_cift_sp() {
    let code = [
        0xB8, 0x34, 0x12, // MOV AX, 1234h
        0x50, //             PUSH AX
        0x50, //             PUSH AX (aynı değer başka adrese)
        0x5B, //             POP BX
        0x0E, //             PUSH CS
        0x5A, //             POP DX
        0x59, //             POP CX
        0xBC, 0xFF, 0x00, // MOV SP, 00FFh (tek)
        0x50, //             PUSH AX → 00FDh, tek adres
        0x5E, //             POP SI
    ];
    let r = check("PUSH/POP", &code, INIT, &[]);
    let last = r.cps.last().unwrap();
    assert_eq!((last.regs.bx, last.regs.cx, last.regs.dx, last.regs.si), (0x1234, 0x1234, 0x0100, 0x1234));
    assert!(r.writes[1].iter().all(|x| x.width == 2));
    assert!(r.writes[8].iter().all(|x| x.width == 1), "tek SP: bayt aktarımları");
}

#[test]
fn ic_ice_call_ret() {
    let code = [
        0xE8, 0x05, 0x00, // 0000 CALL 0008
        0xBA, 0x01, 0x00, // 0003 MOV DX, 1
        0xEB, 0x08, //       0006 JMP 0010
        0xE8, 0x02, 0x00, // 0008 CALL 000D
        0x41, //             000B INC CX
        0xC3, //             000C RET
        0x43, //             000D INC BX
        0xC3, //             000E RET
        0x90, //             000F
        0x90, //             0010 NOP
    ];
    let r = check("iç içe CALL/RET", &code, INIT, &[]);
    let last = r.cps.last().unwrap();
    assert_eq!((last.regs.bx, last.regs.cx, last.regs.dx, last.regs.sp), (1, 1, 1, 0x0100));
}

#[test]
fn rep_movs_stos_df_ve_onek() {
    let code = [
        0xFC, //             CLD
        0xB0, 0xAA, //       MOV AL, AAh
        0x31, 0xFF, //       XOR DI, DI
        0xB9, 0x07, 0x00, // MOV CX, 7
        0xF3, 0xAA, //       REP STOSB          (DF=0)
        0xB8, 0x34, 0x12, // MOV AX, 1234h
        0xBF, 0x10, 0x00, // MOV DI, 0010h
        0xB9, 0x04, 0x00, // MOV CX, 4
        0xF3, 0xAB, //       REP STOSW          (DF=0, çift)
        0x31, 0xF6, //       XOR SI, SI
        0xBF, 0x40, 0x00, // MOV DI, 0040h
        0xB9, 0x05, 0x00, // MOV CX, 5
        0xF3, 0xA4, //       REP MOVSB          (DF=0)
        0xBE, 0x10, 0x00, // MOV SI, 0010h
        0xBF, 0x51, 0x00, // MOV DI, 0051h
        0xB9, 0x03, 0x00, // MOV CX, 3
        0xF3, 0xA5, //       REP MOVSW          (DF=0, tek hedef)
        0xFD, //             STD
        0xBE, 0x06, 0x00, // MOV SI, 0006h
        0xBF, 0x66, 0x00, // MOV DI, 0066h
        0xB9, 0x07, 0x00, // MOV CX, 7
        0xF3, 0xA4, //       REP MOVSB          (DF=1)
        0xBE, 0x16, 0x00, // MOV SI, 0016h
        0xBF, 0x80, 0x00, // MOV DI, 0080h
        0xB9, 0x04, 0x00, // MOV CX, 4
        0xF3, 0xA5, //       REP MOVSW          (DF=1)
        0xB0, 0x55, //       MOV AL, 55h
        0xBF, 0x9F, 0x00, // MOV DI, 009Fh
        0xB9, 0x05, 0x00, // MOV CX, 5
        0xF3, 0xAA, //       REP STOSB          (DF=1)
        0xB8, 0xEF, 0xBE, // MOV AX, 0BEEFh
        0xBF, 0xA0, 0x00, // MOV DI, 00A0h
        0xB9, 0x03, 0x00, // MOV CX, 3
        0xF3, 0xAB, //       REP STOSW          (DF=1)
        0xFC, //             CLD
        0xB8, 0x00, 0x03, // MOV AX, 0300h
        0x8E, 0xC0, //       MOV ES, AX
        0x31, 0xF6, //       XOR SI, SI
        0x31, 0xFF, //       XOR DI, DI
        0xB9, 0x04, 0x00, // MOV CX, 4
        0xF3, 0x2E, 0xA4, // REP CS: MOVSB      (kaynak kod segmenti)
        0x26, 0xC6, 0x06, 0x20, 0x00, 0x77, // MOV BYTE ES:[0020h], 77h
        0x36, 0xC7, 0x06, 0x00, 0x00, 0x99, 0x88, // MOV WORD SS:[0000h], 8899h
    ];
    let r = check("REP MOVS/STOS, DF, önekler", &code, INIT, &[]);
    let m = &r.cps.last().unwrap().mem;
    let d = 0x2000;
    assert_eq!(&m[d..d + 8], &[0xAA; 7].iter().chain(&[0]).copied().collect::<Vec<_>>()[..]);
    assert_eq!(&m[d + 0x10..d + 0x18], &[0x34, 0x12, 0x34, 0x12, 0x34, 0x12, 0x34, 0x12]);
    assert_eq!(&m[d + 0x40..d + 0x46], &[0xAA, 0xAA, 0xAA, 0xAA, 0xAA, 0]);
    assert_eq!(&m[d + 0x51..d + 0x57], &[0x34, 0x12, 0x34, 0x12, 0x34, 0x12]);
    // DF=1 MOVSB: SI 6..0 → DI 66h..60h.
    assert_eq!(&m[d + 0x60..d + 0x67], &[0xAA; 7]);
    // DF=1 MOVSW: SI 16h,14h,12h,10h → DI 80h,7Eh,7Ch,7Ah.
    assert_eq!(&m[d + 0x7A..d + 0x82], &[0x34, 0x12, 0x34, 0x12, 0x34, 0x12, 0x34, 0x12]);
    // DF=1 STOSB 9Fh..9Bh = 55h, ardından DF=1 STOSW A0h, 9Eh, 9Ch üzerine yazar.
    assert_eq!(m[d + 0x9B], 0x55);
    assert_eq!(&m[d + 0x9C..d + 0xA2], &[0xEF, 0xBE, 0xEF, 0xBE, 0xEF, 0xBE]);
    // ES=0300h: CS:0000.. kod baytları ES:0000'a, ES:[20h]=77h; SS:[0]=8899h.
    assert_eq!(&m[0x3000..0x3004], &code[..4]);
    assert_eq!(m[0x3020], 0x77);
    assert_eq!((m[0x20000], m[0x20001]), (0x99, 0x88));
    assert!(r.cps.iter().filter(|c| c.in_rep).count() > 20, "REP ortası durumlar");
}

#[test]
fn sanal_port_girdileri_geri_alinir() {
    let code = [
        0xE4, 0x60, //       IN AL, 60h
        0xE6, 0x61, //       OUT 61h, AL
        0xE4, 0x60, //       IN AL, 60h
        0xA2, 0x00, 0x00, // MOV [0000], AL
        0xE4, 0x60, //       IN AL, 60h (tanımsız → FFh)
        0xE6, 0x61, //       OUT 61h, AL
    ];
    let inputs: &[(u16, &[u8])] = &[(0x60, &[1, 2])];
    let r = check("sanal port", &code, INIT, inputs);
    assert_eq!(r.cps[0].ports.inputs[&0x60].len(), 2);
    assert_eq!(r.cps.last().unwrap().ports.events.len(), 5);
    assert_eq!(r.cps.last().unwrap().mem[0x2000], 2);
}

#[test]
fn kendini_degistiren_kod_temiz_olmayan_sinir() {
    // Sonraki komutun ivedi baytını değiştirir; ön getirme kuyruğu eski baytı tutabilir.
    let code = [
        0x2E, 0xC6, 0x06, 0x07, 0x00, 0x02, // MOV BYTE CS:[0007h], 2
        0xB0, 0x01, //                         MOV AL, 1 (bellekte artık MOV AL, 2)
        0x90,
    ];
    let r = check("kendini değiştiren kod", &code, INIT, &[]);
    println!(
        "kendini değiştiren kod: yürütmede AL = {} (1: kuyruktaki eski bayt, 2: yeni bayt)",
        r.cps[2].regs.ax & 0xFF
    );
    // Sınır 1 temiz değil: oraya dönüş 0'dan yeniden yürütmeyle yapılır (check sınadı).
    let (mut m, p) = fresh(&code, INIT, &[]);
    let mut j = Journal::start(&mut m, Limits::default());
    j.run(&mut m, &p, 100);
    assert!(j.stats.unclean_boundaries >= 1);
    j.rewind_to(&mut m, &p, 1).unwrap();
    assert_eq!(j.stats.reexecuted_steps, 1);
    assert_eq!(capture(&mut m, &p), r.cps[1]);
    j.run(&mut m, &p, 100);
    assert_eq!(capture(&mut m, &p), r.cps[3]);
    // Karşı örnek: 1. sınıra doğrudan (reset ile) dönmek kuyruğu siler, sonuç değişir.
    let (mut n, np) = fresh(&code, INIT, &[]);
    n.run(100);
    marty_prototip::geri::restore(&mut n, &np, &r.cps[1]);
    n.run(100);
    assert_eq!(r.cps[3].regs.ax & 0xFF, 1, "yürütmede kuyruktaki eski bayt");
    assert_eq!(n.r16(marty_core::cpu_common::Register16::AX) & 0xFF, 2, "doğrudan dönüş farklı");
}

/// Uzun döngü: CX kez [BX]'e yaz, BX++, AL++, PUSH/POP.
pub fn loop_code(n: u16) -> Vec<u8> {
    let [lo, hi] = n.to_le_bytes();
    vec![0xB9, lo, hi, 0x88, 0x07, 0x43, 0xFE, 0xC0, 0x50, 0x5A, 0xE2, 0xF7]
}

#[test]
fn kapasite_en_eskiyi_at() {
    let code = loop_code(200); // 1 + 6*200 = 1201 adım
    let (mut m, p) = fresh(&code, INIT, &[]);
    let mut cps = vec![capture(&mut m, &p)];
    while m.step() {
        cps.push(capture(&mut m, &p));
    }
    let n = cps.len() - 1;
    assert_eq!(n, 1201);
    let (mut m, p) = fresh(&code, INIT, &[]);
    let lim = Limits {
        max_mem_records: 300,
        max_steps: 100_000,
        policy: Policy::DropOldest,
    };
    let mut j = Journal::start(&mut m, lim);
    assert_eq!(j.run(&mut m, &p, usize::MAX), n);
    assert!(j.mem_records() <= 300 + 2);
    assert!(j.stats.dropped_steps > 0);
    let e = j.earliest().unwrap();
    assert!(e > 0);
    assert_eq!(
        j.rewind_to(&mut m, &p, e - 1),
        Err(RewindError::BeforeHistory { earliest: Some(e) })
    );
    assert_eq!(capture(&mut m, &p), cps[n], "başarısız geri sarma makineyi değiştirmez");
    j.rewind_to(&mut m, &p, e).unwrap();
    assert_eq!(capture(&mut m, &p), cps[e as usize]);
    j.run(&mut m, &p, usize::MAX);
    assert_eq!(capture(&mut m, &p), cps[n]);
    println!("en eskiyi at: {n} adım, saklanan {} adım, ilk dönülebilir {e}", j.steps_stored());
}

#[test]
fn kapasite_reddet() {
    let code = loop_code(50);
    let (mut m, p) = fresh(&code, INIT, &[]);
    let lim = Limits {
        max_mem_records: 1 << 20,
        max_steps: 40,
        policy: Policy::Refuse,
    };
    let mut j = Journal::start(&mut m, lim);
    assert_eq!(j.run(&mut m, &p, usize::MAX), 40);
    let at = capture(&mut m, &p);
    assert_eq!(j.step(&mut m, &p), Outcome::HistoryFull);
    assert_eq!(capture(&mut m, &p), at, "reddedilen adım makineyi değiştirmez");
    j.rewind_to(&mut m, &p, 0).unwrap();
    assert_eq!(j.run(&mut m, &p, usize::MAX), 40);
    assert_eq!(capture(&mut m, &p), at);
}

#[test]
fn kanca_kapaliyken_tahsis_yok() {
    let (mut m, p) = fresh(&loop_code(10), INIT, &[]);
    assert!(m.cpu.bus_mut().write_log_mut().is_none());
    m.run(1000);
    let j = Journal::start(&mut m, Limits::default());
    j.stop(&mut m);
    assert!(m.cpu.bus_mut().write_log_mut().is_none());
    let _ = p;
}
