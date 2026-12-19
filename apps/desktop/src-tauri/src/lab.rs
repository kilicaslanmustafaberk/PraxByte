//! Gerçek 8086 laboratuvarının Tauri bağlantısı (0.6C.14G, K46).
//!
//! Laboratuvar çekirdeği `crates/lab8086` sandığındadır (MartyPC, kısıtlı ve yalıtılmış NASM,
//! geri adım günlüğü, oturum katmanı). Bu modül yalnız şunları yapar:
//! - `LabState` Tauri durumunda tutulur. Laboratuvar açılmadıkça işlemci, iş parçacığı veya
//!   NASM süreci oluşturulmaz.
//! - Üç komut vardır: `lab_open`, `lab_close`, `lab_command`. Ön yüz yalnız tipli komut gönderir;
//!   yürütülebilir dosya, dosya yolu veya NASM seçeneği belirleyemez.
//! - Komutlar eşzamansızdır. İstek oturum iş parçacığına bırakılır, yanıt engelleyen iş
//!   havuzunda beklenir; ana iş parçacığı ve eşzamansız çalışanlar beklemez.
//! - Laboratuvar olayları `pb-lab-olay` Tauri olayına dönüştürülür ve yalnız ana pencereye
//!   gönderilir. Etkin olmayan oturumun olayları atılır. Kuyruk dolarsa `kayip` artar; ön yüz
//!   durumu yeniden okur.
//! - Oturum, açıldığı profil oturumuna bağlıdır. Profil değişince veya kapanınca laboratuvar
//!   kapatılır; eski oturum kimliğiyle gelen istekler reddedilir.
//! - Oturum iş parçacığı çökerse oturum kapatılır ve hata döner; uygulamanın geri kalanı
//!   etkilenmez (üretim profilinde panic = "unwind" gerekir, bkz. `main.rs`).

// HataDto her IPC çağrısında en çok bir kez oluşur ve JSON'a çevrilir; boyutu önemsizdir.
#![allow(clippy::result_large_err)]

use praxbyte_lab8086::bayrak::{self, Etki};
use praxbyte_lab8086::kum::Ikili;
use praxbyte_lab8086::lab::{
    Asama, Ayar, BELLEK_OKUMA, Bayraklar, GecmisKaydi, Gorunum, KesmeKaynagi, Komut, Lab, LabHata,
    Neden, OLAY_KUYRUGU, Olay, PortIslem, Veri, YIGIN_SOZCUK, Yanit,
};
use praxbyte_lab8086::nasm::{Diag, Failure, NASM_SHA256, Origin};
use praxbyte_lab8086::ports::Event;
use praxbyte_lab8086::{Durum, Snapshot};
use serde::{Deserialize, Serialize};
use std::path::Path;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::mpsc::{self, RecvTimeoutError};
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::Duration;
use tauri::{AppHandle, Emitter, Runtime};

/// Olayı yalnız ana pencereye gönderen yayımcı.
pub fn pencereye<R: Runtime>(app: AppHandle<R>) -> impl Fn(OlayDto) + Send + 'static {
    move |o| {
        let _ = app.emit_to("main", OLAY, o);
    }
}

/// Laboratuvar olaylarının Tauri olay adı.
pub const OLAY: &str = "pb-lab-olay";
/// Derleme dışındaki isteklerin yanıt süresi üst sınırı.
const YANIT_SURESI: Duration = Duration::from_secs(10);
/// Derleme yanıtı üst sınırı (NASM'in kendi süre sınırı 5 sn; yalıtım kurulumu dahil).
const DERLEME_SURESI: Duration = Duration::from_secs(30);
/// Ön yüzden gelen kaynak metni ve port girdisi üst sınırları (NASM katmanı ayrıca denetler).
const KAYNAK_EN_COK: usize = 256 * 1024;
const PORT_GIRDI_EN_COK: usize = 4096;

/// Uygulama kaynak klasöründe NASM ikilisinin yeri (`tauri.conf.json` `bundle.resources`).
pub const NASM_KAYNAGI: &str = "nasm/nasm.exe";

/// Çalışma anında kullanılacak NASM ikilisi: uygulamanın kaynak klasöründeki (Windows'ta EXE'nin
/// bulunduğu klasör) `nasm/nasm.exe`, sabit SHA-256 özetiyle. Sistem PATH'i kullanılmaz; kaynak
/// klasörü çözülemezse yol boş kalır ve derleme `nasmYok` ile reddedilir.
///
/// Yalnız geliştirme (debug) derlemesinde `PRAXBYTE_NASM` yolu değiştirebilir. Release
/// derlemesinde bu değişken okunmaz; özet her durumda sabittir.
pub fn nasm_coz(kaynak_klasoru: Option<&Path>) -> Ikili {
    #[cfg(debug_assertions)]
    if let Some(yol) = std::env::var_os("PRAXBYTE_NASM") {
        return Ikili {
            yol: yol.into(),
            sha256: NASM_SHA256.into(),
        };
    }
    Ikili {
        yol: kaynak_klasoru
            .map(|k| k.join(NASM_KAYNAGI))
            .unwrap_or_default(),
        sha256: NASM_SHA256.into(),
    }
}

