//! SingleStepTests 8086 v2 (MOO 1.2) okuyucusu ve komut düzeyi karşılaştırma.
//! Biçim: https://github.com/dbalsom/moo/blob/main/doc/moo_format_v1.md
//! Çevrim (CYCL) verisi okunmaz; komut sonucu karşılaştırılır.

use std::collections::HashSet;
use std::io::Read;

use marty_core::cpu_common::{Cpu, CpuAddress, CpuDispatch, CpuType, Register16 as R, StepResult};

/// MOO yazmaç sırası.
pub const REG_NAMES: [&str; 14] = [
    "ax", "bx", "cx", "dx", "cs", "ss", "ds", "es", "sp", "bp", "si", "di", "ip", "flags",
];

#[derive(Clone, Debug, Default)]
pub struct State {
    pub regs: [Option<u16>; 14],
    pub mask: [Option<u16>; 14],
    pub ram: Vec<(u32, u8)>,
    pub queue: Vec<u8>,
}

#[derive(Clone, Debug, Default)]
pub struct Test {
    pub index: u32,
    pub name: String,
    pub bytes: Vec<u8>,
    pub init: State,
    pub fina: State,
    pub hash: String,
}

pub struct MooFile {
    pub cpu_id: String,
    pub file_mask: [Option<u16>; 14],
    pub tests: Vec<Test>,
}

fn u16le(b: &[u8], i: usize) -> u16 {
    u16::from_le_bytes([b[i], b[i + 1]])
}
fn u32le(b: &[u8], i: usize) -> u32 {
    u32::from_le_bytes([b[i], b[i + 1], b[i + 2], b[i + 3]])
}

/// (tür, yük) parçaları.
fn chunks(b: &[u8]) -> Vec<(&str, &[u8])> {
    let mut out = Vec::new();
    let mut i = 0;
    while i + 8 <= b.len() {
        let id = std::str::from_utf8(&b[i..i + 4]).unwrap_or("????");
        let len = u32le(b, i + 4) as usize;
        out.push((id, &b[i + 8..i + 8 + len]));
        i += 8 + len;
    }
    out
}

fn regs(p: &[u8]) -> [Option<u16>; 14] {
    let bits = u16le(p, 0);
    let mut r = [None; 14];
    let mut o = 2;
    for (k, slot) in r.iter_mut().enumerate() {
        if bits & (1 << k) != 0 {
            *slot = Some(u16le(p, o));
            o += 2;
        }
    }
    r
}

fn state(p: &[u8]) -> State {
    let mut s = State::default();
    for (id, d) in chunks(p) {
        match id {
            "REGS" => s.regs = regs(d),
            "RMSK" => s.mask = regs(d),
            "RAM " => {
                let n = u32le(d, 0) as usize;
                s.ram = (0..n)
                    .map(|k| (u32le(d, 4 + k * 5), d[4 + k * 5 + 4]))
                    .collect();
            }
            "QUEU" => {
                let n = u32le(d, 0) as usize;
                s.queue = d[4..4 + n].to_vec();
            }
            _ => {}
        }
    }
    s
}

pub fn read_moo_gz(path: &std::path::Path) -> MooFile {
    let mut raw = Vec::new();
    flate2::read::GzDecoder::new(std::fs::File::open(path).expect("dosya"))
        .read_to_end(&mut raw)
        .expect("gzip");
    let mut f = MooFile {
        cpu_id: String::new(),
        file_mask: [None; 14],
        tests: Vec::new(),
    };
    for (id, d) in chunks(&raw) {
        match id {
            "MOO " => f.cpu_id = String::from_utf8_lossy(&d[8..12]).trim().to_string(),
            "RMSK" => f.file_mask = regs(d),
            "TEST" => {
                let mut t = Test {
                    index: u32le(d, 0),
                    ..Default::default()
                };
                for (sid, sd) in chunks(&d[4..]) {
                    match sid {
                        "NAME" => {
                            t.name =
                                String::from_utf8_lossy(&sd[4..4 + u32le(sd, 0) as usize]).into()
                        }
                        "BYTS" => t.bytes = sd[4..4 + u32le(sd, 0) as usize].to_vec(),
                        "INIT" => t.init = state(sd),
                        "FINA" => t.fina = state(sd),
                        "HASH" => t.hash = sd.iter().map(|x| format!("{x:02x}")).collect(),
                        _ => {}
                    }
                }
                f.tests.push(t);
            }
            _ => {}
        }
    }
    f
}

