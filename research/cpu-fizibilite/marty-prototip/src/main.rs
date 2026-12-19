//! Ölçüm aracı.
//!   marty-prototip hiz    → komut yürütme hızı (LOOP döngüsü, tek adım API'siyle)
//!   marty-prototip bosta  → CPU kurulu, program yüklü; Enter'a kadar bekler (bellek ölçümü için)
//!   marty-prototip olc A|B|C kisa|uzun → 0.6C.14B.3 geri adım karşılaştırması
//!     A: günlük kapalı, B: 1 MiB karşılaştırmalı fark günlüğü (gunluk), C: yazma kancası (kanca)
//!   marty-prototip nasm kucuk|orta|buyuk → 0.6C.14C/14D derleme ölçümü
//!   marty-prototip kum → 0.6C.14D.1 yalıtım maliyeti dökümü
use std::time::{Duration, Instant};

use marty_prototip::ports::SharedPorts;
use marty_prototip::{gunluk, kanca, Init, Machine};

const INIT: Init = Init {
    ds: 0x0200,
    ss: 0x2000,
    sp: 0x0100,
};
// MOV CX,0 ; L: LOOP L ; (65536 LOOP)
const LOOP_CODE: [u8; 5] = [0xB9, 0x00, 0x00, 0xE2, 0xFE];

fn main() {
    let mode = std::env::args().nth(1).unwrap_or_default();
    match mode.as_str() {
        "hiz" => {
            let t = Instant::now();
            let mut m = Machine::new_8086();
            let build = t.elapsed();
            let t = Instant::now();
            m.load(&LOOP_CODE, INIT);
            let load = t.elapsed();
            let mut times = Vec::new();
            for _ in 0..5 {
                m.load(&LOOP_CODE, INIT);
                let t = Instant::now();
                let n = m.run(1_000_000);
                let e = t.elapsed();
                assert_eq!(n, 65_537);
                times.push(e.as_secs_f64() / n as f64 * 1e9);
            }
            times.sort_by(|a, b| a.partial_cmp(b).unwrap());
            println!(
                "kurulum_us={} yukleme_ms={:.2} komut_ns_en_iyi={:.1} komut_ns_ortanca={:.1}",
                build.as_micros(),
                load.as_secs_f64() * 1e3,
                times[0],
                times[2]
            );
        }
        "bosta" => {
            let mut m = Machine::new_8086();
            m.load(&LOOP_CODE, INIT);
            m.run(10);
            println!("hazir pid={}", std::process::id());
            let mut s = String::new();
            let _ = std::io::stdin().read_line(&mut s);
            drop(m);
            println!("kapandi");
        }
        "olc" => {
            let yol = std::env::args().nth(2).unwrap_or_default();
            let boy = std::env::args().nth(3).unwrap_or_default();
            olc(&yol, &boy);
        }
        "nasm" => nasm_olc(&std::env::args().nth(2).unwrap_or_default()),
        "kum" => kum_olc(),
        #[cfg(windows)]
        "lab" => lab_olc(),
        _ => eprintln!("kullanım: marty-prototip hiz|bosta|olc A|B|C kisa|uzun|nasm kucuk|orta|buyuk|kum|lab"),
    }
}

/// CX kez: MOV [BX],AL ; INC BX ; INC AL ; PUSH AX ; POP DX ; LOOP. Adım = 1 + 6*n.
fn loop_code(n: u16) -> Vec<u8> {
    let [lo, hi] = n.to_le_bytes();
    vec![0xB9, lo, hi, 0x88, 0x07, 0x43, 0xFE, 0xC0, 0x50, 0x5A, 0xE2, 0xF7]
}

/// Süreç bellek tepe değeri (Windows, bağımlılıksız). Diğer sistemlerde 0.
#[cfg(windows)]
fn peak_ws() -> usize {
    #[repr(C)]
    #[derive(Default)]
    struct Pmc {
        cb: u32,
        page_fault_count: u32,
        peak_working_set: usize,
        working_set: usize,
        a: usize,
        b: usize,
        c: usize,
        d: usize,
        pagefile: usize,
        peak_pagefile: usize,
    }
    extern "system" {
        fn GetCurrentProcess() -> isize;
        fn K32GetProcessMemoryInfo(p: isize, c: *mut Pmc, cb: u32) -> i32;
    }
    let mut c = Pmc {
        cb: std::mem::size_of::<Pmc>() as u32,
        ..Default::default()
    };
    unsafe { K32GetProcessMemoryInfo(GetCurrentProcess(), &mut c, c.cb) };
    c.peak_working_set
}

