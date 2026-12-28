//! Gerçek MySQL ile çalışan testler `PRAXBYTE_SQL_KLASORU` ister ve `--ignored` ile koşar. Klasör test
//! araçlarının işaretlediği bir sınama alanı değilse durur (tools/test/koruma.mjs). Çalışma alanlarının
//! kalıcılığı gerçek motor olmadan, aynı protokolü konuşan sahte sunucuyla denenir.

use super::*;
use std::collections::BTreeMap;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};

const PROFIL: &str = "0123456789abcdef0123456789abcdef";
const BASKA: &str = "fedcba9876543210fedcba9876543210";

const KURULUM: &str = "CREATE TABLE Kategori (Id INT PRIMARY KEY, Ad VARCHAR(30) NOT NULL);
CREATE TABLE Urun (Id INT AUTO_INCREMENT PRIMARY KEY, Ad VARCHAR(40) NOT NULL, KategoriId INT NULL, Fiyat DECIMAL(10,2), Resim BLOB, FOREIGN KEY (KategoriId) REFERENCES Kategori (Id));
INSERT INTO Kategori VALUES (1, 'İçecek'), (2, 'Kırtasiye');
INSERT INTO Urun (Ad, KategoriId, Fiyat, Resim) VALUES ('Şalgam', 1, 12.50, x'00FF'), ('Defter', 2, 40, NULL), ('Çanta', NULL, 350, NULL);";

