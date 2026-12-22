//! Kişisel not defteri (Aşama 0.6C.4). Notlar profil dosyasında, düz metin olarak saklanır.
//! SQL yalnız burada; arayüz tipli ve sınırlı işlevlerle çalışır. Başlık ve içerik loglanmaz.

use super::{ProfileDb, Result, StorageError};
use rusqlite::{OptionalExtension, TransactionBehavior, params};
use serde::Serialize;

pub const MAX_TITLE_CHARS: usize = 200;
pub const MAX_BODY_CHARS: usize = 500_000;
const MAX_QUERY_CHARS: usize = 200;
/// Ders notu, derse bağlı sıradan bir nottur. Şema sürümü artırılmaz (bkz. `ogrenme.rs`); önceki
/// sürümler notu bağsız gösterir ve siler, bağ da onunla birlikte silinir.
pub(super) const LESSON_TABLE: &str = "CREATE TABLE IF NOT EXISTS note_lessons (
    note_id TEXT PRIMARY KEY NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    lesson_id TEXT NOT NULL
      CHECK (length(lesson_id) BETWEEN 1 AND 64 AND lesson_id NOT GLOB '*[^a-z0-9.-]*')
  ) STRICT;";
const NOW: &str = "strftime('%Y-%m-%dT%H:%M:%fZ','now')";

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NoteSummary {
    pub id: String,
    pub title: String,
    pub updated_at: String,
    pub deleted_at: Option<String>,
    /// Notun bağlı olduğu ders (0.8.10A).
    pub lesson_id: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Note {
    pub id: String,
    pub title: String,
    pub body: String,
    pub format: String,
    pub revision: i64,
    pub created_at: String,
    pub updated_at: String,
    pub deleted_at: Option<String>,
    /// Notun bağlı olduğu ders (0.8.10A).
    pub lesson_id: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NoteList {
    pub notes: Vec<NoteSummary>,
    pub last_note: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Saved {
    pub revision: i64,
    pub updated_at: String,
}

#[derive(Clone, Copy)]
pub enum NoteAction {
    Trash,
    Restore,
    Purge,
}

impl NoteAction {
    pub fn parse(s: &str) -> Result<Self> {
        match s {
            "trash" => Ok(Self::Trash),
            "restore" => Ok(Self::Restore),
            "purge" => Ok(Self::Purge),
            _ => Err(StorageError::InvalidNote),
        }
    }
}

fn check_id(id: &str) -> Result<()> {
    if id.len() == 32 && id.bytes().all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f')) {
        Ok(())
    } else {
        Err(StorageError::InvalidNote)
    }
}

fn check_text(title: &str, body: &str) -> Result<()> {
    let title_ok = title.chars().count() <= MAX_TITLE_CHARS && !title.chars().any(char::is_control);
    let body_ok = body.chars().count() <= MAX_BODY_CHARS && !body.contains('\0');
    if title_ok && body_ok {
        Ok(())
    } else {
        Err(StorageError::InvalidNote)
    }
}

/// Türkçe kurallı büyük-küçük harf katlaması: I → ı, İ → i; diğerleri Unicode küçük harfi.
pub fn fold(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for c in s.chars() {
        match c {
            'I' => out.push('ı'),
            'İ' => out.push('i'),
            _ => out.extend(c.to_lowercase()),
        }
    }
    // Ayrışmış "i̇" (i + U+0307) kalıntısı tek "i" sayılır.
    out.replace("i\u{307}", "i")
}

impl ProfileDb {
    /// Liste içerik okumaz; arama varsa içerik yalnız eşleşme için taranır, dışarı verilmez.
    pub(super) fn note_list(&self, trash: bool, query: Option<&str>) -> Result<NoteList> {
        let needle = match query.map(str::trim) {
            Some(q) if q.chars().count() > MAX_QUERY_CHARS => {
                return Err(StorageError::InvalidNote);
            }
            Some(q) if !q.is_empty() => Some(fold(q)),
            _ => None,
        };
        let filter = if trash {
            "deleted_at IS NOT NULL ORDER BY deleted_at DESC"
        } else {
            "deleted_at IS NULL ORDER BY updated_at DESC"
        };
        let body_col = if needle.is_some() { "body" } else { "''" };
        let sql = format!(
            "SELECT id, title, updated_at, deleted_at, {body_col}, l.lesson_id
             FROM notes LEFT JOIN note_lessons l ON l.note_id = id WHERE {filter}"
        );
        let mut stmt = self.conn.prepare(&sql)?;
        let mut rows = stmt.query([])?;
        let mut notes = Vec::new();
        while let Some(r) = rows.next()? {
            let title: String = r.get(1)?;
            if let Some(n) = &needle {
                let body: String = r.get(4)?;
                if !fold(&title).contains(n.as_str()) && !fold(&body).contains(n.as_str()) {
                    continue;
                }
            }
            notes.push(NoteSummary {
                id: r.get(0)?,
                title,
                updated_at: r.get(2)?,
                deleted_at: r.get(3)?,
                lesson_id: r.get(5)?,
            });
        }
        let last_note = self.conn.query_row(
            "SELECT last_note FROM workspace WHERE singleton=1",
            [],
            |r| r.get(0),
        )?;
        Ok(NoteList { notes, last_note })
    }

    pub(super) fn note_open(&self, id: &str) -> Result<Note> {
        check_id(id)?;
        let note = self
            .conn
            .query_row(
                "SELECT id,title,body,format,revision,created_at,updated_at,deleted_at,l.lesson_id
                 FROM notes LEFT JOIN note_lessons l ON l.note_id = id WHERE id=?1",
                [id],
                |r| {
                    Ok(Note {
                        id: r.get(0)?,
                        title: r.get(1)?,
                        body: r.get(2)?,
                        format: r.get(3)?,
                        revision: r.get(4)?,
                        created_at: r.get(5)?,
                        updated_at: r.get(6)?,
                        deleted_at: r.get(7)?,
                        lesson_id: r.get(8)?,
                    })
                },
            )
            .optional()?
            .ok_or(StorageError::NoteNotFound)?;
        if note.deleted_at.is_none() {
            self.conn
                .execute("UPDATE workspace SET last_note=?1 WHERE singleton=1", [id])?;
        }
        Ok(note)
    }

    /// `lesson` verilirse not derse bağlanır.
    pub(super) fn note_create(&mut self, lesson: Option<&str>) -> Result<Note> {
        if let Some(l) = lesson {
            super::lessons::check_id(l)?;
        }
        let tx = self.conn.transaction()?;
        let id: String = tx
            .query_row("SELECT lower(hex(randomblob(16)))", [], |r| r.get(0))?;
        tx.execute(
            &format!(
                "INSERT INTO notes (id,title,body,format,revision,created_at,updated_at)
                 VALUES (?1,'','','text',0,{NOW},{NOW})"
            ),
            [&id],
        )?;
        if let Some(l) = lesson {
            tx.execute(
                "INSERT INTO note_lessons (note_id, lesson_id) VALUES (?1, ?2)",
                [id.as_str(), l],
            )?;
        }
        tx.commit()?;
        self.note_open(&id)
    }

    /// Yalnız beklenen sürüm üzerine yazar; eski bir yanıt yeni içeriği ezemez.
    /// Çöpteki not değiştirilemez.
    pub(super) fn note_save(
        &mut self,
        id: &str,
        revision: i64,
        title: &str,
        body: &str,
    ) -> Result<Saved> {
        check_id(id)?;
        check_text(title, body)?;
        let tx = self
            .conn
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        let changed = tx.execute(
            &format!(
                "UPDATE notes SET title=?1, body=?2, revision=revision+1, updated_at={NOW}
                 WHERE id=?3 AND revision=?4 AND deleted_at IS NULL"
            ),
            params![title, body, id, revision],
        )?;
        if changed != 1 {
            return Err(StorageError::StaleNote);
        }
        let saved = tx.query_row(
            "SELECT revision, updated_at FROM notes WHERE id=?1",
            [id],
            |r| {
                Ok(Saved {
                    revision: r.get(0)?,
                    updated_at: r.get(1)?,
                })
            },
        )?;
        tx.commit()?;
        Ok(saved)
    }

    pub(super) fn note_action(&mut self, id: &str, action: NoteAction) -> Result<()> {
        check_id(id)?;
        let sql = match action {
            NoteAction::Trash => {
                format!("UPDATE notes SET deleted_at={NOW} WHERE id=?1 AND deleted_at IS NULL")
            }
            NoteAction::Restore => {
                "UPDATE notes SET deleted_at=NULL WHERE id=?1 AND deleted_at IS NOT NULL".into()
            }
            // Kalıcı silme yalnız çöp kutusundaki notta.
            NoteAction::Purge => "DELETE FROM notes WHERE id=?1 AND deleted_at IS NOT NULL".into(),
        };
        let tx = self.conn.transaction()?;
        if !matches!(action, NoteAction::Restore) {
            tx.execute(
                "UPDATE workspace SET last_note=NULL WHERE singleton=1 AND last_note=?1",
                [id],
            )?;
        }
        if tx.execute(&sql, [id])? != 1 {
            return Err(StorageError::NoteNotFound);
        }
        tx.commit()?;
        Ok(())
    }

    pub(super) fn note_empty_trash(&mut self) -> Result<usize> {
        Ok(self
            .conn
            .execute("DELETE FROM notes WHERE deleted_at IS NOT NULL", [])?)
    }

    /// Profil açılışında, kullanıcı süre seçtiyse çağrılır. Sürekli zamanlayıcı yoktur.
    pub(super) fn note_cleanup(&mut self, days: u32) -> Result<usize> {
        if !matches!(days, 30 | 60 | 90) {
            return Err(StorageError::InvalidNote);
        }
        Ok(self.conn.execute(
            "DELETE FROM notes WHERE deleted_at IS NOT NULL
               AND deleted_at < strftime('%Y-%m-%dT%H:%M:%fZ','now', ?1)",
            [format!("-{days} days")],
        )?)
    }
}
