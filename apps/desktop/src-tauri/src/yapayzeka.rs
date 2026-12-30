//! Yerel yapay zekâ öğretmeninin çalışma ortamı (0.9.6).
//!
//! Model, llama.cpp'nin `llama-server` programıyla ayrı bir süreçte çalışır. Uygulama onunla yalnız
//! bu bilgisayarın içinden (127.0.0.1), rastgele kapı ve her açılışta üretilen anahtarla konuşur;
//! ağdaki başka cihazlar erişemez. Süreç öğrenci isteyince açılır, bir süre kullanılmazsa kapanır ve
//! belleği geri verir. Bir iş nesnesine bağlıdır: PraxByte nasıl kapanırsa kapansın o da kapanır.
//!
//! Motor dosyaları her açılışta sabit özet listesiyle karşılaştırılır; listede olmayan DLL varsa
//! çalıştırılmaz. Model dosyası ilk kullanımda bir kez özetlenir. Modelin yazdığı metin yalnız
//! metindir: hiçbir komut, dosya ya da ayar işlevine bağlanmaz. Dosya indirme ve kaldırma `yapayzeka_indir.rs` içindedir.

use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use sha2::{Digest, Sha256};
use std::collections::BTreeMap;
use std::io::{BufRead, BufReader, Read, Write};
use std::net::{Ipv4Addr, SocketAddr, TcpListener, TcpStream};
use std::os::windows::io::AsRawHandle;
use std::os::windows::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter, Manager, State};
use windows_sys::Win32::Foundation::{CloseHandle, HANDLE};
use windows_sys::Win32::Security::Cryptography::{
    BCRYPT_USE_SYSTEM_PREFERRED_RNG, BCryptGenRandom,
};
use windows_sys::Win32::System::JobObjects::{
    AssignProcessToJobObject, CreateJobObjectW, JOB_OBJECT_LIMIT_ACTIVE_PROCESS,
    JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE, JOBOBJECT_EXTENDED_LIMIT_INFORMATION,
    JobObjectExtendedLimitInformation, SetInformationJobObject,
};

/// Model ve motor klasörünü değiştirir; testler ve elle kurulum içindir.
pub const DIR_OVERRIDE_ENV: &str = "PRAXBYTE_MODEL_KLASORU";
/// Yazılan yanıt parçaları bu olayla ana pencereye gider.
const OLAY: &str = "pb-yapay-zeka";
/// `<SHA-256> <dosya adı>` satırları: llama.cpp b13714, Windows x64 Vulkan paketi.
const MOTOR_LISTESI: &str = include_str!("../../../../tools/yerel-model/motor-b13714.txt");
const SUNUCU: &str = "llama-server.exe";

const CREATE_NO_WINDOW: u32 = 0x0800_0000;
const BELOW_NORMAL_PRIORITY: u32 = 0x4000;
const BAGLAM: &str = "8192";
const YUKLEME_SURESI: Duration = Duration::from_secs(180);
const YANIT_SURESI: Duration = Duration::from_secs(180);
/// Bu süre soru sorulmazsa model bellekten çıkarılır.
const BOSTA: Duration = Duration::from_secs(10 * 60);
const ISTEK_EN_COK: usize = 40_000;
const YANIT_EN_COK: usize = 24_000;
const JETON_EN_COK: u32 = 1500;

/// Tanınan model dosyaları. Başka dosya çalıştırılmaz.
pub struct Model {
    pub kimlik: &'static str,
    ad: &'static str,
    pub dosya: &'static str,
    pub boyut: u64,
    pub ozet: &'static str,
    /// Modeli yayımlayanın sabit sürümündeki adres; dosya değişse bile aynı içeriği verir.
    pub adres: &'static str,
    /// Çalışırken gereken yaklaşık RAM ve ekran kartı belleği (MB).
    ram_mb: u32,
    vram_mb: u32,
    /// Bellek değerleri bu uygulamayla ölçüldü mü, yoksa dosya boyutundan tahmin mi?
    olculdu: bool,
}
impl Model {
    pub fn bul(kimlik: &str) -> Result<&'static Model, Hata> {
        MODELLER
            .iter()
            .find(|m| m.kimlik == kimlik)
            .ok_or_else(|| hata("modelYok", "Bu model tanınmıyor."))
    }
}
pub const MODELLER: &[Model] = &[
    Model {
        kimlik: "gemma-4-e2b",
        ad: "Gemma 4 E2B",
        dosya: "gemma-4-E2B_q4_0-it.gguf",
        boyut: 3_349_516_256,
        ozet: "fa401b55b07ee70a54c6dae3903c783a6e65064312529ea57175cb5f8dec6634",
        adres: "https://huggingface.co/google/gemma-4-E2B-it-qat-q4_0-gguf/resolve/675cff42a74c774d6cb76f76d8eacb49b48c9b93/gemma-4-E2B_q4_0-it.gguf",
        ram_mb: 2600,
        vram_mb: 2200,
        olculdu: false,
    },
    Model {
        kimlik: "gemma-4-e4b",
        ad: "Gemma 4 E4B",
        dosya: "gemma-4-E4B_q4_0-it.gguf",
        boyut: 5_154_941_280,
        ozet: "676c35070db6dbe52f93e9c864ee0fba4eddea94b9c875d9cb10daff453fbaee",
        adres: "https://huggingface.co/google/gemma-4-E4B-it-qat-q4_0-gguf/resolve/4b4a2c1d584be7264f87aac328a1bc739ce81b6c/gemma-4-E4B_q4_0-it.gguf",
        ram_mb: 3600,
        vram_mb: 3100,
        olculdu: true,
    },
    Model {
        kimlik: "gemma-4-12b",
        ad: "Gemma 4 12B",
        dosya: "gemma-4-12b-it-qat-q4_0.gguf",
        boyut: 6_975_879_296,
        ozet: "93567e57a8fe10b23569b9d9ec38cd005deedf71e29477c421a4b83f418a538b",
        adres: "https://huggingface.co/google/gemma-4-12B-it-qat-q4_0-gguf/resolve/29d097773436b69ff9feafd636ab4cf873786537/gemma-4-12b-it-qat-q4_0.gguf",
        ram_mb: 1500,
        vram_mb: 8200,
        olculdu: false,
    },
];

