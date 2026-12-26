//! C++ dil paketinin yeri (kullanıcı kararı, 20.12.2026: Program Files).
//!
//! Paket makine genelinde, yönetici onayıyla bir kez kurulur:
//! `<Program Files>\PraxByte\Paketler\cpp-llvm-mingw-20261215`.
//! Program Files klasörü Windows'un bilinen klasör (Known Folder) mekanizmasıyla çözülür
//! (`SHGetKnownFolderPath(FOLDERID_ProgramFiles)`); sürücü harfi, kullanıcı adı veya ortam
//! değişkeni varsayılmaz. 64 bit süreçte bu, 64 bit Program Files klasörüdür.
//!
//! Neden kullanıcı profili değil: yalıtılmış clang açılışta kendi yolunu `GetLongPathNameW` ile
//! çözüyor; 8.3 biçimine uyan yol parçaları (ör. `Users`) üst klasörün listelenmesini
//! gerektiriyor ve AppContainer `C:\` kökünü listeleyemiyor (Raporlar/0053). Program Files'ı
//! ise bütün uygulama paketleri listeleyebilir.
//!
//! PATH taranmaz, başka derleyiciye geri dönülmez. Yalnız geliştirme (debug) derlemesinde
//! `PRAXBYTE_CPP_PAKET` ortam değişkeni yolu değiştirebilir (8086'daki `PRAXBYTE_NASM` gibi);
//! release derlemesinde bu değişken okunmaz.

use std::path::PathBuf;

/// Program Files altındaki göreli yer.
pub const GORELI: &[&str] = &["PraxByte", "Paketler", "cpp-llvm-mingw-20261215"];

/// Geliştirme derlemesinde paket yolunu değiştiren değişken.
pub const GELISTIRME_DEGISKENI: &str = "PRAXBYTE_CPP_PAKET";

/// Öğrenci kodunun WASI paketi (0.7.10B). 0.9.5'te kullanıcı kararıyla `Toolchains` altındadır.
/// Bu ad 8 karakterden uzundur; yalıtılmış clang kısa (8.3 biçimine uyan) klasör adında üst
/// klasörü listelemek ister (0.9.3 ölçümü). Hazır örneklerin paketi, kurulu sürümler onu
/// kullandığı için `Paketler` altında kalır.
pub const WASI_GORELI: &[&str] = &["PraxByte", "Toolchains", "cpp-wasi-35"];
/// Geliştirme derlemesinde WASI paketinin yolunu değiştiren değişken.
pub const WASI_GELISTIRME_DEGISKENI: &str = "PRAXBYTE_WASI_PAKET";

#[repr(C)]
struct Guid {
    a: u32,
    b: u16,
    c: u16,
    d: [u8; 8],
}

/// FOLDERID_ProgramFiles {905E63B6-C1BF-494E-B29C-65B732D3D21A}
const FOLDERID_PROGRAM_FILES: Guid = Guid {
    a: 0x905E_63B6,
    b: 0xC1BF,
    c: 0x494E,
    d: [0xB2, 0x9C, 0x65, 0xB7, 0x32, 0xD3, 0xD2, 0x1A],
};

#[link(name = "shell32")]
extern "system" {
    fn SHGetKnownFolderPath(id: *const Guid, flags: u32, token: isize, path: *mut *mut u16) -> i32;
}
#[link(name = "ole32")]
extern "system" {
    fn CoTaskMemFree(p: *mut std::ffi::c_void);
}

/// Windows'un bildirdiği Program Files klasörü.
pub fn program_files() -> Result<PathBuf, String> {
    let mut p: *mut u16 = std::ptr::null_mut();
    let hr = unsafe { SHGetKnownFolderPath(&FOLDERID_PROGRAM_FILES, 0, 0, &mut p) };
    if hr < 0 || p.is_null() {
        if !p.is_null() {
            unsafe { CoTaskMemFree(p.cast()) };
        }
        return Err(format!(
            "Program Files klasörü çözülemedi (HRESULT {hr:#x})"
        ));
    }
    let mut n = 0;
    while unsafe { *p.add(n) } != 0 {
        n += 1;
    }
    let s = String::from_utf16_lossy(unsafe { std::slice::from_raw_parts(p, n) });
    unsafe { CoTaskMemFree(p.cast()) };
    Ok(PathBuf::from(s))
}

/// Ürünün paket yolu: `<Program Files>\PraxByte\Paketler\cpp-llvm-mingw-20261215`.
pub fn urun_yolu() -> Result<PathBuf, String> {
    let mut p = program_files()?;
    for g in GORELI {
        p.push(g);
    }
    Ok(p)
}

/// Kullanılacak paket yolu. Release derlemesinde her zaman `urun_yolu`.
pub fn paket_yolu() -> Result<PathBuf, String> {
    #[cfg(debug_assertions)]
    if let Some(y) = std::env::var_os(GELISTIRME_DEGISKENI) {
        return Ok(y.into());
    }
    urun_yolu()
}

/// WASI paketinin yolu. Release derlemesinde her zaman Program Files altındadır.
pub fn wasi_yolu() -> Result<PathBuf, String> {
    #[cfg(debug_assertions)]
    if let Some(y) = std::env::var_os(WASI_GELISTIRME_DEGISKENI) {
        return Ok(y.into());
    }
    let mut p = program_files()?;
    p.extend(WASI_GORELI);
    Ok(p)
}

/// Öğrenci paketinin korunması beklenen üst klasör. Geliştirme derlemesinde yol ortam
/// değişkeniyle verilirse koruma aranmaz; release derlemesinde her zaman Program Files'tır.
pub fn wasi_korumasi() -> Result<Option<PathBuf>, String> {
    #[cfg(debug_assertions)]
    if std::env::var_os(WASI_GELISTIRME_DEGISKENI).is_some() {
        return Ok(None);
    }
    program_files().map(Some)
}

/// WASI SDK'nın clang ve wasm-ld programları Microsoft Visual C++ çalışma kitaplığını ister.
/// Eksik olan ilk dosyanın adı. Dosya aranır, yüklenmez.
pub fn eksik_vc_kitapligi() -> Option<&'static str> {
    let kok = std::env::var_os("SystemRoot").map(PathBuf::from)?;
    ["MSVCP140.dll", "VCRUNTIME140.dll", "VCRUNTIME140_1.dll"]
        .into_iter()
        .find(|d| !kok.join("System32").join(d).is_file())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn program_files_bilinen_klasorden_cozulur() {
        let pf = program_files().expect("Program Files");
        assert!(pf.is_absolute());
        assert!(pf.is_dir());
        // Ortam değişkeni yalnız karşılaştırma içindir; çözümleme ona dayanmaz.
        if let Some(e) = std::env::var_os("ProgramW6432").or(std::env::var_os("ProgramFiles")) {
            assert_eq!(
                pf.to_string_lossy().to_lowercase(),
                e.to_string_lossy().to_lowercase()
            );
        }
    }

    #[test]
    fn urun_yolu_program_files_altindadir() {
        let y = urun_yolu().unwrap();
        assert!(y.starts_with(program_files().unwrap()));
        assert!(y.ends_with(r"PraxByte\Paketler\cpp-llvm-mingw-20261215"));
    }
}
