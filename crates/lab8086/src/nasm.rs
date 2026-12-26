//! 0.6C.14C kısıtlı NASM katmanı (araştırma prototipi, üretim kodu değildir).
//!
//! Akış:
//! 1. Denetim: kaynak satır satır sözcüklere ayrılır ve izinli 8086 alt diline göre
//!    ayrıştırılır. Yalnız izinli öğelerden yeni, güvenli bir metin yazılır (0023, madde 89).
//!    Önişlemci, dosya yönergeleri, INCBIN, 32 bit yazmaçlar ve MASM/AT&T biçimleri reddedilir.
//! 2. Çevirme: NASM, SHA-256 doğrulamasından sonra `kum` modülüyle işe özel AppContainer ve
//!    Windows iş nesnesi (Job Object) içinde, önişlemcisi kapalı (`-a`) ve ortam değişkenleri
//!    temizlenmiş olarak çalışır (0.6C.14D.1).
//! 3. Eşleme: NASM listesi (`-l`) ve sembol haritası (`[map symbols]`) okunur; her kaynak
//!    satırının adresi, baytları ve türü (komut, veri, ayrılmış alan) çıkarılır.
//!
//! Güvenlik sınırı yalnız düzenli ifade (regex) değildir: sözcük ayrıştırma ve beyaz liste,
//! NASM'in kendi önişlemci kapatması, 8086 CPU kısıtı, süreç sınırları ve çıktı denetimi
//! birlikte çalışır. 0.6C.14D.1'den beri dosya ve ağ erişimi AppContainer ile işletim sistemi
//! düzeyinde de kısıtlıdır (rapor 0030).

use std::fmt;
use std::path::PathBuf;
use std::sync::atomic::AtomicBool;
use std::time::Duration;

/// Sabit başlık satır sayısı; NASM satır numarasından çıkarılır.
const HEADER_LINES: usize = 4;

#[derive(Clone, Debug)]
pub struct Limits {
    pub max_source_bytes: usize,
    pub max_lines: usize,
    pub max_line_chars: usize,
    /// ORG dahil en yüksek adres: çıktı tek 64 KiB segmentte kalmalı.
    pub max_output: usize,
    /// TIMES, RESB ve RESW için en büyük tekrar sayısı.
    pub max_repeat: u32,
    pub timeout: Duration,
    /// NASM süreci için bellek üst sınırı (bayt).
    pub memory: usize,
    /// İş klasörlerinin üst klasörü; yoksa sistem geçici klasörü.
    pub temp_root: Option<PathBuf>,
    /// NASM ikilisi ve sabit SHA-256 değeri; yoksa `nasm_ikili()`.
    pub nasm: Option<crate::kum::Ikili>,
}

impl Default for Limits {
    fn default() -> Self {
        Limits {
            max_source_bytes: 128 * 1024,
            max_lines: 5000,
            max_line_chars: 200,
            max_output: 0xFF00,
            max_repeat: 4096,
            timeout: Duration::from_secs(5),
            memory: 256 << 20,
            temp_root: None,
            nasm: None,
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Origin {
    /// PraxByte ön denetimi; NASM çalıştırılmadı.
    Denetim,
    /// NASM tanısı; özgün metin `ozgun` alanında.
    Nasm,
}

/// Kaynak satırına bağlı tanı. `satir` 1 tabanlıdır; 0 ise satıra bağlanamadı.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Diag {
    pub satir: usize,
    pub uyari: bool,
    pub kaynak: Origin,
    /// Türkçe açıklama.
    pub mesaj: String,
    /// Özgün NASM iletisi ya da denetim kodu.
    pub ozgun: String,
}

impl fmt::Display for Diag {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let tur = if self.uyari { "uyarı" } else { "hata" };
        write!(f, "{}. satır, {tur}: {} [{}]", self.satir, self.mesaj, self.ozgun)
    }
}

#[derive(Debug)]
pub enum Failure {
    /// Ön denetim reddetti; NASM çalıştırılmadı.
    Reddedildi(Vec<Diag>),
    /// NASM hata verdi.
    Hatalar(Vec<Diag>),
    ZamanAsimi,
    Iptal,
    /// Çıktı ya da süreç sınırı aşıldı.
    Sinir(String),
    /// NASM ikilisi yok, okunamıyor ya da SHA-256 özeti uyuşmuyor; çalıştırılmadı.
    Butunluk(String),
    /// AppContainer, iş nesnesi ya da ACL kurulamadı; NASM yalıtımsız çalıştırılmadı.
    Yalitim(String),
    Sistem(String),
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    Komut,
    Veri,
    Ayrilmis,
}

/// Bir kaynak satırının makine kodu karşılığı.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct LineMap {
    pub satir: usize,
    /// ORG dahil ofset (yüklenince IP değeri).
    pub adres: u16,
    pub uzunluk: u16,
    pub tur: Kind,
}

#[derive(Clone, Debug)]
pub struct Program {
    pub bytes: Vec<u8>,
    pub org: u16,
    pub satirlar: Vec<LineMap>,
    pub etiketler: Vec<(String, u16)>,
    pub uyarilar: Vec<Diag>,
    /// NASM sürecinin en yüksek bellek kullanımı (iş nesnesinden, bayt).
    pub nasm_tepe_bellek: usize,
}

impl Program {
    /// IP değerini kaynak satırına çevirir (yalnız komut başlangıçları).
    pub fn satir_ip(&self, ip: u16) -> Option<&LineMap> {
        self.satirlar
            .iter()
            .find(|l| l.tur == Kind::Komut && l.adres == ip)
    }

    /// Satırın makine kodu baytları.
    pub fn baytlar(&self, l: &LineMap) -> &[u8] {
        let s = (l.adres - self.org) as usize;
        &self.bytes[s..s + l.uzunluk as usize]
    }

    pub fn etiket(&self, ad: &str) -> Option<u16> {
        self.etiketler.iter().find(|(n, _)| n == ad).map(|e| e.1)
    }
}

// ---------------------------------------------------------------- 1. Denetim

#[derive(Clone, Debug, PartialEq)]
enum Tok {
    Id(String),
    Num(String),
    Str(String),
    Punct(char),
    Dollar,
    DollarDollar,
}

