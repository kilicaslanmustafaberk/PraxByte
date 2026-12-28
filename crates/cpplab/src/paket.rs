//! İsteğe bağlı C++ dil paketi bildirimi (manifest) ve bütünlük denetimi (0.7.2D, 0.7.3A).
//!
//! Bildirim düz metindir (UTF-8, satır başına bir kayıt):
//! ```text
//! praxbyte-dil-paketi 1
//! paket cpp-llvm-mingw-ucrt-x64
//! surum 20261215
//! llvm 23.1.8
//! hedef x86_64-w64-mingw32
//! derleyici bin/clang-23.exe
//! baglayici bin/ld.lld.exe
//! dosya <SHA-256> <bayt> <göreli/yol>
//! ```
//! Yollar pakete göredir; paket taşınabilir. Güven kökü uygulamanın içindeki sabit bildirim
//! özetidir: bildirim o özetle, her dosya bildirimle doğrulanır. Aynı Windows kullanıcısıyla
//! çalışan zararlı yazılım paketi doğrulamadan sonra değiştirebilir (denetim zamanı ile kullanım
//! zamanı farkı); bu sınır, kullanıcı hesabının kendisinin güvenilir olduğu varsayımına dayanır.

use crate::kum::{sha256, yonlendirme};
use std::path::{Path, PathBuf};

pub const BICIM: &str = "praxbyte-dil-paketi 1";
pub const BILDIRIM: &str = "praxbyte-paket.txt";

#[derive(Debug, Clone)]
pub struct Dosya {
    pub yol: String,
    pub boyut: u64,
    pub sha256: String,
}

#[derive(Debug, Clone, Default)]
pub struct Bildirim {
    pub alanlar: Vec<(String, String)>,
    pub dosyalar: Vec<Dosya>,
}

impl Bildirim {
    pub fn alan(&self, k: &str) -> Option<&str> {
        self.alanlar
            .iter()
            .find(|(a, _)| a == k)
            .map(|(_, v)| v.as_str())
    }

    pub fn metin(&self) -> String {
        let mut s = format!("{BICIM}\n");
        for (k, v) in &self.alanlar {
            s += &format!("{k} {v}\n");
        }
        for d in &self.dosyalar {
            s += &format!("dosya {} {} {}\n", d.sha256, d.boyut, d.yol);
        }
        s
    }

    pub fn coz(metin: &str) -> Result<Bildirim, String> {
        let mut it = metin.lines();
        if it.next() != Some(BICIM) {
            return Err("bilinmeyen bildirim biçimi".into());
        }
        let mut b = Bildirim::default();
        for l in it {
            let (k, v) = l
                .split_once(' ')
                .ok_or_else(|| format!("bozuk satır: {l}"))?;
            if k == "dosya" {
                let mut p = v.splitn(3, ' ');
                let (h, n, y) = (
                    p.next().unwrap_or(""),
                    p.next().unwrap_or(""),
                    p.next().unwrap_or(""),
                );
                if h.len() != 64 || !h.chars().all(|c| c.is_ascii_hexdigit()) {
                    return Err(format!("bozuk özet: {l}"));
                }
                guvenli_goreli(y)?;
                b.dosyalar.push(Dosya {
                    yol: y.into(),
                    boyut: n.parse().map_err(|_| format!("bozuk boyut: {l}"))?,
                    sha256: h.into(),
                });
            } else {
                b.alanlar.push((k.into(), v.into()));
            }
        }
        Ok(b)
    }
}

/// Göreli yol pakette kalmalı: mutlak yol, sürücü, `..`, alternatif veri akışı yok.
fn guvenli_goreli(y: &str) -> Result<(), String> {
    if y.is_empty()
        || y.starts_with('/')
        || y.starts_with('\\')
        || y.contains(':')
        || y.split(['/', '\\'])
            .any(|p| p == ".." || p == "." || p.is_empty())
    {
        return Err(format!("pakette olmayan yol: {y}"));
    }
    Ok(())
}

