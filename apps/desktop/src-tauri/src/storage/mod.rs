//! Yerel veri saklama altyapısı (Aşama 0.6C.1, K05 ve K13).
//!
//! - Kök klasörde yalnız hassas olmayan üst veriyi tutan profil kaydı: `profiller.sqlite`.
//! - Her profil için rastgele kimlikle adlandırılmış ayrı klasör ve dosya: `<kimlik>/profil.sqlite`.
//!   Görünen ad hiçbir zaman dosya veya klasör yolu olarak kullanılmaz.
//! - SQL yalnız bu modülde yazılır; arayüze serbest sorgu verilmez. Dışarıya tipli, sınırlı işlevler açılır.
//! - Veriler şifreli değildir (`protection = 'none'`). Şifreleme (K16) gelince anahtar `connect` içinde,
//!   başka hiçbir komuttan önce verilecek; bu yüzden tüm bağlantılar tek giriş noktasından açılır.
//! - Öğrencinin SQL eğitim veritabanları (K19) bu dosyalardan tamamen ayrı tutulacak.
//!
//! 0.6C.2'den beri `session.rs` üzerinden sınırlı Tauri komutlarına bağlı. Yalnız testlerin
//! kullandığı birkaç yardımcı için kullanılmayan kod uyarısı kapalı.
#![cfg_attr(not(test), allow(dead_code))]

mod db;
mod drafts;
mod kayit;
mod lessons;
mod notes;
mod ogrenme;
mod pratik;
mod projects;
pub use drafts::{CopDosyasi, Draft, SessionKey, Workspace};
pub use kayit::StudentRecord;
pub use lessons::{LessonProgress, ReviewItem};
pub use notes::{Note, NoteAction, NoteList, Saved};
pub use ogrenme::{Attempt, LearningState};
pub use pratik::{PracticeSession, SavedPractice};
pub use projects::{ProjectSaved, ProjectSummary, ProjectWork, VersionMeta};
mod registry;
mod session;
#[cfg(test)]
mod tests;
mod yedek;
pub use yedek::{YedekBilgisi, YedekSonucu, YedekTuru};

#[allow(unused_imports)] // 0.6C.2 komutları kullanacak.
pub use registry::{ProfileDb, ProfileId, ProfileInfo, Registry};
pub use session::{OpenedProfile, ProfileList, Profiles};

use std::fmt;
use std::path::PathBuf;

