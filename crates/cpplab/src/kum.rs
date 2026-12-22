//! İşletim sistemi yalıtımı (kum havuzu, sandbox). 0.7.3A: araştırma prototipinden
//! (`research/cpp-lab/kum-cpp`, 0.7.2C) ürüne aktarıldı.
//!
//! Ürün derlemesinde yalıtımsız çalıştırma yoktur: `Istek::yalitim == false` yalnız
//! `kontrol-kosusu` özelliğiyle (olumsuz sınamaların karşılaştırma koşusu) kabul edilir;
//! bu özellik release derlemesinde derleme hatası verir (lib.rs).
//!
//! crates/lab8086/src/kum.rs (NASM) tasarımından türetildi; C++ için şu farklar var:
//! - Standart girdi, çıktı ve hata akışı borularla (pipe) bağlanır. Yalnız bu üç uç
//!   PROC_THREAD_ATTRIBUTE_HANDLE_LIST ile aktarılır; başka tanıtıcı geçmez.
//! - Araç zinciri klasörüne erişim işe özel AppContainer kimliğine değil, adlandırılmış bir
//!   yeteneğe (capability) verilir. Derleyici süreci bu yeteneği taşır, öğrenci programı taşımaz.
//! - İşe özel profil ağacında yazma reddedilir, alan ayrıca gözetilir ve kapanışta silinir.
//!
//! Her çağrı: işe özel AppContainer profili → izin listesi (ACL) → iş nesnesi (Job Object) →
//! askıda olmadan, öznitelik listesiyle tek seferde oluşturma (AppContainer + iş listesi + alt
//! süreç yasağı + tanıtıcı listesi). Herhangi bir adım kurulamazsa süreç başlatılmaz.

use std::io::{Read, Write};
use std::os::windows::io::FromRawHandle;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU32, AtomicU64, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

#[derive(Clone, Debug)]
pub struct Sinir {
    /// Duvar saati süresi.
    pub sure: Duration,
    /// Süreç başına kullanıcı kipi CPU süresi (iş nesnesi uygular).
    pub cpu: Duration,
    /// Süreç başına kaydedilmiş bellek (commit) üst sınırı, bayt.
    pub bellek: usize,
    /// Standart çıktı ve hata akışının her biri için bayt sınırı.
    pub cikti: usize,
    /// Standart girdiye yazılabilecek en çok bayt.
    pub girdi: usize,
    /// Gözetilen klasör + profil klasörü + yazma hacmi sınırı. Kesin kota değildir.
    pub disk: u64,
}

impl Sinir {
    /// 0051 önerisi: çalıştırma 3 sn, CPU 2 sn, 128 MiB, çıktı 64 KiB, girdi 16 KiB, disk 16 MiB.
    pub fn calistirma() -> Sinir {
        Sinir {
            sure: Duration::from_secs(3),
            cpu: Duration::from_secs(2),
            bellek: 128 << 20,
            cikti: 64 << 10,
            girdi: 16 << 10,
            disk: 16 << 20,
        }
    }
    /// 0.7.3F önerisi (etkileşimli konsol prototipi): öğrencinin yazması için duvar süresi
    /// 120 sn. CPU (2 sn), bellek, çıktı ve toplam girdi sınırları çalıştırmayla aynıdır;
    /// girdi beklerken CPU harcanmadığından hesaplama süresi yine 2 sn ile sınırlıdır.
    pub fn etkilesimli() -> Sinir {
        Sinir {
            sure: Duration::from_secs(120),
            ..Sinir::calistirma()
        }
    }
    /// 0051 önerisi: derleme 15 sn, CPU 10 sn, 1 GiB, 128 MiB disk.
    pub fn derleme() -> Sinir {
        Sinir {
            sure: Duration::from_secs(15),
            cpu: Duration::from_secs(10),
            bellek: 1 << 30,
            cikti: 64 << 10,
            girdi: 0,
            disk: 128 << 20,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Durum {
    Bitti,
    ZamanAsimi,
    CpuSiniri,
    Iptal,
    CiktiSiniri,
    DiskSiniri,
}

#[derive(Debug)]
pub enum KumHata {
    /// AppContainer, ACL, iş nesnesi, boru ya da süreç kurulamadı; hiçbir şey çalıştırılmadı.
    Yalitim(String),
    /// Geçersiz istek (yol, argüman, girdi boyutu); çalıştırılmadı.
    Istek(String),
    Sistem(String),
}

impl std::fmt::Display for KumHata {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            KumHata::Yalitim(s) => write!(f, "yalıtım kurulamadı: {s}"),
            KumHata::Istek(s) => write!(f, "geçersiz istek: {s}"),
            KumHata::Sistem(s) => write!(f, "sistem hatası: {s}"),
        }
    }
}

#[derive(Debug)]
pub struct Sonuc {
    pub durum: Durum,
    pub cikis: u32,
    pub stdout: Vec<u8>,
    pub stderr: Vec<u8>,
    /// Süreç oluşturmadan çıkışa kadar geçen süre.
    pub sure: Duration,
    /// Profil, ACL, iş nesnesi, boru kurulumu (süreç oluşturmaya kadar).
    pub hazirlik: Duration,
    /// Süreç bittikten sonra okuyucuların kapanması ve profilin silinmesi.
    pub kapanis: Duration,
    pub tepe_bellek: usize,
    /// İş nesnesinin G/Ç yazma sayacı (dosya + boru).
    pub yazilan: u64,
    /// Gözetilen klasörlerde görülen en büyük toplam boyut.
    pub disk_tepe: u64,
    /// İş nesnesine giren toplam süreç sayısı.
    pub toplam_surec: u32,
    /// Durdurma isteğinden sürecin bitişine kadar geçen süre.
    pub durdurma: Option<Duration>,
    pub profil: String,
}

pub struct Istek<'a> {
    /// Mutlak yol; PATH araması yapılmaz.
    pub exe: &'a Path,
    pub argumanlar: &'a [String],
    pub cwd: &'a Path,
    /// Sürece verilen ortam; SystemRoot ve LOCALAPPDATA dışındaki her şey açıkça verilir.
    pub ortam: &'a [(String, String)],
    pub girdi: &'a [u8],
    /// İşe özel kimliğe verilecek klasör izinleri: (yol, yazma).
    pub izinler: &'a [(&'a Path, bool)],
    pub yetenekler: &'a [&'a Yetenek],
    /// false yalnız kontrol koşusu ve ölçüm içindir: AppContainer ve alt süreç yasağı kurulmaz.
    pub yalitim: bool,
    /// Bir süreçten fazlasına izin (yalnız yalitim=false kontrol koşusunda anlamlı).
    pub surec_siniri: u32,
    pub sinir: &'a Sinir,
    /// Disk gözetiminde boyutu ölçülecek klasör.
    pub izlenen: Option<&'a Path>,
    /// Süreç başlayınca kimliği buraya yazılır (çökme sınaması için).
    pub pid: Option<&'a AtomicU32>,
    /// Kısıtlı AppContainer (LPAC, 0.7.3A): süreç "Tüm uygulama paketleri" grubuna dahil
    /// edilmez; yalnız "Tüm kısıtlı uygulama paketleri"ne ve kendi kimliğine verilen erişimler
    /// geçerlidir.
    pub lpac: bool,
    /// 0.7.3F prototipi: çalışırken girdi gönderme ve canlı çıktı. `None` ise girdi bir kerede
    /// yazılır, çıktı yalnız sonuçta döner (önceki davranış).
    pub etkilesim: Option<&'a Etkilesim>,
}

/// Canlı çıktının geldiği akış.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Akis {
    Cikti,
    Hata,
}

/// Etkileşimli çalıştırmada ön yüze iletilen olaylar. Ayrı iş parçacıklarından gelir.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Olay {
    /// Çıktı sınırı içinde kalan yeni çıktı parçası.
    Veri(Akis, Vec<u8>),
    /// Süreç bir süredir CPU harcamıyor: girdi bekliyor olabilir (ya da uyuyor). `false`
    /// yeniden çalışmaya başladığını gösterir.
    Bekliyor(bool),
    /// Toplam girdi sınırı aşıldı; girdi kapatıldı (program dosya sonu görür).
    GirdiSiniri,
}

