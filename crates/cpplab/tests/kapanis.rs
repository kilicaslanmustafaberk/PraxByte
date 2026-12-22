//! Uygulama kapanışı sınaması (0.7.3A). Makinedeki bütün iş klasörlerini ve AppContainer
//! profillerini saydığı için ayrı sınama programındadır: `cargo test` programları sırayla
//! çalıştırır, `oturum.rs` içindeki eşzamanlı sınamalar sayımı bozmaz.
//! Gerçek C++ dil paketi gerekir (`-- --include-ignored`).
#![cfg(windows)]

use praxbyte_cpplab::kum;
use praxbyte_cpplab::oturum::{Ayar, CppLab};
use praxbyte_cpplab::sabit::SONSUZ_DONGU;
use std::sync::Arc;
use std::time::{Duration, Instant};

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn uygulama_kapanisi_isi_durdurur_ve_kalinti_birakmaz() {
    let profil0 = kum::profil_sayisi();
    let mut a = Ayar::urun().expect("ürün ayarı");
    a.gecici_kok = std::env::temp_dir().join("PraxByte-Cpp-Kapanis");
    let kok = a.gecici_kok.clone();
    let lab = Arc::new(CppLab::yeni(a));
    let p = ("a".to_string(), 1);
    let o = lab.ac(p.clone()).unwrap();
    let d = lab.derle(o, &p, SONSUZ_DONGU, &|_| {}).unwrap();
    assert!(d.basarili, "{}", d.ham_tani);
    let (l, p2) = (lab.clone(), p.clone());
    let h = std::thread::spawn(move || l.calistir(o, &p2, d.istek, "", &|_| {}));
    std::thread::sleep(Duration::from_millis(300));
    let t = Instant::now();
    lab.kapanis();
    let kapanis = t.elapsed();
    assert!(h.join().unwrap().is_err());
    assert!(kapanis < Duration::from_secs(1), "{kapanis:?}");
    let kalan = std::fs::read_dir(&kok)
        .map(|rd| {
            rd.flatten()
                .filter(|e| e.file_name().to_string_lossy().starts_with(kum::KOK_ONEKI))
                .count()
        })
        .unwrap_or(0);
    assert_eq!(kalan, 0);
    assert_eq!(kum::profil_sayisi(), profil0);
    println!("kapanış {kapanis:?}");
}
