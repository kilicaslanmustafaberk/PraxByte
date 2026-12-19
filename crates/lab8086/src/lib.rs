//! PraxByte gerçek 8086 laboratuvarı çekirdeği (0.6C.14G, K46).
//!
//! MartyPC `marty_core` Intel 8086 çekirdeğini tam PC olmadan (BIOS, ROM, disk, aygıt yok)
//! sürer. İçerik: çekirdek sarmalayıcısı (`Machine`), sanal portlar, geri adım günlüğü
//! (`kanca`), bayrak etkisi modeli (`bayrak`), kısıtlı ve yalıtılmış NASM (`nasm`, `kum`) ve
//! oturum katmanı (`lab`). Masaüstü uygulaması (`apps/desktop/src-tauri`) ve araştırma
//! prototipi (`research/cpu-fizibilite/marty-prototip`) bu sandığı kullanır.
//!
//! MartyPC yamaları `yama/`, NASM ikilisi `nasm/hazirla-nasm.ps1` ile hazırlanır (`ext/`,
//! Git'e girmez). Araştırma sınamaları prototipte kalır.

pub mod bayrak;
pub mod nasm;
#[cfg(windows)]
pub mod kum;
#[cfg(windows)]
pub mod lab;

use marty_core::cpu_common::{
    builder::CpuBuilder, Cpu, CpuAddress, CpuDispatch, CpuError, CpuType, Register16, Register8,
    StepResult,
};

/// Kod ve verinin konduğu varsayılan yer: 0100:0000 (doğrusal 01000h).
pub const CODE_SEG: u16 = 0x0100;

/// Bir komut sınırındaki görünür durum. Karşılaştırma ve tekrar sınaması için.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Snapshot {
    pub ax: u16,
    pub bx: u16,
    pub cx: u16,
    pub dx: u16,
    pub sp: u16,
    pub bp: u16,
    pub si: u16,
    pub di: u16,
    pub cs: u16,
    pub ds: u16,
    pub es: u16,
    pub ss: u16,
    pub ip: u16,
    pub flags: u16,
    pub instructions: u64,
    /// 0.6C.14D.3: HLT ile durmuş mu (Some(IF)). Geri adımda durum bununla geri gelir.
    pub durdu: Option<bool>,
}

/// 0.6C.14D.3: işlemcinin sarmalayıcı düzeyindeki durumu. Arayüzde gösterilebilir.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Durum {
    /// Sonraki komut yürütülebilir.
    Hazir,
    /// IP programın son baytının arkasına ulaştı.
    ProgramSonu,
    /// HLT yürütüldü. `kesmeler_acik` HLT anındaki IF bayrağıdır.
    Durdu { kesmeler_acik: bool },
}

impl Durum {
    /// Türkçe açıklama. Gerçekte olmayan kesme kaynağı varmış gibi anlatılmaz.
    pub fn aciklama(&self) -> &'static str {
        match self {
            Durum::Hazir => "İşlemci sonraki komutu yürütmeye hazır.",
            Durum::ProgramSonu => "Program sona erdi: IP programın son komutunun arkasına ulaştı.",
            Durum::Durdu { kesmeler_acik: false } => {
                "HLT yürütüldü ve kesmeler kapalı (IF = 0). Gerçek 8086 bu durumdan yalnız NMI ya da \
                 sıfırlamayla çıkar; bu laboratuvarda NMI kaynağı yoktur. Sıfırlayın ya da geri adım atın."
            }
            Durum::Durdu { kesmeler_acik: true } => {
                "HLT yürütüldü (IF = 1). Gerçek 8086 bir donanım kesmesi gelene kadar bekler; bu \
                 laboratuvarda donanım kesmesi üreten aygıt (PIC, zamanlayıcı) yoktur, bu yüzden \
                 işlemci kendiliğinden devam etmez. Sıfırlayın ya da geri adım atın."
            }
        }
    }
}

pub struct Machine {
    pub cpu: CpuDispatch,
    /// Program sonunun doğrusal adresi. Denetim bizde: MartyPC'nin end_address
    /// denetimi reset sonrasındaki ilk adımda çalışmıyor (0025, geri adım denemesi).
    end: usize,
    /// HLT sonrası: Some(HLT anındaki IF). Ayarlıyken `step` komut yürütmez.
    durdu: Option<bool>,
}

