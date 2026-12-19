//! 0.6C.14D.1 işletim sistemi yalıtımı (kum havuzu, sandbox). Araştırma prototipidir.
//!
//! Her çalıştırma için:
//! 1. İkilinin SHA-256 değeri sabit değerle karşılaştırılır (Windows CNG). Uyuşmazsa çalıştırılmaz.
//! 2. İşe özel AppContainer SID'i türetilir (profil oluşturulmaz). Yetenek (capability) verilmez:
//!    ağ yetkisi yoktur.
//! 3. İşe özel geçici kök açılır: `bin\` (ikilinin kopyası, yalnız okuma ve çalıştırma) ve
//!    `w\` (çalışma klasörü, okuma ve yazma). Erişim yalnız bu işin SID'ine verilir. Kopyanın
//!    özeti çalıştırmadan hemen önce yeniden doğrulanır.
//! 4. Süreç `CreateProcessW` ile, öznitelik listesinde AppContainer güvenlik yetenekleri,
//!    iş nesnesi listesi (PROC_THREAD_ATTRIBUTE_JOB_LIST) ve alt süreç yasağıyla başlatılır.
//!    Böylece süreç sınırlar uygulanmadan tek komut bile çalıştıramaz. Tanıtıcı aktarılmaz,
//!    ortam bloğu yalnız verilen değişkenleri içerir.
//! 5. Bitince çıktılar boyut sınırıyla okunur, kök klasör silinir.
//!
//! Herhangi bir adım kurulamazsa çalıştırma reddedilir; yalıtımsız yedek yol yoktur.

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::time::{Duration, Instant};

/// Çalıştırılacak ikili ve sabitlenmiş SHA-256 değeri (büyük/küçük harf duyarsız onaltılık).
#[derive(Clone, Debug)]
pub struct Ikili {
    pub yol: PathBuf,
    pub sha256: String,
}

#[derive(Clone, Debug)]
pub struct Sinirlar {
    pub sure: Duration,
    pub bellek: usize,
    /// Okunacak her çıktı dosyası için üst sınır.
    pub cikti_dosyasi: usize,
    pub kok: Option<PathBuf>,
    /// 0.6C.14D.3: çalışma klasörü ve AppContainer profil klasörünün toplam üst sınırı (bayt).
    /// Gerçek kota değil, periyodik boyut gözetimidir (`DISK_GOZETIM` aralığıyla).
    pub disk: u64,
}

impl Default for Sinirlar {
    fn default() -> Self {
        Sinirlar {
            sure: Duration::from_secs(5),
            bellek: 256 << 20,
            cikti_dosyasi: 4 << 20,
            kok: None,
            disk: 16 << 20,
        }
    }
}

pub struct Gorev<'a> {
    pub ikili: &'a Ikili,
    pub argumanlar: &'a [&'a str],
    pub girdiler: &'a [(&'a str, &'a [u8])],
    pub ciktilar: &'a [&'a str],
    /// Sürece verilecek ortam değişkenleri; NASM için boş.
    pub ortam: &'a [(&'a str, &'a str)],
    pub sinir: &'a Sinirlar,
}

#[derive(Debug)]
pub enum KumHata {
    /// İkili yok, okunamıyor ya da özeti uyuşmuyor.
    Butunluk(String),
    /// AppContainer, ACL, iş nesnesi ya da süreç kurulamadı; çalıştırılmadı.
    Yalitim(String),
    ZamanAsimi,
    Iptal,
    CiktiSiniri(String),
    /// Çalışma alanının disk kullanımı sınırı aştı; süreç durduruldu.
    DiskSiniri(String),
    Sistem(String),
}

#[derive(Debug)]
pub struct KumSonuc {
    pub cikis: u32,
    /// İstenen çıktı dosyaları; oluşmadıysa None.
    pub dosyalar: Vec<(String, Option<Vec<u8>>)>,
    pub tepe_bellek: usize,
    pub sure: Duration,
    /// Kullanılan (ve silinen) AppContainer profilinin adı.
    pub profil: String,
}

