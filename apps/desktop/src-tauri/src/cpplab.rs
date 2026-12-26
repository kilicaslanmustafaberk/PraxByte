//! C++ laboratuvarı arka ucunun Tauri bağlantısı (0.7.3A). Kullanıcıya açık arayüz yoktur.
//!
//! Kurallar `crates/cpplab` sandığındadır (`oturum::CppLab`); bu modül yalnız şunları yapar:
//! - `CppState` Tauri durumunda tutulur. Oturum açılmadıkça iş parçacığı, süreç veya klasör
//!   oluşmaz (K24). Açılışta yalnız önceki çalışmalardan kalan iş klasörleri temizlenir.
//! - Komutlar: `cpp_durum`, `cpp_ac`, `cpp_derle`, `cpp_calistir`, `cpp_girdi`, `cpp_iptal`,
//!   `cpp_kapat`.
//!   Ön yüz yol, seçenek, ortam değişkeni veya çalıştırılabilir dosya belirleyemez.
//! - Engelleyen işler engelleyen iş havuzunda yapılır.
//! - Oturum profil oturumuna (kimlik + dönem) bağlıdır; profil değişince kapanır.
//! - Durum olayları `pb-cpp-olay` adıyla yalnız ana pencereye gönderilir; etkin olmayan
//!   oturumun olayları atılır.
//! - Öğrenci kodu 0.9.6'da ürün derlemesinde açıldı (`ogrenci-kodu` özelliği, varsayılan):
//!   yalnız Program Files'a kurulu, özetle doğrulanan WASI paketiyle çalışır.
//! - İki yol ayrıdır (0.7.10B): sabit örnek yerel derleyiciye, kayıtlı öğrenci dosyası yalnız
//!   WebAssembly ortamına gider. Dosyanın içeriği sabit örnekle aynı olsa bile yol değişmez.

use crate::storage::{Profiles, SessionKey, StorageError};
use praxbyte_cpplab::oturum::{
    Ayar, CalismaSonucu, CppHata, CppLab, DerlemeSonucu, Olay, PaketDurumu,
};
use praxbyte_cpplab::tani::Tani;
use praxbyte_cpplab::{kum, sabit};
use serde::Serialize;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter, Runtime};

/// C++ olaylarının Tauri olay adı.
pub const OLAY: &str = "pb-cpp-olay";
/// 0.7.3F: etkileşimli çalıştırmada canlı çıktı ve bekleme olayları.
pub const AKIS: &str = "pb-cpp-akis";
/// Canlı çıktı parçaları en çok bu aralıkla ya da 4 KiB dolunca pencereye gönderilir; böylece
/// karakter karakter yazan program arayüzü olay yağmuruna boğmaz.
const AKIS_ARALIGI: Duration = Duration::from_millis(25);
const AKIS_TAMPONU: usize = 4096;

#[derive(Serialize, Clone, Debug)]
pub struct AkisDto {
    pub oturum: u64,
    /// `cikti`, `hata`, `bekliyor`, `suruyor` ya da `girdiSiniri`.
    pub tur: &'static str,
    /// Ham UTF-8 baytları; çok baytlı karakter iki parçaya bölünebilir, ön yüz akış hâlinde çözer.
    pub veri: Vec<u8>,
}

struct Tampon {
    cikti: Vec<u8>,
    hata: Vec<u8>,
    son: Instant,
}

/// Etkileşimli çalıştırmanın olay işleyicisi ve iş bitince kalan çıktıyı gönderen işlev.
pub fn canli_yayici<R: Runtime>(
    app: AppHandle<R>,
    lab: Arc<CppLab>,
    oturum: u64,
) -> (kum::OlayIsleyici, impl Fn()) {
    yayici(move |tur, veri| {
        if lab.etkin_oturum() == Some(oturum) {
            let _ = app.emit_to("main", AKIS, AkisDto { oturum, tur, veri });
        }
    })
}

