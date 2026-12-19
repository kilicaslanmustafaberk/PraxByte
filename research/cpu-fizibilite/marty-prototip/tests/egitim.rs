//! 0.6C.14D.2 eğitim modeli (sim8086) ile NASM + MartyPC karşılaştırması.
//!
//! Girdi: `node nasm/egitim.mts > ext/egitim.txt` (sim8086 sonuçları). Çıktı:
//! `ext/egitim-sonuc.txt` (kayıt başına sınıf ve farklar) ve özet. Uzun sürer:
//! `cargo test --release --test egitim -- --ignored --nocapture`
//!
//! Ortak varsayımlar (sim8086'nınkiler, MartyPC'de aynen kurulur):
//! - Bütün kesim yazmaçları 0; SP = FFFEh; belirtilmeyen yazmaç ve bayraklar 0.
//! - Veri satırları (DB, DW, RESB, RESW, TIMES) sırasıyla DS:0200h'ten yerleşir. Kod ayrı
//!   tutulur: MartyPC'de 0000:1000h'e yüklenir; veri etiketleri koda EQU olarak verilir.
//! - Program son satırdan çıkınca, HLT'de ya da yığın boşken (SP = FFFEh) RET'te biter.
//! - Port girdileri sim8086'nın okuduğu değerlerdir (sözcük okuma iki bayta bölünür).
//!
//! Modellerin bilinen farkları (sınıflandırmada kullanılır):
//! - sim8086'da kod adresi satır sırasıdır: CALL ve INT yığına satır numarası yazar.
//! - sim8086 bölme hatasında, tanımsız portta ve kesme tablosu boşken durur; 8086 sürer.

use marty_core::cpu_common::{Cpu, Register16 as R, Register8 as R8};
use marty_prototip::nasm::{self, Failure, Limits, Program};
use marty_prototip::ports::{Event, SharedPorts};
use marty_prototip::{Init, Machine};
use std::collections::{BTreeMap, HashMap};
use std::fmt::Write as _;
use std::path::Path;

const KOD_IP: u16 = 0x1000;
const VERI: u16 = 0x0200;
const ADIM: usize = 20_000;

#[derive(Default, Clone)]
struct Kayit {
    ders: String,
    kaynak: String,
    satirlar: Vec<(char, String)>,
    init: Vec<(String, u32)>,
    hata: String,
    ileti: String,
    regs: Vec<(String, u32)>,
    flags: Vec<(String, Option<u8>)>,
    mem: BTreeMap<u32, u8>,
    pin: Vec<(u16, u8, u32)>,
    pout: Vec<(u16, u8, u32)>,
    iz: Vec<usize>,
    etiket: Vec<(String, u32)>,
}

fn hx(s: &str) -> u32 {
    u32::from_str_radix(s, 16).unwrap_or_else(|_| panic!("onaltılık değil: {s}"))
}

fn oku(metin: &str) -> Vec<Kayit> {
    let mut v = Vec::new();
    let mut k = Kayit::default();
    for l in metin.lines() {
        let (bas, geri) = l.split_once(' ').unwrap_or((l, ""));
        let ciftler = || geri.split_whitespace().filter_map(|p| p.split_once('='));
        let port = |p: &str| {
            let mut it = p.split(':');
            (hx(it.next().unwrap()) as u16, it.next().unwrap().parse().unwrap(), hx(it.next().unwrap()))
        };
        match bas {
            "###" if geri.is_empty() => v.push(std::mem::take(&mut k)),
            "###" => {
                let (d, s) = geri.split_once(" | ").unwrap();
                k.ders = d.into();
                k.kaynak = s.into();
            }
            "K" => {
                let (t, s) = geri.split_at(1);
                k.satirlar.push((t.chars().next().unwrap(), s.strip_prefix(' ').unwrap_or(s).into()));
            }
            "I" => k.init = ciftler().map(|(a, b)| (a.to_string(), hx(b))).collect(),
            "S" => {
                let p: Vec<&str> = geri.split(' ').collect();
                k.hata = p[0].into();
            }
            "E" => k.ileti = geri.into(),
            "R" => k.regs = ciftler().map(|(a, b)| (a.into(), hx(b))).collect(),
            "F" => k.flags = ciftler().map(|(a, b)| (a.into(), b.parse().ok())).collect(),
            "M" => k.mem = ciftler().map(|(a, b)| (hx(a), hx(b) as u8)).collect(),
            "PI" => k.pin = geri.split_whitespace().map(port).collect(),
            "PO" => k.pout = geri.split_whitespace().map(port).collect(),
            "T" => k.iz = geri.split_whitespace().map(|x| x.parse().unwrap()).collect(),
            "L" => k.etiket = ciftler().map(|(a, b)| (a.into(), hx(b))).collect(),
            _ => panic!("bilinmeyen satır: {l}"),
        }
    }
    v
}

