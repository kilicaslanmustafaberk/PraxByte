//! Profil kaydı ve profil veritabanı.

use super::db::{self, Migration};
use super::{NAME_MAX_CHARS, PROFILE_FILE, REGISTRY_FILE, Result, StorageError};
use rusqlite::{Connection, OptionalExtension, params};
use serde::Serialize;
use std::fs;
use std::path::{Path, PathBuf};

const NOW: &str = "strftime('%Y-%m-%dT%H:%M:%fZ','now')";

/// Profil kaydı şeması. Yalnız hassas olmayan üst veri: kimlik, görünen ad, tarihler, şema sürümü
/// ve koruma türü. Parola, kurtarma yanıtı, kod veya not burada tutulmaz.
pub(super) const REGISTRY_MIGRATIONS: &[Migration] = &[Migration {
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
}];

/// Profil veritabanı şeması. 0.6C.1'de yalnız dosyanın hangi profile ait olduğunu tutar.
/// Ayarlar, ilerleme, taslak, not, soru geçmişi ve işaretler sonraki adımlarda yeni sürümlerle eklenecek.
pub(super) const PROFILE_MIGRATIONS: &[Migration] = &[Migration {
    version: 1,
    sql: "CREATE TABLE profile_meta (
            singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
            profile_id TEXT NOT NULL,
            created_at TEXT NOT NULL
          ) STRICT;",
}];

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

pub struct Registry {
    root: PathBuf,
    conn: Connection,
}

impl Registry {
    /// Kök klasörü (yoksa) oluşturur, kaydı açar ve şemayı günceller. Tekrar çağrılması güvenlidir.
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
            "SELECT id, display_name, created_at, last_used_at, schema_version
             FROM profiles ORDER BY last_used_at DESC, created_at DESC",
        )?;
        let rows = stmt.query_map([], |r| {
            Ok((
                r.get::<_, String>(0)?,
                r.get(1)?,
                r.get(2)?,
                r.get(3)?,
                r.get(4)?,
            ))
        })?;
        let mut out = Vec::new();
        for row in rows {
            let (id, display_name, created_at, last_used_at, schema_version) = row?;
            out.push(ProfileInfo {
                id: ProfileId::parse(&id)?,
                display_name,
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

    /// Yeni profil: kayıt satırı, klasör ve profil dosyası birlikte oluşur. Herhangi bir adım
    /// başarısız olursa kayıt geri alınır ve yalnız bu çağrının oluşturduğu klasör silinir.
    pub fn create_profile(&mut self, display_name: &str) -> Result<ProfileInfo> {
        let name = validate_name(display_name)?;
        let id: String = self
            .conn
            .query_row("SELECT lower(hex(randomblob(16)))", [], |r| r.get(0))?;
        self.create_with_id(&ProfileId::parse(&id)?, &name)
    }

    pub(super) fn create_with_id(&mut self, id: &ProfileId, name: &str) -> Result<ProfileInfo> {
        let dir = self.root.join(id.as_str());
        if fs::symlink_metadata(&dir).is_ok() {
            return Err(StorageError::Io("profil klasörü zaten var".into()));
        }
        let tx = self.conn.transaction()?;
        tx.execute(
            &format!(
                "INSERT INTO profiles (id, display_name, created_at, last_used_at, schema_version)
                 VALUES (?1, ?2, {NOW}, {NOW}, ?3)"
            ),
            params![id.as_str(), name, db::latest(PROFILE_MIGRATIONS)],
        )?;
        let mut created_dir = false;
        let made = fs::create_dir(&dir)
            .map_err(StorageError::from)
            .and_then(|()| {
                created_dir = true;
                init_profile_db(&dir.join(PROFILE_FILE), id)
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
        let known: Option<String> = self
            .conn
            .query_row(
                "SELECT id FROM profiles WHERE id = ?1",
                [id.as_str()],
                |r| r.get(0),
            )
            .optional()?;
        if known.is_none() {
            return Err(StorageError::NotFound);
        }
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

fn init_profile_db(path: &Path, id: &ProfileId) -> Result<()> {
    let mut conn = db::connect(path, true)?;
    db::migrate(&mut conn, PROFILE_MIGRATIONS)?;
    conn.execute(
        &format!(
            "INSERT INTO profile_meta (singleton, profile_id, created_at) VALUES (1, ?1, {NOW})"
        ),
        [id.as_str()],
    )?;
    conn.close().map_err(|(_, e)| e.into())
}

/// Açık profil veritabanı. Sonraki aşamalardaki tipli işlevler (ayar, ilerleme, taslak) buraya eklenecek.
pub struct ProfileDb {
    id: ProfileId,
    conn: Connection,
}

impl ProfileDb {
    pub fn id(&self) -> &ProfileId {
        &self.id
    }

    pub fn schema_version(&self) -> Result<u32> {
        db::user_version(&self.conn)
    }

    pub fn close(self) -> Result<()> {
        self.conn.close().map_err(|(_, e)| e.into())
    }

    #[cfg(test)]
    pub(super) fn conn(&self) -> &Connection {
        &self.conn
    }
}
