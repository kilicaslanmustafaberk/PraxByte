//! Ön yüz yol veremez. Her kopya için kullanıcı Windows'ta yeni bir metin dosyası seçer.
//!
//! 0.9.9: tek "oldu/olmadı" değeri yerine aşamalar ayrı ayrı bildirilir. Böylece seçicinin açılmaması,
//! iptal, geçersiz konum, var olan dosya, izin ve dolu disk birbirine karışmaz.
use serde::Serialize;
use std::{
    ffi::OsString,
    fs::{File, OpenOptions},
    io::{ErrorKind, Read, Write},
    os::windows::ffi::OsStringExt,
    path::Path,
};
use windows_sys::Win32::UI::Controls::Dialogs::*;

/// Kopyanın sonucu. `Yazildi` yalnız dosya diske aktarılıp geri okunduktan sonra verilir ve asıl kaydın
/// başarılı olduğu anlamına gelmez.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "kebab-case")]
pub enum Sonuc {
    Yazildi,
    Iptal,
    SeciciAcilmadi,
    GecersizKonum,
    DosyaVar,
    IzinYok,
    DiskDolu,
    Yazilamadi,
}

/// Sınama ve tanı için: hangi aşamalara gelindi? Dosya yolu ve içerik tutulmaz.
#[derive(Debug, Clone, Copy, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Rapor {
    pub sonuc: Sonuc,
    /// Seçici bir sonuçla kapandı (seçim ya da iptal).
    pub secici_kapandi: bool,
    pub secim_yapildi: bool,
    pub yazma_basladi: bool,
    pub bayt: usize,
    /// Windows'un ortak iletişim kutusu hata kodu; sıfır hata olmadığını gösterir.
    pub pencere_hatasi: u32,
    /// Seçicinin açık kaldığı süre.
    pub sure_ms: u64,
}

impl Rapor {
    /// Tanı satırı: yalnız aşama, kod ve süre. Dosya adı, yol ve içerik yazılmaz.
    pub fn tani(&self) -> String {
        format!(
            "kurtarma bitti {:?} kapandi={} secim={} yazma={} kod={:#x} ms={}",
            self.sonuc,
            self.secici_kapandi,
            self.secim_yapildi,
            self.yazma_basladi,
            self.pencere_hatasi,
            self.sure_ms
        )
    }
}

/// Çağıran iş parçacığının COM kipi. Aralıklı takılmanın iş parçacığıyla ilgisi ancak bununla ayrılabilir.
pub fn com_kipi() -> &'static str {
    use windows_sys::Win32::System::Com::{
        APTTYPE_MAINSTA, APTTYPE_MTA, APTTYPE_STA, CoGetApartmentType,
    };
    let (mut tur, mut nitelik) = (0, 0);
    // SAFETY: İki çıkış alanı da çağrı boyunca geçerlidir.
    if unsafe { CoGetApartmentType(&raw mut tur, &raw mut nitelik) } < 0 {
        return "hazir-degil";
    }
    match tur {
        APTTYPE_STA | APTTYPE_MAINSTA => "sta",
        // Nitelik 1: iş parçacığı kendisi hazırlanmadı, süreçteki ortak kipi kullanıyor.
        APTTYPE_MTA if nitelik == 1 => "ortuk-mta",
        APTTYPE_MTA => "mta",
        _ => "diger",
    }
}

fn hata(e: &std::io::Error) -> Sonuc {
    match e.kind() {
        ErrorKind::AlreadyExists => Sonuc::DosyaVar,
        ErrorKind::PermissionDenied | ErrorKind::ReadOnlyFilesystem => Sonuc::IzinYok,
        ErrorKind::StorageFull | ErrorKind::QuotaExceeded => Sonuc::DiskDolu,
        ErrorKind::NotFound | ErrorKind::InvalidFilename | ErrorKind::NotADirectory => {
            Sonuc::GecersizKonum
        }
        _ => Sonuc::Yazilamadi,
    }
}

fn konum_uygun(path: &Path) -> bool {
    path.to_str().is_some_and(|text| {
        path.is_absolute()
            && text.as_bytes()[0].is_ascii_alphabetic()
            && text.as_bytes().get(1) == Some(&b':')
            && !text[2..].contains(':')
            && text.to_ascii_lowercase().ends_with(".txt")
    })
}