#[derive(Debug, Clone, Serialize)]
pub struct Hata {
    /// `motorYok`, `motorBozuk`, `modelYok`, `modelBozuk`, `acilamadi`, `mesgul`, `kapali`,
    /// `istek`, `sure`, `baglanti`, `indirme`, `durdu`, `yer`, `kaldirilamadi`.
    kod: &'static str,
    ileti: String,
    /// Sorunu bildirirken gereken kısa teknik bilgi; kişisel yol içermez (0135-B).
    #[serde(skip_serializing_if = "Option::is_none")]
    ayrinti: Option<String>,
}
impl Hata {
    pub fn ayrintili(mut self, a: impl Into<String>) -> Self {
        self.ayrinti = Some(a.into());
        self
    }
    pub fn kod(&self) -> &'static str {
        self.kod
    }
}
pub fn hata(kod: &'static str, ileti: impl Into<String>) -> Hata {
    Hata {
        kod,
        ileti: ileti.into(),
        ayrinti: None,
    }
}

/// Kapanınca içindeki süreci sonlandıran iş nesnesi.
pub struct Is(HANDLE);
// Tanıtıcı yalnız kapatmak için kullanılır; iş parçacığına bağlı değildir.
unsafe impl Send for Is {}
impl Is {
    pub fn yeni() -> std::io::Result<Is> {
        let h = unsafe { CreateJobObjectW(std::ptr::null(), std::ptr::null()) };
        if h.is_null() {
            return Err(std::io::Error::last_os_error());
        }
        let is = Is(h);
        let mut b = JOBOBJECT_EXTENDED_LIMIT_INFORMATION::default();
        b.BasicLimitInformation.LimitFlags =
            JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE | JOB_OBJECT_LIMIT_ACTIVE_PROCESS;
        // Motor alt süreç başlatamaz.
        b.BasicLimitInformation.ActiveProcessLimit = 1;
        let ok = unsafe {
            SetInformationJobObject(
                h,
                JobObjectExtendedLimitInformation,
                (&raw const b).cast(),
                size_of::<JOBOBJECT_EXTENDED_LIMIT_INFORMATION>() as u32,
            )
        };
        if ok == 0 {
            return Err(std::io::Error::last_os_error());
        }
        Ok(is)
    }
    pub fn ekle(&self, c: &Child) -> std::io::Result<()> {
        if unsafe { AssignProcessToJobObject(self.0, c.as_raw_handle()) } == 0 {
            return Err(std::io::Error::last_os_error());
        }
        Ok(())
    }
}
impl Drop for Is {
    fn drop(&mut self) {
        unsafe { CloseHandle(self.0) };
    }
}

struct Calisan {
    model: &'static Model,
    kapi: u16,
    anahtar: String,
    islemci: bool,
    surec: Child,
    _is: Is,
    yukleme_ms: u64,
}
impl Drop for Calisan {
    fn drop(&mut self) {
        let _ = self.surec.kill();
        let _ = self.surec.wait();
    }
}