/// NASM'e verilecek iki kaynak: veri (ORG 200h) ve kod (ORG 1000h). Kod kaynağının
/// satırlarından özgün satır numarasına eşleme de döner.
struct Kaynaklar {
    veri: Option<String>,
    kod_govde: Vec<(usize, String)>,
    equ_adlari: Vec<String>,
}

fn ayir(k: &Kayit) -> Kaynaklar {
    let mut veri = String::from("org 200h\n");
    let mut var = false;
    let mut kod = Vec::new();
    let mut equ = Vec::new();
    for (i, (t, s)) in k.satirlar.iter().enumerate() {
        match t {
            'v' => {
                veri.push_str(s);
                veri.push('\n');
                var = true;
            }
            'q' => {
                veri.push_str(s);
                veri.push('\n');
                kod.push((i + 1, s.clone()));
                if let Some(ad) = s.split_whitespace().next() {
                    equ.push(ad.trim_end_matches(':').to_ascii_lowercase());
                }
            }
            // ORG, BITS ve CPU sim8086'da yok sayılır; kodun yerini düzenek belirler.
            'c' if {
                let w = s.split(';').next().unwrap().trim().to_ascii_lowercase();
                w.starts_with("org ") || w.starts_with("bits ") || w.starts_with("cpu ")
            } => {}
            'c' => kod.push((i + 1, s.clone())),
            _ => {}
        }
    }
    Kaynaklar {
        veri: var.then_some(veri),
        kod_govde: kod,
        equ_adlari: equ,
    }
}

#[derive(Clone)]
enum Derleme {
    Tamam {
        kod: Program,
        veri: Vec<u8>,
        /// kod kaynağı satırı → özgün satır
        eslem: Vec<usize>,
        etiketler: Vec<(String, u16)>,
    },
    Ret(String),
}

fn hata_metni(f: &Failure) -> String {
    match f {
        Failure::Reddedildi(d) | Failure::Hatalar(d) => d
            .iter()
            .map(|x| format!("satır {}: {} [{}]", x.satir, x.mesaj, x.ozgun))
            .collect::<Vec<_>>()
            .join(" | "),
        x => format!("{x:?}"),
    }
}

fn derle(k: &Kayit, lim: &Limits) -> Derleme {
    let ky = ayir(k);
    let mut veri = Vec::new();
    let mut etiketler = Vec::new();
    if let Some(v) = &ky.veri {
        match nasm::assemble(v, lim) {
            Ok(p) => {
                veri = p.bytes.clone();
                etiketler = p.etiketler.clone();
            }
            Err(e) => return Derleme::Ret(format!("veri: {}", hata_metni(&e))),
        }
    }
    let mut src = String::from("org 1000h\n");
    let mut eslem = vec![0usize];
    for (ad, adr) in &etiketler {
        if !ky.equ_adlari.contains(&ad.to_ascii_lowercase()) {
            let _ = writeln!(src, "{ad} equ 0{adr:04X}h");
            eslem.push(0);
        }
    }
    for (n, s) in &ky.kod_govde {
        src.push_str(s);
        src.push('\n');
        eslem.push(*n);
    }
    match nasm::assemble(&src, lim) {
        Ok(kod) => Derleme::Tamam { kod, veri, eslem, etiketler },
        Err(mut e) => {
            // Hata satırları kod kaynağına göredir; özgün satıra çevrilir (1. satır ORG).
            if let Failure::Reddedildi(d) | Failure::Hatalar(d) = &mut e {
                for x in d.iter_mut() {
                    x.satir = eslem.get(x.satir.wrapping_sub(1)).copied().unwrap_or(0);
                }
            }
            Derleme::Ret(format!("kod: {}", hata_metni(&e)))
        }
    }
}

