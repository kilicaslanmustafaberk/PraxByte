//! Profil yedekleri (0.7.14B, K09). Her profilin yedekleri ayrı klasördedir:
//! `<kök>/yedekler/<profil kimliği>/<tür>-<sıra>-<UTC zaman>-<özet>.sqlite`.
//!
//! - Dosya önce `yarim-` adıyla yazılır, doğrulanır, sonra tek adımda asıl adını alır. Yarım kalan
//!   işlem bu yüzden hiçbir zaman geçerli yedek sayılmaz.
//! - İçeriğin SHA-256 özetinin ilk 32 basamağı dosya adındadır; sonradan bozulan yedek anlaşılır.
//! - Temizlik yalnız yeni otomatik yedek doğrulandıktan sonra ve yalnız `otomatik-` dosyalarında
//!   yapılır. Elle alınan ve geri yükleme öncesi kopyalar kendiliğinden silinmez.
//! - Eskilik sıra numarasıyla belirlenir; bilgisayar saatinin geri alınması yeni yedeği eski saydırmaz.

use super::db;
use super::registry::PROFILE_MIGRATIONS;
use super::{PROFILE_FILE, ProfileId, Result, StorageError};
use rusqlite::OptionalExtension;
use serde::Serialize;
use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::time::Duration;

pub const YEDEK_KLASORU: &str = "yedekler";
/// K09: her profil için korunan geçerli otomatik yedek sayısı.
pub const OTOMATIK_SAYISI: usize = 3;
/// Elle alınan ve geri yükleme öncesi kopyaların toplam sınırı. Dolunca eskiler silinmez;
/// yeni kopya reddedilir ve kullanıcıya hangilerini silebileceği söylenir.
pub const ELLE_SINIRI: usize = 20;
const YARIM: &str = "yarim-";
/// Başka bir işlemin hâlâ yazıyor olabileceği yarım dosyaya dokunulmaz.
const YARIM_BEKLEME: Duration = Duration::from_secs(600);
const OZET_UZUNLUGU: usize = 32;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum YedekTuru {
    Otomatik,
    Elle,
    /// Geri yüklemeden hemen önceki özgün profil dosyası.
    Once,
}

impl YedekTuru {
    fn on_ek(self) -> &'static str {
        match self {
            Self::Otomatik => "otomatik",
            Self::Elle => "elle",
            Self::Once => "once",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct YedekBilgisi {
    /// Dosya adı; arayüz yedeği yalnız bu adla belirtir, yol göndermez.
    pub ad: String,
    pub tur: YedekTuru,
    /// UTC, ISO 8601.
    pub zaman: String,
    pub boyut: u64,
    /// İçerik, yazıldığı andaki özetle uyuşuyor mu?
    pub saglam: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase", tag = "durum")]
pub enum YedekSonucu {
    Alindi {
        yedek: YedekBilgisi,
    },
    /// Bugün zaten geçerli bir otomatik yedek var.
    Guncel,
    /// Son yedekten beri profil değişmemiş; aynı içerik ikinci kez saklanmadı.
    Degismedi,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub(super) struct Ad {
    tur: YedekTuru,
    sira: u64,
    zaman: String,
    pub(super) ozet: String,
}

impl Ad {
    pub(super) fn metin(&self) -> String {
        format!(
            "{}-{:06}-{}-{}.sqlite",
            self.tur.on_ek(),
            self.sira,
            self.zaman,
            self.ozet
        )
    }

    /// Yalnız bu modülün ürettiği biçim kabul edilir; ayırıcı veya `..` içeren ad çözümlenemez.
    fn coz(ad: &str) -> Option<Self> {
        let govde = ad.strip_suffix(".sqlite")?;
        let p: Vec<&str> = govde.split('-').collect();
        let [tur, sira, zaman, ozet] = p[..] else {
            return None;
        };
        let tur = match tur {
            "otomatik" => YedekTuru::Otomatik,
            "elle" => YedekTuru::Elle,
            "once" => YedekTuru::Once,
            _ => return None,
        };
        let rakam = |s: &str| !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit());
        let z = zaman.as_bytes();
        let zaman_uygun = zaman.is_ascii()
            && z.len() == 16
            && z[8] == b'T'
            && z[15] == b'Z'
            && rakam(&zaman[..8])
            && rakam(&zaman[9..15]);
        let ozet_uygun = ozet.len() == OZET_UZUNLUGU
            && ozet
                .bytes()
                .all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b));
        if !rakam(sira) || sira.len() < 6 || !zaman_uygun || !ozet_uygun {
            return None;
        }
        Some(Self {
            tur,
            sira: sira.parse().ok()?,
            zaman: zaman.to_owned(),
            ozet: ozet.to_owned(),
        })
    }

    fn iso(&self) -> String {
        let z = &self.zaman;
        format!(
            "{}-{}-{}T{}:{}:{}Z",
            &z[..4],
            &z[4..6],
            &z[6..8],
            &z[9..11],
            &z[11..13],
            &z[13..15]
        )
    }
}

pub(super) fn hata(ne: &str, neden: impl std::fmt::Display) -> StorageError {
    StorageError::Backup(format!("{ne} {neden}"))
}

/// Dosya hatasının yol içermeyen Türkçe karşılığı.
pub(super) fn io_nedeni(e: &io::Error) -> &'static str {
    match e.kind() {
        io::ErrorKind::StorageFull | io::ErrorKind::QuotaExceeded => "Diskte yeterli boş alan yok.",
        io::ErrorKind::PermissionDenied => {
            "Dosyaya erişim izni yok ya da dosya başka bir program tarafından kullanılıyor."
        }
        io::ErrorKind::NotFound => "Dosya bulunamadı.",
        io::ErrorKind::ReadOnlyFilesystem => "Disk yalnız okunabilir durumda.",
        _ => "Dosya okunamadı veya yazılamadı.",
    }
}

