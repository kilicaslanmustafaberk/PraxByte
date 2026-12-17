//! İleri–geri–ileri denemesi. İki yol: (1) baştan deterministik yeniden yürütme,
//! (2) görünür durumu geri yazma. Baytlar elle çevrildi.

use std::time::Instant;

use marty_prototip::geri::{capture, changed, restore, Checkpoint};
use marty_prototip::ports::SharedPorts;
use marty_prototip::{Init, Machine};

const INIT: Init = Init {
    ds: 0x0200,
    ss: 0x2000,
    sp: 0x0100,
};
const CODE: [u8; 35] = [
    0xB8, 0x34, 0x12, // MOV AX, 1234h
    0x50, //             PUSH AX
    0xE4, 0x40, //       IN AL, 40h
    0xA2, 0x10, 0x00, // MOV [0010h], AL
    0xE6, 0x41, //       OUT 41h, AL
    0x05, 0xFF, 0xFF, // ADD AX, 0FFFFh
    0xBE, 0x10, 0x00, // MOV SI, 0010h
    0xBF, 0x20, 0x00, // MOV DI, 0020h
    0xB9, 0x04, 0x00, // MOV CX, 4
    0xFC, //             CLD
    0xF3, 0xA4, //       REP MOVSB
    0x5B, //             POP BX
    0xE4, 0x40, //       IN AL, 40h
    0xFE, 0x06, 0x20, 0x00, // INC BYTE [0020h]
    0x90, 0x90, //       NOP NOP
];

fn fresh() -> (Machine, SharedPorts) {
    let p = SharedPorts::with_inputs(&[(0x40, &[0x5A, 0x77])]);
    let mut m = Machine::new_8086();
    m.load(&CODE, INIT);
    m.attach_ports(Box::new(p.clone()));
    (m, p)
}

/// İleri yürütme ve her adımdan sonra kayıt. cps[0] başlangıç.
fn forward_all() -> Vec<Checkpoint> {
    let (mut m, p) = fresh();
    let mut cps = vec![capture(&mut m, &p)];
    while m.step() {
        cps.push(capture(&mut m, &p));
    }
    cps
}

#[test]
fn ileri_yurutme_beklenen_sonuc() {
    let cps = forward_all();
    let last = cps.last().unwrap();
    println!("adım sayısı: {}", cps.len() - 1);
    let rep: Vec<_> = cps
        .iter()
        .enumerate()
        .filter(|(_, c)| c.in_rep)
        .map(|(i, c)| (i, c.regs.ip, c.regs.cx))
        .collect();
    println!("REP ortası (adım, IP, CX): {rep:?}");
    assert_eq!(last.regs.bx, 0x1234, "yığından geri alınan");
    assert_eq!(last.regs.sp, 0x0100);
    assert_eq!(last.regs.ax & 0xFF, 0x77);
    let ds = 0x2000usize; // DS=0200h → 02000h
    assert_eq!(&last.mem[ds + 0x10..ds + 0x11], &[0x5A]);
    assert_eq!(
        last.mem[ds + 0x20],
        0x5B,
        "REP ile kopyalanıp INC edilen bayt"
    );
    assert_eq!(last.ports.events.len(), 3);
    // Bellek değişiklik günlüğü: yalnız yığın, 0010h ve 0020h–0023h değişmeli.
    let diff = changed(&cps[0], last);
    let addrs: Vec<usize> = diff.iter().map(|d| d.0).collect();
    println!("değişen adresler: {addrs:X?}");
    assert!(addrs
        .iter()
        .all(|a| (0x20000..0x20100).contains(a) || (ds..ds + 0x30).contains(a)));
}

#[test]
fn geri_yeniden_yurutme_ile() {
    let cps = forward_all();
    let n = cps.len() - 1;
    for k in 0..=n {
        let (mut m, p) = fresh();
        m.run(k);
        assert_eq!(
            capture(&mut m, &p),
            cps[k],
            "yeniden yürütme {k}. adımda farklı"
        );
        m.run(1000);
        assert_eq!(
            capture(&mut m, &p),
            cps[n],
            "{k}. adımdan ileri gidince son durum farklı"
        );
    }
}

#[test]
fn geri_durumu_geri_yazarak() {
    let cps = forward_all();
    let n = cps.len() - 1;
    let (mut m, p) = fresh();
    m.run(1000);
    let mut rep_note = Vec::new();
    for k in (0..=n).rev() {
        let t = Instant::now();
        restore(&mut m, &p, &cps[k]);
        let dt = t.elapsed();
        let back = capture(&mut m, &p);
        // REP ortasında in_rep bayrağı geri yazılamaz (reset temizler); bunun dışında eşit olmalı.
        let mut want = cps[k].clone();
        if want.in_rep {
            rep_note.push((k, want.regs.ip, want.regs.cx));
            want.in_rep = false;
        }
        assert_eq!(back, want, "{k}. adıma geri yazım farklı");
        let steps = m.run(1000);
        assert_eq!(
            capture(&mut m, &p),
            cps[n],
            "{k}. adımdan ileri gidince son durum farklı"
        );
        if k == n / 2 {
            println!("geri yazma süresi (1 MiB dahil): {dt:?}, ileri {steps} adım");
        }
    }
    println!("REP ortasından geri yazılan adımlar (adım, IP, CX): {rep_note:?}");
}