// ------------------------------------------------------------------------------ Durum

struct Ic {
    lab: Lab,
    /// Etkin laboratuvar oturumunun açıldığı profil oturumu (kimlik, dönem).
    profil: Option<(String, u64)>,
}

/// Tauri durumunda tutulan laboratuvar. `Lab` boşken iş parçacığı veya işlemci yoktur.
#[derive(Clone)]
pub struct LabState {
    ic: Arc<Mutex<Ic>>,
    /// Olay aktarıcısının denetlediği etkin oturum (0: yok).
    etkin: Arc<AtomicU64>,
    /// Derlemede kullanılacak NASM ikilisi (yol ve sabit özet); ön yüz değiştiremez.
    nasm: Arc<Ikili>,
}

impl LabState {
    /// Boş laboratuvar durumu: işlemci ve iş parçacığı `ac` ile oluşur.
    pub fn yeni(nasm: Ikili) -> Self {
        LabState {
            ic: Arc::new(Mutex::new(Ic {
                lab: Lab::default(),
                profil: None,
            })),
            etkin: Arc::new(AtomicU64::new(0)),
            nasm: Arc::new(nasm),
        }
    }

    /// Kullanılan NASM ikilisinin yolu. Sınamalar için.
    #[cfg(test)]
    pub fn nasm_yolu(&self) -> std::path::PathBuf {
        self.nasm.yol.clone()
    }

