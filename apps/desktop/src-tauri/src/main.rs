#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

// C++ laboratuvarı arka ucu (0.7.3A). Kullanıcıya açık arayüz yok; öğrenci kodu kapalı.
mod cpplab;
// Gerçek 8086 laboratuvarı (0.6C.14G). Windows öncelikli; çekirdek sandığı yalnız Windows'ta derlenir.
mod bildirim;
mod bilesen;
mod lab;
mod placement;
#[cfg(windows)]
mod recovery;
mod settings;
// Test araçlarının gerçek öğrenci verisine ulaşmasını önler (0132).
mod sinama;
// Öğrencinin kendi sorgusu için bellekteki SQLite ortamı (0.9.5); profil veritabanından ayrıdır.
mod sqlmotor;
mod sqlortam;
mod storage;
mod window;
// Yerel yapay zekâ öğretmeninin çalışma ortamı (0.9.6); model isteğe bağlıdır.
#[cfg(windows)]
mod yapayzeka;
mod yapayzeka_indir;

use cpplab::{CalismaDto, CppHataDto, CppState, DerlemeDto, PaketDurumuDto};
use lab::{HataDto, KomutDto, LabAcildi, LabState, YanitDto};
use serde::Serialize;
use serde_json::Value;
use settings::{LoadResult, StartMode, WindowPrefs};
use std::path::PathBuf;
use std::sync::Mutex;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant};
use storage::{OpenedProfile, ProfileInfo, ProfileList, Profiles};
use tauri::{AppHandle, Emitter, Manager, RunEvent, State, WebviewWindow, WindowEvent};
use window::WindowControl;

// Laboratuvar oturumundaki bir panic yalnız o oturumu kapatır (catch_unwind). Bu, panic'in
// çözülerek (unwind) yayılmasını gerektirir; panic = "abort" ile her panic uygulamayı kapatırdı.
#[cfg(panic = "abort")]
compile_error!(
    "PraxByte panic = \"unwind\" ile derlenmelidir: laboratuvar hatası uygulamayı kapatmamalı (0.6C.14G)."
);
// Hata enjeksiyonu yalnız sınamalar içindir; ürün derlemesinde açılamaz.
#[cfg(all(not(debug_assertions), feature = "lab-hata-enjeksiyonu"))]
compile_error!("Laboratuvar hata enjeksiyonu release derlemesinde açılamaz.");
const _: () = assert!(
    cfg!(debug_assertions) || !praxbyte_lab8086::lab::HATA_ENJEKSIYONU,
    "Laboratuvar hata enjeksiyonu release derlemesinde açılamaz."
);
// C++ yalıtımsız kontrol koşusu yalnız geliştirme aracı içindir; uygulamada hiç açılmaz.
const _: () = assert!(
    !praxbyte_cpplab::KONTROL_KOSUSU,
    "C++ kontrol koşusu (yalıtımsız çalıştırma) uygulamada açılamaz."
);

/// Kapatma isteği (Alt+F4, görev çubuğu) arayüze bu olayla bildirilir.
const CLOSE_EVENT: &str = "pb-kapatma-istegi";
/// Arayüz isteği bu süre içinde almadıysa (sayfa yanıt vermiyor) kapatma engellenmez.
const CLOSE_ACK_TIMEOUT: Duration = Duration::from_secs(5);
/// Ölçüm araçları için tanılama sekmesini açar; kullanıcı arayüzünde varsayılan olarak gizlidir.
const MEASUREMENT_ENV: &str = "PRAXBYTE_OLCUM";

struct AppState {
    settings_dir: Option<PathBuf>,
    loaded: Mutex<LoadResult>,
    window: WindowControl,
    exit_confirmed: AtomicBool,
    close_requested_at: Mutex<Option<Instant>>,
    close_seen: AtomicBool,
    measurement: bool,
}

#[derive(Serialize)]
struct AppFlags {
    measurement: bool,
}

/// Python laboratuvarının işçisi (0.9.7) pencerenin kuralını devralmaz; kendi yanıtındaki kural
/// geçerlidir. WebAssembly derleyebilir ve yalnız uygulamanın kendi dosyalarını okuyabilir:
/// internete ve Rust komutlarına (ipc) ulaşamaz, metinden JavaScript üretemez.
/// Geliştirme sunucusunda aynı kural `vite.config.ts` içindedir.
const PYTHON_CSP: &str =
    "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'";

fn python_iscisi(yol: &str) -> bool {
    yol.starts_with("/assets/pythonIsci-") && yol.ends_with(".js")
}

#[tauri::command]
fn system_check() -> &'static str {
    "praxbyte:ok"
}

#[tauri::command]
fn app_flags(state: State<AppState>) -> AppFlags {
    AppFlags {
        measurement: state.measurement,
    }
}

#[tauri::command]
fn settings_load(state: State<AppState>) -> Value {
    let loaded = state.loaded.lock().expect("ayar kilidi");
    serde_json::to_value(&*loaded).unwrap_or(Value::Null)
}

#[tauri::command]
fn settings_save(state: State<AppState>, document: Value) -> Result<(), String> {
    let dir = state
        .settings_dir
        .as_deref()
        .ok_or("Ayar klasörü bulunamadı.")?;
    settings::save(dir, &document)?;
    *state.loaded.lock().expect("ayar kilidi") = LoadResult {
        document: Some(document),
        recovered: false,
    };
    Ok(())
}

fn parse_mode(mode: &str) -> Result<StartMode, String> {
    serde_json::from_value(Value::String(mode.into()))
        .map_err(|_| "Bilinmeyen pencere modu.".to_string())
}

#[tauri::command]
fn window_info(window: WebviewWindow) -> window::WindowInfo {
    window::info(&window)
}

