//! Yapay verilerle depolama testleri. Her test sistem geçici klasöründe kendi boş alanını kullanır.

use super::db::{self, Migration};
use super::pratik::IlkSonuc;
use super::registry::{PROFILE_MIGRATIONS, REGISTRY_MIGRATIONS, validate_name};
use super::session::profile_document;
use super::*;
use super::{LessonProgress, ReviewItem};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU32, Ordering};

const PREFIX: &str = "praxbyte-veri-test-";

/// Geçici test alanı. Yalnız sistem geçici klasöründe, bu önekle oluşturduğu klasörü siler.
struct TestDir(PathBuf);

impl TestDir {
    fn new(name: &str) -> Self {
        static N: AtomicU32 = AtomicU32::new(0);
        let n = N.fetch_add(1, Ordering::Relaxed);
        let path = std::env::temp_dir().join(format!("{PREFIX}{name}-{}-{n}", std::process::id()));
        let _ = fs::remove_dir_all(&path);
        Self(path)
    }

    fn root(&self) -> PathBuf {
        self.0.join("kok")
    }
}

impl Drop for TestDir {
    fn drop(&mut self) {
        let safe = self.0.starts_with(std::env::temp_dir())
            && self
                .0
                .file_name()
                .and_then(|n| n.to_str())
                .is_some_and(|n| n.starts_with(PREFIX));
        if safe {
            let _ = fs::remove_dir_all(&self.0);
        }
    }
}

fn profile_path(root: &Path, id: &ProfileId) -> PathBuf {
    root.join(id.as_str()).join(PROFILE_FILE)
}

#[test]
fn creates_registry_in_empty_missing_folder() {
    let t = TestDir::new("bos");
    let root = t.root().join("ic").join("ice");
    let reg = Registry::open(&root).unwrap();
    assert!(root.join(REGISTRY_FILE).is_file());
    assert!(reg.list_profiles().unwrap().is_empty());
    let conn = db::connect(&root.join(REGISTRY_FILE), false).unwrap();
    assert_eq!(
        db::user_version(&conn).unwrap(),
        db::latest(REGISTRY_MIGRATIONS)
    );
    let fk: i64 = conn
        .pragma_query_value(None, "foreign_keys", |r| r.get(0))
        .unwrap();
    assert_eq!(fk, 1, "yabancı anahtar denetimi açık olmalı");
}

#[test]
fn reopening_and_repeating_startup_is_idempotent() {
    let t = TestDir::new("tekrar");
    let id = {
        let mut reg = Registry::open(&t.root()).unwrap();
        let p = reg.create_profile("Deneme").unwrap();
        reg.close().unwrap();
        p.id
    };
    for _ in 0..3 {
        let mut reg = Registry::open(&t.root()).unwrap();
        let list = reg.list_profiles().unwrap();
        assert_eq!(list.len(), 1);
        assert_eq!(list[0].id, id);
        let db = reg.open_profile(&id).unwrap();
        assert_eq!(db.schema_version().unwrap(), db::latest(PROFILE_MIGRATIONS));
        db.close().unwrap();
        reg.close().unwrap();
    }
}

#[test]
fn two_profiles_have_separate_folders_and_do_not_mix() {
    let t = TestDir::new("iki");
    let mut reg = Registry::open(&t.root()).unwrap();
    let a = reg.create_profile("Ayşe").unwrap();
    let b = reg.create_profile("Bora").unwrap();
    assert_ne!(a.id, b.id);
    let (pa, pb) = (
        profile_path(&t.root(), &a.id),
        profile_path(&t.root(), &b.id),
    );
    assert!(pa.is_file() && pb.is_file());

    let db_a = reg.open_profile(&a.id).unwrap();
    assert_eq!(db_a.id(), &a.id);
    let owner: String = db_a
        .conn()
        .query_row("SELECT profile_id FROM profile_meta", [], |r| r.get(0))
        .unwrap();
    assert_eq!(owner, a.id.as_str());
    db_a.close().unwrap();

    // B'nin dosyası A'nın yerine konursa A olarak açılmaz.
    fs::copy(&pb, &pa).unwrap();
    assert_eq!(reg.open_profile(&a.id).err(), Some(StorageError::Mismatch));
    assert!(reg.open_profile(&b.id).is_ok());
}

#[test]
fn display_name_is_never_used_as_path() {
    let t = TestDir::new("ad-yol");
    let mut reg = Registry::open(&t.root()).unwrap();
    let p = reg.create_profile("..\\..\\Windows").unwrap();
    assert_eq!(p.display_name, "..\\..\\Windows");
    let entries: Vec<String> = fs::read_dir(t.root())
        .unwrap()
        .map(|e| e.unwrap().file_name().to_string_lossy().into_owned())
        .collect();
    assert!(entries.contains(&p.id.as_str().to_owned()));
    assert_eq!(
        entries.len(),
        2,
        "yalnız kayıt dosyası ve kimlik klasörü: {entries:?}"
    );
}

#[test]
fn turkish_names_round_trip_and_length_counts_characters() {
    let t = TestDir::new("turkce");
    let name = "Çağrı Işık — ğüşöç ĞÜŞÖÇ İı";
    let forty = "ğ".repeat(40);
    {
        let mut reg = Registry::open(&t.root()).unwrap();
        reg.create_profile(name).unwrap();
        reg.create_profile(&forty).unwrap();
        assert_eq!(
            reg.create_profile(&"ş".repeat(41)).err(),
            Some(StorageError::InvalidName("en çok 40 karakter olabilir"))
        );
        reg.close().unwrap();
    }
    let reg = Registry::open(&t.root()).unwrap();
    let mut names: Vec<String> = reg
        .list_profiles()
        .unwrap()
        .into_iter()
        .map(|p| p.display_name)
        .collect();
    names.sort();
    let mut want = vec![name.to_owned(), forty];
    want.sort();
    assert_eq!(names, want);
}

#[test]
fn invalid_names_and_ids_are_rejected_without_changes() {
    let t = TestDir::new("gecersiz");
    let mut reg = Registry::open(&t.root()).unwrap();
    for bad in ["", "   ", "satır\nikinci", "sekme\tvar"] {
        assert!(
            matches!(reg.create_profile(bad), Err(StorageError::InvalidName(_))),
            "{bad:?}"
        );
    }
    assert_eq!(validate_name("  Ada  ").unwrap(), "Ada");
    assert!(reg.list_profiles().unwrap().is_empty());
    for bad in [
        "../x",
        "",
        "ABCDEF0123456789ABCDEF0123456789",
        "0123456789abcdef0123456789abcde",
    ] {
        assert_eq!(
            ProfileId::parse(bad).err(),
            Some(StorageError::InvalidId),
            "{bad:?}"
        );
    }
    let unknown = ProfileId::parse("0123456789abcdef0123456789abcdef").unwrap();
    assert_eq!(
        reg.open_profile(&unknown).err(),
        Some(StorageError::NotFound)
    );
}

#[test]
fn failed_create_rolls_back_registry_and_keeps_foreign_file() {
    let t = TestDir::new("geri-al");
    let mut reg = Registry::open(&t.root()).unwrap();
    let keep = reg.create_profile("Var olan").unwrap();
    let id = ProfileId::parse("00112233445566778899aabbccddeeff").unwrap();
    let blocker = reg.root().join(id.as_str());
    fs::write(&blocker, b"ilgisiz dosya").unwrap();

    assert!(reg.create_with_id(&id, "Yeni", 0).is_err());
    assert_eq!(fs::read(&blocker).unwrap(), b"ilgisiz dosya");
    let list = reg.list_profiles().unwrap();
    assert_eq!(list.len(), 1);
    assert_eq!(list[0].id, keep.id);

    // Klasör yarı yolda oluşup dosya açılamazsa kayıt geri alınır ve yalnız o klasör silinir.
    let id2 = ProfileId::parse("ffeeddccbbaa99887766554433221100").unwrap();
    fs::remove_file(&blocker).unwrap();
    fs::create_dir_all(reg.root().join(id2.as_str())).unwrap();
    assert!(
        reg.create_with_id(&id2, "Yeni", 0).is_err(),
        "var olan klasöre yazılmaz"
    );
    assert!(
        reg.root().join(id2.as_str()).is_dir(),
        "bizim açmadığımız klasör silinmez"
    );
    assert_eq!(reg.list_profiles().unwrap().len(), 1);
}

#[test]
fn failed_migration_step_is_rolled_back() {
    let t = TestDir::new("adim");
    fs::create_dir_all(&t.0).unwrap();
    let path = t.0.join("deneme.sqlite");
    let mut conn = db::connect(&path, true).unwrap();
    let steps = [
        Migration {
            version: 1,
            sql: "CREATE TABLE a (x INTEGER) STRICT;",
        },
        Migration {
            version: 2,
            sql: "CREATE TABLE b (y INTEGER) STRICT; INSERT INTO olmayan VALUES (1);",
        },
    ];
    assert!(db::migrate(&mut conn, &steps).is_err());
    assert_eq!(db::user_version(&conn).unwrap(), 1);
    let tables: i64 = conn
        .query_row(
            "SELECT count(*) FROM sqlite_schema WHERE name IN ('a','b')",
            [],
            |r| r.get(0),
        )
        .unwrap();
    assert_eq!(tables, 1, "yalnız başarılı ilk adımın tablosu kalır");
}

#[test]
fn newer_schema_is_refused_and_left_untouched() {
    let t = TestDir::new("yeni-surum");
    let id = {
        let mut reg = Registry::open(&t.root()).unwrap();
        let p = reg.create_profile("Ada").unwrap();
        reg.close().unwrap();
        p.id
    };
    let pp = profile_path(&t.root(), &id);
    db::connect(&pp, false)
        .unwrap()
        .pragma_update(None, "user_version", 99)
        .unwrap();
    let mut reg = Registry::open(&t.root()).unwrap();
    assert_eq!(
        reg.open_profile(&id).err(),
        Some(StorageError::SchemaTooNew {
            found: 99,
            supported: db::latest(PROFILE_MIGRATIONS)
        })
    );
    reg.close().unwrap();

    let rp = t.root().join(REGISTRY_FILE);
    db::connect(&rp, false)
        .unwrap()
        .pragma_update(None, "user_version", 7)
        .unwrap();
    let before = fs::read(&rp).unwrap();
    assert!(matches!(
        Registry::open(&t.root()),
        Err(StorageError::SchemaTooNew { found: 7, .. })
    ));
    assert_eq!(fs::read(&rp).unwrap(), before);
}

#[test]
fn corrupt_files_give_safe_error_and_are_not_modified() {
    let t = TestDir::new("bozuk");
    let id = {
        let mut reg = Registry::open(&t.root()).unwrap();
        let p = reg.create_profile("Ada").unwrap();
        reg.close().unwrap();
        p.id
    };
    let garbage = "bu bir veritabanı değil ".repeat(200).into_bytes();

    let pp = profile_path(&t.root(), &id);
    fs::write(&pp, &garbage).unwrap();
    let mut reg = Registry::open(&t.root()).unwrap();
    assert_eq!(reg.open_profile(&id).err(), Some(StorageError::Corrupt));
    assert_eq!(fs::read(&pp).unwrap(), garbage);
    fs::write(&pp, b"").unwrap();
    assert_eq!(
        reg.open_profile(&id).err(),
        Some(StorageError::Corrupt),
        "boş dosya profil sayılmaz"
    );
    assert_eq!(fs::read(&pp).unwrap(), b"");
    assert_eq!(reg.list_profiles().unwrap().len(), 1);
    reg.close().unwrap();

    let rp = t.root().join(REGISTRY_FILE);
    fs::write(&rp, &garbage).unwrap();
    assert_eq!(Registry::open(&t.root()).err(), Some(StorageError::Corrupt));
    assert_eq!(fs::read(&rp).unwrap(), garbage);
    let names: Vec<_> = fs::read_dir(t.root())
        .unwrap()
        .map(|e| e.unwrap().file_name())
        .collect();
    assert_eq!(names.len(), 2, "yan dosya oluşmaz: {names:?}");
}

#[test]
fn missing_profile_file_is_not_recreated() {
    let t = TestDir::new("eksik");
    let mut reg = Registry::open(&t.root()).unwrap();
    let p = reg.create_profile("Ada").unwrap();
    let pp = profile_path(&t.root(), &p.id);
    fs::remove_file(&pp).unwrap();
    assert_eq!(reg.open_profile(&p.id).err(), Some(StorageError::NotFound));
    assert!(!pp.exists());
}

#[test]
fn unusable_root_is_an_error_not_a_panic() {
    let t = TestDir::new("kok-dosya");
    fs::create_dir_all(&t.0).unwrap();
    let file_root = t.0.join("dosya");
    fs::write(&file_root, b"x").unwrap();
    assert!(matches!(
        Registry::open(&file_root),
        Err(StorageError::Io(_))
    ));
    assert!(matches!(
        Registry::open(&file_root.join("alt")),
        Err(StorageError::Io(_))
    ));
}

#[test]
fn opening_updates_last_used_and_order() {
    let t = TestDir::new("son-kullanim");
    let mut reg = Registry::open(&t.root()).unwrap();
    let a = reg.create_profile("Ada").unwrap();
    std::thread::sleep(std::time::Duration::from_millis(5));
    let b = reg.create_profile("Bora").unwrap();
    assert_eq!(reg.list_profiles().unwrap()[0].id, b.id);
    std::thread::sleep(std::time::Duration::from_millis(5));
    reg.open_profile(&a.id).unwrap().close().unwrap();
    let list = reg.list_profiles().unwrap();
    assert_eq!(list[0].id, a.id);
    assert!(list[0].last_used_at > a.last_used_at);
    assert_eq!(list[0].created_at, a.created_at);
}

#[test]
fn migration_lists_are_sequential_from_one() {
    for steps in [REGISTRY_MIGRATIONS, PROFILE_MIGRATIONS] {
        for (i, m) in steps.iter().enumerate() {
            assert_eq!(m.version as usize, i + 1);
        }
    }
}

#[test]
fn test_dir_cleanup_removes_only_its_own_folder() {
    let path;
    {
        let t = TestDir::new("temizlik");
        let mut reg = Registry::open(&t.root()).unwrap();
        reg.create_profile("Ada").unwrap();
        reg.close().unwrap();
        path = t.0.clone();
        assert!(path.starts_with(std::env::temp_dir()));
    }
    assert!(!path.exists());
}

#[test]
fn env_override_wins_over_app_data_dir() {
    // Test aracı sınama kipini açarsa varsayılan ve işaretsiz klasör bilerek reddedilir (sinama.rs).
    if crate::sinama::etkin() {
        assert_eq!(resolve_root(Some("uygulama-verisi".into())), None);
        return;
    }
    // Ortam değişkeni süreç genelidir; yalnız bu test okur ve geri alır.
    let fallback = PathBuf::from("uygulama-verisi");
    // SAFETY: Windows ortam değişkeni işlevleri iş parçacığı güvenlidir; DIR_OVERRIDE_ENV'yi başka test kullanmaz.
    unsafe { std::env::remove_var(DIR_OVERRIDE_ENV) };
    assert_eq!(
        resolve_root(Some(fallback.clone())),
        Some(fallback.join("veri"))
    );
    unsafe { std::env::set_var(DIR_OVERRIDE_ENV, "ozel-kok") };
    assert_eq!(
        resolve_root(Some(fallback)),
        Some(PathBuf::from("ozel-kok"))
    );
    unsafe { std::env::remove_var(DIR_OVERRIDE_ENV) };
    assert_eq!(resolve_root(None), None);
}

