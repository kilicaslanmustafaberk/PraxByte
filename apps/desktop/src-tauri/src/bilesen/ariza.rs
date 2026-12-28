//! Kurulum başarısızlığının nedeni (0135-B). Yükseltilmiş süreç yalnız bir çıkış kodu verebilir; neden ve
//! Windows hata numarası o sayıya sığdırılır. Neden kanıtlanamıyorsa `Bilinmeyen` denir, tahmin edilmez.
use crate::yapayzeka::{Hata, hata};
use std::io;
use std::os::windows::fs::OpenOptionsExt;
use std::path::Path;

/// Çıkış kodunun bizden geldiğini gösterir; dışarıdan sonlandırılan sürecin kodunda bulunmaz.
const ISARET: u32 = 0x5000_0000;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
#[repr(u8)]
pub enum Neden {
    /// İndirilen ya da seçilen dosya özetine uymuyor.
    Bozuk = 10,
    Kullanimda,
    KitaplikKurulamadi,
    KlasorIzni,
    Gecersiz,
    /// Süreç yönetici hakkı olmadan açıldı.
    Yetkisiz,
    Yer,
    /// Windows ya da kurum politikası, güvenlik yazılımı.
    Politika,
    /// Arşiv sağlamdı ama açılan dosyalar doğrulanamadı.
    Acilan,
    /// Windows başka bir kurulumu bitirmedi.
    BaskaKurulum,
    Bilinmeyen,
}
use Neden::*;
const HEPSI: [Neden; 11] = [
    Bozuk,
    Kullanimda,
    KitaplikKurulamadi,
    KlasorIzni,
    Gecersiz,
    Yetkisiz,
    Yer,
    Politika,
    Acilan,
    BaskaKurulum,
    Bilinmeyen,
];

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Ariza {
    pub neden: Neden,
    /// Windows hata numarası; yoksa 0.
    pub win: u16,
}
impl From<Neden> for Ariza {
    fn from(neden: Neden) -> Self {
        Self { neden, win: 0 }
    }
}
impl Ariza {
    pub fn kod(self) -> i32 {
        (ISARET | u32::from(self.win) << 8 | self.neden as u32) as i32
    }
    /// Başarıda `None`. İşaretsiz kod, sürecin yarıda sonlandırıldığını gösterir.
    pub fn coz(kod: u32) -> Option<Self> {
        if kod == 0 {
            return None;
        }
        let win = (kod >> 8) as u16;
        let neden = HEPSI
            .into_iter()
            .find(|n| kod & 0xf000_0000 == ISARET && *n as u32 == kod & 0xff);
        Some(neden.map_or(Bilinmeyen.into(), |neden| Self { neden, win }))
    }
    /// Arayüz iletiyi `kod` alanından, iki dilde üretir (`src/bilesen/arizalar.ts`); buradaki metin yedektir.
    pub fn hata(self) -> Hata {
        let (kod, ileti) = match self.neden {
            Bozuk => ("paketBozuk", "Paket dosyası bozuk ya da eksik."),
            Kullanimda => ("kullanimda", "Paket şu anda kullanılıyor."),
            KitaplikKurulamadi => ("vcKurulamadi", "Microsoft Visual C++ kitaplığı kurulamadı."),
            KlasorIzni => (
                "klasorIzni",
                "Windows, Program Files klasörüne yazılmasına izin vermedi.",
            ),
            Yetkisiz => ("yetkiYok", "Yönetici izni alınamadı."),
            Yer => ("yer", "Diskte yeterli boş yer yok."),
            Politika => ("politika", "Windows güvenlik ayarı kurulumu engelledi."),
            Acilan => ("acilanBozuk", "Paket açıldı ama dosyaları doğrulanamadı."),
            BaskaKurulum => ("baskaKurulum", "Windows’ta başka bir kurulum sürüyor."),
            Gecersiz | Bilinmeyen => ("bilinmeyen", "Kurulum tamamlanamadı. Nedeni belirlenemedi."),
        };
        let mut a = format!("{:?}", self.neden);
        if self.win != 0 {
            let e = io::Error::from_raw_os_error(i32::from(self.win));
            a += &format!(" · Windows {}: {e}", self.win);
        }
        hata(kod, ileti).ayrintili(a)
    }
}