#[derive(Debug)]
pub enum PaketHata {
    Yok(String),
    Bildirim(String),
    Surum { beklenen: String, bulunan: String },
    Eksik(Vec<String>),
    Degismis(Vec<String>),
    Fazla(Vec<String>),
    Yonlendirme(String),
}

impl std::fmt::Display for PaketHata {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            PaketHata::Yok(s) => write!(f, "C++ dil paketi bulunamadı: {s}"),
            PaketHata::Bildirim(s) => write!(f, "paket bildirimi geçersiz: {s}"),
            PaketHata::Surum { beklenen, bulunan } => {
                write!(f, "paket sürümü {bulunan}; beklenen {beklenen}")
            }
            PaketHata::Eksik(v) => write!(f, "{} dosya eksik (ilk: {})", v.len(), v[0]),
            PaketHata::Degismis(v) => write!(f, "{} dosya değişmiş (ilk: {})", v.len(), v[0]),
            PaketHata::Fazla(v) => write!(
                f,
                "bildirimde olmayan {} çalıştırılabilir dosya (ilk: {})",
                v.len(),
                v[0]
            ),
            PaketHata::Yonlendirme(s) => {
                write!(f, "pakette bağlantı ya da yönlendirme noktası: {s}")
            }
        }
    }
}

/// Paketteki bütün dosyalar (göreli, `/` ayraçlı), bildirim hariç. Yönlendirme bulunursa hata.
pub fn dosyalari_listele(kok: &Path) -> Result<Vec<String>, PaketHata> {
    fn gez(kok: &Path, p: &Path, v: &mut Vec<String>) -> Result<(), PaketHata> {
        let rd =
            std::fs::read_dir(p).map_err(|e| PaketHata::Yok(format!("{}: {e}", p.display())))?;
        for e in rd {
            let e = e.map_err(|e| PaketHata::Yok(e.to_string()))?;
            let md = e
                .path()
                .symlink_metadata()
                .map_err(|e2| PaketHata::Yok(e2.to_string()))?;
            let rel = e
                .path()
                .strip_prefix(kok)
                .unwrap_or(&e.path())
                .to_string_lossy()
                .replace('\\', "/");
            if yonlendirme(&md) {
                return Err(PaketHata::Yonlendirme(rel));
            }
            if md.is_dir() {
                gez(kok, &e.path(), v)?;
            } else if rel != BILDIRIM {
                v.push(rel);
            }
        }
        Ok(())
    }
    let mut v = Vec::new();
    if yonlendirme(
        &kok.symlink_metadata()
            .map_err(|e| PaketHata::Yok(e.to_string()))?,
    ) {
        return Err(PaketHata::Yonlendirme("paket".into()));
    }
    gez(kok, kok, &mut v)?;
    v.sort();
    Ok(v)
}

