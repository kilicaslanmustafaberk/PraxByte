//! 0.6C.14C kısıtlı NASM sınamaları. NASM 3.02 gerekir: nasm\hazirla-nasm.ps1.
//! Bilinen kodlamalar Intel 8086 Family User's Manual, Tablo 4-12 ile elle çözüldü.

use std::sync::atomic::AtomicBool;
use std::time::Duration;

use marty_core::cpu_common::Register16 as R;
use marty_prototip::geri::capture;
use marty_prototip::kanca::{Journal, Limits as KLimits};
use marty_prototip::nasm::{self, Derleyici, Failure, Kind, Limits, Origin, Program};
use marty_prototip::ports::SharedPorts;
use marty_prototip::{flag, reference::linear, Init, Machine, CODE_SEG};

fn asm(src: &str) -> Result<Program, Failure> {
    nasm::assemble(src, &Limits::default())
}

fn ok(src: &str) -> Program {
    match asm(src) {
        Ok(p) => p,
        Err(e) => panic!("derlenmedi: {e:?}\n{src}"),
    }
}

/// Satır numarası ve özgün ileti/kodla birlikte tek tanı bekler.
fn err_at(src: &str) -> (usize, Origin, String, String) {
    match asm(src) {
        Ok(_) => panic!("reddedilmeliydi: {src}"),
        Err(Failure::Reddedildi(d)) | Err(Failure::Hatalar(d)) => {
            let x = &d[0];
            (x.satir, x.kaynak.clone(), x.mesaj.clone(), x.ozgun.clone())
        }
        Err(e) => panic!("beklenmeyen sonuç {e:?}: {src}"),
    }
}

const INIT: Init = Init {
    ds: CODE_SEG, // etiketler kod segmentine göre: DS = CS
    ss: 0x2000,
    sp: 0x0100,
};

fn run(p: &Program, limit: usize) -> Machine {
    let mut m = Machine::new_8086();
    m.load_at(&p.bytes, INIT, p.org);
    m.run(limit);
    m
}

#[test]
fn bilinen_makine_kodlari() {
    let cases: &[(&str, &[u8])] = &[
        ("mov ax, 1234h", &[0xB8, 0x34, 0x12]),
        ("MOV AX, 1234H", &[0xB8, 0x34, 0x12]),
        ("mov al, 5", &[0xB0, 0x05]),
        ("add ax, bx", &[0x01, 0xD8]),
        ("push ax", &[0x50]),
        ("pop bx", &[0x5B]),
        ("mov [bx+si+2], al", &[0x88, 0x40, 0x02]),
        ("mov word [1234h], 5678h", &[0xC7, 0x06, 0x34, 0x12, 0x78, 0x56]),
        ("int 21h", &[0xCD, 0x21]),
        ("ret", &[0xC3]),
        ("mov al, [es:di]", &[0x26, 0x8A, 0x05]),
        ("rep movsb", &[0xF3, 0xA4]),
        ("inc byte [si]", &[0xFE, 0x04]),
        ("xchg ax, cx", &[0x91]),
        ("in al, 60h", &[0xE4, 0x60]),
        ("out dx, al", &[0xEE]),
        ("lea si, [bp+di-4]", &[0x8D, 0x73, 0xFC]),
        ("shl ax, 1", &[0xD1, 0xE0]),
        ("shl ax, cl", &[0xD3, 0xE0]),
        ("jmp short $", &[0xEB, 0xFE]),
        ("db 1, 2, 'AB'", &[1, 2, 0x41, 0x42]),
        ("dw 1234h, 0", &[0x34, 0x12, 0, 0]),
        ("times 3 nop", &[0x90, 0x90, 0x90]),
        ("mov ax, 0b1010", &[0xB8, 0x0A, 0x00]),
        ("mov ax, 0x00ff", &[0xB8, 0xFF, 0x00]),
    ];
    for (src, want) in cases {
        let p = ok(src);
        assert_eq!(&p.bytes[..], *want, "{src}");
        assert_eq!(p.satirlar.len(), 1, "{src}");
        assert_eq!(p.baytlar(&p.satirlar[0]), *want, "{src}: satır eşlemesi");
    }
}

