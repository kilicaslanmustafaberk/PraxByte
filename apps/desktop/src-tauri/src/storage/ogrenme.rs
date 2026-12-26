//! Öğrenme geçmişi (0.8.7): soru denemeleri, ders ziyaretleri ve yer imleri.
//!
//! Soru metni ve öğrencinin yanıtı saklanmaz (K35). Soru; ders, soru kimliği, tohum ve üreteç
//! sürümüyle yeniden üretilir. `digest` sorunun kısa özetidir: içerik üreteç sürümü artırılmadan
//! değiştirilmişse arayüz bunu fark eder ve eski kaydı farklı bir soruyla göstermez.

use super::lessons::check_id;
use super::registry::NOW;
use super::{ProfileDb, Result, StorageError};
use rusqlite::{Connection, TransactionBehavior, params};
use serde::{Deserialize, Serialize};

const REASON_LIMIT: usize = 600;
const SECTION_LIMIT: usize = 200;

/// C++ dosyalarındaki yöntemle aynı (drafts.rs): şema sürümü artırılmaz, böylece önceki sürümler
/// profili açmayı reddetmez. Eski sürüm bu tabloları görmez ve silmez.
const TABLES: &str = "CREATE TABLE IF NOT EXISTS exercise_history (
    lesson_id TEXT NOT NULL
      CHECK (length(lesson_id) BETWEEN 1 AND 64 AND lesson_id NOT GLOB '*[^a-z0-9.-]*'),
    exercise_id TEXT NOT NULL
      CHECK (length(exercise_id) BETWEEN 1 AND 64 AND exercise_id NOT GLOB '*[^a-z0-9.-]*'),
    seed INTEGER NOT NULL CHECK (seed BETWEEN 0 AND 4294967295),
    generator INTEGER NOT NULL CHECK (generator BETWEEN 1 AND 1000),
    digest TEXT CHECK (digest IS NULL OR length(digest) = 8),
    attempts INTEGER NOT NULL CHECK (attempts >= 1),
    wrong_count INTEGER NOT NULL CHECK (wrong_count BETWEEN 0 AND attempts),
    first_ok INTEGER NOT NULL CHECK (first_ok IN (0, 1)),
    last_ok INTEGER NOT NULL CHECK (last_ok IN (0, 1)),
    helped INTEGER NOT NULL CHECK (helped IN (0, 1)),
    reason TEXT CHECK (reason IS NULL OR length(reason) <= 600),
    first_at TEXT NOT NULL,
    last_at TEXT NOT NULL,
    PRIMARY KEY (lesson_id, exercise_id, seed, generator)
  ) STRICT;
  CREATE TABLE IF NOT EXISTS lesson_activity (
    lesson_id TEXT PRIMARY KEY NOT NULL
      CHECK (length(lesson_id) BETWEEN 1 AND 64 AND lesson_id NOT GLOB '*[^a-z0-9.-]*'),
    last_at TEXT,
    section TEXT CHECK (section IS NULL OR length(section) <= 200),
    seen INTEGER NOT NULL DEFAULT 0 CHECK (seen IN (0, 1)),
    bookmark INTEGER NOT NULL DEFAULT 0 CHECK (bookmark IN (0, 1))
  ) STRICT;";

/// Çözülen bir sorunun birikmiş sonucu.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HistoryItem {
    pub lesson_id: String,
    pub exercise_id: String,
    pub seed: u32,
    pub generator: u32,
    pub digest: Option<String>,
    pub attempts: u32,
    pub wrong_count: u32,
    pub first_ok: bool,
    pub last_ok: bool,
    /// Son doğru yanıt, çözüm açıldıktan sonra verildi.
    pub helped: bool,
    /// Son yanlışta gösterilen açıklama (öğrencinin yanıtı değil).
    pub reason: Option<String>,
    pub last_at: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LessonActivity {
    pub lesson_id: String,
    pub last_at: Option<String>,
    pub section: Option<String>,
    pub seen: bool,
    pub bookmark: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MarkedLesson {
    pub lesson_id: String,
    pub completed: bool,
    pub review: bool,
}

/// Arayüzün tek seferde okuduğu öğrenme durumu.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LearningState {
    pub progress: Vec<MarkedLesson>,
    pub history: Vec<HistoryItem>,
    pub activity: Vec<LessonActivity>,
}