/// Girdi parçalarının geldiği kanal; `None` girdiyi kapatır.
pub type GirdiKanali = std::sync::mpsc::Receiver<Option<Vec<u8>>>;
/// Olayları alan işlev; okuyucu iş parçacıklarından çağrılır, beklemeden dönmelidir.
pub type OlayIsleyici = Arc<dyn Fn(Olay) + Send + Sync>;

/// Etkileşimli çalıştırma bağlantısı. Girdi kanalı çalıştırma başlarken bir kez alınır.
pub struct Etkilesim {
    pub girdi: Mutex<Option<GirdiKanali>>,
    pub olay: OlayIsleyici,
}

/// CPU süresi bu kadar değişmezse "girdi bekliyor olabilir" olayı gönderilir.
const BEKLEME_ESIGI: Duration = Duration::from_millis(200);

static SEQ: AtomicU64 = AtomicU64::new(0);
pub const PROFIL_ONEKI: &str = "PraxByte.Cpp.";
pub const KOK_ONEKI: &str = "praxbyte-cpp-";
const ISARET: &str = ".praxbyte-cpp";
const ISARET_BASI: &str = "PraxByte C++ yalıtım çalışma alanı";

pub(crate) fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

pub(crate) fn wide_path(p: &Path) -> Vec<u16> {
    use std::os::windows::ffi::OsStrExt;
    p.as_os_str()
        .encode_wide()
        .chain(std::iter::once(0))
        .collect()
}

#[allow(non_snake_case, clippy::upper_case_acronyms, dead_code)]
pub(crate) mod ffi {
    use std::ffi::c_void;

    #[repr(C)]
    pub struct SidAndAttributes {
        pub sid: *mut c_void,
        pub attributes: u32,
    }
    #[repr(C)]
    pub struct SecurityCapabilities {
        pub app_container_sid: *mut c_void,
        pub capabilities: *mut SidAndAttributes,
        pub capability_count: u32,
        pub reserved: u32,
    }
    #[repr(C)]
    pub struct StartupInfoW {
        pub cb: u32,
        pub reserved: *mut u16,
        pub desktop: *mut u16,
        pub title: *mut u16,
        pub pos: [u32; 7],
        pub flags: u32,
        pub show: u16,
        pub cb_reserved2: u16,
        pub reserved2: *mut u8,
        pub std: [isize; 3],
    }
    #[repr(C)]
    pub struct StartupInfoExW {
        pub si: StartupInfoW,
        pub attrs: *mut c_void,
    }
    #[repr(C)]
    pub struct ProcessInformation {
        pub process: isize,
        pub thread: isize,
        pub pid: u32,
        pub tid: u32,
    }
    #[repr(C)]
    pub struct SecurityAttributes {
        pub length: u32,
        pub sd: *mut c_void,
        pub inherit: i32,
    }
    #[repr(C)]
    pub struct TrusteeW {
        pub multiple: *mut c_void,
        pub multiple_op: i32,
        pub form: i32,
        pub ttype: i32,
        pub name: *mut c_void,
    }
    #[repr(C)]
    pub struct ExplicitAccessW {
        pub permissions: u32,
        pub mode: i32,
        pub inheritance: u32,
        pub trustee: TrusteeW,
    }

    extern "system" {
        pub fn InitializeProcThreadAttributeList(
            list: *mut c_void,
            count: u32,
            flags: u32,
            size: *mut usize,
        ) -> i32;
        pub fn UpdateProcThreadAttribute(
            list: *mut c_void,
            flags: u32,
            attr: usize,
            value: *mut c_void,
            size: usize,
            prev: *mut c_void,
            ret: *mut usize,
        ) -> i32;
        pub fn DeleteProcThreadAttributeList(list: *mut c_void);
        pub fn CreateProcessW(
            app: *const u16,
            cmd: *mut u16,
            pa: *mut c_void,
            ta: *mut c_void,
            inherit: i32,
            flags: u32,
            env: *mut c_void,
            cwd: *const u16,
            si: *mut StartupInfoW,
            pi: *mut ProcessInformation,
        ) -> i32;
        pub fn CreatePipe(
            r: *mut isize,
            w: *mut isize,
            sa: *mut SecurityAttributes,
            size: u32,
        ) -> i32;
        pub fn SetHandleInformation(h: isize, mask: u32, flags: u32) -> i32;
        pub fn WaitForSingleObject(h: isize, ms: u32) -> u32;
        pub fn WaitForMultipleObjects(n: u32, h: *const isize, all: i32, ms: u32) -> u32;
        pub fn CreateWaitableTimerExW(
            attr: *mut c_void,
            name: *const u16,
            flags: u32,
            access: u32,
        ) -> isize;
        pub fn SetWaitableTimer(
            h: isize,
            due: *const i64,
            period_ms: i32,
            f: *mut c_void,
            arg: *mut c_void,
            resume: i32,
        ) -> i32;
        pub fn GetExitCodeProcess(h: isize, code: *mut u32) -> i32;
        pub fn CloseHandle(h: isize) -> i32;
        pub fn GetDiskFreeSpaceExW(
            yol: *const u16,
            kullanilabilir: *mut u64,
            toplam: *mut u64,
            bos: *mut u64,
        ) -> i32;
        pub fn LocalFree(p: *mut c_void) -> *mut c_void;
        pub fn OpenProcess(access: u32, inherit: i32, pid: u32) -> isize;
        pub fn GetCurrentProcess() -> isize;
        pub fn GetProcessTimes(h: isize, c: *mut u64, e: *mut u64, k: *mut u64, u: *mut u64)
            -> i32;
        pub fn GetProcessHandleCount(h: isize, n: *mut u32) -> i32;
        pub fn GetProcessIoCounters(h: isize, c: *mut [u64; 6]) -> i32;
        pub fn TerminateProcess(h: isize, code: u32) -> i32;
        pub fn LoadLibraryW(name: *const u16) -> isize;
        pub fn GetProcAddress(m: isize, name: *const u8) -> *mut c_void;
    }
    #[link(name = "userenv")]
    extern "system" {
        pub fn CreateAppContainerProfile(
            name: *const u16,
            display: *const u16,
            desc: *const u16,
            caps: *mut SidAndAttributes,
            count: u32,
            sid: *mut *mut c_void,
        ) -> i32;
        pub fn DeleteAppContainerProfile(name: *const u16) -> i32;
        pub fn GetAppContainerFolderPath(sid: *const u16, path: *mut *mut u16) -> i32;
    }
    #[link(name = "ole32")]
    extern "system" {
        pub fn CoTaskMemFree(p: *mut c_void);
    }
    #[link(name = "advapi32")]
    extern "system" {
        pub fn FreeSid(sid: *mut c_void) -> *mut c_void;
        pub fn SetEntriesInAclW(
            count: u32,
            ea: *mut ExplicitAccessW,
            old: *mut c_void,
            new: *mut *mut c_void,
        ) -> u32;
        pub fn GetNamedSecurityInfoW(
            name: *const u16,
            objtype: i32,
            info: u32,
            owner: *mut *mut c_void,
            group: *mut *mut c_void,
            dacl: *mut *mut c_void,
            sacl: *mut *mut c_void,
            sd: *mut *mut c_void,
        ) -> u32;
        pub fn SetNamedSecurityInfoW(
            name: *mut u16,
            objtype: i32,
            info: u32,
            owner: *mut c_void,
            group: *mut c_void,
            dacl: *mut c_void,
            sacl: *mut c_void,
        ) -> u32;
        pub fn ConvertStringSidToSidW(text: *const u16, sid: *mut *mut c_void) -> i32;
        pub fn ConvertSidToStringSidW(sid: *mut c_void, out: *mut *mut u16) -> i32;
    }
    #[link(name = "bcrypt")]
    extern "system" {
        pub fn BCryptHash(
            alg: isize,
            secret: *const u8,
            cb_secret: u32,
            input: *const u8,
            cb_input: u32,
            out: *mut u8,
            cb_out: u32,
        ) -> i32;
    }
}

