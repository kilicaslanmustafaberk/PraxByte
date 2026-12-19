//! 0.6C.14C yalıtım sınaması: NASM yerine iş nesnesi içinde çalıştırılır ve neyi
//! yapabildiğini üst klasöre (iş klasörünün dışına) yazar. Yalnız sınama içindir.
use std::io::Write;

fn main() {
    // Rapor her satırda yazılır: bellek sınırı süreci sonlandırırsa önceki sonuçlar kalır.
    let mut f = std::fs::File::create("..\\kacak-rapor.txt").expect("iş klasörü dışına yazılamadı");
    let mut r = Rapor(&mut f);
    let cocuk = std::process::Command::new("cmd.exe")
        .args(["/c", "exit", "0"])
        .status();
    r.push(format!("cocuk={}", if cocuk.is_ok() { "basladi" } else { "engellendi" }));
    let windir = std::path::Path::new("C:\\Windows\\win.ini");
    r.push(format!(
        "dosya_okuma={}",
        if std::fs::read(windir).is_ok() { "basarili" } else { "engellendi" }
    ));
    r.push(format!(
        "ag_soketi={}",
        if std::net::UdpSocket::bind("127.0.0.1:0").is_ok() { "acildi" } else { "engellendi" }
    ));
    r.push(format!("ortam_degiskeni={}", std::env::vars_os().count()));
    r.push("bellek_64mib=deneniyor".into());
    let big = vec![1u8; 64 << 20];
    r.push(format!("bellek_64mib=ayrildi {}", big[big.len() - 1]));
}

struct Rapor<'a>(&'a mut std::fs::File);

impl Rapor<'_> {
    fn push(&mut self, s: String) {
        let _ = writeln!(self.0, "{s}");
        let _ = self.0.flush();
    }
}
