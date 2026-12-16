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

impl Draft {
    fn validate(&self) -> Result<()> {
        let view = &self.context.view;
        if !matches!(
            self.id.as_str(),
            "adim-asm"
                | "ornek-cpp"
                | "performans-cpp"
                | "ornek-js"
                | "ornek-py"
                | "ornek-sql"
                | "ornek-asm"
        ) || !matches!(
            self.context.language.as_str(),
            "cpp" | "javascript" | "python" | "sql" | "asm8086"
        ) || !view.scroll_top.is_finite()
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
                let draft = Draft {
                    id: r.get(0)?,
                    code: r.get(1)?,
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
        tx.execute("INSERT INTO drafts (document_id,code,view_json) VALUES (?1,?2,?3)
            ON CONFLICT(document_id) DO UPDATE SET code=excluded.code, view_json=excluded.view_json",
            params![draft.id, draft.code, view])?;
        tx.execute(
            "UPDATE workspace SET last_document=?1 WHERE singleton=1",
            [&draft.id],
        )?;
        tx.commit()?;
        Ok(revision + 1)
    }
}
