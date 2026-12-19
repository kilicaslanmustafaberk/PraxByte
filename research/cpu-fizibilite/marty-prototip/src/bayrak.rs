//! 0.6C.14F.2: 8086 komutlarının bayrak etkisi modeli.
//!
//! Her komut için dokuz bayrağın (CF, PF, AF, ZF, SF, TF, IF, DF, OF) üç sınıftan birinde
//! olduğu söylenir:
//! - **belirlenen**: komut bayrağa tanımlı bir değer yazar (sonuca göre ya da sabit 0/1),
//! - **tanımsız**: Intel belgesine göre komuttan sonra değer tanımsızdır,
//! - **değişmeyen**: geri kalan bayraklar komuttan etkilenmez.
//!
//! Kaynaklar: Intel 8086 Family User's Manual (9800722-03), Tablo 2-21 ve komut açıklamaları;
//! Intel 64 and IA-32 Architectures Software Developer's Manual, Cilt 2, her komutun
//! "Flags Affected" bölümü (8086'da bulunan komutlar için). Belgenin tanımsız dediği bayrakta
//! MartyPC'nin (ya da gerçek işlemcinin) ürettiği değer öğrenciye kesin doğru olarak sunulmaz.
//!
//! Model komut yürütülmeden önceki durumla hesaplanır (kaydırma sayısı CL, REP için CX, INTO
//! için OF). Kesmeye geçiş (INT, bölme hatası, tek adım) TF ve IF'yi temizler; bölme hatası ve
//! tek adım tuzağı komutun kendisinden ayrı bir olaydır ve laboratuvar katmanı tarafından eklenir.
//!
//! Bilinçli sınırlar:
//! - POPF, IRET ve SAHF yüklenen değerleri belirlenmiş sayar. Önceden PUSHF ile yığına konmuş
//!   tanımsız bir bayrak değerinin bellekteki izi sürülmez.
//! - Belgelenmemiş 8086 komutları (ör. D0–D3 /6 "SETMO") için aritmetik bayrakların hepsi
//!   tanımsız sayılır (temkinli).

use crate::flag;

pub const DF: u16 = 1 << 10;
/// Altı aritmetik bayrak.
pub const ARITH: u16 = flag::ARITH;
/// SF, ZF, PF.
pub const SZP: u16 = flag::SF | flag::ZF | flag::PF;
/// Modeldeki dokuz bayrak.
pub const DOKUZ: u16 = ARITH | flag::TF | flag::IF | DF;

/// Bir komutun bayrak etkisi (bit maskeleri, FLAGS düzeninde).
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Etki {
    pub belirlenen: u16,
    pub tanimsiz: u16,
}

impl Etki {
    const YOK: Etki = Etki { belirlenen: 0, tanimsiz: 0 };

    fn b(belirlenen: u16) -> Etki {
        Etki { belirlenen, tanimsiz: 0 }
    }

    fn bt(belirlenen: u16, tanimsiz: u16) -> Etki {
        Etki { belirlenen, tanimsiz }
    }

    /// Komutun dokunmadığı bayraklar.
    pub fn degismeyen(&self) -> u16 {
        DOKUZ & !(self.belirlenen | self.tanimsiz)
    }

    /// Kesmeye geçişin etkisini ekler (TF ve IF temizlenir).
    pub fn kesme_ile(mut self) -> Etki {
        self.belirlenen |= flag::TF | flag::IF;
        self.tanimsiz &= !(flag::TF | flag::IF);
        self
    }
}

/// Komut yürütülmeden önceki işlemci durumundan gerekenler.
#[derive(Clone, Copy, Debug, Default)]
pub struct Once {
    pub flags: u16,
    pub cx: u16,
}

fn on_ek(b: u8) -> bool {
    matches!(b, 0x26 | 0x2E | 0x36 | 0x3E | 0xF0 | 0xF1 | 0xF2 | 0xF3)
}

/// ADD, OR, ADC, SBB, AND, SUB, XOR, CMP (sırayla 0..7).
fn alu(islem: u8) -> Etki {
    match islem {
        1 | 4 | 6 => Etki::bt(flag::CF | flag::OF | SZP, flag::AF),
        _ => Etki::b(ARITH),
    }
}

