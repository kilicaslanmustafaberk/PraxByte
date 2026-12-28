//! Profil kaydı ve profil veritabanı.

use super::db::{self, Migration};
use super::{AVATAR_COUNT, NAME_MAX_CHARS, PROFILE_FILE, REGISTRY_FILE, Result, StorageError};
use rusqlite::{Connection, OptionalExtension, params};
use serde::Serialize;
use serde_json::Value;
use std::fs;
use std::path::{Path, PathBuf};

pub(super) const NOW: &str = "strftime('%Y-%m-%dT%H:%M:%fZ','now')";

/// Profil kaydı şeması. Yalnız hassas olmayan üst veri: kimlik, görünen ad, avatar, tarihler,
/// şema sürümü ve koruma türü. Parola, kurtarma yanıtı, kod veya not burada tutulmaz.
pub(super) const REGISTRY_MIGRATIONS: &[Migration] = &[
    Migration {
        version: 1,
        sql: "CREATE TABLE profiles (
            id TEXT PRIMARY KEY NOT NULL
               CHECK (length(id) = 32 AND id NOT GLOB '*[^0-9a-f]*'),
            display_name TEXT NOT NULL CHECK (length(display_name) BETWEEN 1 AND 40),
            created_at TEXT NOT NULL,
            last_used_at TEXT NOT NULL,
            schema_version INTEGER NOT NULL CHECK (schema_version >= 0),
            protection TEXT NOT NULL DEFAULT 'none' CHECK (protection IN ('none'))
          ) STRICT;",
    },
    // 0.6C.2: avatar ve tek profilde otomatik giriş tercihi (cihaz düzeyi, yabancı anahtarlı).
    Migration {
        version: 2,
        sql: "ALTER TABLE profiles ADD COLUMN avatar INTEGER NOT NULL DEFAULT 0
                CHECK (avatar BETWEEN 0 AND 15);
              CREATE TABLE registry_settings (
                singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
                auto_open TEXT REFERENCES profiles(id)
              ) STRICT;
              INSERT INTO registry_settings (singleton, auto_open) VALUES (1, NULL);",
    },
];