pub(crate) struct Handle(pub isize);

impl Drop for Handle {
    fn drop(&mut self) {
        if self.0 != 0 && self.0 != -1 {
            unsafe { ffi::CloseHandle(self.0) };
        }
    }
}

impl Handle {
    fn al(&mut self) -> isize {
        std::mem::replace(&mut self.0, 0)
    }
}

/// SHA-256 (Windows CNG), büyük harf onaltılık.
pub fn sha256(data: &[u8]) -> Result<String, String> {
    const BCRYPT_SHA256_ALG_HANDLE: isize = 0x41;
    let mut out = [0u8; 32];
    let st = unsafe {
        ffi::BCryptHash(
            BCRYPT_SHA256_ALG_HANDLE,
            std::ptr::null(),
            0,
            data.as_ptr(),
            data.len() as u32,
            out.as_mut_ptr(),
            32,
        )
    };
    if st != 0 {
        return Err(format!("BCryptHash 0x{st:08X}"));
    }
    Ok(out.iter().map(|b| format!("{b:02X}")).collect())
}

fn sid_metin(sid: *mut std::ffi::c_void) -> String {
    let mut p: *mut u16 = std::ptr::null_mut();
    unsafe {
        if ffi::ConvertSidToStringSidW(sid, &mut p) == 0 {
            return String::new();
        }
        let mut n = 0;
        while *p.add(n) != 0 {
            n += 1;
        }
        let s = String::from_utf16_lossy(std::slice::from_raw_parts(p, n));
        ffi::LocalFree(p as *mut _);
        s
    }
}

const GENERIC_READ: u32 = 0x8000_0000;
const GENERIC_WRITE: u32 = 0x4000_0000;
const GENERIC_EXECUTE: u32 = 0x2000_0000;
const DELETE: u32 = 0x0001_0000;

/// Klasör ve altındakilere bir SID için izin (mode 1 = GRANT) ya da ret (mode 3 = DENY) ekler.
fn acl_ekle(sid: *mut std::ffi::c_void, yol: &Path, perm: u32, mode: i32) -> Result<(), String> {
    const SUB_CONTAINERS_AND_OBJECTS_INHERIT: u32 = 3;
    const TRUSTEE_IS_SID: i32 = 0;
    const SE_FILE_OBJECT: i32 = 1;
    const DACL_SECURITY_INFORMATION: u32 = 4;
    let w = wide_path(yol);
    unsafe {
        let mut old = std::ptr::null_mut();
        let mut sd = std::ptr::null_mut();
        let e = ffi::GetNamedSecurityInfoW(
            w.as_ptr(),
            SE_FILE_OBJECT,
            DACL_SECURITY_INFORMATION,
            std::ptr::null_mut(),
            std::ptr::null_mut(),
            &mut old,
            std::ptr::null_mut(),
            &mut sd,
        );
        if e != 0 {
            return Err(format!("GetNamedSecurityInfoW {e}"));
        }
        let mut ea = ffi::ExplicitAccessW {
            permissions: perm,
            mode,
            inheritance: SUB_CONTAINERS_AND_OBJECTS_INHERIT,
            trustee: ffi::TrusteeW {
                multiple: std::ptr::null_mut(),
                multiple_op: 0,
                form: TRUSTEE_IS_SID,
                ttype: 0,
                name: sid,
            },
        };
        let mut new = std::ptr::null_mut();
        let e = ffi::SetEntriesInAclW(1, &mut ea, old, &mut new);
        if e != 0 {
            ffi::LocalFree(sd);
            return Err(format!("SetEntriesInAclW {e}"));
        }
        let mut w2 = w.clone();
        let e = ffi::SetNamedSecurityInfoW(
            w2.as_mut_ptr(),
            SE_FILE_OBJECT,
            DACL_SECURITY_INFORMATION,
            std::ptr::null_mut(),
            std::ptr::null_mut(),
            new,
            std::ptr::null_mut(),
        );
        ffi::LocalFree(new);
        ffi::LocalFree(sd);
        if e != 0 {
            return Err(format!("SetNamedSecurityInfoW {e}"));
        }
    }
    Ok(())
}

/// Adlandırılmış yetenek SID'i (DeriveCapabilitySidsFromName, kernelbase). Araç zinciri klasörüne
/// okuma izni bu SID'e bir kez verilir; yalnız bu yeteneği taşıyan AppContainer süreçleri okuyabilir.
pub struct Yetenek {
    sid: *mut std::ffi::c_void,
    pub ad: String,
}

unsafe impl Send for Yetenek {}
unsafe impl Sync for Yetenek {}

impl Yetenek {
    pub fn tureti(ad: &str) -> Result<Yetenek, String> {
        type Derive = unsafe extern "system" fn(
            *const u16,
            *mut *mut *mut std::ffi::c_void,
            *mut u32,
            *mut *mut *mut std::ffi::c_void,
            *mut u32,
        ) -> i32;
        unsafe {
            let m = ffi::LoadLibraryW(wide("kernelbase.dll").as_ptr());
            if m == 0 {
                return Err("kernelbase.dll yüklenemedi".into());
            }
            let f = ffi::GetProcAddress(m, c"DeriveCapabilitySidsFromName".as_ptr().cast());
            if f.is_null() {
                return Err("DeriveCapabilitySidsFromName yok (Windows 10 gerekli)".into());
            }
            let f: Derive = std::mem::transmute(f);
            let (mut gs, mut gn, mut cs, mut cn) =
                (std::ptr::null_mut(), 0u32, std::ptr::null_mut(), 0u32);
            if f(wide(ad).as_ptr(), &mut gs, &mut gn, &mut cs, &mut cn) == 0 || cn != 1 {
                return Err(format!(
                    "DeriveCapabilitySidsFromName {}",
                    std::io::Error::last_os_error()
                ));
            }
            for i in 0..gn as usize {
                ffi::LocalFree(*gs.add(i));
            }
            ffi::LocalFree(gs as *mut _);
            let sid = *cs;
            ffi::LocalFree(cs as *mut _);
            Ok(Yetenek { sid, ad: ad.into() })
        }
    }

    pub fn metin(&self) -> String {
        sid_metin(self.sid)
    }

    /// Klasöre (ve altına) bu yetenek için okuma + çalıştırma izni verir. Bir kez yapılır.
    pub fn okuma_ver(&self, yol: &Path) -> Result<(), String> {
        acl_ekle(self.sid, yol, GENERIC_READ | GENERIC_EXECUTE, 1)
    }
}

impl Drop for Yetenek {
    fn drop(&mut self) {
        unsafe { ffi::LocalFree(self.sid) };
    }
}

/// İşe özel AppContainer profili. Düşünce silinir.
struct AcProfil {
    sid: *mut std::ffi::c_void,
    ad: String,
}

impl AcProfil {
    fn olustur(ad: &str) -> Result<AcProfil, String> {
        let mut sid = std::ptr::null_mut();
        let w = wide(ad);
        let hr = unsafe {
            ffi::CreateAppContainerProfile(
                w.as_ptr(),
                w.as_ptr(),
                wide("PraxByte C++ yalıtımı").as_ptr(),
                std::ptr::null_mut(),
                0,
                &mut sid,
            )
        };
        if hr != 0 || sid.is_null() {
            return Err(format!("CreateAppContainerProfile 0x{hr:08X}"));
        }
        Ok(AcProfil { sid, ad: ad.into() })
    }

