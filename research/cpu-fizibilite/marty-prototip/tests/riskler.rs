//! 0.6C.14D.2 açık işlemci riskleri için sınırlı doğrulama: HLT, TF (tek adım), yazılım
//! kesmesi, kendini değiştiren kod ve komut ön okuma kuyruğu, ileri–geri–ileri tutarlılığı.
//! Programlar kısıtlı NASM katmanıyla çevrilir ve MartyPC'de 0000:1000h'den çalışır.
//! Yeni işlemci geliştirmesi değildir; gözlenen davranış Intel 8086 kılavuzuyla karşılaştırılır.
#![cfg(windows)]

use marty_core::cpu_common::{Cpu, Register16 as R};
use marty_prototip::geri::capture;
use marty_prototip::kanca::{Journal, Limits as KLimits, Outcome};
use marty_prototip::nasm::{self, Limits, Program};
use marty_prototip::ports::SharedPorts;
use marty_prototip::{Durum, Init, Machine};

fn derle(src: &str) -> Program {
    nasm::assemble(src, &Limits::default()).unwrap_or_else(|e| panic!("{e:?}\n{src}"))
}

fn makine(p: &Program) -> (Machine, SharedPorts) {
    let mut m = Machine::new_8086();
    m.load_seg(&p.bytes, Init { ds: 0, ss: 0, sp: 0xFFFE }, 0, p.org);
    let ports = SharedPorts::default();
    m.attach_ports(Box::new(ports.clone()));
    (m, ports)
}

fn w(m: &Machine, a: usize) -> u16 {
    m.mem(a) as u16 | (m.mem(a + 1) as u16) << 8
}

#[test]
fn hlt_davranisi() {
    // 0.6C.14D.3: HLT panic değil, açıklamalı durumdur. IF = 0 (MartyPC CpuHaltedError) ve
    // IF = 1 (MartyPC sessiz bekleme) ikisi de sınanır.
    for (sti, kesme) in [("", false), ("sti\n", true)] {
        let p = derle(&format!("org 1000h\n{sti}mov ax, 1\nhlt\nmov ax, 2\n"));
        let hlt_ip = 0x1000 + sti.len() as u16 / 4 + 3; // sti 1 bayt, mov ax 3 bayt
        let (mut m, ports) = makine(&p);
        let mut j = Journal::start(&mut m, KLimits::default());
        let mut n = 0;
        while matches!(j.step(&mut m, &ports), Outcome::Stepped) {
            n += 1;
            assert!(n < 10);
        }
        assert_eq!(m.durum(), Durum::Durdu { kesmeler_acik: kesme });
        assert_eq!(m.cpu_ip(), hlt_ip + 1, "IP HLT'nin arkasında");
        assert_eq!(m.r16(R::AX), 1, "HLT'den sonraki komut yürütülmedi");
        assert!(!m.step() && m.r16(R::AX) == 1, "durmuşken adım komut yürütmez");
        println!("HLT (IF={}): {n} adım, durum: {}", kesme as u8, m.durum().aciklama());
        // Geri adım: HLT'den önceki duruma dönülür, tekrar ilerleyince yine durur.
        j.rewind_to(&mut m, &ports, n as u64 - 1).unwrap();
        assert_eq!(m.durum(), Durum::Hazir);
        assert_eq!(m.cpu_ip(), hlt_ip);
        assert!(matches!(j.step(&mut m, &ports), Outcome::Stepped));
        assert_eq!(m.durum(), Durum::Durdu { kesmeler_acik: kesme });
        // Durmuş duruma doğrudan geri dönüş (son adım) da durmuş olarak gelir.
        j.rewind_to(&mut m, &ports, 0).unwrap();
        while matches!(j.step(&mut m, &ports), Outcome::Stepped) {}
        assert_eq!(m.durum(), Durum::Durdu { kesmeler_acik: kesme });
        j.stop(&mut m);
        // Sıfırlama: yeniden yükleme durumu temizler.
        m.load_seg(&p.bytes, Init { ds: 0, ss: 0, sp: 0xFFFE }, 0, p.org);
        assert_eq!(m.durum(), Durum::Hazir);
        assert_eq!(m.cpu_ip(), 0x1000);
        m.run(10);
        assert_eq!(m.durum(), Durum::Durdu { kesmeler_acik: kesme });
    }
}

#[test]
fn tek_adim_tf() {
    // Tip 1 kesme yordamı her tetiklenişte sayacı artırır. TF, POPF ile açılıp kapatılır.
    let p = derle(
        "org 1000h
        jmp basla
tek:    inc word [0300h]
        iret
basla:  mov word [4], tek
        mov word [6], 0
        pushf
        pop ax
        or ax, 0100h
        push ax
        popf
        nop
        inc bx
        inc bx
        pushf
        pop ax
        and ax, 0FEFFh
        push ax
        popf
        nop
        mov cx, [0300h]
",
    );
    let (mut m, _) = makine(&p);
    let n = m.run(200);
    let sayac = w(&m, 0x300);
    println!("TF: {n} adım, tip 1 kesme sayısı {sayac}, BX {:04X}", m.r16(R::BX));
    assert_eq!(m.r16(R::BX), 2, "tek adım kesmesi programı bozmamalı");
    assert_eq!(m.r16(R::CX), sayac);
    // Intel 8086 kılavuzu: TF'yi kuran komuttan sonraki her komuttan sonra tip 1 kesmesi;
    // kesme yordamı TF = 0 ile çalışır. TF = 1 iken yürütülen komutlar: nop, inc, inc, pushf,
    // pop, and, push, popf (8 komut). TF'yi temizleyen POPF'tan sonra kesme olup olmadığı
    // komut başında TF'ye bakılmasına bağlıdır; gözlenen değer raporlanır.
    assert!((7..=8).contains(&sayac), "beklenmeyen tip 1 kesme sayısı {sayac}");
}

