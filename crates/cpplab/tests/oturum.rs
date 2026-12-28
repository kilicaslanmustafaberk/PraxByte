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

// ------------------------------------------------- 0.7.10B: öğrenci dosyası yalnız WASI'de çalışır

/// Küçük, zararsız öğrenci programı: sabit örneklerden biri değildir.
const OGRENCI: &str = "#include <iostream>\n#include <string>\nint main() {\n    std::string ad;\n    std::cout << \"Ad? \" << std::flush;\n    std::getline(std::cin, ad);\n    std::cout << \"Selam \" << ad << '\\n';\n}\n";

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn yerel_derleyici_ogrenci_kodunu_reddeder() {
    let lab = CppLab::yeni(ayar());
    let p = profil("a");
    let o = lab.ac(p.clone()).unwrap();
    for k in [OGRENCI, &MERHABA.replace("Merhaba", "Selam")] {
        assert_eq!(
            lab.derle(o, &p, k, &sessiz).unwrap_err().kod,
            "guvenilmeyen"
        );
    }
    lab.kapat(o).unwrap();
}

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn wasi_paketi_sorunluysa_ogrenci_kodu_calismaz_ornekler_calisir() {
    let mut a = ayar();
    a.wasi.paket = std::env::temp_dir().join("PraxByte-olmayan-paket");
    let mut b = ayar();
    b.wasi.bildirim_ozeti = "0".repeat(64);
    let mut c = ayar();
    c.wasi.surum = "34".into();
    for (mut a, kod) in [(a, "wasiYok"), (b, "wasiBozuk"), (c, "wasiSurum")] {
        a.wasi.eski = None; // Yalnız beklenen paketin hataları sınanır.
        let lab = CppLab::yeni(a);
        let p = profil("a");
        let o = lab.ac(p.clone()).unwrap();
        let e = lab.derle_ogrenci(o, &p, MERHABA, &sessiz).unwrap_err();
        assert_eq!(e.kod, kod, "{}", e.ileti);
        assert!(e.ileti.contains("derlenmedi"), "{}", e.ileti);
        assert!(lab.derle(o, &p, MERHABA, &sessiz).unwrap().basarili);
        lab.kapat(o).unwrap();
    }
}

/// C programı C derleyicisiyle derlenir: C'ye özgü yazım geçer, C++ yazımı hata verir.
#[test]
#[ignore = "iki C++ paketi gerekir"]
fn c_programi_c_standardiyla_derlenir_ve_calisir() {
    let lab = CppLab::yeni(ayar());
    let p = profil("a");
    let o = lab.ac(p.clone()).unwrap();
    // C++'ta hata olan iki şey: `new` adında değişken ve malloc sonucunun dönüştürülmemesi.
    let k = "#include <stdio.h>\n#include <stdlib.h>\nint main(void) {\n    int *new = malloc(3 * sizeof *new);\n    if (!new) return 1;\n    if (scanf(\"%d\", &new[2]) != 1) return 2;\n    printf(\"%ld %d\\n\", __STDC_VERSION__, new[2]);\n    free(new);\n    return 0;\n}\n";
    let d = lab.derle_c(o, &p, k, &sessiz).unwrap();
    assert!(d.basarili, "{}", d.ham_tani);
    let c = lab.calistir(o, &p, d.istek, "41\n", &sessiz).unwrap();
    assert_eq!((c.durum, c.cikis), ("bitti", 0));
    assert_eq!(c.stdout, "201710 41\n");
    let d = lab
        .derle_c(o, &p, "#include <iostream>\nint main() { return 0; }\n", &sessiz)
        .unwrap();
    assert!(!d.basarili && !d.tanilar.is_empty(), "{}", d.ham_tani);
    // Sınır dışı dizi erişimi satırıyla bildirilir.
    let k = "#include <stdio.h>\nint main(void) {\n    int v[3] = {1, 2, 3};\n    int i = 7;\n    printf(\"%d\", v[i]);\n    return 0;\n}\n";
    let d = lab.derle_c(o, &p, k, &sessiz).unwrap();
    let c = lab.calistir(o, &p, d.istek, "", &sessiz).unwrap();
    let t = c.tuzak.unwrap();
    assert_eq!((t.neden.as_str(), t.satir), ("diziSiniri", Some(5)));
}

