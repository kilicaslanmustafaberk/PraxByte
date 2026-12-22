//! Geçici arayüz ayar dosyası (K28). 0.6C'de SQLite profiline taşınacak.
//!
//! Yalnız hassas olmayan arayüz tercihleri saklanır. Dosya sürümlü küçük bir JSON belgesidir;
//! üst düzeyde yalnız izinli anahtarlar kabul edilir, öğrenci kodu veya not yazılmaz.
//! Bozuk dosya açılışı engellemez: kenara alınır ve varsayılanlar kullanılır.

use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

pub const SETTINGS_VERSION: u64 = 1;
pub const FILE_NAME: &str = "ayarlar.json";
const CORRUPT_NAME: &str = "ayarlar.bozuk.json";
/// Ayar belgesi için üst sınır; kod veya büyük veri yazılmasını da engeller.
pub const MAX_BYTES: usize = 32 * 1024;
/// Üst düzeyde izinli anahtarlar.
pub const ALLOWED_KEYS: [&str; 9] = [
    "version",
    "window",
    "editor",
    "completion",
    "explanations",
    "layout",
    "notebook",
    "lab",
    "accessibility",
];
/// Ölçüm ve testlerin kullanıcının gerçek ayarlarına dokunmaması için klasör değiştirme.
pub const DIR_OVERRIDE_ENV: &str = "PRAXBYTE_AYAR_KLASORU";

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum StartMode {
    Fullscreen,
    Maximized,
    Normal,
}

/// Pencere tercihleri. Bilinmeyen veya bozuk değerlerde varsayılan kullanılır.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct WindowPrefs {
    pub start_mode: StartMode,
    /// "primary" (ana ekran), "active" (fare imlecinin bulunduğu ekran) veya ekran aygıt adı.
    pub monitor: String,
}

impl Default for WindowPrefs {
    fn default() -> Self {
        Self {
            start_mode: StartMode::Fullscreen,
            monitor: "primary".into(),
        }
    }
}

impl WindowPrefs {
    pub fn from_document(doc: &Value) -> Self {
        let mut prefs = Self::default();
        let Some(window) = doc.get("window") else {
            return prefs;
        };
        if let Some(mode) = window
            .get("startMode")
            .and_then(|v| serde_json::from_value::<StartMode>(v.clone()).ok())
        {
            prefs.start_mode = mode;
        }
        if let Some(monitor) = window.get("monitor").and_then(Value::as_str)
            && !monitor.is_empty()
            && monitor.len() <= 128
        {
            prefs.monitor = monitor.to_string();
        }
        prefs
    }
}

#[derive(Debug, Serialize)]
pub struct LoadResult {
    /// Doğrulanmış belge; dosya yoksa veya bozuksa null.
    pub document: Option<Value>,
    /// Dosya okunamadı ve varsayılanlara dönüldü.
    pub recovered: bool,
}

/// Belgeyi kaydetmeden önce denetler. Hata metni kullanıcıya gösterilebilir.
pub fn validate(doc: &Value) -> Result<(), String> {
    let object = doc.as_object().ok_or("Ayar belgesi bir nesne olmalı.")?;
    match object.get("version").and_then(Value::as_u64) {
        Some(SETTINGS_VERSION) => {}
        _ => return Err("Ayar sürümü desteklenmiyor.".into()),
    }
    if let Some(key) = object.keys().find(|k| !ALLOWED_KEYS.contains(&k.as_str())) {
        return Err(format!("İzin verilmeyen ayar alanı: {key}"));
    }
    let size = serde_json::to_vec(doc).map_err(|e| e.to_string())?.len();
    if size > MAX_BYTES {
        return Err("Ayar belgesi çok büyük.".into());
    }
    Ok(())
}

/// Yalnız izinli anahtarları bırakır (eski veya bilinmeyen alanlar okunurken atılır).
fn keep_allowed(mut object: Map<String, Value>) -> Value {
    object.retain(|k, _| ALLOWED_KEYS.contains(&k.as_str()));
    Value::Object(object)
}

pub fn load(dir: &Path) -> LoadResult {
    let path = dir.join(FILE_NAME);
    let bytes = match fs::read(&path) {
        Ok(bytes) => bytes,
        Err(_) => {
            return LoadResult {
                document: None,
                recovered: false,
            };
        }
    };
    let parsed = (bytes.len() <= MAX_BYTES)
        .then(|| serde_json::from_slice::<Value>(&bytes).ok())
        .flatten()
        .and_then(|v| match v {
            Value::Object(o) => Some(keep_allowed(o)),
            _ => None,
        })
        .filter(|v| validate(v).is_ok());
    match parsed {
        Some(doc) => LoadResult {
            document: Some(doc),
            recovered: false,
        },
        None => {
            // Bozuk dosya silinmez, incelenebilsin diye kenara alınır.
            let _ = fs::rename(&path, dir.join(CORRUPT_NAME));
            LoadResult {
                document: None,
                recovered: true,
            }
        }
    }
}