/// Yeni dosya oluşturur, yazar ve geri okuyarak karşılaştırır. Var olan dosyaya hiçbir durumda
/// dokunmaz; yazım yarıda kalırsa yalnız kendi oluşturduğu dosyayı kaldırır.
fn write_copy(
    path: &Path,
    code: &str,
    yaz: impl FnOnce(&mut File, &[u8]) -> std::io::Result<()>,
) -> (Sonuc, bool) {
    if !konum_uygun(path) {
        return (Sonuc::GecersizKonum, false);
    }
    let mut file = match OpenOptions::new().write(true).create_new(true).open(path) {
        Ok(f) => f,
        Err(e) => return (hata(&e), false),
    };
    let sonuc = yaz(&mut file, code.as_bytes()).and_then(|()| file.sync_all());
    drop(file);
    let ayni = || {
        let mut okunan = Vec::with_capacity(code.len());
        File::open(path)
            .and_then(|mut f| f.read_to_end(&mut okunan))
            .is_ok()
            && okunan == code.as_bytes()
    };
    let sonuc = match sonuc {
        Ok(()) if ayni() => return (Sonuc::Yazildi, true),
        Ok(()) => Sonuc::Yazilamadi,
        Err(e) => hata(&e),
    };
    // Yarım kopya "kurtarıldı" sanılmasın. Dosyayı az önce bu işlev oluşturdu.
    let _ = std::fs::remove_file(path);
    (sonuc, true)
}

/// Seçicinin başlığı; ön yüz serbest metin veremez.
pub const KURTARMA: &str = "Kurtarma kopyası • Yeni bir dosya seç";
pub const BILDIRIM: &str = "Geri bildirimi kaydet • Yeni bir dosya seç";