impl Tok {
    fn text(&self) -> String {
        match self {
            Tok::Id(s) | Tok::Num(s) | Tok::Str(s) => s.clone(),
            Tok::Punct(c) => c.to_string(),
            Tok::Dollar => "$".into(),
            Tok::DollarDollar => "$$".into(),
        }
    }
    fn lower(&self) -> Option<String> {
        match self {
            Tok::Id(s) => Some(s.to_ascii_lowercase()),
            _ => None,
        }
    }
}

/// Intel 8086 komutları (Intel 8086 Family User's Manual, Tablo 2-21). Diğer her sözcük
/// komut konumunda reddedilir. NASM `[cpu 8086]` ikinci bir denetimdir.
const MNEMONICS: &[&str] = &[
    "aaa", "aad", "aam", "aas", "adc", "add", "and", "call", "cbw", "clc", "cld", "cli", "cmc",
    "cmp", "cmpsb", "cmpsw", "cwd", "daa", "das", "dec", "div", "hlt", "idiv", "imul", "in",
    "inc", "int", "int3", "into", "iret", "ja", "jae", "jb", "jbe", "jc", "jcxz", "je", "jg",
    "jge", "jl", "jle", "jmp", "jna", "jnae", "jnb", "jnbe", "jnc", "jne", "jng", "jnge", "jnl",
    "jnle", "jno", "jnp", "jns", "jnz", "jo", "jp", "jpe", "jpo", "js", "jz", "lahf", "lds",
    "lea", "les", "lodsb", "lodsw", "loop", "loope", "loopne", "loopnz", "loopz", "mov", "movsb",
    "movsw", "mul", "neg", "nop", "not", "or", "out", "pop", "popf", "push", "pushf", "rcl",
    "rcr", "ret", "retf", "retn", "rol", "ror", "sahf", "sal", "sar", "sbb", "scasb", "scasw",
    "shl", "shr", "stc", "std", "sti", "stosb", "stosw", "sub", "test", "wait", "xchg", "xlat",
    "xlatb", "xor",
];
const PREFIXES: &[&str] = &["rep", "repe", "repz", "repne", "repnz", "lock"];
const SEGS: &[&str] = &["cs", "ds", "es", "ss"];
const REGS: &[&str] = &[
    "ax", "bx", "cx", "dx", "sp", "bp", "si", "di", "al", "ah", "bl", "bh", "cl", "ch", "dl",
    "dh", "cs", "ds", "es", "ss",
];
const OPERAND_WORDS: &[&str] = &["byte", "word", "short", "near"];
const DATA: &[&str] = &["db", "dw", "dd"];
const RESERVE: &[&str] = &["resb", "resw"];

/// 8086'da olmayan ya da başka sözdizimine ait sözcükler için açıklamalı ret.
fn forbidden_word(w: &str) -> Option<&'static str> {
    const R32: &[&str] = &[
        "eax", "ebx", "ecx", "edx", "esp", "ebp", "esi", "edi", "fs", "gs", "rax", "rbx", "rcx",
        "rdx", "rsp", "rbp", "rsi", "rdi", "eip", "ip", "cr0", "cr2", "cr3", "cr4", "dr0", "dr7",
    ];
    if R32.contains(&w) {
        return Some("Bu yazmaç 8086'da yok (32/64 bit ya da sonraki işlemciler).");
    }
    // NASM 3.02 bu adları 16 bit kipte de yazmaç sayar (AVX-512 k0–k7, MPX bnd0–3);
    // etiket olarak kullanılamaz (0.6C.14C müfredat ölçümü: `k1 dw ...`).
    let mask_reg = w.len() == 2 && w.starts_with('k') && (b'0'..=b'7').contains(&w.as_bytes()[1]);
    let bnd_reg = w.len() == 4 && w.starts_with("bnd") && (b'0'..=b'3').contains(&w.as_bytes()[3]);
    let size_prefix = matches!(w, "a16" | "a32" | "a64" | "o16" | "o32" | "o64" | "asp" | "osp");
    if mask_reg || bnd_reg || size_prefix {
        return Some("Bu ad NASM'de sonraki işlemcilerin yazmacı olarak ayrılmıştır; etiket için başka bir ad seç (örneğin `kayit1`).");
    }
    // Türkçede sık kullanılan `dil` ve `sil` de NASM için 64 bitlik işlemcilerin yazmaçlarıdır (0.9.4).
    if matches!(w, "dil" | "sil" | "bpl" | "spl") {
        return Some("Bu ad NASM'de 64 bitlik işlemcilerin yazmacıdır; etiket için başka bir ad seç (örneğin `dil_no` ya da `silme`).");
    }
    let st_reg = w.len() == 3 && w.starts_with("st") && w.as_bytes()[2].is_ascii_digit();
    // Bir harf takımı ve sayı: r8–r31, mm0, tmm0, cr1, dr1, tr3 gibi adlar da yazmaçtır (0.9.4).
    let harf = w.trim_end_matches(|c: char| c.is_ascii_digit());
    let sayi = w[harf.len()..].parse::<u32>().ok();
    let sayili = match (harf, sayi) {
        ("r", Some(n)) => (8..=31).contains(&n),
        ("mm" | "tmm" | "tr", Some(n)) => n < 8,
        ("cr" | "dr", Some(n)) => n < 16,
        _ => false,
    };
    if sayili || w.starts_with("xmm") || w.starts_with("ymm") || st_reg {
        return Some("Bu yazmaç 8086'da yok.");
    }
    match w {
        "ptr" => Some("PTR MASM sözdizimidir. NASM'de `byte [si]` ya da `word [bx]` yazılır."),
        "offset" => Some("OFFSET MASM sözdizimidir. NASM'de etiket adı doğrudan adres verir."),
        "dword" | "qword" | "tword" | "oword" | "yword" | "zword" => {
            Some("8086'da bellek işlenenleri en çok 16 bittir: `byte` ya da `word` kullan.")
        }
        "far" | "seg" | "wrt" | "strict" | "rel" | "abs" | "nosplit" | "to" => {
            Some("Bu NASM özelliği ilk sürümde desteklenmiyor.")
        }
        "incbin" | "include" => Some("Dosya okuyan yönergeler kapalıdır."),
        "section" | "segment" | "global" | "extern" | "common" | "absolute" | "default"
        | "struc" | "endstruc" | "istruc" | "iend" | "at" | "align" | "alignb" | "use16"
        | "use32" | "use64" | "float" | "warning" | "map" | "debug" | "sectalign" => {
            Some("Bu yönerge ilk sürümde kapalıdır.")
        }
        _ => None,
    }
}

