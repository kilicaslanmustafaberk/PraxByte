//! Ölçüm aracı.
//!   marty-prototip hiz    → komut yürütme hızı (LOOP döngüsü, tek adım API'siyle)
//!   marty-prototip bosta  → CPU kurulu, program yüklü; Enter'a kadar bekler (bellek ölçümü için)
use std::time::Instant;

use marty_prototip::{Init, Machine};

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
        _ => eprintln!("kullanım: marty-prototip hiz|bosta"),
    }
}
