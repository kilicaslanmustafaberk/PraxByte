//! Yapay zekâ dosyalarının uygulama içinden yönetimi (0.9.7): indirme, sürdürme, denetleme ve kaldırma.
//!
//! Uygulamanın ağ kullanan tek bölümü budur ve yalnız öğrenci "İndir" düğmesine basınca çalışır.
//! Adresler derleme anında sabittir; arayüz adres veremez. İndirmeyi Windows'un kendi `curl.exe` programı
//! yapar, böylece uygulamaya ağ kitaplığı eklenmez. Dosya `.indiriliyor` uzantısıyla yazılır; boyutu ve
//! yayımlanan SHA-256 özeti tutmadan asıl adını almaz. Yarım kalan dosya bu yüzden hiçbir zaman açılmaz.

use super::yapayzeka::{Hata, Is, Model, YapayZeka, arkada, dosya_ozeti, hata, motoru_denetle};
use serde::Serialize;
use std::os::windows::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use tauri::State;
use windows_sys::Win32::Storage::FileSystem::GetDiskFreeSpaceExW;
use windows_sys::Win32::System::Registry::{HKEY_LOCAL_MACHINE, RRF_RT_ANY, RegGetValueW};
use windows_sys::Win32::System::SystemInformation::{GlobalMemoryStatusEx, MEMORYSTATUSEX};

pub(crate) const CREATE_NO_WINDOW: u32 = 0x0800_0000;
/// llama.cpp'nin GitHub sürüm sayfasındaki paket. İçindeki dosyalar ayrıca motor listesiyle denetlenir.
const MOTOR: Dosya = Dosya {
    adres: "https://github.com/ggml-org/llama.cpp/releases/download/b13714/llama-b13714-bin-win-vulkan-x64.zip",
    boyut: 31_191_817,
    ozet: "30a96b8e4fdcbe33ad5b5b9fb23be2562c5d8f5371afb90e4247ec4ebe0d58e1",
};
pub const MOTOR_KIMLIK: &str = "motor";
/// İndirme bitince diskte en az bu kadar yer kalmalıdır.
const PAY: u64 = 1 << 30;

#[derive(Clone, Copy)]
pub(crate) struct Dosya {
    pub(crate) adres: &'static str,
    pub(crate) boyut: u64,
    pub(crate) ozet: &'static str,
}

#[derive(Default, Clone)]
pub struct Indirici {
    durum: Arc<Mutex<Option<Indirme>>>,
    dur: Arc<AtomicBool>,
}
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Indirme {
    kimlik: String,
    /// `iniyor`, `denetleniyor`, `onay`, `kitaplik`, `kuruluyor`, `kaldiriliyor`, `durdu`, `hata`, `bitti`.
    durum: &'static str,
    toplam: u64,
    inen: u64,
    hata: Option<Hata>,
    /// Bu durumda geçen süre (saniye); uzun adımda ekranda gösterilir.
    gecen: u64,
    #[serde(skip)]
    basladi: Instant,
}
impl Indirme {
    fn suruyor(&self) -> bool {
        matches!(
            self.durum,
            "iniyor" | "denetleniyor" | "onay" | "kitaplik" | "kuruluyor" | "kaldiriliyor"
        )
    }
}
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Donanim {
    ram: u64,
    /// Ekran kartının adı ve kendi belleği; okunamazsa boş kalır.
    kart: Option<String>,
    vram: Option<u64>,
    bos_disk: Option<u64>,
}

pub fn yarim_yolu(yol: &Path) -> PathBuf {
    let mut a = yol.as_os_str().to_owned();
    a.push(".indiriliyor");
    a.into()
}
fn boyu(yol: &Path) -> u64 {
    std::fs::metadata(yol).map_or(0, |m| m.len())
}
fn genis(s: &str) -> Vec<u16> {
    s.encode_utf16().chain([0]).collect()
}

pub(crate) fn bos_disk(yol: &Path) -> Option<u64> {
    // Klasör henüz yoksa var olan en yakın üst klasöre bakılır.
    let k = yol.ancestors().find(|k| k.is_dir())?;
    let mut n = 0u64;
    let ok = unsafe {
        GetDiskFreeSpaceExW(
            genis(&k.display().to_string()).as_ptr(),
            &raw mut n,
            std::ptr::null_mut(),
            std::ptr::null_mut(),
        )
    };
    (ok != 0).then_some(n)
}