    fn kilit(&self) -> MutexGuard<'_, Ic> {
        // Kilit altında panic olmaz; olursa durum yine tutarlıdır (yalnız Lab çağrıları).
        self.ic.lock().unwrap_or_else(|e| e.into_inner())
    }

    /// Etkin oturum (yoksa None). Sınamalar için.
    #[cfg(test)]
    pub fn etkin_oturum(&self) -> Option<u64> {
        self.kilit().lab.etkin()
    }

    /// Profil değişti ya da kapandı: etkin oturum kayıttan hemen çıkarılır, kapatma arka planda
    /// yapılır (çağıran beklemez). Eski oturumun olayları bu andan sonra ön yüze ulaşmaz.
    pub fn profil_degisti(&self) {
        let mut ic = self.kilit();
        ic.profil = None;
        self.etkin.store(0, Ordering::SeqCst);
        ic.lab.birak();
    }

    /// Uygulama kapanıyor: etkin oturum kapatılır ve beklenir (süren NASM süreci sonlandırılır,
    /// kum klasörü silinir).
    pub fn kapanis(&self) {
        let mut ic = self.kilit();
        ic.profil = None;
        self.etkin.store(0, Ordering::SeqCst);
        if let Some(id) = ic.lab.etkin() {
            let _ = ic.lab.kapat(id);
        }
    }

    /// Yeni oturum açar (açık oturum varsa önce kapatılır). Engelleyen işlem: iş havuzunda çağrılır.
    /// `yayimla`, etkin oturumun her olayı için aktarıcı iş parçacığında çağrılır.
    pub fn ac(
        &self,
        yayimla: impl Fn(OlayDto) + Send + 'static,
        profil: (String, u64),
    ) -> Result<u64, HataDto> {
        let mut ic = self.kilit();
        let (tx, rx) = mpsc::sync_channel::<Olay>(OLAY_KUYRUGU);
        self.etkin.store(0, Ordering::SeqCst);
        let mut ayar = Ayar::default();
        ayar.nasm.nasm = Some((*self.nasm).clone());
        let id = ic.lab.ac(ayar, Some(tx)).map_err(HataDto::from)?;
        ic.profil = Some(profil);
        self.etkin.store(id, Ordering::SeqCst);
        let etkin = self.etkin.clone();
        // Aktarıcı, oturum iş parçacığı olay göndericisini bırakınca kendiliğinden biter.
        let aktar = std::thread::Builder::new()
            .name(format!("praxbyte-lab-olay-{id}"))
            .spawn(move || {
                while let Ok(o) = rx.recv() {
                    if etkin.load(Ordering::SeqCst) != o.oturum {
                        continue;
                    }
                    yayimla(OlayDto::from(&o));
                }
            });
        if let Err(e) = aktar {
            let _ = ic.lab.kapat(id);
            ic.profil = None;
            self.etkin.store(0, Ordering::SeqCst);
            return Err(HataDto::yeni(
                "sistem",
                format!("Olay aktarıcısı başlatılamadı: {e}"),
            ));
        }
        Ok(id)
    }

    /// Oturumu kapatır. Engelleyen işlem: iş havuzunda çağrılır.
    pub fn kapat(&self, oturum: u64) -> Result<(), HataDto> {
        let mut ic = self.kilit();
        ic.lab.kapat(oturum).map_err(HataDto::from)?;
        ic.profil = None;
        self.etkin.store(0, Ordering::SeqCst);
        Ok(())
    }

    /// Komutu gönderir ve yanıtı bekler. Engelleyen işlem: iş havuzunda çağrılır. Kilit yalnız
    /// istek bırakılırken tutulur; yanıt beklenirken diğer istekler (ör. Pause) işlenebilir.
    pub fn komut(
        &self,
        oturum: u64,
        profil: &(String, u64),
        k: Komut,
    ) -> Result<YanitDto, HataDto> {
        let sure = if matches!(k, Komut::Assemble { .. }) {
            DERLEME_SURESI
        } else {
            YANIT_SURESI
        };
        let rx = {
            let ic = self.kilit();
            if ic.profil.as_ref() != Some(profil) && ic.lab.etkin() == Some(oturum) {
                return Err(HataDto::yeni(
                    "eskiOturum",
                    "Laboratuvar oturumu başka bir profile ait.".into(),
                ));
            }
            match ic.lab.gonder(oturum, k) {
                Ok(rx) => rx,
                Err(LabHata::IslemciHatasi(n)) => {
                    drop(ic);
                    return Err(self.coktu(oturum, n));
                }
                Err(e) => return Err(e.into()),
            }
        };
        match rx.recv_timeout(sure) {
            Ok(Ok(y)) => Ok(YanitDto::from(y)),
            Ok(Err(LabHata::IslemciHatasi(n))) => Err(self.coktu(oturum, n)),
            Ok(Err(e)) => Err(e.into()),
            Err(RecvTimeoutError::Timeout) => Err(HataDto::yeni(
                "zamanAsimi",
                format!(
                    "Laboratuvar {} saniye içinde yanıt vermedi. Oturumu kapatıp yeniden açabilirsiniz.",
                    sure.as_secs()
                ),
            )),
            Err(RecvTimeoutError::Disconnected) => {
                // Oturum bu arada kapatıldıysa (lab_close, profil değişimi) bu bir çökme değildir.
                if self.kilit().lab.etkin() != Some(oturum) {
                    return Err(LabHata::EskiOturum {
                        istenen: oturum,
                        etkin: None,
                    }
                    .into());
                }
                Err(self.coktu(oturum, "oturum iş parçacığı yanıt vermeden sonlandı".into()))
            }
        }
    }

    fn coktu(&self, oturum: u64, n: String) -> HataDto {
        let mut ic = self.kilit();
        let e = ic.lab.cokmus_oturumu_kapat(oturum, n);
        if ic.lab.etkin().is_none() {
            ic.profil = None;
            self.etkin.store(0, Ordering::SeqCst);
        }
        e.into()
    }
}

// ------------------------------------------------------------------------------ Komutlar

/// Ön yüzden gelen komut. Yalnız desteklenen işlemler; yol, dosya veya süreç belirtilemez.
/// Alansız komutlar boş yapıdır: serde birim varyantta fazladan alanı reddetmez.
#[derive(Deserialize, Debug)]
#[serde(tag = "tur", rename_all = "camelCase", deny_unknown_fields)]
pub enum KomutDto {
    Assemble {
        kaynak: String,
        surum: u64,
    },
    Run {},
    Pause {},
    Continue {},
    Stop {},
    Reset {},
    StepInto {},
    StepOver {},
    StepBack {},
    Breakpoint {
        satir: usize,
        acik: bool,
    },
    RunToCursor {
        satir: usize,
    },
    Registers {},
    Flags {},
    Memory {
        segment: u16,
        ofset: u16,
        uzunluk: usize,
    },
    Stack {
        sozcuk: usize,
    },
    PortEvents {
        baslangic: usize,
    },
    PortOps {
        baslangic: usize,
    },
    History {
        baslangic: u64,
        adet: usize,
    },
    PortInput {
        port: u16,
        baytlar: Vec<u8>,
    },
    SourceMap {},
}

