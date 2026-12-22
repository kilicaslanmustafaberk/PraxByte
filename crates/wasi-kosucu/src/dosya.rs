//! Konuk programın bellekteki dosya alanı (0.7.10A). Gerçek diske hiç dokunmaz: dosyalar bu
//! sürecin belleğindedir ve program bitince yok olur. Yalnız kök klasör (`/`) vardır; alt klasör,
//! bağlantı ve başka sürücü yoktur. Boyut ve sayı sınırlıdır.
//!
//! İşlevler WASI Preview 1 hata numaralarını döndürür.

use std::collections::BTreeMap;

pub const EBADF: i32 = 8;
const EEXIST: i32 = 20;
const EINVAL: i32 = 28;
const EMFILE: i32 = 33;
const ENOENT: i32 = 44;
const ENOSPC: i32 = 51;

/// Bütün dosyaların toplamı.
pub const TOPLAM_EN_COK: usize = 4 << 20;
const DOSYA_EN_COK: usize = 64;
const ACIK_EN_COK: usize = 32;
/// 0, 1, 2 standart akışlar; 3 kök klasör.
pub const KOK: i32 = 3;
const ILK: i32 = 4;

const OLUSTUR: i32 = 1;
const YENI_OLMALI: i32 = 4;
const SIFIRLA: i32 = 8;
const EKLE: i32 = 1;
const HAK_OKU: i64 = 1 << 1;
const HAK_YAZ: i64 = 1 << 6;

struct Acik {
    dosya: usize,
    konum: usize,
    oku: bool,
    yaz: bool,
    ekle: bool,
}

#[derive(Default)]
pub struct Dosyalar {
    adlar: BTreeMap<String, usize>,
    /// Silinen dosyanın içeriği, açık tanıtıcısı olabileceği için yerinde kalır.
    icerik: Vec<Vec<u8>>,
    acik: Vec<Option<Acik>>,
}

/// Kök altındaki tek parçalı ad. Alt klasör ve üst klasöre çıkış yoktur.
fn ad(yol: &[u8]) -> Result<String, i32> {
    let y = std::str::from_utf8(yol).map_err(|_| EINVAL)?;
    let y = y.trim_start_matches("./").trim_start_matches('/');
    if y.is_empty() || y == "." || y == ".." || y.contains(['/', '\\', '\0']) || y.len() > 255 {
        return Err(ENOENT);
    }
    Ok(y.into())
}

impl Dosyalar {
    fn toplam(&self) -> usize {
        self.icerik.iter().map(Vec::len).sum()
    }

    fn al(&mut self, fd: i32) -> Result<&mut Acik, i32> {
        usize::try_from(fd - ILK)
            .ok()
            .and_then(|i| self.acik.get_mut(i))
            .and_then(Option::as_mut)
            .ok_or(EBADF)
    }

    pub fn ac(&mut self, yol: &[u8], bayrak: i32, hak: i64, fd_bayrak: i32) -> Result<i32, i32> {
        let ad = ad(yol)?;
        let yaz = hak & HAK_YAZ != 0;
        let dosya = match self.adlar.get(&ad) {
            Some(_) if bayrak & OLUSTUR != 0 && bayrak & YENI_OLMALI != 0 => return Err(EEXIST),
            Some(&i) => i,
            None if bayrak & OLUSTUR == 0 => return Err(ENOENT),
            None if self.icerik.len() >= DOSYA_EN_COK => return Err(ENOSPC),
            None => {
                self.icerik.push(Vec::new());
                self.adlar.insert(ad, self.icerik.len() - 1);
                self.icerik.len() - 1
            }
        };
        if bayrak & SIFIRLA != 0 && yaz {
            self.icerik[dosya].clear();
        }
        let acik = Acik {
            dosya,
            konum: 0,
            oku: hak & HAK_OKU != 0,
            yaz,
            ekle: fd_bayrak & EKLE != 0,
        };
        let i = match self.acik.iter().position(Option::is_none) {
            Some(i) => i,
            None if self.acik.len() >= ACIK_EN_COK => return Err(EMFILE),
            None => {
                self.acik.push(None);
                self.acik.len() - 1
            }
        };
        self.acik[i] = Some(acik);
        Ok(ILK + i as i32)
    }

    pub fn kapat(&mut self, fd: i32) -> i32 {
        if self.al(fd).is_err() {
            return EBADF;
        }
        self.acik[(fd - ILK) as usize] = None;
        0
    }

    pub fn oku(&mut self, fd: i32, hedef: &mut [u8]) -> Result<usize, i32> {
        let a = self.al(fd)?;
        if !a.oku {
            return Err(EBADF);
        }
        let (d, k) = (a.dosya, a.konum);
        let veri = self.icerik[d].get(k..).unwrap_or(&[]);
        let n = veri.len().min(hedef.len());
        hedef[..n].copy_from_slice(&veri[..n]);
        self.al(fd)?.konum += n;
        Ok(n)
    }

    pub fn yaz(&mut self, fd: i32, kaynak: &[u8]) -> Result<(), i32> {
        let toplam = self.toplam();
        let a = self.al(fd)?;
        if !a.yaz {
            return Err(EBADF);
        }
        let (d, ekle) = (a.dosya, a.ekle);
        let konum = if ekle {
            self.icerik[d].len()
        } else {
            self.al(fd)?.konum
        };
        let son = konum.checked_add(kaynak.len()).ok_or(ENOSPC)?;
        let v = &mut self.icerik[d];
        if toplam + son.saturating_sub(v.len()) > TOPLAM_EN_COK {
            return Err(ENOSPC);
        }
        if v.len() < son {
            v.resize(son, 0);
        }
        v[konum..son].copy_from_slice(kaynak);
        self.al(fd)?.konum = son;
        Ok(())
    }