fn yayici(
    yay: impl Fn(&'static str, Vec<u8>) + Send + Sync + 'static,
) -> (kum::OlayIsleyici, impl Fn()) {
    let tampon = Arc::new(Mutex::new(Tampon {
        cikti: Vec::new(),
        hata: Vec::new(),
        son: Instant::now(),
    }));
    let yay = Arc::new(yay);
    let bosalt = {
        let yay = yay.clone();
        move |t: &mut Tampon| {
            if !t.cikti.is_empty() {
                yay("cikti", std::mem::take(&mut t.cikti));
            }
            if !t.hata.is_empty() {
                yay("hata", std::mem::take(&mut t.hata));
            }
            t.son = Instant::now();
        }
    };
    let bosalt = Arc::new(bosalt);
    // Aralık dolmadan gelen parça tamponda kalır. Program ardından yeni girdi beklerse başka olay
    // gelmeyebilir; bu iş parçacığı kalanı aralık dolunca gönderir. Tamponda veri yokken uyur,
    // işleyici bırakılınca biter.
    let (uyandir, uyan) = std::sync::mpsc::sync_channel::<()>(1);
    {
        let tampon = tampon.clone();
        let bosalt = bosalt.clone();
        std::thread::spawn(move || {
            while uyan.recv().is_ok() {
                std::thread::sleep(AKIS_ARALIGI);
                if let Ok(mut t) = tampon.lock() {
                    bosalt(&mut t);
                }
            }
        });
    }
    let isleyici: kum::OlayIsleyici = {
        let tampon = tampon.clone();
        let bosalt = bosalt.clone();
        Arc::new(move |o: kum::Olay| {
            let Ok(mut t) = tampon.lock() else { return };
            match o {
                kum::Olay::Veri(akis, v) => {
                    match akis {
                        kum::Akis::Cikti => t.cikti.extend(v),
                        kum::Akis::Hata => t.hata.extend(v),
                    }
                    if t.son.elapsed() >= AKIS_ARALIGI
                        || t.cikti.len() + t.hata.len() >= AKIS_TAMPONU
                    {
                        bosalt(&mut t);
                    } else {
                        // Kanal doluysa zaten uyandırılmıştır.
                        let _ = uyandir.try_send(());
                    }
                }
                kum::Olay::Bekliyor(b) => {
                    bosalt(&mut t);
                    yay(if b { "bekliyor" } else { "suruyor" }, Vec::new());
                }
                kum::Olay::GirdiSiniri => {
                    bosalt(&mut t);
                    yay("girdiSiniri", Vec::new());
                }
            }
        })
    };
    let son = move || {
        if let Ok(mut t) = tampon.lock() {
            bosalt(&mut t);
        }
    };
    (isleyici, son)
}

/// Öğrenci kodunun derlenip çalıştırılmasına izin. `ogrenci-kodu` özelliği 0.9.6'da kullanıcı
/// kararıyla varsayılan oldu; Program Files kurulumu gerçek makinede sınandı. Paket yalnız Program
/// Files altında ve kullanıcıya yazmaya kapalıysa kullanılır (`koruma`). `ogrenci-sinama` yalnız
/// hata ayıklama derlemesindedir ve araştırma paketini de kabul eder.
pub const KULLANICI_KODU: bool = cfg!(any(feature = "ogrenci-sinama", feature = "ogrenci-kodu"));

#[cfg(all(not(debug_assertions), feature = "ogrenci-sinama"))]
compile_error!("ogrenci-sinama özelliği ürün (release) derlemesinde kullanılamaz.");

/// Tauri durumunda tutulan C++ laboratuvarı. Ürün ayarı kurulamazsa (Program Files
/// çözülemedi) her istek bu hatayla reddedilir.
#[derive(Clone)]
pub struct CppState {
    lab: Result<Arc<CppLab>, CppHataDto>,
}

impl CppState {
    pub fn urun() -> CppState {
        match Ayar::urun() {
            Ok(a) => CppState::yeni(a),
            Err(e) => CppState {
                lab: Err(CppHataDto {
                    tur: "paketYok".into(),
                    mesaj: format!("C++ dil paketinin yeri çözülemedi: {e}."),
                }),
            },
        }
    }

    pub fn yeni(ayar: Ayar) -> CppState {
        CppState {
            lab: Ok(Arc::new(CppLab::yeni(ayar))),
        }
    }

    pub fn lab(&self) -> Result<&Arc<CppLab>, CppHataDto> {
        self.lab.as_ref().map_err(Clone::clone)
    }

    /// Profil değişti ya da kapandı: oturum kapanır, süren iş iptal edilir (beklenmez).
    pub fn profil_degisti(&self) {
        if let Ok(l) = &self.lab {
            l.profil_degisti();
        }
    }

    /// Uygulama kapanıyor: süren iş durdurulur ve beklenir, iş klasörü silinir.
    pub fn kapanis(&self) {
        if let Ok(l) = &self.lab {
            l.kapanis();
        }
    }
}

/// Ön yüzden gelen metin yalnız sabit örnekse yerel derleyiciye gider. Öğrenci kodu açık olsa
/// bile bu yoldan geçmez; o yalnız [`dosya_kaynagi`] ile okunur ve WebAssembly'ye çevrilir.
pub fn kaynak_izinli(kaynak: &str) -> Result<(), CppHataDto> {
    if sabit::izinli(kaynak) {
        Ok(())
    } else {
        Err(kapali())
    }
}

fn kapali() -> CppHataDto {
    CppHataDto {
        tur: "kapali".into(),
        mesaj: "C++ kod çalıştırma henüz açılmadı: güvenlik kabulü tamamlanana kadar yalnız \
                PraxByte'ın sabit örnekleri derlenir."
            .into(),
    }
}

/// C komutunun izni; C++ dosyalarıyla aynı anahtara bağlıdır.
pub fn ogrenci_izni() -> Result<(), CppHataDto> {
    if KULLANICI_KODU {
        Ok(())
    } else {
        Err(kapali())
    }
}

/// Kaydedilmiş öğrenci dosyasının derlenecek metni (0.7.7B). Metin ön yüzden alınmaz; etkin
/// profilin kaydından, belge kimliği ve kayıt sürümüyle okunur. `izin` ürün komutunda her zaman
/// [`KULLANICI_KODU`]'dur; kapalıyken dosyaya bakılmadan reddedilir.
pub fn dosya_kaynagi(
    izin: bool,
    profiles: &Profiles,
    session: &SessionKey,
    belge: &str,
    revizyon: i64,
) -> Result<String, CppHataDto> {
    if !izin {
        return Err(kapali());
    }
    profiles
        .cpp_source(session, revizyon, belge)
        .map_err(|e| CppHataDto {
            tur: match &e {
                StorageError::StaleDraft => "eskiSurum",
                StorageError::CppFile(_) | StorageError::InvalidDraft => "dosyaYok",
                _ => "profil",
            }
            .into(),
            mesaj: e.to_string(),
        })
}

/// Arayüze gönderilen sabit örnek (0.7.3B).
#[derive(Serialize, Clone, Debug)]
pub struct OrnekDto {
    pub ad: String,
    pub kaynak: String,
    /// Önerilen program girdisi (0.7.4B kütüphanesi); yoksa boş.
    pub girdi: String,
}

/// `sabit::ORNEKLER` ve `sabit::KUTUPHANE` listelerinin kopyası; sıra korunur.
pub fn ornekler() -> Vec<OrnekDto> {
    sabit::ORNEKLER
        .iter()
        .map(|(ad, kaynak)| (*ad, *kaynak))
        .chain(
            sabit::KUTUPHANE
                .iter()
                .map(|(ad, kaynak, ..)| (*ad, *kaynak)),
        )
        .map(|(ad, kaynak)| OrnekDto {
            ad: ad.into(),
            kaynak: kaynak.into(),
            girdi: sabit::girdi(ad).into(),
        })
        .collect()
}

/// Olayı yalnız ana pencereye, yalnız etkin oturum için gönderen yayımcı.
pub fn pencereye<R: Runtime>(app: AppHandle<R>, lab: Arc<CppLab>) -> impl Fn(Olay) + Send {
    move |o| {
        if lab.etkin_oturum() == Some(o.oturum) {
            let _ = app.emit_to("main", OLAY, OlayDto::from(o));
        }
    }
}

// ------------------------------------------------------------------------------ DTO

#[derive(Serialize, Clone, Debug, PartialEq, Eq)]
pub struct CppHataDto {
    pub tur: String,
    pub mesaj: String,
}

impl From<CppHata> for CppHataDto {
    fn from(e: CppHata) -> Self {
        CppHataDto {
            tur: e.kod.into(),
            mesaj: e.ileti,
        }
    }
}

#[derive(Serialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct PaketDurumuDto {
    pub hazir: bool,
    pub surum: Option<String>,
    pub llvm: Option<String>,
    pub dosya: Option<usize>,
    pub bayt: Option<u64>,
    pub hata: Option<CppHataDto>,
    /// Öğrenci kodu derlenebilir mi (güvenlik kabulüne kadar false).
    pub kullanici_kodu: bool,
    /// Öğrenci kodu açıkken onun paketindeki sorun. Kapalıyken ya da sorun yokken boştur.
    pub ogrenci_hata: Option<CppHataDto>,
}