    /// Sadece bu işin yeni profil ağacında, mirasa güvenmeden her dizine
    /// açık ret ekle. Üst dizindeki miras, alt dizinin açık izninden sonra gelir.
    fn yazmayi_reddet(&self, yol: &Path) -> Result<(), String> {
        let md = yol.symlink_metadata().map_err(|e| e.to_string())?;
        if yonlendirme(&md) {
            return Err("Profil yönlendirmesi".into());
        }
        const DENY_ACCESS: i32 = 3;
        // Veri ekleme/yazma, öznitelik, alt öğe silme, silme ve izin değişikliği.
        const DEGISIKLIK: u32 = 0x000d_0156;
        acl_ekle(self.sid, yol, DEGISIKLIK, DENY_ACCESS)?;
        // Yalnız bu işin yeni, tek kullanımlık profilinde normal kullanıcı
        // belirtecinden gelen yazma iznini de kapat. Temizliğe silme hakkı kalır.
        let mut herkes = std::ptr::null_mut();
        if unsafe { ffi::ConvertStringSidToSidW(wide("S-1-1-0").as_ptr(), &mut herkes) } == 0 {
            return Err(std::io::Error::last_os_error().to_string());
        }
        let ret = acl_ekle(herkes, yol, 0x6, DENY_ACCESS);
        unsafe {
            ffi::LocalFree(herkes);
        }
        ret?;
        if md.is_dir() {
            for item in std::fs::read_dir(yol).map_err(|e| e.to_string())? {
                self.yazmayi_reddet(&item.map_err(|e| e.to_string())?.path())?;
            }
        }
        Ok(())
    }

    /// Profilin kendi klasörü (LOCALAPPDATA\Packages\<ad>).
    fn klasor(&self) -> Option<PathBuf> {
        let s = wide(&sid_metin(self.sid));
        let mut p: *mut u16 = std::ptr::null_mut();
        unsafe {
            if ffi::GetAppContainerFolderPath(s.as_ptr(), &mut p) != 0 || p.is_null() {
                return None;
            }
            let mut n = 0;
            while *p.add(n) != 0 {
                n += 1;
            }
            let r = String::from_utf16_lossy(std::slice::from_raw_parts(p, n));
            ffi::CoTaskMemFree(p as *mut _);
            // Klasör "...\Packages\<ad>\AC" biçiminde döner; üst klasör profil köküdür.
            let r = PathBuf::from(r);
            Some(r.parent().map(Path::to_path_buf).unwrap_or(r))
        }
    }
}

impl Drop for AcProfil {
    fn drop(&mut self) {
        unsafe {
            ffi::FreeSid(self.sid);
        }
        artik_birak(Artik::Profil(std::mem::take(&mut self.ad)));
    }
}

pub(crate) mod job {
    use std::ffi::c_void;

    #[repr(C)]
    #[derive(Default)]
    struct Basic {
        per_process_user_time: i64,
        per_job_user_time: i64,
        limit_flags: u32,
        min_ws: usize,
        max_ws: usize,
        active_process_limit: u32,
        affinity: usize,
        priority_class: u32,
        scheduling_class: u32,
    }
    #[repr(C)]
    #[derive(Default)]
    struct Extended {
        basic: Basic,
        io: [u64; 6],
        process_memory_limit: usize,
        job_memory_limit: usize,
        peak_process_memory: usize,
        peak_job_memory: usize,
    }
    #[repr(C)]
    #[derive(Default)]
    pub struct Accounting {
        times: [i64; 4],
        page_faults: u32,
        pub total_processes: u32,
        pub active_processes: u32,
        terminated_processes: u32,
        pub io: [u64; 6],
    }
    extern "system" {
        fn CreateJobObjectW(attr: *mut c_void, name: *const u16) -> isize;
        fn SetInformationJobObject(job: isize, class: i32, info: *mut c_void, len: u32) -> i32;
        fn QueryInformationJobObject(
            job: isize,
            class: i32,
            info: *mut c_void,
            len: u32,
            ret: *mut u32,
        ) -> i32;
        fn TerminateJobObject(job: isize, code: u32) -> i32;
        fn CloseHandle(h: isize) -> i32;
    }
    const ACCOUNTING_IO: i32 = 8;
    const EXTENDED: i32 = 9;
    const UI: i32 = 4;
    const LIMIT_ACTIVE_PROCESS: u32 = 0x8;
    const LIMIT_PROCESS_MEMORY: u32 = 0x100;
    const LIMIT_DIE_ON_UNHANDLED_EXCEPTION: u32 = 0x400;
    const LIMIT_KILL_ON_JOB_CLOSE: u32 = 0x2000;
    const LIMIT_PROCESS_TIME: u32 = 0x2;
    const UI_ALL: u32 = 0xFF;

    pub struct Job(isize);

    impl Job {
        pub fn new(memory: usize, cpu_100ns: i64, surec: u32) -> std::io::Result<Job> {
            let h = unsafe { CreateJobObjectW(std::ptr::null_mut(), std::ptr::null()) };
            if h == 0 {
                return Err(std::io::Error::last_os_error());
            }
            let job = Job(h);
            let mut info = Extended::default();
            info.basic.limit_flags = LIMIT_ACTIVE_PROCESS
                | LIMIT_PROCESS_MEMORY
                | LIMIT_DIE_ON_UNHANDLED_EXCEPTION
                | LIMIT_KILL_ON_JOB_CLOSE
                | LIMIT_PROCESS_TIME;
            info.basic.active_process_limit = surec;
            info.basic.per_process_user_time = cpu_100ns;
            info.process_memory_limit = memory;
            if unsafe {
                SetInformationJobObject(
                    h,
                    EXTENDED,
                    &mut info as *mut _ as *mut c_void,
                    std::mem::size_of::<Extended>() as u32,
                )
            } == 0
            {
                return Err(std::io::Error::last_os_error());
            }
            let mut ui = UI_ALL;
            if unsafe { SetInformationJobObject(h, UI, &mut ui as *mut _ as *mut c_void, 4) } == 0 {
                return Err(std::io::Error::last_os_error());
            }
            Ok(job)
        }
        pub fn handle(&self) -> isize {
            self.0
        }
        pub fn kill(&self) {
            unsafe { TerminateJobObject(self.0, 1) };
        }
        pub fn hesap(&self) -> Accounting {
            let mut info = Accounting::default();
            let mut ret = 0u32;
            unsafe {
                QueryInformationJobObject(
                    self.0,
                    ACCOUNTING_IO,
                    &mut info as *mut _ as *mut c_void,
                    std::mem::size_of::<Accounting>() as u32,
                    &mut ret,
                )
            };
            info
        }
        /// İş nesnesine uygulanmış arayüz kısıtları (JOBOBJECT_BASIC_UI_RESTRICTIONS).
        pub fn ui_kisit(&self) -> Option<u32> {
            let mut ui = 0u32;
            let mut ret = 0u32;
            let ok = unsafe {
                QueryInformationJobObject(self.0, UI, &mut ui as *mut _ as *mut c_void, 4, &mut ret)
            };
            (ok != 0).then_some(ui)
        }
        pub fn peak_memory(&self) -> usize {
            let mut info = Extended::default();
            let mut ret = 0u32;
            unsafe {
                QueryInformationJobObject(
                    self.0,
                    EXTENDED,
                    &mut info as *mut _ as *mut c_void,
                    std::mem::size_of::<Extended>() as u32,
                    &mut ret,
                )
            };
            info.peak_process_memory
        }
    }

    impl Drop for Job {
        fn drop(&mut self) {
            unsafe { CloseHandle(self.0) };
        }
    }
}

/// İşe özel kök klasör. İşaret dosyası taşır; düşünce silinir.
pub struct Calisma {
    kok: PathBuf,
}

impl Calisma {
    pub fn yeni(ust: &Path) -> std::io::Result<Calisma> {
        let seq = SEQ.fetch_add(1, Ordering::Relaxed);
        let ad = format!(
            "{KOK_ONEKI}{}-{:016x}-{seq}",
            std::process::id(),
            surec_baslangici()
        );
        let kok = ust.join(&ad);
        std::fs::create_dir(&kok)?;
        let c = Calisma { kok };
        std::fs::write(c.kok.join(ISARET), format!("{ISARET_BASI}\n{ad}\n"))?;
        Ok(c)
    }
    pub fn yol(&self) -> &Path {
        &self.kok
    }
}

