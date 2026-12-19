//! Yalıtım yoklayıcısı (0.6C.14C, 0.6C.14D.1). NASM yerine kum havuzunda çalıştırılır ve her
//! denemenin sonucunu Windows hata koduyla birlikte çalışma klasöründeki `rapor.txt` dosyasına
//! yazar. Böylece bir işlemin neden başarısız olduğu (erişim reddi mi, başka bir neden mi)
//! doğrulanabilir. Yalnız sınamanın verdiği geçici yolları kullanır.
//!
//! Komutlar (her argüman bir deneme):
//!   oku:<yol>  yaz:<yol>  listele:<klasör>  cocuk  tcp:<adres:port>  udp  udpgonder:<adres:port>  dns:<ad>
//!   bellek:<MiB>  uyu:<ms>  dongu  cok  buyuk:<KiB>  doldur:<MiB>  tdoldur:<MiB>  ortam

use std::io::Write;

fn sonuc<T>(r: std::io::Result<T>) -> String {
    match r {
        Ok(_) => "basarili".into(),
        Err(e) => format!("engellendi kod={} ({e})", e.raw_os_error().unwrap_or(-1)),
    }
}

fn main() {
    let mut rapor = std::fs::File::create("rapor.txt").expect("çalışma klasörüne yazılamadı");
    let mut yaz = |s: String| {
        let _ = writeln!(rapor, "{s}");
        let _ = rapor.flush();
    };
    for arg in std::env::args().skip(1) {
        let (k, v) = arg.split_once(':').unwrap_or((arg.as_str(), ""));
        let r = match k {
            "oku" => sonuc(std::fs::read(v)),
            "yaz" => sonuc(std::fs::write(v, b"kacak")),
            "listele" => match std::fs::read_dir(v) {
                Ok(rd) => {
                    let mut n: Vec<String> =
                        rd.flatten().map(|e| e.file_name().to_string_lossy().into_owned()).collect();
                    n.sort();
                    format!("basarili [{}]", n.join(","))
                }
                Err(e) => sonuc::<()>(Err(e)),
            },
            "cocuk" => sonuc(std::process::Command::new("C:\\Windows\\System32\\cmd.exe").args(["/c", "exit"]).spawn()),
            "tcp" => sonuc(std::net::TcpStream::connect_timeout(
                &v.parse().expect("adres"),
                std::time::Duration::from_millis(500),
            )),
            "udp" => sonuc(std::net::UdpSocket::bind("127.0.0.1:0")),
            "udpgonder" => sonuc(
                std::net::UdpSocket::bind("127.0.0.1:0").and_then(|u| u.send_to(b"kacak", v)),
            ),
            "dns" => sonuc(std::net::ToSocketAddrs::to_socket_addrs(&(v, 80))),
            "bellek" => {
                yaz(format!("{arg}=deneniyor"));
                let n: usize = v.parse().unwrap_or(64) << 20;
                let mut b = vec![0u8; n];
                for i in (0..n).step_by(4096) {
                    b[i] = 1;
                }
                std::hint::black_box(&b);
                "ayrildi".into()
            }
            "uyu" => {
                std::thread::sleep(std::time::Duration::from_millis(v.parse().unwrap_or(1000)));
                "bitti".into()
            }
            "dongu" => {
                yaz(format!("{arg}=basladi"));
                let mut x = 0u64;
                loop {
                    x = std::hint::black_box(x.wrapping_add(1));
                }
            }
            "cok" => {
                yaz(format!("{arg}=cokuyor"));
                std::process::abort();
            }
            "buyuk" => sonuc(std::fs::write("buyuk.bin", vec![7u8; v.parse::<usize>().unwrap_or(1) << 10])),
            // 1 MiB'lik parçalarla yazar; disk gözetimi sınamaları için (en çok verilen MiB).
            "doldur" | "tdoldur" => {
                let yol = if k == "doldur" {
                    std::path::PathBuf::from("doldur.bin")
                } else {
                    std::env::temp_dir().join("doldur.bin")
                };
                yaz(format!("{arg}=basladi {}", yol.display()));
                let parca = vec![0x5Au8; 1 << 20];
                let mut f = std::fs::File::create(&yol).expect("dosya");
                for i in 0..v.parse::<usize>().unwrap_or(1) {
                    f.write_all(&parca).expect("yazma");
                    f.flush().unwrap();
                    yaz(format!("{arg}={} MiB", i + 1));
                }
                "bitti".into()
            }
            "ortam" => std::env::vars().map(|(k, _)| k).collect::<Vec<_>>().join(","),
            _ => "bilinmeyen".into(),
        };
        yaz(format!("{arg}={r}"));
    }
}
