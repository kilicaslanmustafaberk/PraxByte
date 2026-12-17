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
        Machine { cpu }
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
        // Kodun hemen arkası: buraya gelince ProgramEnd döner.
        self.cpu
            .set_end_address(CpuAddress::Segmented(CODE_SEG, code.len() as u16));
    }

    /// Tek komut yürütür. ProgramEnd ise false.
    pub fn step(&mut self) -> bool {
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