/// Profil veritabanı şeması.
pub(super) const PROFILE_MIGRATIONS: &[Migration] = &[
    Migration {
        version: 1,
        sql: "CREATE TABLE profile_meta (
            singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
            profile_id TEXT NOT NULL,
            created_at TEXT NOT NULL
          ) STRICT;",
    },
    // 0.6C.2: profil bazlı arayüz tercihleri ve kayıt kurtarma için ad ve avatar kopyası.
    Migration {
        version: 2,
        sql: "ALTER TABLE profile_meta ADD COLUMN display_name TEXT;
              ALTER TABLE profile_meta ADD COLUMN avatar INTEGER;
              CREATE TABLE profile_settings (
                singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
                document TEXT NOT NULL CHECK (json_valid(document) AND length(document) <= 32768),
                updated_at TEXT NOT NULL
              ) STRICT;",
    },
    Migration {
        version: 3,
        sql: "CREATE TABLE drafts (
                document_id TEXT PRIMARY KEY NOT NULL,
                code TEXT,
                view_json TEXT NOT NULL CHECK(json_valid(view_json))
              ) STRICT;
              CREATE TABLE workspace (
                singleton INTEGER PRIMARY KEY CHECK(singleton = 1),
                revision INTEGER NOT NULL DEFAULT 0,
                last_document TEXT REFERENCES drafts(document_id)
              ) STRICT;
              INSERT INTO workspace(singleton) VALUES(1);",
    },
    // 0.6C.4: kişisel notlar. Kimlik değişmez; içerik biçimi ileride 'text' dışına genişler.
    Migration {
        version: 4,
        sql: "CREATE TABLE notes (
                id TEXT PRIMARY KEY NOT NULL CHECK (length(id) = 32 AND id NOT GLOB '*[^0-9a-f]*'),
                title TEXT NOT NULL CHECK (length(title) <= 200),
                body TEXT NOT NULL CHECK (length(body) <= 500000),
                format TEXT NOT NULL DEFAULT 'text' CHECK (format IN ('text')),
                revision INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                deleted_at TEXT
              ) STRICT;
              CREATE INDEX notes_by_state ON notes(deleted_at, updated_at);
              ALTER TABLE workspace ADD COLUMN last_note TEXT REFERENCES notes(id) ON DELETE SET NULL;",
    },
    // 0.6C.5: ders ilerleme işaretleri. Ders içeriği uygulamada, yalnız işaretler profilde.
    Migration {
        version: 5,
        sql: "CREATE TABLE lesson_progress (
                lesson_id TEXT PRIMARY KEY NOT NULL
                  CHECK (length(lesson_id) BETWEEN 1 AND 64 AND lesson_id NOT GLOB '*[^a-z0-9.-]*'),
                completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
                review INTEGER NOT NULL DEFAULT 0 CHECK (review IN (0, 1)),
                updated_at TEXT NOT NULL
              ) STRICT;",
    },
    // 0.6C.6: yanlış yapılan alıştırma örneği. Örnek, tohum (seed) ve üreteç sürümüyle
    // yeniden üretilir; soru metni veya kullanıcı yanıtı saklanmaz.
    Migration {
        version: 6,
        sql: "CREATE TABLE exercise_review (
                lesson_id TEXT NOT NULL
                  CHECK (length(lesson_id) BETWEEN 1 AND 64 AND lesson_id NOT GLOB '*[^a-z0-9.-]*'),
                exercise_id TEXT NOT NULL
                  CHECK (length(exercise_id) BETWEEN 1 AND 64 AND exercise_id NOT GLOB '*[^a-z0-9.-]*'),
                seed INTEGER NOT NULL CHECK (seed BETWEEN 0 AND 4294967295),
                generator INTEGER NOT NULL CHECK (generator BETWEEN 1 AND 1000),
                updated_at TEXT NOT NULL,
                PRIMARY KEY (lesson_id, exercise_id)
              ) STRICT;",
    },
    // 0.6C.11 (K41): proje çalışması. `project_work` son kodu ve durumu tutar; otomatik kayıt
    // yalnız bu satırı günceller. `project_versions` elle, kurtarma ve başarılı sürümleridir.
    // Satır yoksa proje "başlanmadı" sayılır. Kod NULL ise başlangıç kodu kullanılır.
    Migration {
        version: 7,
        sql: "CREATE TABLE project_work (
                project_id TEXT PRIMARY KEY NOT NULL
                  CHECK (length(project_id) BETWEEN 1 AND 64 AND project_id NOT GLOB '*[^a-z0-9.-]*'),
                content_version INTEGER NOT NULL CHECK (content_version BETWEEN 1 AND 1000),
                code TEXT CHECK (code IS NULL OR length(code) <= 20000),
                revision INTEGER NOT NULL CHECK (revision >= 0),
                status TEXT NOT NULL CHECK (status IN ('devam', 'tamam')),
                help_level INTEGER NOT NULL DEFAULT 0 CHECK (help_level BETWEEN 0 AND 7),
                last_eval TEXT CHECK (last_eval IS NULL OR (length(last_eval) <= 16384 AND json_valid(last_eval))),
                started_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                completed_at TEXT
              ) STRICT;
              CREATE TABLE project_versions (
                id INTEGER PRIMARY KEY,
                project_id TEXT NOT NULL REFERENCES project_work(project_id) ON DELETE CASCADE,
                kind TEXT NOT NULL CHECK (kind IN ('elle', 'kurtarma', 'basarili')),
                name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
                code TEXT NOT NULL CHECK (length(code) <= 20000),
                created_at TEXT NOT NULL
              ) STRICT;
              CREATE INDEX project_versions_by_project ON project_versions(project_id, id);",
    },
];

/// 32 küçük onaltılık karakter. Yol olarak güvenli olduğu biçimden doğrulanır.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct ProfileId(String);