/// Paketlerin durumu; süreç başlatmaz.
pub fn paket_durumu(lab: &CppLab) -> PaketDurumuDto {
    PaketDurumuDto {
        ogrenci_hata: if KULLANICI_KODU {
            lab.ogrenci_paketi_sorunu().map(Into::into)
        } else {
            None
        },
        ..lab.paket_durumu().into()
    }
}

impl From<PaketDurumu> for PaketDurumuDto {
    fn from(d: PaketDurumu) -> Self {
        match d {
            PaketDurumu::Hazir {
                surum,
                llvm,
                dosya,
                bayt,
            } => PaketDurumuDto {
                hazir: true,
                surum: Some(surum),
                llvm: Some(llvm),
                dosya: Some(dosya),
                bayt: Some(bayt),
                hata: None,
                kullanici_kodu: KULLANICI_KODU,
                ogrenci_hata: None,
            },
            PaketDurumu::Sorunlu(h) => PaketDurumuDto {
                hazir: false,
                surum: None,
                llvm: None,
                dosya: None,
                bayt: None,
                hata: Some(h.into()),
                kullanici_kodu: KULLANICI_KODU,
                ogrenci_hata: None,
            },
        }
    }
}

#[derive(Serialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct TaniDto {
    pub tur: &'static str,
    pub satir: Option<u32>,
    /// UTF-16 sütunu (editör için), 1 tabanlı.
    pub sutun: Option<u32>,
    pub ileti: String,
    pub secenek: Option<String>,
    pub kaynak: &'static str,
}