fn reg_id(k: usize) -> Option<R> {
    Some(match k {
        0 => R::AX,
        1 => R::BX,
        2 => R::CX,
        3 => R::DX,
        4 => R::CS,
        5 => R::SS,
        6 => R::DS,
        7 => R::ES,
        8 => R::SP,
        9 => R::BP,
        10 => R::SI,
        11 => R::DI,
        _ => return None,
    })
}

pub fn linear(seg: u16, off: u16) -> u32 {
    (((seg as u32) << 4) + off as u32) & 0xF_FFFF
}

#[derive(Debug, Default)]
pub struct Outcome {
    pub steps: usize,
    /// Boşsa geçti.
    pub diffs: Vec<String>,
}

pub struct Runner {
    cpu: CpuDispatch,
    zero: Vec<u8>,
}

impl Default for Runner {
    fn default() -> Self {
        Self::new()
    }
}

impl Runner {
    pub fn new() -> Runner {
        let cpu = marty_core::cpu_common::builder::CpuBuilder::new()
            .with_cpu_type(CpuType::Intel8086)
            .build()
            .expect("8086");
        Runner {
            cpu,
            zero: vec![0; 0x10_0000],
        }
    }

    /// Bir testi çalıştırır. `use_queue`: başlangıç kuyruğunu MartyPC'ye yükle.
    pub fn run(&mut self, t: &Test, file_mask: &[Option<u16>; 14], use_queue: bool) -> Outcome {
        let cpu = &mut self.cpu;
        // Bellek: sıfırla (son bayt dahil), başlangıç baytlarını yaz.
        cpu.bus_mut()
            .copy_from(&self.zero, 0, 0, false)
            .expect("sıfırlama");
        for &(a, v) in &t.init.ram {
            cpu.bus_mut().write_u8(a as usize, v, 0).expect("ram");
        }
        let ini = |k: usize| t.init.regs[k].expect("başlangıç yazmacı");
        let (cs, ip) = (ini(4), ini(12));
        cpu.set_end_address(CpuAddress::Flat(0x1F_FFFF));
        cpu.set_reset_vector(CpuAddress::Segmented(cs, ip));
        // Dolu kuyruk sıfırlamada yüklenir (PC kuyruk uzunluğu kadar ileri alınır).
        // Boş içerikle çağırmak MartyPC'de kuyruk boşaltmayı atlatıp ilk adımı
        // sonsuza dek bekletiyor (0026, düzenek hatası); boşsa hiç çağrılmaz.
        if use_queue && !t.init.queue.is_empty() {
            cpu.set_queue_contents(&t.init.queue, true);
        }
        cpu.reset();
        for k in 0..12 {
            if let Some(r) = reg_id(k) {
                cpu.set_register16(r, ini(k));
            }
        }
        cpu.set_flags(ini(13));
        if std::env::var("SST_ADIM").is_ok() {
            eprintln!(
                "kurulum bitti kuyruk {:02X?} bayt {:02X?} başlangıç {:04X}:{:04X} bayrak {:04X}",
                t.init.queue,
                t.bytes,
                cs,
                ip,
                ini(13)
            );
        }

        let fin = |k: usize| t.fina.regs[k].unwrap_or_else(|| ini(k));
        let target = linear(fin(4), fin(12));
        let mut out = Outcome::default();
        // 0.6C.14B.3: SST_KANCA ayarlıysa bellek yazma kancası açık yürütülür ve kayıtlar
        // başlangıç belleğine uygulanınca son bellek (1 MiB) aynen çıkmalı.
        let hook = std::env::var("SST_KANCA").is_ok();
        if hook {
            cpu.bus_mut()
                .set_write_log(Some(marty_core::bus::WriteLog::default()));
        }
        loop {
            match cpu.step(false) {
                Ok((StepResult::ProgramEnd, _)) => {
                    out.diffs.push("beklenmeyen ProgramEnd".into());
                    break;
                }
                Ok(_) => {
                    if let Err(e) = cpu.step_finish(None) {
                        out.diffs.push(format!("step_finish hatası: {e:?}"));
                        break;
                    }
                }
                Err(e) => {
                    out.diffs.push(format!("step hatası: {e:?}"));
                    break;
                }
            }
            out.steps += 1;
            if std::env::var("SST_ADIM").is_ok() && out.steps < 40 {
                eprintln!(
                    "adım {} {:04X}:{:04X} rep={} hedef {:05X}",
                    out.steps,
                    cpu.get_register16(R::CS),
                    cpu.get_ip(),
                    cpu.in_rep(),
                    target
                );
            }
            let here = linear(cpu.get_register16(R::CS), cpu.get_ip());
            if !cpu.in_rep() && here == target {
                break;
            }
            if out.steps >= 5000 {
                out.diffs
                    .push("adım sınırı: hedef CS:IP'ye ulaşılmadı".into());
                break;
            }
        }

        if hook {
            let log = cpu.bus_mut().set_write_log(None).expect("kanca");
            let mut sim = self.zero.clone();
            for &(a, v) in &t.init.ram {
                sim[a as usize] = v;
            }
            for w in &log.entries {
                if sim[w.addr as usize] != w.old {
                    out.diffs.push(format!("kanca eski değer {:05X}", w.addr));
                }
                sim[w.addr as usize] = w.new;
            }
            let mut now = cpu.bus().peek_range(0, 0xF_FFFF).expect("bellek").to_vec();
            now.push(cpu.bus().peek_u8(0xF_FFFF).expect("bellek"));
            if std::env::var("SST_BOZ").as_deref() == Ok("kanca") {
                if let Some(w) = log.entries.iter().rev().find(|w| w.old != w.new) {
                    sim[w.addr as usize] = w.old;
                }
            }
            if sim != now {
                out.diffs.push("kanca: kayıtlar son belleği açıklamıyor".into());
            }
        }
        // Düzenek öz denetimi: SST_BOZ ayarlıysa sonucu bilerek boz (karşılaştırma yakalamalı).
        match std::env::var("SST_BOZ").as_deref() {
            Ok("yazmac") => {
                let v = cpu.get_register16(R::DX);
                cpu.set_register16(R::DX, v ^ 0x0100);
            }
            Ok("bellek") => {
                let _ = cpu.bus_mut().write_u8(0x0_0400, 0xA5, 0);
            }
            Ok("bayrak") => {
                let f = cpu.get_flags();
                cpu.set_flags(f ^ 0x0001);
            }
            _ => {}
        }
        // Yazmaçlar (maske: dosya ya da test RMSK; bit 1 = karşılaştır).
        for k in 0..14 {
            let want = fin(k);
            let got = match k {
                12 => cpu.get_ip(),
                13 => cpu.get_flags(),
                _ => cpu.get_register16(reg_id(k).unwrap()),
            };
            let m = t.fina.mask[k].or(file_mask[k]).unwrap_or(0xFFFF);
            if (want & m) != (got & m) {
                out.diffs.push(format!(
                    "{} beklenen {:04X} bulunan {:04X} maske {:04X}",
                    REG_NAMES[k], want, got, m
                ));
            }
        }
        // Bellek: son durumdaki baytlar; listede olmayan başlangıç baytları değişmemeli;
        // geri kalan her yer sıfır kalmalı (beklenmeyen yazım).
        let mut expected: Vec<(u32, u8)> = t.fina.ram.clone();
        let listed: HashSet<u32> = t.fina.ram.iter().map(|e| e.0).collect();
        expected.extend(t.init.ram.iter().filter(|e| !listed.contains(&e.0)));
        let mut known = HashSet::new();
        for (a, v) in expected {
            known.insert(a);
            let got = cpu.bus().peek_u8(a as usize).unwrap_or(0);
            if got != v {
                out.diffs
                    .push(format!("bellek {a:05X} beklenen {v:02X} bulunan {got:02X}"));
            }
        }
        let mem = cpu.bus().peek_range(0, 0xF_FFFF).expect("bellek");
        for (a, &v) in mem.iter().enumerate() {
            if v != 0 && !known.contains(&(a as u32)) {
                out.diffs.push(format!("beklenmeyen yazım {a:05X}={v:02X}"));
            }
        }
        out
    }
}
