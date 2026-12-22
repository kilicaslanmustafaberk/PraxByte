//! Derleyici ve bağlayıcı tanılarının ayrıştırılması.
//!
//! clang biçimi: `main.cpp:SATIR:SÜTUN: error: ileti [-Wuyari-adi]`. Sütun, satırın UTF-8
//! baytlarına göre 1 tabanlıdır; editör (JavaScript) UTF-16 birimiyle çalıştığı için kaynak
//! satırıyla UTF-16 sütununa çevrilir (Türkçe harf 2 bayt, 1 UTF-16 birimi).
//! Bağlayıcı biçimi: `ld.lld: error: ileti` ya da `wasm-ld: error: ileti` (konum yok).
//! `praxbyte:` ön eki, bağlamadan sonra uygulamanın kendi yaptığı denetimin iletisidir.

/// Tanının türü.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Tur {
    Hata,
    Uyari,
    Not,
}

impl Tur {
    pub fn ad(self) -> &'static str {
        match self {
            Tur::Hata => "hata",
            Tur::Uyari => "uyari",
            Tur::Not => "not",
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Tani {
    pub tur: Tur,
    /// 1 tabanlı satır; bağlayıcı tanısında None.
    pub satir: Option<u32>,
    /// 1 tabanlı, UTF-8 bayt sütunu (derleyicinin verdiği).
    pub sutun_bayt: Option<u32>,
    /// 1 tabanlı, UTF-16 birimi sütunu (editör için).
    pub sutun: Option<u32>,
    /// Özgün İngilizce ileti (uyarı adı ayrılmış).
    pub ileti: String,
    /// Uyarı adı (ör. `-Wsign-compare`); Türkçe açıklama tablosunun anahtarı.
    pub secenek: Option<String>,
    /// `derleyici` ya da `baglayici`.
    pub kaynak: &'static str,
}

fn tur_coz(s: &str) -> Option<(Tur, &str)> {
    for (on, t) in [
        ("fatal error:", Tur::Hata),
        ("error:", Tur::Hata),
        ("warning:", Tur::Uyari),
        ("note:", Tur::Not),
    ] {
        if let Some(r) = s.strip_prefix(on) {
            return Some((t, r.trim()));
        }
    }
    None
}

fn secenek_ayir(ileti: &str) -> (String, Option<String>) {
    if let Some(bas) = ileti.rfind(" [-W") {
        if ileti.ends_with(']') {
            let s = &ileti[bas + 2..ileti.len() - 1];
            let s = s.split(',').next().unwrap_or(s);
            return (ileti[..bas].to_string(), Some(s.to_string()));
        }
    }
    (ileti.to_string(), None)
}

/// UTF-8 bayt sütununu (1 tabanlı) aynı satırdaki UTF-16 sütununa (1 tabanlı) çevirir.
/// Satır yoksa ya da sütun satır dışındaysa bayt sütunu korunur.
pub fn utf16_sutun(kaynak: &str, satir: u32, sutun_bayt: u32) -> u32 {
    let Some(l) = kaynak.split('\n').nth(satir.saturating_sub(1) as usize) else {
        return sutun_bayt;
    };
    let hedef = sutun_bayt.saturating_sub(1) as usize;
    if hedef > l.len() {
        return sutun_bayt;
    }
    let mut birim = 0u32;
    for (i, ch) in l.char_indices() {
        if i >= hedef {
            break;
        }
        birim += ch.len_utf16() as u32;
    }
    birim + 1
}

/// Tanı metnini ayrıştırır. `kaynak` UTF-16 sütunu için öğrencinin kodudur.
pub fn ayristir(tani: &str, kaynak: &str) -> Vec<Tani> {
    let mut v = Vec::new();
    for l in tani.lines() {
        let l = l.trim_end_matches('\r');
        if let Some(r) = l.strip_prefix("main.cpp:") {
            let mut it = r.splitn(3, ':');
            let (Some(a), Some(b), Some(c)) = (it.next(), it.next(), it.next()) else {
                continue;
            };
            let (Ok(satir), Ok(sutun)) = (a.parse::<u32>(), b.parse::<u32>()) else {
                continue;
            };
            let Some((tur, ileti)) = tur_coz(c.trim_start()) else {
                continue;
            };
            let (ileti, secenek) = secenek_ayir(ileti);
            v.push(Tani {
                tur,
                satir: Some(satir),
                sutun_bayt: Some(sutun),
                sutun: Some(utf16_sutun(kaynak, satir, sutun)),
                ileti,
                secenek,
                kaynak: "derleyici",
            });
        } else if let Some(r) = ["ld.lld: ", "wasm-ld: ", "praxbyte: "]
            .iter()
            .find_map(|on| l.strip_prefix(on))
        {
            if let Some((tur, ileti)) = tur_coz(r) {
                v.push(Tani {
                    tur,
                    satir: None,
                    sutun_bayt: None,
                    sutun: None,
                    ileti: ileti.to_string(),
                    secenek: None,
                    kaynak: "baglayici",
                });
            }
        }
    }
    v
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn derleyici_hatasi_konumla_ayrisir() {
        let t = "main.cpp:4:18: error: use of undeclared identifier 'missing_name'\n1 error generated.\n";
        let v = ayristir(t, "a\nb\nc\nint main() { return missing_name; }\n");
        assert_eq!(v.len(), 1);
        assert_eq!(v[0].tur, Tur::Hata);
        assert_eq!(
            (v[0].satir, v[0].sutun_bayt, v[0].sutun),
            (Some(4), Some(18), Some(18))
        );
        assert_eq!(v[0].ileti, "use of undeclared identifier 'missing_name'");
        assert_eq!(v[0].secenek, None);
    }

    #[test]
    fn uyari_adi_ayrilir() {
        let t = "main.cpp:3:9: warning: comparison of integers of different signs: 'int' and 'size_t' [-Wsign-compare]";
        let v = ayristir(t, "");
        assert_eq!(v[0].tur, Tur::Uyari);
        assert_eq!(v[0].secenek.as_deref(), Some("-Wsign-compare"));
        assert!(!v[0].ileti.contains('['));
    }

    #[test]
    fn turkce_harfte_utf16_sutunu_bayttan_kucuktur() {
        // "ğüş" 6 bayt, 3 UTF-16 birimi; 'x' baytta 7., UTF-16'da 4. sütun.
        let k = "ğüşx";
        assert_eq!(utf16_sutun(k, 1, 7), 4);
        // Dört baytlık karakter (😀) 2 UTF-16 birimidir.
        assert_eq!(utf16_sutun("😀x", 1, 5), 3);
        // Sekme tek bayt, tek birim.
        assert_eq!(utf16_sutun("\tx", 1, 2), 2);
        // Satır yoksa bayt sütunu korunur.
        assert_eq!(utf16_sutun("a", 9, 5), 5);
    }

    #[test]
    fn bagla_hatasi_konumsuzdur() {
        let v = ayristir("ld.lld: error: undefined symbol: foo()\n", "");
        assert_eq!(v.len(), 1);
        assert_eq!(v[0].kaynak, "baglayici");
        // Öğrenci kodunun bağlayıcısı ayrı ön ek kullanır.
        let v = ayristir("wasm-ld: error: main.o: undefined symbol: kare(int)\r\n", "");
        assert_eq!(v[0].ileti, "main.o: undefined symbol: kare(int)");
        assert_eq!((v[0].kaynak, v[0].satir), ("baglayici", None));
        assert_eq!(v[0].satir, None);
    }

    #[test]
    fn crlf_ve_not_satirlari() {
        let v = ayristir(
            "main.cpp:1:1: note: candidate\r\nmain.cpp:2:1: fatal error: 'yok.h' file not found\r\n",
            "",
        );
        assert_eq!(v[0].tur, Tur::Not);
        assert_eq!(v[1].tur, Tur::Hata);
        assert_eq!(v[1].ileti, "'yok.h' file not found");
    }
}
