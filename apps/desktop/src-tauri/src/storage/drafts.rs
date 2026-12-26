use super::{ProfileDb, Result, StorageError};
use rusqlite::{TransactionBehavior, params};
use serde::{Deserialize, Serialize};

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct SessionKey {
    pub profile_id: String,
    pub epoch: u64,
}

#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
struct Position {
    line: u32,
    column: u32,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct View {
    anchor: Position,
    head: Position,
    scroll_top: f64,
}

#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
struct Context {
    language: String,
    view: View,
    step: u8,
}

#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Draft {
    pub id: String,
    // NULL özgün örneği gösterir. Boş dize öğrencinin boşalttığı belgedir.
    pub code: Option<String>,
    context: Context,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Workspace {
    pub revision: i64,
    pub last_document: Option<String>,
    pub drafts: Vec<Draft>,
}

/// Bir profilde tutulabilecek en çok laboratuvar dosyası.
pub const LAB_FILE_LIMIT: usize = 64;
/// C++ çalışma dosyası başına en çok karakter (arayüzdeki sınırla aynı).
pub const CPP_CODE_LIMIT: usize = 20_000;
/// Çöp kutusunda tutulabilecek en çok C++ dosyası. Dolunca yeni silme reddedilir;
/// eski dosyalar kendiliğinden kalıcı silinmez.
pub const CPP_TRASH_LIMIT: usize = 64;

/// 0.7.3D: C++ çalışma dosyaları `drafts` yerine bu tabloda tutulur. Şema sürümü (user_version)
/// bilerek artırılmaz: 0.7.1F ve önceki sürümler yeni şema sürümünü gören profili hiç açmaz,
/// `drafts` içinde tanımadığı kimliği görünce de bütün çalışma alanını reddeder. Ayrı tablo
/// eski sürümlerce okunmaz ve silinmez; böylece eski sürüme dönüşte profil açılır, yeni
/// kayıtlar diskte kalır ve yeni sürüme dönüldüğünde yeniden görünür.
pub(super) const CPP_TABLE: &str = "CREATE TABLE IF NOT EXISTS cpp_files (
    document_id TEXT PRIMARY KEY NOT NULL CHECK (substr(document_id, 1, 4) = 'cpp-'),
    code TEXT NOT NULL,
    view_json TEXT NOT NULL CHECK (json_valid(view_json)),
    deleted_at TEXT,
    updated_at TEXT NOT NULL
  ) STRICT;";

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CopDosyasi {
    pub id: String,
    pub deleted_at: String,
}

/// Ad karşılaştırması harf büyüklüğünden bağımsızdır (Windows dosya adlarıyla aynı beklenti).
fn ayni_ad(a: &str, b: &str) -> bool {
    a.to_lowercase() == b.to_lowercase()
}

/// 8086 laboratuvarı çalışma dosyası kimliği: `lab-` ve 1–40 harf, rakam, `-` ya da `_`.
/// Kimlik dosya adının kendisidir (uzantısız); yol veya ayırıcı içeremez.
pub fn is_lab_file(id: &str) -> bool {
    dosya_adi(id, "lab-")
}
pub(super) fn cpp_dosyasi(id: &str) -> bool {
    dosya_adi(id, "cpp-")
}
fn dosya_adi(id: &str, onek: &str) -> bool {
    id.strip_prefix(onek).is_some_and(|name| {
        let n = name.chars().count();
        (1..=40).contains(&n)
            && name
                .chars()
                .all(|c| c.is_alphanumeric() || c == '-' || c == '_')
    })
}

impl Draft {
    fn validate(&self) -> Result<()> {
        let view = &self.context.view;
        let cpp = cpp_dosyasi(&self.id);
        if cpp && (self.context.language != "cpp" || self.code.is_none()) {
            return Err(StorageError::InvalidDraft);
        }
        let lab = is_lab_file(&self.id);
        if lab && self.context.language != "asm8086" {
            return Err(StorageError::InvalidDraft);
        }
        if !lab
            && !cpp
            && !matches!(
                self.id.as_str(),
                "adim-asm"
                    | "ornek-cpp"
                    | "performans-cpp"
                    | "ornek-js"
                    | "ornek-py"
                    | "ornek-sql"
                    | "ornek-asm"
            )
            || !matches!(
                self.context.language.as_str(),
                "cpp" | "javascript" | "python" | "sql" | "asm8086"
            )
            || !view.scroll_top.is_finite()
            || view.scroll_top < 0.0
            || [&view.anchor, &view.head]
                .iter()
                .any(|p| p.line == 0 || p.column == 0)
        {
            return Err(StorageError::InvalidDraft);
        }
        Ok(())
    }
}