/// Anlık çalışma kümesi ve özel bayt (commit) — MiB.
#[cfg(windows)]
fn bellek_mib() -> (f64, f64) {
    #[repr(C)]
    #[derive(Default)]
    struct Pmc {
        cb: u32,
        page_fault_count: u32,
        peak_working_set: usize,
        working_set: usize,
        a: usize,
        b: usize,
        c: usize,
        d: usize,
        pagefile: usize,
        peak_pagefile: usize,
    }
    extern "system" {
        fn GetCurrentProcess() -> isize;
        fn K32GetProcessMemoryInfo(p: isize, c: *mut Pmc, cb: u32) -> i32;
    }
    let mut c = Pmc { cb: std::mem::size_of::<Pmc>() as u32, ..Default::default() };
    unsafe { K32GetProcessMemoryInfo(GetCurrentProcess(), &mut c, c.cb) };
    let m = |x: usize| x as f64 / (1 << 20) as f64;
    (m(c.working_set), m(c.pagefile))
}

/// 0.6C.14F.1 laboratuvar oturumu ölçümleri.
#[cfg(windows)]
fn lab_olc() {
    use marty_prototip::lab::*;
    use std::sync::mpsc;
    fn ortanca(mut v: Vec<f64>) -> f64 {
        v.sort_by(f64::total_cmp);
        v[v.len() / 2]
    }
    let ms = |d: Duration| d.as_secs_f64() * 1e3;
    let yaz = |ad: &str| {
        let (ws, pr) = bellek_mib();
        println!("lab bellek {ad}: calisma_kumesi_mib={ws:.1} ozel_mib={pr:.1}");
    };
    let kisa = "org 100h\nmov cx, 3\nd: mov [bx], al\ninc bx\ninc al\nloop d\nhlt\n";
    let sonsuz = "org 100h\nd: mov [bx], al\ninc bx\ninc al\npush ax\npop dx\njmp d\n";
    let (tx, rx) = mpsc::sync_channel(OLAY_KUYRUGU);
    yaz("lab_yok");
    let mut lab = Lab::default();
    let t = Instant::now();
    let id = lab.ac(Ayar::default(), Some(tx)).unwrap();
    println!("lab oturum_acma_ms={:.3}", ms(t.elapsed()));
    yaz("oturum_acik_program_yok");
    let mut derleme = Vec::new();
    for i in 0..11 {
        let t = Instant::now();
        lab.komut(id, Komut::Assemble { kaynak: kisa.into(), surum: i }).unwrap();
        derleme.push(ms(t.elapsed()));
    }
    println!("lab derleme_ilk_ms={:.1} derleme_ortanca_ms={:.1}", derleme[0], ortanca(derleme[1..].to_vec()));
    yaz("program_yuklu");
    lab.komut(id, Komut::Assemble { kaynak: sonsuz.into(), surum: 99 }).unwrap();
    let (mut ileri, mut geri) = (Vec::new(), Vec::new());
    for _ in 0..2000 {
        let t = Instant::now();
        lab.komut(id, Komut::StepInto).unwrap();
        ileri.push(ms(t.elapsed()) * 1e3);
    }
    for _ in 0..2000 {
        let t = Instant::now();
        lab.komut(id, Komut::StepBack).unwrap();
        geri.push(ms(t.elapsed()) * 1e3);
    }
    println!("lab adim_us_ortanca={:.1} geri_adim_us_ortanca={:.1} (komut kanalı gidiş-dönüş dahil)", ortanca(ileri), ortanca(geri));
    let mut gecikme = Vec::new();
    for _ in 0..20 {
        lab.komut(id, Komut::Run).unwrap();
        std::thread::sleep(Duration::from_millis(30));
        let t = Instant::now();
        lab.komut(id, Komut::Pause).unwrap();
        gecikme.push(ms(t.elapsed()));
    }
    let en = gecikme.iter().cloned().fold(0.0, f64::max);
    println!("lab duraklatma_ms_ortanca={:.3} duraklatma_ms_en_kotu={en:.3}", ortanca(gecikme));
    // Hız: 3 milyon komut (geçmiş varsayılan 100 000 adımda dolar ve en eskiler atılır).
    let calistir_bekle = |lab: &mut Lab, hedef: u64| -> (u64, f64) {
        let nesil = lab.komut(id, Komut::Reset).unwrap().nesil;
        rx.try_iter().count();
        let t = Instant::now();
        lab.komut(id, Komut::Run).unwrap();
        let mut son = 0;
        while let Ok(o) = rx.recv_timeout(Duration::from_secs(60)) {
            if o.nesil == nesil {
                son = o.adim;
                if o.adim >= hedef {
                    break;
                }
            }
        }
        lab.komut(id, Komut::Pause).unwrap();
        (son, t.elapsed().as_secs_f64())
    };
    yaz("gecmis_bos");
    let (son, sn) = calistir_bekle(&mut lab, 3_000_000);
    println!("lab calistirma_milyon_komut_sn={:.2}", son as f64 / sn / 1e6);
    yaz("gecmis_dolu_100k_adim_push_dongusu");
    // REP STOSW: her adımda iki bayt değişir (geçmişte en yoğun bellek kaydı türlerinden biri).
    let rep = "org 100h\n    mov ax, 0B800h\n    mov es, ax\nd:\n    inc dx\n    mov al, dl\n    mov ah, dl\n    xor di, di\n    mov cx, 8000h\n    rep stosw\n    jmp d\n";
    lab.komut(id, Komut::Assemble { kaynak: rep.into(), surum: 200 }).unwrap();
    yaz("rep_program_yuklu");
    let (son, sn) = calistir_bekle(&mut lab, 400_000);
    println!("lab rep_stosw_milyon_komut_sn={:.2}", son as f64 / sn / 1e6);
    yaz("gecmis_dolu_100k_adim_rep_stosw");
    // REP ortasında geri adım: en yakın temiz sınıra (REP başına) dönülüp yeniden yürütülür.
    let mut rep_geri = Vec::new();
    for _ in 0..20 {
        let t = Instant::now();
        lab.komut(id, Komut::StepBack).unwrap();
        rep_geri.push(ms(t.elapsed()));
    }
    let en = rep_geri.iter().cloned().fold(0.0, f64::max);
    println!("lab rep_ortasinda_geri_adim_ms_ortanca={:.2} en_kotu={en:.2} (8000h tekrarlı REP)", ortanca(rep_geri));
    let t = Instant::now();
    lab.kapat(id).unwrap();
    println!("lab kapatma_ms={:.2}", ms(t.elapsed()));
    yaz("kapatildi");
    let mut kapat = Vec::new();
    for i in 0..30 {
        let (tx, _rx) = mpsc::sync_channel(OLAY_KUYRUGU);
        let id = lab.ac(Ayar::default(), Some(tx)).unwrap();
        lab.komut(id, Komut::Assemble { kaynak: sonsuz.into(), surum: i }).unwrap();
        lab.komut(id, Komut::Run).unwrap();
        std::thread::sleep(Duration::from_millis(40));
        let t = Instant::now();
        lab.kapat(id).unwrap();
        kapat.push(ms(t.elapsed()));
    }
    let en = kapat.iter().cloned().fold(0.0, f64::max);
    println!("lab calisirken_kapatma_ms_ortanca={:.2} en_kotu={en:.2} (30 tekrar)", ortanca(kapat));
    yaz("30_ac_kapat_sonrasi");
    // Birikme denetimi: 100 tekrar daha; bellek 30 tekrardaki düzeyde kalmalı.
    for i in 0..100 {
        let (tx, _rx) = mpsc::sync_channel(OLAY_KUYRUGU);
        let id = lab.ac(Ayar::default(), Some(tx)).unwrap();
        lab.komut(id, Komut::Assemble { kaynak: sonsuz.into(), surum: i }).unwrap();
        lab.komut(id, Komut::Run).unwrap();
        std::thread::sleep(Duration::from_millis(40));
        lab.kapat(id).unwrap();
    }
    yaz("130_ac_kapat_sonrasi");
}
#[cfg(not(windows))]
fn peak_ws() -> usize {
    0
}

