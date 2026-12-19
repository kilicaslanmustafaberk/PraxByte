//! 0.6C.14D.3 çökme benzetimi: kum havuzunda uzun süren bir iş başlatır. Sınama bu süreci
//! TerminateProcess ile öldürür; Drop çalışmadığı için klasör ve profil kalır.
//! Kullanım: kum_coku <kök> <ikili> <sha256>
use std::sync::atomic::AtomicBool;

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let ik = marty_prototip::kum::Ikili { yol: a[2].clone().into(), sha256: a[3].clone() };
    let s = marty_prototip::kum::Sinirlar {
        kok: Some(a[1].clone().into()),
        sure: std::time::Duration::from_secs(30),
        ..Default::default()
    };
    let g = marty_prototip::kum::Gorev {
        ikili: &ik,
        argumanlar: &["uyu:30000"],
        girdiler: &[("sir.txt", b"x")],
        ciktilar: &[],
        ortam: &[],
        sinir: &s,
    };
    let _ = marty_prototip::kum::calistir(&g, &AtomicBool::new(false));
}
