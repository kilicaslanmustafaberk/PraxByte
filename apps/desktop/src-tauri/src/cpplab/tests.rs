use super::*;
use praxbyte_cpplab::kum::Sinir;

fn bos_ayar(paket: std::path::PathBuf) -> Ayar {
    Ayar {
        wasi: praxbyte_cpplab::oturum::WasiAyar {
            paket: paket.join("yok"),
            bildirim_ozeti: praxbyte_cpplab::paket::WASI_BILDIRIM_OZETI.into(),
            surum: praxbyte_cpplab::paket::WASI_SURUM.into(),
            eski: None,
            korumali_ust: None,
        },
        paket,
        bildirim_ozeti: praxbyte_cpplab::paket::BILDIRIM_OZETI.into(),
        surum: praxbyte_cpplab::paket::SURUM.into(),
        gecici_kok: std::env::temp_dir().join("PraxByte-Cpp-Tauri-Sinama"),
        en_az_bos_alan: 0,
        derleme_siniri: Sinir::derleme(),
        calistirma_siniri: Sinir::calistirma(),
    }
}

#[test]
fn ogrenci_kodu_kapali_yalniz_sabit_ornekler_izinli() {
    // Ürün derlemesinde kapalıdır; yalnız açıkça seçilen sınama özelliği açar.
    const { assert!(KULLANICI_KODU == cfg!(any(feature = "ogrenci-sinama", feature = "ogrenci-kodu"))) };
    assert!(kaynak_izinli(sabit::MERHABA).is_ok());
    // Yerel derleyici yolu, öğrenci kodu açık olsa bile yalnız sabit örneği kabul eder.
    let e = kaynak_izinli("int main() { return 0; }\n").unwrap_err();
    assert_eq!(e.tur, "kapali");
}

fn cpplab_paket_durumu(st: &CppState) -> PaketDurumuDto {
    paket_durumu(st.lab().unwrap())
}

/// Komutların hangi yola gittiği: dosya komutu yalnız `derle_ogrenci`, metin komutu yalnız
/// `derle` çağırır.
#[test]
fn dosya_komutu_yerel_derleyiciye_gitmez() {
    let main = include_str!("../main.rs");
    let govde = |ad: &str| {
        let bas = main.find(&format!("async fn {ad}(")).unwrap();
        let son = main[bas..].find("#[tauri::command]").unwrap();
        &main[bas..bas + son]
    };
    let dosya = govde("cpp_dosya_derle");
    assert!(dosya.contains(".derle_ogrenci(") && !dosya.contains(".derle("));
    let c = govde("c_derle");
    assert!(c.contains(".derle_c(") && c.contains("ogrenci_izni()") && !c.contains(".derle("));
    let ino = govde("arduino_derle");
    assert!(
        ino.contains(".derle_ogrenci(")
            && ino.contains("ogrenci_izni()")
            && !ino.contains(".derle(")
    );
    let metin = govde("cpp_derle");
    assert!(metin.contains(".derle(") && metin.contains("kaynak_izinli("));
}

#[test]
fn paket_yoksa_durum_turkce_hata_verir_ve_baska_derleyici_aranmaz() {
    let st = CppState::yeni(bos_ayar(
        std::env::temp_dir().join("PraxByte-olmayan-paket"),
    ));
    let d = PaketDurumuDto::from(st.lab().unwrap().paket_durumu());
    assert!(!d.hazir);
    assert_eq!(d.kullanici_kodu, KULLANICI_KODU);
    let o = cpplab_paket_durumu(&st);
    if KULLANICI_KODU {
        assert_eq!(o.ogrenci_hata.unwrap().tur, "wasiYok");
    } else {
        assert!(o.ogrenci_hata.is_none());
    }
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
        "ogrenciHata",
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
        tuzak: Some(TuzakDto {
            neden: "sifiraBolme".into(),
            satir: Some(5),
        }),
    })
    .unwrap();
    assert!(c.get("sureMs").is_some() && c.get("tepeBellek").is_some());
    assert_eq!(
        c["tuzak"],
        serde_json::json!({"neden": "sifiraBolme", "satir": 5})
    );
}

