//! Örnek sınamalar. Makine kodu baytları elle çevrildi (NASM bu aşamada yok);
//! her baytın karşılığı yorumda. Beklenen değerler `reference` modülünden ya da
//! elle hesaplanmış sabitlerden gelir, MartyPC'den alınmaz.

use marty_core::cpu_common::{Register16 as R, Register8 as R8};
use marty_prototip::{flag::*, reference as refm, Init, Machine, CODE_SEG};

fn arith(f: u16) -> u16 {
    f & ARITH
}

const INIT: Init = Init {
    ds: 0x0200,
    ss: 0x2000,
    sp: 0x0100,
};

#[test]
fn ornek_program_tek_adim_ip_ve_bayraklar() {
    // MOV AX,10 ; MOV BX,5 ; ADD AX,BX ; SUB AX,3 ; INC AX ; DEC AX
    let code = [
        0xB8, 0x0A, 0x00, // MOV AX, 000Ah
        0xBB, 0x05, 0x00, // MOV BX, 0005h
        0x01, 0xD8, //       ADD AX, BX    (01 /r, modrm 11 011 000)
        0x83, 0xE8, 0x03, // SUB AX, 3     (83 /5 ib)
        0x40, //             INC AX
        0x48, //             DEC AX
    ];
    let mut m = Machine::new_8086();
    m.load(&code, INIT);
    assert_eq!(m.r16(R::CS), CODE_SEG);
    assert_eq!(m.cpu_ip(), 0);
    let f0 = arith(m.cpu_flags());

    // Beklenen akış: (AX, BX, IP, aritmetik bayraklar)
    let (r_add, f_add) = refm::add16(10, 5);
    let (r_sub, f_sub) = refm::sub16(r_add, 3);
    let (r_inc, f_inc) = refm::inc16(r_sub, f_sub);
    let (r_dec, f_dec) = refm::dec16(r_inc, f_inc);
    let expected = [
        (10, 0, 3, f0),
        (10, 5, 6, f0),
        (r_add, 5, 8, f_add),
        (r_sub, 5, 11, f_sub),
        (r_inc, 5, 12, f_inc),
        (r_dec, 5, 13, f_dec),
    ];
    assert_eq!((r_add, r_sub, r_inc, r_dec), (15, 12, 13, 12));
    for (i, (ax, bx, ip, fl)) in expected.into_iter().enumerate() {
        assert!(m.step(), "komut {i} yürütülemedi");
        assert_eq!(m.r16(R::AX), ax, "komut {i} AX");
        assert_eq!(m.r16(R::BX), bx, "komut {i} BX");
        assert_eq!(m.cpu_ip(), ip, "komut {i} IP");
        assert_eq!(arith(m.cpu_flags()), fl, "komut {i} bayraklar");
    }
    // Program sonu: bir sonraki adım ProgramEnd.
    assert!(!m.step());
    assert_eq!(m.snapshot().instructions, 6);
}

#[test]
fn ah_al_iliskisi() {
    let code = [
        0xB8, 0x34, 0x12, // MOV AX, 1234h
        0xB0, 0xFF, //       MOV AL, 0FFh
        0xB4, 0x00, //       MOV AH, 0
    ];
    let mut m = Machine::new_8086();
    m.load(&code, INIT);
    m.step();
    assert_eq!((m.r8(R8::AH), m.r8(R8::AL)), (0x12, 0x34));
    m.step();
    assert_eq!(m.r16(R::AX), 0x12FF);
    m.step();
    assert_eq!(m.r16(R::AX), 0x00FF);
}

#[test]
fn tasma_16_bit_ve_cf_of_farki() {
    let code = [
        0xB8, 0xFF, 0xFF, // MOV AX, 0FFFFh
        0x05, 0x01, 0x00, // ADD AX, 1      (işaretsiz taşma: CF=1, OF=0)
        0xB8, 0xFF, 0x7F, // MOV AX, 7FFFh
        0x05, 0x01, 0x00, // ADD AX, 1      (işaretli taşma: CF=0, OF=1)
        0xB8, 0x00, 0x00, // MOV AX, 0
        0x2D, 0x01, 0x00, // SUB AX, 1      (ödünç: CF=1, OF=0)
    ];
    let mut m = Machine::new_8086();
    m.load(&code, INIT);
    m.run(2);
    let (r, f) = refm::add16(0xFFFF, 1);
    assert_eq!((r, f & (CF | OF | ZF)), (0, CF | ZF));
    assert_eq!((m.r16(R::AX), arith(m.cpu_flags())), (r, f));
    m.run(2);
    let (r, f) = refm::add16(0x7FFF, 1);
    assert_eq!((r, f & (CF | OF | SF)), (0x8000, OF | SF));
    assert_eq!((m.r16(R::AX), arith(m.cpu_flags())), (r, f));
    m.run(2);
    let (r, f) = refm::sub16(0, 1);
    assert_eq!((r, f & (CF | OF)), (0xFFFF, CF));
    assert_eq!((m.r16(R::AX), arith(m.cpu_flags())), (r, f));
}