impl ProfileId {
    pub fn parse(s: &str) -> Result<Self> {
        let ok = s.len() == 32
            && s.bytes()
                .all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b));
        if ok {
            Ok(Self(s.to_owned()))
        } else {
            Err(StorageError::InvalidId)
        }
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProfileInfo {
    pub id: ProfileId,
    pub display_name: String,
    pub avatar: u8,
    pub created_at: String,
    pub last_used_at: String,
    pub schema_version: u32,
}

pub(super) fn validate_name(raw: &str) -> Result<String> {
    let name = raw.trim();
    if name.is_empty() {
        return Err(StorageError::InvalidName("boş olamaz"));
    }
    if name.chars().count() > NAME_MAX_CHARS {
        return Err(StorageError::InvalidName("en çok 40 karakter olabilir"));
    }
    if name.chars().any(char::is_control) {
        return Err(StorageError::InvalidName(
            "görünmeyen denetim karakteri içeriyor",
        ));
    }
    Ok(name.to_owned())
}

pub(super) fn validate_avatar(avatar: u8) -> Result<u8> {
    if avatar < AVATAR_COUNT {
        Ok(avatar)
    } else {
        Err(StorageError::InvalidAvatar)
    }
}

pub struct Registry {
    root: PathBuf,
    conn: Connection,
}

impl Registry {
    /// Kök klasörü (yoksa) oluşturur, kaydı açar ve şemayı günceller. Tekrar çağrılması güvenlidir.
    /// Bozuk kayıt dosyası boş bir dosyayla değiştirilmez; hata döner.
    pub fn open(root: &Path) -> Result<Self> {
        fs::create_dir_all(root)?;
        if !root.is_dir() {
            return Err(StorageError::Io("kök bir klasör değil".into()));
        }
        let mut conn = db::connect(&root.join(REGISTRY_FILE), true)?;
        db::migrate(&mut conn, REGISTRY_MIGRATIONS)?;
        Ok(Self {
            root: root.to_path_buf(),
            conn,
        })
    }

    pub fn close(self) -> Result<()> {
        self.conn.close().map_err(|(_, e)| e.into())
    }

