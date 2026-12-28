//! Uygulamaya ayrılmış MySQL Community Server örneği: kurulum, açma, sıfırlama ve sorgu çalıştırma.

use super::protokol::Baglanti;
use super::{ESKI_VT, IPTAL, SURE, betik};
use crate::sqlortam::{
    Calisma, Hata, Hucre, IFADE_EN_COK, Ifade, SONUC_EN_COK, SutunBilgisi, TabloBilgisi, hata,
};
use crate::yapayzeka::{Hata as DosyaHatasi, Is, anahtar_uret, hata as dosya_hatasi};
use crate::yapayzeka_indir::{CREATE_NO_WINDOW, Dosya, indir, sistem_programi};
use std::net::TcpListener;
use std::os::windows::ffi::{OsStrExt, OsStringExt};
use std::os::windows::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::atomic::{AtomicU8, Ordering};
use std::time::{Duration, Instant};
use windows_sys::Win32::Storage::FileSystem::GetShortPathNameW;

pub const SURUM: &str = "8.4.11 LTS";
/// Oracle'ın dağıtım sunucusundaki ZIP. Özet, MySQL Release Engineering imzası (BCA43417…A8D3785C)
/// doğrulandıktan sonra bu dosyadan alınmıştır.
pub const PAKET: Dosya = Dosya {
    adres: "https://cdn.mysql.com/Downloads/MySQL-8.4/mysql-8.4.11-winx64.zip",
    boyut: 281_191_914,
    ozet: "a492371d687d2bab088b0062581144a0044b8964baefdf4faa579292b423d25c",
};
/// Sunucunun çalışması için gereken dosyalar; istemci araçları ve hata ayıklama dosyaları açılmaz.
const DOSYALAR: &[&str] = &[
    "*/bin/mysqld.exe",
    "*/bin/abseil_dll.dll",
    "*/bin/jemalloc.dll",
    "*/bin/libcrypto-3-x64.dll",
    "*/bin/libssl-3-x64.dll",
    "*/bin/libprotobuf-lite.dll",
    "*/bin/libprotobuf.dll",
    "*/lib/private/*",
    "*/share/english/errmsg.sys",
    "*/share/charsets/*",
    "*/LICENSE",
    "*/README",
];

pub fn kurulu(kok: &Path) -> bool {
    kok.join("mysql/bin/mysqld.exe").is_file()
}
/// Programı kaldırır. Öğrencinin tabloları ve yedekleri yalnız `veri_de` istenirse silinir.
pub fn kaldir(kok: &Path, veri_de: bool) -> std::io::Result<()> {
    let veri: &[&str] = if veri_de {
        &["mysql-veri", "yedek/mysql"]
    } else {
        &[]
    };
    for ad in ["mysql", "mysql.yeni", "mysql-veri.yeni"]
        .iter()
        .chain(veri)
    {
        let k = kok.join(ad);
        if k.is_dir() {
            std::fs::remove_dir_all(k)?;
        }
    }
    for ad in ["mysql.zip", "mysql.zip.indiriliyor", "mysql.log"] {
        match std::fs::remove_file(kok.join(ad)) {
            Err(e) if e.kind() != std::io::ErrorKind::NotFound => return Err(e),
            _ => {}
        }
    }
    Ok(())
}

