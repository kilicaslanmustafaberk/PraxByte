//! Paketin, uygulamayı kullanan hesapça değiştirilemediğinin denetimi (0.9.5).
//!
//! SHA-256 listesi paketin doğru olduğunu gösterir; dosyaların denetimden sonra değişmeyeceğini
//! göstermez. Program Files altında bunu klasör izinleri sağlar. Burada izin listesi yorumlanmaz:
//! Windows'tan her klasör ve dosya için yazma, silme ve izin değiştirme erişimi istenir. Verilirse
//! paket korumasızdır. Hiçbir şey yazılmaz ya da silinmez; yalnız tutamaç açılıp kapatılır.
//!
//! Uygulama yönetici olarak açıldıysa bu erişimler verilir ve öğrenci kodu çalışmaz. Bu istenen
//! davranıştır: PraxByte ve derleyici yönetici yetkisiyle çalışmamalıdır.

use std::os::windows::fs::OpenOptionsExt;
use std::path::Path;

const SIL: u32 = 0x0001_0000;
const IZIN_YAZ: u32 = 0x0004_0000;
const SAHIP_YAZ: u32 = 0x0008_0000;
/// Klasörde dosya ekleme (dosyada veri yazma).
const EKLE: u32 = 0x2;
/// Klasörde alt klasör ekleme (dosyada sona yazma).
const ALT_EKLE: u32 = 0x4;
/// Klasörün içindekileri silme.
const ICINI_SIL: u32 = 0x40;

const ERISIM_YOK: i32 = 5;
const PAYLASIM: u32 = 7;
const KLASOR_VE_BAGLANTI: u32 = 0x0200_0000 | 0x0020_0000;

/// Erişim verilirse `true`. Yalnız "erişim engellendi" yanıtı koruma sayılır; paylaşım çakışması
/// gibi başka hatalar iznin var olduğunu gösterebilir, güvenli tarafta kalınır.
fn verilir(yol: &Path, erisim: u32) -> bool {
    match std::fs::OpenOptions::new()
        .access_mode(erisim)
        .share_mode(PAYLASIM)
        .custom_flags(KLASOR_VE_BAGLANTI)
        .open(yol)
    {
        Ok(_) => true,
        Err(e) => e.raw_os_error() != Some(ERISIM_YOK),
    }
}

/// `kok` paketinin ve `ust` klasörüne kadar üst klasörlerinin yazmaya kapalı olduğunu doğrular.
/// `dosyalar` paketin göreli dosya listesidir (bildirim dahil verilmelidir).
pub fn denetle<'a>(
    kok: &Path,
    ust: &Path,
    dosyalar: impl Iterator<Item = &'a str>,
) -> Result<(), String> {
    if !kok.starts_with(ust) || kok == ust {
        return Err("paket Program Files klasöründe değil".into());
    }
    let mut klasorler = std::collections::BTreeSet::new();
    let mut p = kok;
    while p != ust {
        klasorler.insert(p.to_path_buf());
        p = p.parent().ok_or("paket yolu çözülemedi")?;
    }
    for d in dosyalar {
        let tam = kok.join(d);
        if [EKLE, ALT_EKLE, SIL, IZIN_YAZ, SAHIP_YAZ]
            .iter()
            .any(|e| verilir(&tam, *e))
        {
            return Err(format!("{d} dosyası değiştirilebiliyor"));
        }
        let mut a = tam.parent();
        while let Some(k) = a.filter(|k| *k != kok) {
            if !klasorler.insert(k.to_path_buf()) {
                break;
            }
            a = k.parent();
        }
    }
    for k in &klasorler {
        if [EKLE, ALT_EKLE, ICINI_SIL, SIL, IZIN_YAZ, SAHIP_YAZ]
            .iter()
            .any(|e| verilir(k, *e))
        {
            return Err(format!(
                "{} klasörü değiştirilebiliyor",
                k.strip_prefix(ust).unwrap_or(k).display()
            ));
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn kullanicinin_klasoru_korumasiz_sayilir() {
        let is = crate::kum::Calisma::yeni(&std::env::temp_dir()).unwrap();
        let ust = is.yol();
        let kok = ust.join("PraxByte").join("paket");
        std::fs::create_dir_all(kok.join("bin")).unwrap();
        std::fs::write(kok.join("bin/a.exe"), "x").unwrap();
        let h = denetle(&kok, ust, ["bin/a.exe"].into_iter()).unwrap_err();
        assert!(h.contains("a.exe"), "{h}");
        assert!(denetle(&kok, ust, std::iter::empty()).is_err());
        assert_eq!(std::fs::read(kok.join("bin/a.exe")).unwrap(), b"x");
    }

    #[test]
    fn program_files_disindaki_paket_reddedilir() {
        let pf = crate::konum::program_files().unwrap();
        assert!(denetle(&std::env::temp_dir(), &pf, std::iter::empty()).is_err());
        assert!(denetle(&pf, &pf, std::iter::empty()).is_err());
    }

    /// Windows'un kendi Program Files içeriği sıradan kullanıcıya kapalıdır; denetim bunu görmeli.
    #[test]
    fn windowsun_korudugu_klasor_kabul_edilir() {
        let pf = crate::konum::program_files().unwrap();
        let k = pf.join("Common Files");
        if verilir(&pf, EKLE) {
            return; // Sınama yönetici olarak çalışıyor.
        }
        denetle(&k, &pf, std::iter::empty()).unwrap();
    }
}
