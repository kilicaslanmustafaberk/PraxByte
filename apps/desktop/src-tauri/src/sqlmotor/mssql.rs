//! SQL Server LocalDB bağlantısı. Windows ile gelen ODBC katmanını kullanır; uygulamaya sürücü eklenmez.
//! PraxByte SQL Server kurmaz. Bilgisayarda LocalDB varsa yalnız `PraxByteLab` örneğini açar.

use super::{ESKI_VT, IPTAL, SURE, betik, mysql::sema};
use crate::sqlortam::{
    Calisma, Hata, Hucre, Ifade, METIN_EN_COK, SATIR_EN_COK, SONUC_BOYUTU, SONUC_EN_COK, Sonuc,
    TabloBilgisi, hata,
};
use crate::yapayzeka_indir::CREATE_NO_WINDOW;
use std::os::windows::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicBool, AtomicU8, Ordering};
use std::time::{Duration, Instant};
use windows_sys::Win32::System::Search as O;

const ORNEK: &str = "PraxByteLab";
/// SQL Server'ın tanı kaydındaki satır numarası (sqlncli.h: SQL_DIAG_SS_LINE).
const TANI_SATIR: i16 = -1154;

pub struct Bulunan {
    yol: PathBuf,
    pub surum: String,
}
/// SQL Server parçalarının ortak klasörü; varlığı LocalDB'nin kurulu olduğunu göstermez.
pub fn klasor() -> Option<PathBuf> {
    Some(PathBuf::from(std::env::var_os("ProgramFiles")?).join("Microsoft SQL Server"))
}
/// Bağlantı, Windows ile gelen "SQL Server" ODBC sürücüsünü kullanır.
pub fn surucu_var() -> bool {
    std::env::var_os("SystemRoot")
        .is_some_and(|k| PathBuf::from(k).join("System32/sqlsrv32.dll").is_file())
}
/// Kurulu en yeni LocalDB. Yalnız dosya adına bakar.
pub fn bul() -> Option<Bulunan> {
    // Sınamada kullanıcının LocalDB örneği hiç görülmez.
    if crate::sinama::etkin() {
        return None;
    }
    let (n, yol) = std::fs::read_dir(klasor()?)
        .ok()?
        .flatten()
        .filter_map(|k| {
            let n: u32 = k.file_name().to_str()?.parse().ok()?;
            let y = k.path().join("Tools/Binn/SqlLocalDB.exe");
            y.is_file().then_some((n, y))
        })
        .max_by_key(|x| x.0)?;
    Some(Bulunan {
        yol,
        surum: match n {
            150 => "LocalDB 2019".into(),
            160 => "LocalDB 2022".into(),
            170 => "LocalDB 2025".into(),
            n => format!("LocalDB {n}"),
        },
    })
}

fn acilamadi(e: impl std::fmt::Display) -> Hata {
    hata("oturum", format!("SQL Server başlatılamadı: {e}"))
}
fn genis(s: &str) -> Vec<u16> {
    s.encode_utf16().chain([0]).collect()
}
const fn tamam(r: i16) -> bool {
    r == 0 || r == 1
}