impl ProfileDb {
    pub(super) fn last_document(&self) -> Result<Option<String>> {
        Ok(self.conn.query_row(
            "SELECT last_document FROM workspace WHERE singleton=1",
            [],
            |r| r.get(0),
        )?)
    }

    // Sürüm ve içerikler aynı SQLite anlık görüntüsünden okunur.
    pub(super) fn workspace(&self) -> Result<Workspace> {
        let tx = self.conn.unchecked_transaction()?;
        let (revision, last_document) = tx.query_row(
            "SELECT revision, last_document FROM workspace WHERE singleton=1",
            [],
            |r| Ok((r.get(0)?, r.get(1)?)),
        )?;
        let mut drafts = Vec::new();
        {
            let mut stmt = tx.prepare("SELECT document_id, code, view_json FROM drafts")?;
            let mut rows = stmt.query([])?;
            while let Some(r) = rows.next()? {
                let id: String = r.get(0)?;
                // Daha yeni bir sürümün eklediği bilinmeyen belge türü atlanır ama silinmez;
                // tek bir satır bütün çalışma alanını kullanılamaz yapmasın.
                if !bilinen_kimlik(&id) {
                    continue;
                }
                let draft = Draft {
                    id,
                    code: r.get(1)?,
                    context: serde_json::from_str(&r.get::<_, String>(2)?)
                        .map_err(|_| StorageError::Corrupt)?,
                };
                draft.validate()?;
                drafts.push(draft);
            }
            let mut stmt = tx.prepare(
                "SELECT document_id, code, view_json FROM cpp_files
                 WHERE deleted_at IS NULL ORDER BY document_id",
            )?;
            let mut rows = stmt.query([])?;
            while let Some(r) = rows.next()? {
                let draft = Draft {
                    id: r.get(0)?,
                    code: Some(r.get(1)?),
                    context: serde_json::from_str(&r.get::<_, String>(2)?)
                        .map_err(|_| StorageError::Corrupt)?,
                };
                draft.validate()?;
                drafts.push(draft);
            }
        }
        tx.commit()?;
        Ok(Workspace {
            revision,
            last_document,
            drafts,
        })
    }

    pub(super) fn save_draft(&mut self, revision: i64, draft: &Draft) -> Result<i64> {
        draft.validate()?;
        if cpp_dosyasi(&draft.id) {
            return self.cpp_kaydet(revision, draft);
        }
        let view = serde_json::to_string(&draft.context).map_err(|_| StorageError::InvalidDraft)?;
        let tx = self
            .conn
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        if tx.execute(
            "UPDATE workspace SET revision=revision+1 WHERE singleton=1 AND revision=?1",
            [revision],
        )? != 1
        {
            return Err(StorageError::StaleDraft);
        }
        let lab = is_lab_file(&draft.id);
        if lab {
            let exists: bool = tx.query_row(
                "SELECT EXISTS(SELECT 1 FROM drafts WHERE document_id=?1)",
                [&draft.id],
                |r| r.get(0),
            )?;
            let count: i64 = tx.query_row(
                "SELECT COUNT(*) FROM drafts WHERE substr(document_id, 1, 4) = 'lab-'",
                [],
                |r| r.get(0),
            )?;
            if !exists && count as usize >= LAB_FILE_LIMIT {
                return Err(StorageError::LabFileLimit);
            }
        }
        tx.execute("INSERT INTO drafts (document_id,code,view_json) VALUES (?1,?2,?3)
            ON CONFLICT(document_id) DO UPDATE SET code=excluded.code, view_json=excluded.view_json",
            params![draft.id, draft.code, view])?;
        // Laboratuvar dosyaları kod editörünün son belgesini değiştirmez.
        if !lab {
            tx.execute(
                "UPDATE workspace SET last_document=?1 WHERE singleton=1",
                [&draft.id],
            )?;
        }
        tx.commit()?;
        Ok(revision + 1)
    }

