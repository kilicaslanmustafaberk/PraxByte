//! Öğrencinin araç kayıtları (0.9.5): soru bankası, sınav, uygulamalı çalışma, hedef, SQL
//! sorguları gibi küçük JSON belgeleri. Profil dosyasında durdukları için profille birlikte
//! yedeklenir ve geri yüklenir; önceden yalnız WebView'in yerel deposundaydılar.
//!
//! İçerik burada yorumlanmaz; okuyan ekran doğrular ve bozuk kaydı yok sayar. Ad, boyut ve sayı
//! sınırlıdır. `format` kaydın biçim sürümüdür: daha yeni sürümün yazdığı kayıt okunmaz ama
//! silinmez, üzerine de yazılmaz.

use super::registry::NOW;
use super::{ProfileDb, Result, StorageError};
use rusqlite::params;
use serde::{Deserialize, Serialize};

pub const BICIM: i64 = 1;
const AD_EN_COK: usize = 120;
const GOVDE_EN_COK: usize = 1 << 20;
const SAYI_EN_COK: i64 = 4000;
/// Tek çağrıda yazılabilecek kayıt sayısı (ilk geçişte bütün eski kayıtlar parça parça gelir).
const PARTI_EN_COK: usize = 500;

/// `ogrenme.rs` ile aynı yöntem: şema sürümü artırılmaz, önceki sürümler profili açabilir.
pub(super) const TABLE: &str = "CREATE TABLE IF NOT EXISTS student_records (
    name TEXT PRIMARY KEY NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
    format INTEGER NOT NULL CHECK (format >= 1),
    body TEXT NOT NULL CHECK (json_valid(body)),
    updated_at TEXT NOT NULL
  ) STRICT, WITHOUT ROWID;";

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct StudentRecord {
    pub name: String,
    /// `None` kaydı siler.
    pub body: Option<String>,
}

/// `alan` ya da `alan/ayrıntı`; yol, boşluk ve denetim karakteri içermez.
fn ad_uygun(ad: &str) -> bool {
    let parca = |s: &str| {
        !s.is_empty()
            && s.bytes()
                .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.'))
    };
    ad.len() <= AD_EN_COK
        && ad.as_bytes()[..]
            .first()
            .is_some_and(u8::is_ascii_lowercase)
        && match ad.split_once('/') {
            Some((a, b)) => parca(a) && parca(b),
            None => parca(ad),
        }
}

impl ProfileDb {
    pub(super) fn records_load(&self) -> Result<Vec<StudentRecord>> {
        let mut s = self
            .conn
            .prepare("SELECT name, body FROM student_records WHERE format <= ?1 ORDER BY name")?;
        let l = s.query_map([BICIM], |r| {
            Ok(StudentRecord {
                name: r.get(0)?,
                body: Some(r.get(1)?),
            })
        })?;
        Ok(l.collect::<rusqlite::Result<_>>()?)
    }

    /// Bütün parti tek işlemdir: biri geçersizse hiçbiri yazılmaz.
    pub(super) fn records_save(&mut self, l: &[StudentRecord]) -> Result<()> {
        let gecersiz = |m: &str| Err(StorageError::InvalidRecord(m.to_owned()));
        if l.len() > PARTI_EN_COK {
            return gecersiz("tek seferde çok fazla kayıt");
        }
        for k in l {
            if !ad_uygun(&k.name) {
                return gecersiz("ad uygun değil");
            }
            if k.body.as_ref().is_some_and(|b| b.len() > GOVDE_EN_COK) {
                return gecersiz("kayıt çok büyük");
            }
        }
        let tx = self.conn.transaction()?;
        for k in l {
            match &k.body {
                None => {
                    tx.execute(
                        "DELETE FROM student_records WHERE name = ?1 AND format <= ?2",
                        params![k.name, BICIM],
                    )?;
                }
                Some(b) => {
                    if serde_json::from_str::<serde::de::IgnoredAny>(b).is_err() {
                        return gecersiz("içerik okunamadı");
                    }
                    tx.execute(
                        &format!(
                            "INSERT INTO student_records (name, format, body, updated_at)
                             VALUES (?1, {BICIM}, ?2, {NOW})
                             ON CONFLICT(name) DO UPDATE SET body = ?2, updated_at = {NOW}
                             WHERE format <= {BICIM}"
                        ),
                        params![k.name, b],
                    )?;
                }
            }
        }
        let n: i64 = tx.query_row("SELECT count(*) FROM student_records", [], |r| r.get(0))?;
        if n > SAYI_EN_COK {
            return gecersiz("kayıt sayısı sınırı doldu");
        }
        tx.commit()?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::ad_uygun;

    #[test]
    fn kayit_adi_yalniz_bilinen_bicimdedir() {
        for a in ["hedef", "soru-kayit/cpp", "uygulama-kayit/cpp-not_1.2"] {
            assert!(ad_uygun(a), "{a}");
        }
        for a in [
            "",
            "/x",
            "a/",
            "a/b/c",
            "A",
            "a b",
            "../x",
            "a\\b",
            "ş",
            &"a".repeat(121),
        ] {
            assert!(!ad_uygun(a), "{a}");
        }
    }
}