fn reject(satir: usize, kod: &str, mesaj: impl Into<String>) -> Diag {
    Diag {
        satir,
        uyari: false,
        kaynak: Origin::Denetim,
        mesaj: mesaj.into(),
        ozgun: kod.into(),
    }
}

/// Yorumu ayırır (tırnak içindeki `;` yorum değildir). Kapanmamış tırnak hatadır.
fn split_comment(line: &str) -> Result<&str, ()> {
    let mut q: Option<char> = None;
    for (i, c) in line.char_indices() {
        match q {
            Some(x) if c == x => q = None,
            Some(_) => {}
            None if c == '\'' || c == '"' => q = Some(c),
            None if c == ';' => return Ok(&line[..i]),
            None => {}
        }
    }
    if q.is_some() {
        Err(())
    } else {
        Ok(line)
    }
}

fn tokenize(s: &str, n: usize) -> Result<Vec<Tok>, Diag> {
    let b: Vec<char> = s.chars().collect();
    let mut i = 0;
    let mut out = Vec::new();
    while i < b.len() {
        let c = b[i];
        if c == ' ' || c == '\t' {
            i += 1;
        } else if c.is_ascii_alphabetic() || c == '_' || c == '.' {
            let st = i;
            while i < b.len() && (b[i].is_ascii_alphanumeric() || b[i] == '_' || b[i] == '.') {
                i += 1;
            }
            out.push(Tok::Id(b[st..i].iter().collect()));
        } else if c.is_ascii_digit() {
            let st = i;
            while i < b.len() && (b[i].is_ascii_alphanumeric() || b[i] == '_') {
                i += 1;
            }
            out.push(Tok::Num(b[st..i].iter().collect()));
        } else if c == '\'' || c == '"' {
            let st = i;
            i += 1;
            while i < b.len() && b[i] != c {
                i += 1;
            }
            i += 1; // split_comment kapanışı garanti etti
            out.push(Tok::Str(b[st..i].iter().collect()));
        } else if c == '$' {
            if b.get(i + 1) == Some(&'$') {
                out.push(Tok::DollarDollar);
                i += 2;
            } else {
                out.push(Tok::Dollar);
                i += 1;
            }
            if b.get(i).is_some_and(|x| x.is_ascii_alphanumeric() || *x == '_') {
                return Err(reject(n, "DENETIM:DOLAR", "`$` ile başlayan adlar desteklenmiyor."));
            }
        } else if ",[]:+-*/()".contains(c) {
            out.push(Tok::Punct(c));
            i += 1;
        } else if c == '%' {
            return Err(reject(
                n,
                "DENETIM:ONISLEMCI",
                "`%` kullanılamaz: önişlemci yönergeleri, makrolar ve AT&T yazmaç biçimi (%ax) kapalıdır. NASM Intel sözdizimini kullan.",
            ));
        } else {
            return Err(reject(
                n,
                "DENETIM:KARAKTER",
                format!("İzin verilmeyen karakter: `{c}`."),
            ));
        }
    }
    Ok(out)
}

fn is_keyword(w: &str) -> bool {
    MNEMONICS.contains(&w)
        || PREFIXES.contains(&w)
        || REGS.contains(&w)
        || OPERAND_WORDS.contains(&w)
        || DATA.contains(&w)
        || RESERVE.contains(&w)
        || matches!(w, "times" | "equ" | "org" | "bits" | "cpu")
        || forbidden_word(w).is_some()
}

fn check_label(name: &str, n: usize) -> Result<(), Diag> {
    let w = name.to_ascii_lowercase();
    if is_keyword(&w) {
        return Err(reject(
            n,
            "DENETIM:ETIKET_AD",
            format!("`{name}` ayrılmış bir sözcük; etiket adı olamaz."),
        ));
    }
    if name.len() > 64 {
        return Err(reject(n, "DENETIM:ETIKET_UZUN", "Etiket adı en çok 64 karakter olabilir."));
    }
    Ok(())
}

/// İşlenen sözcüklerini denetler: yazmaç, boyut sözcüğü, sayı, metin, etiket, noktalama.
fn check_operands(toks: &[Tok], n: usize) -> Result<(), Diag> {
    for t in toks {
        if let Tok::Id(s) = t {
            {
                let w = s.to_ascii_lowercase();
                if let Some(m) = forbidden_word(&w) {
                    return Err(reject(n, &format!("DENETIM:SOZCUK:{w}"), m));
                }
                if MNEMONICS.contains(&w.as_str()) || DATA.contains(&w.as_str())
                    || RESERVE.contains(&w.as_str())
                    || matches!(w.as_str(), "times" | "equ" | "org" | "bits" | "cpu")
                {
                    return Err(reject(
                        n,
                        "DENETIM:SATIR_BASINA",
                        format!("`{s}` işlenen olamaz; her satırda tek komut yazılır."),
                    ));
                }
            }
        }
    }
    Ok(())
}

/// Bellek işlenenli komutlarda boyut belirsizliği. NASM 3.02 `mov [bx], 1` için uyarı
/// vermeden bayt varsayıyor (0.6C.14C ölçümü); eğitimde bu belirsizlik açıkça reddedilir.
fn check_size(m: &str, ops: &[Tok], n: usize) -> Result<(), Diag> {
    const SIZED: &[&str] = &[
        "mov", "add", "adc", "sub", "sbb", "cmp", "and", "or", "xor", "test", "inc", "dec",
        "neg", "not", "mul", "imul", "div", "idiv", "shl", "sal", "shr", "sar", "rol", "ror",
        "rcl", "rcr",
    ];
    if !SIZED.contains(&m) || !ops.contains(&Tok::Punct('[')) {
        return Ok(());
    }
    let shift = matches!(m, "shl" | "sal" | "shr" | "sar" | "rol" | "ror" | "rcl" | "rcr");
    let mut depth = 0;
    for t in ops {
        match t {
            Tok::Punct('[') => depth += 1,
            Tok::Punct(']') => depth -= 1,
            Tok::Id(s) if depth == 0 => {
                let w = s.to_ascii_lowercase();
                if w == "byte" || w == "word" {
                    return Ok(());
                }
                if REGS.contains(&w.as_str()) && !(shift && w == "cl") {
                    return Ok(());
                }
            }
            _ => {}
        }
    }
    Err(reject(
        n,
        "DENETIM:BOYUT_BELIRSIZ",
        "İşlem boyutu belirsiz: bellek işleneninden önce `byte` ya da `word` yaz.",
    ))
}