#[test]
fn ornek_listesi_yalniz_izinli_kaynaklari_verir() {
    let o = ornekler();
    assert_eq!(o.len(), sabit::ORNEKLER.len() + sabit::KUTUPHANE.len());
    assert!(
        o.iter()
            .any(|x| x.ad == "iki-sayi-toplam" && x.girdi == "17 25")
    );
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
    let bas = main
        .find("generate_handler![")
        .expect("generate_handler yok")
        + 18;
    let son = bas + main[bas..].find(']').unwrap();
    let komutlar: Vec<&str> = main[bas..son]
        .split(',')
        .map(str::trim)
        .filter(|k| !k.is_empty())
        // Modül yolu (`sqlortam::sql_ac`) komut adına girmez.
        .map(|k| k.rsplit("::").next().unwrap_or(k))
        .collect();
    assert!(komutlar.contains(&"cpp_ac") && komutlar.contains(&"sql_ac"));
    for k in komutlar {
        assert!(build.contains(&format!("\"{k}\"")), "build.rs: {k}");
        let izin = format!("\"allow-{}\"", k.replace('_', "-"));
        assert!(conf.contains(&izin), "tauri.conf.json: {izin}");
    }
}

/// Yalnız sistem geçici klasöründe, bu önekle açtığı profil alanını siler.
struct ProfilAlani(std::path::PathBuf);