/// D0–D3 grubu. `n` kaydırma sayısı, `genislik` 8 ya da 16.
fn kaydir(islem: u8, n: u16, genislik: u16) -> Etki {
    if n == 0 {
        return Etki::YOK; // 8086: sayı 0 iken bayraklar değişmez
    }
    let of = if n == 1 { (flag::OF, 0) } else { (0, flag::OF) };
    match islem {
        // ROL, ROR, RCL, RCR: yalnız CF ve OF.
        0..=3 => Etki::bt(flag::CF | of.0, of.1),
        // SHL/SAL, SHR: sayı genişliğe eşit ya da büyükse CF tanımsız (Intel SDM).
        4 | 5 => {
            let cf = if n >= genislik { (0, flag::CF) } else { (flag::CF, 0) };
            Etki::bt(SZP | cf.0 | of.0, flag::AF | cf.1 | of.1)
        }
        // SAR
        7 => Etki::bt(SZP | flag::CF | of.0, flag::AF | of.1),
        // 6: belgelenmemiş (SETMO); temkinli.
        _ => Etki::bt(0, ARITH),
    }
}

/// `kod`: CS:IP'deki baytlar (önekler dahil; en az 2, tercihen 8 bayt).
pub fn etki(kod: &[u8], o: Once) -> Etki {
    let mut i = 0;
    let mut rep = false;
    while i < kod.len() && on_ek(kod[i]) {
        rep |= matches!(kod[i], 0xF2 | 0xF3);
        i += 1;
    }
    let Some(&op) = kod.get(i) else {
        return Etki::YOK;
    };
    let reg = kod.get(i + 1).map(|m| (m >> 3) & 7).unwrap_or(0);
    let cl = o.cx & 0xFF;
    match op {
        0x00..=0x3F if op & 7 <= 5 => alu(op >> 3),
        0x27 | 0x2F => Etki::bt(flag::CF | flag::AF | SZP, flag::OF), // DAA, DAS
        0x37 | 0x3F => Etki::bt(flag::AF | flag::CF, flag::OF | SZP), // AAA, AAS
        0x40..=0x4F => Etki::b(flag::OF | SZP | flag::AF),           // INC, DEC: CF değişmez
        0x80..=0x83 => alu(reg),
        0x84 | 0x85 | 0xA8 | 0xA9 => alu(4), // TEST: AND gibi
        0x9D | 0xCF => Etki::b(DOKUZ),       // POPF, IRET
        0x9E => Etki::b(flag::SF | flag::ZF | flag::AF | flag::PF | flag::CF), // SAHF
        // CMPS, SCAS: REP ile CX = 0 ise komut hiç yürümez.
        0xA6 | 0xA7 | 0xAE | 0xAF => {
            if rep && o.cx == 0 {
                Etki::YOK
            } else {
                Etki::b(ARITH)
            }
        }
        0xCC | 0xCD => Etki::YOK.kesme_ile(), // INT 3, INT n
        0xCE => {
            if o.flags & flag::OF != 0 {
                Etki::YOK.kesme_ile()
            } else {
                Etki::YOK
            }
        }
        0xD0 => kaydir(reg, 1, 8),
        0xD1 => kaydir(reg, 1, 16),
        0xD2 => kaydir(reg, cl, 8),
        0xD3 => kaydir(reg, cl, 16),
        0xD4 | 0xD5 => Etki::bt(SZP, flag::OF | flag::AF | flag::CF), // AAM, AAD
        0xF5 | 0xF8 | 0xF9 => Etki::b(flag::CF),                       // CMC, CLC, STC
        0xFA | 0xFB => Etki::b(flag::IF),                              // CLI, STI
        0xFC | 0xFD => Etki::b(DF),                                    // CLD, STD
        0xF6 | 0xF7 => match reg {
            0 | 1 => alu(4),                                  // TEST (/1 belgelenmemiş eşi)
            2 => Etki::YOK,                                   // NOT
            3 => Etki::b(ARITH),                              // NEG
            4 | 5 => Etki::bt(flag::CF | flag::OF, SZP | flag::AF), // MUL, IMUL
            _ => Etki::bt(0, ARITH),                          // DIV, IDIV
        },
        0xFE | 0xFF if reg <= 1 => Etki::b(flag::OF | SZP | flag::AF), // INC, DEC
        _ => Etki::YOK,
    }
}

/// Bayrak adları (FLAGS bit sırasıyla) ve maskeyi ada çevirme.
pub const ADLAR: [(&str, u16); 9] = [
    ("CF", flag::CF),
    ("PF", flag::PF),
    ("AF", flag::AF),
    ("ZF", flag::ZF),
    ("SF", flag::SF),
    ("TF", flag::TF),
    ("IF", flag::IF),
    ("DF", DF),
    ("OF", flag::OF),
];

pub fn adlar(maske: u16) -> Vec<&'static str> {
    ADLAR.iter().filter(|(_, m)| maske & m != 0).map(|(a, _)| *a).collect()
}
