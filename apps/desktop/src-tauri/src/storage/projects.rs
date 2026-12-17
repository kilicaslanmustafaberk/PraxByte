//! Proje çalışması ve sürüm geçmişi (Aşama 0.6C.11, K41).
//!
//! - `project_work`: son kod, kayıt sayacı (revision), durum, açılan yardım düzeyi ve son
//!   değerlendirme özeti. Otomatik kayıt yalnız bu satırı günceller; her tuşta sürüm oluşmaz.
//! - `project_versions`: öğrencinin adlandırdığı (elle), geri dönüş öncesi otomatik saklanan
//!   (kurtarma) ve başarılı değerlendirmede saklanan (basarili) kod kopyaları.
//! - Proje içeriği uygulamayla gelir; profilde yalnız öğrencinin kodu ve ilerlemesi durur.

use super::{ProfileDb, Result, StorageError};
use rusqlite::{OptionalExtension, TransactionBehavior, params};
use serde::Serialize;

/// Kodun en çok karakter sayısı (K43 kaynak sınırıyla aynı).
pub const CODE_MAX_CHARS: usize = 20_000;
/// Son değerlendirme özeti (JSON) için en çok bayt.
pub const EVAL_MAX_BYTES: usize = 16_384;
/// Proje başına en çok elle sürüm; aşılırsa yeni sürüm yazılmaz, öğrenci eskileri seçer.
pub const MANUAL_MAX: i64 = 50;
/// Kurtarma ve başarılı sürümlerde en yeniler tutulur.
pub const RECOVERY_KEEP: i64 = 20;
pub const PASSED_KEEP: i64 = 10;
const NOW: &str = "strftime('%Y-%m-%dT%H:%M:%fZ','now')";

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectSummary {
    pub project_id: String,
    pub status: String,
    pub help_level: u8,
    pub updated_at: String,
    pub completed_at: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VersionMeta {
    pub id: i64,
    pub kind: String,
    pub name: String,
    pub created_at: String,
    pub chars: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectWork {
    pub summary: ProjectSummary,
    pub content_version: u32,
    /// NULL: öğrenci henüz yazmadı, başlangıç kodu kullanılır.
    pub code: Option<String>,
    pub revision: i64,
    pub last_eval: Option<String>,
    pub versions: Vec<VersionMeta>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectSaved {
    pub revision: i64,
    pub updated_at: String,
    /// Aynı işlemde saklanan kurtarma sürümü.
    pub recovery: Option<VersionMeta>,
}

fn check_id(id: &str) -> Result<()> {
    let ok = !id.is_empty()
        && id.len() <= 64
        && id
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'.' || b == b'-');
    if ok {
        Ok(())
    } else {
        Err(StorageError::InvalidProject)
    }
}

fn check_code(code: &str) -> Result<()> {
    if code.chars().count() > CODE_MAX_CHARS || code.contains('\0') {
        return Err(StorageError::InvalidProject);
    }
    Ok(())
}

fn check_name(name: &str) -> Result<String> {
    let n = name.trim();
    let count = n.chars().count();
    if count == 0 || count > 80 || n.chars().any(char::is_control) {
        return Err(StorageError::InvalidProject);
    }
    Ok(n.to_string())
}

fn summary_row(r: &rusqlite::Row<'_>) -> rusqlite::Result<ProjectSummary> {
    Ok(ProjectSummary {
        project_id: r.get(0)?,
        status: r.get(1)?,
        help_level: r.get(2)?,
        updated_at: r.get(3)?,
        completed_at: r.get(4)?,
    })
}

const SUMMARY_COLS: &str = "project_id, status, help_level, updated_at, completed_at";

fn version_meta(conn: &rusqlite::Connection, id: i64) -> Result<VersionMeta> {
    Ok(conn.query_row(
        "SELECT id, kind, name, created_at, length(code) FROM project_versions WHERE id = ?1",
        [id],
        |r| {
            Ok(VersionMeta {
                id: r.get(0)?,
                kind: r.get(1)?,
                name: r.get(2)?,
                created_at: r.get(3)?,
                chars: r.get(4)?,
            })
        },
    )?)
}

/// Sürüm ekler ve türüne göre eski kayıtları budar. Çağıran işlem içindedir.
fn add_version(
    conn: &rusqlite::Connection,
    project: &str,
    kind: &str,
    name: &str,
    code: &str,
) -> Result<VersionMeta> {
    if kind == "elle" {
        let count: i64 = conn.query_row(
            "SELECT count(*) FROM project_versions WHERE project_id = ?1 AND kind = 'elle'",
            [project],
            |r| r.get(0),
        )?;
        if count >= MANUAL_MAX {
            return Err(StorageError::VersionLimit);
        }
    }
    conn.execute(
        &format!(
            "INSERT INTO project_versions (project_id, kind, name, code, created_at)
             VALUES (?1, ?2, ?3, ?4, {NOW})"
        ),
        params![project, kind, name, code],
    )?;
    let id = conn.last_insert_rowid();
    let keep = match kind {
        "kurtarma" => Some(RECOVERY_KEEP),
        "basarili" => Some(PASSED_KEEP),
        _ => None,
    };
    if let Some(keep) = keep {
        conn.execute(
            "DELETE FROM project_versions WHERE project_id = ?1 AND kind = ?2 AND id NOT IN
               (SELECT id FROM project_versions WHERE project_id = ?1 AND kind = ?2
                ORDER BY id DESC LIMIT ?3)",
            params![project, kind, keep],
        )?;
    }
    version_meta(conn, id)
}

impl ProfileDb {
    pub(super) fn project_list(&self) -> Result<Vec<ProjectSummary>> {
        let mut st = self.conn.prepare(&format!(
            "SELECT {SUMMARY_COLS} FROM project_work ORDER BY project_id"
        ))?;
        let rows = st.query_map([], summary_row)?;
        Ok(rows.collect::<std::result::Result<_, _>>()?)
    }

    /// Projeyi tek tutarlı okumayla getirir; hiç başlanmadıysa `None`.
    pub(super) fn project_open(&self, project: &str) -> Result<Option<ProjectWork>> {
        check_id(project)?;
        let tx = self.conn.unchecked_transaction()?;
        let head = tx
            .query_row(
                &format!(
                    "SELECT {SUMMARY_COLS}, content_version, code, revision, last_eval
                     FROM project_work WHERE project_id = ?1"
                ),
                [project],
                |r| {
                    Ok((
                        summary_row(r)?,
                        r.get::<_, u32>(5)?,
                        r.get::<_, Option<String>>(6)?,
                        r.get::<_, i64>(7)?,
                        r.get::<_, Option<String>>(8)?,
                    ))
                },
            )
            .optional()?;
        let Some((summary, content_version, code, revision, last_eval)) = head else {
            tx.commit()?;
            return Ok(None);
        };
        let versions = {
            let mut st = tx.prepare(
                "SELECT id, kind, name, created_at, length(code) FROM project_versions
                 WHERE project_id = ?1 ORDER BY id DESC",
            )?;
            let rows = st.query_map([project], |r| {
                Ok(VersionMeta {
                    id: r.get(0)?,
                    kind: r.get(1)?,
                    name: r.get(2)?,
                    created_at: r.get(3)?,
                    chars: r.get(4)?,
                })
            })?;
            rows.collect::<std::result::Result<Vec<_>, _>>()?
        };
        tx.commit()?;
        Ok(Some(ProjectWork {
            summary,
            content_version,
            code,
            revision,
            last_eval,
            versions,
        }))
    }

    /// Son kodu yazar. `revision` beklenen değerde değilse yazmaz (eski yanıt yeni kodu ezemez).
    /// Proje yoksa beklenen değer 0'dır ve satır oluşturulur. `recovery` verilirse kayıttaki
    /// mevcut kod, değişiklikten önce aynı işlemde kurtarma sürümü olarak saklanır.
    pub(super) fn project_save(
        &mut self,
        project: &str,
        content_version: u32,
        revision: i64,
        code: &str,
        recovery: Option<&str>,
    ) -> Result<ProjectSaved> {
        check_id(project)?;
        check_code(code)?;
        if !(1..=1000).contains(&content_version) {
            return Err(StorageError::InvalidProject);
        }
        let recovery = recovery.map(check_name).transpose()?;
        let tx = self
            .conn
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        let current: Option<(i64, Option<String>)> = tx
            .query_row(
                "SELECT revision, code FROM project_work WHERE project_id = ?1",
                [project],
                |r| Ok((r.get(0)?, r.get(1)?)),
            )
            .optional()?;
        let saved_recovery = match &current {
            None => {
                if revision != 0 {
                    return Err(StorageError::StaleProject);
                }
                tx.execute(
                    &format!(
                        "INSERT INTO project_work (project_id, content_version, code, revision,
                           status, started_at, updated_at)
                         VALUES (?1, ?2, ?3, 1, 'devam', {NOW}, {NOW})"
                    ),
                    params![project, content_version, code],
                )?;
                None
            }
            Some((have, old)) => {
                if *have != revision {
                    return Err(StorageError::StaleProject);
                }
                let saved = match (&recovery, old) {
                    (Some(name), Some(old)) if old != code => {
                        Some(add_version(&tx, project, "kurtarma", name, old)?)
                    }
                    _ => None,
                };
                tx.execute(
                    &format!(
                        "UPDATE project_work SET code = ?2, content_version = ?3,
                           last_eval = NULL, revision = revision + 1, updated_at = {NOW}
                         WHERE project_id = ?1"
                    ),
                    params![project, code, content_version],
                )?;
                saved
            }
        };
        let (new_revision, updated_at) = tx.query_row(
            "SELECT revision, updated_at FROM project_work WHERE project_id = ?1",
            [project],
            |r| Ok((r.get(0)?, r.get(1)?)),
        )?;
        tx.commit()?;
        Ok(ProjectSaved {
            revision: new_revision,
            updated_at,
            recovery: saved_recovery,
        })
    }

    /// Elle sürüm ekler. Başarılı sürümü yalnız project_record oluşturur. Proje önce kaydedilmiş olmalıdır.
    pub(super) fn project_version_create(
        &mut self,
        project: &str,
        kind: &str,
        name: &str,
        code: &str,
    ) -> Result<VersionMeta> {
        check_id(project)?;
        check_code(code)?;
        let name = check_name(name)?;
        if kind != "elle" {
            return Err(StorageError::InvalidProject);
        }
        let tx = self
            .conn
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        let exists: bool = tx
            .query_row(
                "SELECT 1 FROM project_work WHERE project_id = ?1",
                [project],
                |_| Ok(true),
            )
            .optional()?
            .unwrap_or(false);
        if !exists {
            return Err(StorageError::ProjectNotFound);
        }
        let meta = add_version(&tx, project, kind, &name, code)?;
        tx.commit()?;
        Ok(meta)
    }

    pub(super) fn project_version_get(&self, project: &str, id: i64) -> Result<String> {
        check_id(project)?;
        self.conn
            .query_row(
                "SELECT code FROM project_versions WHERE project_id = ?1 AND id = ?2",
                params![project, id],
                |r| r.get(0),
            )
            .optional()?
            .ok_or(StorageError::ProjectNotFound)
    }

    /// Değerlendirme özeti, tamamlanma ve yardım düzeyi. Tamamlanma geri alınmaz;
    /// yardım düzeyi yalnız artar. Proje önce kaydedilmiş olmalıdır.
    pub(super) fn project_record(
        &mut self,
        project: &str,
        last_eval: Option<&str>,
        passed: bool,
        help_level: Option<u8>,
    ) -> Result<(ProjectSummary, Option<VersionMeta>)> {
        check_id(project)?;
        let expected = match last_eval {
            Some(e) if e.len() <= EVAL_MAX_BYTES => Some(
                serde_json::from_str::<serde_json::Value>(e)
                    .ok()
                    .and_then(|v| v["revision"].as_i64())
                    .ok_or(StorageError::InvalidProject)?,
            ),
            None if !passed => None,
            _ => return Err(StorageError::InvalidProject),
        };
        if help_level.is_some_and(|h| h > 7) {
            return Err(StorageError::InvalidProject);
        }
        let tx = self
            .conn
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        let changed = tx.execute(
            &format!(
                "UPDATE project_work SET
                   last_eval = coalesce(?2, last_eval),
                   status = CASE WHEN ?3 THEN 'tamam' ELSE status END,
                   completed_at = CASE WHEN ?3 AND completed_at IS NULL THEN {NOW} ELSE completed_at END,
                   help_level = max(help_level, coalesce(?4, 0)),
                   updated_at = {NOW}
                 WHERE project_id = ?1 AND (?5 IS NULL OR revision = ?5)"
            ),
            params![project, last_eval, passed, help_level, expected],
        )?;
        if changed != 1 {
            return Err(if expected.is_some() {
                StorageError::StaleProject
            } else {
                StorageError::ProjectNotFound
            });
        }
        let s = tx.query_row(
            &format!("SELECT {SUMMARY_COLS} FROM project_work WHERE project_id = ?1"),
            [project],
            summary_row,
        )?;
        // Kod aynı kilit altında doğrulanan revizyondan gelir.
        let mut version = None;
        if passed {
            let code: String = tx.query_row(
                "SELECT code FROM project_work WHERE project_id = ?1",
                [project],
                |r| r.get(0),
            )?;
            let latest: Option<String> = tx.query_row(
                "SELECT code FROM project_versions WHERE project_id = ?1 AND kind = 'basarili' ORDER BY id DESC LIMIT 1",
                [project], |r| r.get(0),
            ).optional()?;
            if latest.as_ref() != Some(&code) {
                version = Some(add_version(
                    &tx,
                    project,
                    "basarili",
                    "Başarılı çözüm",
                    &code,
                )?);
            }
        }
        tx.commit()?;
        Ok((s, version))
    }
}
