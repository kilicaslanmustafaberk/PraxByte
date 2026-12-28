//! Gerçek SQL Server ve MySQL laboratuvarı (0.9.7).
//!
//! PraxByte var olan bir sunucuya bağlanmaz ve kullanıcının veritabanlarını listelemez. Her iki motor da yalnız
//! bu uygulama için açılan ayrı bir örnekte çalışır:
//! - MySQL: `sql/mysql` klasörüne açılan paket, `sql/mysql-veri` veri klasörü, yalnız 127.0.0.1, rastgele port.
//!   Parolalar her açılışta yeniden üretilir, yalnız bellekte durur; öğrenci hesabı yalnız açık çalışma
//!   alanına erişir.
//! - SQL Server: bilgisayarda LocalDB kuruluysa `PraxByteLab` adlı ayrı LocalDB örneği. Kurulumu PraxByte
//!   yapmaz; Microsoft lisansını kullanıcının kendisi kabul eder.
//!
//! Çalışma alanları kalıcıdır (0132). Her profilin her örneği ayrı veritabanıdır: `pb<profil><alan>`. Alan ilk
//! açılışta kurulur, sonra yalnız öğrenci açıkça sıfırlar ya da yedekten döner; ikisinden önce de yedek alınır.
//! Yalnız `fark` alanı geçicidir: motor farkı örnekleri her çalıştırmada temiz tablo ister. Önceki sürümlerin
//! ortak `praxbyte` veritabanı değiştirilmeden durur ve ayrı bir seçenekle açılır.

#[path = "sqlmotor/betik.rs"]
mod betik;
#[path = "sqlmotor/mssql.rs"]
mod mssql;
#[path = "sqlmotor/mysql.rs"]
mod mysql;
#[path = "sqlmotor/protokol.rs"]
mod protokol;

use super::sqlortam::{Calisma, Hata, TabloBilgisi, hata, kilit};
use super::storage::{ProfileId, Profiles};
use super::yapayzeka::Hata as DosyaHatasi;
use super::yapayzeka_indir::{Indirici, Indirme};
use serde::Serialize;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU8, Ordering};
use std::sync::{Arc, Mutex};
use std::time::Duration;
use tauri::{Manager, State};

/// SQL motorlarının klasörünü değiştirir; testler içindir.
pub const KLASOR_ENV: &str = "PRAXBYTE_SQL_KLASORU";
/// Önceki sürümlerin bütün profillerde ortak kullandığı veritabanı; PraxByte onu silmez.
pub(crate) const ESKI_VT: &str = "praxbyte";
const ESKI_ALAN: &str = "onceki";
const GECICI_ALAN: &str = "fark";
pub(crate) const SURE: Duration = Duration::from_secs(15);
pub(crate) const SURUYOR: u8 = 0;
pub(crate) const IPTAL: u8 = 1;

pub fn klasor_coz(app_local: Option<PathBuf>) -> Option<PathBuf> {
    super::sinama::klasor(KLASOR_ENV, app_local.map(|d| d.join("sql")))
}

/// Çalışma alanının veritabanı adı. Joker sayılan `_` ve `%` kullanılmaz; yetki yanlış ada genişlemez.
fn alan_adi(profil: &str, alan: &str) -> Result<String, Hata> {
    if alan == ESKI_ALAN {
        return Ok(ESKI_VT.into());
    }
    let uygun = (1..=20).contains(&alan.len()) && alan.bytes().all(|b| b.is_ascii_alphanumeric());
    if !uygun || ProfileId::parse(profil).is_err() {
        return Err(hata("oturum", "Çalışma alanı bulunamadı."));
    }
    Ok(format!("pb{profil}{}", alan.to_ascii_lowercase()))
}
/// Açık alan bu profilin mi; önceki sürümün ortak alanı bütün profillere açıktır.
fn profile_ait(vt: Option<&str>, profil: &str) -> bool {
    vt.is_some_and(|v| v == ESKI_VT || v.starts_with(&format!("pb{profil}")))
}