    pub fn list_profiles(&self) -> Result<Vec<ProfileInfo>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, display_name, avatar, created_at, last_used_at, schema_version
             FROM profiles ORDER BY last_used_at DESC, created_at DESC",
        )?;
        let rows = stmt.query_map([], |r| {
            Ok((
                r.get::<_, String>(0)?,
                r.get(1)?,
                r.get(2)?,
                r.get(3)?,
                r.get(4)?,
                r.get(5)?,
            ))
        })?;
        let mut out = Vec::new();
        for row in rows {
            let (id, display_name, avatar, created_at, last_used_at, schema_version) = row?;
            out.push(ProfileInfo {
                id: ProfileId::parse(&id)?,
                display_name,
                avatar,
                created_at,
                last_used_at,
                schema_version,
            });
        }
        Ok(out)
    }

    pub fn profile(&self, id: &ProfileId) -> Result<ProfileInfo> {
        self.list_profiles()?
            .into_iter()
            .find(|p| &p.id == id)
            .ok_or(StorageError::NotFound)
    }

    /// Tek profil varken açılışta otomatik girilecek profil.
    pub fn auto_open(&self) -> Result<Option<ProfileId>> {
        let id: Option<String> = self.conn.query_row(
            "SELECT auto_open FROM registry_settings WHERE singleton = 1",
            [],
            |r| r.get(0),
        )?;
        id.map(|s| ProfileId::parse(&s)).transpose()
    }

    /// Otomatik giriş yalnız tek profil varken açılabilir; kapatmak her zaman mümkündür.
    pub fn set_auto_open(&mut self, id: Option<&ProfileId>) -> Result<()> {
        if let Some(id) = id {
            let profiles = self.list_profiles()?;
            if profiles.len() != 1 || &profiles[0].id != id {
                return Err(StorageError::AutoOpenNeedsSingleProfile);
            }
        }
        self.conn.execute(
            "UPDATE registry_settings SET auto_open = ?1 WHERE singleton = 1",
            [id.map(ProfileId::as_str)],
        )?;
        Ok(())
    }

    /// Yeni profil (avatar 0). Testler ve eski çağrılar için.
    pub fn create_profile(&mut self, display_name: &str) -> Result<ProfileInfo> {
        self.create(display_name, 0)
    }

    /// Yeni profil: kayıt satırı, klasör ve profil dosyası birlikte oluşur. Herhangi bir adım
    /// başarısız olursa kayıt geri alınır ve yalnız bu çağrının oluşturduğu klasör silinir.
    pub fn create(&mut self, display_name: &str, avatar: u8) -> Result<ProfileInfo> {
        let name = validate_name(display_name)?;
        let avatar = validate_avatar(avatar)?;
        let id = self.yeni_kimlik()?;
        self.create_with_id(&id, &name, avatar)
    }

    pub(super) fn yeni_kimlik(&self) -> Result<ProfileId> {
        let id: String = self
            .conn
            .query_row("SELECT lower(hex(randomblob(16)))", [], |r| r.get(0))?;
        ProfileId::parse(&id)
    }

    pub(super) fn create_with_id(
        &mut self,
        id: &ProfileId,
        name: &str,
        avatar: u8,
    ) -> Result<ProfileInfo> {
        self.ekle(id, name, avatar, db::latest(PROFILE_MIGRATIONS), |dosya| {
            init_profile_db(dosya, id, name, avatar)
        })
    }

    /// Doğrulanmış profil dosyasını yeni kimlikle kayda ekler (silinen profilin yedeğinden kurma).
    pub(super) fn hazir_dosyayla_ekle(
        &mut self,
        id: &ProfileId,
        name: &str,
        avatar: u8,
        surum: u32,
        hazir: &Path,
    ) -> Result<ProfileInfo> {
        self.ekle(id, name, avatar, surum, |dosya| {
            super::yedek::nokta("kurtar-tasima")?;
            fs::rename(hazir, dosya)?;
            super::yedek::nokta("kurtar-kayit")?;
            Ok(())
        })
    }

    fn ekle(
        &mut self,
        id: &ProfileId,
        name: &str,
        avatar: u8,
        surum: u32,
        dosyayi_kur: impl FnOnce(&Path) -> Result<()>,
    ) -> Result<ProfileInfo> {
        let dir = self.root.join(id.as_str());
        if fs::symlink_metadata(&dir).is_ok() {
            return Err(StorageError::Io("profil klasörü zaten var".into()));
        }
        let tx = self.conn.transaction()?;
        tx.execute(
            &format!(
                "INSERT INTO profiles (id, display_name, avatar, created_at, last_used_at, schema_version)
                 VALUES (?1, ?2, ?3, {NOW}, {NOW}, ?4)"
            ),
            params![id.as_str(), name, avatar, surum],
        )?;
        // İkinci profil eklenince otomatik giriş kapanır; seçim ekranı yeniden görünür.
        tx.execute(
            "UPDATE registry_settings SET auto_open = NULL
             WHERE singleton = 1 AND (SELECT count(*) FROM profiles) > 1",
            [],
        )?;
        let mut created_dir = false;
        let made = fs::create_dir(&dir)
            .map_err(StorageError::from)
            .and_then(|()| {
                created_dir = true;
                dosyayi_kur(&dir.join(PROFILE_FILE))
            })
            .and_then(|()| tx.commit().map_err(StorageError::from));
        if let Err(e) = made {
            // tx düşürüldüyse geri alındı; yalnız bizim açtığımız klasörü temizle.
            if created_dir {
                let _ = fs::remove_dir_all(&dir);
            }
            return Err(e);
        }
        self.profile(id)
    }

    /// Profil dosyasını açar: kimlik eşleşmesi, bütünlük ve sürüm denetlenir, şema güncellenir,
    /// son kullanım tarihi yazılır. Eksik dosya yeniden oluşturulmaz.
    pub fn open_profile(&mut self, id: &ProfileId) -> Result<ProfileDb> {
        let info = self.profile(id)?;
        let path = self.root.join(id.as_str()).join(PROFILE_FILE);
        if !path.is_file() {
            return Err(StorageError::NotFound);
        }
        let mut conn = db::connect(&path, false)?;
        let version = db::user_version(&conn)?;
        if version == 0 {
            return Err(StorageError::Corrupt);
        }
        let owner: Option<String> = conn
            .query_row(
                "SELECT profile_id FROM profile_meta WHERE singleton = 1",
                [],
                |r| r.get(0),
            )
            .optional()?;
        if owner.as_deref() != Some(id.as_str()) {
            return Err(StorageError::Mismatch);
        }
        let version = db::migrate(&mut conn, PROFILE_MIGRATIONS)?;
        // 0.7.3D: şema sürümü değiştirmeyen ek tablo; eski sürümlerle uyum için (drafts.rs).
        super::drafts::cpp_tablosunu_hazirla(&mut conn)?;
        super::ogrenme::hazirla(&mut conn)?;
        // Kayıt kurtarma için ad ve avatar kopyası profil dosyasında güncel tutulur.
        conn.execute(
            "UPDATE profile_meta SET display_name = ?1, avatar = ?2 WHERE singleton = 1",
            params![info.display_name, info.avatar],
        )?;
        self.conn.execute(
            &format!("UPDATE profiles SET last_used_at = {NOW}, schema_version = ?2 WHERE id = ?1"),
            params![id.as_str(), version],
        )?;
        Ok(ProfileDb {
            id: id.clone(),
            conn,
        })
    }

    #[cfg(test)]
    pub(super) fn root(&self) -> &Path {
        &self.root
    }
}