#[tauri::command]
fn window_set_mode(
    window: WebviewWindow,
    state: State<AppState>,
    mode: String,
) -> Result<&'static str, String> {
    window::set_mode(&window, &state.window, parse_mode(&mode)?)?;
    Ok(window::current_mode(&window))
}

#[tauri::command]
fn window_toggle_fullscreen(
    window: WebviewWindow,
    state: State<AppState>,
) -> Result<&'static str, String> {
    window::toggle_fullscreen(&window, &state.window)?;
    Ok(window::current_mode(&window))
}

#[tauri::command]
fn window_move_to_monitor(
    window: WebviewWindow,
    state: State<AppState>,
    id: String,
) -> Result<&'static str, String> {
    window::move_to_monitor(&window, &state.window, &id)?;
    Ok(window::current_mode(&window))
}

// Profil komutları (0.6C.2): yalnız tipli işlemler; SQL, yol veya dosya erişimi yok.
// Hata iletileri kullanıcı yolu içermez (storage::StorageError).
const NAME_INPUT_MAX_BYTES: usize = 400;

#[tauri::command]
fn profile_list(profiles: State<Profiles>) -> ProfileList {
    profiles.list()
}

#[tauri::command]
fn profile_create(
    profiles: State<Profiles>,
    name: String,
    avatar: u8,
) -> Result<ProfileInfo, String> {
    if name.len() > NAME_INPUT_MAX_BYTES {
        return Err("Profil adı çok uzun.".into());
    }
    profiles.create(&name, avatar).map_err(|e| e.to_string())
}

#[tauri::command]
fn profile_open(
    profiles: State<Profiles>,
    lab: State<LabState>,
    cpp: State<CppState>,
    id: String,
) -> Result<OpenedProfile, String> {
    // Profil değişince laboratuvar oturumu kapanır; eski profilin sonuçları yeni profile ulaşmaz.
    lab.profil_degisti();
    cpp.profil_degisti();
    profiles.open(&id).map_err(|e| e.to_string())
}

#[tauri::command]
fn profile_active(profiles: State<Profiles>) -> Result<Option<OpenedProfile>, String> {
    profiles.active().map_err(|e| e.to_string())
}

#[tauri::command]
async fn recovery_copy(window: WebviewWindow, code: String) -> Result<recovery::Rapor, ()> {
    #[cfg(windows)]
    {
        let owner = window.hwnd().map_err(|_| ())?.0 as usize;
        let klasor = window.state::<AppState>().settings_dir.clone();
        let rapor = tauri::async_runtime::spawn_blocking(move || {
            // Başlangıç ayrı yazılır: pencere hiç dönmezse hangi aşamada kalındığı görünür.
            kapanis_tanisi(
                klasor.as_deref(),
                &format!("kurtarma basladi com={}", recovery::com_kipi()),
            );
            recovery::save(owner, recovery::KURTARMA, &code)
        })
        .await
        .map_err(|_| ())?;
        // Yalnız aşama adları yazılır; dosya adı ve içerik yazılmaz.
        let state = window.state::<AppState>();
        kapanis_tanisi(state.settings_dir.as_deref(), &rapor.tani());
        Ok(rapor)
    }
    #[cfg(not(windows))]
    {
        let _ = (window, code);
        Err(())
    }
}

#[tauri::command]
async fn workspace_load(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
) -> Result<storage::Workspace, String> {
    profiles.workspace(&session).map_err(|e| e.to_string())
}

#[tauri::command]
async fn draft_save(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    revision: i64,
    draft: storage::Draft,
) -> Result<i64, String> {
    profiles
        .save_draft(&session, revision, &draft)
        .map_err(|e| e.to_string())
}

/// Laboratuvar dosyasını siler (`lab-`); C++ dosyası (`cpp-`) çöp kutusuna taşınır.
#[tauri::command]
async fn draft_delete(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    revision: i64,
    id: String,
) -> Result<i64, String> {
    profiles
        .delete_draft(&session, revision, &id)
        .map_err(|e| e.to_string())
}

/// C++ çalışma dosyasını yeniden adlandırır (yalnız `cpp-` kimlikleri, etkin profil).
#[tauri::command]
async fn cpp_file_rename(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    revision: i64,
    old: String,
    new: String,
) -> Result<i64, String> {
    profiles
        .cpp_rename(&session, revision, &old, &new)
        .map_err(|e| e.to_string())
}

/// Çöp kutusundaki C++ dosyaları (ad ve silinme zamanı; içerik gönderilmez).
#[tauri::command]
async fn cpp_file_trash(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
) -> Result<Vec<storage::CopDosyasi>, String> {
    profiles.cpp_trash(&session).map_err(|e| e.to_string())
}

