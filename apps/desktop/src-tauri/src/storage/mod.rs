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
//! Henüz Tauri komutlarına ve arayüze bağlı değil (0.6C.2); bu yüzden derlemede kullanılmayan
//! öğeler için uyarı kapatıldı. Testler her öğeyi kullanır.
#![cfg_attr(not(test), allow(dead_code))]

mod db;
mod registry;
#[cfg(test)]
mod tests;

#[allow(unused_imports)] // 0.6C.2 komutları kullanacak.
pub use registry::{ProfileDb, ProfileId, ProfileInfo, Registry};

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
    NotFound,
    /// Profil dosyası başka bir profile ait (karışma koruması).
    Mismatch,
    Sqlite(String),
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
            Self::InvalidId => write!(f, "Profil kimliği geçersiz."),
            Self::NotFound => write!(f, "Profil bulunamadı."),
            Self::Mismatch => write!(f, "Profil dosyası bu profile ait değil; açılmadı."),
            Self::Sqlite(m) => write!(f, "Veritabanı işlemi başarısız: {m}"),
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
