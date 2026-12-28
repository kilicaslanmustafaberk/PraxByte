//! SQLite çalışma ortamı (0.9.5): öğrencinin yazdığı sorgu gerçek bir SQLite motorunda çalışır.
//!
//! Motor bütünüyle bellektedir; profil veritabanıyla bağlantısı, dosya yolu ya da adı yoktur.
//! Güvenlik üç katmandır: yetkilendirme (dosya bağlama, eklenti, sanal tablo ve ayar komutları
//! kapalı), sınırlar (betik, değer, satır, veritabanı ve bellek boyutu) ve süre denetimi.
//! Uzun süren sorgu kendiliğinden, istenirse öğrencinin isteğiyle durur.

use rusqlite::config::DbConfig;
use rusqlite::hooks::{AuthAction, AuthContext, Authorization};
use rusqlite::limits::Limit;
use rusqlite::types::ValueRef;
use rusqlite::{Connection, Error as SqlHata, ffi};
use serde::Serialize;
use std::sync::atomic::{AtomicU8, AtomicU64, Ordering};
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::{Duration, Instant};

const BETIK_EN_COK: usize = 32 * 1024;
const KURULUM_EN_COK: usize = 256 * 1024;
pub(crate) const IFADE_EN_COK: usize = 100;
pub(crate) const SATIR_EN_COK: usize = 500;
pub(crate) const SONUC_EN_COK: usize = 20;
/// Bir sonuçta ekrana gönderilen metnin toplamı; aşılınca kalan satırlar yalnız sayılır.
pub(crate) const SONUC_BOYUTU: usize = 2 << 20;
pub(crate) const METIN_EN_COK: usize = 2000;
const DEGER_EN_COK: i32 = 100_000;
/// 4 KB'lık sayfalarla 32 MB.
const SAYFA_EN_COK: u32 = 8192;
const BELLEK_EN_COK: i64 = 96 << 20;
const SURE: Duration = Duration::from_secs(5);
const DEGERLENDIRME_SURESI: Duration = Duration::from_secs(10);
const DEGISIKLIK_EN_COK: usize = 8;

const SURUYOR: u8 = 0;
const IPTAL: u8 = 1;
const SURE_DOLDU: u8 = 2;
const BELLEK_DOLDU: u8 = 3;