/// Geçici dosyaya yazıp yerine taşır; yarım kalan yazım eski dosyayı bozmaz.
pub fn save(dir: &Path, doc: &Value) -> Result<(), String> {
    validate(doc)?;
    fs::create_dir_all(dir).map_err(|e| format!("Ayar klasörü oluşturulamadı: {e}"))?;
    let bytes = serde_json::to_vec_pretty(doc).map_err(|e| e.to_string())?;
    let tmp = dir.join(format!("{FILE_NAME}.yaziliyor"));
    {
        let mut file =
            fs::File::create(&tmp).map_err(|e| format!("Ayar dosyası yazılamadı: {e}"))?;
        file.write_all(&bytes)
            .and_then(|_| file.sync_all())
            .map_err(|e| format!("Ayar dosyası yazılamadı: {e}"))?;
    }
    fs::rename(&tmp, dir.join(FILE_NAME)).map_err(|e| format!("Ayar dosyası kaydedilemedi: {e}"))
}

pub fn resolve_dir(default_dir: Option<PathBuf>) -> Option<PathBuf> {
    match std::env::var_os(DIR_OVERRIDE_ENV) {
        Some(dir) if !dir.is_empty() => Some(PathBuf::from(dir)),
        _ => default_dir,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn temp_dir(name: &str) -> PathBuf {
        let dir =
            std::env::temp_dir().join(format!("praxbyte-ayar-test-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn window_prefs_default_to_fullscreen_on_primary() {
        assert_eq!(
            WindowPrefs::from_document(&json!({})),
            WindowPrefs::default()
        );
        let prefs = WindowPrefs::default();
        assert_eq!(prefs.start_mode, StartMode::Fullscreen);
        assert_eq!(prefs.monitor, "primary");
    }

    #[test]
    fn window_prefs_ignore_invalid_values() {
        let doc = json!({ "window": { "startMode": "kiosk", "monitor": 5 } });
        assert_eq!(WindowPrefs::from_document(&doc), WindowPrefs::default());
        let doc = json!({ "window": { "startMode": "normal", "monitor": "\\\\.\\DISPLAY2" } });
        let prefs = WindowPrefs::from_document(&doc);
        assert_eq!(prefs.start_mode, StartMode::Normal);
        assert_eq!(prefs.monitor, "\\\\.\\DISPLAY2");
    }

    #[test]
    fn validate_rejects_unknown_keys_wrong_version_and_large_documents() {
        assert!(validate(&json!({ "version": 1, "editor": {}, "accessibility": {} })).is_ok());
        assert!(validate(&json!({ "version": 2 })).is_err());
        assert!(validate(&json!({ "version": 1, "code": "int main(){}" })).is_err());
        assert!(validate(&json!([1, 2])).is_err());
        let big = "x".repeat(MAX_BYTES);
        assert!(validate(&json!({ "version": 1, "editor": { "a": big } })).is_err());
    }

    #[test]
    fn save_then_load_round_trips() {
        let dir = temp_dir("gidis-donus");
        let doc =
            json!({ "version": 1, "window": { "startMode": "maximized", "monitor": "primary" } });
        save(&dir, &doc).unwrap();
        let loaded = load(&dir);
        assert!(!loaded.recovered);
        assert_eq!(loaded.document, Some(doc));
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn corrupt_file_is_set_aside_and_defaults_are_used() {
        let dir = temp_dir("bozuk");
        fs::write(dir.join(FILE_NAME), b"{ bozuk json").unwrap();
        let loaded = load(&dir);
        assert!(loaded.recovered);
        assert!(loaded.document.is_none());
        assert!(dir.join(CORRUPT_NAME).exists());
        assert!(!dir.join(FILE_NAME).exists());
        // Eski sürüm de bozuk sayılır, açılış yine engellenmez.
        fs::write(dir.join(FILE_NAME), br#"{"version":0}"#).unwrap();
        assert!(load(&dir).recovered);
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn unknown_top_level_keys_are_dropped_on_load() {
        let dir = temp_dir("fazla-alan");
        fs::write(
            dir.join(FILE_NAME),
            br#"{"version":1,"editor":{},"eski":true}"#,
        )
        .unwrap();
        let loaded = load(&dir);
        assert_eq!(loaded.document, Some(json!({ "version": 1, "editor": {} })));
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn missing_file_is_not_an_error() {
        let dir = temp_dir("yok");
        let loaded = load(&dir);
        assert!(!loaded.recovered);
        assert!(loaded.document.is_none());
        let _ = fs::remove_dir_all(&dir);
    }
}