#[derive(Default)]
enum Durum {
    #[default]
    Kapali,
    Yukleniyor(&'static str),
    Hazir(Calisan),
    Hatali(Hata),
}

#[derive(Default)]
struct Ic {
    durum: Durum,
    /// Her açma ve kapatmada artar; geç biten bir yükleme eski isteği diriltemez.
    sira: u64,
    son_kullanim: Option<Instant>,
}

#[derive(Default, Clone)]
pub struct YapayZeka {
    kok: Option<PathBuf>,
    ic: Arc<Mutex<Ic>>,
    soruyor: Arc<AtomicBool>,
    /// Durdurulması istenen soru numarası.
    durdur: Arc<AtomicU64>,
    pub indirici: super::yapayzeka_indir::Indirici,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ModelDto {
    kimlik: &'static str,
    ad: &'static str,
    boyut: u64,
    var: bool,
    /// Yarım kalmış indirmenin boyutu.
    yarim: u64,
    ram_mb: u32,
    vram_mb: u32,
    olculdu: bool,
}
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DurumDto {
    /// `kapali`, `yukleniyor`, `hazir` ya da `hata`.
    durum: &'static str,
    model: Option<&'static str>,
    hata: Option<Hata>,
    motor: bool,
    modeller: Vec<ModelDto>,
    klasor: Option<String>,
    yukleme_ms: Option<u64>,
    /// Model yalnız işlemcide mi çalışıyor?
    islemci: bool,
    indirme: Option<super::yapayzeka_indir::Indirme>,
}

#[derive(Deserialize)]
pub struct Mesaj {
    rol: String,
    metin: String,
}
#[derive(Serialize, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct YanitDto {
    metin: String,
    /// `bitti`, `uzunluk` ya da `durduruldu`.
    son: &'static str,
    ilk_ms: Option<u64>,
    toplam_ms: u64,
    jeton: Option<u64>,
}
#[derive(Serialize, Clone)]
struct ParcaDto {
    no: u64,
    /// O ana kadarki bütün metin; kayıp parça sorun olmaz.
    metin: String,
}

pub fn klasor_coz(app_local: Option<PathBuf>) -> Option<PathBuf> {
    crate::sinama::klasor(DIR_OVERRIDE_ENV, app_local.map(|d| d.join("yapay-zeka")))
}

fn onalti(b: &[u8]) -> String {
    b.iter().map(|x| format!("{x:02x}")).collect()
}

pub fn dosya_ozeti(yol: &Path, dur: &dyn Fn() -> bool) -> std::io::Result<Option<String>> {
    let mut f = std::fs::File::open(yol)?;
    let mut h = Sha256::new();
    let mut t = vec![0u8; 4 << 20];
    loop {
        if dur() {
            return Ok(None);
        }
        let n = f.read(&mut t)?;
        if n == 0 {
            return Ok(Some(onalti(&h.finalize())));
        }
        h.update(&t[..n]);
    }
}

pub fn motor_listesi() -> BTreeMap<&'static str, &'static str> {
    MOTOR_LISTESI
        .lines()
        .filter_map(|l| l.trim().split_once(' '))
        .map(|(o, a)| (a.trim(), o))
        .collect()
}

/// Motor klasöründe yalnız listedeki dosyalar bulunmalı ve özetleri tutmalıdır.
pub fn motoru_denetle(klasor: &Path) -> Result<PathBuf, Hata> {
    let liste = motor_listesi();
    let l =
        std::fs::read_dir(klasor).map_err(|_| hata("motorYok", "Çalışma motoru bulunamadı."))?;
    let mut gorulen = 0;
    for d in l {
        let d = d.map_err(|e| hata("motorBozuk", e.to_string()))?;
        let ad = d.file_name().to_string_lossy().into_owned();
        // Lisans gibi metinler serbesttir; çalıştırılabilir içerik değildir.
        if !(ad.to_lowercase().ends_with(".exe") || ad.to_lowercase().ends_with(".dll")) {
            continue;
        }
        let Some(beklenen) = liste.get(ad.as_str()) else {
            return Err(hata("motorBozuk", format!("Tanınmayan dosya: {ad}")));
        };
        let o = dosya_ozeti(&d.path(), &|| false).map_err(|e| hata("motorBozuk", e.to_string()))?;
        if o.as_deref() != Some(*beklenen) {
            return Err(hata("motorBozuk", format!("Dosya değişmiş: {ad}")));
        }
        gorulen += 1;
    }
    if gorulen == 0 {
        return Err(hata("motorYok", "Çalışma motoru bulunamadı."));
    }
    if gorulen != liste.len() {
        return Err(hata(
            "motorBozuk",
            format!("{} dosya eksik.", liste.len() - gorulen),
        ));
    }
    Ok(klasor.join(SUNUCU))
}

fn degisim(yol: &Path) -> Option<String> {
    let m = std::fs::metadata(yol).ok()?;
    let t = m
        .modified()
        .ok()?
        .duration_since(std::time::UNIX_EPOCH)
        .ok()?;
    Some(format!("{} {}", m.len(), t.as_nanos()))
}

/// Modelin boyutu her açılışta, özeti ilk kullanımda ve dosya değiştiğinde denetlenir.
pub fn modeli_denetle(m: &Model, yol: &Path, dur: &dyn Fn() -> bool) -> Result<(), Hata> {
    let boyut = std::fs::metadata(yol)
        .map_err(|_| hata("modelYok", "Model dosyası bulunamadı."))?
        .len();
    if boyut != m.boyut {
        return Err(hata(
            "modelBozuk",
            "Dosyanın boyutu beklenenden farklı; indirme yarım kalmış olabilir.",
        ));
    }
    let isaret = yol.with_extension("dogrulandi");
    let simdi = degisim(yol).map(|d| format!("{} {d}", m.ozet));
    if simdi.is_some() && std::fs::read_to_string(&isaret).ok() == simdi {
        return Ok(());
    }
    match dosya_ozeti(yol, dur).map_err(|e| hata("modelBozuk", e.to_string()))? {
        None => Err(hata("kapali", "Yükleme durduruldu.")),
        Some(o) if o == m.ozet => {
            // İşaret yazılamazsa yalnız sonraki açılış yavaşlar.
            if let Some(s) = simdi {
                let _ = std::fs::write(isaret, s);
            }
            Ok(())
        }
        Some(_) => Err(hata(
            "modelBozuk",
            "Dosyanın özeti yayımlanan özetle uyuşmuyor. Dosyayı silip yeniden ekle.",
        )),
    }
}

pub fn anahtar_uret() -> Result<String, Hata> {
    let mut b = [0u8; 32];
    let s = unsafe {
        BCryptGenRandom(
            std::ptr::null_mut(),
            b.as_mut_ptr(),
            32,
            BCRYPT_USE_SYSTEM_PREFERRED_RNG,
        )
    };
    if s != 0 {
        return Err(hata("acilamadi", "Bağlantı anahtarı üretilemedi."));
    }
    Ok(onalti(&b))
}

fn baglan(kapi: u16) -> std::io::Result<TcpStream> {
    let s = TcpStream::connect_timeout(
        &SocketAddr::from((Ipv4Addr::LOCALHOST, kapi)),
        Duration::from_secs(2),
    )?;
    s.set_read_timeout(Some(Duration::from_millis(200)))?;
    s.set_write_timeout(Some(Duration::from_secs(10)))?;
    Ok(s)
}

/// Süre dolunca okuma "henüz veri yok" der; bu sırada `dur` sorulur. Veri kaybolmaz.
struct Bekleyen<'a> {
    s: TcpStream,
    dur: &'a dyn Fn() -> bool,
}
impl Read for Bekleyen<'_> {
    fn read(&mut self, t: &mut [u8]) -> std::io::Result<usize> {
        loop {
            match self.s.read(t) {
                Err(e)
                    if matches!(
                        e.kind(),
                        std::io::ErrorKind::WouldBlock | std::io::ErrorKind::TimedOut
                    ) =>
                {
                    if (self.dur)() {
                        return Err(std::io::Error::other("dur"));
                    }
                }
                r => {
                    if (self.dur)() {
                        return Err(std::io::Error::other("dur"));
                    }
                    return r;
                }
            }
        }
    }
}