impl Drop for Calisma {
    fn drop(&mut self) {
        artik_birak(Artik::Klasor(std::mem::take(&mut self.kok)));
    }
}

/// Silinmesi gereken iş klasörü veya AppContainer profili.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Artik {
    Klasor(PathBuf),
    Profil(String),
}

impl Artik {
    /// Silme gerçekten tamamlandı mı? Sonuç işletim sisteminden okunur, varsayılmaz.
    fn sil(&self) -> bool {
        match self {
            Artik::Klasor(p) => {
                sil(p);
                matches!(p.symlink_metadata(), Err(e) if e.kind() == std::io::ErrorKind::NotFound)
            }
            Artik::Profil(ad) => unsafe {
                ffi::DeleteAppContainerProfile(wide(ad).as_ptr()) == 0
            },
        }
    }
}

/// İş bitince silinemeyen klasör ve profiller. Virüs tarayıcısı gibi bir program dosyayı kısa
/// süre açık tutabilir; bunlar unutulmaz, sonraki işten önce yeniden denenir. Uygulama kapanırsa
/// kalanları açılıştaki `artiklari_temizle` toplar.
static BEKLEYEN: Mutex<Vec<Artik>> = Mutex::new(Vec::new());

fn artik_birak(a: Artik) {
    for deneme in 1..=3 {
        if a.sil() {
            return;
        }
        std::thread::sleep(Duration::from_millis(10 * deneme));
    }
    BEKLEYEN.lock().unwrap_or_else(|e| e.into_inner()).push(a);
}

/// Daha önce silinemeyenleri yeniden dener; hâlâ silinemeyenleri döner.
pub fn bekleyenleri_sil() -> Vec<Artik> {
    let mut b = BEKLEYEN.lock().unwrap_or_else(|e| e.into_inner());
    b.retain(|a| !a.sil());
    b.clone()
}

/// Klasörün bulunduğu diskte bu kullanıcının kullanabileceği boş alan; okunamazsa `None`.
pub fn bos_alan(yol: &Path) -> Option<u64> {
    use std::os::windows::ffi::OsStrExt;
    let w: Vec<u16> = yol.as_os_str().encode_wide().chain([0]).collect();
    let mut n = 0u64;
    let r = unsafe {
        ffi::GetDiskFreeSpaceExW(
            w.as_ptr(),
            &mut n,
            std::ptr::null_mut(),
            std::ptr::null_mut(),
        )
    };
    (r != 0).then_some(n)
}

fn sil(p: &Path) {
    fn yaz_ac(p: &Path) {
        if let Ok(rd) = std::fs::read_dir(p) {
            for e in rd.flatten() {
                let Ok(md) = e.path().symlink_metadata() else {
                    continue;
                };
                if yonlendirme(&md) {
                    continue;
                }
                if md.is_dir() {
                    yaz_ac(&e.path());
                } else if md.permissions().readonly() {
                    let mut pr = md.permissions();
                    #[allow(clippy::permissions_set_readonly_false)]
                    pr.set_readonly(false);
                    let _ = std::fs::set_permissions(e.path(), pr);
                }
            }
        }
    }
    yaz_ac(p);
    let _ = std::fs::remove_dir_all(p);
}

fn pipe(ebeveyn_okur: bool) -> Result<(Handle, Handle), String> {
    let mut sa = ffi::SecurityAttributes {
        length: std::mem::size_of::<ffi::SecurityAttributes>() as u32,
        sd: std::ptr::null_mut(),
        inherit: 1,
    };
    let (mut r, mut w) = (0isize, 0isize);
    if unsafe { ffi::CreatePipe(&mut r, &mut w, &mut sa, 0) } == 0 {
        return Err(format!("CreatePipe {}", std::io::Error::last_os_error()));
    }
    let (r, w) = (Handle(r), Handle(w));
    // Ebeveyn ucu devredilmez; yalnız çocuk ucu tanıtıcı listesine girer.
    let ebeveyn = if ebeveyn_okur { r.0 } else { w.0 };
    if unsafe { ffi::SetHandleInformation(ebeveyn, 1, 0) } == 0 {
        return Err(format!(
            "SetHandleInformation {}",
            std::io::Error::last_os_error()
        ));
    }
    Ok(if ebeveyn_okur { (r, w) } else { (w, r) })
}

/// Sınırlı okuyucu: sınırdan sonrasını atar ama boruyu sonuna kadar boşaltır.
fn okuyucu(
    h: isize,
    sinir: usize,
    asim: Arc<AtomicBool>,
    sayac: Arc<AtomicU64>,
    canli: Option<(Akis, OlayIsleyici)>,
) -> std::thread::JoinHandle<Vec<u8>> {
    let mut f = unsafe { std::fs::File::from_raw_handle(h as _) };
    std::thread::spawn(move || {
        let mut v = Vec::new();
        let mut buf = [0u8; 8192];
        loop {
            match f.read(&mut buf) {
                Ok(0) | Err(_) => break,
                Ok(n) => {
                    sayac.fetch_add(n as u64, Ordering::Relaxed);
                    let kalan = sinir.saturating_sub(v.len());
                    if let Some((akis, olay)) = &canli {
                        if kalan > 0 {
                            olay(Olay::Veri(*akis, buf[..n.min(kalan)].to_vec()));
                        }
                    }
                    v.extend_from_slice(&buf[..n.min(kalan)]);
                    if n > kalan {
                        asim.store(true, Ordering::Relaxed);
                    }
                }
            }
        }
        v
    })
}

fn yuksek_zamanlayici(ms: i32) -> Option<Handle> {
    const CREATE_WAITABLE_TIMER_HIGH_RESOLUTION: u32 = 0x2;
    const TIMER_ALL_ACCESS: u32 = 0x1F_0003;
    let h = unsafe {
        ffi::CreateWaitableTimerExW(
            std::ptr::null_mut(),
            std::ptr::null(),
            CREATE_WAITABLE_TIMER_HIGH_RESOLUTION,
            TIMER_ALL_ACCESS,
        )
    };
    if h == 0 {
        return None;
    }
    let t = Handle(h);
    let ilk: i64 = -(ms as i64) * 10_000;
    let ok = unsafe {
        ffi::SetWaitableTimer(t.0, &ilk, ms, std::ptr::null_mut(), std::ptr::null_mut(), 0)
    };
    (ok != 0).then_some(t)
}

const DISK_GOZETIM: Duration = Duration::from_millis(10);

