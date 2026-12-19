//! Laboratuvar Tauri bağlantısı sınamaları: komut ve yanıt dönüşümleri, oturum ve profil
//! bağlılığı, eski oturum reddi, olay aktarımı ve (özellik açıkken) hata enjeksiyonu.
//! NASM 3.02 gerekir: crates/lab8086/nasm/hazirla-nasm.ps1.

use super::*;
use serde_json::json;
use std::sync::mpsc::Receiver;

const PROFIL: (&str, u64) = ("p1", 1);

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