#[test]
fn yazilim_kesmesi_cercevesi() {
    let p = derle(
        "org 1000h
        jmp basla
yordam: mov bp, sp
        mov ax, [bp]
        mov bx, [bp+2]
        mov cx, [bp+4]
        pushf
        pop dx
        iret
basla:  mov word [21h*4], yordam
        mov word [21h*4+2], 0
        sti
        stc
        int 21h
donus:  nop
",
    );
    let (mut m, _) = makine(&p);
    m.run(100);
    let donus = p.etiket("donus").unwrap();
    println!(
        "INT 21h: yığındaki IP {:04X} (beklenen {donus:04X}), CS {:04X}, FLAGS {:04X}, yordamdaki FLAGS {:04X}, son FLAGS {:04X}",
        m.r16(R::AX),
        m.r16(R::BX),
        m.r16(R::CX),
        m.r16(R::DX),
        m.cpu.get_flags()
    );
    assert_eq!(m.r16(R::AX), donus, "dönüş adresi INT'ten sonraki komut");
    assert_eq!(m.r16(R::BX), 0, "CS");
    assert_eq!(m.r16(R::CX) & 0x0201, 0x0201, "itilen bayraklarda IF ve CF");
    assert_eq!(m.r16(R::DX) & 0x0300, 0, "yordamda IF ve TF temiz");
    assert_eq!(m.cpu.get_flags() & 0x0201, 0x0201, "IRET bayrakları geri yükler");
    assert_eq!(m.r16(R::SP), 0xFFFE);
}

/// Kendini değiştiren kod: hemen sonraki komutun işleneni ve 16 bayt ilerideki komutun işleneni
/// değiştirilir. 8086'nın 6 baytlık ön okuma kuyruğu nedeniyle yakın değişiklik görülmez
/// (kuyruktaki eski bayt yürütülür), uzak değişiklik görülür (8086/8088 ayırt etme yöntemi).
const SMC: &str = "org 1000h
        mov byte [cs:yakin+1], 22h
yakin:  mov al, 11h
        mov byte [cs:uzak+1], 33h
        nop
        nop
        nop
        nop
        nop
        nop
        nop
        nop
uzak:   mov bl, 11h
";

#[test]
fn kendini_degistiren_kod_ve_kuyruk() {
    let p = derle(SMC);
    let (mut m, _) = makine(&p);
    m.run(100);
    println!("SMC: AL {:02X} (yakın), BL {:02X} (uzak); bellekte {:02X} / {:02X}", m.r16(R::AX) as u8, m.r16(R::BX) as u8, m.mem(p.etiket("yakin").unwrap() as usize + 1), m.mem(p.etiket("uzak").unwrap() as usize + 1));
    assert_eq!(m.mem(p.etiket("yakin").unwrap() as usize + 1), 0x22, "bellek değişti");
    assert_eq!(m.r16(R::AX) as u8, 0x11, "yakın değişiklik kuyruktaki eski baytla yürütülmeli");
    assert_eq!(m.r16(R::BX) as u8, 0x33, "uzak değişiklik görülmeli");
}

/// İleri–geri–ileri: her adımın durumu kaydedilir; birkaç noktaya geri dönülüp yeniden
/// ilerlenir, her adımda durum (yazmaçlar, bellek, port) ilk geçişle aynı olmalı.
fn ileri_geri_ileri(ad: &str, src: &str) {
    let p = derle(src);
    let (mut m, ports) = makine(&p);
    let mut j = Journal::start(&mut m, KLimits::default());
    let mut cps = vec![capture(&mut m, &ports)];
    loop {
        match j.step(&mut m, &ports) {
            Outcome::Stepped => cps.push(capture(&mut m, &ports)),
            Outcome::End => break,
            Outcome::HistoryFull => panic!("{ad}: sınır"),
        }
        assert!(cps.len() < 500, "{ad}: bitmedi");
    }
    let n = cps.len() - 1;
    for hedef in [0, 1, n / 3, n / 2, n - 1] {
        j.rewind_to(&mut m, &ports, hedef as u64).unwrap();
        assert!(capture(&mut m, &ports) == cps[hedef], "{ad}: {hedef}. adıma geri dönüş farklı");
        for (k, cp) in cps.iter().enumerate().skip(hedef + 1) {
            assert!(matches!(j.step(&mut m, &ports), Outcome::Stepped), "{ad}: {k}");
            assert!(capture(&mut m, &ports) == *cp, "{ad}: {hedef}'dan ileri, {k}. adım farklı");
        }
    }
    println!("{ad}: {n} adım, 5 geri dönüş noktası, ileri–geri–ileri aynı");
}

#[test]
fn ileri_geri_ileri_riskli_programlar() {
    ileri_geri_ileri("kendini değiştiren kod", SMC);
    ileri_geri_ileri(
        "yazılım kesmesi",
        "org 1000h
        jmp basla
yordam: inc word [0300h]
        iret
basla:  mov word [80h], yordam
        mov word [82h], 0
        mov cx, 3
d:      int 20h
        loop d
",
    );
    ileri_geri_ileri(
        "rep movsb ve port",
        "org 1000h
        mov si, 0300h
        mov di, 0310h
        mov cx, 6
        rep movsb
        in al, 40h
        out 41h, al
",
    );
}
