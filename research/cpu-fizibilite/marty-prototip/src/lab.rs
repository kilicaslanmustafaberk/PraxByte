//! 0.6C.14F.1 gerçek 8086 laboratuvarı arka uç prototipi (`research/cpu-fizibilite/lab-mimari.md`).
//!
//! Ürüne bağlı değildir. Tauri komutlarının çağıracağı servis katmanını sınar:
//! - `Lab`, en çok bir etkin oturum tutan kayıt defteridir. Eski oturuma gelen istek reddedilir.
//! - Her oturumun kendi işletim sistemi iş parçacığı vardır. `Machine`, `Journal` ve portlar o
//!   iş parçacığında yaşar. Çağıran taraf (Tauri komutu) yalnız kanala ileti bırakır ve yanıt
//!   bekler; işlemci döngüsü çağıranın iş parçacığını meşgul etmez.
//! - Çalıştırma dilimlidir (en çok `DILIM_ADIM` komut ya da `Ayar::dilim` süresi); dilim
//!   aralarında yeni iletiler işlenir. Böylece Pause, Stop ve kapatma sonsuz döngüde de çalışır.
//! - NASM derlemesi ayrı bir iş parçacığında, yalıtılmış süreçte yapılır. Sonuç kaynak
//!   sürümüyle etiketlenir; eski derleme sonucu atılır.
//! - Her yanıt ve olay `(oturum, nesil)` taşır. Nesil her başarılı derlemede ve sıfırlamada
//!   artar; arayüz eski nesilden gelen olayları atar.
//!
//! Laboratuvarda BIOS, DOS ve aygıt yoktur; kesme vektör tablosu boştur. HLT, `Durum::Durdu`
//! olarak açıklanır (0.6C.14D.3).

use crate::kanca::{Journal, Limits as GecmisSiniri, Outcome, RewindError};
use crate::nasm::{self, Failure, Kind, Program};
use crate::ports::{Event, SharedPorts};
use crate::reference::linear;
use crate::{Durum, Init, Machine, Snapshot};
use std::collections::{BTreeSet, HashMap, HashSet};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc::{self, Receiver, Sender, TryRecvError};
use std::sync::Arc;
use std::thread::JoinHandle;
use std::time::{Duration, Instant};

/// Laboratuvar kod düzeni: .COM benzeri tek kesim (CS = DS = ES = SS). Açık karar (0033).
pub const LAB_SEG: u16 = 0x0100;
/// Bir dilimde en çok yürütülen komut sayısı.
pub const DILIM_ADIM: usize = 4096;
/// Bellek okuma isteğinin üst sınırı (bayt) ve yığın görünümünün üst sınırı (sözcük).
pub const BELLEK_OKUMA: usize = 4096;
pub const YIGIN_SOZCUK: usize = 64;

#[derive(Clone)]
pub struct Ayar {
    pub gecmis: GecmisSiniri,
    /// Tek çalıştırmada (Run/Continue/RunToCursor/StepOver) en çok komut.
    pub adim_siniri: u64,
    /// Dilim süresi; dilim aralarında komutlar işlenir.
    pub dilim: Duration,
    /// Çalışırken ilerleme olaylarının en küçük aralığı.
    pub olay_araligi: Duration,
    pub nasm: nasm::Limits,
}