// ---- 0.6C.2: şema 2, avatar, otomatik giriş, profil ayarları ve aktif profil ----

#[test]
fn version_one_files_are_upgraded_without_losing_profiles() {
    let t = TestDir::new("v1-v2");
    let root = t.root();
    fs::create_dir_all(&root).unwrap();
    let id = ProfileId::parse("0123456789abcdef0123456789abcdef").unwrap();
    {
        let mut reg = db::connect(&root.join(REGISTRY_FILE), true).unwrap();
        db::migrate(&mut reg, &REGISTRY_MIGRATIONS[..1]).unwrap();
        reg.execute(
            "INSERT INTO profiles VALUES (?1, 'Eski Ayşe', 'a', 'a', 1, 'none')",
            [id.as_str()],
        )
        .unwrap();
        fs::create_dir(root.join(id.as_str())).unwrap();
        let mut p = db::connect(&profile_path(&root, &id), true).unwrap();
        db::migrate(&mut p, &PROFILE_MIGRATIONS[..1]).unwrap();
        p.execute(
            "INSERT INTO profile_meta VALUES (1, ?1, 'a')",
            [id.as_str()],
        )
        .unwrap();
    }
    let mut reg = Registry::open(&root).unwrap();
    let list = reg.list_profiles().unwrap();
    assert_eq!(
        (list.len(), list[0].display_name.as_str(), list[0].avatar),
        (1, "Eski Ayşe", 0)
    );
    let pdb = reg.open_profile(&id).unwrap();
    assert_eq!(
        pdb.schema_version().unwrap(),
        db::latest(PROFILE_MIGRATIONS)
    );
    let copy: String = pdb
        .conn()
        .query_row("SELECT display_name FROM profile_meta", [], |r| r.get(0))
        .unwrap();
    assert_eq!(copy, "Eski Ayşe", "kurtarma için ad kopyası yazılır");
    assert_eq!(
        reg.profile(&id).unwrap().schema_version,
        db::latest(PROFILE_MIGRATIONS)
    );
}

#[test]
fn avatar_is_stored_and_validated() {
    let t = TestDir::new("avatar");
    let mut reg = Registry::open(&t.root()).unwrap();
    assert_eq!(reg.create("Ada", 7).unwrap().avatar, 7);
    assert_eq!(
        reg.create("Bora", AVATAR_COUNT).err(),
        Some(StorageError::InvalidAvatar)
    );
    assert_eq!(reg.list_profiles().unwrap().len(), 1);
}

#[test]
fn auto_open_only_with_single_profile_and_cleared_by_second() {
    let t = TestDir::new("oto");
    let mut reg = Registry::open(&t.root()).unwrap();
    let a = reg.create("Ada", 1).unwrap();
    reg.set_auto_open(Some(&a.id)).unwrap();
    assert_eq!(reg.auto_open().unwrap(), Some(a.id.clone()));
    let b = reg.create("Bora", 2).unwrap();
    assert_eq!(reg.auto_open().unwrap(), None);
    assert_eq!(
        reg.set_auto_open(Some(&b.id)).err(),
        Some(StorageError::AutoOpenNeedsSingleProfile)
    );
}

#[test]
fn session_keeps_profile_settings_separate_and_strips_device_settings() {
    let t = TestDir::new("oturum");
    let s = Profiles::new(Some(t.root()));
    let empty = s.list();
    assert_eq!((empty.status, empty.profiles.len()), ("ready", 0));
    let a = s.create("Ayşe", 0).unwrap();
    let b = s.create("Ayşe", 3).unwrap();
    assert_ne!(a.id, b.id, "aynı ad iki ayrı kimlik");

    assert_eq!(
        s.save_settings(
            &SessionKey {
                profile_id: a.id.as_str().into(),
                epoch: 0
            },
            &serde_json::json!({"version":1})
        )
        .err(),
        Some(StorageError::NoActiveProfile)
    );
    let key = s.open(a.id.as_str()).unwrap().session;
    let doc = serde_json::json!({"version":1,"window":{"startMode":"normal"},"editor":{"kind":"monaco","fontSize":20}});
    s.save_settings(&key, &doc).unwrap();
    let got = s.active().unwrap().unwrap().settings.unwrap();
    assert!(got.get("window").is_none(), "cihaz ayarı profile yazılmaz");
    assert_eq!(got["editor"]["kind"], "monaco");

    let opened_b = s.open(b.id.as_str()).unwrap();
    assert_eq!(s.save_settings(&key, &doc), Err(StorageError::StaleDraft));
    assert_eq!(opened_b.settings, None, "B, A'nın ayarlarını görmez");
    assert_eq!(s.list().active, Some(b.id.clone()));
    assert!(
        s.save_settings(
            &opened_b.session,
            &serde_json::json!({"version":1,"bilinmeyen":1})
        )
        .is_err()
    );
    s.close_active().unwrap();
    assert!(s.active().unwrap().is_none());

    // Kapatıp yeniden açma: yeni oturum aynı verileri okur.
    drop(s);
    let s2 = Profiles::new(Some(t.root()));
    assert_eq!(s2.list().profiles.len(), 2);
    let again = s2.open(a.id.as_str()).unwrap();
    assert_eq!(again.settings.unwrap()["editor"]["fontSize"], 20);
    assert_eq!(again.profile.display_name, "Ayşe");
}

#[test]
fn unreadable_registry_is_reported_and_not_replaced() {
    let t = TestDir::new("okunamaz");
    let root = t.root();
    fs::create_dir_all(&root).unwrap();
    let garbage = b"bozuk kayit dosyasi ".repeat(100);
    fs::write(root.join(REGISTRY_FILE), &garbage).unwrap();
    let s = Profiles::new(Some(root.clone()));
    let list = s.list();
    assert_eq!(list.status, "unreadable");
    assert!(list.message.is_some());
    assert_eq!(s.create("Ada", 0).err(), Some(StorageError::Corrupt));
    assert_eq!(fs::read(root.join(REGISTRY_FILE)).unwrap(), garbage);
    assert_eq!(Profiles::new(None).list().status, "unreadable");
    assert_eq!(s.open("../../x").err(), Some(StorageError::InvalidId));
}

#[test]
fn profile_document_rejects_oversized_or_unknown_content() {
    assert!(profile_document(&serde_json::json!({"version":1,"layout":{}})).is_ok());
    assert!(profile_document(&serde_json::json!({"version":2})).is_err());
    let big = "x".repeat(40 * 1024);
    assert!(profile_document(&serde_json::json!({"version":1,"editor":{"k":big}})).is_err());
}

fn sample_draft(code: Option<&str>) -> Draft {
    serde_json::from_value(serde_json::json!({
        "id":"ornek-cpp","code":code,"context":{"language":"cpp","step":0,
        "view":{"anchor":{"line":1,"column":1},"head":{"line":1,"column":2},"scrollTop":12.5}}
    }))
    .unwrap()
}

#[test]
fn drafts_survive_reopen_and_reject_old_sessions_and_outdated_writes() {
    let dir = TestDir::new("taslak");
    let s = Profiles::new(Some(dir.root()));
    let a = s.create("Bir", 0).unwrap();
    let b = s.create("İki", 1).unwrap();
    let first = s.open(a.id.as_str()).unwrap().session;
    let text = "\tİğne  \r\nçğıöşü\r\n";
    let d = sample_draft(Some(text));
    assert_eq!(s.save_draft(&first, 0, &d), Ok(1));
    assert_eq!(
        s.save_draft(&first, 0, &sample_draft(None)),
        Err(StorageError::StaleDraft)
    );
    let other = s.open(b.id.as_str()).unwrap().session;
    assert!(s.workspace(&first).is_err());
    assert!(s.workspace(&other).unwrap().drafts.is_empty());
    assert_eq!(s.save_draft(&first, 0, &d), Err(StorageError::StaleDraft));
    s.save_draft(&other, 0, &sample_draft(Some(""))).unwrap();
    s.close_active().unwrap();
    assert!(s.save_draft(&other, 1, &d).is_err());
    let current = s.open(a.id.as_str()).unwrap().session;
    assert_eq!(s.save_draft(&first, 1, &d), Err(StorageError::StaleDraft));
    assert_eq!(
        s.workspace(&current).unwrap().drafts[0].code.as_deref(),
        Some(text)
    );
    let mut second = sample_draft(Some("diğer"));
    second.id = "ornek-js".into();
    s.save_draft(&current, 1, &second).unwrap();
    drop(s);
    let fresh = Profiles::new(Some(dir.root()));
    let reopened = fresh.open(a.id.as_str()).unwrap();
    assert_eq!(reopened.last_document.as_deref(), Some("ornek-js"));
    assert_eq!(fresh.workspace(&reopened.session).unwrap().drafts.len(), 2);
    fresh
        .save_draft(&reopened.session, 2, &sample_draft(None))
        .unwrap();
    assert!(fresh.save_draft(&reopened.session, 2, &d).is_err());
    assert!(
        fresh
            .workspace(&reopened.session)
            .unwrap()
            .drafts
            .iter()
            .any(|d| d.id == "ornek-cpp" && d.code.is_none())
    );
    let key = fresh.open(b.id.as_str()).unwrap().session;
    assert_eq!(
        fresh.workspace(&key).unwrap().drafts[0].code.as_deref(),
        Some("")
    );
}

#[test]
fn version_two_settings_survive_upgrade_and_failed_save_rolls_back() {
    let t = TestDir::new("v2-v3");
    let root = t.root();
    let mut reg = Registry::open(&root).unwrap();
    let a = reg.create("Deneme", 3).unwrap();
    let path = profile_path(&root, &a.id);
    let mut conn = db::connect(&path, false).unwrap();
    conn.execute_batch(
        "DROP TABLE project_versions; DROP TABLE project_work; DROP TABLE exercise_review; DROP TABLE lesson_progress; DROP TABLE workspace; DROP TABLE notes; DROP TABLE drafts; PRAGMA user_version=2;",
    )
    .unwrap();
    let doc = serde_json::json!({"version":1,"editor":{"fontSize":18}});
    conn.execute(
        "INSERT INTO profile_settings VALUES(1,?1,'a')",
        [doc.to_string()],
    )
    .unwrap();
    db::migrate(&mut conn, PROFILE_MIGRATIONS).unwrap();
    drop(conn);
    let mut profile = reg.open_profile(&a.id).unwrap();
    assert_eq!(profile.load_settings().unwrap(), Some(doc));
    assert_eq!(reg.profile(&a.id).unwrap().avatar, 3);
    let d = sample_draft(Some("ilk"));
    profile.save_draft(0, &d).unwrap();
    profile.conn().execute_batch("CREATE TEMP TRIGGER fail BEFORE UPDATE ON drafts BEGIN SELECT RAISE(ABORT,'test'); END;").unwrap();
    assert!(profile.save_draft(1, &sample_draft(None)).is_err());
    let state = profile.workspace().unwrap();
    assert_eq!(state.revision, 1);
    assert_eq!(state.drafts[0].code.as_deref(), Some("ilk"));
    profile.conn().execute_batch("DROP TRIGGER fail").unwrap();
    assert_eq!(profile.save_draft(1, &sample_draft(None)), Ok(2));
}

// --- 0.6C.4 notlar -----------------------------------------------------------

#[test]
fn version_three_profile_upgrades_to_four_keeping_drafts_and_settings() {
    let t = TestDir::new("not-gocu");
    let path = t.root().join("v3.sqlite");
    fs::create_dir_all(t.root()).unwrap();
    {
        let mut c = db::connect(&path, true).unwrap();
        db::migrate(&mut c, &PROFILE_MIGRATIONS[..3]).unwrap();
        c.execute_batch(
            "INSERT INTO profile_settings VALUES (1, '{\"version\":1}', 'x');
             INSERT INTO drafts VALUES ('ornek-py', 'print(\"çığ\")', '{}');
             UPDATE workspace SET revision=7, last_document='ornek-py';",
        )
        .unwrap();
    }
    let mut c = db::connect(&path, false).unwrap();
    assert_eq!(
        db::migrate(&mut c, PROFILE_MIGRATIONS).unwrap(),
        db::latest(PROFILE_MIGRATIONS)
    );
    let (code, rev, last): (String, i64, String) = c
        .query_row(
            "SELECT d.code, w.revision, w.last_document FROM drafts d, workspace w",
            [],
            |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)),
        )
        .unwrap();
    assert_eq!(
        (code.as_str(), rev, last.as_str()),
        ("print(\"çığ\")", 7, "ornek-py")
    );
    let doc: String = c
        .query_row("SELECT document FROM profile_settings", [], |r| r.get(0))
        .unwrap();
    assert_eq!(doc, "{\"version\":1}");
    let n: i64 = c
        .query_row("SELECT count(*) FROM notes", [], |r| r.get(0))
        .unwrap();
    assert_eq!(n, 0, "örnek not eklenmez");
}

fn note_session(t: &TestDir) -> (Profiles, SessionKey, SessionKey) {
    let s = Profiles::new(Some(t.root()));
    let a = s.create("Ayşe", 0).unwrap();
    let b = s.create("Burak", 1).unwrap();
    let kb = s.open(b.id.as_str()).unwrap().session;
    let ka = s.open(a.id.as_str()).unwrap().session;
    (s, ka, kb)
}

#[test]
fn notes_round_trip_turkish_search_and_stale_revision() {
    let t = TestDir::new("not-temel");
    let (s, k, _) = note_session(&t);
    assert!(s.note_list(&k, false, None).unwrap().notes.is_empty());
    let n = s.note_create(&k, None).unwrap();
    assert_eq!(
        (n.title.as_str(), n.revision, n.format.as_str()),
        ("", 0, "text")
    );
    let body = "IĞDIR ılık ışık\nİstanbul".repeat(2000);
    let saved = s.note_save(&k, &n.id, 0, "Çalışma notu", &body).unwrap();
    assert_eq!(saved.revision, 1);
    // Eski sürümle gelen yanıt yeni içeriği ezemez.
    assert_eq!(
        s.note_save(&k, &n.id, 0, "eski", "eski").err(),
        Some(StorageError::StaleNote)
    );
    let got = s.note_open(&k, &n.id).unwrap();
    assert_eq!(
        (got.title.as_str(), got.body.as_str()),
        ("Çalışma notu", body.as_str())
    );
    for q in ["ığdır", "ILIK", "istanbul", "İSTANBUL", "çalışma"] {
        assert_eq!(
            s.note_list(&k, false, Some(q)).unwrap().notes.len(),
            1,
            "{q}"
        );
    }
    // Türkçe kural: büyük I küçük ı'dır; "idir" ile "IĞDIR" eşleşmez.
    assert!(
        s.note_list(&k, false, Some("iğdir"))
            .unwrap()
            .notes
            .is_empty()
    );
    let list = s.note_list(&k, false, None).unwrap();
    assert_eq!(list.last_note.as_deref(), Some(n.id.as_str()));
    // Çok uzun başlık, denetim karakteri ve geçersiz kimlik reddedilir.
    let long = "a".repeat(notes::MAX_TITLE_CHARS + 1);
    for (id, title) in [
        (n.id.as_str(), long.as_str()),
        (n.id.as_str(), "a\tb"),
        ("../x", "a"),
    ] {
        assert_eq!(
            s.note_save(&k, id, 1, title, "").err(),
            Some(StorageError::InvalidNote)
        );
    }
}

