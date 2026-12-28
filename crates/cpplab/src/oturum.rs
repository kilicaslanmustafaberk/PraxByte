//! C++ laboratuvarı oturum yöneticisi (0.7.3A). Tauri katmanı bunu ince bir sarmalayıcıyla
//! kullanır; bütün kurallar burada ve birim sınamalarıyla denetlenir.
//!
//! - Oturum açılmadıkça iş parçacığı, süreç, profil veya klasör oluşmaz (K24).
//! - Oturum açılırken paket bildirimi sabit özetle ve her dosya SHA-256 ile doğrulanır
//!   (yalnız hızlı denetime güvenilmez), çalıştırılabilir dosyalar oturum boyunca kilitlenir.
//!   Her derlemeden önce ayrıca hızlı denetim (varlık, boyut, fazla EXE/DLL) yapılır.
//! - Oturum, açıldığı profil bağına (profil kimliği + dönem) bağlıdır. Başka bağla ya da eski
//!   oturum kimliğiyle gelen istek reddedilir.
//! - Bir oturumda aynı anda en çok bir iş (derleme ya da çalıştırma) yürür. Yeni istek süreni
//!   iptal eder ve onun bitmesini bekler; iptal edilen işin sonucu `Iptal` döner.
//! - İş bittiğinde oturum kapanmış, profil değişmiş ya da iş başka bir istekle geçilmişse sonuç
//!   eski sayılır ve atılır (`eskiOturum` / `eskiIstek`).
//! - Yalıtım kurulamazsa hiçbir şey çalışmaz; yalıtımsız yedek yol yoktur.
//! - Yerel derleyici (`derle`) yalnız `sabit` modülündeki incelenmiş örnekleri kabul eder.
//!   Öğrenci dosyası (`derle_ogrenci`) yalnız WebAssembly'ye çevrilir ve koşucuda çalışır
//!   (0.7.10B). WASI paketi yoksa ya da bozuksa öğrenci kodu çalışmaz; yerel yola dönülmez.
//!   Paket, ilk öğrenci derlemesinde tam doğrulanır ve oturum boyunca kilitlenir.

use crate::arac::{self, Arac, Hat, YETENEK};
use crate::kum::{self, Calisma, Durum, KumHata, Sinir, Yetenek};
use crate::paket::{self, Derinlik, PaketHata};
use crate::sabit;
use crate::tani::{self, Tani};
use crate::wasi::{self, Dil, Tuzak, WasiArac, WasiHat, Yetenekler};
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, Condvar, Mutex, MutexGuard};
use std::time::{Duration, Instant};

/// Kaynak kodu üst sınırı (bayt, UTF-8).
pub const KAYNAK_EN_COK: usize = 256 * 1024;
/// Kapanışta süren işin bitmesi için beklenen en uzun süre.
const KAPANIS_BEKLEME: Duration = Duration::from_secs(5);
/// Ön yüze gönderilen ham tanı metni üst sınırı.
const HAM_TANI_EN_COK: usize = 64 * 1024;

/// Kullanıcıya gösterilecek hata. `kod` ön yüzün karar anahtarıdır, `ileti` Türkçe açıklamadır.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct CppHata {
    pub kod: &'static str,
    pub ileti: String,
}

impl CppHata {
    pub fn yeni(kod: &'static str, ileti: impl Into<String>) -> CppHata {
        CppHata {
            kod,
            ileti: ileti.into(),
        }
    }
}

impl From<PaketHata> for CppHata {
    fn from(e: PaketHata) -> CppHata {
        let kod = match &e {
            PaketHata::Yok(_) => "paketYok",
            PaketHata::Surum { .. } => "paketSurum",
            _ => "paketBozuk",
        };
        let ek = match &e {
            PaketHata::Yok(_) => {
                " C++ dil paketi kurulu değil. Kod derlenmedi; başka bir derleyici aranmaz."
            }
            PaketHata::Surum { .. } => " Bu PraxByte sürümü yalnız beklenen paket sürümüyle çalışır.",
            _ => " Paket değiştirilmiş ya da eksik. Güvenlik için kod derlenmedi; paketi yeniden kur.",
        };
        CppHata::yeni(kod, format!("{e}.{ek}"))
    }
}

impl From<KumHata> for CppHata {
    fn from(e: KumHata) -> CppHata {
        match e {
            KumHata::Yalitim(s) => CppHata::yeni(
                "yalitim",
                format!("Güvenli çalışma ortamı kurulamadı, kod çalıştırılmadı ({s})."),
            ),
            KumHata::Istek(s) => CppHata::yeni("istek", format!("Geçersiz istek: {s}.")),
            KumHata::Sistem(s) => CppHata::yeni("sistem", format!("Sistem hatası: {s}.")),
        }
    }
}

/// Oturumun hangi profil oturumuna ait olduğu (profil kimliği, dönem). Tauri katmanı verir.
pub type ProfilBagi = (String, u64);

/// Öğrenci kodunun derleyici ve koşucu paketi (0.7.10B).
#[derive(Clone, Debug)]
pub struct WasiAyar {
    pub paket: PathBuf,
    pub bildirim_ozeti: String,
    pub surum: String,
    /// Kabul edilen önceki paket: (sürüm, bildirim özeti).
    pub eski: Option<(String, String)>,
    /// Paketin bu klasör altında ve yazmaya kapalı olması istenir. Yalnız geliştirme
    /// derlemesinde, paket yolu ortam değişkeniyle verildiğinde `None` olur.
    pub korumali_ust: Option<PathBuf>,
}

