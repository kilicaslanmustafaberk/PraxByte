use super::*;

/// Bellek sayacı süreç geneldir: bellek sınırını dolduran sınama, uzun sorguyla aynı anda çalışmaz.
static BELLEK: Mutex<()> = Mutex::new(());

const KUR: &str = "CREATE TABLE Bolum (Id INTEGER PRIMARY KEY, Ad TEXT NOT NULL);
CREATE TABLE Ogrenci (Id INTEGER PRIMARY KEY, Ad TEXT NOT NULL, BolumId INTEGER REFERENCES Bolum(Id), Not_ REAL);
INSERT INTO Bolum VALUES (1, 'Bilgisayar'), (2, 'Elektrik');
INSERT INTO Ogrenci VALUES (1, 'Ada', 1, 90), (2, 'Efe', 2, NULL), (3, 'Ada', NULL, 70.5);";

fn ac() -> (SqlState, u64) {
    let s = SqlState::default();
    let a = s.ac(KUR, false).unwrap();
    (s, a.oturum)
}
fn kos(b: &str) -> Calisma {
    let (s, o) = ac();
    s.calistir(o, b).unwrap()
}
fn kod(b: &str) -> &'static str {
    kos(b).hata.map_or("yok", |h| h.kod)
}
fn deger(sql: &str, ogrenci: &str, sirali: bool) -> Degerlendirme {
    let ek = ["INSERT INTO Ogrenci VALUES (9, 'Can', 1, 40);".to_string()];
    degerlendir(&Arc::default(), KUR, &ek, sql, ogrenci, None, sirali).unwrap()
}

#[test]
fn sorgu_calisir_ve_sema_gorunur() {
    let (s, o) = ac();
    let c = s
        .calistir(o, "SELECT Ad, Not_ FROM Ogrenci ORDER BY Id;\nUPDATE Ogrenci SET Not_ = 50 WHERE Not_ IS NULL;")
        .unwrap();
    assert!(c.hata.is_none());
    let r = c.ifadeler[0].sonuc.as_ref().unwrap();
    assert_eq!((r.toplam, r.sutunlar.len()), (3, 2));
    assert_eq!(r.satirlar[1][1].tur, "bos");
    assert_eq!(r.satirlar[2][1].deger, "70.5");
    assert_eq!((c.ifadeler[1].etkilenen, c.ifadeler[1].satir), (Some(1), 2));
    let t = c.tablolar.iter().find(|t| t.ad == "Ogrenci").unwrap();
    assert_eq!(t.satir, Some(3));
    assert_eq!(t.sutunlar[2].hedef, Some(("Bolum".into(), "Id".into())));
    // Oturum sürer: önceki değişiklik görünür; yeni açılış başlangıca döner.
    let say = "SELECT count(*) FROM Ogrenci WHERE Not_ = 50";
    let al = |c: Calisma| {
        c.ifadeler[0].sonuc.as_ref().unwrap().satirlar[0][0]
            .deger
            .clone()
    };
    assert_eq!(al(s.calistir(o, say).unwrap()), "1");
    let yeni = s.ac(KUR, false).unwrap().oturum;
    assert_eq!(al(s.calistir(yeni, say).unwrap()), "0");
    assert_eq!(s.calistir(o, say).unwrap_err().kod, "oturum");
}

#[test]
fn hata_satiri_ve_sutunu_bulunur_onceki_ifadeler_kalir() {
    let c = kos("SELECT 1;\n\nSELECT Ad\nFROM  Ogrencii;");
    assert_eq!(c.ifadeler.len(), 1);
    let h = c.hata.unwrap();
    assert_eq!((h.kod, h.satir), ("sql", Some(3)));
    assert!(h.ileti.contains("no such table"));
    let h = kos("SELECT 'ş',\n  Soyad FROM Ogrenci").hata.unwrap();
    assert_eq!((h.satir, h.sutun), (Some(2), Some(3)));
    let h = kos("SELECT Ad FROM Ogrenci WHERE Ad = \"Ada\"")
        .hata
        .unwrap();
    assert!(h.ileti.starts_with("no such column"), "{}", h.ileti);
    let h = kos("\nINSERT INTO Ogrenci VALUES (1, 'x', 1, 1)")
        .hata
        .unwrap();
    assert_eq!((h.satir, h.sutun), (Some(2), None));
    assert!(
        kos("INSERT INTO Ogrenci VALUES (8, 'x', 99, 1)")
            .hata
            .unwrap()
            .ileti
            .contains("FOREIGN KEY")
    );
}