/// Klasörden bildirim üretir (paket hazırlama aracı; uygulamanın parçası değil).
pub fn bildirim_uret(kok: &Path, alanlar: Vec<(String, String)>) -> Result<Bildirim, String> {
    let mut b = Bildirim {
        alanlar,
        dosyalar: vec![],
    };
    for rel in dosyalari_listele(kok).map_err(|e| e.to_string())? {
        let veri = std::fs::read(kok.join(&rel)).map_err(|e| format!("{rel}: {e}"))?;
        b.dosyalar.push(Dosya {
            yol: rel,
            boyut: veri.len() as u64,
            sha256: sha256(&veri)?,
        });
    }
    Ok(b)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Derinlik {
    /// Yalnız varlık, boyut ve fazla çalıştırılabilir dosya.
    Hizli,
    /// Her dosyanın SHA-256 özeti.
    Tam,
}

#[derive(Debug)]
pub struct Dogrulama {
    pub bildirim: Bildirim,
    pub kok: PathBuf,
    pub dosya: usize,
    pub bayt: u64,
}

/// Paketi doğrular. `bildirim_ozeti`: uygulamanın içinde sabit tutulan bildirim SHA-256 değeri.
pub fn dogrula(
    kok: &Path,
    bildirim_ozeti: &str,
    surum: &str,
    derinlik: Derinlik,
) -> Result<Dogrulama, PaketHata> {
    let bp = kok.join(BILDIRIM);
    let ham = std::fs::read(&bp).map_err(|e| PaketHata::Yok(format!("{}: {e}", BILDIRIM)))?;
    let ozet = sha256(&ham).map_err(PaketHata::Bildirim)?;
    if !ozet.eq_ignore_ascii_case(bildirim_ozeti) {
        return Err(PaketHata::Bildirim(format!("bildirim özeti {ozet}")));
    }
    let b = Bildirim::coz(
        std::str::from_utf8(&ham).map_err(|_| PaketHata::Bildirim("UTF-8 değil".into()))?,
    )
    .map_err(PaketHata::Bildirim)?;
    let bulunan = b.alan("surum").unwrap_or("").to_string();
    if bulunan != surum {
        return Err(PaketHata::Surum {
            beklenen: surum.into(),
            bulunan,
        });
    }
    let mevcut = dosyalari_listele(kok)?;
    let set: std::collections::HashSet<&str> = b.dosyalar.iter().map(|d| d.yol.as_str()).collect();
    // Bildirim dışı başlıklar da derlemeyi etkileyebilir.
    let fazla: Vec<String> = mevcut
        .iter()
        .filter(|r| !set.contains(r.as_str()))
        .cloned()
        .collect();
    if !fazla.is_empty() {
        return Err(PaketHata::Fazla(fazla));
    }
    let (mut eksik, mut degismis) = (Vec::new(), Vec::new());
    let mut bayt = 0;
    for d in &b.dosyalar {
        let p = kok.join(&d.yol);
        match p.symlink_metadata() {
            Err(_) => eksik.push(d.yol.clone()),
            Ok(md) if md.len() != d.boyut => degismis.push(d.yol.clone()),
            Ok(_) if derinlik == Derinlik::Tam => {
                let ok = std::fs::read(&p)
                    .ok()
                    .and_then(|v| sha256(&v).ok())
                    .map(|h| h.eq_ignore_ascii_case(&d.sha256))
                    .unwrap_or(false);
                if !ok {
                    degismis.push(d.yol.clone());
                }
            }
            Ok(_) => {}
        }
        bayt += d.boyut;
    }
    if !eksik.is_empty() {
        return Err(PaketHata::Eksik(eksik));
    }
    if !degismis.is_empty() {
        return Err(PaketHata::Degismis(degismis));
    }
    Ok(Dogrulama {
        dosya: b.dosyalar.len(),
        bildirim: b,
        kok: kok.to_path_buf(),
        bayt,
    })
}

/// Ürünün beklediği paket sürümü (LLVM-MinGW yayın etiketi).
pub const SURUM: &str = "20261215";
/// Güven kökü: ürünün kabul ettiği bildirimin SHA-256 özeti. Paket yeniden üretilirse
/// (`cpplab-sinama paket-uret`) bu değer bilinçli olarak güncellenir.
pub const BILDIRIM_OZETI: &str = "1D6F219DC764E2F9043AE69BE5CDCAEF8E16CE4085492851633B16248BDEE9CD";

/// Öğrenci kodu paketinin (WASI SDK 35 + koşucu) sürümü ve güven kökü (0.7.10).
pub const WASI_SURUM: &str = "35-2";
pub const WASI_BILDIRIM_OZETI: &str =
    "B5ACD3D11AF3CE0CDB6ED3065131A901EA12991DE286FD7C9529B777FADF7272";
/// 0135'ten önce elle kurulan paket. Yalnız koşucunun içindeki derleme yolları farklıdır; kurulu
/// bilgisayarda yeniden indirme istenmesin diye kabul edilir.
pub const WASI_ESKI: (&str, &str) = ("35-1", "98D4A9469FD8A3D4C67DC88C7CAFCCFE256DA650CCACD121D9B6846CEDC69E37");

/// Oturum ve sürmekte olan iş boyunca bildirimi ve girdileri yalnız okumaya paylaşır.
/// Dizin ağacının korunması için ayrıca Program Files izinleri gerekir.
pub struct Kilit {
    _dosyalar: Vec<std::fs::File>,
}

/// Hızlı denetimden sonra, tam doğrulamadan önce alınır.
pub fn kilitle(d: &Dogrulama) -> Result<Kilit, PaketHata> {
    use std::os::windows::fs::OpenOptionsExt;
    const FILE_SHARE_READ: u32 = 1;
    let mut v = Vec::new();
    for yol in std::iter::once(BILDIRIM).chain(d.bildirim.dosyalar.iter().map(|f| f.yol.as_str())) {
        let dosya = std::fs::OpenOptions::new()
            .read(true)
            .share_mode(FILE_SHARE_READ)
            .open(d.kok.join(yol))
            .map_err(|e| PaketHata::Degismis(vec![format!("{yol} kilitlenemedi: {e}")]))?;
        v.push(dosya);
    }
    Ok(Kilit { _dosyalar: v })
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Kurulum betiğindeki sabitler ürünün güven köküyle aynı olmalı.
    #[test]
    fn baslik_ve_bildirim_is_boyunca_yazilamaz() {
        let is = crate::kum::Calisma::yeni(&std::env::temp_dir()).unwrap();
        let kok = is.yol();
        let baslik = kok.join("ornek.hpp");
        let bildirim = kok.join(BILDIRIM);
        std::fs::write(&baslik, "abc").unwrap();
        let b = bildirim_uret(kok, vec![("surum".into(), "v".into())]).unwrap();
        let veri = b.metin();
        std::fs::write(&bildirim, &veri).unwrap();
        let h = sha256(veri.as_bytes()).unwrap();
        let d = dogrula(kok, &h, "v", Derinlik::Hizli).unwrap();
        let kilit = kilitle(&d).unwrap();
        for p in [&baslik, &bildirim] {
            assert!(std::fs::OpenOptions::new().write(true).open(p).is_err());
        }
        drop(kilit);
        std::fs::write(&baslik, "xyz").unwrap();
        assert!(matches!(
            dogrula(kok, &h, "v", Derinlik::Tam),
            Err(PaketHata::Degismis(_))
        ));
        std::fs::write(kok.join("fazla.hpp"), "").unwrap();
        assert!(matches!(
            dogrula(kok, &h, "v", Derinlik::Hizli),
            Err(PaketHata::Fazla(_))
        ));
    }

    #[test]
    fn kurulum_betigi_sabitleri_urunle_ayni() {
        let b = include_str!("../kur/Kur-CppPaketi.ps1");
        assert!(b.contains(&format!("$BildirimOzeti = '{BILDIRIM_OZETI}'")));
        let y = crate::kum::Yetenek::tureti(crate::arac::YETENEK).unwrap();
        assert!(b.contains(&format!("$YetenekSid = '{}'", y.metin())));
        let w = crate::wasi::Yetenekler::yeni().unwrap();
        for s in [
            format!("$BildirimOzeti = '{WASI_BILDIRIM_OZETI}'"),
            format!("$YetenekSid = '{}'", w.arac.metin()),
            format!("$KosucuSid = '{}'", w.kosucu.metin()),
        ] {
            assert!(b.contains(&s), "{s}");
        }
        let k = include_str!("../kur/Kaldir-CppPaketi.ps1");
        for g in [crate::konum::GORELI, crate::konum::WASI_GORELI] {
            assert!(b.contains(g[2]) && k.contains(g[2]));
        }
    }

    #[test]
    fn bildirim_disari_cikan_yolu_reddeder() {
        for y in ["../a", "a/../b", "C:/x", "/x", "a//b", "a/./b"] {
            let m = format!("{BICIM}\ndosya {} 1 {y}\n", "0".repeat(64));
            assert!(Bildirim::coz(&m).is_err(), "{y}");
        }
    }
}