static SEQ: AtomicU64 = AtomicU64::new(0);

fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

fn wide_path(p: &Path) -> Vec<u16> {
    use std::os::windows::ffi::OsStrExt;
    p.as_os_str().encode_wide().chain(std::iter::once(0)).collect()
}

#[allow(non_snake_case, clippy::upper_case_acronyms)]
mod ffi {
    use std::ffi::c_void;

    #[repr(C)]
    pub struct SecurityCapabilities {
        pub app_container_sid: *mut c_void,
        pub capabilities: *mut c_void,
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
        pub fn WaitForSingleObject(h: isize, ms: u32) -> u32;
        pub fn GetProcessIoCounters(h: isize, c: *mut [u64; 6]) -> i32;
        pub fn WaitForMultipleObjects(n: u32, h: *const isize, all: i32, ms: u32) -> u32;
        pub fn CreateWaitableTimerExW(attr: *mut c_void, name: *const u16, flags: u32, access: u32) -> isize;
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
        pub fn LocalFree(p: *mut c_void) -> *mut c_void;
        pub fn OpenProcess(access: u32, inherit: i32, pid: u32) -> isize;
        pub fn GetCurrentProcess() -> isize;
        pub fn GetProcessTimes(h: isize, c: *mut u64, e: *mut u64, k: *mut u64, u: *mut u64) -> i32;
    }
    #[link(name = "userenv")]
    extern "system" {
        pub fn DeriveAppContainerSidFromAppContainerName(
            name: *const u16,
            sid: *mut *mut c_void,
        ) -> i32;
        pub fn CreateAppContainerProfile(
            name: *const u16,
            display: *const u16,
            desc: *const u16,
            caps: *mut c_void,
            count: u32,
            sid: *mut *mut c_void,
        ) -> i32;
        pub fn DeleteAppContainerProfile(name: *const u16) -> i32;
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

/// SHA-256 (Windows CNG, BCRYPT_SHA256_ALG_HANDLE), büyük harf onaltılık.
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

/// İşe özel AppContainer profili ve SID'i. Windows süreci yalnız kayıtlı profille başlatır
/// (kayıtsız SID ile CreateProcessW 2 numaralı hatayı verir, ölçüldü). Profil kullanıcı
/// düzeyindedir, yönetici gerekmez; düşünce (Drop) silinir.
pub struct AcSid {
    sid: *mut std::ffi::c_void,
    ad: Option<String>,
}

impl AcSid {
    pub fn olustur(ad: &str) -> Result<AcSid, String> {
        let mut sid = std::ptr::null_mut();
        let w = wide(ad);
        let hr = unsafe {
            ffi::CreateAppContainerProfile(
                w.as_ptr(),
                w.as_ptr(),
                wide("PraxByte derleyici yalıtımı").as_ptr(),
                std::ptr::null_mut(),
                0, // yetenek yok: ağ, kullanıcı klasörleri, aygıtlar kapalı
                &mut sid,
            )
        };
        if hr != 0 || sid.is_null() {
            // Önceki çökmüş bir çalıştırmadan kalan aynı adlı profil yeniden kullanılmaz.
            return Err(format!("CreateAppContainerProfile 0x{hr:08X}"));
        }
        Ok(AcSid { sid, ad: Some(ad.into()) })
    }

    /// Yalnız SID türetir (profil oluşturmaz); sınamada adın SID'e dönüşümü için.
    pub fn tureti(ad: &str) -> Result<AcSid, String> {
        let mut sid = std::ptr::null_mut();
        let hr = unsafe { ffi::DeriveAppContainerSidFromAppContainerName(wide(ad).as_ptr(), &mut sid) };
        if hr != 0 || sid.is_null() {
            return Err(format!("DeriveAppContainerSidFromAppContainerName 0x{hr:08X}"));
        }
        Ok(AcSid { sid, ad: None })
    }

    pub fn metin(&self) -> String {
        let mut p: *mut u16 = std::ptr::null_mut();
        unsafe {
            if ffi::ConvertSidToStringSidW(self.sid, &mut p) == 0 {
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

    /// Bu SID'e klasör (ve altındakiler) üzerinde izin ekler. `yazma` false ise okuma+çalıştırma.
    pub fn izin_ver(&self, yol: &Path, yazma: bool) -> Result<(), String> {
        const GENERIC_READ: u32 = 0x8000_0000;
        const GENERIC_WRITE: u32 = 0x4000_0000;
        const GENERIC_EXECUTE: u32 = 0x2000_0000;
        const DELETE: u32 = 0x0001_0000;
        const GRANT_ACCESS: i32 = 1;
        const SUB_CONTAINERS_AND_OBJECTS_INHERIT: u32 = 3;
        const TRUSTEE_IS_SID: i32 = 0;
        const SE_FILE_OBJECT: i32 = 1;
        const DACL_SECURITY_INFORMATION: u32 = 4;
        let mut perm = GENERIC_READ | GENERIC_EXECUTE;
        if yazma {
            perm |= GENERIC_WRITE | DELETE;
        }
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
                mode: GRANT_ACCESS,
                inheritance: SUB_CONTAINERS_AND_OBJECTS_INHERIT,
                trustee: ffi::TrusteeW {
                    multiple: std::ptr::null_mut(),
                    multiple_op: 0,
                    form: TRUSTEE_IS_SID,
                    ttype: 0,
                    name: self.sid,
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
}

impl Drop for AcSid {
    fn drop(&mut self) {
        unsafe {
            ffi::FreeSid(self.sid);
            if let Some(ad) = &self.ad {
                ffi::DeleteAppContainerProfile(wide(ad).as_ptr());
            }
        }
    }
}

/// İşe özel kök klasör; düşünce salt okunur bayrakları kaldırılıp silinir.
struct Kok(PathBuf);

impl Drop for Kok {
    fn drop(&mut self) {
        if let Ok(rd) = std::fs::read_dir(self.0.join("bin")) {
            for e in rd.flatten() {
                if let Ok(md) = e.metadata() {
                    let mut p = md.permissions();
                    #[allow(clippy::permissions_set_readonly_false)]
                    p.set_readonly(false);
                    let _ = std::fs::set_permissions(e.path(), p);
                }
            }
        }
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

/// Bir ikiliyi yalıtılmış olarak çalıştırır. Yalıtım kurulamazsa çalıştırmaz.
pub fn calistir(g: &Gorev, iptal: &AtomicBool) -> Result<KumSonuc, KumHata> {
    let yal = |s: String| KumHata::Yalitim(s);
    let sys = |e: std::io::Error| KumHata::Sistem(e.to_string());
    // 1. Bütünlük
    let veri = std::fs::read(&g.ikili.yol)
        .map_err(|e| KumHata::Butunluk(format!("{}: {e}", g.ikili.yol.display())))?;
    let ozet = sha256(&veri).map_err(KumHata::Butunluk)?;
    if !ozet.eq_ignore_ascii_case(&g.ikili.sha256) {
        return Err(KumHata::Butunluk(format!(
            "{}: SHA-256 {ozet}, beklenen {}",
            g.ikili.yol.display(),
            g.ikili.sha256
        )));
    }
    // 2. İşe özel SID ve kök
    // Adlar sahip sürecin kimliğini (PID + başlangıç zamanı) taşır; çökme sonrası temizlik
    // (`artiklari_temizle`) sahibin yaşayıp yaşamadığını buna göre anlar.
    let seq = SEQ.fetch_add(1, Ordering::Relaxed);
    let (pid, bas) = (std::process::id(), surec_baslangici());
    let ad = format!("{PROFIL_ONEKI}{pid}.{bas:016x}.{seq}");
    let kok_ad = format!("{KOK_ONEKI}{pid}-{bas:016x}-{seq}");
    let kok_yol = g.sinir.kok.clone().unwrap_or_else(std::env::temp_dir).join(&kok_ad);
    std::fs::create_dir(&kok_yol).map_err(sys)?;
    let kok = Kok(kok_yol);
    std::fs::write(kok.0.join(ISARET), format!("{ISARET_BASI}\n{kok_ad}\n{ad}\n")).map_err(sys)?;
    let sid = AcSid::olustur(&ad).map_err(yal)?;
    let profil_dir = std::env::var_os("LOCALAPPDATA").map(|l| PathBuf::from(l).join("Packages").join(&ad));
    let bin = kok.0.join("bin");
    let w = kok.0.join("w");
    std::fs::create_dir(&bin).map_err(sys)?;
    std::fs::create_dir(&w).map_err(sys)?;
    let exe_ad = g.ikili.yol.file_name().unwrap_or_default();
    let exe = bin.join(exe_ad);
    std::fs::write(&exe, &veri).map_err(sys)?;
    drop(veri);
    let mut p = std::fs::metadata(&exe).map_err(sys)?.permissions();
    p.set_readonly(true);
    std::fs::set_permissions(&exe, p).map_err(sys)?;
    sid.izin_ver(&bin, false).map_err(yal)?;
    sid.izin_ver(&w, true).map_err(yal)?;
    for (ad, icerik) in g.girdiler {
        if ad.contains(['/', '\\', ':']) || ad.starts_with('.') {
            return Err(KumHata::Sistem(format!("geçersiz girdi adı {ad}")));
        }
        std::fs::write(w.join(ad), icerik).map_err(sys)?;
    }
    // Çalıştırılacak kopyanın özeti yeniden doğrulanır.
    let kopya = std::fs::read(&exe).map_err(|e| KumHata::Butunluk(e.to_string()))?;
    if !sha256(&kopya).map_err(KumHata::Butunluk)?.eq_ignore_ascii_case(&g.ikili.sha256) {
        return Err(KumHata::Butunluk("kopya özeti uyuşmuyor".into()));
    }
    drop(kopya);
    // 3. İş nesnesi
    let cpu = ((g.sinir.sure.as_nanos() / 100) as i64).max(10_000);
    let job = crate::nasm::job::Job::new(g.sinir.bellek, cpu).map_err(|e| yal(e.to_string()))?;
    // 4. Süreç
    let mut cmd = format!("\"{}\"", exe.display());
    for a in g.argumanlar {
        if a.contains('"') {
            return Err(KumHata::Sistem("argümanda tırnak".into()));
        }
        cmd.push_str(&format!(" \"{a}\""));
    }
    let mut cmd_w = wide(&cmd);
    let mut env_w: Vec<u16> = Vec::new();
    for (k, v) in g.ortam {
        env_w.extend(format!("{k}={v}").encode_utf16());
        env_w.push(0);
    }
    // Yalnız sistem klasörü ve LOCALAPPDATA verilir; TEMP, USERPROFILE, NASMENV gibi
    // değişkenler aktarılmaz.
    if !g.ortam.iter().any(|(k, _)| k.eq_ignore_ascii_case("SystemRoot")) {
        let root = std::env::var("SystemRoot").unwrap_or_else(|_| "C:\\Windows".into());
        env_w.extend(format!("SystemRoot={root}").encode_utf16());
        env_w.push(0);
    }
    // Windows AppContainer profil klasörünü LOCALAPPDATA ile bulur; yoksa CreateProcessW 203
    // numaralı hatayı verir (ölçüldü). Değer yalnız yol bilgisidir; AppContainer bu klasöre
    // erişemez (kendi profil klasörü dışında).
    if let Ok(v) = std::env::var("LOCALAPPDATA") {
        env_w.extend(format!("LOCALAPPDATA={v}").encode_utf16());
        env_w.push(0);
    }
    env_w.push(0);
    let exe_w = wide_path(&exe);
    let cwd_w = wide_path(&w);
    let start;
    let mut pi: ffi::ProcessInformation = unsafe { std::mem::zeroed() };
    unsafe {
        const PROC_THREAD_ATTRIBUTE_SECURITY_CAPABILITIES: usize = 0x0002_0009;
        const PROC_THREAD_ATTRIBUTE_JOB_LIST: usize = 0x0002_000D;
        const PROC_THREAD_ATTRIBUTE_CHILD_PROCESS_POLICY: usize = 0x0002_000E;
        const EXTENDED_STARTUPINFO_PRESENT: u32 = 0x0008_0000;
        const CREATE_UNICODE_ENVIRONMENT: u32 = 0x0000_0400;
        const DETACHED_PROCESS: u32 = 0x0000_0008;
        let mut size = 0usize;
        ffi::InitializeProcThreadAttributeList(std::ptr::null_mut(), 3, 0, &mut size);
        let mut buf = vec![0u8; size];
        let list = buf.as_mut_ptr() as *mut std::ffi::c_void;
        if ffi::InitializeProcThreadAttributeList(list, 3, 0, &mut size) == 0 {
            return Err(yal(format!("InitializeProcThreadAttributeList {}", std::io::Error::last_os_error())));
        }
        let mut caps = ffi::SecurityCapabilities {
            app_container_sid: sid.sid,
            capabilities: std::ptr::null_mut(),
            capability_count: 0, // ağ ve diğer yetenekler yok
            reserved: 0,
        };
        let mut jobs = [job.handle()];
        let mut child_policy: u32 = 1; // PROCESS_CREATION_CHILD_PROCESS_RESTRICTED
        let set = |attr: usize, v: *mut std::ffi::c_void, n: usize| {
            ffi::UpdateProcThreadAttribute(list, 0, attr, v, n, std::ptr::null_mut(), std::ptr::null_mut())
        };
        let ok = (set(
            PROC_THREAD_ATTRIBUTE_SECURITY_CAPABILITIES,
            &mut caps as *mut _ as *mut _,
            std::mem::size_of::<ffi::SecurityCapabilities>(),
        ) != 0)
            && (set(
                PROC_THREAD_ATTRIBUTE_JOB_LIST,
                jobs.as_mut_ptr() as *mut _,
                std::mem::size_of::<isize>(),
            ) != 0)
            && (set(
                PROC_THREAD_ATTRIBUTE_CHILD_PROCESS_POLICY,
                &mut child_policy as *mut _ as *mut _,
                4,
            ) != 0);
        if !ok {
            let e = std::io::Error::last_os_error();
            ffi::DeleteProcThreadAttributeList(list);
            return Err(yal(format!("UpdateProcThreadAttribute {e}")));
        }
        let mut si: ffi::StartupInfoExW = std::mem::zeroed();
        si.si.cb = std::mem::size_of::<ffi::StartupInfoExW>() as u32;
        si.attrs = list;
        start = Instant::now();
        let r = ffi::CreateProcessW(
            exe_w.as_ptr(),
            cmd_w.as_mut_ptr(),
            std::ptr::null_mut(),
            std::ptr::null_mut(),
            0, // tanıtıcı aktarımı yok
            // Konsolsuz: konsol açmak conhost alt süreci gerektirir, alt süreç yasağıyla
            // 0xC0000142 hatası verir (ölçüldü).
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
    unsafe { ffi::CloseHandle(pi.thread) };
    // 5. Bekleme, iptal, zaman aşımı
    let disk_tepe = std::cell::Cell::new(0u64);
    let disk_asildi = || {
        let n = klasor_boyutu(&w) + profil_dir.as_deref().map(klasor_boyutu).unwrap_or(0);
        disk_tepe.set(disk_tepe.get().max(n));
        (n > g.sinir.disk).then(|| format!("{n} bayt; sınır {} bayt", g.sinir.disk))
    };
    let mut son_gozetim = Instant::now();
    // 0.6C.14F.2: WaitForSingleObject'in zaman aşımı sistem zamanlayıcı adımına (varsayılan
    // 15,6 ms) yuvarlanır. Yüksek çözünürlüklü bekleme zamanlayıcısı (Windows 10 1803+) sistem
    // ayarını değiştirmeden ~1 ms'lik döngü sağlar; yoksa eski bekleme kullanılır.
    let zaman = yuksek_zamanlayici(BEKLEME_MS);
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
            return Err(KumHata::Sistem(format!("WaitForSingleObject {r}")));
        }
        // Ucuz ve her döngüde: iş nesnesinin toplam yazma sayacı (silinip yeniden yazılan veri de
        // sayılır). Klasör taraması (gerçek kapladığı yer) DISK_GOZETIM aralığıyla sürer.
        let yazilan = {
            let mut c = [0u64; 6];
            let ok = unsafe { ffi::GetProcessIoCounters(proc_h.0, &mut c) } != 0;
            if ok { c[4].max(job.written_bytes()) } else { job.written_bytes() }
        };
        if yazilan > g.sinir.disk {
            job.kill();
            unsafe { ffi::WaitForSingleObject(proc_h.0, 5000) };
            disk_asildi();
            return Err(KumHata::DiskSiniri(format!(
                "yazma hacmi {yazilan} bayt; sınır {} bayt (durdurulduktan sonra en çok {} bayt)",
                g.sinir.disk,
                disk_tepe.get()
            )));
        }
        if iptal.load(Ordering::Relaxed) {
            job.kill();
            unsafe { ffi::WaitForSingleObject(proc_h.0, 5000) };
            return Err(KumHata::Iptal);
        }
        if start.elapsed() >= g.sinir.sure {
            job.kill();
            unsafe { ffi::WaitForSingleObject(proc_h.0, 5000) };
            return Err(KumHata::ZamanAsimi);
        }
        if son_gozetim.elapsed() >= DISK_GOZETIM {
            son_gozetim = Instant::now();
            if let Some(m) = disk_asildi() {
                job.kill();
                unsafe { ffi::WaitForSingleObject(proc_h.0, 5000) };
                disk_asildi();
                return Err(KumHata::DiskSiniri(format!("{m} (durdurulduktan sonra en çok {} bayt)", disk_tepe.get())));
            }
        }
    };
    if let Some(m) = disk_asildi() {
        return Err(KumHata::DiskSiniri(m));
    }
    let sure = start.elapsed();
    // İş nesnesinin CPU sınırı süreci öldürdüyse (ERROR_NOT_ENOUGH_QUOTA ya da süre dolduktan
    // sonra sıfırdan farklı çıkış) zaman aşımıdır.
    if cikis == 0x705 || (cikis != 0 && sure >= g.sinir.sure) {
        return Err(KumHata::ZamanAsimi);
    }
    let tepe_bellek = job.peak_memory();
    drop(job);
    drop(proc_h);
    // 6. Çıktılar
    let mut dosyalar = Vec::new();
    for ad in g.ciktilar {
        let p = w.join(ad);
        let v = match std::fs::metadata(&p) {
            Ok(md) if md.len() as usize > g.sinir.cikti_dosyasi => {
                return Err(KumHata::CiktiSiniri(format!(
                    "{ad} {} bayt; sınır {}",
                    md.len(),
                    g.sinir.cikti_dosyasi
                )))
            }
            Ok(_) => Some(std::fs::read(&p).map_err(sys)?),
            Err(_) => None,
        };
        dosyalar.push((ad.to_string(), v));
    }
    drop(kok);
    Ok(KumSonuc {
        cikis,
        dosyalar,
        tepe_bellek,
        sure,
        profil: ad,
    })
}

/// Disk gözetimi aralığı. Bu aralıkta yazılabilecek veri sınırın üstüne taşabilir (ölçüm: 0032).
pub const DISK_GOZETIM: Duration = Duration::from_millis(5);
/// Bekleme döngüsünün yüksek çözünürlüklü zamanlayıcı aralığı (0.6C.14F.2).
const BEKLEME_MS: i32 = 1;

/// Periyodik, yüksek çözünürlüklü bekleme zamanlayıcısı. Desteklenmezse None.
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
    let ok = unsafe { ffi::SetWaitableTimer(t.0, &ilk, ms, std::ptr::null_mut(), std::ptr::null_mut(), 0) };
    (ok != 0).then_some(t)
}
pub const PROFIL_ONEKI: &str = "PraxByte.Kum.";
pub const KOK_ONEKI: &str = "praxbyte-kum-";
const ISARET: &str = ".praxbyte-kum";
const ISARET_BASI: &str = "PraxByte kum havuzu çalışma alanı";

/// Klasördeki dosyaların toplam boyutu; bağlantı ve yönlendirme noktaları (reparse) izlenmez.
fn klasor_boyutu(p: &Path) -> u64 {
    let Ok(rd) = std::fs::read_dir(p) else { return 0 };
    let mut n = 0;
    for e in rd.flatten() {
        let Ok(md) = e.path().symlink_metadata() else { continue };
        if yonlendirme(&md) {
            continue;
        }
        // Açık ve büyüyen dosyada dizin girdisindeki boyut gecikir (ölçüldü: 40 MiB'a varan
        // fark); gerçek boyut dosya açılıp tanıtıcıdan okunur. std paylaşım kipi yazana izin verir.
        n += if md.is_dir() {
            klasor_boyutu(&e.path())
        } else {
            std::fs::File::open(e.path()).and_then(|f| f.metadata()).map(|m| m.len()).unwrap_or(md.len())
        };
    }
    n
}

fn yonlendirme(md: &std::fs::Metadata) -> bool {
    use std::os::windows::fs::MetadataExt;
    const FILE_ATTRIBUTE_REPARSE_POINT: u32 = 0x400;
    md.file_attributes() & FILE_ATTRIBUTE_REPARSE_POINT != 0 || md.file_type().is_symlink()
}

/// Sürecin başlangıç zamanı (FILETIME). PID yeniden kullanımını ayırt etmek için.
fn surec_baslangici_h(h: isize) -> Option<u64> {
    let (mut c, mut e, mut k, mut u) = (0u64, 0u64, 0u64, 0u64);
    (unsafe { ffi::GetProcessTimes(h, &mut c, &mut e, &mut k, &mut u) } != 0).then_some(c)
}

pub fn surec_baslangici() -> u64 {
    surec_baslangici_h(unsafe { ffi::GetCurrentProcess() }).unwrap_or(0)
}

/// Sahip süreç yaşıyor mu? Emin olunamayan her durumda "yaşıyor" denir (silmeme yönünde).
fn sahip_yasiyor(pid: u32, bas: u64) -> bool {
    const PROCESS_QUERY_LIMITED_INFORMATION: u32 = 0x1000;
    const STILL_ACTIVE: u32 = 259;
    let h = unsafe { ffi::OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid) };
    if h == 0 {
        // 87: böyle bir süreç yok. Erişim reddi gibi diğer hatalarda yaşıyor sayılır.
        return std::io::Error::last_os_error().raw_os_error() != Some(87);
    }
    let h = Handle(h);
    let mut kod = 0u32;
    let calisiyor = unsafe { ffi::GetExitCodeProcess(h.0, &mut kod) } != 0 && kod == STILL_ACTIVE;
    // Aynı PID başka bir sürece verilmişse başlangıç zamanı farklıdır.
    calisiyor && surec_baslangici_h(h.0).map(|c| c == bas).unwrap_or(true)
}

/// `<önek><pid><ayraç><16 onaltılık><ayraç><sıra>` adını çözer.
fn ad_coz(ad: &str, onek: &str, ayrac: char) -> Option<(u32, u64)> {
    let r = ad.get(..onek.len()).filter(|o| o.eq_ignore_ascii_case(onek)).map(|_| &ad[onek.len()..])?;
    let mut it = r.split(ayrac);
    let pid = it.next()?.parse().ok()?;
    let bas = it.next().filter(|b| b.len() == 16).and_then(|b| u64::from_str_radix(b, 16).ok())?;
    it.next()?.parse::<u64>().ok()?;
    it.next().is_none().then_some((pid, bas))
}

#[derive(Debug, Default)]
pub struct Temizlik {
    pub silinen_klasor: Vec<String>,
    pub silinen_profil: Vec<String>,
    /// Atlananlar ve nedenleri (sahibi yaşıyor, işaret yok, yönlendirme, ...).
    pub atlanan: Vec<String>,
}

/// 0.6C.14D.3: ana süreç beklenmedik biçimde kapanınca kalan çalışma klasörlerini ve
/// AppContainer profillerini temizler. Yalnız PraxByte adlandırmasına uyan, sahibi yaşamayan
/// kaynaklara dokunur. Klasörlerde işaret dosyası ve içindeki adın eşleşmesi aranır; bağlantı
/// ve yönlendirme noktaları izlenmez ve silinmez. Profiller yalnız `DeleteAppContainerProfile`
/// ile silinir. `kok` yoksa sistem geçici klasörü taranır.
pub fn artiklari_temizle(kok: Option<&Path>) -> Temizlik {
    let mut t = Temizlik::default();
    let kok = kok.map(Path::to_path_buf).unwrap_or_else(std::env::temp_dir);
    if let Ok(rd) = std::fs::read_dir(&kok) {
        for e in rd.flatten() {
            let ad = e.file_name().to_string_lossy().into_owned();
            let Some((pid, bas)) = ad_coz(&ad, KOK_ONEKI, '-') else { continue };
            let p = e.path();
            let Ok(md) = p.symlink_metadata() else { continue };
            if yonlendirme(&md) || !md.is_dir() {
                t.atlanan.push(format!("{ad}: klasör değil ya da yönlendirme"));
                continue;
            }
            let isaret = p.join(ISARET);
            let gecerli = isaret.symlink_metadata().map(|m| m.is_file() && !yonlendirme(&m)).unwrap_or(false)
                && std::fs::read_to_string(&isaret)
                    .map(|s| {
                        let mut l = s.lines();
                        l.next() == Some(ISARET_BASI) && l.next() == Some(ad.as_str())
                    })
                    .unwrap_or(false);
            if !gecerli {
                t.atlanan.push(format!("{ad}: işaret dosyası yok ya da uyuşmuyor"));
                continue;
            }
            if sahip_yasiyor(pid, bas) {
                t.atlanan.push(format!("{ad}: sahibi çalışıyor"));
                continue;
            }
            drop(Kok(p)); // salt okunur bayrakları kaldırıp siler
            if kok.join(&ad).exists() {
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
                let Some((pid, bas)) = ad_coz(&ad, PROFIL_ONEKI, '.') else { continue };
                if sahip_yasiyor(pid, bas) {
                    t.atlanan.push(format!("{ad}: sahibi çalışıyor"));
                    continue;
                }
                let hr = unsafe { ffi::DeleteAppContainerProfile(wide(&ad).as_ptr()) };
                if hr == 0 {
                    t.silinen_profil.push(ad);
                } else {
                    t.atlanan.push(format!("{ad}: DeleteAppContainerProfile 0x{hr:08X}"));
                }
            }
        }
    }
    t
}

struct Handle(isize);

impl Drop for Handle {
    fn drop(&mut self) {
        unsafe { ffi::CloseHandle(self.0) };
    }
}