/// Dosyaya, eklentiye ve ayarlara giden bütün bilinen yollar kapalıdır.
#[test]
fn dosya_eklenti_ve_ayar_yollari_kapali() {
    let d = std::env::temp_dir().join(format!("praxbyte-sql-{}.db", std::process::id()));
    let y = d.display();
    for b in [
        format!("ATTACH DATABASE '{y}' AS x"),
        "ATTACH ':memory:' AS x".into(),
        format!("VACUUM INTO '{y}'"),
        format!("/* a */ -- b\nVACUUM INTO '{y}'"),
        "PRAGMA journal_mode = WAL".into(),
        "PRAGMA writable_schema = ON".into(),
        "PRAGMA max_page_count = 1000000".into(),
        "PRAGMA hard_heap_limit = 1".into(),
        "PRAGMA foreign_keys = OFF".into(),
        "SELECT load_extension('x')".into(),
        "CREATE VIRTUAL TABLE t USING fts5(a)".into(),
        "SELECT * FROM pragma_database_list".into(),
    ] {
        assert_eq!(kod(&b), "yasak", "{b}");
    }
    for f in ["readfile('x')", "writefile('x', 'y')", "edit('x')"] {
        assert!(
            kos(&format!("SELECT {f}"))
                .hata
                .unwrap()
                .ileti
                .contains("no such function")
        );
    }
    assert!(!d.exists());
    assert_eq!(kod("SELECT name FROM pragma_table_info('Ogrenci')"), "yok");
}

#[test]
fn sinirsiz_sorgu_durur_ve_ortam_kullanilir_kalir() {
    let _k = kilit(&BELLEK);
    let (s, o) = ac();
    let s2 = s.clone();
    let sonsuz =
        "WITH RECURSIVE t(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM t) SELECT count(*) FROM t";
    let is = std::thread::spawn(move || s2.calistir(o, sonsuz).unwrap());
    std::thread::sleep(Duration::from_millis(300));
    s.0.durum.store(IPTAL, Ordering::Relaxed);
    let c = is.join().unwrap();
    assert_eq!(c.hata.unwrap().kod, "iptal");
    assert!(c.sure_ms < 3000);
    assert_eq!(c.tablolar.len(), 2);
    let c = s.calistir(o, "SELECT 1").unwrap();
    assert!(c.hata.is_none());
    // Süre sınırı (kısaltılmış).
    let ort = Ortam::ac(KUR, Arc::default(), Duration::from_millis(200)).unwrap();
    assert_eq!(ort.calistir(sonsuz).1.unwrap().kod, "sure");
}

#[test]
fn bellek_ve_boyut_sinirlari() {
    let _k = kilit(&BELLEK);
    let c = kos(
        "CREATE TABLE b(x); WITH RECURSIVE t(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM t LIMIT 100000)
         INSERT INTO b SELECT zeroblob(50000) FROM t",
    );
    assert_eq!(c.hata.unwrap().kod, "bellek");
    // Geçici tablo da sınırlıdır.
    assert_eq!(
        kod(
            "WITH RECURSIVE t(n, m) AS (SELECT 1, zeroblob(90000) UNION SELECT n + 1, zeroblob(90000) FROM t) SELECT count(*) FROM t"
        ),
        "bellek"
    );
    assert_eq!(kod("SELECT zeroblob(200000)"), "sinir");
    assert_eq!(kod(&"SELECT 1;".repeat(101)), "sinir");
    assert_eq!(kod(&"-".repeat(BETIK_EN_COK + 1)), "sinir");
    let c = kos(
        "WITH RECURSIVE t(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM t LIMIT 1200) SELECT n FROM t",
    );
    let r = c.ifadeler[0].sonuc.as_ref().unwrap();
    assert_eq!((r.toplam, r.satirlar.len()), (1200, SATIR_EN_COK));
}