/// Başlangıç yazmaçları (CS:IP yükleyici belirler).
#[derive(Clone, Copy, Default)]
pub struct Init {
    pub ds: u16,
    pub ss: u16,
    pub sp: u16,
}

impl Machine {
    /// Intel 8086 kurar. Bellek 1 MiB sıfır; aygıt yok.
    pub fn new_8086() -> Machine {
        let cpu = CpuBuilder::new()
            .with_cpu_type(CpuType::Intel8086)
            .build()
            .expect("Intel 8086 kurulamadı");
        Machine {
            cpu,
            end: usize::MAX,
            durdu: None,
        }
    }

    /// Belleği sıfırlar, kodu CODE_SEG:0000'a yükler, CPU'yu oradan başlatır.
    pub fn load(&mut self, code: &[u8], init: Init) {
        self.load_at(code, init, 0);
    }

    /// 0.6C.14C: kodu CODE_SEG:ip adresine yükler (NASM ORG değeri) ve oradan başlatır.
    pub fn load_at(&mut self, code: &[u8], init: Init, ip: u16) {
        self.load_seg(code, init, CODE_SEG, ip);
    }

    /// 0.6C.14D.2: kodu cs:ip adresine yükler. Eğitim modeli karşılaştırmasında bütün
    /// kesimler 0 olduğu için CS de 0 verilir.
    pub fn load_seg(&mut self, code: &[u8], init: Init, cs: u16, ip: u16) {
        let bus = self.cpu.bus_mut();
        for a in 0..0x10_0000usize {
            let _ = bus.write_u8(a, 0, 0);
        }
        bus.copy_from(code, reference::linear(cs, ip), 0, false)
            .expect("kod yüklenemedi");
        self.cpu
            .set_reset_vector(CpuAddress::Segmented(cs, ip));
        self.cpu.reset();
        self.durdu = None;
        self.cpu.set_register16(Register16::DS, init.ds);
        self.cpu.set_register16(Register16::ES, init.ds);
        self.cpu.set_register16(Register16::SS, init.ss);
        self.cpu.set_register16(Register16::SP, init.sp);
        let end = ip.wrapping_add(code.len() as u16);
        self.end = reference::linear(cs, end);
        // Kodun hemen arkası: buraya gelince ProgramEnd döner.
        self.cpu
            .set_end_address(CpuAddress::Segmented(cs, end));
    }

    /// Tek komut yürütür. Program sonunda ya da HLT ile durmuşken false (durum: `durum()`).
    /// HLT komutunun kendisi yürütülür (IP arkasına geçer) ve true döner; sonraki çağrılar
    /// komut yürütmez. MartyPC HLT'yi IF = 0 iken `CpuHaltedError` ile bildirir, IF = 1 iken
    /// sessizce bekleme durumuna geçer; ikisi de burada aynı biçimde durum olarak tutulur.
    pub fn step(&mut self) -> bool {
        if self.durdu.is_some() {
            return false;
        }
        let mut hlt = false;
        if !self.cpu.in_rep() {
            let ip = self.cpu.get_ip();
            let cs = self.cpu.get_register16(Register16::CS);
            let lin = reference::linear(cs, ip);
            if lin == self.end {
                return false;
            }
            hlt = self.mem(lin) == 0xF4;
        }
        let if_bayragi = self.cpu.get_flags() & flag::IF != 0;
        match self.cpu.step(false) {
            Ok((StepResult::ProgramEnd, _)) => false,
            Ok(_) => {
                self.cpu.step_finish(None).expect("step_finish");
                if hlt {
                    self.durdu = Some(if_bayragi);
                }
                true
            }
            Err(CpuError::CpuHaltedError(_)) if hlt => {
                self.durdu = Some(if_bayragi);
                true
            }
            Err(e) => panic!("CPU hatası: {e:?}"),
        }
    }

    /// 0.6C.14D.3: sarmalayıcı düzeyindeki durum.
    pub fn durum(&mut self) -> Durum {
        if let Some(k) = self.durdu {
            return Durum::Durdu { kesmeler_acik: k };
        }
        let lin = reference::linear(self.cpu.get_register16(Register16::CS), self.cpu.get_ip());
        if !self.cpu.in_rep() && lin == self.end {
            Durum::ProgramSonu
        } else {
            Durum::Hazir
        }
    }