impl Default for Ayar {
    fn default() -> Self {
        Ayar {
            gecmis: GecmisSiniri::default(),
            adim_siniri: 50_000_000,
            dilim: Duration::from_millis(8),
            olay_araligi: Duration::from_millis(100),
            nasm: nasm::Limits::default(),
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Asama {
    Bos,
    Derleniyor,
    Hazir,
    Calisiyor,
    Duraklatildi,
    Bitti,
}

/// Duraklatma ya da bitiş nedeni.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Neden {
    Duraklat,
    KesmeNoktasi { satir: usize },
    Imlec { satir: usize },
    AdimAtlandi,
    Adim,
    GeriAdim,
    /// `Durum::ProgramSonu` ya da `Durum::Durdu` (HLT).
    Islemci(Durum),
    AdimSiniri,
}

impl Neden {
    pub fn aciklama(&self) -> String {
        match self {
            Neden::Duraklat => "Kullanıcı isteğiyle duraklatıldı.".into(),
            Neden::KesmeNoktasi { satir } => format!("{satir}. satırdaki kesme noktasında duruldu."),
            Neden::Imlec { satir } => format!("{satir}. satıra (imleç) gelindi."),
            Neden::AdimAtlandi => "Çağrı tamamlandı (Step Over).".into(),
            Neden::Adim => "Bir komut yürütüldü.".into(),
            Neden::GeriAdim => "Bir komut geri alındı.".into(),
            Neden::Islemci(d) => d.aciklama().into(),
            Neden::AdimSiniri => "Tek çalıştırmadaki komut sınırına ulaşıldı. Program sonsuz \
                                  döngüde olabilir; devam edebilir ya da sıfırlayabilirsiniz."
                .into(),
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Komut {
    Assemble { kaynak: String, surum: u64 },
    Run,
    Pause,
    Continue,
    Stop,
    StepInto,
    StepOver,
    StepBack,
    Reset,
    Breakpoint { satir: usize, acik: bool },
    RunToCursor { satir: usize },
    Registers,
    Memory { segment: u16, ofset: u16, uzunluk: usize },
    Stack { sozcuk: usize },
    Flags,
    PortEvents { baslangic: usize },
    /// Sanal port giriş kuyruğu; Bos, Hazir ya da Bitti iken. Sonraki yüklemede uygulanır.
    PortInput { port: u16, baytlar: Vec<u8> },
}

impl Komut {
    fn ad(&self) -> &'static str {
        match self {
            Komut::Assemble { .. } => "Assemble",
            Komut::Run => "Run",
            Komut::Pause => "Pause",
            Komut::Continue => "Continue",
            Komut::Stop => "Stop",
            Komut::StepInto => "Step Into",
            Komut::StepOver => "Step Over",
            Komut::StepBack => "Step Back",
            Komut::Reset => "Reset",
            Komut::Breakpoint { .. } => "Breakpoint",
            Komut::RunToCursor { .. } => "Run to Cursor",
            Komut::Registers => "Read Registers",
            Komut::Memory { .. } => "Read Memory",
            Komut::Stack { .. } => "Read Stack",
            Komut::Flags => "Read Flags",
            Komut::PortEvents { .. } => "Read Port Events",
            Komut::PortInput { .. } => "Port Input",
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Bayraklar {
    pub cf: bool,
    pub pf: bool,
    pub af: bool,
    pub zf: bool,
    pub sf: bool,
    pub tf: bool,
    pub if_: bool,
    pub df: bool,
    pub of: bool,
}

impl Bayraklar {
    fn coz(f: u16) -> Self {
        let b = |n: u16| f & (1 << n) != 0;
        Bayraklar { cf: b(0), pf: b(2), af: b(4), zf: b(6), sf: b(7), tf: b(8), if_: b(9), df: b(10), of: b(11) }
    }
}

/// Komut sınırındaki görünüm. Bellek toplu gönderilmez.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Gorunum {
    pub yazmaclar: Snapshot,
    /// Önceki görünüme göre değişen yazmaç adları.
    pub degisen: Vec<&'static str>,
    pub onceki: Option<Snapshot>,
    /// Yürütülecek komutun kaynak satırı (kod kesimi dışındaysa yok).
    pub satir: Option<usize>,
    /// Geçmişteki konum (yürütülen adım sayısı).
    pub adim: u64,
    /// Son adımın değiştirdiği baytlar (fiziksel adres, eski, yeni); en çok 64.
    pub bellek_degisen: Vec<(u32, u8, u8)>,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Veri {
    Yok,
    Derlendi { bayt: usize, satir: usize, uyari: usize },
    Gorunum(Box<Gorunum>),
    Bellek { fiziksel: u32, baytlar: Vec<u8> },
    /// (SS içindeki ofset, sözcük, CALL dönüş adresiyse hedef satır)
    Yigin(Vec<(u16, u16, Option<usize>)>),
    Bayraklar(Bayraklar),
    Portlar(Vec<(usize, Event)>),
    KesmeNoktalari(Vec<usize>),
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Yanit {
    pub oturum: u64,
    pub nesil: u32,
    pub asama: Asama,
    pub neden: Option<Neden>,
    pub veri: Veri,
}

#[derive(Debug)]
pub enum LabHata {
    /// İstek etkin olmayan bir oturuma ait.
    EskiOturum { istenen: u64, etkin: Option<u64> },
    GecersizDurum { asama: Asama, komut: &'static str },
    Derleme(Failure),
    /// Yeni bir derleme bu derlemeyi geçersiz kıldı.
    DerlemeIptal,
    GecmisSiniri { en_eski: Option<u64> },
    AralikHatasi(String),
    KomutDegil { satir: usize },
    /// Oturum iş parçacığı beklenmedik biçimde sonlandı; oturum kapatıldı.
    IslemciHatasi(String),
}

/// Çalışırken yayımlanan durum olayı.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Olay {
    pub oturum: u64,
    pub nesil: u32,
    pub asama: Asama,
    pub neden: Option<Neden>,
    pub adim: u64,
}

enum Mesaj {
    Komut(Komut, Sender<Result<Yanit, LabHata>>),
    Derlendi { surum: u64, sonuc: Result<Program, Failure> },
    Kapat,
}

struct Oturum {
    id: u64,
    tx: Sender<Mesaj>,
    is: Option<JoinHandle<()>>,
}

/// Oturum kayıt defteri (Tauri durumunda tutulacak nesne).
#[derive(Default)]
pub struct Lab {
    sayac: u64,
    etkin: Option<Oturum>,
}

impl Lab {
    /// Yeni oturum açar; açık oturum varsa önce kapatılır. İşlemci ilk başarılı derlemede kurulur.
    pub fn ac(&mut self, ayar: Ayar, olay: Option<Sender<Olay>>) -> u64 {
        if let Some(o) = self.etkin.take() {
            kapat_oturum(o);
        }
        self.sayac += 1;
        let id = self.sayac;
        let (tx, rx) = mpsc::channel();
        let tx_ic = tx.clone();
        let is = std::thread::Builder::new()
            .name(format!("praxbyte-lab-{id}"))
            .spawn(move || Is::yeni(id, ayar, olay, tx_ic).dongu(rx))
            .expect("laboratuvar iş parçacığı başlatılamadı");
        self.etkin = Some(Oturum { id, tx, is: Some(is) });
        id
    }

    pub fn etkin(&self) -> Option<u64> {
        self.etkin.as_ref().map(|o| o.id)
    }

    /// İsteği bırakır, yanıtı beklemez (Tauri'de eşzamansız komut). Yanıt kanaldan okunur.
    pub fn gonder(&self, oturum: u64, k: Komut) -> Result<Receiver<Result<Yanit, LabHata>>, LabHata> {
        let o = self.oturum(oturum)?;
        let (rtx, rrx) = mpsc::channel();
        let _ = o.tx.send(Mesaj::Komut(k, rtx));
        Ok(rrx)
    }

    pub fn komut(&mut self, oturum: u64, k: Komut) -> Result<Yanit, LabHata> {
        let rrx = self.gonder(oturum, k)?;
        match rrx.recv() {
            Ok(y) => y,
            Err(_) => {
                // İş parçacığı sonlanmış (panic): oturumu kapat, nedeni bildir.
                let o = self.etkin.take().unwrap();
                let neden = kapat_oturum(o).unwrap_or_else(|| "bilinmeyen neden".into());
                Err(LabHata::IslemciHatasi(neden))
            }
        }
    }

    pub fn kapat(&mut self, oturum: u64) -> Result<(), LabHata> {
        self.oturum(oturum)?;
        kapat_oturum(self.etkin.take().unwrap());
        Ok(())
    }

    fn oturum(&self, id: u64) -> Result<&Oturum, LabHata> {
        match &self.etkin {
            Some(o) if o.id == id => Ok(o),
            e => Err(LabHata::EskiOturum { istenen: id, etkin: e.as_ref().map(|o| o.id) }),
        }
    }
}

impl Drop for Lab {
    fn drop(&mut self) {
        if let Some(o) = self.etkin.take() {
            kapat_oturum(o);
        }
    }
}

/// Kapatma iletisi gönderir ve iş parçacığını bekler. Panic olduysa iletisini döndürür.
fn kapat_oturum(mut o: Oturum) -> Option<String> {
    let _ = o.tx.send(Mesaj::Kapat);
    match o.is.take().map(|h| h.join()) {
        Some(Err(p)) => Some(
            p.downcast_ref::<String>()
                .cloned()
                .or_else(|| p.downcast_ref::<&str>().map(|s| s.to_string()))
                .unwrap_or_else(|| "panic".into()),
        ),
        _ => None,
    }
}

/// Oturum iş parçacığının durumu.
struct Is {
    oturum: u64,
    nesil: u32,
    asama: Asama,
    neden: Option<Neden>,
    ayar: Ayar,
    olay: Option<Sender<Olay>>,
    tx: Sender<Mesaj>,
    m: Option<Machine>,
    j: Option<Journal>,
    ports: SharedPorts,
    port_girdi: Vec<(u16, Vec<u8>)>,
    program: Option<Program>,
    /// Kod kesimindeki ofset → satır (yalnız komut satırları).
    adres_satir: HashMap<u16, usize>,
    satir_adres: HashMap<usize, u16>,
    uzunluk: HashMap<u16, u16>,
    kesmeler: BTreeSet<usize>,
    kesme_adres: HashSet<usize>,
    gecici: Option<(usize, Neden)>,
    calisma_adim: u64,
    ilk_atla: bool,
    son_olay: Instant,
    onceki: Option<Snapshot>,
    derleme: Option<Derleme>,
}

struct Derleme {
    surum: u64,
    iptal: Arc<AtomicBool>,
    yanit: Sender<Result<Yanit, LabHata>>,
    is: JoinHandle<()>,
}

impl Is {
    fn yeni(oturum: u64, ayar: Ayar, olay: Option<Sender<Olay>>, tx: Sender<Mesaj>) -> Is {
        Is {
            oturum,
            nesil: 0,
            asama: Asama::Bos,
            neden: None,
            ayar,
            olay,
            tx,
            m: None,
            j: None,
            ports: SharedPorts::default(),
            port_girdi: Vec::new(),
            program: None,
            adres_satir: HashMap::new(),
            satir_adres: HashMap::new(),
            uzunluk: HashMap::new(),
            kesmeler: BTreeSet::new(),
            kesme_adres: HashSet::new(),
            gecici: None,
            calisma_adim: 0,
            ilk_atla: false,
            son_olay: Instant::now(),
            onceki: None,
            derleme: None,
        }
    }

    fn dongu(mut self, rx: Receiver<Mesaj>) {
        loop {
            let msg = if self.asama == Asama::Calisiyor {
                match rx.try_recv() {
                    Ok(m) => Some(m),
                    Err(TryRecvError::Empty) => None,
                    Err(TryRecvError::Disconnected) => break,
                }
            } else {
                match rx.recv() {
                    Ok(m) => Some(m),
                    Err(_) => break,
                }
            };
            match msg {
                Some(Mesaj::Kapat) => break,
                Some(Mesaj::Komut(k, r)) => {
                    let y = self.isle(k, &r);
                    if let Some(y) = y {
                        let _ = r.send(y);
                    }
                }
                Some(Mesaj::Derlendi { surum, sonuc }) => self.derlendi(surum, sonuc),
                None => self.dilim(),
            }
        }
        // Kapanış: süren derleme iptal edilir ve beklenir (NASM süreci öldürülür, kum temizlenir).
        if let Some(d) = self.derleme.take() {
            d.iptal.store(true, Ordering::Relaxed);
            let _ = d.is.join();
        }
        if let (Some(j), Some(m)) = (self.j.take(), self.m.as_mut()) {
            j.stop(m);
        }
    }

    fn yanit(&self, veri: Veri) -> Result<Yanit, LabHata> {
        Ok(Yanit { oturum: self.oturum, nesil: self.nesil, asama: self.asama, neden: self.neden, veri })
    }

    fn gecersiz(&self, k: &Komut) -> Result<Yanit, LabHata> {
        Err(LabHata::GecersizDurum { asama: self.asama, komut: k.ad() })
    }

    /// Bir komutu işler. Derleme gibi geç yanıtlananlarda None döner (yanıt sonra gönderilir).
    fn isle(&mut self, k: Komut, r: &Sender<Result<Yanit, LabHata>>) -> Option<Result<Yanit, LabHata>> {
        use Asama::*;
        let a = self.asama;
        let yuklu = matches!(a, Hazir | Calisiyor | Duraklatildi | Bitti);
        Some(match k {
            Komut::Assemble { kaynak, surum } => {
                if a == Calisiyor {
                    return Some(self.gecersiz(&Komut::Assemble { kaynak, surum }));
                }
                self.derle(kaynak, surum, r.clone());
                return None;
            }
            Komut::Run if matches!(a, Hazir | Duraklatildi) => self.baslat(None),
            Komut::Continue if a == Duraklatildi => self.baslat(None),
            Komut::RunToCursor { satir } if matches!(a, Hazir | Duraklatildi) => match self.satir_adres.get(&satir) {
                Some(&ofs) => self.baslat(Some((linear(LAB_SEG, ofs), Neden::Imlec { satir }))),
                None => Err(LabHata::KomutDegil { satir }),
            },
            Komut::Pause if a == Calisiyor => {
                self.duraklat(Neden::Duraklat);
                self.gorunum()
            }
            Komut::Pause => self.yanit(Veri::Yok),
            Komut::Stop if matches!(a, Calisiyor | Duraklatildi | Bitti) => {
                self.yukle();
                self.gorunum()
            }
            Komut::Reset if matches!(a, Hazir | Duraklatildi | Bitti) => {
                self.yukle();
                self.gorunum()
            }
            Komut::StepInto if matches!(a, Hazir | Duraklatildi) => {
                self.tek_adim();
                self.gorunum()
            }
            Komut::StepOver if matches!(a, Hazir | Duraklatildi) => match self.cagri_sonu() {
                Some(hedef) => self.baslat(Some((hedef, Neden::AdimAtlandi))),
                None => {
                    self.tek_adim();
                    self.gorunum()
                }
            },
            Komut::StepBack if matches!(a, Duraklatildi | Bitti) => self.geri(),
            Komut::Breakpoint { satir, acik } if a != Bos && a != Derleniyor => {
                if !self.satir_adres.contains_key(&satir) {
                    Err(LabHata::KomutDegil { satir })
                } else {
                    if acik {
                        self.kesmeler.insert(satir);
                    } else {
                        self.kesmeler.remove(&satir);
                    }
                    self.kesme_adreslerini_kur();
                    self.yanit(Veri::KesmeNoktalari(self.kesmeler.iter().copied().collect()))
                }
            }
            Komut::Registers if yuklu => self.gorunum(),
            Komut::Flags if yuklu => {
                let f = self.m.as_ref().unwrap().cpu_flags();
                self.yanit(Veri::Bayraklar(Bayraklar::coz(f)))
            }
            Komut::Memory { segment, ofset, uzunluk } if yuklu => {
                if uzunluk == 0 || uzunluk > BELLEK_OKUMA || ofset as usize + uzunluk > 0x1_0000 {
                    Err(LabHata::AralikHatasi(format!(
                        "uzunluk 1..={BELLEK_OKUMA} olmalı ve kesim sınırını (FFFFh) aşmamalı"
                    )))
                } else {
                    let m = self.m.as_ref().unwrap();
                    let bas = linear(segment, ofset);
                    let baytlar = (0..uzunluk).map(|i| m.mem((bas + i) & 0xF_FFFF)).collect();
                    self.yanit(Veri::Bellek { fiziksel: (bas & 0xF_FFFF) as u32, baytlar })
                }
            }
            Komut::Stack { sozcuk } if yuklu => {
                if sozcuk == 0 || sozcuk > YIGIN_SOZCUK {
                    Err(LabHata::AralikHatasi(format!("sözcük sayısı 1..={YIGIN_SOZCUK} olmalı")))
                } else {
                    self.yigin(sozcuk)
                }
            }
            Komut::PortEvents { baslangic } if yuklu => {
                let ev = self.ports.state().events;
                self.yanit(Veri::Portlar(ev.into_iter().enumerate().skip(baslangic).collect()))
            }
            Komut::PortInput { port, baytlar } if matches!(a, Bos | Hazir | Bitti) => {
                self.port_girdi.retain(|(p, _)| *p != port);
                self.port_girdi.push((port, baytlar));
                if self.program.is_some() {
                    self.yukle();
                }
                self.yanit(Veri::Yok)
            }
            k => self.gecersiz(&k),
        })
    }

    fn derle(&mut self, kaynak: String, surum: u64, yanit: Sender<Result<Yanit, LabHata>>) {
        if let Some(d) = self.derleme.take() {
            d.iptal.store(true, Ordering::Relaxed);
            let _ = d.yanit.send(Err(LabHata::DerlemeIptal));
            // İş parçacığı beklenmez; sonucu sürüm denetimiyle atılır.
        }
        // Eski program geçersiz: başarısız derleme sonrası yanlışlıkla çalıştırılamaz.
        self.program = None;
        self.asama = Asama::Derleniyor;
        self.neden = None;
        let iptal = Arc::new(AtomicBool::new(false));
        let (i2, tx, lim) = (iptal.clone(), self.tx.clone(), self.ayar.nasm.clone());
        let is = std::thread::spawn(move || {
            let sonuc = nasm::assemble_cancel(&kaynak, &lim, &i2);
            let _ = tx.send(Mesaj::Derlendi { surum, sonuc });
        });
        self.derleme = Some(Derleme { surum, iptal, yanit, is });
    }

    fn derlendi(&mut self, surum: u64, sonuc: Result<Program, Failure>) {
        let Some(d) = self.derleme.take_if(|d| d.surum == surum) else {
            return; // eski derlemenin gecikmiş sonucu
        };
        let _ = d.is.join();
        match sonuc {
            Ok(p) => {
                self.adres_satir.clear();
                self.satir_adres.clear();
                self.uzunluk.clear();
                for l in p.satirlar.iter().filter(|l| l.tur == Kind::Komut && l.uzunluk > 0) {
                    self.adres_satir.entry(l.adres).or_insert(l.satir);
                    self.satir_adres.entry(l.satir).or_insert(l.adres);
                    self.uzunluk.insert(l.adres, l.uzunluk);
                }
                // Var olmayan satırlardaki kesme noktaları düşer.
                self.kesmeler.retain(|s| self.satir_adres.contains_key(s));
                let veri = Veri::Derlendi { bayt: p.bytes.len(), satir: p.satirlar.len(), uyari: p.uyarilar.len() };
                self.program = Some(p);
                if self.m.is_none() {
                    self.m = Some(Machine::new_8086());
                }
                self.yukle();
                let _ = d.yanit.send(self.yanit(veri));
            }
            Err(e) => {
                self.asama = Asama::Bos;
                let _ = d.yanit.send(Err(LabHata::Derleme(e)));
            }
        }
    }

    /// Programı yükler ya da baştan yükler (Reset, Stop). Geçmiş silinir, nesil artar.
    fn yukle(&mut self) {
        let p = self.program.as_ref().expect("program yok");
        let m = self.m.as_mut().expect("makine yok");
        if let Some(j) = self.j.take() {
            j.stop(m);
        }
        m.load_seg(&p.bytes, Init { ds: LAB_SEG, ss: LAB_SEG, sp: 0xFFFE }, LAB_SEG, p.org);
        let girdi: Vec<(u16, &[u8])> = self.port_girdi.iter().map(|(p, b)| (*p, b.as_slice())).collect();
        self.ports = SharedPorts::with_inputs(&girdi);
        m.attach_ports(Box::new(self.ports.clone()));
        self.j = Some(Journal::start(m, self.ayar.gecmis));
        self.kesme_adreslerini_kur();
        self.nesil += 1;
        self.asama = Asama::Hazir;
        self.neden = None;
        self.gecici = None;
        self.onceki = None;
    }

    fn kesme_adreslerini_kur(&mut self) {
        self.kesme_adres = self.kesmeler.iter().map(|s| linear(LAB_SEG, self.satir_adres[s])).collect();
    }

    fn cs_ip(&mut self) -> (u16, u16) {
        let s = self.m.as_mut().unwrap().snapshot();
        (s.cs, s.ip)
    }

    /// Bir adım; işlemci durumu değiştiyse (HLT, program sonu) Bitti.
    fn adim(&mut self) -> bool {
        let (m, j) = (self.m.as_mut().unwrap(), self.j.as_mut().unwrap());
        let r = j.step(m, &self.ports);
        let d = m.durum();
        if r != Outcome::Stepped || d != Durum::Hazir {
            self.asama = Asama::Bitti;
            self.neden = Some(Neden::Islemci(d));
            return false;
        }
        true
    }

    fn tek_adim(&mut self) {
        self.onceki = Some(self.m.as_mut().unwrap().snapshot());
        if self.adim() {
            self.asama = Asama::Duraklatildi;
            self.neden = Some(Neden::Adim);
        }
    }

    fn geri(&mut self) -> Result<Yanit, LabHata> {
        let (m, j) = (self.m.as_mut().unwrap(), self.j.as_mut().unwrap());
        if j.pos() == 0 {
            return Err(LabHata::GecmisSiniri { en_eski: Some(0) });
        }
        let once = m.snapshot();
        match j.back(m, &self.ports) {
            Ok(()) => {
                self.onceki = Some(once);
                self.asama = Asama::Duraklatildi;
                self.neden = Some(Neden::GeriAdim);
                self.gorunum()
            }
            Err(RewindError::BeforeHistory { earliest }) => Err(LabHata::GecmisSiniri { en_eski: earliest }),
            Err(RewindError::Future) => unreachable!(),
        }
    }

    /// Geçerli komut CALL ya da INT ise dönüş adresi (fiziksel).
    fn cagri_sonu(&mut self) -> Option<usize> {
        let (cs, ip) = self.cs_ip();
        if cs != LAB_SEG {
            return None;
        }
        let m = self.m.as_ref().unwrap();
        let op = m.mem(linear(cs, ip));
        let modrm = m.mem(linear(cs, ip.wrapping_add(1)));
        let cagri = matches!(op, 0xE8 | 0x9A | 0xCC | 0xCD | 0xCE)
            || (op == 0xFF && matches!((modrm >> 3) & 7, 2 | 3));
        let uz = *self.uzunluk.get(&ip)?;
        cagri.then(|| linear(cs, ip.wrapping_add(uz)))
    }

    fn baslat(&mut self, hedef: Option<(usize, Neden)>) -> Result<Yanit, LabHata> {
        self.onceki = Some(self.m.as_mut().unwrap().snapshot());
        self.gecici = hedef;
        self.calisma_adim = 0;
        self.ilk_atla = true;
        self.asama = Asama::Calisiyor;
        self.neden = None;
        self.son_olay = Instant::now();
        self.olay_gonder();
        self.yanit(Veri::Yok)
    }

    fn duraklat(&mut self, n: Neden) {
        self.asama = Asama::Duraklatildi;
        self.neden = Some(n);
        self.gecici = None;
    }

    /// Calisiyor iken bir dilim yürütür.
    fn dilim(&mut self) {
        let t = Instant::now();
        for i in 0..DILIM_ADIM {
            if !self.ilk_atla {
                let lin = {
                    let (cs, ip) = self.cs_ip();
                    linear(cs, ip)
                };
                if let Some((a, n)) = self.gecici {
                    if a == lin {
                        self.duraklat(n);
                        break;
                    }
                }
                if self.kesme_adres.contains(&lin) {
                    let satir = self.adres_satir.get(&((lin - linear(LAB_SEG, 0)) as u16)).copied().unwrap_or(0);
                    self.duraklat(Neden::KesmeNoktasi { satir });
                    break;
                }
            }
            self.ilk_atla = false;
            if !self.adim() {
                self.gecici = None;
                break;
            }
            self.calisma_adim += 1;
            if self.calisma_adim >= self.ayar.adim_siniri {
                self.asama = Asama::Bitti;
                self.neden = Some(Neden::AdimSiniri);
                break;
            }
            if i % 256 == 255 && t.elapsed() >= self.ayar.dilim {
                break;
            }
        }
        if self.asama != Asama::Calisiyor || self.son_olay.elapsed() >= self.ayar.olay_araligi {
            self.olay_gonder();
        }
    }

    fn olay_gonder(&mut self) {
        self.son_olay = Instant::now();
        let adim = self.j.as_ref().map(|j| j.pos()).unwrap_or(0);
        if let Some(o) = &self.olay {
            let _ = o.send(Olay { oturum: self.oturum, nesil: self.nesil, asama: self.asama, neden: self.neden, adim });
        }
    }

    fn gorunum(&mut self) -> Result<Yanit, LabHata> {
        let s = self.m.as_mut().unwrap().snapshot();
        let satir = (s.cs == LAB_SEG).then(|| self.adres_satir.get(&s.ip).copied()).flatten();
        let degisen = match &self.onceki {
            Some(o) => [
                ("ax", o.ax != s.ax),
                ("bx", o.bx != s.bx),
                ("cx", o.cx != s.cx),
                ("dx", o.dx != s.dx),
                ("sp", o.sp != s.sp),
                ("bp", o.bp != s.bp),
                ("si", o.si != s.si),
                ("di", o.di != s.di),
                ("cs", o.cs != s.cs),
                ("ds", o.ds != s.ds),
                ("es", o.es != s.es),
                ("ss", o.ss != s.ss),
                ("ip", o.ip != s.ip),
                ("flags", o.flags != s.flags),
            ]
            .into_iter()
            .filter_map(|(n, d)| d.then_some(n))
            .collect(),
            None => Vec::new(),
        };
        // Son adımın yazma kancası kayıtları (geri adımdan sonra boş sayılır).
        let bellek_degisen = if self.neden == Some(Neden::Adim) {
            let (m, j) = (self.m.as_mut().unwrap(), self.j.as_ref().unwrap());
            j.last_writes(m).iter().filter(|w| w.old != w.new).take(64).map(|w| (w.addr, w.old, w.new)).collect()
        } else {
            Vec::new()
        };
        let adim = self.j.as_ref().map(|j| j.pos()).unwrap_or(0);
        let g = Gorunum { yazmaclar: s, degisen, onceki: self.onceki.clone(), satir, adim, bellek_degisen };
        self.yanit(Veri::Gorunum(Box::new(g)))
    }

    fn yigin(&mut self, n: usize) -> Result<Yanit, LabHata> {
        let s = self.m.as_mut().unwrap().snapshot();
        let m = self.m.as_ref().unwrap();
        let v = (0..n)
            .map(|i| {
                let ofs = s.sp.wrapping_add(2 * i as u16);
                let a = linear(s.ss, ofs);
                let w = m.mem(a & 0xF_FFFF) as u16 | (m.mem((a + 1) & 0xF_FFFF) as u16) << 8;
                // Bir CALL'un hemen arkasını gösteren sözcük: dönüş adresi olabilir.
                let donus = self
                    .uzunluk
                    .iter()
                    .find(|(adr, uz)| adr.wrapping_add(**uz) == w && matches!(m.mem(linear(LAB_SEG, **adr)), 0xE8 | 0xFF))
                    .and_then(|_| self.adres_satir.get(&w).copied());
                (ofs, w, donus)
            })
            .collect();
        self.yanit(Veri::Yigin(v))
    }
}
