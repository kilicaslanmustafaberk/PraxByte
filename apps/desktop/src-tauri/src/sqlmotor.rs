//! Gerçek SQL Server ve MySQL laboratuvarı (0.9.7).
//!
//! PraxByte var olan bir sunucuya bağlanmaz ve kullanıcının veritabanlarını listelemez. Her iki motor da yalnız
//! bu uygulama için açılan ayrı bir örnekte çalışır:
//! - MySQL: `sql/mysql` klasörüne açılan paket, `sql/mysql-veri` veri klasörü, yalnız 127.0.0.1, rastgele port.
//!   Parolalar her açılışta yeniden üretilir, yalnız bellekte durur; öğrenci hesabı yalnız `praxbyte`
//!   veritabanına erişir.
//! - SQL Server: bilgisayarda LocalDB kuruluysa `PraxByteLab` adlı ayrı LocalDB örneği. Kurulumu PraxByte
//!   yapmaz; Microsoft lisansını kullanıcının kendisi kabul eder.

#[path = "sqlmotor/betik.rs"]
mod betik;
#[path = "sqlmotor/mssql.rs"]
mod mssql;
#[path = "sqlmotor/mysql.rs"]
mod mysql;
#[path = "sqlmotor/protokol.rs"]
mod protokol;

use super::sqlortam::{Acilis, Calisma, Hata, hata, kilit};
use super::yapayzeka::Hata as DosyaHatasi;
use super::yapayzeka_indir::{Indirici, Indirme};
use serde::Serialize;
use std::path::PathBuf;
use std::sync::atomic::{AtomicU8, AtomicU64, Ordering};
use std::sync::{Arc, Mutex};
use std::time::Duration;
use tauri::{Manager, State};

/// SQL motorlarının klasörünü değiştirir; testler içindir.
pub const KLASOR_ENV: &str = "PRAXBYTE_SQL_KLASORU";
pub(crate) const VT: &str = "praxbyte";
pub(crate) const SURE: Duration = Duration::from_secs(15);
pub(crate) const SURUYOR: u8 = 0;
pub(crate) const IPTAL: u8 = 1;

pub fn klasor_coz(app_local: Option<PathBuf>) -> Option<PathBuf> {
    match std::env::var_os(KLASOR_ENV) {
        Some(d) if !d.is_empty() => Some(PathBuf::from(d)),
        _ => app_local.map(|d| d.join("sql")),
    }
}

#[derive(Default)]
struct Ic {
    mysql: Mutex<Option<mysql::Sunucu>>,
    mssql: Mutex<Option<mssql::Sunucu>>,
    durum: Arc<AtomicU8>,
    sayac: AtomicU64,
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
    pub fn ac(&self, motor: &str, kurulum: &str) -> Result<Acilis, Hata> {
        self.ic.durum.store(SURUYOR, Ordering::Release);
        let oturum = self.ic.sayac.fetch_add(1, Ordering::Relaxed) + 1;
        let (surum, tablolar) = match motor {
            "mysql" => {
                let mut k = kilit(&self.ic.mysql);
                if k.as_mut().is_none_or(|s| !s.yasiyor()) {
                    *k = None;
                    *k = Some(mysql::Sunucu::baslat(self.kok()?)?);
                }
                let s = k.as_mut().expect("az önce açıldı");
                (s.surum(), s.sifirla(kurulum, &self.ic.durum)?)
            }
            "sqlserver" => {
                let mut k = kilit(&self.ic.mssql);
                if k.is_none() {
                    *k = Some(mssql::Sunucu::baslat()?);
                }
                let s = k.as_mut().expect("az önce açıldı");
                (s.surum(), s.sifirla(kurulum, &self.ic.durum)?)
            }
            _ => return Err(hata("oturum", "Bilinmeyen SQL motoru.")),
        };
        Ok(Acilis {
            oturum,
            surum,
            tablolar,
        })
    }
    pub fn calistir(&self, motor: &str, metin: &str) -> Result<Calisma, Hata> {
        self.ic.durum.store(SURUYOR, Ordering::Release);
        if metin.len() > 200_000 {
            return Err(hata("sinir", "Betik çok uzun."));
        }
        let kapali = || hata("oturum", "Bağlantı kapalı. Motoru yeniden başlat.");
        match motor {
            "mysql" => kilit(&self.ic.mysql)
                .as_mut()
                .ok_or_else(kapali)?
                .calistir(metin, &self.ic.durum),
            "sqlserver" => kilit(&self.ic.mssql)
                .as_mut()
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
    /// Paketi ve eğitim verisini siler. Bu klasörde yalnız PraxByte'ın oluşturduğu dosyalar vardır.
    fn mysql_kaldir(&self) -> Result<(), DosyaHatasi> {
        let h = |i: String| super::yapayzeka::hata("kaldirilamadi", i);
        if self.ic.indirici.suruyor() {
            return Err(super::yapayzeka::hata(
                "mesgul",
                "Başka bir dosya işlemi sürüyor.",
            ));
        }
        self.kapat("mysql");
        let kok = self.kok.as_ref().ok_or_else(|| h("Klasör yok.".into()))?;
        mysql::kaldir(kok).map_err(|e| h(e.to_string()))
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
#[tauri::command]
pub async fn motor_ac(
    m: State<'_, Motorlar>,
    motor: String,
    kurulum: String,
) -> Result<Acilis, Hata> {
    let m = m.inner().clone();
    arkada(move || m.ac(&motor, &kurulum)).await
}
#[tauri::command]
pub async fn motor_calistir(
    m: State<'_, Motorlar>,
    motor: String,
    betik: String,
) -> Result<Calisma, Hata> {
    let m = m.inner().clone();
    arkada(move || m.calistir(&motor, &betik)).await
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
pub async fn motor_kaldir(m: State<'_, Motorlar>) -> Result<(), DosyaHatasi> {
    let m = m.inner().clone();
    super::yapayzeka::arkada(move || m.mysql_kaldir()).await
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