    /// En çok `limit` komut yürütür; yürütülen komut sayısını verir.
    pub fn run(&mut self, limit: usize) -> usize {
        let mut n = 0;
        while n < limit && self.step() {
            n += 1;
        }
        n
    }

    pub fn r16(&self, r: Register16) -> u16 {
        self.cpu.get_register16(r)
    }

    pub fn r8(&self, r: Register8) -> u8 {
        self.cpu.get_register8(r)
    }

    pub fn mem(&self, addr: usize) -> u8 {
        self.cpu.bus().peek_u8(addr).expect("bellek okunamadı")
    }

    pub fn cpu_ip(&mut self) -> u16 {
        self.cpu.get_ip()
    }

    pub fn cpu_flags(&self) -> u16 {
        self.cpu.get_flags()
    }

    /// Geri adım ve anlık görüntü geri yüklemesi için HLT durumunu yazar (`Snapshot::durdu`).
    pub fn durdu_yukle(&mut self, durdu: Option<bool>) {
        self.durdu = durdu;
    }

    pub fn cpu_poke(&mut self, addr: usize, value: u8) {
        self.cpu
            .bus_mut()
            .write_u8(addr, value, 0)
            .expect("bellek yazılamadı");
    }

    pub fn snapshot(&mut self) -> Snapshot {
        Snapshot {
            ax: self.r16(Register16::AX),
            bx: self.r16(Register16::BX),
            cx: self.r16(Register16::CX),
            dx: self.r16(Register16::DX),
            sp: self.r16(Register16::SP),
            bp: self.r16(Register16::BP),
            si: self.r16(Register16::SI),
            di: self.r16(Register16::DI),
            cs: self.r16(Register16::CS),
            ds: self.r16(Register16::DS),
            es: self.r16(Register16::ES),
            ss: self.r16(Register16::SS),
            ip: self.cpu.get_ip(),
            flags: self.cpu.get_flags(),
            instructions: self.cpu.get_instruction_ct(),
            durdu: self.durdu,
        }
    }

    /// Sanal port aygıtını bağlar (yama 01). Bütün port erişimleri buraya gelir.
    pub fn attach_ports(&mut self, ports: Box<dyn marty_core::bus::VirtualPorts>) {
        self.cpu.bus_mut().set_virtual_ports(Some(ports));
    }

    /// Port erişim özetinin metni (MartyPC yalnız biçimlenmiş belirteç verir).
    pub fn io_stats_text(&mut self) -> String {
        let mut s = String::new();
        for line in self.cpu.bus_mut().dump_io_stats() {
            s.push_str(&format!("{line:?}\n"));
        }
        s
    }
}

/// Bayrak bitleri (Intel 8086 User's Manual, Şekil 2-32).
pub mod flag {
    pub const CF: u16 = 1 << 0;
    pub const PF: u16 = 1 << 2;
    pub const AF: u16 = 1 << 4;
    pub const ZF: u16 = 1 << 6;
    pub const SF: u16 = 1 << 7;
    pub const OF: u16 = 1 << 11;
    pub const TF: u16 = 1 << 8;
    pub const IF: u16 = 1 << 9;
    pub const ARITH: u16 = CF | PF | AF | ZF | SF | OF;
}

/// Bağımsız başvuru: MartyPC kullanmadan 16 bit ADD/SUB sonucu ve bayrakları.
pub mod reference {
    use super::flag::*;

    fn common(r: u16) -> u16 {
        let mut f = 0;
        if r == 0 {
            f |= ZF;
        }
        if r & 0x8000 != 0 {
            f |= SF;
        }
        if (r as u8).count_ones().is_multiple_of(2) {
            f |= PF;
        }
        f
    }

    pub fn add16(a: u16, b: u16) -> (u16, u16) {
        let wide = a as u32 + b as u32;
        let r = wide as u16;
        let mut f = common(r);
        if wide > 0xFFFF {
            f |= CF;
        }
        if (a ^ b ^ r) & 0x10 != 0 {
            f |= AF;
        }
        if (!(a ^ b) & (a ^ r)) & 0x8000 != 0 {
            f |= OF;
        }
        (r, f)
    }