#[test]
fn ifadeler_dogru_yerden_bolunur() {
    let metin = |s: &str| {
        bol(s)
            .into_iter()
            .map(|x| x.1.to_owned())
            .collect::<Vec<_>>()
    };
    assert_eq!(
        metin("SELECT ';' ; -- a;b\nSELECT [a;b]; /* ; */"),
        ["SELECT ';'", "-- a;b\nSELECT [a;b]"]
    );
    assert_eq!(metin("  ;; \n"), Vec::<String>::new());
    let t = "CREATE TRIGGER t AFTER INSERT ON Ogrenci BEGIN UPDATE Ogrenci SET Not_ = CASE WHEN 1 THEN 2 END; SELECT 1; END";
    assert_eq!(metin(&format!("{t}; SELECT 2")), [t, "SELECT 2"]);
    assert_eq!(kod(&format!("{t}; SELECT 2")), "yok");
    assert_eq!(metin("SELECT 'açık"), ["SELECT 'açık"]);
}

#[test]
fn islem_acik_kalinca_bildirilir_ve_geri_alinir() {
    let (s, o) = ac();
    assert!(
        s.calistir(o, "BEGIN; DELETE FROM Ogrenci;")
            .unwrap()
            .islem_acik
    );
    let c = s
        .calistir(o, "ROLLBACK; SELECT count(*) FROM Ogrenci")
        .unwrap();
    assert!(!c.islem_acik);
    assert_eq!(
        c.ifadeler[1].sonuc.as_ref().unwrap().satirlar[0][0].deger,
        "3"
    );
}

#[test]
fn degerlendirme_farkli_dogrulari_kabul_eder_rastlantiyi_etmez() {
    let c = "SELECT Ad FROM Ogrenci WHERE Not_ >= 70";
    assert!(
        deger(
            c,
            "SELECT o.Ad AS isim FROM Ogrenci o WHERE NOT o.Not_ < 70",
            false
        )
        .dogru
    );
    assert!(
        deger(
            c,
            "SELECT o.Ad AS isim FROM Ogrenci o WHERE NOT o.Not_ < 70",
            false
        )
        .adlar_farkli
    );
    // Görünen veride tutar, veri değişince tutmaz.
    for o in [
        "SELECT Ad FROM Ogrenci WHERE Not_ IS NOT NULL",
        "SELECT 'Ada' UNION ALL SELECT 'Ada'",
    ] {
        let d = deger("SELECT Ad FROM Ogrenci WHERE Not_ >= 70", o, false);
        // İkinci çözüm değişkede de tutar: değişke notu düşük bir kayıt ekler.
        if o.contains("NOT NULL") {
            assert_eq!(d.neden, Some("baskaVeri"));
        }
    }
    let n = |b: &str, g: &str, s| deger(b, g, s).neden;
    assert_eq!(
        n(
            "SELECT Id FROM Ogrenci",
            "SELECT Id, Ad FROM Ogrenci",
            false
        ),
        Some("sutunSayisi")
    );
    assert_eq!(
        n(
            "SELECT Id FROM Ogrenci",
            "SELECT Id FROM Ogrenci WHERE Id > 1",
            false
        ),
        Some("satirSayisi")
    );
    assert_eq!(
        n(
            "SELECT Id, Ad FROM Ogrenci",
            "SELECT Ad, Id FROM Ogrenci",
            false
        ),
        Some("sutunSirasi")
    );
    assert_eq!(
        n(
            "SELECT Id FROM Ogrenci ORDER BY Id DESC",
            "SELECT Id FROM Ogrenci ORDER BY Id",
            true
        ),
        Some("sira")
    );
    assert_eq!(
        n(
            "SELECT Id FROM Ogrenci ORDER BY Id DESC",
            "SELECT Id FROM Ogrenci ORDER BY Id",
            false
        ),
        None
    );
    assert_eq!(n("SELECT 1", "CREATE TABLE z(a)", false), Some("sonucYok"));
    assert_eq!(n("SELECT 1", "SELEC 1", false), Some("hata"));
    assert_eq!(n("SELECT 5", "SELECT 5.0", false), None);
}

#[test]
fn yazma_gorevi_kontrol_sorgusuyla_degerlendirilir() {
    let d = |o: &str| {
        degerlendir(
            &Arc::default(),
            KUR,
            &[],
            "UPDATE Ogrenci SET Not_ = Not_ + 5 WHERE BolumId = 1",
            o,
            Some("SELECT * FROM Ogrenci"),
            false,
        )
        .unwrap()
    };
    assert!(d("UPDATE Ogrenci SET Not_ = 95 WHERE Id = 1").dogru);
    assert!(!d("UPDATE Ogrenci SET Not_ = Not_ + 5").dogru);
    // Kapatılmayan işlem kaydedilmiş sayılmaz.
    assert!(!d("BEGIN; UPDATE Ogrenci SET Not_ = 95 WHERE Id = 1").dogru);
    assert_eq!(d("DROP TABLE Ogrenci").neden, Some("hata"));
}