impl From<&Tani> for TaniDto {
    fn from(t: &Tani) -> Self {
        TaniDto {
            tur: t.tur.ad(),
            satir: t.satir,
            sutun: t.sutun,
            ileti: t.ileti.clone(),
            secenek: t.secenek.clone(),
            kaynak: t.kaynak,
        }
    }
}

#[derive(Serialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct DerlemeDto {
    pub oturum: u64,
    pub istek: u64,
    pub basarili: bool,
    pub durum: &'static str,
    pub tanilar: Vec<TaniDto>,
    pub ham_tani: String,
    pub sure_ms: u64,
    /// `yerel` (hazır örnek) ya da `wasi` (öğrenci dosyası).
    pub ortam: &'static str,
}

impl From<DerlemeSonucu> for DerlemeDto {
    fn from(d: DerlemeSonucu) -> Self {
        DerlemeDto {
            oturum: d.oturum,
            istek: d.istek,
            basarili: d.basarili,
            durum: d.durum,
            tanilar: d.tanilar.iter().map(TaniDto::from).collect(),
            ham_tani: d.ham_tani,
            sure_ms: d.sure_ms,
            ortam: d.ortam,
        }
    }
}

/// Dosyadan derlemenin sonucu ve ait olduğu kaynak sürümü (0.7.7B).
#[derive(Serialize, Debug)]
pub struct DosyaDerlemeDto {
    #[serde(flatten)]
    pub derleme: DerlemeDto,
    pub belge: String,
    pub revizyon: i64,
}

/// WebAssembly ortamının programı durdurma nedeni ve öğrencinin dosyasındaki satır.
#[derive(Serialize, Clone, Debug, PartialEq, Eq)]
pub struct TuzakDto {
    pub neden: String,
    pub satir: Option<u32>,
}

#[derive(Serialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct CalismaDto {
    pub oturum: u64,
    pub istek: u64,
    pub durum: &'static str,
    pub cikis: u32,
    pub stdout: String,
    pub stderr: String,
    pub sure_ms: u64,
    pub tepe_bellek: usize,
    pub tuzak: Option<TuzakDto>,
}

impl From<CalismaSonucu> for CalismaDto {
    fn from(c: CalismaSonucu) -> Self {
        CalismaDto {
            oturum: c.oturum,
            istek: c.istek,
            durum: c.durum,
            cikis: c.cikis,
            stdout: c.stdout,
            stderr: c.stderr,
            sure_ms: c.sure_ms,
            tepe_bellek: c.tepe_bellek,
            tuzak: c.tuzak.map(|t| TuzakDto {
                neden: t.neden,
                satir: t.satir,
            }),
        }
    }
}

#[derive(Serialize, Clone, Debug, PartialEq, Eq)]
pub struct OlayDto {
    pub oturum: u64,
    pub istek: u64,
    pub tur: &'static str,
}

impl From<Olay> for OlayDto {
    fn from(o: Olay) -> Self {
        OlayDto {
            oturum: o.oturum,
            istek: o.istek,
            tur: o.tur,
        }
    }
}

#[cfg(test)]
mod tests;