/// Tekrar sayısı: yalnız sabit sayı ve sınır altında.
fn repeat_count(t: Option<&Tok>, lim: u32, n: usize) -> Result<(), Diag> {
    let ok = match t {
        Some(Tok::Num(s)) => parse_num(s).is_some_and(|v| v <= lim as u64),
        _ => false,
    };
    if ok {
        Ok(())
    } else {
        Err(reject(
            n,
            "DENETIM:TEKRAR",
            format!("TIMES, RESB ve RESW sayısı en çok {lim} olan sabit bir sayı olmalı."),
        ))
    }
}

/// NASM sayı biçimlerinin alt kümesi: ondalık, 0x/..h onaltılık, 0b/..b ikili.
pub fn parse_num(s: &str) -> Option<u64> {
    let t = s.replace('_', "").to_ascii_lowercase();
    if let Some(h) = t.strip_prefix("0x") {
        return u64::from_str_radix(h, 16).ok();
    }
    if let Some(b) = t.strip_prefix("0b") {
        return u64::from_str_radix(b, 2).ok();
    }
    if let Some(h) = t.strip_suffix('h') {
        return u64::from_str_radix(h, 16).ok();
    }
    if let Some(b) = t.strip_suffix('b') {
        if b.chars().all(|c| c == '0' || c == '1') {
            return u64::from_str_radix(b, 2).ok();
        }
    }
    t.parse().ok()
}

struct Checked {
    text: String,
    org: u16,
    kinds: Vec<Option<Kind>>,
}

fn sanitize(src: &str, lim: &Limits) -> Result<Checked, Vec<Diag>> {
    if src.len() > lim.max_source_bytes {
        return Err(vec![reject(
            0,
            "DENETIM:BOYUT",
            format!("Kaynak en çok {} bayt olabilir.", lim.max_source_bytes),
        )]);
    }
    let lines: Vec<&str> = src.split('\n').collect();
    if lines.len() > lim.max_lines {
        return Err(vec![reject(
            0,
            "DENETIM:SATIR_SAYISI",
            format!("Kaynak en çok {} satır olabilir.", lim.max_lines),
        )]);
    }
    let mut errs = Vec::new();
    let mut out = Vec::with_capacity(lines.len());
    let mut kinds = Vec::with_capacity(lines.len());
    let mut org: Option<u16> = None;
    let mut emitted = false;
    for (i, raw) in lines.iter().enumerate() {
        let n = i + 1;
        let raw = raw.strip_suffix('\r').unwrap_or(raw);
        match check_line(raw, n, lim, &mut org, &mut emitted) {
            Ok((t, k)) => {
                out.push(t);
                kinds.push(k);
            }
            Err(d) => {
                errs.push(d);
                out.push(String::new());
                kinds.push(None);
            }
        }
    }
    if !errs.is_empty() {
        return Err(errs);
    }
    Ok(Checked {
        text: out.join("\n"),
        org: org.unwrap_or(0),
        kinds,
    })
}