/// Tek bir süreci, yalıtım kurulabildiyse çalıştırır. Kurulamazsa Err döner ve hiçbir şey çalışmaz.
pub fn calistir(g: &Istek, iptal: &AtomicBool) -> Result<Sonuc, KumHata> {
    let t0 = Instant::now();
    let yal = KumHata::Yalitim;
    if !g.yalitim && !cfg!(feature = "kontrol-kosusu") {
        return Err(yal("yalıtımsız çalıştırma bu derlemede yoktur".into()));
    }
    if !g.exe.is_absolute() {
        return Err(KumHata::Istek("çalıştırılabilir yol mutlak değil".into()));
    }
    if g.girdi.len() > g.sinir.girdi {
        return Err(KumHata::Istek(format!(
            "girdi {} bayt; sınır {}",
            g.girdi.len(),
            g.sinir.girdi
        )));
    }
    // Komut satırı: tırnak içeren ya da ters bölüyle biten argüman kabul edilmez (kaçış belirsizliği).
    let mut cmd = format!("\"{}\"", g.exe.display());
    for a in g.argumanlar {
        if a.contains('"') || a.ends_with('\\') || a.contains('\0') {
            return Err(KumHata::Istek(format!("güvenli olmayan argüman {a}")));
        }
        cmd.push_str(&format!(" \"{a}\""));
    }
    let mut cmd_w = wide(&cmd);
    // AppContainer profili ve klasör izinleri.
    let seq = SEQ.fetch_add(1, Ordering::Relaxed);
    let ad = format!(
        "{PROFIL_ONEKI}{}.{:016x}.{seq}",
        std::process::id(),
        surec_baslangici()
    );
    let profil = if g.yalitim {
        Some(AcProfil::olustur(&ad).map_err(yal)?)
    } else {
        None
    };
    let profil_dir = profil.as_ref().and_then(AcProfil::klasor);
    if let Some(p) = &profil {
        for (yol, yazma) in g.izinler {
            let perm = if *yazma {
                GENERIC_READ | GENERIC_EXECUTE | GENERIC_WRITE | DELETE
            } else {
                GENERIC_READ | GENERIC_EXECUTE
            };
            acl_ekle(p.sid, yol, perm, 1).map_err(yal)?;
        }
        let dir = profil_dir
            .as_deref()
            .ok_or_else(|| yal("profil klasörü bulunamadı".into()))?;
        if !dir
            .file_name()
            .and_then(|n| n.to_str())
            .is_some_and(|n| n.eq_ignore_ascii_case(&ad))
        {
            return Err(yal("Profil yolu eşleşmiyor".into()));
        }
        p.yazmayi_reddet(dir).map_err(yal)?;
    }
    let cpu = ((g.sinir.cpu.as_nanos() / 100) as i64).max(10_000);
    let surec = if g.yalitim { 1 } else { g.surec_siniri.max(1) };
    let job =
        job::Job::new(g.sinir.bellek, cpu, surec).map_err(|e| yal(format!("iş nesnesi {e}")))?;
    let (mut in_w, in_r) = pipe(false).map_err(yal)?;
    let (mut out_r, out_w) = pipe(true).map_err(yal)?;
    let (mut err_r, err_w) = pipe(true).map_err(yal)?;
    // Ortam bloğu: yalnız verilenler + SystemRoot + LOCALAPPDATA (AppContainer profilini bulmak için).
    let mut env_w: Vec<u16> = Vec::new();
    let mut ortam: Vec<(String, String)> = g.ortam.to_vec();
    for k in ["SystemRoot", "LOCALAPPDATA"] {
        if !ortam.iter().any(|(a, _)| a.eq_ignore_ascii_case(k)) {
            if let Ok(v) = std::env::var(k) {
                ortam.push((k.into(), v));
            }
        }
    }
    ortam.sort_by_key(|(k, _)| k.to_ascii_uppercase());
    for (k, v) in &ortam {
        env_w.extend(format!("{k}={v}").encode_utf16());
        env_w.push(0);
    }
    env_w.push(0);
    let exe_w = wide_path(g.exe);
    let cwd_w = wide_path(g.cwd);
    let mut caps_arr: Vec<ffi::SidAndAttributes> = g
        .yetenekler
        .iter()
        .map(|y| ffi::SidAndAttributes {
            sid: y.sid,
            attributes: 4,
        })
        .collect();
    let mut pi: ffi::ProcessInformation = unsafe { std::mem::zeroed() };
    let hazirlik;
    let start;
    unsafe {
        const HANDLE_LIST: usize = 0x0002_0002;
        const SECURITY_CAPABILITIES: usize = 0x0002_0009;
        const JOB_LIST: usize = 0x0002_000D;
        const CHILD_PROCESS_POLICY: usize = 0x0002_000E;
        const EXTENDED_STARTUPINFO_PRESENT: u32 = 0x0008_0000;
        const CREATE_UNICODE_ENVIRONMENT: u32 = 0x0000_0400;
        const DETACHED_PROCESS: u32 = 0x0000_0008;
        const STARTF_USESTDHANDLES: u32 = 0x100;
        const ALL_APPLICATION_PACKAGES_POLICY: usize = 0x0002_000F;
        let n = match (g.yalitim, g.lpac) {
            (true, true) => 5,
            (true, false) => 4,
            _ => 2,
        };
        let mut size = 0usize;
        ffi::InitializeProcThreadAttributeList(std::ptr::null_mut(), n, 0, &mut size);
        let mut buf = vec![0u8; size];
        let list = buf.as_mut_ptr() as *mut std::ffi::c_void;
        if ffi::InitializeProcThreadAttributeList(list, n, 0, &mut size) == 0 {
            return Err(yal(format!(
                "InitializeProcThreadAttributeList {}",
                std::io::Error::last_os_error()
            )));
        }
        let mut caps = ffi::SecurityCapabilities {
            app_container_sid: profil
                .as_ref()
                .map(|p| p.sid)
                .unwrap_or(std::ptr::null_mut()),
            capabilities: if caps_arr.is_empty() {
                std::ptr::null_mut()
            } else {
                caps_arr.as_mut_ptr()
            },
            capability_count: caps_arr.len() as u32,
            reserved: 0,
        };
        let mut jobs = [job.handle()];
        let mut child_policy: u32 = 1; // PROCESS_CREATION_CHILD_PROCESS_RESTRICTED
        let mut lpac_policy: u32 = 1; // PROCESS_CREATION_ALL_APPLICATION_PACKAGES_OPT_OUT
        let mut handles = [in_r.0, out_w.0, err_w.0];
        let set = |attr: usize, v: *mut std::ffi::c_void, n: usize| {
            ffi::UpdateProcThreadAttribute(
                list,
                0,
                attr,
                v,
                n,
                std::ptr::null_mut(),
                std::ptr::null_mut(),
            ) != 0
        };
        let mut ok = set(
            JOB_LIST,
            jobs.as_mut_ptr() as *mut _,
            std::mem::size_of::<isize>(),
        ) && set(
            HANDLE_LIST,
            handles.as_mut_ptr() as *mut _,
            std::mem::size_of_val(&handles),
        );
        if g.yalitim {
            ok =
                ok && set(
                    SECURITY_CAPABILITIES,
                    &mut caps as *mut _ as *mut _,
                    std::mem::size_of::<ffi::SecurityCapabilities>(),
                ) && set(
                    CHILD_PROCESS_POLICY,
                    &mut child_policy as *mut _ as *mut _,
                    4,
                );
            if g.lpac {
                ok = ok
                    && set(
                        ALL_APPLICATION_PACKAGES_POLICY,
                        &mut lpac_policy as *mut _ as *mut _,
                        4,
                    );
            }
        }
        if !ok {
            let e = std::io::Error::last_os_error();
            ffi::DeleteProcThreadAttributeList(list);
            return Err(yal(format!("UpdateProcThreadAttribute {e}")));
        }
        let mut si: ffi::StartupInfoExW = std::mem::zeroed();
        si.si.cb = std::mem::size_of::<ffi::StartupInfoExW>() as u32;
        si.si.flags = STARTF_USESTDHANDLES;
        si.si.std = handles;
        si.attrs = list;
        hazirlik = t0.elapsed();
        start = Instant::now();
        let r = ffi::CreateProcessW(
            exe_w.as_ptr(),
            cmd_w.as_mut_ptr(),
            std::ptr::null_mut(),
            std::ptr::null_mut(),
            1, // yalnız HANDLE_LIST içindeki üç uç devredilir
            EXTENDED_STARTUPINFO_PRESENT | CREATE_UNICODE_ENVIRONMENT | DETACHED_PROCESS,
            env_w.as_mut_ptr() as *mut _,
            cwd_w.as_ptr(),
            &mut si.si,
            &mut pi,
        );
        let e = std::io::Error::last_os_error();
        ffi::DeleteProcThreadAttributeList(list);
        if r == 0 {
            return Err(yal(format!("CreateProcessW {e}")));
        }
    }
    let proc_h = Handle(pi.process);
    drop(Handle(pi.thread));
    if let Some(p) = g.pid {
        p.store(pi.pid, Ordering::SeqCst);
    }
    // Çocuk uçları kapatılır; böylece süreç bitince borular EOF verir.
    drop(in_r);
    drop(out_w);
    drop(err_w);
    let asim = Arc::new(AtomicBool::new(false));
    let boru_bayt = Arc::new(AtomicU64::new(0));
    let canli = |a: Akis| g.etkilesim.map(|e| (a, e.olay.clone()));
    let t_out = okuyucu(
        out_r.al(),
        g.sinir.cikti,
        asim.clone(),
        boru_bayt.clone(),
        canli(Akis::Cikti),
    );
    let t_err = okuyucu(
        err_r.al(),
        g.sinir.cikti,
        asim.clone(),
        boru_bayt.clone(),
        canli(Akis::Hata),
    );
    // Süreç bitince etkileşimli girdi yazarının beklemesi sona erer.
    let bitti = Arc::new(AtomicBool::new(false));
    let t_in = {
        let veri = g.girdi.to_vec();
        let mut f = unsafe { std::fs::File::from_raw_handle(in_w.al() as _) };
        let kanal = g
            .etkilesim
            .and_then(|e| e.girdi.lock().ok().and_then(|mut k| k.take()))
            .map(|k| (k, g.etkilesim.map(|e| e.olay.clone())));
        let sinir = g.sinir.girdi;
        let bitti = bitti.clone();
        // Okumayan program yazarı bekletmesin diye ayrı iş parçacığı; bitince uç kapanır (EOF).
        std::thread::spawn(move || {
            if f.write_all(&veri).is_err() {
                return;
            }
            let Some((kanal, olay)) = kanal else { return };
            let mut toplam = veri.len();
            while !bitti.load(Ordering::Relaxed) {
                match kanal.recv_timeout(Duration::from_millis(50)) {
                    Ok(Some(p)) => {
                        toplam += p.len();
                        if toplam > sinir {
                            if let Some(o) = &olay {
                                o(Olay::GirdiSiniri);
                            }
                            break;
                        }
                        if f.write_all(&p).and_then(|_| f.flush()).is_err() {
                            break;
                        }
                    }
                    Ok(None) | Err(std::sync::mpsc::RecvTimeoutError::Disconnected) => break,
                    Err(std::sync::mpsc::RecvTimeoutError::Timeout) => {}
                }
            }
        })
    };
    let mut son_cpu = (Duration::ZERO, Instant::now());
    let mut bekliyor = false;
    let disk_tepe = std::cell::Cell::new(0u64);
    let disk_olc = || {
        let n = g.izlenen.map(klasor_boyutu).unwrap_or(0)
            + profil_dir.as_deref().map(klasor_boyutu).unwrap_or(0);
        disk_tepe.set(disk_tepe.get().max(n));
        n
    };
    let mut son_gozetim = Instant::now();
    let zaman = yuksek_zamanlayici(1);
    let mut durdurma_basi: Option<Instant> = None;
    let mut durum = Durum::Bitti;
    let cikis = loop {
        let r = match &zaman {
            Some(t) => {
                let h = [proc_h.0, t.0];
                match unsafe { ffi::WaitForMultipleObjects(2, h.as_ptr(), 0, 50) } {
                    0 => 0,
                    1 | 0x102 => 0x102,
                    x => x,
                }
            }
            None => unsafe { ffi::WaitForSingleObject(proc_h.0, 5) },
        };
        if r == 0 {
            let mut c = 0u32;
            unsafe { ffi::GetExitCodeProcess(proc_h.0, &mut c) };
            break c;
        }
        if r != 0x102 {
            job.kill();
            return Err(KumHata::Sistem(format!("WaitForMultipleObjects {r}")));
        }
        if let Some(t) = durdurma_basi {
            // Sonlandırılan iş 5 sn içinde kapanmazsa (beklenmez) bekleme bırakılır; iş nesnesi
            // tanıtıcısı düşünce KILL_ON_JOB_CLOSE yine uygulanır.
            if t.elapsed() > Duration::from_secs(5) {
                return Err(KumHata::Sistem("sonlandırılan süreç kapanmadı".into()));
            }
            continue;
        }
        let cpu = surec_cpu(proc_h.0);
        if let Some(e) = g.etkilesim {
            if cpu != son_cpu.0 {
                son_cpu = (cpu, Instant::now());
                if bekliyor {
                    bekliyor = false;
                    (e.olay)(Olay::Bekliyor(false));
                }
            } else if !bekliyor && son_cpu.1.elapsed() >= BEKLEME_ESIGI {
                bekliyor = true;
                (e.olay)(Olay::Bekliyor(true));
            }
        }
        let mut dur = |d: Durum| {
            durum = d;
            durdurma_basi = Some(Instant::now());
            job.kill();
        };
        if iptal.load(Ordering::Relaxed) {
            dur(Durum::Iptal);
        } else if asim.load(Ordering::Relaxed) {
            dur(Durum::CiktiSiniri);
        } else if start.elapsed() >= g.sinir.sure {
            dur(Durum::ZamanAsimi);
        } else if cpu >= g.sinir.cpu {
            // İş nesnesinin süreç başına CPU sınırı çekirdek tarafından geç uygulanıyor (0053:
            // 0,5 sn sınır 1,9–7,3 sn sonra). Bu yüzden kullanıcı + çekirdek süresi her turda
            // okunur ve sınır aşılınca iş hemen sonlandırılır. Çekirdek sınırı yedek olarak kalır.
            dur(Durum::CpuSiniri);
        } else {
            // Ucuz denetim: iş nesnesi yazma sayacı eksi borudan okunan bayt ≈ dosyaya yazılan.
            // Sürecin kendi sayacı iş nesnesininkinden daha güncel olabilir (0032); büyüğü alınır.
            let mut pc = [0u64; 6];
            let sy = if unsafe { ffi::GetProcessIoCounters(proc_h.0, &mut pc) } != 0 {
                pc[4]
            } else {
                0
            };
            let yaz = job.hesap().io[4]
                .max(sy)
                .saturating_sub(boru_bayt.load(Ordering::Relaxed));
            if yaz > g.sinir.disk {
                dur(Durum::DiskSiniri);
            } else if son_gozetim.elapsed() >= DISK_GOZETIM {
                son_gozetim = Instant::now();
                if disk_olc() > g.sinir.disk {
                    dur(Durum::DiskSiniri);
                }
            }
        }
    };
    let sure = start.elapsed();
    bitti.store(true, Ordering::Relaxed);
    let durdurma = durdurma_basi.map(|t| t.elapsed());
    let t1 = Instant::now();
    if disk_olc() > g.sinir.disk && durum == Durum::Bitti {
        durum = Durum::DiskSiniri;
    }
    // İş nesnesi CPU sınırı süreci STATUS_QUOTA_EXCEEDED (0xC0000044) ile sonlandırır (ölçüldü).
    if durum == Durum::Bitti && cikis == 0xC000_0044 {
        durum = Durum::CpuSiniri;
    }
    let hesap = job.hesap();
    let tepe_bellek = job.peak_memory();
    drop(job);
    drop(proc_h);
    let (input, out, err) = (t_in.join(), t_out.join(), t_err.join());
    let hata = |_| KumHata::Sistem("Boru iş parçacığı beklenmedik biçimde durdu.".into());
    input.map_err(hata)?;
    let stdout = out.map_err(hata)?;
    let stderr = err.map_err(hata)?;
    if asim.load(Ordering::Relaxed) && durum == Durum::Bitti {
        durum = Durum::CiktiSiniri;
    }
    drop(profil);
    Ok(Sonuc {
        durum,
        cikis,
        stdout,
        stderr,
        sure,
        hazirlik,
        kapanis: t1.elapsed(),
        tepe_bellek,
        yazilan: hesap.io[4],
        disk_tepe: disk_tepe.get(),
        toplam_surec: hesap.total_processes,
        durdurma,
        profil: ad,
    })
}

