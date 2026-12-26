//! Laboratuvar Tauri bağlantısı sınamaları: komut ve yanıt dönüşümleri, oturum ve profil
//! bağlılığı, eski oturum reddi, olay aktarımı ve (özellik açıkken) hata enjeksiyonu.
//! NASM 3.02 gerekir: crates/lab8086/nasm/hazirla-nasm.ps1.

use super::*;
use serde_json::json;
use std::path::PathBuf;
use std::sync::mpsc::Receiver;

const PROFIL: (&str, u64) = ("p1", 1);

/// Sınamalarda geliştirme kopyası kullanılır (uygulama kaynak klasörü yok).
const GELISTIRME_NASM: &str = concat!(
    env!("CARGO_MANIFEST_DIR"),
    "/../../../crates/lab8086/ext/nasm/acik/nasm-3.02/nasm.exe"
);

impl Default for LabState {
    fn default() -> Self {
        LabState::yeni(Ikili {
            yol: GELISTIRME_NASM.into(),
            sha256: NASM_SHA256.into(),
        })
    }
}

fn profil() -> (String, u64) {
    (PROFIL.0.into(), PROFIL.1)
}

fn ac(st: &LabState) -> (u64, Receiver<OlayDto>) {
    let (tx, rx) = mpsc::channel();
    let id = st
        .ac(
            move |o| {
                let _ = tx.send(o);
            },
            profil(),
        )
        .unwrap();
    (id, rx)
}

fn komut(st: &LabState, id: u64, k: serde_json::Value) -> Result<YanitDto, HataDto> {
    let k: KomutDto = serde_json::from_value(k).expect("komut biçimi");
    st.komut(id, &profil(), k.lab()?)
}

fn tamam(st: &LabState, id: u64, k: serde_json::Value) -> YanitDto {
    let ad = k.to_string();
    komut(st, id, k).unwrap_or_else(|e| panic!("{ad}: {e:?}"))
}

fn bekle(rx: &Receiver<OlayDto>, nesil: u32) -> OlayDto {
    loop {
        let o = rx
            .recv_timeout(Duration::from_secs(30))
            .expect("olay gelmedi");
        if o.nesil == nesil && o.asama != "calisiyor" {
            return o;
        }
    }
}

const PROGRAM: &str = "org 100h
    mov ax, 1234h
    mov bx, 0
    call alt
    mov cx, 2
dongu:
    dec cx
    jnz dongu
    mov dx, 60h
    out dx, al
    hlt
alt:
    inc bx
    ret
";