fn check_line(
    raw: &str,
    n: usize,
    lim: &Limits,
    org: &mut Option<u16>,
    emitted: &mut bool,
) -> Result<(String, Option<Kind>), Diag> {
    if raw.chars().count() > lim.max_line_chars {
        return Err(reject(
            n,
            "DENETIM:SATIR_UZUN",
            format!("Satır en çok {} karakter olabilir.", lim.max_line_chars),
        ));
    }
    let code = split_comment(raw)
        .map_err(|_| reject(n, "DENETIM:TIRNAK", "Kapanmamış tırnak."))?;
    if let Some(c) = code.chars().find(|c| !c.is_ascii() || (c.is_control() && *c != '\t')) {
        return Err(reject(
            n,
            "DENETIM:ASCII",
            format!(
                "`{c}` karakteri yalnız yorumda kullanılabilir. Komut, etiket ve metinlerde ASCII kullan."
            ),
        ));
    }
    let toks = tokenize(code, n)?;
    if toks.is_empty() {
        return Ok((String::new(), None));
    }
    if toks[0] == Tok::Punct('[') {
        return Err(reject(
            n,
            "DENETIM:YONERGE",
            "Köşeli parantezle başlayan NASM yönergeleri kapalıdır.",
        ));
    }
    let mut k = 0;
    let mut label: Option<&str> = None;
    // etiket:  ya da  etiket db/dw/equ/... (iki noktasız)
    if let Tok::Id(s) = &toks[0] {
        let next_is_colon = toks.get(1) == Some(&Tok::Punct(':'));
        let next_word = toks.get(1).and_then(|t| t.lower());
        let w0 = s.to_ascii_lowercase();
        if next_is_colon && !SEGS.contains(&w0.as_str()) {
            label = Some(s);
            k = 2;
        } else if next_word.as_deref().is_some_and(|w| {
            DATA.contains(&w) || RESERVE.contains(&w) || w == "equ" || w == "times"
        }) && !is_keyword(&w0)
        {
            label = Some(s);
            k = 1;
        }
    }
    if let Some(l) = label {
        check_label(l, n)?;
    }
    let rest = &toks[k..];
    let label_text = label.map(|l| format!("{l}: ")).unwrap_or_default();
    if rest.is_empty() {
        return Ok((label_text, None));
    }
    let head = rest[0].lower().ok_or_else(|| {
        reject(n, "DENETIM:KOMUT", "Satır bir komut, veri tanımı ya da etiketle başlamalı.")
    })?;
    // Sabit çalışma kipi yönergeleri: yalnız 8086 / 16 bit değerleri, metne yazılmaz.
    match head.as_str() {
        "bits" => {
            if label.is_none() && rest.len() == 2 && rest[1] == Tok::Num("16".into()) {
                return Ok((String::new(), None));
            }
            return Err(reject(n, "DENETIM:BITS", "Yalnız `BITS 16` kullanılabilir."));
        }
        "cpu" => {
            if label.is_none() && rest.len() == 2 && rest[1] == Tok::Num("8086".into()) {
                return Ok((String::new(), None));
            }
            return Err(reject(n, "DENETIM:CPU", "Yalnız `CPU 8086` kullanılabilir."));
        }
        "org" => {
            let v = match rest {
                [_, Tok::Num(s)] => parse_num(s),
                _ => None,
            };
            return match v {
                Some(v) if label.is_none() && org.is_none() && !*emitted && v <= 0xFF00 => {
                    *org = Some(v as u16);
                    Ok((String::new(), None))
                }
                _ => Err(reject(
                    n,
                    "DENETIM:ORG",
                    "ORG yalnız bir kez, kod ve veriden önce, en çok FF00h değeriyle yazılabilir.",
                )),
            };
        }
        _ => {}
    }
    let mut j = 0;
    let mut prefix = Vec::new();
    if head == "times" {
        repeat_count(rest.get(1), lim.max_repeat, n)?;
        prefix.push(rest[0].text());
        prefix.push(rest[1].text());
        j = 2;
    }
    let body = &rest[j..];
    let w = body.first().and_then(|t| t.lower()).ok_or_else(|| {
        reject(n, "DENETIM:KOMUT", "Komut ya da veri tanımı bekleniyordu.")
    })?;
    let kind = if DATA.contains(&w.as_str()) {
        check_operands(&body[1..], n)?;
        Kind::Veri
    } else if RESERVE.contains(&w.as_str()) {
        if j > 0 {
            return Err(reject(n, "DENETIM:TEKRAR", "TIMES ile RESB/RESW birlikte kullanılamaz."));
        }
        repeat_count(body.get(1), lim.max_repeat, n)?;
        if body.len() != 2 {
            return Err(reject(n, "DENETIM:TEKRAR", "RESB/RESW yalnız bir sayı alır."));
        }
        Kind::Ayrilmis
    } else if w == "equ" {
        if label.is_none() || j > 0 {
            return Err(reject(n, "DENETIM:EQU", "EQU için satır başında bir ad gerekir."));
        }
        check_operands(&body[1..], n)?;
        return Ok((format!("{label_text}{}", join_tokens(body)), None));
    } else {
        // isteğe bağlı önekler, sonra 8086 komutu
        let mut p = 0;
        while let Some(x) = body.get(p).and_then(|t| t.lower()) {
            if PREFIXES.contains(&x.as_str()) || SEGS.contains(&x.as_str()) && body.get(p + 1) != Some(&Tok::Punct(':')) {
                p += 1;
            } else {
                break;
            }
        }
        let m = body.get(p).and_then(|t| t.lower()).unwrap_or_default();
        if !MNEMONICS.contains(&m.as_str()) {
            if let Some(msg) = forbidden_word(&m) {
                return Err(reject(n, &format!("DENETIM:SOZCUK:{m}"), msg));
            }
            let shown = body.get(p).map(|t| t.text()).unwrap_or_default();
            return Err(reject(
                n,
                "DENETIM:KOMUT",
                format!("`{shown}` 8086 komutu ya da izinli bir yönerge değil."),
            ));
        }
        check_operands(&body[p + 1..], n)?;
        check_size(&m, &body[p + 1..], n)?;
        Kind::Komut
    };
    *emitted = true;
    let mut text = label_text;
    if !prefix.is_empty() {
        text.push_str(&prefix.join(" "));
        text.push(' ');
    }
    text.push_str(&join_tokens(body));
    Ok((text, Some(kind)))
}

fn join_tokens(t: &[Tok]) -> String {
    let mut s = String::new();
    for (i, x) in t.iter().enumerate() {
        if i == 1 {
            s.push(' ');
        } else if i > 1 {
            let prev = &t[i - 1];
            let glue = matches!(x, Tok::Punct(_)) || matches!(prev, Tok::Punct(_));
            if !glue {
                s.push(' ');
            }
        }
        s.push_str(&x.text());
    }
    s
}

// ---------------------------------------------------------------- 2. Yalıtılmış çalıştırma

/// NASM ikilisinin varsayılan yolu (yalnız `gelistirme-nasm` özelliğiyle): PRAXBYTE_NASM ya da
/// ext/nasm/acik/nasm-3.02/nasm.exe. Masaüstü uygulaması yolu `Limits::nasm` ile kendisi verir.
#[cfg(feature = "gelistirme-nasm")]
pub fn nasm_path() -> PathBuf {
    std::env::var_os("PRAXBYTE_NASM")
        .map(PathBuf::from)
        .unwrap_or_else(|| {
            std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("ext/nasm/acik/nasm-3.02/nasm.exe")
        })
}

/// Özellik kapalıyken varsayılan yol yoktur: `Limits::nasm` verilmezse derleme `Butunluk`
/// hatasıyla reddedilir (geliştirme klasörüne ya da ortam değişkenine düşülmez).
#[cfg(not(feature = "gelistirme-nasm"))]
pub fn nasm_path() -> PathBuf {
    PathBuf::new()
}

#[cfg(windows)]
pub(crate) mod job {
    use std::ffi::c_void;

    #[repr(C)]
    #[derive(Default)]
    struct Basic {
        per_process_user_time: i64,
        per_job_user_time: i64,
        limit_flags: u32,
        min_ws: usize,
        max_ws: usize,
        active_process_limit: u32,
        affinity: usize,
        priority_class: u32,
        scheduling_class: u32,
    }
    #[repr(C)]
    #[derive(Default)]
    struct Extended {
        basic: Basic,
        io: [u64; 6],
        process_memory_limit: usize,
        job_memory_limit: usize,
        peak_process_memory: usize,
        peak_job_memory: usize,
    }
    extern "system" {
        fn CreateJobObjectW(attr: *mut c_void, name: *const u16) -> isize;
        fn SetInformationJobObject(job: isize, class: i32, info: *mut c_void, len: u32) -> i32;
        fn QueryInformationJobObject(
            job: isize,
            class: i32,
            info: *mut c_void,
            len: u32,
            ret: *mut u32,
        ) -> i32;
            fn TerminateJobObject(job: isize, code: u32) -> i32;
        fn CloseHandle(h: isize) -> i32;
    }