#[test]
fn push_pop_ve_bellek() {
    let code = [
        0xB8, 0xEF, 0xBE, // MOV AX, 0BEEFh
        0x50, //             PUSH AX
        0x5B, //             POP BX
    ];
    let mut m = Machine::new_8086();
    m.load(&code, INIT);
    m.run(2);
    assert_eq!(m.r16(R::SP), 0x00FE);
    let top = refm::linear(0x2000, 0x00FE);
    assert_eq!(
        (m.mem(top), m.mem(top + 1)),
        (0xEF, 0xBE),
        "küçük uçlu (little endian) yazım"
    );
    m.run(1);
    assert_eq!((m.r16(R::BX), m.r16(R::SP)), (0xBEEF, 0x0100));
}

#[test]
fn push_sp_ozgun_8086() {
    // Intel: 8086/8088 PUSH SP azaltılmış değeri (SP-2) yazar; 80286 ve sonrası eski değeri.
    let code = [0x54, 0x58]; // PUSH SP ; POP AX
    let mut m = Machine::new_8086();
    m.load(&code, INIT);
    m.run(2);
    assert_eq!(m.r16(R::AX), 0x00FE);
    assert_eq!(m.r16(R::SP), 0x0100);
}

#[test]
fn segment_ofset_ve_20_bit_sarma() {
    let code = [
        0xC6, 0x06, 0x10, 0x00, 0xAA, // MOV BYTE [0010h], 0AAh   DS=1234h → 12350h
        0xB8, 0xFF, 0xFF, //             MOV AX, 0FFFFh
        0x8E, 0xD8, //                   MOV DS, AX
        0xC6, 0x06, 0x10, 0x00, 0x55, // MOV BYTE [0010h], 55h    FFFF:0010 → 00000h
        0xA0, 0x20, 0x00, //             MOV AL, [0020h]          FFFF:0020 → 00010h
    ];
    let mut m = Machine::new_8086();
    m.load(&code, Init { ds: 0x1234, ..INIT });
    m.cpu_poke(0x00010, 0x77);
    m.run(1);
    assert_eq!(refm::linear(0x1234, 0x0010), 0x12350);
    assert_eq!(m.mem(0x12350), 0xAA);
    m.run(3);
    assert_eq!(refm::linear(0xFFFF, 0x0010), 0x00000);
    assert_eq!(
        m.mem(0x00000),
        0x55,
        "FFFF:0010 1 MiB'de sararak 00000h olmalı"
    );
    assert_eq!(
        m.mem(0xFFFF0 + 0x10 - 0x10),
        0,
        "sarma yerine 100000h üstüne yazılmadı"
    );
    m.run(1);
    assert_eq!(m.r8(R8::AL), 0x77, "FFFF:0020 → 00010h");
}

#[test]
fn port_olaylari_gozlenir() {
    let code = [
        0xB0, 0x42, // MOV AL, 42h
        0xE6, 0x40, // OUT 40h, AL
        0xE4, 0x41, // IN AL, 41h
    ];
    let mut m = Machine::new_8086();
    m.load(&code, INIT);
    m.run(3);
    let stats = m.io_stats_text();
    println!("io_stats:\n{stats}");
    println!("IN değeri: {:02X}", m.r8(R8::AL));
    // Aygıtsız veri yolu: okuma açık veri yolu (open bus) değeri verir.
    assert_eq!(m.r8(R8::AL), 0xFF);
    assert!(
        stats.contains("40") && stats.contains("41"),
        "port özeti iki portu da içermeli"
    );
}

#[test]
fn durdurma_sifirlama_ve_tekrar() {
    let code = [
        0xB8, 0x0A, 0x00, 0xBB, 0x05, 0x00, 0x01, 0xD8, 0x83, 0xE8, 0x03, 0x40, 0x48,
    ];
    let run_all = |m: &mut Machine| {
        m.load(&code, INIT);
        m.run(100);
        m.snapshot()
    };
    let mut a = Machine::new_8086();
    let mut b = Machine::new_8086();
    let sa = run_all(&mut a);
    let sb = run_all(&mut b);
    assert_eq!(sa, sb, "aynı başlangıç, aynı sonuç");

    // Sonsuz döngü: JMP $ (EB FE). Sınırda biz durdururuz.
    let mut c = Machine::new_8086();
    c.load(&[0xEB, 0xFE], INIT);
    assert_eq!(c.run(10_000), 10_000);
    assert_eq!(c.cpu_ip(), 0);

    // Sıfırla ve aynı makinede yeniden çalıştır.
    let again = run_all(&mut c);
    let mut x = sa.clone();
    let mut y = again.clone();
    println!(
        "komut sayacı: ilk {} · sıfırlamadan sonra {}",
        sa.instructions, again.instructions
    );
    x.instructions = 0;
    y.instructions = 0;
    assert_eq!(x, y, "sıfırlamadan sonra aynı yazmaçlar");
    drop(a);
    drop(b);
    drop(c);
}