#[test]
fn tam_akis_json_bicimiyle() {
    let st = LabState::default();
    let (id, rx) = ac(&st);
    assert_eq!(st.etkin_oturum(), Some(id));

    let y = tamam(
        &st,
        id,
        json!({"tur": "assemble", "kaynak": PROGRAM, "surum": 5}),
    );
    assert_eq!((y.asama, y.surum), ("hazir", 5));
    let j = serde_json::to_value(&y).unwrap();
    assert_eq!(j["veri"]["tur"], "derlendi");

    let VeriDto::Satirlar { satirlar } = tamam(&st, id, json!({"tur": "sourceMap"})).veri else {
        panic!()
    };
    assert_eq!(
        satirlar[0],
        SatirDto {
            satir: 2,
            ofset: 0x100,
            uzunluk: 3
        }
    );
    assert!(
        satirlar.iter().all(|s| s.satir != 6),
        "etiket satırı komut değil"
    );

    // Kesme noktası ve çalıştırma: olay kesme noktasında durur.
    let y = tamam(
        &st,
        id,
        json!({"tur": "breakpoint", "satir": 9, "acik": true}),
    );
    assert_eq!(y.veri, VeriDto::KesmeNoktalari { satirlar: vec![9] });
    let y = tamam(&st, id, json!({"tur": "run"}));
    assert_eq!(y.asama, "calisiyor");
    let o = bekle(&rx, y.nesil);
    assert_eq!((o.oturum, o.surum, o.asama), (id, 5, "duraklatildi"));
    let n = o.neden.clone().unwrap();
    assert_eq!((n.tur, n.satir), ("kesmeNoktasi", Some(9)));
    let oj = serde_json::to_value(&o).unwrap();
    for alan in [
        "oturum", "nesil", "surum", "sira", "asama", "neden", "adim", "kayip",
    ] {
        assert!(oj.get(alan).is_some(), "olayda {alan} yok: {oj}");
    }

    // Yazmaçlar, bayraklar, bellek, yığın.
    let VeriDto::Gorunum(g) = tamam(&st, id, json!({"tur": "registers"})).veri else {
        panic!()
    };
    assert_eq!(
        (g.yazmaclar.ax, g.yazmaclar.bx, g.yazmaclar.cx, g.satir),
        (0x1234, 1, 0, Some(9))
    );
    // Son komut JNZ; DEC CX'in bıraktığı bayraklar belirlenmiş, tanımsız bayrak yok.
    assert!(g.tanimsiz_bayraklar.is_empty());
    let VeriDto::Bayraklar(b) = tamam(&st, id, json!({"tur": "flags"})).veri else {
        panic!()
    };
    assert!(b.zf);
    let bj = serde_json::to_value(&b).unwrap();
    assert!(bj.get("if").is_some() && bj.get("tanimsiz").is_some());
    let VeriDto::Bellek { fiziksel, baytlar } = tamam(
        &st,
        id,
        json!({"tur": "memory", "segment": 0x100, "ofset": 0x100, "uzunluk": 3}),
    )
    .veri
    else {
        panic!()
    };
    assert_eq!((fiziksel, baytlar), (0x1100, vec![0xB8, 0x34, 0x12]));
    let VeriDto::Yigin { sozcukler } = tamam(&st, id, json!({"tur": "stack", "sozcuk": 2})).veri
    else {
        panic!()
    };
    assert_eq!(sozcukler.len(), 2);

    // Aralık hataları başarılı görünmez.
    let e = komut(
        &st,
        id,
        json!({"tur": "memory", "segment": 0, "ofset": 0, "uzunluk": 5000}),
    )
    .unwrap_err();
    assert_eq!(e.tur, "aralik");
    let e = komut(&st, id, json!({"tur": "runToCursor", "satir": 6})).unwrap_err();
    assert_eq!((e.tur, e.satir), ("komutDegil", Some(6)));

    // Adımlar: Into, Back, Over (CALL), Run to Cursor, port olayları.
    tamam(
        &st,
        id,
        json!({"tur": "breakpoint", "satir": 9, "acik": false}),
    );
    let y = tamam(&st, id, json!({"tur": "stepInto"}));
    let VeriDto::Gorunum(g) = y.veri else {
        panic!()
    };
    assert_eq!(g.satir, Some(10));
    let y = tamam(&st, id, json!({"tur": "stepBack"}));
    let VeriDto::Gorunum(g) = y.veri else {
        panic!()
    };
    assert_eq!(g.satir, Some(9));
    let y = tamam(&st, id, json!({"tur": "runToCursor", "satir": 11}));
    let o = bekle(&rx, y.nesil);
    assert_eq!(o.neden.unwrap().tur, "imlec");
    let VeriDto::Portlar { olaylar } =
        tamam(&st, id, json!({"tur": "portEvents", "baslangic": 0})).veri
    else {
        panic!()
    };
    assert_eq!(olaylar.len(), 1);
    assert_eq!(
        (olaylar[0].yon, olaylar[0].port, olaylar[0].deger),
        ("cikis", 0x60, 0x34)
    );

    let y = tamam(&st, id, json!({"tur": "reset"}));
    assert_eq!(y.asama, "hazir");
    tamam(&st, id, json!({"tur": "stepInto"}));
    tamam(&st, id, json!({"tur": "stepInto"}));
    let y = tamam(&st, id, json!({"tur": "stepOver"}));
    let o = bekle(&rx, y.nesil);
    assert_eq!(o.neden.unwrap().tur, "adimAtlandi");
    let VeriDto::Gorunum(g) = tamam(&st, id, json!({"tur": "registers"})).veri else {
        panic!()
    };
    assert_eq!((g.satir, g.yazmaclar.bx), (Some(5), 1));

    // Sonuna kadar: HLT açıklamalı biter; Stop programı baştan yükler.
    let y = tamam(&st, id, json!({"tur": "continue"}));
    let o = bekle(&rx, y.nesil);
    let n = o.neden.unwrap();
    assert_eq!(
        (o.asama, n.tur, n.durum),
        ("bitti", "islemci", Some("durdu"))
    );
    let y = tamam(&st, id, json!({"tur": "stop"}));
    assert_eq!(y.asama, "hazir");
    let e = komut(&st, id, json!({"tur": "stepBack"})).unwrap_err();
    assert_eq!((e.tur, e.asama), ("gecersizDurum", Some("hazir")));

    st.kapat(id).unwrap();
    assert_eq!(st.etkin_oturum(), None);
    assert_eq!(
        komut(&st, id, json!({"tur": "registers"})).unwrap_err().tur,
        "eskiOturum"
    );
}

#[test]
fn komut_bicimi_dar_ve_sinirli() {
    // Bilinmeyen tür, fazladan alan (ör. yol), eksik alan reddedilir.
    for k in [
        json!({"tur": "calistirDosya", "yol": "C:\\\\x.exe"}),
        json!({"tur": "assemble", "kaynak": "nop", "surum": 1, "nasm": "C:\\\\x.exe"}),
        json!({"tur": "run", "yol": "x"}),
        json!({"tur": "memory", "segment": 0, "ofset": 0}),
        json!({"tur": "memory", "segment": 70000, "ofset": 0, "uzunluk": 1}),
    ] {
        assert!(
            serde_json::from_value::<KomutDto>(k.clone()).is_err(),
            "{k}"
        );
    }
    let buyuk: KomutDto = serde_json::from_value(
        json!({"tur": "assemble", "kaynak": "x".repeat(KAYNAK_EN_COK + 1), "surum": 1}),
    )
    .unwrap();
    assert_eq!(buyuk.lab().unwrap_err().tur, "aralik");
    let port: KomutDto = serde_json::from_value(
        json!({"tur": "portInput", "port": 1, "baytlar": vec![0; PORT_GIRDI_EN_COK + 1]}),
    )
    .unwrap();
    assert_eq!(port.lab().unwrap_err().tur, "aralik");
}

