use super::*;
use praxbyte_cpplab::kum::Sinir;

fn bos_ayar(paket: std::path::PathBuf) -> Ayar {
    Ayar {
        paket,
        bildirim_ozeti: praxbyte_cpplab::paket::BILDIRIM_OZETI.into(),
        surum: praxbyte_cpplab::paket::SURUM.into(),
        gecici_kok: std::env::temp_dir().join("PraxByte-Cpp-Tauri-Sinama"),
        derleme_siniri: Sinir::derleme(),
        calistirma_siniri: Sinir::calistirma(),
    }
}

#[test]
fn ogrenci_kodu_kapali_yalniz_sabit_ornekler_izinli() {
    const { assert!(!KULLANICI_KODU) };
    assert!(kaynak_izinli(sabit::MERHABA).is_ok());
    let e = kaynak_izinli("int main() { return 0; }\n").unwrap_err();
    assert_eq!(e.tur, "kapali");
}

#[test]
fn paket_yoksa_durum_turkce_hata_verir_ve_baska_derleyici_aranmaz() {
    let st = CppState::yeni(bos_ayar(
        std::env::temp_dir().join("PraxByte-olmayan-paket"),
    ));
    let d = PaketDurumuDto::from(st.lab().unwrap().paket_durumu());
    assert!(!d.hazir);
    assert!(!d.kullanici_kodu);
    let h = d.hata.unwrap();
    assert_eq!(h.tur, "paketYok");
    assert!(h.mesaj.contains("C++ dil paketi"), "{}", h.mesaj);
    let e = CppHataDto::from(st.lab().unwrap().ac(("p".into(), 1)).unwrap_err());
    assert_eq!(e.tur, "paketYok");
}

#[test]
fn bos_durum_oturum_ve_is_parcacigi_olusturmaz() {
    let st = CppState::yeni(bos_ayar(
        std::env::temp_dir().join("PraxByte-olmayan-paket"),
    ));
    assert_eq!(st.lab().unwrap().etkin_oturum(), None);
    // Profil değişimi ve kapanış boş durumda güvenle çağrılabilir.
    st.profil_degisti();
    st.kapanis();
}

#[test]
fn dto_alanlari_on_yuz_sozlesmesiyle_ayni() {
    let d = PaketDurumuDto::from(PaketDurumu::Hazir {
        surum: "20261215".into(),
        llvm: "23.1.8".into(),
        dosya: 1,
        bayt: 2,
    });
    let j = serde_json::to_value(&d).unwrap();
    for k in [
        "hazir",
        "surum",
        "llvm",
        "dosya",
        "bayt",
        "hata",
        "kullaniciKodu",
    ] {
        assert!(j.get(k).is_some(), "{k}");
    }
    let o = serde_json::to_value(OlayDto {
        oturum: 1,
        istek: 2,
        tur: "bitti",
    })
    .unwrap();
    assert_eq!(
        o,
        serde_json::json!({"oturum": 1, "istek": 2, "tur": "bitti"})
    );
    let c = serde_json::to_value(CalismaDto {
        oturum: 1,
        istek: 2,
        durum: "bitti",
        cikis: 0,
        stdout: String::new(),
        stderr: String::new(),
        sure_ms: 3,
        tepe_bellek: 4,
    })
    .unwrap();
    assert!(c.get("sureMs").is_some() && c.get("tepeBellek").is_some());
}

#[test]
fn ornek_listesi_yalniz_izinli_kaynaklari_verir() {
    let o = ornekler();
    assert_eq!(o.len(), sabit::ORNEKLER.len() + sabit::KUTUPHANE.len());
    assert!(o.iter().any(|x| x.ad == "iki-sayi-toplam" && x.girdi == "17 25"));
    assert!(o.iter().all(|x| kaynak_izinli(&x.kaynak).is_ok()));
    let ilk = serde_json::to_value(&o[0]).unwrap();
    assert_eq!(ilk["ad"], "merhaba");
    assert!(ilk.get("kaynak").is_some());
}

/// 0.7.3B: C++ komutları uygulama izin listesinde (ACL) yoktu; arayüz "not allowed by ACL"
/// hatası aldı. Kayıtlı her komut derleme bildiriminde ve tauri.conf.json izinlerinde olmalı.
#[test]
fn kayitli_her_komut_izin_listesinde() {
    let main = include_str!("../main.rs");
    let build = include_str!("../../build.rs");
    let conf = include_str!("../../tauri.conf.json");
    let bas = main.find("generate_handler![").expect("generate_handler yok") + 18;
    let son = bas + main[bas..].find(']').unwrap();
    let komutlar: Vec<&str> = main[bas..son]
        .split(',')
        .map(str::trim)
        .filter(|k| !k.is_empty())
        .collect();
    assert!(komutlar.contains(&"cpp_ac"));
    for k in komutlar {
        assert!(build.contains(&format!("\"{k}\"")), "build.rs: {k}");
        let izin = format!("\"allow-{}\"", k.replace('_', "-"));
        assert!(conf.contains(&izin), "tauri.conf.json: {izin}");
    }
}