/// ODBC tanıtıcısı; kapsamdan çıkınca bırakılır.
struct Tutamac(i16, *mut core::ffi::c_void);
unsafe impl Send for Tutamac {}
impl Tutamac {
    fn yeni(tur: i16, ust: *mut core::ffi::c_void) -> Result<Tutamac, Hata> {
        let mut h = std::ptr::null_mut();
        if tamam(unsafe { O::SQLAllocHandle(tur, ust, &raw mut h) }) {
            Ok(Tutamac(tur, h))
        } else {
            Err(acilamadi("ODBC açılamadı"))
        }
    }
    /// İlk tanı kaydı: hata numarası, ileti ve yığındaki satır.
    fn tani(&self) -> Hata {
        let mut durum = [0u16; 6];
        let mut metin = [0u16; 1024];
        let (mut no, mut n) = (0i32, 0i16);
        let r = unsafe {
            O::SQLGetDiagRecW(
                self.0,
                self.1,
                1,
                durum.as_mut_ptr(),
                &raw mut no,
                metin.as_mut_ptr(),
                1024,
                &raw mut n,
            )
        };
        if !tamam(r) {
            return hata("oturum", "SQL Server bağlantısı koptu.");
        }
        let n = usize::try_from(n).unwrap_or(0).min(1023);
        let ham = String::from_utf16_lossy(&metin[..n]);
        // "[Microsoft][ODBC SQL Server Driver][SQL Server]" öneki öğrenciye bir şey anlatmaz.
        let ileti = ham.rsplit_once(']').map_or(ham.as_str(), |x| x.1);
        let kopuk = durum[0] == u16::from(b'0') && durum[1] == u16::from(b'8');
        let mut h = hata(
            if kopuk { "oturum" } else { "sql" },
            format!("{no}: {ileti}"),
        );
        let mut satir = 0i32;
        let r = unsafe {
            O::SQLGetDiagFieldW(
                self.0,
                self.1,
                1,
                TANI_SATIR,
                (&raw mut satir).cast(),
                4,
                std::ptr::null_mut(),
            )
        };
        if tamam(r) {
            h.satir = usize::try_from(satir).ok().filter(|n| *n > 0);
        }
        h
    }
}
impl Drop for Tutamac {
    fn drop(&mut self) {
        unsafe {
            if self.0 == O::SQL_HANDLE_DBC as i16 {
                O::SQLDisconnect(self.1);
            }
            O::SQLFreeHandle(self.0, self.1);
        }
    }
}