/// Bir yanıt denetiminin sonucu.
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Attempt {
    pub lesson_id: String,
    pub exercise_id: String,
    pub seed: u32,
    pub generator: u32,
    pub digest: String,
    pub ok: bool,
    pub helped: bool,
    pub reason: Option<String>,
}

impl Attempt {
    fn validate(&self) -> Result<()> {
        check_id(&self.lesson_id)?;
        check_id(&self.exercise_id)?;
        let digest = self.digest.len() == 8 && self.digest.bytes().all(|b| b.is_ascii_hexdigit());
        let reason = self
            .reason
            .as_ref()
            .is_none_or(|r| r.chars().count() <= REASON_LIMIT);
        if digest && reason && (1..=1000).contains(&self.generator) {
            Ok(())
        } else {
            Err(StorageError::InvalidLesson)
        }
    }
}

/// Tabloları hazırlar ve önceki sürümlerin yazdığı bekleyen yanlış örnekleri geçmişe ekler.
/// Eski sürümle araya giren kullanımda, sonradan yanlış yapılan soru yeniden "yanlış" olur.
pub(super) fn hazirla(conn: &mut Connection) -> Result<()> {
    let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
    tx.execute_batch(TABLES)?;
    tx.execute_batch(super::pratik::TABLE)?;
    tx.execute_batch(super::kayit::TABLE)?;
    tx.execute_batch(super::notes::LESSON_TABLE)?;
    tx.execute(
        "UPDATE exercise_history SET last_ok = 0, attempts = attempts + 1,
           wrong_count = wrong_count + 1, reason = NULL, last_at = r.updated_at
         FROM exercise_review r
         WHERE r.lesson_id = exercise_history.lesson_id
           AND r.exercise_id = exercise_history.exercise_id
           AND r.seed = exercise_history.seed AND r.generator = exercise_history.generator
           AND exercise_history.last_ok = 1 AND r.updated_at > exercise_history.last_at",
        [],
    )?;
    tx.execute(
        "INSERT OR IGNORE INTO exercise_history
         SELECT lesson_id, exercise_id, seed, generator, NULL, 1, 1, 0, 0, 0, NULL, updated_at, updated_at
         FROM exercise_review",
        [],
    )?;
    tx.commit()?;
    Ok(())
}

impl ProfileDb {
    pub(super) fn learning_state(&self) -> Result<LearningState> {
        let progress = self
            .conn
            .prepare("SELECT lesson_id, completed, review FROM lesson_progress ORDER BY lesson_id")?
            .query_map([], |r| {
                Ok(MarkedLesson {
                    lesson_id: r.get(0)?,
                    completed: r.get(1)?,
                    review: r.get(2)?,
                })
            })?
            .collect::<std::result::Result<_, _>>()?;
        let history = self
            .conn
            .prepare(
                "SELECT lesson_id, exercise_id, seed, generator, digest, attempts, wrong_count,
                   first_ok, last_ok, helped, reason, last_at
                 FROM exercise_history ORDER BY last_at DESC, lesson_id, exercise_id, seed",
            )?
            .query_map([], |r| {
                Ok(HistoryItem {
                    lesson_id: r.get(0)?,
                    exercise_id: r.get(1)?,
                    seed: r.get(2)?,
                    generator: r.get(3)?,
                    digest: r.get(4)?,
                    attempts: r.get(5)?,
                    wrong_count: r.get(6)?,
                    first_ok: r.get(7)?,
                    last_ok: r.get(8)?,
                    helped: r.get(9)?,
                    reason: r.get(10)?,
                    last_at: r.get(11)?,
                })
            })?
            .collect::<std::result::Result<_, _>>()?;
        let activity = self
            .conn
            .prepare(
                "SELECT lesson_id, last_at, section, seen, bookmark FROM lesson_activity
                 ORDER BY last_at DESC, lesson_id",
            )?
            .query_map([], |r| {
                Ok(LessonActivity {
                    lesson_id: r.get(0)?,
                    last_at: r.get(1)?,
                    section: r.get(2)?,
                    seen: r.get(3)?,
                    bookmark: r.get(4)?,
                })
            })?
            .collect::<std::result::Result<_, _>>()?;
        Ok(LearningState {
            progress,
            history,
            activity,
        })
    }

