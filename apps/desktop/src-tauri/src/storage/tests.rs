//! Yapay verilerle depolama testleri. Her test sistem geçici klasöründe kendi boş alanını kullanır.

use super::db::{self, Migration};
use super::registry::{PROFILE_MIGRATIONS, REGISTRY_MIGRATIONS, validate_name};
use super::*;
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

    assert!(reg.create_with_id(&id, "Yeni").is_err());
    assert_eq!(fs::read(&blocker).unwrap(), b"ilgisiz dosya");
    let list = reg.list_profiles().unwrap();
    assert_eq!(list.len(), 1);
    assert_eq!(list[0].id, keep.id);

    // Klasör yarı yolda oluşup dosya açılamazsa kayıt geri alınır ve yalnız o klasör silinir.
    let id2 = ProfileId::parse("ffeeddccbbaa99887766554433221100").unwrap();
    fs::remove_file(&blocker).unwrap();
    fs::create_dir_all(reg.root().join(id2.as_str())).unwrap();
    assert!(
        reg.create_with_id(&id2, "Yeni").is_err(),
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