pub(crate) fn kayit(alt: &str, ad: &str, t: &mut [u8]) -> Option<usize> {
    let mut n = u32::try_from(t.len()).ok()?;
    let r = unsafe {
        RegGetValueW(
            HKEY_LOCAL_MACHINE,
            genis(alt).as_ptr(),
            genis(ad).as_ptr(),
            RRF_RT_ANY,
            std::ptr::null_mut(),
            t.as_mut_ptr().cast(),
            &raw mut n,
        )
    };
    (r == 0).then_some(n as usize)
}

pub fn donanim(kok: Option<&Path>) -> Donanim {
    let mut m = MEMORYSTATUSEX {
        dwLength: size_of::<MEMORYSTATUSEX>() as u32,
        ..Default::default()
    };
    let ram = if unsafe { GlobalMemoryStatusEx(&raw mut m) } == 0 {
        0
    } else {
        m.ullTotalPhys
    };
    // Belleği en büyük ekran kartı; tümleşik kartın ayrılmış belleği küçüktür.
    let kart = (0..16)
        .filter_map(|i| {
            let alt = format!(
                r"SYSTEM\CurrentControlSet\Control\Class\{{4d36e968-e325-11ce-bfc1-08002be10318}}\{i:04}"
            );
            let mut b = [0u8; 8];
            kayit(&alt, "HardwareInformation.qwMemorySize", &mut b).filter(|n| *n == 8)?;
            let mut a = [0u8; 512];
            let n = kayit(&alt, "DriverDesc", &mut a).unwrap_or(0);
            let ad: Vec<u16> = a[..n]
                .chunks_exact(2)
                .map(|c| u16::from_le_bytes([c[0], c[1]]))
                .take_while(|c| *c != 0)
                .collect();
            Some((u64::from_le_bytes(b), String::from_utf16_lossy(&ad)))
        })
        .max_by_key(|k| k.0);
    Donanim {
        ram,
        vram: kart.as_ref().map(|k| k.0),
        kart: kart.map(|k| k.1),
        bos_disk: kok.and_then(bos_disk),
    }
}

pub(crate) fn sistem_programi(ad: &str) -> PathBuf {
    std::env::var_os("SystemRoot")
        .map_or_else(|| PathBuf::from(r"C:\Windows"), PathBuf::from)
        .join("System32")
        .join(ad)
}

/// curl'ün çıkış kodunu öğrencinin yapabileceği işe çevirir.
fn curl_hatasi(kod: Option<i32>) -> Hata {
    let (tur, ileti) = match kod {
        Some(5..=7) => (
            "baglantiYok",
            "Sunucuya bağlanılamadı. İnternet bağlantını denetleyip yeniden dene.",
        ),
        // Neden bilinmiyor: disk dolu olabilir, klasör yazmaya kapalı olabilir. Boş yer indirmeden önce ölçülür.
        Some(23) => ("diskYazma", "Dosya bu bilgisayara yazılamadı."),
        Some(18 | 28 | 52 | 55 | 56) => (
            "baglantiKesildi",
            "Bağlantı çok yavaş ya da kesik. İnen bölüm duruyor; sonra sürdürebilirsin.",
        ),
        Some(22) => ("sunucu", "Sunucu dosyayı vermedi. Daha sonra yeniden dene."),
        Some(35 | 60) => (
            "guvenliBaglanti",
            "Güvenli bağlantı kurulamadı. Bilgisayarın saatini denetle.",
        ),
        _ => (
            "indirme",
            "İndirme yarıda kaldı. İnen bölüm duruyor; sürdürebilirsin.",
        ),
    };
    hata(tur, ileti).ayrintili(format!(
        "curl {}",
        kod.map_or("?".into(), |k| k.to_string())
    ))
}

