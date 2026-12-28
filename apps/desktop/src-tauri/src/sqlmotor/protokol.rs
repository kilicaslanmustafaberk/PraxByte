//! MySQL istemci protokolünün bu uygulamaya yeten bölümü: oturum açma, metin sorgusu ve sonuç okuma.
//! Yalnız uygulamanın açtığı yerel sunucuyla (127.0.0.1) konuşur; TLS ve sıkıştırma yoktur.
//! Kaynak: MySQL Source Code Documentation, "Client/Server Protocol".

use crate::sqlortam::{Hata, Hucre, METIN_EN_COK, SATIR_EN_COK, SONUC_BOYUTU, Sonuc, hata};
use sha1_smol::Sha1;
use std::io::{ErrorKind, Read, Write};
use std::net::TcpStream;
use std::time::Duration;

const YETENEK: u32 = 0x1 | 0x4 | 0x8 | 0x200 | 0x2000 | 0x8000 | 0x2_0000 | 0x8_0000;
const DAHA_VAR: u16 = 0x8;
const ISLEM_ACIK: u16 = 0x1;
/// utf8mb4_0900_ai_ci
const KARAKTER: u8 = 255;

/// Sorgu sürerken her 100 ms'de çağrılır. Hata dönerse okuma bırakılır.
pub type Bekci<'a> = dyn FnMut() -> Result<(), Hata> + 'a;

pub struct Baglanti {
    s: TcpStream,
    sira: u8,
    tampon: Vec<u8>,
    pub kimlik: u32,
    pub surum: String,
    pub islem_acik: bool,
}
pub struct Yanit {
    pub sonuc: Option<Sonuc>,
    pub etkilenen: Option<u64>,
    pub daha: bool,
}

fn kopuk(e: impl std::fmt::Display) -> Hata {
    hata("oturum", format!("MySQL bağlantısı koptu: {e}"))
}
fn bozuk() -> Hata {
    kopuk("beklenmeyen paket")
}

/// Paketi baştan sona okuyan küçük imleç. Taşma yerine `None` verir.
struct Okur<'a>(&'a [u8]);
impl<'a> Okur<'a> {
    fn al(&mut self, n: usize) -> Option<&'a [u8]> {
        let (a, b) = self.0.split_at_checked(n)?;
        self.0 = b;
        Some(a)
    }
    fn sayi(&mut self, n: usize) -> Option<u64> {
        Some(
            self.al(n)?
                .iter()
                .rev()
                .fold(0, |t, b| (t << 8) | u64::from(*b)),
        )
    }
    /// Uzunluğu başında yazan tam sayı; 0xFB NULL demektir.
    fn uzun(&mut self) -> Option<Option<u64>> {
        Some(match self.sayi(1)? {
            0xfb => None,
            0xfc => Some(self.sayi(2)?),
            0xfd => Some(self.sayi(3)?),
            0xfe => Some(self.sayi(8)?),
            n => Some(n),
        })
    }
    fn metin(&mut self) -> Option<Option<&'a [u8]>> {
        match self.uzun()? {
            None => Some(None),
            Some(n) => Some(Some(self.al(usize::try_from(n).ok()?)?)),
        }
    }
    fn sifira_kadar(&mut self) -> Option<&'a [u8]> {
        let n = self.0.iter().position(|b| *b == 0)?;
        let a = self.al(n)?;
        self.al(1)?;
        Some(a)
    }
}

/// SHA1(parola) XOR SHA1(tuz + SHA1(SHA1(parola)))
fn karistir(parola: &str, tuz: &[u8]) -> [u8; 20] {
    let bir = Sha1::from(parola).digest().bytes();
    let iki = Sha1::from(bir).digest().bytes();
    let mut h = Sha1::new();
    h.update(tuz);
    h.update(&iki);
    let mut c = h.digest().bytes();
    for (a, b) in c.iter_mut().zip(bir) {
        *a ^= b;
    }
    c
}