fn init_profile_db(path: &Path, id: &ProfileId, name: &str, avatar: u8) -> Result<()> {
    let mut conn = db::connect(path, true)?;
    db::migrate(&mut conn, PROFILE_MIGRATIONS)?;
    conn.execute(
        &format!(
            "INSERT INTO profile_meta (singleton, profile_id, created_at, display_name, avatar)
             VALUES (1, ?1, {NOW}, ?2, ?3)"
        ),
        params![id.as_str(), name, avatar],
    )?;
    conn.close().map_err(|(_, e)| e.into())
}

/// Açık profil veritabanı. Sonraki aşamalardaki tipli işlevler (ilerleme, taslak) buraya eklenecek.
pub struct ProfileDb {
    id: ProfileId,
    pub(super) conn: Connection,
}

impl ProfileDb {
    pub fn id(&self) -> &ProfileId {
        &self.id
    }

    pub fn schema_version(&self) -> Result<u32> {
        db::user_version(&self.conn)
    }

    /// Profilin arayüz tercihleri; hiç kaydedilmediyse `None`.
    pub fn load_settings(&self) -> Result<Option<Value>> {
        let text: Option<String> = self
            .conn
            .query_row(
                "SELECT document FROM profile_settings WHERE singleton = 1",
                [],
                |r| r.get(0),
            )
            .optional()?;
        text.map(|t| serde_json::from_str(&t).map_err(|_| StorageError::Corrupt))
            .transpose()
    }

    /// Belge çağıran tarafta doğrulanmış olmalı. Tek ifade, kendiliğinden işlem içinde yazılır.
    pub fn save_settings(&self, document: &Value) -> Result<()> {
        let text =
            serde_json::to_string(document).map_err(|e| StorageError::Sqlite(e.to_string()))?;
        self.conn.execute(
            &format!(
                "INSERT INTO profile_settings (singleton, document, updated_at) VALUES (1, ?1, {NOW})
                 ON CONFLICT (singleton) DO UPDATE SET document = excluded.document,
                   updated_at = excluded.updated_at"
            ),
            [text],
        )?;
        Ok(())
    }

    pub fn close(self) -> Result<()> {
        self.conn.close().map_err(|(_, e)| e.into())
    }

    #[cfg(test)]
    pub(super) fn conn(&self) -> &Connection {
        &self.conn
    }
}
