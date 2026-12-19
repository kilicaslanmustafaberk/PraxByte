//! 0.6C.14B fizibilite prototipi: MartyPC marty_core Intel 8086 çekirdeğini tam PC
//! olmadan (BIOS, ROM, disk, aygıt yok) sabit makine kodu baytlarıyla sürer.
//! Üretim uygulamasının parçası değildir.
//!
//! 0.6C.14G: doğrulanmış çekirdek sarmalayıcısı, geri adım günlüğü (`kanca`), kısıtlı NASM,
//! kum havuzu, bayrak modeli ve laboratuvar katmanı üretim sandığına taşındı
//! (`crates/lab8086`, `praxbyte_lab8086`). Bu sandık onları yeniden dışa aktarır; araştırma
//! sınamaları aynı yollarla çalışır. Yalnız araştırmaya ait karşılaştırma modülleri (`geri`
//! tam anlık görüntü, `gunluk` ilk günlük denemesi) burada kalır.

pub use praxbyte_lab8086::*;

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
        m.durdu_yukle(r.durdu);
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