fn sunucu_hatasi(p: &[u8]) -> Hata {
    let mut o = Okur(p.get(1..).unwrap_or_default());
    let no = o.sayi(2).unwrap_or(0);
    let k = o.0;
    let ileti = String::from_utf8_lossy(if k.first() == Some(&b'#') {
        k.get(6..).unwrap_or_default()
    } else {
        k
    });
    let mut h = hata("sql", format!("{no}: {ileti}"));
    h.satir = ileti
        .rsplit_once("at line ")
        .and_then(|(_, n)| n.trim().parse().ok());
    h
}

/// Sütun türü (protokol numarası) ve ikili bayrağı, ekrandaki hücre türüne çevrilir.
fn hucre(ham: Option<&[u8]>, tur: u8, ikili: bool) -> Hucre {
    let Some(b) = ham else {
        return Hucre {
            tur: "bos",
            deger: String::new(),
        };
    };
    if tur == 16 {
        // BIT alanı ham bayt gelir.
        let n = b.iter().fold(0u64, |t, x| (t << 8) | u64::from(*x));
        return Hucre {
            tur: "tam",
            deger: n.to_string(),
        };
    }
    if ikili && matches!(tur, 249..=254 | 15) {
        return Hucre {
            tur: "ikili",
            deger: b.iter().take(64).map(|x| format!("{x:02X}")).collect(),
        };
    }
    let mut m = String::from_utf8_lossy(b).into_owned();
    if m.chars().count() > METIN_EN_COK {
        m = m.chars().take(METIN_EN_COK).chain(['…']).collect();
    }
    Hucre {
        tur: match tur {
            1..=3 | 8 | 9 | 13 => "tam",
            0 | 4 | 5 | 246 => "ondalik",
            _ => "metin",
        },
        deger: m,
    }
}

fn sql_degeri(ham: Option<&[u8]>, tur: u8, ikili: bool) -> String {
    let Some(b) = ham else {
        return "NULL".into();
    };
    // 16: BIT, 249..254 ve 15: ikili metin, 255: geometri. JSON (245) ikili görünür ama metindir.
    if tur == 16 || tur == 255 || (ikili && matches!(tur, 249..=254 | 15)) {
        return if b.is_empty() {
            "''".into()
        } else {
            format!(
                "0x{}",
                b.iter().map(|x| format!("{x:02X}")).collect::<String>()
            )
        };
    }
    let m = String::from_utf8_lossy(b);
    if matches!(tur, 0..=5 | 8 | 9 | 13 | 246) {
        return m.into_owned();
    }
    let mut s = String::with_capacity(m.len() + 2);
    s.push('\'');
    for c in m.chars() {
        match c {
            '\'' => s.push_str("''"),
            '\\' => s.push_str("\\\\"),
            '\0' => s.push_str("\\0"),
            '\n' => s.push_str("\\n"),
            '\r' => s.push_str("\\r"),
            '\u{1a}' => s.push_str("\\Z"),
            c => s.push(c),
        }
    }
    s.push('\'');
    s
}

