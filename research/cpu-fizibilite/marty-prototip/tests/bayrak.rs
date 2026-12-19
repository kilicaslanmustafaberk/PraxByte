//! 0.6C.14F.2: bayrak etkisi modelinin (`src/bayrak.rs`) gerçek donanım verisiyle karşılaştırılması.
//!
//! SingleStepTests 8086 v2 (Intel P80C86A-2 üzerinde kaydedilmiş) her sınamanın son durumunda
//! bayrak maskesi taşır: maskede 0 olan bayrak sınamanın yazarınca tanımsız sayılmıştır.
//! Denetimler (MartyPC kullanılmaz, yalnız donanım kaydı):
//! 1. Donanım verisinde tanımsız işaretli her bayrak modelde de tanımsız olmalı.
//! 2. Modelin "değişmeyen" dediği bayrak, donanımda başlangıç değeriyle aynı kalmalı.
//! 3. Modelin "belirlenen" dediği bayrak donanım verisinde karşılaştırılan (tanımlı) olmalı.
//!
//! Modelin donanım verisinden daha temkinli olduğu (tanımsız dediği ama verinin karşılaştırdığı)
//! durumlar hata sayılmaz, ayrıca sayılır.
//! Önce: powershell -File sst\indir.ps1. Dosyalar yoksa sınama açıkça "ATLANDI" der.

#[path = "sst/moo.rs"]
#[allow(dead_code)]
mod moo;

use marty_prototip::bayrak::{self, etki, Once, DOKUZ};
use std::collections::BTreeMap;
use std::path::Path;

#[test]
fn bayrak_modeli_donanim_verisiyle() {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("ext/sst/core");
    if !dir.exists() {
        println!("ATLANDI: ext/sst/core yok (sst\\indir.ps1 çalıştırın)");
        return;
    }
    let mut dosyalar: Vec<_> = std::fs::read_dir(&dir).unwrap().flatten().map(|e| e.path()).collect();
    dosyalar.sort();
    let (mut toplam, mut kesmeli) = (0usize, 0usize);
    let mut hata: BTreeMap<String, (usize, String)> = BTreeMap::new();
    let mut temkin: BTreeMap<String, (usize, u16)> = BTreeMap::new();
    for yol in &dosyalar {
        let ad = yol.file_name().unwrap().to_string_lossy().replace(".MOO.gz", "");
        let moo = moo::read_moo_gz(yol);
        for t in &moo.tests {
            toplam += 1;
            let ilk = |k: usize| t.init.regs[k].unwrap_or(0);
            let son = |k: usize| t.fina.regs[k].or(t.init.regs[k]).unwrap_or(0);
            let (f0, f1) = (ilk(13), son(13));
            let maske = t.fina.mask[13].or(moo.file_mask[13]).unwrap_or(0xFFFF);
            let mut e = etki(&t.bytes, Once { flags: f0, cx: ilk(2) });
            // Kesmeye geçiş (bölme hatası, INT, INTO): SP 6 azalır ve CS değişir/IP vektöre gider.
            if son(8) == ilk(8).wrapping_sub(6) && (son(4) != ilk(4) || t.fina.regs[12].is_some()) {
                let ivt_hedef = |v: u32| {
                    let b = |a: u32| t.init.ram.iter().find(|r| r.0 == a).map(|r| r.1 as u16);
                    match (b(v * 4), b(v * 4 + 1), b(v * 4 + 2), b(v * 4 + 3)) {
                        (Some(a), Some(c), Some(d), Some(g)) => Some((a | c << 8, d | g << 8)),
                        _ => None,
                    }
                };
                let hedef = (son(12), son(4));
                if [0u32, 1, 3, 4].iter().any(|&v| ivt_hedef(v) == Some(hedef))
                    || matches!(t.bytes.iter().find(|b| !matches!(b, 0x26 | 0x2E | 0x36 | 0x3E | 0xF0 | 0xF2 | 0xF3)), Some(0xCC..=0xCE))
                {
                    e = e.kesme_ile();
                    kesmeli += 1;
                }
            }
            let donanim_tanimsiz = DOKUZ & !maske;
            let mut sorun = Vec::new();
            if donanim_tanimsiz & !e.tanimsiz != 0 {
                sorun.push(format!("donanımda tanımsız, modelde değil: {:?}", bayrak::adlar(donanim_tanimsiz & !e.tanimsiz)));
            }
            let deg = e.degismeyen() & maske;
            if (f0 ^ f1) & deg != 0 {
                sorun.push(format!("modelde değişmeyen, donanımda değişti: {:?}", bayrak::adlar((f0 ^ f1) & deg)));
            }
            if e.belirlenen & !maske & DOKUZ != 0 {
                sorun.push(format!("modelde belirlenen, donanımda tanımsız: {:?}", bayrak::adlar(e.belirlenen & !maske)));
            }
            if !sorun.is_empty() {
                let h = hata.entry(ad.clone()).or_insert((0, String::new()));
                if h.0 == 0 {
                    h.1 = format!("#{} {} {:02X?} f0={f0:04X} f1={f1:04X} maske={maske:04X}: {}", t.index, t.name, t.bytes, sorun.join("; "));
                }
                h.0 += 1;
            }
            let fazla = e.tanimsiz & maske & DOKUZ;
            if fazla != 0 {
                let x = temkin.entry(ad.clone()).or_insert((0, 0));
                x.0 += 1;
                x.1 |= fazla;
            }
        }
    }
    println!("bayrak modeli: {} dosya, {toplam} sınama, kesmeye geçen {kesmeli}", dosyalar.len());
    for (ad, (n, m)) in &temkin {
        println!("  temkinli {ad}: {n} sınamada {:?} modelde tanımsız, veride karşılaştırılıyor", bayrak::adlar(*m));
    }
    for (ad, (n, ornek)) in &hata {
        println!("  UYUŞMAZLIK {ad}: {n} sınama, örnek {ornek}");
    }
    assert!(hata.is_empty(), "{} dosyada uyuşmazlık", hata.len());
}