#[test]
fn derleme_hatasi_tanilarla_ve_eski_program_silinir() {
    let st = LabState::default();
    let (id, _rx) = ac(&st);
    tamam(
        &st,
        id,
        json!({"tur": "assemble", "kaynak": PROGRAM, "surum": 1}),
    );
    let e = komut(
        &st,
        id,
        json!({"tur": "assemble", "kaynak": "org 100h\n mov ax,\n", "surum": 2}),
    )
    .unwrap_err();
    assert_eq!(e.tur, "derleme");
    assert_eq!(e.tanilar[0].satir, 2);
    assert!(!e.tanilar[0].mesaj.is_empty());
    // Ön denetim (yalnız regex değil, ama ilk savunma): yasak yönerge NASM'e gitmez.
    let e = komut(
        &st,
        id,
        json!({"tur": "assemble", "kaynak": "%include \"x\"\n", "surum": 3}),
    )
    .unwrap_err();
    assert_eq!((e.tur, e.tanilar[0].kaynak), ("derleme", "denetim"));
    let e = komut(&st, id, json!({"tur": "run"})).unwrap_err();
    assert_eq!((e.tur, e.asama), ("gecersizDurum", Some("bos")));
    st.kapat(id).unwrap();
}

#[test]
fn eski_oturum_ve_profil_degisimi_reddedilir() {
    let st = LabState::default();
    let (a, rx_a) = ac(&st);
    let y = tamam(
        &st,
        a,
        json!({"tur": "assemble", "kaynak": "org 100h\nx: jmp x\n", "surum": 1}),
    );
    tamam(&st, a, json!({"tur": "run"}));
    // Sonsuz döngü sürerken yeni oturum: eski kapanır, eski kimlik reddedilir.
    let (b, rx_b) = ac(&st);
    assert_ne!(a, b);
    assert_eq!(
        komut(&st, a, json!({"tur": "pause"})).unwrap_err().tur,
        "eskiOturum"
    );
    // Eski oturumun kanalı kapanmıştır; yeni oturumdan gelen olaylar yalnız yeni kanala düşer.
    while rx_a.recv_timeout(Duration::from_millis(500)).is_ok() {}
    assert!(y.nesil >= 1);
    // Başka profil anahtarıyla gelen istek reddedilir.
    let k: KomutDto = serde_json::from_value(json!({"tur": "registers"})).unwrap();
    let e = st
        .komut(b, &("p2".into(), 1), k.lab().unwrap())
        .unwrap_err();
    assert_eq!(e.tur, "eskiOturum");
    // Profil değişimi: oturum hemen düşer (kapanış arka planda), sonraki istek reddedilir.
    tamam(
        &st,
        b,
        json!({"tur": "assemble", "kaynak": "org 100h\nx: jmp x\n", "surum": 1}),
    );
    tamam(&st, b, json!({"tur": "run"}));
    st.profil_degisti();
    assert_eq!(st.etkin_oturum(), None);
    assert_eq!(
        komut(&st, b, json!({"tur": "pause"})).unwrap_err().tur,
        "eskiOturum"
    );
    // Kapanış sonrası eski oturumdan olay gelmeye devam etmez (kanal kapanır).
    let son = std::time::Instant::now();
    while rx_b.recv_timeout(Duration::from_millis(500)).is_ok() {
        assert!(
            son.elapsed() < Duration::from_secs(5),
            "eski oturum olay üretmeye devam ediyor"
        );
    }
    // Yeniden giriş.
    let (c, _rx) = ac(&st);
    assert!(c > b);
    st.kapanis();
    assert_eq!(st.etkin_oturum(), None);
}

#[test]
fn tekrarli_ac_kapat() {
    let st = LabState::default();
    for _ in 0..50 {
        let (id, _rx) = ac(&st);
        tamam(
            &st,
            id,
            json!({"tur": "assemble", "kaynak": "org 100h\nx: jmp x\n", "surum": 1}),
        );
        tamam(&st, id, json!({"tur": "run"}));
        st.kapat(id).unwrap();
    }
    assert_eq!(st.etkin_oturum(), None);
}

/// Derleme uyarıları metin, satır ve Türkçe açıklamayla gelir; özgün ileti ayrı alandadır.
#[test]
fn derleme_uyarilari_satir_ve_metinle() {
    let st = LabState::default();
    let (id, _rx) = ac(&st);
    // 3. satırdaki değer bayta sığmıyor: NASM "byte data exceeds bounds" uyarısı.
    let y = tamam(
        &st,
        id,
        json!({"tur": "assemble", "kaynak": "org 100h\nhlt\ndb 300\n", "surum": 1}),
    );
    let j = serde_json::to_value(&y.veri).unwrap();
    assert_eq!(j["uyari"], 1, "{j}");
    let u = &j["uyarilar"][0];
    assert_eq!(
        (u["satir"].as_u64(), u["uyari"].as_bool()),
        (Some(3), Some(true)),
        "{u}"
    );
    assert_eq!(u["kaynak"], "nasm");
    assert_eq!(u["mesaj"], "Değer bu veri boyutuna sığmıyor.");
    let ozgun = u["ozgun"].as_str().unwrap();
    assert!(ozgun.contains("exceeds bounds"), "{ozgun}");
    assert!(
        !ozgun.contains(":\\"),
        "özgün iletide yerel yol var: {ozgun}"
    );
    // Uyarısız program: liste boş, alan yine var.
    let y = tamam(
        &st,
        id,
        json!({"tur": "assemble", "kaynak": "org 100h\nhlt\n", "surum": 2}),
    );
    let j = serde_json::to_value(&y.veri).unwrap();
    assert_eq!(
        (j["uyari"].as_u64(), j["uyarilar"].as_array().map(Vec::len)),
        (Some(0), Some(0))
    );
    st.kapat(id).unwrap();
}

