//! Gerçek MySQL ile çalışan testler `PRAXBYTE_SQL_KLASORU` ister ve `--ignored` ile koşar.

use super::*;

const KURULUM: &str = "CREATE TABLE Kategori (Id INT PRIMARY KEY, Ad VARCHAR(30) NOT NULL);
CREATE TABLE Urun (Id INT AUTO_INCREMENT PRIMARY KEY, Ad VARCHAR(40) NOT NULL, KategoriId INT NULL, Fiyat DECIMAL(10,2), Resim BLOB, FOREIGN KEY (KategoriId) REFERENCES Kategori (Id));
INSERT INTO Kategori VALUES (1, 'İçecek'), (2, 'Kırtasiye');
INSERT INTO Urun (Ad, KategoriId, Fiyat, Resim) VALUES ('Şalgam', 1, 12.50, x'00FF'), ('Defter', 2, 40, NULL), ('Çanta', NULL, 350, NULL);";

#[test]
fn bilinmeyen_motor_ve_kapali_oturum() {
    let m = Motorlar::yeni(Some(std::env::temp_dir().join("praxbyte-olmayan-sql")));
    assert_eq!(m.ac("oracle", "").err().unwrap().kod, "oturum");
    assert_eq!(m.calistir("mysql", "SELECT 1").err().unwrap().kod, "oturum");
    assert!(
        m.ac("mysql", "")
            .err()
            .unwrap()
            .ileti
            .contains("kurulu değil")
    );
    assert_eq!(m.durum().mysql, "yok");
}

#[test]
fn mysql_yolu_ascii_olur_ve_ayni_klasoru_gosterir() {
    let kok = std::env::temp_dir().join(format!("praxbyte-yol-{}", std::process::id()));
    assert_eq!(mysql::guvenli_yol(&kok), kok.clone());
    for ad in [
        "Öğrenci Çalışmalar",
        "Şehir İstanbul Ağustos",
        "Örnek Proje",
        "Ученик 学生",
    ] {
        let k = kok.join(ad);
        std::fs::create_dir_all(&k).unwrap();
        std::fs::write(k.join("iz.txt"), ad).unwrap();
        let kisa = mysql::guvenli_yol(&k);
        // Kısa ad yalnız diskte açıksa ASCII olur; her durumda aynı klasörü gösterir.
        assert_eq!(std::fs::read_to_string(kisa.join("iz.txt")).unwrap(), ad);
    }
    std::fs::remove_dir_all(&kok).unwrap();
}