#[derive(Default, Debug)]
struct Kosu {
    bitis: &'static str,
    adim: usize,
    regs: HashMap<&'static str, u16>,
    flags: u16,
    iz: Vec<usize>,
    out: Vec<(u16, u8)>,
    in_tanimsiz: usize,
    in_sayi: usize,
    mem_fark: Vec<String>,
    yigin_fark: usize,
    fazla_yazma: Vec<u32>,
    sp_en_dusuk: u16,
    /// Farklı bellek sözcüklerinden, sim8086'da satır sırası, MartyPC'de kod etiketi adresi olanlar.
    etiket_degeri: usize,
}

const REG16: [(&str, R); 11] = [
    ("AX", R::AX),
    ("BX", R::BX),
    ("CX", R::CX),
    ("DX", R::DX),
    ("SI", R::SI),
    ("DI", R::DI),
    ("BP", R::BP),
    ("SP", R::SP),
    ("DS", R::DS),
    ("SS", R::SS),
    ("ES", R::ES),
];
const FLAG: [(&str, u16); 9] = [
    ("CF", 0),
    ("PF", 2),
    ("AF", 4),
    ("ZF", 6),
    ("SF", 7),
    ("TF", 8),
    ("IF", 9),
    ("DF", 10),
    ("OF", 11),
];

