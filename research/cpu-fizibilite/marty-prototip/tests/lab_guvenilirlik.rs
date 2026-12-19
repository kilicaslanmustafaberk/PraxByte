//! 0.6C.14F.2 laboratuvar arka uç güvenilirlik sınamaları: boş kesme vektörü koruması, Step Over,
//! bayrak izi, panic ve hata dayanıklılığı (hata enjeksiyonu), eşzamanlılık, geçmiş.
//! Programlar kısıtlı NASM katmanıyla (yalıtılmış) derlenir ve MartyPC'de yürütülür.
#![cfg(windows)]

use marty_prototip::bayrak::{self, SZP};
use marty_prototip::flag;
use marty_prototip::lab::*;
use marty_prototip::{Durum, Snapshot};
use std::sync::mpsc::{self, Receiver};
use std::time::{Duration, Instant};

fn ac(ayar: Ayar) -> (Lab, u64, Receiver<Olay>) {
    let (tx, rx) = mpsc::sync_channel(OLAY_KUYRUGU);
    let mut lab = Lab::default();
    let id = lab.ac(ayar, Some(tx)).unwrap();
    (lab, id, rx)
}

fn derle(lab: &mut Lab, id: u64, src: &str) -> Yanit {
    lab.komut(id, Komut::Assemble { kaynak: src.into(), surum: 1 })
        .unwrap_or_else(|e| panic!("{e:?}\n{src}"))
}

fn kom(lab: &mut Lab, id: u64, k: Komut) -> Yanit {
    let ad = format!("{k:?}");
    lab.komut(id, k).unwrap_or_else(|e| panic!("{ad}: {e:?}"))
}

fn gor(y: &Yanit) -> &Gorunum {
    match &y.veri {
        Veri::Gorunum(g) => g,
        v => panic!("görünüm değil: {v:?}"),
    }
}

fn yazmac(lab: &mut Lab, id: u64) -> Snapshot {
    gor(&kom(lab, id, Komut::Registers)).yazmaclar.clone()
}

fn konum(lab: &mut Lab, id: u64) -> Option<usize> {
    gor(&kom(lab, id, Komut::Registers)).satir
}

fn bekle(rx: &Receiver<Olay>, nesil: u32) -> Olay {
    loop {
        let o = rx.recv_timeout(Duration::from_secs(30)).expect("olay gelmedi");
        if o.nesil == nesil && o.asama != Asama::Calisiyor {
            return o;
        }
    }
}

fn calistir(lab: &mut Lab, id: u64, rx: &Receiver<Olay>, k: Komut) -> Olay {
    let y = kom(lab, id, k);
    assert_eq!(y.asama, Asama::Calisiyor);
    bekle(rx, y.nesil)
}

fn satir(src: &str, ad: &str) -> usize {
    let isaret = format!("; @{ad}");
    src.lines()
        .position(|l| l.split_once(&isaret).is_some_and(|(_, r)| !r.starts_with(|c: char| c.is_alphanumeric() || c == '_')))
        .expect(ad)
        + 1
}

// ---------------------------------------------------------------------------------------------
// 1. Boş kesme vektörü koruması
// ---------------------------------------------------------------------------------------------

/// (ad, kaynak, beklenen vektör, kaynak türü). Her programda `; @dur` korumanın durduğu satırdır.
fn bos_vektor_ornekleri() -> Vec<(&'static str, String, u8, KesmeKaynagi)> {
    let p = |govde: &str| format!("org 100h\n    mov dx, 1          ; @bas\n{govde}\n    hlt                ; @son\n");
    vec![
        ("INT 21h", p("    int 21h            ; @dur"), 0x21, KesmeKaynagi::Int),
        ("INT 3", p("    int3               ; @dur"), 3, KesmeKaynagi::Int3),
        ("INTO (OF=1)", p("    mov al, 7Fh\n    add al, 1\n    into               ; @dur"), 4, KesmeKaynagi::Into),
        ("DIV sıfıra", p("    mov ax, 1\n    mov bl, 0\n    div bl             ; @dur"), 0, KesmeKaynagi::BolmeHatasi),
        ("DIV taşma", p("    mov ax, 1000h\n    mov bl, 1\n    div bl             ; @dur"), 0, KesmeKaynagi::BolmeHatasi),
        ("IDIV sıfıra", p("    mov ax, 5\n    cwd\n    xor cx, cx\n    idiv cx            ; @dur"), 0, KesmeKaynagi::BolmeHatasi),
        ("AAM 0", p("    mov ax, 9\n    aam 0              ; @dur"), 0, KesmeKaynagi::BolmeHatasi),
        (
            "TF tek adım",
            p("    pushf\n    pop ax\n    or ax, 100h\n    push ax\n    popf\n    nop                ; @dur"),
            1,
            KesmeKaynagi::TekAdim,
        ),
    ]
}