#[test]
fn notes_are_profile_scoped_and_old_session_is_refused() {
    let t = TestDir::new("not-profil");
    let (s, ka, kb) = note_session(&t);
    let n = s.note_create(&ka, None).unwrap();
    s.note_save(&ka, &n.id, 0, "Ayşe'nin notu", "gizli değil")
        .unwrap();
    // B'nin eski oturum anahtarı geçersiz (A sonradan açıldı).
    assert_eq!(
        s.note_list(&kb, false, None).err(),
        Some(StorageError::StaleDraft)
    );
    let kb2 = s.open(&kb.profile_id).unwrap().session;
    assert!(s.note_list(&kb2, false, None).unwrap().notes.is_empty());
    assert_eq!(
        s.note_open(&kb2, &n.id).err(),
        Some(StorageError::NoteNotFound)
    );
    // A'nın eski anahtarı artık hiçbir işlem yapamaz.
    assert_eq!(
        s.note_save(&ka, &n.id, 1, "x", "y").err(),
        Some(StorageError::StaleDraft)
    );
    s.close_active().unwrap();
    assert_eq!(
        s.note_list(&kb2, false, None).err(),
        Some(StorageError::NoActiveProfile)
    );
}

#[test]
fn trash_restore_purge_and_cleanup() {
    let t = TestDir::new("not-cop");
    let (s, k, _) = note_session(&t);
    let a = s.note_create(&k, None).unwrap();
    let b = s.note_create(&k, None).unwrap();
    s.note_open(&k, &a.id).unwrap();
    // Kalıcı silme yalnız çöpteki notta.
    assert_eq!(
        s.note_action(&k, &a.id, "purge").err(),
        Some(StorageError::NoteNotFound)
    );
    s.note_action(&k, &a.id, "trash").unwrap();
    let list = s.note_list(&k, false, None).unwrap();
    assert_eq!(list.notes.len(), 1);
    assert_eq!(list.last_note, None, "çöpe giden son not unutulur");
    assert_eq!(
        s.note_save(&k, &a.id, 0, "x", "").err(),
        Some(StorageError::StaleNote)
    );
    assert_eq!(s.note_list(&k, true, None).unwrap().notes.len(), 1);
    s.note_action(&k, &a.id, "restore").unwrap();
    assert!(s.note_list(&k, true, None).unwrap().notes.is_empty());
    s.note_action(&k, &a.id, "trash").unwrap();
    s.note_action(&k, &b.id, "trash").unwrap();
    // Yeni silinen not 30 günlük temizlikte kalır.
    assert_eq!(s.note_cleanup(&k, 30).unwrap(), 0);
    assert_eq!(s.note_cleanup(&k, 7).err(), Some(StorageError::InvalidNote));
    s.note_action(&k, &a.id, "purge").unwrap();
    assert_eq!(s.note_empty_trash(&k).unwrap(), 1);
    assert!(s.note_list(&k, true, None).unwrap().notes.is_empty());
    assert_eq!(
        s.note_action(&k, &a.id, "sil").err(),
        Some(StorageError::InvalidNote)
    );
}

#[test]
fn lesson_progress_is_profile_scoped_and_validated() {
    let t = TestDir::new("ders-ilerleme");
    let (s, ka, kb) = note_session(&t);
    let id = "asm8086.01-mov";
    assert_eq!(
        s.lesson_progress(&ka, id).unwrap(),
        LessonProgress::default()
    );
    let done = LessonProgress {
        completed: true,
        review: true,
    };
    assert_eq!(s.lesson_mark(&ka, id, done).unwrap(), done);
    let one = LessonProgress {
        completed: true,
        review: false,
    };
    assert_eq!(s.lesson_mark(&ka, id, one).unwrap(), one);
    assert_eq!(
        s.lesson_mark(&ka, "Kötü kimlik", one).err(),
        Some(StorageError::InvalidLesson)
    );
    assert_eq!(
        s.lesson_progress(&kb, id).err(),
        Some(StorageError::StaleDraft)
    );
    let kb2 = s.open(&kb.profile_id).unwrap().session;
    assert_eq!(
        s.lesson_progress(&kb2, id).unwrap(),
        LessonProgress::default()
    );
    let ka2 = s.open(&ka.profile_id).unwrap().session;
    assert_eq!(s.lesson_progress(&ka2, id).unwrap(), one);
}

#[test]
fn wrong_example_is_kept_per_profile_and_cleared() {
    let t = TestDir::new("yanlis-ornek");
    let (s, ka, kb) = note_session(&t);
    let l = "asm8086.01-mov";
    s.review_mark(&ka, l, "orta-tahmin", Some(123_456), 1)
        .unwrap();
    s.review_mark(&ka, l, "orta-tahmin", Some(42), 1).unwrap();
    s.review_mark(&ka, l, "kolay-hedef-kaynak", Some(u32::MAX), 1)
        .unwrap();
    let want = vec![
        ReviewItem {
            exercise_id: "kolay-hedef-kaynak".into(),
            seed: u32::MAX,
            generator: 1,
        },
        ReviewItem {
            exercise_id: "orta-tahmin".into(),
            seed: 42,
            generator: 1,
        },
    ];
    assert_eq!(s.review_list(&ka, l).unwrap(), want);
    assert_eq!(
        s.review_mark(&ka, l, "Kötü", Some(1), 1).err(),
        Some(StorageError::InvalidLesson)
    );
    assert_eq!(
        s.review_mark(&ka, l, "orta-tahmin", Some(1), 0).err(),
        Some(StorageError::InvalidLesson)
    );
    assert_eq!(s.review_list(&kb, l).err(), Some(StorageError::StaleDraft));
    let kb2 = s.open(&kb.profile_id).unwrap().session;
    assert!(s.review_list(&kb2, l).unwrap().is_empty());
    let ka2 = s.open(&ka.profile_id).unwrap().session;
    s.review_mark(&ka2, l, "orta-tahmin", None, 1).unwrap();
    assert_eq!(s.review_list(&ka2, l).unwrap(), want[..1].to_vec());
}

// --- 0.6C.11 projeler (K41) -------------------------------------------------

const OTOPARK: &str = "asm8086.proje.otopark";

#[test]
fn project_work_saves_per_profile_and_refuses_stale_revision() {
    let t = TestDir::new("proje-temel");
    let (s, ka, kb) = note_session(&t);
    assert!(s.project_list(&ka).unwrap().is_empty());
    assert_eq!(s.project_open(&ka, OTOPARK).unwrap(), None);
    // Başlamamış projede beklenen sürüm 0'dır.
    assert_eq!(
        s.project_save(&ka, OTOPARK, 1, 5, "MOV AX, 1", None).err(),
        Some(StorageError::StaleProject)
    );
    let a1 = s
        .project_save(&ka, OTOPARK, 1, 0, "MOV AX, 1", None)
        .unwrap();
    assert_eq!(a1.revision, 1);
    let a2 = s
        .project_save(&ka, OTOPARK, 1, 1, "MOV AX, 2 ; ğüşiöç", None)
        .unwrap();
    assert_eq!(a2.revision, 2);
    // Eski yanıt (sürüm 1) yeni kodu ezemez.
    assert_eq!(
        s.project_save(&ka, OTOPARK, 1, 1, "eski", None).err(),
        Some(StorageError::StaleProject)
    );
    let w = s.project_open(&ka, OTOPARK).unwrap().unwrap();
    assert_eq!(w.code.as_deref(), Some("MOV AX, 2 ; ğüşiöç"));
    assert_eq!(w.summary.status, "devam");
    assert!(w.versions.is_empty());
    // Başka profilin oturum anahtarı ve verisi karışmaz.
    assert_eq!(
        s.project_open(&kb, OTOPARK).err(),
        Some(StorageError::StaleDraft)
    );
    let kb2 = s.open(&kb.profile_id).unwrap().session;
    assert_eq!(s.project_open(&kb2, OTOPARK).unwrap(), None);
    assert!(s.project_list(&kb2).unwrap().is_empty());
    let ka2 = s.open(&ka.profile_id).unwrap().session;
    assert_eq!(s.project_list(&ka2).unwrap().len(), 1);
}

#[test]
fn project_restore_keeps_current_code_as_recovery_version() {
    let t = TestDir::new("proje-kurtarma");
    let (s, k, _) = note_session(&t);
    s.project_save(&k, OTOPARK, 1, 0, "ilk", None).unwrap();
    let v = s
        .project_version_create(&k, OTOPARK, "elle", "  Çalışan sürüm  ", "ilk")
        .unwrap();
    assert_eq!(v.name, "Çalışan sürüm");
    assert_eq!(v.kind, "elle");
    s.project_save(&k, OTOPARK, 1, 1, "yeni çalışma", None)
        .unwrap();
    // Geri dönüş: mevcut kod aynı işlemde kurtarma sürümü olur.
    let old = s.project_version_get(&k, OTOPARK, v.id).unwrap();
    let r = s
        .project_save(&k, OTOPARK, 1, 2, &old, Some("Geri dönmeden önce"))
        .unwrap();
    let rec = r.recovery.unwrap();
    assert_eq!(rec.kind, "kurtarma");
    assert_eq!(
        s.project_version_get(&k, OTOPARK, rec.id).unwrap(),
        "yeni çalışma"
    );
    let w = s.project_open(&k, OTOPARK).unwrap().unwrap();
    assert_eq!(w.code.as_deref(), Some("ilk"));
    assert_eq!(w.versions.len(), 2);
    assert_eq!(w.versions[0].id, rec.id);
    // Kod aynıysa gereksiz kurtarma sürümü oluşmaz.
    let same = s
        .project_save(
            &k,
            OTOPARK,
            1,
            w.revision,
            "ilk",
            Some("Geri dönmeden önce"),
        )
        .unwrap();
    assert_eq!(same.recovery, None);
    // Başka projenin sürümü bu projeden okunamaz.
    assert_eq!(
        s.project_version_get(&k, "asm8086.proje.depo-sayim", v.id)
            .err(),
        Some(StorageError::ProjectNotFound)
    );
}

