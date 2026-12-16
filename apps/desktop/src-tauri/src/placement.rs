//! Pencere yerleşimi için saf hesaplar (fiziksel piksel). Monitör listesi Tauri'den gelir;
//! bu modül yalnız seçim ve görünürlük kararını verir, böylece birim testiyle sınanır.

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Rect {
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
}

impl Rect {
    fn right(&self) -> i64 {
        self.x as i64 + self.width as i64
    }
    fn bottom(&self) -> i64 {
        self.y as i64 + self.height as i64
    }
    fn intersection(&self, other: &Rect) -> (i64, i64) {
        let w = self.right().min(other.right()) - (self.x as i64).max(other.x as i64);
        let h = self.bottom().min(other.bottom()) - (self.y as i64).max(other.y as i64);
        (w.max(0), h.max(0))
    }
    fn contains_point(&self, x: f64, y: f64) -> bool {
        x >= self.x as f64
            && x < self.right() as f64
            && y >= self.y as f64
            && y < self.bottom() as f64
    }
}

#[derive(Clone, Debug, PartialEq)]
pub struct MonitorArea {
    pub name: String,
    pub bounds: Rect,
    /// Görev çubuğu dışındaki kullanılabilir alan.
    pub work: Rect,
    pub primary: bool,
}

/// Tercihe göre açılış monitörünü seçer. Seçilen ekran yoksa etkin ekrana
/// (fare imlecinin bulunduğu), o da yoksa ana ekrana, o da yoksa ilk ekrana döner.
pub fn choose_monitor<'a>(
    monitors: &'a [MonitorArea],
    preference: &str,
    cursor: Option<(f64, f64)>,
) -> Option<&'a MonitorArea> {
    let by_cursor =
        || cursor.and_then(|(x, y)| monitors.iter().find(|m| m.bounds.contains_point(x, y)));
    let primary = || monitors.iter().find(|m| m.primary);
    let chosen = match preference {
        "primary" => primary(),
        "active" => by_cursor(),
        name => monitors.iter().find(|m| m.name == name),
    };
    chosen
        .or_else(by_cursor)
        .or_else(primary)
        .or_else(|| monitors.first())
}

/// Normal pencere için ekranın çalışma alanına sığan, ortalanmış dikdörtgen.
pub fn centered(work: &Rect, desired_width: u32, desired_height: u32) -> Rect {
    let width = desired_width.min(work.width * 9 / 10).max(1);
    let height = desired_height.min(work.height * 9 / 10).max(1);
    Rect {
        x: work.x + ((work.width - width) / 2) as i32,
        y: work.y + ((work.height - height) / 2) as i32,
        width,
        height,
    }
}

/// Pencerenin kullanıcı tarafından yakalanabilir kaldığını denetler: üst şeridin (başlık
/// çubuğu bölgesi) en az bir kısmı bir ekranın çalışma alanında görünmelidir.
pub fn is_reachable(window: &Rect, monitors: &[MonitorArea]) -> bool {
    let strip = Rect {
        x: window.x,
        y: window.y,
        width: window.width,
        height: window.height.min(40),
    };
    let needed_width = (window.width as i64 / 4).clamp(1, 120);
    monitors.iter().any(|m| {
        let (w, h) = strip.intersection(&m.work);
        w >= needed_width && h >= 8
    })
}

/// Tam ekrandaki pencere bir ekranı tamamen kaplamıyorsa (ekran çıkarıldı veya
/// çözünürlük değişti) yeniden yerleştirilmelidir.
pub fn fullscreen_matches_a_monitor(window: &Rect, monitors: &[MonitorArea]) -> bool {
    monitors.iter().any(|m| m.bounds == *window)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn monitor(name: &str, x: i32, primary: bool) -> MonitorArea {
        let bounds = Rect {
            x,
            y: 0,
            width: 2560,
            height: 1600,
        };
        MonitorArea {
            name: name.into(),
            bounds,
            work: Rect {
                height: 1552,
                ..bounds
            },
            primary,
        }
    }

    #[test]
    fn chooses_named_primary_and_active_monitors() {
        let list = [monitor("A", 0, true), monitor("B", 2560, false)];
        assert_eq!(choose_monitor(&list, "B", None).unwrap().name, "B");
        assert_eq!(
            choose_monitor(&list, "primary", Some((3000.0, 10.0)))
                .unwrap()
                .name,
            "A"
        );
        assert_eq!(
            choose_monitor(&list, "active", Some((3000.0, 10.0)))
                .unwrap()
                .name,
            "B"
        );
    }

    #[test]
    fn missing_monitor_falls_back_to_active_then_primary() {
        let list = [monitor("A", 0, true), monitor("B", 2560, false)];
        assert_eq!(
            choose_monitor(&list, "C", Some((3000.0, 10.0)))
                .unwrap()
                .name,
            "B"
        );
        assert_eq!(choose_monitor(&list, "C", None).unwrap().name, "A");
        let no_primary = [monitor("B", 2560, false)];
        assert_eq!(choose_monitor(&no_primary, "C", None).unwrap().name, "B");
        assert!(choose_monitor(&[], "primary", None).is_none());
    }

    #[test]
    fn centered_window_fits_work_area() {
        let work = Rect {
            x: 2560,
            y: 0,
            width: 2560,
            height: 1552,
        };
        let r = centered(&work, 1920, 1200);
        assert_eq!((r.width, r.height), (1920, 1200));
        assert_eq!(r.x, 2560 + 320);
        let small = Rect {
            x: 0,
            y: 0,
            width: 1280,
            height: 720,
        };
        let r = centered(&small, 1920, 1200);
        assert!(r.width <= 1152 && r.height <= 648);
        assert!(r.x >= 0 && r.y >= 0);
    }

    #[test]
    fn detects_off_screen_windows() {
        let list = [monitor("A", 0, true)];
        let visible = Rect {
            x: 100,
            y: 100,
            width: 1280,
            height: 800,
        };
        assert!(is_reachable(&visible, &list));
        // İkinci ekran çıkarıldıktan sonra orada kalan pencere.
        let lost = Rect {
            x: 3000,
            y: 100,
            width: 1280,
            height: 800,
        };
        assert!(!is_reachable(&lost, &list));
        // Başlık çubuğu ekranın üstünde kalmış pencere.
        let above = Rect {
            x: 100,
            y: -900,
            width: 1280,
            height: 800,
        };
        assert!(!is_reachable(&above, &list));
        // Yalnız kenarı görünen pencere yeterli değil.
        let edge = Rect {
            x: 2550,
            y: 100,
            width: 1280,
            height: 800,
        };
        assert!(!is_reachable(&edge, &list));
    }

    #[test]
    fn fullscreen_must_cover_an_existing_monitor() {
        let list = [monitor("A", 0, true)];
        assert!(fullscreen_matches_a_monitor(&list[0].bounds, &list));
        let gone = Rect {
            x: 2560,
            y: 0,
            width: 2560,
            height: 1600,
        };
        assert!(!fullscreen_matches_a_monitor(&gone, &list));
    }
}