    /// Denemeyi geçmişe işler ve "tekrar bekleyen örnek" kaydını aynı işlemde günceller.
    /// Doğru çözüm yanlış sayısını silmez; yalnız son durumu değiştirir.
    /// Pratikte verilen yanıt, oturum kaydıyla birlikte yazılır: uygulama arada kapanırsa ikisi de
    /// yazılmış ya da ikisi de yazılmamış olur ve yanıt iki kez sayılmaz.
    pub(super) fn exercise_attempt(
        &mut self,
        a: &Attempt,
        pratik: Option<&super::PracticeSession>,
    ) -> Result<()> {
        a.validate()?;
        let tx = self
            .conn
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        if a.ok {
            tx.execute(
                "DELETE FROM exercise_review
                 WHERE lesson_id = ?1 AND exercise_id = ?2 AND seed = ?3 AND generator = ?4",
                params![a.lesson_id, a.exercise_id, a.seed, a.generator],
            )?;
        } else {
            tx.execute(
                &format!(
                    "INSERT INTO exercise_review (lesson_id, exercise_id, seed, generator, updated_at)
                     VALUES (?1, ?2, ?3, ?4, {NOW})
                     ON CONFLICT(lesson_id, exercise_id) DO UPDATE SET
                       seed = ?3, generator = ?4, updated_at = {NOW}"
                ),
                params![a.lesson_id, a.exercise_id, a.seed, a.generator],
            )?;
        }
        let helped = a.ok && a.helped;
        tx.execute(
            &format!(
                "INSERT INTO exercise_history (lesson_id, exercise_id, seed, generator, digest,
                   attempts, wrong_count, first_ok, last_ok, helped, reason, first_at, last_at)
                 VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?7, ?8, ?9, ?10, {NOW}, {NOW})
                 ON CONFLICT(lesson_id, exercise_id, seed, generator) DO UPDATE SET
                   digest = ?5, attempts = attempts + 1, wrong_count = wrong_count + ?6,
                   last_ok = ?8, helped = ?9, reason = COALESCE(?10, reason), last_at = {NOW}"
            ),
            params![
                a.lesson_id,
                a.exercise_id,
                a.seed,
                a.generator,
                a.digest,
                !a.ok as i64,
                (a.ok && !a.helped) as i64,
                a.ok as i64,
                helped as i64,
                if a.ok { None } else { a.reason.as_deref() },
            ],
        )?;
        if pratik.is_some() {
            super::pratik::yaz(&tx, pratik)?;
        }
        tx.commit()?;
        Ok(())
    }

    /// Ders ziyareti. `section` yoksa önceki konum korunur; `seen` geri alınmaz.
    pub(super) fn lesson_visit(
        &mut self,
        lesson: &str,
        section: Option<&str>,
        seen: bool,
    ) -> Result<()> {
        check_id(lesson)?;
        if section.is_some_and(|s| s.chars().count() > SECTION_LIMIT) {
            return Err(StorageError::InvalidLesson);
        }
        self.conn.execute(
            &format!(
                "INSERT INTO lesson_activity (lesson_id, last_at, section, seen)
                 VALUES (?1, {NOW}, ?2, ?3)
                 ON CONFLICT(lesson_id) DO UPDATE SET last_at = {NOW},
                   section = COALESCE(?2, section), seen = MAX(seen, ?3)"
            ),
            params![lesson, section, seen as i64],
        )?;
        Ok(())
    }

    pub(super) fn lesson_bookmark(&mut self, lesson: &str, on: bool) -> Result<()> {
        check_id(lesson)?;
        self.conn.execute(
            "INSERT INTO lesson_activity (lesson_id, bookmark) VALUES (?1, ?2)
             ON CONFLICT(lesson_id) DO UPDATE SET bookmark = ?2",
            params![lesson, on as i64],
        )?;
        Ok(())
    }
}
