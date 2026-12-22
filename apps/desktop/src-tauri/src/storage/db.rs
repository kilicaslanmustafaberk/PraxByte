//! Bağlantı açma ve şema sürüm yönetimi (migration). Tüm SQLite bağlantıları buradan açılır.

use super::{Result, StorageError};
use rusqlite::config::DbConfig;
use rusqlite::{Connection, OpenFlags};
use std::path::Path;
use std::time::Duration;

/// Tek bir şema adımı. Sürümler 1'den başlayıp birer artar; yayımlanmış bir adım asla değiştirilmez.
pub struct Migration {
    pub version: u32,
    pub sql: &'static str,
}

pub fn latest(steps: &[Migration]) -> u32 {
    steps.last().map_or(0, |m| m.version)
}

/// Kontrollü bağlantı. `create` yanlışsa eksik dosya oluşturulmaz. URI yorumlanmaz.
/// Bozuk dosyada ilk okumada `Corrupt` döner ve dosyaya yazılmaz.
pub fn connect(path: &Path, create: bool) -> Result<Connection> {
    let mut flags = OpenFlags::SQLITE_OPEN_READ_WRITE | OpenFlags::SQLITE_OPEN_NO_MUTEX;
    if create {
        flags |= OpenFlags::SQLITE_OPEN_CREATE;
    }
    open(path, flags)
}

/// Yalnız okuma bağlantısı (yedek alma ve yedek doğrulama). Dosyayı değiştirmez, oluşturmaz.
pub fn connect_read_only(path: &Path) -> Result<Connection> {
    open(
        path,
        OpenFlags::SQLITE_OPEN_READ_ONLY | OpenFlags::SQLITE_OPEN_NO_MUTEX,
    )
}

/// Dosya adlarında kullanılan UTC zaman damgası (`20261222T101500Z`).
pub fn utc_damga() -> Result<String> {
    let conn = Connection::open_in_memory()?;
    Ok(
        conn.query_row("SELECT strftime('%Y%m%dT%H%M%SZ','now')", [], |r| {
            r.get(0)
        })?,
    )
}

fn open(path: &Path, flags: OpenFlags) -> Result<Connection> {
    let conn = Connection::open_with_flags(path, flags)?;
    // K16 şifrelemesi geldiğinde anahtar burada, aşağıdaki komutlardan önce verilecek.
    conn.set_db_config(DbConfig::SQLITE_DBCONFIG_DEFENSIVE, true)?;
    conn.pragma_update(None, "foreign_keys", 1)?;
    conn.pragma_update(None, "trusted_schema", 0)?;
    conn.pragma_update(None, "synchronous", 2)?; // FULL: onaylanan kayıt elektrik kesintisinde de kalır
    conn.busy_timeout(Duration::from_secs(2))?;
    check_integrity(&conn)?;
    Ok(conn)
}

fn check_integrity(conn: &Connection) -> Result<()> {
    let quick: String = conn.query_row("PRAGMA quick_check", [], |r| r.get(0))?;
    if quick != "ok" {
        return Err(StorageError::Corrupt);
    }
    let fk_problem = conn
        .prepare("PRAGMA foreign_key_check")?
        .query([])?
        .next()?
        .is_some();
    if fk_problem {
        return Err(StorageError::Corrupt);
    }
    Ok(())
}

pub fn user_version(conn: &Connection) -> Result<u32> {
    Ok(conn.pragma_query_value(None, "user_version", |r| r.get(0))?)
}

/// Eksik adımları sırayla, her biri kendi işlemi (transaction) içinde uygular.
/// Başarısız adım tümüyle geri alınır; önceki adımlar ve veriler korunur.
/// Dosya tanınandan yeni bir sürümdeyse hiçbir şey yazmadan durur.
pub fn migrate(conn: &mut Connection, steps: &[Migration]) -> Result<u32> {
    let supported = latest(steps);
    let current = user_version(conn)?;
    if current > supported {
        return Err(StorageError::SchemaTooNew {
            found: current,
            supported,
        });
    }
    for step in steps.iter().filter(|m| m.version > current) {
        let tx = conn.transaction()?;
        tx.execute_batch(step.sql)?;
        tx.pragma_update(None, "user_version", step.version)?;
        tx.commit()?;
    }
    check_integrity(conn)?;
    Ok(supported)
}
