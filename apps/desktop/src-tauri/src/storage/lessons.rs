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

/// Profilde bekleyen yanlış örnek: soru kimliği, tohum ve üreteç sürümü.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ReviewItem {
    pub exercise_id: String,
    pub seed: u32,
    pub generator: u32,
}

pub(super) fn check_id(id: &str) -> Result<()> {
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

    pub(super) fn review_list(&self, lesson: &str) -> Result<Vec<ReviewItem>> {
        check_id(lesson)?;
        let mut st = self.conn.prepare(
            "SELECT exercise_id, seed, generator FROM exercise_review
             WHERE lesson_id = ?1 ORDER BY exercise_id",
        )?;
        let rows = st.query_map([lesson], |r| {
            Ok(ReviewItem {
                exercise_id: r.get(0)?,
                seed: r.get(1)?,
                generator: r.get(2)?,
            })
        })?;
        Ok(rows.collect::<std::result::Result<_, _>>()?)
    }

    /// `seed` varsa yanlış örnek kaydedilir (öncekinin yerine), yoksa kayıt silinir. 0.8.7'den beri
    /// arayüz `exercise_attempt` kullanır; bu işlev eski sürümlerin yazdığı kaydı sınamak içindir.
    #[cfg(test)]
    pub(super) fn review_mark(
        &mut self,
        lesson: &str,
        exercise: &str,
        seed: Option<u32>,
        generator: u32,
    ) -> Result<()> {
        check_id(lesson)?;
        check_id(exercise)?;
        if !(1..=1000).contains(&generator) {
            return Err(StorageError::InvalidLesson);
        }
        match seed {
            Some(seed) => self.conn.execute(
                "INSERT INTO exercise_review (lesson_id, exercise_id, seed, generator, updated_at)
                 VALUES (?1, ?2, ?3, ?4, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
                 ON CONFLICT(lesson_id, exercise_id) DO UPDATE SET seed = ?3, generator = ?4,
                   updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')",
                params![lesson, exercise, seed, generator],
            )?,
            None => self.conn.execute(
                "DELETE FROM exercise_review WHERE lesson_id = ?1 AND exercise_id = ?2",
                [lesson, exercise],
            )?,
        };
        Ok(())
    }
}