/// HTTP yanıtının gövdesini satır satır okur; parçalı aktarımı (chunked) çözer.
struct Govde<R: Read> {
    r: BufReader<R>,
    parcali: bool,
    kalan: usize,
    bitti: bool,
}
impl<R: Read> Govde<R> {
    /// Durum kodunu ve gövdeyi döndürür.
    fn ac(r: R) -> std::io::Result<(u16, Govde<R>)> {
        let mut r = BufReader::new(r);
        let mut satir = String::new();
        r.by_ref().take(8192).read_line(&mut satir)?;
        let kod = satir
            .split(' ')
            .nth(1)
            .and_then(|x| x.parse().ok())
            .ok_or_else(|| std::io::Error::other("geçersiz yanıt"))?;
        let (mut parcali, mut uzunluk) = (false, None);
        for _ in 0..100 {
            satir.clear();
            r.by_ref().take(8192).read_line(&mut satir)?;
            let s = satir.trim();
            if s.is_empty() {
                break;
            }
            let Some((a, d)) = s.split_once(':') else {
                continue;
            };
            if a.eq_ignore_ascii_case("transfer-encoding") {
                parcali = d.to_ascii_lowercase().contains("chunked");
            } else if a.eq_ignore_ascii_case("content-length") {
                uzunluk = d.trim().parse().ok();
            }
        }
        Ok((
            kod,
            Govde {
                r,
                parcali,
                kalan: if parcali {
                    0
                } else {
                    uzunluk.unwrap_or(usize::MAX)
                },
                bitti: false,
            },
        ))
    }
}
impl<R: Read> Read for Govde<R> {
    fn read(&mut self, t: &mut [u8]) -> std::io::Result<usize> {
        if self.bitti || t.is_empty() {
            return Ok(0);
        }
        if self.kalan == 0 {
            if !self.parcali {
                return Ok(0);
            }
            let mut s = String::new();
            self.r.by_ref().take(64).read_line(&mut s)?;
            // Önceki parçanın sonundaki boş satır.
            if s.trim().is_empty() {
                s.clear();
                self.r.by_ref().take(64).read_line(&mut s)?;
            }
            self.kalan = usize::from_str_radix(s.trim().split(';').next().unwrap_or(""), 16)
                .map_err(std::io::Error::other)?;
            if self.kalan == 0 {
                self.bitti = true;
                return Ok(0);
            }
        }
        let n = t.len().min(self.kalan);
        let n = self.r.read(&mut t[..n])?;
        if n == 0 {
            self.bitti = true;
        } else if self.kalan != usize::MAX {
            self.kalan -= n;
        }
        Ok(n)
    }
}

fn saglik(kapi: u16, dur: &dyn Fn() -> bool) -> bool {
    let Ok(mut s) = baglan(kapi) else {
        return false;
    };
    if write!(
        s,
        "GET /health HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n"
    )
    .is_err()
    {
        return false;
    }
    let son = Instant::now() + Duration::from_secs(3);
    let dur = || dur() || Instant::now() > son;
    matches!(Govde::ac(Bekleyen { s, dur: &dur }), Ok((200, _)))
}

fn baslat(
    exe: &Path,
    model: &'static Model,
    model_yolu: &Path,
    islemci: bool,
    dur: &dyn Fn() -> bool,
) -> Result<Calisan, Hata> {
    let ac = |e: std::io::Error| hata("acilamadi", e.to_string());
    let t0 = Instant::now();
    let kapi = TcpListener::bind((Ipv4Addr::LOCALHOST, 0))
        .and_then(|l| l.local_addr())
        .map_err(ac)?
        .port();
    let anahtar = anahtar_uret()?;
    let is = Is::yeni().map_err(ac)?;
    let mut k = Command::new(exe);
    k.arg("-m").arg(model_yolu);
    k.args(["--host", "127.0.0.1", "--port", &kapi.to_string()]);
    k.args(["--offline", "--no-ui", "--no-slots", "--no-agent"]);
    k.args(["-c", BAGLAM, "-np", "1", "--cache-ram", "256"]);
    k.args(["--reasoning", "off"]);
    if islemci {
        k.args(["--device", "none"]);
    }
    // Ortam sıfırdan kurulur; motor kullanıcının değişkenlerini (anahtar, vekil sunucu) görmez.
    k.env_clear();
    for ad in [
        "SystemRoot",
        "SystemDrive",
        "windir",
        "TEMP",
        "TMP",
        "LOCALAPPDATA",
        "ProgramData",
        "NUMBER_OF_PROCESSORS",
    ] {
        if let Some(d) = std::env::var_os(ad) {
            k.env(ad, d);
        }
    }
    if let Some(s) = std::env::var_os("SystemRoot") {
        k.env("PATH", Path::new(&s).join("System32"));
    }
    // Anahtar komut satırında görünmesin diye ortamla verilir.
    k.env("LLAMA_API_KEY", &anahtar);
    if let Some(d) = exe.parent() {
        k.current_dir(d);
    }
    k.stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .creation_flags(CREATE_NO_WINDOW | BELOW_NORMAL_PRIORITY);
    let mut surec = k.spawn().map_err(ac)?;
    if let Err(e) = is.ekle(&surec) {
        let _ = surec.kill();
        let _ = surec.wait();
        return Err(ac(e));
    }
    // Son satırlar yalnız açılış hatasında gösterilir; öğrencinin sorusu bu akışta yazmaz.
    let son: Arc<Mutex<Vec<String>>> = Arc::default();
    if let Some(e) = surec.stderr.take() {
        let son = son.clone();
        std::thread::spawn(move || {
            let mut r = BufReader::new(e);
            let mut b = Vec::new();
            while r.read_until(b'\n', &mut b).is_ok_and(|n| n > 0) {
                let s = String::from_utf8_lossy(&b).trim().to_string();
                b.clear();
                if s.to_ascii_lowercase().contains("error") || s.contains("failed") {
                    let mut l = son.lock().unwrap_or_else(|e| e.into_inner());
                    l.push(s.chars().take(300).collect());
                    if l.len() > 5 {
                        l.remove(0);
                    }
                }
            }
        });
    }
    let mut c = Calisan {
        model,
        kapi,
        anahtar,
        islemci,
        surec,
        _is: is,
        yukleme_ms: 0,
    };
    loop {
        if dur() {
            return Err(hata("kapali", "Yükleme durduruldu."));
        }
        if let Ok(Some(_)) = c.surec.try_wait() {
            std::thread::sleep(Duration::from_millis(100));
            let l = son.lock().unwrap_or_else(|e| e.into_inner()).join(" · ");
            return Err(hata("acilamadi", l));
        }
        if saglik(kapi, dur) {
            c.yukleme_ms = t0.elapsed().as_millis() as u64;
            return Ok(c);
        }
        if t0.elapsed() > YUKLEME_SURESI {
            return Err(hata("sure", "Model zamanında açılmadı."));
        }
        std::thread::sleep(Duration::from_millis(150));
    }
}