impl KomutDto {
    pub fn lab(self) -> Result<Komut, HataDto> {
        Ok(match self {
            KomutDto::Assemble { kaynak, surum } => {
                if kaynak.len() > KAYNAK_EN_COK {
                    return Err(HataDto::yeni("aralik", "Kaynak metni çok büyük.".into()));
                }
                Komut::Assemble { kaynak, surum }
            }
            KomutDto::Run {} => Komut::Run,
            KomutDto::Pause {} => Komut::Pause,
            KomutDto::Continue {} => Komut::Continue,
            KomutDto::Stop {} => Komut::Stop,
            KomutDto::Reset {} => Komut::Reset,
            KomutDto::StepInto {} => Komut::StepInto,
            KomutDto::StepOver {} => Komut::StepOver,
            KomutDto::StepBack {} => Komut::StepBack,
            KomutDto::Breakpoint { satir, acik } => Komut::Breakpoint { satir, acik },
            KomutDto::RunToCursor { satir } => Komut::RunToCursor { satir },
            KomutDto::Registers {} => Komut::Registers,
            KomutDto::Flags {} => Komut::Flags,
            KomutDto::Memory {
                segment,
                ofset,
                uzunluk,
            } => Komut::Memory {
                segment,
                ofset,
                uzunluk,
            },
            KomutDto::Stack { sozcuk } => Komut::Stack { sozcuk },
            KomutDto::PortEvents { baslangic } => Komut::PortEvents { baslangic },
            KomutDto::PortOps { baslangic } => Komut::PortOps { baslangic },
            KomutDto::History { baslangic, adet } => Komut::History { baslangic, adet },
            KomutDto::PortInput { port, baytlar } => {
                if baytlar.len() > PORT_GIRDI_EN_COK {
                    return Err(HataDto::yeni("aralik", "Port girdisi çok uzun.".into()));
                }
                Komut::PortInput { port, baytlar }
            }
            KomutDto::SourceMap {} => Komut::SourceMap,
        })
    }
}

// ------------------------------------------------------------------------------ Yanıtlar

fn asama(a: Asama) -> &'static str {
    match a {
        Asama::Bos => "bos",
        Asama::Derleniyor => "derleniyor",
        Asama::Hazir => "hazir",
        Asama::Calisiyor => "calisiyor",
        Asama::Duraklatildi => "duraklatildi",
        Asama::Bitti => "bitti",
        Asama::Hata => "hata",
    }
}

#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct NedenDto {
    pub tur: &'static str,
    /// Türkçe açıklama (arayüzde olduğu gibi gösterilebilir).
    pub aciklama: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub satir: Option<usize>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub vektor: Option<u8>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub kaynak: Option<&'static str>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub geri_alindi: Option<bool>,
    /// `islemci` nedeninde: "programSonu" ya da "durdu".
    #[serde(skip_serializing_if = "Option::is_none")]
    pub durum: Option<&'static str>,
}

impl From<Neden> for NedenDto {
    fn from(n: Neden) -> Self {
        let mut d = NedenDto {
            tur: "",
            aciklama: n.aciklama(),
            satir: None,
            vektor: None,
            kaynak: None,
            geri_alindi: None,
            durum: None,
        };
        d.tur = match n {
            Neden::Duraklat => "duraklat",
            Neden::KesmeNoktasi { satir } => {
                d.satir = Some(satir);
                "kesmeNoktasi"
            }
            Neden::Imlec { satir } => {
                d.satir = Some(satir);
                "imlec"
            }
            Neden::AdimAtlandi => "adimAtlandi",
            Neden::Adim => "adim",
            Neden::GeriAdim => "geriAdim",
            Neden::Islemci(du) => {
                d.durum = Some(match du {
                    Durum::Hazir => "hazir",
                    Durum::ProgramSonu => "programSonu",
                    Durum::Durdu { .. } => "durdu",
                });
                "islemci"
            }
            Neden::AdimSiniri => "adimSiniri",
            Neden::BosKesme {
                vektor,
                kaynak,
                geri_alindi,
            } => {
                d.vektor = Some(vektor);
                d.geri_alindi = Some(geri_alindi);
                d.kaynak = Some(match kaynak {
                    KesmeKaynagi::Int => "int",
                    KesmeKaynagi::Int3 => "int3",
                    KesmeKaynagi::Into => "into",
                    KesmeKaynagi::BolmeHatasi => "bolmeHatasi",
                    KesmeKaynagi::TekAdim => "tekAdim",
                });
                "bosKesme"
            }
        };
        d
    }
}