/// Ürünün iş nesnesi ayarıyla yeni bir iş nesnesi kurup arayüz kısıtlarını geri okur (sınama).
/// 0xFF: tanıtıcılar, pano okuma ve yazma, sistem parametreleri, ekran ayarları, genel atomlar,
/// masaüstü ve oturumu kapatma kısıtları.
pub fn ui_kisitlari_metni() -> String {
    match job::Job::new(16 << 20, 10_000_000, 1) {
        Ok(j) => match j.ui_kisit() {
            Some(u) => format!("{u:#04x}"),
            None => "okunamadı".into(),
        },
        Err(e) => format!("iş nesnesi kurulamadı: {e}"),
    }
}

/// Bir sonraki `calistir` çağrısının AppContainer profil adı (yalnız tek iş parçacıklı sınama
/// aracının profil klasörü sınaması için; eş zamanlı çağrıda doğru olmayabilir).
pub fn siradaki_profil_adi() -> String {
    format!(
        "{PROFIL_ONEKI}{}.{:016x}.{}",
        std::process::id(),
        surec_baslangici(),
        SEQ.load(Ordering::Relaxed)
    )
}

/// Sürecin şimdiye kadar kullandığı kullanıcı + çekirdek CPU süresi.
fn surec_cpu(h: isize) -> Duration {
    let (mut c, mut e, mut k, mut u) = (0u64, 0u64, 0u64, 0u64);
    if unsafe { ffi::GetProcessTimes(h, &mut c, &mut e, &mut k, &mut u) } == 0 {
        return Duration::ZERO;
    }
    Duration::from_nanos((k + u) * 100)
}