/// İstek gövdesi. Roller, uzunluk ve jeton sınırı burada uygulanır.
fn istek_kur(mesajlar: &[Mesaj], en_cok: u32) -> Result<Value, Hata> {
    let toplam: usize = mesajlar.iter().map(|m| m.metin.chars().count()).sum();
    if mesajlar.is_empty() || toplam > ISTEK_EN_COK {
        return Err(hata("istek", "Soru boş ya da çok uzun."));
    }
    if mesajlar
        .iter()
        .any(|m| !matches!(m.rol.as_str(), "system" | "user" | "assistant"))
    {
        return Err(hata("istek", "Geçersiz ileti türü."));
    }
    Ok(json!({
        "messages": mesajlar.iter().map(|m| json!({"role": m.rol, "content": m.metin})).collect::<Vec<_>>(),
        "stream": true,
        "stream_options": {"include_usage": true},
        "max_tokens": en_cok.clamp(16, JETON_EN_COK),
        "temperature": 0.2,
        "top_p": 0.9,
        "cache_prompt": true,
    }))
}

/// Olay akışını (SSE) okur; her yeni metinde `parca` çağrılır.
fn akisi_oku(
    r: impl Read,
    t0: Instant,
    dur: &dyn Fn() -> bool,
    parca: &mut dyn FnMut(&str),
) -> Result<YanitDto, Hata> {
    let mut y = YanitDto {
        metin: String::new(),
        son: "bitti",
        ilk_ms: None,
        toplam_ms: 0,
        jeton: None,
    };
    let mut r = BufReader::new(r);
    let mut b = Vec::new();
    loop {
        b.clear();
        match r.read_until(b'\n', &mut b) {
            Ok(0) => break,
            Ok(_) => {}
            Err(_) if dur() => {
                y.son = "durduruldu";
                break;
            }
            Err(e) => return Err(hata("baglanti", e.to_string())),
        }
        let s = String::from_utf8_lossy(&b);
        let Some(v) = s.trim().strip_prefix("data:") else {
            continue;
        };
        if v.trim() == "[DONE]" {
            break;
        }
        let Ok(v) = serde_json::from_str::<Value>(v) else {
            continue;
        };
        if let Some(e) = v.get("error") {
            return Err(hata(
                "baglanti",
                e["message"].as_str().unwrap_or("").to_string(),
            ));
        }
        if let Some(n) = v["usage"]["completion_tokens"].as_u64() {
            y.jeton = Some(n);
        }
        let s = &v["choices"][0];
        if s["finish_reason"] == "length" {
            y.son = "uzunluk";
        }
        if let Some(m) = s["delta"]["content"].as_str().filter(|m| !m.is_empty()) {
            y.ilk_ms.get_or_insert(t0.elapsed().as_millis() as u64);
            y.metin.push_str(m);
            parca(&y.metin);
            if y.metin.len() > YANIT_EN_COK {
                y.son = "uzunluk";
                break;
            }
        }
    }
    y.toplam_ms = t0.elapsed().as_millis() as u64;
    Ok(y)
}