fn calistir(k: &Kayit, kod: &Program, veri: &[u8], eslem: &[usize]) -> Kosu {
    // Port girdileri: sim8086'nın okuduğu değerler, bayt bayt.
    let mut girdi: BTreeMap<u16, Vec<u8>> = BTreeMap::new();
    for &(p, bit, v) in &k.pin {
        girdi.entry(p).or_default().push(v as u8);
        if bit == 16 {
            girdi.entry(p.wrapping_add(1)).or_default().push((v >> 8) as u8);
        }
    }
    let liste: Vec<(u16, Vec<u8>)> = girdi.into_iter().collect();
    let refs: Vec<(u16, &[u8])> = liste.iter().map(|(p, v)| (*p, v.as_slice())).collect();
    let ports = SharedPorts::with_inputs(&refs);
    let mut m = Machine::new_8086();
    m.load_seg(&kod.bytes, Init { ds: 0, ss: 0, sp: 0xFFFE }, 0, KOD_IP);
    m.attach_ports(Box::new(ports.clone()));
    let mut flags = m.cpu.get_flags() & !0x0FD5;
    let mut ds = 0u16;
    for (ad, v) in &k.init {
        let v16 = *v as u16;
        let u = ad.to_ascii_uppercase();
        if let Some((_, r)) = REG16.iter().find(|(n, _)| *n == u) {
            m.cpu.set_register16(*r, v16);
            if u == "DS" {
                ds = v16;
            }
        } else if let Some((_, b)) = FLAG.iter().find(|(n, _)| *n == u) {
            if v16 != 0 {
                flags |= 1 << b;
            }
        } else if let Some(r) = match u.as_str() {
            "AL" => Some(R8::AL),
            "BL" => Some(R8::BL),
            "CL" => Some(R8::CL),
            "DL" => Some(R8::DL),
            "AH" => Some(R8::AH),
            "BH" => Some(R8::BH),
            "CH" => Some(R8::CH),
            "DH" => Some(R8::DH),
            _ => None,
        } {
            m.cpu.set_register8(r, v16 as u8);
        }
    }
    m.cpu.set_flags(flags);
    let fiz = |seg: u16, off: u32| ((seg as u32) << 4).wrapping_add(off & 0xFFFF) & 0xF_FFFF;
    // sim8086 sırası: önce yazmaçlar, sonra başlangıç belleği, sonra veri satırları.
    for (ad, v) in &k.init {
        let u = ad.to_ascii_uppercase();
        if let Some(o) = u.strip_prefix("B:").or_else(|| u.strip_prefix("W:")) {
            let off = nasm::parse_num(&o.to_ascii_lowercase()).unwrap() as u32;
            m.cpu_poke(fiz(ds, off) as usize, *v as u8);
            if u.starts_with('W') {
                m.cpu_poke(fiz(ds, off + 1) as usize, (*v >> 8) as u8);
            }
        }
    }
    for (i, b) in veri.iter().enumerate() {
        m.cpu_poke(fiz(ds, VERI as u32 + i as u32) as usize, *b);
    }
    let son = KOD_IP as u32 + kod.bytes.len() as u32;
    let mut kosu = Kosu { sp_en_dusuk: 0xFFFE, ..Default::default() };
    let mut onceki = 0usize;
    loop {
        // REP sürerken IP sonraki komutu gösterebilir; yineleme bitene kadar yalnız adımlanır.
        if m.cpu.in_rep() {
            if kosu.adim >= ADIM {
                kosu.bitis = "sinir";
                break;
            }
            m.step();
            kosu.adim += 1;
            continue;
        }
        let ip = m.cpu_ip();
        let cs = m.r16(R::CS);
        let lin = fiz(cs, ip as u32);
        if cs != 0 || (ip as u32) < KOD_IP as u32 || ip as u32 >= son {
            kosu.bitis = if cs == 0 && ip as u32 == son { "son" } else { "kod_disi" };
            break;
        }
        if kosu.adim >= ADIM {
            kosu.bitis = "sinir";
            break;
        }
        if let Some(l) = kod.satir_ip(ip) {
            // Kod kaynağının 1. satırı ORG; eslem[0] ona karşılık gelir.
            let s = eslem.get(l.satir - 1).copied().unwrap_or(0);
            if s != onceki {
                kosu.iz.push(s);
                onceki = s;
            }
        }
        // sim8086 HLT'yi ve boş yığındaki RET'i yürütülmüş sayar (izde yer alır), sonra durur.
        let op = m.mem(lin as usize);
        if op == 0xF4 {
            kosu.bitis = "hlt";
            break;
        }
        if (op == 0xC3 || op == 0xC2) && m.r16(R::SP) == 0xFFFE {
            kosu.bitis = "ret";
            break;
        }
        if !m.step() {
            kosu.bitis = "son";
            break;
        }
        kosu.adim += 1;
        kosu.sp_en_dusuk = kosu.sp_en_dusuk.min(m.r16(R::SP));
    }
    for (n, r) in REG16 {
        kosu.regs.insert(n, m.r16(r));
    }
    kosu.flags = m.cpu.get_flags();
    for e in ports.state().events {
        match e {
            Event::Out { port, value } => kosu.out.push((port, value)),
            Event::In { defined, .. } => {
                kosu.in_sayi += 1;
                if !defined {
                    kosu.in_tanimsiz += 1;
                }
            }
        }
    }
    // Bellek: sim8086'nın bildiği her bayt; ayrıca MartyPC'nin 64 KiB içinde fazladan yazdıkları.
    // Yığın bölgesi: çalışma boyunca görülen en düşük SP'den FFFFh'e (SS = 0).
    let yigin = kosu.sp_en_dusuk.saturating_sub(2) as u32;
    let kod_adresleri: Vec<u16> = kod.etiketler.iter().map(|e| e.1).collect();
    let komut_sayisi = k.satirlar.iter().filter(|(t, _)| *t == 'c').count() as u32;
    let mut a_once = None;
    for (&a, &b) in &k.mem {
        let g = m.mem(a as usize);
        if g == b {
            continue;
        }
        if a >= yigin {
            kosu.yigin_fark += 1;
            continue;
        }
        // Sözcük: sim8086 değeri satır sırası (< komut sayısı), MartyPC değeri kod etiketi adresi.
        let lo = a & !1;
        if a_once == Some(lo) {
            continue;
        }
        let sim_w = k.mem.get(&lo).copied().unwrap_or(0) as u32 | (k.mem.get(&(lo + 1)).copied().unwrap_or(0) as u32) << 8;
        let mar_w = m.mem(lo as usize) as u16 | (m.mem(lo as usize + 1) as u16) << 8;
        if sim_w <= komut_sayisi && kod_adresleri.contains(&mar_w) {
            kosu.etiket_degeri += 1;
            a_once = Some(lo);
            continue;
        }
        kosu.mem_fark.push(format!("{a:05X}: sim {b:02X} marty {g:02X}"));
    }
    for a in 0..0x1_0000u32 {
        if (KOD_IP as u32..son).contains(&a) || a >= yigin || k.mem.contains_key(&a) {
            continue;
        }
        if m.mem(a as usize) != 0 {
            kosu.fazla_yazma.push(a);
        }
    }
    kosu
}