/// Klasördeki dosyaların toplam boyutu; bağlantı ve yönlendirme noktaları izlenmez.
pub fn klasor_boyutu(p: &Path) -> u64 {
    let Ok(rd) = std::fs::read_dir(p) else {
        return 0;
    };
    let mut n = 0;
    for e in rd.flatten() {
        let Ok(md) = e.path().symlink_metadata() else {
            continue;
        };
        if yonlendirme(&md) {
            continue;
        }
        n += if md.is_dir() {
            klasor_boyutu(&e.path())
        } else {
            std::fs::File::open(e.path())
                .and_then(|f| f.metadata())
                .map(|m| m.len())
                .unwrap_or(md.len())
        };
    }
    n
}

pub fn yonlendirme(md: &std::fs::Metadata) -> bool {
    use std::os::windows::fs::MetadataExt;
    md.file_attributes() & 0x400 != 0 || md.file_type().is_symlink()
}

fn surec_baslangici_h(h: isize) -> Option<u64> {
    let (mut c, mut e, mut k, mut u) = (0u64, 0u64, 0u64, 0u64);
    (unsafe { ffi::GetProcessTimes(h, &mut c, &mut e, &mut k, &mut u) } != 0).then_some(c)
}

pub fn surec_baslangici() -> u64 {
    surec_baslangici_h(unsafe { ffi::GetCurrentProcess() }).unwrap_or(0)
}

/// Bu sürecin açık tanıtıcı sayısı (sızıntı sınaması için).
pub fn tanitici_sayisi() -> u32 {
    let mut n = 0;
    unsafe { ffi::GetProcessHandleCount(ffi::GetCurrentProcess(), &mut n) };
    n
}

/// Süreç hâlâ çalışıyor mu? (PID ile; yalnız sınama içindir.)
pub fn calisiyor(pid: u32) -> bool {
    const PROCESS_QUERY_LIMITED_INFORMATION: u32 = 0x1000;
    let h = unsafe { ffi::OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid) };
    if h == 0 {
        return false;
    }
    let h = Handle(h);
    let mut kod = 0u32;
    unsafe { ffi::GetExitCodeProcess(h.0, &mut kod) != 0 && kod == 259 }
}

/// Sınama için süreci zorla sonlandırır.
pub fn sonlandir(pid: u32) -> bool {
    const PROCESS_TERMINATE: u32 = 0x1;
    let h = unsafe { ffi::OpenProcess(PROCESS_TERMINATE, 0, pid) };
    if h == 0 {
        return false;
    }
    let h = Handle(h);
    unsafe { ffi::TerminateProcess(h.0, 9) != 0 }
}

fn sahip_yasiyor(pid: u32, bas: u64) -> bool {
    const PROCESS_QUERY_LIMITED_INFORMATION: u32 = 0x1000;
    let h = unsafe { ffi::OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid) };
    if h == 0 {
        return std::io::Error::last_os_error().raw_os_error() != Some(87);
    }
    let h = Handle(h);
    let mut kod = 0u32;
    let c = unsafe { ffi::GetExitCodeProcess(h.0, &mut kod) } != 0 && kod == 259;
    c && surec_baslangici_h(h.0).map(|x| x == bas).unwrap_or(true)
}

fn ad_coz(ad: &str, onek: &str, ayrac: char) -> Option<(u32, u64)> {
    let r = ad
        .get(..onek.len())
        .filter(|o| o.eq_ignore_ascii_case(onek))
        .map(|_| &ad[onek.len()..])?;
    let mut it = r.split(ayrac);
    let pid = it.next()?.parse().ok()?;
    let bas = it
        .next()
        .filter(|b| b.len() == 16)
        .and_then(|b| u64::from_str_radix(b, 16).ok())?;
    it.next()?.parse::<u64>().ok()?;
    it.next().is_none().then_some((pid, bas))
}

#[derive(Debug, Default)]
pub struct Temizlik {
    pub silinen_klasor: Vec<String>,
    pub silinen_profil: Vec<String>,
    pub atlanan: Vec<String>,
}

/// Sahibi kapanmış işlerden kalan çalışma klasörlerini ve AppContainer profillerini temizler.
/// Yalnız PraxByte C++ adlandırmasına ve işaret dosyasına uyanlara dokunur.
pub fn artiklari_temizle(kok: &Path) -> Temizlik {
    let mut t = Temizlik::default();
    if let Ok(rd) = std::fs::read_dir(kok) {
        for e in rd.flatten() {
            let ad = e.file_name().to_string_lossy().into_owned();
            let Some((pid, bas)) = ad_coz(&ad, KOK_ONEKI, '-') else {
                continue;
            };
            let p = e.path();
            let Ok(md) = p.symlink_metadata() else {
                continue;
            };
            if yonlendirme(&md) || !md.is_dir() {
                t.atlanan
                    .push(format!("{ad}: klasör değil ya da yönlendirme"));
                continue;
            }
            let isaret = p.join(ISARET);
            let gecerli = std::fs::read_to_string(&isaret)
                .map(|s| {
                    let mut l = s.lines();
                    l.next() == Some(ISARET_BASI) && l.next() == Some(ad.as_str())
                })
                .unwrap_or(false);
            if !gecerli {
                t.atlanan.push(format!("{ad}: işaret yok"));
                continue;
            }
            if sahip_yasiyor(pid, bas) {
                t.atlanan.push(format!("{ad}: sahibi çalışıyor"));
                continue;
            }
            sil(&p);
            if p.exists() {
                t.atlanan.push(format!("{ad}: silinemedi"));
            } else {
                t.silinen_klasor.push(ad);
            }
        }
    }
    if let Some(pkg) = std::env::var_os("LOCALAPPDATA").map(|l| PathBuf::from(l).join("Packages")) {
        if let Ok(rd) = std::fs::read_dir(pkg) {
            for e in rd.flatten() {
                let ad = e.file_name().to_string_lossy().into_owned();
                let Some((pid, bas)) = ad_coz(&ad, PROFIL_ONEKI, '.') else {
                    continue;
                };
                if sahip_yasiyor(pid, bas) {
                    continue;
                }
                let hr = unsafe { ffi::DeleteAppContainerProfile(wide(&ad).as_ptr()) };
                if hr == 0 {
                    t.silinen_profil.push(ad);
                } else {
                    t.atlanan
                        .push(format!("{ad}: DeleteAppContainerProfile 0x{hr:08X}"));
                }
            }
        }
    }
    t
}

/// LOCALAPPDATA\Packages altındaki PraxByte C++ profillerinin sayısı (sızıntı sınaması).
pub fn profil_sayisi() -> usize {
    std::env::var_os("LOCALAPPDATA")
        .map(|l| PathBuf::from(l).join("Packages"))
        .and_then(|p| std::fs::read_dir(p).ok())
        .map(|rd| {
            rd.flatten()
                .filter(|e| e.file_name().to_string_lossy().starts_with(PROFIL_ONEKI))
                .count()
        })
        .unwrap_or(0)
}