impl ProfilAlani {
    fn yeni(ad: &str) -> ProfilAlani {
        let p = std::env::temp_dir().join(format!("praxbyte-cpp-test-{ad}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&p);
        ProfilAlani(p)
    }
}

impl Drop for ProfilAlani {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

fn taslak(id: &str, kod: &str) -> crate::storage::Draft {
    serde_json::from_value(serde_json::json!({
        "id": id, "code": kod, "context": {"language": "cpp", "step": 0,
        "view": {"anchor": {"line": 1, "column": 1}, "head": {"line": 1, "column": 1}, "scrollTop": 0.0}}
    }))
    .unwrap()
}

#[test]
fn dosya_kaynagi_izin_surum_ve_profile_bagli() {
    let alan = ProfilAlani::yeni("kaynak");
    let p = Profiles::new(Some(alan.0.clone()));
    let a = p.create("Bir", 0).unwrap();
    let b = p.create("İki", 1).unwrap();
    let k = p.open(a.id.as_str()).unwrap().session;
    let r1 = p.save_draft(&k, 0, &taslak("cpp-ödev", "ilk ğüş")).unwrap();

    // Kapalıyken dosya var olsa da olmasa da yanıt aynıdır.
    for ad in ["cpp-ödev", "cpp-yok", "../x"] {
        let e = dosya_kaynagi(false, &p, &k, ad, r1).unwrap_err();
        assert_eq!(e.tur, "kapali");
    }
    let oku = |k: &SessionKey, ad: &str, r| dosya_kaynagi(true, &p, k, ad, r);
    assert_eq!(oku(&k, "cpp-ödev", r1).unwrap(), "ilk ğüş");
    assert_eq!(oku(&k, "cpp-yok", r1).unwrap_err().tur, "dosyaYok");
    assert_eq!(oku(&k, "../x", r1).unwrap_err().tur, "dosyaYok");

    // Yeni kayıttan sonra eski sürüm derlenemez; okuma sürümü ilerletmez.
    let r2 = p.save_draft(&k, r1, &taslak("cpp-ödev", "yeni")).unwrap();
    assert_eq!(oku(&k, "cpp-ödev", r1).unwrap_err().tur, "eskiSurum");
    assert_eq!(oku(&k, "cpp-ödev", r2).unwrap(), "yeni");
    assert_eq!(oku(&k, "cpp-ödev", r2).unwrap(), "yeni");

    // Çöp kutusundaki dosya derlenemez.
    let r3 = p.delete_draft(&k, r2, "cpp-ödev").unwrap();
    assert_eq!(oku(&k, "cpp-ödev", r3).unwrap_err().tur, "dosyaYok");

    // Profil değişince eski anahtar da yeni profil de bu dosyaya ulaşamaz.
    let r4 = p.cpp_restore(&k, r3, "cpp-ödev").unwrap();
    p.close_active().unwrap();
    let k2 = p.open(b.id.as_str()).unwrap().session;
    // Depo, geçersiz oturumu ve eski kayıt sürümünü aynı hatayla reddeder.
    assert_eq!(oku(&k, "cpp-ödev", r4).unwrap_err().tur, "eskiSurum");
    assert_eq!(oku(&k2, "cpp-ödev", 0).unwrap_err().tur, "dosyaYok");
}

/// Gerçek paket gerekir. İzin yalnız bu sınamada açılır; metinler sınamanın kendi metinleridir.
#[test]
#[ignore = "kurulu C++ dil paketi gerekir"]
fn kayitli_dosya_gercek_paketle_derlenir_ve_tanisi_dogru_sutundadir() {
    let alan = ProfilAlani::yeni("derle");
    let p = Profiles::new(Some(alan.0.join("profil")));
    let a = p.create("Bir", 0).unwrap();
    let k = p.open(a.id.as_str()).unwrap().session;
    let lab = CppLab::yeni(Ayar {
        gecici_kok: alan.0.join("is"),
        ..Ayar::urun().unwrap()
    });
    let bag = (k.profile_id.clone(), k.epoch);
    let o = lab.ac(bag.clone()).unwrap();

    let r1 = p
        .save_draft(&k, 0, &taslak("cpp-ödev", sabit::MERHABA))
        .unwrap();
    let kaynak = dosya_kaynagi(true, &p, &k, "cpp-ödev", r1).unwrap();
    // Dosya bir sabit örneğin birebir kopyası olsa da öğrenci yolundan gider.
    let d = lab.derle_ogrenci(o, &bag, &kaynak, &|_| {}).unwrap();
    assert!(d.basarili, "{}", d.ham_tani);
    assert_eq!(d.ortam, "wasi");
    let c = lab.calistir(o, &bag, d.istek, "Çağrı", &|_| {}).unwrap();
    assert_eq!((c.durum, c.cikis), ("bitti", 0));
    assert!(c.stdout.contains("Çağrı"), "{}", c.stdout);

    // Hatadan önce Türkçe harf ve UTF-16'da iki birim tutan karakter var.
    let hatali = "int main() {\n    const char* s = \"ğüşİ😀\"; yok;\n}\n";
    let r2 = p.save_draft(&k, r1, &taslak("cpp-ödev", hatali)).unwrap();
    let kaynak = dosya_kaynagi(true, &p, &k, "cpp-ödev", r2).unwrap();
    let d = lab.derle_ogrenci(o, &bag, &kaynak, &|_| {}).unwrap();
    assert!(!d.basarili);
    let t = d.tanilar.iter().find(|t| t.tur.ad() == "hata").unwrap();
    let satir = hatali.lines().nth(1).unwrap();
    let beklenen = satir[..satir.find("yok").unwrap()].encode_utf16().count() as u32 + 1;
    assert_eq!((t.satir, t.sutun), (Some(2), Some(beklenen)));
    lab.kapanis();
}

/// 0.7.12: kısa aralıkla gelen son parça, ardından hiçbir olay gelmese de gönderilir. Eskiden
/// program yeni girdi beklerken yanıtı ekranda görünmüyordu.
#[test]
fn canli_ciktinin_son_parcasi_yeni_olay_beklemeden_gonderilir() {
    let (gonder, al) = std::sync::mpsc::channel();
    let (isleyici, _son) = yayici(move |tur, veri| {
        let _ = gonder.send((tur, veri));
    });
    let veri = |m: &str| kum::Olay::Veri(kum::Akis::Cikti, m.as_bytes().to_vec());
    isleyici(kum::Olay::Bekliyor(true));
    isleyici(veri("Toplam 17\n"));
    isleyici(veri("Sayı: "));
    let mut gelen = Vec::new();
    while let Ok((tur, v)) = al.recv_timeout(Duration::from_millis(500)) {
        if tur == "cikti" {
            gelen.extend(v);
        }
    }
    assert_eq!(String::from_utf8(gelen).unwrap(), "Toplam 17\nSayı: ");
}
