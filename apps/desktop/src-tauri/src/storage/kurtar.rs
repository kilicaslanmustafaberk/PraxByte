//! Silinen profilin yedeğinden yeni profil kurma (0130). Kaynak yalnız kayıtta artık bulunmayan kimliklerin
//! yedek klasörleridir; kayıtlı bir profilin yedeği bu yoldan ne listelenir ne açılır. Yedek dosyası
//! değiştirilmez. Yeni profil her zaman yeni bir kimlik alır, var olan hiçbir profilin üzerine yazılmaz.
use super::registry::{PROFILE_MIGRATIONS, validate_avatar, validate_name};
use super::yedek::{
    Ad, YEDEK_KLASORU, Yarim, Yedekler, diske_yaz, dosya_ozeti, hata, io_nedeni, nokta,
};
use super::*;
use rusqlite::{Connection, OptionalExtension, params};
use serde::Serialize;
use std::collections::HashSet;
use std::fs;
use std::path::Path;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "kebab-case")]
pub enum Durum {
    Hazir,
    /// İçerik, yazıldığı andaki özetle ya da SQLite denetimiyle uyuşmuyor.
    Bozuk,
    /// Daha yeni bir sürümün şeması; bu sürüm açamaz.
    YeniSurum,
    /// Parola gibi bu sürümün tanımadığı bir koruma var.
    KorumaTaninmiyor,
    /// Dosya sağlam görünüyor, ama başka bir profile ait.
    BaskaProfil,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Onizleme {
    pub yedek: YedekBilgisi,
    pub durum: Durum,
    pub isim: Option<String>,
    pub avatar: u8,
    /// Tamamlanan ders, çöpte olmayan not ve başlanan proje sayısı. Başlık ve metin gösterilmez.
    pub ders: i64,
    pub notlar: i64,
    pub proje: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Silinen {
    pub kimlik: ProfileId,
    /// En yeni önce.
    pub yedekler: Vec<Onizleme>,
}

fn baglanti_mi(yol: &Path) -> Result<bool> {
    use std::os::windows::fs::MetadataExt;
    Ok(yol.symlink_metadata()?.file_attributes() & 0x400 != 0)
}

/// Kayıtta bulunmayan ve en az bir tanınan yedeği olan kimlikler.
fn kimlikler(root: &Path, kayitli: &HashSet<String>) -> Result<Vec<ProfileId>> {
    let girdiler = match fs::read_dir(root.join(YEDEK_KLASORU)) {
        Ok(g) => g,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(Vec::new()),
        Err(e) => return Err(hata("Yedekler listelenemedi.", io_nedeni(&e))),
    };
    let mut out = Vec::new();
    for g in girdiler.flatten() {
        let ad = g.file_name();
        let Some(Ok(id)) = ad.to_str().map(ProfileId::parse) else {
            continue;
        };
        // Bağlantı (junction, symlink) izlenmez; kök dışındaki dosyalar okunmaz.
        if kayitli.contains(id.as_str())
            || !g.file_type().is_ok_and(|t| t.is_dir())
            || baglanti_mi(&g.path()).unwrap_or(true)
        {
            continue;
        }
        if !Yedekler::yeni(root, &id).adlar()?.is_empty() {
            out.push(id);
        }
    }
    out.sort_by(|a, b| a.as_str().cmp(b.as_str()));
    Ok(out)
}

pub(super) fn say(root: &Path, kayitli: &HashSet<String>) -> Result<usize> {
    Ok(kimlikler(root, kayitli)?.len())
}

fn koruma_var(c: &Connection) -> Result<bool> {
    let sutun: i64 = c.query_row(
        "SELECT count(*) FROM pragma_table_info('profile_meta') WHERE name='protection'",
        [],
        |r| r.get(0),
    )?;
    if sutun == 0 {
        return Ok(false);
    }
    let k: Option<String> = c
        .query_row(
            "SELECT protection FROM profile_meta WHERE singleton=1",
            [],
            |r| r.get(0),
        )
        .optional()?;
    Ok(k.as_deref() != Some("none"))
}

fn adet(c: &Connection, tablo: &str, sorgu: &str) -> Result<i64> {
    // Eski şemada tablo hiç olmayabilir.
    let var: i64 = c.query_row(
        "SELECT count(*) FROM sqlite_schema WHERE type='table' AND name=?1",
        [tablo],
        |r| r.get(0),
    )?;
    if var == 0 {
        return Ok(0);
    }
    Ok(c.query_row(sorgu, [], |r| r.get(0))?)
}

fn onizle(y: &Yedekler, ad: &Ad) -> Onizleme {
    let yedek = y.bilgi(ad);
    let mut o = Onizleme {
        durum: Durum::Bozuk,
        isim: None,
        avatar: 0,
        ders: 0,
        notlar: 0,
        proje: 0,
        yedek,
    };
    if !o.yedek.saglam {
        return o;
    }
    let yol = y.klasor().join(ad.metin());
    o.durum = match y.icerik_denetle(&yol) {
        Ok(()) => Durum::Hazir,
        Err(StorageError::SchemaTooNew { .. }) => Durum::YeniSurum,
        Err(StorageError::Mismatch) => Durum::BaskaProfil,
        Err(_) => Durum::Bozuk,
    };
    if o.durum != Durum::Hazir {
        return o;
    }
    let oku = || -> Result<Onizleme> {
        let c = db::connect_read_only(&yol)?;
        let mut o = o.clone();
        if koruma_var(&c)? {
            o.durum = Durum::KorumaTaninmiyor;
            return Ok(o);
        }
        if db::user_version(&c)? >= 2 {
            let (isim, avatar): (Option<String>, Option<i64>) = c.query_row(
                "SELECT display_name,avatar FROM profile_meta WHERE singleton=1",
                [],
                |r| Ok((r.get(0)?, r.get(1)?)),
            )?;
            o.isim = isim.and_then(|i| validate_name(&i).ok());
            o.avatar = avatar
                .and_then(|a| u8::try_from(a).ok())
                .and_then(|a| validate_avatar(a).ok())
                .unwrap_or(0);
        }
        o.ders = adet(
            &c,
            "lesson_progress",
            "SELECT count(*) FROM lesson_progress WHERE completed=1",
        )?;
        o.notlar = adet(
            &c,
            "notes",
            "SELECT count(*) FROM notes WHERE deleted_at IS NULL",
        )?;
        o.proje = adet(&c, "project_work", "SELECT count(*) FROM project_work")?;
        Ok(o)
    };
    oku().unwrap_or(Onizleme {
        durum: Durum::Bozuk,
        ..o
    })
}

pub(super) fn listele(root: &Path, kayitli: &HashSet<String>) -> Result<Vec<Silinen>> {
    let mut out = Vec::new();
    for kimlik in kimlikler(root, kayitli)? {
        let y = Yedekler::yeni(root, &kimlik);
        y.eski_yarimlari_temizle();
        let yedekler: Vec<Onizleme> = y.adlar()?.iter().map(|a| onizle(&y, a)).collect();
        // Yedek iki okuma arasında dışarıdan silinmiş olabilir.
        if yedekler.is_empty() {
            continue;
        }
        out.push(Silinen { kimlik, yedekler });
    }
    // En son silinenin yedeği en yeni olandır; o başta dursun.
    out.sort_by(|a, b| b.yedekler[0].yedek.zaman.cmp(&a.yedekler[0].yedek.zaman));
    Ok(out)
}

/// Yedeğin doğrulanmış kopyasını yeni kimlikle hazırlar, sonra tek kayıt işlemiyle profile dönüştürür.
/// Kayıt satırı ancak dosya yerine konduktan sonra kalıcı olur; yarıda kalan işlem listede görünmez.
pub(super) fn kur(
    root: &Path,
    reg: &mut Registry,
    eski: &ProfileId,
    yedek: &str,
    isim: &str,
    avatar: u8,
) -> Result<ProfileInfo> {
    let ne = "Profil geri getirilmedi; yedek olduğu gibi duruyor.";
    let io_hata = |e: std::io::Error| hata(ne, io_nedeni(&e));
    let isim = validate_name(isim)?;
    let avatar = validate_avatar(avatar)?;
    if reg.profile(eski).is_ok() {
        return Err(hata(
            ne,
            "Bu profil hâlâ kayıtlı. Yedeğini Ayarlar → Yedekler bölümünden geri yükle.",
        ));
    }
    let y = Yedekler::yeni(root, eski);
    let klasor = y.klasor();
    let a = y.bul(yedek)?;
    let kaynak = klasor.join(yedek);
    for p in [&klasor, &kaynak] {
        if baglanti_mi(p)? {
            return Err(StorageError::Mismatch);
        }
    }
    y.eski_yarimlari_temizle();
    match onizle(&y, &a).durum {
        Durum::Hazir => {}
        Durum::Bozuk => {
            return Err(hata(
                ne,
                "Seçilen yedek dosyası bozulmuş. Başka bir yedek seç.",
            ));
        }
        Durum::YeniSurum => {
            return Err(hata(ne, "Yedek daha yeni bir PraxByte sürümüyle alınmış."));
        }
        Durum::KorumaTaninmiyor => {
            return Err(hata(
                ne,
                "Yedek bu sürümün açamadığı bir korumayla saklanmış.",
            ));
        }
        Durum::BaskaProfil => return Err(hata(ne, "Yedek dosyası bu profile ait değil.")),
    }

    let yeni = reg.yeni_kimlik()?;
    let gecici = Yarim(klasor.join(format!("yarim-{}.tmp", yeni.as_str())));
    fs::copy(&kaynak, &gecici.0).map_err(io_hata)?;
    nokta("kurtar-kopya").map_err(io_hata)?;
    if dosya_ozeti(&gecici.0).map_err(io_hata)? != a.ozet {
        return Err(hata(ne, "Yedeğin kopyası doğrulanamadı."));
    }
    // Salt okunur işaretli bir yedeğin kopyası da yazılabilir olmalı.
    let mut izin = fs::metadata(&gecici.0).map_err(io_hata)?.permissions();
    if izin.readonly() {
        #[allow(clippy::permissions_set_readonly_false)]
        izin.set_readonly(false);
        fs::set_permissions(&gecici.0, izin).map_err(io_hata)?;
    }
    let surum = {
        let mut c = db::connect(&gecici.0, false)?;
        let surum = db::migrate(&mut c, PROFILE_MIGRATIONS)?;
        super::drafts::cpp_tablosunu_hazirla(&mut c)?;
        super::ogrenme::hazirla(&mut c)?;
        let n = c.execute(
            "UPDATE profile_meta SET profile_id=?1,display_name=?2,avatar=?3 WHERE singleton=1",
            params![yeni.as_str(), isim, avatar],
        )?;
        if n != 1 {
            return Err(StorageError::Corrupt);
        }
        c.close().map_err(|(_, e)| StorageError::from(e))?;
        surum
    };
    diske_yaz(&gecici.0).map_err(io_hata)?;
    Yedekler::yeni(root, &yeni)
        .icerik_denetle(&gecici.0)
        .map_err(|e| hata(ne, format!("Yeni profil doğrulanamadı: {e}")))?;
    reg.hazir_dosyayla_ekle(&yeni, &isim, avatar, surum, &gecici.0)
}
