//! Yarım kalan pratik oturumu (0.8.9D). Profil başına en çok bir oturum tutulur.
//!
//! Kayıt yalnız seçimi, soru kimliklerini ve yanıtların doğru ya da yanlış oluşunu içerir;
//! öğrencinin yanıtı ve soru metni saklanmaz (K35). Alanlar tek tek tanımlıdır: arayüzden
//! gelen bilinmeyen bir alan kayda giremez.

use super::lessons::check_id;
use super::registry::NOW;
use super::{ProfileDb, Result, StorageError};
use rusqlite::{Connection, OptionalExtension, params};
use serde::{Deserialize, Serialize};

const QUESTION_LIMIT: usize = 1000;
const LIST_LIMIT: usize = 200;

/// `ogrenme.rs` ile aynı yöntem: şema sürümü artırılmaz, önceki sürümler profili açabilir.
pub(super) const TABLE: &str = "CREATE TABLE IF NOT EXISTS practice_session (
    id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
    body TEXT NOT NULL CHECK (json_valid(body)),
    updated_at TEXT NOT NULL
  ) STRICT;";

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Secim {
    pub dil: String,
    pub moduller: Vec<String>,
    pub zorluk: String,
    pub turler: Vec<String>,
    pub adet: u32,
    pub kaynak: String,
}

/// Sorunun kimliği: üreteç, sürüm, tohum ve içerik özeti.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Soru {
    pub ders: String,
    pub soru: String,
    pub surum: u32,
    pub seed: u32,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub ozet: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum IlkSonuc {
    Dogru,
    Yanlis,
    Cozumle,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Yanit {
    pub ilk: IlkSonuc,
    pub duzeldi: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PracticeSession {
    pub secim: Secim,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub liste: Option<Vec<Soru>>,
    pub sorular: Vec<Soru>,
    /// Boş bırakılan sorularda `null`.
    pub yanitlar: Vec<Option<Yanit>>,
    pub bitti: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SavedPractice {
    pub oturum: PracticeSession,
    pub updated_at: String,
}

fn kisa(s: &str) -> bool {
    s.len() <= 64 && !s.chars().any(char::is_control)
}

impl PracticeSession {
    fn validate(&self) -> Result<()> {
        let s = &self.secim;
        let secim = kisa(&s.dil)
            && kisa(&s.zorluk)
            && kisa(&s.kaynak)
            && s.adet as usize <= QUESTION_LIMIT
            && s.moduller.len() <= LIST_LIMIT
            && s.turler.len() <= LIST_LIMIT
            && s.moduller.iter().chain(&s.turler).all(|x| kisa(x));
        let liste = self.liste.as_deref().unwrap_or_default();
        let boy = !self.sorular.is_empty()
            && self.sorular.len() <= QUESTION_LIMIT
            && liste.len() <= QUESTION_LIMIT
            && self.sorular.len() == self.yanitlar.len();
        if !secim || !boy {
            return Err(StorageError::InvalidLesson);
        }
        for q in self.sorular.iter().chain(liste) {
            check_id(&q.ders)?;
            check_id(&q.soru)?;
            let ozet = q
                .ozet
                .as_ref()
                .is_none_or(|o| o.len() == 8 && o.bytes().all(|b| b.is_ascii_hexdigit()));
            if !ozet || !(1..=1000).contains(&q.surum) {
                return Err(StorageError::InvalidLesson);
            }
        }
        Ok(())
    }
}

/// `None` kaydı siler. Çağıran, yanıtla aynı işlemde yazabilsin diye bağlantı alır.
pub(super) fn yaz(conn: &Connection, o: Option<&PracticeSession>) -> Result<()> {
    let Some(o) = o else {
        conn.execute("DELETE FROM practice_session", [])?;
        return Ok(());
    };
    o.validate()?;
    let body = serde_json::to_string(o).map_err(|_| StorageError::InvalidLesson)?;
    conn.execute(
        &format!(
            "INSERT INTO practice_session (id, body, updated_at) VALUES (1, ?1, {NOW})
             ON CONFLICT(id) DO UPDATE SET body = ?1, updated_at = {NOW}"
        ),
        params![body],
    )?;
    Ok(())
}

impl ProfileDb {
    /// Başka bir sürümün yazdığı, okunamayan kayıt yok sayılır ama silinmez.
    pub(super) fn practice_load(&self) -> Result<Option<SavedPractice>> {
        let satir: Option<(String, String)> = self
            .conn
            .query_row(
                "SELECT body, updated_at FROM practice_session WHERE id = 1",
                [],
                |r| Ok((r.get(0)?, r.get(1)?)),
            )
            .optional()?;
        Ok(satir.and_then(|(body, updated_at)| {
            let oturum: PracticeSession = serde_json::from_str(&body).ok()?;
            oturum.validate().ok()?;
            Some(SavedPractice { oturum, updated_at })
        }))
    }

    pub(super) fn practice_save(&mut self, o: Option<&PracticeSession>) -> Result<()> {
        yaz(&self.conn, o)
    }
}
