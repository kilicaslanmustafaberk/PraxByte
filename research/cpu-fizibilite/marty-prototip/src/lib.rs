//! 0.6C.14B fizibilite prototipi: MartyPC marty_core Intel 8086 çekirdeğini tam PC
//! olmadan (BIOS, ROM, disk, aygıt yok) sabit makine kodu baytlarıyla sürer.
//! Üretim uygulamasının parçası değildir.

use marty_core::cpu_common::{
    builder::CpuBuilder, Cpu, CpuAddress, CpuDispatch, CpuType, Register16, Register8, StepResult,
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
}

pub struct Machine {
    pub cpu: CpuDispatch,
    /// Program sonunun doğrusal adresi. Denetim bizde: MartyPC'nin end_address
    /// denetimi reset sonrasındaki ilk adımda çalışmıyor (0025, geri adım denemesi).
    end: usize,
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
        }
    }

    /// Belleği sıfırlar, kodu CODE_SEG:0000'a yükler, CPU'yu oradan başlatır.
    pub fn load(&mut self, code: &[u8], init: Init) {
        let bus = self.cpu.bus_mut();
        for a in 0..0x10_0000usize {
            let _ = bus.write_u8(a, 0, 0);
        }
        bus.copy_from(code, (CODE_SEG as usize) << 4, 0, false)
            .expect("kod yüklenemedi");
        self.cpu
            .set_reset_vector(CpuAddress::Segmented(CODE_SEG, 0));
        self.cpu.reset();
        self.cpu.set_register16(Register16::DS, init.ds);
        self.cpu.set_register16(Register16::ES, init.ds);
        self.cpu.set_register16(Register16::SS, init.ss);
        self.cpu.set_register16(Register16::SP, init.sp);
        self.end = reference::linear(CODE_SEG, code.len() as u16);
        // Kodun hemen arkası: buraya gelince ProgramEnd döner.
        self.cpu
            .set_end_address(CpuAddress::Segmented(CODE_SEG, code.len() as u16));
    }

    /// Tek komut yürütür. ProgramEnd ise false.
    pub fn step(&mut self) -> bool {
        if !self.cpu.in_rep() {
            let ip = self.cpu.get_ip();
            let cs = self.cpu.get_register16(Register16::CS);
            if reference::linear(cs, ip) == self.end {
                return false;
            }
        }
        match self.cpu.step(false) {
            Ok((StepResult::ProgramEnd, _)) => false,
            Ok(_) => {
                self.cpu.step_finish(None).expect("step_finish");
                true
            }
            Err(e) => panic!("CPU hatası: {e:?}"),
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

/// Geri adım fizibilitesi: görünür durum + tam bellek kopyası + port durumu.
/// Tam bir geri adım sistemi değildir; yalnız ileri–geri–ileri denemesi içindir.
pub mod geri {
    use super::{ports::PortState, ports::SharedPorts, Machine, Snapshot};
    use marty_core::cpu_common::{Cpu, CpuAddress, Register16 as R};

    #[derive(Clone, PartialEq, Eq)]
    pub struct Checkpoint {
        pub regs: Snapshot,
        pub mem: Vec<u8>,
        pub ports: PortState,
        pub in_rep: bool,
    }

    impl std::fmt::Debug for Checkpoint {
        fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
            write!(
                f,
                "{:?} rep={} olay={}",
                self.regs,
                self.in_rep,
                self.ports.events.len()
            )
        }
    }

    /// Komut sayacı karşılaştırmaya girmez (sıfırlamada MartyPC yeniden başlatır).
    pub fn capture(m: &mut Machine, p: &SharedPorts) -> Checkpoint {
        let mut regs = m.snapshot();
        regs.instructions = 0;
        // MartyPC peek_range sınır denetimi `<` kullanıyor; 1 MiB tek seferde okunamıyor.
        let mut mem = m
            .cpu
            .bus()
            .peek_range(0, 0xF_FFFF)
            .expect("bellek")
            .to_vec();
        mem.push(m.cpu.bus().peek_u8(0xF_FFFF).expect("bellek"));
        let in_rep = m.cpu.in_rep();
        if in_rep {
            // REP ortasında get_ip sonraki komutu gösteriyor. Geri yazmada REP komutunun
            // başına dönülmeli; kalan CX ile yeniden başlar (8086 kesme sonrası davranışı gibi).
            let flat = m.cpu.flat_ip_disassembly() as usize;
            regs.ip = flat.wrapping_sub((regs.cs as usize) << 4) as u16;
        }
        Checkpoint {
            regs,
            mem,
            ports: p.state(),
            in_rep,
        }
    }

    /// Görünür durumu geri yazar. CS:IP yalnız reset vektörüyle kurulabildiği için
    /// reset kullanılır; ön getirme kuyruğu ve REP iç durumu bu sırada temizlenir.
    pub fn restore(m: &mut Machine, p: &SharedPorts, cp: &Checkpoint) {
        m.cpu
            .bus_mut()
            .copy_from(&cp.mem, 0, 0, false)
            .expect("bellek geri yazılamadı");
        let r = &cp.regs;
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
        p.restore(cp.ports.clone());
    }

    /// İki kopya arasında değişen baytlar (bellek değişiklik günlüğü için).
    pub fn changed(a: &Checkpoint, b: &Checkpoint) -> Vec<(usize, u8, u8)> {
        a.mem
            .iter()
            .zip(&b.mem)
            .enumerate()
            .filter(|(_, (x, y))| x != y)
            .map(|(i, (x, y))| (i, *x, *y))
            .collect()
    }
}

/// Fark günlüğü denemesi: tam kopya yalnız başta bir kez; her adımda yalnız değişen
/// baytlar (eski, yeni), yazmaçlar ve port durumu saklanır. Değişen baytlar hâlâ
/// 1 MiB karşılaştırmayla bulunuyor; üründe bellek yazma kancası gerekir.
pub mod gunluk {
    use super::geri::{capture, restore, Checkpoint};
    use super::ports::{PortState, SharedPorts};
    use super::{Machine, Snapshot};

    pub struct Entry {
        pub regs: Snapshot,
        pub in_rep: bool,
        pub ports: PortState,
        pub mem: Vec<(u32, u8, u8)>,
    }

    pub struct Journal {
        pub base: Checkpoint,
        pub entries: Vec<Entry>,
        last_mem: Vec<u8>,
    }

    impl Journal {
        pub fn start(m: &mut Machine, p: &SharedPorts) -> Journal {
            let base = capture(m, p);
            let last_mem = base.mem.clone();
            Journal {
                base,
                entries: Vec::new(),
                last_mem,
            }
        }

        /// Bir adım ileri ve günlüğe yaz. ProgramEnd ise false.
        pub fn step(&mut self, m: &mut Machine, p: &SharedPorts) -> bool {
            if !m.step() {
                return false;
            }
            let cp = capture(m, p);
            let mem: Vec<(u32, u8, u8)> = self
                .last_mem
                .iter()
                .zip(&cp.mem)
                .enumerate()
                .filter(|(_, (a, b))| a != b)
                .map(|(i, (a, b))| (i as u32, *a, *b))
                .collect();
            for &(a, _, new) in &mem {
                self.last_mem[a as usize] = new;
            }
            self.entries.push(Entry {
                regs: cp.regs,
                in_rep: cp.in_rep,
                ports: cp.ports,
                mem,
            });
            true
        }

        /// k. adımın sonundaki durum (0 = başlangıç), yalnız günlükten kurulur.
        pub fn state_at(&self, k: usize) -> Checkpoint {
            let mut cp = self.base.clone();
            for e in &self.entries[..k] {
                for &(a, _, new) in &e.mem {
                    cp.mem[a as usize] = new;
                }
                cp.regs = e.regs.clone();
                cp.in_rep = e.in_rep;
                cp.ports = e.ports.clone();
            }
            cp
        }

        /// Geri git: k. adım durumunu makineye yaz.
        pub fn rewind(&self, m: &mut Machine, p: &SharedPorts, k: usize) {
            restore(m, p, &self.state_at(k));
        }

        /// Saklanan bellek farkı bayt sayısı (yazmaç ve port hariç).
        pub fn diff_bytes(&self) -> usize {
            self.entries.iter().map(|e| e.mem.len()).sum()
        }
    }
}