#[test]
fn sekiz_bin_seksen_alti_sonrasi_reddedilir() {
    // NASM CPU 8086 kısıtının yakaladıkları (özgün ileti korunur).
    for src in ["push 1", "shl ax, 2", "imul ax, bx, 3", "push word 5", "rol bx, 4"] {
        let (l, o, tr, en) = err_at(src);
        assert_eq!((l, o), (1, Origin::Nasm), "{src}");
        assert!(en.contains("no instruction for this cpu level"), "{src}: {en}");
        assert!(tr.contains("8086"), "{tr}");
    }
    // Ön denetimin yakaladıkları (NASM çalışmaz).
    for src in [
        "pusha", "popa", "enter 4, 0", "leave", "movzx ax, bl", "mov eax, 1", "mov ax, fs",
        "bound ax, [bx]", "jmp far [bx]", "mov dword [bx], 1", "insb", "cpuid", "syscall",
    ] {
        let (l, o, _, _) = err_at(src);
        assert_eq!((l, o), (1, Origin::Denetim), "{src}");
    }
}

#[test]
fn dosya_onislemci_ve_yonerge_reddi() {
    let tmp = std::env::temp_dir().join("praxbyte-gizli.txt");
    std::fs::write(&tmp, "GIZLI").unwrap();
    let p = tmp.to_string_lossy().replace('\\', "/");
    let srcs = [
        format!("%include \"{p}\""),
        format!("incbin \"{p}\""),
        format!("INCBIN '{p}'"),
        format!("veri: incbin \"{p}\""),
        format!("times 2 incbin \"{p}\""),
        "%define A 1".into(),
        "%macro m 0".into(),
        "%!PATH".into(),
        "[map all c:/x.map]".into(),
        "[list -]".into(),
        "section .data".into(),
        "segment kod".into(),
        "bits 32".into(),
        "cpu 386".into(),
        "use32".into(),
        "global basla".into(),
        "extern x".into(),
        "db `kaçış\\n`".into(),
        "mov ax, $eax".into(),
        "mov ax, 1 % 2".into(),
        "mov ax, __?NASM_VERSION_ID?__".into(),
        "mov ax, 1 \\".into(),
        "align 16".into(),
        "mov ax, seg x".into(),
        "nop { }".into(),
    ];
    for s in &srcs {
        let (l, o, tr, code) = err_at(s);
        assert_eq!((l, o.clone()), (1, Origin::Denetim), "{s}: {tr} {code}");
    }
    // İkinci katman: NASM'e doğrudan `-a` ile verilen %include dosyayı okumaz (sınama ortamı
    // dışında NASM'e ham kaynak hiç gitmez). Burada yalnız denetimden geçemediği gösterildi.
    std::fs::remove_file(tmp).ok();
}

#[test]
fn ortam_degiskeni_nasm_secenegi_aktaramaz() {
    // NASMENV, NASM'e komut satırı seçeneği ekler. Temizlenmeseydi uyarı hataya dönerdi.
    std::env::set_var("NASMENV", "-Werror");
    let p = asm("db 300");
    std::env::remove_var("NASMENV");
    let p = p.expect("NASMENV aktarılmamalı");
    assert_eq!(p.bytes, vec![0x2C]);
    assert!(!p.uyarilar.is_empty(), "taşma uyarısı korunur");
    assert_eq!(p.uyarilar[0].satir, 1);
}

