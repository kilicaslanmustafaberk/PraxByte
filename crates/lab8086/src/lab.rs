//! Gerçek 8086 laboratuvarı oturum katmanı (`research/cpu-fizibilite/lab-mimari.md`).
//!
//! 0.6C.14F'de prototipte geliştirildi, 0.6C.14G'de bu sandığa taşındı; masaüstü uygulaması
//! (`apps/desktop/src-tauri/src/lab.rs`) Tauri komutlarından bu katmanı çağırır:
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
//! 0.6C.14F.2 eklemeleri:
//! - Boş kesme vektörü koruması (PraxByte eğitim tercihi, gerçek 8086 davranışı değildir): INT n,
//!   INT 3, INTO, bölme hatası ya da tek adım (TF) kesmesi adresi 0000:0000 olan bir vektöre
//!   geçerse adım geri alınır ve yürütme açıklamayla durdurulur. Program kendi vektörünü
//!   tanımladıysa kesme olduğu gibi yürür.
//! - Step Over yığın çerçevesini denetler (özyinelemede iç çerçevenin dönüşünde durmaz).
//! - Bayrak etkisi (`bayrak.rs`): son komutun belirlediği ve tanımsız bıraktığı bayraklar ile
//!   şu anda değeri tanımsız olan bayraklar görünüme eklenir.
//! - Oturum iş parçacığındaki panic yakalanır: bekleyen her isteğe hata yanıtı gider, oturum
//!   `Asama::Hata` olur ve kapatılmalıdır. Derleme iş parçacığındaki panic derleme hatası olur.
//! - Olay kuyruğu sınırlıdır (`OLAY_KUYRUGU`); dolarsa olay atılır ve sayılır (`Olay::kayip`).
//!
//! Laboratuvarda BIOS, DOS ve aygıt yoktur; kesme vektör tablosu boştur. HLT, `Durum::Durdu`
//! olarak açıklanır (0.6C.14D.3).

use crate::bayrak::{self, Etki, Once};
use crate::kanca::{Journal, Limits as GecmisSiniri, Outcome, Policy, RewindError};
use crate::nasm::{self, Diag, Failure, Kind, Program};
use crate::ports::{Event, SharedPorts};
use crate::reference::linear;
use crate::{flag, Durum, Init, Machine, Snapshot};
use marty_core::cpu_common::Register16 as R;
use std::collections::{BTreeSet, HashMap, HashSet, VecDeque};
use std::panic::{catch_unwind, AssertUnwindSafe};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc::{self, Receiver, Sender, SyncSender, TryRecvError, TrySendError};
use std::sync::{Arc, Mutex};
use std::thread::JoinHandle;
use std::time::{Duration, Instant};

/// Laboratuvar kod düzeni: .COM benzeri tek kesim (CS = DS = ES = SS), varsayılan ORG 100h (K46).
pub const LAB_SEG: u16 = 0x0100;
/// Bir dilimde en çok yürütülen komut sayısı.
pub const DILIM_ADIM: usize = 4096;
/// Bellek okuma isteğinin üst sınırı (bayt) ve yığın görünümünün üst sınırı (sözcük).
pub const BELLEK_OKUMA: usize = 4096;
pub const YIGIN_SOZCUK: usize = 64;
/// 0.6C.14H.1: bir geçmiş isteğinde en çok bu kadar adım kaydı gönderilir.
pub const GECMIS_SAYFA: usize = 200;
/// Olay kanalı için önerilen kapasite (`std::sync::mpsc::sync_channel`).
pub const OLAY_KUYRUGU: usize = 64;
/// Hata enjeksiyonu bu derlemede açık mı. Ürün derlemesi bunun kapalı olduğunu denetler.
pub const HATA_ENJEKSIYONU: bool = cfg!(feature = "hata-enjeksiyonu");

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
            // K46: varsayılan 100 000 adım. Bellek kaydı sınırı (kayıt başına 4 bayt, en çok
            // 1 MiB) adım başına yazımın yüksek olduğu programlarda geçmişi ayrıca sınırlar.
            gecmis: GecmisSiniri { max_steps: 100_000, max_mem_records: 1 << 18, policy: Policy::DropOldest },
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
    /// Oturum iş parçacığı beklenmedik bir hatayla durdu; oturum kapatılıp yenisi açılmalı.
    Hata,
}