impl WasiAyar {
    /// Paketi beklenen sürümle, olmazsa kabul edilen önceki sürümle doğrular. Hata her zaman
    /// beklenen sürüme göre yazılır.
    fn dogrula(&self, d: Derinlik) -> Result<paket::Dogrulama, CppHata> {
        paket::dogrula(&self.paket, &self.bildirim_ozeti, &self.surum, d).or_else(|e| {
            self.eski
                .as_ref()
                .and_then(|(s, o)| match paket::dogrula(&self.paket, o, s, d) {
                    // Bildirim eskiyse sorun da eski paketindir (eksik ya da değişmiş dosya).
                    Err(PaketHata::Bildirim(_) | PaketHata::Surum { .. }) => None,
                    r => Some(r.map_err(|e| wasi_hatasi(&e))),
                })
                .unwrap_or_else(|| Err(wasi_hatasi(&e)))
        })
    }
}

/// Silinemeyen iş klasörü ve profil sayısı buna ulaşınca yeni derleme yapılmaz.
const ARTIK_SINIRI: usize = 20;

#[derive(Clone, Debug)]
pub struct Ayar {
    pub wasi: WasiAyar,
    pub paket: PathBuf,
    pub bildirim_ozeti: String,
    pub surum: String,
    /// İş klasörlerinin oluşturulduğu üst klasör (kullanıcının geçici klasörü altında).
    pub gecici_kok: PathBuf,
    /// Derleme başlamadan önce diskte bulunması gereken boş alan. Derleyicinin disk sınırı
    /// (`Sinir::disk`) gözetimle uygulanır, kesin kota değildir; bu pay aşımın diski doldurmasını önler.
    pub en_az_bos_alan: u64,
    pub derleme_siniri: Sinir,
    pub calistirma_siniri: Sinir,
}

impl Ayar {
    /// Ürün ayarı: Program Files altındaki paket, sabit sürüm ve bildirim özeti.
    pub fn urun() -> Result<Ayar, String> {
        Ok(Ayar {
            wasi: WasiAyar {
                paket: crate::konum::wasi_yolu()?,
                bildirim_ozeti: paket::WASI_BILDIRIM_OZETI.into(),
                surum: paket::WASI_SURUM.into(),
                eski: Some((paket::WASI_ESKI.0.into(), paket::WASI_ESKI.1.into())),
                korumali_ust: crate::konum::wasi_korumasi()?,
            },
            paket: crate::konum::paket_yolu()?,
            bildirim_ozeti: paket::BILDIRIM_OZETI.into(),
            surum: paket::SURUM.into(),
            gecici_kok: std::env::temp_dir().join("PraxByte-Cpp"),
            en_az_bos_alan: 512 << 20,
            derleme_siniri: Sinir::derleme(),
            calistirma_siniri: Sinir::calistirma(),
        })
    }
}

/// Paketin durumu (hızlı denetim; açılışta tam denetim ayrıca yapılır).
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum PaketDurumu {
    Hazir {
        surum: String,
        llvm: String,
        dosya: usize,
        bayt: u64,
    },
    Sorunlu(CppHata),
}

/// Derleme sonucu. Ön yüz `oturum` ve `istek` etkin değilse sonucu atar.
#[derive(Clone, Debug)]
pub struct DerlemeSonucu {
    pub oturum: u64,
    pub istek: u64,
    pub basarili: bool,
    /// `bitti`, `zamanAsimi`, `cpuSiniri`, `iptal`, `ciktiSiniri`, `diskSiniri`.
    pub durum: &'static str,
    pub tanilar: Vec<Tani>,
    pub ham_tani: String,
    pub sure_ms: u64,
    /// Kaynağın çevrildiği ortam: `yerel` (sabit örnek) ya da `wasi` (öğrenci dosyası).
    pub ortam: &'static str,
}

/// Çalıştırma sonucu.
#[derive(Clone, Debug)]
pub struct CalismaSonucu {
    pub oturum: u64,
    pub istek: u64,
    pub durum: &'static str,
    pub cikis: u32,
    pub stdout: String,
    pub stderr: String,
    pub sure_ms: u64,
    pub tepe_bellek: usize,
    /// WebAssembly ortamı programı durdurduysa nedeni ve satırı.
    pub tuzak: Option<Tuzak>,
}

/// Durum olayı: `derleniyor`, `calisiyor`, `bitti`.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Olay {
    pub oturum: u64,
    pub istek: u64,
    pub tur: &'static str,
}

pub fn durum_adi(d: Durum) -> &'static str {
    match d {
        Durum::Bitti => "bitti",
        Durum::ZamanAsimi => "zamanAsimi",
        Durum::CpuSiniri => "cpuSiniri",
        Durum::Iptal => "iptal",
        Durum::CiktiSiniri => "ciktiSiniri",
        Durum::DiskSiniri => "diskSiniri",
    }
}

/// Bir işin bittiğini bildiren işaret.
#[derive(Default)]
struct Bitis {
    bitti: Mutex<bool>,
    cv: Condvar,
}

