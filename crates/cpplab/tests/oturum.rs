//! Oturum yöneticisi sınamaları (0.7.3A). Gerçek C++ dil paketini kullanırlar; bu yüzden
//! `#[ignore]` ile işaretlidir ve paket kuruluyken açıkça çalıştırılır:
//! `cargo test -- --include-ignored` (paket: Program Files ya da geliştirme derlemesinde
//! PRAXBYTE_CPP_PAKET). Paket yoksa sınama atlanmaz, başarısız olur.
//! Yalnız aşağıdaki sabit, zararsız programlar derlenir ve çalıştırılır.
#![cfg(windows)]

use praxbyte_cpplab::kum;
use praxbyte_cpplab::oturum::{Ayar, CppLab, Olay, PaketDurumu};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use praxbyte_cpplab::sabit::{DERLEME_HATASI as HATALI, MERHABA, SONSUZ_DONGU as DONGU};

fn ayar() -> Ayar {
    let mut a = Ayar::urun().expect("ürün ayarı");
    a.gecici_kok = std::env::temp_dir().join("PraxByte-Cpp-Sinama");
    a
}

fn profil(ad: &str) -> (String, u64) {
    (ad.to_string(), 1)
}

fn sessiz(_: Olay) {}

#[test]
fn eski_acilis_yeni_oturumu_ezemez() {
    let lab = CppLab::yeni(ayar());
    let a = lab.acmayi_baslat();
    let b = lab.acmayi_baslat();
    assert_eq!(
        lab.acmayi_bitir(a, profil("a")).unwrap_err().kod,
        "eskiOturum"
    );
    lab.profil_degisti();
    assert_eq!(
        lab.acmayi_bitir(b, profil("b")).unwrap_err().kod,
        "eskiOturum"
    );
    assert_eq!(lab.etkin_oturum(), None);
}

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn paket_hazir_ve_tam_dogrulama_ile_acilir() {
    let lab = CppLab::yeni(ayar());
    assert!(
        matches!(lab.paket_durumu(), PaketDurumu::Hazir { .. }),
        "{:?}",
        lab.paket_durumu()
    );
    let t = Instant::now();
    let o = lab.ac(profil("a")).expect("oturum");
    println!("tam doğrulama + açılış {:?}", t.elapsed());
    lab.kapat(o).unwrap();
}

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn derle_ve_toplu_girdiyle_calistir() {
    let lab = CppLab::yeni(ayar());
    let p = profil("a");
    let o = lab.ac(p.clone()).unwrap();
    let olaylar = Arc::new(Mutex::new(Vec::new()));
    let ol = olaylar.clone();
    let yay = move |x: Olay| ol.lock().unwrap().push(x.tur);
    let d = lab.derle(o, &p, MERHABA, &yay).unwrap();
    assert!(d.basarili, "{}", d.ham_tani);
    let c = lab.calistir(o, &p, d.istek, "Çağrı ğüşİ\n", &yay).unwrap();
    assert_eq!(c.durum, "bitti");
    assert_eq!(c.cikis, 0);
    assert_eq!(c.stdout.replace("\r\n", "\n"), "Merhaba Çağrı ğüşİ\n");
    assert_eq!(
        *olaylar.lock().unwrap(),
        vec!["derleniyor", "bitti", "calisiyor", "bitti"]
    );
    lab.kapat(o).unwrap();
}

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn derleme_hatasi_satir_ve_utf16_sutunuyla_doner() {
    let lab = CppLab::yeni(ayar());
    let p = profil("a");
    let o = lab.ac(p.clone()).unwrap();
    let d = lab.derle(o, &p, HATALI, &sessiz).unwrap();
    assert!(!d.basarili);
    let h = d
        .tanilar
        .iter()
        .find(|t| t.ileti.contains("undeclared identifier 'yok'"))
        .unwrap_or_else(|| panic!("{}", d.ham_tani));
    assert_eq!(h.satir, Some(2));
    // "    int çğü = 1; return " 27 bayt, 24 karakter → 'yok' baytta 28., UTF-16'da 25. sütun.
    assert_eq!(h.sutun_bayt, Some(28));
    assert_eq!(h.sutun, Some(25));
    // Başarısız derlemeden sonra çalıştırılacak derleme yoktur.
    let e = lab.calistir(o, &p, d.istek, "", &sessiz).unwrap_err();
    assert_eq!(e.kod, "derlemeYok");
    lab.kapat(o).unwrap();
}

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn profil_degisince_eski_oturum_ve_baska_profil_reddedilir() {
    let lab = CppLab::yeni(ayar());
    let a = profil("a");
    let o = lab.ac(a.clone()).unwrap();
    // Başka profil bağıyla gelen istek.
    let e = lab.derle(o, &profil("b"), MERHABA, &sessiz).unwrap_err();
    assert_eq!(e.kod, "eskiOturum");
    lab.profil_degisti();
    assert_eq!(lab.etkin_oturum(), None);
    let e = lab.derle(o, &a, MERHABA, &sessiz).unwrap_err();
    assert_eq!(e.kod, "eskiOturum");
    // Yeni oturum yeni kimlik alır; eski kimlik geçersiz kalır.
    let o2 = lab.ac(a.clone()).unwrap();
    assert_ne!(o, o2);
    assert_eq!(lab.kapat(o).unwrap_err().kod, "eskiOturum");
    lab.kapat(o2).unwrap();
}