#[test]
fn yerel_yollar_gizlenir() {
    for (girdi, beklenen) in [
        ("C:\\Users\\Ali\\x.asm:3: error: y", "<yol>:3: error: y"),
        (
            "açılamadı: C:\\Users\\Ali Veli\\Masaüstü\\a b\\nasm.exe (5)",
            "açılamadı: <yol> (5)",
        ),
        ("\\\\sunucu\\pay\\nasm.exe bozuk", "<yol> bozuk"),
        (
            "doğrulanamadı (\\\\?\\C:\\Users\\Ali\\Uygulama Klasörü\\nasm\\nasm.exe: bulunamadı)",
            "doğrulanamadı (<yol>: bulunamadı)",
        ),
        ("d:/kum/x.bin", "<yol>"),
        (
            "kaynak.asm:4: warning: ax:bx",
            "kaynak.asm:4: warning: ax:bx",
        ),
        ("mov ax, [bx+si]", "mov ax, [bx+si]"),
    ] {
        assert_eq!(yollari_gizle(girdi), beklenen, "{girdi}");
    }
}

/// NASM yolu kaynak klasöründen çözülür; çözülemezse ya da ikili yoksa derleme yapılmaz.
#[test]
fn nasm_kaynak_klasorunden_cozulur_yoksa_reddedilir() {
    if std::env::var_os("PRAXBYTE_NASM").is_none() {
        let k = std::path::Path::new("D:\\Uygulama Klasörü");
        assert_eq!(nasm_coz(Some(k)).yol, k.join("nasm").join("nasm.exe"));
        assert_eq!(nasm_coz(None).yol, PathBuf::new());
    }
    assert_eq!(nasm_coz(None).sha256, NASM_SHA256);

    let gecici = std::env::temp_dir().join(format!("pb-lab-nasm-yok-{}", std::process::id()));
    for yol in [PathBuf::new(), gecici.join("nasm").join("nasm.exe")] {
        let st = LabState::yeni(Ikili {
            yol,
            sha256: NASM_SHA256.into(),
        });
        let (id, _rx) = ac(&st);
        let e = komut(
            &st,
            id,
            json!({"tur": "assemble", "kaynak": "org 100h\nhlt\n", "surum": 1}),
        )
        .unwrap_err();
        assert_eq!(e.tur, "nasmYok", "{e:?}");
        let ayrinti = e.ayrinti.clone().unwrap_or_default();
        assert!(
            !e.mesaj.contains(":\\") && !ayrinti.contains(":\\"),
            "{e:?}"
        );
        // Laboratuvar oturumu sağlam kalır: istek eski oturum ya da çökme değil, durum hatası alır.
        let e = komut(&st, id, json!({"tur": "registers"})).unwrap_err();
        assert_eq!((e.tur, e.asama), ("gecersizDurum", Some("bos")));
        st.kapat(id).unwrap();
    }
    // Geliştirme kopyası (sınama varsayılanı) sabit özetle doğrulanır ve çalışır.
    assert!(LabState::default().nasm_yolu().is_file());
}

