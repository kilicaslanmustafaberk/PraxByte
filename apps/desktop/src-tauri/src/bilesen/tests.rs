//! Program Files'a yazmayan denemeler. Yönetici onayı ve gerçek izinler Windows Sandbox'ta denenir
//! (`tools/kurulum-deneme`).
use super::*;

struct Alan(PathBuf);
impl Alan {
    fn yeni(ad: &str) -> Self {
        let k = std::env::temp_dir().join(format!("pb bileşen {ad} {}", std::process::id()));
        let _ = std::fs::remove_dir_all(&k);
        std::fs::create_dir_all(&k).unwrap();
        Self(k)
    }
}
impl Drop for Alan {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}
fn yayin() -> Option<PathBuf> {
    let z = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../../../research/cpp-lab/arac/yayin")
        .join(PAKET_DOSYASI);
    z.is_file().then_some(z)
}
fn yaz(yol: &Path, icerik: &str) {
    std::fs::create_dir_all(yol.parent().unwrap()).unwrap();
    std::fs::write(yol, icerik).unwrap();
}

#[test]
fn yetenek_kimlikleri_kurulum_betigiyle_aynidir() {
    let b = include_str!("../../../../../crates/cpplab/kur/Kur-CppPaketi.ps1");
    for s in [DERLEYICI_SID, KOSUCU_SID, paket::WASI_BILDIRIM_OZETI] {
        assert!(b.contains(s), "{s}");
    }
    assert!(PAKET.adres.ends_with(PAKET_DOSYASI) && VC.adres.ends_with(VC_DOSYASI));
    assert!(PAKET_DOSYASI.contains(paket::WASI_SURUM));
    assert!(VC.adres.to_lowercase().contains(VC.ozet));
}

#[test]
fn yayimlanan_arsiv_acilir_dogrulanir_ve_eskisinin_yerine_gecer() {
    let Some(z) = yayin() else {
        eprintln!("yayın arşivi yok; atlandı");
        return;
    };
    let a = Alan::yeni("kur");
    let y = yerler(&a.0);
    yaz(&y.hedef.join("eski.txt"), "eski");
    std::fs::create_dir_all(&y.arsiv).unwrap();
    let k = guvenli_kopya(&z, &y.arsiv, PAKET_DOSYASI, PAKET).expect("özet");
    paketi_ac(&y, &k, false).expect("paket");
    yerine_koy(&y).expect("yer");
    assert!(y.hedef.join("bin/clang.exe").is_file());
    assert!(!y.hedef.join("eski.txt").exists() && !y.eski.exists() && !y.yeni.exists());
    kaldir_klasoru(&a.0).unwrap();
    assert!(!a.0.join("PraxByte").exists());
}

#[test]
fn bozuk_dosya_kurulmaz_ve_kurulu_paket_kalir() {
    let a = Alan::yeni("bozuk");
    let y = yerler(&a.0);
    yaz(&y.hedef.join("kurulu.txt"), "kurulu");
    let z = a.0.join("sahte.zip");
    std::fs::write(&z, b"zip degil").unwrap();
    assert_eq!(kur_yukseltilmis(&a.0, &z, None), Err(Neden::Bozuk.into()));
    // Boyutu doğru, içeriği yanlış.
    std::fs::File::create(&z)
        .unwrap()
        .set_len(PAKET.boyut)
        .unwrap();
    assert_eq!(kur_yukseltilmis(&a.0, &z, None), Err(Neden::Bozuk.into()));
    assert!(denetle(&z, PAKET, &|| false).is_err());
    assert!(y.hedef.join("kurulu.txt").is_file());
    assert!(!y.yeni.exists() && !y.arsiv.exists());
}

#[test]
fn yarim_kalan_degisimde_eski_paket_geri_gelir() {
    let a = Alan::yeni("yarim");
    let y = yerler(&a.0);
    yaz(&y.eski.join("kurulu.txt"), "kurulu");
    assert_eq!(
        kur_yukseltilmis(&a.0, &a.0.join("yok.zip"), None),
        Err(Neden::Bozuk.into())
    );
    assert!(y.hedef.join("kurulu.txt").is_file());
}

