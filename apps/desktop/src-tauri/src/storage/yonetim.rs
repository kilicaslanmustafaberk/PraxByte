//! Profil yönetimi. Yolları yalnız doğrulanmış aktif oturum belirler.
use super::*;
use rusqlite::{Connection, params};
use serde::Deserialize;
use serde_json::{Value, json};
use std::path::Path;

#[derive(Deserialize)]
#[serde(tag = "tur", rename_all = "lowercase", deny_unknown_fields)]
pub enum Islem {
    Duzenle { ad: String, avatar: u8 },
    Sil { onay: String, yedek: bool },
    Sifirla { kapsam: Kapsam },
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Kapsam {
    pub egitim: Option<String>,
    pub dersler: Vec<String>,
    pub projeler: Vec<String>,
    pub uygulamalar: Vec<String>,
    pub kelimeler: bool,
}

pub(super) fn uygula(root: &Path, id: &ProfileId, islem: &Islem) -> Result<()> {
    let yol = root.join(id.as_str()).join(PROFILE_FILE);
    let kayit = root.join(REGISTRY_FILE);
    for p in [yol.parent().ok_or(StorageError::InvalidId)?, &yol, &kayit] {
        use std::os::windows::fs::MetadataExt;
        if p.symlink_metadata()?.file_attributes() & 0x400 != 0 {
            return Err(StorageError::Mismatch);
        }
    }
    let mut c = db::connect(&yol, false)?;
    c.execute(
        "ATTACH DATABASE ?1 AS ortak",
        [kayit.to_str().ok_or(StorageError::InvalidId)?],
    )?;
    // İki dosyada da geri alma günlüğü olmadan ortak değişikliğe izin verme.
    for q in ["PRAGMA main.journal_mode", "PRAGMA ortak.journal_mode"] {
        let kip: String = c.query_row(q, [], |r| r.get(0))?;
        if !matches!(kip.as_str(), "delete" | "persist" | "truncate") {
            return Err(StorageError::Unavailable);
        }
    }
    let tx = c.transaction_with_behavior(rusqlite::TransactionBehavior::Immediate)?;
    let kim = id.as_str();
    let (ad,koruma):(String,String)=tx.query_row(
        "SELECT display_name,protection FROM ortak.profiles WHERE id=?1 AND id=(SELECT profile_id FROM profile_meta WHERE singleton=1)",
        [kim],|r|Ok((r.get(0)?,r.get(1)?))
    )?;
    if koruma != "none" {
        return Err(StorageError::Unavailable);
    }
    if let Islem::Sil { onay, .. } = islem {
        if onay != &ad {
            return Err(StorageError::Mismatch);
        }
    }
    if matches!(
        islem,
        Islem::Sil { yedek: true, .. } | Islem::Sifirla { .. }
    ) {
        // IMMEDIATE başka yazarı engeller. Yedek bağlantısı son geçerli kaydı okur.
        super::yedek::Yedekler::yeni(root, id).olustur(YedekTuru::Elle)?;
    }
    match islem {
        Islem::Duzenle { ad, avatar } => {
            let isim = registry::validate_name(ad)?;
            let simge = registry::validate_avatar(*avatar)?;
            tx.execute(
                "UPDATE ortak.profiles SET display_name=?1,avatar=?2 WHERE id=?3",
                params![isim, simge, kim],
            )?;
            tx.execute(
                "UPDATE profile_meta SET display_name=?1,avatar=?2 WHERE singleton=1",
                params![isim, simge],
            )?;
        }
        Islem::Sil { .. } => {
            tx.execute(
                "UPDATE ortak.registry_settings SET auto_open=NULL WHERE auto_open=?1",
                [kim],
            )?;
            tx.execute_batch("DELETE FROM workspace;DELETE FROM drafts;DELETE FROM cpp_files;
              DELETE FROM note_lessons;DELETE FROM notes;DELETE FROM project_versions;DELETE FROM project_work;
              DELETE FROM lesson_progress;DELETE FROM exercise_review;DELETE FROM exercise_history;
              DELETE FROM lesson_activity;DELETE FROM practice_session;DELETE FROM student_records;
              DELETE FROM profile_settings;DELETE FROM profile_meta;")?;
            tx.execute("DELETE FROM ortak.profiles WHERE id=?1", [kim])?;
        }
        Islem::Sifirla { kapsam } => sifirla(&tx, kapsam)?,
    }
    tx.commit()?;
    Ok(())
}

fn sifirla(c: &Connection, k: &Kapsam) -> Result<()> {
    let hepsi = k.egitim.is_none();
    if let Some(dil) = &k.egitim {
        if k.kelimeler
            || !matches!(
                dil.as_str(),
                "cpp"
                    | "c"
                    | "python"
                    | "javascript"
                    | "tsql"
                    | "git"
                    | "web"
                    | "asm8086"
                    | "elektronik"
            )
            || k.dersler.is_empty()
        {
            return Err(StorageError::InvalidLesson);
        }
    }
    let liste = |l: &[String]| Value::from(l.to_vec()).to_string();
    let ders = liste(&k.dersler);
    for sql in [
        "DELETE FROM lesson_progress WHERE ?1 OR lesson_id IN (SELECT value FROM json_each(?2))",
        "DELETE FROM exercise_review WHERE ?1 OR lesson_id IN (SELECT value FROM json_each(?2))",
        "DELETE FROM exercise_history WHERE ?1 OR lesson_id IN (SELECT value FROM json_each(?2))",
        "DELETE FROM lesson_activity WHERE bookmark=0 AND (?1 OR lesson_id IN (SELECT value FROM json_each(?2)))",
        "UPDATE lesson_activity SET last_at=NULL,section=NULL,seen=0 WHERE ?1 OR lesson_id IN (SELECT value FROM json_each(?2))",
    ] {
        c.execute(sql, params![hepsi, ders])?;
    }
    c.execute(
        "DELETE FROM practice_session WHERE ?1 OR json_extract(body,'$.secim.dil')=?2",
        params![hepsi, k.egitim],
    )?;
    c.execute("UPDATE project_work SET status='devam',help_level=0,last_eval=NULL,completed_at=NULL,
      code=CASE WHEN project_id GLOB 'tsql.proje.*' AND json_valid(code) THEN CASE WHEN json_type(code,'$.sorgular')='object' AND json_type(code,'$.denetlendi')='array'
      THEN json_set(code,'$.denetlendi',json('[]'),'$.yardim',json('{}')) ELSE code END ELSE code END
      WHERE ?1 OR project_id IN (SELECT value FROM json_each(?2))",params![hepsi,liste(&k.projeler)])?;
    let mut st = c.prepare("SELECT name,body FROM student_records WHERE format<=?1")?;
    let rows = st
        .query_map([kayit::BICIM], |r| {
            Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?))
        })?
        .collect::<rusqlite::Result<Vec<_>>>()?;
    for (ad, govde) in rows {
        let (a, b) = ad.split_once('/').unwrap_or((&ad, ""));
        if (matches!(a, "soru-kayit" | "hata-sayac" | "meslek-kayit")
            && (hepsi || k.egitim.as_deref() == Some(b)))
            || (ad == "kelime-kayit" && k.kelimeler)
        {
            c.execute("DELETE FROM student_records WHERE name=?1", [ad])?;
        } else if ad == "donanim-kayit" && hepsi {
            // Seçilen parçalar öğrencinin çalışmasıdır; yalnız bulunan arızalar ilerlemedir.
            c.execute("UPDATE student_records SET body=json_remove(body,'$.bulunan') WHERE name=?1 AND json_valid(body)", [ad])?;
        } else if a == "uygulama-kayit" && (hepsi || k.uygulamalar.iter().any(|id| id == b)) {
            let mut v: Value = serde_json::from_str(&govde).map_err(|_| StorageError::Corrupt)?;
            let m = v.as_object_mut().ok_or(StorageError::Corrupt)?;
            for alan in ["ipucu", "adim", "oz", "deneme", "cozum", "zaman"] {
                m.remove(alan);
            }
            m.insert("gecti".into(), json!(null));
            c.execute(
                "UPDATE student_records SET body=?1 WHERE name=?2",
                params![v.to_string(), ad],
            )?;
        }
    }
    Ok(())
}