    /// Laboratuvar dosyasını siler. Yalnız `lab-` kimlikleri silinebilir; örnek taslakları
    /// silinemez. Sürüm denetimi kaydetmeyle aynıdır; kayıt yoksa sürüm yine ilerler.
    pub(super) fn delete_draft(&mut self, revision: i64, id: &str) -> Result<i64> {
        if cpp_dosyasi(id) {
            return self.cpp_cope_at(revision, id);
        }
        if !is_lab_file(id) {
            return Err(StorageError::InvalidDraft);
        }
        let tx = self
            .conn
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        if tx.execute(
            "UPDATE workspace SET revision=revision+1 WHERE singleton=1 AND revision=?1",
            [revision],
        )? != 1
        {
            return Err(StorageError::StaleDraft);
        }
        tx.execute("DELETE FROM drafts WHERE document_id=?1", [id])?;
        tx.commit()?;
        Ok(revision + 1)
    }
}

fn bilinen_kimlik(id: &str) -> bool {
    is_lab_file(id)
        || matches!(
            id,
            "adim-asm"
                | "ornek-cpp"
                | "performans-cpp"
                | "ornek-js"
                | "ornek-py"
                | "ornek-sql"
                | "ornek-asm"
        )
}

/// `drafts` içinde kalmış C++ satırlarını (0.7.3C.1 adayının yazdıkları) `cpp_files`
/// tablosuna tek işlemde taşır. Aynı ad zaten varsa üzerine yazılmaz; taşınan kopya
/// `-eski`, `-eski2`… ekiyle saklanır. Sınır aşılsa da hiçbir dosya atılmaz.
/// Hata olursa işlem geri alınır ve satırlar `drafts` içinde kalır.
pub(super) fn cpp_tablosunu_hazirla(conn: &mut rusqlite::Connection) -> Result<usize> {
    let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
    tx.execute_batch(CPP_TABLE)?;
    let eski: Vec<(String, Option<String>, String)> = {
        let mut stmt = tx.prepare(
            "SELECT document_id, code, view_json FROM drafts WHERE substr(document_id, 1, 4) = 'cpp-'",
        )?;
        let rows = stmt.query_map([], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)))?;
        rows.collect::<std::result::Result<_, _>>()?
    };
    for (id, code, view) in &eski {
        let mut hedef = id.clone();
        let mut n = 1;
        while tx.query_row(
            "SELECT EXISTS(SELECT 1 FROM cpp_files WHERE document_id=?1)",
            [&hedef],
            |r| r.get::<_, bool>(0),
        )? {
            let ek = if n == 1 {
                "-eski".to_owned()
            } else {
                format!("-eski{n}")
            };
            let govde: String = id[4..].chars().take(40 - ek.chars().count()).collect();
            hedef = format!("cpp-{govde}{ek}");
            n += 1;
            if n > 999 {
                return Err(StorageError::CppFile("C++ dosyaları taşınamadı."));
            }
        }
        tx.execute(
            &format!(
                "INSERT INTO cpp_files (document_id, code, view_json, updated_at)
                 VALUES (?1, ?2, ?3, {})",
                super::registry::NOW
            ),
            params![hedef, code.clone().unwrap_or_default(), view],
        )?;
    }
    tx.execute(
        "UPDATE workspace SET last_document=NULL WHERE singleton=1 AND substr(last_document, 1, 4) = 'cpp-'",
        [],
    )?;
    tx.execute(
        "DELETE FROM drafts WHERE substr(document_id, 1, 4) = 'cpp-'",
        [],
    )?;
    tx.commit()?;
    Ok(eski.len())
}

impl ProfileDb {
    fn surumu_ilerlet(tx: &rusqlite::Transaction<'_>, revision: i64) -> Result<()> {
        if tx.execute(
            "UPDATE workspace SET revision=revision+1 WHERE singleton=1 AND revision=?1",
            [revision],
        )? != 1
        {
            return Err(StorageError::StaleDraft);
        }
        Ok(())
    }

    /// Etkin (silinmemiş) dosya adları; `haric` karşılaştırmaya katılmaz.
    fn cpp_ad_cakisiyor(
        tx: &rusqlite::Transaction<'_>,
        id: &str,
        haric: Option<&str>,
    ) -> Result<bool> {
        let mut stmt = tx.prepare("SELECT document_id FROM cpp_files WHERE deleted_at IS NULL")?;
        let adlar = stmt.query_map([], |r| r.get::<_, String>(0))?;
        for ad in adlar {
            let ad = ad?;
            if Some(ad.as_str()) != haric && ayni_ad(&ad, id) {
                return Ok(true);
            }
        }
        Ok(false)
    }