/// Sonsuz döngüyü derleyip arka planda çalıştırır.
fn dongu_baslat(
    lab: &Arc<CppLab>,
    o: u64,
    p: &(String, u64),
) -> std::thread::JoinHandle<
    Result<praxbyte_cpplab::oturum::CalismaSonucu, praxbyte_cpplab::oturum::CppHata>,
> {
    let d = lab.derle(o, p, DONGU, &sessiz).unwrap();
    assert!(d.basarili, "{}", d.ham_tani);
    let (l, p2, id) = (lab.clone(), p.clone(), d.istek);
    let h = std::thread::spawn(move || l.calistir(o, &p2, id, "", &sessiz));
    std::thread::sleep(Duration::from_millis(300));
    h
}

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn iptal_sonrasi_yeni_islem_calisir() {
    let lab = Arc::new(CppLab::yeni(ayar()));
    let p = profil("a");
    let o = lab.ac(p.clone()).unwrap();
    let h = dongu_baslat(&lab, o, &p);
    let istek = lab.etkin_istek(o).expect("etkin iş");
    // Başka istek kimliğiyle iptal etkisizdir.
    assert!(!lab.iptal(o, istek + 1000).unwrap());
    assert!(lab.iptal(o, istek).unwrap());
    let t = Instant::now();
    let r = h.join().unwrap().unwrap();
    assert_eq!(r.durum, "iptal");
    assert!(
        t.elapsed() < Duration::from_millis(500),
        "{:?}",
        t.elapsed()
    );
    let d = lab.derle(o, &p, MERHABA, &sessiz).unwrap();
    assert!(d.basarili);
    let c = lab.calistir(o, &p, d.istek, "x\n", &sessiz).unwrap();
    assert_eq!(c.stdout.trim_end(), "Merhaba x");
    lab.kapat(o).unwrap();
}

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn es_zamanli_istekte_eski_is_iptal_edilir_ve_sonucu_atilir() {
    let lab = Arc::new(CppLab::yeni(ayar()));
    let p = profil("a");
    let o = lab.ac(p.clone()).unwrap();
    let h = dongu_baslat(&lab, o, &p);
    let t = Instant::now();
    // Yeni derleme süreni iptal eder, onun bitmesini bekler, sonra çalışır.
    let d = lab.derle(o, &p, MERHABA, &sessiz).unwrap();
    assert!(d.basarili);
    let eski = h.join().unwrap().unwrap_err();
    assert_eq!(eski.kod, "eskiIstek");
    println!("eş zamanlı istek: {:?}", t.elapsed());
    lab.kapat(o).unwrap();
}

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn oturum_kapaninca_gecikmis_sonuc_atilir() {
    let lab = Arc::new(CppLab::yeni(ayar()));
    let p = profil("a");
    let o = lab.ac(p.clone()).unwrap();
    let h = dongu_baslat(&lab, o, &p);
    lab.profil_degisti();
    let e = h.join().unwrap().unwrap_err();
    assert_eq!(e.kod, "eskiOturum");
}

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn uygulama_kapanisi_isi_durdurur_ve_kalinti_birakmaz() {
    let profil0 = kum::profil_sayisi();
    let a = ayar();
    let kok = a.gecici_kok.clone();
    let lab = Arc::new(CppLab::yeni(a));
    let p = profil("a");
    let o = lab.ac(p.clone()).unwrap();
    let h = dongu_baslat(&lab, o, &p);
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

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn bozuk_yanlis_surum_ve_eksik_paket_reddedilir() {
    let mut a = ayar();
    a.bildirim_ozeti = "0".repeat(64);
    let e = CppLab::yeni(a).ac(profil("a")).unwrap_err();
    assert_eq!(e.kod, "paketBozuk");
    let mut a = ayar();
    a.surum = "20250101".into();
    let e = CppLab::yeni(a).ac(profil("a")).unwrap_err();
    assert_eq!(e.kod, "paketSurum");
    let mut a = ayar();
    a.paket = std::env::temp_dir().join("PraxByte-olmayan-paket");
    let lab = CppLab::yeni(a);
    assert!(matches!(lab.paket_durumu(), PaketDurumu::Sorunlu(ref h) if h.kod == "paketYok"));
    let e = lab.ac(profil("a")).unwrap_err();
    assert_eq!(e.kod, "paketYok");
    assert!(e.ileti.contains("başka bir derleyici aranmaz"));
}

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn buyuk_kaynak_ve_girdi_reddedilir() {
    let lab = CppLab::yeni(ayar());
    let p = profil("a");
    let o = lab.ac(p.clone()).unwrap();
    let e = lab
        .derle(o, &p, &"a".repeat(256 * 1024 + 1), &sessiz)
        .unwrap_err();
    assert_eq!(e.kod, "kaynakBuyuk");
    let e = lab
        .calistir(o, &p, 0, &"a".repeat(16 * 1024 + 1), &sessiz)
        .unwrap_err();
    assert_eq!(e.kod, "girdiBuyuk");
    lab.kapat(o).unwrap();
}