impl Bitis {
    fn bitir(&self) {
        *self.bitti.lock().unwrap_or_else(|e| e.into_inner()) = true;
        self.cv.notify_all();
    }
    fn bekle(&self, en_cok: Duration) -> bool {
        let g = self.bitti.lock().unwrap_or_else(|e| e.into_inner());
        let (g, _) = self
            .cv
            .wait_timeout_while(g, en_cok, |b| !*b)
            .unwrap_or_else(|e| e.into_inner());
        *g
    }
}

struct EtkinIs {
    istek: u64,
    iptal: Arc<AtomicBool>,
    bitis: Arc<Bitis>,
    /// 0.7.3F: etkileşimli çalıştırmada girdi parçalarının gönderildiği kanal.
    girdi: Option<std::sync::mpsc::Sender<Option<Vec<u8>>>>,
}

/// Etkileşimli çalıştırmada tek seferde gönderilebilecek en büyük girdi parçası (bayt).
pub const GIRDI_PARCASI_EN_COK: usize = 4096;

/// Derleme çıktısı. Tür, programın hangi yolla çalışacağını belirler; öğrenci derlemesi
/// hiçbir zaman `Yerel` üretmez.
#[derive(Clone)]
enum Cikti {
    Yerel(Arc<Vec<u8>>),
    Wasi(Arc<Vec<u8>>),
}

struct WasiOrtam {
    arac: WasiArac,
    yetenek: Yetenekler,
    _kilit: paket::Kilit,
}

struct YerelOrtam {
    arac: Arac,
    _kilit: Arc<paket::Kilit>,
}

struct Oturum {
    id: u64,
    profil: ProfilBagi,
    yerel: Result<Arc<YerelOrtam>, CppHata>,
    yetenek: Arc<Yetenek>,
    /// İlk öğrenci derlemesinde doğrulanıp açılır.
    wasi: Option<Arc<WasiOrtam>>,
    /// Son başarılı derlemenin istek kimliği ve çıktısı.
    son_exe: Option<(u64, Cikti)>,
    etkin: Option<EtkinIs>,
}

struct Ic {
    acilis: Option<u64>,
    oturum: Option<Oturum>,
}

/// Tauri durumunda tutulan yönetici. Boşken iş parçacığı, süreç veya klasör yoktur.
pub struct CppLab {
    ayar: Ayar,
    ic: Mutex<Ic>,
    sayac: AtomicU64,
}

/// İş başlatılırken alınan ve iş bitince bırakılan kayıt.
struct IsBileti<'a> {
    lab: &'a CppLab,
    oturum: u64,
    istek: u64,
    iptal: Arc<AtomicBool>,
    bitis: Arc<Bitis>,
    yerel: Result<Arc<YerelOrtam>, CppHata>,
    yetenek: Arc<Yetenek>,
}

impl Drop for IsBileti<'_> {
    fn drop(&mut self) {
        // Etkin iş hâlâ buysa kaydı kaldır; her durumda bekleyenleri uyandır.
        let mut ic = self.lab.kilit();
        if let Some(o) = ic.oturum.as_mut() {
            if o.id == self.oturum && o.etkin.as_ref().map(|e| e.istek) == Some(self.istek) {
                o.etkin = None;
            }
        }
        drop(ic);
        self.bitis.bitir();
    }
}

impl CppLab {
    /// Boş yönetici. Önceki çalışmalardan kalan (sahibi yaşamayan) iş klasörlerini ve
    /// AppContainer profillerini temizler; iş parçacığı oluşturmaz.
    pub fn yeni(ayar: Ayar) -> CppLab {
        if ayar.gecici_kok.is_dir() {
            let _ = kum::artiklari_temizle(&ayar.gecici_kok);
        }
        CppLab {
            ayar,
            ic: Mutex::new(Ic {
                oturum: None,
                acilis: None,
            }),
            sayac: AtomicU64::new(0),
        }
    }

    pub fn ayar(&self) -> &Ayar {
        &self.ayar
    }