fn fresh(code: &[u8]) -> (Machine, SharedPorts) {
    let p = SharedPorts::default();
    let mut m = Machine::new_8086();
    m.load(code, INIT);
    m.attach_ports(Box::new(p.clone()));
    (m, p)
}

fn us(d: Duration) -> f64 {
    d.as_secs_f64() * 1e6
}

fn olc(yol: &str, boy: &str) {
    let (n, tekrar) = match boy {
        "kisa" => (10u16, 50),
        "uzun" => (3000u16, 3),
        _ => panic!("kisa|uzun"),
    };
    let code = loop_code(n);
    let steps = 1 + 6 * n as usize;
    let ws0 = peak_ws();
    let mut ileri = Vec::new();
    let mut geri1 = Vec::new();
    let mut geri_orta = Vec::new();
    let mut geri_bas = Vec::new();
    let mut gunluk_bayt = 0usize;
    for _ in 0..tekrar {
        let (mut m, p) = fresh(&code);
        match yol {
            "A" => {
                let t = Instant::now();
                assert_eq!(m.run(usize::MAX), steps);
                ileri.push(t.elapsed());
            }
            "B" => {
                let t = Instant::now();
                let mut j = gunluk::Journal::start(&mut m, &p);
                while j.step(&mut m, &p) {}
                ileri.push(t.elapsed());
                assert_eq!(j.entries.len(), steps);
                // Bellek: başlangıç kopyası + son kopya (2 MiB) + kayıtlar + fark baytları
                // + her kayıttaki port durumu kopyası (burada boş).
                gunluk_bayt = 2 * 0x10_0000
                    + j.entries.len() * std::mem::size_of::<gunluk::Entry>()
                    + j.diff_bytes() * std::mem::size_of::<(u32, u8, u8)>();
                for (k, v) in [(steps - 1, &mut geri1), (steps / 2, &mut geri_orta), (0, &mut geri_bas)] {
                    let t = Instant::now();
                    j.rewind(&mut m, &p, k);
                    v.push(t.elapsed());
                }
            }
            "C" => {
                let t = Instant::now();
                let mut j = kanca::Journal::start(&mut m, kanca::Limits::default());
                assert_eq!(j.run(&mut m, &p, usize::MAX), steps);
                ileri.push(t.elapsed());
                gunluk_bayt = j.bytes();
                let t = Instant::now();
                j.back(&mut m, &p).unwrap();
                geri1.push(t.elapsed());
                j.run(&mut m, &p, usize::MAX);
                let t = Instant::now();
                j.rewind_to(&mut m, &p, (steps / 2) as u64).unwrap();
                geri_orta.push(t.elapsed());
                j.run(&mut m, &p, usize::MAX);
                let t = Instant::now();
                j.rewind_to(&mut m, &p, 0).unwrap();
                geri_bas.push(t.elapsed());
                assert!(j.stats.reexecuted_steps <= 2);
            }
            _ => panic!("A|B|C"),
        }
    }
    let med = |v: &mut Vec<Duration>| -> f64 {
        if v.is_empty() {
            return f64::NAN;
        }
        v.sort();
        us(v[v.len() / 2])
    };
    let ileri_us = med(&mut ileri);
    println!(
        "yol={yol} program={boy} adim={steps} tekrar={tekrar} ileri_ms={:.3} adim_ns={:.0} \
geri1_us={:.1} geri_orta_us={:.1} geri_bas_us={:.1} gunluk_kb={:.1} adim_basi_bayt={:.1} tepe_ws_mb={:.1} ws_artis_mb={:.1}",
        ileri_us / 1e3,
        ileri_us * 1e3 / steps as f64,
        med(&mut geri1),
        med(&mut geri_orta),
        med(&mut geri_bas),
        gunluk_bayt as f64 / 1024.0,
        gunluk_bayt as f64 / steps as f64,
        peak_ws() as f64 / 1048576.0,
        (peak_ws() - ws0) as f64 / 1048576.0
    );
}