    fn cpp_durum(tx: &rusqlite::Transaction<'_>, id: &str) -> Result<Option<bool>> {
        use rusqlite::OptionalExtension;
        Ok(tx
            .query_row(
                "SELECT deleted_at IS NOT NULL FROM cpp_files WHERE document_id=?1",
                [id],
                |r| r.get::<_, bool>(0),
            )
            .optional()?)
    }

    fn cpp_kaydet(&mut self, revision: i64, draft: &Draft) -> Result<i64> {
        let code = draft.code.as_deref().unwrap_or_default();
        if code.chars().count() > CPP_CODE_LIMIT || code.contains('\0') {
            return Err(StorageError::CppFile(
                "Kod en fazla 20.000 karakter olabilir ve boş karakter içeremez; dosya kaydedilmedi.",
            ));
        }
        let view = serde_json::to_string(&draft.context).map_err(|_| StorageError::InvalidDraft)?;
        let tx = self
            .conn
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        Self::surumu_ilerlet(&tx, revision)?;
        match Self::cpp_durum(&tx, &draft.id)? {
            Some(false) => {}
            Some(true) => {
                return Err(StorageError::CppFile(
                    "Bu ad çöp kutusundaki bir dosyada kullanılıyor; dosya kaydedilmedi.",
                ));
            }
            None => {
                if Self::cpp_ad_cakisiyor(&tx, &draft.id, None)? {
                    return Err(StorageError::CppFile(
                        "Bu adla bir dosya zaten var (büyük-küçük harf farkı ayrı ad sayılmaz).",
                    ));
                }
                let count: i64 = tx.query_row(
                    "SELECT COUNT(*) FROM cpp_files WHERE deleted_at IS NULL",
                    [],
                    |r| r.get(0),
                )?;
                if count as usize >= LAB_FILE_LIMIT {
                    return Err(StorageError::CppFile(
                        "Profil başına en fazla 64 C++ dosyası saklanabilir; yeni dosya oluşturulmadı.",
                    ));
                }
            }
        }
        tx.execute(
            &format!(
                "INSERT INTO cpp_files (document_id, code, view_json, updated_at)
                 VALUES (?1, ?2, ?3, {now})
                 ON CONFLICT(document_id) DO UPDATE SET code=excluded.code,
                   view_json=excluded.view_json, updated_at={now}",
                now = super::registry::NOW
            ),
            params![draft.id, code, view],
        )?;
        tx.commit()?;
        Ok(revision + 1)
    }

    fn cpp_cope_at(&mut self, revision: i64, id: &str) -> Result<i64> {
        let tx = self
            .conn
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        Self::surumu_ilerlet(&tx, revision)?;
        if Self::cpp_durum(&tx, id)? != Some(false) {
            return Err(StorageError::CppFile("Silinecek dosya bulunamadı."));
        }
        let cop: i64 = tx.query_row(
            "SELECT COUNT(*) FROM cpp_files WHERE deleted_at IS NOT NULL",
            [],
            |r| r.get(0),
        )?;
        if cop as usize >= CPP_TRASH_LIMIT {
            return Err(StorageError::CppFile(
                "Çöp kutusu dolu (64 dosya). Önce çöp kutusundan kalıcı olarak sil.",
            ));
        }
        tx.execute(
            &format!(
                "UPDATE cpp_files SET deleted_at={} WHERE document_id=?1",
                super::registry::NOW
            ),
            [id],
        )?;
        tx.commit()?;
        Ok(revision + 1)
    }