    pub fn sub16(a: u16, b: u16) -> (u16, u16) {
        let r = a.wrapping_sub(b);
        let mut f = common(r);
        if b > a {
            f |= CF;
        }
        if (a ^ b ^ r) & 0x10 != 0 {
            f |= AF;
        }
        if ((a ^ b) & (a ^ r)) & 0x8000 != 0 {
            f |= OF;
        }
        (r, f)
    }

    /// INC/DEC CF'yi değiştirmez; önceki CF korunur.
    pub fn inc16(a: u16, cf: u16) -> (u16, u16) {
        let (r, f) = add16(a, 1);
        (r, (f & !CF) | (cf & CF))
    }

    pub fn dec16(a: u16, cf: u16) -> (u16, u16) {
        let (r, f) = sub16(a, 1);
        (r, (f & !CF) | (cf & CF))
    }

    /// Segment:ofset → 20 bit doğrusal adres (1 MiB'de sarar).
    pub fn linear(seg: u16, off: u16) -> usize {
        (((seg as usize) << 4) + off as usize) & 0xF_FFFF
    }
}

/// Sınama ve geri adım için sanal port aygıtı: girdi kuyrukları ve olay günlüğü.
/// Bütün portları üstlenir; tanımsız port okuması FFh verir ve kaydedilir.
pub mod ports {
    use std::collections::{HashMap, VecDeque};
    use std::sync::{Arc, Mutex};

    #[derive(Clone, Debug, PartialEq, Eq)]
    pub enum Event {
        In { port: u16, value: u8, defined: bool },
        Out { port: u16, value: u8 },
    }

    #[derive(Clone, Debug, Default, PartialEq, Eq)]
    pub struct PortState {
        pub inputs: HashMap<u16, VecDeque<u8>>,
        pub events: Vec<Event>,
    }

    #[derive(Clone, Default)]
    pub struct SharedPorts(pub Arc<Mutex<PortState>>);

    impl SharedPorts {
        pub fn with_inputs(list: &[(u16, &[u8])]) -> Self {
            let p = SharedPorts::default();
            {
                let mut s = p.0.lock().unwrap();
                for (port, vals) in list {
                    s.inputs.insert(*port, vals.iter().copied().collect());
                }
            }
            p
        }

        pub fn state(&self) -> PortState {
            self.0.lock().unwrap().clone()
        }

        pub fn restore(&self, st: PortState) {
            *self.0.lock().unwrap() = st;
        }
    }

    impl marty_core::bus::VirtualPorts for SharedPorts {
        fn read_u8(&mut self, port: u16) -> Option<u8> {
            let mut s = self.0.lock().unwrap();
            let got = s.inputs.get_mut(&port).and_then(|q| q.pop_front());
            let value = got.unwrap_or(0xFF);
            s.events.push(Event::In {
                port,
                value,
                defined: got.is_some(),
            });
            Some(value)
        }

        fn write_u8(&mut self, port: u16, value: u8) -> bool {
            self.0
                .lock()
                .unwrap()
                .events
                .push(Event::Out { port, value });
            true
        }
    }
}

/// 0.6C.14B.3: bellek yazma kancasıyla (yama 03) geri adım. Her adımda 1 MiB taranmaz.
/// Günlük yalnız geri almaya yeter: adım öncesi yazmaçlar, değişen baytların eski değeri,
/// port olay sayısı. İleri gitmek yeniden yürütmedir (deterministik).
///
/// Gizli durum: MartyPC'de CS:IP yalnız reset ile kurulabiliyor; reset ön getirme kuyruğunu
/// ve REP iç durumunu siler. Bu yüzden yalnız "temiz" komut sınırlarına doğrudan dönülür:
/// REP ortası olmayan ve son 6 adımda önündeki 6 bayta (kuyruk boyu) yazılmamış sınırlar.
/// Hedef temiz değilse en yakın önceki temiz sınıra dönülür ve hedefe yeniden yürütülür.
pub mod kanca {
    use super::ports::{Event, SharedPorts};
    use super::reference::linear;
    use super::{Machine, Snapshot};
    use marty_core::bus::{MemWrite, WriteLog};
    use marty_core::cpu_common::{Cpu, CpuAddress, Register16 as R};
    use std::collections::VecDeque;