#[test]
fn project_record_completion_help_and_limits() {
    let t = TestDir::new("proje-durum");
    let (s, k, _) = note_session(&t);
    assert_eq!(
        s.project_record(&k, OTOPARK, None, false, Some(2)).err(),
        Some(StorageError::ProjectNotFound)
    );
    s.project_save(&k, OTOPARK, 1, 0, "kod", None).unwrap();
    let (h, _) = s.project_record(&k, OTOPARK, None, false, Some(3)).unwrap();
    assert_eq!(h.help_level, 3);
    // Yardım düzeyi yalnız artar.
    let (h, _) = s.project_record(&k, OTOPARK, None, false, Some(1)).unwrap();
    assert_eq!(h.help_level, 3);
    let (done, _) = s
        .project_record(
            &k,
            OTOPARK,
            Some(r#"{"revision":1,"gecen":8,"toplam":8}"#),
            true,
            None,
        )
        .unwrap();
    assert_eq!(done.status, "tamam");
    let first = done.completed_at.clone().unwrap();
    // Sonraki başarısız değerlendirme tamamlanmayı geri almaz.
    let (again, _) = s
        .project_record(
            &k,
            OTOPARK,
            Some(r#"{"revision":1,"gecen":3,"toplam":8}"#),
            false,
            None,
        )
        .unwrap();
    assert_eq!(again.status, "tamam");
    assert_eq!(again.completed_at.unwrap(), first);
    let w = s.project_open(&k, OTOPARK).unwrap().unwrap();
    assert_eq!(
        w.last_eval.as_deref(),
        Some(r#"{"revision":1,"gecen":3,"toplam":8}"#)
    );
    for bad in [Some("{bozuk"), Some(&*"x".repeat(20_000))] {
        assert_eq!(
            s.project_record(&k, OTOPARK, bad, false, None).err(),
            Some(StorageError::InvalidProject)
        );
    }
    assert_eq!(
        s.project_record(&k, OTOPARK, None, false, Some(8)).err(),
        Some(StorageError::InvalidProject)
    );
    let long = "a".repeat(20_001);
    assert_eq!(
        s.project_save(&k, OTOPARK, 1, w.revision, &long, None)
            .err(),
        Some(StorageError::InvalidProject)
    );
    // 20 000 karakter sınırı bayt değil karakter sayar.
    let tr = "ş".repeat(20_000);
    assert!(
        s.project_save(&k, OTOPARK, 1, w.revision, &tr, None)
            .is_ok()
    );
    let edited = s.project_open(&k, OTOPARK).unwrap().unwrap();
    assert!(edited.last_eval.is_none());
    assert_eq!(
        s.project_record(&k, OTOPARK, Some(r#"{"revision":1}"#), true, None)
            .err(),
        Some(StorageError::StaleProject)
    );
    assert_eq!(edited.summary.status, "tamam");
    for (id, kind, name) in [
        ("Kötü", "elle", "a"),
        (OTOPARK, "kurtarma", "a"),
        (OTOPARK, "elle", ""),
        (OTOPARK, "elle", &*"ş".repeat(81)),
    ] {
        assert_eq!(
            s.project_version_create(&k, id, kind, name, "kod").err(),
            Some(StorageError::InvalidProject),
            "{id} {kind} {name}"
        );
    }
    for i in 0..projects::MANUAL_MAX {
        s.project_version_create(&k, OTOPARK, "elle", &format!("s{i}"), "kod")
            .unwrap();
    }
    assert_eq!(
        s.project_version_create(&k, OTOPARK, "elle", "fazla", "kod")
            .err(),
        Some(StorageError::VersionLimit)
    );
    for i in 0..15 {
        let next = s
            .project_save(&k, OTOPARK, 1, edited.revision + i, &format!("b{i}"), None)
            .unwrap();
        let summary = format!(r#"{{"revision":{}}}"#, next.revision);
        s.project_record(&k, OTOPARK, Some(&summary), true, None)
            .unwrap();
    }
    let w = s.project_open(&k, OTOPARK).unwrap().unwrap();
    let passed: Vec<_> = w.versions.iter().filter(|v| v.kind == "basarili").collect();
    assert_eq!(passed.len() as i64, projects::PASSED_KEEP);
    assert_eq!(
        s.project_version_get(&k, OTOPARK, passed[0].id).unwrap(),
        "b14"
    );
}

#[test]
fn version_six_profile_upgrades_to_seven_keeping_lessons() {
    let t = TestDir::new("proje-gocu");
    let path = t.root().join("v6.sqlite");
    fs::create_dir_all(t.root()).unwrap();
    {
        let mut c = db::connect(&path, true).unwrap();
        db::migrate(&mut c, &PROFILE_MIGRATIONS[..6]).unwrap();
        c.execute(
            "INSERT INTO lesson_progress VALUES ('asm8086.01-mov', 1, 0, '2026-12-01T00:00:00Z')",
            [],
        )
        .unwrap();
    }
    let mut c = db::connect(&path, false).unwrap();
    assert_eq!(db::migrate(&mut c, PROFILE_MIGRATIONS).unwrap(), 7);
    let n: i64 = c
        .query_row("SELECT count(*) FROM lesson_progress", [], |r| r.get(0))
        .unwrap();
    assert_eq!(n, 1);
    let tables: i64 = c
        .query_row(
            "SELECT count(*) FROM sqlite_schema WHERE name IN ('project_work','project_versions')",
            [],
            |r| r.get(0),
        )
        .unwrap();
    assert_eq!(tables, 2);
}

#[test]
fn project_concurrent_writes_and_reopened_session() {
    let t = TestDir::new("proje-eszamanli");
    let (s, key, other) = note_session(&t);
    s.project_save(&key, OTOPARK, 1, 0, "ilk", None).unwrap();
    let start = std::sync::Barrier::new(2);
    let save = |code| {
        start.wait();
        s.project_save(&key, OTOPARK, 1, 1, code, None)
            .map(|r| r.revision)
    };
    let winner = std::thread::scope(|scope| {
        let a = scope.spawn(|| save("A"));
        let b = save("B");
        match (a.join().unwrap(), b) {
            (Ok(2), Err(StorageError::StaleProject)) => "A",
            (Err(StorageError::StaleProject), Ok(2)) => "B",
            _ => panic!("Tek yazım kabul edilmeliydi"),
        }
    });
    s.open(&other.profile_id).unwrap();
    let reopened = s.open(&key.profile_id).unwrap().session;
    assert_eq!(
        s.project_save(&key, OTOPARK, 1, 2, "geç", None).err(),
        Some(StorageError::StaleDraft)
    );
    let w = s.project_open(&reopened, OTOPARK).unwrap().unwrap();
    assert_eq!(w.code.as_deref(), Some(winner));
    assert_eq!(w.revision, 2);
}

#[test]
fn project_success_is_atomic_and_survives_reopen() {
    let t = TestDir::new("proje-atomik");
    let (s, key, _) = note_session(&t);
    let db = db::connect(&t.root().join(&key.profile_id).join(PROFILE_FILE), false).unwrap();
    s.project_save(&key, OTOPARK, 1, 0, "ilk", None).unwrap();
    let previous = r#"{"revision":1,"gecen":3}"#;
    let success = r#"{"revision":1,"gecen":20}"#;
    s.project_record(&key, OTOPARK, Some(previous), false, None)
        .unwrap();
    let read = || s.project_open(&key, OTOPARK).unwrap().unwrap();
    let before = read();
    db.execute_batch("CREATE TRIGGER fail AFTER INSERT ON project_versions BEGIN SELECT RAISE(ABORT,'test'); END;").unwrap();
    let record = || s.project_record(&key, OTOPARK, Some(success), true, None);
    assert!(record().is_err());
    assert_eq!(read(), before);
    db.execute_batch("DROP TRIGGER fail").unwrap();
    record().unwrap();
    record().unwrap();
    let saved = read();
    assert_eq!(saved.versions.len(), 1);
    assert_eq!(saved.summary.status, "tamam");
    assert_eq!(saved.last_eval.as_deref(), Some(success));
    s.close_active().unwrap();
    let k = s.open(&key.profile_id).unwrap().session;
    assert_eq!(s.project_open(&k, OTOPARK).unwrap().unwrap(), saved);
    assert_eq!(
        s.project_version_get(&k, OTOPARK, saved.versions[0].id)
            .unwrap(),
        "ilk"
    );
}

fn lab_draft(id: &str, code: &str) -> Draft {
    serde_json::from_value(serde_json::json!({
        "id":id,"code":code,"context":{"language":"asm8086","step":0,
        "view":{"anchor":{"line":1,"column":1},"head":{"line":1,"column":1},"scrollTop":0.0}}
    }))
    .unwrap()
}

#[test]
fn cpp_dosyasi_profil_dil_ve_surume_bagli() {
    let dir = TestDir::new("cpp-dosya");
    let s = Profiles::new(Some(dir.root()));
    let a = s.create("Bir", 0).unwrap();
    let b = s.create("İki", 1).unwrap();
    let k = s.open(a.id.as_str()).unwrap().session;
    let mut d = sample_draft(Some("ilk"));
    for ad in ["cpp-", "cpp-../x", "cpp-a.b"] {
        d.id = ad.into();
        assert_eq!(s.save_draft(&k, 0, &d), Err(StorageError::InvalidDraft));
    }
    assert_eq!(
        s.save_draft(&k, 0, &lab_draft("cpp-test", "x")),
        Err(StorageError::InvalidDraft)
    );
    d.id = "cpp-Çalışma".into();
    let rev = s.save_draft(&k, 0, &d).unwrap();
    assert_eq!(s.save_draft(&k, 0, &d), Err(StorageError::StaleDraft));
    d.code = Some("ikinci".into());
    s.save_draft(&k, rev, &d).unwrap();
    let son = s.workspace(&k).unwrap().last_document;
    assert!(son.is_none());
    s.close_active().unwrap();
    let k2 = s.open(b.id.as_str()).unwrap().session;
    assert!(s.workspace(&k2).unwrap().drafts.is_empty());
    assert!(s.save_draft(&k, 2, &d).is_err());
    s.close_active().unwrap();
    let k3 = s.open(a.id.as_str()).unwrap().session;
    assert_eq!(
        s.workspace(&k3).unwrap().drafts[0].code.as_deref(),
        Some("ikinci")
    );
}

/// 0.6C.14H laboratuvar dosyaları: `lab-` kimlikleri, son belgeyi değiştirmez, silinebilir,
/// sayısı sınırlı; örnek taslakları silinemez; eski oturum ve eski sürüm reddedilir.
#[test]
fn lab_files_save_delete_and_limits() {
    for (id, ok) in [
        ("lab-dongu", true),
        ("lab-Çalışma_1", true),
        ("lab-", false),
        ("lab-a/b", false),
        ("lab-..", false),
        ("lab-a b", false),
        (&*format!("lab-{}", "x".repeat(41)), false),
        ("ornek-asm", false),
    ] {
        assert_eq!(super::drafts::is_lab_file(id), ok, "{id}");
    }
    let dir = TestDir::new("lab-dosya");
    let s = Profiles::new(Some(dir.root()));
    let a = s.create("Lab", 0).unwrap();
    let k = s.open(a.id.as_str()).unwrap().session;
    let mut rev = s.save_draft(&k, 0, &sample_draft(Some("x"))).unwrap();
    rev = s
        .save_draft(&k, rev, &lab_draft("lab-ilk", "org 100h\nhlt\n"))
        .unwrap();
    let w = s.workspace(&k).unwrap();
    assert_eq!(
        w.last_document.as_deref(),
        Some("ornek-cpp"),
        "son belge değişmez"
    );
    assert!(w.drafts.iter().any(|d| d.id == "lab-ilk"));
    // Laboratuvar kimliği yalnız Assembly 8086 dilinde.
    let mut cpp = lab_draft("lab-yanlis", "x");
    cpp = serde_json::from_value({
        let mut v = serde_json::to_value(&cpp).unwrap();
        v["context"]["language"] = "cpp".into();
        v
    })
    .unwrap();
    assert_eq!(s.save_draft(&k, rev, &cpp), Err(StorageError::InvalidDraft));
    // Silme: örnek taslağı silinemez; eski sürüm reddedilir; lab dosyası silinir.
    assert_eq!(
        s.delete_draft(&k, rev, "ornek-cpp"),
        Err(StorageError::InvalidDraft)
    );
    assert_eq!(
        s.delete_draft(&k, rev - 1, "lab-ilk"),
        Err(StorageError::StaleDraft)
    );
    rev = s.delete_draft(&k, rev, "lab-ilk").unwrap();
    assert!(
        !s.workspace(&k)
            .unwrap()
            .drafts
            .iter()
            .any(|d| d.id == "lab-ilk")
    );
    // Sınır: 64 dosya; var olanın güncellenmesi sınırdan etkilenmez.
    for i in 0..super::drafts::LAB_FILE_LIMIT {
        rev = s
            .save_draft(&k, rev, &lab_draft(&format!("lab-d{i}"), "hlt"))
            .unwrap();
    }
    assert_eq!(
        s.save_draft(&k, rev, &lab_draft("lab-fazla", "hlt")),
        Err(StorageError::LabFileLimit)
    );
    rev = s.save_draft(&k, rev, &lab_draft("lab-d0", "nop")).unwrap();
    // Eski profil oturumu silemez.
    s.close_active().unwrap();
    assert!(s.delete_draft(&k, rev, "lab-d0").is_err());
}

fn cpp_draft(id: &str, code: &str) -> Draft {
    serde_json::from_value(serde_json::json!({
        "id":id,"code":code,"context":{"language":"cpp","step":0,
        "view":{"anchor":{"line":1,"column":1},"head":{"line":1,"column":1},"scrollTop":0}}
    }))
    .unwrap()
}

fn cpp_ids(s: &Profiles, k: &SessionKey) -> Vec<String> {
    let mut v: Vec<String> = s
        .workspace(k)
        .unwrap()
        .drafts
        .into_iter()
        .map(|d| d.id)
        .filter(|i| i.starts_with("cpp-"))
        .collect();
    v.sort();
    v
}

/// 0.7.3D: C++ dosyaları `drafts` tablosuna yazılmaz; eski sürümün doğrulayıcısı görmez.
/// Şema sürümü 7 kalır, böylece eski sürüm profili açmayı reddetmez.
#[test]
fn cpp_dosyalari_ayri_tabloda_ve_sema_surumu_degismez() {
    let dir = TestDir::new("cpp-tablo");
    let s = Profiles::new(Some(dir.root()));
    let a = s.create("Bir", 0).unwrap();
    let k = s.open(a.id.as_str()).unwrap().session;
    s.save_draft(&k, 0, &cpp_draft("cpp-ödev_1", "int main(){} // çğü"))
        .unwrap();
    s.close_active().unwrap();
    let conn = db::connect(&profile_path(&dir.root(), &a.id), false).unwrap();
    let drafts: i64 = conn
        .query_row("SELECT COUNT(*) FROM drafts", [], |r| r.get(0))
        .unwrap();
    let cpp: String = conn
        .query_row("SELECT code FROM cpp_files", [], |r| r.get(0))
        .unwrap();
    assert_eq!(drafts, 0);
    assert!(cpp.contains("çğü"));
    assert_eq!(db::user_version(&conn).unwrap(), 7);
}

/// 0.7.3C.1 adayının `drafts` içine yazdığı C++ satırları açılışta taşınır. Aynı ad
/// varsa üzerine yazılmaz, `-eski` ekiyle saklanır; son belge işaretçisi temizlenir.
#[test]
fn eski_aday_satirlari_tasinir_ve_cakismada_kaybolmaz() {
    let dir = TestDir::new("cpp-tasima");
    let s = Profiles::new(Some(dir.root()));
    let a = s.create("Bir", 0).unwrap();
    let k = s.open(a.id.as_str()).unwrap().session;
    s.save_draft(&k, 0, &cpp_draft("cpp-toplam", "yeni tablo"))
        .unwrap();
    s.close_active().unwrap();
    {
        let conn = db::connect(&profile_path(&dir.root(), &a.id), false).unwrap();
        let v = r#"{"language":"cpp","view":{"anchor":{"line":1,"column":1},"head":{"line":1,"column":1},"scrollTop":0},"step":0}"#;
        for (id, code) in [("cpp-toplam", "eski aday"), ("cpp-dongu", "döngü")] {
            conn.execute(
                "INSERT INTO drafts (document_id, code, view_json) VALUES (?1, ?2, ?3)",
                [id, code, v],
            )
            .unwrap();
        }
    }
    let k = s.open(a.id.as_str()).unwrap().session;
    let w = s.workspace(&k).unwrap();
    let kod = |id: &str| {
        w.drafts
            .iter()
            .find(|d| d.id == id)
            .and_then(|d| d.code.clone())
    };
    assert_eq!(kod("cpp-toplam").as_deref(), Some("yeni tablo"));
    assert_eq!(kod("cpp-toplam-eski").as_deref(), Some("eski aday"));
    assert_eq!(kod("cpp-dongu").as_deref(), Some("döngü"));
    // İkinci açılış yeniden taşımaz, çoğaltmaz.
    s.close_active().unwrap();
    let k = s.open(a.id.as_str()).unwrap().session;
    assert_eq!(cpp_ids(&s, &k).len(), 3);
}

/// Hata enjeksiyonu: taşıma yarıda kesilirse işlem geri alınır, satırlar `drafts` içinde
/// kalır ve profil açılmaz; engel kalkınca taşıma tamamlanır.
#[test]
fn yarida_kalan_tasima_geri_alinir() {
    let dir = TestDir::new("cpp-hata");
    let s = Profiles::new(Some(dir.root()));
    let a = s.create("Bir", 0).unwrap();
    s.open(a.id.as_str()).unwrap();
    s.close_active().unwrap();
    let path = profile_path(&dir.root(), &a.id);
    {
        let conn = db::connect(&path, false).unwrap();
        let v = r#"{"language":"cpp","view":{"anchor":{"line":1,"column":1},"head":{"line":1,"column":1},"scrollTop":0},"step":0}"#;
        conn.execute(
            "INSERT INTO drafts (document_id, code, view_json) VALUES ('cpp-a', 'A', ?1)",
            [v],
        )
        .unwrap();
        conn.execute_batch(
            "CREATE TRIGGER pb_hata BEFORE INSERT ON cpp_files BEGIN SELECT RAISE(ABORT,'test'); END;",
        )
        .unwrap();
    }
    assert!(s.open(a.id.as_str()).is_err());
    {
        let conn = db::connect(&path, false).unwrap();
        let n: i64 = conn
            .query_row(
                "SELECT COUNT(*) FROM drafts WHERE document_id='cpp-a'",
                [],
                |r| r.get(0),
            )
            .unwrap();
        assert_eq!(n, 1);
        conn.execute_batch("DROP TRIGGER pb_hata").unwrap();
    }
    let k = s.open(a.id.as_str()).unwrap().session;
    assert_eq!(cpp_ids(&s, &k), vec!["cpp-a".to_string()]);
}

/// Kayıt hatası: yazma engellenince hata döner, önceki içerik ve sürüm korunur.
#[test]
fn engellenen_cpp_kaydi_onceki_icerigi_korur() {
    let dir = TestDir::new("cpp-kayit-hata");
    let s = Profiles::new(Some(dir.root()));
    let a = s.create("Bir", 0).unwrap();
    let k = s.open(a.id.as_str()).unwrap().session;
    let r = s.save_draft(&k, 0, &cpp_draft("cpp-a", "ilk")).unwrap();
    s.close_active().unwrap();
    {
        let conn = db::connect(&profile_path(&dir.root(), &a.id), false).unwrap();
        conn.execute_batch(
            "CREATE TRIGGER pb_hata BEFORE UPDATE ON cpp_files BEGIN SELECT RAISE(ABORT,'test'); END;",
        )
        .unwrap();
    }
    let k = s.open(a.id.as_str()).unwrap().session;
    assert!(s.save_draft(&k, r, &cpp_draft("cpp-a", "ikinci")).is_err());
    let w = s.workspace(&k).unwrap();
    assert_eq!(w.revision, r);
    assert_eq!(w.drafts[0].code.as_deref(), Some("ilk"));
}

#[test]
fn cpp_yeniden_adlandirma_cop_ve_geri_yukleme() {
    let dir = TestDir::new("cpp-islem");
    let s = Profiles::new(Some(dir.root()));
    let a = s.create("Bir", 0).unwrap();
    let k = s.open(a.id.as_str()).unwrap().session;
    let mut r = s.save_draft(&k, 0, &cpp_draft("cpp-Ödev", "1")).unwrap();
    r = s.save_draft(&k, r, &cpp_draft("cpp-toplam", "2")).unwrap();
    // Büyük-küçük harf farkı aynı ad sayılır.
    assert!(matches!(
        s.save_draft(&k, r, &cpp_draft("cpp-ödev", "x")),
        Err(StorageError::CppFile(_))
    ));
    // Başarısız istek sürümü ilerletmez; işlem geri alındı.
    assert!(s.cpp_rename(&k, r, "cpp-toplam", "cpp-ÖDEV").is_err());
    assert!(s.cpp_rename(&k, r, "cpp-toplam", "cpp-a.b").is_err());
    assert!(s.cpp_rename(&k, r, "cpp-yok", "cpp-b").is_err());
    // Yalnız harf büyüklüğünü değiştirmek serbest.
    r = s.cpp_rename(&k, r, "cpp-Ödev", "cpp-ödev").unwrap();
    r = s.cpp_rename(&k, r, "cpp-toplam", "cpp-çıkarma_2").unwrap();
    assert_eq!(cpp_ids(&s, &k), vec!["cpp-çıkarma_2", "cpp-ödev"]);
    // Eski sürüm numarasıyla işlem reddedilir.
    assert_eq!(
        s.cpp_rename(&k, r - 1, "cpp-ödev", "cpp-x"),
        Err(StorageError::StaleDraft)
    );
    // Silme çöp kutusuna taşır; içerik korunur.
    r = s.delete_draft(&k, r, "cpp-ödev").unwrap();
    assert_eq!(cpp_ids(&s, &k), vec!["cpp-çıkarma_2"]);
    let cop = s.cpp_trash(&k).unwrap();
    assert_eq!(cop.len(), 1);
    assert_eq!(cop[0].id, "cpp-ödev");
    // Silinmiş dosyaya otomatik kayıt onu diriltmez.
    assert!(
        s.save_draft(&k, r, &cpp_draft("cpp-ödev", "geç kayıt"))
            .is_err()
    );
    // Çöpteki adla yeni dosya açılamaz; aynı adlı etkin dosya varken geri yükleme reddedilir.
    r = s
        .save_draft(&k, r, &cpp_draft("cpp-ÖDEV", "başka"))
        .unwrap();
    assert!(s.cpp_restore(&k, r, "cpp-ödev").is_err());
    r = s.cpp_rename(&k, r, "cpp-ÖDEV", "cpp-odev2").unwrap();
    r = s.cpp_restore(&k, r, "cpp-ödev").unwrap();
    let w = s.workspace(&k).unwrap();
    let geri = w.drafts.iter().find(|d| d.id == "cpp-ödev").unwrap();
    assert_eq!(geri.code.as_deref(), Some("1"));
    // Kalıcı silme yalnız çöp kutusundaki dosyada çalışır.
    assert!(s.cpp_purge(&k, r, "cpp-ödev").is_err());
    r = s.delete_draft(&k, r, "cpp-odev2").unwrap();
    r = s.cpp_purge(&k, r, "cpp-odev2").unwrap();
    assert!(s.cpp_trash(&k).unwrap().is_empty());
    assert_eq!(s.workspace(&k).unwrap().revision, r);
}

#[test]
fn cpp_sinirlari_64_dosya_cop_ve_20000_karakter() {
    let dir = TestDir::new("cpp-sinir");
    let s = Profiles::new(Some(dir.root()));
    let a = s.create("Bir", 0).unwrap();
    let k = s.open(a.id.as_str()).unwrap().session;
    let mut r = 0;
    let tam: String = "ğ".repeat(20_000);
    r = s.save_draft(&k, r, &cpp_draft("cpp-uzun", &tam)).unwrap();
    assert!(
        s.save_draft(&k, r, &cpp_draft("cpp-uzun", &format!("{tam}x")))
            .is_err()
    );
    assert!(s.save_draft(&k, r, &cpp_draft("cpp-bos", "a\0b")).is_err());
    for i in 1..64 {
        r = s
            .save_draft(&k, r, &cpp_draft(&format!("cpp-d{i}"), "x"))
            .unwrap();
    }
    assert!(matches!(
        s.save_draft(&k, r, &cpp_draft("cpp-fazla", "x")),
        Err(StorageError::CppFile(_))
    ));
    // Var olan dosyayı güncellemek sınırda da çalışır.
    r = s.save_draft(&k, r, &cpp_draft("cpp-d1", "y")).unwrap();
    // 64 dosyanın hepsi çöpe gider, 65. silme reddedilir; dosya yerinde kalır.
    for i in 1..64 {
        r = s.delete_draft(&k, r, &format!("cpp-d{i}")).unwrap();
    }
    r = s.delete_draft(&k, r, "cpp-uzun").unwrap();
    r = s.save_draft(&k, r, &cpp_draft("cpp-son", "z")).unwrap();
    assert!(matches!(
        s.delete_draft(&k, r, "cpp-son"),
        Err(StorageError::CppFile(_))
    ));
    assert_eq!(cpp_ids(&s, &k), vec!["cpp-son"]);
    assert_eq!(s.cpp_trash(&k).unwrap().len(), 64);
}

/// Daha yeni bir sürümün eklediği bilinmeyen belge türü çalışma alanını bozmaz ve silinmez.
#[test]
fn bilinmeyen_taslak_turu_atlanir_ama_korunur() {
    let dir = TestDir::new("cpp-bilinmeyen");
    let s = Profiles::new(Some(dir.root()));
    let a = s.create("Bir", 0).unwrap();
    let k = s.open(a.id.as_str()).unwrap().session;
    s.save_draft(&k, 0, &lab_draft("lab-a", "mov ax,1"))
        .unwrap();
    s.close_active().unwrap();
    let path = profile_path(&dir.root(), &a.id);
    {
        let conn = db::connect(&path, false).unwrap();
        conn.execute(
            "INSERT INTO drafts (document_id, code, view_json) VALUES ('py-gelecek', 'x', '{}')",
            [],
        )
        .unwrap();
    }
    let k = s.open(a.id.as_str()).unwrap().session;
    let w = s.workspace(&k).unwrap();
    assert_eq!(w.drafts.len(), 1);
    assert_eq!(w.drafts[0].id, "lab-a");
    s.close_active().unwrap();
    let conn = db::connect(&path, false).unwrap();
    let n: i64 = conn
        .query_row(
            "SELECT COUNT(*) FROM drafts WHERE document_id='py-gelecek'",
            [],
            |r| r.get(0),
        )
        .unwrap();
    assert_eq!(n, 1);
}

// ---- 0.7.14B: profil yedekleri ----

use super::yedek::{HATA_NOKTASI, Yedekler};

fn yedek_klasoru(root: &Path, id: &str) -> PathBuf {
    root.join("yedekler").join(id)
}

/// Bugün alınmış yedeği dünden kalmış gibi gösterir (günde bir otomatik yedek kuralı için).
fn eskit(root: &Path, id: &str) {
    for f in fs::read_dir(yedek_klasoru(root, id)).unwrap().flatten() {
        let ad = f.file_name().into_string().unwrap();
        let p: Vec<&str> = ad.split('-').collect();
        if p[0] == "otomatik" && !p[2].starts_with("2020") {
            let yeni = format!("{}-{}-20200101T101500Z-{}", p[0], p[1], p[3]);
            fs::rename(f.path(), f.path().with_file_name(yeni)).unwrap();
        }
    }
}

fn otomatik(p: &Profiles, key: &SessionKey) -> Result<YedekSonucu> {
    p.backup_create(key, YedekTuru::Otomatik)
}

fn alindi(r: Result<YedekSonucu>) -> YedekBilgisi {
    match r.unwrap() {
        YedekSonucu::Alindi { yedek } => yedek,
        x => panic!("yedek alınmadı: {x:?}"),
    }
}

fn not_yaz(p: &Profiles, key: &SessionKey, metin: &str) {
    let n = p.note_create(key, None).unwrap();
    p.note_save(key, &n.id, 0, metin, metin).unwrap();
}

fn not_basliklari(p: &Profiles, key: &SessionKey) -> Vec<String> {
    let v = serde_json::to_value(p.note_list(key, false, None).unwrap()).unwrap();
    let mut out: Vec<String> = v["notes"]
        .as_array()
        .unwrap()
        .iter()
        .map(|n| n["title"].as_str().unwrap().to_owned())
        .collect();
    out.sort();
    out
}

#[test]
fn bes_yedekten_son_uc_otomatik_kalir() {
    let t = TestDir::new("yedek-bes");
    let (p, a, b) = note_session(&t);
    let _ = b;
    let key = p.open(&a.profile_id).unwrap().session;
    let elle = alindi(p.backup_create(&key, YedekTuru::Elle));
    let mut adlar = Vec::new();
    for i in 1..=5 {
        not_yaz(&p, &key, &format!("not {i}"));
        adlar.push(alindi(otomatik(&p, &key)).ad);
        // Aynı gün ikinci otomatik yedek alınmaz.
        assert_eq!(otomatik(&p, &key).unwrap(), YedekSonucu::Guncel);
        eskit(&t.root(), &key.profile_id);
        let l = p.backup_list(&key.profile_id).unwrap();
        let sayi = l.iter().filter(|y| y.tur == YedekTuru::Otomatik).count();
        assert_eq!(sayi, i.min(3), "{i}. yedekten sonra");
        assert!(l.iter().all(|y| y.saglam));
    }
    let l = p.backup_list(&key.profile_id).unwrap();
    let siralar: Vec<&str> = l
        .iter()
        .filter(|y| y.tur == YedekTuru::Otomatik)
        .map(|y| y.ad.split('-').nth(1).unwrap())
        .collect();
    let beklenen: Vec<&str> = adlar
        .iter()
        .rev()
        .take(3)
        .map(|a| a.split('-').nth(1).unwrap())
        .collect();
    assert_eq!(siralar, beklenen, "en yeni üç yedek kalmalı");
    assert!(l.iter().any(|y| y.ad == elle.ad), "elle alınan silinmez");
}

#[test]
fn basarisiz_dorduncu_yedek_ucunu_de_korur() {
    let t = TestDir::new("yedek-hata");
    let (p, a, _) = note_session(&t);
    let key = p.open(&a.profile_id).unwrap().session;
    for i in 1..=3 {
        not_yaz(&p, &key, &format!("n{i}"));
        alindi(otomatik(&p, &key));
        eskit(&t.root(), &key.profile_id);
    }
    let once = p.backup_list(&key.profile_id).unwrap();
    not_yaz(&p, &key, "n4");
    for adim in ["kopya", "dogrulama", "tasima"] {
        HATA_NOKTASI.set(Some(adim));
        let e = otomatik(&p, &key).unwrap_err().to_string();
        assert!(e.contains("önceki yedekler korunuyor"), "{e}");
        assert!(e.contains("boş alan"), "{e}");
        assert_eq!(p.backup_list(&key.profile_id).unwrap(), once, "{adim}");
        // Yarım dosya geride kalmaz.
        let kalan = fs::read_dir(yedek_klasoru(&t.root(), &key.profile_id))
            .unwrap()
            .count();
        assert_eq!(kalan, 3, "{adim}");
    }
    alindi(otomatik(&p, &key));
    assert_eq!(p.backup_list(&key.profile_id).unwrap().len(), 3);
}

#[test]
fn bozuk_yedek_uc_yerden_birini_doldurmaz_ve_geri_yuklenmez() {
    let t = TestDir::new("yedek-bozuk");
    let (p, a, _) = note_session(&t);
    let key = p.open(&a.profile_id).unwrap().session;
    let klasor = yedek_klasoru(&t.root(), &key.profile_id);
    for i in 1..=3 {
        not_yaz(&p, &key, &format!("n{i}"));
        alindi(otomatik(&p, &key));
        eskit(&t.root(), &key.profile_id);
    }
    // En yeni yedeğin tek baytı değişir; SQLite başlığı bozulmaz ama özet tutmaz.
    let bozuk = p.backup_list(&key.profile_id).unwrap()[0].ad.clone();
    let mut veri = fs::read(klasor.join(&bozuk)).unwrap();
    let son = veri.len() - 1;
    veri[son] ^= 1;
    fs::write(klasor.join(&bozuk), veri).unwrap();
    let e = p.backup_restore(&key.profile_id, &bozuk).unwrap_err();
    assert!(e.to_string().contains("bozulmuş"), "{e}");
    let key = p.active().unwrap().unwrap().session;
    assert_eq!(not_basliklari(&p, &key), ["n1", "n2", "n3"]);

    not_yaz(&p, &key, "n4");
    alindi(otomatik(&p, &key));
    let l = p.backup_list(&key.profile_id).unwrap();
    assert_eq!(l.iter().filter(|y| y.saglam).count(), 3);
    assert_eq!(l.iter().filter(|y| !y.saglam).count(), 1);
    eskit(&t.root(), &key.profile_id);
    for i in 5..=6 {
        not_yaz(&p, &key, &format!("n{i}"));
        alindi(otomatik(&p, &key));
        eskit(&t.root(), &key.profile_id);
    }
    let l = p.backup_list(&key.profile_id).unwrap();
    assert!(l.len() == 3 && l.iter().all(|y| y.saglam), "{l:?}");
}

#[test]
fn yarim_kalan_dosya_yedek_sayilmaz_ve_ilgisiz_dosya_korunur() {
    let t = TestDir::new("yedek-yarim");
    let (p, a, _) = note_session(&t);
    let key = p.open(&a.profile_id).unwrap().session;
    let klasor = yedek_klasoru(&t.root(), &key.profile_id);
    fs::create_dir_all(&klasor).unwrap();
    let eski = klasor.join("yarim-aaaa.tmp");
    let taze = klasor.join("yarim-bbbb.tmp");
    let ilgisiz = klasor.join("benim-notum.txt");
    for f in [&eski, &taze, &ilgisiz] {
        fs::write(f, "x").unwrap();
    }
    let dun = std::time::SystemTime::now() - std::time::Duration::from_secs(86_400);
    for f in [&eski, &ilgisiz] {
        let f = fs::OpenOptions::new().write(true).open(f).unwrap();
        f.set_modified(dun).unwrap();
    }
    assert!(p.backup_list(&key.profile_id).unwrap().is_empty());
    alindi(otomatik(&p, &key));
    assert!(!eski.exists(), "eski yarım dosya temizlenir");
    assert!(taze.exists(), "sürüyor olabilecek dosyaya dokunulmaz");
    assert!(ilgisiz.exists());
    assert_eq!(p.backup_list(&key.profile_id).unwrap().len(), 1);
}

#[test]
fn yedekler_profile_ozeldir_ve_gecersiz_ad_reddedilir() {
    let t = TestDir::new("yedek-profil");
    let (p, a, b) = note_session(&t);
    let ka = p.open(&a.profile_id).unwrap().session;
    not_yaz(&p, &ka, "a");
    let ya = alindi(otomatik(&p, &ka));
    let kb = p.open(&b.profile_id).unwrap().session;
    for i in 1..=4 {
        not_yaz(&p, &kb, &format!("b{i}"));
        alindi(otomatik(&p, &kb));
        eskit(&t.root(), &kb.profile_id);
    }
    assert_eq!(
        p.backup_list(&ka.profile_id).unwrap(),
        std::slice::from_ref(&ya)
    );
    assert_eq!(p.backup_list(&kb.profile_id).unwrap().len(), 3);
    // Eski oturum yedek alamaz; açık olmayan profil, başka profil açıkken geri yüklenemez.
    assert!(otomatik(&p, &ka).is_err());
    assert!(p.backup_restore(&ka.profile_id, &ya.ad).is_err());
    // Başka profilin dosyası bu profilin klasörüne konsa bile sahiplik denetimi durdurur.
    fs::copy(
        yedek_klasoru(&t.root(), &ka.profile_id).join(&ya.ad),
        yedek_klasoru(&t.root(), &kb.profile_id).join(&ya.ad),
    )
    .unwrap();
    let e = p.backup_restore(&kb.profile_id, &ya.ad).unwrap_err();
    assert!(e.to_string().contains("bu profile ait değil"), "{e}");
    let kb = p.active().unwrap().unwrap().session;
    for ad in [
        "..\\profil.sqlite",
        "../../profiller.sqlite",
        "",
        "elle-1.sqlite",
    ] {
        assert!(p.backup_restore(&kb.profile_id, ad).is_err(), "{ad}");
        let kb = p.active().unwrap().unwrap().session;
        assert!(p.backup_delete(&kb, ad).is_err(), "{ad}");
    }
    assert!(p.backup_list(&"0".repeat(32)).is_err());
}

#[test]
fn ayni_anda_istenen_yedekler_karismaz() {
    let t = TestDir::new("yedek-ayni-an");
    let (p, a, _) = note_session(&t);
    let key = p.open(&a.profile_id).unwrap().session;
    not_yaz(&p, &key, "n");
    let adlar: Vec<String> = std::thread::scope(|s| {
        let isler: Vec<_> = (0..6)
            .map(|_| s.spawn(|| alindi(p.backup_create(&key, YedekTuru::Elle)).ad))
            .collect();
        isler.into_iter().map(|i| i.join().unwrap()).collect()
    });
    let mut tekil = adlar.clone();
    tekil.sort();
    tekil.dedup();
    assert_eq!(tekil.len(), 6, "aynı saniyede bile adlar ayrı");
    let l = p.backup_list(&key.profile_id).unwrap();
    assert!(l.len() == 6 && l.iter().all(|y| y.saglam));
    // Otomatik istek aynı anda iki kez gelirse yalnız biri dosya üretir.
    let sonuc: Vec<YedekSonucu> = std::thread::scope(|s| {
        let isler: Vec<_> = (0..2)
            .map(|_| s.spawn(|| otomatik(&p, &key).unwrap()))
            .collect();
        isler.into_iter().map(|i| i.join().unwrap()).collect()
    });
    let guncel = sonuc.iter().filter(|r| **r == YedekSonucu::Guncel).count();
    assert_eq!(guncel, 1);
}

#[test]
fn degismeyen_profil_yeniden_yedeklenmez() {
    let t = TestDir::new("yedek-ayni");
    let (p, a, _) = note_session(&t);
    let key = p.open(&a.profile_id).unwrap().session;
    alindi(otomatik(&p, &key));
    eskit(&t.root(), &key.profile_id);
    // Yeniden açılış profil dosyasına yazsa da içerik aynıdır.
    let key = p.open(&key.profile_id).unwrap().session;
    assert_eq!(otomatik(&p, &key).unwrap(), YedekSonucu::Degismedi);
    assert_eq!(p.backup_list(&key.profile_id).unwrap().len(), 1);
}

#[test]
fn geri_yukleme_eski_icerigi_getirir_ve_ozgunu_saklar() {
    let t = TestDir::new("yedek-geri");
    let (p, a, _) = note_session(&t);
    let key = p.open(&a.profile_id).unwrap().session;
    not_yaz(&p, &key, "ilk");
    let y = alindi(p.backup_create(&key, YedekTuru::Elle));
    not_yaz(&p, &key, "sonra");
    p.backup_restore(&key.profile_id, &y.ad).unwrap();
    // Eski oturumun geç kalan kaydı geri yüklenen profili değiştiremez.
    assert!(p.note_create(&key, None).is_err());
    let yeni = p.active().unwrap().unwrap().session;
    assert_ne!(yeni.epoch, key.epoch);
    assert_eq!(not_basliklari(&p, &yeni), ["ilk"]);
    let once = p
        .backup_list(&key.profile_id)
        .unwrap()
        .into_iter()
        .find(|y| y.tur == YedekTuru::Once)
        .unwrap();
    assert!(once.saglam);
    // Geri yükleme de geri alınabilir.
    p.backup_restore(&key.profile_id, &once.ad).unwrap();
    let yeni = p.active().unwrap().unwrap().session;
    assert_eq!(not_basliklari(&p, &yeni), ["ilk", "sonra"]);
    p.backup_delete(&yeni, &once.ad).unwrap();
    assert!(p.backup_restore(&key.profile_id, &once.ad).is_err());
}

#[test]
fn geri_yukleme_hatasinda_ozgun_profil_kalir() {
    let t = TestDir::new("yedek-geri-hata");
    let (p, a, _) = note_session(&t);
    let key = p.open(&a.profile_id).unwrap().session;
    not_yaz(&p, &key, "ilk");
    let y = alindi(p.backup_create(&key, YedekTuru::Elle));
    not_yaz(&p, &key, "sonra");
    for adim in ["geri-kopya", "once-kopya", "degisim"] {
        HATA_NOKTASI.set(Some(adim));
        let e = p.backup_restore(&key.profile_id, &y.ad).unwrap_err();
        assert!(e.to_string().contains("olduğu gibi"), "{e}");
        // Başarısız geri yükleme oturumu düşürmez; arayüz kaydetmeyi sürdürebilir.
        assert_eq!(not_basliklari(&p, &key), ["ilk", "sonra"], "{adim}");
        let artik = fs::read_dir(t.root().join(&key.profile_id))
            .unwrap()
            .flatten()
            .filter(|f| f.file_name() != PROFILE_FILE)
            .count();
        assert_eq!(artik, 0, "{adim}: profil klasöründe artık kaldı");
    }
}

#[test]
fn acilamayan_profil_yedekten_kurtarilir() {
    let t = TestDir::new("yedek-kurtar");
    let (p, a, b) = note_session(&t);
    let key = p.open(&a.profile_id).unwrap().session;
    not_yaz(&p, &key, "değerli");
    let y = alindi(otomatik(&p, &key));
    p.close_active().unwrap();
    let yol = t.root().join(&key.profile_id).join(PROFILE_FILE);
    fs::write(&yol, b"bu bir veritabani degil").unwrap();
    assert!(p.open(&key.profile_id).is_err());
    p.backup_restore(&key.profile_id, &y.ad).unwrap();
    assert!(p.active().unwrap().is_none(), "kapalı profil kapalı kalır");
    let key = p.open(&key.profile_id).unwrap().session;
    assert_eq!(not_basliklari(&p, &key), ["değerli"]);
    // Bozuk özgün dosya da birebir saklanır.
    let once = p
        .backup_list(&key.profile_id)
        .unwrap()
        .into_iter()
        .find(|y| y.tur == YedekTuru::Once)
        .unwrap();
    let kopya = yedek_klasoru(&t.root(), &key.profile_id).join(once.ad);
    assert_eq!(fs::read(kopya).unwrap(), b"bu bir veritabani degil");
    // Dosyası tümüyle silinmiş profil de yedekten döner.
    p.close_active().unwrap();
    fs::remove_file(&yol).unwrap();
    p.backup_restore(&key.profile_id, &y.ad).unwrap();
    p.open(&key.profile_id).unwrap();
    p.open(&b.profile_id).unwrap();
}

#[test]
fn eski_semali_yedek_geri_yuklenince_guncellenir_yenisi_reddedilir() {
    let t = TestDir::new("yedek-surum");
    let mut reg = Registry::open(&t.root()).unwrap();
    let id = reg.create_profile("Eski").unwrap().id;
    drop(reg);
    // Şema 3'te kalmış bir profil dosyası.
    let yol = profile_path(&t.root(), &id);
    fs::remove_file(&yol).unwrap();
    let mut conn = db::connect(&yol, true).unwrap();
    db::migrate(&mut conn, &PROFILE_MIGRATIONS[..3]).unwrap();
    conn.execute(
        "INSERT INTO profile_meta (singleton, profile_id, created_at) VALUES (1, ?1, 'x')",
        [id.as_str()],
    )
    .unwrap();
    drop(conn);
    let root = t.root();
    let y = Yedekler::yeni(&root, &id);
    let YedekSonucu::Alindi { yedek: eski } = y.olustur(YedekTuru::Elle).unwrap() else {
        panic!()
    };
    let p = Profiles::new(Some(t.root()));
    let key = p.open(id.as_str()).unwrap().session;
    not_yaz(&p, &key, "yeni sürüm notu");
    p.backup_restore(id.as_str(), &eski.ad).unwrap();
    let key = p.active().unwrap().unwrap().session;
    assert!(not_basliklari(&p, &key).is_empty());
    not_yaz(&p, &key, "şema yükseldi");

    // Gelecekteki bir sürümün dosyası yedek olarak da kabul edilmez.
    p.close_active().unwrap();
    let conn = db::connect(&yol, false).unwrap();
    conn.pragma_update(None, "user_version", 99).unwrap();
    drop(conn);
    let e = y.olustur(YedekTuru::Elle).unwrap_err();
    assert!(e.to_string().contains("daha yeni bir sürümle"), "{e}");
}

fn deneme(ex: &str, seed: u32, ok: bool) -> Attempt {
    Attempt {
        lesson_id: "cpp.c01-degisken".into(),
        exercise_id: ex.into(),
        seed,
        generator: 2,
        digest: "0a1b2c3d".into(),
        ok,
        helped: false,
        reason: (!ok).then(|| "Yeniden bakman gereken: çğışöü.".into()),
    }
}

/// 0.8.7A: doğru çözüm yanlış geçmişini silmez; ilk deneme sonucu sonradan değişmez.
#[test]
fn soru_gecmisi_yanlisi_korur_ve_profile_ozeldir() {
    let t = TestDir::new("soru-gecmisi");
    let (s, ka, kb) = note_session(&t);
    s.exercise_attempt(&ka, &deneme("kolay-a", 7, false), None)
        .unwrap();
    s.exercise_attempt(&ka, &deneme("kolay-a", 7, false), None)
        .unwrap();
    s.exercise_attempt(&ka, &deneme("kolay-a", 8, true), None)
        .unwrap();
    // Aynı alıştırmanın başka bir örneği doğru çözülünce bekleyen yanlış kaybolmaz.
    assert_eq!(
        s.review_list(&ka, "cpp.c01-degisken").unwrap(),
        vec![ReviewItem {
            exercise_id: "kolay-a".into(),
            seed: 7,
            generator: 2
        }]
    );
    s.exercise_attempt(&ka, &deneme("kolay-a", 7, true), None)
        .unwrap();
    assert!(s.review_list(&ka, "cpp.c01-degisken").unwrap().is_empty());
    let bul = |k: &SessionKey, seed| {
        let h = s.learning_state(k).unwrap().history;
        h.into_iter().find(|h| h.seed == seed).unwrap()
    };
    let y = bul(&ka, 7);
    assert_eq!(
        (y.attempts, y.wrong_count, y.first_ok, y.last_ok),
        (3, 2, false, true)
    );
    assert_eq!(y.reason.as_deref(), Some("Yeniden bakman gereken: çğışöü."));
    let d = bul(&ka, 8);
    assert_eq!(
        (d.attempts, d.wrong_count, d.first_ok, d.last_ok),
        (1, 0, true, true)
    );
    // Çözüme bakılarak verilen doğru yanıt "ilk denemede doğru" sayılmaz.
    let mut h = deneme("orta-b", 1, true);
    h.helped = true;
    s.exercise_attempt(&ka, &h, None).unwrap();
    let h = bul(&ka, 1);
    assert_eq!((h.first_ok, h.last_ok, h.helped), (false, true, true));
    // Profil ayrımı ve eski oturum.
    assert_eq!(s.learning_state(&kb).err(), Some(StorageError::StaleDraft));
    let kb2 = s.open(&kb.profile_id).unwrap().session;
    assert_eq!(s.learning_state(&kb2).unwrap(), LearningState::default());
    assert_eq!(
        s.exercise_attempt(&ka, &deneme("kolay-a", 7, true), None)
            .err(),
        Some(StorageError::StaleDraft)
    );
    let ka2 = s.open(&ka.profile_id).unwrap().session;
    assert_eq!(s.learning_state(&ka2).unwrap().history.len(), 3);
}

#[test]
fn gecersiz_deneme_ve_ziyaret_reddedilir() {
    let t = TestDir::new("gecersiz-deneme");
    let (s, k, _) = note_session(&t);
    let bozuk: [fn(&mut Attempt); 5] = [
        |a| a.lesson_id = "Kötü".into(),
        |a| a.exercise_id = String::new(),
        |a| a.generator = 0,
        |a| a.digest = "zz".into(),
        |a| a.reason = Some("a".repeat(601)),
    ];
    for f in bozuk {
        let mut a = deneme("kolay-a", 1, false);
        f(&mut a);
        assert_eq!(
            s.exercise_attempt(&k, &a, None).err(),
            Some(StorageError::InvalidLesson)
        );
    }
    assert!(
        s.lesson_visit(&k, "cpp.c01-degisken", Some(&"a".repeat(201)), false)
            .is_err()
    );
    assert_eq!(s.learning_state(&k).unwrap(), LearningState::default());
}

/// 0.8.7C: konum ve "incelendi" bilgisi korunur; yer imi tek başına ziyaret sayılmaz.
#[test]
fn ders_ziyareti_ve_yer_imi_korunur() {
    let t = TestDir::new("ders-ziyareti");
    let (s, k, _) = note_session(&t);
    s.lesson_bookmark(&k, "tsql.t05-join", true).unwrap();
    s.lesson_visit(&k, "cpp.c01-degisken", Some("Değişken nedir?"), true)
        .unwrap();
    s.lesson_visit(&k, "cpp.c01-degisken", None, false).unwrap();
    let k = s.open(&k.profile_id).unwrap().session;
    let a = s.learning_state(&k).unwrap().activity;
    assert_eq!(a.len(), 2);
    assert_eq!(a[0].section.as_deref(), Some("Değişken nedir?"));
    assert!(a[0].seen && !a[0].bookmark && a[0].last_at.is_some());
    assert!(a[1].bookmark && a[1].last_at.is_none());
}

/// Önceki sürümün bıraktığı yanlış örnekler geçmişe bir kez aktarılır; şema sürümü değişmez.
#[test]
fn eski_yanlis_ornekler_gecmise_aktarilir() {
    let t = TestDir::new("eski-yanlis");
    let (s, k, _) = note_session(&t);
    let l = "cpp.c01-degisken";
    let done = LessonProgress {
        completed: true,
        review: false,
    };
    s.lesson_mark(&k, l, done).unwrap();
    s.close_active().unwrap();
    let yol = profile_path(&t.root(), &ProfileId::parse(&k.profile_id).unwrap());
    let eski = |sql: &str| {
        let c = db::connect(&yol, false).unwrap();
        c.execute_batch(sql).unwrap();
        assert_eq!(db::user_version(&c).unwrap(), 7);
    };
    // 0.8.6 profili: yeni tablolar yok, bekleyen bir yanlış örnek var.
    eski(
        "DROP TABLE exercise_history; DROP TABLE lesson_activity;
         INSERT INTO exercise_review VALUES ('cpp.c01-degisken','kolay-a',9,2,'2026-12-01T00:00:00.000Z');",
    );
    let k = s.open(&k.profile_id).unwrap().session;
    let st = s.learning_state(&k).unwrap();
    assert!(st.progress[0].completed);
    assert_eq!(st.history.len(), 1);
    assert_eq!((st.history[0].seed, st.history[0].last_ok), (9, false));
    assert_eq!(st.history[0].digest, None);
    // Yeni sürümde düzeltilir, sonra eski sürümde yeniden yanlış yapılır.
    s.exercise_attempt(&k, &deneme("kolay-a", 9, true), None)
        .unwrap();
    s.close_active().unwrap();
    eski(
        "INSERT INTO exercise_review VALUES ('cpp.c01-degisken','kolay-a',9,2,'2099-01-01T00:00:00.000Z');",
    );
    for _ in 0..2 {
        let k = s.open(&k.profile_id).unwrap().session;
        let h = s.learning_state(&k).unwrap().history;
        assert_eq!(h.len(), 1);
        assert_eq!(
            (h[0].attempts, h[0].wrong_count, h[0].last_ok),
            (3, 2, false)
        );
    }
}

#[test]
fn soru_gecmisi_yedekten_geri_gelir() {
    let t = TestDir::new("gecmis-yedek");
    let (s, k, _) = note_session(&t);
    s.exercise_attempt(&k, &deneme("kolay-a", 7, false), None)
        .unwrap();
    s.lesson_bookmark(&k, "cpp.c01-degisken", true).unwrap();
    let once = s.learning_state(&k).unwrap();
    let y = s.backup_create(&k, YedekTuru::Elle).unwrap();
    let ad = s.backup_list(&k.profile_id).unwrap()[0].ad.clone();
    drop(y);
    s.exercise_attempt(&k, &deneme("kolay-a", 7, true), None)
        .unwrap();
    s.lesson_bookmark(&k, "cpp.c01-degisken", false).unwrap();
    s.backup_restore(&k.profile_id, &ad).unwrap();
    let k = s.open(&k.profile_id).unwrap().session;
    assert_eq!(s.learning_state(&k).unwrap(), once);
}

fn pratik_oturumu(yanit: Option<IlkSonuc>) -> PracticeSession {
    let soru = |seed| pratik::Soru {
        ders: "cpp.c01-degisken".into(),
        soru: "kolay-a".into(),
        surum: 2,
        seed,
        ozet: Some("0a1b2c3d".into()),
    };
    PracticeSession {
        secim: pratik::Secim {
            dil: "cpp".into(),
            moduller: vec!["C01".into()],
            zorluk: "Kolay".into(),
            turler: vec![],
            adet: 5,
            kaynak: "tum".into(),
        },
        liste: None,
        sorular: vec![soru(3), soru(7)],
        // İlk soru boş geçildi.
        yanitlar: vec![
            None,
            yanit.map(|ilk| pratik::Yanit {
                ilk,
                duzeldi: false,
            }),
        ],
        bitti: false,
    }
}

/// 0.8.9D: yanıt ve oturum birlikte yazılır; kapanış, profil değişimi ve yedek kaydı korur.
#[test]
fn yarim_pratik_kapanista_profilde_ve_yedekte_korunur() {
    let t = TestDir::new("yarim-pratik");
    let (s, ka, kb) = note_session(&t);
    assert_eq!(s.practice_load(&ka).unwrap(), None);
    s.practice_save(&ka, Some(&pratik_oturumu(None))).unwrap();
    let yanitli = pratik_oturumu(Some(IlkSonuc::Yanlis));
    s.exercise_attempt(&ka, &deneme("kolay-a", 7, false), Some(&yanitli))
        .unwrap();
    // Geçersiz oturum yanıtı da yazdırmaz: ikisi tek işlemdir.
    let mut bozuk = yanitli.clone();
    bozuk.yanitlar.pop();
    assert!(
        s.exercise_attempt(&ka, &deneme("kolay-a", 7, false), Some(&bozuk))
            .is_err()
    );
    assert_eq!(s.learning_state(&ka).unwrap().history[0].attempts, 1);
    // Beklenmedik kapanış: profil kapatılmadan süreç yeniden başlar.
    drop(s);
    let s = Profiles::new(Some(t.root()));
    let kb = s.open(&kb.profile_id).unwrap().session;
    assert_eq!(s.practice_load(&kb).unwrap(), None);
    let k = s.open(&ka.profile_id).unwrap().session;
    let kayit = s.practice_load(&k).unwrap().unwrap();
    assert_eq!(kayit.oturum, yanitli);
    assert!(kayit.updated_at.ends_with('Z'));
    // Yedek oturumu içerir.
    s.backup_create(&k, YedekTuru::Elle).unwrap();
    let ad = s.backup_list(&k.profile_id).unwrap()[0].ad.clone();
    s.practice_save(&k, None).unwrap();
    assert_eq!(s.practice_load(&k).unwrap(), None);
    s.backup_restore(&k.profile_id, &ad).unwrap();
    let k = s.open(&k.profile_id).unwrap().session;
    assert_eq!(s.practice_load(&k).unwrap(), Some(kayit));
}

/// K35: arayüz fazladan bir alan (örneğin öğrencinin yanıtı) gönderirse kayıt reddedilir.
#[test]
fn pratik_kaydi_yanit_metni_almaz_ve_bozuk_kayit_yok_sayilir() {
    let mut v = serde_json::to_value(pratik_oturumu(Some(IlkSonuc::Dogru))).unwrap();
    assert!(serde_json::from_value::<PracticeSession>(v.clone()).is_ok());
    v["yanitlar"][1]["metin"] = "42".into();
    assert!(serde_json::from_value::<PracticeSession>(v).is_err());

    let t = TestDir::new("pratik-bozuk");
    let (s, k, _) = note_session(&t);
    let hatali: [fn(&mut PracticeSession); 5] = [
        |o| o.sorular[0].ders = "Kötü".into(),
        |o| o.sorular[0].surum = 0,
        |o| o.sorular[0].ozet = Some("uzun bir metin".into()),
        |o| o.secim.dil = "a".repeat(65),
        |o| o.liste = Some(vec![o.sorular[0].clone(); 1001]),
    ];
    for f in hatali {
        let mut o = pratik_oturumu(None);
        f(&mut o);
        assert!(s.practice_save(&k, Some(&o)).is_err());
    }
    s.close_active().unwrap();
    let yol = profile_path(&t.root(), &ProfileId::parse(&k.profile_id).unwrap());
    db::connect(&yol, false)
        .unwrap()
        .execute_batch(r#"INSERT INTO practice_session VALUES (1, '{"yeni":1}', 'x')"#)
        .unwrap();
    let k = s.open(&k.profile_id).unwrap().session;
    assert_eq!(s.practice_load(&k).unwrap(), None);
}

/// 0.8.10A: ders notu sıradan bir nottur; bağ çöpte, yedekte ve profil ayrımında korunur.
#[test]
fn ders_notu_derse_bagli_kalir() {
    let t = TestDir::new("ders-notu");
    let (s, k, kb) = note_session(&t);
    let ders = "cpp.c01-degisken";
    assert!(s.note_create(&k, Some("Kötü ders")).is_err());
    assert!(s.note_list(&k, false, None).unwrap().notes.is_empty());
    let n = s.note_create(&k, Some(ders)).unwrap();
    assert_eq!(n.lesson_id.as_deref(), Some(ders));
    s.note_save(&k, &n.id, 0, "Değişkenler", "Çok ÖNEMLİ: ilk değer ver.")
        .unwrap();
    s.note_create(&k, None).unwrap();
    let bagli = |k: &SessionKey, cop| {
        let l = s.note_list(k, cop, Some("önemli")).unwrap().notes;
        l.into_iter().map(|n| n.lesson_id).collect::<Vec<_>>()
    };
    assert_eq!(bagli(&k, false), [Some(ders.to_string())]);
    // Çöpe taşıma bağı silmez; geri alınca derse döner.
    s.note_action(&k, &n.id, "trash").unwrap();
    assert!(bagli(&k, false).is_empty());
    assert_eq!(bagli(&k, true), [Some(ders.to_string())]);
    s.note_action(&k, &n.id, "restore").unwrap();
    s.backup_create(&k, YedekTuru::Elle).unwrap();
    let ad = s.backup_list(&k.profile_id).unwrap()[0].ad.clone();
    s.note_action(&k, &n.id, "trash").unwrap();
    s.note_action(&k, &n.id, "purge").unwrap();
    assert!(bagli(&k, false).is_empty());
    s.backup_restore(&k.profile_id, &ad).unwrap();
    let kb = s.open(&kb.profile_id).unwrap().session;
    assert!(s.note_list(&kb, false, None).unwrap().notes.is_empty());
    let k = s.open(&k.profile_id).unwrap().session;
    assert_eq!(bagli(&k, false), [Some(ders.to_string())]);
    // Kalıcı silme bağı da siler.
    s.note_action(&k, &n.id, "trash").unwrap();
    s.note_empty_trash(&k).unwrap();
    s.close_active().unwrap();
    let yol = profile_path(&t.root(), &ProfileId::parse(&k.profile_id).unwrap());
    let kalan: i64 = db::connect(&yol, false)
        .unwrap()
        .query_row("SELECT COUNT(*) FROM note_lessons", [], |r| r.get(0))
        .unwrap();
    assert_eq!(kalan, 0);
}

/// 0.9.5: araç kayıtları profilde durur, başka profile geçmez, yedekle birlikte geri gelir.
#[test]
fn ogrenci_kayitlari_profilde_ve_yedekte_korunur() {
    let t = TestDir::new("ogrenci-kaydi");
    let (s, ka, kb) = note_session(&t);
    let k = |ad: &str, g: Option<&str>| StudentRecord {
        name: ad.into(),
        body: g.map(Into::into),
    };
    assert_eq!(s.records_load(&ka).unwrap(), vec![]);
    let ilk = vec![
        k("hedef", Some("{\"sayi\":3}")),
        k("soru-kayit/cpp", Some("{}")),
    ];
    s.records_save(&ka, &ilk).unwrap();
    assert_eq!(s.records_load(&ka).unwrap(), ilk);
    // Partide bir kayıt geçersizse hiçbiri yazılmaz.
    for kotu in [
        k("../x", Some("{}")),
        k("bozuk", Some("{")),
        k("b", Some(&"1".repeat((1 << 20) + 1))),
    ] {
        assert!(
            s.records_save(&ka, &[k("hedef", Some("null")), kotu])
                .is_err()
        );
    }
    assert_eq!(s.records_load(&ka).unwrap(), ilk);
    s.backup_create(&ka, YedekTuru::Elle).unwrap();
    let ad = s.backup_list(&ka.profile_id).unwrap()[0].ad.clone();
    s.records_save(&ka, &[k("hedef", None), k("soru-kayit/cpp", Some("[1]"))])
        .unwrap();
    assert_eq!(
        s.records_load(&ka).unwrap(),
        vec![k("soru-kayit/cpp", Some("[1]"))]
    );
    s.backup_restore(&ka.profile_id, &ad).unwrap();
    let ka = s.open(&ka.profile_id).unwrap().session;
    assert_eq!(s.records_load(&ka).unwrap(), ilk);
    let kb = s.open(&kb.profile_id).unwrap().session;
    assert_eq!(s.records_load(&kb).unwrap(), vec![]);
}

/// Daha yeni bir sürümün biçimindeki kayıt gösterilmez, silinmez ve üzerine yazılmaz.
#[test]
fn yeni_bicimdeki_ogrenci_kaydi_korunur() {
    let t = TestDir::new("yeni-kayit-bicimi");
    let (s, ka, _) = note_session(&t);
    let yol = t.root().join(&ka.profile_id).join(PROFILE_FILE);
    let c = rusqlite::Connection::open(&yol).unwrap();
    c.execute(
        "INSERT INTO student_records VALUES ('hedef', 2, '{}', 'x')",
        [],
    )
    .unwrap();
    assert_eq!(s.records_load(&ka).unwrap(), vec![]);
    for body in [None, Some("[]".to_string())] {
        s.records_save(
            &ka,
            &[StudentRecord {
                name: "hedef".into(),
                body,
            }],
        )
        .unwrap();
    }
    let kalan: (i64, String) = c
        .query_row("SELECT format, body FROM student_records", [], |r| {
            Ok((r.get(0)?, r.get(1)?))
        })
        .unwrap();
    assert_eq!(kalan, (2, "{}".into()));
}

mod yonetim_test {
    use super::yonetim::{Islem::*, Kapsam};
    use super::*;
    fn sifirla(hepsi: bool) -> yonetim::Islem {
        Sifirla {
            kapsam: Kapsam {
                egitim: (!hepsi).then(|| "cpp".into()),
                dersler: vec!["cpp.a".into()],
                projeler: vec!["cpp.p".into()],
                uygulamalar: vec!["is-cpp".into()],
                kelimeler: hepsi,
            },
        }
    }
    fn isaret(p: &Profiles, k: &SessionKey, d: &str) {
        p.lesson_mark(
            k,
            d,
            LessonProgress {
                completed: true,
                review: true,
            },
        )
        .unwrap();
    }
    #[test]
    fn duzenle_sil_ve_eski_oturum() {
        let t = TestDir::new("yonet");
        let p = Profiles::new(Some(t.root()));
        let a = p.create("Ada", 1).unwrap();
        let b = p.create("Bora", 2).unwrap();
        let k = p.open(a.id.as_str()).unwrap().session;
        isaret(&p, &k, "cpp.a");
        for ad in ["", "  ", "a\nb", &"a".repeat(41)] {
            assert!(
                p.yonet(
                    &k,
                    Duzenle {
                        ad: ad.into(),
                        avatar: 3
                    }
                )
                .is_err()
            );
        }
        assert_eq!(p.active().unwrap().unwrap().profile.display_name, "Ada");
        p.yonet(
            &k,
            Duzenle {
                ad: "Çağrı Şen".into(),
                avatar: 3,
            },
        )
        .unwrap();
        let ac = p.open(a.id.as_str()).unwrap();
        assert_eq!(ac.profile.avatar, 3);
        assert_eq!(ac.profile.display_name, "Çağrı Şen");
        assert!(p.lesson_progress(&ac.session, "cpp.a").unwrap().completed);
        let k = p.open(b.id.as_str()).unwrap().session;
        let model = t.root().join("ortak.gguf");
        fs::write(&model, "sahte").unwrap();
        assert!(
            p.yonet(
                &k,
                Sil {
                    onay: "Ada".into(),
                    yedek: false
                }
            )
            .is_err()
        );
        p.yonet(
            &k,
            Sil {
                onay: "Bora".into(),
                yedek: true,
            },
        )
        .unwrap();
        assert!(p.open(b.id.as_str()).is_err());
        assert!(p.records_save(&k, &[]).is_err());
        assert!(
            yedek_klasoru(&t.root(), b.id.as_str())
                .read_dir()
                .unwrap()
                .next()
                .is_some()
        );
        let k = p.open(a.id.as_str()).unwrap().session;
        assert!(p.lesson_progress(&k, "cpp.a").unwrap().completed);
        p.yonet(
            &k,
            Sil {
                onay: "Çağrı Şen".into(),
                yedek: false,
            },
        )
        .unwrap();
        assert!(p.list().profiles.is_empty());
        assert!(p.active().unwrap().is_none());
        assert!(model.exists());
    }
    #[test]
    fn kapsam_yedek_geri_donus() {
        let t = TestDir::new("sifirla");
        let p = Profiles::new(Some(t.root()));
        let a = p.create("Ada", 1).unwrap();
        let k = p.open(a.id.as_str()).unwrap().session;
        for d in ["cpp.a", "python.a", "asm.a", "tsql.a"] {
            isaret(&p, &k, d);
        }
        p.lesson_bookmark(&k, "cpp.a", true).unwrap();
        let n = p.note_create(&k, None).unwrap();
        p.note_save(&k, &n.id, n.revision, "not", "kişisel")
            .unwrap();
        p.project_save(&k, "cpp.p", 1, 0, "int main(){}", None)
            .unwrap();
        p.project_record(&k, "cpp.p", Some(r#"{"revision":1}"#), true, None)
            .unwrap();
        let kayit = |name: &str| StudentRecord {
            name: name.into(),
            body: Some(r#"{"taslak":"kod","not":"not","gecti":true}"#.into()),
        };
        let liste = [
            "soru-kayit/cpp",
            "soru-kayit/python",
            "uygulama-kayit/is-cpp",
            "kelime-kayit",
            "devre-kayit/a",
            "py-kayit/a",
            "hedef",
            "yardimci-kayit",
        ];
        p.records_save(&k, &liste.map(kayit)).unwrap();
        let donanim = StudentRecord {
            name: "donanim-kayit".into(),
            body: Some(r#"{"secim":{"ram":"ram-5"},"bulunan":["ram"]}"#.into()),
        };
        p.records_save(&k, &[donanim]).unwrap();
        p.yonet(&k, sifirla(false)).unwrap();
        assert!(p.yonet(&k, sifirla(true)).is_err());
        assert!(p.records_save(&k, &[kayit("soru-kayit/cpp")]).is_err());
        let k = p.open(a.id.as_str()).unwrap().session;
        assert!(!p.lesson_progress(&k, "cpp.a").unwrap().completed);
        for d in ["python.a", "asm.a", "tsql.a"] {
            assert!(p.lesson_progress(&k, d).unwrap().completed);
        }
        let l = p.records_load(&k).unwrap();
        assert_eq!(l.len(), 8);
        assert!(!l.iter().any(|r| r.name == "soru-kayit/cpp"));
        let y = p.backup_list(a.id.as_str()).unwrap().remove(0);
        assert!(y.saglam);
        p.yonet(&k, sifirla(true)).unwrap();
        let k = p.open(a.id.as_str()).unwrap().session;
        assert!(!p.lesson_progress(&k, "python.a").unwrap().completed);
        assert_eq!(p.note_open(&k, &n.id).unwrap().body, "kişisel");
        let l = p.records_load(&k).unwrap();
        assert_eq!(l.len(), 6);
        assert!(l.iter().any(|r| r.name == "donanim-kayit"
            && r.body.as_deref() == Some(r#"{"secim":{"ram":"ram-5"}}"#)));
        assert!(l.iter().any(|r| r.name == "uygulama-kayit/is-cpp"
            && r.body.as_ref().unwrap().contains("kod")
            && !r.body.as_ref().unwrap().contains("true")));
        let c = db::connect_read_only(&profile_path(&t.root(), &a.id)).unwrap();
        assert_eq!(
            c.query_row(
                "SELECT code FROM project_work WHERE status='devam'",
                [],
                |r| r.get::<_, String>(0)
            )
            .unwrap(),
            "int main(){}"
        );
        assert_eq!(
            c.query_row("SELECT bookmark FROM lesson_activity", [], |r| r
                .get::<_, i32>(0))
                .unwrap(),
            1
        );
        drop(c);
        p.backup_restore(a.id.as_str(), &y.ad).unwrap();
        let k = p.active().unwrap().unwrap().session;
        assert!(p.lesson_progress(&k, "cpp.a").unwrap().completed);
    }
    #[test]
    fn yedek_hatasinda_degismez() {
        let t = TestDir::new("yok");
        let p = Profiles::new(Some(t.root()));
        let a = p.create("Ada", 1).unwrap();
        let k = p.open(a.id.as_str()).unwrap().session;
        isaret(&p, &k, "cpp.a");
        fs::write(t.root().join("yedekler"), "engel").unwrap();
        assert!(p.yonet(&k, sifirla(true)).is_err());
        assert!(
            p.yonet(
                &k,
                Sil {
                    onay: "Ada".into(),
                    yedek: true
                }
            )
            .is_err()
        );
        assert!(p.lesson_progress(&k, "cpp.a").unwrap().completed);
    }

    #[test]
    fn korumali_veya_bilinmeyen_profil_silinemez() {
        let t = TestDir::new("koruma");
        let p = Profiles::new(Some(t.root()));
        let a = p.create("Ada", 1).unwrap();
        let k = p.open(a.id.as_str()).unwrap().session;
        let c = db::connect(&t.root().join(REGISTRY_FILE), false).unwrap();
        // Şema bugün yalnız none kabul ediyor. İleri sürümdeki korumayı yapay kayıtta taklit et.
        c.execute_batch(
            "PRAGMA ignore_check_constraints=ON;UPDATE profiles SET protection='protected'",
        )
        .unwrap();
        assert!(
            p.yonet(
                &k,
                Sil {
                    onay: "Ada".into(),
                    yedek: false
                }
            )
            .is_err()
        );
        assert!(profile_path(&t.root(), &a.id).exists());
        assert_eq!(p.list().profiles.len(), 1);
    }

    #[test]
    fn yarida_hata_iki_veritabanini_da_geri_alir() {
        let t = TestDir::new("yarida");
        let p = Profiles::new(Some(t.root()));
        let a = p.create("Ada", 1).unwrap();
        let k = p.open(a.id.as_str()).unwrap().session;
        isaret(&p, &k, "cpp.a");
        let c = db::connect(&t.root().join(REGISTRY_FILE), false).unwrap();
        c.execute_batch(
            "CREATE TRIGGER engel BEFORE DELETE ON profiles BEGIN SELECT RAISE(ABORT,'hata'); END;",
        )
        .unwrap();
        assert!(
            p.yonet(
                &k,
                Sil {
                    onay: "Ada".into(),
                    yedek: false
                }
            )
            .is_err()
        );
        assert_eq!(p.list().profiles.len(), 1);
        assert!(p.lesson_progress(&k, "cpp.a").unwrap().completed);
    }
}

/// 0130: silinen profilin yedeğinden yeni profil.
mod kurtar_test {
    use super::yonetim::Islem::Sil;
    use super::*;

    fn sil(p: &Profiles, k: &SessionKey, ad: &str, yedek: bool) {
        p.yonet(
            k,
            Sil {
                onay: ad.into(),
                yedek,
            },
        )
        .unwrap();
    }
    /// Bora kayıtlı kalır, Ada yedeğiyle silinir. Ada'nın eski kimliği döner.
    fn hazirla(t: &TestDir) -> (Profiles, String, String) {
        let p = Profiles::new(Some(t.root()));
        let b = p.create("Bora", 2).unwrap();
        let k = p.open(b.id.as_str()).unwrap().session;
        not_yaz(&p, &k, "Bora'nın notu");
        p.backup_create(&k, YedekTuru::Elle).unwrap();
        let a = p.create("Ada", 4).unwrap();
        let k = p.open(a.id.as_str()).unwrap().session;
        not_yaz(&p, &k, "Ada'nın notu");
        p.lesson_mark(
            &k,
            "cpp.a",
            LessonProgress {
                completed: true,
                review: false,
            },
        )
        .unwrap();
        let kayit = serde_json::from_value(
            serde_json::json!([{"name": "devre-kayit/x", "body": "{\"kod\":\"ğ\"}"}]),
        )
        .unwrap();
        let kayit: Vec<StudentRecord> = kayit;
        p.records_save(&k, &kayit).unwrap();
        sil(&p, &k, "Ada", true);
        (p, a.id.as_str().to_owned(), b.id.as_str().to_owned())
    }
    fn dosyalar(k: &Path) -> Vec<(String, Vec<u8>)> {
        let mut l: Vec<_> = fs::read_dir(k)
            .unwrap()
            .flatten()
            .map(|f| {
                (
                    f.file_name().into_string().unwrap(),
                    fs::read(f.path()).unwrap(),
                )
            })
            .collect();
        l.sort();
        l
    }
    fn json(p: &Profiles) -> serde_json::Value {
        serde_json::to_value(p.deleted_list().unwrap()).unwrap()
    }

    #[test]
    fn silinen_profil_yeni_kimlikle_geri_gelir_digerleri_degismez() {
        let t = TestDir::new("kurtar");
        let (p, a, b) = hazirla(&t);
        let bora = fs::read(profile_path(&t.root(), &ProfileId::parse(&b).unwrap())).unwrap();
        let once = dosyalar(&yedek_klasoru(&t.root(), &a));

        assert_eq!(p.deleted_count().unwrap(), 1);
        let l = json(&p);
        // Kayıtlı profilin yedeği bu listede görünmez.
        assert_eq!(l.as_array().unwrap().len(), 1);
        assert_eq!(l[0]["kimlik"], a.as_str());
        let y = &l[0]["yedekler"][0];
        assert_eq!(
            (&y["isim"], &y["avatar"], &y["durum"]),
            (&"Ada".into(), &4.into(), &"hazir".into())
        );
        assert_eq!(
            (&y["ders"], &y["notlar"], &y["proje"]),
            (&1.into(), &1.into(), &0.into())
        );
        assert!(!l.to_string().contains("notu"), "önizleme içerik göstermez");

        let ad = y["yedek"]["ad"].as_str().unwrap();
        let yeni = p.deleted_restore(&a, ad, "Ada (kurtarılan)", 5).unwrap();
        assert_ne!(yeni.id.as_str(), a);
        assert_eq!(
            (yeni.display_name.as_str(), yeni.avatar),
            ("Ada (kurtarılan)", 5)
        );
        assert_eq!(dosyalar(&yedek_klasoru(&t.root(), &a)), once);
        assert_eq!(
            fs::read(profile_path(&t.root(), &ProfileId::parse(&b).unwrap())).unwrap(),
            bora
        );

        // Uygulama yeniden açılmış gibi.
        drop(p);
        let p = Profiles::new(Some(t.root()));
        let k = p.open(yeni.id.as_str()).unwrap().session;
        assert_eq!(not_basliklari(&p, &k), ["Ada'nın notu"]);
        assert!(p.lesson_progress(&k, "cpp.a").unwrap().completed);
        assert_eq!(p.records_load(&k).unwrap().len(), 1);
        p.close_active().unwrap();
        let k = p.open(&b).unwrap().session;
        assert_eq!(not_basliklari(&p, &k), ["Bora'nın notu"]);
        // Profil açıkken kurtarma yapılmaz.
        assert!(p.deleted_restore(&a, ad, "Ada", 1).is_err());
        // Aynı yedekten ikinci kez kurmak ayrı bir profil oluşturur; adlar aynı olabilir.
        p.close_active().unwrap();
        let ikinci = p.deleted_restore(&a, ad, "Bora", 1).unwrap();
        assert_ne!(ikinci.id, yeni.id);
        assert_eq!(p.list().profiles.len(), 3);
    }

    #[test]
    fn kayitli_profilin_yedegi_ve_gecersiz_istek_reddedilir() {
        let t = TestDir::new("kurtar-red");
        let (p, a, b) = hazirla(&t);
        let ad = |id: &str| {
            fs::read_dir(yedek_klasoru(&t.root(), id))
                .unwrap()
                .flatten()
                .next()
                .unwrap()
                .file_name()
                .into_string()
                .unwrap()
        };
        assert!(p.deleted_restore(&b, &ad(&b), "Kopya", 0).is_err());
        assert!(p.deleted_restore(&a, &ad(&b), "Kopya", 0).is_err());
        assert!(
            p.deleted_restore(&a, "..\\profiller.sqlite", "Kopya", 0)
                .is_err()
        );
        assert!(p.deleted_restore("..", &ad(&a), "Kopya", 0).is_err());
        for (isim, simge) in [("  ", 0), ("a\nb", 0), ("Ada", 200)] {
            assert!(p.deleted_restore(&a, &ad(&a), isim, simge).is_err());
        }
        // Bora'nın yedeği Ada'nın klasörüne konsa bile açılmaz ve adı gösterilmez.
        fs::copy(
            yedek_klasoru(&t.root(), &b).join(ad(&b)),
            yedek_klasoru(&t.root(), &a).join(ad(&b)),
        )
        .unwrap();
        let l = json(&p);
        let yabanci = l[0]["yedekler"]
            .as_array()
            .unwrap()
            .iter()
            .find(|y| y["durum"] == "baska-profil")
            .unwrap()
            .clone();
        assert!(yabanci["isim"].is_null());
        assert!(p.deleted_restore(&a, &ad(&b), "Kopya", 0).is_err());
        assert_eq!(p.list().profiles.len(), 1);
    }

    #[test]
    fn bozuk_yeni_surum_ve_taninmayan_koruma_ayri_bildirilir() {
        let t = TestDir::new("kurtar-durum");
        let (p, a, _) = hazirla(&t);
        let k = yedek_klasoru(&t.root(), &a);
        let (ilk, veri) = dosyalar(&k).remove(0);
        let yaz = |sira: u32, sql: &str| {
            let g = k.join("gecici");
            fs::write(&g, &veri).unwrap();
            let c = rusqlite::Connection::open(&g).unwrap();
            c.execute_batch(sql).unwrap();
            c.close().unwrap();
            let v = fs::read(&g).unwrap();
            fs::remove_file(&g).unwrap();
            let ozet = praxbyte_cpplab::kum::sha256(&v).unwrap()[..32].to_ascii_lowercase();
            let ad = format!("elle-{sira:06}-20270101T000000Z-{ozet}.sqlite");
            fs::write(k.join(&ad), v).unwrap();
            ad
        };
        let yeni = yaz(7, "PRAGMA user_version=999");
        let koruma = yaz(
            8,
            "ALTER TABLE profile_meta ADD COLUMN protection TEXT DEFAULT 'parola'",
        );
        let bozuk = "elle-000009-20270101T000000Z-00000000000000000000000000000000.sqlite";
        fs::write(k.join(bozuk), b"bozuk").unwrap();
        let l = json(&p);
        let durum = |ad: &str| {
            l[0]["yedekler"]
                .as_array()
                .unwrap()
                .iter()
                .find(|y| y["yedek"]["ad"] == ad)
                .unwrap()["durum"]
                .clone()
        };
        assert_eq!(durum(&yeni), "yeni-surum");
        assert_eq!(durum(&koruma), "koruma-taninmiyor");
        assert_eq!(durum(bozuk), "bozuk");
        assert_eq!(durum(&ilk), "hazir");
        for ad in [&yeni, &koruma, bozuk] {
            assert!(p.deleted_restore(&a, ad, "Ada", 0).is_err());
        }
        assert_eq!(p.list().profiles.len(), 1);
        p.deleted_restore(&a, &ilk, "Ada", 0).unwrap();
    }

    #[test]
    fn yarida_kalan_kurtarma_iz_birakmaz_ve_yinelenebilir() {
        let t = TestDir::new("kurtar-yarim");
        let (p, a, _) = hazirla(&t);
        let k = yedek_klasoru(&t.root(), &a);
        let once = dosyalar(&k);
        let klasor = || {
            let mut l: Vec<_> = fs::read_dir(t.root())
                .unwrap()
                .flatten()
                .map(|f| f.file_name())
                .collect();
            l.sort();
            l
        };
        let kok = klasor();
        for n in ["kurtar-kopya", "kurtar-tasima", "kurtar-kayit"] {
            HATA_NOKTASI.set(Some(n));
            assert!(p.deleted_restore(&a, &once[0].0, "Ada", 0).is_err(), "{n}");
            assert_eq!(dosyalar(&k), once, "{n}");
            assert_eq!(klasor(), kok, "{n}");
            assert_eq!(p.list().profiles.len(), 1, "{n}");
        }
        p.deleted_restore(&a, &once[0].0, "Ada", 0).unwrap();
        assert_eq!(p.list().profiles.len(), 2);
    }

    #[test]
    fn kayit_okunamiyorsa_silinen_profil_tahmin_edilmez() {
        let t = TestDir::new("kurtar-kayit");
        let (p, a, _) = hazirla(&t);
        drop(p);
        fs::write(t.root().join(REGISTRY_FILE), b"bozuk kayit dosyasi").unwrap();
        let p = Profiles::new(Some(t.root()));
        assert!(p.deleted_count().is_err());
        assert!(p.deleted_list().is_err());
        assert!(p.deleted_restore(&a, "x", "Ada", 0).is_err());
    }
}