    /// JOBOBJECT_BASIC_AND_IO_ACCOUNTING_INFORMATION
    #[repr(C)]
    #[derive(Default)]
    struct Accounting {
        times: [i64; 4],
        page_faults: u32,
        total_processes: u32,
        active_processes: u32,
        terminated_processes: u32,
        /// IO_COUNTERS: okuma/yazma/diğer işlem sayısı, okuma/yazma/diğer aktarılan bayt.
        io: [u64; 6],
    }

    const ACCOUNTING_IO: i32 = 8;
    const EXTENDED: i32 = 9;
    const UI: i32 = 4;
    const LIMIT_ACTIVE_PROCESS: u32 = 0x8;
    const LIMIT_PROCESS_MEMORY: u32 = 0x100;
    const LIMIT_DIE_ON_UNHANDLED_EXCEPTION: u32 = 0x400;
    const LIMIT_KILL_ON_JOB_CLOSE: u32 = 0x2000;
    const LIMIT_PROCESS_TIME: u32 = 0x2;
    /// Masaüstü, pano, sistem ayarları, genel atomlar, USER tanıtıcıları, ekran ayarları, çıkış.
    const UI_ALL: u32 = 0xFF;

    pub struct Job(isize);

    impl Job {
        /// Tek süreçli, bellek ve CPU süresi sınırlı, kapanınca süreci öldüren iş nesnesi.
        pub fn new(memory: usize, cpu_100ns: i64) -> std::io::Result<Job> {
            let h = unsafe { CreateJobObjectW(std::ptr::null_mut(), std::ptr::null()) };
            if h == 0 {
                return Err(std::io::Error::last_os_error());
            }
            let job = Job(h);
            let mut info = Extended::default();
            info.basic.limit_flags = LIMIT_ACTIVE_PROCESS
                | LIMIT_PROCESS_MEMORY
                | LIMIT_DIE_ON_UNHANDLED_EXCEPTION
                | LIMIT_KILL_ON_JOB_CLOSE
                | LIMIT_PROCESS_TIME;
            info.basic.active_process_limit = 1;
            info.basic.per_process_user_time = cpu_100ns;
            info.process_memory_limit = memory;
            let ok = unsafe {
                SetInformationJobObject(
                    h,
                    EXTENDED,
                    &mut info as *mut _ as *mut c_void,
                    std::mem::size_of::<Extended>() as u32,
                )
            };
            if ok == 0 {
                return Err(std::io::Error::last_os_error());
            }
            let mut ui = UI_ALL;
            unsafe { SetInformationJobObject(h, UI, &mut ui as *mut _ as *mut c_void, 4) };
            Ok(job)
        }

        /// Süreç oluşturulurken iş listesine (PROC_THREAD_ATTRIBUTE_JOB_LIST) verilir.
        pub fn handle(&self) -> isize {
            self.0
        }

        pub fn kill(&self) {
            unsafe { TerminateJobObject(self.0, 1) };
        }

        /// 0.6C.14F.2: iş nesnesindeki süreçlerin şimdiye kadar yazdığı toplam bayt (G/Ç
        /// sayacı; dosya, boru ve konsol yazımları). Bellek eşlemeli dosya yazımları sayılmaz.
        pub fn written_bytes(&self) -> u64 {
            let mut info = Accounting::default();
            let mut ret = 0u32;
            let ok = unsafe {
                QueryInformationJobObject(
                    self.0,
                    ACCOUNTING_IO,
                    &mut info as *mut _ as *mut c_void,
                    std::mem::size_of::<Accounting>() as u32,
                    &mut ret,
                )
            };
            if ok == 0 {
                0
            } else {
                info.io[4]
            }
        }

        pub fn peak_memory(&self) -> usize {
            let mut info = Extended::default();
            let mut ret = 0u32;
            unsafe {
                QueryInformationJobObject(
                    self.0,
                    EXTENDED,
                    &mut info as *mut _ as *mut c_void,
                    std::mem::size_of::<Extended>() as u32,
                    &mut ret,
                )
            };
            info.peak_process_memory
        }
    }

    impl Drop for Job {
        fn drop(&mut self) {
            unsafe { CloseHandle(self.0) };
        }
    }

    /// 0.7.3A bulgusu: iş nesnesinin süreç başına CPU sınırı süreci hangi çıkış koduyla
    /// durdurur ve bu sırada duvar saati sınırı geçmiş midir? `kum::calistir` CPU sınırı
    /// için `0x705` (ERROR_NOT_ENOUGH_QUOTA) bekler; sınıflama ayrıca "sıfırdan farklı çıkış
    /// ve süre >= sınır" koşuluyla zaman aşımı verir. Bu sınama yalnız iş nesnesini ölçer;
    /// yürütme koduna dokunmaz. Sentetik süreç: cmd.exe'nin yerleşik boş döngüsü (alt süreç,
    /// dosya veya ağ kullanmaz).
    #[cfg(test)]
    mod cpu_siniri {
        use super::*;
        use std::os::windows::io::AsRawHandle;
        use std::time::{Duration, Instant};

        extern "system" {
            fn AssignProcessToJobObject(job: isize, process: isize) -> i32;
        }

        #[test]
        fn cpu_siniri_cikis_kodu_ve_duvar_suresi() {
            let sinir = Duration::from_millis(300);
            let job = Job::new(64 << 20, (sinir.as_nanos() / 100) as i64).unwrap();
            let t = Instant::now();
            let mut c = std::process::Command::new(
                std::env::var_os("ComSpec").unwrap_or_else(|| "cmd.exe".into()),
            )
            .args(["/d", "/c", "for /L %i in (0,0,1) do @rem"])
            .stdin(std::process::Stdio::null())
            .stdout(std::process::Stdio::null())
            .stderr(std::process::Stdio::null())
            .spawn()
            .unwrap();
            let ok = unsafe { AssignProcessToJobObject(job.handle(), c.as_raw_handle() as isize) };
            if ok == 0 {
                let _ = c.kill();
                panic!("iş nesnesine atanamadı: {}", std::io::Error::last_os_error());
            }
            // Sınır çalışmazsa sınama sonsuza kadar beklemesin.
            let mut durum = None;
            while t.elapsed() < Duration::from_secs(30) {
                if let Some(s) = c.try_wait().unwrap() {
                    durum = Some(s);
                    break;
                }
                std::thread::sleep(Duration::from_millis(5));
            }
            let sure = t.elapsed();
            let Some(durum) = durum else {
                job.kill();
                panic!("CPU sınırı 30 sn içinde süreci durdurmadı");
            };
            let kod = durum.code().unwrap() as u32;
            eprintln!("CPU sınırı: çıkış {kod:#x}, duvar {sure:?} (sınır {sinir:?})");
            // Gözlenen: STATUS_QUOTA_EXCEEDED, 0x705 değil.
            assert_eq!(kod, 0xC000_0044);
            assert_ne!(kod, 0x705);
            // Tek iş parçacıklı süreçte CPU süresi duvar süresini geçemez; bu yüzden durdurma
            // anında süre >= sınır olur ve kum::calistir'in ikinci koşulu zaman aşımı verir.
            assert!(sure >= sinir, "{sure:?} < {sinir:?}");
        }
    }
}