    /// Sınır dolunca ne olacağı.
    #[derive(Clone, Copy, Debug, PartialEq, Eq)]
    pub enum Policy {
        /// En eski adımlar atılır; o adımların öncesine artık dönülemez.
        DropOldest,
        /// Yeni adım yürütülmez, `Outcome::HistoryFull` döner; makine değişmez.
        Refuse,
    }

    #[derive(Clone, Copy, Debug)]
    pub struct Limits {
        /// Saklanan değişmiş bayt kaydı üst sınırı (kayıt başına 4 bayt).
        pub max_mem_records: usize,
        /// Saklanan adım üst sınırı.
        pub max_steps: usize,
        pub policy: Policy,
    }

    impl Default for Limits {
        fn default() -> Self {
            Limits {
                max_mem_records: 1 << 20,
                max_steps: 1 << 20,
                policy: Policy::DropOldest,
            }
        }
    }

    #[derive(Debug, PartialEq, Eq)]
    pub enum Outcome {
        Stepped,
        End,
        HistoryFull,
    }

    #[derive(Debug, PartialEq, Eq)]
    pub enum RewindError {
        /// Hedef ya da ona yeniden yürütülebilecek temiz sınır geçmişte yok.
        BeforeHistory { earliest: Option<u64> },
        /// Hedef şu anki adımdan ileride.
        Future,
    }

    /// Ön getirme kuyruğu boyu (8086: 6 bayt) ve kuyruğun eskiyebileceği adım penceresi.
    const QUEUE: usize = 6;
    const SMC_WINDOW: usize = 6;

    struct Entry {
        pre: Snapshot,
        pre_clean: bool,
        events_len: usize,
        mem_count: u32,
        /// Komut bir IN/OUT ise işlem genişliği (8 ya da 16 bit), değilse 0. İşlem kodundan
        /// (E4–E7, EC–EF) alınır; değerden tahmin edilmez.
        io: u8,
    }

    /// 0.6C.14H.1: geçmişteki bir adımın okunabilir kaydı. Yalnız günlükte zaten tutulan
    /// verilerden üretilir; yeniden yürütme yapılmaz.
    #[derive(Clone, Debug, PartialEq, Eq)]
    pub struct StepRecord {
        /// Adım numarası: bu adımdan sonra `pos()` bu değeri alır (1'den başlar).
        pub step: u64,
        /// Adım öncesi durum (CS:IP yürütülen komutun adresidir).
        pub pre: Snapshot,
        /// Adım sonrası durum.
        pub post: Snapshot,
        /// Değişen baytlar (fiziksel adres, eski, yeni), en çok `MEM_PER_RECORD`.
        pub mem: Vec<(u32, u8, u8)>,
        /// Bu adımda değişen bayt sayısı (listeden fazla olabilir).
        pub mem_total: u32,
        /// Bu adımın port olaylarının aralığı (`PortState::events` dizinleri).
        pub events: std::ops::Range<usize>,
        /// IN/OUT genişliği (8, 16) ya da 0.
        pub io: u8,
    }

    /// Bir kayıtta listelenen değişen bayt üst sınırı.
    pub const MEM_PER_RECORD: usize = 16;

    /// CS:IP'deki komut IN/OUT ise genişliği (önekler atlanır).
    fn io_width(m: &Machine, cs: u16, ip: u16) -> u8 {
        let lin = linear(cs, ip);
        for k in 0..7 {
            match m.mem((lin + k) & 0xF_FFFF) {
                0x26 | 0x2E | 0x36 | 0x3E | 0xF0 | 0xF1 | 0xF2 | 0xF3 => continue,
                0xE4 | 0xE6 | 0xEC | 0xEE => return 8,
                0xE5 | 0xE7 | 0xED | 0xEF => return 16,
                _ => return 0,
            }
        }
        0
    }

    #[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
    pub struct Stats {
        pub hook_writes: u64,
        pub same_value_writes: u64,
        pub dropped_steps: u64,
        pub reexecuted_steps: u64,
        pub unclean_boundaries: u64,
    }

    pub struct Journal {
        pub limits: Limits,
        entries: VecDeque<Entry>,
        /// (adres << 8) | eski değer; 20 bit adres + 8 bit sığar.
        mem: VecDeque<u32>,
        pos: u64,
        pub stats: Stats,
    }