pub fn kur(
    kok: &Path,
    dur: &dyn Fn() -> bool,
    ilerle: &dyn Fn(&'static str, u64),
) -> Result<(), DosyaHatasi> {
    let yaz = |e: std::io::Error| dosya_hatasi("indirme", e.to_string());
    let zip = kok.join("mysql.zip");
    indir(PAKET, &zip, dur, ilerle)?;
    ilerle("denetleniyor", PAKET.boyut);
    let yeni = kok.join("mysql.yeni");
    if yeni.exists() {
        std::fs::remove_dir_all(&yeni).map_err(yaz)?;
    }
    std::fs::create_dir_all(&yeni).map_err(yaz)?;
    let s = Command::new(sistem_programi("tar.exe"))
        .arg("-xf")
        .arg(&zip)
        .arg("-C")
        .arg(&yeni)
        .args(["--strip-components", "1"])
        .args(DOSYALAR)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .creation_flags(CREATE_NO_WINDOW)
        .status()
        .map_err(yaz)?;
    if !s.success() || !yeni.join("bin/mysqld.exe").is_file() {
        let _ = std::fs::remove_dir_all(&yeni);
        return Err(dosya_hatasi("motorBozuk", "Paket açılamadı."));
    }
    let hedef = kok.join("mysql");
    if hedef.exists() {
        std::fs::remove_dir_all(&hedef).map_err(yaz)?;
    }
    std::fs::rename(&yeni, &hedef).map_err(yaz)?;
    let _ = std::fs::remove_file(&zip);
    Ok(())
}

pub struct Sunucu {
    surec: Child,
    _is: Is,
    surum: String,
    pub istemci: Istemci,
}
/// Çalışan sunucudaki çalışma alanları. Süreçten ayrıdır; testler sahte sunucuyla kullanır.
pub struct Istemci {
    port: u16,
    yonetici: String,
    ogrenci: String,
    b: Option<Baglanti>,
    /// Açık alanın veritabanı adı. Kurulum yarım kalırsa boş kalır ve sorgu çalışmaz.
    vt: Option<String>,
}

fn acilamadi(e: impl std::fmt::Display) -> Hata {
    hata("oturum", format!("MySQL başlatılamadı: {e}"))
}

/// MySQL yolları sistem kod sayfasıyla okur; o sayfada bulunmayan harfler (Türkçe Windows'ta Kiril gibi)
/// klasörün bulunamamasına yol açar. Böyle yollar için Windows'un kısa (8.3) adı kullanılır; dosyalar
/// yerinde kalır. Kısa ad kapalıysa yol olduğu gibi döner ve `yol_notu` açılış hatasını açıklar.
pub(super) fn guvenli_yol(kok: &Path) -> PathBuf {
    if kok.as_os_str().is_ascii() {
        return kok.to_path_buf();
    }
    let uzun: Vec<u16> = kok.as_os_str().encode_wide().chain([0]).collect();
    let mut kisa = vec![0u16; uzun.len() + 260];
    let boy = u32::try_from(kisa.len()).unwrap_or(0);
    // GÜVENLİK: iki tampon da çağrı boyunca yaşar; `uzun` sıfırla biter, `boy` yazılabilir uzunluktur.
    let n = unsafe { GetShortPathNameW(uzun.as_ptr(), kisa.as_mut_ptr(), boy) } as usize;
    if n == 0 || n >= kisa.len() {
        return kok.to_path_buf();
    }
    PathBuf::from(std::ffi::OsString::from_wide(&kisa[..n]))
}
fn yol_notu(kok: &Path, h: Hata) -> Hata {
    if kok.as_os_str().is_ascii() {
        return h;
    }
    hata(
        "oturum",
        format!(
            "{} Klasör yolunda MySQL'in okuyamadığı harfler olabilir: {}. Çözüm: PRAXBYTE_SQL_KLASORU ortam değişkenine C:\\PraxByteSQL gibi yalnız İngilizce harflerden oluşan bir klasör yaz ve MySQL'i yeniden kur.",
            h.ileti,
            kok.display()
        ),
    )
}

fn komut(kok: &Path, veri: &Path) -> Command {
    let mut k = Command::new(kok.join("mysql/bin/mysqld.exe"));
    // --no-defaults: bilgisayardaki my.ini okunmaz.
    k.arg("--no-defaults")
        .arg(format!("--basedir={}", kok.join("mysql").display()))
        .arg(format!("--datadir={}", veri.display()))
        .arg(format!("--log-error={}", kok.join("mysql.log").display()))
        .args([
            "--lower-case-table-names=2",
            "--character-set-server=utf8mb4",
        ])
        .current_dir(kok)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .creation_flags(CREATE_NO_WINDOW);
    k
}

/// Açılış betiği. `GRANT ALL`, yetki devretme hakkını içermez; yönetici, açılan alanı öğrenci hesabına verebilmek
/// için onu ayrıca ister. Bu eksikken gerçek MySQL hiçbir çalışma alanını açmıyordu (0136).
pub(super) fn hesap_betigi(yonetici: &str, ogrenci: &str, kok: &str) -> String {
    let hesap = |ad: &str, p: &str| {
        format!(
            "CREATE USER IF NOT EXISTS '{ad}'@'127.0.0.1' IDENTIFIED WITH mysql_native_password BY '{p}';\nALTER USER '{ad}'@'127.0.0.1' IDENTIFIED WITH mysql_native_password BY '{p}';\n"
        )
    };
    format!(
        "{}GRANT ALL ON *.* TO 'prax_yonetici'@'127.0.0.1' WITH GRANT OPTION;\n{}ALTER USER 'root'@'localhost' IDENTIFIED BY '{kok}' ACCOUNT LOCK;\n",
        hesap("prax_yonetici", yonetici),
        hesap("ogrenci", ogrenci)
    )
}

impl Sunucu {
    pub fn port(&self) -> u16 {
        self.istemci.port
    }
    pub fn surum(&self) -> String {
        self.surum.clone()
    }
    pub fn yasiyor(&mut self) -> bool {
        matches!(self.surec.try_wait(), Ok(None))
    }
    pub fn baslat(kok: &Path) -> Result<Sunucu, Hata> {
        if !kurulu(kok) {
            return Err(hata("oturum", "MySQL kurulu değil."));
        }
        let kok = &guvenli_yol(kok);
        Self::baslat_yolda(kok).map_err(|h| yol_notu(kok, h))
    }
    fn baslat_yolda(kok: &Path) -> Result<Sunucu, Hata> {
        let _ = std::fs::remove_file(kok.join("mysql.log"));
        let veri = kok.join("mysql-veri");
        if !veri.is_dir() {
            // Yarım kalan ilk kurulum asıl adını almaz.
            let yeni = kok.join("mysql-veri.yeni");
            if yeni.exists() {
                std::fs::remove_dir_all(&yeni).map_err(acilamadi)?;
            }
            let is = Is::yeni().map_err(acilamadi)?;
            let mut s = komut(kok, &yeni)
                .arg("--initialize-insecure")
                .spawn()
                .map_err(acilamadi)?;
            is.ekle(&s).map_err(acilamadi)?;
            if !s.wait().map_err(acilamadi)?.success() {
                return Err(acilamadi(gunluk_sonu(kok)));
            }
            std::fs::rename(&yeni, &veri).map_err(acilamadi)?;
        }
        let anahtar = || anahtar_uret().map_err(|_| acilamadi("parola üretilemedi"));
        let (yonetici, ogrenci, kok_parolasi) = (anahtar()?, anahtar()?, anahtar()?);
        // Hesaplar her açılışta yeni parolayla kurulur. Dosya, sunucu okur okumaz silinir.
        let ilk = kok.join("mysql-ilk.sql");
        std::fs::write(&ilk, hesap_betigi(&yonetici, &ogrenci, &kok_parolasi))
            .map_err(acilamadi)?;
        let sonuc = Self::ac(kok, &veri, &ilk, yonetici, ogrenci);
        let _ = std::fs::remove_file(&ilk);
        sonuc
    }
    fn ac(
        kok: &Path,
        veri: &Path,
        ilk: &Path,
        yonetici: String,
        ogrenci: String,
    ) -> Result<Sunucu, Hata> {
        let port = TcpListener::bind(("127.0.0.1", 0))
            .and_then(|l| l.local_addr())
            .map_err(acilamadi)?
            .port();
        let is = Is::yeni().map_err(acilamadi)?;
        let surec = komut(kok, veri)
            .arg(format!("--port={port}"))
            .arg(format!("--init-file={}", ilk.display()))
            .args([
                "--no-monitor",
                "--bind-address=127.0.0.1",
                "--mysqlx=OFF",
                "--skip-log-bin",
                "--skip-name-resolve",
                "--local-infile=OFF",
                "--secure-file-priv=NULL",
                "--mysql-native-password=ON",
                "--performance-schema=OFF",
                "--max-connections=8",
                "--max-allowed-packet=4M",
                "--innodb-buffer-pool-size=64M",
                "--innodb-redo-log-capacity=32M",
                "--innodb-temp-data-file-path=ibtmp1:12M:autoextend:max:512M",
            ])
            .spawn()
            .map_err(acilamadi)?;
        let mut s = Sunucu {
            surec,
            _is: is,
            surum: String::new(),
            istemci: Istemci::yeni(port, yonetici, ogrenci),
        };
        s._is.ekle(&s.surec).map_err(acilamadi)?;
        let son = Instant::now() + Duration::from_secs(40);
        loop {
            if !s.yasiyor() {
                return Err(acilamadi(gunluk_sonu(kok)));
            }
            match s.istemci.yonetici() {
                Ok(b) => {
                    s.surum = format!("MySQL {}", b.surum);
                    return Ok(s);
                }
                Err(e) if Instant::now() > son => return Err(e),
                Err(_) => std::thread::sleep(Duration::from_millis(100)),
            }
        }
    }
}

/// Kurulumu bitmiş alanların listesi; öğrenci hesabı bu veritabanını göremez.
const KAYIT: &str = "praxbyte_kayit";
const YEDEK_EN_COK: usize = 64 << 20;

impl Istemci {
    pub fn yeni(port: u16, yonetici: String, ogrenci: String) -> Istemci {
        Istemci {
            port,
            yonetici,
            ogrenci,
            b: None,
            vt: None,
        }
    }
    pub fn acik_alan(&self) -> Option<&str> {
        self.vt.as_deref()
    }
    fn yonetici(&self) -> Result<Baglanti, Hata> {
        Baglanti::ac(self.port, "prax_yonetici", &self.yonetici, "mysql")
    }
    fn tek(b: &mut Baglanti, sql: &str) -> Result<Option<String>, Hata> {
        let mut l = b.liste(sql)?;
        Ok(l.pop().and_then(|mut s| s.pop()).flatten())
    }
    fn var(b: &mut Baglanti, ad: &str) -> Result<bool, Hata> {
        Ok(Self::tek(
            b,
            &format!("SELECT COUNT(*) FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = '{ad}'"),
        )?
        .is_some_and(|n| n != "0"))
    }
    /// Eski sürümlerin bütün profillerde ortak kullandığı veritabanı duruyor mu.
    pub fn eski_var(&self) -> Result<bool, Hata> {
        Self::var(&mut self.yonetici()?, ESKI_VT)
    }

    /// Alanı açar; yoksa `kurulum` betiğiyle kurar. Var olan alan yalnız `sifirla` doğruysa ya da önceki
    /// kurulumu yarım kalmışsa (öğrenci onu hiç kullanamamıştır) silinir.
    pub fn alan_ac(
        &mut self,
        ad: &str,
        kurulum: &str,
        sifirla: bool,
    ) -> Result<Vec<TabloBilgisi>, Hata> {
        self.b = None;
        self.vt = None;
        let mut y = self.yonetici()?;
        let mut var = Self::var(&mut y, ad)?;
        if ad == ESKI_VT {
            if !var {
                return Err(hata("oturum", "Önceki sürümün veritabanı bulunamadı."));
            }
        } else {
            y.komut(&format!("CREATE DATABASE IF NOT EXISTS `{KAYIT}`"))?;
            y.komut(&format!("CREATE TABLE IF NOT EXISTS `{KAYIT}`.`alan` (ad VARCHAR(64) PRIMARY KEY, hazir TINYINT NOT NULL)"))?;
            let yarim = Self::tek(
                &mut y,
                &format!("SELECT hazir FROM `{KAYIT}`.`alan` WHERE ad = '{ad}'"),
            )?
            .is_some_and(|h| h == "0");
            if var && (sifirla || yarim) {
                Self::isaretle(&mut y, ad, false)?;
                y.komut(&format!("DROP DATABASE `{ad}`"))?;
                var = false;
            }
            if !var {
                Self::isaretle(&mut y, ad, false)?;
                y.komut(&format!("CREATE DATABASE `{ad}` CHARACTER SET utf8mb4"))?;
            }
        }
        // Öğrenci hesabı yalnız açık alana erişir; başka profilin alanını göremez.
        y.komut("REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'ogrenci'@'127.0.0.1'")?;
        y.komut(&format!("GRANT ALL ON `{ad}`.* TO 'ogrenci'@'127.0.0.1'"))?;
        let mut b = Baglanti::ac(self.port, "ogrenci", &self.ogrenci, ad)?;
        if !var {
            for (_, sql) in betik::mysql(kurulum) {
                b.komut(&sql)?;
            }
            Self::isaretle(&mut y, ad, true)?;
        }
        // Kurulumdaki oturum ayarları öğrencinin sorgularına geçmesin.
        b = Baglanti::ac(self.port, "ogrenci", &self.ogrenci, ad)?;
        let l = tablolar(&mut b)?;
        self.b = Some(b);
        self.vt = Some(ad.to_owned());
        Ok(l)
    }
    fn isaretle(y: &mut Baglanti, ad: &str, hazir: bool) -> Result<(), Hata> {
        let h = u8::from(hazir);
        y.komut(&format!(
            "INSERT INTO `{KAYIT}`.`alan` VALUES ('{ad}', {h}) ON DUPLICATE KEY UPDATE hazir = {h}"
        ))
    }

    /// Alanın yeniden kurulabilir SQL betiği. Yalnız COMMIT edilmiş veriyi içerir; tarih yazılmaz ki
    /// değişmeyen alan için ikinci yedek oluşmasın.
    pub fn yedek_metni(&self, ad: &str) -> Result<String, Hata> {
        let mut y = Baglanti::ac(self.port, "prax_yonetici", &self.yonetici, ad)?;
        y.komut("SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ")?;
        y.komut("START TRANSACTION WITH CONSISTENT SNAPSHOT")?;
        let tirnak = |s: &str| format!("`{}`", s.replace('`', "``"));
        let metin = |s: &str| s.replace('\\', "\\\\").replace('\'', "''");
        let adlar = |l: Vec<Vec<Option<String>>>| -> Vec<String> {
            l.into_iter()
                .filter_map(|s| s.into_iter().next().flatten())
                .collect()
        };
        let mut m = String::from(
            "-- PraxByte MySQL yedeği\nSET FOREIGN_KEY_CHECKS = 0;\nSET @pb_kip = @@SESSION.sql_mode;\nSET SESSION sql_mode = 'NO_AUTO_VALUE_ON_ZERO';\n",
        );
        let nesneler = y.liste("SELECT TABLE_NAME, TABLE_TYPE FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() ORDER BY TABLE_NAME")?;
        let (gorunumler, tablo): (Vec<_>, Vec<_>) = nesneler
            .into_iter()
            .partition(|s| s.get(1).and_then(|t| t.as_deref()) == Some("VIEW"));
        for t in adlar(tablo) {
            let q = tirnak(&t);
            let kur = y.liste(&format!("SHOW CREATE TABLE {q}"))?;
            m += "\n";
            m += kur
                .first()
                .and_then(|s| s.get(1)?.as_deref())
                .ok_or_else(|| hata("oturum", "Tablo tanımı okunamadı."))?;
            m += ";\n";
            // Hesaplanan sütunlara değer yazılamaz.
            let sutun = adlar(y.liste(&format!("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '{}' AND GENERATION_EXPRESSION = '' ORDER BY ORDINAL_POSITION", metin(&t)))?)
                .iter()
                .map(|s| tirnak(s))
                .collect::<Vec<_>>()
                .join(", ");
            if sutun.is_empty() {
                continue;
            }
            let bas = format!("INSERT INTO {q} ({sutun}) VALUES");
            let mut parca = 0;
            y.satirlar(&format!("SELECT {sutun} FROM {q}"), &mut |satir| {
                if parca == 0 || parca > 500_000 {
                    if parca > 0 {
                        m += ";\n";
                    }
                    m += &bas;
                    parca = 1;
                } else {
                    m.push(',');
                }
                let s = format!("\n({})", satir.join(", "));
                parca += s.len();
                m += &s;
                if m.len() > YEDEK_EN_COK {
                    return Err(hata(
                        "sinir",
                        "Veritabanı 64 MB'tan büyük; yedek alınamadı.",
                    ));
                }
                Ok(())
            })?;
            if parca > 0 {
                m += ";\n";
            }
        }
        m += "\nSET SESSION sql_mode = @pb_kip;\n";
        // Başka görünümü kullanan görünüm ondan sonra yazılır.
        let mut bekleyen = Vec::new();
        for g in adlar(gorunumler) {
            let kur = y.liste(&format!("SHOW CREATE VIEW {}", tirnak(&g)))?;
            let k = kur
                .first()
                .and_then(|s| s.get(1)?.clone())
                .ok_or_else(|| hata("oturum", "Görünüm tanımı okunamadı."))?;
            bekleyen.push((tirnak(&g), k.replace(&format!("`{ad}`."), "")));
        }
        while !bekleyen.is_empty() {
            let i = (0..bekleyen.len())
                .find(|i| {
                    bekleyen
                        .iter()
                        .enumerate()
                        .all(|(j, (g, _))| j == *i || !bekleyen[*i].1.contains(g.as_str()))
                })
                .unwrap_or(0);
            m += &format!("\n{};\n", bekleyen.remove(i).1);
        }
        let mut govde = Vec::new();
        for tur in ["PROCEDURE", "FUNCTION"] {
            for r in adlar(y.liste(&format!("SELECT ROUTINE_NAME FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA = DATABASE() AND ROUTINE_TYPE = '{tur}' ORDER BY ROUTINE_NAME"))?) {
                govde.push(format!("SHOW CREATE {tur} {}", tirnak(&r)));
            }
        }
        for t in adlar(y.liste("SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA = DATABASE() ORDER BY EVENT_OBJECT_TABLE, ACTION_ORDER")?) {
            govde.push(format!("SHOW CREATE TRIGGER {}", tirnak(&t)));
        }
        if !govde.is_empty() {
            m += "\nDELIMITER $pb$\n";
            for g in govde {
                let k = y.liste(&g)?;
                m += k
                    .first()
                    .and_then(|s| s.get(2)?.as_deref())
                    .ok_or_else(|| hata("oturum", "Yordam tanımı okunamadı."))?;
                m += "\n$pb$\n";
            }
            m += "DELIMITER ;\n";
        }
        m += "\nSET FOREIGN_KEY_CHECKS = 1;\n";
        Ok(m)
    }

    pub fn calistir(&mut self, metin: &str, durum: &AtomicU8) -> Result<Calisma, Hata> {
        let bas = Instant::now();
        let parcalar = betik::mysql(metin);
        let mut c = Calisma {
            ifadeler: Vec::new(),
            hata: None,
            sure_ms: 0,
            islem_acik: false,
            tablolar: Vec::new(),
        };
        if parcalar.len() > IFADE_EN_COK * 2 {
            return Err(hata("sinir", "Betikte çok fazla ifade var."));
        }
        let mut b = match self.b.take() {
            Some(b) => b,
            None => {
                let vt = self
                    .vt
                    .as_deref()
                    .ok_or_else(|| hata("oturum", "Açık bir çalışma alanı yok."))?;
                Baglanti::ac(self.port, "ogrenci", &self.ogrenci, vt)?
            }
        };
        for (satir, sql) in parcalar {
            match self.ifade(&mut b, satir, &sql, bas, durum, &mut c.ifadeler) {
                Ok(()) => {}
                Err(mut h) => {
                    h.satir = Some(satir + h.satir.unwrap_or(1).saturating_sub(1));
                    c.hata = Some(h);
                    break;
                }
            }
        }
        c.islem_acik = b.islem_acik;
        // Bağlantı koptuysa sonraki çalıştırma yenisini açar.
        if c.hata.as_ref().is_none_or(|h| h.kod != "oturum") {
            c.tablolar = tablolar(&mut b)?;
            self.b = Some(b);
        }
        c.sure_ms = u64::try_from(bas.elapsed().as_millis()).unwrap_or(u64::MAX);
        Ok(c)
    }
    fn ifade(
        &self,
        b: &mut Baglanti,
        satir: usize,
        sql: &str,
        bas: Instant,
        durum: &AtomicU8,
        l: &mut Vec<Ifade>,
    ) -> Result<(), Hata> {
        b.gonder(sql)?;
        let no = b.kimlik;
        let mut kesildi: Option<(&'static str, Instant)> = None;
        let mut bekci = || {
            if let Some((_, an)) = kesildi {
                // KILL QUERY sonrası sunucu hata paketiyle döner; dönmezse bağlantı bırakılır.
                return if an.elapsed() > Duration::from_secs(5) {
                    Err(hata("oturum", "Sorgu durdurulamadı; bağlantı yenilendi."))
                } else {
                    Ok(())
                };
            }
            let neden = if durum.load(Ordering::Acquire) == IPTAL {
                "iptal"
            } else if bas.elapsed() > SURE {
                "sure"
            } else {
                return Ok(());
            };
            kesildi = Some((neden, Instant::now()));
            self.yonetici()?.komut(&format!("KILL QUERY {no}"))
        };
        let mut ilk = true;
        let r = loop {
            match b.yanit(&mut bekci) {
                Err(h) => break Err(h),
                Ok(y) => {
                    // CALL'ın sonundaki boş onay, sonuç gösterildiyse yinelenmez.
                    let bos = !ilk && y.sonuc.is_none();
                    if !bos && l.len() < SONUC_EN_COK * 5 {
                        l.push(Ifade {
                            satir,
                            metin: sql.chars().take(300).collect(),
                            sonuc: y.sonuc,
                            etkilenen: y.etkilenen,
                        });
                    }
                    ilk = false;
                    if !y.daha {
                        break Ok(());
                    }
                }
            }
        };
        match (r, kesildi) {
            (Err(h), Some((neden, _))) if h.kod == "sql" => Err(hata(
                neden,
                if neden == "sure" {
                    "Sorgu 15 saniyede bitmedi ve durduruldu."
                } else {
                    "Sorgu durduruldu."
                },
            )),
            // SLEEP gibi işler durdurulunca hata vermeden döner.
            (Ok(()), Some((neden, _))) => Err(hata(neden, "Sorgu durduruldu.")),
            (r, _) => r,
        }
    }
}

impl Drop for Sunucu {
    fn drop(&mut self) {
        self.istemci.b = None;
        // Düzgün kapanış; olmazsa süreç sonlandırılır. İş nesnesi uygulama çökse de süreci bırakmaz.
        if let Ok(mut y) = self.istemci.yonetici() {
            let _ = y.gonder("SHUTDOWN");
            let _ = y.yanit(&mut || Err(hata("oturum", "")));
        }
        let son = Instant::now() + Duration::from_secs(10);
        while Instant::now() < son {
            if !self.yasiyor() {
                return;
            }
            std::thread::sleep(Duration::from_millis(30));
        }
        let _ = self.surec.kill();
        let _ = self.surec.wait();
    }
}

/// Günlükteki son hata satırı; yol ve kullanıcı adı içerebildiği için yalnız ekranda gösterilir.
fn gunluk_sonu(kok: &Path) -> String {
    std::fs::read_to_string(kok.join("mysql.log"))
        .ok()
        .and_then(|s| {
            s.lines()
                .rfind(|x| x.contains("[ERROR]"))
                .map(|x| x.chars().skip(28).take(300).collect())
        })
        .unwrap_or_else(|| "sunucu beklenmedik biçimde kapandı".into())
}

const SEMA: &str = "SELECT c.TABLE_NAME, t.TABLE_TYPE = 'VIEW', c.COLUMN_NAME, c.COLUMN_TYPE, c.IS_NULLABLE = 'YES', c.COLUMN_KEY = 'PRI', k.REFERENCED_TABLE_NAME, k.REFERENCED_COLUMN_NAME \
FROM information_schema.COLUMNS c \
JOIN information_schema.TABLES t ON t.TABLE_SCHEMA = c.TABLE_SCHEMA AND t.TABLE_NAME = c.TABLE_NAME \
LEFT JOIN information_schema.KEY_COLUMN_USAGE k ON k.TABLE_SCHEMA = c.TABLE_SCHEMA AND k.TABLE_NAME = c.TABLE_NAME AND k.COLUMN_NAME = c.COLUMN_NAME AND k.REFERENCED_TABLE_NAME IS NOT NULL \
WHERE c.TABLE_SCHEMA = DATABASE() ORDER BY c.TABLE_NAME, c.ORDINAL_POSITION LIMIT 500";

fn tablolar(b: &mut Baglanti) -> Result<Vec<TabloBilgisi>, Hata> {
    let son = Instant::now() + Duration::from_secs(10);
    b.gonder(SEMA)?;
    let y = b.yanit(&mut || {
        if Instant::now() > son {
            return Err(hata("oturum", "Tablo listesi okunamadı."));
        }
        Ok(())
    })?;
    Ok(sema(y.sonuc.map(|s| s.satirlar).unwrap_or_default()))
}

/// İki motorun ortak şema satırı: tablo, görünüm mü, sütun, tür, boş olabilir, birincil, hedef tablo, hedef sütun.
pub fn sema(satirlar: Vec<Vec<Hucre>>) -> Vec<TabloBilgisi> {
    let mut l: Vec<TabloBilgisi> = Vec::new();
    for s in satirlar {
        let [ad, gorunum, sutun, tur, bos, birincil, ht, hs] = &s[..] else {
            continue;
        };
        if l.last().is_none_or(|t| t.ad != ad.deger) {
            l.push(TabloBilgisi {
                ad: ad.deger.clone(),
                gorunum: gorunum.deger == "1",
                satir: None,
                sutunlar: Vec::new(),
            });
        }
        let t = l.last_mut().expect("az önce eklendi");
        t.sutunlar.push(SutunBilgisi {
            ad: sutun.deger.clone(),
            tur: tur.deger.clone(),
            bos_olabilir: bos.deger == "1",
            birincil: birincil.deger == "1",
            hedef: (ht.tur != "bos").then(|| (ht.deger.clone(), hs.deger.clone())),
        });
    }
    l
}