/// Örnek adı, kaynak ve beklenen yazmaç değerleri.
type Ornek<'a> = (&'a str, &'a str, &'a [(&'a str, u64)]);

/// 0.6C.14H hazır örnekler gerçekten derlenir, HLT'ye kadar çalışır ve beklenen sonucu verir.
/// Kaynaklar ön yüzdeki dosyaların kendisidir (src/lab/ornekler).
#[test]
fn hazir_ornekler_derlenir_ve_calisir() {
    macro_rules! ornek {
        ($ad:literal) => {
            (
                $ad,
                include_str!(concat!("../../../src/lab/ornekler/", $ad, ".asm")),
            )
        };
    }
    // (ad, kaynak, beklenen yazmaçlar)
    let ornekler: [Ornek; 49] = [
        (
            ornek!("01-mov-yazmaclar").0,
            ornek!("01-mov-yazmaclar").1,
            &[
                ("ax", 0x1234),
                ("bx", 0x1234),
                ("cx", 0x0207),
                ("dx", 0x0207),
                ("si", 10),
                ("di", 10),
            ],
        ),
        (
            ornek!("02-toplama-cikarma").0,
            ornek!("02-toplama-cikarma").1,
            &[("ax", 12), ("bx", 5), ("cx", 0), ("dx", 0xFFFE)],
        ),
        (
            ornek!("03-kosullu-dallanma").0,
            ornek!("03-kosullu-dallanma").1,
            &[("dx", 1), ("cx", 1)],
        ),
        (
            ornek!("04-loop").0,
            ornek!("04-loop").1,
            &[("ax", 55), ("cx", 0)],
        ),
        (
            ornek!("05-bellek").0,
            ornek!("05-bellek").1,
            &[("cx", 0x1234)],
        ),
        (
            ornek!("06-push-pop").0,
            ornek!("06-push-pop").1,
            &[("ax", 0x2222), ("bx", 0x1111)],
        ),
        (
            ornek!("07-call-ret").0,
            ornek!("07-call-ret").1,
            &[("ax", 16), ("bx", 9), ("dx", 0)],
        ),
        (ornek!("08-dizi").0, ornek!("08-dizi").1, &[]),
        (ornek!("09-sanal-port").0, ornek!("09-sanal-port").1, &[]),
        (
            ornek!("10-carpma").0,
            ornek!("10-carpma").1,
            &[("ax", 54464), ("dx", 1), ("si", 600)],
        ),
        (
            ornek!("11-basamaklar").0,
            ornek!("11-basamaklar").1,
            &[("ax", 776), ("dx", 776)],
        ),
        (ornek!("12-maske").0, ornek!("12-maske").1, &[("bx", 1)]),
        (
            ornek!("13-kaydirma").0,
            ornek!("13-kaydirma").1,
            &[("ax", 370), ("bx", 37), ("dx", 65532)],
        ),
        (
            ornek!("14-bit-sayma").0,
            ornek!("14-bit-sayma").1,
            &[("bx", 4), ("cx", 0)],
        ),
        (
            ornek!("15-genis-toplama").0,
            ornek!("15-genis-toplama").1,
            &[("ax", 18928), ("dx", 2)],
        ),
        (
            ornek!("16-dizi-kopyalama").0,
            ornek!("16-dizi-kopyalama").1,
            &[("ax", 16976), ("cx", 0)],
        ),
        (
            ornek!("17-karakter-arama").0,
            ornek!("17-karakter-arama").1,
            &[("bx", 3), ("cx", 4)],
        ),
        (ornek!("18-xlat").0, ornek!("18-xlat").1, &[("ax", 66)]),
        (
            ornek!("19-kesme").0,
            ornek!("19-kesme").1,
            &[("ax", 42), ("bx", 22)],
        ),
        (
            ornek!("20-parametre").0,
            ornek!("20-parametre").1,
            &[("ax", 18)],
        ),
        (
            ornek!("21-ozyineleme").0,
            ornek!("21-ozyineleme").1,
            &[("ax", 15), ("cx", 5)],
        ),
        (
            ornek!("22-siralama").0,
            ornek!("22-siralama").1,
            &[("ax", 1026), ("bx", 9), ("cx", 0), ("dx", 0)],
        ),
        (
            ornek!("23-buyuk-harf").0,
            ornek!("23-buyuk-harf").1,
            &[("ax", 20299), ("dx", 2)],
        ),
        (
            ornek!("24-tasma").0,
            ornek!("24-tasma").1,
            &[("ax", 150), ("bx", 44)],
        ),
        (
            ornek!("25-mutlak-deger").0,
            ornek!("25-mutlak-deger").1,
            &[("ax", 25)],
        ),
        (
            ornek!("26-inc-dec").0,
            ornek!("26-inc-dec").1,
            &[("ax", 0), ("bx", 0), ("cx", 4)],
        ),
        (
            ornek!("27-isaretli-karsilastirma").0,
            ornek!("27-isaretli-karsilastirma").1,
            &[("bx", 257)],
        ),
        (
            ornek!("28-jcxz").0,
            ornek!("28-jcxz").1,
            &[("ax", 0), ("cx", 0)],
        ),
        (
            ornek!("29-obeb").0,
            ornek!("29-obeb").1,
            &[("ax", 12), ("bx", 12)],
        ),
        (
            ornek!("30-bayt-sirasi").0,
            ornek!("30-bayt-sirasi").1,
            &[("ax", 4660), ("bx", 16961), ("cx", 7)],
        ),
        (
            ornek!("31-segment").0,
            ornek!("31-segment").1,
            &[("bx", 90)],
        ),
        (
            ornek!("32-tablo").0,
            ornek!("32-tablo").1,
            &[("ax", 17), ("di", 6)],
        ),
        (
            ornek!("33-yer-degistirme").0,
            ornek!("33-yer-degistirme").1,
            &[("ax", 8857), ("bx", 4369), ("cx", 34)],
        ),
        (ornek!("34-bcd").0, ornek!("34-bcd").1, &[("ax", 133)]),
        (ornek!("35-aam").0, ornek!("35-aam").1, &[("ax", 13875)]),
        (
            ornek!("36-yarim-yazmac").0,
            ornek!("36-yarim-yazmac").1,
            &[("ax", 4608), ("bx", 13330)],
        ),
        (
            ornek!("37-sayi-tabanlari").0,
            ornek!("37-sayi-tabanlari").1,
            &[("ax", 0), ("bx", 0), ("cx", 10)],
        ),
        (
            ornek!("38-isaret-genisletme").0,
            ornek!("38-isaret-genisletme").1,
            &[("ax", 65531), ("bx", 5)],
        ),
        (
            ornek!("39-indirim").0,
            ornek!("39-indirim").1,
            &[("ax", 335), ("bx", 380)],
        ),
        (
            ornek!("40-bayrak-okuma").0,
            ornek!("40-bayrak-okuma").1,
            &[("ax", 1), ("bx", 0)],
        ),
        (
            ornek!("41-kat-sayma").0,
            ornek!("41-kat-sayma").1,
            &[("ax", 2), ("bx", 6), ("cx", 0)],
        ),
        (
            ornek!("42-iki-indis").0,
            ornek!("42-iki-indis").1,
            &[("ax", 8), ("bx", 2053)],
        ),
        (
            ornek!("43-en-buyuk").0,
            ornek!("43-en-buyuk").1,
            &[("ax", 300), ("cx", 0)],
        ),
        (
            ornek!("44-uzak-isaretci").0,
            ornek!("44-uzak-isaretci").1,
            &[("ax", 7), ("di", 16)],
        ),
        (
            ornek!("45-genis-kaydirma").0,
            ornek!("45-genis-kaydirma").1,
            &[("ax", 32768), ("dx", 3)],
        ),
        (
            ornek!("46-ters-cevirme").0,
            ornek!("46-ters-cevirme").1,
            &[("ax", 17220), ("bx", 16706), ("dx", 4)],
        ),
        (
            ornek!("47-olculen-uzunluk").0,
            ornek!("47-olculen-uzunluk").1,
            &[("ax", 60), ("bx", 0), ("cx", 5)],
        ),
        (
            ornek!("48-tasma-kesmesi").0,
            ornek!("48-tasma-kesmesi").1,
            &[("ax", 128), ("bx", 1), ("sp", 65534)],
        ),
        (
            ornek!("49-yedi-parca").0,
            ornek!("49-yedi-parca").1,
            &[("si", 10), ("cx", 0)],
        ),
    ];
    let st = LabState::default();
    let (id, _rx) = ac(&st);
    for (i, (ad, kaynak, beklenen)) in ornekler.iter().enumerate() {
        let y = tamam(
            &st,
            id,
            json!({"tur": "assemble", "kaynak": kaynak, "surum": i + 1}),
        );
        let j = serde_json::to_value(&y.veri).unwrap();
        assert_eq!(j["uyari"], 0, "{ad}: uyarı {j}");
        tamam(&st, id, json!({"tur": "run"}));
        let mut r = serde_json::Value::Null;
        for _ in 0..200 {
            let y = tamam(&st, id, json!({"tur": "registers"}));
            r = serde_json::to_value(&y).unwrap();
            if y.asama == "bitti" {
                break;
            }
            std::thread::sleep(Duration::from_millis(10));
        }
        assert_eq!(r["asama"], "bitti", "{ad}: {r}");
        assert_eq!(r["neden"]["durum"], "durdu", "{ad}: HLT ile bitmeli {r}");
        let yz = &r["veri"]["yazmaclar"];
        for (ad_y, deger) in beklenen.iter() {
            assert_eq!(yz[ad_y].as_u64(), Some(*deger), "{ad}: {ad_y} {yz}");
        }
        match *ad {
            "05-bellek" => {
                assert_eq!(
                    (
                        yz["bx"].as_u64().unwrap() & 0xFF,
                        yz["dx"].as_u64().unwrap() & 0xFF
                    ),
                    (0x41, 0x42),
                    "{ad}"
                );
            }
            "08-dizi" => {
                assert_eq!(
                    (
                        yz["bx"].as_u64().unwrap() & 0xFF,
                        yz["dx"].as_u64().unwrap() & 0xFF
                    ),
                    (9, 27),
                    "{ad}"
                );
            }
            "09-sanal-port" => {
                assert_eq!(yz["bx"].as_u64().unwrap() & 0xFF, 0xFF, "{ad}");
                let p = tamam(&st, id, json!({"tur": "portEvents", "baslangic": 0}));
                let p = serde_json::to_value(&p.veri).unwrap();
                let o = p["olaylar"].as_array().unwrap();
                let ozet: Vec<_> = o
                    .iter()
                    .map(|e| {
                        (
                            e["yon"].as_str().unwrap().to_owned(),
                            e["port"].as_u64().unwrap(),
                            e["deger"].as_u64().unwrap(),
                        )
                    })
                    .collect();
                assert_eq!(
                    ozet,
                    vec![
                        ("cikis".into(), 0x60, 0x41),
                        ("giris".into(), 0x60, 0xFF),
                        ("cikis".into(), 0x61, 5)
                    ],
                    "{ad}"
                );
            }
            _ => {}
        }
    }
    st.kapat(id).unwrap();
}

#[cfg(feature = "lab-hata-enjeksiyonu")]
mod enjeksiyon {
    use super::*;
    use praxbyte_lab8086::lab::Enjeksiyon;

    fn enjekte(st: &LabState, id: u64, e: Enjeksiyon) -> Result<YanitDto, HataDto> {
        st.komut(id, &profil(), Komut::Enjekte(e))
    }

    #[test]
    fn islemci_paniği_oturumu_kapatir_uygulama_surer() {
        let st = LabState::default();
        let (id, rx) = ac(&st);
        tamam(
            &st,
            id,
            json!({"tur": "assemble", "kaynak": PROGRAM, "surum": 1}),
        );
        let e = enjekte(&st, id, Enjeksiyon::IslemciPanik).unwrap_err();
        assert_eq!(e.tur, "islemciHatasi");
        assert!(e.mesaj.contains("enjekte"), "{}", e.mesaj);
        assert_eq!(st.etkin_oturum(), None);
        // Hata olayı yayımlanmış olabilir; etkin oturum düştüğü için atılmış da olabilir.
        while let Ok(o) = rx.recv_timeout(Duration::from_millis(200)) {
            assert_eq!(o.oturum, id);
        }
        assert_eq!(
            komut(&st, id, json!({"tur": "registers"})).unwrap_err().tur,
            "eskiOturum"
        );
        let (yeni, _rx) = ac(&st);
        tamam(
            &st,
            yeni,
            json!({"tur": "assemble", "kaynak": PROGRAM, "surum": 1}),
        );
        st.kapat(yeni).unwrap();
    }

    #[test]
    fn calisirken_panik_ve_yanitsiz_kapanis() {
        let st = LabState::default();
        let (id, rx) = ac(&st);
        tamam(
            &st,
            id,
            json!({"tur": "assemble", "kaynak": "org 100h\nx: jmp x\n", "surum": 1}),
        );
        enjekte(&st, id, Enjeksiyon::CalisirkenPanik).unwrap();
        tamam(&st, id, json!({"tur": "run"}));
        let o = loop {
            let o = rx
                .recv_timeout(Duration::from_secs(10))
                .expect("hata olayı");
            if o.asama == "hata" {
                break o;
            }
        };
        assert_eq!(o.oturum, id);
        let e = komut(&st, id, json!({"tur": "registers"})).unwrap_err();
        assert_eq!(e.tur, "islemciHatasi");
        assert_eq!(st.etkin_oturum(), None);

        let (id, _rx) = ac(&st);
        let e = enjekte(&st, id, Enjeksiyon::YanitsizKapan).unwrap_err();
        assert_eq!(e.tur, "islemciHatasi");
        assert_eq!(st.etkin_oturum(), None);
    }

    #[test]
    fn derleme_paniği_derleme_hatasi_olur() {
        let st = LabState::default();
        let (id, _rx) = ac(&st);
        enjekte(&st, id, Enjeksiyon::DerlemePanik).unwrap();
        let e = komut(
            &st,
            id,
            json!({"tur": "assemble", "kaynak": PROGRAM, "surum": 1}),
        )
        .unwrap_err();
        assert_eq!(e.tur, "sistem");
        assert!(e.mesaj.contains("enjekte"), "{}", e.mesaj);
        // Oturum sağlam: yeni derleme çalışır.
        tamam(
            &st,
            id,
            json!({"tur": "assemble", "kaynak": PROGRAM, "surum": 2}),
        );
        st.kapat(id).unwrap();
    }
}

#[test]
fn derleme_surerken_kapatma_iptal_doner() {
    let st = LabState::default();
    let (id, _rx) = ac(&st);
    let buyuk: String = (0..4000).map(|i| format!("    mov ax, {i}\n")).collect();
    let st2 = st.clone();
    let bekleyen = std::thread::spawn(move || {
        komut(
            &st2,
            id,
            json!({"tur": "assemble", "kaynak": format!("org 100h\n{buyuk}"), "surum": 1}),
        )
    });
    std::thread::sleep(Duration::from_millis(30));
    st.kapat(id).unwrap();
    let e = bekleyen.join().unwrap().unwrap_err();
    // Olağan kapanış çökme olarak bildirilmez.
    assert!(matches!(e.tur, "iptal" | "eskiOturum"), "{e:?}");
}

/// 0.6C.14H.1: geçmiş kayıtları ve port işlem genişliği gerçek yürütmeden gelir; geri adım
/// gelecekteki kayıtları ve port işlemlerini geçersiz kılar.
#[test]
fn gecmis_kayitlari_ve_port_genisligi() {
    let st = LabState::default();
    let (id, rx) = ac(&st);
    tamam(
        &st,
        id,
        json!({"tur": "portInput", "port": 0x70, "baytlar": [0x11]}),
    );
    tamam(
        &st,
        id,
        json!({"tur": "portInput", "port": 0x71, "baytlar": [0x22]}),
    );
    let kaynak = "org 100h
    mov dx, 60h
    mov ax, 1234h
    out dx, ax
    out 61h, al
    in ax, 70h
    mov di, 200h
    stosw
    mov [di-2], ah
    hlt
";
    tamam(
        &st,
        id,
        json!({"tur": "assemble", "kaynak": kaynak, "surum": 1}),
    );
    let y = tamam(&st, id, json!({"tur": "run"}));
    bekle(&rx, y.nesil);

    let VeriDto::PortIslemleri { islemler } =
        tamam(&st, id, json!({"tur": "portOps", "baslangic": 0})).veri
    else {
        panic!()
    };
    let ozet: Vec<_> = islemler
        .iter()
        .map(|p| (p.yon, p.port, p.deger, p.genislik, p.adim))
        .collect();
    assert_eq!(
        ozet,
        vec![
            ("cikis", 0x60, 0x1234, Some(16), Some(3)),
            ("cikis", 0x61, 0x34, Some(8), Some(4)),
            ("giris", 0x70, 0x2211, Some(16), Some(5)),
        ]
    );
    assert!(islemler[2].tanimli);

    let VeriDto::Gecmis {
        en_eski,
        son,
        kayitlar,
    } = tamam(
        &st,
        id,
        json!({"tur": "history", "baslangic": 1, "adet": 200}),
    )
    .veri
    else {
        panic!()
    };
    assert_eq!((en_eski, son, kayitlar.len()), (1, 9, 9));
    let k2 = &kayitlar[1];
    assert_eq!(
        (k2.adim, k2.satir, k2.once.ax, k2.sonra.ax),
        (2, Some(3), 0, 0x1234)
    );
    // STOSW: 1200h sonra yeniden yazıldı; bu kaydın "yeni" değeri kendi yazdığıdır (11h).
    let stosw = &kayitlar[6];
    assert_eq!(stosw.satir, Some(8));
    let b: Vec<_> = stosw
        .bellek
        .iter()
        .map(|d| (d.adres, d.eski, d.yeni))
        .collect();
    assert_eq!(b, vec![(0x1200, 0, 0x11), (0x1201, 0, 0x22)]);
    let son_yazim: Vec<_> = kayitlar[7]
        .bellek
        .iter()
        .map(|d| (d.adres, d.eski, d.yeni))
        .collect();
    assert_eq!(son_yazim, vec![(0x1200, 0x11, 0x22)]);
    assert_eq!(kayitlar[2].portlar.len(), 1);
    assert!(kayitlar[0].etki.is_some() && kayitlar[0].tanimsiz_bayraklar.is_some());

    // Sayfalama ve sınırlar.
    let VeriDto::Gecmis { kayitlar, .. } = tamam(
        &st,
        id,
        json!({"tur": "history", "baslangic": 8, "adet": 5}),
    )
    .veri
    else {
        panic!()
    };
    assert_eq!(
        kayitlar.iter().map(|k| k.adim).collect::<Vec<_>>(),
        vec![8, 9]
    );
    let e = komut(
        &st,
        id,
        json!({"tur": "history", "baslangic": 1, "adet": 201}),
    )
    .unwrap_err();
    assert_eq!(e.tur, "aralik");

    // Geri adım: IN ve sonrası geri alınınca gelecek kayıtlar ve port işlemi kalkar.
    for _ in 0..5 {
        tamam(&st, id, json!({"tur": "stepBack"}));
    }
    let VeriDto::Gecmis { son, kayitlar, .. } = tamam(
        &st,
        id,
        json!({"tur": "history", "baslangic": 1, "adet": 200}),
    )
    .veri
    else {
        panic!()
    };
    assert_eq!((son, kayitlar.len()), (4, 4));
    let VeriDto::PortIslemleri { islemler } =
        tamam(&st, id, json!({"tur": "portOps", "baslangic": 0})).veri
    else {
        panic!()
    };
    assert_eq!(islemler.len(), 2);
    // Yeniden ileri: giriş kuyruğu geri verildiği için aynı değer okunur.
    tamam(&st, id, json!({"tur": "stepInto"}));
    let VeriDto::PortIslemleri { islemler } =
        tamam(&st, id, json!({"tur": "portOps", "baslangic": 0})).veri
    else {
        panic!()
    };
    assert_eq!(
        (islemler.len(), islemler[2].deger, islemler[2].genislik),
        (3, 0x2211, Some(16))
    );
}

/// 0.6C.14H.1: genişlik alanı günlük kaydını büyütmez (hizalama boşluğuna sığar).
#[test]
fn gecmis_kaydi_boyutu() {
    let n = praxbyte_lab8086::kanca::Journal::entry_size();
    println!("günlük kaydı {n} bayt");
    assert!(n <= 64, "{n}");
}

/// Ön yüzdeki hata rehberi (`src/lab/hataRehberi.ts`) ön denetim kodlarına bağlanır: örnekler bu kodları vermelidir.
#[test]
fn hata_rehberi_ornekleri_on_denetim_kodunu_verir() {
    use praxbyte_lab8086::nasm::{Limits, denetle, turkce};
    let lim = Limits::default();
    for (kaynak, kod) in [
        ("inc [200h]", "DENETIM:BOYUT_BELIRSIZ"),
        ("movv ax, 5", "DENETIM:KOMUT"),
        ("db 'merhaba", "DENETIM:TIRNAK"),
        ("döngü: loop döngü", "DENETIM:ASCII"),
        ("test: nop", "DENETIM:ETIKET"),
        ("dil: db 1", "DENETIM:ETIKET"),
        ("tr3: db 1", "DENETIM:ETIKET"),
        ("r8: db 1", "DENETIM:ETIKET"),
        ("sil db 1", "DENETIM:"),
        ("mov al, [dil]", "DENETIM:SOZCUK"),
        ("mov %ax, 5", "DENETIM:ONISLEMCI"),
        ("mov eax, 5", "DENETIM:SOZCUK"),
    ] {
        let d = denetle(kaynak, &lim).expect_err(kaynak);
        assert!(d[0].ozgun.starts_with(kod), "{kaynak}: {}", d[0].ozgun);
    }
    // NASM 3.02'nin gerçek iletileri; önceki kalıplar bu ikisini tanımıyordu.
    assert!(
        turkce("error: invalid 16-bit effective address").starts_with("Geçersiz bellek adresi")
    );
    assert!(
        turkce("warning: label `x' alone on a line without a colon might be in error")
            .starts_with("Etiketten sonra")
    );
    assert!(
        turkce("error: label, instruction or prefix expected at start of line, found `abs'")
            .starts_with("Satırın başında")
    );
}