fn sqlite_nedeni(e: &rusqlite::Error) -> &'static str {
    use rusqlite::ErrorCode as K;
    match e.sqlite_error_code() {
        Some(K::DiskFull) => "Diskte yeterli boş alan yok.",
        Some(K::DatabaseBusy | K::DatabaseLocked) => {
            "Profil dosyası o anda meşguldü; biraz sonra yeniden dene."
        }
        Some(K::DatabaseCorrupt | K::NotADatabase) => "Profil dosyası okunamıyor veya bozuk.",
        Some(K::CannotOpen | K::PermissionDenied | K::ReadOnly) => "Yedek klasörüne yazılamadı.",
        _ => "Veritabanı kopyası oluşturulamadı.",
    }
}

pub(super) fn dosya_ozeti(yol: &Path) -> io::Result<String> {
    let veri = fs::read(yol)?;
    let tam = praxbyte_cpplab::kum::sha256(&veri).map_err(io::Error::other)?;
    Ok(tam[..OZET_UZUNLUGU].to_ascii_lowercase())
}

pub(super) fn diske_yaz(yol: &Path) -> io::Result<()> {
    fs::OpenOptions::new().write(true).open(yol)?.sync_all()
}

#[cfg(test)]
thread_local! {
    /// Yalnız sınamalar: adı verilen adım bir kez hata verir.
    pub(super) static HATA_NOKTASI: std::cell::Cell<Option<&'static str>> =
        const { std::cell::Cell::new(None) };
}

pub(super) fn nokta(_ad: &'static str) -> io::Result<()> {
    #[cfg(test)]
    if HATA_NOKTASI.get() == Some(_ad) {
        HATA_NOKTASI.set(None);
        return Err(io::ErrorKind::StorageFull.into());
    }
    Ok(())
}

/// Yarım dosyayı işlem başarısız olunca siler. Silinemezse sonraki yedekleme temizler.
pub(super) struct Yarim(pub(super) PathBuf);

impl Drop for Yarim {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.0);
    }
}

/// Bir profilin yedek klasörü. Başka profilin klasörüne erişemez.
pub struct Yedekler<'a> {
    kok: &'a Path,
    id: &'a ProfileId,
}

impl<'a> Yedekler<'a> {
    pub fn yeni(kok: &'a Path, id: &'a ProfileId) -> Self {
        Self { kok, id }
    }

    pub(super) fn klasor(&self) -> PathBuf {
        self.kok.join(YEDEK_KLASORU).join(self.id.as_str())
    }

    fn profil(&self) -> PathBuf {
        self.kok.join(self.id.as_str()).join(PROFILE_FILE)
    }