impl Baglanti {
    pub fn ac(port: u16, ad: &str, parola: &str, vt: &str) -> Result<Baglanti, Hata> {
        let s = TcpStream::connect_timeout(&([127, 0, 0, 1], port).into(), Duration::from_secs(2))
            .map_err(kopuk)?;
        s.set_nodelay(true).map_err(kopuk)?;
        s.set_read_timeout(Some(Duration::from_millis(100)))
            .map_err(kopuk)?;
        let mut b = Baglanti {
            s,
            sira: 0,
            tampon: Vec::new(),
            kimlik: 0,
            surum: String::new(),
            islem_acik: false,
        };
        let son = std::time::Instant::now() + Duration::from_secs(10);
        let mut bekci = || {
            if std::time::Instant::now() > son {
                return Err(kopuk("sunucu yanıt vermedi"));
            }
            Ok(())
        };
        let p = b.oku(&mut bekci)?;
        if p.first() == Some(&0xff) {
            return Err(sunucu_hatasi(&p));
        }
        let selam = || -> Option<(u32, String, Vec<u8>)> {
            let mut o = Okur(p.get(1..)?);
            let surum = String::from_utf8_lossy(o.sifira_kadar()?).into_owned();
            let kimlik = u32::try_from(o.sayi(4)?).ok()?;
            let mut tuz = o.al(8)?.to_vec();
            o.al(1 + 2 + 1 + 2 + 2 + 1 + 10)?;
            tuz.extend_from_slice(o.al(12)?);
            Some((kimlik, surum, tuz))
        };
        let (kimlik, surum, tuz) = selam().ok_or_else(bozuk)?;
        b.kimlik = kimlik;
        b.surum = surum;
        let mut y = Vec::new();
        y.extend_from_slice(&YETENEK.to_le_bytes());
        y.extend_from_slice(&(1u32 << 24).to_le_bytes());
        y.push(KARAKTER);
        y.extend_from_slice(&[0; 23]);
        y.extend_from_slice(ad.as_bytes());
        y.push(0);
        y.push(20);
        y.extend_from_slice(&karistir(parola, &tuz));
        y.extend_from_slice(vt.as_bytes());
        y.push(0);
        y.extend_from_slice(b"mysql_native_password\0");
        b.yaz(&y)?;
        let mut p = b.oku(&mut bekci)?;
        if p.first() == Some(&0xfe) {
            // Sunucu yöntem değiştirmek isterse yalnız aynı yöntem yeni tuzla kabul edilir.
            let mut o = Okur(&p[1..]);
            let yontem = o.sifira_kadar().ok_or_else(bozuk)?;
            if yontem != b"mysql_native_password" {
                return Err(kopuk("desteklenmeyen oturum açma yöntemi"));
            }
            let tuz = o.0.get(..20).ok_or_else(bozuk)?.to_vec();
            b.yaz(&karistir(parola, &tuz))?;
            p = b.oku(&mut bekci)?;
        }
        match p.first() {
            Some(0) => Ok(b),
            Some(0xff) => Err(sunucu_hatasi(&p)),
            _ => Err(bozuk()),
        }
    }

    fn yaz(&mut self, p: &[u8]) -> Result<(), Hata> {
        let mut t = Vec::with_capacity(p.len() + 4);
        t.extend_from_slice(&u32::try_from(p.len()).map_err(kopuk)?.to_le_bytes()[..3]);
        t.push(self.sira);
        t.extend_from_slice(p);
        self.sira = self.sira.wrapping_add(1);
        self.s.write_all(&t).map_err(kopuk)
    }
    fn doldur(&mut self, n: usize, bekci: &mut Bekci) -> Result<(), Hata> {
        let mut t = [0u8; 16384];
        while self.tampon.len() < n {
            match self.s.read(&mut t) {
                Ok(0) => return Err(kopuk("sunucu kapattı")),
                Ok(k) => self.tampon.extend_from_slice(&t[..k]),
                Err(e) if matches!(e.kind(), ErrorKind::WouldBlock | ErrorKind::TimedOut) => {
                    bekci()?;
                }
                Err(e) if e.kind() == ErrorKind::Interrupted => {}
                Err(e) => return Err(kopuk(e)),
            }
        }
        Ok(())
    }
    fn oku(&mut self, bekci: &mut Bekci) -> Result<Vec<u8>, Hata> {
        let mut p = Vec::new();
        loop {
            self.doldur(4, bekci)?;
            let n = usize::from(self.tampon[0])
                | usize::from(self.tampon[1]) << 8
                | usize::from(self.tampon[2]) << 16;
            self.sira = self.tampon[3].wrapping_add(1);
            self.doldur(4 + n, bekci)?;
            p.extend_from_slice(&self.tampon[4..4 + n]);
            self.tampon.drain(..4 + n);
            if n < 0xff_ffff {
                return Ok(p);
            }
        }
    }

