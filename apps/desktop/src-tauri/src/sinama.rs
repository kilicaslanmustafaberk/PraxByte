//! Sınama kipi (0132): test araçları uygulamayı `PRAXBYTE_SINAMA=1` ile açar.
//!
//! Bu kipte klasörü açıkça verilmeyen profil, ayar, model ve SQL depoları varsayılan yere (öğrencinin gerçek
//! verisine) düşmez; bulunamamış sayılır. Verilen klasör de yalnız test araçlarının oluşturduğu işaret dosyası
//! varsa kabul edilir. Kullanıcının günlük kullanımında değişken yoktur ve hiçbir davranış değişmez.

use std::path::{Path, PathBuf};

pub const ENV: &str = "PRAXBYTE_SINAMA";
/// tools/test/koruma.mjs ile aynı ad. Dosyanın içinde klasörün kendi tam yolu yazar.
const ISARET: &str = ".praxbyte-sinama";

pub fn etkin() -> bool {
    std::env::var_os(ENV).is_some_and(|v| v == "1")
}

/// Klasör ya da üstlerinden biri işaretliyse sınama alanıdır. Yol önce çözülür: işaretli bir klasörün içinden
/// gerçek veriye giden bağlantı kabul edilmez. İşaretin içindeki yol, dosyanın başka yere kopyalanmasını yakalar.
pub fn sinama_alani(yol: &Path) -> bool {
    // Henüz oluşturulmamış klasör için var olan en yakın üst klasöre bakılır.
    let Some(var) = yol.ancestors().find(|p| p.exists()) else {
        return false;
    };
    let Ok(gercek) = var.canonicalize() else {
        return false;
    };
    gercek.ancestors().any(|k| {
        std::fs::read_to_string(k.join(ISARET))
            .is_ok_and(|m| Path::new(m.trim()).canonicalize().is_ok_and(|y| y == k))
    })
}

/// Depo klasörü: ortam değişkeni varsa o, yoksa `varsayilan`. Sınama kipinde varsayılan kullanılmaz ve
/// verilen klasör yalnız sınama alanıysa kabul edilir.
pub fn klasor(degisken: &str, varsayilan: Option<PathBuf>) -> Option<PathBuf> {
    sec(
        std::env::var_os(degisken)
            .filter(|d| !d.is_empty())
            .map(PathBuf::from),
        varsayilan,
        etkin(),
    )
}
fn sec(verilen: Option<PathBuf>, varsayilan: Option<PathBuf>, sinama: bool) -> Option<PathBuf> {
    match verilen {
        // İşaretli olsa bile uygulamanın gerçek klasörü ve altı sınamada açılmaz (0133).
        Some(d) => (!sinama || (sinama_alani(&d) && !varsayilan.is_some_and(|v| icinde(&d, &v))))
            .then_some(d),
        None if sinama => None,
        None => varsayilan,
    }
}

/// `yol`, `kok` klasörünün kendisi ya da altı mı? Var olan en yakın üst klasörler çözülerek karşılaştırılır.
fn icinde(yol: &Path, kok: &Path) -> bool {
    let coz = |p: &Path| {
        let var = p.ancestors().find(|x| x.exists())?;
        Some(var.canonicalize().ok()?.join(p.strip_prefix(var).ok()?))
    };
    matches!((coz(yol), coz(kok)), (Some(y), Some(k)) if y.starts_with(&k))
}

/// WebView2 klasöründe öğrenci kayıtlarının yerel kopyası durur. Sınama kipinde bu klasör de açıkça verilmeli ve
/// sınama alanı olmalıdır; yoksa uygulama gerçek kopyayı açacağı için hiç başlamaz (0133).
pub fn webview_uygun() -> bool {
    webview_sec(
        std::env::var_os("WEBVIEW2_USER_DATA_FOLDER").map(PathBuf::from),
        etkin(),
    )
}
fn webview_sec(verilen: Option<PathBuf>, sinama: bool) -> bool {
    !sinama || verilen.is_some_and(|d| sinama_alani(&d))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn yalniz_isaretli_ve_kendi_yerindeki_klasor_kabul_edilir() {
        // Test çalıştırıcısı TEMP'i işaretli bir klasöre bağlar; işaretsiz örnek onun dışında kurulur (0134).
        let gecici = std::env::temp_dir();
        let ust = gecici
            .ancestors()
            .find(|k| !k.join(ISARET).exists())
            .unwrap();
        let kok = ust.join(format!("praxbyte-sinama-{}", std::process::id()));
        let (a, b) = (kok.join("a"), kok.join("b"));
        std::fs::create_dir_all(&a).unwrap();
        std::fs::create_dir_all(&b).unwrap();
        assert!(!sinama_alani(&a));
        std::fs::write(a.join(ISARET), a.to_str().unwrap()).unwrap();
        assert!(sinama_alani(&a) && sinama_alani(&a.join("yeni/alt")));
        // İşaret başka klasöre kopyalanırsa geçersizdir.
        std::fs::copy(a.join(ISARET), b.join(ISARET)).unwrap();
        assert!(!sinama_alani(&b));
        // İşaretli klasörün içindeki bağlantı dışarıyı gösteriyorsa kabul edilmez.
        let bag = a.join("bag");
        let s = std::process::Command::new("cmd")
            .args(["/c", "mklink", "/J"])
            .arg(&bag)
            .arg(&b)
            .output()
            .unwrap();
        assert!(s.status.success());
        assert!(!sinama_alani(&bag));
        std::fs::remove_dir(&bag).unwrap();
        // Sınamada varsayılan klasöre düşülmez; günlük kullanımda ikisi de eskisi gibidir.
        let gercek = Some(b.clone());
        assert_eq!(sec(None, gercek.clone(), true), None);
        assert_eq!(sec(gercek.clone(), None, true), None);
        assert_eq!(sec(Some(a.clone()), gercek.clone(), true), Some(a.clone()));
        assert_eq!(sec(None, gercek.clone(), false), gercek);
        assert_eq!(sec(gercek.clone(), None, false), gercek);
        // Gerçek klasör yanlışlıkla işaretlense de açılmaz; WebView2 klasörü de aynı kurala uyar.
        assert_eq!(sec(Some(a.clone()), Some(a.clone()), true), None);
        assert_eq!(sec(Some(a.join("yeni")), Some(a.clone()), true), None);
        assert!(webview_sec(Some(a.join("web")), true) && webview_sec(None, false));
        assert!(!webview_sec(None, true) && !webview_sec(Some(b.clone()), true));
        std::fs::remove_dir_all(&kok).unwrap();
    }
}