/// Boş vektöre geçmek üzere olan kesmenin kaynağı.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum KesmeKaynagi {
    Int,
    Int3,
    Into,
    BolmeHatasi,
    TekAdim,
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
    /// Tanımsız kesme vektörü. `geri_alindi` false ise geçmiş yetersiz olduğu için kesmeye
    /// giriş geri alınamadı; işlemci vektör adresinde durduruldu, orada komut yürütülmedi.
    BosKesme { vektor: u8, kaynak: KesmeKaynagi, geri_alindi: bool },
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
            Neden::BosKesme { vektor, kaynak, geri_alindi } => {
                let v = *vektor;
                let bas = match kaynak {
                    KesmeKaynagi::Int => format!("INT {v:02X}h komutu {v:02X}h numaralı kesme vektörünü kullanacaktı"),
                    KesmeKaynagi::Int3 => "INT 3 komutu 3 numaralı kesme vektörünü kullanacaktı".into(),
                    KesmeKaynagi::Into => "INTO komutu, OF = 1 olduğu için 4 numaralı kesme vektörünü kullanacaktı".into(),
                    KesmeKaynagi::BolmeHatasi => "Bölme hatası oluşacaktı (bölen sıfır ya da bölüm hedefe sığmıyor); \
                                                 8086 bu durumda 0 numaralı kesme vektörünü kullanır"
                        .into(),
                    KesmeKaynagi::TekAdim => "Tuzak bayrağı (TF) açık olduğu için bu komuttan sonra 1 numaralı \
                                             tek adım kesmesi oluşacaktı"
                        .into(),
                };
                let son = if *geri_alindi {
                    "PraxByte denetimsiz yürütmeyi önlemek için komutu geri aldı ve programı durdurdu \
                     (eğitim tercihi). Geri adım atabilir ya da sıfırlayabilirsiniz."
                } else {
                    "Geçmiş yetersiz olduğu için kesmeye giriş geri alınamadı; işlemci vektör adresinde \
                     durduruldu ve oradaki baytlar yürütülmedi. Sıfırlayın."
                };
                format!(
                    "{bas}, ancak bu vektör tanımlı değil (vektör tablosundaki adres 0000:0000). \
                     Laboratuvarda BIOS, DOS ve aygıt yoktur; vektör tablosunu yalnız programınız doldurur. \
                     Gerçek 8086 bu durumda 0000:0000 adresindeki baytları komut olarak yürütürdü. {son} \
                     Kendi kesme yordamınızı kullanmak için yordamın adresini 0000:{:04X}h konumuna \
                     (önce ofset, sonra kesim) yazın.",
                    v as u16 * 4
                )
            }
        }
    }
}

/// Hata enjeksiyonu (yalnız `hata-enjeksiyonu` özelliğiyle, dayanıklılık sınamaları için).
#[cfg(feature = "hata-enjeksiyonu")]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Enjeksiyon {
    /// Komut işlenirken oturum iş parçacığında panic.
    IslemciPanik,
    /// Sonraki çalıştırma diliminde panic.
    CalisirkenPanik,
    /// Sonraki derleme iş parçacığında panic.
    DerlemePanik,
    /// İş parçacığı yanıt vermeden sonlanır (kanal kopması).
    YanitsizKapan,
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
    /// 0.6C.14H.1: port işlemleri (IN/OUT komutu başına bir kayıt, genişlik işlem kodundan).
    PortOps { baslangic: usize },
    /// 0.6C.14H.1: geçmiş kayıtları; `baslangic` adım numarasından en çok `adet` kayıt.
    History { baslangic: u64, adet: usize },
    /// Sanal port giriş kuyruğu; Bos, Hazir ya da Bitti iken. Sonraki yüklemede uygulanır.
    PortInput { port: u16, baytlar: Vec<u8> },
    /// Yüklü programın komut satırları ve adresleri (kaynak satırı eşleştirmesi).
    SourceMap,
    #[cfg(feature = "hata-enjeksiyonu")]
    Enjekte(Enjeksiyon),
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
            Komut::PortOps { .. } => "Read Port Operations",
            Komut::History { .. } => "Read History",
            Komut::PortInput { .. } => "Port Input",
            Komut::SourceMap => "Source Map",
            #[cfg(feature = "hata-enjeksiyonu")]
            Komut::Enjekte(_) => "Inject",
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
    /// Şu anda değeri tanımsız olan bayraklar (Intel belgesine göre). Arayüz bunların değerini
    /// kesin doğru olarak göstermemelidir.
    pub tanimsiz: Vec<&'static str>,
    /// Son yürütülen komutun bayrak etkisi (geçmişin başında yok).
    pub son_komut: Option<Etki>,
}

impl Bayraklar {
    fn coz(f: u16, tanimsiz: u16, son_komut: Option<Etki>) -> Self {
        let b = |n: u16| f & (1 << n) != 0;
        Bayraklar {
            cf: b(0),
            pf: b(2),
            af: b(4),
            zf: b(6),
            sf: b(7),
            tf: b(8),
            if_: b(9),
            df: b(10),
            of: b(11),
            tanimsiz: bayrak::adlar(tanimsiz),
            son_komut,
        }
    }
}

/// 0.6C.14H.1: bir IN ya da OUT komutunun port işlemi. 16 bitlik işlem iki bayt olayından
/// (port ve port+1) oluşur ve tek kayıt olarak verilir.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct PortIslem {
    /// İlk bayt olayının sıra numarası (`PortEvents` dizini).
    pub sira: usize,
    /// İşlemi yapan adım (geçmişten düşmüşse yok).
    pub adim: Option<u64>,
    pub giris: bool,
    pub port: u16,
    pub deger: u16,
    /// 8 ya da 16; işlemin adımı geçmişten düştüyse bilinmez (yok).
    pub genislik: Option<u8>,
    /// Girişte bütün baytlar kuyruktan mı geldi (yoksa FFh okundu).
    pub tanimli: bool,
}