impl YapayZeka {
    pub fn yeni(kok: Option<PathBuf>) -> YapayZeka {
        YapayZeka {
            kok,
            ..Default::default()
        }
    }
    fn kilit(&self) -> MutexGuard<'_, Ic> {
        self.ic.lock().unwrap_or_else(|e| e.into_inner())
    }
    pub fn kok(&self) -> Option<&Path> {
        self.kok.as_deref()
    }
    pub fn acik_model(&self) -> Option<&'static str> {
        match &self.kilit().durum {
            Durum::Hazir(c) => Some(c.model.kimlik),
            Durum::Yukleniyor(m) => Some(m),
            _ => None,
        }
    }
    fn model_yolu(&self, m: &Model) -> Option<PathBuf> {
        Some(self.kok.as_ref()?.join("modeller").join(m.dosya))
    }

    pub fn durum(&self) -> DurumDto {
        let mut ic = self.kilit();
        // Motor kendiliğinden kapandıysa bir sonraki soruda değil, burada söylenir.
        if let Durum::Hazir(c) = &mut ic.durum
            && matches!(c.surec.try_wait(), Ok(Some(_)))
        {
            ic.durum = Durum::Hatali(hata(
                "acilamadi",
                "Çalışma motoru beklenmedik biçimde kapandı.",
            ));
        }
        let (durum, model, h, yukleme_ms, islemci) = match &ic.durum {
            Durum::Kapali => ("kapali", None, None, None, false),
            Durum::Yukleniyor(m) => ("yukleniyor", Some(*m), None, None, false),
            Durum::Hazir(c) => (
                "hazir",
                Some(c.model.kimlik),
                None,
                Some(c.yukleme_ms),
                c.islemci,
            ),
            Durum::Hatali(h) => ("hata", None, Some(h.clone()), None, false),
        };
        DurumDto {
            durum,
            model,
            hata: h,
            motor: self
                .kok
                .as_ref()
                .is_some_and(|k| k.join("motor").join(SUNUCU).is_file()),
            modeller: MODELLER
                .iter()
                .map(|m| ModelDto {
                    kimlik: m.kimlik,
                    ad: m.ad,
                    boyut: m.boyut,
                    var: self
                        .model_yolu(m)
                        .and_then(|y| std::fs::metadata(y).ok())
                        .is_some_and(|d| d.len() == m.boyut),
                    yarim: self
                        .model_yolu(m)
                        .and_then(|y| {
                            std::fs::metadata(super::yapayzeka_indir::yarim_yolu(&y)).ok()
                        })
                        .map_or(0, |d| d.len()),
                    ram_mb: m.ram_mb,
                    vram_mb: m.vram_mb,
                    olculdu: m.olculdu,
                })
                .collect(),
            klasor: self.kok.as_ref().map(|k| k.display().to_string()),
            yukleme_ms,
            islemci,
            indirme: self.indirici.durum(),
        }
    }

    /// Modeli açar ve hazır olana kadar bekler. Aynı model açıksa hemen döner.
    pub fn ac(&self, kimlik: &str, islemci: bool) -> Result<(), Hata> {
        let m = Model::bul(kimlik)?;
        let kok = self
            .kok
            .as_ref()
            .ok_or_else(|| hata("modelYok", "Model klasörü bulunamadı."))?;
        let sira = {
            let mut ic = self.kilit();
            match &ic.durum {
                Durum::Hazir(c) if c.model.kimlik == kimlik && c.islemci == islemci => {
                    ic.son_kullanim = Some(Instant::now());
                    return Ok(());
                }
                Durum::Yukleniyor(_) => {
                    return Err(hata("mesgul", "Bir model zaten yükleniyor."));
                }
                _ => {}
            }
            // Önceki model burada kapanır; iki model aynı anda belleğe alınmaz.
            ic.durum = Durum::Yukleniyor(m.kimlik);
            ic.sira += 1;
            ic.sira
        };
        let dur = || self.kilit().sira != sira;
        let r = motoru_denetle(&kok.join("motor")).and_then(|exe| {
            let yol = self.model_yolu(m).unwrap_or_default();
            modeli_denetle(m, &yol, &dur)?;
            baslat(&exe, m, &yol, islemci, &dur)
        });
        let mut ic = self.kilit();
        if ic.sira != sira {
            return Err(hata("kapali", "Yükleme durduruldu."));
        }
        match r {
            Ok(c) => {
                ic.durum = Durum::Hazir(c);
                ic.son_kullanim = Some(Instant::now());
                drop(ic);
                self.bosta_kapat(sira);
                Ok(())
            }
            Err(h) => {
                ic.durum = Durum::Hatali(h.clone());
                Err(h)
            }
        }
    }

    fn bosta_kapat(&self, sira: u64) {
        let ben = self.clone();
        std::thread::spawn(move || {
            loop {
                std::thread::sleep(Duration::from_secs(5));
                let mut ic = ben.kilit();
                if ic.sira != sira {
                    return;
                }
                if !ben.soruyor.load(Ordering::Acquire)
                    && ic.son_kullanim.is_none_or(|t| t.elapsed() > BOSTA)
                {
                    ic.sira += 1;
                    ic.durum = Durum::Kapali;
                    return;
                }
            }
        });
    }

    pub fn kapat(&self) {
        let mut ic = self.kilit();
        ic.sira += 1;
        ic.durum = Durum::Kapali;
    }

    pub fn sor(
        &self,
        no: u64,
        mesajlar: &[Mesaj],
        en_cok: u32,
        parca: &mut dyn FnMut(&str),
    ) -> Result<YanitDto, Hata> {
        let govde = istek_kur(mesajlar, en_cok)?.to_string();
        if self.soruyor.swap(true, Ordering::AcqRel) {
            return Err(hata("mesgul", "Önceki soru yanıtlanıyor."));
        }
        let r = self.sor_ic(no, &govde, parca);
        self.kilit().son_kullanim = Some(Instant::now());
        self.soruyor.store(false, Ordering::Release);
        r
    }
    fn sor_ic(&self, no: u64, govde: &str, parca: &mut dyn FnMut(&str)) -> Result<YanitDto, Hata> {
        let (kapi, anahtar, sira) = match &*self.kilit() {
            Ic {
                durum: Durum::Hazir(c),
                sira,
                ..
            } => (c.kapi, c.anahtar.clone(), *sira),
            _ => return Err(hata("kapali", "Model açık değil.")),
        };
        let t0 = Instant::now();
        let dur = || {
            self.durdur.load(Ordering::Acquire) == no
                || t0.elapsed() > YANIT_SURESI
                || self.kilit().sira != sira
        };
        let bag = |e: std::io::Error| hata("baglanti", e.to_string());
        let mut s = baglan(kapi).map_err(bag)?;
        write!(
            s,
            "POST /v1/chat/completions HTTP/1.1\r\nHost: 127.0.0.1\r\nAuthorization: Bearer {anahtar}\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{govde}",
            govde.len()
        )
        .map_err(bag)?;
        let (kod, g) = match Govde::ac(Bekleyen { s, dur: &dur }) {
            Ok(x) => x,
            Err(_) if dur() => {
                return Ok(YanitDto {
                    metin: String::new(),
                    son: "durduruldu",
                    ilk_ms: None,
                    toplam_ms: t0.elapsed().as_millis() as u64,
                    jeton: None,
                });
            }
            Err(e) => return Err(bag(e)),
        };
        if kod != 200 {
            let mut m = String::new();
            let _ = g.take(500).read_to_string(&mut m);
            return Err(hata("baglanti", format!("{kod} {m}")));
        }
        // Bağlantı kapanınca motor üretimi keser.
        akisi_oku(g, t0, &dur, parca)
    }
}

pub async fn arkada<T: Send + 'static>(
    f: impl FnOnce() -> Result<T, Hata> + Send + 'static,
) -> Result<T, Hata> {
    tauri::async_runtime::spawn_blocking(f)
        .await
        .map_err(|e| hata("baglanti", e.to_string()))?
}

#[tauri::command]
pub fn yz_durum(y: State<'_, YapayZeka>) -> DurumDto {
    y.durum()
}

#[tauri::command]
pub async fn yz_ac(y: State<'_, YapayZeka>, model: String, islemci: bool) -> Result<(), Hata> {
    let y = y.inner().clone();
    arkada(move || y.ac(&model, islemci)).await
}