/// Ölçüm kaynağı: döngü, veri, CALL/RET ve bellek erişimi içeren bloklar.
fn nasm_kaynak(blok: usize) -> String {
    let mut s = String::from("; ölçüm programı\n        org 100h\n");
    for i in 0..blok {
        s.push_str(&format!(
            "b{i}:     mov si, v{i}      ; blok {i}\n        mov cx, 4\nd{i}:     add al, [si]\n        inc si\n        loop d{i}\n        call alt{i}\n        jmp s{i}\nalt{i}:   shl word [t{i}], 1\n        ret\nv{i}      db 1, 2, 3, 4\nt{i}      dw 0\ns{i}:     nop\n\n"
        ));
    }
    s
}

fn nasm_olc(boy: &str) {
    use marty_prototip::nasm;
    let blok = match boy {
        "kucuk" => 1,
        "orta" => 25,
        "buyuk" => 250,
        _ => panic!("kucuk|orta|buyuk"),
    };
    let src = nasm_kaynak(blok);
    let lim = nasm::Limits::default();
    let t = Instant::now();
    let p = nasm::assemble(&src, &lim).expect("derleme");
    let ilk = t.elapsed();
    let mut tek = Vec::new();
    let mut den = Vec::new();
    for _ in 0..20 {
        let t = Instant::now();
        nasm::denetle(&src, &lim).unwrap();
        den.push(t.elapsed());
        let t = Instant::now();
        let q = nasm::assemble(&src, &lim).unwrap();
        tek.push(t.elapsed());
        assert_eq!(q.bytes, p.bytes);
    }
    tek.sort();
    den.sort();
    println!(
        "nasm program={boy} satir={} kaynak_bayt={} makine_kodu_bayt={} ilk_ms={:.1} tekrar_ms_ortanca={:.1} tekrar_ms_en_iyi={:.1} denetim_ms={:.2} nasm_tepe_bellek_mb={:.1} surec_tepe_mb={:.1}",
        src.lines().count(),
        src.len(),
        p.bytes.len(),
        ilk.as_secs_f64() * 1e3,
        tek[10].as_secs_f64() * 1e3,
        tek[0].as_secs_f64() * 1e3,
        den[10].as_secs_f64() * 1e3,
        p.nasm_tepe_bellek as f64 / 1048576.0,
        peak_ws() as f64 / 1048576.0
    );
}

