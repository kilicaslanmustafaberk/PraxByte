//! Ana pencere görüntüleme modları ve monitör yönetimi (K25).
//!
//! Tam ekran Tauri'nin yerel çerçevesiz tam ekranıdır: başlık çubuğu ve görev çubuğu
//! görünmez, Alt+Tab ve Windows kısayolları çalışmaya devam eder. Kiosk modu yoktur,
//! sistem ekran ayarlarına dokunulmaz.

use crate::placement::{self, MonitorArea, Rect};
use crate::settings::{StartMode, WindowPrefs};
use serde::Serialize;
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{Monitor, PhysicalPosition, PhysicalSize, Runtime, WebviewWindow};

/// Normal pencere boyutu (mantıksal piksel); küçük ekranda çalışma alanına sığdırılır.
const NORMAL_SIZE: (f64, f64) = (1280.0, 800.0);

/// Tam ekrandan çıkınca dönülecek pencere modu ve yeniden yerleştirme kilidi.
pub struct WindowControl {
    restore_maximized: AtomicBool,
    adjusting: AtomicBool,
}

impl WindowControl {
    pub fn new(prefs: &WindowPrefs) -> Self {
        Self {
            restore_maximized: AtomicBool::new(prefs.start_mode != StartMode::Normal),
            adjusting: AtomicBool::new(false),
        }
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MonitorInfo {
    pub id: String,
    pub width: u32,
    pub height: u32,
    pub scale: f64,
    pub primary: bool,
    pub current: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WindowInfo {
    pub mode: &'static str,
    pub monitors: Vec<MonitorInfo>,
}

fn rect_of(position: &PhysicalPosition<i32>, size: &PhysicalSize<u32>) -> Rect {
    Rect {
        x: position.x,
        y: position.y,
        width: size.width,
        height: size.height,
    }
}

fn area_of(monitor: &Monitor, primary: Option<&Monitor>) -> MonitorArea {
    let work = monitor.work_area();
    MonitorArea {
        name: monitor.name().cloned().unwrap_or_default(),
        bounds: rect_of(monitor.position(), monitor.size()),
        work: rect_of(&work.position, &work.size),
        primary: primary.is_some_and(|p| p.name() == monitor.name()),
    }
}

fn areas<R: Runtime>(window: &WebviewWindow<R>) -> Vec<MonitorArea> {
    let primary = window.primary_monitor().ok().flatten();
    window
        .available_monitors()
        .unwrap_or_default()
        .iter()
        .map(|m| area_of(m, primary.as_ref()))
        .collect()
}

fn scale_of<R: Runtime>(window: &WebviewWindow<R>, name: &str) -> f64 {
    window
        .available_monitors()
        .unwrap_or_default()
        .iter()
        .find(|m| m.name().map(String::as_str) == Some(name))
        .map(Monitor::scale_factor)
        .unwrap_or(1.0)
}

fn outer_rect<R: Runtime>(window: &WebviewWindow<R>) -> Option<Rect> {
    Some(rect_of(
        &window.outer_position().ok()?,
        &window.outer_size().ok()?,
    ))
}

/// Pencereyi seçilen ekranın ortasına normal boyutta yerleştirir.
fn place_normal<R: Runtime>(window: &WebviewWindow<R>, monitor: &MonitorArea) {
    let scale = scale_of(window, &monitor.name);
    let rect = placement::centered(
        &monitor.work,
        (NORMAL_SIZE.0 * scale) as u32,
        (NORMAL_SIZE.1 * scale) as u32,
    );
    let _ = window.set_size(PhysicalSize::new(rect.width, rect.height));
    let _ = window.set_position(PhysicalPosition::new(rect.x, rect.y));
}

pub fn current_mode<R: Runtime>(window: &WebviewWindow<R>) -> &'static str {
    if window.is_minimized().unwrap_or(false) {
        "minimized"
    } else if window.is_fullscreen().unwrap_or(false) {
        "fullscreen"
    } else if window.is_maximized().unwrap_or(false) {
        "maximized"
    } else {
        "normal"
    }
}

/// Açılış: tercih edilen ekranı seç, normal konumu ayarla, sonra modu uygula ve göster.
pub fn apply_start<R: Runtime>(window: &WebviewWindow<R>, prefs: &WindowPrefs) {
    let list = areas(window);
    let cursor = window.cursor_position().ok().map(|p| (p.x, p.y));
    if let Some(monitor) = placement::choose_monitor(&list, &prefs.monitor, cursor) {
        place_normal(window, monitor);
    }
    match prefs.start_mode {
        StartMode::Fullscreen => {
            let _ = window.set_fullscreen(true);
        }
        StartMode::Maximized => {
            let _ = window.maximize();
        }
        StartMode::Normal => {}
    }
    let _ = window.show();
    let _ = window.set_focus();
}

pub fn set_mode<R: Runtime>(
    window: &WebviewWindow<R>,
    control: &WindowControl,
    mode: StartMode,
) -> Result<(), String> {
    let result = match mode {
        StartMode::Fullscreen => window.set_fullscreen(true),
        StartMode::Maximized => {
            control.restore_maximized.store(true, Ordering::Relaxed);
            window.set_fullscreen(false).and_then(|_| window.maximize())
        }
        StartMode::Normal => {
            control.restore_maximized.store(false, Ordering::Relaxed);
            window
                .set_fullscreen(false)
                .and_then(|_| window.unmaximize())
        }
    };
    result.map_err(|e| e.to_string())?;
    ensure_visible(window, control);
    Ok(())
}

/// F11: tam ekran ile son pencere modu arasında geçer.
pub fn toggle_fullscreen<R: Runtime>(
    window: &WebviewWindow<R>,
    control: &WindowControl,
) -> Result<(), String> {
    if window.is_fullscreen().unwrap_or(false) {
        let target = if control.restore_maximized.load(Ordering::Relaxed) {
            StartMode::Maximized
        } else {
            StartMode::Normal
        };
        set_mode(window, control, target)
    } else {
        control
            .restore_maximized
            .store(window.is_maximized().unwrap_or(false), Ordering::Relaxed);
        set_mode(window, control, StartMode::Fullscreen)
    }
}

/// Pencereyi başka ekrana taşır; tam ekran veya büyütülmüş mod korunur.
pub fn move_to_monitor<R: Runtime>(
    window: &WebviewWindow<R>,
    control: &WindowControl,
    id: &str,
) -> Result<(), String> {
    let list = areas(window);
    let monitor = list
        .iter()
        .find(|m| m.name == id)
        .ok_or("Seçilen ekran bulunamadı.")?;
    let fullscreen = window.is_fullscreen().unwrap_or(false);
    let maximized = window.is_maximized().unwrap_or(false);
    control.adjusting.store(true, Ordering::Relaxed);
    if fullscreen {
        let _ = window.set_fullscreen(false);
    }
    if maximized {
        let _ = window.unmaximize();
    }
    place_normal(window, monitor);
    if fullscreen {
        let _ = window.set_fullscreen(true);
    } else if maximized {
        let _ = window.maximize();
    }
    control.adjusting.store(false, Ordering::Relaxed);
    Ok(())
}

pub fn info<R: Runtime>(window: &WebviewWindow<R>) -> WindowInfo {
    let current = window
        .current_monitor()
        .ok()
        .flatten()
        .and_then(|m| m.name().cloned());
    let primary = window.primary_monitor().ok().flatten();
    let monitors = window
        .available_monitors()
        .unwrap_or_default()
        .iter()
        .map(|m| MonitorInfo {
            id: m.name().cloned().unwrap_or_default(),
            width: m.size().width,
            height: m.size().height,
            scale: m.scale_factor(),
            primary: primary.as_ref().is_some_and(|p| p.name() == m.name()),
            current: current.is_some() && m.name() == current.as_ref(),
        })
        .collect();
    WindowInfo {
        mode: current_mode(window),
        monitors,
    }
}

/// Ekran çıkarıldığında, çözünürlük veya ölçek değiştiğinde pencereyi erişilebilir tutar.
pub fn ensure_visible<R: Runtime>(window: &WebviewWindow<R>, control: &WindowControl) {
    if control.adjusting.swap(true, Ordering::Relaxed) {
        return;
    }
    let list = areas(window);
    if !list.is_empty()
        && !window.is_minimized().unwrap_or(false)
        && let Some(rect) = outer_rect(window)
    {
        if window.is_fullscreen().unwrap_or(false) {
            if !placement::fullscreen_matches_a_monitor(&rect, &list) {
                // Tam ekranı bulunduğu ekrana yeniden uydur.
                let _ = window.set_fullscreen(false);
                let _ = window.set_fullscreen(true);
            }
        } else if !window.is_maximized().unwrap_or(false) && !placement::is_reachable(&rect, &list)
        {
            let cursor = window.cursor_position().ok().map(|p| (p.x, p.y));
            if let Some(monitor) = placement::choose_monitor(&list, "active", cursor) {
                place_normal(window, monitor);
            }
        }
    }
    control.adjusting.store(false, Ordering::Relaxed);
}