    /// `nereden`: 0 baştan, 1 bulunulan yerden, 2 sondan.
    pub fn konumla(&mut self, fd: i32, fark: i64, nereden: i32) -> Result<u64, i32> {
        let a = self.al(fd)?;
        let (d, k) = (a.dosya, a.konum);
        let taban = match nereden {
            0 => 0,
            1 => k,
            2 => self.icerik[d].len(),
            _ => return Err(EINVAL),
        };
        let yeni = (taban as i64).checked_add(fark).ok_or(EINVAL)?;
        // Sınırın ötesine konumlanıp yazma, `yaz` içindeki toplam sınırına takılır.
        let yeni = usize::try_from(yeni).map_err(|_| EINVAL)?;
        self.al(fd)?.konum = yeni;
        Ok(yeni as u64)
    }

    pub fn boyut(&mut self, fd: i32) -> Result<u64, i32> {
        let d = self.al(fd)?.dosya;
        Ok(self.icerik[d].len() as u64)
    }

    pub fn yol_boyutu(&self, yol: &[u8]) -> Result<u64, i32> {
        let i = *self.adlar.get(&ad(yol)?).ok_or(ENOENT)?;
        Ok(self.icerik[i].len() as u64)
    }

    pub fn sil(&mut self, yol: &[u8]) -> Result<(), i32> {
        let i = self.adlar.remove(&ad(yol)?).ok_or(ENOENT)?;
        if !self.acik.iter().flatten().any(|a| a.dosya == i) {
            self.icerik[i] = Vec::new();
        }
        Ok(())
    }

    pub fn tasi(&mut self, eski: &[u8], yeni: &[u8]) -> Result<(), i32> {
        let yeni = ad(yeni)?;
        let i = self.adlar.remove(&ad(eski)?).ok_or(ENOENT)?;
        self.adlar.insert(yeni, i);
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const YAZ: i64 = HAK_YAZ;
    const OKU: i64 = HAK_OKU;

    #[test]
    fn yazilan_okunur_ekleme_ve_sifirlama() {
        let mut d = Dosyalar::default();
        assert_eq!(d.ac(b"yok.txt", 0, OKU, 0), Err(ENOENT));
        let f = d
            .ac("ığş.txt".as_bytes(), OLUSTUR | SIFIRLA, YAZ, 0)
            .unwrap();
        d.yaz(f, b"abc").unwrap();
        let mut t = [0; 8];
        assert_eq!(d.oku(f, &mut t), Err(EBADF), "yalnız yazma için açıldı");
        assert_eq!(d.kapat(f), 0);
        assert_eq!(d.kapat(f), EBADF);
        let f = d.ac("./ığş.txt".as_bytes(), 0, YAZ, EKLE).unwrap();
        d.yaz(f, b"de").unwrap();
        d.kapat(f);
        let f = d.ac("/ığş.txt".as_bytes(), 0, OKU, 0).unwrap();
        assert_eq!(d.oku(f, &mut t), Ok(5));
        assert_eq!(&t[..5], b"abcde");
        assert_eq!(d.oku(f, &mut t), Ok(0));
        assert_eq!(d.konumla(f, -2, 2), Ok(3));
        assert_eq!(d.oku(f, &mut t), Ok(2));
        assert_eq!(d.konumla(f, -1, 0), Err(EINVAL));
        assert_eq!(d.yaz(f, b"x"), Err(EBADF));
    }

    #[test]
    fn klasor_disina_cikilamaz_ve_sinirlar_uygulanir() {
        let mut d = Dosyalar::default();
        for y in ["../a", "a/b", r"C:\a", "..", "", "a\0"] {
            assert!(d.ac(y.as_bytes(), OLUSTUR, YAZ, 0).is_err(), "{y}");
        }
        let f = d.ac(b"b", OLUSTUR, YAZ, 0).unwrap();
        d.yaz(f, &vec![1; TOPLAM_EN_COK]).unwrap();
        assert_eq!(d.yaz(f, b"1"), Err(ENOSPC));
        d.konumla(f, i64::MAX, 0).unwrap();
        assert_eq!(d.yaz(f, b"1"), Err(ENOSPC));
        for i in 1..DOSYA_EN_COK {
            let g = d.ac(format!("d{i}").as_bytes(), OLUSTUR, YAZ, 0).unwrap();
            d.kapat(g);
        }
        assert_eq!(d.ac(b"fazla", OLUSTUR, YAZ, 0), Err(ENOSPC));
        for _ in 1..ACIK_EN_COK {
            d.ac(b"b", 0, OKU, 0).unwrap();
        }
        assert_eq!(d.ac(b"b", 0, OKU, 0), Err(EMFILE));
    }

    #[test]
    fn silinen_ve_adi_degisen_dosya() {
        let mut d = Dosyalar::default();
        let f = d.ac(b"a", OLUSTUR, YAZ | OKU, 0).unwrap();
        d.yaz(f, b"123").unwrap();
        d.tasi(b"a", b"b").unwrap();
        assert_eq!(d.yol_boyutu(b"a"), Err(ENOENT));
        assert_eq!(d.yol_boyutu(b"b"), Ok(3));
        d.sil(b"b").unwrap();
        assert_eq!(d.boyut(f), Ok(3), "açık tanıtıcı içeriği görmeyi sürdürür");
        assert_eq!(d.sil(b"b"), Err(ENOENT));
    }
}