#[test]
#[ignore = "iki C++ paketi gerekir"]
fn ogrenci_dosyasi_wasi_ortaminda_derlenir_ve_calisir() {
    let lab = CppLab::yeni(ayar());
    let p = profil("a");
    let o = lab.ac(p.clone()).unwrap();
    // Değiştirilmemiş örnek kopyası da öğrenci dosyasıdır.
    for (k, beklenen) in [(OGRENCI, "Ad? Selam Çağrı\n"), (MERHABA, "Merhaba Çağrı\n")] {
        let t = Instant::now();
        let d = lab.derle_ogrenci(o, &p, k, &sessiz).unwrap();
        assert!(d.basarili, "{}", d.ham_tani);
        assert_eq!(d.ortam, "wasi");
        let c = lab.calistir(o, &p, d.istek, "Çağrı\n", &sessiz).unwrap();
        assert_eq!((c.durum, c.cikis, &c.tuzak), ("bitti", 0, &None));
        assert_eq!(c.stdout, beklenen);
        println!("derle + çalıştır {:?}", t.elapsed());
    }
    // Yeni yerel derlemeden sonra eski öğrenci derlemesi çalıştırılamaz.
    let eski = lab.derle_ogrenci(o, &p, OGRENCI, &sessiz).unwrap();
    let yeni = lab.derle(o, &p, MERHABA, &sessiz).unwrap();
    assert_eq!(yeni.ortam, "yerel");
    let e = lab.calistir(o, &p, eski.istek, "", &sessiz).unwrap_err();
    assert_eq!(e.kod, "derlemeYok");
    // Tanı satırı ve UTF-16 sütunu iki ortamda aynı kurala uyar.
    let d = lab.derle_ogrenci(o, &p, HATALI, &sessiz).unwrap();
    assert!(!d.basarili);
    assert!(d
        .tanilar
        .iter()
        .any(|t| (t.satir, t.sutun) == (Some(2), Some(25))));
    lab.kapat(o).unwrap();
}

#[test]
#[ignore = "iki C++ paketi gerekir"]
fn ogrenci_programinin_hatasi_nedeni_ve_satiriyla_doner() {
    let lab = CppLab::yeni(ayar());
    let p = profil("a");
    let o = lab.ac(p.clone()).unwrap();
    let k = "#include <iostream>\n#include <vector>\nint main() {\n    int i = 0;\n    std::cin >> i;\n    std::vector<int> v{1, 2, 3};\n    std::cout << v[static_cast<std::size_t>(i)] << std::endl;\n    int d[3] = {1, 2, 3};\n    std::cout << 6 / (i - 1) << d[i + 1] << std::endl;\n}\n";
    let d = lab.derle_ogrenci(o, &p, k, &sessiz).unwrap();
    assert!(d.basarili, "{}", d.ham_tani);
    for (girdi, neden, satir) in [
        ("1", "sifiraBolme", 9),
        ("2", "diziSiniri", 9),
        ("5", "durduruldu", 7),
    ] {
        let c = lab.calistir(o, &p, d.istek, girdi, &sessiz).unwrap();
        let t = c.tuzak.expect("tuzak");
        assert_eq!((t.neden.as_str(), t.satir), (neden, Some(satir)));
        assert!(!c.stderr.contains('\u{1}'));
    }
    lab.kapat(o).unwrap();
}

#[test]
#[ignore = "iki C++ paketi gerekir"]
fn ogrenci_programi_etkilesimli_calisir_ve_durdurulur() {
    let lab = Arc::new(CppLab::yeni(ayar()));
    let p = profil("a");
    let o = lab.ac(p.clone()).unwrap();
    let d = lab.derle_ogrenci(o, &p, OGRENCI, &sessiz).unwrap();
    let kos = |girdi: Option<&str>| {
        let cikti = Arc::new(Mutex::new(Vec::new()));
        let c2 = cikti.clone();
        let (l, p2, istek) = (lab.clone(), p.clone(), d.istek);
        let h = std::thread::spawn(move || {
            l.calistir_etkilesimli(
                o,
                &p2,
                istek,
                "",
                &sessiz,
                Arc::new(move |x| {
                    if let kum::Olay::Veri(_, v) = x {
                        c2.lock().unwrap().extend(v);
                    }
                }),
            )
        });
        let t = Instant::now();
        while !String::from_utf8_lossy(&cikti.lock().unwrap()).contains("Ad? ") {
            assert!(t.elapsed() < Duration::from_secs(10), "istem gelmedi");
            std::thread::sleep(Duration::from_millis(10));
        }
        let is = lab.etkin_istek(o).unwrap();
        match girdi {
            Some(g) => assert!(lab.girdi_gonder(o, is, Some(g)).unwrap()),
            None => assert!(lab.iptal(o, is).unwrap()),
        }
        h.join().unwrap().unwrap()
    };
    let c = kos(Some("Çağrı\n"));
    assert_eq!((c.durum, c.stdout.as_str()), ("bitti", "Ad? Selam Çağrı\n"));
    assert_eq!(kos(None).durum, "iptal");
    // Profil değişince öğrenci derlemesi de geçersizdir.
    lab.profil_degisti();
    let e = lab.derle_ogrenci(o, &p, OGRENCI, &sessiz).unwrap_err();
    assert_eq!(e.kod, "eskiOturum");
}