#[test]
fn bayrak_modeli_ornekleri() {
    use marty_prototip::flag::*;
    let o = Once { flags: 0, cx: 0 };
    // ADD: altısı belirlenir.
    assert_eq!(etki(&[0x01, 0xD8], o), bayrak::Etki { belirlenen: ARITH, tanimsiz: 0 });
    // AND: CF ve OF temizlenir, AF tanımsız.
    let e = etki(&[0x21, 0xD8], o);
    assert_eq!((e.belirlenen & (CF | OF), e.tanimsiz), (CF | OF, AF));
    // INC: CF değişmez.
    assert_eq!(etki(&[0x40], o).degismeyen() & CF, CF);
    // SHL AX,1: OF belirlenir; SHL AX,CL (CL=3): OF tanımsız; CL=0: hiçbir bayrak değişmez.
    assert_eq!(etki(&[0xD1, 0xE0], o).tanimsiz & OF, 0);
    assert_eq!(etki(&[0xD3, 0xE0], Once { flags: 0, cx: 3 }).tanimsiz & OF, OF);
    assert_eq!(etki(&[0xD3, 0xE0], Once { flags: 0, cx: 0 }), bayrak::Etki::default());
    // SHR AL,CL (CL=8): CF tanımsız.
    assert_eq!(etki(&[0xD2, 0xE8], Once { flags: 0, cx: 8 }).tanimsiz & CF, CF);
    // MUL: CF, OF belirlenir; SF, ZF, AF, PF tanımsız. DIV: altısı tanımsız.
    assert_eq!(etki(&[0xF7, 0xE3], o), bayrak::Etki { belirlenen: CF | OF, tanimsiz: bayrak::SZP | AF });
    assert_eq!(etki(&[0xF6, 0xF3], o), bayrak::Etki { belirlenen: 0, tanimsiz: ARITH });
    // REPE CMPSB, CX = 0: yürümez.
    assert_eq!(etki(&[0xF3, 0xA6], o), bayrak::Etki::default());
    // Segment öneki atlanır.
    assert_eq!(etki(&[0x26, 0x01, 0x07], o).belirlenen, ARITH);
    // INTO: OF = 0 iken etkisiz, OF = 1 iken TF ve IF temizlenir.
    assert_eq!(etki(&[0xCE], o), bayrak::Etki::default());
    assert_eq!(etki(&[0xCE], Once { flags: OF, cx: 0 }).belirlenen, TF | IF);
    // CLD/STD, CLI/STI, POPF.
    assert_eq!(etki(&[0xFC], o).belirlenen, bayrak::DF);
    assert_eq!(etki(&[0xFB], o).belirlenen, IF);
    assert_eq!(etki(&[0x9D], o).belirlenen, DOKUZ);
    // MOV ve NOT bayrak değiştirmez.
    assert_eq!(etki(&[0x89, 0xD8], o), bayrak::Etki::default());
    assert_eq!(etki(&[0xF7, 0xD0], o), bayrak::Etki::default());
}