/// Yalıtım maliyetinin parçaları: AppContainer profili, ACL ve yalıtımsız ham NASM başlatma.
fn kum_olc() {
    use marty_prototip::{kum, nasm};
    let orta = |mut v: Vec<f64>| {
        v.sort_by(f64::total_cmp);
        v[v.len() / 2]
    };
    let mut profil = Vec::new();
    let mut acl = Vec::new();
    let dir = std::env::temp_dir().join(format!("praxbyte-kum-olc-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    for i in 0..20 {
        let t = Instant::now();
        let sid = kum::AcSid::olustur(&format!("PraxByte.Kum.Olcum.{}.{i}", std::process::id())).unwrap();
        let p = t.elapsed();
        let t = Instant::now();
        sid.izin_ver(&dir, true).unwrap();
        acl.push(t.elapsed().as_secs_f64() * 1e3);
        let t = Instant::now();
        drop(sid);
        profil.push((p + t.elapsed()).as_secs_f64() * 1e3);
    }
    std::fs::remove_dir_all(&dir).unwrap();
    let mut ham = Vec::new();
    let w = std::env::temp_dir().join(format!("praxbyte-kum-ham-{}", std::process::id()));
    std::fs::create_dir_all(&w).unwrap();
    std::fs::write(w.join("k.asm"), "[bits 16]\nnop\n").unwrap();
    for _ in 0..20 {
        let t = Instant::now();
        let st = std::process::Command::new(nasm::nasm_path())
            .args(["-a", "-f", "bin", "-o", "k.bin", "k.asm"])
            .current_dir(&w)
            .status()
            .unwrap();
        assert!(st.success());
        ham.push(t.elapsed().as_secs_f64() * 1e3);
    }
    std::fs::remove_dir_all(&w).unwrap();
    println!(
        "kum profil_olustur_sil_ms={:.1} acl_ms={:.2} ham_nasm_ms={:.1}",
        orta(profil),
        orta(acl),
        orta(ham)
    );
}