#[test]
fn hata_turleri_ve_satir_eslemesi() {
    let cases: &[(&str, usize, Origin, &str)] = &[
        ("nop\nmov ax,", 2, Origin::Nasm, ""),
        ("nop\n\njmp yok", 3, Origin::Nasm, "not defined"),
        ("a: nop\na: nop", 2, Origin::Nasm, "redefined"),
        ("mov ax, eax", 1, Origin::Denetim, "DENETIM:SOZCUK:eax"),
        ("; yorum\nmov ax, [ax]", 2, Origin::Nasm, ""),
        ("mov ax, [bx+bp]", 1, Origin::Nasm, ""),
        ("mov ax, bl", 1, Origin::Nasm, "invalid combination"),
        ("mov [bx], 1", 1, Origin::Denetim, "DENETIM:BOYUT_BELIRSIZ"),
        ("inc [si]", 1, Origin::Denetim, "DENETIM:BOYUT_BELIRSIZ"),
        ("shl [bx], cl", 1, Origin::Denetim, "DENETIM:BOYUT_BELIRSIZ"),
        ("x dw 0\nadd [x], 5", 2, Origin::Denetim, "DENETIM:BOYUT_BELIRSIZ"),
        ("mov byte ptr [si], 7", 1, Origin::Denetim, "DENETIM:SOZCUK:ptr"),
        ("movw %bx, %ax", 1, Origin::Denetim, "DENETIM:ONISLEMCI"),
        ("mov al, 'ş'", 1, Origin::Denetim, "DENETIM:ASCII"),
        ("dongu: jmp dongu\nmov:", 2, Origin::Denetim, "DENETIM:ETIKET_AD"),
        ("k1 dw 1, 7300, 1", 1, Origin::Denetim, "DENETIM:SOZCUK:k1"),
        ("nop\nk7: nop", 2, Origin::Denetim, "DENETIM:ETIKET_AD"),
        ("a16: nop", 1, Origin::Denetim, "DENETIM:ETIKET_AD"),
        ("call o32", 1, Origin::Denetim, "DENETIM:SOZCUK:o32"),
        ("mov ax, 'a", 1, Origin::Denetim, "DENETIM:TIRNAK"),
        ("times 100000 db 0", 1, Origin::Denetim, "DENETIM:TEKRAR"),
        ("resb 1+1", 1, Origin::Denetim, "DENETIM:TEKRAR"),
        ("org 100h\nnop\norg 200h", 3, Origin::Denetim, "DENETIM:ORG"),
        ("x equ", 1, Origin::Nasm, ""),
        ("jmp short uzak\ntimes 200 nop\nuzak: nop", 1, Origin::Nasm, "out of range"),
    ];
    for (src, line, origin, frag) in cases {
        let (l, o, tr, en) = err_at(src);
        assert_eq!((l, &o), (*line, origin), "{src}: {tr} [{en}]");
        assert!(en.contains(frag), "{src}: özgün `{en}` içinde `{frag}` yok");
        assert!(!tr.is_empty());
    }
    // Birden çok hata ayrı satırlarıyla gelir.
    match asm("mov ax, bl\nnop\nmov ax, [ax]") {
        Err(Failure::Hatalar(d)) => {
            let lines: Vec<usize> = d.iter().map(|x| x.satir).collect();
            assert_eq!(lines, vec![1, 3]);
        }
        e => panic!("{e:?}"),
    }
}

#[test]
fn turkce_yorum_bos_ve_buyuk_kaynak() {
    let p = ok("; Türkçe yorum: ğüşıöç ĞÜŞİÖÇ\nmov ax, 1 ; açıklama ş\n\n\t; sekme\r\n");
    assert_eq!(p.bytes, vec![0xB8, 1, 0]);
    assert_eq!(p.satirlar[0].satir, 2);
    let e = ok("");
    assert!(e.bytes.is_empty() && e.satirlar.is_empty());
    let e = ok("\n\n; yalnız yorum\n");
    assert!(e.bytes.is_empty());
    // Büyük: 4000 satır, 12 000 bayt.
    let big: String = (0..4000).map(|i| format!("e{i}: add ax, {i}\n")).collect();
    let p = ok(&big);
    assert_eq!(p.satirlar.len(), 4000);
    assert_eq!(p.etiket("e3999"), Some(p.satirlar[3999].adres));
    // Sınırın üstü: satır sayısı ve çıktı boyutu.
    let too_many: String = "nop\n".repeat(6000);
    assert!(matches!(asm(&too_many), Err(Failure::Reddedildi(_))));
    let wide: String = "times 4096 db 0\n".repeat(17);
    assert!(matches!(asm(&wide), Err(Failure::Sinir(_))), "64 KiB üstü çıktı");
}