    fn pack(w: &MemWrite) -> u32 {
        (w.addr << 8) | w.old as u32
    }

    fn set_regs(m: &mut Machine, r: &Snapshot) {
        m.cpu.set_reset_vector(CpuAddress::Segmented(r.cs, r.ip));
        m.cpu.reset();
        for (reg, v) in [
            (R::AX, r.ax),
            (R::BX, r.bx),
            (R::CX, r.cx),
            (R::DX, r.dx),
            (R::SP, r.sp),
            (R::BP, r.bp),
            (R::SI, r.si),
            (R::DI, r.di),
            (R::DS, r.ds),
            (R::ES, r.es),
            (R::SS, r.ss),
        ] {
            m.cpu.set_register16(reg, v);
        }
        m.cpu.set_flags(r.flags);
        m.durdu = r.durdu;
    }

    impl Journal {
        /// Kancayı açar. Kanca günlüğü adım başına temizlenir, kapasitesi korunur.
        pub fn start(m: &mut Machine, limits: Limits) -> Journal {
            m.cpu.bus_mut().set_write_log(Some(WriteLog::default()));
            Journal {
                limits,
                entries: VecDeque::new(),
                mem: VecDeque::new(),
                pos: 0,
                stats: Stats::default(),
            }
        }

        /// Kancayı kapatır (bellek tahsisi bırakılır).
        pub fn stop(self, m: &mut Machine) {
            m.cpu.bus_mut().set_write_log(None);
        }

        /// Başlangıçtan beri yürütülen adım sayısı.
        pub fn pos(&self) -> u64 {
            self.pos
        }

        /// Geçmişteki en eski adım sınırı (doğrudan ya da yeniden yürütmeyle ulaşılabilir değil).
        pub fn oldest(&self) -> u64 {
            self.pos - self.entries.len() as u64
        }

        /// Dönülebilecek en eski adım (en eski temiz sınır). Geçmiş boşsa şu anki adım.
        pub fn earliest(&self) -> Option<u64> {
            if self.entries.is_empty() {
                return Some(self.pos);
            }
            let base = self.oldest();
            self.entries
                .iter()
                .position(|e| e.pre_clean)
                .map(|i| base + i as u64)
        }