    /// Tanınan yedekler, en yeni önce. Tanınmayan dosyalar listelenmez ve silinmez.
    pub(super) fn adlar(&self) -> Result<Vec<Ad>> {
        let ne = "Yedekler listelenemedi.";
        let girdiler = match fs::read_dir(self.klasor()) {
            Ok(g) => g,
            Err(e) if e.kind() == io::ErrorKind::NotFound => return Ok(Vec::new()),
            Err(e) => return Err(hata(ne, io_nedeni(&e))),
        };
        let mut out = Vec::new();
        for g in girdiler {
            let g = g.map_err(|e| hata(ne, io_nedeni(&e)))?;
            if !g.file_type().is_ok_and(|t| t.is_file()) {
                continue;
            }
            if let Some(ad) = g.file_name().to_str().and_then(Ad::coz) {
                out.push(ad);
            }
        }
        out.sort_by(|a, b| (b.sira, &b.zaman, &b.ozet).cmp(&(a.sira, &a.zaman, &a.ozet)));
        Ok(out)
    }

    fn saglam(&self, ad: &Ad) -> bool {
        dosya_ozeti(&self.klasor().join(ad.metin())).is_ok_and(|o| o == ad.ozet)
    }

    pub(super) fn bilgi(&self, ad: &Ad) -> YedekBilgisi {
        let metin = ad.metin();
        YedekBilgisi {
            boyut: fs::metadata(self.klasor().join(&metin)).map_or(0, |m| m.len()),
            ad: metin,
            tur: ad.tur,
            zaman: ad.iso(),
            saglam: self.saglam(ad),
        }
    }

    pub fn listele(&self) -> Result<Vec<YedekBilgisi>> {
        Ok(self.adlar()?.iter().map(|a| self.bilgi(a)).collect())
    }

    /// Kopyanın gerçekten bu profile ait, açılabilir ve tanınan sürümde olduğunu denetler.
    pub(super) fn icerik_denetle(&self, yol: &Path) -> Result<()> {
        let conn = db::connect_read_only(yol)?;
        let surum = db::user_version(&conn)?;
        let desteklenen = db::latest(PROFILE_MIGRATIONS);
        if surum == 0 {
            return Err(StorageError::Corrupt);
        }
        if surum > desteklenen {
            return Err(StorageError::SchemaTooNew {
                found: surum,
                supported: desteklenen,
            });
        }
        let sahip: Option<String> = conn
            .query_row(
                "SELECT profile_id FROM profile_meta WHERE singleton = 1",
                [],
                |r| r.get(0),
            )
            .optional()?;
        if sahip.as_deref() != Some(self.id.as_str()) {
            return Err(StorageError::Mismatch);
        }
        Ok(())
    }

    fn yeni_ad(&self, tur: YedekTuru, zaman: String, ozet: String) -> Result<Ad> {
        let sira = self.adlar()?.iter().map(|a| a.sira).max().unwrap_or(0) + 1;
        Ok(Ad {
            tur,
            sira,
            zaman,
            ozet,
        })
    }

    pub(super) fn eski_yarimlari_temizle(&self) {
        let Ok(girdiler) = fs::read_dir(self.klasor()) else {
            return;
        };
        for g in girdiler.flatten() {
            let bizim = g
                .file_name()
                .to_str()
                .is_some_and(|n| n.starts_with(YARIM) && n.ends_with(".tmp"));
            let eski = g
                .metadata()
                .and_then(|m| m.modified())
                .is_ok_and(|t| t.elapsed().is_ok_and(|s| s > YARIM_BEKLEME));
            if bizim && eski {
                let _ = fs::remove_file(g.path());
            }
        }
    }

    fn elle_yeri_var(&self) -> Result<()> {
        let dolu = self
            .adlar()?
            .iter()
            .filter(|a| a.tur != YedekTuru::Otomatik)
            .count();
        if dolu >= ELLE_SINIRI {
            return Err(StorageError::Backup(format!(
                "Elle alınan ve geri yükleme öncesi yedeklerin sayısı {ELLE_SINIRI} sınırına ulaştı. \
                 Kendiliğinden silinmezler; gereksiz birini silip yeniden dene."
            )));
        }
        Ok(())
    }