/// Sınıflar (kullanıcı tanımı).
#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Debug)]
enum Sinif {
    A,
    B,
    C,
    D,
    E,
    F,
    /// MartyPC ya da sarmalayıcı hatası: bu karşılaştırmada hiç gerekmedi.
    #[allow(dead_code)]
    G,
    H,
}

fn sim_iz(k: &Kayit) -> Vec<usize> {
    let mut v: Vec<usize> = Vec::new();
    for &l in &k.iz {
        if v.last() != Some(&l) {
            v.push(l);
        }
    }
    v
}

/// Sözcük sınırına göre, büyük/küçük harf duyarsız ad değiştirme (yorumlar dahil).
fn yeniden_adlandir(l: &str, eski: &str, yeni: &str) -> String {
    let mut out = String::new();
    let b = l.as_bytes();
    let mut i = 0;
    while i < b.len() {
        let sinir_once = i == 0 || !(b[i - 1].is_ascii_alphanumeric() || b[i - 1] == b'_');
        let son = i + eski.len();
        if sinir_once
            && son <= b.len()
            && l[i..son].eq_ignore_ascii_case(eski)
            && (son == b.len() || !(b[son].is_ascii_alphanumeric() || b[son] == b'_'))
        {
            out.push_str(yeni);
            i = son;
        } else {
            let c = l[i..].chars().next().unwrap();
            out.push(c);
            i += c.len_utf8();
        }
    }
    out
}

fn kod_icerir(k: &Kayit, sozler: &[&str]) -> bool {
    k.satirlar.iter().any(|(t, s)| {
        *t == 'c' && {
            let w = s.split(';').next().unwrap().to_ascii_lowercase();
            w.split(|c: char| !c.is_ascii_alphanumeric()).any(|x| sozler.contains(&x))
        }
    })
}