#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct YazmacDto {
    pub ax: u16,
    pub bx: u16,
    pub cx: u16,
    pub dx: u16,
    pub sp: u16,
    pub bp: u16,
    pub si: u16,
    pub di: u16,
    pub cs: u16,
    pub ds: u16,
    pub es: u16,
    pub ss: u16,
    pub ip: u16,
    pub flags: u16,
    /// HLT ile durduysa HLT anındaki IF; durmadıysa yok.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub durdu: Option<bool>,
}

impl From<&Snapshot> for YazmacDto {
    fn from(s: &Snapshot) -> Self {
        YazmacDto {
            ax: s.ax,
            bx: s.bx,
            cx: s.cx,
            dx: s.dx,
            sp: s.sp,
            bp: s.bp,
            si: s.si,
            di: s.di,
            cs: s.cs,
            ds: s.ds,
            es: s.es,
            ss: s.ss,
            ip: s.ip,
            flags: s.flags,
            durdu: s.durdu,
        }
    }
}

/// Bayrak etkisi: maskeler FLAGS düzenindedir, adlar okunabilirlik içindir.
#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct EtkiDto {
    pub belirlenen: Vec<&'static str>,
    pub tanimsiz: Vec<&'static str>,
    pub degismeyen: Vec<&'static str>,
}

impl From<Etki> for EtkiDto {
    fn from(e: Etki) -> Self {
        EtkiDto {
            belirlenen: bayrak::adlar(e.belirlenen),
            tanimsiz: bayrak::adlar(e.tanimsiz),
            degismeyen: bayrak::adlar(e.degismeyen()),
        }
    }
}

#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct BellekDegisimDto {
    pub adres: u32,
    pub eski: u8,
    pub yeni: u8,
}

#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct GorunumDto {
    pub yazmaclar: YazmacDto,
    pub degisen: Vec<&'static str>,
    pub satir: Option<usize>,
    pub adim: u64,
    pub bellek_degisen: Vec<BellekDegisimDto>,
    /// Değeri şu anda tanımsız olan bayraklar (arayüz bunları kesin değer gibi göstermemeli).
    pub tanimsiz_bayraklar: Vec<&'static str>,
    pub son_etki: Option<EtkiDto>,
}

impl From<&Gorunum> for GorunumDto {
    fn from(g: &Gorunum) -> Self {
        GorunumDto {
            yazmaclar: (&g.yazmaclar).into(),
            degisen: g.degisen.clone(),
            satir: g.satir,
            adim: g.adim,
            bellek_degisen: g
                .bellek_degisen
                .iter()
                .map(|&(adres, eski, yeni)| BellekDegisimDto { adres, eski, yeni })
                .collect(),
            tanimsiz_bayraklar: bayrak::adlar(g.tanimsiz_bayrak),
            son_etki: g.son_etki.map(Into::into),
        }
    }
}

#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct BayraklarDto {
    pub cf: bool,
    pub pf: bool,
    pub af: bool,
    pub zf: bool,
    pub sf: bool,
    pub tf: bool,
    #[serde(rename = "if")]
    pub if_: bool,
    pub df: bool,
    pub of: bool,
    pub tanimsiz: Vec<&'static str>,
    pub son_komut: Option<EtkiDto>,
}

impl From<Bayraklar> for BayraklarDto {
    fn from(b: Bayraklar) -> Self {
        BayraklarDto {
            cf: b.cf,
            pf: b.pf,
            af: b.af,
            zf: b.zf,
            sf: b.sf,
            tf: b.tf,
            if_: b.if_,
            df: b.df,
            of: b.of,
            tanimsiz: b.tanimsiz,
            son_komut: b.son_komut.map(Into::into),
        }
    }
}

#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct YiginDto {
    pub ofset: u16,
    pub deger: u16,
    /// Sözcük bir CALL dönüş adresiyse dönülecek kaynak satırı.
    pub donus_satiri: Option<usize>,
}

#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct PortOlayDto {
    pub sira: usize,
    pub yon: &'static str,
    pub port: u16,
    pub deger: u8,
    /// Giriş olayında: girdi kuyruğunda değer var mıydı (yoksa FFh okunur).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub tanimli: Option<bool>,
}

/// 0.6C.14H.1: IN/OUT komutu başına port işlemi.
#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct PortIslemDto {
    pub sira: usize,
    pub adim: Option<u64>,
    pub yon: &'static str,
    pub port: u16,
    pub deger: u16,
    /// 8 ya da 16 (işlem kodundan); adım geçmişten düştüyse yok.
    pub genislik: Option<u8>,
    pub tanimli: bool,
}

impl From<PortIslem> for PortIslemDto {
    fn from(p: PortIslem) -> Self {
        PortIslemDto {
            sira: p.sira,
            adim: p.adim,
            yon: if p.giris { "giris" } else { "cikis" },
            port: p.port,
            deger: p.deger,
            genislik: p.genislik,
            tanimli: p.tanimli,
        }
    }
}