#[tauri::command]
pub async fn yz_sor(
    app: AppHandle,
    y: State<'_, YapayZeka>,
    no: u64,
    mesajlar: Vec<Mesaj>,
    en_cok: u32,
) -> Result<YanitDto, Hata> {
    let y = y.inner().clone();
    arkada(move || {
        let mut son = Instant::now() - Duration::from_secs(1);
        y.sor(no, &mesajlar, en_cok, &mut |m| {
            // Saniyede en çok yirmi güncelleme; bütün metin gittiği için arası kaybolmaz.
            if son.elapsed() >= Duration::from_millis(50) {
                son = Instant::now();
                let _ = app.emit_to(
                    "main",
                    OLAY,
                    ParcaDto {
                        no,
                        metin: m.into(),
                    },
                );
            }
        })
    })
    .await
}

#[tauri::command]
pub fn yz_durdur(y: State<'_, YapayZeka>, no: u64) {
    y.durdur.store(no, Ordering::Release);
}

#[tauri::command]
pub async fn yz_kapat(y: State<'_, YapayZeka>) -> Result<(), Hata> {
    let y = y.inner().clone();
    arkada(move || {
        y.kapat();
        Ok(())
    })
    .await
}

/// Uygulama kapanırken modeli kapatır.
pub fn kapanis(app: &AppHandle) {
    let y = app.state::<YapayZeka>();
    y.indirici.durdur();
    y.kapat();
}

#[cfg(test)]
mod tests {
    use super::*;