#[test]
fn kaldirma_yalniz_paketin_klasorunu_siler() {
    let a = Alan::yeni("kaldir");
    let y = yerler(&a.0);
    yaz(&y.hedef.join("x.txt"), "x");
    let komsu = y.ust.join("baska-paket/y.txt");
    yaz(&komsu, "y");
    kaldir_klasoru(&a.0).unwrap();
    assert!(!y.hedef.exists() && komsu.is_file());
    kaldir_klasoru(&a.0).expect("ikinci kaldırma sorun değildir");
}

#[test]
fn gecersiz_istek_hicbir_sey_yapmaz() {
    let g = Ariza::from(Neden::Gecersiz).kod();
    assert_eq!(yukseltilmis(&[]), g);
    assert_eq!(yukseltilmis(&["sil".into(), "C:/".into()]), g);
}

#[test]
fn yonetici_olmayan_surec_yazmayi_denemez() {
    if yonetici_mi() {
        eprintln!("süreç yönetici; atlandı");
        return;
    }
    let y = Ariza::from(Neden::Yetkisiz).kod();
    assert_eq!(yukseltilmis(&["kaldir".into()]), y);
    assert_eq!(yukseltilmis(&["kur".into(), "yok.zip".into()]), y);
}

fn json(h: Hata) -> serde_json::Value {
    serde_json::to_value(h).unwrap()
}
#[test]
fn neden_cikis_kodundan_aynen_okunur() {
    assert_eq!(Ariza::coz(0), None);
    for n in [Neden::Bozuk, Neden::Yetkisiz, Neden::Yer, Neden::Bilinmeyen] {
        for win in [0, 5, 4551] {
            let a = Ariza { neden: n, win };
            assert_eq!(Ariza::coz(a.kod() as u32), Some(a));
        }
    }
    // Sonlandırılan ya da çöken süreç bir nedenle karıştırılmaz.
    for k in [1, 13, 16, 0xC000_0005, u32::MAX] {
        assert_eq!(Ariza::coz(k), Some(Neden::Bilinmeyen.into()), "{k:#x}");
    }
}

#[test]
fn windows_hatasi_yalniz_anlami_kesinse_nedene_donusur() {
    for (k, n) in [
        (5, Neden::KlasorIzni),
        (32, Neden::Kullanimda),
        (112, Neden::Yer),
        (0x8007_0070, Neden::Yer),
        (225, Neden::Politika),
        (1260, Neden::Politika),
        (4551, Neden::Politika),
        (1618, Neden::BaskaKurulum),
        (0, Neden::Bilinmeyen),
        (1, Neden::Bilinmeyen),
        (87, Neden::Bilinmeyen),
    ] {
        assert_eq!(ariza::win32(k).neden, n, "{k}");
    }
    assert_eq!(ariza::kitaplik(1603).neden, Neden::KitaplikKurulamadi);
    assert_eq!(ariza::kitaplik(5).neden, Neden::KitaplikKurulamadi);
    assert_eq!(ariza::kitaplik(1625).neden, Neden::Politika);
    let h = json(ariza::win32(87).hata());
    assert_eq!(h["kod"], "bilinmeyen");
    assert!(h["ayrinti"].as_str().unwrap().contains("87"));
}

#[test]
fn onay_reddi_yetkisizlik_ve_politika_ayrilir() {
    for (k, n) in [
        (1223, "onayYok"),
        (5, "yetkiYok"),
        (740, "yetkiYok"),
        (1260, "politika"),
        (2, "bilinmeyen"),
    ] {
        assert_eq!(ariza::acilamadi(k, false).kod(), n, "{k}");
    }
    // Standart hesapta izin isteği kapalıysa aynı numara "yönetici izni gerekiyor" demektir.
    assert_eq!(ariza::acilamadi(1260, true).kod(), "yetkiYok");
}