#[test]
fn zaman_asimi_iptal_ve_bellek_siniri() {
    let root = std::env::temp_dir().join(format!("praxbyte-nasm-sinama-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&root);
    std::fs::create_dir(&root).unwrap();
    let base = Limits {
        temp_root: Some(root.clone()),
        ..Default::default()
    };
    let src = "mov ax, 1\n".repeat(2000);
    let lim = Limits {
        timeout: Duration::ZERO,
        ..base.clone()
    };
    let r = nasm::assemble(&src, &lim);
    assert!(matches!(r, Err(Failure::ZamanAsimi)), "{:?}", r.map(|p| p.bytes.len()));
    let cancel = AtomicBool::new(true);
    assert!(matches!(
        nasm::assemble_cancel(&src, &base, &cancel),
        Err(Failure::Iptal)
    ));
    let lim = Limits {
        memory: 1 << 20,
        ..base.clone()
    };
    match nasm::assemble(&src, &lim) {
        Err(Failure::Sinir(_)) | Err(Failure::Sistem(_)) => {}
        r => panic!("1 MiB sınırında beklenmeyen sonuç: {:?}", r.map(|p| p.bytes.len())),
    }
    // Sınırlardan sonra normal derleme sürer; hiçbir iş klasörü kalmaz.
    assert_eq!(nasm::assemble("nop", &base).unwrap().bytes, vec![0x90]);
    assert!(nasm::assemble("mov ax, bl", &base).is_err());
    let left = std::fs::read_dir(&root).unwrap().count();
    std::fs::remove_dir(&root).unwrap();
    assert_eq!(left, 0, "geçici klasörler temizlenmeli");
}

#[test]
fn ardisik_derleme_eski_ciktiyi_calistirmaz() {
    let mut d = Derleyici::default();
    let a = d.derle("mov ax, 1").unwrap().bytes.clone();
    assert!(d.calistirilabilir().is_some());
    assert!(d.derle("mov ax, eax").is_err());
    assert!(d.calistirilabilir().is_none(), "başarısız denetimden sonra eski program yok");
    assert!(d.derle("mov ax, bl").is_err());
    assert!(d.calistirilabilir().is_none(), "NASM hatasından sonra eski program yok");
    let b = d.derle("mov ax, 2").unwrap().bytes.clone();
    assert_ne!(a, b);
    assert_eq!(d.calistirilabilir().unwrap().bytes, b);
    for i in 0..20 {
        let src = format!("mov ax, {i}");
        assert_eq!(d.derle(&src).unwrap().bytes, vec![0xB8, i as u8, 0]);
    }
}

const ORNEK: &str = "\
; Toplama örneği: dizi elemanlarını topla
        org 100h
basla:  mov si, dizi        ; kaynak
        mov cx, 5
        xor ax, ax

dongu:  add al, [si]
        adc ah, 0
        inc si
        loop dongu
        mov [toplam], ax
        call ikile
        jmp son
ikile:  shl word [toplam], 1
        ret
dizi    db 10, 20, 30, 40, 0FFh   ; aynı satırda beş bayt
toplam  dw 0
son:    nop
";

#[test]
fn kaynak_satiri_eslemesi_ve_calistirma() {
    let p = ok(ORNEK);
    if std::env::var("NASM_DOK").is_ok() {
        for l in &p.satirlar {
            eprintln!("{l:?} {:02X?}", p.baytlar(l));
        }
    }
    assert_eq!(p.org, 0x100);
    let kinds: Vec<(usize, Kind)> = p.satirlar.iter().map(|l| (l.satir, l.tur)).collect();
    let want = vec![
        (3, Kind::Komut),
        (4, Kind::Komut),
        (5, Kind::Komut),
        (7, Kind::Komut),
        (8, Kind::Komut),
        (9, Kind::Komut),
        (10, Kind::Komut),
        (11, Kind::Komut),
        (12, Kind::Komut),
        (13, Kind::Komut),
        (14, Kind::Komut),
        (15, Kind::Komut),
        (16, Kind::Veri),
        (17, Kind::Veri),
        (18, Kind::Komut),
    ];
    assert_eq!(kinds, want, "boş satır, yorum ve 2. satır (ORG) eşlenmez");
    // Adresler bitişik ve baytlar çıktının tamamını kaplar.
    let mut a = p.org;
    for l in &p.satirlar {
        assert_eq!(l.adres, a, "{}. satır", l.satir);
        a += l.uzunluk;
    }
    assert_eq!(a as usize, p.org as usize + p.bytes.len());
    let dizi = p.satirlar.iter().find(|l| l.satir == 16).unwrap();
    assert_eq!(p.baytlar(dizi), &[10, 20, 30, 40, 0xFF]);
    assert_eq!(p.etiket("dizi"), Some(dizi.adres));
    assert_eq!(p.etiket("basla"), Some(0x100));
    assert_eq!(p.baytlar(&p.satirlar[0]), &[0xBE, dizi.adres as u8, (dizi.adres >> 8) as u8]);

    // MartyPC'de adım adım: her adımdan önce CS:IP bir komut satırına düşer.
    let mut m = Machine::new_8086();
    m.load_at(&p.bytes, INIT, p.org);
    let mut visited = Vec::new();
    loop {
        let cs = m.r16(R::CS);
        let ip = m.cpu_ip();
        assert_eq!(cs, CODE_SEG);
        if ip as usize == p.org as usize + p.bytes.len() {
            break; // program sonu
        }
        let l = p.satir_ip(ip).unwrap_or_else(|| panic!("IP {ip:04X} satıra eşlenmedi"));
        visited.push(l.satir);
        assert!(m.step());
    }
    let mut want = vec![3, 4, 5];
    for _ in 0..5 {
        want.extend([7, 8, 9, 10]);
    }
    want.extend([11, 12, 14, 15, 13, 18]);
    assert_eq!(visited, want, "çalışan satır sırası");
    // Sonuç: 10+20+30+40+255 = 355 = 0163h; ikiye katlanır: 02C6h.
    let toplam = p.etiket("toplam").unwrap();
    let base = linear(CODE_SEG, 0);
    let mem = |o: u16| m.mem(base + o as usize);
    assert_eq!((mem(toplam), mem(toplam + 1)), (0xC6, 0x02));
    assert_eq!(m.r16(R::AX), 0x0163);
    assert_eq!(m.r16(R::CX), 0);
    assert_eq!(m.r16(R::SI), dizi.adres + 5);
    assert_eq!(m.r16(R::SP), 0x0100, "CALL/RET yığını dengeli");
    assert_eq!(m.cpu_ip(), p.org + p.bytes.len() as u16);
    // Son değiştiren SHL: 0163h<<1 = 02C6h; CF=0, OF=0, SF=0, ZF=0.
    assert_eq!(m.cpu_flags() & (flag::CF | flag::ZF | flag::SF | flag::OF), 0);
}

#[test]
fn yigin_ic_ice_call_segment_ve_dizi_komutlari() {
    let src = "\
        mov ax, 0300h
        mov es, ax          ; ES: ayrı segment
        mov ax, 1111h
        push ax
        mov ax, 2222h
        push ax
        call a
        pop bx
        pop cx
        mov si, metin
        xor di, di
        mov cx, 4
        cld
        rep movsb           ; DS:SI -> ES:DI
        mov byte [es:10h], 7Fh
        mov al, [es:1]
        jmp bitti
a:      call b
        inc dx
        ret
b:      mov dx, 10h
        ret
metin   db 'ABCD'
bitti:  nop
";
    let p = ok(src);
    let m = run(&p, 1000);
    assert_eq!(m.r16(R::BX), 0x2222);
    assert_eq!(m.r16(R::CX), 0);
    assert_eq!(m.r16(R::DX), 0x11);
    assert_eq!(m.r16(R::SP), 0x0100);
    assert_eq!(m.r8(marty_core::cpu_common::Register8::AL), b'B');
    let es = 0x3000;
    assert_eq!(
        (0..4).map(|i| m.mem(es + i)).collect::<Vec<_>>(),
        b"ABCD".to_vec()
    );
    assert_eq!(m.mem(es + 0x10), 0x7F);
    // CX önce 1111h'ydi, sonra REP için 4 → 0; yığında 1111h kaldı mı: SP dengeli.
}

#[test]
fn bayraklar_ve_isaretli_karsilastirma() {
    let src = "\
        mov al, 7Fh
        add al, 1           ; OF=1, SF=1
        mov bl, al
        mov ax, 5
        cmp ax, 7
        jl kucuk
        mov dx, 1
        jmp son
kucuk:  mov dx, 2
son:    sub ax, 5           ; ZF=1
";
    let p = ok(src);
    let m = run(&p, 100);
    assert_eq!(m.r16(R::BX) & 0xFF, 0x80);
    assert_eq!(m.r16(R::DX), 2);
    assert_eq!(m.r16(R::AX), 0);
    assert_ne!(m.cpu_flags() & flag::ZF, 0);
    assert_eq!(m.cpu_flags() & flag::CF, 0);
}

#[test]
fn geri_adim_ve_sanal_port_nasm_programiyla() {
    let src = "\
        xor bx, bx
        mov cx, 3
oku:    in al, 40h
        add bl, al
        mov [toplam], bl
        push bx
        pop dx
        mov al, bl
        out 41h, al
        loop oku
        jmp son
toplam  db 0
son:    nop
";
    let p = ok(src);
    let inputs: &[(u16, &[u8])] = &[(0x40, &[5, 7, 9])];
    let fresh = || {
        let sp = SharedPorts::with_inputs(inputs);
        let mut m = Machine::new_8086();
        m.load_at(&p.bytes, INIT, p.org);
        m.attach_ports(Box::new(sp.clone()));
        (m, sp)
    };
    let (mut m, sp) = fresh();
    let mut cps = vec![capture(&mut m, &sp)];
    while m.step() {
        cps.push(capture(&mut m, &sp));
    }
    let n = cps.len() - 1;
    assert_eq!(m.r16(R::BX) & 0xFF, 21);
    let (mut m, sp) = fresh();
    let mut j = Journal::start(&mut m, KLimits::default());
    assert_eq!(j.run(&mut m, &sp, usize::MAX), n);
    for k in (0..n).rev() {
        j.back(&mut m, &sp).unwrap();
        assert_eq!(capture(&mut m, &sp), cps[k], "geri {k}");
        // Her adımda IP kaynak satırına eşlenir.
        assert!(p.satir_ip(m.cpu_ip()).is_some());
    }
    for (k, want) in cps.iter().enumerate().skip(1) {
        j.step(&mut m, &sp);
        assert_eq!(&capture(&mut m, &sp), want, "ileri {k}");
    }
    let out = sp.state().events;
    assert_eq!(out.len(), 6);
}

#[test]
fn bits_cpu_org_yonergeleri() {
    let p = ok("BITS 16\nCPU 8086\nORG 100h\nmov ax, $\n");
    assert_eq!(p.bytes, vec![0xB8, 0x00, 0x01]);
    assert_eq!(p.satirlar[0].satir, 4);
    let mut m = run(&p, 10);
    assert_eq!(m.r16(R::AX), 0x0100);
    assert_eq!(m.cpu_ip(), 0x103);
}

#[test]
fn yalitim_olcumu() {
    // NASM yerine examples/kacak.exe iş nesnesi içinde çalışır; neyi yapabildiğini ölçer.
    // cargo test örnekleri de derler (yalnız --release ile bu yol).
    let exe = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("target/release/examples/kacak.exe");
    assert!(exe.exists(), "{exe:?}: cargo test --release çalıştırın");
    let root = std::env::temp_dir().join(format!("praxbyte-kacak-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&root);
    std::fs::create_dir(&root).unwrap();
    let lim = Limits {
        temp_root: Some(root.clone()),
        nasm: Some(exe),
        memory: 32 << 20,
        ..Default::default()
    };
    let sonuc = nasm::assemble("nop", &lim);
    println!("sonuç: {:?}", sonuc.as_ref().map(|p| p.bytes.len()));
    let rapor = std::fs::read_to_string(root.join("kacak-rapor.txt")).unwrap_or_default();
    std::fs::remove_dir_all(&root).unwrap();
    println!("yalıtım ölçümü:\n{rapor}");
    assert!(rapor.contains("cocuk=engellendi"), "alt süreç engellenmeli");
    assert!(rapor.contains("ortam_degiskeni=0"), "ortam temizlenmeli");
    assert!(rapor.contains("bellek_64mib=deneniyor"));
    assert!(!rapor.contains("bellek_64mib=ayrildi"), "bellek sınırı");
}