/// Sabitlenmiş NASM 3.02 win64 nasm.exe özeti (rapor 0029, `nasm/hazirla-nasm.ps1`).
pub const NASM_SHA256: &str = "04EC2385879F7E1C45DBE76C4020970555DE48EEB97C23F59620EDE061328F51";

pub fn nasm_ikili() -> crate::kum::Ikili {
    crate::kum::Ikili {
        yol: nasm_path(),
        sha256: NASM_SHA256.into(),
    }
}

// ---------------------------------------------------------------- 3. Tanı ve eşleme

/// NASM iletisine Türkçe açıklama. Bilinmeyen iletide özgün metin korunur.
pub fn turkce(msg: &str) -> String {
    let m = msg.to_ascii_lowercase();
    let t = if m.contains("no instruction for this cpu level") {
        "Bu komut ya da işlenen biçimi 8086'da yok (80186 ve sonrası)."
    } else if m.contains("not defined") || m.contains("undefined") {
        "Tanımsız etiket ya da sembol."
    } else if m.contains("redefined") || m.contains("defined more than once") {
        "Aynı etiket birden fazla kez tanımlanmış."
    } else if m.contains("operation size not specified") {
        "İşlem boyutu belirsiz: `byte` ya da `word` yaz."
    } else if m.contains("mismatch in operand sizes") {
        "İşlenen boyutları uyuşmuyor (8 bit ile 16 bit karışık)."
    } else if m.contains("effective address") || m.contains("impossible combination of address sizes") {
        "Geçersiz bellek adresi. 8086'da yalnız BX, BP, SI, DI ve izinli birleşimleri kullanılabilir."
    } else if m.contains("invalid combination of opcode and operands") {
        "Bu komut bu işlenenlerle kullanılamaz."
    } else if m.contains("out of range") {
        "Atlama hedefi çok uzak (kısa atlama −128…+127 bayt)."
    } else if m.contains("division by zero") {
        "Sıfıra bölme."
    } else if m.contains("label, instruction or prefix expected") {
        "Satırın başında bir komut ya da etiket bekleniyordu. NASM'in ayırdığı bir ad etiket olarak kullanılmış olabilir."
    } else if m.contains("instruction expected") {
        "Komut bekleniyordu."
    } else if m.contains("expression syntax error")
        || m.contains("expected")
        || m.contains("parser")
        || m.contains("syntax")
    {
        "Sözdizimi hatası."
    } else if m.contains("alone on a line without a colon") {
        "Etiketten sonra iki nokta (:) koyun."
    } else if m.contains("byte data exceeds bounds") || m.contains("word data exceeds bounds") || m.contains("exceeds bounds") {
        "Değer bu veri boyutuna sığmıyor."
    } else if m.contains("limit") {
        "NASM işlem sınırı aşıldı."
    } else {
        "NASM tanısı (özgün iletiye bak)."
    };
    t.into()
}

/// `kaynak.asm:12: error: ...` satırlarını kullanıcı satırına bağlar.
fn parse_diags(text: &str) -> Vec<Diag> {
    let mut v = Vec::new();
    for line in text.lines() {
        let Some(rest) = line.strip_prefix("kaynak.asm:") else {
            if !line.trim().is_empty() {
                v.push(Diag {
                    satir: 0,
                    uyari: !line.contains("error"),
                    kaynak: Origin::Nasm,
                    mesaj: turkce(line),
                    ozgun: line.into(),
                });
            }
            continue;
        };
        let (num, msg) = rest.split_once(':').unwrap_or(("0", rest));
        let nasm_line: usize = num.trim().parse().unwrap_or(0);
        let msg = msg.trim();
        let uyari = msg.starts_with("warning");
        v.push(Diag {
            satir: nasm_line.saturating_sub(HEADER_LINES),
            uyari,
            kaynak: Origin::Nasm,
            mesaj: turkce(msg),
            ozgun: msg.into(),
        });
    }
    v
}

/// Liste satırları: (NASM satırı, adres). Devam satırları atlanır.
fn parse_listing(text: &str) -> Vec<(usize, u32)> {
    let mut v: Vec<(usize, u32)> = Vec::new();
    for l in text.lines() {
        let mut it = l.split_whitespace();
        let (Some(a), Some(b)) = (it.next(), it.next()) else {
            continue;
        };
        let (Ok(line), true) = (a.parse::<usize>(), b.len() == 8) else {
            continue;
        };
        let Ok(addr) = u32::from_str_radix(b, 16) else {
            continue;
        };
        if v.last().is_some_and(|x| x.0 == line) {
            continue;
        }
        v.push((line, addr));
    }
    v
}

fn parse_map(text: &str) -> Vec<(String, u16)> {
    let mut v = Vec::new();
    let mut in_text = false;
    for l in text.lines() {
        if l.starts_with("---- Section") {
            in_text = true;
            continue;
        }
        if !in_text {
            continue;
        }
        let p: Vec<&str> = l.split_whitespace().collect();
        if p.len() == 3 {
            if let Ok(a) = u32::from_str_radix(p[0], 16) {
                v.push((p[2].to_string(), a as u16));
            }
        }
    }
    v
}

// ---------------------------------------------------------------- Ana arayüz

/// Yalnız ön denetim (NASM çalıştırılmaz). Ölçüm ve anlık editör denetimi için.
pub fn denetle(src: &str, lim: &Limits) -> Result<(), Vec<Diag>> {
    sanitize(src, lim).map(|_| ())
}