    /// Yeni yedek. Profil açıkken de tutarlı kopya üretir (SQLite `VACUUM INTO`, ayrı bağlantı).
    /// Hata olursa eski yedeklerin hiçbiri değişmez.
    pub fn olustur(&self, tur: YedekTuru) -> Result<YedekSonucu> {
        let ne = "Yedek alınamadı; önceki yedekler korunuyor.";
        let io_hata = |e: io::Error| hata(ne, io_nedeni(&e));
        if !self.profil().is_file() {
            return Err(hata(ne, "Profil dosyası bulunamadı."));
        }
        let klasor = self.klasor();
        fs::create_dir_all(&klasor).map_err(io_hata)?;
        self.eski_yarimlari_temizle();
        if tur != YedekTuru::Otomatik {
            self.elle_yeri_var()?;
        }

        let kaynak = db::connect_read_only(&self.profil())
            .map_err(|_| hata(ne, "Profil dosyası okunamıyor veya bozuk."))?;
        let sq = |e: rusqlite::Error| hata(ne, sqlite_nedeni(&e));
        let (zaman, rastgele): (String, String) = kaynak
            .query_row(
                "SELECT strftime('%Y%m%dT%H%M%SZ','now'), lower(hex(randomblob(8)))",
                [],
                |r| Ok((r.get(0)?, r.get(1)?)),
            )
            .map_err(sq)?;
        let son_otomatik = (tur == YedekTuru::Otomatik)
            .then(|| self.adlar())
            .transpose()?
            .and_then(|l| {
                l.into_iter()
                    .find(|a| a.tur == YedekTuru::Otomatik && self.saglam(a))
            });
        if son_otomatik
            .as_ref()
            .is_some_and(|a| a.zaman[..8] == zaman[..8])
        {
            return Ok(YedekSonucu::Guncel);
        }

        let yarim = Yarim(klasor.join(format!("{YARIM}{rastgele}.tmp")));
        let yol = yarim
            .0
            .to_str()
            .ok_or_else(|| hata(ne, "Yedek klasörünün adı okunamadı."))?;
        kaynak.execute("VACUUM INTO ?1", [yol]).map_err(sq)?;
        drop(kaynak);
        nokta("kopya").map_err(io_hata)?;
        diske_yaz(&yarim.0).map_err(io_hata)?;
        nokta("dogrulama").map_err(io_hata)?;
        self.icerik_denetle(&yarim.0)
            .map_err(|e| hata(ne, format!("Yeni kopya doğrulanamadı: {e}")))?;
        let ozet = dosya_ozeti(&yarim.0).map_err(io_hata)?;
        if son_otomatik.is_some_and(|a| a.ozet == ozet) {
            return Ok(YedekSonucu::Degismedi);
        }
        let ad = self.yeni_ad(tur, zaman, ozet)?;
        nokta("tasima").map_err(io_hata)?;
        fs::rename(&yarim.0, klasor.join(ad.metin())).map_err(io_hata)?;
        let yedek = self.bilgi(&ad);
        if !yedek.saglam {
            return Err(hata(ne, "Yazılan dosya sonradan doğrulanamadı."));
        }
        if tur == YedekTuru::Otomatik {
            self.otomatikleri_sinirla();
        }
        Ok(YedekSonucu::Alindi { yedek })
    }

    /// Son üç sağlam otomatik yedek kalır, onlardan eski otomatikler silinir. Bozuk dosya üç
    /// yerden birini doldurmaz. Silme hatası yeni yedeği başarısız saydırmaz; sonraki sefere kalır.
    fn otomatikleri_sinirla(&self) {
        let Ok(adlar) = self.adlar() else { return };
        let mut saglam = 0;
        for ad in adlar.iter().filter(|a| a.tur == YedekTuru::Otomatik) {
            if saglam >= OTOMATIK_SAYISI {
                let _ = fs::remove_file(self.klasor().join(ad.metin()));
            } else if self.saglam(ad) {
                saglam += 1;
            }
        }
    }

    pub(super) fn bul(&self, ad: &str) -> Result<Ad> {
        Ad::coz(ad)
            .filter(|a| a.metin() == ad && self.klasor().join(ad).is_file())
            .ok_or_else(|| StorageError::Backup("Yedek bulunamadı. Listeyi yenile.".into()))
    }

    /// Kullanıcının kendi aldığı ya da geri yükleme öncesi kopyayı siler. Otomatikler elle silinmez.
    pub fn sil(&self, ad: &str) -> Result<()> {
        let a = self.bul(ad)?;
        if a.tur == YedekTuru::Otomatik {
            return Err(StorageError::Backup(
                "Otomatik yedekleri PraxByte yönetir; elle silinemez.".into(),
            ));
        }
        fs::remove_file(self.klasor().join(ad))
            .map_err(|e| hata("Yedek silinemedi.", io_nedeni(&e)))
    }

