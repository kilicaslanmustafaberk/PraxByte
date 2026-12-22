//! İş klasörlerinin silinme sonucu ve disk payı (0.7.14C). Dil paketi gerekmez; yalnız sınamanın
//! kendi geçici klasörü kullanılır.
#![cfg(windows)]

use praxbyte_cpplab::kum::{self, Artik, Calisma};
use praxbyte_cpplab::oturum::{Ayar, CppLab};
use praxbyte_cpplab::sabit::MERHABA;
use std::os::windows::fs::OpenOptionsExt;

#[test]
fn silinemeyen_is_klasoru_unutulmaz_ve_yeniden_denenir() {
    let kok = std::env::temp_dir().join(format!("PraxByte-Cpp-Temizlik-{}", std::process::id()));
    std::fs::create_dir_all(&kok).unwrap();
    let is = Calisma::yeni(&kok).unwrap();
    let yol = is.yol().to_path_buf();
    // Paylaşımsız açılan dosya, virüs tarayıcısının dosyayı kilitlemesini taklit eder.
    let kilit = std::fs::OpenOptions::new()
        .write(true)
        .create(true)
        .truncate(true)
        .share_mode(0)
        .open(yol.join("program.exe"))
        .unwrap();
    drop(is);
    assert!(yol.is_dir(), "kilitli dosya varken klasör silinemez");
    let beklenen = Artik::Klasor(yol.clone());
    assert!(kum::bekleyenleri_sil().contains(&beklenen));
    drop(kilit);
    assert!(!kum::bekleyenleri_sil().contains(&beklenen));
    assert!(!yol.exists());

    let is = Calisma::yeni(&kok).unwrap();
    let yol = is.yol().to_path_buf();
    drop(is);
    assert!(!yol.exists(), "engel yoksa hemen silinir");
    assert!(!kum::bekleyenleri_sil().contains(&Artik::Klasor(yol)));
    std::fs::remove_dir(&kok).unwrap();
}

#[test]
fn bos_alan_okunur() {
    assert!(kum::bos_alan(&std::env::temp_dir()).unwrap() > 0);
    assert_eq!(kum::bos_alan(std::path::Path::new("Q:\\olmayan\\yer")), None);
}

#[test]
#[ignore = "C++ dil paketi gerekir"]
fn yer_yoksa_derleme_baslamaz() {
    let mut a = Ayar::urun().unwrap();
    a.gecici_kok = std::env::temp_dir().join("PraxByte-Cpp-Yer");
    a.en_az_bos_alan = u64::MAX;
    let kok = a.gecici_kok.clone();
    let lab = CppLab::yeni(a);
    let p = ("a".to_string(), 1);
    let o = lab.ac(p.clone()).unwrap();
    let e = lab.derle(o, &p, MERHABA, &|_| {}).unwrap_err();
    assert_eq!(e.kod, "diskDolu");
    assert_eq!(std::fs::read_dir(&kok).unwrap().count(), 0);
    lab.kapat(o).unwrap();
    std::fs::remove_dir(&kok).unwrap();
}