/// Bir kaydı sınıflandırır: (sınıf, alt neden, ayrıntı).
fn siniflandir(k: &Kayit, d: &Derleme) -> (Sinif, String, String) {
    use Sinif::*;
    // 1. sim8086 programı reddettiyse
    if matches!(k.hata.as_str(), "syntax" | "invalid" | "not8086") {
        let n = match d {
            Derleme::Ret(_) => "ikisi de reddetti",
            _ => "yalnız sim8086 reddetti",
        };
        return (C, n.into(), k.ileti.clone());
    }
    if k.hata == "unsupported" {
        return (C, "sim8086 desteklemiyor".into(), k.ileti.clone());
    }
    // 2. NASM reddettiyse
    let (kod, veri, eslem, nasm_etiket) = match d {
        Derleme::Ret(m) => {
            let ml = m.to_ascii_lowercase();
            let alt = if ml.contains("k0") || ml.contains("k1") || ml.contains("ayrılmış") || ml.contains("etiket_ad") {
                (E, "NASM'de ayrılmış ad")
            } else if ml.contains("undefined") || ml.contains("tanımsız") {
                (F, "sim8086 tanımsız etiketi kabul etti")
            } else {
                (H, "NASM reddetti, sim8086 kabul etti")
            };
            return (alt.0, alt.1.into(), m.clone());
        }
        Derleme::Tamam { kod, veri, eslem, etiketler } => (kod, veri, eslem, etiketler),
    };
    let r = calistir(k, kod, veri, eslem);
    // 3. sim8086 çalışma hatası
    if k.hata == "runtime" {
        let il = &k.ileti;
        if il.contains("adım sınırı") {
            return if r.bitis == "sinir" {
                (A, "ikisi de bitmedi (adım sınırı)".into(), String::new())
            } else {
                (H, "yalnız sim8086 sınırda".into(), format!("marty {} {} adım", r.bitis, r.adim))
            };
        }
        if il.contains("Sanal port") {
            return (D, "port değeri verilmemiş".into(), il.clone());
        }
        if il.contains("Kesme tipi") {
            return (B, "kesme tablosu boşken sim8086 durur, 8086 sürer".into(), il.clone());
        }
        if il.to_lowercase().contains("bölme") || il.contains("böl") {
            return (B, "bölme hatasında sim8086 durur, 8086 INT 0 yapar".into(), il.clone());
        }
        return (H, "sim8086 çalışma hatası".into(), il.clone());
    }
    // 4. Karşılaştırma
    let mut fark = Vec::new();
    // Veri yerleşimi: sim8086 etiket ofsetleri NASM'inkilerle aynı olmalı.
    for (ad, off) in &k.etiket {
        match nasm_etiket.iter().find(|e| e.0.eq_ignore_ascii_case(ad)) {
            Some(e) if e.1 as u32 == *off => {}
            Some(e) => fark.push(format!("etiket {ad} sim {off:04X} nasm {:04X}", e.1)),
            None if k.satirlar.iter().any(|(t, l)| *t == 'q' && l.to_ascii_lowercase().starts_with(&ad.to_ascii_lowercase())) => {}
            None => fark.push(format!("etiket {ad} NASM'de yok")),
        }
    }
    if !matches!(r.bitis, "son" | "ret" | "hlt") {
        fark.push(format!("bitiş {} ({} adım)", r.bitis, r.adim));
    }
    for (ad, v) in &k.regs {
        if let Some(g) = r.regs.get(ad.as_str()) {
            if *g as u32 != *v {
                fark.push(format!("{ad} sim {v:04X} marty {g:04X}"));
            }
        }
    }
    for (ad, v) in &k.flags {
        let Some(v) = v else { continue };
        let b = FLAG.iter().find(|f| f.0 == ad).unwrap().1;
        let g = ((r.flags >> b) & 1) as u8;
        if g != *v {
            fark.push(format!("{ad} sim {v} marty {g}"));
        }
    }
    fark.extend(r.mem_fark.iter().cloned());
    if !r.fazla_yazma.is_empty() {
        fark.push(format!("fazla yazma {} bayt, ilk {:05X}", r.fazla_yazma.len(), r.fazla_yazma[0]));
    }
    let mut bek = Vec::new();
    for &(p, bit, v) in &k.pout {
        bek.push((p, v as u8));
        if bit == 16 {
            bek.push((p.wrapping_add(1), (v >> 8) as u8));
        }
    }
    if bek != r.out {
        fark.push(format!("port çıkışı sim {bek:X?} marty {:X?}", r.out));
    }
    if r.in_tanimsiz > 0 {
        fark.push(format!("tanımsız port okuması {}", r.in_tanimsiz));
    }
    let iz_sim = sim_iz(k);
    let iz_esit = iz_sim == r.iz;
    if !iz_esit {
        let i = iz_sim.iter().zip(&r.iz).take_while(|(a, b)| a == b).count();
        fark.push(format!(
            "akış {i}. adımda ayrıldı: sim {:?} marty {:?}",
            &iz_sim[i..(i + 3).min(iz_sim.len())],
            &r.iz[i..(i + 3).min(r.iz.len())]
        ));
    }
    let yigin = if r.yigin_fark > 0 { format!("yığın {} bayt farklı", r.yigin_fark) } else { String::new() };
    if fark.is_empty() && r.etiket_degeri > 0 {
        return (B, "belleğe yazılan kod etiketi değeri (sim8086 satır sırası, 8086 bayt adresi)".into(), yigin);
    }
    if fark.is_empty() && r.yigin_fark == 0 {
        return (A, "tam uyumlu".into(), String::new());
    }
    // DAA/DAS: sim8086 geçerli paketli BCD için 8086'yla aynıdır (kendi yorumu); geçersiz
    // girişte (yarım > 9) gerçek işlemci farklıdır (daa_das_donanim_verisi sınaması).
    let al0 = k
        .init
        .iter()
        .find_map(|(a, v)| match a.to_ascii_uppercase().as_str() {
            "AL" => Some(*v as u8),
            "AX" => Some(*v as u8),
            _ => None,
        })
        .unwrap_or(0);
    if kod_icerir(k, &["daa", "das"]) && (al0 >> 4 > 9 || al0 & 15 > 9) {
        return (B, "geçersiz BCD girişinde DAA/DAS (sim8086 belgelenmiş sınırı)".into(), fark.join("; "));
    }
    if fark.is_empty() && kod_icerir(k, &["call", "int", "into"]) {
        return (B, "yığındaki dönüş adresi (sim8086 satır sırası, 8086 bayt adresi)".into(), yigin);
    }
    (H, "açıklanmamış fark".into(), format!("{} {yigin}", fark.join("; ")))
}