    pub fn gonder(&mut self, sql: &str) -> Result<(), Hata> {
        self.sira = 0;
        let mut p = vec![3];
        p.extend_from_slice(sql.as_bytes());
        self.yaz(&p)
    }
    fn durum(&mut self, d: u16) -> bool {
        self.islem_acik = d & ISLEM_ACIK != 0;
        d & DAHA_VAR != 0
    }
    /// Bir ifadenin sıradaki yanıtı. `daha` doğruysa (saklı yordam) yeniden çağrılır.
    pub fn yanit(&mut self, bekci: &mut Bekci) -> Result<Yanit, Hata> {
        let p = self.oku(bekci)?;
        match p.first().copied() {
            Some(0xff) => Err(sunucu_hatasi(&p)),
            Some(0) => {
                let mut o = Okur(&p[1..]);
                let n = o.uzun().flatten().ok_or_else(bozuk)?;
                o.uzun().ok_or_else(bozuk)?;
                let d = u16::try_from(o.sayi(2).ok_or_else(bozuk)?).map_err(kopuk)?;
                Ok(Yanit {
                    sonuc: None,
                    etkilenen: Some(n),
                    daha: self.durum(d),
                })
            }
            // Sunucu bilgisayardan dosya istiyor: bu istemci dosya vermez.
            Some(0xfb) | None => Err(bozuk()),
            Some(_) => self.tablo(&p, bekci),
        }
    }
    fn sutunlar(
        &mut self,
        ilk: &[u8],
        bekci: &mut Bekci,
    ) -> Result<(Vec<String>, Vec<(u8, bool)>), Hata> {
        let n = Okur(ilk).uzun().flatten().ok_or_else(bozuk)?;
        let mut adlar = Vec::new();
        let mut turler = Vec::new();
        for _ in 0..n {
            let p = self.oku(bekci)?;
            let sutun = || -> Option<(String, u8, bool)> {
                let mut o = Okur(&p);
                for _ in 0..4 {
                    o.metin()?;
                }
                let ad = String::from_utf8_lossy(o.metin()??).into_owned();
                o.metin()?;
                o.uzun()?;
                let kume = o.sayi(2)?;
                o.sayi(4)?;
                Some((ad, u8::try_from(o.sayi(1)?).ok()?, kume == 63))
            };
            let (ad, tur, ikili) = sutun().ok_or_else(bozuk)?;
            adlar.push(ad);
            turler.push((tur, ikili));
        }
        self.oku(bekci)?; // sütunların bitişi
        Ok((adlar, turler))
    }
    fn tablo(&mut self, ilk: &[u8], bekci: &mut Bekci) -> Result<Yanit, Hata> {
        let (adlar, turler) = self.sutunlar(ilk, bekci)?;
        let mut s = Sonuc {
            sutunlar: adlar,
            satirlar: Vec::new(),
            toplam: 0,
        };
        let mut boyut = 0;
        loop {
            let p = self.oku(bekci)?;
            match p.first() {
                Some(0xff) => return Err(sunucu_hatasi(&p)),
                Some(0xfe) if p.len() < 9 => {
                    let mut o = Okur(&p[1..]);
                    o.sayi(2);
                    let d = u16::try_from(o.sayi(2).unwrap_or(0)).map_err(kopuk)?;
                    return Ok(Yanit {
                        sonuc: Some(s),
                        etkilenen: None,
                        daha: self.durum(d),
                    });
                }
                _ => {}
            }
            s.toplam += 1;
            if s.satirlar.len() >= SATIR_EN_COK || boyut > SONUC_BOYUTU {
                continue;
            }
            let mut o = Okur(&p);
            let mut satir = Vec::with_capacity(turler.len());
            for (tur, ikili) in &turler {
                let h = hucre(o.metin().ok_or_else(bozuk)?, *tur, *ikili);
                boyut += h.deger.len();
                satir.push(h);
            }
            s.satirlar.push(satir);
        }
    }
    /// Bütün satırları kısaltmadan okur (yedek için). `None` NULL demektir.
    fn ham(
        &mut self,
        sql: &str,
        al: &mut dyn FnMut(&[Option<&[u8]>], &[(u8, bool)]) -> Result<(), Hata>,
    ) -> Result<(), Hata> {
        let mut son = std::time::Instant::now();
        let mut bekci = || {
            if son.elapsed() > Duration::from_secs(20) {
                return Err(kopuk("sunucu yanıt vermedi"));
            }
            Ok(())
        };
        self.gonder(sql)?;
        let p = self.oku(&mut bekci)?;
        match p.first() {
            Some(0xff) => return Err(sunucu_hatasi(&p)),
            Some(0 | 0xfb) | None => return Err(bozuk()),
            _ => {}
        }
        let (_, turler) = self.sutunlar(&p, &mut bekci)?;
        loop {
            son = std::time::Instant::now();
            let p = self.oku(&mut || {
                if son.elapsed() > Duration::from_secs(20) {
                    return Err(kopuk("sunucu yanıt vermedi"));
                }
                Ok(())
            })?;
            match p.first() {
                Some(0xff) => return Err(sunucu_hatasi(&p)),
                Some(0xfe) if p.len() < 9 => return Ok(()),
                _ => {}
            }
            let mut o = Okur(&p);
            let satir = turler
                .iter()
                .map(|_| o.metin())
                .collect::<Option<Vec<_>>>()
                .ok_or_else(bozuk)?;
            al(&satir, &turler)?;
        }
    }
    /// Uygulamanın kendi kısa sorguları için metin satırları.
    pub fn liste(&mut self, sql: &str) -> Result<Vec<Vec<Option<String>>>, Hata> {
        let mut l = Vec::new();
        self.ham(sql, &mut |s, _| {
            l.push(
                s.iter()
                    .map(|h| h.map(|b| String::from_utf8_lossy(b).into_owned()))
                    .collect(),
            );
            Ok(())
        })?;
        Ok(l)
    }
    /// Satırları INSERT içine yazılabilecek SQL değerleri olarak verir.
    pub fn satirlar(
        &mut self,
        sql: &str,
        al: &mut dyn FnMut(Vec<String>) -> Result<(), Hata>,
    ) -> Result<(), Hata> {
        self.ham(sql, &mut |s, t| {
            al(s.iter()
                .zip(t)
                .map(|(h, (tur, ikili))| sql_degeri(*h, *tur, *ikili))
                .collect())
        })
    }
    /// Sonucu önemsenmeyen kısa komut.
    pub fn komut(&mut self, sql: &str) -> Result<(), Hata> {
        let son = std::time::Instant::now() + Duration::from_secs(20);
        self.gonder(sql)?;
        while self
            .yanit(&mut || {
                if std::time::Instant::now() > son {
                    return Err(kopuk("komut bitmedi"));
                }
                Ok(())
            })?
            .daha
        {}
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hata_paketinden_satir_ve_numara() {
        let mut p = vec![0xff];
        p.extend_from_slice(&1064u16.to_le_bytes());
        p.extend_from_slice(b"#42000You have an error near 'FORM' at line 3");
        let h = sunucu_hatasi(&p);
        assert_eq!(h.satir, Some(3));
        assert!(h.ileti.starts_with("1064: You have"));
        assert!(sunucu_hatasi(&[0xff]).ileti.starts_with("0:"));
    }
    #[test]
    fn eksik_paket_tasmaz() {
        assert!(Okur(&[0xfc, 1]).uzun().is_none());
        assert!(Okur(&[9, b'a']).metin().is_none());
        assert_eq!(Okur(&[0xfb]).metin(), Some(None));
        assert_eq!(hucre(Some(&[1, 0]), 16, true).deger, "256");
    }
}