pub fn assemble(src: &str, lim: &Limits) -> Result<Program, Failure> {
    assemble_cancel(src, lim, &AtomicBool::new(false))
}

pub fn assemble_cancel(src: &str, lim: &Limits, cancel: &AtomicBool) -> Result<Program, Failure> {
    let ck = sanitize(src, lim).map_err(Failure::Reddedildi)?;
    let header = format!(
        "[bits 16]\n[cpu 8086]\n[org {}]\n[map symbols harita.txt]\n",
        ck.org
    );
    debug_assert_eq!(header.lines().count(), HEADER_LINES);
    let kaynak = format!("{header}{}\n", ck.text);
    let ikili = lim.nasm.clone().unwrap_or_else(nasm_ikili);
    let sinir = crate::kum::Sinirlar {
        sure: lim.timeout,
        bellek: lim.memory,
        cikti_dosyasi: 4 << 20,
        kok: lim.temp_root.clone(),
        ..Default::default()
    };
    let args = [
        "-a", // önişlemci kapalı
        "-f", "bin",
        "-o", "cikti.bin",
        "-l", "liste.txt",
        "-Z", "tani.txt",
        "--limit-passes", "50",
        "--limit-stalled-passes", "20",
        "--limit-eval", "64",
        "--limit-lines", "20000",
        "kaynak.asm",
    ];
    let gorev = crate::kum::Gorev {
        ikili: &ikili,
        argumanlar: &args,
        girdiler: &[("kaynak.asm", kaynak.as_bytes())],
        ciktilar: &["cikti.bin", "liste.txt", "harita.txt", "tani.txt"],
        ortam: &[], // NASMENV ve diğer ortam değişkenleri aktarılmaz
        sinir: &sinir,
    };
    use crate::kum::KumHata as K;
    let run = crate::kum::calistir(&gorev, cancel).map_err(|e| match e {
        K::ZamanAsimi => Failure::ZamanAsimi,
        K::Iptal => Failure::Iptal,
        K::CiktiSiniri(m) => Failure::Sinir(format!("NASM çıktısı çok büyük: {m}")),
        K::DiskSiniri(m) => Failure::Sinir(format!("Derleme çalışma alanı disk sınırını aştı: {m}")),
        K::Butunluk(m) => Failure::Butunluk(format!(
            "NASM ikilisi doğrulanamadı, derleme yapılmadı ({m}). Uygulamayı yeniden kur; geliştirmede crates\\lab8086\\nasm\\hazirla-nasm.ps1 çalıştır."
        )),
        K::Yalitim(m) => Failure::Yalitim(format!("Yalıtım kurulamadı, derleme yapılmadı ({m}).")),
        K::Sistem(m) => Failure::Sistem(m),
    })?;
    let dosya = |ad: &str| -> Option<Vec<u8>> {
        run.dosyalar.iter().find(|d| d.0 == ad).and_then(|d| d.1.clone())
    };
    let tani = String::from_utf8_lossy(&dosya("tani.txt").unwrap_or_default()).into_owned();
    let diags = parse_diags(&tani);
    let (errors, warnings): (Vec<Diag>, Vec<Diag>) = diags.into_iter().partition(|d| !d.uyari);
    if run.cikis != 0 || !errors.is_empty() {
        if errors.is_empty() {
            return Err(Failure::Sinir(format!(
                "NASM beklenmedik biçimde sonlandı (çıkış 0x{:X}); bellek ya da süre sınırı olabilir.",
                run.cikis
            )));
        }
        return Err(Failure::Hatalar(errors));
    }
    let eksik = |ad: &str| Failure::Sistem(format!("NASM {ad} dosyasını üretmedi"));
    let bytes = dosya("cikti.bin").ok_or_else(|| eksik("cikti.bin"))?;
    let size = bytes.len();
    if size + ck.org as usize > lim.max_output {
        return Err(Failure::Sinir(format!(
            "Makine kodu {size} bayt; ORG ile birlikte en çok {} bayt olabilir.",
            lim.max_output
        )));
    }
    let listing = String::from_utf8_lossy(&dosya("liste.txt").ok_or_else(|| eksik("liste.txt"))?).into_owned();
    let map = String::from_utf8_lossy(&dosya("harita.txt").ok_or_else(|| eksik("harita.txt"))?).into_owned();
    let end = ck.org as u32 + bytes.len() as u32;
    let mut rows: Vec<(usize, u32)> = parse_listing(&listing)
        .into_iter()
        .filter(|(l, _)| *l > HEADER_LINES)
        .map(|(l, a)| (l - HEADER_LINES, a))
        .collect();
    rows.sort_by_key(|r| (r.1, r.0));
    // Liste adresleri bölüm başına görelidir; ORG eklenir.
    for r in rows.iter_mut() {
        r.1 += ck.org as u32;
    }
    let mut satirlar = Vec::new();
    for (i, &(line, addr)) in rows.iter().enumerate() {
        let next = rows.get(i + 1).map(|r| r.1).unwrap_or(end);
        let Some(Some(tur)) = ck.kinds.get(line - 1) else {
            continue;
        };
        satirlar.push(LineMap {
            satir: line,
            adres: addr as u16,
            uzunluk: (next.saturating_sub(addr)) as u16,
            tur: *tur,
        });
    }
    satirlar.sort_by_key(|l| l.satir);
    Ok(Program {
        bytes,
        org: ck.org,
        satirlar,
        etiketler: parse_map(&map),
        uyarilar: warnings,
        nasm_tepe_bellek: run.tepe_bellek,
    })
}

/// Ardışık derlemeler: başarısız derleme önceki programı geçersiz kılar, eski çıktı
/// yanlışlıkla çalıştırılamaz.
#[derive(Default)]
pub struct Derleyici {
    pub limits: Limits,
    son: Option<Program>,
}

impl Derleyici {
    pub fn derle(&mut self, src: &str) -> Result<&Program, Failure> {
        self.son = None;
        let p = assemble(src, &self.limits)?;
        self.son = Some(p);
        Ok(self.son.as_ref().unwrap())
    }

    /// Çalıştırılabilir son program; son derleme başarısızsa yok.
    pub fn calistirilabilir(&self) -> Option<&Program> {
        self.son.as_ref()
    }
}