/// 0.6C.14H.1: geçmişteki bir adım.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct GecmisKaydi {
    pub adim: u64,
    pub once: Snapshot,
    pub sonra: Snapshot,
    /// Yürütülen komutun kaynak satırı (kod kesimi dışındaysa yok).
    pub satir: Option<usize>,
    pub bellek: Vec<(u32, u8, u8)>,
    pub bellek_toplam: u32,
    pub portlar: Vec<PortIslem>,
    /// Adımın bayrak etkisi ve sonrasındaki tanımsız maske (izde varsa).
    pub etki: Option<(Etki, u16)>,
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
    /// Şu anda değeri tanımsız olan bayrakların maskesi (FLAGS düzeninde).
    pub tanimsiz_bayrak: u16,
    /// Son yürütülen komutun bayrak etkisi.
    pub son_etki: Option<Etki>,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Veri {
    Yok,
    /// `uyarilar`: NASM uyarıları (Türkçe açıklama ve özgün ileti ayrı, satıra bağlı).
    Derlendi { bayt: usize, satir: usize, uyari: usize, uyarilar: Vec<Diag> },
    Gorunum(Box<Gorunum>),
    Bellek { fiziksel: u32, baytlar: Vec<u8> },
    /// (SS içindeki ofset, sözcük, CALL dönüş adresiyse hedef satır)
    Yigin(Vec<(u16, u16, Option<usize>)>),
    Bayraklar(Bayraklar),
    Portlar(Vec<(usize, Event)>),
    PortIslemleri(Vec<PortIslem>),
    /// `en_eski`: geçmişte okunabilen ilk adım numarası; `son`: şu anki adım.
    Gecmis { en_eski: u64, son: u64, kayitlar: Vec<GecmisKaydi> },
    KesmeNoktalari(Vec<usize>),
    /// Komut satırları: (satır, kod kesimindeki ofset, bayt uzunluğu), satır sırasıyla.
    Satirlar(Vec<(usize, u16, u16)>),
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Yanit {
    pub oturum: u64,
    pub nesil: u32,
    /// Yüklü programın kaynak sürümü (`Komut::Assemble::surum`); program yoksa 0.
    pub surum: u64,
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
    /// Oturum iş parçacığı beklenmedik biçimde sonlandı; oturum kullanılamaz.
    IslemciHatasi(String),
    /// İşletim sistemi kaynağı (iş parçacığı) alınamadı.
    Sistem(String),
}

/// Çalışırken yayımlanan durum olayı.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Olay {
    pub oturum: u64,
    pub nesil: u32,
    /// Yüklü programın kaynak sürümü; program yoksa 0.
    pub surum: u64,
    /// Oturumdaki olay sıra numarası (1'den başlar; atılan olaylar da numara alır). Arayüz
    /// sırası geriye giden olayı atar; aradaki boşluk kayıp olay demektir.
    pub sira: u64,
    pub asama: Asama,
    pub neden: Option<Neden>,
    pub adim: u64,
    /// Kuyruk dolu olduğu için bu oturumda şimdiye kadar atılan olay sayısı. Sıfırdan büyükse
    /// arayüz durumu `Registers` ile yeniden okumalıdır.
    pub kayip: u64,
}

enum Mesaj {
    Komut(Komut, Sender<Result<Yanit, LabHata>>),
    Derlendi { surum: u64, sonuc: Result<Program, Failure> },
    Kapat,
}

type HataYeri = Arc<Mutex<Option<String>>>;

struct Oturum {
    id: u64,
    tx: Sender<Mesaj>,
    is: Option<JoinHandle<()>>,
    hata: HataYeri,
}

/// Oturum kayıt defteri (Tauri durumunda tutulacak nesne).
#[derive(Default)]
pub struct Lab {
    sayac: u64,
    etkin: Option<Oturum>,
}

fn hata_al(h: &HataYeri) -> Option<String> {
    h.lock().unwrap_or_else(|e| e.into_inner()).clone()
}

impl Lab {
    /// Yeni oturum açar; açık oturum varsa önce kapatılır. İşlemci ilk başarılı derlemede kurulur.
    /// Olay kanalı sınırlı olmalıdır (`mpsc::sync_channel(OLAY_KUYRUGU)`).
    pub fn ac(&mut self, ayar: Ayar, olay: Option<SyncSender<Olay>>) -> Result<u64, LabHata> {
        if let Some(o) = self.etkin.take() {
            kapat_oturum(o);
        }
        self.sayac += 1;
        let id = self.sayac;
        let (tx, rx) = mpsc::channel();
        let tx_ic = tx.clone();
        let hata: HataYeri = Arc::default();
        let h2 = hata.clone();
        let is = std::thread::Builder::new()
            .name(format!("praxbyte-lab-{id}"))
            .spawn(move || Is::yeni(id, ayar, olay, tx_ic, h2).dongu(rx))
            .map_err(|e| LabHata::Sistem(format!("laboratuvar iş parçacığı başlatılamadı: {e}")))?;
        self.etkin = Some(Oturum { id, tx, is: Some(is), hata });
        Ok(id)
    }

    pub fn etkin(&self) -> Option<u64> {
        self.etkin.as_ref().map(|o| o.id)
    }

