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

/// İş parçacığının COM hazırlığı; yalnız kendi yaptığı hazırlığı geri alır. Havuzdaki iş parçacığı böylece
/// sonraki işe başlangıçtaki hâliyle döner.
#[cfg(windows)]
struct Com(bool);

#[cfg(windows)]
impl Com {
    fn hazirla() -> Self {
        use windows_sys::Win32::System::Com::{
            COINIT_APARTMENTTHREADED, COINIT_DISABLE_OLE1DDE, CoInitializeEx,
        };
        let kip = (COINIT_APARTMENTTHREADED | COINIT_DISABLE_OLE1DDE) as u32;
        // SAFETY: Ayrılmış işaretçi boş olmalıdır; başarılı her çağrı Drop içinde bir kez kapatılır.
        Self(unsafe { CoInitializeEx(std::ptr::null(), kip) } >= 0)
    }
}

#[cfg(windows)]
impl Drop for Com {
    fn drop(&mut self) {
        if self.0 {
            // SAFETY: Aynı iş parçacığındaki başarılı CoInitializeEx çağrısının eşidir.
            unsafe { windows_sys::Win32::System::Com::CoUninitialize() };
        }
    }
}

#[cfg(windows)]
#[tauri::command]
pub async fn bildirim_sayfasi(sablon: Sablon) -> Result<(), ()> {
    use windows_sys::Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL};
    let genis = |s: &str| s.encode_utf16().chain([0]).collect::<Vec<u16>>();
    tauri::async_runtime::spawn_blocking(move || {
        let (ac, yol) = (genis("open"), genis(adres(sablon)));
        // Microsoft, tarayıcı açan çağrıdan önce COM'un tek iş parçacıklı kipte hazırlanmasını önerir.
        let com = Com::hazirla();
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
        drop(com);
        // Windows, 32'den büyük değeri başarı sayar.
        if sonuc as usize > 32 { Ok(()) } else { Err(()) }
    })
    .await
    .map_err(|_| ())?
}

#[cfg(test)]
mod tests {
    use super::*;

    #[cfg(windows)]
    #[test]
    fn com_hazirligi_is_bitince_geri_alinir() {
        std::thread::spawn(|| {
            let once = crate::recovery::com_kipi();
            let com = Com::hazirla();
            assert_eq!(crate::recovery::com_kipi(), "sta");
            drop(com);
            assert_ne!(once, "sta");
            assert_ne!(crate::recovery::com_kipi(), "sta");
        })
        .join()
        .unwrap();
    }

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