/// Kök klasörü değiştirmek için ortam değişkeni (ölçüm ve kabul betikleri, yalıtılmış deneme).
pub const DIR_OVERRIDE_ENV: &str = "PRAXBYTE_VERI_KLASORU";
/// Profil kaydı dosyası.
pub const REGISTRY_FILE: &str = "profiller.sqlite";
/// Profil klasöründeki veri dosyası.
pub const PROFILE_FILE: &str = "profil.sqlite";
/// Görünen ad için en çok karakter (bayt değil).
pub const NAME_MAX_CHARS: usize = 40;
/// Arayüzdeki yerel SVG avatar sayısı (0..AVATAR_COUNT). Veritabanı 0–15 arasına izin verir.
pub const AVATAR_COUNT: u8 = 10;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum StorageError {
    /// Klasör veya dosya erişim hatası. İleti kullanıcı yolunu içermez.
    Io(String),
    /// Dosya SQLite veritabanı değil veya bütünlük denetiminden geçmedi. Dosyaya dokunulmaz.
    Corrupt,
    /// Dosya bu sürümün tanıdığından yeni bir şemayla yazılmış. Dosyaya dokunulmaz.
    SchemaTooNew {
        found: u32,
        supported: u32,
    },
    InvalidName(&'static str),
    InvalidId,
    InvalidAvatar,
    StaleDraft,
    StaleNote,
    StaleProject,
    InvalidProject,
    ProjectNotFound,
    VersionLimit,
    InvalidNote,
    InvalidLesson,
    /// Öğrenci kaydı yazılamadı; neden kısa Türkçe metindir.
    InvalidRecord(String),
    NoteNotFound,
    InvalidDraft,
    /// Laboratuvar dosyası sayısı üst sınırda; yeni dosya oluşturulmadı.
    LabFileLimit,
    /// C++ çalışma dosyası işlemi yapılamadı; neden kullanıcıya gösterilir.
    CppFile(&'static str),
    AutoOpenNeedsSingleProfile,
    NoActiveProfile,
    /// Kayıt açılamadı (bozuk, yeni sürüm veya erişim). Profil işlemleri yapılmaz.
    Unavailable,
    InvalidSettings(String),
    NotFound,
    /// Profil dosyası başka bir profile ait (karışma koruması).
    Mismatch,
    Sqlite(String),
    /// Yedekleme veya geri yükleme yapılamadı; ileti doğrudan kullanıcıya gösterilir.
    Backup(String),
}

impl fmt::Display for StorageError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Io(m) => write!(f, "Veri klasörüne erişilemedi: {m}"),
            Self::Corrupt => write!(
                f,
                "Veri dosyası okunamadı veya bozuk; dosya değiştirilmedi."
            ),
            Self::SchemaTooNew { found, supported } => write!(
                f,
                "Veri dosyası daha yeni bir sürümle yazılmış (şema {found}, desteklenen {supported}); dosya değiştirilmedi."
            ),
            Self::InvalidName(why) => write!(f, "Profil adı geçersiz: {why}."),
            Self::StaleDraft => {
                write!(f, "Oturum veya kayıt sürümü değişti. Yeni kayıt korunuyor.")
            }
            Self::StaleNote => write!(f, "Not başka bir kayıtla değişti; bu kayıt yazılmadı."),
            Self::InvalidNote => write!(f, "Not bilgisi geçersiz veya çok uzun."),
            Self::InvalidLesson => write!(f, "Ders kimliği geçersiz."),
            Self::InvalidRecord(m) => write!(f, "Çalışma kaydı yazılamadı: {m}."),
            Self::StaleProject => write!(
                f,
                "Proje başka bir kayıtla değişti; bu kayıt yazılmadı. Yeni kayıt korunuyor."
            ),
            Self::InvalidProject => write!(f, "Proje bilgisi geçersiz veya çok uzun."),
            Self::ProjectNotFound => write!(f, "Proje kaydı bulunamadı."),
            Self::VersionLimit => write!(
                f,
                "Bu projede en çok 50 adlandırılmış sürüm tutulur; yeni sürüm oluşturulmadı."
            ),
            Self::NoteNotFound => write!(f, "Not bulunamadı."),
            Self::InvalidDraft => write!(f, "Belge veya görünüm bilgisi geçersiz."),
            Self::LabFileLimit => write!(
                f,
                "Laboratuvarda en çok {} dosya tutulabilir; yeni dosya oluşturulmadı.",
                drafts::LAB_FILE_LIMIT
            ),
            Self::CppFile(m) => write!(f, "{m}"),
            Self::InvalidId => write!(f, "Profil kimliği geçersiz."),
            Self::InvalidAvatar => write!(f, "Avatar seçimi geçersiz."),
            Self::AutoOpenNeedsSingleProfile => {
                write!(f, "Otomatik giriş yalnız tek profil varken açılabilir.")
            }
            Self::NoActiveProfile => write!(f, "Açık profil yok."),
            Self::Unavailable => write!(f, "Profil listesi okunamadı; dosyalar değiştirilmedi."),
            Self::InvalidSettings(m) => write!(f, "Profil ayarları geçersiz: {m}"),
            Self::NotFound => write!(f, "Profil bulunamadı."),
            Self::Mismatch => write!(f, "Profil dosyası bu profile ait değil; açılmadı."),
            Self::Sqlite(m) => write!(f, "Veritabanı işlemi başarısız: {m}"),
            Self::Backup(m) => write!(f, "{m}"),
        }
    }
}

impl std::error::Error for StorageError {}

impl From<rusqlite::Error> for StorageError {
    fn from(e: rusqlite::Error) -> Self {
        use rusqlite::ErrorCode::{DatabaseCorrupt, NotADatabase};
        match e.sqlite_error_code() {
            Some(NotADatabase | DatabaseCorrupt) => Self::Corrupt,
            _ => Self::Sqlite(e.to_string()),
        }
    }
}

impl From<std::io::Error> for StorageError {
    fn from(e: std::io::Error) -> Self {
        Self::Io(format!("{:?}", e.kind()))
    }
}

pub type Result<T> = std::result::Result<T, StorageError>;

/// Kök klasör: ortam değişkeni varsa o, yoksa uygulama veri klasörünün altındaki `veri`.
/// Kaynak kodu, Git deposu veya derleme klasörü varsayılan olarak kullanılmaz.
pub fn resolve_root(app_data_dir: Option<PathBuf>) -> Option<PathBuf> {
    match std::env::var_os(DIR_OVERRIDE_ENV) {
        Some(v) if !v.is_empty() => Some(PathBuf::from(v)),
        _ => app_data_dir.map(|d| d.join("veri")),
    }
}