    /// İsteği bırakır, yanıtı beklemez (Tauri'de eşzamansız komut). Yanıt kanaldan okunur;
    /// kanal yanıtsız kapanırsa oturum sonlanmıştır (`kapat` ile kapatılmalı).
    pub fn gonder(&self, oturum: u64, k: Komut) -> Result<Receiver<Result<Yanit, LabHata>>, LabHata> {
        let o = self.oturum(oturum)?;
        let (rtx, rrx) = mpsc::channel();
        if o.tx.send(Mesaj::Komut(k, rtx)).is_err() {
            return Err(LabHata::IslemciHatasi(
                hata_al(&o.hata).unwrap_or_else(|| "oturum iş parçacığı sonlanmış".into()),
            ));
        }
        Ok(rrx)
    }

    /// İsteği gönderir ve yanıtı bekler. Oturum iş parçacığı çöktüyse oturum kapatılır.
    pub fn komut(&mut self, oturum: u64, k: Komut) -> Result<Yanit, LabHata> {
        let rrx = match self.gonder(oturum, k) {
            Err(LabHata::IslemciHatasi(n)) => return Err(self.cokmus_kapat(n)),
            r => r?,
        };
        match rrx.recv() {
            Ok(Err(LabHata::IslemciHatasi(n))) => Err(self.cokmus_kapat(n)),
            Ok(y) => y,
            Err(_) => Err(self.cokmus_kapat("oturum iş parçacığı yanıt vermeden sonlandı".into())),
        }
    }

    /// `gonder` ile bırakılan isteğin yanıt kanalı yanıtsız koptuysa ya da `IslemciHatasi`
    /// geldiyse çağrılır: çökmüş oturumu kapatır ve kaydedilen nedeni döndürür. Oturum artık
    /// etkin değilse yalnız verilen neden döner.
    pub fn cokmus_oturumu_kapat(&mut self, oturum: u64, varsayilan: String) -> LabHata {
        if self.etkin() != Some(oturum) {
            return LabHata::IslemciHatasi(varsayilan);
        }
        self.cokmus_kapat(varsayilan)
    }

    fn cokmus_kapat(&mut self, varsayilan: String) -> LabHata {
        let o = self.etkin.take().expect("etkin oturum");
        let kayit = hata_al(&o.hata);
        let join = kapat_oturum(o);
        LabHata::IslemciHatasi(kayit.or(join).unwrap_or(varsayilan))
    }