    /// Profil dosyasını yedekle değiştirir. Çağıran, profilin bağlantısını önceden kapatmış olmalı.
    /// Özgün dosya önce `once-` adıyla kopyalanıp doğrulanır; değişim tek adımlık yeniden
    /// adlandırmadır, bu yüzden kesintide ya eski ya yeni dosya yerinde olur. Dönen değer
    /// özgün dosyanın kopyasıdır.
    pub fn geri_yukle(&self, ad: &str) -> Result<String> {
        let ne = "Geri yükleme yapılmadı; profil olduğu gibi duruyor.";
        let io_hata = |e: io::Error| hata(ne, io_nedeni(&e));
        let a = self.bul(ad)?;
        if !self.saglam(&a) {
            return Err(hata(
                ne,
                "Seçilen yedek dosyası bozulmuş. Başka bir yedek seç.",
            ));
        }
        let yedek = self.klasor().join(ad);
        self.icerik_denetle(&yedek)
            .map_err(|e| hata(ne, format!("Yedek kullanılamıyor: {e}")))?;
        // Geri yükleme öncesi kopya sayı sınırına takılmaz: bozuk profil her durumda kurtarılabilmeli.
        let profil = self.profil();
        let profil_klasoru = self.kok.join(self.id.as_str());
        fs::create_dir_all(&profil_klasoru).map_err(io_hata)?;

        let yeni = Yarim(profil_klasoru.join("geri-yukleme.tmp"));
        fs::copy(&yedek, &yeni.0).map_err(io_hata)?;
        diske_yaz(&yeni.0).map_err(io_hata)?;
        nokta("geri-kopya").map_err(io_hata)?;
        if dosya_ozeti(&yeni.0).map_err(io_hata)? != a.ozet {
            return Err(hata(ne, "Yedeğin kopyası doğrulanamadı."));
        }

        let mut once = String::new();
        if profil.is_file() {
            // Yarım kalmış bir yazma işlemi varsa SQLite onu burada geri alır.
            drop(db::connect(&profil, false));
            let ozet = dosya_ozeti(&profil).map_err(io_hata)?;
            let zaman = db::utc_damga()?;
            let kopya = self.yeni_ad(YedekTuru::Once, zaman, ozet)?;
            let hedef = self.klasor().join(kopya.metin());
            let gecici = Yarim(self.klasor().join(format!("{YARIM}once.tmp")));
            fs::copy(&profil, &gecici.0).map_err(io_hata)?;
            diske_yaz(&gecici.0).map_err(io_hata)?;
            nokta("once-kopya").map_err(io_hata)?;
            fs::rename(&gecici.0, hedef).map_err(io_hata)?;
            if !self.saglam(&kopya) {
                return Err(hata(ne, "Özgün profilin kopyası doğrulanamadı."));
            }
            once = kopya.metin();
        }
        // Eski günlük dosyası yeni veritabanına uygulanmamalı.
        let gunluk = profil_klasoru.join(format!("{PROFILE_FILE}-journal"));
        let kenar = profil_klasoru.join(format!("{PROFILE_FILE}-journal.kenar"));
        let gunluk_var = gunluk.is_file();
        if gunluk_var {
            fs::rename(&gunluk, &kenar).map_err(io_hata)?;
        }
        if let Err(e) = nokta("degisim").and_then(|()| fs::rename(&yeni.0, &profil)) {
            if gunluk_var {
                let _ = fs::rename(&kenar, &gunluk);
            }
            return Err(io_hata(e));
        }
        Ok(once)
    }

    /// Geri yüklenen dosya açılamazsa özgün dosyayı yerine koyar.
    pub fn ozgune_don(&self, once: &str) -> Result<()> {
        let ne = "Özgün profil yerine konamadı; kopyası yedekler arasında duruyor.";
        let io_hata = |e: io::Error| hata(ne, io_nedeni(&e));
        let a = self.bul(once)?;
        let profil = self.profil();
        let yeni = Yarim(self.kok.join(self.id.as_str()).join("geri-yukleme.tmp"));
        fs::copy(self.klasor().join(once), &yeni.0).map_err(io_hata)?;
        diske_yaz(&yeni.0).map_err(io_hata)?;
        if dosya_ozeti(&yeni.0).map_err(io_hata)? != a.ozet {
            return Err(hata(ne, "Kopya doğrulanamadı."));
        }
        fs::rename(&yeni.0, &profil).map_err(io_hata)
    }
}