/// Bir hücre: tür harfi ve metin. Tam sayılar JavaScript'te yuvarlanmasın diye metin gider.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Hucre {
    /// `bos`, `tam`, `ondalik`, `metin` ya da `ikili`.
    pub(crate) tur: &'static str,
    pub(crate) deger: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Sonuc {
    pub(crate) sutunlar: Vec<String>,
    pub(crate) satirlar: Vec<Vec<Hucre>>,
    /// Gösterilmeyenlerle birlikte satır sayısı.
    pub(crate) toplam: usize,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Ifade {
    /// İfadenin betikteki ilk satırı (1'den başlar).
    pub(crate) satir: usize,
    pub(crate) metin: String,
    pub(crate) sonuc: Option<Sonuc>,
    /// INSERT, UPDATE ve DELETE için etkilenen satır sayısı.
    pub(crate) etkilenen: Option<u64>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Hata {
    /// `sql`, `iptal`, `sure`, `bellek`, `yasak`, `sinir` ya da `oturum`.
    pub(crate) kod: &'static str,
    /// SQLite'ın İngilizce iletisi; Türkçe açıklamayı arayüz ekler.
    pub(crate) ileti: String,
    pub(crate) satir: Option<usize>,
    pub(crate) sutun: Option<usize>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SutunBilgisi {
    pub(crate) ad: String,
    pub(crate) tur: String,
    pub(crate) bos_olabilir: bool,
    pub(crate) birincil: bool,
    /// Yabancı anahtarın gösterdiği tablo ve sütun.
    pub(crate) hedef: Option<(String, String)>,
}
#[derive(Debug, Clone, Serialize)]
pub struct TabloBilgisi {
    pub(crate) ad: String,
    pub(crate) gorunum: bool,
    pub(crate) satir: Option<i64>,
    pub(crate) sutunlar: Vec<SutunBilgisi>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Calisma {
    pub(crate) ifadeler: Vec<Ifade>,
    pub(crate) hata: Option<Hata>,
    pub(crate) sure_ms: u64,
    /// BEGIN ile açılmış, henüz kapatılmamış işlem var.
    pub(crate) islem_acik: bool,
    pub(crate) tablolar: Vec<TabloBilgisi>,
}
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DokumluCalisma {
    #[serde(flatten)]
    calisma: Calisma,
    /// Veritabanını yeniden kuran SQL metni. Açık işlem varken yoktur: kaydedilmemiş değişiklik saklanmaz.
    dokum: Option<String>,
    dokum_hatasi: bool,
}
#[derive(Debug, Clone, Serialize)]
pub struct Acilis {
    pub(crate) oturum: u64,
    pub(crate) surum: String,
    pub(crate) tablolar: Vec<TabloBilgisi>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Degerlendirme {
    dogru: bool,
    /// `sonucYok`, `sutunSayisi`, `sutunSirasi`, `satirSayisi`, `deger`, `sira`, `baskaVeri`, `hata`.
    neden: Option<&'static str>,
    hata: Option<Hata>,
    beklenen: Option<Sonuc>,
    gelen: Option<Sonuc>,
    /// Aynı satırlar, farklı sütun adları.
    adlar_farkli: bool,
}

struct Ortam {
    vt: Connection,
    durum: Arc<AtomicU8>,
    bitis: Arc<Mutex<Instant>>,
}

struct Oturum {
    kimlik: u64,
    ortam: Ortam,
}
#[derive(Default)]
struct Ic {
    oturum: Mutex<Option<Oturum>>,
    sayac: AtomicU64,
    durum: Arc<AtomicU8>,
}
/// Uygulama durumu. Aynı anda tek SQL oturumu vardır.
#[derive(Default, Clone)]
pub struct SqlState(Arc<Ic>);

pub(crate) fn kilit<T>(m: &Mutex<T>) -> MutexGuard<'_, T> {
    m.lock().unwrap_or_else(|e| e.into_inner())
}

pub(crate) fn hata(kod: &'static str, ileti: impl Into<String>) -> Hata {
    Hata {
        kod,
        ileti: ileti.into(),
        satir: None,
        sutun: None,
    }
}

/// SQLite'ın genel bellek sayacı. Sınır aşılırsa süren sorgu durdurulur.
fn kullanilan_bellek() -> i64 {
    // SAFETY: Bağımsız bir sayaç okur; işaretçi almaz ve her iş parçacığından çağrılabilir.
    unsafe { ffi::sqlite3_memory_used() }
}

fn yetki(c: AuthContext<'_>) -> Authorization {
    let izinli = match c.action {
        AuthAction::Attach { .. }
        | AuthAction::Detach { .. }
        | AuthAction::CreateVtable { .. }
        | AuthAction::DropVtable { .. }
        | AuthAction::Unknown { .. } => false,
        AuthAction::Pragma { pragma_name, .. } => matches!(
            pragma_name.to_ascii_lowercase().as_str(),
            "table_info"
                | "table_xinfo"
                | "table_list"
                | "foreign_key_list"
                | "foreign_key_check"
                | "index_list"
                | "index_info"
        ),
        AuthAction::Function { function_name, .. } => !matches!(
            function_name.to_ascii_lowercase().as_str(),
            "load_extension" | "fts3_tokenizer" | "sqlite_compileoption_get"
        ),
        _ => true,
    };
    if izinli {
        Authorization::Allow
    } else {
        Authorization::Deny
    }
}

impl Ortam {
    fn ac(kurulum: &str, durum: Arc<AtomicU8>, sure: Duration) -> Result<Self, Hata> {
        Self::ac_kipli(kurulum, durum, sure, false)
    }
    fn ac_kipli(
        kurulum: &str,
        durum: Arc<AtomicU8>,
        sure: Duration,
        kayittan: bool,
    ) -> Result<Self, Hata> {
        let kur = |e: SqlHata| hata("sql", e.to_string());
        if kurulum.len() > KURULUM_EN_COK {
            return Err(hata("sinir", "kurulum betiği çok uzun"));
        }
        let mut vt = Connection::open_in_memory().map_err(kur)?;
        vt.pragma_update(None, "max_page_count", SAYFA_EN_COK)
            .map_err(kur)?;
        // Sıralama gibi geçici işler de diske yazmaz.
        vt.pragma_update(None, "temp_store", "MEMORY")
            .map_err(kur)?;
        vt.pragma_update(None, "trusted_schema", false)
            .map_err(kur)?;
        for (l, n) in [
            (Limit::SQLITE_LIMIT_ATTACHED, 0),
            (Limit::SQLITE_LIMIT_LENGTH, DEGER_EN_COK),
            (Limit::SQLITE_LIMIT_COLUMN, 100),
            (Limit::SQLITE_LIMIT_EXPR_DEPTH, 200),
            (Limit::SQLITE_LIMIT_COMPOUND_SELECT, 100),
            (Limit::SQLITE_LIMIT_LIKE_PATTERN_LENGTH, 500),
            (Limit::SQLITE_LIMIT_TRIGGER_DEPTH, 20),
            (Limit::SQLITE_LIMIT_WORKER_THREADS, 0),
        ] {
            vt.set_limit(l, n).map_err(kur)?;
        }
        // Çift tırnaklı bilinmeyen ad, SQL Server'daki gibi hatadır; sessizce metin sayılmaz.
        for c in [
            DbConfig::SQLITE_DBCONFIG_DQS_DML,
            DbConfig::SQLITE_DBCONFIG_DQS_DDL,
        ] {
            vt.set_db_config(c, false).map_err(kur)?;
        }
        // Kayıttan açılan veritabanında tablolar birbirini beklemeden dolar; denetim kurulumdan sonra açılır.
        if kayittan {
            vt.set_db_config(DbConfig::SQLITE_DBCONFIG_ENABLE_FKEY, false)
                .map_err(kur)?;
        }
        let bitis = Arc::new(Mutex::new(Instant::now() + sure));
        let (d, b) = (durum.clone(), bitis.clone());
        let taban = kullanilan_bellek();
        vt.progress_handler(
            1000,
            Some(move || {
                let neden = if kullanilan_bellek() - taban > BELLEK_EN_COK {
                    BELLEK_DOLDU
                } else if Instant::now() > *kilit(&b) {
                    SURE_DOLDU
                } else {
                    return d.load(Ordering::Relaxed) != SURUYOR;
                };
                // Öğrencinin durdurma isteği önceliklidir.
                let _ = d.compare_exchange(SURUYOR, neden, Ordering::Relaxed, Ordering::Relaxed);
                true
            }),
        )
        .map_err(kur)?;
        vt.authorizer(Some(yetki)).map_err(kur)?;
        let o = Self { vt, durum, bitis };
        for (yer, metin) in bol(kurulum) {
            o.vt.execute_batch(metin)
                .map_err(|e| o.hata_yap(e, kurulum, yer, metin))?;
        }
        if kayittan {
            o.vt.set_db_config(DbConfig::SQLITE_DBCONFIG_ENABLE_FKEY, true)
                .map_err(kur)?;
        }
        Ok(o)
    }

    fn sureyi_baslat(&self, sure: Duration) {
        *kilit(&self.bitis) = Instant::now() + sure;
    }

    fn hata_yap(&self, e: SqlHata, betik: &str, yer: usize, _metin: &str) -> Hata {
        let (kod, ileti, ek) = match &e {
            SqlHata::SqlInputError {
                error, msg, offset, ..
            } => (Some(error.code), msg.clone(), usize::try_from(*offset).ok()),
            SqlHata::SqliteFailure(f, m) => (
                Some(f.code),
                m.clone().unwrap_or_else(|| f.to_string()),
                None,
            ),
            _ => (None, e.to_string(), None),
        };
        let kod = match (self.durum.load(Ordering::Relaxed), kod) {
            (IPTAL, Some(ffi::ErrorCode::OperationInterrupted)) => "iptal",
            (SURE_DOLDU, Some(ffi::ErrorCode::OperationInterrupted)) => "sure",
            (BELLEK_DOLDU, Some(ffi::ErrorCode::OperationInterrupted)) => "bellek",
            (_, Some(ffi::ErrorCode::AuthorizationForStatementDenied)) => "yasak",
            // Yasak işlev, genel hata koduyla gelir.
            _ if ileti.starts_with("not authorized") => "yasak",
            (_, Some(ffi::ErrorCode::DiskFull | ffi::ErrorCode::OutOfMemory)) => "bellek",
            (_, Some(ffi::ErrorCode::TooBig)) => "sinir",
            _ => "sql",
        };
        let (satir, sutun) = konum(betik, yer + ek.unwrap_or(0));
        Hata {
            kod,
            ileti,
            satir: Some(satir),
            sutun: ek.map(|_| sutun),
        }
    }

    /// Betiği ifade ifade çalıştırır; ilk hatada durur, önceki ifadelerin sonucu kalır.
    fn calistir(&self, betik: &str) -> (Vec<Ifade>, Option<Hata>) {
        let mut l = Vec::new();
        if betik.len() > BETIK_EN_COK {
            return (l, Some(hata("sinir", "betik çok uzun")));
        }
        if betik.contains('\0') {
            return (l, Some(hata("sinir", "betikte boş karakter var")));
        }
        let parcalar = bol(betik);
        if parcalar.len() > IFADE_EN_COK {
            return (l, Some(hata("sinir", "betikte çok fazla ifade var")));
        }
        let mut sonuc_sayisi = 0;
        for (yer, metin) in parcalar {
            match self.ifade(metin) {
                Ok(None) => {}
                Ok(Some((sonuc, etkilenen))) => {
                    sonuc_sayisi += usize::from(sonuc.is_some());
                    if sonuc_sayisi > SONUC_EN_COK {
                        return (l, Some(hata("sinir", "betik çok fazla sonuç üretiyor")));
                    }
                    l.push(Ifade {
                        satir: konum(betik, yer).0,
                        metin: metin.chars().take(300).collect(),
                        sonuc,
                        etkilenen,
                    });
                }
                Err(e) => return (l, Some(self.hata_yap(e, betik, yer, metin))),
            }
        }
        (l, None)
    }

    #[allow(clippy::type_complexity)]
    fn ifade(&self, metin: &str) -> rusqlite::Result<Option<(Option<Sonuc>, Option<u64>)>> {
        // VACUUM INTO dosya yazabilir; bağlama yasağı da onu durdurur, burada açıkça reddedilir.
        if ilk_sozcuk(metin) == "VACUUM" {
            return Err(SqlHata::SqliteFailure(
                ffi::Error::new(ffi::SQLITE_AUTH),
                Some("not authorized".into()),
            ));
        }
        let once = self.vt.total_changes();
        let mut s = self.vt.prepare(metin)?;
        let sutunlar: Vec<String> = s.column_names().map(Into::into).collect();
        let n = sutunlar.len();
        let mut satirlar = Vec::new();
        let (mut toplam, mut boyut) = (0, 0);
        let mut r = s.query([])?;
        while let Some(row) = r.next()? {
            toplam += 1;
            if satirlar.len() < SATIR_EN_COK && boyut < SONUC_BOYUTU {
                let satir = (0..n)
                    .map(|i| row.get_ref(i).map(hucre))
                    .collect::<rusqlite::Result<Vec<_>>>()?;
                boyut += satir.iter().map(|h| h.deger.len()).sum::<usize>();
                satirlar.push(satir);
            }
        }
        drop(r);
        let yazma = matches!(
            ilk_sozcuk(metin).as_str(),
            "INSERT" | "UPDATE" | "DELETE" | "REPLACE"
        ) || self.vt.total_changes() != once;
        let etkilenen = yazma.then(|| {
            if self.vt.total_changes() == once {
                0
            } else {
                self.vt.changes()
            }
        });
        Ok(Some((
            (n > 0).then_some(Sonuc {
                sutunlar,
                satirlar,
                toplam,
            }),
            etkilenen,
        )))
    }

    /// Veritabanını yeniden kuran SQL betiği. Öğrencinin kendi veritabanı profilde bu metinle saklanır.
    fn dok(&self) -> rusqlite::Result<String> {
        let tirnak = |s: &str| format!("\"{}\"", s.replace('"', "\"\""));
        let mut m = String::from("-- PraxByte SQLite veritabanı\n");
        let mut s = self.vt.prepare(
            "SELECT type, name, sql FROM sqlite_schema WHERE sql IS NOT NULL
             AND name NOT LIKE 'sqlite\\_%' ESCAPE '\\' ORDER BY type <> 'table', rowid",
        )?;
        let nesneler = s
            .query_map([], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)))?
            .collect::<rusqlite::Result<Vec<(String, String, String)>>>()?;
        for (tur, ad, sql) in nesneler {
            // Sondaki "-- yorum" noktalı virgülü yutmasın.
            m += &format!("{sql}\n;\n");
            if tur != "table" {
                continue;
            }
            let t = tirnak(&ad);
            // Hesaplanan sütunlara (hidden 2 ve 3) değer yazılamaz.
            let sutun = self
                .vt
                .prepare(&format!("PRAGMA table_xinfo({t})"))?
                .query_map([], |r| Ok((r.get::<_, String>(1)?, r.get::<_, i64>(6)?)))?
                .filter_map(|r| match r {
                    Ok((_, 1..)) => None,
                    Ok((a, _)) => Some(Ok(tirnak(&a))),
                    Err(e) => Some(Err(e)),
                })
                .collect::<rusqlite::Result<Vec<_>>>()?;
            let degerler = sutun
                .iter()
                .map(|a| format!("quote({a})"))
                .collect::<Vec<_>>()
                .join(", ");
            let mut q = self.vt.prepare(&format!("SELECT {degerler} FROM {t}"))?;
            let mut r = q.query([])?;
            while let Some(satir) = r.next()? {
                let l = (0..sutun.len())
                    .map(|i| satir.get::<_, String>(i))
                    .collect::<rusqlite::Result<Vec<_>>>()?;
                m += &format!(
                    "INSERT INTO {t} ({}) VALUES ({});\n",
                    sutun.join(", "),
                    l.join(", ")
                );
                if m.len() > KURULUM_EN_COK {
                    return Err(SqlHata::SqliteFailure(
                        ffi::Error::new(ffi::SQLITE_TOOBIG),
                        None,
                    ));
                }
            }
        }
        let sayac = self
            .vt
            .prepare("SELECT quote(name), seq FROM sqlite_sequence")
            .and_then(|mut s| {
                s.query_map([], |r| Ok((r.get(0)?, r.get(1)?)))?
                    .collect::<rusqlite::Result<Vec<(String, i64)>>>()
            })
            .unwrap_or_default();
        for (ad, n) in sayac {
            m += &format!(
                "DELETE FROM sqlite_sequence WHERE name = {ad};\nINSERT INTO sqlite_sequence (name, seq) VALUES ({ad}, {n});\n"
            );
        }
        Ok(m)
    }

    fn tablolar(&self) -> Vec<TabloBilgisi> {
        self.sema().unwrap_or_default()
    }
    fn sema(&self) -> rusqlite::Result<Vec<TabloBilgisi>> {
        let mut s = self.vt.prepare(
            "SELECT name, type FROM sqlite_schema WHERE type IN ('table', 'view')
             AND name NOT LIKE 'sqlite\\_%' ESCAPE '\\' ORDER BY type, rowid LIMIT 60",
        )?;
        let l = s
            .query_map([], |r| Ok((r.get(0)?, r.get::<_, String>(1)? == "view")))?
            .collect::<rusqlite::Result<Vec<(String, bool)>>>()?;
        l.into_iter()
            .map(|(ad, gorunum)| {
                let t = format!("\"{}\"", ad.replace('"', "\"\""));
                let mut hedefler = std::collections::HashMap::new();
                let mut f = self.vt.prepare(&format!("PRAGMA foreign_key_list({t})"))?;
                let mut r = f.query([])?;
                while let Some(x) = r.next()? {
                    let sutun: String = x.get(3)?;
                    let h: (String, Option<String>) = (x.get(2)?, x.get(4)?);
                    hedefler.insert(sutun, (h.0, h.1.unwrap_or_default()));
                }
                // Bozulmuş bir görünüm bütün şemayı gizlemesin.
                let sutunlar = self
                    .vt
                    .prepare(&format!("PRAGMA table_info({t})"))
                    .and_then(|mut c| {
                        c.query_map([], |x| {
                            let ad: String = x.get(1)?;
                            let birincil = x.get::<_, i64>(5)? > 0;
                            Ok(SutunBilgisi {
                                hedef: hedefler.get(&ad).cloned(),
                                ad,
                                tur: x.get(2)?,
                                bos_olabilir: x.get::<_, i64>(3)? == 0 && !birincil,
                                birincil,
                            })
                        })?
                        .collect()
                    })
                    .unwrap_or_default();
                let satir = if gorunum {
                    None
                } else {
                    self.vt
                        .query_row(&format!("SELECT count(*) FROM {t}"), [], |r| r.get(0))
                        .ok()
                };
                Ok(TabloBilgisi {
                    ad,
                    gorunum,
                    satir,
                    sutunlar,
                })
            })
            .collect()
    }
}

/// Bayt konumundan satır ve UTF-16 sütunu (ikisi de 1'den başlar).
fn konum(betik: &str, yer: usize) -> (usize, usize) {
    let mut y = yer.min(betik.len());
    while !betik.is_char_boundary(y) {
        y -= 1;
    }
    let once = &betik[..y];
    let satir_bas = once.rfind('\n').map_or(0, |i| i + 1);
    (
        once.matches('\n').count() + 1,
        once[satir_bas..].encode_utf16().count() + 1,
    )
}

fn hucre(v: ValueRef<'_>) -> Hucre {
    let (tur, deger) = match v {
        ValueRef::Null => ("bos", String::new()),
        ValueRef::Integer(n) => ("tam", n.to_string()),
        ValueRef::Real(x) => ("ondalik", ondalik(x)),
        ValueRef::Text(t) => {
            let s = String::from_utf8_lossy(t);
            let kisa: String = s.chars().take(METIN_EN_COK).collect();
            let kesildi = kisa.len() < s.len();
            ("metin", if kesildi { kisa + "…" } else { kisa })
        }
        ValueRef::Blob(b) => ("ikili", format!("{} bayt", b.len())),
    };
    Hucre { tur, deger }
}

/// SQLite'ın kendi yazımı gibi en çok 15 anlamlı basamak: 0.1 + 0.2 sonucu 0.3 görünür.
fn ondalik(x: f64) -> String {
    let y: f64 = format!("{x:.14e}").parse().unwrap_or(x);
    format!("{y:?}")
}

/// Baştaki yorum ve boşluklar atlanınca gelen sözcük, büyük harfle.
pub(crate) fn ilk_sozcuk(s: &str) -> String {
    let mut s = s.trim_start();
    loop {
        s = if let Some(k) = s.strip_prefix("--") {
            k.split_once('\n').map_or("", |x| x.1)
        } else if let Some(k) = s.strip_prefix("/*") {
            k.split_once("*/").map_or("", |x| x.1)
        } else {
            break;
        }
        .trim_start();
    }
    s.chars()
        .take_while(char::is_ascii_alphabetic)
        .collect::<String>()
        .to_ascii_uppercase()
}

/// Betiği `;` ile ifadelere böler ve her ifadenin bayt yerini verir. Tırnak, köşeli ayraç ve yorum
/// içindeki `;` ayırıcı değildir. CREATE TRIGGER, `END;` ile biter. Yalnız yorumdan oluşan parça atlanır.
fn bol(betik: &str) -> Vec<(usize, &str)> {
    let b = betik.as_bytes();
    let mut l = Vec::new();
    let (mut i, mut bas) = (0, 0);
    let mut sozcukler: Vec<String> = Vec::new();
    // CASE ... END, tetikleyicinin sonundaki END ile karışmasın.
    let mut durum = 0usize;
    let mut son = String::new();
    let mut ekle = |bas: usize, bit: usize| {
        let p = &betik[bas..bit];
        let yer = bas + (p.len() - p.trim_start().len());
        let t = p.trim();
        if !ilk_sozcuk(t).is_empty() || t.bytes().any(|c| c == b'(') {
            l.push((yer, t));
        }
    };
    while i < b.len() {
        let kapa = |son: &[u8], bas: usize| {
            b[bas..]
                .windows(son.len())
                .position(|w| w == son)
                .map_or(b.len(), |n| bas + n + son.len())
        };
        match b[i] {
            b'\'' | b'"' | b'`' => {
                i = kapa(&b[i..=i], i + 1);
                son.clear();
            }
            b'[' => {
                i = kapa(b"]", i + 1);
                son.clear();
            }
            b'-' if b.get(i + 1) == Some(&b'-') => i = kapa(b"\n", i + 2),
            b'/' if b.get(i + 1) == Some(&b'*') => i = kapa(b"*/", i + 2),
            b';' => {
                let tetik = sozcukler.first().is_some_and(|s| s == "CREATE")
                    && sozcukler.iter().skip(1).take(2).any(|s| s == "TRIGGER");
                if !tetik || (son == "END" && durum == 0) {
                    ekle(bas, i);
                    bas = i + 1;
                    sozcukler.clear();
                    durum = 0;
                }
                son.clear();
                i += 1;
            }
            c if c.is_ascii_alphabetic() || c == b'_' || c >= 0x80 => {
                let ilk = i;
                while i < b.len() && (b[i].is_ascii_alphanumeric() || b[i] == b'_' || b[i] >= 0x80)
                {
                    i += 1;
                }
                son = betik[ilk..i].to_ascii_uppercase();
                if sozcukler.len() < 3 {
                    sozcukler.push(son.clone());
                }
                if son == "CASE" {
                    durum += 1;
                } else if son == "END" && durum > 0 {
                    durum -= 1;
                    son.clear();
                }
            }
            c => {
                if !c.is_ascii_whitespace() {
                    son.clear();
                }
                i += 1;
            }
        }
    }
    ekle(bas, b.len());
    l
}

/// Karşılaştırma anahtarı: 5 ile 5.0 eşittir, ondalıklar 6 basamağa yuvarlanır.
fn anahtar(h: &Hucre) -> String {
    match h.tur {
        "tam" | "ondalik" => match h.deger.parse::<f64>() {
            Ok(x) if x.abs() < 1e15 => {
                let y = (x * 1e6).round() / 1e6;
                format!("s:{}", if y == 0.0 { 0.0 } else { y })
            }
            _ => format!("s:{}", h.deger),
        },
        "bos" => "n".into(),
        _ => format!("m:{}", h.deger),
    }
}

fn karsilastir(b: &Sonuc, g: &Sonuc, sirali: bool) -> Option<&'static str> {
    if b.sutunlar.len() != g.sutunlar.len() {
        return Some("sutunSayisi");
    }
    if b.toplam != g.toplam {
        return Some("satirSayisi");
    }
    let satirlar = |s: &Sonuc, sutun_sirala: bool| -> Vec<Vec<String>> {
        s.satirlar
            .iter()
            .map(|r| {
                let mut v: Vec<_> = r.iter().map(anahtar).collect();
                if sutun_sirala {
                    v.sort();
                }
                v
            })
            .collect()
    };
    let (x, y) = (satirlar(b, false), satirlar(g, false));
    if x == y {
        return None;
    }
    let sirala = |mut v: Vec<Vec<String>>| {
        v.sort();
        v
    };
    if sirala(x) == sirala(y) {
        return sirali.then_some("sira");
    }
    if sirala(satirlar(b, true)) == sirala(satirlar(g, true)) {
        return Some("sutunSirasi");
    }
    Some("deger")
}

/// Öğrencinin çözümünü örnek çözümle aynı veride, sonra değiştirilmiş verilerde karşılaştırır.
/// Böylece yalnız görünen veride tutan bir çözüm doğru sayılmaz. `kontrol` verilirse sonuç, iki
/// çözümden sonra çalışan bu sorgudan okunur (INSERT, UPDATE ve DELETE görevleri).
fn degerlendir(
    durum: &Arc<AtomicU8>,
    kurulum: &str,
    degisiklikler: &[String],
    cevap: &str,
    ogrenci: &str,
    kontrol: Option<&str>,
    sirali: bool,
) -> Result<Degerlendirme, Hata> {
    let bitis = Instant::now() + DEGERLENDIRME_SURESI;
    let kalan = || bitis.saturating_duration_since(Instant::now()).min(SURE);
    let mut d = Degerlendirme {
        dogru: false,
        neden: None,
        hata: None,
        beklenen: None,
        gelen: None,
        adlar_farkli: false,
    };
    let kos = |ek: Option<&String>, betik: &str| -> Result<Result<Option<Sonuc>, Hata>, Hata> {
        let o = Ortam::ac(kurulum, durum.clone(), kalan())?;
        if let Some(h) = ek.and_then(|e| o.calistir(e).1) {
            return Err(h);
        }
        o.sureyi_baslat(kalan());
        let (mut l, h) = o.calistir(betik);
        if let Some(h) = h {
            return Ok(Err(h));
        }
        if let Some(k) = kontrol {
            // Açık bırakılan işlem kaydedilmemiştir: denetim kalıcı duruma bakar.
            if !o.vt.is_autocommit() {
                let _ = o.vt.execute_batch("ROLLBACK");
            }
            let (kl, h) = o.calistir(k);
            if let Some(h) = h {
                // Öğrenci gereken tabloyu silmiş ya da hiç oluşturmamış olabilir.
                return Ok(Err(h));
            }
            l = kl;
        }
        Ok(Ok(l.into_iter().rev().find_map(|i| i.sonuc)))
    };
    let turler = std::iter::once(None).chain(degisiklikler.iter().map(Some));
    for (i, ek) in turler.enumerate() {
        let b = kos(ek, cevap)?
            .map_err(|h| hata("sql", format!("örnek çözüm çalışmadı: {}", h.ileti)))?
            .ok_or_else(|| hata("sql", "örnek çözüm sonuç vermiyor"))?;
        let g = match kos(ek, ogrenci)? {
            Ok(g) => g,
            Err(h) => {
                if i > 0 && h.kod == "sql" {
                    d.neden = Some("baskaVeri");
                } else {
                    d.neden = Some("hata");
                }
                d.hata = Some(h);
                return Ok(d);
            }
        };
        let Some(g) = g else {
            d.neden = Some("sonucYok");
            d.beklenen.get_or_insert(b);
            return Ok(d);
        };
        let fark = karsilastir(&b, &g, sirali);
        if i == 0 {
            d.adlar_farkli = b.sutunlar.len() == g.sutunlar.len()
                && b.sutunlar
                    .iter()
                    .zip(&g.sutunlar)
                    .any(|(x, y)| !x.eq_ignore_ascii_case(y));
            d.beklenen = Some(b);
            d.gelen = Some(g);
            d.neden = fark;
        } else if fark.is_some() {
            d.neden = Some("baskaVeri");
        }
        if d.neden.is_some() {
            return Ok(d);
        }
    }
    d.dogru = true;
    Ok(d)
}

impl SqlState {
    fn ac(&self, kurulum: &str, kayittan: bool) -> Result<Acilis, Hata> {
        let mut o = kilit(&self.0.oturum);
        *o = None;
        self.0.durum.store(SURUYOR, Ordering::Relaxed);
        let ortam = Ortam::ac_kipli(kurulum, self.0.durum.clone(), SURE, kayittan)?;
        let kimlik = self.0.sayac.fetch_add(1, Ordering::Relaxed) + 1;
        let tablolar = ortam.tablolar();
        *o = Some(Oturum { kimlik, ortam });
        Ok(Acilis {
            oturum: kimlik,
            surum: rusqlite::version().into(),
            tablolar,
        })
    }

    fn dok(&self, oturum: u64) -> Result<Option<String>, Hata> {
        let o = kilit(&self.0.oturum);
        let Some(o) = o.as_ref().filter(|o| o.kimlik == oturum) else {
            return Err(hata("oturum", "çalışma oturumu kapandı"));
        };
        if !o.ortam.vt.is_autocommit() {
            return Ok(None);
        }
        self.0.durum.store(SURUYOR, Ordering::Relaxed);
        o.ortam.sureyi_baslat(SURE);
        o.ortam
            .dok()
            .map(Some)
            .map_err(|e| o.ortam.hata_yap(e, "", 0, ""))
    }

    fn calistir(&self, oturum: u64, betik: &str) -> Result<Calisma, Hata> {
        let o = kilit(&self.0.oturum);
        let Some(o) = o.as_ref().filter(|o| o.kimlik == oturum) else {
            return Err(hata("oturum", "çalışma oturumu kapandı"));
        };
        self.0.durum.store(SURUYOR, Ordering::Relaxed);
        o.ortam.sureyi_baslat(SURE);
        let bas = Instant::now();
        let (ifadeler, h) = o.ortam.calistir(betik);
        let sure_ms = bas.elapsed().as_millis() as u64;
        // Şema okuması, durdurulan sorgunun işaretinden etkilenmesin.
        self.0.durum.store(SURUYOR, Ordering::Relaxed);
        o.ortam.sureyi_baslat(SURE);
        Ok(Calisma {
            ifadeler,
            hata: h,
            sure_ms,
            islem_acik: !o.ortam.vt.is_autocommit(),
            tablolar: o.ortam.tablolar(),
        })
    }
}

async fn arkada<T: Send + 'static>(
    f: impl FnOnce() -> Result<T, Hata> + Send + 'static,
) -> Result<T, Hata> {
    tauri::async_runtime::spawn_blocking(f)
        .await
        .unwrap_or_else(|_| Err(hata("oturum", "çalışma beklenmedik biçimde kapandı")))
}