    /// Etkin oturumu kayıttan hemen çıkarır; kapatma (iş parçacığını bekleme) ayrı bir iş
    /// parçacığında yapılır, çağıran beklemez. O iş parçacığı başlatılamazsa kanal düşer ve
    /// oturum iş parçacığı yine kendiliğinden sonlanır. Oturum yoksa None.
    pub fn birak(&mut self) -> Option<JoinHandle<()>> {
        let o = self.etkin.take()?;
        std::thread::Builder::new()
            .name(format!("praxbyte-lab-{}-kapanis", o.id))
            .spawn(move || {
                kapat_oturum(o);
            })
            .ok()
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

fn panik_iletisi(p: &(dyn std::any::Any + Send)) -> String {
    p.downcast_ref::<String>()
        .cloned()
        .or_else(|| p.downcast_ref::<&str>().map(|s| s.to_string()))
        .unwrap_or_else(|| "panic".into())
}

/// Kapatma iletisi gönderir ve iş parçacığını bekler. Yakalanmamış panic olduysa iletisini döndürür.
fn kapat_oturum(mut o: Oturum) -> Option<String> {
    let _ = o.tx.send(Mesaj::Kapat);
    match o.is.take().map(|h| h.join()) {
        Some(Err(p)) => Some(panik_iletisi(&*p)),
        _ => None,
    }
}

#[derive(Clone, Copy)]
struct Gecici {
    adres: usize,
    neden: Neden,
    /// Step Over: çağrı anındaki (SS, SP). Dönüş adresinde ancak yığın bu düzeye (ya da üstüne)
    /// dönmüşse durulur; özyinelemede iç çerçevenin dönüşü atlanır.
    cerceve: Option<(u16, u16)>,
}

/// Oturum iş parçacığının durumu.
struct Is {
    oturum: u64,
    nesil: u32,
    asama: Asama,
    neden: Option<Neden>,
    ayar: Ayar,
    olay: Option<SyncSender<Olay>>,
    kayip: u64,
    sira: u64,
    /// Yüklü programın kaynak sürümü.
    surum: u64,
    hata: HataYeri,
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
    gecici: Option<Gecici>,
    calisma_adim: u64,
    ilk_atla: bool,
    son_olay: Instant,
    onceki: Option<Snapshot>,
    derleme: Option<Derleme>,
    /// Geçmişle hizalı: her adımın bayrak etkisi ve adımdan sonraki tanımsız bayrak maskesi.
    bayrak_iz: VecDeque<(Etki, u16)>,
    /// Geçmişten düşen en yeni adımdan sonraki tanımsız maske.
    bayrak_taban: u16,
    enjekte_calisirken: bool,
    enjekte_derleme: bool,
    yanitsiz_kapan: bool,
}

struct Derleme {
    surum: u64,
    iptal: Arc<AtomicBool>,
    yanit: Sender<Result<Yanit, LabHata>>,
    is: Option<JoinHandle<()>>,
}

/// Komut öncesi CS:IP'deki baytlardan olası kesmeler (vektör, kaynak).
fn kesme_adaylari(kod: &[u8; 8], flags: u16) -> [Option<(u8, KesmeKaynagi)>; 2] {
    let mut i = 0;
    while i < 7 && matches!(kod[i], 0x26 | 0x2E | 0x36 | 0x3E | 0xF0 | 0xF1 | 0xF2 | 0xF3) {
        i += 1;
    }
    let reg = (kod[i + 1] >> 3) & 7;
    let komut = match kod[i] {
        0xCD => Some((kod[i + 1], KesmeKaynagi::Int)),
        0xCC => Some((3, KesmeKaynagi::Int3)),
        0xCE if flags & flag::OF != 0 => Some((4, KesmeKaynagi::Into)),
        0xF6 | 0xF7 if reg >= 6 => Some((0, KesmeKaynagi::BolmeHatasi)),
        0xD4 => Some((0, KesmeKaynagi::BolmeHatasi)),
        _ => None,
    };
    let tuzak = (flags & flag::TF != 0).then_some((1, KesmeKaynagi::TekAdim));
    [komut, tuzak]
}

/// Bayt olaylarını port işlemlerine çevirir. `araliklar`: (olay aralığı, adım, genişlik).
/// 16 bitlik bir işlemin iki bayt olayı (port, port+1; aynı yön) tek kayıtta birleşir.
/// Hiçbir adıma bağlanamayan olayların genişliği bilinmez ve tek tek verilir.
fn port_islemleri(ev: &[Event], araliklar: &[(std::ops::Range<usize>, u64, u8)], kapsam: std::ops::Range<usize>) -> Vec<PortIslem> {
    let tek = |i: usize, adim: Option<u64>, genislik: Option<u8>| match ev[i] {
        Event::In { port, value, defined } => PortIslem { sira: i, adim, giris: true, port, deger: value as u16, genislik, tanimli: defined },
        Event::Out { port, value } => PortIslem { sira: i, adim, giris: false, port, deger: value as u16, genislik, tanimli: true },
    };
    let mut adimi: HashMap<usize, (u64, u8, usize)> = HashMap::new();
    for (r, adim, io) in araliklar {
        for i in r.clone() {
            adimi.insert(i, (*adim, *io, r.end));
        }
    }
    let mut out = Vec::new();
    let mut i = kapsam.start;
    while i < kapsam.end.min(ev.len()) {
        match adimi.get(&i) {
            Some(&(adim, 16, son)) if i + 1 < son => {
                let (a, b) = (tek(i, None, None), tek(i + 1, None, None));
                if a.giris == b.giris && b.port == a.port.wrapping_add(1) {
                    out.push(PortIslem {
                        deger: a.deger | (b.deger << 8),
                        adim: Some(adim),
                        genislik: Some(16),
                        tanimli: a.tanimli && b.tanimli,
                        ..a
                    });
                    i += 2;
                    continue;
                }
                out.push(tek(i, Some(adim), None));
            }
            Some(&(adim, 8, _)) => out.push(tek(i, Some(adim), Some(8))),
            Some(&(adim, _, _)) => out.push(tek(i, Some(adim), None)),
            None => out.push(tek(i, None, None)),
        }
        i += 1;
    }
    out
}

fn sozcuk(m: &Machine, a: usize) -> u16 {
    m.mem(a & 0xF_FFFF) as u16 | (m.mem((a + 1) & 0xF_FFFF) as u16) << 8
}

impl Is {
    fn yeni(oturum: u64, ayar: Ayar, olay: Option<SyncSender<Olay>>, tx: Sender<Mesaj>, hata: HataYeri) -> Is {
        Is {
            oturum,
            nesil: 0,
            asama: Asama::Bos,
            neden: None,
            ayar,
            olay,
            kayip: 0,
            sira: 0,
            surum: 0,
            hata,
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
            bayrak_iz: VecDeque::new(),
            bayrak_taban: 0,
            enjekte_calisirken: false,
            enjekte_derleme: false,
            yanitsiz_kapan: false,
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
            // Panic, iş parçacığını değil yalnız bu oturumu sonlandırır (`coktu`).
            match msg {
                Some(Mesaj::Kapat) => break,
                Some(Mesaj::Komut(k, r)) => match catch_unwind(AssertUnwindSafe(|| self.isle(k, &r))) {
                    Ok(Some(y)) => {
                        let _ = r.send(y);
                    }
                    Ok(None) => {}
                    Err(p) => return self.coktu(&*p, Some(&r), &rx),
                },
                Some(Mesaj::Derlendi { surum, sonuc }) => {
                    if let Err(p) = catch_unwind(AssertUnwindSafe(|| self.derlendi(surum, sonuc))) {
                        return self.coktu(&*p, None, &rx);
                    }
                }
                None => {
                    if let Err(p) = catch_unwind(AssertUnwindSafe(|| self.dilim())) {
                        return self.coktu(&*p, None, &rx);
                    }
                }
            }
            if self.yanitsiz_kapan {
                break;
            }
        }
        self.derlemeyi_bitir(None);
        if let (Some(j), Some(m)) = (self.j.take(), self.m.as_mut()) {
            j.stop(m);
        }
    }

    /// Süren derleme iptal edilir ve beklenir (NASM süreci öldürülür, kum temizlenir). Bekleyen
    /// derleme isteği çökmede `IslemciHatasi`, olağan kapanışta `DerlemeIptal` alır (0.6C.14G;
    /// önceden yanıtsız kalıp kanal kopması olarak görünüyordu).
    fn derlemeyi_bitir(&mut self, hata: Option<&str>) {
        if let Some(mut d) = self.derleme.take() {
            d.iptal.store(true, Ordering::Relaxed);
            let _ = d.yanit.send(Err(match hata {
                Some(h) => LabHata::IslemciHatasi(h.into()),
                None => LabHata::DerlemeIptal,
            }));
            if let Some(is) = d.is.take() {
                let _ = is.join();
            }
        }
    }

    /// Yakalanan panic: nedeni kaydeder, bekleyen her isteğe hata yanıtı verir, oturumu
    /// `Asama::Hata` yapar ve iş parçacığını bitirir. Yeni istekler `Lab` katmanında reddedilir.
    fn coktu(mut self, p: &(dyn std::any::Any + Send), r: Option<&Sender<Result<Yanit, LabHata>>>, rx: &Receiver<Mesaj>) {
        let n = format!("Laboratuvar oturumunda beklenmeyen hata: {}", panik_iletisi(p));
        *self.hata.lock().unwrap_or_else(|e| e.into_inner()) = Some(n.clone());
        if let Some(r) = r {
            let _ = r.send(Err(LabHata::IslemciHatasi(n.clone())));
        }
        self.derlemeyi_bitir(Some(&n));
        self.asama = Asama::Hata;
        self.neden = None;
        self.olay_gonder();
        while let Ok(m) = rx.try_recv() {
            if let Mesaj::Komut(_, r) = m {
                let _ = r.send(Err(LabHata::IslemciHatasi(n.clone())));
            }
        }
        // Makine ve geçmiş tutarsız olabilir; kanca kapatılmadan bırakılır (bellek serbest kalır).
    }

    fn yanit(&self, veri: Veri) -> Result<Yanit, LabHata> {
        Ok(Yanit { oturum: self.oturum, nesil: self.nesil, surum: self.surum, asama: self.asama, neden: self.neden, veri })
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
            #[cfg(feature = "hata-enjeksiyonu")]
            Komut::Enjekte(e) => match e {
                Enjeksiyon::IslemciPanik => panic!("enjekte edilen hata (işlemci iş parçacığı)"),
                Enjeksiyon::CalisirkenPanik => {
                    self.enjekte_calisirken = true;
                    self.yanit(Veri::Yok)
                }
                Enjeksiyon::DerlemePanik => {
                    self.enjekte_derleme = true;
                    self.yanit(Veri::Yok)
                }
                Enjeksiyon::YanitsizKapan => {
                    self.yanitsiz_kapan = true;
                    return None;
                }
            },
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
                Some(&ofs) => self.baslat(Some(Gecici {
                    adres: linear(LAB_SEG, ofs),
                    neden: Neden::Imlec { satir },
                    cerceve: None,
                })),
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
                Some(g) => self.baslat(Some(g)),
                None => {
                    self.tek_adim();
                    self.gorunum()
                }
            },
            Komut::StepBack if matches!(a, Duraklatildi | Bitti) => self.geri(),
            Komut::Breakpoint { satir, acik } if yuklu => {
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
                let son = self.bayrak_iz.back().map(|x| x.0);
                self.yanit(Veri::Bayraklar(Bayraklar::coz(f, self.tanimsiz(), son)))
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
            Komut::PortOps { baslangic } if yuklu => {
                let ev = self.ports.state().events;
                let araliklar = self.j.as_ref().unwrap().event_steps(ev.len());
                let v = port_islemleri(&ev, &araliklar, 0..ev.len()).into_iter().filter(|p| p.sira >= baslangic).collect();
                self.yanit(Veri::PortIslemleri(v))
            }
            Komut::History { baslangic, adet } if yuklu => {
                if adet == 0 || adet > GECMIS_SAYFA {
                    Err(LabHata::AralikHatasi(format!("kayıt sayısı 1..={GECMIS_SAYFA} olmalı")))
                } else {
                    self.gecmis(baslangic, adet)
                }
            }
            Komut::PortInput { port, baytlar } if matches!(a, Bos | Hazir | Bitti) => {
                self.port_girdi.retain(|(p, _)| *p != port);
                self.port_girdi.push((port, baytlar));
                if self.program.is_some() {
                    self.yukle();
                }
                self.yanit(Veri::Yok)
            }
            Komut::SourceMap if yuklu => {
                let mut v: Vec<(usize, u16, u16)> =
                    self.satir_adres.iter().map(|(&s, &a)| (s, a, self.uzunluk[&a])).collect();
                v.sort_unstable();
                self.yanit(Veri::Satirlar(v))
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
        self.surum = 0;
        self.asama = Asama::Derleniyor;
        self.neden = None;
        let iptal = Arc::new(AtomicBool::new(false));
        let (i2, tx, lim) = (iptal.clone(), self.tx.clone(), self.ayar.nasm.clone());
        let panik = std::mem::take(&mut self.enjekte_derleme);
        let is = std::thread::Builder::new()
            .name(format!("praxbyte-lab-{}-derleme", self.oturum))
            .spawn(move || {
                let sonuc = catch_unwind(AssertUnwindSafe(|| {
                    if panik {
                        panic!("enjekte edilen hata (derleme iş parçacığı)");
                    }
                    nasm::assemble_cancel(&kaynak, &lim, &i2)
                }))
                .unwrap_or_else(|p| {
                    Err(Failure::Sistem(format!(
                        "Derleme iş parçacığı beklenmedik biçimde sonlandı: {}",
                        panik_iletisi(&*p)
                    )))
                });
                let _ = tx.send(Mesaj::Derlendi { surum, sonuc });
            });
        match is {
            Ok(is) => self.derleme = Some(Derleme { surum, iptal, yanit, is: Some(is) }),
            Err(e) => {
                self.asama = Asama::Bos;
                let _ = yanit.send(Err(LabHata::Sistem(format!("derleme iş parçacığı başlatılamadı: {e}"))));
            }
        }
    }

    fn derlendi(&mut self, surum: u64, sonuc: Result<Program, Failure>) {
        let Some(mut d) = self.derleme.take_if(|d| d.surum == surum) else {
            return; // eski derlemenin gecikmiş sonucu
        };
        if let Some(is) = d.is.take() {
            let _ = is.join();
        }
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
                let veri = Veri::Derlendi {
                    bayt: p.bytes.len(),
                    satir: p.satirlar.len(),
                    uyari: p.uyarilar.len(),
                    uyarilar: p.uyarilar.clone(),
                };
                self.program = Some(p);
                self.surum = surum;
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
        self.bayrak_iz.clear();
        self.bayrak_taban = 0;
    }

    fn kesme_adreslerini_kur(&mut self) {
        self.kesme_adres = self.kesmeler.iter().map(|s| linear(LAB_SEG, self.satir_adres[s])).collect();
    }

    fn cs_ip(&mut self) -> (u16, u16) {
        let m = self.m.as_mut().unwrap();
        (m.r16(R::CS), m.cpu_ip())
    }

    fn tanimsiz(&self) -> u16 {
        self.bayrak_iz.back().map(|x| x.1).unwrap_or(self.bayrak_taban)
    }

    /// Bir adım. İşlemci durumu değiştiyse (HLT, program sonu) ya da boş kesme vektörüne
    /// geçilecekse Bitti ve false.
    fn adim(&mut self) -> bool {
        let onceki_tanimsiz = self.tanimsiz();
        let (m, j) = (self.m.as_mut().unwrap(), self.j.as_mut().unwrap());
        let (cs, ip, sp) = (m.r16(R::CS), m.cpu_ip(), m.r16(R::SP));
        let (flags, cx) = (m.cpu_flags(), m.r16(R::CX));
        let lin = linear(cs, ip);
        // Yalnız gereken baytlar okunur: önekler, işlem kodu ve bir bayt (ModRM ya da INT numarası).
        let mut kod = [0u8; 8];
        let mut k = 0;
        loop {
            kod[k] = m.mem((lin + k) & 0xF_FFFF);
            if k == 6 || !matches!(kod[k], 0x26 | 0x2E | 0x36 | 0x3E | 0xF0 | 0xF1 | 0xF2 | 0xF3) {
                kod[k + 1] = m.mem((lin + k + 1) & 0xF_FFFF);
                break;
            }
            k += 1;
        }
        let mut etki = bayrak::etki(&kod, Once { flags, cx });
        let adaylar = kesme_adaylari(&kod, flags);

        let r = j.step(m, &self.ports);
        let d = m.durum();
        if r != Outcome::Stepped || d != Durum::Hazir {
            if r == Outcome::Stepped {
                // HLT de bir komuttur; bayrak izi geçmişle hizalı kalmalı.
                self.bayrak_iz_ekle(etki, onceki_tanimsiz);
            }
            self.asama = Asama::Bitti;
            self.neden = Some(Neden::Islemci(d));
            return false;
        }

        // Kesmeye geçildi mi? Yeni CS:IP vektörün gösterdiği adres olmalı ve yığında kesme
        // çerçevesi bulunmalı (INT/INTO/bölme: SP 6 azalır; tek adım: yığındaki FLAGS'ta TF = 1).
        if adaylar.iter().any(Option::is_some) {
            let (cs2, ip2, ss2, sp2) = (m.r16(R::CS), m.cpu_ip(), m.r16(R::SS), m.r16(R::SP));
            for (v, kaynak) in adaylar.into_iter().flatten() {
                let hedef = (sozcuk(m, v as usize * 4 + 2), sozcuk(m, v as usize * 4));
                if (cs2, ip2) != hedef {
                    continue;
                }
                let alindi = match kaynak {
                    KesmeKaynagi::TekAdim => {
                        sozcuk(m, linear(ss2, sp2.wrapping_add(4))) & flag::TF != 0 && m.cpu_flags() & flag::TF == 0
                    }
                    _ => sp2 == sp.wrapping_sub(6),
                };
                if !alindi {
                    continue;
                }
                if hedef == (0, 0) {
                    let geri_alindi = j.back(m, &self.ports).is_ok();
                    self.asama = Asama::Bitti;
                    self.neden = Some(Neden::BosKesme { vektor: v, kaynak, geri_alindi });
                    if !geri_alindi {
                        self.bayrak_iz_ekle(etki.kesme_ile(), onceki_tanimsiz);
                    }
                    return false;
                }
                etki = etki.kesme_ile();
                break;
            }
        }
        self.bayrak_iz_ekle(etki, onceki_tanimsiz);
        true
    }

    fn bayrak_iz_ekle(&mut self, e: Etki, onceki: u16) {
        self.bayrak_iz.push_back((e, (onceki & !e.belirlenen) | e.tanimsiz));
        let saklanan = self.j.as_ref().map(|j| j.steps_stored()).unwrap_or(0);
        while self.bayrak_iz.len() > saklanan {
            if let Some((_, t)) = self.bayrak_iz.pop_front() {
                self.bayrak_taban = t;
            }
        }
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
                self.bayrak_iz.pop_back();
                self.onceki = Some(once);
                self.asama = Asama::Duraklatildi;
                self.neden = Some(Neden::GeriAdim);
                self.gorunum()
            }
            Err(RewindError::BeforeHistory { earliest }) => Err(LabHata::GecmisSiniri { en_eski: earliest }),
            Err(RewindError::Future) => unreachable!(),
        }
    }

    /// Geçerli komut CALL ya da INT ise dönüş noktası (fiziksel adres ve çağrı anındaki SS:SP).
    fn cagri_sonu(&mut self) -> Option<Gecici> {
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
        let cerceve = Some((m.r16(R::SS), m.r16(R::SP)));
        cagri.then(|| Gecici { adres: linear(cs, ip.wrapping_add(uz)), neden: Neden::AdimAtlandi, cerceve })
    }

    fn baslat(&mut self, hedef: Option<Gecici>) -> Result<Yanit, LabHata> {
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
        if std::mem::take(&mut self.enjekte_calisirken) {
            panic!("enjekte edilen hata (çalışma dilimi)");
        }
        let t = Instant::now();
        for i in 0..DILIM_ADIM {
            if !self.ilk_atla {
                let lin = {
                    let (cs, ip) = self.cs_ip();
                    linear(cs, ip)
                };
                if let Some(g) = self.gecici {
                    let m = self.m.as_ref().unwrap();
                    if g.adres == lin && g.cerceve.is_none_or(|(ss, sp)| m.r16(R::SS) == ss && m.r16(R::SP) >= sp) {
                        self.duraklat(g.neden);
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
                self.gecici = None;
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
            self.sira += 1;
            let ol = Olay {
                oturum: self.oturum,
                nesil: self.nesil,
                surum: self.surum,
                sira: self.sira,
                asama: self.asama,
                neden: self.neden,
                adim,
                kayip: self.kayip,
            };
            if let Err(TrySendError::Full(_)) = o.try_send(ol) {
                self.kayip += 1;
            }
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
        let g = Gorunum {
            yazmaclar: s,
            degisen,
            onceki: self.onceki.clone(),
            satir,
            adim,
            bellek_degisen,
            tanimsiz_bayrak: self.tanimsiz(),
            son_etki: self.bayrak_iz.back().map(|x| x.0),
        };
        self.yanit(Veri::Gorunum(Box::new(g)))
    }

    fn gecmis(&mut self, baslangic: u64, adet: usize) -> Result<Yanit, LabHata> {
        let ev = self.ports.state().events;
        let (m, j) = (self.m.as_mut().unwrap(), self.j.as_ref().unwrap());
        let (en_eski, son) = (j.oldest() + 1, j.pos());
        let kayitlar = j.records(m, baslangic, adet, ev.len());
        let iz = self.bayrak_iz.len() as u64;
        let kayitlar = kayitlar
            .into_iter()
            .map(|k| {
                let araliklar = [(k.events.clone(), k.step, k.io)];
                let portlar = port_islemleri(&ev, &araliklar, k.events.clone());
                // Bayrak izi en yeni adımlarla hizalıdır.
                let geri = son - k.step;
                let etki = (geri < iz).then(|| self.bayrak_iz[(iz - 1 - geri) as usize]);
                let satir = (k.pre.cs == LAB_SEG).then(|| self.adres_satir.get(&k.pre.ip).copied()).flatten();
                GecmisKaydi {
                    adim: k.step,
                    once: k.pre,
                    sonra: k.post,
                    satir,
                    bellek: k.mem,
                    bellek_toplam: k.mem_total,
                    portlar,
                    etki,
                }
            })
            .collect();
        self.yanit(Veri::Gecmis { en_eski, son, kayitlar })
    }

    fn yigin(&mut self, n: usize) -> Result<Yanit, LabHata> {
        let s = self.m.as_mut().unwrap().snapshot();
        let m = self.m.as_ref().unwrap();
        let v = (0..n)
            .map(|i| {
                let ofs = s.sp.wrapping_add(2 * i as u16);
                let w = sozcuk(m, linear(s.ss, ofs));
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