    fn kilit(&self) -> MutexGuard<'_, Ic> {
        self.ic.lock().unwrap_or_else(|e| e.into_inner())
    }

    fn kimlik(&self) -> u64 {
        self.sayac.fetch_add(1, Ordering::Relaxed) + 1
    }

    /// Paketin hızlı denetimi (açılış ekranı için; tam denetim `ac` içinde).
    pub fn paket_durumu(&self) -> PaketDurumu {
        match paket::dogrula(
            &self.ayar.paket,
            &self.ayar.bildirim_ozeti,
            &self.ayar.surum,
            Derinlik::Hizli,
        ) {
            Ok(d) => PaketDurumu::Hazir {
                surum: self.ayar.surum.clone(),
                llvm: d.bildirim.alan("llvm").unwrap_or("").into(),
                dosya: d.dosya,
                bayt: d.bayt,
            },
            Err(e) => PaketDurumu::Sorunlu(e.into()),
        }
    }

    /// Öğrenci kodu paketinin hızlı denetimi; sorun yoksa `None`. Tam denetim ilk öğrenci
    /// derlemesinde yapılır.
    pub fn ogrenci_paketi_sorunu(&self) -> Option<CppHata> {
        self.ogrenci_paketini_denetle(Derinlik::Hizli)
    }

    /// Öğrenci kodu paketinin tam denetimi: her dosyanın özeti hesaplanır.
    pub fn ogrenci_paketini_dogrula(&self) -> Option<CppHata> {
        self.ogrenci_paketini_denetle(Derinlik::Tam)
    }

    fn ogrenci_paketini_denetle(&self, d: Derinlik) -> Option<CppHata> {
        match self.ayar.wasi.dogrula(d) {
            Ok(d) => self.wasi_korumasi(&d).err(),
            Err(e) => Some(e),
        }
    }

    /// Paketi kullanan hesabın değiştiremediğini doğrular ([`crate::koruma`]).
    fn wasi_korumasi(&self, d: &paket::Dogrulama) -> Result<(), CppHata> {
        let Some(ust) = &self.ayar.wasi.korumali_ust else {
            return Ok(());
        };
        let dosyalar =
            std::iter::once(paket::BILDIRIM).chain(d.bildirim.dosyalar.iter().map(|f| f.yol.as_str()));
        crate::koruma::denetle(&d.kok, ust, dosyalar).map_err(|e| {
            CppHata::yeni(
                "wasiKorumasiz",
                format!(
                    "Kendi kodunu çalıştırma paketi korunmuyor ({e}). Güvenlik için kod \
                     derlenmedi. PraxByte'ı yönetici olarak açtıysan kapatıp olağan biçimde aç; \
                     sorun sürerse paketi yeniden kur."
                ),
            )
        })
    }

    /// Etkin oturum kimliği.
    pub fn etkin_oturum(&self) -> Option<u64> {
        self.kilit().oturum.as_ref().map(|o| o.id)
    }

    /// Oturumda süren işin istek kimliği (yoksa None).
    pub fn etkin_istek(&self, oturum: u64) -> Option<u64> {
        let ic = self.kilit();
        ic.oturum
            .as_ref()
            .filter(|o| o.id == oturum)
            .and_then(|o| o.etkin.as_ref().map(|e| e.istek))
    }

    /// Oturum açar: paket tam doğrulanır ve kilitlenir. Açık oturum varsa önce kapatılır.
    /// Engelleyen işlem (tam doğrulama yaklaşık 1 sn).
    pub fn ac(&self, profil: ProfilBagi) -> Result<u64, CppHata> {
        self.acmayi_bitir(self.acmayi_baslat(), profil)
    }

    /// İş havuzuna girmeden önce sıralamayı sabitle.
    pub fn acmayi_baslat(&self) -> u64 {
        let mut ic = self.kilit();
        let id = self.kimlik();
        ic.acilis = Some(id);
        let eski = ic.oturum.take();
        drop(ic);
        if let Some(o) = eski {
            iptal_ve_bekle(o, false);
        }
        id
    }

    pub fn acmayi_bitir(&self, id: u64, profil: ProfilBagi) -> Result<u64, CppHata> {
        self.paketlerle_ac(id, profil, false).map(|v| v.0)
    }

    fn yerel_ac(&self) -> Result<Arc<YerelOrtam>, CppHata> {
        let liste = paket::dogrula(
            &self.ayar.paket,
            &self.ayar.bildirim_ozeti,
            &self.ayar.surum,
            Derinlik::Hizli,
        )?;
        let kilit = Arc::new(paket::kilitle(&liste)?);
        let d = paket::dogrula(
            &self.ayar.paket,
            &self.ayar.bildirim_ozeti,
            &self.ayar.surum,
            Derinlik::Tam,
        )?;
        let llvm = d.bildirim.alan("llvm").unwrap_or("").to_string();
        let arac = Arac::llvm(&d.kok, &llvm).map_err(|e| CppHata::yeni("paketBozuk", e))?;
        Ok(Arc::new(YerelOrtam {
            arac,
            _kilit: kilit,
        }))
    }

    /// Yerel paket isteğe bağlıdır (0135): yoksa hazır örnekler de öğrenci paketiyle çalışır ve
    /// hata bildirilmez. İkisi de yoksa kurulabilen paketin, yani öğrenci paketinin hatası döner.
    /// WASI tam doğrulaması ilk öğrenci derlemesinden önce yapılır.
    pub fn paketlerle_ac(
        &self,
        id: u64,
        profil: ProfilBagi,
        ogrenci: bool,
    ) -> Result<(u64, Option<CppHata>), CppHata> {
        if self.kilit().acilis != Some(id) {
            return Err(eski_oturum());
        }
        let yerel = self.yerel_ac();
        if let Err(e) = &yerel {
            if !ogrenci {
                return Err(e.clone());
            }
            if let Some(w) = self.ogrenci_paketi_sorunu() {
                return Err(w);
            }
        }
        let yetenek = Yetenek::tureti(YETENEK).map_err(KumHata::Yalitim)?;
        std::fs::create_dir_all(&self.ayar.gecici_kok)
            .map_err(|e| CppHata::yeni("sistem", format!("geçici klasör: {e}")))?;
        let mut ic = self.kilit();
        if ic.acilis != Some(id) {
            return Err(eski_oturum());
        }
        ic.acilis = None;
        ic.oturum = Some(Oturum {
            id,
            profil,
            yerel,
            yetenek: Arc::new(yetenek),
            wasi: None,
            son_exe: None,
            etkin: None,
        });
        // Yerel paketin yokluğu artık öğrenciye bildirilecek bir sorun değildir.
        Ok((id, None))
    }

    /// Oturumu kapatır; süren iş iptal edilir ve bitmesi beklenir.
    pub fn kapat(&self, oturum: u64) -> Result<(), CppHata> {
        let alinan = {
            let mut ic = self.kilit();
            match &ic.oturum {
                Some(o) if o.id == oturum => ic.oturum.take(),
                _ => return Err(eski_oturum()),
            }
        };
        if let Some(o) = alinan {
            iptal_ve_bekle(o, true);
        }
        Ok(())
    }

    /// Profil değişti ya da kapandı: oturum hemen kayıttan çıkar, iş iptal edilir (beklenmez).
    pub fn profil_degisti(&self) {
        self.kapat_hepsi(false);
    }

    /// Uygulama kapanıyor: oturum kapatılır, süren işin bitmesi beklenir.
    pub fn kapanis(&self) {
        self.kapat_hepsi(true);
        kum::bekleyenleri_sil();
    }

    /// Derleme öncesi disk denetimi: önce silinemeyen eski iş klasörleri yeniden silinir. Çok
    /// sayıda klasör birikmişse ya da boş alan azsa derleme başlamaz.
    fn disk_hazir(&self) -> Result<(), CppHata> {
        let kalan = kum::bekleyenleri_sil().len();
        if kalan >= ARTIK_SINIRI {
            return Err(CppHata::yeni(
                "diskDolu",
                format!(
                    "Önceki derlemelerden kalan {kalan} geçici öğe silinemedi. Başka bir program \
                     dosyaları açık tutuyor olabilir. PraxByte'ı kapatıp yeniden aç."
                ),
            ));
        }
        match kum::bos_alan(&self.ayar.gecici_kok) {
            Some(n) if n < self.ayar.en_az_bos_alan => Err(CppHata::yeni(
                "diskDolu",
                format!(
                    "Derleme için diskte en az {} MB boş alan gerekir; şu anda {} MB var. \
                     Yer açıp yeniden dene.",
                    self.ayar.en_az_bos_alan >> 20,
                    n >> 20
                ),
            )),
            _ => Ok(()),
        }
    }

    fn kapat_hepsi(&self, bekle: bool) {
        let alinan = {
            let mut ic = self.kilit();
            ic.acilis = None;
            ic.oturum.take()
        };
        if let Some(o) = alinan {
            iptal_ve_bekle(o, bekle);
        }
    }

    /// Süren işi iptal eder. İş zaten bittiyse ya da başka istekse etkisizdir.
    pub fn iptal(&self, oturum: u64, istek: u64) -> Result<bool, CppHata> {
        let ic = self.kilit();
        let o = ic
            .oturum
            .as_ref()
            .filter(|o| o.id == oturum)
            .ok_or_else(eski_oturum)?;
        match &o.etkin {
            Some(e) if e.istek == istek => {
                e.iptal.store(true, Ordering::SeqCst);
                Ok(true)
            }
            _ => Ok(false),
        }
    }

    /// Yeni iş kaydı: oturum ve profil doğrulanır, süren iş iptal edilip beklenir.
    fn is_al(
        &self,
        oturum: u64,
        profil: &ProfilBagi,
        derleme: Option<u64>,
    ) -> Result<IsBileti<'_>, CppHata> {
        let (onceki, bilet) = {
            let mut ic = self.kilit();
            let istek = self.kimlik();
            let o = ic
                .oturum
                .as_mut()
                .filter(|o| o.id == oturum)
                .ok_or_else(eski_oturum)?;
            if &o.profil != profil {
                return Err(CppHata::yeni(
                    "eskiOturum",
                    "C++ oturumu başka bir profile ait.",
                ));
            }
            if let Some(id) = derleme {
                if o.son_exe.as_ref().map(|e| e.0) != Some(id) {
                    return Err(CppHata::yeni("derlemeYok", "Güncel bir derleme yok."));
                }
            } else {
                o.son_exe = None;
            }
            let onceki = o.etkin.take().map(|e| {
                e.iptal.store(true, Ordering::SeqCst);
                e.bitis
            });
            let iptal = Arc::new(AtomicBool::new(false));
            let bitis = Arc::new(Bitis::default());
            o.etkin = Some(EtkinIs {
                istek,
                iptal: iptal.clone(),
                bitis: bitis.clone(),
                girdi: None,
            });
            (
                onceki,
                IsBileti {
                    lab: self,
                    oturum,
                    istek,
                    iptal,
                    bitis,
                    yerel: o.yerel.clone(),
                    yetenek: o.yetenek.clone(),
                },
            )
        };
        // Önceki iş iptal edildi; aynı anda iki iş yürümesin diye bitmesi beklenir.
        if let Some(b) = onceki {
            if !b.bekle(KAPANIS_BEKLEME) {
                return Err(CppHata::yeni("mesgul", "Önceki iş zamanında durmadı."));
            }
        }
        self.gecerli(&bilet)?;
        Ok(bilet)
    }

    /// İş bittiğinde sonucun hâlâ geçerli olup olmadığı.
    fn gecerli(&self, b: &IsBileti) -> Result<(), CppHata> {
        let ic = self.kilit();
        match ic.oturum.as_ref() {
            Some(o) if o.id == b.oturum => {
                if o.etkin.as_ref().map(|e| e.istek) == Some(b.istek) {
                    Ok(())
                } else {
                    Err(CppHata::yeni(
                        "eskiIstek",
                        "Bu sonuç daha yeni bir istekle geçersiz oldu.",
                    ))
                }
            }
            _ => Err(eski_oturum()),
        }
    }

    fn hat<'a>(&self, b: &'a IsBileti) -> Result<Hat<'a>, CppHata> {
        Ok(Hat {
            arac: &b.yerel.as_ref().map_err(Clone::clone)?.arac,
            yetenek: Some(&b.yetenek),
            yalitim: true,
            derleme_siniri: self.ayar.derleme_siniri.clone(),
            calistirma_siniri: self.ayar.calistirma_siniri.clone(),
            pid: None,
        })
    }

    /// Sabit örneği yerel derleyiciyle derler. Başka kaynak burada, çağıran ne derse desin,
    /// reddedilir. Engelleyen işlem: iş havuzunda çağrılır.
    pub fn derle(
        &self,
        oturum: u64,
        profil: &ProfilBagi,
        kaynak: &str,
        olay: &dyn Fn(Olay),
    ) -> Result<DerlemeSonucu, CppHata> {
        self.derle_ic(oturum, profil, kaynak, None, olay)
    }

    /// Öğrenci dosyasını (değiştirilmemiş örnek kopyası dahil) WebAssembly'ye derler.
    pub fn derle_ogrenci(
        &self,
        oturum: u64,
        profil: &ProfilBagi,
        kaynak: &str,
        olay: &dyn Fn(Olay),
    ) -> Result<DerlemeSonucu, CppHata> {
        self.derle_ic(oturum, profil, kaynak, Some(Dil::Cpp), olay)
    }

    /// Öğrencinin C programını WebAssembly'ye derler (0.9.7). Yalıtım C++ ile aynıdır.
    pub fn derle_c(
        &self,
        oturum: u64,
        profil: &ProfilBagi,
        kaynak: &str,
        olay: &dyn Fn(Olay),
    ) -> Result<DerlemeSonucu, CppHata> {
        self.derle_ic(oturum, profil, kaynak, Some(Dil::C), olay)
    }

    /// Oturumun WASI ortamı; ilk kullanımda paket kilitlenir ve tam doğrulanır.
    fn wasi_ortami(&self, b: &IsBileti) -> Result<Arc<WasiOrtam>, CppHata> {
        let dogrula = |d| self.ayar.wasi.dogrula(d);
        let liste = dogrula(Derinlik::Hizli)?;
        if let Some(w) = self
            .kilit()
            .oturum
            .as_ref()
            .filter(|o| o.id == b.oturum)
            .and_then(|o| o.wasi.clone())
        {
            return Ok(w);
        }
        if let Some(d) = crate::konum::eksik_vc_kitapligi() {
            return Err(CppHata::yeni(
                "wasiEksik",
                format!(
                    "Kendi kodunu derlemek için Microsoft Visual C++ çalışma kitaplığı gerekiyor \
                     ({d} bulunamadı). Kod derlenmedi."
                ),
            ));
        }
        self.wasi_korumasi(&liste)?;
        let kilit = paket::kilitle(&liste).map_err(|e| wasi_hatasi(&e))?;
        let d = dogrula(Derinlik::Tam)?;
        let w = Arc::new(WasiOrtam {
            arac: WasiArac::yeni(&d.kok).map_err(|e| CppHata::yeni("wasiBozuk", e))?,
            yetenek: Yetenekler::yeni().map_err(KumHata::Yalitim)?,
            _kilit: kilit,
        });
        if let Some(o) = self.kilit().oturum.as_mut().filter(|o| o.id == b.oturum) {
            o.wasi = Some(w.clone());
        }
        Ok(w)
    }

    fn wasi_hat<'a>(&self, w: &'a WasiOrtam) -> WasiHat<'a> {
        WasiHat {
            arac: &w.arac,
            yetenek: &w.yetenek,
            derleme_siniri: self.ayar.derleme_siniri.clone(),
            pid: None,
        }
    }

    fn derle_ic(
        &self,
        oturum: u64,
        profil: &ProfilBagi,
        kaynak: &str,
        ogrenci: Option<Dil>,
        olay: &dyn Fn(Olay),
    ) -> Result<DerlemeSonucu, CppHata> {
        if kaynak.len() > KAYNAK_EN_COK {
            return Err(CppHata::yeni(
                "kaynakBuyuk",
                format!("Kaynak {} KiB'tan büyük olamaz.", KAYNAK_EN_COK / 1024),
            ));
        }
        if ogrenci.is_none() && !sabit::izinli(kaynak) {
            return Err(CppHata::yeni(
                "guvenilmeyen",
                "Yerel derleyici yalnız PraxByte'ın sabit örneklerini derler. Kod derlenmedi.",
            ));
        }
        let b = self.is_al(oturum, profil, None)?;
        // Yerel paketi olmayan oturum yalnız öğrenci yolu açıkken kurulur (`paketlerle_ac`).
        let ogrenci = ogrenci.or(b.yerel.is_err().then_some(Dil::Cpp));
        olay(Olay {
            oturum,
            istek: b.istek,
            tur: "derleniyor",
        });
        let t0 = Instant::now();
        let is_ac = || {
            self.disk_hazir()?;
            Calisma::yeni(&self.ayar.gecici_kok)
                .map_err(|e| CppHata::yeni("sistem", format!("iş klasörü: {e}")))
        };
        let (cikti, durum, tani) = if let Some(dil) = ogrenci {
            let w = self.wasi_ortami(&b)?;
            // Paket doğrulanırken oturum kapanmış ya da istek geçilmiş olabilir.
            self.gecerli(&b)?;
            let is = is_ac()?;
            let d = wasi::derle(&self.wasi_hat(&w), &is, dil, kaynak.as_bytes(), &b.iptal)?;
            let durum = d.bagla.as_ref().unwrap_or(&d.derle).durum;
            (d.wasm.map(|m| Cikti::Wasi(Arc::new(m))), durum, d.tani)
        } else {
            // Her derlemeden önce hızlı denetim (oturumda tam denetim yapıldı, dosyalar kilitli).
            paket::dogrula(
                &self.ayar.paket,
                &self.ayar.bildirim_ozeti,
                &self.ayar.surum,
                Derinlik::Hizli,
            )?;
            let is = is_ac()?;
            let d = arac::derle(&self.hat(&b)?, &is, kaynak.as_bytes(), &b.iptal)?;
            let durum = d.bagla.as_ref().unwrap_or(&d.derle).durum;
            (d.exe.map(|m| Cikti::Yerel(Arc::new(m))), durum, d.tani)
        };
        self.gecerli(&b)?;
        let mut ham = tani.clone();
        if ham.len() > HAM_TANI_EN_COK {
            let mut n = HAM_TANI_EN_COK;
            while !ham.is_char_boundary(n) {
                n -= 1;
            }
            ham.truncate(n);
        }
        let sonuc = DerlemeSonucu {
            oturum,
            istek: b.istek,
            basarili: cikti.is_some(),
            durum: durum_adi(durum),
            tanilar: tani::ayristir(&tani, kaynak),
            ham_tani: ham,
            sure_ms: t0.elapsed().as_millis() as u64,
            ortam: if ogrenci.is_some() { "wasi" } else { "yerel" },
        };
        {
            let mut ic = self.kilit();
            let o = ic
                .oturum
                .as_mut()
                .filter(|o| o.id == oturum)
                .ok_or_else(eski_oturum)?;
            {
                if o.etkin.as_ref().map(|e| e.istek) != Some(b.istek) {
                    return Err(CppHata::yeni("eskiIstek", "Derleme geçersiz oldu."));
                }
                o.son_exe = cikti.map(|c| (b.istek, c));
            }
        }
        olay(Olay {
            oturum,
            istek: b.istek,
            tur: "bitti",
        });
        Ok(sonuc)
    }

    /// Son başarılı derlemeyi (`derleme` istek kimliği) toplu girdiyle çalıştırır.
    pub fn calistir(
        &self,
        oturum: u64,
        profil: &ProfilBagi,
        derleme: u64,
        girdi: &str,
        olay: &dyn Fn(Olay),
    ) -> Result<CalismaSonucu, CppHata> {
        self.calistir_ic(oturum, profil, derleme, girdi, olay, None)
    }

    /// 0.7.3F: son derlemeyi etkileşimli çalıştırır. `girdi` ilk parça olarak gönderilir;
    /// sonraki parçalar [`CppLab::girdi_gonder`] ile gelir. Çıktı `canli` ile anında iletilir.
    /// Sınırlar çalıştırmayla aynıdır, yalnız duvar süresi öğrencinin yazabilmesi için
    /// [`kum::Sinir::etkilesimli`] ile 120 sn'dir.
    pub fn calistir_etkilesimli(
        &self,
        oturum: u64,
        profil: &ProfilBagi,
        derleme: u64,
        girdi: &str,
        olay: &dyn Fn(Olay),
        canli: kum::OlayIsleyici,
    ) -> Result<CalismaSonucu, CppHata> {
        self.calistir_ic(oturum, profil, derleme, girdi, olay, Some(canli))
    }

    /// Süren etkileşimli işe girdi gönderir; `None` girdiyi kapatır (dosya sonu).
    /// İş bitmiş ya da başka bir istekle geçilmişse `false` döner.
    pub fn girdi_gonder(
        &self,
        oturum: u64,
        istek: u64,
        veri: Option<&str>,
    ) -> Result<bool, CppHata> {
        if veri.is_some_and(|v| v.len() > GIRDI_PARCASI_EN_COK) {
            return Err(CppHata::yeni(
                "girdiBuyuk",
                format!("Tek seferde en çok {GIRDI_PARCASI_EN_COK} bayt gönderilebilir."),
            ));
        }
        let ic = self.kilit();
        let o = ic
            .oturum
            .as_ref()
            .filter(|o| o.id == oturum)
            .ok_or_else(eski_oturum)?;
        match o.etkin.as_ref() {
            Some(e) if e.istek == istek => Ok(e
                .girdi
                .as_ref()
                .is_some_and(|k| k.send(veri.map(|v| v.as_bytes().to_vec())).is_ok())),
            _ => Ok(false),
        }
    }

    fn calistir_ic(
        &self,
        oturum: u64,
        profil: &ProfilBagi,
        derleme: u64,
        girdi: &str,
        olay: &dyn Fn(Olay),
        canli: Option<kum::OlayIsleyici>,
    ) -> Result<CalismaSonucu, CppHata> {
        if girdi.len() > self.ayar.calistirma_siniri.girdi {
            return Err(CppHata::yeni(
                "girdiBuyuk",
                format!(
                    "Standart girdi {} KiB'tan büyük olamaz.",
                    self.ayar.calistirma_siniri.girdi / 1024
                ),
            ));
        }
        let b = self.is_al(oturum, profil, Some(derleme))?;
        let (cikti, ortam) = {
            let ic = self.kilit();
            let o = ic
                .oturum
                .as_ref()
                .filter(|o| o.id == oturum)
                .ok_or_else(eski_oturum)?;
            match &o.son_exe {
                Some((id, e)) if *id == derleme => (e.clone(), o.wasi.clone()),
                _ => {
                    return Err(CppHata::yeni(
                        "derlemeYok",
                        "Çalıştırılacak güncel bir derleme yok. Önce kodu derle.",
                    ))
                }
            }
        };
        let is = Calisma::yeni(&self.ayar.gecici_kok)
            .map_err(|e| CppHata::yeni("sistem", format!("iş klasörü: {e}")))?;
        let mut sinir = match cikti {
            Cikti::Yerel(_) => self.ayar.calistirma_siniri.clone(),
            Cikti::Wasi(_) => wasi::calistirma_siniri(&self.ayar.calistirma_siniri),
        };
        let etkilesim = match canli {
            None => None,
            Some(canli) => {
                let (gonder, al) = std::sync::mpsc::channel();
                if !girdi.is_empty() {
                    let _ = gonder.send(Some(girdi.as_bytes().to_vec()));
                }
                {
                    let mut ic = self.kilit();
                    if let Some(e) = ic
                        .oturum
                        .as_mut()
                        .filter(|o| o.id == oturum)
                        .and_then(|o| o.etkin.as_mut())
                        .filter(|e| e.istek == b.istek)
                    {
                        e.girdi = Some(gonder);
                    }
                }
                sinir.sure = Sinir::etkilesimli().sure;
                Some(kum::Etkilesim {
                    girdi: Mutex::new(Some(al)),
                    olay: canli,
                })
            }
        };
        // Girdi kanalı bağlandıktan sonra duyurulur: olayı gören arayüzün ilk satırı kaybolmaz.
        olay(Olay {
            oturum,
            istek: b.istek,
            tur: "calisiyor",
        });
        let (s, tuzak) = match (&cikti, etkilesim) {
            (Cikti::Wasi(m), e) => {
                let w = ortam.ok_or_else(eski_oturum)?;
                let g = if e.is_some() { &[] } else { girdi.as_bytes() };
                wasi::calistir(&self.wasi_hat(&w), &is, m, g, &sinir, e, &b.iptal)?
            }
            (Cikti::Yerel(exe), None) => {
                let g = girdi.as_bytes();
                (
                    arac::calistir(&self.hat(&b)?, &is, exe, g, &[], &b.iptal, None)?,
                    None,
                )
            }
            (Cikti::Yerel(exe), Some(e)) => (
                arac::calistir_etkilesimli(
                    &self.hat(&b)?,
                    &is,
                    exe,
                    &[],
                    &sinir,
                    &e,
                    &b.iptal,
                    None,
                )?,
                None,
            ),
        };
        drop(is);
        self.gecerli(&b)?;
        olay(Olay {
            oturum,
            istek: b.istek,
            tur: "bitti",
        });
        Ok(CalismaSonucu {
            oturum,
            istek: b.istek,
            durum: durum_adi(s.durum),
            cikis: s.cikis,
            stdout: String::from_utf8_lossy(&s.stdout).into_owned(),
            stderr: String::from_utf8_lossy(&s.stderr).into_owned(),
            sure_ms: s.sure.as_millis() as u64,
            tepe_bellek: s.tepe_bellek,
            tuzak,
        })
    }
}