#[test]
fn bos_vektor_korumasi_her_kaynak() {
    let (mut lab, id, rx) = ac(Ayar::default());
    for (ad, src, vektor, kaynak) in bos_vektor_ornekleri() {
        derle(&mut lab, id, &src);
        let o = calistir(&mut lab, id, &rx, Komut::Run);
        let beklenen = Neden::BosKesme { vektor, kaynak, geri_alindi: true };
        assert_eq!((o.asama, o.neden), (Asama::Bitti, Some(beklenen)), "{ad}");
        // Komut geri alındı: IP durdurulan komutta, yığın ve vektör tablosu değişmedi.
        let r = yazmac(&mut lab, id);
        assert_eq!((r.cs, r.sp, konum(&mut lab, id)), (LAB_SEG, 0xFFFE, Some(satir(&src, "dur"))), "{ad}");
        match kom(&mut lab, id, Komut::Memory { segment: 0, ofset: 0, uzunluk: 0x400 }).veri {
            Veri::Bellek { baytlar, .. } => assert!(baytlar.iter().all(|&b| b == 0), "{ad}: vektör tablosu değişti"),
            v => panic!("{v:?}"),
        }
        let metin = beklenen.aciklama();
        assert!(metin.contains("0000:0000") && metin.contains(&format!("0000:{:04X}h", vektor as u16 * 4)), "{metin}");
        // Bitti'de ilerleme yok; geri adım ve yeniden deneme aynı korumaya takılır.
        assert!(matches!(lab.komut(id, Komut::StepInto), Err(LabHata::GecersizDurum { asama: Asama::Bitti, .. })));
        let y = kom(&mut lab, id, Komut::StepBack);
        assert_eq!(y.asama, Asama::Duraklatildi, "{ad}");
        kom(&mut lab, id, Komut::StepInto);
        let y = kom(&mut lab, id, Komut::StepInto);
        assert_eq!((y.asama, y.neden), (Asama::Bitti, Some(beklenen)), "{ad}: tekrar");
        // Step Over da yürütmez.
        kom(&mut lab, id, Komut::Reset);
        let o = calistir(&mut lab, id, &rx, Komut::RunToCursor { satir: satir(&src, "dur") });
        assert_eq!(o.neden, Some(Neden::Imlec { satir: satir(&src, "dur") }), "{ad}");
        let y = kom(&mut lab, id, Komut::StepOver);
        let son = if y.asama == Asama::Calisiyor { bekle(&rx, y.nesil).neden } else { y.neden };
        assert_eq!(son, Some(beklenen), "{ad}: step over");
        println!("{ad}: durdu, {}", &metin[..metin.find(',').unwrap()]);
    }
}