#[derive(Serialize)]
pub struct MotorAcilis {
    surum: String,
    tablolar: Vec<TabloBilgisi>,
    /// Önceki sürümün ortak veritabanı duruyor.
    onceki: bool,
}
#[derive(Serialize, Debug, PartialEq)]
pub struct MotorYedegi {
    ad: String,
    boyut: u64,
    /// Unix saniyesi.
    zaman: u64,
}
/// `ac`: varsa aç, yoksa kur. `sifirla`: yedekle ve baştan kur. `yedekten`: yedekle ve seçilen yedeğe dön.
#[derive(serde::Deserialize, Clone, PartialEq)]
#[serde(rename_all = "camelCase")]
pub enum AcmaKipi {
    Ac,
    Sifirla,
    Yedekten(String),
}

/// Alanın yedekleri, yeniden eskiye.
fn yedekler(klasor: &Path) -> Vec<MotorYedegi> {
    let mut l: Vec<MotorYedegi> = std::fs::read_dir(klasor)
        .into_iter()
        .flatten()
        .flatten()
        .filter_map(|d| {
            let ad = d.file_name().into_string().ok()?;
            let (zaman, ek) = ad.split_once('.')?;
            if !matches!(ek, "sql" | "bak") {
                return None;
            }
            Some(MotorYedegi {
                zaman: zaman.parse::<u64>().ok()? / 1000,
                boyut: d.metadata().ok()?.len(),
                ad,
            })
        })
        .collect();
    l.sort_by(|a, b| b.ad.cmp(&a.ad));
    l
}
fn yeni_yedek_yolu(klasor: &Path, ek: &str) -> Result<PathBuf, Hata> {
    let yaz = |e: std::io::Error| hata("yedek", format!("Yedek yazılamadı: {e}"));
    std::fs::create_dir_all(klasor).map_err(yaz)?;
    let ms = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map_or(0, |d| d.as_millis());
    Ok(klasor.join(format!("{ms}.{ek}")))
}
/// Betik önce geçici ada yazılır; yarım dosya yedek sayılmaz. Son yedekle aynıysa yenisi yazılmaz.
fn betik_yedegi(klasor: &Path, metin: &str) -> Result<(), Hata> {
    let yaz = |e: std::io::Error| hata("yedek", format!("Yedek yazılamadı: {e}"));
    if let Some(son) = yedekler(klasor).first()
        && std::fs::read(klasor.join(&son.ad)).is_ok_and(|b| b == metin.as_bytes())
    {
        return Ok(());
    }
    let hedef = yeni_yedek_yolu(klasor, "sql")?;
    let gecici = hedef.with_extension("yazilan");
    std::fs::write(&gecici, metin).map_err(yaz)?;
    std::fs::File::open(&gecici)
        .and_then(|f| f.sync_all())
        .or_else(|_| Ok(()))
        .and_then(|()| std::fs::rename(&gecici, &hedef))
        .map_err(yaz)
}
/// MySQL alanını seçilen kiple açar. Silme öncesi yedek alınamazsa hiçbir şey silinmez.
fn mysql_alan(
    i: &mut mysql::Istemci,
    ad: &str,
    kurulum: &str,
    kip: &AcmaKipi,
    klasor: &Path,
) -> Result<Vec<TabloBilgisi>, Hata> {
    match kip {
        AcmaKipi::Ac => i.alan_ac(ad, kurulum, ad.ends_with(GECICI_ALAN)),
        AcmaKipi::Sifirla => {
            betik_yedegi(klasor, &i.yedek_metni(ad)?)?;
            i.alan_ac(ad, kurulum, true)
        }
        AcmaKipi::Yedekten(y) => {
            let metin = std::fs::read_to_string(secilen_yedek(klasor, y)?)
                .map_err(|e| hata("yedek", format!("Yedek okunamadı: {e}")))?;
            betik_yedegi(klasor, &i.yedek_metni(ad)?)?;
            i.alan_ac(ad, &metin, true)
        }
    }
}
fn secilen_yedek(klasor: &Path, ad: &str) -> Result<PathBuf, Hata> {
    // Ad yalnız listeden seçilebilir; yol parçası kabul edilmez.
    yedekler(klasor)
        .iter()
        .find(|y| y.ad == ad)
        .map(|y| klasor.join(&y.ad))
        .ok_or_else(|| hata("yedek", "Yedek bulunamadı."))
}