    fn klasor(ad: &str) -> PathBuf {
        let k = std::env::temp_dir().join(format!("praxbyte-yz-{ad}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&k);
        std::fs::create_dir_all(&k).unwrap();
        k
    }

    #[test]
    fn motor_listesi_okunur_ve_sunucuyu_icerir() {
        let l = motor_listesi();
        assert!(l.contains_key(SUNUCU));
        assert!(l.values().all(|o| o.len() == 64));
        assert!(
            !l.contains_key("ggml-rpc.dll"),
            "ağ üzerinden hesaplama parçası alınmaz"
        );
    }

    #[test]
    fn degismis_eksik_ve_taninmayan_motor_calistirilmaz() {
        let k = klasor("motor");
        assert_eq!(motoru_denetle(&k.join("yok")).unwrap_err().kod, "motorYok");
        assert_eq!(motoru_denetle(&k).unwrap_err().kod, "motorYok");
        std::fs::write(k.join(SUNUCU), "sahte").unwrap();
        let h = motoru_denetle(&k).unwrap_err();
        assert_eq!(h.kod, "motorBozuk");
        assert!(h.ileti.contains("değişmiş"), "{}", h.ileti);
        std::fs::remove_file(k.join(SUNUCU)).unwrap();
        std::fs::write(k.join("version.dll"), "ek").unwrap();
        assert!(
            motoru_denetle(&k)
                .unwrap_err()
                .ileti
                .contains("version.dll")
        );
        std::fs::remove_dir_all(k).unwrap();
    }

    #[test]
    fn model_boyutu_ve_ozeti_denetlenir_sonuc_hatirlanir() {
        let k = klasor("model");
        let y = k.join("m.gguf");
        let m = Model {
            kimlik: "x",
            ad: "x",
            dosya: "m.gguf",
            boyut: 3,
            ozet: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
            adres: "",
            ram_mb: 0,
            vram_mb: 0,
            olculdu: false,
        };
        assert_eq!(
            modeli_denetle(&m, &y, &|| false).unwrap_err().kod,
            "modelYok"
        );
        std::fs::write(&y, "ab").unwrap();
        assert_eq!(
            modeli_denetle(&m, &y, &|| false).unwrap_err().kod,
            "modelBozuk"
        );
        std::fs::write(&y, "abd").unwrap();
        assert!(
            modeli_denetle(&m, &y, &|| false)
                .unwrap_err()
                .ileti
                .contains("özeti")
        );
        std::fs::write(&y, "abc").unwrap();
        assert_eq!(modeli_denetle(&m, &y, &|| true).unwrap_err().kod, "kapali");
        modeli_denetle(&m, &y, &|| false).unwrap();
        // İkinci denetim özet hesaplamaz: durdurma isteği bile sorulmaz.
        modeli_denetle(&m, &y, &|| panic!("yeniden özetlendi")).unwrap();
        std::fs::remove_dir_all(k).unwrap();
    }

    #[test]
    fn klasor_yoksa_uygulama_calisir_ve_model_acilmaz() {
        let y = YapayZeka::yeni(None);
        let d = y.durum();
        assert_eq!((d.durum, d.motor), ("kapali", false));
        assert!(d.modeller.iter().all(|m| !m.var));
        assert_eq!(y.ac("gemma-4-e4b", false).unwrap_err().kod, "modelYok");
        assert_eq!(y.ac("baska", false).unwrap_err().kod, "modelYok");
        let m = [Mesaj {
            rol: "user".into(),
            metin: "a".into(),
        }];
        assert_eq!(y.sor(1, &m, 100, &mut |_| {}).unwrap_err().kod, "kapali");
        y.kapat();
    }

    #[test]
    fn istek_sinirlari() {
        let m = |rol: &str, metin: String| Mesaj {
            rol: rol.into(),
            metin,
        };
        assert!(istek_kur(&[], 10).is_err());
        assert!(istek_kur(&[m("user", "a".repeat(ISTEK_EN_COK + 1))], 10).is_err());
        assert!(istek_kur(&[m("tool", "a".into())], 10).is_err());
        let v = istek_kur(&[m("user", "a".into())], 99_999).unwrap();
        assert_eq!(v["max_tokens"], JETON_EN_COK);
        assert!(v.get("tools").is_none());
    }

    #[test]
    fn parcali_akis_harf_ortasindan_bolunse_de_okunur() {
        let olay = "data: {\"choices\":[{\"delta\":{\"content\":\"Döngü \"}}]}\n\ndata: {\"choices\":[{\"delta\":{\"content\":\"şu\"},\"finish_reason\":\"length\"}]}\n\ndata: {\"choices\":[],\"usage\":{\"completion_tokens\":7}}\n\ndata: [DONE]\n\n";
        let b = olay.as_bytes();
        let mut ham = b"HTTP/1.1 200 OK\r\nTransfer-Encoding: chunked\r\n\r\n".to_vec();
        for p in b.chunks(5) {
            ham.extend(format!("{:x}\r\n", p.len()).bytes());
            ham.extend(p);
            ham.extend(b"\r\n");
        }
        ham.extend(b"0\r\n\r\n");
        let (kod, g) = Govde::ac(&ham[..]).unwrap();
        assert_eq!(kod, 200);
        let mut l = Vec::new();
        let y = akisi_oku(g, Instant::now(), &|| false, &mut |m| l.push(m.to_string())).unwrap();
        assert_eq!(
            (y.metin.as_str(), y.son, y.jeton),
            ("Döngü şu", "uzunluk", Some(7))
        );
        assert_eq!(l, ["Döngü ", "Döngü şu"]);
    }

    /// Y05: durdurulan yanıtın ardından gelen soru aynı motorda yanıtlanır. Motorun yerine yerel bir sahte sunucu,
    /// sürecinin yerine bekleyen bir Windows komutu konur; gerçek model kullanılmaz.
    #[test]
    fn durdurulan_yanittan_sonraki_soru_motora_gider() {
        let dinle = TcpListener::bind((Ipv4Addr::LOCALHOST, 0)).unwrap();
        let kapi = dinle.local_addr().unwrap().port();
        std::thread::spawn(move || {
            for s in dinle.incoming() {
                let mut s = s.unwrap();
                // Gerçek motor gibi tek sıra: önceki bağlantı bitmeden sıradaki istek okunmaz.
                let mut r = BufReader::new(s.try_clone().unwrap());
                let (mut satir, mut boy) = (String::new(), 0usize);
                while r.read_line(&mut satir).unwrap() > 2 {
                    if let Some(n) = satir.strip_prefix("Content-Length: ") {
                        boy = n.trim().parse().unwrap();
                    }
                    satir.clear();
                }
                let mut g = vec![0; boy];
                r.read_exact(&mut g).unwrap();
                let uzun = String::from_utf8_lossy(&g).contains("uzun");
                let _ = write!(s, "HTTP/1.1 200 OK\r\nConnection: close\r\n\r\n");
                for _ in 0..if uzun { 2000 } else { 1 } {
                    if write!(
                        s,
                        "data: {{\"choices\":[{{\"delta\":{{\"content\":\"parça \"}}}}]}}\n\n"
                    )
                    .is_err()
                    {
                        break;
                    }
                    std::thread::sleep(Duration::from_millis(5));
                }
                // Soket birden bırakılırsa Windows ara sıra temiz bitiş yerine 10054 verir;
                // önce yazma yönü kapanır, sonra istemcinin kapatması beklenir.
                let _ = s.shutdown(std::net::Shutdown::Write);
                let _ = std::io::copy(&mut r, &mut std::io::sink());
            }
        });
        let y = YapayZeka::yeni(None);
        let surec = Command::new("ping")
            .args(["-n", "60", "127.0.0.1"])
            .stdout(Stdio::null())
            .creation_flags(CREATE_NO_WINDOW)
            .spawn()
            .unwrap();
        y.kilit().durum = Durum::Hazir(Calisan {
            model: &MODELLER[0],
            kapi,
            anahtar: "sinama".into(),
            islemci: false,
            surec,
            _is: Is::yeni().unwrap(),
            yukleme_ms: 0,
        });
        let soru = |t: &str| {
            [Mesaj {
                rol: "user".into(),
                metin: t.into(),
            }]
        };
        for n in 0..5 {
            let (no, d) = (n * 2 + 1, y.durdur.clone());
            let r = y
                .sor(no, &soru("uzun"), 100, &mut |m| {
                    if m.len() > 20 {
                        d.store(no, Ordering::Release);
                    }
                })
                .unwrap();
            assert_eq!(r.son, "durduruldu");
            assert_eq!(y.durum().durum, "hazir");
            let r = y
                .sor(no + 1, &soru("dizi nedir"), 100, &mut |_| {})
                .unwrap();
            assert_eq!((r.metin.as_str(), r.son), ("parça ", "bitti"));
        }
        // Motor kapanınca soru sessizce yanıtsız kalmaz, nedeni döner.
        y.kapat();
        assert_eq!(
            y.sor(99, &soru("dizi"), 100, &mut |_| {}).unwrap_err().kod,
            "kapali"
        );
    }

    /// Gerçek motor ve modelle uçtan uca deneme. PRAXBYTE_MODEL_KLASORU verilirse çalışır.
    #[test]
    #[ignore = "gerçek model dosyası ister: PRAXBYTE_MODEL_KLASORU"]
    fn gercek_model_yanitlar_durur_ve_kapanir() {
        let y = YapayZeka::yeni(klasor_coz(None));
        y.ac("gemma-4-e4b", false).unwrap();
        let kapi = match &y.kilit().durum {
            Durum::Hazir(c) => c.kapi,
            _ => panic!("hazır değil"),
        };
        // Anahtarsız istek reddedilir.
        let mut s = baglan(kapi).unwrap();
        write!(
            s,
            "GET /v1/models HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n"
        )
        .unwrap();
        let kod = Govde::ac(Bekleyen { s, dur: &|| false }).unwrap().0;
        println!("anahtarsız: {kod}");
        let soru = |t: &str| {
            [Mesaj {
                rol: "user".into(),
                metin: t.into(),
            }]
        };
        let r = y
            .sor(
                1,
                &soru("Tek cümleyle: C++ dilinde int nedir?"),
                200,
                &mut |_| {},
            )
            .unwrap();
        println!("{r:?}");
        assert!(!r.metin.is_empty() && r.son == "bitti");
        let d = y.durdur.clone();
        let r = y
            .sor(2, &soru("Döngüleri çok uzun anlat."), 1500, &mut |m| {
                if m.len() > 60 {
                    d.store(2, Ordering::Release);
                }
            })
            .unwrap();
        assert_eq!(r.son, "durduruldu");
        assert!(y.sor(3, &soru("Merhaba de."), 20, &mut |_| {}).is_ok());
        y.kapat();
        std::thread::sleep(Duration::from_millis(300));
        assert!(baglan(kapi).is_err(), "motor kapanmadı");
    }
}
