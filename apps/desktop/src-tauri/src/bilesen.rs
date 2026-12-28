//! C, C++ ve Arduino derleyici paketinin uygulama içinden yönetimi (0135): indirme, dosyadan kurma,
//! doğrulama, onarma ve kaldırma.
//!
//! İndirme öğrencinin hesabıyla, uygulama içinde sabit adresten yapılır. Program Files klasörüne yazan
//! bölüm ayrı bir süreçtir: `praxbyte.exe --bilesen …` Windows'un yönetici onayıyla, penceresiz açılır.
//! O süreç kendisine verilen dosyaya güvenmez; dosyayı öğrencinin yazamadığı klasöre kopyalar ve özetini
//! orada denetler. Yarım paket oluşmaz: yeni klasör doğrulanınca adı değiştirilir, hata olursa eskisi kalır.

use super::cpplab::CppState;
use super::yapayzeka::{Hata, arkada, dosya_ozeti, hata};
use super::yapayzeka_indir::{
    CREATE_NO_WINDOW, Dosya, Indirici, Indirme, bos_disk, indir, kayit, sistem_programi, yarim_yolu,
};
use praxbyte_cpplab::{konum, paket};
use serde::Serialize;
use std::os::windows::ffi::{OsStrExt, OsStringExt};
use std::os::windows::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::Arc;
use tauri::{State, WebviewWindow};
use windows_sys::Win32::Foundation::{CloseHandle, GetLastError, WAIT_TIMEOUT};
use windows_sys::Win32::Security::{
    CheckTokenMembership, CreateWellKnownSid, GetTokenInformation, SECURITY_MAX_SID_SIZE,
    TOKEN_ELEVATION, TOKEN_QUERY, TokenElevation, WinBuiltinAdministratorsSid,
};
use windows_sys::Win32::System::Threading::{
    GetCurrentProcess, GetExitCodeProcess, OpenProcessToken, WaitForSingleObject,
};
use windows_sys::Win32::UI::Controls::Dialogs::{
    GetOpenFileNameW, OFN_DONTADDTORECENT, OFN_EXPLORER, OFN_FILEMUSTEXIST, OFN_HIDEREADONLY,
    OFN_NOCHANGEDIR, OFN_PATHMUSTEXIST, OPENFILENAMEW,
};
use windows_sys::Win32::UI::Shell::{
    SEE_MASK_FLAG_NO_UI, SEE_MASK_NOCLOSEPROCESS, SHELLEXECUTEINFOW, ShellExecuteExW,
};

/// Yayımlanan paket (`tools/surum/derleyici-paketi.mjs` üretir).
const PAKET: Dosya = Dosya {
    adres: "https://github.com/kilicaslanmustafaberk/PraxByte/releases/download/derleyici-wasi-35-2/praxbyte-derleyici-cpp-wasi-35-2.zip",
    boyut: 52_508_044,
    ozet: "9ba4994d45f07fa2d3b31c6c44a529752c6fc9b6e125b258f16ec859ff4fea2d",
};
/// Microsoft'un kendi sunucusundaki Visual C++ kitaplığı. PraxByte bu dosyayı dağıtmaz.
const VC: Dosya = Dosya {
    adres: "https://download.visualstudio.microsoft.com/download/pr/ced55bd0-7b56-4221-832d-ba87f2f40e8c/CC0FF0EB1DC3F5188AE6300FAEF32BF5BEEBA4BDD6E8E445A9184072096B713B/VC_redist.x64.exe",
    boyut: 25_635_768,
    ozet: "cc0ff0eb1dc3f5188ae6300faef32bf5beeba4bdd6e8e445a9184072096b713b",
};
const PAKET_DOSYASI: &str = "praxbyte-derleyici-cpp-wasi-35-2.zip";
const VC_DOSYASI: &str = "VC_redist.x64.exe";
const KIMLIK: &str = "wasi";
/// Yükseltilmiş sürecin ilk bağımsız değişkeni.
pub const KIP: &str = "--bilesen";