/// Dosyayı kaldığı yerden indirir, denetler ve ancak doğruysa asıl adını verir.
pub(crate) fn indir(
    d: Dosya,
    hedef: &Path,
    dur: &dyn Fn() -> bool,
    ilerle: &dyn Fn(&'static str, u64),
) -> Result<(), Hata> {
    let yaz = |e: std::io::Error| hata("indirme", e.to_string());
    let yarim = yarim_yolu(hedef);
    if let Some(k) = hedef.parent() {
        std::fs::create_dir_all(k).map_err(yaz)?;
    }
    if boyu(&yarim) > d.boyut {
        std::fs::remove_file(&yarim).map_err(yaz)?;
    }
    if bos_disk(hedef).is_some_and(|b| b < d.boyut - boyu(&yarim) + PAY) {
        return Err(hata("yer", "Diskte yeterli boş yer yok."));
    }
    if boyu(&yarim) < d.boyut {
        let is = Is::yeni().map_err(yaz)?;
        let mut s = Command::new(sistem_programi("curl.exe"))
            // -q: kullanıcının curl ayar dosyası okunmaz.
            .args(["-q", "--fail", "--location", "--max-redirs", "5"])
            .args(["--proto", "=https", "--proto-redir", "=https"])
            .args(["--silent", "--connect-timeout", "20"])
            .args(["--speed-limit", "1024", "--speed-time", "45"])
            .args(["--continue-at", "-", "--output"])
            .arg(&yarim)
            .arg(d.adres)
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .creation_flags(CREATE_NO_WINDOW)
            .spawn()
            .map_err(yaz)?;
        // Uygulama kapanırsa indirme de biter; inen bölüm diskte kalır.
        if let Err(e) = is.ekle(&s) {
            let _ = s.kill();
            let _ = s.wait();
            return Err(yaz(e));
        }
        let son = loop {
            if let Some(k) = s.try_wait().map_err(yaz)? {
                break k;
            }
            if dur() {
                let _ = s.kill();
                let _ = s.wait();
                return Err(hata("durdu", "İndirme durduruldu."));
            }
            ilerle("iniyor", boyu(&yarim));
            std::thread::sleep(Duration::from_millis(250));
        };
        if !son.success() {
            return Err(curl_hatasi(son.code()));
        }
    }
    ilerle("denetleniyor", boyu(&yarim));
    if boyu(&yarim) != d.boyut {
        return Err(hata(
            "indirme",
            "İndirme yarıda kaldı. İnen bölüm duruyor; sürdürebilirsin.",
        ));
    }
    match dosya_ozeti(&yarim, dur).map_err(yaz)? {
        None => Err(hata("durdu", "İndirme durduruldu.")),
        Some(o) if o == d.ozet => {
            let _ = std::fs::remove_file(hedef);
            std::fs::rename(&yarim, hedef).map_err(yaz)
        }
        Some(_) => {
            // Bozuk dosyayı sürdürmenin yararı yok; baştan indirilmesi gerekir.
            let _ = std::fs::remove_file(&yarim);
            Err(hata(
                "modelBozuk",
                "İnen dosya yayımlanan özetle uyuşmadı ve silindi. Yeniden indir.",
            ))
        }
    }
}

/// Paketi boş bir klasöre açar, listeye göre denetler ve ancak doğruysa motor klasörü yapar.
fn motoru_kur(zip: &Path, motor: &Path) -> Result<(), Hata> {
    let yaz = |e: std::io::Error| hata("motorBozuk", e.to_string());
    let gecici = motor.with_extension("yeni");
    if gecici.exists() {
        std::fs::remove_dir_all(&gecici).map_err(yaz)?;
    }
    std::fs::create_dir_all(&gecici).map_err(yaz)?;
    // Yalnız listedeki dosyalar ve lisans metinleri çıkarılır.
    let s = Command::new(sistem_programi("tar.exe"))
        .arg("-xf")
        .arg(zip)
        .arg("-C")
        .arg(&gecici)
        .args(super::yapayzeka::motor_listesi().keys())
        .arg("LICENSE*")
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .creation_flags(CREATE_NO_WINDOW)
        .status()
        .map_err(yaz)?;
    let sonuc = if s.success() {
        motoru_denetle(&gecici).map(drop)
    } else {
        Err(hata("motorBozuk", "Paket açılamadı."))
    };
    if let Err(e) = sonuc {
        let _ = std::fs::remove_dir_all(&gecici);
        return Err(e);
    }
    if motor.exists() {
        std::fs::remove_dir_all(motor).map_err(yaz)?;
    }
    std::fs::rename(&gecici, motor).map_err(yaz)?;
    let _ = std::fs::remove_file(zip);
    Ok(())
}

impl Indirici {
    pub fn durum(&self) -> Option<Indirme> {
        let mut d = self.durum.lock().unwrap_or_else(|e| e.into_inner()).clone();
        if let Some(i) = &mut d {
            i.gecen = i.basladi.elapsed().as_secs();
        }
        d
    }
    fn yaz(&self, mut i: Indirme) {
        let mut d = self.durum.lock().unwrap_or_else(|e| e.into_inner());
        // Aynı durum sürüyorsa süre baştan başlamaz.
        if let Some(o) = d.as_ref().filter(|o| o.durum == i.durum) {
            i.basladi = o.basladi;
        }
        *d = Some(i);
    }
    pub(crate) fn suruyor(&self) -> bool {
        self.durum().is_some_and(|d| d.suruyor())
    }
    /// Biten ya da yarım kalan işin kaydını siler.
    pub(crate) fn unut(&self) {
        *self.durum.lock().unwrap_or_else(|e| e.into_inner()) = None;
    }
    pub fn durdur(&self) {
        self.dur.store(true, Ordering::Release);
    }
    /// Bir işi sırayla yürütür; aynı anda ikinci indirme başlamaz.
    pub(crate) fn yurut(
        &self,
        kimlik: &str,
        toplam: u64,
        is: impl FnOnce(&dyn Fn() -> bool, &dyn Fn(&'static str, u64)) -> Result<(), Hata>,
    ) -> Result<(), Hata> {
        let mut kayit = Indirme {
            kimlik: kimlik.into(),
            durum: "iniyor",
            toplam,
            inen: 0,
            hata: None,
            gecen: 0,
            basladi: Instant::now(),
        };
        {
            let mut d = self.durum.lock().unwrap_or_else(|e| e.into_inner());
            if d.as_ref().is_some_and(Indirme::suruyor) {
                return Err(hata("mesgul", "Başka bir dosya işlemi sürüyor."));
            }
            self.dur.store(false, Ordering::Release);
            *d = Some(kayit.clone());
        }
        let r = is(&|| self.dur.load(Ordering::Acquire), &|durum, inen| {
            self.yaz(Indirme {
                kimlik: kimlik.into(),
                durum,
                toplam,
                inen,
                hata: None,
                gecen: 0,
                basladi: Instant::now(),
            });
        });
        kayit.inen = self.durum().map_or(0, |d| d.inen);
        match &r {
            Ok(()) => {
                kayit.durum = "bitti";
                kayit.inen = toplam;
            }
            Err(h) if h.kod() == "durdu" => kayit.durum = "durdu",
            Err(h) => {
                kayit.durum = "hata";
                kayit.hata = Some(h.clone());
            }
        }
        self.yaz(kayit);
        r
    }
}

fn dosyasi(m: &Model) -> Dosya {
    Dosya {
        adres: m.adres,
        boyut: m.boyut,
        ozet: m.ozet,
    }
}

impl YapayZeka {
    fn kok_yolu(&self) -> Result<&Path, Hata> {
        self.kok()
            .ok_or_else(|| hata("modelYok", "Model klasörü bulunamadı."))
    }
    pub fn dosya_indir(&self, kimlik: &str) -> Result<(), Hata> {
        let kok = self.kok_yolu()?;
        if kimlik == MOTOR_KIMLIK {
            let motor = kok.join("motor");
            return self.indirici.yurut(kimlik, MOTOR.boyut, |dur, ilerle| {
                let zip = kok.join("motor-b13714.zip");
                indir(MOTOR, &zip, dur, ilerle)?;
                self.kapat();
                motoru_kur(&zip, &motor)
            });
        }
        let m = Model::bul(kimlik)?;
        let yol = kok.join("modeller").join(m.dosya);
        if boyu(&yol) == m.boyut {
            return Ok(());
        }
        self.indirici.yurut(kimlik, m.boyut, |dur, ilerle| {
            indir(dosyasi(m), &yol, dur, ilerle)
        })
    }
    /// Kurulu dosyanın özetini baştan hesaplar.
    pub fn dosya_dogrula(&self, kimlik: &str) -> Result<(), Hata> {
        let kok = self.kok_yolu()?;
        if kimlik == MOTOR_KIMLIK {
            return motoru_denetle(&kok.join("motor")).map(drop);
        }
        let m = Model::bul(kimlik)?;
        let yol = kok.join("modeller").join(m.dosya);
        self.indirici.yurut(kimlik, m.boyut, |dur, ilerle| {
            ilerle("denetleniyor", 0);
            let _ = std::fs::remove_file(yol.with_extension("dogrulandi"));
            super::yapayzeka::modeli_denetle(m, &yol, dur)
        })
    }
    /// Modeli ve yarım kalmış indirmesini siler; açıksa önce bellekten çıkarır.
    pub fn dosya_kaldir(&self, kimlik: &str) -> Result<(), Hata> {
        let m = Model::bul(kimlik)?;
        if self.indirici.suruyor() {
            return Err(hata("mesgul", "Başka bir dosya işlemi sürüyor."));
        }
        let yol = self.kok_yolu()?.join("modeller").join(m.dosya);
        if self.acik_model() == Some(m.kimlik) {
            self.kapat();
        }
        for y in [yarim_yolu(&yol), yol.with_extension("dogrulandi"), yol] {
            match std::fs::remove_file(&y) {
                Err(e) if e.kind() != std::io::ErrorKind::NotFound => {
                    return Err(hata("kaldirilamadi", e.to_string()));
                }
                _ => {}
            }
        }
        *self
            .indirici
            .durum
            .lock()
            .unwrap_or_else(|e| e.into_inner()) = None;
        Ok(())
    }
}

#[tauri::command]
pub async fn yz_indir(y: State<'_, YapayZeka>, kimlik: String) -> Result<(), Hata> {
    let y = y.inner().clone();
    arkada(move || y.dosya_indir(&kimlik)).await
}
#[tauri::command]
pub fn yz_indirme_durdur(y: State<'_, YapayZeka>) {
    y.indirici.durdur();
}
#[tauri::command]
pub async fn yz_dogrula(y: State<'_, YapayZeka>, kimlik: String) -> Result<(), Hata> {
    let y = y.inner().clone();
    arkada(move || y.dosya_dogrula(&kimlik)).await
}
#[tauri::command]
pub async fn yz_kaldir(y: State<'_, YapayZeka>, kimlik: String) -> Result<(), Hata> {
    let y = y.inner().clone();
    arkada(move || y.dosya_kaldir(&kimlik)).await
}
#[tauri::command]
pub async fn yz_donanim(y: State<'_, YapayZeka>) -> Result<Donanim, Hata> {
    let y = y.inner().clone();
    arkada(move || Ok(donanim(y.kok()))).await
}
#[tauri::command]
pub fn yz_klasor_ac(y: State<'_, YapayZeka>) -> Result<(), Hata> {
    let k = y
        .kok()
        .ok_or_else(|| hata("modelYok", "Model klasörü bulunamadı."))?;
    std::fs::create_dir_all(k).map_err(|e| hata("modelYok", e.to_string()))?;
    let gezgin = std::env::var_os("SystemRoot")
        .map_or_else(|| PathBuf::from(r"C:\Windows"), PathBuf::from)
        .join("explorer.exe");
    Command::new(gezgin)
        .arg(k)
        .spawn()
        .map(drop)
        .map_err(|e| hata("modelYok", e.to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn klasor(ad: &str) -> PathBuf {
        let k = std::env::temp_dir().join(format!("praxbyte-yzi-{ad}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&k);
        std::fs::create_dir_all(&k).unwrap();
        k
    }
    const ABC: Dosya = Dosya {
        adres: "https://127.0.0.1:9/yok",
        boyut: 3,
        ozet: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    };

    #[test]
    fn yarim_ve_bozuk_dosya_asil_adini_almaz() {
        let k = klasor("yarim");
        let h = k.join("m.gguf");
        // Tamamlanmış ama özeti yanlış: silinir.
        std::fs::write(yarim_yolu(&h), "abd").unwrap();
        let e = indir(ABC, &h, &|| false, &|_, _| {}).unwrap_err();
        assert_eq!(e.kod(), "modelBozuk");
        assert!(!h.exists() && !yarim_yolu(&h).exists());
        // Yarım: bağlantı kurulamaz, inen bölüm korunur.
        std::fs::write(yarim_yolu(&h), "ab").unwrap();
        let e = indir(ABC, &h, &|| false, &|_, _| {}).unwrap_err();
        assert_eq!(e.kod(), "baglantiYok");
        assert!(!h.exists() && yarim_yolu(&h).exists());
        // Doğru içerik: asıl adını alır.
        std::fs::write(yarim_yolu(&h), "abc").unwrap();
        indir(ABC, &h, &|| false, &|_, _| {}).unwrap();
        assert!(h.exists() && !yarim_yolu(&h).exists());
        std::fs::remove_dir_all(k).unwrap();
    }

    #[test]
    fn donanim_okunur_ve_taninmayan_model_reddedilir() {
        let d = donanim(Some(&std::env::temp_dir().join("yok").join("olmayan")));
        assert!(d.ram > 1 << 30);
        assert!(d.bos_disk.is_some_and(|b| b > 0));
        let y = YapayZeka::yeni(Some(klasor("tanima")));
        for f in [
            YapayZeka::dosya_indir,
            YapayZeka::dosya_dogrula,
            YapayZeka::dosya_kaldir,
        ] {
            assert_eq!(f(&y, r"..\..\baska").unwrap_err().kod(), "modelYok");
        }
        assert!(super::super::yapayzeka::MODELLER.iter().all(|m| {
            m.adres.starts_with("https://huggingface.co/google/") && m.adres.ends_with(m.dosya)
        }));
    }

    #[test]
    fn kaldirma_yalniz_secilen_modelin_dosyalarini_siler() {
        let k = klasor("kaldir");
        let y = YapayZeka::yeni(Some(k.clone()));
        let m = Model::bul("gemma-4-e2b").unwrap();
        let yol = k.join("modeller").join(m.dosya);
        std::fs::create_dir_all(yol.parent().unwrap()).unwrap();
        let oteki = k.join("modeller").join("baska.gguf");
        for d in [
            &yol,
            &yarim_yolu(&yol),
            &yol.with_extension("dogrulandi"),
            &oteki,
        ] {
            std::fs::write(d, "x").unwrap();
        }
        y.dosya_kaldir("gemma-4-e2b").unwrap();
        assert!(!yol.exists() && !yarim_yolu(&yol).exists() && oteki.exists());
        std::fs::remove_dir_all(k).unwrap();
    }

    /// Resmî kaynaktan motoru indirip kurar; modelin yalnız ilk bölümünü indirip durdurur ve sürdürür.
    #[test]
    #[ignore = "internet kullanır: 31 MB motor ve modelin küçük bir bölümü"]
    fn gercek_indirme_durur_surer_ve_motor_kurulur() {
        let k = klasor("gercek");
        let y = YapayZeka::yeni(Some(k.clone()));
        y.dosya_indir(MOTOR_KIMLIK).unwrap();
        assert!(k.join("motor").join("llama-server.exe").is_file());
        y.dosya_dogrula(MOTOR_KIMLIK).unwrap();
        let yarim = yarim_yolu(
            &k.join("modeller")
                .join(Model::bul("gemma-4-e2b").unwrap().dosya),
        );
        let mut once = 0;
        for _ in 0..2 {
            let y2 = y.clone();
            let is = std::thread::spawn(move || y2.dosya_indir("gemma-4-e2b"));
            for _ in 0..240 {
                std::thread::sleep(Duration::from_millis(250));
                if boyu(&yarim) > once + (4 << 20) {
                    break;
                }
            }
            y.indirici.durdur();
            assert_eq!(is.join().unwrap().unwrap_err().kod(), "durdu");
            let simdi = boyu(&yarim);
            println!("inen: {simdi}");
            assert!(simdi > once, "sürdürülen indirme ilerlemeli");
            once = simdi;
        }
        assert_eq!(y.ac("gemma-4-e2b", false).unwrap_err().kod(), "modelYok");
        std::fs::remove_dir_all(k).unwrap();
    }
}