/// 0.9.5: kullanıcının değiştirebildiği klasördeki paketle öğrenci kodu derlenmez.
#[test]
#[ignore = "iki C++ paketi gerekir"]
fn korumasiz_paketle_ogrenci_kodu_derlenmez() {
    let mut a = ayar();
    a.wasi.korumali_ust = a.wasi.paket.parent().map(Into::into);
    let lab = CppLab::yeni(a);
    let p = profil("a");
    assert_eq!(lab.ogrenci_paketi_sorunu().unwrap().kod, "wasiKorumasiz");
    let o = lab.ac(p.clone()).unwrap();
    let h = lab
        .derle_ogrenci(o, &p, "int main() {}\n", &sessiz)
        .unwrap_err();
    assert_eq!(h.kod, "wasiKorumasiz");
    lab.kapat(o).unwrap();
}

#[test]
#[ignore = "WASI paketi gerekir"]
fn yalniz_wasi_ile_ornek_ve_dosya_calisir() {
    let mut a = ayar();
    a.paket = a.gecici_kok.join("olmayan-llvm");
    let lab = CppLab::yeni(a);
    let p = profil("wasi");
    assert_eq!(lab.ac(p.clone()).unwrap_err().kod, "paketYok");
    let (o, hata) = lab
        .paketlerle_ac(lab.acmayi_baslat(), p.clone(), true)
        .unwrap();
    // Yerel paket isteğe bağlıdır (0135): hazır örnek de öğrenci paketiyle çalışır.
    assert!(hata.is_none());
    for ornek in [true, false] {
        let d = if ornek {
            lab.derle(o, &p, MERHABA, &sessiz)
        } else {
            lab.derle_ogrenci(o, &p, MERHABA, &sessiz)
        }
        .unwrap();
        assert!(d.basarili, "{}", d.ham_tani);
        assert_eq!(d.ortam, "wasi");
        let c = lab.calistir(o, &p, d.istek, "Çağrı\n", &sessiz).unwrap();
        assert_eq!(c.stdout, "Merhaba Çağrı\n");
    }
    assert!(lab.ogrenci_paketini_dogrula().is_none());
    lab.kapat(o).unwrap();
    // Örnek olmayan kaynak, örnek yoluyla WASI'de de derlenmez.
    let (o, _) = lab
        .paketlerle_ac(lab.acmayi_baslat(), p.clone(), true)
        .unwrap();
    assert!(lab.derle(o, &p, OGRENCI, &sessiz).is_err());
}

/// Önceki paket yeniden indirme istenmeden çalışır; tanınmayan paket çalışmaz.
#[test]
#[ignore = "WASI paketi gerekir"]
fn onceki_paket_yalniz_kayitli_ozetle_kabul_edilir() {
    use praxbyte_cpplab::paket::{Bildirim, BILDIRIM, WASI_BILDIRIM_OZETI, WASI_ESKI, WASI_SURUM};
    let bildirim = std::fs::read_to_string(ayar().wasi.paket.join(BILDIRIM)).unwrap();
    let kurulu = Bildirim::coz(&bildirim).unwrap();
    // Sınanan paket yeni ya da önceki paket olabilir.
    let gercek = if kurulu.alan("surum") == Some(WASI_SURUM) {
        (WASI_SURUM.to_string(), WASI_BILDIRIM_OZETI.to_string())
    } else {
        (WASI_ESKI.0.to_string(), WASI_ESKI.1.to_string())
    };
    for (eski, kod) in [
        (Some(gercek.clone()), None),
        (None, Some("wasiBozuk")),
        (Some(("34".into(), gercek.1.clone())), Some("wasiBozuk")),
    ] {
        let mut a = ayar();
        a.wasi.surum = "99".into();
        a.wasi.bildirim_ozeti = "0".repeat(64);
        a.wasi.eski = eski;
        let sonuc = CppLab::yeni(a).ogrenci_paketini_dogrula();
        assert_eq!(sonuc.map(|e| e.kod), kod);
    }
}