/// 0.6C.14H.1: geçmişteki bir adım.
#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct GecmisKaydiDto {
    pub adim: u64,
    pub once: YazmacDto,
    pub sonra: YazmacDto,
    pub satir: Option<usize>,
    pub bellek: Vec<BellekDegisimDto>,
    pub bellek_toplam: u32,
    pub portlar: Vec<PortIslemDto>,
    pub etki: Option<EtkiDto>,
    /// Adımdan sonra tanımsız olan bayraklar (iz yoksa yok).
    pub tanimsiz_bayraklar: Option<Vec<&'static str>>,
}

impl From<GecmisKaydi> for GecmisKaydiDto {
    fn from(k: GecmisKaydi) -> Self {
        GecmisKaydiDto {
            adim: k.adim,
            once: (&k.once).into(),
            sonra: (&k.sonra).into(),
            satir: k.satir,
            bellek: k
                .bellek
                .iter()
                .map(|&(adres, eski, yeni)| BellekDegisimDto { adres, eski, yeni })
                .collect(),
            bellek_toplam: k.bellek_toplam,
            portlar: k.portlar.into_iter().map(Into::into).collect(),
            etki: k.etki.map(|(e, _)| e.into()),
            tanimsiz_bayraklar: k.etki.map(|(_, t)| bayrak::adlar(t)),
        }
    }
}

#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct SatirDto {
    pub satir: usize,
    pub ofset: u16,
    pub uzunluk: u16,
}

#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(tag = "tur", rename_all = "camelCase")]
pub enum VeriDto {
    Yok,
    #[serde(rename_all = "camelCase")]
    Derlendi {
        bayt: usize,
        satir: usize,
        uyari: usize,
        /// NASM uyarıları: Türkçe açıklama (`mesaj`) ve özgün ileti (`ozgun`) ayrı.
        uyarilar: Vec<TaniDto>,
    },
    Gorunum(GorunumDto),
    #[serde(rename_all = "camelCase")]
    Bellek {
        fiziksel: u32,
        baytlar: Vec<u8>,
    },
    Yigin {
        sozcukler: Vec<YiginDto>,
    },
    Bayraklar(BayraklarDto),
    Portlar {
        olaylar: Vec<PortOlayDto>,
    },
    PortIslemleri {
        islemler: Vec<PortIslemDto>,
    },
    #[serde(rename_all = "camelCase")]
    Gecmis {
        en_eski: u64,
        son: u64,
        kayitlar: Vec<GecmisKaydiDto>,
    },
    KesmeNoktalari {
        satirlar: Vec<usize>,
    },
    Satirlar {
        satirlar: Vec<SatirDto>,
    },
}

impl From<Veri> for VeriDto {
    fn from(v: Veri) -> Self {
        match v {
            Veri::Yok => VeriDto::Yok,
            Veri::Derlendi {
                bayt,
                satir,
                uyari,
                uyarilar,
            } => VeriDto::Derlendi {
                bayt,
                satir,
                uyari,
                uyarilar: uyarilar.into_iter().map(TaniDto::from).collect(),
            },
            Veri::Gorunum(g) => VeriDto::Gorunum((&*g).into()),
            Veri::Bellek { fiziksel, baytlar } => VeriDto::Bellek { fiziksel, baytlar },
            Veri::Yigin(v) => VeriDto::Yigin {
                sozcukler: v
                    .into_iter()
                    .map(|(ofset, deger, donus_satiri)| YiginDto {
                        ofset,
                        deger,
                        donus_satiri,
                    })
                    .collect(),
            },
            Veri::Bayraklar(b) => VeriDto::Bayraklar(b.into()),
            Veri::Portlar(v) => VeriDto::Portlar {
                olaylar: v
                    .into_iter()
                    .map(|(sira, e)| match e {
                        Event::In {
                            port,
                            value,
                            defined,
                        } => PortOlayDto {
                            sira,
                            yon: "giris",
                            port,
                            deger: value,
                            tanimli: Some(defined),
                        },
                        Event::Out { port, value } => PortOlayDto {
                            sira,
                            yon: "cikis",
                            port,
                            deger: value,
                            tanimli: None,
                        },
                    })
                    .collect(),
            },
            Veri::PortIslemleri(v) => VeriDto::PortIslemleri {
                islemler: v.into_iter().map(Into::into).collect(),
            },
            Veri::Gecmis {
                en_eski,
                son,
                kayitlar,
            } => VeriDto::Gecmis {
                en_eski,
                son,
                kayitlar: kayitlar.into_iter().map(Into::into).collect(),
            },
            Veri::KesmeNoktalari(satirlar) => VeriDto::KesmeNoktalari { satirlar },
            Veri::Satirlar(v) => VeriDto::Satirlar {
                satirlar: v
                    .into_iter()
                    .map(|(satir, ofset, uzunluk)| SatirDto {
                        satir,
                        ofset,
                        uzunluk,
                    })
                    .collect(),
            },
        }
    }
}