/// Windows hata numarasını nedene çevirir. Anlamı kesin olmayan numara `Bilinmeyen` kalır.
pub fn win32(kod: u32) -> Ariza {
    // HRESULT_FROM_WIN32 (0x8007xxxx) da kabul edilir.
    let k = if kod >> 16 == 0x8007 {
        kod & 0xffff
    } else {
        kod
    };
    let neden = match k {
        5 | 19 => KlasorIzni,
        32 | 33 => Kullanimda,
        39 | 112 | 1295 => Yer,
        // Virüs korumasının engeli (225, 226), kurum ve uygulama denetimi politikası (1260, 4551),
        // Windows Installer politikası (1625, 1643).
        225 | 226 | 1260 | 1625 | 1643 | 4551 => Politika,
        1618 => BaskaKurulum,
        _ => Bilinmeyen,
    };
    Ariza {
        neden,
        win: u16::try_from(k).unwrap_or(0),
    }
}
pub fn isletim(e: &io::Error) -> Ariza {
    win32(e.raw_os_error().unwrap_or(0) as u32)
}
/// Klasör taşınamadı ya da silinemedi. Windows, içinde çalışan program varken de "erişim engellendi" der;
/// kullanılan dosya aranarak ikisi ayrılır.
pub fn klasor(k: &Path, e: &io::Error) -> Ariza {
    let a = isletim(e);
    if a.neden == KlasorIzni && kullanilan_var(k) {
        return Ariza {
            neden: Kullanimda,
            ..a
        };
    }
    a
}
/// Klasördeki dosyalardan biri açık mı. Okuma hakkı yeter; olağan kullanıcı da denetleyebilir.
pub fn kullanilan_var(k: &Path) -> bool {
    let Ok(l) = std::fs::read_dir(k) else {
        return false;
    };
    l.flatten().any(|d| match d.file_type() {
        Ok(t) if t.is_dir() => kullanilan_var(&d.path()),
        Ok(t) if t.is_file() => std::fs::OpenOptions::new()
            .read(true)
            .share_mode(0)
            .open(d.path())
            .is_err_and(|e| matches!(e.raw_os_error(), Some(32 | 33))),
        _ => false,
    })
}
/// Microsoft kurulumunun çıkış kodu. Tanınmayan kod yalnız kitaplığın kurulamadığını gösterir.
pub fn kitaplik(kod: u32) -> Ariza {
    let a = win32(kod);
    match a.neden {
        Yer | Politika | BaskaKurulum => a,
        _ => Ariza {
            neden: KitaplikKurulamadi,
            ..a
        },
    }
}
/// Özeti doğru arşiv açılamadı: tar nedeni söylemez; yalnız dolu disk ölçülebilir.
pub fn acma(k: &Path, a: Ariza) -> Ariza {
    if crate::yapayzeka_indir::bos_disk(k).is_some_and(|b| b < 1 << 20) {
        return Yer.into();
    }
    match a.neden {
        Politika => a,
        _ => Ariza { neden: Acilan, ..a },
    }
}
/// Yönetici süreci hiç açılamadı.
pub fn acilamadi(win: u32, izin_sorulmaz: bool) -> Hata {
    match win {
        1223 => hata("onayYok", "Yönetici onayı verilmedi. Hiçbir şey değişmedi."),
        // Standart hesapta izin isteği kurumca kapatılmışsa ya da yükseltme reddedilirse.
        5 | 740 => Ariza {
            neden: Yetkisiz,
            win: win as u16,
        }
        .hata(),
        // Aynı numarayı uygulama engeli de verir; ayrım, izin isteğini kapatan ayardan yapılır.
        1260 if izin_sorulmaz => Ariza {
            neden: Yetkisiz,
            win: 1260,
        }
        .hata(),
        _ => win32(win).hata(),
    }
}