#[test]
fn into_of_sifirken_ve_tanimli_vektorler_calisir() {
    let (mut lab, id, rx) = ac(Ayar::default());
    // INTO, OF = 0: kesme yok.
    derle(&mut lab, id, "org 100h\n    mov al, 1\n    add al, 1\n    into\n    hlt\n");
    let o = calistir(&mut lab, id, &rx, Komut::Run);
    assert_eq!(o.neden, Some(Neden::Islemci(Durum::Durdu { kesmeler_acik: false })));

    // Program kendi yordamlarını tanımlarsa koruma devreye girmez: INT 60h, INT 3, bölme hatası
    // ve tek adım kesmesi gerçek 8086 gibi yürür.
    let src = "org 100h
    xor ax, ax
    mov es, ax
    mov word [es:60h*4], isr60
    mov word [es:60h*4+2], cs
    mov word [es:3*4], isr3
    mov word [es:3*4+2], cs
    mov word [es:0], bolme
    mov word [es:2], cs
    mov word [es:4], tek
    mov word [es:6], cs
    xor dx, dx
    xor si, si
    int 60h            ; dx += 1
    int3               ; dx += 10h
    mov ax, 1
    mov bl, 0
    div bl             ; @div  (8086: dönüş adresi DIV'in arkası)
    pushf
    pop ax
    or ax, 100h
    push ax
    popf               ; TF = 1
    nop
    nop
    pushf
    pop ax
    and ax, 0FEFFh
    push ax
    popf               ; TF = 0
    hlt                ; @son
isr60:
    inc dx
    iret
isr3:
    add dx, 10h
    iret
bolme:
    add dx, 100h
    iret
tek:
    inc si
    iret
";
    derle(&mut lab, id, src);
    let o = calistir(&mut lab, id, &rx, Komut::Run);
    assert_eq!(o.neden, Some(Neden::Islemci(Durum::Durdu { kesmeler_acik: false })), "tanımlı vektörler");
    let r = yazmac(&mut lab, id);
    assert_eq!(r.dx, 0x111, "INT 60h, INT 3 ve bölme yordamı birer kez");
    assert!(r.si >= 3, "tek adım yordamı en az üç kez çalışmalı: {}", r.si);
    assert_eq!((r.sp, r.flags & flag::TF), (0xFFFE, 0));
    println!("tanımlı vektörler: dx={:04X} tek adım kesmesi sayısı={}", r.dx, r.si);
}

// ---------------------------------------------------------------------------------------------
// 2. Step Over
// ---------------------------------------------------------------------------------------------

const CAGRILAR: &str = "org 100h
    mov cx, 3              ; @bas
    call yakin             ; @yakin
    call 0100h:uzak        ; @uzak
    mov bx, yakin          ; @mov_bx
    call bx                ; @dolayli
    call [adres]           ; @bellek
    call ozyineleme        ; @ozy
    xor ax, ax             ; @xor
    mov es, ax
    mov word [es:60h*4], isr
    mov word [es:60h*4+2], cs
    int 60h                ; @int
    hlt                    ; @son
yakin:
    inc dx
    call ic                ; @ic_ice
    ret
ic:
    inc dx
    ret
uzak:
    inc dx
    retf                   ; @retf
ozyineleme:
    dec cx
    jz .bitti
    call ozyineleme        ; @ozy_ic
.bitti:
    ret                    ; @ret
isr:
    inc dx
    iret                   ; @iret
adres dw yakin
";

#[test]
fn step_over_cagri_turleri() {
    let (mut lab, id, rx) = ac(Ayar::default());
    derle(&mut lab, id, CAGRILAR);
    let s = |ad: &str| satir(CAGRILAR, ad);
    let over = |lab: &mut Lab, beklenen: &str, dx: u16| {
        let y = kom(lab, id, Komut::StepOver);
        let n = if y.asama == Asama::Calisiyor { bekle(&rx, y.nesil).neden } else { y.neden };
        assert_eq!(n, Some(Neden::AdimAtlandi), "{beklenen}");
        let r = yazmac(lab, id);
        assert_eq!((konum(lab, id), r.sp, r.dx), (Some(s(beklenen)), 0xFFFE, dx), "{beklenen}");
    };
    kom(&mut lab, id, Komut::StepOver); // mov cx, 3: düz adım
    assert_eq!(konum(&mut lab, id), Some(s("yakin")));
    over(&mut lab, "uzak", 2); // yakın CALL, içinde iç içe CALL
    over(&mut lab, "mov_bx", 3); // uzak CALL / RETF
    kom(&mut lab, id, Komut::StepOver);
    over(&mut lab, "bellek", 5); // CALL BX
    over(&mut lab, "ozy", 7); // CALL [adres]
    // CALL FAR [m]: kısıtlı NASM katmanı `far` sözcüğünü reddeder (ilk sürümde desteklenmiyor);
    // bu yüzden laboratuvarda yazılamaz ve sınanmadı.
    over(&mut lab, "xor", 7); // özyineleme
    assert_eq!(yazmac(&mut lab, id).cx, 0);
    for _ in 0..4 {
        kom(&mut lab, id, Komut::StepOver);
    }
    assert_eq!(konum(&mut lab, id), Some(s("int")));
    over(&mut lab, "son", 8); // INT 60h ve IRET

    // Özyinelemenin içinde Step Over: iç çerçevelerin dönüşünde durmaz.
    kom(&mut lab, id, Komut::Reset);
    let o = calistir(&mut lab, id, &rx, Komut::RunToCursor { satir: s("ozy_ic") });
    assert_eq!(o.neden, Some(Neden::Imlec { satir: s("ozy_ic") }));
    let once = yazmac(&mut lab, id);
    assert_eq!(once.cx, 2);
    let y = kom(&mut lab, id, Komut::StepOver);
    assert_eq!(bekle(&rx, y.nesil).neden, Some(Neden::AdimAtlandi));
    let r = yazmac(&mut lab, id);
    assert_eq!((konum(&mut lab, id), r.sp, r.cx), (Some(s("ret")), once.sp, 0), "dış çerçeveye dönülmeli");
    // RET, RETF ve IRET üzerinde Step Over tek adımdır.
    let y = kom(&mut lab, id, Komut::StepOver);
    assert_eq!((y.asama, y.neden), (Asama::Duraklatildi, Some(Neden::Adim)));
    kom(&mut lab, id, Komut::Reset);
    let o = calistir(&mut lab, id, &rx, Komut::RunToCursor { satir: s("retf") });
    assert_eq!(o.neden, Some(Neden::Imlec { satir: s("retf") }));
    assert_eq!(kom(&mut lab, id, Komut::StepOver).neden, Some(Neden::Adim));
    assert_eq!(konum(&mut lab, id), Some(s("mov_bx")));
    let o = calistir(&mut lab, id, &rx, Komut::RunToCursor { satir: s("iret") });
    assert_eq!(o.neden, Some(Neden::Imlec { satir: s("iret") }));
    assert_eq!(kom(&mut lab, id, Komut::StepOver).neden, Some(Neden::Adim));
    assert_eq!(konum(&mut lab, id), Some(s("son")));
}

const YAVAS: &str = "org 100h
    call yavas             ; @cagri
    mov ax, 1              ; @sonra
    hlt                    ; @son
yavas:
    mov cx, 40
.dis:
    push cx
    mov cx, 0FFFFh
.ic:
    loop .ic               ; @ic
    pop cx
    loop .dis
    ret
";

/// Step Over'ın geçici kesme noktası kesintiden sonra kalmamalı: program sonuna kadar
/// çalıştırıldığında dönüş adresinde (`@sonra`) "Çağrı tamamlandı" ile durulmamalı.
fn sona_kadar(lab: &mut Lab, id: u64, rx: &Receiver<Olay>, k: Komut) {
    let mut o = calistir(lab, id, rx, k);
    while o.neden == Some(Neden::AdimSiniri) {
        kom(lab, id, Komut::StepBack);
        o = calistir(lab, id, rx, Komut::Continue);
    }
    assert_eq!(o.neden, Some(Neden::Islemci(Durum::Durdu { kesmeler_acik: false })), "geçici kesme noktası kaldı");
}

#[test]
fn step_over_gecici_kesme_noktasi_kalmaz() {
    let (mut lab, id, rx) = ac(Ayar::default());
    derle(&mut lab, id, YAVAS);
    let s = |ad: &str| satir(YAVAS, ad);

    // a) Çağrının içinde kullanıcı kesme noktası: önce o durdurur; geçici nokta düşer.
    kom(&mut lab, id, Komut::Breakpoint { satir: s("ic"), acik: true });
    let y = kom(&mut lab, id, Komut::StepOver);
    assert_eq!(bekle(&rx, y.nesil).neden, Some(Neden::KesmeNoktasi { satir: s("ic") }));
    let y = kom(&mut lab, id, Komut::Breakpoint { satir: s("ic"), acik: false });
    assert_eq!(y.veri, Veri::KesmeNoktalari(vec![]));
    sona_kadar(&mut lab, id, &rx, Komut::Continue);

    // b) Duraklatma.
    kom(&mut lab, id, Komut::Reset);
    kom(&mut lab, id, Komut::StepOver);
    std::thread::sleep(Duration::from_millis(60));
    let y = kom(&mut lab, id, Komut::Pause);
    assert_eq!((y.asama, y.neden), (Asama::Duraklatildi, Some(Neden::Duraklat)));
    sona_kadar(&mut lab, id, &rx, Komut::Continue);

    // c) Çalışırken durdurma (Stop) ve sıfırlama.
    kom(&mut lab, id, Komut::Reset);
    kom(&mut lab, id, Komut::StepOver);
    std::thread::sleep(Duration::from_millis(30));
    assert_eq!(kom(&mut lab, id, Komut::Stop).asama, Asama::Hazir);
    sona_kadar(&mut lab, id, &rx, Komut::Run);

    // d) Komut sınırı (sonsuz döngü koruması) ve ardından geri adım + devam.
    lab.kapat(id).unwrap();
    let (mut lab, id, rx) = ac(Ayar { adim_siniri: 1_000_000, ..Ayar::default() });
    derle(&mut lab, id, YAVAS);
    let y = kom(&mut lab, id, Komut::StepOver);
    assert_eq!(bekle(&rx, y.nesil).neden, Some(Neden::AdimSiniri));
    kom(&mut lab, id, Komut::StepBack);
    sona_kadar(&mut lab, id, &rx, Komut::Continue);

    // e) Kullanıcı kesme noktası dönüş adresindeyse korunur.
    kom(&mut lab, id, Komut::Reset);
    kom(&mut lab, id, Komut::Breakpoint { satir: s("sonra"), acik: true });
    let y = kom(&mut lab, id, Komut::StepOver);
    let n = bekle(&rx, y.nesil).neden;
    assert!(matches!(n, Some(Neden::AdimAtlandi | Neden::AdimSiniri)), "{n:?}");
    kom(&mut lab, id, Komut::Reset);
    let mut o = calistir(&mut lab, id, &rx, Komut::Run);
    while o.neden == Some(Neden::AdimSiniri) {
        kom(&mut lab, id, Komut::StepBack);
        o = calistir(&mut lab, id, &rx, Komut::Continue);
    }
    assert_eq!(o.neden, Some(Neden::KesmeNoktasi { satir: s("sonra") }), "kullanıcı kesme noktası kayboldu");

    // f) Çağrı içinde boş vektör: koruma durdurur, geçici nokta kalmaz.
    let src = "org 100h\n    call k              ; @cagri\n    hlt\nk:\n    int 21h             ; @int\n    ret\n";
    derle(&mut lab, id, src);
    let y = kom(&mut lab, id, Komut::StepOver);
    let o = bekle(&rx, y.nesil);
    assert!(matches!(o.neden, Some(Neden::BosKesme { vektor: 0x21, .. })));
    assert_eq!(konum(&mut lab, id), Some(satir(src, "int")));
}

// ---------------------------------------------------------------------------------------------
// 3. Bayrak izi
// ---------------------------------------------------------------------------------------------

#[test]
fn tanimsiz_bayraklarin_izi() {
    let src = "org 100h
    mov ax, 7              ; @bas
    mov bl, 2
    div bl                 ; @div
    mov dx, ax             ; @mov
    add ax, 0              ; @add
    mov cl, 3
    shl ax, cl             ; @shl
    shl ax, 1              ; @shl1
    inc ax                 ; @inc
    hlt
";
    let (mut lab, id, _rx) = ac(Ayar::default());
    derle(&mut lab, id, src);
    let adim = |lab: &mut Lab| {
        let y = kom(lab, id, Komut::StepInto);
        let g = gor(&y);
        (g.tanimsiz_bayrak, g.son_etki.unwrap())
    };
    assert_eq!(gor(&kom(&mut lab, id, Komut::Registers)).tanimsiz_bayrak, 0);
    adim(&mut lab);
    adim(&mut lab);
    let (t, e) = adim(&mut lab); // DIV
    assert_eq!((t, e.tanimsiz, e.belirlenen), (flag::ARITH, flag::ARITH, 0));
    let (t, _) = adim(&mut lab); // MOV: tanımsızlar sürer
    assert_eq!(t, flag::ARITH);
    match kom(&mut lab, id, Komut::Flags).veri {
        Veri::Bayraklar(b) => assert_eq!(b.tanimsiz, vec!["CF", "PF", "AF", "ZF", "SF", "OF"]),
        v => panic!("{v:?}"),
    }
    let (t, _) = adim(&mut lab); // ADD: hepsi belirlenir
    assert_eq!(t, 0);
    // Geri adım tanımsız maskesini geri getirir.
    let y = kom(&mut lab, id, Komut::StepBack);
    assert_eq!(gor(&y).tanimsiz_bayrak, flag::ARITH);
    adim(&mut lab);
    adim(&mut lab);
    let (t, _) = adim(&mut lab); // SHL AX, CL (CL = 3): OF ve AF tanımsız
    assert_eq!(t, flag::OF | flag::AF);
    let (t, e) = adim(&mut lab); // SHL AX, 1: OF belirlenir, AF yine tanımsız
    assert_eq!((t, e.belirlenen & SZP), (flag::AF, SZP));
    let (t, e) = adim(&mut lab); // INC: CF değişmez, AF belirlenir
    assert_eq!((t, e.degismeyen() & flag::CF), (0, flag::CF));
    assert_eq!(bayrak::adlar(flag::AF | bayrak::DF), vec!["AF", "DF"]);
}

// ---------------------------------------------------------------------------------------------
// 4. Panic ve hata dayanıklılığı (hata enjeksiyonu)
// ---------------------------------------------------------------------------------------------

const SONSUZ: &str = "org 100h\nd: inc ax\n    push ax\n    pop bx\n    jmp d\n";

fn yeni_oturum_calisir(lab: &mut Lab) {
    let (tx, rx) = mpsc::sync_channel(OLAY_KUYRUGU);
    let id = lab.ac(Ayar::default(), Some(tx)).unwrap();
    derle(lab, id, "org 100h\n    mov ax, 2\n    hlt\n");
    let o = calistir(lab, id, &rx, Komut::Run);
    assert_eq!(o.neden, Some(Neden::Islemci(Durum::Durdu { kesmeler_acik: false })));
    assert_eq!(yazmac(lab, id).ax, 2);
    lab.kapat(id).unwrap();
}

#[test]
fn islemci_is_parcacigi_paniği() {
    let (mut lab, id, _rx) = ac(Ayar::default());
    derle(&mut lab, id, SONSUZ);
    // Panic'ten sonra kuyrukta bekleyen istekler: her biri hata yanıtı alır ya da kanalı kapanır.
    let panik = lab.gonder(id, Komut::Enjekte(Enjeksiyon::IslemciPanik)).unwrap();
    let bekleyen: Vec<_> = (0..5).map(|_| lab.gonder(id, Komut::Registers).unwrap()).collect();
    assert!(matches!(panik.recv().unwrap(), Err(LabHata::IslemciHatasi(n)) if n.contains("enjekte")));
    for b in bekleyen {
        match b.recv_timeout(Duration::from_secs(10)) {
            Ok(Err(LabHata::IslemciHatasi(_))) | Err(mpsc::RecvTimeoutError::Disconnected) => {}
            r => panic!("{r:?}"),
        }
    }
    match lab.komut(id, Komut::Registers) {
        Err(LabHata::IslemciHatasi(n)) => assert!(n.contains("enjekte"), "{n}"),
        r => panic!("{r:?}"),
    }
    // Oturum kapatıldı; eski kimlik reddedilir; yeni oturum çalışır.
    assert_eq!(lab.etkin(), None);
    assert!(matches!(lab.komut(id, Komut::Registers), Err(LabHata::EskiOturum { .. })));
    yeni_oturum_calisir(&mut lab);
}

#[test]
fn calisirken_panic_bekleyen_istekler_ve_olay() {
    let (mut lab, id, rx) = ac(Ayar::default());
    derle(&mut lab, id, SONSUZ);
    kom(&mut lab, id, Komut::Enjekte(Enjeksiyon::CalisirkenPanik));
    let run = lab.gonder(id, Komut::Run).unwrap();
    let bekleyen: Vec<_> = (0..5).map(|_| lab.gonder(id, Komut::Registers)).collect();
    assert_eq!(run.recv().unwrap().unwrap().asama, Asama::Calisiyor);
    // Kuyruktaki iletiler dilimden önce işlenir; bu yüzden bir kısmı panic öncesinde yanıtlanabilir.
    // Geri kalan her istek hata yanıtı alır ya da kanalı yanıtsız kapanır; hiçbiri asılı kalmaz.
    for b in bekleyen {
        match b {
            Ok(rrx) => match rrx.recv_timeout(Duration::from_secs(10)) {
                Ok(Err(LabHata::IslemciHatasi(n))) => assert!(n.contains("enjekte"), "{n}"),
                Ok(Ok(y)) => assert_eq!(y.asama, Asama::Calisiyor),
                Ok(r) => panic!("beklenmeyen yanıt: {r:?}"),
                Err(mpsc::RecvTimeoutError::Disconnected) => {}
                Err(e) => panic!("asılı istek: {e:?}"),
            },
            Err(LabHata::IslemciHatasi(_)) => {}
            Err(e) => panic!("{e:?}"),
        }
    }
    // Arayüze Hata aşaması bildirilir.
    let o = rx.iter().find(|o| o.asama != Asama::Calisiyor).unwrap();
    assert_eq!(o.asama, Asama::Hata);
    // Sonraki istek oturumu kapatır ve nedeni verir.
    match lab.komut(id, Komut::Registers) {
        Err(LabHata::IslemciHatasi(n)) => assert!(n.contains("çalışma dilimi"), "{n}"),
        r => panic!("{r:?}"),
    }
    assert_eq!(lab.etkin(), None);
    yeni_oturum_calisir(&mut lab);
}

#[test]
fn derleme_is_parcacigi_paniği() {
    let (mut lab, id, _rx) = ac(Ayar::default());
    kom(&mut lab, id, Komut::Enjekte(Enjeksiyon::DerlemePanik));
    match lab.komut(id, Komut::Assemble { kaynak: SONSUZ.into(), surum: 1 }) {
        Err(LabHata::Derleme(marty_prototip::nasm::Failure::Sistem(n))) => assert!(n.contains("enjekte"), "{n}"),
        r => panic!("{r:?}"),
    }
    // Oturum sağlam: yeniden derleme çalışır.
    assert_eq!(derle(&mut lab, id, SONSUZ).asama, Asama::Hazir);
    lab.kapat(id).unwrap();
}

#[test]
fn kanal_yanitsiz_kapanir_ve_kapanislar() {
    let (mut lab, id, _rx) = ac(Ayar::default());
    derle(&mut lab, id, SONSUZ);
    match lab.komut(id, Komut::Enjekte(Enjeksiyon::YanitsizKapan)) {
        Err(LabHata::IslemciHatasi(n)) => assert!(n.contains("yanıt vermeden"), "{n}"),
        r => panic!("{r:?}"),
    }
    assert_eq!(lab.etkin(), None);
    yeni_oturum_calisir(&mut lab);

    // Olay alıcısı kapanmışken çalıştırma sürer, panic olmaz.
    let (tx, rx) = mpsc::sync_channel(OLAY_KUYRUGU);
    let id = lab.ac(Ayar::default(), Some(tx)).unwrap();
    derle(&mut lab, id, SONSUZ);
    drop(rx);
    kom(&mut lab, id, Komut::Run);
    std::thread::sleep(Duration::from_millis(50));
    assert_eq!(kom(&mut lab, id, Komut::Pause).asama, Asama::Duraklatildi);

    // Çalışırken `Lab` bırakılırsa (uygulama kapanışı) iş parçacığı beklenir, asılı kalmaz.
    kom(&mut lab, id, Komut::Continue);
    let t = Instant::now();
    drop(lab);
    assert!(t.elapsed() < Duration::from_secs(2), "kapanış {:?}", t.elapsed());
}

// ---------------------------------------------------------------------------------------------
// 5. Eşzamanlılık ve oturum güvenilirliği
// ---------------------------------------------------------------------------------------------

#[test]
fn derleme_sirasinda_yeni_derleme_ve_hatali_derleme_sonrasi() {
    let (mut lab, id, _rx) = ac(Ayar::default());
    let a = lab.gonder(id, Komut::Assemble { kaynak: "org 100h\nmov ax, 1\nhlt\n".into(), surum: 1 }).unwrap();
    let b = lab.gonder(id, Komut::Assemble { kaynak: "org 100h\nmov ax, 2\nhlt\n".into(), surum: 2 }).unwrap();
    assert!(matches!(a.recv().unwrap(), Err(LabHata::DerlemeIptal)));
    assert_eq!(b.recv().unwrap().unwrap().asama, Asama::Hazir);
    kom(&mut lab, id, Komut::StepInto);
    assert_eq!(yazmac(&mut lab, id).ax, 2, "son sürüm yüklenmeli");
    // Hatalı derleme eski programı da geçersiz kılar; çalıştırma reddedilir.
    assert!(matches!(
        lab.komut(id, Komut::Assemble { kaynak: "org 100h\nmov ax,\n".into(), surum: 3 }),
        Err(LabHata::Derleme(_))
    ));
    for k in [Komut::Run, Komut::StepInto, Komut::StepOver, Komut::Continue] {
        assert!(matches!(lab.komut(id, k), Err(LabHata::GecersizDurum { asama: Asama::Bos, .. })));
    }
}

#[test]
fn hizli_calistir_duraklat_devam_durdur_ve_nesil_sirasi() {
    let (mut lab, id, rx) = ac(Ayar::default());
    derle(&mut lab, id, SONSUZ);
    let mut gelen = Vec::new();
    for i in 0..200 {
        let k = match i % 4 {
            0 => Komut::Run,
            1 => Komut::Pause,
            2 => Komut::Continue,
            _ => Komut::Stop,
        };
        let a = kom(&mut lab, id, k.clone()).asama;
        let beklenen = match k {
            Komut::Run | Komut::Continue => Asama::Calisiyor,
            Komut::Pause => Asama::Duraklatildi,
            _ => Asama::Hazir,
        };
        assert_eq!(a, beklenen, "{i}: {k:?}");
        gelen.extend(rx.try_iter());
    }
    // Sıfırlama sırasında bekleyen istekler: hepsi yanıtlanır, sıra korunur.
    let r1 = lab.gonder(id, Komut::Run).unwrap();
    let r2 = lab.gonder(id, Komut::Reset).unwrap();
    let r3: Vec<_> = (0..3).map(|_| lab.gonder(id, Komut::Registers).unwrap()).collect();
    assert_eq!(r1.recv().unwrap().unwrap().asama, Asama::Calisiyor);
    assert!(matches!(r2.recv().unwrap(), Err(LabHata::GecersizDurum { asama: Asama::Calisiyor, .. })));
    for r in r3 {
        assert_eq!(r.recv().unwrap().unwrap().asama, Asama::Calisiyor);
    }
    let y = kom(&mut lab, id, Komut::Stop);
    assert_eq!(y.asama, Asama::Hazir);
    std::thread::sleep(Duration::from_millis(20));
    gelen.extend(rx.try_iter());
    // Olay akışında nesil hiç geri gitmez; yeni nesilde çalıştırma bittikten sonra eski nesil gelmez.
    assert!(gelen.windows(2).all(|w| w[0].nesil <= w[1].nesil), "nesil sırası bozuk");
    assert!(gelen.iter().all(|o| o.oturum == id && o.kayip == 0));
    println!("hızlı komutlar: 200 komut, {} olay, son nesil {}", gelen.len(), y.nesil);
}

#[test]
fn olay_kuyrugu_sinirli() {
    // Alıcı hiç okumazsa kuyruk kapasitede kalır, fazlası sayılır.
    let (tx, rx) = mpsc::sync_channel(4);
    let mut lab = Lab::default();
    let id = lab.ac(Ayar { olay_araligi: Duration::from_millis(1), ..Ayar::default() }, Some(tx)).unwrap();
    derle(&mut lab, id, SONSUZ);
    kom(&mut lab, id, Komut::Run);
    std::thread::sleep(Duration::from_millis(300));
    kom(&mut lab, id, Komut::Pause);
    let olaylar: Vec<_> = rx.try_iter().collect();
    assert_eq!(olaylar.len(), 4);
    kom(&mut lab, id, Komut::Continue);
    std::thread::sleep(Duration::from_millis(20));
    kom(&mut lab, id, Komut::Pause);
    let o: Vec<_> = rx.try_iter().collect();
    assert!(o.iter().any(|o| o.kayip > 0), "atılan olay sayılmalı: {o:?}");
    lab.kapat(id).unwrap();

    // Varsayılan aralıkla (100 ms) 1 saniyelik çalıştırmada olay sayısı sınırlı.
    let (mut lab, id, rx) = ac(Ayar::default());
    derle(&mut lab, id, SONSUZ);
    kom(&mut lab, id, Komut::Run);
    std::thread::sleep(Duration::from_secs(1));
    kom(&mut lab, id, Komut::Pause);
    let n = rx.try_iter().count();
    assert!((5..=15).contains(&n), "1 sn'de {n} olay");
    println!("1 sn çalıştırmada {n} olay");
}

#[test]
fn tekrarli_oturum_acma_kapatma() {
    let mut lab = Lab::default();
    let t = Instant::now();
    for i in 0..100 {
        let (tx, _rx) = mpsc::sync_channel(OLAY_KUYRUGU);
        let id = lab.ac(Ayar::default(), Some(tx)).unwrap();
        if i % 10 == 0 {
            derle(&mut lab, id, SONSUZ);
            kom(&mut lab, id, Komut::Run);
        }
        if i % 2 == 0 {
            lab.kapat(id).unwrap();
        }
    }
    println!("100 oturum aç/kapat: {:?}", t.elapsed());
}

// ---------------------------------------------------------------------------------------------
// 6. Geçmiş
// ---------------------------------------------------------------------------------------------

#[test]
fn gecmis_varsayilani_ve_dolmasi() {
    assert_eq!(Ayar::default().gecmis.max_steps, 100_000);
    let (mut lab, id, rx) = ac(Ayar { adim_siniri: 130_000, ..Ayar::default() });
    derle(&mut lab, id, SONSUZ);
    let o = calistir(&mut lab, id, &rx, Komut::Run);
    assert_eq!((o.neden, o.adim), (Some(Neden::AdimSiniri), 130_000));
    let son = yazmac(&mut lab, id);
    let mut geri = 0;
    let en_eski = loop {
        match lab.komut(id, Komut::StepBack) {
            Ok(_) => geri += 1,
            Err(LabHata::GecmisSiniri { en_eski }) => break en_eski,
            Err(e) => panic!("{e:?}"),
        }
    };
    assert_eq!(geri, 100_000, "geri adım sayısı");
    assert_eq!(en_eski, Some(30_000));
    // Geri gidip yeniden ilerleme aynı duruma varır.
    for _ in 0..geri {
        kom(&mut lab, id, Komut::StepInto);
    }
    let r = yazmac(&mut lab, id);
    assert_eq!((r.ax, r.bx, r.ip, r.sp), (son.ax, son.bx, son.ip, son.sp));
    // Yeniden derleme ve sıfırlama geçmişi siler.
    kom(&mut lab, id, Komut::Reset);
    assert_eq!(gor(&kom(&mut lab, id, Komut::Registers)).adim, 0);
    derle(&mut lab, id, SONSUZ);
    kom(&mut lab, id, Komut::StepInto);
    kom(&mut lab, id, Komut::StepBack);
    assert!(matches!(lab.komut(id, Komut::StepBack), Err(LabHata::GecmisSiniri { en_eski: Some(0) })));
}

#[test]
fn gecmis_bellek_kaydi_siniri() {
    // Her adımda değişen 2 bayt yazan REP STOSW. 8086 komutu adım başına en çok 6 bayt yazar
    // (INT); varsayılan sınırlarda (100 000 adım, 262 144 kayıt) adım sınırı önce dolar. Kayıt
    // sınırının işlediğini görmek için burada küçük bir kayıt sınırı verilir.
    let src = "org 100h
    mov ax, 0B800h
    mov es, ax
d:
    inc dx
    mov al, dl
    mov ah, dl             ; iki bayt da her turda değişir
    xor di, di
    mov cx, 100h
    rep stosw
    jmp d
";
    let mut ayar = Ayar { adim_siniri: 200_000, ..Ayar::default() };
    ayar.gecmis.max_mem_records = 50_000;
    let kayit = ayar.gecmis.max_mem_records;
    let (mut lab, id, rx) = ac(ayar);
    derle(&mut lab, id, src);
    let o = calistir(&mut lab, id, &rx, Komut::Run);
    assert_eq!(o.neden, Some(Neden::AdimSiniri));
    let mut geri = 0usize;
    while lab.komut(id, Komut::StepBack).is_ok() {
        geri += 1;
    }
    // REP adımı başına 2 kayıt, her 256 tekrarda 6 yazmasız adım: saklanan adım ≈ kayıt sınırı / 2
    // × (1 + 6/256), yani 100 000'den çok az. En eski dönüş noktası REP ortasında olamaz (temiz
    // sınır), bu yüzden biraz daha az olabilir.
    let ust = kayit / 2 + kayit / 2 * 6 / 256 + 8;
    assert!(geri <= ust && geri > ust - 600, "geri adım {geri}, üst {ust}");
    println!("REP STOSW: bellek kaydı sınırı {kayit}, geri adım {geri}");
}

#[test]
fn sanal_port_ve_kendini_degistiren_kod_geri_alinir() {
    let (mut lab, id, rx) = ac(Ayar::default());
    kom(&mut lab, id, Komut::PortInput { port: 0x60, baytlar: vec![0x11, 0x22] });
    let src = "org 100h
    in al, 60h             ; @in1
    mov bl, al
    in al, 60h             ; @in2
    mov byte [hedef+1], 42 ; @yaz
hedef:
    mov cl, 0              ; @hedef
    mov byte [hedef+1], 7
    jmp hedef2
hedef2:
    mov ch, cl
    hlt
";
    derle(&mut lab, id, src);
    let o = calistir(&mut lab, id, &rx, Komut::Run);
    assert_eq!(o.neden, Some(Neden::Islemci(Durum::Durdu { kesmeler_acik: false })));
    let calistirma = yazmac(&mut lab, id);
    assert_eq!((calistirma.bx & 0xFF, calistirma.ax & 0xFF), (0x11, 0x22));
    // Adım adım: aynı sonuç. Sonra baştan sona geri gidip yeniden ilerleme: aynı sonuç ve port sırası.
    kom(&mut lab, id, Komut::Reset);
    let mut n = 0;
    while kom(&mut lab, id, Komut::StepInto).asama == Asama::Duraklatildi {
        n += 1;
    }
    let adim_adim = yazmac(&mut lab, id);
    for _ in 0..=n {
        kom(&mut lab, id, Komut::StepBack);
    }
    assert_eq!(gor(&kom(&mut lab, id, Komut::Registers)).adim, 0);
    while kom(&mut lab, id, Komut::StepInto).asama == Asama::Duraklatildi {}
    let tekrar = yazmac(&mut lab, id);
    for (ad, s) in [("adım adım", &adim_adim), ("geri-ileri", &tekrar)] {
        assert_eq!((s.ax, s.bx, s.cx, s.ip), (calistirma.ax, calistirma.bx, calistirma.cx, calistirma.ip), "{ad}");
    }
    // Ön getirme kuyruğu: değiştirilen komut kuyruktaysa eski bayt yürür. Değer yalnız raporlanır;
    // kuyruğun geri adımdaki güvenli dönüş varsayımı bu sınamayla kanıtlanmış sayılmaz.
    println!("kendini değiştiren kod: CL={} (42 yazıldı; 0 ise eski bayt kuyruktan yürüdü)", calistirma.cx & 0xFF);
}

// ---------------------------------------------------------------------------------------------
// 0.6C.14G: kaynak sürümü, olay sırası ve kaynak satırı eşleştirmesi
// ---------------------------------------------------------------------------------------------

#[test]
fn kaynak_surumu_olay_sirasi_ve_satir_eslestirmesi() {
    let (mut lab, id, rx) = ac(Ayar::default());
    let src = "org 100h\n    mov cx, 3      ; @bas\nd:  dec cx\n    jnz d\n    db 90h\n    hlt\n";
    let y = lab.komut(id, Komut::Assemble { kaynak: src.into(), surum: 7 }).unwrap();
    assert_eq!(y.surum, 7);
    let Veri::Satirlar(v) = kom(&mut lab, id, Komut::SourceMap).veri else { panic!() };
    // Veri satırı (db) komut olarak eşlenmez; adresler artan, uzunluklar doğru.
    assert_eq!(v, vec![(2, 0x100, 3), (3, 0x103, 1), (4, 0x104, 2), (6, 0x107, 1)]);
    let o1 = calistir(&mut lab, id, &rx, Komut::Run);
    assert_eq!((o1.surum, o1.kayip), (7, 0));
    // Hatalı yeni derleme programı ve sürümü siler.
    assert!(lab.komut(id, Komut::Assemble { kaynak: "org 100h\n mov ax,\n".into(), surum: 8 }).is_err());
    assert!(matches!(lab.komut(id, Komut::SourceMap), Err(LabHata::GecersizDurum { .. })));
    let y = lab.komut(id, Komut::Assemble { kaynak: src.into(), surum: 9 }).unwrap();
    assert_eq!(y.surum, 9);
    let o2 = calistir(&mut lab, id, &rx, Komut::Run);
    assert_eq!(o2.surum, 9);
    assert!(o2.sira > o1.sira, "olay sırası artmalı");
}