#[test]
fn bilinmeyen_motor_ve_kapali_oturum() {
    let m = Motorlar::yeni(Some(std::env::temp_dir().join("praxbyte-olmayan-sql")));
    let ac = |motor: &str| m.ac(motor, PROFIL, "fark", "", &AcmaKipi::Ac);
    assert_eq!(ac("oracle").err().unwrap().kod, "oturum");
    assert_eq!(
        m.calistir("mysql", PROFIL, "SELECT 1").err().unwrap().kod,
        "oturum"
    );
    assert!(ac("mysql").err().unwrap().ileti.contains("kurulu değil"));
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
    let m = Motorlar::yeni(Some(sinama_klasoru()));
    if m.durum().mysql == "yok" {
        m.mysql_kur()
            .unwrap_or_else(|e| panic!("kurulum olmadı: {}", e.kod()));
    }
    let t = std::time::Instant::now();
    let ac = |alan: &str, kip: AcmaKipi| m.ac("mysql", PROFIL, alan, KURULUM, &kip).unwrap();
    let a = ac("deneme", AcmaKipi::Ac);
    println!("açılış {:?} {}", t.elapsed(), a.surum);
    assert!(a.surum.starts_with("MySQL 8.4"));
    assert_eq!(
        a.tablolar.iter().map(|t| t.ad.as_str()).collect::<Vec<_>>(),
        ["Kategori", "Urun"]
    );
    let u = &a.tablolar[1].sutunlar;
    assert!(u[0].birincil && u[2].bos_olabilir);
    assert_eq!(u[2].hedef, Some(("Kategori".into(), "Id".into())));
    let c = |b: &str| m.calistir("mysql", PROFIL, b).unwrap();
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
    // Öğrencinin tablosu yeniden açılışta ve motor kapanıp açılınca durur; başka profil göremez.
    c(
        "CREATE TABLE Benim (x INT, m TEXT, b BLOB); INSERT INTO Benim VALUES (1, 'a\\'b\\\\\nç', x'00FF');",
    );
    assert_eq!(ac("deneme", AcmaKipi::Ac).tablolar.len(), 3);
    m.kapat("mysql");
    assert_eq!(ac("deneme", AcmaKipi::Ac).tablolar.len(), 3);
    let vt = alan_adi(PROFIL, "deneme").unwrap();
    m.ac("mysql", BASKA, "deneme", KURULUM, &AcmaKipi::Ac)
        .unwrap();
    let r = m
        .calistir("mysql", BASKA, &format!("SELECT * FROM `{vt}`.Benim"))
        .unwrap();
    assert!(r.hata.is_some());
    // Sıfırlama önce yedek alır; yedek tabloyu, yordamı ve veriyi geri getirir.
    ac("deneme", AcmaKipi::Ac);
    assert_eq!(ac("deneme", AcmaKipi::Sifirla).tablolar.len(), 2);
    let y = yedekler(&m.yedek_klasoru("mysql", &vt).unwrap());
    let geri = ac("deneme", AcmaKipi::Yedekten(y[0].ad.clone()));
    assert_eq!(geri.tablolar.len(), 3);
    assert_eq!(ilk("SELECT m, HEX(b) FROM Benim")[0][0].deger, "a'b\\\nç");
    assert!(c("CALL Ucuz(50)").hata.is_none());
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
    let m = Motorlar::yeni(Some(sinama_klasoru()));
    let mut l = Vec::new();
    for i in &is {
        let al = |a: &str| i[a].as_str().unwrap();
        let kayit = match m.ac(&motor, PROFIL, "fark", al("kurulum"), &AcmaKipi::Ac) {
            Err(e) => serde_json::json!({"id": al("id"), "acilis": e}),
            Ok(a) => {
                let c = m.calistir(&motor, PROFIL, al("betik")).unwrap();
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

/// Yalnız test araçlarının işaretlediği klasör; öğrencinin MySQL klasörü verilse bile kullanılmaz.
fn sinama_klasoru() -> PathBuf {
    let k = PathBuf::from(std::env::var_os(KLASOR_ENV).expect("PRAXBYTE_SQL_KLASORU verilmeli"));
    assert!(
        crate::sinama::sinama_alani(&k),
        "sınama alanı değil: {}",
        k.display()
    );
    k
}

/// Veritabanı adı -> tablo adları ve hazır işaretleri: sunucu "diskte" ne varsa onu tutar.
#[derive(Default)]
struct Sahte {
    vt: BTreeMap<String, Vec<String>>,
    hazir: BTreeMap<String, bool>,
    komutlar: Vec<String>,
}
type Ortak = Arc<Mutex<Sahte>>;

fn paket(s: &mut TcpStream, sira: &mut u8, p: &[u8]) {
    let mut t = u32::try_from(p.len()).unwrap().to_le_bytes()[..3].to_vec();
    t.push(*sira);
    *sira = sira.wrapping_add(1);
    t.extend_from_slice(p);
    let _ = s.write_all(&t);
}
fn paket_oku(s: &mut TcpStream) -> Option<Vec<u8>> {
    let mut b = [0; 4];
    s.read_exact(&mut b).ok()?;
    let mut p = vec![0; usize::from(b[0]) | usize::from(b[1]) << 8 | usize::from(b[2]) << 16];
    s.read_exact(&mut p).ok()?;
    Some(p)
}
fn metin(m: &str) -> Vec<u8> {
    let mut p = vec![u8::try_from(m.len()).unwrap()];
    p.extend_from_slice(m.as_bytes());
    p
}
enum Yanitla {
    Tamam,
    Hata(&'static str),
    Satirlar(usize, Vec<Vec<String>>),
}
fn isle(d: &Ortak, vt: &str, sql: &str) -> Yanitla {
    let mut d = d.lock().unwrap();
    d.komutlar.push(sql.to_owned());
    let arasi = |ac: &str, son: char| {
        sql.split_once(ac)
            .map(|(_, k)| k.split(son).next().unwrap().to_owned())
    };
    let tablolar = d.vt.get(vt).cloned().unwrap_or_default();
    if let Some(ad) = arasi("SCHEMA_NAME = '", '\'') {
        return Yanitla::Satirlar(1, vec![vec![u8::from(d.vt.contains_key(&ad)).to_string()]]);
    }
    if sql.starts_with("SELECT hazir") {
        let ad = arasi("ad = '", '\'').unwrap();
        let l = d.hazir.get(&ad).map(|h| vec![u8::from(*h).to_string()]);
        return Yanitla::Satirlar(1, l.into_iter().collect());
    }
    if sql.starts_with("INSERT INTO `praxbyte_kayit`") {
        let ad = arasi("VALUES ('", '\'').unwrap();
        d.hazir.insert(ad, sql.ends_with('1'));
    } else if let Some(ad) = sql.strip_prefix("DROP DATABASE `") {
        d.vt.remove(ad.trim_end_matches('`'));
    } else if sql.starts_with("CREATE DATABASE") {
        d.vt.entry(arasi("`", '`').unwrap()).or_default();
    } else if sql.contains("BOZUK") {
        return Yanitla::Hata("bozuk betik");
    } else if sql.starts_with("CREATE TABLE IF NOT EXISTS") {
    } else if let Some(k) = sql.strip_prefix("CREATE TABLE ") {
        let ad = k.split([' ', '(']).next().unwrap().trim_matches('`');
        d.vt.get_mut(vt).unwrap().push(ad.to_owned());
    } else if sql.starts_with("SELECT c.TABLE_NAME") {
        let sutun = |t: &String| {
            [t.as_str(), "0", "x", "int", "1", "0", "", ""]
                .map(str::to_owned)
                .to_vec()
        };
        return Yanitla::Satirlar(8, tablolar.iter().map(sutun).collect());
    } else if sql.starts_with("SELECT TABLE_NAME") {
        let l = tablolar
            .iter()
            .map(|t| vec![t.clone(), "BASE TABLE".into()]);
        return Yanitla::Satirlar(2, l.collect());
    } else if let Some(t) = sql.strip_prefix("SHOW CREATE TABLE `") {
        let t = t.trim_end_matches('`').to_owned();
        let kur = format!("CREATE TABLE `{t}` (x INT)");
        return Yanitla::Satirlar(2, vec![vec![t, kur]]);
    } else if sql.starts_with("SELECT COLUMN_NAME") || sql.starts_with("SELECT `x`") {
        return Yanitla::Satirlar(1, vec![vec!["x".into()]]);
    } else if sql.starts_with("SELECT") {
        return Yanitla::Satirlar(1, Vec::new());
    }
    Yanitla::Tamam
}
fn sahte_sunucu() -> (u16, Ortak) {
    let l = TcpListener::bind("127.0.0.1:0").unwrap();
    let port = l.local_addr().unwrap().port();
    let d = Ortak::default();
    let ortak = d.clone();
    std::thread::spawn(move || {
        for s in l.incoming().flatten() {
            let d = ortak.clone();
            std::thread::spawn(move || konus(s, &d));
        }
    });
    (port, d)
}
fn konus(mut s: TcpStream, d: &Ortak) {
    const TAMAM: [u8; 7] = [0, 0, 0, 2, 0, 0, 0];
    const SON: [u8; 5] = [0xfe, 0, 0, 2, 0];
    let hata_paketi = |m: &str| [&[0xff, 1, 4][..], b"#42000", m.as_bytes()].concat();
    let mut sira = 0;
    let mut selam = b"\x0a8.4.0-sahte\0\x01\0\0\012345678\0".to_vec();
    selam.extend_from_slice(&[0; 2 + 1 + 2 + 2 + 1 + 10]);
    selam.extend_from_slice(b"123456789012\0mysql_native_password\0");
    paket(&mut s, &mut sira, &selam);
    let Some(p) = paket_oku(&mut s) else { return };
    let ad_sonu = 32 + p[32..].iter().position(|b| *b == 0).unwrap();
    let vt = p[ad_sonu + 22..].split(|b| *b == 0).next().unwrap();
    let vt = String::from_utf8(vt.to_vec()).unwrap();
    sira = 2;
    if vt != "mysql" && !d.lock().unwrap().vt.contains_key(&vt) {
        return paket(&mut s, &mut sira, &hata_paketi("Unknown database"));
    }
    paket(&mut s, &mut sira, &TAMAM);
    while let Some(p) = paket_oku(&mut s) {
        sira = 1;
        match isle(d, &vt, std::str::from_utf8(&p[1..]).unwrap()) {
            Yanitla::Tamam => paket(&mut s, &mut sira, &TAMAM),
            Yanitla::Hata(m) => paket(&mut s, &mut sira, &hata_paketi(m)),
            Yanitla::Satirlar(n, l) => {
                paket(&mut s, &mut sira, &[u8::try_from(n).unwrap()]);
                for _ in 0..n {
                    let mut c = Vec::new();
                    for _ in 0..6 {
                        c.extend(metin("x"));
                    }
                    // Küme 45 (utf8mb4), tür 253 (VARCHAR).
                    c.extend_from_slice(&[12, 45, 0, 0, 0, 0, 0, 253, 0, 0, 0, 0, 0]);
                    paket(&mut s, &mut sira, &c);
                }
                paket(&mut s, &mut sira, &SON);
                for r in l {
                    let r: Vec<u8> = r
                        .iter()
                        .flat_map(|h| {
                            let b = h.as_bytes();
                            let mut p = if b.len() < 251 {
                                vec![b.len() as u8]
                            } else {
                                vec![0xfc, b.len() as u8, (b.len() >> 8) as u8]
                            };
                            p.extend_from_slice(b);
                            p
                        })
                        .collect();
                    paket(&mut s, &mut sira, &r);
                }
                paket(&mut s, &mut sira, &SON);
            }
        }
    }
}
fn adlar(l: &[TabloBilgisi]) -> Vec<&str> {
    l.iter().map(|t| t.ad.as_str()).collect()
}
struct Klasor(PathBuf);
impl Klasor {
    fn yeni(ad: &str) -> Klasor {
        let k = std::env::temp_dir().join(format!("praxbyte-{ad}-{}", std::process::id()));
        std::fs::create_dir_all(&k).unwrap();
        Klasor(k)
    }
}
impl Drop for Klasor {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

const ORNEK: &str = "CREATE TABLE Ogrenci (x INT);";

/// 0131'de bulunan veri kaybı: her açılış örnek veritabanını silip baştan kuruyordu.
#[test]
fn ogrencinin_tablosu_acilista_silinmez() {
    let (port, d) = sahte_sunucu();
    let k = Klasor::yeni("kalici");
    let a = alan_adi(PROFIL, "PraxUniversite").unwrap();
    let b = alan_adi(BASKA, "PraxUniversite").unwrap();
    assert_ne!(a, b);
    // Eski sürümün ortak veritabanı bütün işlemler boyunca olduğu gibi durur.
    d.lock()
        .unwrap()
        .vt
        .insert(ESKI_VT.into(), vec!["EskiTablo".into()]);
    let sunucu = || mysql::Istemci::yeni(port, "p".into(), "p".into());
    let mut i = sunucu();
    let t = mysql_alan(&mut i, &a, ORNEK, &AcmaKipi::Ac, &k.0).unwrap();
    assert_eq!(adlar(&t), ["Ogrenci"]);
    let c = i
        .calistir("CREATE TABLE Benim (x INT)", &AtomicU8::new(SURUYOR))
        .unwrap();
    assert!(c.hata.is_none(), "{:?}", c.hata);
    // Yeniden açma, başka örneğe geçip dönme ve motorun yeniden başlaması tabloyu silmez.
    let baska = alan_adi(PROFIL, "PraxMarket").unwrap();
    mysql_alan(&mut i, &baska, "", &AcmaKipi::Ac, &k.0).unwrap();
    let mut i = sunucu();
    let t = mysql_alan(&mut i, &a, ORNEK, &AcmaKipi::Ac, &k.0).unwrap();
    assert_eq!(adlar(&t), ["Ogrenci", "Benim"]);
    // Başka profil aynı örneği kendi alanında açar.
    let t = mysql_alan(&mut i, &b, ORNEK, &AcmaKipi::Ac, &k.0).unwrap();
    assert_eq!(adlar(&t), ["Ogrenci"]);
    assert!(profile_ait(i.acik_alan(), BASKA) && !profile_ait(i.acik_alan(), PROFIL));
    let t = mysql_alan(&mut i, ESKI_VT, "", &AcmaKipi::Ac, &k.0).unwrap();
    assert_eq!(adlar(&t), ["EskiTablo"]);
    {
        let d = d.lock().unwrap();
        assert!(!d.komutlar.iter().any(|k| k.starts_with("DROP")));
        // Öğrenciye her açılışta yalnız o alanın yetkisi verilir.
        let son = d.komutlar.iter().rfind(|k| k.starts_with("GRANT")).unwrap();
        assert!(son.starts_with(&format!("GRANT ALL ON `{ESKI_VT}`.* ")));
    }
    // Açık istekle sıfırlama yalnız o alanı siler, önce yedek alır; yedekten dönülür.
    let t = mysql_alan(&mut i, &a, ORNEK, &AcmaKipi::Sifirla, &k.0).unwrap();
    assert_eq!(adlar(&t), ["Ogrenci"]);
    let y = yedekler(&k.0);
    assert_eq!(y.len(), 1);
    let t = mysql_alan(&mut i, &a, "", &AcmaKipi::Yedekten(y[0].ad.clone()), &k.0).unwrap();
    assert_eq!(adlar(&t), ["Ogrenci", "Benim"]);
    // Değişmeyen alanın ikinci yedeği yazılmaz.
    let n = yedekler(&k.0).len();
    betik_yedegi(&k.0, &i.yedek_metni(&a).unwrap()).unwrap();
    assert!(yedekler(&k.0).len() <= n + 1);
    let n = yedekler(&k.0).len();
    betik_yedegi(&k.0, &i.yedek_metni(&a).unwrap()).unwrap();
    assert_eq!(yedekler(&k.0).len(), n);
    let dropped: Vec<_> = d
        .lock()
        .unwrap()
        .komutlar
        .iter()
        .filter(|k| k.starts_with("DROP"))
        .cloned()
        .collect();
    assert_eq!(dropped, vec![format!("DROP DATABASE `{a}`"); 2]);
}

/// Yedek alınamazsa ya da kurulum yarım kalırsa ne olduğu.
#[test]
fn yedek_alinamazsa_silinmez_ve_yarim_kurulum_tamamlanir() {
    let (port, d) = sahte_sunucu();
    let k = Klasor::yeni("yarim");
    let a = alan_adi(PROFIL, "kendi").unwrap();
    let mut i = mysql::Istemci::yeni(port, "p".into(), "p".into());
    mysql_alan(&mut i, &a, ORNEK, &AcmaKipi::Ac, &k.0).unwrap();
    let dosya = k.0.join("dosya");
    std::fs::write(&dosya, "").unwrap();
    // Yedek klasörünün yerinde dosya var: yazılamaz.
    let h = mysql_alan(&mut i, &a, ORNEK, &AcmaKipi::Sifirla, &dosya)
        .err()
        .unwrap();
    assert_eq!(h.kod, "yedek");
    for ad in ["../kacak.sql", "yok.sql"] {
        let kip = AcmaKipi::Yedekten(ad.into());
        assert_eq!(
            mysql_alan(&mut i, &a, "", &kip, &k.0).err().unwrap().kod,
            "yedek"
        );
    }
    assert!(
        !d.lock()
            .unwrap()
            .komutlar
            .iter()
            .any(|k| k.starts_with("DROP"))
    );
    // Kurulumu hata veren alan açılmış sayılmaz, sonraki açılışta baştan kurulur.
    let b = alan_adi(PROFIL, "yeni").unwrap();
    assert!(
        mysql_alan(
            &mut i,
            &b,
            "CREATE TABLE A (x INT); BOZUK;",
            &AcmaKipi::Ac,
            &k.0
        )
        .is_err()
    );
    assert!(i.acik_alan().is_none());
    assert!(i.calistir("SELECT 1", &AtomicU8::new(SURUYOR)).is_err());
    let t = mysql_alan(&mut i, &b, ORNEK, &AcmaKipi::Ac, &k.0).unwrap();
    assert_eq!(adlar(&t), ["Ogrenci"]);
}

#[test]
fn alan_adi_yalniz_guvenli_harf_kabul_eder() {
    for (p, a) in [
        (PROFIL, "a_b"),
        (PROFIL, "a`b"),
        (PROFIL, ""),
        (PROFIL, "cokuzunbiralanadiolmaz"),
        ("x", "a"),
        ("", "a"),
    ] {
        assert!(alan_adi(p, a).is_err(), "{p} {a}");
    }
    assert!(alan_adi(PROFIL, "PraxUniversite").unwrap().len() <= 60);
    assert_eq!(alan_adi(PROFIL, ESKI_ALAN).unwrap(), ESKI_VT);
}

/// Sahte sunucu yetkiyi denetlemez; gerçek MySQL'de alan açılması bu hakka bağlıdır (0136).
#[test]
fn yonetici_yetki_verebilir_ogrenci_veremez() {
    let b = mysql::hesap_betigi("a", "b", "c");
    let l: Vec<_> = b.lines().filter(|s| s.starts_with("GRANT")).collect();
    assert_eq!(
        l,
        ["GRANT ALL ON *.* TO 'prax_yonetici'@'127.0.0.1' WITH GRANT OPTION;"]
    );
}

/// Programı kaldırmak öğrencinin tablolarını ve yedeklerini silmez.
#[test]
fn kaldirma_veriyi_yalniz_istenirse_siler() {
    let k = Klasor::yeni("kaldir");
    for y in ["mysql/bin", "mysql-veri/x", "yedek/mysql/x"] {
        std::fs::create_dir_all(k.0.join(y)).unwrap();
    }
    mysql::kaldir(&k.0, false).unwrap();
    assert!(!k.0.join("mysql").exists());
    assert!(k.0.join("mysql-veri/x").exists() && k.0.join("yedek/mysql/x").exists());
    mysql::kaldir(&k.0, true).unwrap();
    assert!(!k.0.join("mysql-veri").exists() && !k.0.join("yedek/mysql").exists());
}
