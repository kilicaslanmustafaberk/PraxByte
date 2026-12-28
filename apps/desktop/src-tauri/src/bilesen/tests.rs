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
    assert_eq!(kur_yukseltilmis(&a.0, &z, None), Err(BOZUK));
    // Boyutu doğru, içeriği yanlış.
    std::fs::File::create(&z)
        .unwrap()
        .set_len(PAKET.boyut)
        .unwrap();
    assert_eq!(kur_yukseltilmis(&a.0, &z, None), Err(BOZUK));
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
        Err(BOZUK)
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
    assert_eq!(yukseltilmis(&[]), GECERSIZ);
    assert_eq!(yukseltilmis(&["sil".into(), "C:/".into()]), GECERSIZ);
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