/// Derleyicinin ve koşucunun yetenek kimlikleri; `Kur-CppPaketi.ps1` ile aynıdır.
const DERLEYICI_SID: &str = "S-1-15-3-1024-1793099425-2173752725-2928961210-3804559358-164466722-2988461260-3425149018-414878739";
const KOSUCU_SID: &str = "S-1-15-3-1024-1926885531-984991630-1630473362-3848226468-2682035402-2076567737-3854233731-1692469056";

/// Kurulu paketin yaklaşık boyutu ve açma sırasında gereken pay.
const KURULU: u64 = 134 << 20;
const PAY: u64 = 64 << 20;

mod ariza;
use ariza::{Ariza, Neden};

/// İndirme klasörü; sınama sürecinde yalnız sınama alanı kullanılır.
pub fn klasor_coz(app_local: Option<PathBuf>) -> Option<PathBuf> {
    crate::sinama::klasor(
        "PRAXBYTE_BILESEN_KLASORU",
        app_local.map(|d| d.join("bilesen")),
    )
}

#[derive(Clone, Default)]
pub struct Bilesenler {
    indirici: Indirici,
    /// İndirilen dosyaların geçici yeri.
    kok: Option<Arc<PathBuf>>,
}
impl Bilesenler {
    pub fn yeni(kok: Option<PathBuf>) -> Self {
        Self {
            indirici: Indirici::default(),
            kok: kok.map(Arc::new),
        }
    }
    fn kok(&self) -> Result<&Path, Hata> {
        self.kok
            .as_deref()
            .map(PathBuf::as_path)
            .ok_or_else(|| hata("indirme", "İndirme klasörü bulunamadı."))
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Durum {
    indirme: Option<Indirme>,
    /// İndirilecek bayt; kitaplık eksikse onu da içerir.
    boyut: u64,
    /// Visual C++ kitaplığı eksik mi.
    vc_eksik: bool,
    /// Diskte duran indirme artığı (bayt).
    artik: u64,
    /// Kurulu paketin sürümü; bildirim okunamazsa boştur.
    surum: Option<String>,
    /// Kurulu paket eski ama kullanılabilir.
    eski: bool,
    /// İnternetsiz kurulum için Microsoft dosyasının sabit adresi ve özeti.
    vc_adres: &'static str,
    vc_ozet: &'static str,
}

fn boyu(yol: &Path) -> u64 {
    std::fs::metadata(yol).map_or(0, |m| m.len())
}
fn artiklar(kok: &Path) -> [PathBuf; 4] {
    let (p, v) = (kok.join(PAKET_DOSYASI), kok.join(VC_DOSYASI));
    [yarim_yolu(&p), yarim_yolu(&v), p, v]
}
fn kurulu_surum() -> Option<String> {
    let m = std::fs::read_to_string(konum::wasi_yolu().ok()?.join(paket::BILDIRIM)).ok()?;
    Some(paket::Bildirim::coz(&m).ok()?.alan("surum")?.to_string())
}

impl Bilesenler {
    fn durum(&self) -> Durum {
        let vc_eksik = konum::eksik_vc_kitapligi().is_some();
        let surum = kurulu_surum();
        Durum {
            indirme: self.indirici.durum(),
            boyut: PAKET.boyut + if vc_eksik { VC.boyut } else { 0 },
            vc_eksik,
            artik: self
                .kok()
                .map_or(0, |k| artiklar(k).iter().map(|y| boyu(y)).sum()),
            eski: surum.as_deref().is_some_and(|s| s != paket::WASI_SURUM),
            surum,
            vc_adres: VC.adres,
            vc_ozet: VC.ozet,
        }
    }

    /// Eksik dosyaları indirir, sonra yönetici onayıyla kurar.
    fn kur(&self) -> Result<(), Hata> {
        izin_istenebilir_mi()?;
        let kok = self.kok()?;
        let (zip, vc) = (kok.join(PAKET_DOSYASI), kok.join(VC_DOSYASI));
        let vc_eksik = konum::eksik_vc_kitapligi().is_some();
        let toplam = PAKET.boyut + if vc_eksik { VC.boyut } else { 0 };
        self.indirici.yurut(KIMLIK, toplam, |dur, ilerle| {
            // Onay penceresi kapatıldıysa inen dosya durur; yeniden indirilmez.
            if boyu(&zip) != PAKET.boyut {
                indir(PAKET, &zip, dur, ilerle)?;
            }
            if vc_eksik && boyu(&vc) != VC.boyut {
                indir(VC, &vc, dur, &|d, n| ilerle(d, PAKET.boyut + n))?;
            }
            let r = yukselt(
                &kur_arg(&zip, vc_eksik.then_some(vc.as_path())),
                "kuruluyor",
                vc_eksik,
                &|a| ilerle(a, toplam),
            );
            sonra_temizle(kok, &r);
            r
        })
    }

    /// Önceden indirilmiş paketi kurar. Kitaplık eksikse paketin yanındaki Microsoft dosyası kullanılır.
    fn dosyadan(&self, zip: &Path) -> Result<(), Hata> {
        self.indirici.yurut(KIMLIK, PAKET.boyut, |dur, ilerle| {
            ilerle("denetleniyor", 0);
            izin_istenebilir_mi()?;
            denetle(zip, PAKET, dur)?;
            let vc = zip.with_file_name(VC_DOSYASI);
            let vc_eksik = konum::eksik_vc_kitapligi().is_some();
            if vc_eksik {
                if !vc.is_file() {
                    return Err(hata(
                        "vcDosyasiYok",
                        "Bu bilgisayarda Microsoft Visual C++ kitaplığı yok. VC_redist.x64.exe dosyasını Microsoft’un sitesinden indirip paketle aynı klasöre koy, sonra yeniden dene.",
                    ));
                }
                denetle(&vc, VC, dur).map_err(|h| {
                    if h.kod() != "dosyaYanlis" {
                        h
                    } else {
                        hata("vcDosyasiFarkli", "Paketin yanındaki VC_redist.x64.exe beklenen sürüm değil. İnternet varken “İndir ve kur” düğmesini kullan ya da kitaplığı kendin kurup yeniden dene.")
                    }
                })?;
            }
            yukselt(
                &kur_arg(zip, vc_eksik.then_some(vc.as_path())),
                "kuruluyor",
                vc_eksik,
                &|a| ilerle(a, PAKET.boyut),
            )
        })
    }

    fn kaldir(&self) -> Result<(), Hata> {
        izin_istenebilir_mi()?;
        self.indirici.yurut(KIMLIK, 0, |_, ilerle| {
            yukselt(&["kaldir".into()], "kaldiriliyor", false, &|a| ilerle(a, 0))
        })?;
        if let Some(k) = self.kok.as_deref() {
            temizle(k);
        }
        Ok(())
    }
}

fn denetle(yol: &Path, d: Dosya, dur: &dyn Fn() -> bool) -> Result<(), Hata> {
    let bozuk = || {
        hata(
            "dosyaYanlis",
            "Bu dosya PraxByte’ın beklediği paket değil. Hiçbir şey kurulmadı.",
        )
    };
    let okunamadi = |e: std::io::Error| {
        hata("dosyaOkunamadi", "Seçilen dosya okunamadı.").ayrintili(e.to_string())
    };
    if std::fs::metadata(yol).map_err(okunamadi)?.len() != d.boyut {
        return Err(bozuk());
    }
    match dosya_ozeti(yol, dur).map_err(okunamadi)? {
        None => Err(hata("durdu", "İşlem durduruldu.")),
        Some(o) if o == d.ozet => Ok(()),
        Some(_) => Err(bozuk()),
    }
}
fn temizle(kok: &Path) {
    for y in artiklar(kok) {
        let _ = std::fs::remove_file(y);
    }
}
/// Kurulum bitince inen dosya silinir. Onay verilmediyse durur; yalnız bozuk dosya saklanmaz, yoksa her
/// deneme aynı hatayı verir.
fn sonra_temizle(kok: &Path, r: &Result<(), Hata>) {
    if r.as_ref()
        .map_or_else(|h| h.kod() == "paketBozuk", |()| true)
    {
        temizle(kok);
    }
}
fn kur_arg(zip: &Path, vc: Option<&Path>) -> Vec<std::ffi::OsString> {
    let mut a = vec!["kur".into(), zip.as_os_str().to_owned()];
    a.extend(vc.map(|v| v.as_os_str().to_owned()));
    a
}

/// Bu süreç yönetici hakkıyla mı çalışıyor. Yükseltme bayrağı tek başına yetmez: UAC kapalıyken kısıtlı
/// süreçte de açık görünür (0135-B, Sandbox); bu yüzden Yöneticiler grubunun etkin olması da aranır.
fn yonetici_mi() -> bool {
    let mut j = std::ptr::null_mut();
    let mut e = TOKEN_ELEVATION::default();
    let mut n = 0u32;
    // SAFETY: Kendi sürecimizin belirteci okunur; tutamaç hemen kapatılır.
    unsafe {
        if OpenProcessToken(GetCurrentProcess(), TOKEN_QUERY, &raw mut j) == 0 {
            return false;
        }
        let r = GetTokenInformation(
            j,
            TokenElevation,
            (&raw mut e).cast(),
            size_of::<TOKEN_ELEVATION>() as u32,
            &raw mut n,
        );
        CloseHandle(j);
        if r == 0 || e.TokenIsElevated == 0 {
            return false;
        }
        let mut sid = [0u32; SECURITY_MAX_SID_SIZE as usize / 4];
        let mut boy = SECURITY_MAX_SID_SIZE;
        let sid = sid.as_mut_ptr().cast();
        let mut uye = 0;
        CreateWellKnownSid(
            WinBuiltinAdministratorsSid,
            std::ptr::null_mut(),
            sid,
            &raw mut boy,
        ) != 0
            && CheckTokenMembership(std::ptr::null_mut(), sid, &raw mut uye) != 0
            && uye != 0
    }
}
/// Windows'un yönetici onayı (UAC) bütünüyle kapalı mı. Yalnız okunur; değiştirilmez.
fn uac_kapali() -> bool {
    ilke_sifir("EnableLUA")
}
/// Kurum, standart hesaplarda izin istenmesini kapatmış mı: Windows sormadan reddeder (1260).
fn standart_izin_kapali() -> bool {
    ilke_sifir("ConsentPromptBehaviorUser")
}
fn ilke_sifir(ad: &str) -> bool {
    let mut b = [0u8; 4];
    kayit(
        r"SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System",
        ad,
        &mut b,
    ) == Some(4)
        && b == [0; 4]
}
fn uac_hatasi() -> Hata {
    hata(
        "uacKapali",
        "Bu bilgisayarda Windows yönetici izni penceresi kapalı. PraxByte izin isteyemedi.",
    )
}
/// UAC kapalıyken "runas" onay sormadan kısıtlı süreç açar. Boşuna indirme yapılmasın diye önce bakılır.
fn izin_istenebilir_mi() -> Result<(), Hata> {
    if uac_kapali() && !yonetici_mi() {
        return Err(uac_hatasi());
    }
    Ok(())
}

/// Uygulamayı yönetici onayıyla ikinci kez açar, bitmesini bekler ve sonucunu çevirir.
/// `asama` ekrandaki duruma dönüşür: önce onay, sonra gerekiyorsa Microsoft kitaplığı, sonra işin kendisi.
fn yukselt(
    arg: &[std::ffi::OsString],
    is: &'static str,
    kitaplik: bool,
    asama: &dyn Fn(&'static str),
) -> Result<(), Hata> {
    if crate::sinama::etkin() {
        return Err(hata("onayYok", "Sınama sürecinde yönetici onayı istenmez."));
    }
    let genis = |s: &std::ffi::OsStr| s.encode_wide().chain([0]).collect::<Vec<u16>>();
    let exe = std::env::current_exe().map_err(|e| ariza::isletim(&e).hata())?;
    // Windows dosya adında çift tırnak olamaz; bu yüzden tırnaklamak yeterlidir.
    let mut p = std::ffi::OsString::from(KIP);
    for a in arg {
        p.push(" \"");
        p.push(a);
        p.push("\"");
    }
    let (fiil, exe, p) = (genis("runas".as_ref()), genis(exe.as_os_str()), genis(&p));
    let mut i = SHELLEXECUTEINFOW {
        cbSize: size_of::<SHELLEXECUTEINFOW>() as u32,
        // NO_UI: Windows kendi hata kutusunu açmaz; nedeni PraxByte anlatır. Onay penceresini etkilemez.
        fMask: SEE_MASK_NOCLOSEPROCESS | SEE_MASK_FLAG_NO_UI,
        lpVerb: fiil.as_ptr(),
        lpFile: exe.as_ptr(),
        lpParameters: p.as_ptr(),
        nShow: 0,
        ..Default::default()
    };
    asama("onay");
    // SAFETY: UTF-16 tamponları çağrı boyunca yaşar; süreç tutamacı aşağıda kapatılır.
    if unsafe { ShellExecuteExW(&raw mut i) } == 0 || i.hProcess.is_null() {
        let e = unsafe { GetLastError() };
        return Err(ariza::acilamadi(e, standart_izin_kapali()));
    }
    // Paket klasörü oluşunca Microsoft kitaplığının kurulumu bitmiş demektir.
    let yeni = konum::program_files().map(|pf| yerler(&pf).yeni);
    let mut paket = !kitaplik;
    let mut kod = 0u32;
    // SAFETY: Tutamaç yukarıda alındı ve burada bir kez kapatılır.
    unsafe {
        while WaitForSingleObject(i.hProcess, 400) == WAIT_TIMEOUT {
            paket |= yeni.as_ref().is_ok_and(|y| y.exists());
            asama(if paket { is } else { "kitaplik" });
        }
        GetExitCodeProcess(i.hProcess, &raw mut kod);
        CloseHandle(i.hProcess);
    }
    match Ariza::coz(kod) {
        None => Ok(()),
        Some(a) if a.neden == Neden::Yetkisiz && uac_kapali() => Err(uac_hatasi()),
        Some(a) => Err(a.hata()),
    }
}

// ------------------------------------------------------------------ yükseltilmiş süreç

/// `--bilesen` ile açılan sürecin tamamı. Pencere açmaz, profil ve ayar okumaz.
pub fn yukseltilmis(arg: &[std::ffi::OsString]) -> i32 {
    islem(arg).err().map_or(0, Ariza::kod)
}
fn islem(arg: &[std::ffi::OsString]) -> Result<(), Ariza> {
    if !matches!(arg.first(), Some(k) if k == "kur" || k == "kaldir") {
        return Err(Neden::Gecersiz.into());
    }
    if !yonetici_mi() {
        return Err(Neden::Yetkisiz.into());
    }
    let pf = konum::program_files().map_err(|_| Neden::Bilinmeyen)?;
    match arg {
        [k, zip] if k == "kur" => kur_yukseltilmis(&pf, Path::new(zip), None),
        [k, zip, vc] if k == "kur" => kur_yukseltilmis(&pf, Path::new(zip), Some(Path::new(vc))),
        [k] if k == "kaldir" => kaldir_klasoru(&pf),
        _ => Err(Neden::Gecersiz.into()),
    }
}

struct Yerler {
    ust: PathBuf,
    hedef: PathBuf,
    yeni: PathBuf,
    eski: PathBuf,
    arsiv: PathBuf,
}
fn yerler(pf: &Path) -> Yerler {
    let hedef = konum::WASI_GORELI
        .iter()
        .fold(pf.to_path_buf(), |p, g| p.join(g));
    let ek = |e: &str| {
        let mut a = hedef.as_os_str().to_owned();
        a.push(e);
        PathBuf::from(a)
    };
    Yerler {
        ust: hedef.parent().unwrap_or(pf).to_path_buf(),
        yeni: ek(".kuruluyor"),
        eski: ek(".eski"),
        arsiv: ek(".arsiv"),
        hedef,
    }
}
fn sil(k: &Path) -> Result<(), Ariza> {
    match std::fs::remove_dir_all(k) {
        Err(e) if e.kind() != std::io::ErrorKind::NotFound => Err(ariza::klasor(k, &e)),
        _ => Ok(()),
    }
}
fn sistem(ad: &str, arg: &[&std::ffi::OsStr]) -> Result<(), Ariza> {
    let s = Command::new(sistem_programi(ad))
        .args(arg)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .creation_flags(CREATE_NO_WINDOW)
        .status();
    match s {
        Ok(s) if s.success() => Ok(()),
        Ok(s) => Err(ariza::win32(s.code().unwrap_or(0) as u32)),
        Err(e) => Err(ariza::isletim(&e)),
    }
}
/// Dosyayı korunan klasöre kopyalar ve özetini kopyada denetler; kaynak sonradan değişse de etkilemez.
fn guvenli_kopya(kaynak: &Path, klasor: &Path, ad: &str, d: Dosya) -> Result<PathBuf, Ariza> {
    if boyu(kaynak) != d.boyut {
        return Err(Neden::Bozuk.into());
    }
    let h = klasor.join(ad);
    std::fs::copy(kaynak, &h).map_err(|e| ariza::isletim(&e))?;
    match dosya_ozeti(&h, &|| false) {
        Ok(Some(o)) if o == d.ozet => Ok(h),
        Err(e) => Err(ariza::isletim(&e)),
        _ => Err(Neden::Bozuk.into()),
    }
}

fn kur_yukseltilmis(pf: &Path, zip: &Path, vc: Option<&Path>) -> Result<(), Ariza> {
    let y = yerler(pf);
    // Önceki değiştirme yarıda kaldıysa (elektrik kesildi gibi) eski paket yerine konur.
    if y.eski.is_dir() && !y.hedef.exists() {
        std::fs::rename(&y.eski, &y.hedef).map_err(|e| ariza::klasor(&y.eski, &e))?;
    }
    for k in [&y.yeni, &y.eski, &y.arsiv] {
        sil(k)?;
    }
    // Yer önceden ölçülür: yarıda biten kurulumun nedeni araçların çıkış kodundan anlaşılmaz.
    let gerek = PAKET.boyut + KURULU + PAY + vc.map_or(0, |_| 5 * VC.boyut);
    if bos_disk(pf).is_some_and(|b| b < gerek) {
        return Err(Neden::Yer.into());
    }
    std::fs::create_dir_all(&y.arsiv).map_err(|e| ariza::isletim(&e))?;
    let r = (|| {
        let z = guvenli_kopya(zip, &y.arsiv, PAKET_DOSYASI, PAKET)?;
        if let Some(v) = vc.filter(|_| konum::eksik_vc_kitapligi().is_some()) {
            let v = guvenli_kopya(v, &y.arsiv, VC_DOSYASI, VC)?;
            // Çıkış kodu yerine sonuca bakılır: 3010 (yeniden başlat) ve 1638 (yenisi var) da başarıdır.
            let r = Command::new(&v)
                .args(["/install", "/quiet", "/norestart"])
                .creation_flags(CREATE_NO_WINDOW)
                .status()
                .map_err(|e| ariza::isletim(&e))?;
            if konum::eksik_vc_kitapligi().is_some() {
                return Err(ariza::kitaplik(r.code().unwrap_or(0) as u32));
            }
        }
        paketi_ac(&y, &z, true)?;
        yerine_koy(&y)
    })();
    let _ = sil(&y.arsiv);
    if r.is_err() {
        let _ = sil(&y.yeni);
    }
    r
}

/// Arşivi izinleri önceden ayarlanmış klasöre açar ve her dosyayı bildirimle karşılaştırır.
fn paketi_ac(y: &Yerler, zip: &Path, izin: bool) -> Result<(), Ariza> {
    std::fs::create_dir_all(&y.yeni).map_err(|e| ariza::isletim(&e))?;
    let o = std::ffi::OsStr::new;
    if izin {
        // SYSTEM ve Yöneticiler tam; Kullanıcılar ve derleyici yeteneği yalnız okur ve çalıştırır.
        let derleyici = format!("*{DERLEYICI_SID}:(OI)(CI)RX");
        sistem(
            "icacls.exe",
            &[
                y.yeni.as_os_str(),
                o("/inheritance:r"),
                o("/grant:r"),
                o("*S-1-5-18:(OI)(CI)F"),
                o("*S-1-5-32-544:(OI)(CI)F"),
                o("*S-1-5-32-545:(OI)(CI)RX"),
                o(&derleyici),
            ],
        )?;
    }
    sistem(
        "tar.exe",
        &[o("-xf"), zip.as_os_str(), o("-C"), y.yeni.as_os_str()],
    )
    .map_err(|a| ariza::acma(&y.yeni, a))?;
    paket::dogrula(
        &y.yeni,
        paket::WASI_BILDIRIM_OZETI,
        paket::WASI_SURUM,
        paket::Derinlik::Tam,
    )
    .map_err(|_| Neden::Acilan)?;
    if izin {
        let kosucu = format!("*{KOSUCU_SID}:(OI)(CI)RX");
        sistem(
            "icacls.exe",
            &[y.yeni.join("kosucu").as_os_str(), o("/grant"), o(&kosucu)],
        )?;
        // Dosyaların sahibi öğrencinin hesabı kalırsa izinlerini sonradan değiştirebilir.
        sistem(
            "icacls.exe",
            &[
                y.yeni.as_os_str(),
                o("/setowner"),
                o("*S-1-5-32-544"),
                o("/T"),
                o("/Q"),
            ],
        )?;
    }
    Ok(())
}
fn yerine_koy(y: &Yerler) -> Result<(), Ariza> {
    let var = y.hedef.exists();
    if var {
        std::fs::rename(&y.hedef, &y.eski).map_err(|e| ariza::klasor(&y.hedef, &e))?;
    }
    if let Err(e) = std::fs::rename(&y.yeni, &y.hedef) {
        if var {
            let _ = std::fs::rename(&y.eski, &y.hedef);
        }
        return Err(ariza::klasor(&y.yeni, &e));
    }
    let _ = sil(&y.eski);
    Ok(())
}
/// Yalnız paketin kendi klasörlerini siler; boş kalan üst klasörler de kalkar.
fn kaldir_klasoru(pf: &Path) -> Result<(), Ariza> {
    let y = yerler(pf);
    if y.hedef.exists() {
        sil(&y.eski)?;
        // Önce adı değişir: silme yarıda kalırsa eksik paket "kurulu" görünmez.
        std::fs::rename(&y.hedef, &y.eski).map_err(|e| ariza::klasor(&y.hedef, &e))?;
    }
    for k in [&y.eski, &y.yeni, &y.arsiv] {
        sil(k)?;
    }
    // remove_dir dolu klasörü silmez.
    if std::fs::remove_dir(&y.ust).is_ok()
        && let Some(k) = y.ust.parent()
    {
        let _ = std::fs::remove_dir(k);
    }
    Ok(())
}

// ------------------------------------------------------------------ komutlar

/// Kurulum yalnız paketin dosyaları açıkken engellenir. Açık ama boşta duran laboratuvar, eksik ya da
/// bozuk paketin oradan onarılmasına engel olmaz.
fn paket_bosta() -> Result<(), Hata> {
    if konum::program_files().is_ok_and(|pf| ariza::kullanilan_var(&yerler(&pf).hedef)) {
        return Err(Ariza::from(Neden::Kullanimda).hata());
    }
    Ok(())
}
fn bos_mu(cpp: &CppState) -> Result<(), Hata> {
    if cpp.lab().is_ok_and(|l| l.etkin_oturum().is_some()) {
        return Err(Ariza::from(Neden::Kullanimda).hata());
    }
    Ok(())
}

#[tauri::command]
pub async fn bilesen_durum(b: State<'_, Bilesenler>) -> Result<Durum, Hata> {
    let b = b.inner().clone();
    arkada(move || Ok(b.durum())).await
}
#[tauri::command]
pub async fn bilesen_kur(b: State<'_, Bilesenler>) -> Result<(), Hata> {
    let b = b.inner().clone();
    arkada(move || {
        paket_bosta()?;
        b.kur()
    })
    .await
}
/// Dosya seçici açar. Seçim yapılmazsa `false` döner.
#[tauri::command]
pub async fn bilesen_dosyadan(
    window: WebviewWindow,
    b: State<'_, Bilesenler>,
) -> Result<bool, Hata> {
    let sahip = window
        .hwnd()
        .map_err(|e| hata("kurulamadi", e.to_string()))?
        .0 as usize;
    let b = b.inner().clone();
    arkada(move || match dosya_sec(sahip) {
        Some(z) => {
            paket_bosta()?;
            b.dosyadan(&z).map(|()| true)
        }
        None => Ok(false),
    })
    .await
}
#[tauri::command]
pub fn bilesen_durdur(b: State<'_, Bilesenler>) {
    b.indirici.durdur();
}
/// Kurulu paketin bütün dosyalarını özetleriyle karşılaştırır.
#[tauri::command]
pub async fn bilesen_dogrula(cpp: State<'_, CppState>) -> Result<(), Hata> {
    let lab = cpp.lab().map_err(|e| hata("paketBozuk", e.mesaj))?.clone();
    arkada(move || match lab.ogrenci_paketini_dogrula() {
        None => Ok(()),
        Some(h) => Err(hata("paketBozuk", h.ileti)),
    })
    .await
}
#[tauri::command]
pub async fn bilesen_kaldir(
    b: State<'_, Bilesenler>,
    cpp: State<'_, CppState>,
) -> Result<(), Hata> {
    bos_mu(&cpp)?;
    let b = b.inner().clone();
    arkada(move || b.kaldir()).await
}
/// Yarım kalan ya da kurulmadan bekleyen indirmeyi siler.
#[tauri::command]
pub async fn bilesen_artik_sil(b: State<'_, Bilesenler>) -> Result<(), Hata> {
    let b = b.inner().clone();
    arkada(move || {
        if b.indirici.suruyor() {
            return Err(hata("mesgul", "Başka bir dosya işlemi sürüyor."));
        }
        temizle(b.kok()?);
        b.indirici.unut();
        Ok(())
    })
    .await
}

fn dosya_sec(sahip: usize) -> Option<PathBuf> {
    let genis = |s: &str| s.encode_utf16().chain([0]).collect::<Vec<u16>>();
    let mut ad = vec![0u16; 32768];
    let baslik = genis("PraxByte derleyici paketini seç");
    let suzgec = genis("PraxByte paketi (*.zip)\0*.zip\0");
    let mut d = OPENFILENAMEW {
        lStructSize: size_of::<OPENFILENAMEW>() as u32,
        hwndOwner: sahip as _,
        lpstrTitle: baslik.as_ptr(),
        lpstrFilter: suzgec.as_ptr(),
        lpstrFile: ad.as_mut_ptr(),
        nMaxFile: ad.len() as u32,
        Flags: OFN_EXPLORER
            | OFN_NOCHANGEDIR
            | OFN_PATHMUSTEXIST
            | OFN_FILEMUSTEXIST
            | OFN_HIDEREADONLY
            | OFN_DONTADDTORECENT,
        ..Default::default()
    };
    // SAFETY: Modal çağrı bitene kadar bütün UTF-16 tamponları geçerlidir.
    if unsafe { GetOpenFileNameW(&raw mut d) } == 0 {
        return None;
    }
    let n = ad.iter().position(|c| *c == 0).unwrap_or(ad.len());
    Some(std::ffi::OsString::from_wide(&ad[..n]).into())
}

/// Uygulama kapanırken süren indirme bırakılmaz; inen bölüm diskte kalır.
pub fn kapanis(app: &tauri::AppHandle) {
    use tauri::Manager;
    app.state::<Bilesenler>().indirici.durdur();
}

#[cfg(test)]
#[path = "bilesen/tests.rs"]
mod tests;
