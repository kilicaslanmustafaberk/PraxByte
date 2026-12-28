//! Aktif profil durumu (Aşama 0.6C.2). Tauri komutları yalnız bu tipli işlevleri çağırır;
//! arayüze SQL, dosya yolu veya dosya sistemi erişimi verilmez.

use super::yedek::Yedekler;
use super::{Draft, Note, NoteAction, NoteList, Saved, SessionKey, Workspace};
use super::{ProfileDb, ProfileId, ProfileInfo, Registry, Result, StorageError};
use super::{YedekBilgisi, YedekSonucu, YedekTuru};
use serde::Serialize;
use serde_json::Value;
use std::collections::HashSet;
use std::path::PathBuf;
use std::sync::Mutex;

/// Cihaz düzeyindeki ayar; profil ayarlarına yazılmaz.
const DEVICE_KEYS: [&str; 1] = ["window"];

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProfileList {
    /// "ready": liste okundu (boş olabilir). "unreadable": kayıt açılamadı, dosyalar korunuyor.
    pub status: &'static str,
    pub profiles: Vec<ProfileInfo>,
    pub auto_open: Option<ProfileId>,
    pub active: Option<ProfileId>,
    pub message: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OpenedProfile {
    pub profile: ProfileInfo,
    pub settings: Option<Value>,
    pub session: SessionKey,
    pub last_document: Option<String>,
}

struct Inner {
    registry: Option<Registry>,
    active: Option<ProfileDb>,
    epoch: u64,
}

pub struct Profiles {
    root: Option<PathBuf>,
    /// Yedekleme ve geri yükleme sırayla yapılır. Kilit sırası: önce bu, sonra `inner`.
    backup: Mutex<()>,
    inner: Mutex<Inner>,
}

/// Profil ayar belgesinden cihaz ayarlarını çıkarır ve ayar dosyasıyla aynı kurallarla doğrular.
pub fn profile_document(doc: &Value) -> Result<Value> {
    let mut doc = doc.clone();
    if let Some(obj) = doc.as_object_mut() {
        obj.retain(|k, _| !DEVICE_KEYS.contains(&k.as_str()));
    }
    crate::settings::validate(&doc).map_err(StorageError::InvalidSettings)?;
    Ok(doc)
}

impl Profiles {
    /// Kayıt ilk kullanımda açılır; açılışı yavaşlatmaz.
    pub fn new(root: Option<PathBuf>) -> Self {
        Self {
            root,
            backup: Mutex::new(()),
            inner: Mutex::new(Inner {
                registry: None,
                active: None,
                epoch: 0,
            }),
        }
    }

    fn lock(&self) -> std::sync::MutexGuard<'_, Inner> {
        self.inner.lock().unwrap_or_else(|p| p.into_inner())
    }

    fn ensure_registry(&self, inner: &mut Inner) -> Result<()> {
        if inner.registry.is_none() {
            let root = self.root.as_deref().ok_or(StorageError::Unavailable)?;
            inner.registry = Some(Registry::open(root)?);
        }
        Ok(())
    }

    fn with_registry<T>(&self, f: impl FnOnce(&mut Inner) -> Result<T>) -> Result<T> {
        let mut inner = self.lock();
        self.ensure_registry(&mut inner)?;
        f(&mut inner)
    }

    /// Hiç profil olmaması ile listenin okunamaması ayrı durumlar olarak döner.
    pub fn list(&self) -> ProfileList {
        let mut inner = self.lock();
        let active = inner.active.as_ref().map(|d| d.id().clone());
        let read = self.ensure_registry(&mut inner).and_then(|()| {
            let reg = inner.registry.as_ref().ok_or(StorageError::Unavailable)?;
            Ok((reg.list_profiles()?, reg.auto_open()?))
        });
        match read {
            Ok((profiles, auto_open)) => ProfileList {
                status: "ready",
                profiles,
                auto_open,
                active,
                message: None,
            },
            Err(e) => ProfileList {
                status: "unreadable",
                profiles: Vec::new(),
                auto_open: None,
                active,
                message: Some(e.to_string()),
            },
        }
    }

    pub fn create(&self, name: &str, avatar: u8) -> Result<ProfileInfo> {
        self.with_registry(|inner| {
            let reg = inner.registry.as_mut().ok_or(StorageError::Unavailable)?;
            reg.create(name, avatar)
        })
    }

    /// Önceki profil kapatılır, yenisi doğrulanarak açılır. Açılamazsa hiçbir profil açık kalmaz.
    pub fn open(&self, id: &str) -> Result<OpenedProfile> {
        let id = ProfileId::parse(id)?;
        self.with_registry(|inner| {
            if let Some(old) = inner.active.take() {
                old.close()?;
            }
            let reg = inner.registry.as_mut().ok_or(StorageError::Unavailable)?;
            let db = reg.open_profile(&id)?;
            let profile = reg.profile(&id)?;
            let settings = db.load_settings()?;
            let last_document = db.last_document()?;
            inner.epoch += 1;
            let session = SessionKey {
                profile_id: id.as_str().to_owned(),
                epoch: inner.epoch,
            };
            inner.active = Some(db);
            Ok(OpenedProfile {
                profile,
                settings,
                session,
                last_document,
            })
        })
    }

    pub fn active(&self) -> Result<Option<OpenedProfile>> {
        let inner = self.lock();
        let (Some(db), Some(reg)) = (inner.active.as_ref(), inner.registry.as_ref()) else {
            return Ok(None);
        };
        Ok(Some(OpenedProfile {
            profile: reg.profile(db.id())?,
            settings: db.load_settings()?,
            session: SessionKey {
                profile_id: db.id().as_str().to_owned(),
                epoch: inner.epoch,
            },
            last_document: db.last_document()?,
        }))
    }

    // Oturumu kontrol etme ve çalışma aynı kilidin içinde. Yeniden giriş yeni bir dönem açar.
    fn with_active<T>(
        &self,
        key: &SessionKey,
        f: impl FnOnce(&mut ProfileDb) -> Result<T>,
    ) -> Result<T> {
        let mut inner = self.lock();
        let epoch = inner.epoch;
        let db = inner.active.as_mut().ok_or(StorageError::NoActiveProfile)?;
        if epoch != key.epoch || db.id().as_str() != key.profile_id {
            return Err(StorageError::StaleDraft);
        }
        f(db)
    }

    /// Profil oturum anahtarı hâlâ geçerli mi (laboratuvar oturumu açılırken).
    pub fn verify(&self, key: &SessionKey) -> Result<()> {
        self.with_active(key, |_| Ok(()))
    }

    pub fn workspace(&self, key: &SessionKey) -> Result<Workspace> {
        self.with_active(key, |db| db.workspace())
    }

    pub fn save_draft(&self, key: &SessionKey, revision: i64, draft: &Draft) -> Result<i64> {
        self.with_active(key, |db| db.save_draft(revision, draft))
    }

    pub fn delete_draft(&self, key: &SessionKey, revision: i64, id: &str) -> Result<i64> {
        self.with_active(key, |db| db.delete_draft(revision, id))
    }

    pub fn cpp_rename(&self, key: &SessionKey, revision: i64, old: &str, new: &str) -> Result<i64> {
        self.with_active(key, |db| db.cpp_yeniden_adlandir(revision, old, new))
    }

    pub fn cpp_source(&self, key: &SessionKey, revision: i64, id: &str) -> Result<String> {
        self.with_active(key, |db| db.cpp_kaynak(revision, id))
    }

    pub fn cpp_trash(&self, key: &SessionKey) -> Result<Vec<super::CopDosyasi>> {
        self.with_active(key, |db| db.cpp_cop_listesi())
    }

    pub fn cpp_restore(&self, key: &SessionKey, revision: i64, id: &str) -> Result<i64> {
        self.with_active(key, |db| db.cpp_geri_yukle(revision, id))
    }

    pub fn cpp_purge(&self, key: &SessionKey, revision: i64, id: &str) -> Result<i64> {
        self.with_active(key, |db| db.cpp_kalici_sil(revision, id))
    }

    pub fn note_list(
        &self,
        key: &SessionKey,
        trash: bool,
        query: Option<&str>,
    ) -> Result<NoteList> {
        self.with_active(key, |db| db.note_list(trash, query))
    }

    pub fn note_open(&self, key: &SessionKey, id: &str) -> Result<Note> {
        self.with_active(key, |db| db.note_open(id))
    }

    pub fn note_create(&self, key: &SessionKey, lesson: Option<&str>) -> Result<Note> {
        self.with_active(key, |db| db.note_create(lesson))
    }

    pub fn note_save(
        &self,
        key: &SessionKey,
        id: &str,
        revision: i64,
        title: &str,
        body: &str,
    ) -> Result<Saved> {
        self.with_active(key, |db| db.note_save(id, revision, title, body))
    }

    pub fn note_action(&self, key: &SessionKey, id: &str, action: &str) -> Result<()> {
        let action = NoteAction::parse(action)?;
        self.with_active(key, |db| db.note_action(id, action))
    }

    pub fn note_empty_trash(&self, key: &SessionKey) -> Result<usize> {
        self.with_active(key, |db| db.note_empty_trash())
    }

    pub fn note_cleanup(&self, key: &SessionKey, days: u32) -> Result<usize> {
        self.with_active(key, |db| db.note_cleanup(days))
    }

    pub fn lesson_progress(&self, key: &SessionKey, id: &str) -> Result<super::LessonProgress> {
        self.with_active(key, |db| db.lesson_progress(id))
    }

    pub fn lesson_mark(
        &self,
        key: &SessionKey,
        id: &str,
        p: super::LessonProgress,
    ) -> Result<super::LessonProgress> {
        self.with_active(key, |db| db.lesson_mark(id, p))
    }

    pub fn review_list(&self, key: &SessionKey, lesson: &str) -> Result<Vec<super::ReviewItem>> {
        self.with_active(key, |db| db.review_list(lesson))
    }

    #[cfg(test)]
    pub fn review_mark(
        &self,
        key: &SessionKey,
        lesson: &str,
        exercise: &str,
        seed: Option<u32>,
        generator: u32,
    ) -> Result<()> {
        self.with_active(key, |db| db.review_mark(lesson, exercise, seed, generator))
    }

    pub fn learning_state(&self, key: &SessionKey) -> Result<super::LearningState> {
        self.with_active(key, |db| db.learning_state())
    }

    pub fn exercise_attempt(
        &self,
        key: &SessionKey,
        a: &super::Attempt,
        pratik: Option<&super::PracticeSession>,
    ) -> Result<()> {
        self.with_active(key, |db| db.exercise_attempt(a, pratik))
    }

    pub fn records_load(&self, key: &SessionKey) -> Result<Vec<super::StudentRecord>> {
        self.with_active(key, |db| db.records_load())
    }

    pub fn records_save(&self, key: &SessionKey, l: &[super::StudentRecord]) -> Result<()> {
        self.with_active(key, |db| db.records_save(l))
    }

    pub fn practice_load(&self, key: &SessionKey) -> Result<Option<super::SavedPractice>> {
        self.with_active(key, |db| db.practice_load())
    }

    pub fn practice_save(
        &self,
        key: &SessionKey,
        o: Option<&super::PracticeSession>,
    ) -> Result<()> {
        self.with_active(key, |db| db.practice_save(o))
    }

    pub fn lesson_visit(
        &self,
        key: &SessionKey,
        lesson: &str,
        section: Option<&str>,
        seen: bool,
    ) -> Result<()> {
        self.with_active(key, |db| db.lesson_visit(lesson, section, seen))
    }

    pub fn lesson_bookmark(&self, key: &SessionKey, lesson: &str, on: bool) -> Result<()> {
        self.with_active(key, |db| db.lesson_bookmark(lesson, on))
    }

    pub fn project_list(&self, key: &SessionKey) -> Result<Vec<super::ProjectSummary>> {
        self.with_active(key, |db| db.project_list())
    }

    pub fn project_open(&self, key: &SessionKey, id: &str) -> Result<Option<super::ProjectWork>> {
        self.with_active(key, |db| db.project_open(id))
    }

    pub fn project_save(
        &self,
        key: &SessionKey,
        id: &str,
        content_version: u32,
        revision: i64,
        code: &str,
        recovery: Option<&str>,
    ) -> Result<super::ProjectSaved> {
        self.with_active(key, |db| {
            db.project_save(id, content_version, revision, code, recovery)
        })
    }

    pub fn project_version_create(
        &self,
        key: &SessionKey,
        id: &str,
        kind: &str,
        name: &str,
        code: &str,
    ) -> Result<super::VersionMeta> {
        self.with_active(key, |db| db.project_version_create(id, kind, name, code))
    }

    pub fn project_version_get(&self, key: &SessionKey, id: &str, version: i64) -> Result<String> {
        self.with_active(key, |db| db.project_version_get(id, version))
    }

    pub fn project_record(
        &self,
        key: &SessionKey,
        id: &str,
        last_eval: Option<&str>,
        passed: bool,
        help_level: Option<u8>,
    ) -> Result<(super::ProjectSummary, Option<super::VersionMeta>)> {
        self.with_active(key, |db| {
            db.project_record(id, last_eval, passed, help_level)
        })
    }

    fn backup_lock(&self) -> std::sync::MutexGuard<'_, ()> {
        self.backup.lock().unwrap_or_else(|p| p.into_inner())
    }

    /// Kayıtlı profilin kimliği. Kayıtta olmayan kimlik için yedek işlemi yapılmaz.
    fn known(&self, id: &str) -> Result<(PathBuf, ProfileId)> {
        let id = ProfileId::parse(id)?;
        let root = self.root.clone().ok_or(StorageError::Unavailable)?;
        self.with_registry(|inner| {
            let reg = inner.registry.as_ref().ok_or(StorageError::Unavailable)?;
            reg.profile(&id).map(|_| ())
        })?;
        Ok((root, id))
    }

    /// Yedekler, en yeni önce. Açılamayan profilin yedekleri de listelenebilir.
    pub fn backup_list(&self, id: &str) -> Result<Vec<YedekBilgisi>> {
        let (root, id) = self.known(id)?;
        let _guard = self.backup_lock();
        Yedekler::yeni(&root, &id).listele()
    }

    /// Açık profilin yedeği. Kopyalama sırasında profil kilidi tutulmaz; not ve taslak kaydı bekletilmez.
    pub fn backup_create(&self, key: &SessionKey, tur: YedekTuru) -> Result<YedekSonucu> {
        self.verify(key)?;
        let (root, id) = self.known(&key.profile_id)?;
        let _guard = self.backup_lock();
        Yedekler::yeni(&root, &id).olustur(tur)
    }

    pub fn backup_delete(&self, key: &SessionKey, name: &str) -> Result<()> {
        self.verify(key)?;
        let (root, id) = self.known(&key.profile_id)?;
        let _guard = self.backup_lock();
        Yedekler::yeni(&root, &id).sil(name)
    }

    /// Geri yükleme. Profil açıksa kapatılır ve yeni oturumla yeniden açılır; eski oturumun
    /// geç gelen kayıtları reddedilir. Başka bir profil açıkken yapılmaz.
    pub fn backup_restore(&self, id: &str, name: &str) -> Result<()> {
        let (root, id) = self.known(id)?;
        let _guard = self.backup_lock();
        let mut inner = self.lock();
        let was_active = match inner.active.as_ref() {
            Some(db) if db.id() == &id => true,
            Some(_) => {
                return Err(StorageError::Backup(
                    "Başka bir profil açıkken geri yükleme yapılamaz.".into(),
                ));
            }
            None => false,
        };
        if let Some(db) = inner.active.take() {
            db.close()?;
        }
        let y = Yedekler::yeni(&root, &id);
        let done = y.geri_yukle(name);
        let reg = inner.registry.as_mut().ok_or(StorageError::Unavailable)?;
        let (db, result) = match done {
            Err(e) => (reg.open_profile(&id).ok(), Err(e)),
            Ok(once) => match reg.open_profile(&id) {
                Ok(db) => (Some(db), Ok(())),
                Err(e) if once.is_empty() => (None, Err(e)),
                Err(e) => {
                    let back = y.ozgune_don(&once);
                    let msg = match back {
                        Ok(()) => format!("Yedek açılamadı, özgün profil yerine kondu. {e}"),
                        Err(b) => format!("Yedek açılamadı. {b}"),
                    };
                    (reg.open_profile(&id).ok(), Err(StorageError::Backup(msg)))
                }
            },
        };
        // İçerik değişmediyse oturum da aynı kalır; arayüzün kayıtları reddedilmez.
        if result.is_ok() {
            inner.epoch += 1;
        }
        if was_active {
            inner.active = db;
        }
        result
    }

    /// Kayıt okunamıyorsa hangi profilin silinmiş olduğu bilinemez; hata döner.
    fn kayitlilar(&self) -> Result<(PathBuf, HashSet<String>)> {
        let root = self.root.clone().ok_or(StorageError::Unavailable)?;
        let l = self.with_registry(|inner| {
            let reg = inner.registry.as_ref().ok_or(StorageError::Unavailable)?;
            reg.list_profiles()
        })?;
        Ok((
            root,
            l.into_iter().map(|p| p.id.as_str().to_owned()).collect(),
        ))
    }

    /// Yedeği duran silinmiş profil sayısı. Dosya içeriği okunmaz.
    pub fn deleted_count(&self) -> Result<usize> {
        let _guard = self.backup_lock();
        let (root, l) = self.kayitlilar()?;
        super::kurtar::say(&root, &l)
    }

    pub fn deleted_list(&self) -> Result<Vec<super::Silinen>> {
        let _guard = self.backup_lock();
        let (root, l) = self.kayitlilar()?;
        super::kurtar::listele(&root, &l)
    }

    /// Silinen profilin yedeğinden yeni kimlikli profil. Yalnız profil seçim ekranından yapılır.
    pub fn deleted_restore(
        &self,
        id: &str,
        name: &str,
        isim: &str,
        avatar: u8,
    ) -> Result<ProfileInfo> {
        let id = ProfileId::parse(id)?;
        let root = self.root.clone().ok_or(StorageError::Unavailable)?;
        let _guard = self.backup_lock();
        self.with_registry(|inner| {
            if inner.active.is_some() {
                return Err(StorageError::Backup(
                    "Bir profil açıkken silinen profil geri getirilemez.".into(),
                ));
            }
            let reg = inner.registry.as_mut().ok_or(StorageError::Unavailable)?;
            super::kurtar::kur(&root, reg, &id, name, isim, avatar)
        })
    }

    /// İşlem sürerken başka kayıt veya yedek araya giremez.
    pub fn yonet(&self, key: &SessionKey, islem: super::yonetim::Islem) -> Result<()> {
        let _guard = self.backup_lock();
        let mut inner = self.lock();
        let db = inner.active.as_ref().ok_or(StorageError::NoActiveProfile)?;
        if key.epoch != inner.epoch || db.id().as_str() != key.profile_id {
            return Err(StorageError::StaleDraft);
        }
        let root = self.root.as_ref().ok_or(StorageError::Unavailable)?;
        let id = db.id().clone();
        super::yonetim::uygula(root, &id, &islem)?;
        inner.epoch += 1;
        if matches!(islem, super::yonetim::Islem::Sil { .. }) {
            drop(inner.active.take());
            // Silme işlemi veritabanında tamamlandı. Yalnız boş kabuğu kaldır.
            let dizin = root.join(id.as_str());
            let _ = std::fs::remove_file(dizin.join(super::PROFILE_FILE));
            let _ = std::fs::remove_dir(dizin);
        }
        Ok(())
    }

    pub fn close_active(&self) -> Result<()> {
        match self.lock().active.take() {
            Some(db) => db.close(),
            None => Ok(()),
        }
    }

    pub fn save_settings(&self, key: &SessionKey, document: &Value) -> Result<()> {
        let doc = profile_document(document)?;
        self.with_active(key, |db| db.save_settings(&doc))
    }

    pub fn set_auto_open(&self, enabled: bool) -> Result<()> {
        self.with_registry(|inner| {
            let id = inner.active.as_ref().map(|d| d.id().clone());
            let reg = inner.registry.as_mut().ok_or(StorageError::Unavailable)?;
            match (enabled, id) {
                (true, Some(id)) => reg.set_auto_open(Some(&id)),
                (true, None) => Err(StorageError::NoActiveProfile),
                (false, _) => reg.set_auto_open(None),
            }
        })
    }
}