struct Baglanti {
    // Sıra önemlidir: bağlantı, ortamdan önce bırakılır.
    dbc: Tutamac,
    _ortam: Tutamac,
}
impl Baglanti {
    fn ac(boru: &str, vt: &str) -> Result<Baglanti, Hata> {
        let ortam = Tutamac::yeni(O::SQL_HANDLE_ENV as i16, std::ptr::null_mut())?;
        // 3: SQL_OV_ODBC3
        let r = unsafe { O::SQLSetEnvAttr(ortam.1, O::SQL_ATTR_ODBC_VERSION as i32, 3 as _, 0) };
        if !tamam(r) {
            return Err(ortam.tani());
        }
        let dbc = Tutamac::yeni(O::SQL_HANDLE_DBC as i16, ortam.1)?;
        let c = genis(&format!(
            "Driver={{SQL Server}};Server={boru};Database={vt};Trusted_Connection=Yes;APP=PraxByte"
        ));
        let r = unsafe {
            O::SQLDriverConnectW(
                dbc.1,
                0,
                c.as_ptr(),
                O::SQL_NTS as i16,
                std::ptr::null_mut(),
                0,
                std::ptr::null_mut(),
                O::SQL_DRIVER_NOPROMPT as u16,
            )
        };
        if tamam(r) {
            Ok(Baglanti { dbc, _ortam: ortam })
        } else {
            Err(dbc.tani())
        }
    }
    fn komut(&self, sql: &str) -> Result<Vec<Ifade>, Hata> {
        let mut l = Vec::new();
        self.yurut(1, sql, Instant::now(), &AtomicU8::new(0), &mut l)?;
        Ok(l)
    }
    /// Bir yığını çalıştırır ve bütün sonuç kümelerini okur.
    fn yurut(
        &self,
        satir: usize,
        sql: &str,
        bas: Instant,
        durum: &AtomicU8,
        l: &mut Vec<Ifade>,
    ) -> Result<(), Hata> {
        let st = Tutamac::yeni(O::SQL_HANDLE_STMT as i16, self.dbc.1)?;
        let bitti = AtomicBool::new(false);
        let kesildi = AtomicU8::new(0);
        let adres = st.1 as usize;
        std::thread::scope(|k| {
            k.spawn(|| {
                while !bitti.load(Ordering::Acquire) {
                    let iptal = durum.load(Ordering::Acquire) == IPTAL;
                    if iptal || bas.elapsed() > SURE {
                        kesildi.store(if iptal { 1 } else { 2 }, Ordering::Release);
                        // SQLCancel başka iş parçacığından çağrılabilen tek ODBC işlevidir.
                        unsafe { O::SQLCancel(adres as _) };
                    }
                    std::thread::sleep(Duration::from_millis(50));
                }
            });
            let r = Self::sonuclar(&st, satir, sql, l);
            bitti.store(true, Ordering::Release);
            match kesildi.load(Ordering::Acquire) {
                1 if r.is_err() => Err(hata("iptal", "Sorgu durduruldu.")),
                2 if r.is_err() => Err(hata("sure", "Sorgu 15 saniyede bitmedi ve durduruldu.")),
                _ => r,
            }
        })
    }
    fn sonuclar(st: &Tutamac, satir: usize, sql: &str, l: &mut Vec<Ifade>) -> Result<(), Hata> {
        let g = genis(sql);
        let mut r = unsafe { O::SQLExecDirectW(st.1, g.as_ptr(), O::SQL_NTS) };
        loop {
            if r == O::SQL_NO_DATA as i16 {
                return Ok(());
            }
            if !tamam(r) {
                return Err(st.tani());
            }
            let mut n = 0i16;
            let mut etki = -1i64;
            unsafe {
                O::SQLNumResultCols(st.1, &raw mut n);
                O::SQLRowCount(st.1, &raw mut etki);
            }
            let sonuc = if n > 0 {
                Some(Self::tablo(st, n)?)
            } else {
                None
            };
            if l.len() < SONUC_EN_COK * 5 && (sonuc.is_some() || etki >= 0) {
                l.push(Ifade {
                    satir,
                    metin: sql.chars().take(300).collect(),
                    etkilenen: if sonuc.is_some() {
                        None
                    } else {
                        u64::try_from(etki).ok()
                    },
                    sonuc,
                });
            }
            r = unsafe { O::SQLMoreResults(st.1) };
        }
    }
    fn tablo(st: &Tutamac, n: i16) -> Result<Sonuc, Hata> {
        let n = u16::try_from(n).unwrap_or(0);
        let mut s = Sonuc {
            sutunlar: Vec::new(),
            satirlar: Vec::new(),
            toplam: 0,
        };
        let mut turler = Vec::new();
        for i in 1..=n {
            let mut ad = [0u16; 256];
            let (mut boy, mut tur, mut hane, mut bos) = (0i16, 0i16, 0i16, 0i16);
            let mut en = 0u64;
            let r = unsafe {
                O::SQLDescribeColW(
                    st.1,
                    i,
                    ad.as_mut_ptr(),
                    256,
                    &raw mut boy,
                    &raw mut tur,
                    &raw mut en,
                    &raw mut hane,
                    &raw mut bos,
                )
            };
            if !tamam(r) {
                return Err(st.tani());
            }
            s.sutunlar.push(String::from_utf16_lossy(
                &ad[..usize::try_from(boy).unwrap_or(0).min(255)],
            ));
            turler.push(match tur {
                4 | 5 | -5 | -6 | -7 => "tam",
                2 | 3 | 6 | 7 | 8 => "ondalik",
                -4..=-2 => "ikili",
                _ => "metin",
            });
        }
        let mut boyut = 0;
        loop {
            let r = unsafe { O::SQLFetch(st.1) };
            if r == O::SQL_NO_DATA as i16 {
                return Ok(s);
            }
            if !tamam(r) {
                return Err(st.tani());
            }
            s.toplam += 1;
            if s.satirlar.len() >= SATIR_EN_COK || boyut > SONUC_BOYUTU {
                continue;
            }
            let mut satir = Vec::new();
            for i in 1..=n {
                let mut t = [0u16; METIN_EN_COK + 1];
                let mut uz = 0i64;
                // -8: SQL_C_WCHAR. Uzun metin kesilir; sürücü bunu hata değil bilgi olarak bildirir.
                let r = unsafe {
                    O::SQLGetData(
                        st.1,
                        i,
                        -8,
                        t.as_mut_ptr().cast(),
                        i64::try_from(size_of_val(&t)).unwrap_or(0),
                        &raw mut uz,
                    )
                };
                if !tamam(r) {
                    return Err(st.tani());
                }
                let h = if uz == -1 {
                    Hucre {
                        tur: "bos",
                        deger: String::new(),
                    }
                } else {
                    let son = t.iter().position(|c| *c == 0).unwrap_or(METIN_EN_COK);
                    Hucre {
                        tur: turler[usize::from(i) - 1],
                        deger: String::from_utf16_lossy(&t[..son]),
                    }
                };
                boyut += h.deger.len();
                satir.push(h);
            }
            s.satirlar.push(satir);
        }
    }
}