#[test]
#[ignore]
fn egitim_modeli_karsilastirmasi() {
    let kok = Path::new(env!("CARGO_MANIFEST_DIR")).join("ext");
    let metin = std::fs::read_to_string(kok.join("egitim.txt")).expect("önce: node nasm/egitim.mts > ext/egitim.txt");
    let kayitlar = oku(&metin);
    // Aynı kod bir kez çevrilir (kapsam programları birçok başlangıç değeriyle çalışır).
    let mut benzersiz: Vec<&Kayit> = Vec::new();
    let mut anahtar: HashMap<String, usize> = HashMap::new();
    let kod_anahtari = |k: &Kayit| k.satirlar.iter().map(|(t, s)| format!("{t}{s}\n")).collect::<String>();
    for k in &kayitlar {
        let a = kod_anahtari(k);
        if let std::collections::hash_map::Entry::Vacant(e) = anahtar.entry(a) {
            e.insert(benzersiz.len());
            benzersiz.push(k);
        }
    }
    let lim = Limits::default();
    let t = std::time::Instant::now();
    let isci = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(4).min(8);
    let sira = std::sync::atomic::AtomicUsize::new(0);
    let sonuc: Vec<std::sync::Mutex<Option<Derleme>>> = benzersiz.iter().map(|_| std::sync::Mutex::new(None)).collect();
    std::thread::scope(|s| {
        for _ in 0..isci {
            s.spawn(|| loop {
                let i = sira.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
                if i >= benzersiz.len() {
                    break;
                }
                *sonuc[i].lock().unwrap() = Some(derle(benzersiz[i], &lim));
            });
        }
    });
    let derleme_sn = t.elapsed().as_secs_f64();
    let derlemeler: Vec<Derleme> = sonuc.into_iter().map(|m| m.into_inner().unwrap().unwrap()).collect();
    let t = std::time::Instant::now();
    let mut rapor = String::new();
    let mut sayim: BTreeMap<(String, Sinif, String), usize> = BTreeMap::new();
    let mut ders_sayim: BTreeMap<(String, Sinif), usize> = BTreeMap::new();
    let mut k1_sonuc: BTreeMap<String, usize> = BTreeMap::new();
    for k in &kayitlar {
        let d = &derlemeler[anahtar[&kod_anahtari(k)]];
        let (s, alt, ayr) = siniflandir(k, d);
        let tur = if k.ders.starts_with("kapsam/") { k.ders.clone() } else { "ders".into() };
        *sayim.entry((tur, s, alt.clone())).or_default() += 1;
        if !k.ders.starts_with("kapsam/") {
            *ders_sayim.entry((k.ders.clone(), s)).or_default() += 1;
        }
        if s != Sinif::A {
            let _ = writeln!(rapor, "{s:?} | {} | {} | {alt} | {ayr}", k.ders, k.kaynak);
        }
        // NASM'de ayrılmış ad: yalnız bu test kopyasında yeniden adlandırılıp doğrulanır;
        // ders dosyaları değişmez.
        if s == Sinif::E {
            let mut x = k.clone();
            for n in 0..8 {
                let (eski, yeni) = (format!("k{n}"), format!("kayit{n}"));
                for (_, l) in x.satirlar.iter_mut() {
                    *l = yeniden_adlandir(l, &eski, &yeni);
                }
                for (ad, _) in x.etiket.iter_mut() {
                    if ad.eq_ignore_ascii_case(&eski) {
                        *ad = yeni.clone();
                    }
                }
            }
            let (s2, alt2, ayr2) = siniflandir(&x, &derle(&x, &lim));
            *k1_sonuc.entry(format!("{s2:?} {alt2}")).or_default() += 1;
            let _ = writeln!(rapor, "  kN → kayitN test kopyası: {s2:?} | {alt2} | {ayr2}");
        }
    }
    let calistirma_sn = t.elapsed().as_secs_f64();
    // Negatif denetim: tam uyumlu kayıtlarda beklenti bilerek bozulunca fark yakalanmalı.
    let mut bozuk = [0usize; 4];
    let mut denenen = 0;
    for k in kayitlar.iter().filter(|k| k.hata == "-").step_by(97).take(60) {
        let d = &derlemeler[anahtar[&kod_anahtari(k)]];
        if siniflandir(k, d).0 != Sinif::A {
            continue;
        }
        denenen += 1;
        let mut x = k.clone();
        x.regs[0].1 ^= 1;
        bozuk[0] += (siniflandir(&x, d).0 != Sinif::A) as usize;
        let mut x = k.clone();
        // Tanımlı ilk bayrak bozulur (tanımsız bayrak karşılaştırılmaz).
        let f = x.flags.iter_mut().find(|f| f.1.is_some()).unwrap();
        f.1 = Some(f.1.unwrap() ^ 1);
        bozuk[1] += (siniflandir(&x, d).0 != Sinif::A) as usize;
        let mut x = k.clone();
        x.mem.insert(0x0250, 0xA5);
        bozuk[2] += (siniflandir(&x, d).0 != Sinif::A) as usize;
        let mut x = k.clone();
        x.iz.push(9999);
        bozuk[3] += (siniflandir(&x, d).0 != Sinif::A) as usize;
    }
    println!("negatif denetim: {denenen} uyumlu kayıtta bozulan AX/bayrak/bellek/akış yakalanan {bozuk:?}");
    assert!(denenen > 20 && bozuk.iter().all(|&b| b == denenen), "{bozuk:?} / {denenen}");
    let mut ozet = format!(
        "kayıt {} (benzersiz kod {}), derleme {derleme_sn:.0} sn ({isci} iş parçacığı), çalıştırma {calistirma_sn:.1} sn\n",
        kayitlar.len(),
        benzersiz.len()
    );
    for ((tur, s, alt), n) in &sayim {
        let _ = writeln!(ozet, "{tur} | {s:?} | {alt} | {n}");
    }
    let _ = writeln!(ozet, "kN → kayitN test kopyaları: {k1_sonuc:?}");
    let _ = writeln!(ozet, "--- ders başına (A dışı)");
    for ((ders, s), n) in &ders_sayim {
        if *s != Sinif::A {
            let _ = writeln!(ozet, "{ders} | {s:?} | {n}");
        }
    }
    std::fs::write(kok.join("egitim-sonuc.txt"), format!("{ozet}--- ayrıntı\n{rapor}")).unwrap();
    println!("{ozet}");
}