        /// Son adımın kanca kayıtları (ham, aynı değer yazımları dahil). Sınamalar için.
        pub fn last_writes<'a>(&self, m: &'a mut Machine) -> &'a [MemWrite] {
            &m.cpu.bus_mut().write_log_mut().expect("kanca kapalı").entries
        }

        fn full(&self) -> bool {
            self.entries.len() >= self.limits.max_steps
                || self.mem.len() >= self.limits.max_mem_records
        }

        fn drop_oldest(&mut self) {
            if let Some(e) = self.entries.pop_front() {
                self.mem.drain(..e.mem_count as usize);
                self.stats.dropped_steps += 1;
            }
        }

        /// Ön getirme kuyruğu eskimiş olabilir mi: son SMC_WINDOW adımda IP'nin önündeki
        /// QUEUE bayta yazıldı mı?
        fn smc_risk(&self, lin_ip: usize) -> bool {
            let n: usize = self
                .entries
                .iter()
                .rev()
                .take(SMC_WINDOW)
                .map(|e| e.mem_count as usize)
                .sum();
            self.mem.iter().rev().take(n).any(|&p| {
                let a = (p >> 8) as usize;
                (a.wrapping_sub(lin_ip) & 0xF_FFFF) < QUEUE
            })
        }

        /// Bir adım ileri ve günlüğe yaz.
        pub fn step(&mut self, m: &mut Machine, p: &SharedPorts) -> Outcome {
            if self.full() {
                match self.limits.policy {
                    Policy::Refuse => return Outcome::HistoryFull,
                    Policy::DropOldest => {
                        while self.full() && !self.entries.is_empty() {
                            self.drop_oldest();
                        }
                    }
                }
            }
            let pre = m.snapshot();
            let in_rep = m.cpu.in_rep();
            let smc = !in_rep && self.smc_risk(linear(pre.cs, pre.ip));
            let pre_clean = !in_rep && !smc;
            if smc {
                self.stats.unclean_boundaries += 1;
            }
            let events_len = p.0.lock().unwrap().events.len();
            let io = io_width(m, pre.cs, pre.ip);
            m.cpu.bus_mut().write_log_mut().expect("kanca kapalı").entries.clear();
            if !m.step() {
                return Outcome::End;
            }
            let log = m.cpu.bus_mut().write_log_mut().expect("kanca kapalı");
            let mut count = 0u32;
            for w in &log.entries {
                self.stats.hook_writes += 1;
                if w.old == w.new {
                    self.stats.same_value_writes += 1;
                } else {
                    self.mem.push_back(pack(w));
                    count += 1;
                }
            }
            self.entries.push_back(Entry {
                pre,
                pre_clean,
                events_len,
                mem_count: count,
                io,
            });
            self.pos += 1;
            Outcome::Stepped
        }

        /// En çok `limit` adım yürütür.
        pub fn run(&mut self, m: &mut Machine, p: &SharedPorts, limit: usize) -> usize {
            let mut n = 0;
            while n < limit && self.step(m, p) == Outcome::Stepped {
                n += 1;
            }
            n
        }

        /// Son adımı geri alır (yazmaçlar hariç); geri alınan kaydı verir.
        fn undo_one(&mut self, m: &mut Machine) -> Entry {
            let e = self.entries.pop_back().expect("geçmiş boş");
            let bus = m.cpu.bus_mut();
            let log = bus.set_write_log(None);
            for _ in 0..e.mem_count {
                let pk = self.mem.pop_back().expect("bellek kaydı");
                bus.write_u8((pk >> 8) as usize, pk as u8, 0)
                    .expect("bellek geri yazılamadı");
            }
            bus.set_write_log(log);
            self.pos -= 1;
            e
        }

        /// `target` adım sonundaki duruma döner (0 = başlangıç).
        pub fn rewind_to(
            &mut self,
            m: &mut Machine,
            p: &SharedPorts,
            target: u64,
        ) -> Result<(), RewindError> {
            if target > self.pos {
                return Err(RewindError::Future);
            }
            if target == self.pos {
                return Ok(());
            }
            let base = self.oldest();
            if target < base {
                return Err(RewindError::BeforeHistory {
                    earliest: self.earliest(),
                });
            }
            // target'a eşit ya da önceki en yakın temiz sınır.
            let ti = (target - base) as usize;
            let Some(ji) = (0..=ti).rev().find(|&i| self.entries[i].pre_clean) else {
                return Err(RewindError::BeforeHistory {
                    earliest: self.earliest(),
                });
            };
            let j = base + ji as u64;
            let mut last = None;
            while self.pos > j {
                last = Some(self.undo_one(m));
            }
            let e = last.expect("en az bir adım geri alındı");
            {
                let mut s = p.0.lock().unwrap();
                let tail: Vec<Event> = s.events.drain(e.events_len..).collect();
                for ev in tail.into_iter().rev() {
                    if let Event::In {
                        port,
                        value,
                        defined: true,
                    } = ev
                    {
                        s.inputs.entry(port).or_default().push_front(value);
                    }
                }
            }
            set_regs(m, &e.pre);
            let again = target - j;
            for _ in 0..again {
                assert_eq!(
                    self.step(m, p),
                    Outcome::Stepped,
                    "yeniden yürütme durdu"
                );
            }
            self.stats.reexecuted_steps += again;
            Ok(())
        }

        /// Tek adım geri.
        pub fn back(&mut self, m: &mut Machine, p: &SharedPorts) -> Result<(), RewindError> {
            if self.pos == 0 {
                return Err(RewindError::BeforeHistory { earliest: Some(0) });
            }
            self.rewind_to(m, p, self.pos - 1)
        }

        /// `first` adım numarasından başlayarak en çok `count` adımın kaydı (eskiden yeniye).
        /// Geçmişten düşmüş ya da henüz yürütülmemiş adımlar atlanır. `events_total` şu anki
        /// port olay sayısıdır (son adımın olay aralığını kapatır). Bellek yeni değerleri, aynı
        /// adrese sonraki ilk yazımın eski değerinden ya da şu anki bellekten bulunur; bunun
        /// için sayfanın sonundan bugüne kadar olan kayıtlar bir kez geriye doğru taranır.
        pub fn records(&self, m: &mut Machine, first: u64, count: usize, events_total: usize) -> Vec<StepRecord> {
            let base = self.oldest();
            let lo = first.max(base + 1);
            let hi = (first.saturating_add(count as u64)).min(self.pos + 1);
            if lo >= hi {
                return Vec::new();
            }
            let (i0, i1) = ((lo - 1 - base) as usize, (hi - 1 - base) as usize);
            // Her kaydın bellek kayıtları başlangıcı.
            let mut start = 0usize;
            for e in self.entries.iter().take(i0) {
                start += e.mem_count as usize;
            }
            let mut offs = Vec::with_capacity(i1 - i0);
            let mut o = start;
            for e in self.entries.range(i0..i1) {
                offs.push(o);
                o += e.mem_count as usize;
            }
            let page_end = o;
            // Sayfadaki adresler için "sonraki değer" çözümlemesi: sondan geriye tek tarama.
            let wanted: std::collections::HashSet<u32> =
                self.mem.range(start..page_end).map(|&pk| pk >> 8).collect();
            let mut next: std::collections::HashMap<u32, u8> = std::collections::HashMap::new();
            for &pk in self.mem.range(page_end..).rev() {
                if wanted.contains(&(pk >> 8)) {
                    next.insert(pk >> 8, pk as u8);
                }
            }
            let now = m.snapshot();
            let mut out: Vec<StepRecord> = Vec::with_capacity(i1 - i0);
            // Sayfa içinde de geriye doğru: her kaydın yeni değeri, aynı adrese sonraki yazımdır.
            for (k, i) in (i0..i1).enumerate().rev() {
                let e = &self.entries[i];
                let recs: Vec<u32> = self.mem.range(offs[k]..offs[k] + e.mem_count as usize).copied().collect();
                let mut mem = Vec::new();
                // Aynı adrese aynı adımda birden çok yazım: en eski "eski" değer kullanılır.
                let mut seen = std::collections::HashSet::new();
                for &pk in &recs {
                    let a = pk >> 8;
                    if seen.insert(a) && mem.len() < MEM_PER_RECORD {
                        let yeni = next.get(&a).copied().unwrap_or_else(|| m.mem(a as usize));
                        mem.push((a, pk as u8, yeni));
                    }
                }
                for &pk in recs.iter().rev() {
                    next.insert(pk >> 8, pk as u8);
                }
                let post = match self.entries.get(i + 1) {
                    Some(n) => n.pre.clone(),
                    None => now.clone(),
                };
                let ev_end = self.entries.get(i + 1).map(|n| n.events_len).unwrap_or(events_total);
                out.push(StepRecord {
                    step: base + i as u64 + 1,
                    pre: e.pre.clone(),
                    post,
                    mem,
                    mem_total: seen.len() as u32,
                    events: e.events_len..ev_end,
                    io: e.io,
                });
            }
            out.reverse();
            out
        }

        /// Port olayı içeren adımlar: (olay aralığı, adım numarası, IN/OUT genişliği).
        /// Geçmişten düşmüş adımların olayları listede yoktur.
        pub fn event_steps(&self, events_total: usize) -> Vec<(std::ops::Range<usize>, u64, u8)> {
            let base = self.oldest();
            let n = self.entries.len();
            (0..n)
                .filter_map(|i| {
                    let a = self.entries[i].events_len;
                    let b = if i + 1 < n { self.entries[i + 1].events_len } else { events_total };
                    (b > a).then(|| (a..b, base + i as u64 + 1, self.entries[i].io))
                })
                .collect()
        }

        /// Bir günlük kaydının bayt cinsinden boyutu (ölçüm için).
        pub fn entry_size() -> usize {
            std::mem::size_of::<Entry>()
        }

        pub fn steps_stored(&self) -> usize {
            self.entries.len()
        }

        /// Günlüğün yaklaşık bellek kullanımı (bayt): kayıtlar + bellek kayıtları.
        pub fn bytes(&self) -> usize {
            self.entries.len() * std::mem::size_of::<Entry>() + self.mem.len() * 4
        }

        pub fn mem_records(&self) -> usize {
            self.mem.len()
        }
    }
}
