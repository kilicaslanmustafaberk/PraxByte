//! Geri bildirim (0131). Uygulama bildirimi ağa göndermez: metin yalnız öğrencinin seçtiği dosyaya yazılır
//! ya da öğrenci kendisi GitHub sayfasına yapıştırır. Ön yüz adres veremez; açılabilecek sayfalar burada sabittir.
//! Metin adrese eklenmez, çünkü adres tarayıcı geçmişinde kalır.
use serde::Deserialize;
use tauri::WebviewWindow;

/// Ön yüzdeki sınırla aynıdır (bayt olarak en çok dört katı).
const METIN_SINIRI: usize = 240_000;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Sablon {
    Hata,
    Oneri,
    Icerik,
}

fn adres(s: Sablon) -> &'static str {
    match s {
        Sablon::Hata => {
            "https://github.com/kilicaslanmustafaberk/PraxByte/issues/new?template=hata.md"
        }
        Sablon::Oneri => {
            "https://github.com/kilicaslanmustafaberk/PraxByte/issues/new?template=oneri.md"
        }
        Sablon::Icerik => {
            "https://github.com/kilicaslanmustafaberk/PraxByte/issues/new?template=icerik.md"
        }
    }
}

#[cfg(windows)]
#[tauri::command]
pub async fn bildirim_kaydet(
    window: WebviewWindow,
    metin: String,
) -> Result<crate::recovery::Rapor, ()> {
    if metin.trim().is_empty() || metin.len() > METIN_SINIRI {
        return Err(());
    }
    let owner = window.hwnd().map_err(|_| ())?.0 as usize;
    tauri::async_runtime::spawn_blocking(move || {
        crate::recovery::save(owner, crate::recovery::BILDIRIM, &metin)
    })
    .await
    .map_err(|_| ())
}

#[cfg(windows)]
#[tauri::command]
pub async fn bildirim_sayfasi(sablon: Sablon) -> Result<(), ()> {
    use windows_sys::Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL};
    let genis = |s: &str| s.encode_utf16().chain([0]).collect::<Vec<u16>>();
    tauri::async_runtime::spawn_blocking(move || {
        let (ac, yol) = (genis("open"), genis(adres(sablon)));
        // SAFETY: İki metin de sıfırla biter ve çağrı bitene kadar geçerlidir; diğer işaretçiler boştur.
        let sonuc = unsafe {
            ShellExecuteW(
                std::ptr::null_mut(),
                ac.as_ptr(),
                yol.as_ptr(),
                std::ptr::null(),
                std::ptr::null(),
                SW_SHOWNORMAL,
            )
        };
        // Windows, 32'den büyük değeri başarı sayar.
        if sonuc as usize > 32 { Ok(()) } else { Err(()) }
    })
    .await
    .map_err(|_| ())?
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sayfalar_yalniz_projenin_kendi_bildirim_sayfasidir() {
        for (ad, s) in [
            ("hata", Sablon::Hata),
            ("oneri", Sablon::Oneri),
            ("icerik", Sablon::Icerik),
        ] {
            assert_eq!(
                adres(s),
                format!(
                    "https://github.com/kilicaslanmustafaberk/PraxByte/issues/new?template={ad}.md"
                )
            );
            assert_eq!(serde_json::from_value::<Sablon>(ad.into()).unwrap(), s);
        }
    }

    #[test]
    fn on_yuz_serbest_adres_ya_da_guvenlik_sayfasi_acamaz() {
        for ad in ["guvenlik", "https://ornek.invalid", "", "Hata", "../hata"] {
            assert!(serde_json::from_value::<Sablon>(ad.into()).is_err(), "{ad}");
        }
    }
}