#[tauri::command]
async fn cpp_file_restore(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    revision: i64,
    id: String,
) -> Result<i64, String> {
    profiles
        .cpp_restore(&session, revision, &id)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn cpp_file_purge(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    revision: i64,
    id: String,
) -> Result<i64, String> {
    profiles
        .cpp_purge(&session, revision, &id)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn note_list(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    trash: bool,
    query: Option<String>,
) -> Result<storage::NoteList, String> {
    profiles
        .note_list(&session, trash, query.as_deref())
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn note_open(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    id: String,
) -> Result<storage::Note, String> {
    profiles.note_open(&session, &id).map_err(|e| e.to_string())
}

#[tauri::command]
async fn note_create(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    lesson: Option<String>,
) -> Result<storage::Note, String> {
    profiles
        .note_create(&session, lesson.as_deref())
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn note_save(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    id: String,
    revision: i64,
    title: String,
    body: String,
) -> Result<storage::Saved, String> {
    profiles
        .note_save(&session, &id, revision, &title, &body)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn note_action(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    id: String,
    action: String,
) -> Result<(), String> {
    profiles
        .note_action(&session, &id, &action)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn lesson_progress(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    lesson_id: String,
) -> Result<storage::LessonProgress, String> {
    profiles
        .lesson_progress(&session, &lesson_id)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn lesson_mark(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    lesson_id: String,
    completed: bool,
    review: bool,
) -> Result<storage::LessonProgress, String> {
    profiles
        .lesson_mark(
            &session,
            &lesson_id,
            storage::LessonProgress { completed, review },
        )
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn exercise_review_list(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    lesson_id: String,
) -> Result<Vec<storage::ReviewItem>, String> {
    profiles
        .review_list(&session, &lesson_id)
        .map_err(|e| e.to_string())
}

/// Ders işaretleri, soru geçmişi ve ders ziyaretleri tek yanıtta (0.8.7).
#[tauri::command]
async fn learning_state(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
) -> Result<storage::LearningState, String> {
    profiles.learning_state(&session).map_err(|e| e.to_string())
}

#[tauri::command]
async fn exercise_attempt(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    attempt: storage::Attempt,
    practice: Option<storage::PracticeSession>,
) -> Result<(), String> {
    profiles
        .exercise_attempt(&session, &attempt, practice.as_ref())
        .map_err(|e| e.to_string())
}

/// Soru bankası, sınav ve uygulamalı çalışma gibi öğrenci kayıtları (0.9.5).
#[tauri::command]
async fn records_load(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
) -> Result<Vec<storage::StudentRecord>, String> {
    profiles.records_load(&session).map_err(|e| e.to_string())
}

#[tauri::command]
async fn records_save(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    records: Vec<storage::StudentRecord>,
) -> Result<(), String> {
    profiles
        .records_save(&session, &records)
        .map_err(|e| e.to_string())
}

/// Yarım kalan pratik oturumu (0.8.9D).
#[tauri::command]
async fn practice_load(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
) -> Result<Option<storage::SavedPractice>, String> {
    profiles.practice_load(&session).map_err(|e| e.to_string())
}

#[tauri::command]
async fn practice_save(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    practice: Option<storage::PracticeSession>,
) -> Result<(), String> {
    profiles
        .practice_save(&session, practice.as_ref())
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn lesson_visit(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    lesson_id: String,
    section: Option<String>,
    seen: bool,
) -> Result<(), String> {
    profiles
        .lesson_visit(&session, &lesson_id, section.as_deref(), seen)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn lesson_bookmark(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    lesson_id: String,
    on: bool,
) -> Result<(), String> {
    profiles
        .lesson_bookmark(&session, &lesson_id, on)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn project_list(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
) -> Result<Vec<storage::ProjectSummary>, String> {
    profiles.project_list(&session).map_err(|e| e.to_string())
}

#[tauri::command]
async fn project_open(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    project_id: String,
) -> Result<Option<storage::ProjectWork>, String> {
    profiles
        .project_open(&session, &project_id)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn project_save(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    project_id: String,
    content_version: u32,
    revision: i64,
    code: String,
    recovery: Option<String>,
) -> Result<storage::ProjectSaved, String> {
    profiles
        .project_save(
            &session,
            &project_id,
            content_version,
            revision,
            &code,
            recovery.as_deref(),
        )
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn project_version_create(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    project_id: String,
    kind: String,
    name: String,
    code: String,
) -> Result<storage::VersionMeta, String> {
    profiles
        .project_version_create(&session, &project_id, &kind, &name, &code)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn project_version_get(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    project_id: String,
    version_id: i64,
) -> Result<String, String> {
    profiles
        .project_version_get(&session, &project_id, version_id)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn project_record(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    project_id: String,
    last_eval: Option<String>,
    passed: bool,
    help_level: Option<u8>,
) -> Result<(storage::ProjectSummary, Option<storage::VersionMeta>), String> {
    profiles
        .project_record(
            &session,
            &project_id,
            last_eval.as_deref(),
            passed,
            help_level,
        )
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn note_empty_trash(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
) -> Result<usize, String> {
    profiles
        .note_empty_trash(&session)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn note_cleanup(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    days: u32,
) -> Result<usize, String> {
    profiles
        .note_cleanup(&session, days)
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn profile_close(
    profiles: State<Profiles>,
    lab: State<LabState>,
    cpp: State<CppState>,
) -> Result<(), String> {
    lab.profil_degisti();
    cpp.profil_degisti();
    profiles.close_active().map_err(|e| e.to_string())
}

// Laboratuvar komutları (0.6C.14G). Yalnız tipli işlemler; yol, dosya veya süreç belirtilemez.
// Engelleyen işler (iş parçacığı bekleme, yanıt bekleme) engelleyen iş havuzunda yapılır.

fn havuz_hatasi(e: impl std::fmt::Display) -> HataDto {
    HataDto::yeni("sistem", format!("Laboratuvar isteği tamamlanamadı: {e}"))
}

#[allow(clippy::result_large_err)] // HataDto IPC başına bir kez oluşur.
#[tauri::command]
async fn lab_open(
    app: AppHandle,
    profiles: State<'_, Profiles>,
    lab: State<'_, LabState>,
    session: storage::SessionKey,
) -> Result<LabAcildi, HataDto> {
    let profil_hatasi = |e: storage::StorageError| HataDto::yeni("profil", e.to_string());
    profiles.verify(&session).map_err(profil_hatasi)?;
    let st = lab.inner().clone();
    let key = (session.profile_id.clone(), session.epoch);
    let id = tauri::async_runtime::spawn_blocking(move || st.ac(lab::pencereye(app), key))
        .await
        .map_err(havuz_hatasi)??;
    // Açılış sırasında profil değiştiyse oturum hemen kapatılır.
    if let Err(e) = profiles.verify(&session) {
        lab.profil_degisti();
        return Err(profil_hatasi(e));
    }
    Ok(LabAcildi::yeni(id))
}

#[allow(clippy::result_large_err)] // HataDto IPC başına bir kez oluşur.
#[tauri::command]
async fn lab_close(lab: State<'_, LabState>, oturum: u64) -> Result<(), HataDto> {
    let st = lab.inner().clone();
    tauri::async_runtime::spawn_blocking(move || st.kapat(oturum))
        .await
        .map_err(havuz_hatasi)?
}

#[allow(clippy::result_large_err)] // HataDto IPC başına bir kez oluşur.
#[tauri::command]
async fn lab_command(
    lab: State<'_, LabState>,
    session: storage::SessionKey,
    oturum: u64,
    komut: KomutDto,
) -> Result<YanitDto, HataDto> {
    let k = komut.lab()?;
    let st = lab.inner().clone();
    let key = (session.profile_id, session.epoch);
    tauri::async_runtime::spawn_blocking(move || st.komut(oturum, &key, k))
        .await
        .map_err(havuz_hatasi)?
}

// C++ laboratuvarı komutları (0.7.3A). Ön yüz yalnız kaynak metni, standart girdi ve kimlik
// gönderir; yol, seçenek veya süreç belirleyemez. Engelleyen işler iş havuzunda yapılır.

fn cpp_havuz_hatasi(e: impl std::fmt::Display) -> CppHataDto {
    CppHataDto {
        tur: "sistem".into(),
        mesaj: format!("C++ isteği tamamlanamadı: {e}"),
    }
}

#[tauri::command]
async fn cpp_durum(cpp: State<'_, CppState>) -> Result<PaketDurumuDto, CppHataDto> {
    let lab = cpp.lab()?.clone();
    tauri::async_runtime::spawn_blocking(move || cpplab::paket_durumu(&lab))
        .await
        .map_err(cpp_havuz_hatasi)
}

#[tauri::command]
async fn cpp_ac(
    profiles: State<'_, Profiles>,
    cpp: State<'_, CppState>,
    session: storage::SessionKey,
) -> Result<(u64, Option<CppHataDto>), CppHataDto> {
    let profil_hatasi = |e: storage::StorageError| CppHataDto {
        tur: "profil".into(),
        mesaj: e.to_string(),
    };
    profiles.verify(&session).map_err(profil_hatasi)?;
    let lab = cpp.lab()?.clone();
    let key = (session.profile_id.clone(), session.epoch);
    let acilis = lab.acmayi_baslat();
    let (id, hata) = tauri::async_runtime::spawn_blocking(move || {
        lab.paketlerle_ac(acilis, key, cpplab::KULLANICI_KODU)
    })
    .await
    .map_err(cpp_havuz_hatasi)?
    .map_err(CppHataDto::from)?;
    // Açılış sırasında profil değiştiyse oturum hemen kapatılır.
    if let Err(e) = profiles.verify(&session) {
        let _ = cpp.lab()?.kapat(id);
        return Err(profil_hatasi(e));
    }
    Ok((id, hata.map(Into::into)))
}

#[tauri::command]
async fn cpp_derle(
    app: AppHandle,
    cpp: State<'_, CppState>,
    session: storage::SessionKey,
    oturum: u64,
    kaynak: String,
) -> Result<DerlemeDto, CppHataDto> {
    cpplab::kaynak_izinli(&kaynak)?;
    let lab = cpp.lab()?.clone();
    let key = (session.profile_id, session.epoch);
    tauri::async_runtime::spawn_blocking(move || {
        let yay = cpplab::pencereye(app, lab.clone());
        lab.derle(oturum, &key, &kaynak, &yay)
    })
    .await
    .map_err(cpp_havuz_hatasi)?
    .map(DerlemeDto::from)
    .map_err(CppHataDto::from)
}

/// 0.7.7B: kaydedilmiş dosyayı derler. Ön yüz metin göndermez; yalnız belge kimliği ve kayıt
/// sürümü verir. `KULLANICI_KODU` kapalıyken her istek reddedilir. Dosya hiçbir durumda yerel
/// derleyiciye gitmez (0.7.10B).
#[tauri::command]
async fn cpp_dosya_derle(
    app: AppHandle,
    profiles: State<'_, Profiles>,
    cpp: State<'_, CppState>,
    session: storage::SessionKey,
    oturum: u64,
    belge: String,
    revizyon: i64,
) -> Result<cpplab::DosyaDerlemeDto, CppHataDto> {
    let kaynak = cpplab::dosya_kaynagi(
        cpplab::KULLANICI_KODU,
        &profiles,
        &session,
        &belge,
        revizyon,
    )?;
    let lab = cpp.lab()?.clone();
    let key = (session.profile_id, session.epoch);
    let derleme = tauri::async_runtime::spawn_blocking(move || {
        let yay = cpplab::pencereye(app, lab.clone());
        lab.derle_ogrenci(oturum, &key, &kaynak, &yay)
    })
    .await
    .map_err(cpp_havuz_hatasi)??;
    Ok(cpplab::DosyaDerlemeDto {
        derleme: derleme.into(),
        belge,
        revizyon,
    })
}

/// C laboratuvarı (0.9.7): programı C17 olarak derler. Metin ekrandan gelir; C dosyaları ayrı
/// bir kayıt türüdür. Güvenlik sınırı kaynağın yeri değil, derleyicinin ve programın C++
/// hattıyla aynı yalıtımda çalışmasıdır. Çalıştırma `cpp_calistir` iledir.
#[tauri::command]
async fn c_derle(
    app: AppHandle,
    cpp: State<'_, CppState>,
    session: storage::SessionKey,
    oturum: u64,
    kaynak: String,
) -> Result<cpplab::DerlemeDto, CppHataDto> {
    cpplab::ogrenci_izni()?;
    let lab = cpp.lab()?.clone();
    let key = (session.profile_id, session.epoch);
    tauri::async_runtime::spawn_blocking(move || {
        let yay = cpplab::pencereye(app, lab.clone());
        lab.derle_c(oturum, &key, &kaynak, &yay)
    })
    .await
    .map_err(cpp_havuz_hatasi)?
    .map(Into::into)
    .map_err(Into::into)
}

/// Arduino taslağı (0.9.7): ekranın küçük Arduino kitaplığıyla birleştirdiği metni öğrenci programı olarak derler.
/// Yalıtım, sınırlar ve çalıştırma C++ ve C ile aynıdır; gerçek karta ya da seri porta erişim yoktur.
#[tauri::command]
async fn arduino_derle(
    app: AppHandle,
    cpp: State<'_, CppState>,
    session: storage::SessionKey,
    oturum: u64,
    kaynak: String,
) -> Result<cpplab::DerlemeDto, CppHataDto> {
    cpplab::ogrenci_izni()?;
    let lab = cpp.lab()?.clone();
    let key = (session.profile_id, session.epoch);
    tauri::async_runtime::spawn_blocking(move || {
        let yay = cpplab::pencereye(app, lab.clone());
        lab.derle_ogrenci(oturum, &key, &kaynak, &yay)
    })
    .await
    .map_err(cpp_havuz_hatasi)?
    .map(Into::into)
    .map_err(Into::into)
}

#[tauri::command]
async fn cpp_calistir(
    app: AppHandle,
    cpp: State<'_, CppState>,
    session: storage::SessionKey,
    oturum: u64,
    derleme: u64,
    girdi: String,
    etkilesimli: Option<bool>,
) -> Result<CalismaDto, CppHataDto> {
    let lab = cpp.lab()?.clone();
    let key = (session.profile_id, session.epoch);
    tauri::async_runtime::spawn_blocking(move || {
        let yay = cpplab::pencereye(app.clone(), lab.clone());
        if etkilesimli == Some(true) {
            // 0.7.3F: çalışırken girdi alınır, çıktı canlı iletilir.
            let (canli, son) = cpplab::canli_yayici(app, lab.clone(), oturum);
            let r = lab.calistir_etkilesimli(oturum, &key, derleme, &girdi, &yay, canli);
            son();
            r
        } else {
            lab.calistir(oturum, &key, derleme, &girdi, &yay)
        }
    })
    .await
    .map_err(cpp_havuz_hatasi)?
    .map(CalismaDto::from)
    .map_err(CppHataDto::from)
}

/// İzinli sabit örnekler (ad, kaynak). Ön yüz kaynağın kopyasını tutmaz; derlemeye gönderilen
/// metin buradan gelir ve `cpp_derle` yine birebir karşılaştırır (0.7.3B).
#[tauri::command]
fn cpp_ornekler() -> Vec<cpplab::OrnekDto> {
    cpplab::ornekler()
}

/// 0.7.3F: süren etkileşimli programa girdi gönderir; `metin` yoksa girdi kapatılır.
#[tauri::command]
fn cpp_girdi(
    cpp: State<'_, CppState>,
    oturum: u64,
    istek: u64,
    metin: Option<String>,
) -> Result<bool, CppHataDto> {
    cpp.lab()?
        .girdi_gonder(oturum, istek, metin.as_deref())
        .map_err(CppHataDto::from)
}

#[tauri::command]
fn cpp_iptal(cpp: State<'_, CppState>, oturum: u64, istek: u64) -> Result<bool, CppHataDto> {
    cpp.lab()?.iptal(oturum, istek).map_err(CppHataDto::from)
}

#[tauri::command]
async fn cpp_kapat(cpp: State<'_, CppState>, oturum: u64) -> Result<(), CppHataDto> {
    let lab = cpp.lab()?.clone();
    tauri::async_runtime::spawn_blocking(move || lab.kapat(oturum))
        .await
        .map_err(cpp_havuz_hatasi)?
        .map_err(CppHataDto::from)
}

// Profil yedekleri (0.7.14B). Dosya işleri iş havuzunda yapılır; pencere beklemez. Arayüz yol
// göndermez, yalnız listeden aldığı yedek adını gönderir.
async fn yedek_isi<T: Send + 'static>(
    app: AppHandle,
    is: impl FnOnce(&Profiles) -> storage::Result<T> + Send + 'static,
) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(move || is(&app.state::<Profiles>()))
        .await
        .map_err(|_| "Yedekleme işlemi tamamlanamadı.".to_string())?
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn profile_manage(
    app: AppHandle,
    session: storage::SessionKey,
    islem: storage::yonetim::Islem,
) -> Result<(), String> {
    yedek_isi(app, move |p| p.yonet(&session, islem)).await
}

#[tauri::command]
async fn backup_list(
    app: AppHandle,
    profile_id: String,
) -> Result<Vec<storage::YedekBilgisi>, String> {
    yedek_isi(app, move |p| p.backup_list(&profile_id)).await
}

#[tauri::command]
async fn backup_create(
    app: AppHandle,
    session: storage::SessionKey,
    automatic: bool,
) -> Result<storage::YedekSonucu, String> {
    let tur = if automatic {
        storage::YedekTuru::Otomatik
    } else {
        storage::YedekTuru::Elle
    };
    yedek_isi(app, move |p| p.backup_create(&session, tur)).await
}

#[tauri::command]
async fn backup_restore(
    app: AppHandle,
    lab: State<'_, LabState>,
    cpp: State<'_, CppState>,
    profile_id: String,
    name: String,
) -> Result<(), String> {
    lab.profil_degisti();
    cpp.profil_degisti();
    yedek_isi(app, move |p| p.backup_restore(&profile_id, &name)).await
}

#[tauri::command]
async fn deleted_profile_count(app: AppHandle) -> Result<usize, String> {
    yedek_isi(app, |p| p.deleted_count()).await
}

#[tauri::command]
async fn deleted_profile_list(app: AppHandle) -> Result<Vec<storage::Silinen>, String> {
    yedek_isi(app, |p| p.deleted_list()).await
}

#[tauri::command]
async fn deleted_profile_restore(
    app: AppHandle,
    profile_id: String,
    backup: String,
    name: String,
    avatar: u8,
) -> Result<storage::ProfileInfo, String> {
    yedek_isi(app, move |p| {
        p.deleted_restore(&profile_id, &backup, &name, avatar)
    })
    .await
}

#[tauri::command]
async fn backup_delete(
    app: AppHandle,
    session: storage::SessionKey,
    name: String,
) -> Result<(), String> {
    yedek_isi(app, move |p| p.backup_delete(&session, &name)).await
}

#[tauri::command]
fn profile_settings_save(
    profiles: State<Profiles>,
    session: storage::SessionKey,
    document: Value,
) -> Result<(), String> {
    profiles
        .save_settings(&session, &document)
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn profile_auto_open_set(profiles: State<Profiles>, enabled: bool) -> Result<(), String> {
    profiles.set_auto_open(enabled).map_err(|e| e.to_string())
}

/// "Masaüstüne dön": yalnız PraxByte küçültülür; diğer pencerelere dokunulmaz.
#[tauri::command]
fn window_minimize(window: WebviewWindow) -> Result<(), String> {
    window.minimize().map_err(|e| e.to_string())
}

/// Ayarlar > Erişilebilirlik > Arayüz yazı boyutu: bütün arayüzü yakınlaştırır.
#[tauri::command]
fn window_set_zoom(window: WebviewWindow, percent: u32) -> Result<(), String> {
    if ![100, 110, 125, 150].contains(&percent) {
        return Err("Desteklenmeyen yazı boyutu.".into());
    }
    window
        .set_zoom(f64::from(percent) / 100.0)
        .map_err(|e| e.to_string())
}

/// Arayüz kapatma isteğini aldı ve çıkış panelini gösterdi.
#[tauri::command]
fn close_request_seen(state: State<AppState>) {
    state.close_seen.store(true, Ordering::Relaxed);
}

/// Kapanışın aksadığı an ayar klasöründeki `kapanis-tanisi.txt` dosyasına yazılır (0.9.8). Yalnız saat,
/// aşama ve ekran adı tutulur; dosya adı, kod ya da profil bilgisi yazılmaz. Son 40 satır saklanır.
fn kapanis_tanisi(klasor: Option<&std::path::Path>, asama: &str) {
    let Some(k) = klasor else { return };
    let yol = k.join("kapanis-tanisi.txt");
    let eski = std::fs::read_to_string(&yol).unwrap_or_default();
    let an = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map_or(0, |d| d.as_secs());
    let mut l: Vec<&str> = eski.lines().collect();
    let yeni = format!("{an} {asama}");
    l.push(&yeni);
    let bas = l.len().saturating_sub(40);
    let _ = std::fs::create_dir_all(k);
    let _ = std::fs::write(&yol, l[bas..].join("\n") + "\n");
}

/// Arayüz, çıkış penceresini ilk istekte gösteremediğini bildirir.
#[tauri::command]
fn close_request_problem(asama: String, state: State<AppState>) {
    let temiz: String = asama
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || matches!(c, ' ' | '-' | '=' | '#' | '.'))
        .take(160)
        .collect();
    kapanis_tanisi(state.settings_dir.as_deref(), &temiz);
}

/// Kullanıcı çıkışı onayladı. Bayrak yeniden onay döngüsünü önler.
#[tauri::command]
fn app_exit(app: tauri::AppHandle, state: State<AppState>) {
    state.exit_confirmed.store(true, Ordering::Relaxed);
    app.exit(0);
}

/// Kapatma isteği arayüze yönlendirilir. Çıkış onaylandıysa veya arayüz yanıt vermiyorsa
/// kapanma engellenmez; böylece uygulama asla kapatılamaz hale gelmez.
fn should_prevent_close(state: &AppState) -> bool {
    if state.exit_confirmed.load(Ordering::Relaxed) {
        return false;
    }
    let mut requested = state.close_requested_at.lock().expect("kapatma kilidi");
    let unresponsive = requested.is_some_and(|at| {
        !state.close_seen.load(Ordering::Relaxed) && at.elapsed() > CLOSE_ACK_TIMEOUT
    });
    if unresponsive {
        return false;
    }
    *requested = Some(Instant::now());
    state.close_seen.store(false, Ordering::Relaxed);
    true
}

/// Arayüz isteği bir buçuk saniyede görmediyse istek bir kez daha gönderilir: tek bir kayıp olay
/// kullanıcıyı ikinci kez Alt+F4'e basmak zorunda bırakmaz (0.9.8).
fn kapatmayi_izle(webview: tauri::WebviewWindow) {
    std::thread::spawn(move || {
        std::thread::sleep(Duration::from_millis(1500));
        let state = webview.state::<AppState>();
        if state.close_seen.load(Ordering::Relaxed) || state.exit_confirmed.load(Ordering::Relaxed)
        {
            return;
        }
        kapanis_tanisi(state.settings_dir.as_deref(), "gorulmedi yinelendi");
        let _ = webview.emit(CLOSE_EVENT, ());
    });
}

fn main() {
    // Yönetici onayıyla açılan kurulum süreci: pencere, profil ve ayar açılmaz.
    let mut arg = std::env::args_os().skip(1);
    if arg.next().is_some_and(|a| a == bilesen::KIP) {
        std::process::exit(bilesen::yukseltilmis(&arg.collect::<Vec<_>>()));
    }
    if !sinama::webview_uygun() {
        eprintln!(
            "PRAXBYTE_SINAMA=1: WEBVIEW2_USER_DATA_FOLDER bir sınama alanı değil; uygulama açılmadı."
        );
        std::process::exit(3);
    }
    // Tauri'nin varsayılan eşzamansız havuzu mantıksal işlemci sayısı kadar iş parçacığı açar
    // (bu bilgisayarda 24). Uygulamanın eşzamansız işi çok az olduğu için iki iş parçacığı yeterli.
    // Ölçüm: Raporlar/0005-ClaudeCode.md (uygulama sürecinde iş parçacığı 33 -> 13).
    let runtime = tokio::runtime::Builder::new_multi_thread()
        .worker_threads(2)
        .enable_all()
        .thread_name("praxbyte-async")
        .build()
        .expect("PraxByte eşzamansız çalışma ortamı başlatılamadı");
    tauri::async_runtime::set(runtime.handle().clone());

    tauri::Builder::default()
        .setup(|app| {
            let settings_dir = settings::resolve_dir(app.path().app_config_dir().ok());
            let loaded = settings_dir
                .as_deref()
                .map(settings::load)
                .unwrap_or(LoadResult {
                    document: None,
                    recovered: false,
                });
            let prefs = loaded
                .document
                .as_ref()
                .map(WindowPrefs::from_document)
                .unwrap_or_default();
            // Laboratuvar durumu boş başlar: işlemci ve iş parçacığı lab_open ile oluşur.
            // NASM uygulamanın kaynak klasöründen çözülür (geliştirme klasörüne bağlı değil).
            app.manage(LabState::yeni(lab::nasm_coz(
                app.path().resource_dir().ok().as_deref(),
            )));
            // C++ laboratuvarı boş başlar: iş parçacığı ve süreç cpp_ac/cpp_derle ile oluşur.
            app.manage(sqlortam::SqlState::default());
            // Gerçek MySQL ve SQL Server yalnız öğrenci isteyince açılır.
            app.manage(sqlmotor::Motorlar::yeni(sqlmotor::klasor_coz(
                app.path().app_local_data_dir().ok(),
            )));
            app.manage(CppState::urun());
            app.manage(bilesen::Bilesenler::yeni(bilesen::klasor_coz(
                app.path().app_local_data_dir().ok(),
            )));
            // Yapay zekâ boş başlar: süreç yalnız öğrenci isteyince yz_ac ile açılır.
            app.manage(yapayzeka::YapayZeka::yeni(yapayzeka::klasor_coz(
                app.path().app_local_data_dir().ok(),
            )));
            app.manage(Profiles::new(storage::resolve_root(
                app.path().app_data_dir().ok(),
            )));
            app.manage(AppState {
                settings_dir,
                loaded: Mutex::new(loaded),
                window: WindowControl::new(&prefs),
                exit_confirmed: AtomicBool::new(false),
                close_requested_at: Mutex::new(None),
                close_seen: AtomicBool::new(false),
                measurement: std::env::var(MEASUREMENT_ENV).is_ok_and(|v| v == "1"),
            });
            // Pencere burada kurulur, çünkü Python işçisinin yanıtına güvenlik başlığı eklenir.
            let ayar = app.config().app.windows[0].clone();
            tauri::WebviewWindowBuilder::from_config(app.handle(), &ayar)?
                .on_web_resource_request(|istek, yanit| {
                    if python_iscisi(istek.uri().path()) {
                        yanit.headers_mut().insert(
                            "Content-Security-Policy",
                            tauri::http::HeaderValue::from_static(PYTHON_CSP),
                        );
                    }
                })
                .build()?;
            if let Some(main) = app.get_webview_window("main") {
                window::apply_start(&main, &prefs);
            }
            Ok(())
        })
        .on_window_event(|win, event| {
            let Some(webview) = win.app_handle().get_webview_window(win.label()) else {
                return;
            };
            let state = win.state::<AppState>();
            match event {
                WindowEvent::CloseRequested { api, .. } => {
                    if should_prevent_close(&state) {
                        api.prevent_close();
                        if let Err(e) = webview.emit(CLOSE_EVENT, ()) {
                            kapanis_tanisi(
                                state.settings_dir.as_deref(),
                                &format!("gonderilemedi {e}"),
                            );
                        }
                        kapatmayi_izle(webview.clone());
                    }
                }
                WindowEvent::Moved(_)
                | WindowEvent::Resized(_)
                | WindowEvent::ScaleFactorChanged { .. } => {
                    window::ensure_visible(&webview, &state.window);
                }
                _ => {}
            }
        })
        .invoke_handler(tauri::generate_handler![
            system_check,
            app_flags,
            settings_load,
            settings_save,
            window_info,
            window_set_mode,
            window_toggle_fullscreen,
            window_move_to_monitor,
            window_minimize,
            window_set_zoom,
            close_request_seen,
            close_request_problem,
            app_exit,
            profile_list,
            profile_create,
            profile_open,
            profile_manage,
            profile_active,
            profile_close,
            workspace_load,
            draft_save,
            draft_delete,
            cpp_file_rename,
            cpp_file_trash,
            cpp_file_restore,
            cpp_file_purge,
            note_list,
            note_open,
            note_create,
            note_save,
            note_action,
            note_empty_trash,
            note_cleanup,
            lesson_progress,
            lesson_mark,
            exercise_review_list,
            learning_state,
            exercise_attempt,
            sqlortam::sql_ac,
            sqlortam::sql_calistir,
            sqlortam::sql_iptal,
            sqlortam::sql_kapat,
            sqlortam::sql_degerlendir,
            sqlortam::sql_motorlar,
            sqlmotor::motor_durum,
            sqlmotor::motor_ac,
            sqlmotor::motor_calistir,
            sqlmotor::motor_yedekle,
            sqlmotor::motor_yedekler,
            sqlmotor::motor_iptal,
            sqlmotor::motor_kapat,
            sqlmotor::motor_indir,
            sqlmotor::motor_indirme_durdur,
            sqlmotor::motor_kaldir,
            yapayzeka::yz_durum,
            yapayzeka::yz_ac,
            yapayzeka::yz_sor,
            yapayzeka::yz_durdur,
            yapayzeka::yz_kapat,
            yapayzeka_indir::yz_indir,
            yapayzeka_indir::yz_indirme_durdur,
            yapayzeka_indir::yz_dogrula,
            yapayzeka_indir::yz_kaldir,
            yapayzeka_indir::yz_donanim,
            yapayzeka_indir::yz_klasor_ac,
            records_load,
            records_save,
            practice_load,
            practice_save,
            lesson_visit,
            lesson_bookmark,
            project_list,
            project_open,
            project_save,
            project_version_create,
            project_version_get,
            project_record,
            recovery_copy,
            bildirim::bildirim_kaydet,
            bildirim::bildirim_sayfasi,
            backup_list,
            backup_create,
            backup_restore,
            backup_delete,
            deleted_profile_count,
            deleted_profile_list,
            deleted_profile_restore,
            profile_settings_save,
            profile_auto_open_set,
            lab_open,
            lab_close,
            lab_command,
            cpp_durum,
            cpp_ac,
            cpp_derle,
            cpp_dosya_derle,
            c_derle,
            arduino_derle,
            cpp_calistir,
            cpp_iptal,
            cpp_girdi,
            cpp_ornekler,
            cpp_kapat,
            bilesen::bilesen_durum,
            bilesen::bilesen_kur,
            bilesen::bilesen_dosyadan,
            bilesen::bilesen_durdur,
            bilesen::bilesen_dogrula,
            bilesen::bilesen_kaldir,
            bilesen::bilesen_artik_sil
        ])
        .build(tauri::generate_context!())
        .expect("PraxByte penceresi başlatılamadı")
        .run(|app, event| {
            // Çıkışta laboratuvar oturumu kapatılır: süren NASM süreci sonlandırılır, kum klasörü silinir.
            if let RunEvent::Exit = event {
                app.state::<LabState>().kapanis();
                // C++: süren derleme ya da program durdurulur, iş klasörü silinir.
                app.state::<CppState>().kapanis();
                yapayzeka::kapanis(app);
                sqlmotor::kapanis(app);
                bilesen::kapanis(app);
            }
        });
}

#[cfg(test)]
mod tests {
    use super::*;

    fn state() -> AppState {
        AppState {
            settings_dir: None,
            loaded: Mutex::new(LoadResult {
                document: None,
                recovered: false,
            }),
            window: WindowControl::new(&WindowPrefs::default()),
            exit_confirmed: AtomicBool::new(false),
            close_requested_at: Mutex::new(None),
            close_seen: AtomicBool::new(false),
            measurement: false,
        }
    }

    #[test]
    fn python_guvenlik_basligi_yalniz_isciye_eklenir() {
        assert!(python_iscisi("/assets/pythonIsci-B3x_a9.js"));
        assert!(!python_iscisi("/index.html"));
        assert!(!python_iscisi("/assets/index-B3x_a9.js"));
        assert!(!PYTHON_CSP.contains("ipc"));
    }

    #[test]
    fn response_matches_frontend_contract() {
        assert_eq!(super::system_check(), "praxbyte:ok");
    }

    #[test]
    fn close_is_routed_to_the_exit_panel_until_confirmed() {
        let s = state();
        assert!(should_prevent_close(&s));
        s.close_seen.store(true, Ordering::Relaxed);
        // Panel açıkken ikinci Alt+F4 yine panele yönlenir.
        assert!(should_prevent_close(&s));
        s.exit_confirmed.store(true, Ordering::Relaxed);
        assert!(!should_prevent_close(&s));
    }

    #[test]
    fn close_diagnostics_stay_short() {
        let k = std::env::temp_dir().join(format!("praxbyte-kapanis-{}", std::process::id()));
        for n in 0..60 {
            kapanis_tanisi(Some(&k), &format!("deneme {n}"));
        }
        let s = std::fs::read_to_string(k.join("kapanis-tanisi.txt")).unwrap();
        assert_eq!(s.lines().count(), 40);
        assert!(s.trim_end().ends_with("deneme 59"));
        std::fs::remove_dir_all(&k).unwrap();
    }

    #[test]
    fn unresponsive_page_cannot_block_closing() {
        let s = state();
        assert!(should_prevent_close(&s));
        *s.close_requested_at.lock().unwrap() =
            Some(Instant::now() - CLOSE_ACK_TIMEOUT - Duration::from_secs(1));
        // Arayüz isteği görmediyse ikinci istek pencereyi kapatır.
        assert!(!should_prevent_close(&s));
    }

    #[test]
    fn window_modes_parse_strictly() {
        assert_eq!(parse_mode("fullscreen").unwrap(), StartMode::Fullscreen);
        assert_eq!(parse_mode("maximized").unwrap(), StartMode::Maximized);
        assert_eq!(parse_mode("normal").unwrap(), StartMode::Normal);
        assert!(parse_mode("kiosk").is_err());
    }
}
