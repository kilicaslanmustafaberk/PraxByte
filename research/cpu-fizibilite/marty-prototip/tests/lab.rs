//! 0.6C.14F.1 laboratuvar arka uç prototipi sınamaları (`src/lab.rs`).
//! Programlar kısıtlı NASM katmanıyla (yalıtılmış) derlenir ve MartyPC'de yürütülür.
#![cfg(windows)]

use marty_prototip::kanca::Limits as GecmisSiniri;
use marty_prototip::lab::*;
use marty_prototip::ports::Event;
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

/// Calisiyor bitene kadar olayları okur; son olayı döner.
fn bekle(rx: &Receiver<Olay>, nesil: u32) -> Olay {
    loop {
        let o = rx.recv_timeout(Duration::from_secs(20)).expect("olay gelmedi");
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

/// Kaynakta `; @ad` işaretli satırın numarası (1'den başlar).
fn satir(src: &str, ad: &str) -> usize {
    let isaret = format!("; @{ad}");
    src.lines()
        .position(|l| l.split_once(&isaret).is_some_and(|(_, r)| !r.starts_with(|c: char| c.is_alphanumeric())))
        .expect(ad)
        + 1
}

const HESAP: &str = "org 100h
    mov ax, 5          ; @bas
    mov bx, 7
    add ax, bx         ; 12
    sub bx, 2          ; 5
    mov cx, 4
dongu:
    add ax, cx         ; @dongu
    loop dongu         ; 12+4+3+2+1 = 22
    cmp ax, 22
    jne hata
    mov dx, 1
    jmp son
hata:
    mov dx, 0FFFFh
son:
    mov [sonuc], ax    ; @yaz
    hlt                ; @hlt
sonuc dw 0             ; @veri
";

#[test]
fn mov_aritmetik_dallanma_dongu_bellek_hlt() {
    let (mut lab, id, rx) = ac(Ayar::default());
    let y = derle(&mut lab, id, HESAP);
    assert_eq!(y.asama, Asama::Hazir);
    let g = gor(&kom(&mut lab, id, Komut::Registers)).clone();
    assert_eq!((g.yazmaclar.cs, g.yazmaclar.ip, g.satir), (LAB_SEG, 0x100, Some(satir(HESAP, "bas"))));
    let o = calistir(&mut lab, id, &rx, Komut::Run);
    assert_eq!((o.asama, o.neden), (Asama::Bitti, Some(Neden::Islemci(Durum::Durdu { kesmeler_acik: false }))));
    let r = yazmac(&mut lab, id);
    assert_eq!((r.ax, r.bx, r.cx, r.dx), (22, 5, 0, 1));
    // Bellek: sonuc etiketinin adresi HLT'nin hemen arkası.
    let ofs = r.ip; // HLT sonrası IP = sonuc
    match kom(&mut lab, id, Komut::Memory { segment: LAB_SEG, ofset: ofs, uzunluk: 2 }).veri {
        Veri::Bellek { fiziksel, baytlar } => {
            assert_eq!(fiziksel, LAB_SEG as u32 * 16 + ofs as u32);
            assert_eq!(baytlar, vec![22, 0]);
        }
        v => panic!("{v:?}"),
    }
    // HLT sonrası adım geçersiz, geri adım geçerli.
    assert!(matches!(lab.komut(id, Komut::StepInto), Err(LabHata::GecersizDurum { asama: Asama::Bitti, .. })));
    let y = kom(&mut lab, id, Komut::StepBack);
    assert_eq!((y.asama, gor(&y).satir), (Asama::Duraklatildi, Some(satir(HESAP, "hlt"))));
    let y = kom(&mut lab, id, Komut::StepInto);
    assert_eq!(y.neden, Some(Neden::Islemci(Durum::Durdu { kesmeler_acik: false })));
    // Bayraklar: son karşılaştırma 22 - 22 = 0.
    match kom(&mut lab, id, Komut::Flags).veri {
        Veri::Bayraklar(b) => assert!(b.zf && !b.cf && !b.sf && !b.tf),
        v => panic!("{v:?}"),
    }
    // Sıfırlama: yeni nesil, IP başta, bellek temiz.
    let y = kom(&mut lab, id, Komut::Reset);
    assert_eq!((y.asama, gor(&y).yazmaclar.ip, gor(&y).yazmaclar.ax), (Asama::Hazir, 0x100, 0));
    lab.kapat(id).unwrap();
}

#[test]
fn adim_adim_degisenler_ve_kaynak_satiri() {
    let (mut lab, id, _rx) = ac(Ayar::default());
    derle(&mut lab, id, HESAP);
    let y = kom(&mut lab, id, Komut::StepInto);
    let g = gor(&y);
    assert_eq!(g.yazmaclar.ax, 5);
    assert_eq!(g.degisen, vec!["ax", "ip"]);
    assert_eq!(g.onceki.as_ref().unwrap().ax, 0);
    assert_eq!(g.satir, Some(satir(HESAP, "bas") + 1));
    assert_eq!(g.adim, 1);
    // Bellek yazan adımda değişen bayt raporlanır.
    let (sat, _) = (satir(HESAP, "yaz"), ());
    kom(&mut lab, id, Komut::Breakpoint { satir: sat, acik: true });
    let o = calistir(&mut lab, id, &_rx, Komut::Continue);
    assert_eq!(o.neden, Some(Neden::KesmeNoktasi { satir: sat }));
    let y = kom(&mut lab, id, Komut::StepInto);
    let g = gor(&y);
    assert_eq!(g.bellek_degisen.len(), 1, "{g:?}");
    assert_eq!((g.bellek_degisen[0].1, g.bellek_degisen[0].2), (0, 22));
}

const CAGRI: &str = "org 100h
    mov ax, 1
    push ax            ; @push
    call dis           ; @cagri
    pop bx             ; @pop
    hlt
dis:
    add ax, 10
    call ic            ; @icagri
    add ax, 100        ; @icdonus
    ret
ic:
    add ax, 1000       ; @ic
    ret
";

#[test]
fn ic_ice_call_ret_push_pop_step_over_ve_yigin() {
    let (mut lab, id, rx) = ac(Ayar::default());
    derle(&mut lab, id, CAGRI);
    // Run to Cursor iç yordama kadar.
    let o = calistir(&mut lab, id, &rx, Komut::RunToCursor { satir: satir(CAGRI, "ic") });
    assert_eq!(o.neden, Some(Neden::Imlec { satir: satir(CAGRI, "ic") }));
    // Yığın: [dönüş (icdonus), dönüş (pop), 1]
    match kom(&mut lab, id, Komut::Stack { sozcuk: 3 }).veri {
        Veri::Yigin(v) => {
            assert_eq!(v[0].2, Some(satir(CAGRI, "icdonus")), "{v:?}");
            assert_eq!(v[1].2, Some(satir(CAGRI, "pop")), "{v:?}");
            assert_eq!((v[2].1, v[2].2), (1, None), "{v:?}");
            assert_eq!(v[0].0, 0xFFFE - 6);
        }
        v => panic!("{v:?}"),
    }
    // Baştan: Step Over dış çağrıyı tek seferde geçer.
    kom(&mut lab, id, Komut::Reset);
    kom(&mut lab, id, Komut::StepInto);
    kom(&mut lab, id, Komut::StepInto);
    let r = kom(&mut lab, id, Komut::StepOver);
    assert_eq!(r.asama, Asama::Calisiyor);
    let o = bekle(&rx, r.nesil);
    assert_eq!(o.neden, Some(Neden::AdimAtlandi));
    let g = gor(&kom(&mut lab, id, Komut::Registers)).clone();
    assert_eq!((g.satir, g.yazmaclar.ax, g.yazmaclar.sp), (Some(satir(CAGRI, "pop")), 1111, 0xFFFC));
    // CALL olmayan komutta Step Over = Step Into.
    let y = kom(&mut lab, id, Komut::StepOver);
    assert_eq!((y.asama, gor(&y).yazmaclar.bx, gor(&y).yazmaclar.sp), (Asama::Duraklatildi, 1, 0xFFFE));
}

#[test]
fn sanal_port() {
    let src = "org 100h
    in al, 60h
    mov bl, al
    in al, 60h
    add bl, al
    in al, 61h         ; tanımsız port
    mov al, bl
    out 70h, al
    hlt
";
    let (mut lab, id, rx) = ac(Ayar::default());
    kom(&mut lab, id, Komut::PortInput { port: 0x60, baytlar: vec![3, 4] });
    derle(&mut lab, id, src);
    calistir(&mut lab, id, &rx, Komut::Run);
    match kom(&mut lab, id, Komut::PortEvents { baslangic: 0 }).veri {
        Veri::Portlar(v) => {
            let ev: Vec<Event> = v.into_iter().map(|(_, e)| e).collect();
            assert_eq!(
                ev,
                vec![
                    Event::In { port: 0x60, value: 3, defined: true },
                    Event::In { port: 0x60, value: 4, defined: true },
                    Event::In { port: 0x61, value: 0xFF, defined: false },
                    Event::Out { port: 0x70, value: 7 },
                ]
            );
        }
        v => panic!("{v:?}"),
    }
    // Geri adım port olaylarını da geri alır.
    kom(&mut lab, id, Komut::StepBack);
    kom(&mut lab, id, Komut::StepBack);
    match kom(&mut lab, id, Komut::PortEvents { baslangic: 0 }).veri {
        Veri::Portlar(v) => assert_eq!(v.len(), 3),
        v => panic!("{v:?}"),
    }
    // Sıfırlama giriş kuyruğunu başa sarar.
    kom(&mut lab, id, Komut::Reset);
    calistir(&mut lab, id, &rx, Komut::Run);
    assert_eq!(yazmac(&mut lab, id).bx & 0xFF, 7);
}

const SONSUZ: &str = "org 100h
    mov ax, 0
dongu:
    inc ax             ; @dongu
    jmp dongu
";

#[test]
fn sonsuz_dongude_duraklatma_devam_durdurma_ve_sinir() {
    let (mut lab, id, rx) = ac(Ayar::default());
    derle(&mut lab, id, SONSUZ);
    let y = kom(&mut lab, id, Komut::Run);
    assert_eq!(y.asama, Asama::Calisiyor);
    std::thread::sleep(Duration::from_millis(100));
    // Çalışırken okuma komutları da yanıtlanır (dilim aralarında).
    let t = Instant::now();
    let r = kom(&mut lab, id, Komut::Registers);
    println!("çalışırken yazmaç okuma: {:?}", t.elapsed());
    assert_eq!(r.asama, Asama::Calisiyor);
    let t = Instant::now();
    let y = kom(&mut lab, id, Komut::Pause);
    let gecikme = t.elapsed();
    println!("duraklatma gecikmesi: {gecikme:?}, adım {}", gor(&y).adim);
    assert_eq!((y.asama, y.neden), (Asama::Duraklatildi, Some(Neden::Duraklat)));
    assert!(gecikme < Duration::from_millis(50));
    assert!(gor(&y).adim > 10_000);
    // Çalışırken derleme geçersiz; durumda değişiklik yok.
    kom(&mut lab, id, Komut::Continue);
    assert!(matches!(
        lab.komut(id, Komut::Assemble { kaynak: SONSUZ.into(), surum: 2 }),
        Err(LabHata::GecersizDurum { asama: Asama::Calisiyor, .. })
    ));
    let t = Instant::now();
    let y = kom(&mut lab, id, Komut::Stop);
    println!("durdurma gecikmesi: {:?}", t.elapsed());
    assert_eq!((y.asama, gor(&y).yazmaclar.ip, gor(&y).adim), (Asama::Hazir, 0x100, 0));
    // Kapatma da çalışırken anında olur.
    kom(&mut lab, id, Komut::Run);
    let t = Instant::now();
    lab.kapat(id).unwrap();
    println!("çalışırken kapatma: {:?}", t.elapsed());
    assert!(t.elapsed() < Duration::from_millis(200));
    drop(rx);

    // Adım sınırı.
    let (mut lab, id, rx) = ac(Ayar { adim_siniri: 100_000, ..Ayar::default() });
    derle(&mut lab, id, SONSUZ);
    let o = calistir(&mut lab, id, &rx, Komut::Run);
    assert_eq!((o.asama, o.neden), (Asama::Bitti, Some(Neden::AdimSiniri)));
    assert_eq!(yazmac(&mut lab, id).ax, 50_000);
}

#[test]
fn hatali_koddan_sonra_yeniden_derleme_ve_derleme_iptali() {
    let (mut lab, id, rx) = ac(Ayar::default());
    derle(&mut lab, id, HESAP);
    // NASM hatası: eski program geçersiz olur.
    match lab.komut(id, Komut::Assemble { kaynak: "org 100h\nmov ax, [\n".into(), surum: 2 }) {
        Err(LabHata::Derleme(_)) => {}
        r => panic!("{r:?}"),
    }
    assert!(matches!(lab.komut(id, Komut::Run), Err(LabHata::GecersizDurum { asama: Asama::Bos, .. })));
    assert!(matches!(lab.komut(id, Komut::Registers), Err(LabHata::GecersizDurum { .. })));
    // Ön denetim reddi (32 bit yazmaç).
    match lab.komut(id, Komut::Assemble { kaynak: "org 100h\nmov eax, 1\n".into(), surum: 3 }) {
        Err(LabHata::Derleme(marty_prototip::nasm::Failure::Reddedildi(_))) => {}
        r => panic!("{r:?}"),
    }
    // Düzeltilmiş kod.
    let y = derle(&mut lab, id, HESAP);
    assert_eq!(y.asama, Asama::Hazir);
    calistir(&mut lab, id, &rx, Komut::Run);
    assert_eq!(yazmac(&mut lab, id).ax, 22);
    // Derleme sürerken yeni derleme: ilki iptal, yalnız ikincisinin sonucu yüklenir.
    let r1 = lab.gonder(id, Komut::Assemble { kaynak: HESAP.into(), surum: 10 }).unwrap();
    let r2 = lab.gonder(id, Komut::Assemble { kaynak: SONSUZ.into(), surum: 11 }).unwrap();
    assert!(matches!(r1.recv().unwrap(), Err(LabHata::DerlemeIptal)));
    let y = r2.recv().unwrap().unwrap();
    assert_eq!(y.asama, Asama::Hazir);
    let g = gor(&kom(&mut lab, id, Komut::StepInto)).clone();
    assert_eq!(g.satir, Some(satir(SONSUZ, "dongu")), "SONSUZ yüklenmeli");
}

#[test]
fn art_arda_oturum_ve_eski_sonuclarin_reddi() {
    let mut lab = Lab::default();
    let mut onceki = None;
    for i in 0..10 {
        let (tx, _rx) = mpsc::sync_channel(OLAY_KUYRUGU);
        let id = lab.ac(Ayar::default(), Some(tx)).unwrap();
        if let Some(e) = onceki {
            // Eski oturuma istek reddedilir.
            match lab.komut(e, Komut::Registers) {
                Err(LabHata::EskiOturum { istenen, etkin }) => assert_eq!((istenen, etkin), (e, Some(id))),
                r => panic!("{r:?}"),
            }
            assert!(lab.kapat(e).is_err());
        }
        if i % 2 == 0 {
            derle(&mut lab, id, HESAP);
            kom(&mut lab, id, Komut::Run);
        }
        onceki = Some(id);
        if i % 3 == 0 {
            lab.kapat(id).unwrap();
            assert!(lab.etkin().is_none());
            onceki = None;
        }
    }
    // Eski nesil olayları: Reset sonrası nesil artar, öncekine ait olaylar ayırt edilebilir.
    let (mut lab, id, rx) = ac(Ayar::default());
    let n1 = derle(&mut lab, id, SONSUZ).nesil;
    kom(&mut lab, id, Komut::Run);
    std::thread::sleep(Duration::from_millis(150));
    let n2 = kom(&mut lab, id, Komut::Stop).nesil;
    assert!(n2 > n1);
    let olaylar: Vec<Olay> = rx.try_iter().collect();
    assert!(olaylar.iter().any(|o| o.nesil == n1 && o.asama == Asama::Calisiyor));
    assert!(olaylar.iter().all(|o| o.nesil <= n2 && o.oturum == id));
    // Arayüz süzgeci: nesil < n2 olan olaylar atılır, Stop sonrası Calisiyor olayı kalmaz.
    let gecerli: Vec<&Olay> = olaylar.iter().filter(|o| o.nesil >= n2).collect();
    assert!(gecerli.iter().all(|o| o.asama != Asama::Calisiyor));
}

#[test]
fn ileri_geri_ileri_tutarliligi() {
    let (mut lab, id, _rx) = ac(Ayar::default());
    derle(&mut lab, id, CAGRI);
    let mut ileri = vec![yazmac(&mut lab, id)];
    let bellek = |lab: &mut Lab| match kom(lab, id, Komut::Memory { segment: LAB_SEG, ofset: 0xFFF0, uzunluk: 16 }).veri {
        Veri::Bellek { baytlar, .. } => baytlar,
        v => panic!("{v:?}"),
    };
    let mut yigin = vec![bellek(&mut lab)];
    loop {
        let y = kom(&mut lab, id, Komut::StepInto);
        ileri.push(gor(&y).yazmaclar.clone());
        yigin.push(bellek(&mut lab));
        if y.asama == Asama::Bitti {
            break;
        }
    }
    let n = ileri.len() - 1;
    for k in (0..n).rev() {
        let y = kom(&mut lab, id, Komut::StepBack);
        assert_eq!(gor(&y).yazmaclar.ax, ileri[k].ax);
        assert_eq!((gor(&y).yazmaclar.ip, gor(&y).yazmaclar.sp), (ileri[k].ip, ileri[k].sp));
        assert_eq!(bellek(&mut lab), yigin[k], "adım {k}");
    }
    assert!(matches!(lab.komut(id, Komut::StepBack), Err(LabHata::GecmisSiniri { .. })));
    for (k, beklenen) in ileri.iter().enumerate().skip(1) {
        let y = kom(&mut lab, id, Komut::StepInto);
        let mut a = gor(&y).yazmaclar.clone();
        let mut b = beklenen.clone();
        a.instructions = 0;
        b.instructions = 0;
        assert_eq!(a, b, "adım {k}");
    }
}

#[test]
fn gecmis_siniri_dolar() {
    let ayar = Ayar {
        gecmis: GecmisSiniri { max_steps: 100, ..GecmisSiniri::default() },
        adim_siniri: 500,
        ..Ayar::default()
    };
    let (mut lab, id, rx) = ac(ayar);
    derle(&mut lab, id, SONSUZ);
    calistir(&mut lab, id, &rx, Komut::Run);
    let ax = yazmac(&mut lab, id).ax;
    let mut geri = 0;
    loop {
        match lab.komut(id, Komut::StepBack) {
            Ok(_) => geri += 1,
            Err(LabHata::GecmisSiniri { en_eski }) => {
                println!("geçmiş sınırı: {geri} geri adım, en eski {en_eski:?}");
                break;
            }
            Err(e) => panic!("{e:?}"),
        }
        assert!(geri <= 100);
    }
    assert_eq!(geri, 100);
    assert_eq!(yazmac(&mut lab, id).ax, ax - 50);
}

#[test]
fn gecersiz_istekler() {
    let (mut lab, id, _rx) = ac(Ayar::default());
    // Program yokken.
    for k in [Komut::Run, Komut::StepInto, Komut::StepBack, Komut::Reset, Komut::Registers, Komut::Continue] {
        assert!(matches!(lab.komut(id, k), Err(LabHata::GecersizDurum { asama: Asama::Bos, .. })));
    }
    derle(&mut lab, id, HESAP);
    // Hazir'da geri adım ve devam geçersiz.
    assert!(matches!(lab.komut(id, Komut::StepBack), Err(LabHata::GecersizDurum { .. })));
    assert!(matches!(lab.komut(id, Komut::Continue), Err(LabHata::GecersizDurum { .. })));
    // Veri satırı ve boş satır komut değildir.
    let veri = satir(HESAP, "veri");
    assert!(matches!(lab.komut(id, Komut::Breakpoint { satir: veri, acik: true }), Err(LabHata::KomutDegil { .. })));
    assert!(matches!(lab.komut(id, Komut::RunToCursor { satir: 999 }), Err(LabHata::KomutDegil { .. })));
    // Bellek ve yığın aralıkları.
    for (o, u) in [(0u16, 0usize), (0, 4097), (0xFFFF, 2)] {
        assert!(matches!(
            lab.komut(id, Komut::Memory { segment: 0, ofset: o, uzunluk: u }),
            Err(LabHata::AralikHatasi(_))
        ));
    }
    assert!(matches!(lab.komut(id, Komut::Stack { sozcuk: 65 }), Err(LabHata::AralikHatasi(_))));
    // Duraklatma çalışmıyorken zararsız.
    assert_eq!(kom(&mut lab, id, Komut::Pause).asama, Asama::Hazir);
}
