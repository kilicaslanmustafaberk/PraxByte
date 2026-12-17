#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod placement;
#[cfg(windows)]
mod recovery;
mod settings;
mod storage;
mod window;

use serde::Serialize;
use serde_json::Value;
use settings::{LoadResult, StartMode, WindowPrefs};
use std::path::PathBuf;
use std::sync::Mutex;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant};
use storage::{OpenedProfile, ProfileInfo, ProfileList, Profiles};
use tauri::{Emitter, Manager, State, WebviewWindow, WindowEvent};
use window::WindowControl;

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
fn profile_open(profiles: State<Profiles>, id: String) -> Result<OpenedProfile, String> {
    profiles.open(&id).map_err(|e| e.to_string())
}

#[tauri::command]
fn profile_active(profiles: State<Profiles>) -> Result<Option<OpenedProfile>, String> {
    profiles.active().map_err(|e| e.to_string())
}

#[tauri::command]
async fn recovery_copy(window: WebviewWindow, code: String) -> Result<bool, ()> {
    #[cfg(windows)]
    {
        let owner = window.hwnd().map_err(|_| ())?.0 as usize;
        tauri::async_runtime::spawn_blocking(move || recovery::save(owner, &code))
            .await
            .map_err(|_| ())?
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
) -> Result<storage::Note, String> {
    profiles.note_create(&session).map_err(|e| e.to_string())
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

#[tauri::command]
async fn exercise_review_mark(
    profiles: State<'_, Profiles>,
    session: storage::SessionKey,
    lesson_id: String,
    exercise_id: String,
    seed: Option<u32>,
    generator: u32,
) -> Result<(), String> {
    profiles
        .review_mark(&session, &lesson_id, &exercise_id, seed, generator)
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
fn profile_close(profiles: State<Profiles>) -> Result<(), String> {
    profiles.close_active().map_err(|e| e.to_string())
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

/// Arayüz kapatma isteğini aldı ve çıkış panelini gösterdi.
#[tauri::command]
fn close_request_seen(state: State<AppState>) {
    state.close_seen.store(true, Ordering::Relaxed);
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

fn main() {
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
                        let _ = webview.emit(CLOSE_EVENT, ());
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
            close_request_seen,
            app_exit,
            profile_list,
            profile_create,
            profile_open,
            profile_active,
            profile_close,
            workspace_load,
            draft_save,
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
            exercise_review_mark,
            project_list,
            project_open,
            project_save,
            project_version_create,
            project_version_get,
            project_record,
            recovery_copy,
            profile_settings_save,
            profile_auto_open_set
        ])
        .run(tauri::generate_context!())
        .expect("PraxByte penceresi başlatılamadı");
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