#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct YanitDto {
    pub oturum: u64,
    pub nesil: u32,
    pub surum: u64,
    pub asama: &'static str,
    pub neden: Option<NedenDto>,
    pub veri: VeriDto,
}

impl From<Yanit> for YanitDto {
    fn from(y: Yanit) -> Self {
        YanitDto {
            oturum: y.oturum,
            nesil: y.nesil,
            surum: y.surum,
            asama: asama(y.asama),
            neden: y.neden.map(Into::into),
            veri: y.veri.into(),
        }
    }
}

#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct OlayDto {
    pub oturum: u64,
    pub nesil: u32,
    pub surum: u64,
    pub sira: u64,
    pub asama: &'static str,
    pub neden: Option<NedenDto>,
    pub adim: u64,
    pub kayip: u64,
}

impl From<&Olay> for OlayDto {
    fn from(o: &Olay) -> Self {
        OlayDto {
            oturum: o.oturum,
            nesil: o.nesil,
            surum: o.surum,
            sira: o.sira,
            asama: asama(o.asama),
            neden: o.neden.map(Into::into),
            adim: o.adim,
            kayip: o.kayip,
        }
    }
}

// ------------------------------------------------------------------------------ Hatalar

#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct TaniDto {
    pub satir: usize,
    pub uyari: bool,
    /// "denetim" (PraxByte ön denetimi, NASM çalışmadı) ya da "nasm".
    pub kaynak: &'static str,
    pub mesaj: String,
    pub ozgun: String,
}

impl From<Diag> for TaniDto {
    fn from(d: Diag) -> Self {
        TaniDto {
            satir: d.satir,
            uyari: d.uyari,
            kaynak: match d.kaynak {
                Origin::Denetim => "denetim",
                Origin::Nasm => "nasm",
            },
            mesaj: yollari_gizle(&d.mesaj),
            ozgun: yollari_gizle(&d.ozgun),
        }
    }
}

/// Tanı metnindeki mutlak Windows yollarını (`C:\...`, `\\sunucu\...`) `<yol>` ile değiştirir.
/// NASM göreli dosya adlarıyla çalıştırılır; bu, beklenmedik bir iletide yerel yolun kullanıcı
/// mesajına taşınmamasını sağlayan ek önlemdir.
pub(crate) fn yollari_gizle(s: &str) -> String {
    let b: Vec<char> = s.chars().collect();
    let mut o = String::with_capacity(s.len());
    let mut i = 0;
    while i < b.len() {
        let surucu = i + 2 < b.len()
            && b[i].is_ascii_alphabetic()
            && b[i + 1] == ':'
            && (b[i + 2] == '\\' || b[i + 2] == '/')
            && (i == 0 || !b[i - 1].is_alphanumeric());
        let unc = i + 1 < b.len() && b[i] == '\\' && b[i + 1] == '\\';
        if surucu || unc {
            let sinir =
                |c: char| matches!(c, ' ' | '\t' | '"' | '\'' | ',' | ';' | ')' | ']' | ':');
            i += 2; // sürücü harfi ve ':' ya da '\\'
            while i < b.len() {
                let c = b[i];
                if c == ' ' || c == '\t' {
                    // Boşluklu klasör adı: sonraki parça da yol ayırıcısı içeriyorsa yol sürer.
                    let son = (i + 1..b.len()).find(|&j| sinir(b[j])).unwrap_or(b.len());
                    if b[i + 1..son].iter().any(|&c| c == '\\' || c == '/') {
                        i = son;
                        continue;
                    }
                    break;
                }
                // ':' yalnız ardından rakam, boşluk ya da metin sonu gelirse yolu bitirir
                // ("C:\a\b.asm:12:" gibi satır ekleri); "\\?\C:\..." önekinde yol sürer.
                if c == ':'
                    && b.get(i + 1)
                        .is_some_and(|n| !n.is_ascii_digit() && *n != ' ')
                {
                    i += 1;
                    continue;
                }
                if sinir(c) {
                    break;
                }
                i += 1;
            }
            o.push_str("<yol>");
        } else {
            o.push(b[i]);
            i += 1;
        }
    }
    o
}