/// Arayüz her nedeni iki dilde anlatır; burada yeni neden eklenince metni de istenir.
#[test]
fn her_nedenin_arayuzde_metni_vardir() {
    let ts = include_str!("../../../src/bilesen/arizalar.ts");
    let mut l: Vec<String> = (10..=20)
        .map(|n| {
            Ariza::coz(0x5000_0000 | n)
                .unwrap()
                .hata()
                .kod()
                .to_string()
        })
        .collect();
    // Doğrudan üretilen kodlar.
    for kaynak in [
        include_str!("../bilesen.rs"),
        include_str!("../yapayzeka_indir.rs"),
    ] {
        for k in [
            "onayYok",
            "uacKapali",
            "dosyaYanlis",
            "dosyaOkunamadi",
            "vcDosyasiYok",
            "vcDosyasiFarkli",
            "mesgul",
            "baglantiYok",
            "baglantiKesildi",
            "diskYazma",
            "sunucu",
            "guvenliBaglanti",
            "indirme",
            "modelBozuk",
        ] {
            if kaynak.contains(&format!("\"{k}\"")) {
                l.push(k.into());
            }
        }
    }
    assert!(l.len() > 20);
    for k in l {
        assert!(
            ts.contains(&format!("case \"{k}\":")) || k == "bilinmeyen",
            "{k}"
        );
    }
}

/// Klasördeki bir dosya açıkken Windows "erişim engellendi" (5) der; neden yine de "kullanımda" olmalıdır.
#[test]
fn dosyasi_acik_paket_degismez_ve_neden_kullanimdadir() {
    let a = Alan::yeni("kullanim");
    let y = yerler(&a.0);
    yaz(&y.yeni.join("yeni.txt"), "yeni");
    let dosya = y.hedef.join("bin/kurulu.txt");
    yaz(&dosya, "kurulu");
    let acik = std::fs::File::open(&dosya).unwrap();
    let (yer, sil) = (yerine_koy(&y), kaldir_klasoru(&a.0));
    drop(acik);
    let engel = Ariza {
        neden: Neden::Kullanimda,
        win: 5,
    };
    assert_eq!(yer, Err(engel));
    assert_eq!(sil, Err(engel));
    assert_eq!(std::fs::read_to_string(&dosya).unwrap(), "kurulu");
}

/// Kurulum hangi adımda kesilirse kesilsin çalışan paket durur; sonraki kurulum artıkları siler.
#[test]
fn kesilen_kurulumdan_kalanlar_calisan_pakete_dokunmaz() {
    let a = Alan::yeni("kesinti");
    let y = yerler(&a.0);
    yaz(&y.hedef.join("kurulu.txt"), "kurulu");
    yaz(&y.yeni.join("bin/yarim.exe"), "yarim");
    yaz(&y.arsiv.join(PAKET_DOSYASI), "yarim");
    assert_eq!(
        kur_yukseltilmis(&a.0, &a.0.join("yok.zip"), None),
        Err(Neden::Bozuk.into())
    );
    assert!(y.hedef.join("kurulu.txt").is_file());
    assert!(!y.yeni.exists() && !y.arsiv.exists());
}

/// Onay verilmezse inen dosya durur ve ikinci deneme yeniden indirmez.
#[test]
fn onay_verilmezse_inen_paket_korunur() {
    let a = Alan::yeni("koru");
    let (zip, h) = (a.0.join(PAKET_DOSYASI), |k| Err(hata(k, "")));
    for (r, kalir) in [
        (h("onayYok"), true),
        (h("yetkiYok"), true),
        (h("bilinmeyen"), true),
        (h("paketBozuk"), false),
        (Ok(()), false),
    ] {
        std::fs::write(&zip, b"x").unwrap();
        sonra_temizle(&a.0, &r);
        assert_eq!(zip.exists(), kalir, "{:?}", r.err().map(|h| h.kod()));
    }
}

#[test]
fn artik_silinince_indirme_klasoru_bosalir() {
    let a = Alan::yeni("artik");
    let b = Bilesenler::yeni(Some(a.0.clone()));
    std::fs::write(yarim_yolu(&a.0.join(PAKET_DOSYASI)), b"12345").unwrap();
    assert_eq!(b.durum().artik, 5);
    temizle(&a.0);
    assert_eq!(b.durum().artik, 0);
}