#[derive(Default)]
struct Ic {
    mysql: Mutex<Option<mysql::Sunucu>>,
    mssql: Mutex<Option<mssql::Sunucu>>,
    durum: Arc<AtomicU8>,
    indirici: Indirici,
}
#[derive(Clone, Default)]
pub struct Motorlar {
    kok: Option<PathBuf>,
    ic: Arc<Ic>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MotorDurumu {
    /// `yok`: kurulu değil, `kapali`: kurulu ama çalışmıyor, `acik`: çalışıyor.
    mysql: &'static str,
    mysql_surum: &'static str,
    mysql_boyut: u64,
    mysql_port: Option<u16>,
    sqlserver: &'static str,
    sqlserver_surum: Option<String>,
    /// Kurulum tanısı: başka bir SQL Server parçası var mı, Windows'un SQL Server bağlantı sürücüsü yerinde mi.
    sqlserver_klasor: bool,
    sqlserver_surucu: bool,
    indirme: Option<Indirme>,
}

impl Motorlar {
    pub fn yeni(kok: Option<PathBuf>) -> Motorlar {
        Motorlar {
            kok,
            ..Default::default()
        }
    }
    fn kok(&self) -> Result<&PathBuf, Hata> {
        self.kok
            .as_ref()
            .ok_or_else(|| hata("oturum", "SQL klasörü bulunamadı."))
    }
    fn durum(&self) -> MotorDurumu {
        // Açılış uzun sürebilir; durum sorusu kilidi beklemez.
        let port = self
            .ic
            .mysql
            .try_lock()
            .ok()
            .and_then(|s| s.as_ref().map(mysql::Sunucu::port));
        let kurulu = self.kok.as_deref().is_some_and(mysql::kurulu);
        let ms = mssql::bul();
        let ms_acik = self.ic.mssql.try_lock().is_ok_and(|s| s.is_some());
        MotorDurumu {
            mysql: match (port, kurulu) {
                (Some(_), _) => "acik",
                (None, true) => "kapali",
                _ => "yok",
            },
            mysql_surum: mysql::SURUM,
            mysql_boyut: mysql::PAKET.boyut,
            mysql_port: port,
            sqlserver: match (ms_acik, &ms) {
                (true, _) => "acik",
                (false, Some(_)) => "kapali",
                _ => "yok",
            },
            sqlserver_surum: ms.map(|m| m.surum),
            sqlserver_klasor: mssql::klasor().is_some_and(|k| k.is_dir()),
            sqlserver_surucu: mssql::surucu_var(),
            indirme: self.ic.indirici.durum(),
        }
    }
    fn yedek_klasoru(&self, motor: &str, ad: &str) -> Result<PathBuf, Hata> {
        Ok(self.kok()?.join("yedek").join(motor).join(ad))
    }
    pub fn ac(
        &self,
        motor: &str,
        profil: &str,
        alan: &str,
        kurulum: &str,
        kip: &AcmaKipi,
    ) -> Result<MotorAcilis, Hata> {
        self.ic.durum.store(SURUYOR, Ordering::Release);
        if !matches!(motor, "mysql" | "sqlserver") {
            return Err(hata("oturum", "Bilinmeyen SQL motoru."));
        }
        let ad = alan_adi(profil, alan)?;
        if ad == ESKI_VT && *kip != AcmaKipi::Ac {
            return Err(hata("oturum", "Önceki sürümün veritabanı sıfırlanmaz."));
        }
        let klasor = self.yedek_klasoru(motor, &ad)?;
        if motor == "mysql" {
            let mut k = kilit(&self.ic.mysql);
            if k.as_mut().is_none_or(|s| !s.yasiyor()) {
                *k = None;
                *k = Some(mysql::Sunucu::baslat(self.kok()?)?);
            }
            let s = k.as_mut().expect("az önce açıldı");
            return Ok(MotorAcilis {
                surum: s.surum(),
                tablolar: mysql_alan(&mut s.istemci, &ad, kurulum, kip, &klasor)?,
                onceki: s.istemci.eski_var()?,
            });
        }
        let mut k = kilit(&self.ic.mssql);
        if k.is_none() {
            *k = Some(mssql::Sunucu::baslat()?);
        }
        let s = k.as_mut().expect("az önce açıldı");
        if *kip != AcmaKipi::Ac {
            s.yedekle(&ad, &yeni_yedek_yolu(&klasor, "bak")?)?;
        }
        let tablolar = match kip {
            AcmaKipi::Yedekten(y) => s.yedekten(&ad, &secilen_yedek(&klasor, y)?)?,
            _ => s.alan_ac(
                &ad,
                kurulum,
                *kip == AcmaKipi::Sifirla || alan == GECICI_ALAN,
            )?,
        };
        Ok(MotorAcilis {
            surum: s.surum(),
            tablolar,
            onceki: s.eski_var()?,
        })
    }
    /// Açık alanın yedeğini alır ve o alanın bütün yedeklerini verir.
    fn yedekle(&self, motor: &str, profil: &str, alan: &str) -> Result<Vec<MotorYedegi>, Hata> {
        let ad = alan_adi(profil, alan)?;
        let klasor = self.yedek_klasoru(motor, &ad)?;
        let kapali = || hata("oturum", "Bağlantı kapalı. Motoru yeniden başlat.");
        if motor == "mysql" {
            let k = kilit(&self.ic.mysql);
            betik_yedegi(
                &klasor,
                &k.as_ref().ok_or_else(kapali)?.istemci.yedek_metni(&ad)?,
            )?;
        } else {
            let k = kilit(&self.ic.mssql);
            k.as_ref()
                .ok_or_else(kapali)?
                .yedekle(&ad, &yeni_yedek_yolu(&klasor, "bak")?)?;
        }
        Ok(yedekler(&klasor))
    }
    pub fn calistir(&self, motor: &str, profil: &str, metin: &str) -> Result<Calisma, Hata> {
        self.ic.durum.store(SURUYOR, Ordering::Release);
        if metin.len() > 200_000 {
            return Err(hata("sinir", "Betik çok uzun."));
        }
        let kapali = || hata("oturum", "Bağlantı kapalı. Motoru yeniden başlat.");
        match motor {
            "mysql" => kilit(&self.ic.mysql)
                .as_mut()
                .filter(|s| profile_ait(s.istemci.acik_alan(), profil))
                .ok_or_else(kapali)?
                .istemci
                .calistir(metin, &self.ic.durum),
            "sqlserver" => kilit(&self.ic.mssql)
                .as_mut()
                .filter(|s| profile_ait(s.acik_alan(), profil))
                .ok_or_else(kapali)?
                .calistir(metin, &self.ic.durum),
            _ => Err(kapali()),
        }
    }
    /// Çalışan sorguyu durdurur, sonra sunucuyu kapatır.
    pub fn kapat(&self, motor: &str) {
        self.ic.durum.store(IPTAL, Ordering::Release);
        match motor {
            "mysql" => drop(kilit(&self.ic.mysql).take()),
            "sqlserver" => drop(kilit(&self.ic.mssql).take()),
            _ => {}
        }
    }
    fn mysql_kur(&self) -> Result<(), DosyaHatasi> {
        let kok = self
            .kok
            .as_ref()
            .ok_or_else(|| super::yapayzeka::hata("indirme", "SQL klasörü bulunamadı."))?;
        self.ic
            .indirici
            .yurut("mysql", mysql::PAKET.boyut, |dur, ilerle| {
                mysql::kur(kok, dur, ilerle)
            })
    }
    /// Paketi siler; çalışma alanları ve yedekler yalnız `veri_de` istenirse silinir.
    fn mysql_kaldir(&self, veri_de: bool) -> Result<(), DosyaHatasi> {
        let h = |i: String| super::yapayzeka::hata("kaldirilamadi", i);
        if self.ic.indirici.suruyor() {
            return Err(super::yapayzeka::hata(
                "mesgul",
                "Başka bir dosya işlemi sürüyor.",
            ));
        }
        self.kapat("mysql");
        let kok = self.kok.as_ref().ok_or_else(|| h("Klasör yok.".into()))?;
        mysql::kaldir(kok, veri_de).map_err(|e| h(e.to_string()))
    }
}

async fn arkada<T: Send + 'static>(
    f: impl FnOnce() -> Result<T, Hata> + Send + 'static,
) -> Result<T, Hata> {
    tauri::async_runtime::spawn_blocking(f)
        .await
        .unwrap_or_else(|_| Err(hata("oturum", "çalışma beklenmedik biçimde kapandı")))
}