/// Komut hatası. `tur` makine için, `mesaj` kullanıcı için (Türkçe).
#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct HataDto {
    pub tur: &'static str,
    pub mesaj: String,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub tanilar: Vec<TaniDto>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub asama: Option<&'static str>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub satir: Option<usize>,
    /// Geçmiş sınırında: geri dönülebilecek en eski adım.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub en_eski: Option<u64>,
    /// Teknik ayrıntı (tanılama için; arayüzde ikincil olarak gösterilebilir).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ayrinti: Option<String>,
}

impl HataDto {
    pub fn yeni(tur: &'static str, mesaj: String) -> Self {
        HataDto {
            tur,
            mesaj,
            tanilar: Vec::new(),
            asama: None,
            satir: None,
            en_eski: None,
            ayrinti: None,
        }
    }
}

impl From<LabHata> for HataDto {
    fn from(e: LabHata) -> Self {
        match e {
            LabHata::EskiOturum { .. } => HataDto::yeni(
                "eskiOturum",
                "Bu laboratuvar oturumu artık geçerli değil. Laboratuvarı yeniden açın.".into(),
            ),
            LabHata::GecersizDurum { asama: a, komut } => {
                let mut h = HataDto::yeni(
                    "gecersizDurum",
                    format!("{komut} işlemi şu anki durumda ({}) yapılamaz.", asama(a)),
                );
                h.asama = Some(asama(a));
                h
            }
            LabHata::Derleme(f) => match f {
                Failure::Reddedildi(t) | Failure::Hatalar(t) => {
                    let mut h = HataDto::yeni("derleme", "Program derlenemedi.".into());
                    h.tanilar = t.into_iter().map(Into::into).collect();
                    h
                }
                Failure::ZamanAsimi => {
                    HataDto::yeni("zamanAsimi", "Derleme süre sınırını aştı.".into())
                }
                Failure::Iptal => HataDto::yeni("iptal", "Derleme iptal edildi.".into()),
                Failure::Sinir(m) => HataDto::yeni("sinir", m),
                Failure::Butunluk(m) => {
                    let mut h = HataDto::yeni(
                        "nasmYok",
                        "Laboratuvar derleyicisi (NASM) bulunamadı ya da doğrulanamadı; güvenlik \
                         için derleme yapılmadı."
                            .into(),
                    );
                    h.ayrinti = Some(yollari_gizle(&m));
                    h
                }
                Failure::Yalitim(m) => {
                    let mut h = HataDto::yeni(
                        "yalitim",
                        "Derleyici yalıtılmış ortamda başlatılamadı; güvenlik için yalıtımsız \
                         çalıştırılmadı ve derleme yapılmadı."
                            .into(),
                    );
                    h.ayrinti = Some(yollari_gizle(&m));
                    h
                }
                Failure::Sistem(m) => HataDto::yeni("sistem", m),
            },
            LabHata::DerlemeIptal => HataDto::yeni(
                "iptal",
                "Daha yeni bir derleme başladığı için bu derleme iptal edildi.".into(),
            ),
            LabHata::GecmisSiniri { en_eski } => {
                let mut h = HataDto::yeni(
                    "gecmisSiniri",
                    "Geçmişin başına ulaşıldı; daha geriye gidilemez.".into(),
                );
                h.en_eski = en_eski;
                h
            }
            LabHata::AralikHatasi(m) => HataDto::yeni("aralik", m),
            LabHata::KomutDegil { satir } => {
                let mut h = HataDto::yeni(
                    "komutDegil",
                    format!("{satir}. satırda yürütülebilir bir komut yok."),
                );
                h.satir = Some(satir);
                h
            }
            LabHata::IslemciHatasi(m) => HataDto::yeni(
                "islemciHatasi",
                format!("{m} Laboratuvar oturumu kapatıldı; yeniden açabilirsiniz."),
            ),
            LabHata::Sistem(m) => HataDto::yeni("sistem", m),
        }
    }
}

/// Sınırlar ön yüze bildirilir (bellek ve yığın isteklerini doğru boyutlandırmak için).
#[derive(Serialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct LabAcildi {
    pub oturum: u64,
    pub bellek_okuma_en_cok: usize,
    pub yigin_sozcuk_en_cok: usize,
    pub olay: &'static str,
}

impl LabAcildi {
    pub fn yeni(oturum: u64) -> Self {
        LabAcildi {
            oturum,
            bellek_okuma_en_cok: BELLEK_OKUMA,
            yigin_sozcuk_en_cok: YIGIN_SOZCUK,
            olay: OLAY,
        }
    }
}

#[cfg(test)]
mod tests;