    pub(super) fn cpp_yeniden_adlandir(
        &mut self,
        revision: i64,
        eski: &str,
        yeni: &str,
    ) -> Result<i64> {
        if !cpp_dosyasi(eski) || !cpp_dosyasi(yeni) {
            return Err(StorageError::InvalidDraft);
        }
        let tx = self
            .conn
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        Self::surumu_ilerlet(&tx, revision)?;
        if Self::cpp_durum(&tx, eski)? != Some(false) {
            return Err(StorageError::CppFile(
                "Yeniden adlandırılacak dosya bulunamadı.",
            ));
        }
        if eski != yeni {
            if Self::cpp_durum(&tx, yeni)? == Some(true) {
                return Err(StorageError::CppFile(
                    "Bu ad çöp kutusundaki bir dosyada kullanılıyor.",
                ));
            }
            if Self::cpp_ad_cakisiyor(&tx, yeni, Some(eski))? {
                return Err(StorageError::CppFile(
                    "Bu adla bir dosya zaten var (büyük-küçük harf farkı ayrı ad sayılmaz).",
                ));
            }
            tx.execute(
                &format!(
                    "UPDATE cpp_files SET document_id=?2, updated_at={} WHERE document_id=?1",
                    super::registry::NOW
                ),
                [eski, yeni],
            )?;
        }
        tx.commit()?;
        Ok(revision + 1)
    }

    /// Derlenecek dosyanın kayıtlı metni (0.7.7B). Yalnız çalışma alanı sürümü `revision` ise
    /// verilir; arayüzün gördüğünden başka bir metin derlenemez. Hiçbir şey yazmaz.
    pub(super) fn cpp_kaynak(&mut self, revision: i64, id: &str) -> Result<String> {
        use rusqlite::OptionalExtension;
        if !cpp_dosyasi(id) {
            return Err(StorageError::InvalidDraft);
        }
        // Sürüm ve metin aynı işlemde okunur; araya kayıt giremez.
        let tx = self.conn.transaction()?;
        let simdiki: i64 = tx.query_row(
            "SELECT revision FROM workspace WHERE singleton=1",
            [],
            |r| r.get(0),
        )?;
        if simdiki != revision {
            return Err(StorageError::StaleDraft);
        }
        tx.query_row(
            "SELECT code FROM cpp_files WHERE document_id=?1 AND deleted_at IS NULL",
            [id],
            |r| r.get(0),
        )
        .optional()?
        .ok_or(StorageError::CppFile("Böyle bir çalışma dosyası yok."))
    }

    pub(super) fn cpp_cop_listesi(&self) -> Result<Vec<CopDosyasi>> {
        let mut stmt = self.conn.prepare(
            "SELECT document_id, deleted_at FROM cpp_files
             WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC, document_id",
        )?;
        let rows = stmt.query_map([], |r| {
            Ok(CopDosyasi {
                id: r.get(0)?,
                deleted_at: r.get(1)?,
            })
        })?;
        Ok(rows.collect::<std::result::Result<_, _>>()?)
    }

    pub(super) fn cpp_geri_yukle(&mut self, revision: i64, id: &str) -> Result<i64> {
        let tx = self
            .conn
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        Self::surumu_ilerlet(&tx, revision)?;
        if Self::cpp_durum(&tx, id)? != Some(true) {
            return Err(StorageError::CppFile("Çöp kutusunda böyle bir dosya yok."));
        }
        if Self::cpp_ad_cakisiyor(&tx, id, None)? {
            return Err(StorageError::CppFile(
                "Aynı adla etkin bir dosya var. Önce onu yeniden adlandırın.",
            ));
        }
        let count: i64 = tx.query_row(
            "SELECT COUNT(*) FROM cpp_files WHERE deleted_at IS NULL",
            [],
            |r| r.get(0),
        )?;
        if count as usize >= LAB_FILE_LIMIT {
            return Err(StorageError::CppFile(
                "Profil başına en fazla 64 C++ dosyası saklanabilir; dosya geri yüklenmedi.",
            ));
        }
        tx.execute(
            "UPDATE cpp_files SET deleted_at=NULL WHERE document_id=?1",
            [id],
        )?;
        tx.commit()?;
        Ok(revision + 1)
    }

    pub(super) fn cpp_kalici_sil(&mut self, revision: i64, id: &str) -> Result<i64> {
        let tx = self
            .conn
            .transaction_with_behavior(TransactionBehavior::Immediate)?;
        Self::surumu_ilerlet(&tx, revision)?;
        if tx.execute(
            "DELETE FROM cpp_files WHERE document_id=?1 AND deleted_at IS NOT NULL",
            [id],
        )? != 1
        {
            return Err(StorageError::CppFile("Çöp kutusunda böyle bir dosya yok."));
        }
        tx.commit()?;
        Ok(revision + 1)
    }
}
