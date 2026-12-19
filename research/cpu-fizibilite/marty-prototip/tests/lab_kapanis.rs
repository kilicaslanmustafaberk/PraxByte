//! 0.6C.14F.2: derleme sürerken oturum kapatma. Kum klasörleri süreç kimliğiyle adlandırıldığı
//! için bu sınama, başka derlemeler aynı anda çalışmasın diye ayrı sınama ikilisindedir.
#![cfg(windows)]

use marty_prototip::lab::*;
use std::sync::mpsc;
use std::time::{Duration, Instant};

const SONSUZ: &str = "org 100h\nd: inc ax\n    push ax\n    pop bx\n    jmp d\n";

#[test]
fn derleme_surerken_oturum_kapatma() {
    let kum = std::env::temp_dir();
    let onek = format!("praxbyte-kum-{}-", std::process::id());
    let kalinti = || {
        std::fs::read_dir(&kum).unwrap().flatten().filter(|e| e.file_name().to_string_lossy().starts_with(&onek)).count()
    };
    let mut lab = Lab::default();
    for i in 0..5 {
        let id = lab.ac(Ayar::default(), None).unwrap();
        let r = lab.gonder(id, Komut::Assemble { kaynak: SONSUZ.into(), surum: i }).unwrap();
        std::thread::sleep(Duration::from_millis(i * 15));
        let t = Instant::now();
        lab.kapat(id).unwrap();
        assert!(t.elapsed() < Duration::from_secs(3), "kapanış {:?}", t.elapsed());
        // Yanıt ya gelmiştir ya da kanal kapanmıştır; asılı kalmaz.
        let _ = r.recv_timeout(Duration::from_secs(1)).map_err(|e| assert_eq!(e, mpsc::RecvTimeoutError::Disconnected));
    }
    assert_eq!(kalinti(), 0, "derleme kumu temizlenmedi");
}