/// Öğrenci kodu paketinin sorunları ayrı kodlarla bildirilir; hazır örnekler etkilenmez.
fn wasi_hatasi(e: &PaketHata) -> CppHata {
    match e {
        PaketHata::Yok(_) => CppHata::yeni(
            "wasiYok",
            "C, C++ ve Arduino derleyici paketi kurulu değil. Kod derlenmedi; dersler çalışmaya \
             devam eder.",
        ),
        PaketHata::Surum { beklenen, bulunan } => CppHata::yeni(
            "wasiSurum",
            format!(
                "Kendi kodunu çalıştırma paketinin sürümü {bulunan}; bu PraxByte sürümü \
                 {beklenen} bekliyor. Kod derlenmedi."
            ),
        ),
        _ => CppHata::yeni(
            "wasiBozuk",
            format!(
                "Kendi kodunu çalıştırma paketi değiştirilmiş ya da eksik ({e}). Güvenlik için \
                 kod derlenmedi; paketi yeniden kur."
            ),
        ),
    }
}

fn eski_oturum() -> CppHata {
    CppHata::yeni(
        "eskiOturum",
        "C++ oturumu kapalı ya da yenisiyle değişti. Oturumu yeniden aç.",
    )
}

fn iptal_ve_bekle(o: Oturum, bekle: bool) {
    if let Some(e) = &o.etkin {
        e.iptal.store(true, Ordering::SeqCst);
        if bekle {
            e.bitis.bekle(KAPANIS_BEKLEME);
        }
    }
    // Oturum düşünce paket kilidi ve yetenek SID'i bırakılır. Süren işin iş parçacığı kendi
    // Arc kopyalarını tutar; iptal edildiği için en geç birkaç ms içinde biter.
}

impl Drop for CppLab {
    fn drop(&mut self) {
        self.kapanis();
    }
}