#[tauri::command]
pub async fn sql_ac(
    durum: tauri::State<'_, SqlState>,
    kurulum: String,
    kayittan: bool,
) -> Result<Acilis, Hata> {
    let d = durum.inner().clone();
    arkada(move || d.ac(&kurulum, kayittan)).await
}
#[tauri::command]
pub async fn sql_calistir(
    durum: tauri::State<'_, SqlState>,
    oturum: u64,
    betik: String,
    dokum: bool,
) -> Result<DokumluCalisma, Hata> {
    let d = durum.inner().clone();
    // Döküm aynı işte alınır: ekran bu arada kapansa da çalışan sorgunun sonucu kaydedilebilir.
    arkada(move || {
        let calisma = d.calistir(oturum, &betik)?;
        let r = dokum.then(|| d.dok(oturum));
        Ok(DokumluCalisma {
            calisma,
            dokum_hatasi: r.as_ref().is_some_and(Result::is_err),
            dokum: r.and_then(Result::ok).flatten(),
        })
    })
    .await
}
/// Süren sorguyu ya da değerlendirmeyi durdurur.
#[tauri::command]
pub async fn sql_iptal(durum: tauri::State<'_, SqlState>) -> Result<(), String> {
    durum.0.durum.store(IPTAL, Ordering::Relaxed);
    Ok(())
}
#[tauri::command]
pub async fn sql_kapat(durum: tauri::State<'_, SqlState>, oturum: u64) -> Result<(), String> {
    let d = durum.inner().clone();
    let _ = arkada(move || {
        let mut o = kilit(&d.0.oturum);
        if o.as_ref().is_some_and(|o| o.kimlik == oturum) {
            *o = None;
        }
        Ok(())
    })
    .await;
    Ok(())
}
#[tauri::command]
#[allow(clippy::too_many_arguments)]
pub async fn sql_degerlendir(
    durum: tauri::State<'_, SqlState>,
    kurulum: String,
    degisiklikler: Vec<String>,
    cevap: String,
    ogrenci: String,
    kontrol: Option<String>,
    sirali: bool,
) -> Result<Degerlendirme, Hata> {
    let d = durum.inner().clone();
    arkada(move || {
        if degisiklikler.len() > DEGISIKLIK_EN_COK {
            return Err(hata("sinir", "çok fazla veri değişkesi"));
        }
        d.0.durum.store(SURUYOR, Ordering::Relaxed);
        degerlendir(
            &d.0.durum,
            &kurulum,
            &degisiklikler,
            &cevap,
            &ogrenci,
            kontrol.as_deref(),
            sirali,
        )
    })
    .await
}