#[tauri::command]
pub async fn motor_durum(m: State<'_, Motorlar>) -> Result<MotorDurumu, Hata> {
    let m = m.inner().clone();
    arkada(move || Ok(m.durum())).await
}
/// Alanın sahibi arayüzden değil, açık profilden alınır.
fn etkin_profil(p: &Profiles) -> Result<String, Hata> {
    p.active()
        .ok()
        .flatten()
        .map(|a| a.session.profile_id)
        .ok_or_else(|| hata("oturum", "Açık profil yok."))
}
#[tauri::command]
pub async fn motor_ac(
    m: State<'_, Motorlar>,
    p: State<'_, Profiles>,
    motor: String,
    alan: String,
    kurulum: String,
    kip: AcmaKipi,
) -> Result<MotorAcilis, Hata> {
    let (m, profil) = (m.inner().clone(), etkin_profil(&p)?);
    arkada(move || m.ac(&motor, &profil, &alan, &kurulum, &kip)).await
}
#[tauri::command]
pub async fn motor_yedekle(
    m: State<'_, Motorlar>,
    p: State<'_, Profiles>,
    motor: String,
    alan: String,
) -> Result<Vec<MotorYedegi>, Hata> {
    let (m, profil) = (m.inner().clone(), etkin_profil(&p)?);
    arkada(move || m.yedekle(&motor, &profil, &alan)).await
}
/// Alanın yedekleri ve bulundukları klasör.
#[tauri::command]
pub async fn motor_yedekler(
    m: State<'_, Motorlar>,
    p: State<'_, Profiles>,
    motor: String,
    alan: String,
) -> Result<(String, Vec<MotorYedegi>), Hata> {
    let (m, profil) = (m.inner().clone(), etkin_profil(&p)?);
    arkada(move || {
        let k = m.yedek_klasoru(&motor, &alan_adi(&profil, &alan)?)?;
        Ok((k.display().to_string(), yedekler(&k)))
    })
    .await
}
#[tauri::command]
pub async fn motor_calistir(
    m: State<'_, Motorlar>,
    p: State<'_, Profiles>,
    motor: String,
    betik: String,
) -> Result<Calisma, Hata> {
    let (m, profil) = (m.inner().clone(), etkin_profil(&p)?);
    arkada(move || m.calistir(&motor, &profil, &betik)).await
}
#[tauri::command]
pub fn motor_iptal(m: State<'_, Motorlar>) {
    m.ic.durum.store(IPTAL, Ordering::Release);
}
#[tauri::command]
pub async fn motor_kapat(m: State<'_, Motorlar>, motor: String) -> Result<(), Hata> {
    let m = m.inner().clone();
    arkada(move || {
        m.kapat(&motor);
        Ok(())
    })
    .await
}
#[tauri::command]
pub async fn motor_indir(m: State<'_, Motorlar>) -> Result<(), DosyaHatasi> {
    let m = m.inner().clone();
    super::yapayzeka::arkada(move || m.mysql_kur()).await
}
#[tauri::command]
pub fn motor_indirme_durdur(m: State<'_, Motorlar>) {
    m.ic.indirici.durdur();
}
#[tauri::command]
pub async fn motor_kaldir(m: State<'_, Motorlar>, veri: bool) -> Result<(), DosyaHatasi> {
    let m = m.inner().clone();
    super::yapayzeka::arkada(move || m.mysql_kaldir(veri)).await
}

/// Uygulama kapanırken açık sunucu ve süren indirme bırakılmaz.
pub fn kapanis(app: &tauri::AppHandle) {
    let m = app.state::<Motorlar>();
    m.ic.indirici.durdur();
    m.kapat("mysql");
    m.kapat("sqlserver");
}

#[cfg(test)]
#[path = "sqlmotor/tests.rs"]
mod tests;