/// `tools/egitim/sql-ortam-dogrula.mjs` tarafından çalıştırılır; görev dosyasının yolunu o verir.
#[test]
#[ignore = "görev dosyası gerekir (tools/egitim/sql-ortam-dogrula.mjs)"]
fn gorevler_dogru_degerlendirilir() {
    #[derive(serde::Deserialize)]
    struct Gorev {
        id: String,
        kurulum: String,
        degisiklikler: Vec<String>,
        cevap: String,
        kontrol: Option<String>,
        sirali: bool,
        dogru: Vec<String>,
        yanlis: Vec<String>,
    }
    let yol = std::env::var("PRAXBYTE_SQL_GOREVLER").expect("görev dosyası");
    let l: Vec<Gorev> = serde_json::from_str(&std::fs::read_to_string(yol).unwrap()).unwrap();
    let (mut hatali, mut n) = (0, 0);
    for g in &l {
        let sina = |o: &str| {
            degerlendir(
                &Arc::default(),
                &g.kurulum,
                &g.degisiklikler,
                &g.cevap,
                o,
                g.kontrol.as_deref(),
                g.sirali,
            )
        };
        let mut bildir = |ne: &str, o: &str, r: &str| {
            hatali += 1;
            println!("HATA {} {ne}: {r}\n    {}", g.id, o.replace('\n', " "));
        };
        for o in &g.dogru {
            n += 1;
            match sina(o) {
                Ok(d) if d.dogru => {}
                r => bildir(
                    "doğru yazım reddedildi",
                    o,
                    &format!("{r:?}").chars().take(600).collect::<String>(),
                ),
            }
        }
        for o in &g.yanlis {
            n += 1;
            match sina(o) {
                Ok(d) if !d.dogru && d.neden != Some("hata") => {}
                // Kontrol sorgusu olmayan görevde hata, yanlış örneğin kendisinin bozuk olduğunu gösterir.
                Ok(d) if d.dogru => bildir("yanlış kabul edildi", o, ""),
                r => bildir(
                    "yanlış örnek çalışmadı",
                    o,
                    &format!("{r:?}").chars().take(400).collect::<String>(),
                ),
            }
        }
        // Görünen sonucu elle yazan çözüm değişen veride tutmamalıdır.
        if g.kontrol.is_none() {
            let b = sina(&g.cevap).unwrap().beklenen.unwrap();
            let satir = |r: &Vec<Hucre>| {
                let h: Vec<_> = r
                    .iter()
                    .map(|h| match h.tur {
                        "bos" => "NULL".into(),
                        "metin" => format!("'{}'", h.deger.replace('\'', "''")),
                        _ => h.deger.clone(),
                    })
                    .collect();
                format!("({})", h.join(", "))
            };
            let o = if b.satirlar.is_empty() {
                format!("SELECT {} WHERE 0", vec!["1"; b.sutunlar.len()].join(", "))
            } else {
                format!(
                    "VALUES {}",
                    b.satirlar.iter().map(satir).collect::<Vec<_>>().join(", ")
                )
            };
            n += 1;
            let d = sina(&o).unwrap();
            if d.neden != Some("baskaVeri") {
                bildir(
                    "elle yazılan sonuç ayırt edilmedi",
                    &o,
                    &format!("{:?}", d.neden),
                );
            }
        }
    }
    println!("SONUC {} görev, {n} yazım, {hatali} hata", l.len());
    assert_eq!(hatali, 0);
}

#[test]
fn genis_sonuc_uygulama_bellegini_sisirmez() {
    // 40 sütunlu ve 2000 karakterli satırlar: SQLite sınırı içinde kalsa da ekrana kopyalanan metin büyür.
    let sutunlar = vec!["hex(zeroblob(2000))"; 40].join(", ");
    let c = kos(&format!(
        "WITH RECURSIVE s(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM s WHERE n < 400) SELECT {sutunlar} FROM s;"
    ));
    assert!(c.hata.is_none(), "{:?}", c.hata);
    let r = c.ifadeler[0].sonuc.as_ref().unwrap();
    let boyut: usize = r.satirlar.iter().flatten().map(|h| h.deger.len()).sum();
    assert_eq!(r.toplam, 400);
    assert!(
        !r.satirlar.is_empty() && boyut < 2 * SONUC_BOYUTU,
        "{boyut}"
    );
}