#[path = "sst/moo.rs"]
#[allow(dead_code)]
mod moo;

/// DAA ve DAS için Intel 8086 kullanıcı kılavuzundaki algoritma (sim8086'nın izlediği) ile
/// gerçek işlemci verisinin (SingleStepTests, Intel P80C86A-2) karşılaştırması.
#[test]
#[ignore]
fn daa_das_donanim_verisi() {
    let kok = Path::new(env!("CARGO_MANIFEST_DIR")).join("ext/sst/core");
    for (dosya, ad) in [("27.MOO.gz", "DAA"), ("2F.MOO.gz", "DAS")] {
        let f = moo::read_moo_gz(&kok.join(dosya));
        let (mut esit, mut farkli, mut ornek) = (0, 0, Vec::new());
        for t in &f.tests {
            let ax = t.init.regs[0].unwrap();
            let fl = t.init.regs[13].unwrap();
            let (al, af, cf) = (ax as u8, fl >> 4 & 1, fl & 1);
            // Kılavuz: düşük yarım > 9 ya da AF → ±6; sonra (yeni) AL > 9Fh ya da CF → ±60h.
            let (mut a, mut c) = (al, cf);
            if a & 0x0F > 9 || af == 1 {
                a = if ad == "DAA" { a.wrapping_add(6) } else { a.wrapping_sub(6) };
            }
            if a > 0x9F || c == 1 {
                a = if ad == "DAA" { a.wrapping_add(0x60) } else { a.wrapping_sub(0x60) };
                c = 1;
            }
            let son_ax = t.fina.regs[0].unwrap_or(ax);
            let son_cf = t.fina.regs[13].unwrap_or(fl) & 1;
            if son_ax as u8 == a && son_cf == c {
                esit += 1;
            } else {
                farkli += 1;
                if ornek.len() < 4 {
                    ornek.push(format!("AL={al:02X} AF={af} CF={cf}: kılavuz {a:02X}/CF{c}, işlemci {:02X}/CF{son_cf}", son_ax as u8));
                }
            }
        }
        println!("{ad}: {} test, kılavuzla aynı {esit}, farklı {farkli}; örnek {ornek:?}", f.tests.len());
    }
}
