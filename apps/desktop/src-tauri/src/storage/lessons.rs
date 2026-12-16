//! Ders ilerleme işaretleri (Aşama 0.6C.5). İçerik uygulamayla gelir; profilde yalnız
//! "Tamamladım" ve "Tekrar çalışacağım" işaretleri durur.

use super::{ProfileDb, Result, StorageError};
use rusqlite::{OptionalExtension, params};
use serde::Serialize;

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LessonProgress {
    pub completed: bool,
    pub review: bool,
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
        Err(StorageError::InvalidLesson)
    }
}

impl ProfileDb {
    pub(super) fn lesson_progress(&self, id: &str) -> Result<LessonProgress> {
        check_id(id)?;
        Ok(self
            .conn
            .query_row(
                "SELECT completed, review FROM lesson_progress WHERE lesson_id = ?1",
                [id],
                |r| {
                    Ok(LessonProgress {
                        completed: r.get::<_, i64>(0)? == 1,
                        review: r.get::<_, i64>(1)? == 1,
                    })
                },
            )
            .optional()?
            .unwrap_or_default())
    }

    pub(super) fn lesson_mark(&mut self, id: &str, p: LessonProgress) -> Result<LessonProgress> {
        check_id(id)?;
        self.conn.execute(
            "INSERT INTO lesson_progress (lesson_id, completed, review, updated_at)
             VALUES (?1, ?2, ?3, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
             ON CONFLICT(lesson_id) DO UPDATE SET completed = ?2, review = ?3,
               updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')",
            params![id, p.completed as i64, p.review as i64],
        )?;
        self.lesson_progress(id)
    }
}