#[test]
fn yerel_motorlar_yalniz_klasorden_taninir() {
    let k = std::env::temp_dir().join(format!("pb-motor-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&k);
    let yok = yerel_motorlar(Some(&k));
    assert_eq!(yok.iter().filter(|m| m.bulundu).count(), 1);
    for y in [
        "Microsoft SQL Server/150/Tools/Binn/SqlLocalDB.exe",
        "Microsoft SQL Server/160/Tools/Binn/SqlLocalDB.exe",
        "MySQL/MySQL Server 8.4/bin/mysqld.exe",
    ] {
        let d = k.join(y);
        std::fs::create_dir_all(d.parent().unwrap()).unwrap();
        std::fs::write(d, b"").unwrap();
    }
    let l = yerel_motorlar(Some(&k));
    assert_eq!(l[1].surum.as_deref(), Some("LocalDB 2022"));
    assert_eq!(l[2].surum.as_deref(), Some("MySQL Server 8.4"));
    std::fs::remove_dir_all(&k).unwrap();
}

/// Öğrencinin kendi veritabanı profilde SQL metniyle durur: yazılan metinden aynı veritabanı açılmalı.
#[test]
fn kendi_veritabani_metinden_aynen_acilir() {
    let d = SqlState::default();
    let a = d.ac("", false).unwrap();
    let c = d
        .calistir(
            a.oturum,
            "CREATE TABLE Siparis (Id INTEGER PRIMARY KEY AUTOINCREMENT, Musteri INT REFERENCES Musteri(Id), Tutar REAL, Kdv REAL GENERATED ALWAYS AS (Tutar * 0.2) STORED -- hesap
);
CREATE TABLE Musteri (Id INT PRIMARY KEY, \"Ad Soyad\" TEXT, Ham BLOB);
CREATE VIEW Ozet AS SELECT count(*) AS n FROM Siparis;
CREATE INDEX i1 ON Siparis(Musteri);
CREATE TRIGGER t1 AFTER INSERT ON Siparis BEGIN UPDATE Musteri SET \"Ad Soyad\" = \"Ad Soyad\" || '!' WHERE Id = NEW.Musteri; END;
INSERT INTO Musteri VALUES (1, 'Şule O''Neil; çok
satır', x'00FF'), (2, NULL, NULL);
INSERT INTO Siparis (Musteri, Tutar) VALUES (1, 0.1), (2, 12.5), (2, 3);
DELETE FROM Siparis WHERE Id = 3;",
        )
        .unwrap();
    assert!(c.hata.is_none(), "{:?}", c.hata);
    let m = d.dok(a.oturum).unwrap().unwrap();
    let sorgu = "SELECT * FROM Siparis ORDER BY Id; SELECT * FROM Musteri ORDER BY Id; SELECT * FROM Ozet; SELECT seq FROM sqlite_sequence";
    let al = |o: u64| {
        d.calistir(o, sorgu)
            .unwrap()
            .ifadeler
            .into_iter()
            .map(|i| i.sonuc.unwrap().satirlar)
            .collect::<Vec<_>>()
    };
    let once = al(a.oturum);
    let b = d.ac(&m, true).unwrap();
    assert_eq!(al(b.oturum), once);
    // Aynı veri aynı metni verir; tetikleyici kurulumda çalışıp veriyi değiştirmemiştir.
    assert_eq!(d.dok(b.oturum).unwrap().unwrap(), m);
    // Kurulumdan sonra yabancı anahtar denetimi açıktır.
    let c = d
        .calistir(b.oturum, "INSERT INTO Siparis (Musteri) VALUES (99)")
        .unwrap();
    assert!(c.hata.unwrap().ileti.contains("FOREIGN KEY"));
    // Bitmemiş işlem kaydedilmez.
    d.calistir(b.oturum, "BEGIN; DELETE FROM Siparis;").unwrap();
    assert!(d.dok(b.oturum).unwrap().is_none());
}