#[test]
#[ignore = "gerçek MySQL ister"]
fn gercek_mysql() {
    let m = Motorlar::yeni(klasor_coz(None));
    if m.durum().mysql == "yok" {
        m.mysql_kur()
            .unwrap_or_else(|e| panic!("kurulum olmadı: {}", e.kod()));
    }
    let t = std::time::Instant::now();
    let a = m.ac("mysql", KURULUM).unwrap();
    println!("açılış {:?} {}", t.elapsed(), a.surum);
    assert!(a.surum.starts_with("MySQL 8.4"));
    assert_eq!(
        a.tablolar.iter().map(|t| t.ad.as_str()).collect::<Vec<_>>(),
        ["Kategori", "Urun"]
    );
    let u = &a.tablolar[1].sutunlar;
    assert!(u[0].birincil && u[2].bos_olabilir);
    assert_eq!(u[2].hedef, Some(("Kategori".into(), "Id".into())));
    let c = |b: &str| m.calistir("mysql", b).unwrap();
    let ilk = |b: &str| c(b).ifadeler[0].sonuc.clone().unwrap().satirlar;

    let s = ilk("SELECT Ad, Fiyat, KategoriId, Resim FROM Urun ORDER BY Id LIMIT 3");
    assert_eq!((s[0][0].deger.as_str(), s[0][1].tur), ("Şalgam", "ondalik"));
    assert_eq!((s[2][2].tur, s[0][3].deger.as_str()), ("bos", "00FF"));
    let r = c("UPDATE Urun SET Fiyat = Fiyat + 1 WHERE Fiyat < 100;\nSELECT 'a;b' AS x;");
    assert_eq!(r.ifadeler[0].etkilenen, Some(2));
    assert_eq!(r.ifadeler[1].satir, 2);
    // Açık işlem çalıştırmalar arasında sürer ve geri alınır.
    assert!(c("START TRANSACTION; DELETE FROM Urun;").islem_acik);
    assert_eq!(ilk("SELECT COUNT(*) FROM Urun")[0][0].deger, "0");
    assert!(!c("ROLLBACK").islem_acik);
    assert_eq!(ilk("SELECT COUNT(*) FROM Urun")[0][0].deger, "3");
    // Saklı yordam ve tetikleyici.
    let r = c(
        "DELIMITER //\nCREATE PROCEDURE Ucuz(IN sinir INT)\nBEGIN\n  SELECT Ad FROM Urun WHERE Fiyat < sinir ORDER BY Id;\nEND //\nDELIMITER ;\nCALL Ucuz(50);",
    );
    assert!(r.hata.is_none(), "{:?}", r.hata);
    assert_eq!(r.ifadeler[1].sonuc.as_ref().unwrap().toplam, 2);
    assert_eq!(r.ifadeler.len(), 2);
    // Hata satırı betiğe göredir.
    let h = c("SELECT 1;\n\nSELECT Ad\nFORM Urun;").hata.unwrap();
    assert_eq!((h.kod, h.satir), ("sql", Some(4)));
    assert!(h.ileti.starts_with("1064:"));
    // Yetki sınırı.
    for b in [
        "SELECT * FROM mysql.user",
        "CREATE DATABASE baska",
        "SELECT 1 INTO OUTFILE 'C:/x.txt'",
        "SHUTDOWN",
        "SET GLOBAL max_connections = 1",
    ] {
        assert!(c(b).hata.is_some(), "{b}");
    }
    assert_eq!(
        ilk("SELECT LOAD_FILE('C:/Windows/win.ini')")[0][0].tur,
        "bos"
    );
    // Durdurma ve süre sınırı bağlantıyı bozmaz.
    let m2 = m.clone();
    let k = std::thread::spawn(move || {
        std::thread::sleep(Duration::from_millis(600));
        m2.ic.durum.store(IPTAL, Ordering::Release);
    });
    let t = std::time::Instant::now();
    let h = c("SELECT SLEEP(10)").hata.unwrap();
    assert_eq!(h.kod, "iptal");
    assert!(t.elapsed() < Duration::from_secs(4));
    k.join().unwrap();
    let h = c("SELECT COUNT(*) FROM information_schema.COLUMNS a, information_schema.COLUMNS b, information_schema.COLUMNS c").hata.unwrap();
    assert_eq!(h.kod, "sure");
    // Çok satır kısaltılır ama sayılır.
    let r = c(
        "WITH RECURSIVE s(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM s WHERE n < 900) SELECT n FROM s",
    );
    let s = r.ifadeler[0].sonuc.as_ref().unwrap();
    assert_eq!((s.toplam, s.satirlar.len()), (900, 500));
    // Sıfırlama öğrencinin tablolarını kaldırır.
    c("CREATE TABLE Benim (x INT)");
    assert_eq!(m.ac("mysql", KURULUM).unwrap().tablolar.len(), 2);
    let t = std::time::Instant::now();
    m.kapat("mysql");
    println!("kapanış {:?}", t.elapsed());
    assert_eq!(m.durum().mysql, "kapali");
}

/// `tools/sql-motor/dene.mjs` buradan geçer: listedeki betikleri gerçek motorda çalıştırır, sonucu yazar.
#[test]
#[ignore = "gerçek motor ve PRAXBYTE_SQL_DENE ister"]
fn betikleri_dene() {
    let klasor = PathBuf::from(std::env::var_os("PRAXBYTE_SQL_DENE").unwrap());
    let motor = std::env::var("PRAXBYTE_SQL_MOTOR").unwrap();
    let is: Vec<serde_json::Value> =
        serde_json::from_slice(&std::fs::read(klasor.join("is.json")).unwrap()).unwrap();
    let m = Motorlar::yeni(klasor_coz(None));
    let mut l = Vec::new();
    for i in &is {
        let al = |a: &str| i[a].as_str().unwrap();
        let kayit = match m.ac(&motor, al("kurulum")) {
            Err(e) => serde_json::json!({"id": al("id"), "acilis": e}),
            Ok(a) => {
                let c = m.calistir(&motor, al("betik")).unwrap();
                serde_json::json!({"id": al("id"), "surum": a.surum, "tablo": a.tablolar.len(), "calisma": c})
            }
        };
        l.push(kayit);
    }
    m.kapat(&motor);
    std::fs::write(
        klasor.join("sonuc.json"),
        serde_json::to_vec_pretty(&l).unwrap(),
    )
    .unwrap();
}