pub fn save(owner: usize, baslik: &str, code: &str) -> Rapor {
    let mut rapor = Rapor {
        sonuc: Sonuc::SeciciAcilmadi,
        secici_kapandi: false,
        secim_yapildi: false,
        yazma_basladi: false,
        bayt: code.len(),
        pencere_hatasi: 0,
        sure_ms: 0,
    };
    let basla = std::time::Instant::now();
    let mut name = vec![0u16; 32768];
    let title: Vec<_> = baslik.encode_utf16().chain([0]).collect();
    let filter: Vec<_> = "Metin (*.txt)\0*.txt\0\0".encode_utf16().collect();
    let ext: Vec<_> = "txt\0".encode_utf16().collect();
    let dialog = &mut OPENFILENAMEW {
        lStructSize: size_of::<OPENFILENAMEW>() as u32,
        hwndOwner: owner as _,
        lpstrTitle: title.as_ptr(),
        lpstrFilter: filter.as_ptr(),
        lpstrDefExt: ext.as_ptr(),
        lpstrFile: name.as_mut_ptr(),
        nMaxFile: name.len() as u32,
        Flags: OFN_EXPLORER
            | OFN_NOCHANGEDIR
            | OFN_PATHMUSTEXIST
            | OFN_DONTADDTORECENT
            | OFN_NOTESTFILECREATE,
        ..Default::default()
    };
    // SAFETY: Modal çağrı bitene kadar tüm UTF-16 tamponları ve pencere tanıtıcısı geçerli.
    let secildi = unsafe { GetSaveFileNameW(dialog) } != 0;
    rapor.sure_ms = basla.elapsed().as_millis() as u64;
    if !secildi {
        // SAFETY: Son ortak iletişim kutusunun hata kodu aynı iş parçacığında okunur.
        rapor.pencere_hatasi = unsafe { CommDlgExtendedError() };
        if rapor.pencere_hatasi == 0 {
            rapor.secici_kapandi = true;
            rapor.sonuc = Sonuc::Iptal;
        }
        return rapor;
    }
    rapor.secici_kapandi = true;
    rapor.secim_yapildi = true;
    let end = name.iter().position(|&c| c == 0).unwrap_or(name.len());
    let yol = OsString::from_wide(&name[..end]);
    (rapor.sonuc, rapor.yazma_basladi) = write_copy(Path::new(&yol), code, |f, b| f.write_all(b));
    rapor
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Error;

    struct Klasor(std::path::PathBuf);
    impl Klasor {
        fn yeni() -> Self {
            let k = std::env::temp_dir().join(format!(
                "pb-kurtarma-{}-{:?}",
                std::process::id(),
                std::time::UNIX_EPOCH.elapsed().unwrap().as_nanos()
            ));
            std::fs::create_dir(&k).unwrap();
            Self(k)
        }
    }
    impl Drop for Klasor {
        fn drop(&mut self) {
            let _ = std::fs::remove_dir_all(&self.0);
        }
    }
    fn tam(f: &mut File, b: &[u8]) -> std::io::Result<()> {
        f.write_all(b)
    }

    #[test]
    fn yeni_dosya_turkce_ve_satir_sonuyla_aynen_yazilir() {
        let k = Klasor::yeni();
        let yol = k.0.join("Çalışma ğüşİ.txt");
        let metin = "ÇığİşABC\r\nikinci\nüçüncü\r\n";
        assert_eq!(write_copy(&yol, metin, tam), (Sonuc::Yazildi, true));
        assert_eq!(std::fs::read(&yol).unwrap(), metin.as_bytes());
    }

    #[test]
    fn var_olan_dosyanin_icerigi_degismez() {
        let k = Klasor::yeni();
        let yol = k.0.join("var.txt");
        std::fs::write(&yol, "eski").unwrap();
        assert_eq!(write_copy(&yol, "yeni", tam), (Sonuc::DosyaVar, false));
        assert_eq!(std::fs::read_to_string(&yol).unwrap(), "eski");
    }

    #[test]
    fn gecersiz_konumlar_ayri_bildirilir() {
        let k = Klasor::yeni();
        for yol in [
            k.0.join("a.exe"),
            k.0.join("a.txt:gizli.txt"),
            k.0.join("yok").join("a.txt"),
            "a.txt".into(),
            r"\\sunucu\pay\a.txt".into(),
        ] {
            assert_eq!(
                write_copy(&yol, "x", tam),
                (Sonuc::GecersizKonum, false),
                "{yol:?}"
            );
        }
        assert_eq!(std::fs::read_dir(&k.0).unwrap().count(), 0);
    }

    #[test]
    fn dolu_disk_yarim_dosya_birakmaz() {
        let k = Klasor::yeni();
        for (tur, beklenen) in [
            (ErrorKind::StorageFull, Sonuc::DiskDolu),
            (ErrorKind::PermissionDenied, Sonuc::IzinYok),
            (ErrorKind::Other, Sonuc::Yazilamadi),
        ] {
            let yol = k.0.join("yarim.txt");
            let r = write_copy(&yol, "0123456789", |f, b| {
                f.write_all(&b[..4])?;
                Err(Error::from(tur))
            });
            assert_eq!(r, (beklenen, true));
            assert!(!yol.exists());
        }
    }

    #[test]
    fn eksik_yazim_basarili_sayilmaz() {
        let k = Klasor::yeni();
        let yol = k.0.join("eksik.txt");
        let r = write_copy(&yol, "0123456789", |f, b| f.write_all(&b[..4]));
        assert_eq!(r, (Sonuc::Yazilamadi, true));
        assert!(!yol.exists());
    }

    #[test]
    fn tani_satiri_yalniz_asama_ve_sayi_tasir() {
        let r = Rapor {
            sonuc: Sonuc::GecersizKonum,
            secici_kapandi: true,
            secim_yapildi: true,
            yazma_basladi: false,
            bayt: 12,
            pencere_hatasi: 0x3003,
            sure_ms: 40,
        };
        assert_eq!(
            r.tani(),
            "kurtarma bitti GecersizKonum kapandi=true secim=true yazma=false kod=0x3003 ms=40"
        );
    }

    #[test]
    fn sonuc_on_yuze_kebab_adla_gider() {
        assert_eq!(
            serde_json::to_string(&Sonuc::SeciciAcilmadi).unwrap(),
            "\"secici-acilmadi\""
        );
    }
}