/// Bilgisayarda bulunan SQL motorları (0.9.6). Yalnız kurulum klasörlerinin adına bakılır; program
/// başlatılmaz, hiçbir sunucuya ve veriye bağlanılmaz.
#[derive(Serialize, Debug, PartialEq)]
pub struct YerelMotor {
    pub(crate) kimlik: &'static str,
    pub(crate) bulundu: bool,
    pub(crate) surum: Option<String>,
}

fn yerel_motorlar(program_files: Option<&std::path::Path>) -> Vec<YerelMotor> {
    let alt = |yol: &str| -> Vec<std::path::PathBuf> {
        program_files
            .and_then(|p| std::fs::read_dir(p.join(yol)).ok())
            .map(|l| l.flatten().map(|x| x.path()).collect())
            .unwrap_or_default()
    };
    let ad = |p: &std::path::Path| {
        p.file_name()
            .map(|x| x.to_string_lossy().into_owned())
            .unwrap_or_default()
    };
    // "C:\\Program Files\\Microsoft SQL Server\\160\\Tools\\Binn\\SqlLocalDB.exe": 160, 2022 sürümüdür.
    let mssql = alt("Microsoft SQL Server")
        .iter()
        .filter(|p| p.join("Tools/Binn/SqlLocalDB.exe").is_file())
        .filter_map(|p| ad(p).parse::<u32>().ok())
        .max()
        .map(|n| match n {
            130 => "LocalDB 2016".into(),
            140 => "LocalDB 2017".into(),
            150 => "LocalDB 2019".into(),
            160 => "LocalDB 2022".into(),
            170 => "LocalDB 2025".into(),
            n => format!("LocalDB {n}"),
        })
        .or_else(|| {
            alt("Microsoft SQL Server")
                .iter()
                .filter(|p| p.join("MSSQL/Binn/sqlservr.exe").is_file())
                .map(|p| ad(p))
                .max()
        });
    let mysql = alt("MySQL")
        .iter()
        .filter(|p| p.join("bin/mysqld.exe").is_file())
        .map(|p| ad(p))
        .max();
    vec![
        YerelMotor {
            kimlik: "sqlite",
            bulundu: true,
            surum: Some(rusqlite::version().into()),
        },
        YerelMotor {
            kimlik: "sqlserver",
            bulundu: mssql.is_some(),
            surum: mssql,
        },
        YerelMotor {
            kimlik: "mysql",
            bulundu: mysql.is_some(),
            surum: mysql,
        },
    ]
}

#[tauri::command]
pub fn sql_motorlar() -> Vec<YerelMotor> {
    let pf = std::env::var_os("ProgramFiles").map(std::path::PathBuf::from);
    yerel_motorlar(pf.as_deref())
}

#[cfg(test)]
#[path = "sqlortam/tests.rs"]
mod tests;