pub struct Sunucu {
    arac: PathBuf,
    boru: String,
    surum: String,
    b: Option<Baglanti>,
    vt: Option<String>,
}
fn arac_calistir(arac: &PathBuf, a: &[&str]) -> Result<String, Hata> {
    let c = Command::new(arac)
        .args(a)
        .stdin(Stdio::null())
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .map_err(acilamadi)?;
    let m = String::from_utf8_lossy(&c.stdout).replace('\0', "");
    if c.status.success() {
        Ok(m)
    } else {
        Err(acilamadi(m.lines().next().unwrap_or("LocalDB hatası")))
    }
}
/// `SqlLocalDB info` çıktısı Windows diline göre değişir; boru adı her dilde aynı biçimdedir.
fn boru_bul(m: &str) -> Option<String> {
    let bas = m.find(r"np:\\.\pipe\")?;
    m[bas..].split_whitespace().next().map(str::to_owned)
}

impl Sunucu {
    pub fn surum(&self) -> String {
        self.surum.clone()
    }
    pub fn baslat() -> Result<Sunucu, Hata> {
        let b = bul().ok_or_else(|| hata("oturum", "SQL Server LocalDB kurulu değil."))?;
        // Örnek zaten varsa oluşturma bir şey değiştirmez.
        arac_calistir(&b.yol, &["create", ORNEK])?;
        arac_calistir(&b.yol, &["start", ORNEK])?;
        let boru = boru_bul(&arac_calistir(&b.yol, &["info", ORNEK])?)
            .ok_or_else(|| acilamadi("bağlantı adresi bulunamadı"))?;
        let y = Baglanti::ac(&boru, "master")?;
        let surum = y
            .komut("SELECT CONVERT(nvarchar(60), SERVERPROPERTY('ProductVersion'))")?
            .into_iter()
            .find_map(|i| Some(i.sonuc?.satirlar.first()?.first()?.deger.clone()))
            .unwrap_or_default();
        Ok(Sunucu {
            arac: b.yol,
            boru,
            surum: format!("SQL Server {surum}"),
            b: None,
            vt: None,
        })
    }
    pub fn acik_alan(&self) -> Option<&str> {
        self.vt.as_deref()
    }
    fn ogrenci(&self, vt: &str) -> Result<Baglanti, Hata> {
        let b = Baglanti::ac(&self.boru, vt)?;
        // Bağlantı kapanana dek yalnız bu veritabanında yetkili hesapla çalışır; geri dönüş yoktur.
        b.komut("EXECUTE AS USER = 'ogrenci' WITH NO REVERT")?;
        Ok(b)
    }
    fn var(y: &Baglanti, ad: &str) -> Result<bool, Hata> {
        Ok(y.komut(&format!(
            "SELECT CASE WHEN DB_ID('{ad}') IS NULL THEN 0 ELSE 1 END"
        ))?
        .into_iter()
        .find_map(|i| Some(i.sonuc?.satirlar.first()?.first()?.deger == "1"))
        .unwrap_or(false))
    }
    pub fn eski_var(&self) -> Result<bool, Hata> {
        Self::var(&Baglanti::ac(&self.boru, "master")?, ESKI_VT)
    }
    fn sil(y: &Baglanti, ad: &str) -> Result<(), Hata> {
        y.komut(&format!("IF DB_ID('{ad}') IS NOT NULL BEGIN ALTER DATABASE [{ad}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [{ad}]; END"))?;
        Ok(())
    }
    /// Alanı açar; yoksa kurar. Kurulum bitene kadar veritabanı geçici ad taşır; yarım kalan kurulum
    /// asıl adı almaz. Var olan alan yalnız `sifirla` doğruysa silinir.
    pub fn alan_ac(
        &mut self,
        ad: &str,
        kurulum: &str,
        sifirla: bool,
    ) -> Result<Vec<TabloBilgisi>, Hata> {
        self.b = None;
        self.vt = None;
        let y = Baglanti::ac(&self.boru, "master")?;
        let var = Self::var(&y, ad)?;
        if ad == ESKI_VT {
            if !var {
                return Err(hata("oturum", "Önceki sürümün veritabanı bulunamadı."));
            }
        } else if !var || sifirla {
            Self::sil(&y, ad)?;
            let yeni = format!("{ad}kur");
            Self::sil(&y, &yeni)?;
            y.komut(&format!(
                "CREATE DATABASE [{yeni}] COLLATE Turkish_100_CI_AS_SC"
            ))?;
            {
                let k = Baglanti::ac(&self.boru, &yeni)?;
                k.komut(
                    "CREATE USER ogrenci WITHOUT LOGIN; ALTER ROLE db_owner ADD MEMBER ogrenci;",
                )?;
                k.komut("EXECUTE AS USER = 'ogrenci' WITH NO REVERT")?;
                for (_, yigin) in betik::mssql(kurulum) {
                    k.komut(&yigin)?;
                }
            }
            y.komut(&format!(
                "ALTER DATABASE [{yeni}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; ALTER DATABASE [{yeni}] MODIFY NAME = [{ad}]; ALTER DATABASE [{ad}] SET MULTI_USER;"
            ))?;
        }
        drop(y);
        self.b = Some(self.ogrenci(ad)?);
        self.vt = Some(ad.to_owned());
        Ok(self.calistir("", &AtomicU8::new(super::SURUYOR))?.tablolar)
    }
    /// SQL Server'ın kendi yedek dosyası (.bak).
    pub fn yedekle(&self, ad: &str, dosya: &Path) -> Result<(), Hata> {
        Baglanti::ac(&self.boru, "master")?.komut(&format!(
            "BACKUP DATABASE [{ad}] TO DISK = N'{}' WITH INIT, COPY_ONLY",
            dosya.display().to_string().replace('\'', "''")
        ))?;
        Ok(())
    }
    pub fn yedekten(&mut self, ad: &str, dosya: &Path) -> Result<Vec<TabloBilgisi>, Hata> {
        self.b = None;
        self.vt = None;
        let y = Baglanti::ac(&self.boru, "master")?;
        y.komut(&format!(
            "ALTER DATABASE [{ad}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; RESTORE DATABASE [{ad}] FROM DISK = N'{}' WITH REPLACE; ALTER DATABASE [{ad}] SET MULTI_USER;",
            dosya.display().to_string().replace('\'', "''")
        ))?;
        drop(y);
        self.alan_ac(ad, "", false)
    }
    pub fn calistir(&mut self, metin: &str, durum: &AtomicU8) -> Result<Calisma, Hata> {
        let bas = Instant::now();
        let b = match self.b.take() {
            Some(b) => b,
            None => self.ogrenci(
                self.vt
                    .as_deref()
                    .ok_or_else(|| hata("oturum", "Açık bir çalışma alanı yok."))?,
            )?,
        };
        let mut c = Calisma {
            ifadeler: Vec::new(),
            hata: None,
            sure_ms: 0,
            islem_acik: false,
            tablolar: Vec::new(),
        };
        for (satir, yigin) in betik::mssql(metin) {
            if let Err(mut h) = b.yurut(satir, &yigin, bas, durum, &mut c.ifadeler) {
                h.satir = Some(satir + h.satir.unwrap_or(1).saturating_sub(1));
                c.hata = Some(h);
                break;
            }
        }
        if c.hata.as_ref().is_none_or(|h| h.kod != "oturum") {
            let oku = |sql: &str| -> Result<Vec<Vec<Hucre>>, Hata> {
                Ok(b.komut(sql)?
                    .into_iter()
                    .find_map(|i| i.sonuc)
                    .map(|s| s.satirlar)
                    .unwrap_or_default())
            };
            c.islem_acik = oku("SELECT @@TRANCOUNT")?
                .first()
                .and_then(|s| s.first())
                .is_some_and(|h| h.deger != "0");
            c.tablolar = sema(oku(SEMA)?);
            self.b = Some(b);
        }
        c.sure_ms = u64::try_from(bas.elapsed().as_millis()).unwrap_or(u64::MAX);
        Ok(c)
    }
}
impl Drop for Sunucu {
    fn drop(&mut self) {
        self.b = None;
        let _ = arac_calistir(&self.arac, &["stop", ORNEK]);
    }
}

const SEMA: &str = "SELECT o.name, CASE o.type WHEN 'V' THEN 1 ELSE 0 END, c.name, \
CONCAT(t.name, CASE WHEN t.name IN ('nvarchar','nchar') THEN CONCAT('(', IIF(c.max_length = -1, 'max', CONVERT(varchar(9), c.max_length / 2)), ')') WHEN t.name IN ('varchar','char') THEN CONCAT('(', IIF(c.max_length = -1, 'max', CONVERT(varchar(9), c.max_length)), ')') WHEN t.name IN ('decimal','numeric') THEN CONCAT('(', c.precision, ',', c.scale, ')') ELSE '' END), \
CONVERT(int, c.is_nullable), CASE WHEN EXISTS (SELECT 1 FROM sys.index_columns ic JOIN sys.indexes i ON i.object_id = ic.object_id AND i.index_id = ic.index_id WHERE i.is_primary_key = 1 AND ic.object_id = o.object_id AND ic.column_id = c.column_id) THEN 1 ELSE 0 END, \
OBJECT_NAME(f.referenced_object_id), COL_NAME(f.referenced_object_id, f.referenced_column_id) \
FROM sys.objects o JOIN sys.columns c ON c.object_id = o.object_id JOIN sys.types t ON t.user_type_id = c.user_type_id \
LEFT JOIN sys.foreign_key_columns f ON f.parent_object_id = o.object_id AND f.parent_column_id = c.column_id \
WHERE o.type IN ('U','V') AND o.is_ms_shipped = 0 ORDER BY o.name, c.column_id";

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn boru_adi_her_dilde_bulunur() {
        let m = "Ad: PraxByteLab\r\nÖrnek kanal adı: np:\\\\.\\pipe\\LOCALDB#A1B2\\tsql\\query\r\n";
        assert_eq!(
            boru_bul(m).as_deref(),
            Some(r"np:\\.\pipe\LOCALDB#A1B2\tsql\query")
        );
        assert_eq!(boru_bul("yok"), None);
    }
    /// Sunucu yokken ODBC yolu çökmeden, okunur bir iletiyle döner.
    #[test]
    fn olmayan_sunucu_hata_verir() {
        let h = Baglanti::ac(r"np:\\.\pipe\praxbyte-olmayan-ornek", "master")
            .err()
            .unwrap();
        assert!(!h.ileti.is_empty());
    }
}
