//! PraxByte C++ laboratuvarı geliştirme sınama aracı (0.7.3A). Ürünün parçası değildir;
//! `gelistirme` özelliğiyle derlenir. Araştırma prototipindeki (`research/cpp-lab/kum-cpp`)
//! sınamaların ürün sandığı (`crates/cpplab`) üzerinde tekrarıdır. Yalnız bu sandıktaki sabit,
//! incelenmiş programları kullanır.
//!
//! cpplab-sinama hazirla [--paket D]            araç zinciri yeteneğine okuma izni (geçici deney klasörü)
//! cpplab-sinama sabit [--yalitimsiz] [--kok D] [--paket D]   12 sabit sınama
//! cpplab-sinama kutuphane [--kok D] [--paket D] hazır örnek kütüphanesi (yalıtımlı, gerçek çıktı)
//! cpplab-sinama guvenlik [--paket D] [--kok D] güvenlik ve dayanıklılık sınamaları
//! cpplab-sinama olcum [--tekrar N] [--paket D] ölçümler (LLVM, yalıtımlı ve yalıtımsız)
//! cpplab-sinama paket-uret <kaynak> <hedef>    çekirdek dil paketi + lisans dosyaları + bildirim
//! cpplab-sinama wasi-paket-uret <wasi-sdk> <koşucu.exe> <hedef>  öğrenci kodu paketi (0.7.10C)
//! cpplab-sinama paket-sina <paket>             eksik/yanlış sürüm/değişmiş/taşınmış senaryoları
//! cpplab-sinama wasi --wasi <paket>            öğrenci kodu hattı: kütüphane, sınırlar, yasaklar (0.7.10)
//! cpplab-sinama senaryo --klasor <D> [--wasi <paket>]  proje senaryoları
//! cpplab-sinama isci <paket> <kok>             (iç kullanım) işçi kapanış sınaması
//! cpplab-sinama temizle [--kok D]              kalıntı klasör ve profilleri temizler
//!
//! Varsayılan paket yolu ürünle aynıdır (`konum::paket_yolu`): Program Files altı, geliştirme
//! derlemesinde `PRAXBYTE_CPP_PAKET` ile değiştirilebilir.
use praxbyte_cpplab::arac::{self, Arac, Hat, YETENEK};
use praxbyte_cpplab::kum::{self, Calisma, Durum, Sinir, Yetenek};
use praxbyte_cpplab::wasi::{self, WasiArac, WasiHat, Yetenekler};
use praxbyte_cpplab::{konum, paket, tani};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

const GUVENLIK: &str = include_str!("../../sinama/guvenlik.cpp");
const ETKILESIM: &str = include_str!("../../sinama/etkilesim.cpp");
const ORTA: &str = include_str!("../../sinama/orta.cpp");
const BUYUK: &str = include_str!("../../sinama/buyuk.cpp");

fn ms(d: Duration) -> f64 {
    d.as_secs_f64() * 1000.0
}

/// Bildirimdeki LLVM sürümü (yalnız rapor için; güven denetimi `paket::dogrula` ile yapılır).
fn llvm_surumu(kok: &Path) -> String {
    std::fs::read_to_string(kok.join(paket::BILDIRIM))
        .ok()
        .and_then(|m| paket::Bildirim::coz(&m).ok())
        .and_then(|b| b.alan("llvm").map(str::to_string))
        .unwrap_or_else(|| "?".into())
}

/// Tanıdan ilk derleyici hatası: (satır, sütun, metin).
fn ilk_hata(tani: &str) -> Option<(u32, u32, String)> {
    for l in tani.lines() {
        if let Some(r) = l.strip_prefix("main.cpp:") {
            let mut it = r.splitn(3, ':');
            let (a, b, c) = (it.next()?, it.next()?, it.next()?);
            if c.trim_start().starts_with("error") {
                return Some((a.parse().ok()?, b.parse().ok()?, c.trim().to_string()));
            }
        }
    }
    None
}

fn arg(ad: &str) -> Option<String> {
    let a: Vec<String> = std::env::args().collect();
    a.iter()
        .position(|x| x == ad)
        .and_then(|i| a.get(i + 1).cloned())
}
fn var(ad: &str) -> bool {
    std::env::args().any(|x| x == ad)
}
fn varsayilan_paket() -> PathBuf {
    konum::paket_yolu().expect("paket yolu")
}
fn paket_yolu() -> PathBuf {
    arg("--paket")
        .map(PathBuf::from)
        .unwrap_or_else(varsayilan_paket)
}
fn kok_yolu() -> PathBuf {
    let k = arg("--kok")
        .map(PathBuf::from)
        .unwrap_or_else(std::env::temp_dir);
    std::fs::create_dir_all(&k).expect("kök klasör");
    k
}

fn hat<'a>(a: &'a Arac, y: Option<&'a Yetenek>, yalitim: bool) -> Hat<'a> {
    Hat {
        arac: a,
        yetenek: y,
        yalitim,
        derleme_siniri: Sinir::derleme(),
        calistirma_siniri: Sinir::calistirma(),
        pid: None,
    }
}

fn arac_al(tur: &str) -> (Arac, Option<Yetenek>) {
    match tur {
        "msvc" => panic!("MSVC karşılaştırması yalnız araştırma prototipindedir (kum-cpp)."),
        _ => (
            Arac::llvm(&paket_yolu(), &llvm_surumu(&paket_yolu())).expect("LLVM paketi"),
            Some(Yetenek::tureti(YETENEK).expect("yetenek")),
        ),
    }
}

fn main() {
    let komut = std::env::args().nth(1).unwrap_or_default();
    let kod = match komut.as_str() {
        "hazirla" => hazirla(),
        "sabit" => sabit(),
        "kutuphane" => kutuphane(),
        "senaryo" => senaryo(),
        "wasi" => wasi_sina(),
        "guvenlik" => guvenlik(),
        "etkilesim" => etkilesim(),
        "olcum" => olcum(),
        "paket-uret" => paket_uret(),
        "wasi-paket-uret" => wasi_paket_uret(),
        "paket-sina" => paket_sina(),
        "paket-denetle" => paket_denetle(),
        "isci" => isci(),
        "kos" => kos(),
        "yetenek" => {
            for ad in [YETENEK, wasi::YETENEK_ARAC, wasi::YETENEK_KOSUCU] {
                let y = Yetenek::tureti(ad).expect("yetenek");
                println!("{} {}", y.ad, y.metin());
            }
            0
        }
        "temizle" => {
            let t = kum::artiklari_temizle(&kok_yolu());
            println!("{t:?}");
            0
        }
        _ => {
            eprintln!(
                "komut: hazirla | sabit | kutuphane | senaryo | guvenlik | olcum | paket-uret | paket-sina | temizle"
            );
            2
        }
    };
    std::process::exit(kod);
}

fn hazirla() -> i32 {
    let p = paket_yolu();
    let y = Yetenek::tureti(YETENEK).expect("yetenek");
    let t = Instant::now();
    match y.okuma_ver(&p) {
        Ok(()) => {
            println!(
                "Yetenek {} ({}) için okuma izni verildi: {:.0} ms",
                y.ad,
                y.metin(),
                ms(t.elapsed())
            );
            0
        }
        Err(e) => {
            println!("İzin verilemedi: {e}");
            1
        }
    }
}

// ---------------------------------------------------------------- 12 sabit sınama (0052 ile aynı)

struct Fikstur {
    ad: &'static str,
    govde: &'static str,
    girdi: &'static str,
    beklenen: &'static str,
    baslik: &'static str,
}

const FIKSTUR: &[Fikstur] = &[
    Fikstur {
        ad: "hello",
        govde: r#"std::cout << "Hello World\n";"#,
        girdi: "",
        beklenen: "Hello World\n",
        baslik: "",
    },
    Fikstur {
        ad: "sum",
        govde: "int x{}, y{}; std::cin >> x >> y; std::cout << x+y;",
        girdi: "17 25",
        beklenen: "42",
        baslik: "",
    },
    Fikstur {
        ad: "branch",
        govde: r#"int n{}; std::cin >> n; if (n<0) std::cout << "eksi"; else std::cout << "arti";"#,
        girdi: "-5",
        beklenen: "eksi",
        baslik: "",
    },
    Fikstur {
        ad: "loop",
        govde: "int s=0; for(int i=1;i<=5;++i) s+=i; std::cout << s;",
        girdi: "",
        beklenen: "15",
        baslik: "",
    },
    Fikstur {
        ad: "array",
        govde: "int a[]{4,7,9}; std::cout << a[2]-a[0];",
        girdi: "",
        beklenen: "5",
        baslik: "",
    },
    Fikstur {
        ad: "function",
        govde: "std::cout << square(6);",
        girdi: "",
        beklenen: "36",
        baslik: "int square(int n) { return n*n; }",
    },
    Fikstur {
        ad: "class",
        govde: "Counter c; c.add(); std::cout << c.value();",
        girdi: "",
        beklenen: "1",
        baslik:
            "class Counter { int n{}; public: void add(){++n;} int value() const {return n;} };",
    },
    Fikstur {
        ad: "stl",
        govde: "std::vector<int> v{7,1,4}; std::ranges::sort(v); std::cout << v.front();",
        girdi: "",
        beklenen: "1",
        baslik: "#include <vector>\n#include <algorithm>",
    },
    Fikstur {
        ad: "compile",
        govde: "std::cout << missing_name;",
        girdi: "",
        beklenen: "",
        baslik: "",
    },
    Fikstur {
        ad: "runtime",
        govde: r#"std::cout << "once"; std::cerr << "kontrollu"; return 7;"#,
        girdi: "",
        beklenen: "once",
        baslik: "",
    },
    Fikstur {
        ad: "timeout",
        govde: r#"std::cout << "ready" << std::endl; std::this_thread::sleep_for(std::chrono::seconds(5));"#,
        girdi: "",
        beklenen: "ready\n",
        baslik: "#include <thread>\n#include <chrono>",
    },
    Fikstur {
        ad: "cancel",
        govde: r#"std::cout << "ready" << std::endl; std::this_thread::sleep_for(std::chrono::seconds(5));"#,
        girdi: "",
        beklenen: "ready\n",
        baslik: "#include <thread>\n#include <chrono>",
    },
];

fn crlf(v: &[u8]) -> String {
    String::from_utf8_lossy(v).replace("\r\n", "\n")
}

fn uyari_var(tani: &str) -> bool {
    tani.contains("warning:")
}

fn sabit() -> i32 {
    let tur = arg("--arac").unwrap_or_else(|| "llvm".into());
    let (a, y) = arac_al(&tur);
    let yal = !var("--yalitimsiz");
    let kok = kok_yolu();
    println!(
        "Araç: {} · yalıtım: {} · kök: {}",
        a.surum,
        if yal {
            "AppContainer + iş nesnesi"
        } else {
            "yok (kontrol)"
        },
        kok.display()
    );
    let mut gecen = 0;
    for f in FIKSTUR {
        let src = format!(
            "#include <iostream>\n{}\nint main() {{\n    {}\n}}\n",
            f.baslik, f.govde
        );
        let mut h = hat(&a, y.as_ref(), yal);
        h.calistirma_siniri.sure = if f.ad == "timeout" {
            Duration::from_millis(1000)
        } else {
            Duration::from_secs(3)
        };
        let is = Calisma::yeni(&kok).expect("iş kökü");
        let iptal = AtomicBool::new(false);
        let d = match arac::derle(&h, &is, src.as_bytes(), &iptal) {
            Ok(d) => d,
            Err(e) => {
                println!("✗ {}: {e}", f.ad);
                continue;
            }
        };
        let dms = ms(d.derle.sure) + d.bagla.as_ref().map(|b| ms(b.sure)).unwrap_or(0.0);
        let mut satir = format!(
            "{:<9} derleme {:>5.0} ms (bağlama {:>4.0}) derleyici {:>6} KiB süreç {}",
            f.ad,
            dms,
            d.bagla.as_ref().map(|b| ms(b.sure)).unwrap_or(0.0),
            d.derle.tepe_bellek >> 10,
            d.derle.toplam_surec
        );
        let ok = if f.ad == "compile" {
            match ilk_hata(&d.tani) {
                Some((4, 18, m))
                    if !d.basarili() && (m.contains("missing_name") || m.contains("C2065")) =>
                {
                    satir += &format!(" · tanı (4,18) {m}");
                    true
                }
                x => {
                    satir += &format!(" · beklenmeyen tanı {x:?} {}", d.tani);
                    false
                }
            }
        } else if !d.basarili() || uyari_var(&d.tani) {
            satir += &format!(" · derleme sorunu: {}", d.tani.trim());
            false
        } else {
            let exe = d.exe.as_ref().unwrap();
            let iptal = std::sync::Arc::new(AtomicBool::new(false));
            let tetik = if f.ad == "cancel" {
                let i = iptal.clone();
                Some(std::thread::spawn(move || {
                    std::thread::sleep(Duration::from_millis(300));
                    i.store(true, Ordering::SeqCst);
                }))
            } else {
                None
            };
            let r = arac::calistir(&h, &is, exe, f.girdi.as_bytes(), &[], &iptal, None);
            if let Some(t) = tetik {
                let _ = t.join();
            }
            match r {
                Err(e) => {
                    satir += &format!(" · çalıştırılamadı: {e}");
                    false
                }
                Ok(r) => {
                    let (durum, err, kod) = match f.ad {
                        "timeout" => (Durum::ZamanAsimi, "", None),
                        "cancel" => (Durum::Iptal, "", None),
                        "runtime" => (Durum::Bitti, "kontrollu", Some(7)),
                        _ => (Durum::Bitti, "", Some(0)),
                    };
                    satir += &format!(
                        " · çalışma {:>4.0} ms bellek {:>5} KiB {:?} çıkış {}{}",
                        ms(r.sure),
                        r.tepe_bellek >> 10,
                        r.durum,
                        r.cikis,
                        r.durdurma
                            .map(|d| format!(" durdurma {:.1} ms", ms(d)))
                            .unwrap_or_default()
                    );
                    r.durum == durum
                        && crlf(&r.stdout) == f.beklenen
                        && crlf(&r.stderr) == err
                        && kod.map(|k| r.cikis == k).unwrap_or(r.cikis != 0)
                }
            }
        };
        drop(is);
        if ok {
            gecen += 1;
        }
        println!("{} {satir}", if ok { "✓" } else { "✗" });
    }
    let kalan = std::fs::read_dir(&kok)
        .map(|rd| {
            rd.flatten()
                .filter(|e| e.file_name().to_string_lossy().starts_with(kum::KOK_ONEKI))
                .count()
        })
        .unwrap_or(0);
    println!(
        "{gecen}/{} geçti · kalan iş klasörü {kalan} · PraxByte C++ profili {}",
        FIKSTUR.len(),
        kum::profil_sayisi()
    );
    if gecen == FIKSTUR.len() && kalan == 0 {
        0
    } else {
        1
    }
}

// ---------------------------------------------------------------- hazır örnek kütüphanesi

/// Ürünün güvenilir sabit listesindeki her kütüphane örneği yalıtım içinde derlenir, örnek
/// girdiyle çalıştırılır ve standart çıktı birebir karşılaştırılır. Uyarı, standart hata
/// çıktısı veya sıfırdan farklı çıkış kodu da başarısızlıktır.
/// Bitirme projesi örnek çözümlerinin kenar durumları: (örnek, girdi, beklenen stdout, çıkış kodu).
const KENAR: &[(&str, &str, &str, u32)] = &[
    (
        "proje-market-fisi",
        "1\nÇay 1000 100000.00\n",
        "Çay x1000 = 100000000.00 TL\nAra toplam: 100000000.00 TL\nİndirim: 10000000.00 TL\nKDV (%20): 18000000.00 TL\nGenel toplam: 108000000.00 TL\n",
        0,
    ),
    (
        "proje-market-fisi",
        "2\nKalem 1 12.\nSilgi 1001 1\n",
        "Geçersiz fiyat: Kalem\nGeçersiz adet: Silgi\nAra toplam: 0.00 TL\nİndirim: 0.00 TL\nKDV (%20): 0.00 TL\nGenel toplam: 0.00 TL\n",
        0,
    ),
    (
        "proje-market-fisi",
        "2\nKek 3 0.05\n",
        "Kek x3 = 0.15 TL\nEksik ürün satırı: 2. ürün okunamadı.\nAra toplam: 0.15 TL\nİndirim: 0.00 TL\nKDV (%20): 0.03 TL\nGenel toplam: 0.18 TL\n",
        0,
    ),
    (
        "proje-market-fisi",
        "1\nMum 1 500.05\n",
        "Mum x1 = 500.05 TL\nAra toplam: 500.05 TL\nİndirim: 50.01 TL\nKDV (%20): 90.01 TL\nGenel toplam: 540.05 TL\n",
        0,
    ),
    ("proje-market-fisi", "51\n", "Ürün sayısı 1 ile 50 arasında olmalı.\n", 1),
    (
        "proje-ogrenci-notlari",
        "2\nA 85 85\nB 84 85\n",
        "A: ortalama 85.0, harf A\nB: ortalama 84.6, harf B\nSınıf ortalaması: 84.8\nKayıt yazıldı: 2 öğrenci\nGeri okundu: 2 öğrenci, veriler aynı\nBozuk kayıt denemesi: kayıt 2 okunamadı; önceki 2 kayıt korunuyor\n",
        0,
    ),
    (
        "proje-ogrenci-notlari",
        "1\nAli -1 50\n",
        "Ali: notlar 0 ile 100 arasında olmalı, kayıt atlandı.\nGeçerli öğrenci yok.\n",
        1,
    ),
    ("proje-ogrenci-notlari", "2\nAli 50\n", "1. öğrenci okunamadı.\n", 1),
    (
        "proje-envanter",
        "ekle k 100000\nekle k 100000\nekle k 100000\nekle k 100000\nekle k 100000\nekle k 100000\nekle k 100000\nekle k 100000\nekle k 100000\nekle k 100000\nekle k 1\nrapor\n",
        "Eklendi: k (100000)\nEklendi: k (100000)\nEklendi: k (100000)\nEklendi: k (100000)\nEklendi: k (100000)\nEklendi: k (100000)\nEklendi: k (100000)\nEklendi: k (100000)\nEklendi: k (100000)\nEklendi: k (100000)\nHata: k için stok üst sınırı aşılır\nRapor:\nk: 1000000\nToplam ürün çeşidi: 1, toplam adet: 1000000\n",
        0,
    ),
    (
        "proje-envanter",
        "cikar kalem 1\nekle\nrapor\n\nyok x 1\nekle a 0\n",
        "Hata: kalem envanterde yok\nHata: ürün adı eksik\nRapor:\nToplam ürün çeşidi: 0, toplam adet: 0\nHata: bilinmeyen komut: yok\nHata: a için geçersiz miktar\n",
        0,
    ),
];

/// 0.7.3F etkileşimli konsol prototipi: çalışırken girdi, canlı çıktı, ayrı hata akışı,
/// bekleme olayı, durdurma, süre/çıktı/girdi/CPU sınırları ve tekrar çalıştırma temizliği.
fn etkilesim() -> i32 {
    use kum::{Akis, Etkilesim, Olay};
    use std::sync::mpsc;
    let (a, y) = arac_al("llvm");
    let kok = kok_yolu();
    let h = hat(&a, y.as_ref(), true);
    let is = Calisma::yeni(&kok).unwrap();
    let d = arac::derle(&h, &is, ETKILESIM.as_bytes(), &AtomicBool::new(false)).expect("derle");
    if !d.basarili() || uyari_var(&d.tani) {
        println!("Sınama programı derlenmedi: {}", d.tani);
        return 1;
    }
    let exe = d.exe.unwrap();
    drop(is);

    struct Kosu {
        gonder: mpsc::Sender<Option<Vec<u8>>>,
        olaylar: mpsc::Receiver<Olay>,
        // Parçalar bayt olarak biriktirilir: tamponsuz akışta çok baytlı bir karakter iki
        // parçaya bölünebilir, ayrı ayrı çözülürse bozulur (0.7.3F bulgusu).
        cikti_b: Vec<u8>,
        hata_b: Vec<u8>,
        cikti: String,
        hata: String,
        bekledi: bool,
        sinir_olayi: bool,
        iptal: Arc<AtomicBool>,
        is: std::thread::JoinHandle<Result<kum::Sonuc, kum::KumHata>>,
    }
    impl Kosu {
        /// Olayları biriktirir; koşul sağlanınca ya da süre dolunca döner.
        fn bekle(&mut self, sure: Duration, kosul: impl Fn(&Kosu) -> bool) -> bool {
            let t = Instant::now();
            while t.elapsed() < sure {
                if kosul(self) {
                    return true;
                }
                if let Ok(o) = self.olaylar.recv_timeout(Duration::from_millis(5)) {
                    match o {
                        Olay::Veri(Akis::Cikti, v) => self.cikti_b.extend(v),
                        Olay::Veri(Akis::Hata, v) => self.hata_b.extend(v),
                        Olay::Bekliyor(b) => self.bekledi |= b,
                        Olay::GirdiSiniri => self.sinir_olayi = true,
                    }
                    self.cikti = String::from_utf8_lossy(&self.cikti_b).into_owned();
                    self.hata = String::from_utf8_lossy(&self.hata_b).into_owned();
                }
            }
            kosul(self)
        }
        fn yaz(&self, s: &str) {
            let _ = self.gonder.send(Some(s.as_bytes().to_vec()));
        }
        fn sonuc(mut self) -> (Result<kum::Sonuc, kum::KumHata>, Kosu2) {
            let r = self.is.join().expect("iş parçacığı");
            while let Ok(o) = self.olaylar.try_recv() {
                match o {
                    Olay::Veri(Akis::Cikti, v) => self.cikti_b.extend(v),
                    Olay::Veri(Akis::Hata, v) => self.hata_b.extend(v),
                    Olay::Bekliyor(b) => self.bekledi |= b,
                    Olay::GirdiSiniri => self.sinir_olayi = true,
                }
            }
            self.cikti = String::from_utf8_lossy(&self.cikti_b).into_owned();
            (
                r,
                Kosu2 {
                    cikti: self.cikti,
                    sinir_olayi: self.sinir_olayi,
                },
            )
        }
    }
    struct Kosu2 {
        cikti: String,
        sinir_olayi: bool,
    }
    let baslat = |sinir: Sinir| -> Kosu {
        let (gonder, al) = mpsc::channel();
        let (olay_tx, olaylar) = mpsc::channel();
        let olay_tx = Mutex::new(olay_tx);
        let e = Arc::new(Etkilesim {
            girdi: Mutex::new(Some(al)),
            olay: Arc::new(move |o| {
                let _ = olay_tx.lock().unwrap().send(o);
            }),
        });
        let iptal = Arc::new(AtomicBool::new(false));
        let (a2, kok2, exe2, iptal2) = (a.clone(), kok.clone(), exe.clone(), iptal.clone());
        let yetenekli = y.is_some();
        let is = std::thread::spawn(move || {
            // Yetenek kimliği iş parçacığında yeniden türetilir (aynı ad, aynı SID).
            let y2 = yetenekli.then(|| Yetenek::tureti(YETENEK).expect("yetenek"));
            let h = hat(&a2, y2.as_ref(), true);
            let c = Calisma::yeni(&kok2).unwrap();
            arac::calistir_etkilesimli(&h, &c, &exe2, &[], &sinir, &e, &iptal2, None)
        });
        Kosu {
            gonder,
            olaylar,
            cikti_b: Vec::new(),
            hata_b: Vec::new(),
            cikti: String::new(),
            hata: String::new(),
            bekledi: false,
            sinir_olayi: false,
            iptal,
            is,
        }
    };
    let mut r = Rapor { satirlar: vec![] };
    let profil0 = kum::profil_sayisi();

    // 1–5. Canlı istem, Türkçe girdi, çok satır, ayrı hata akışı, bekleme olayı ve dosya sonu.
    {
        let mut k = baslat(Sinir::etkilesimli());
        let istem = k.bekle(Duration::from_secs(5), |k| k.cikti.contains("Adın? "));
        let bekleme = k.bekle(Duration::from_secs(2), |k| k.bekledi);
        r.ekle(
            istem,
            "canli_istem",
            format!("endl olmadan istem okumadan önce geldi: {istem}"),
        );
        r.ekle(
            bekleme,
            "bekleme_olayi",
            format!("girdi beklerken olay: {bekleme}"),
        );
        let t = Instant::now();
        k.yaz("Çağrı Öz\n");
        let yanit = k.bekle(Duration::from_secs(3), |k| {
            k.cikti.contains("Merhaba, Çağrı Öz!")
        });
        let gecikme = t.elapsed();
        r.ekle(
            yanit && gecikme < Duration::from_millis(500),
            "turkce_girdi",
            format!(
                "Türkçe ve boşluklu satır yankılandı: {yanit}, gidiş-dönüş {:.1} ms",
                ms(gecikme)
            ),
        );
        k.yaz("hata\n");
        let hata = k.bekle(Duration::from_secs(3), |k| {
            k.hata.contains("uyarı: stderr satırı")
        });
        r.ekle(
            hata && !k.cikti.contains("stderr"),
            "ayri_hata_akisi",
            format!(
                "stderr ayrı akışta, bayt düzeyinde birleştirildi: {hata} · {:?}",
                k.hata.trim()
            ),
        );
        k.yaz("bir\niki\n");
        let cok = k.bekle(Duration::from_secs(3), |k| k.cikti.contains("Satır 2: iki"));
        r.ekle(cok, "cok_satir", format!("tek parçada iki satır: {cok}"));
        let _ = k.gonder.send(None);
        let (s, son) = k.sonuc();
        let ok = matches!(&s, Ok(x) if x.durum == Durum::Bitti && x.cikis == 0)
            && son.cikti.contains("girdi bitti 2");
        r.ekle(
            ok,
            "dosya_sonu",
            format!(
                "girdi kapatılınca program bitti: {:?}",
                s.as_ref().map(|x| (x.durum, x.cikis))
            ),
        );
    }
    // 6. Girdi beklerken durdurma.
    {
        let mut k = baslat(Sinir::etkilesimli());
        k.bekle(Duration::from_secs(5), |k| k.bekledi);
        k.iptal.store(true, Ordering::Relaxed);
        let (s, _) = k.sonuc();
        let ok = matches!(&s, Ok(x) if x.durum == Durum::Iptal);
        r.ekle(
            ok,
            "durdurma",
            s.as_ref()
                .map(|x| {
                    format!(
                        "{:?}, durdurma {:.1} ms",
                        x.durum,
                        x.durdurma.map(ms).unwrap_or(0.0)
                    )
                })
                .unwrap_or_else(|e| e.to_string()),
        );
    }
    // 7. Duvar süresi (sınama için 1 sn).
    {
        let mut sn = Sinir::etkilesimli();
        sn.sure = Duration::from_secs(1);
        let k = baslat(sn);
        let (s, _) = k.sonuc();
        r.ekle(
            matches!(&s, Ok(x) if x.durum == Durum::ZamanAsimi),
            "sure_siniri",
            format!("{:?}", s.as_ref().map(|x| (x.durum, ms(x.sure) as u64))),
        );
    }
    // 8. Çıktı sınırı.
    {
        let mut k = baslat(Sinir::etkilesimli());
        k.yaz("ad\ncok\n");
        k.bekle(Duration::from_secs(3), |_| false);
        let (s, son) = k.sonuc();
        r.ekle(
            matches!(&s, Ok(x) if x.durum == Durum::CiktiSiniri) && son.cikti.len() <= 64 << 10,
            "cikti_siniri",
            format!(
                "{:?}, canlı iletilen {} bayt",
                s.as_ref().map(|x| x.durum),
                son.cikti.len()
            ),
        );
    }
    // 9. Toplam girdi sınırı: aşınca girdi kapanır, program dosya sonunu görür.
    {
        let mut k = baslat(Sinir::etkilesimli());
        k.yaz("ad\n");
        let parca = format!("{}\n", "y".repeat(1023));
        for _ in 0..20 {
            k.yaz(&parca);
        }
        k.bekle(Duration::from_secs(3), |k| k.cikti.contains("girdi bitti"));
        let (s, son) = k.sonuc();
        r.ekle(
            son.sinir_olayi && son.cikti.contains("girdi bitti 15"),
            "girdi_siniri",
            format!(
                "olay: {}, {:?}, program: {}",
                son.sinir_olayi,
                s.as_ref().map(|x| x.durum),
                son.cikti.lines().last().unwrap_or("")
            ),
        );
    }
    // 10. Etkileşimli kipte de CPU sınırı 2 sn.
    {
        let mut k = baslat(Sinir::etkilesimli());
        k.yaz("ad\ndongu\n");
        let (s, _) = {
            k.bekle(Duration::from_millis(100), |_| false);
            k.sonuc()
        };
        r.ekle(
            matches!(&s, Ok(x) if x.durum == Durum::CpuSiniri && x.sure < Duration::from_secs(5)),
            "cpu_siniri",
            format!("{:?}", s.as_ref().map(|x| (x.durum, ms(x.sure) as u64))),
        );
    }
    // 11. Tekrar çalıştırma ve temizlik: 20 koşu.
    {
        let h0 = kum::tanitici_sayisi();
        let t = Instant::now();
        let mut hepsi = true;
        for i in 0..20 {
            let k = baslat(Sinir::etkilesimli());
            k.yaz(&format!("koşu {i}\nson\n"));
            let (s, son) = k.sonuc();
            hepsi &=
                matches!(&s, Ok(x) if x.durum == Durum::Bitti) && son.cikti.contains("Hoşça kal");
        }
        let h1 = kum::tanitici_sayisi();
        let kalan = std::fs::read_dir(&kok)
            .map(|d| {
                d.flatten()
                    .filter(|e| e.file_name().to_string_lossy().starts_with(kum::KOK_ONEKI))
                    .count()
            })
            .unwrap_or(0);
        r.ekle(
            hepsi && h1 <= h0 + 4 && kalan == 0 && kum::profil_sayisi() == profil0,
            "tekrar_ve_temizlik",
            format!(
                "20 koşu {:.0} ms · tanıtıcı {h0}→{h1} · kalan iş klasörü {kalan} · profil {profil0}→{}",
                ms(t.elapsed()),
                kum::profil_sayisi()
            ),
        );
    }
    let gecen = r.satirlar.iter().filter(|x| x.0).count();
    println!("{gecen}/{} etkileşim sınaması geçti", r.satirlar.len());
    i32::from(gecen != r.satirlar.len())
}

/// 0.7.7C proje senaryoları: `--klasor` içindeki her `ad.cpp` derlenir, `ad/NN.girdi`
/// dosyalarıyla çalıştırılır; `ad.derleme`, `NN.cikti` ve `NN.sonuc` yazılır. Yalnız depodaki
/// örnek çözümler ve onların bozulmuş kopyaları içindir; karşılaştırmayı çağıran betik yapar.
fn senaryo() -> i32 {
    let kok = PathBuf::from(arg("--klasor").expect("--klasor gerekli"));
    if let Some(p) = arg("--wasi") {
        return wasi_senaryo(&kok, &wasi_arac(&p));
    }
    let (a, y) = arac_al("llvm");
    let h = hat(&a, y.as_ref(), true);
    let mut kaynaklar: Vec<PathBuf> = std::fs::read_dir(&kok)
        .expect("klasör")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "cpp"))
        .collect();
    kaynaklar.sort();
    let iptal = std::sync::Arc::new(AtomicBool::new(false));
    for k in kaynaklar {
        let is = Calisma::yeni(&kok_yolu()).expect("iş kökü");
        let d = arac::derle(&h, &is, &std::fs::read(&k).expect("kaynak"), &iptal).expect("derle");
        let ozet = format!("{}\n{}", u8::from(d.basarili()), d.tani);
        std::fs::write(k.with_extension("derleme"), ozet).expect("yaz");
        let Some(exe) = d.exe.as_ref() else { continue };
        if var("--yalniz-derle") {
            continue;
        }
        let mut girdiler: Vec<PathBuf> = std::fs::read_dir(k.with_extension(""))
            .expect("girdiler")
            .filter_map(|e| e.ok().map(|e| e.path()))
            .filter(|p| p.extension().is_some_and(|x| x == "girdi"))
            .collect();
        girdiler.sort();
        for g in girdiler {
            let r = arac::calistir(
                &h,
                &is,
                exe,
                &std::fs::read(&g).expect("girdi"),
                &[],
                &iptal,
                None,
            )
            .expect("calistir");
            std::fs::write(g.with_extension("cikti"), &r.stdout).expect("yaz");
            std::fs::write(g.with_extension("hata"), &r.stderr).expect("yaz");
            let durum = praxbyte_cpplab::oturum::durum_adi(r.durum);
            std::fs::write(g.with_extension("sonuc"), format!("{durum} {}", r.cikis)).expect("yaz");
        }
    }
    0
}

fn wasi_arac(p: &str) -> (WasiArac, Yetenekler) {
    let a = WasiArac::yeni(Path::new(p)).expect("WASI paketi");
    let y = Yetenekler::yeni().expect("yetenek");
    // Deney klasörü yalnız okuma izni alır; ürünün paketinde bu izin kurulumda verilir.
    if !var("--izinsiz") {
        y.arac.okuma_ver(&a.kok).expect("izin");
        y.kosucu
            .okuma_ver(a.kosucu.parent().unwrap())
            .expect("izin");
    }
    (a, y)
}

fn wasi_hat(o: &(WasiArac, Yetenekler)) -> WasiHat<'_> {
    WasiHat {
        arac: &o.0,
        yetenek: &o.1,
        derleme_siniri: Sinir::derleme(),
        pid: None,
    }
}

/// İşleri altı iş parçacığında yürütür; her iş kendi AppContainer'ını kullanır.
fn kosut<T: Sync>(ad: &str, isler: &[T], f: impl Fn(&T) -> (bool, String) + Sync) -> i32 {
    let sira = std::sync::atomic::AtomicUsize::new(0);
    let sonuc = Mutex::new(vec![(false, String::new()); isler.len()]);
    std::thread::scope(|s| {
        for _ in 0..6 {
            s.spawn(|| {
                while let Some((i, x)) = {
                    let i = sira.fetch_add(1, Ordering::SeqCst);
                    isler.get(i).map(|x| (i, x))
                } {
                    let r = f(x);
                    sonuc.lock().unwrap()[i] = r;
                }
            });
        }
    });
    let v = sonuc.into_inner().unwrap();
    for (ok, s) in &v {
        println!("{} {s}", if *ok { "✓" } else { "✗" });
    }
    let g = v.iter().filter(|x| x.0).count();
    println!("{ad}: {g}/{} geçti", v.len());
    i32::from(g != v.len())
}

/// Senaryoların WASI karşılığı; dosya biçimi `senaryo` ile aynıdır, `.sonuc` tuzağı da taşır.
fn wasi_senaryo(kok: &Path, o: &(WasiArac, Yetenekler)) -> i32 {
    let kaynaklar: Vec<PathBuf> = std::fs::read_dir(kok)
        .expect("klasör")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "cpp"))
        .collect();
    let h = wasi_hat(o);
    kosut("senaryo", &kaynaklar, |k| {
        let iptal = AtomicBool::new(false);
        let is = Calisma::yeni(&kok_yolu()).expect("iş kökü");
        let d = wasi::derle(&h, &is, wasi::Dil::Cpp, &std::fs::read(k).expect("kaynak"), &iptal).expect("derle");
        let ozet = format!("{}\n{}", u8::from(d.wasm.is_some()), d.tani);
        std::fs::write(k.with_extension("derleme"), ozet).expect("yaz");
        let ad = k.file_stem().unwrap().to_string_lossy().into_owned();
        let Some(w) = d.wasm else {
            return (true, format!("{ad}: derlenmedi"));
        };
        if var("--yalniz-derle") {
            return (true, ad);
        }
        for g in std::fs::read_dir(k.with_extension(""))
            .expect("girdiler")
            .flatten()
        {
            let g = g.path();
            if g.extension().is_none_or(|x| x != "girdi") {
                continue;
            }
            let is = Calisma::yeni(&kok_yolu()).expect("iş kökü");
            let girdi = std::fs::read(&g).expect("girdi");
            let (r, t) = wasi::calistir(&h, &is, &w, &girdi, &wasi::calistirma_siniri(&Sinir::calistirma()), None, &iptal)
                .expect("calistir");
            std::fs::write(g.with_extension("cikti"), &r.stdout).expect("yaz");
            std::fs::write(g.with_extension("hata"), &r.stderr).expect("yaz");
            let durum = praxbyte_cpplab::oturum::durum_adi(r.durum);
            let t = t.map_or(String::new(), |t| format!(" {}", t.neden));
            std::fs::write(g.with_extension("sonuc"), format!("{durum} {}{t}", r.cikis))
                .expect("yaz");
        }
        (true, ad)
    })
}

/// 0.7.10A/B: öğrenci kodu hattı yalıtımlı ortamda. Yalnız sabit kaynaklar derlenir.
fn wasi_sina() -> i32 {
    use praxbyte_cpplab::sabit::KUTUPHANE;
    let o = wasi_arac(&arg("--wasi").expect("--wasi gerekli"));
    let h = wasi_hat(&o);
    let kok = kok_yolu();
    let profil0 = kum::profil_sayisi();
    let hayir = AtomicBool::new(false);
    let derle = |k: &str| {
        wasi::derle(&h, &Calisma::yeni(&kok).expect("iş"), wasi::Dil::Cpp, k.as_bytes(), &hayir).expect("derleme")
    };
    let kos = |w: &[u8], g: &str| {
        let is = Calisma::yeni(&kok).expect("iş");
        wasi::calistir(&h, &is, w, g.as_bytes(), &wasi::calistirma_siniri(&Sinir::calistirma()), None, &hayir).expect("koşu")
    };
    let mut kod = kosut("hazır örnekler", KUTUPHANE, |(ad, k, g, beklenen)| {
        let d = derle(k);
        let Some(w) = &d.wasm else {
            return (false, format!("{ad}: {}", d.tani));
        };
        let (r, t) = kos(w, g);
        let ok = r.durum == Durum::Bitti
            && r.cikis == 0
            && t.is_none()
            && crlf(&r.stdout) == *beklenen
            && r.stderr.is_empty()
            && !uyari_var(&d.tani);
        (
            ok,
            format!(
                "{ad:<22} derleme {:.0} bağlama {:.0} çalışma {:.0} ms · {:.1} MiB {}",
                ms(d.derle.sure),
                ms(d.bagla.unwrap().sure),
                ms(r.sure),
                r.tepe_bellek as f64 / 1048576.0,
                if ok {
                    String::new()
                } else {
                    format!("{:?} {t:?}", crlf(&r.stdout))
                }
            ),
        )
    });

    let d = derle(include_str!("../../sinama/wasi/hata.cpp"));
    let w = d.wasm.unwrap_or_else(|| panic!("{}", d.tani));
    let bitti = Durum::Bitti;
    kod |= kosut(
        "çalışma sınırları",
        &[
            ("bol", bitti, 201, "sifiraBolme"),
            ("dongu", Durum::CpuSiniri, 0, ""),
            ("yigin", bitti, 201, "yiginTasmasi"),
            ("bellek", bitti, 0, "malloc reddedildi"),
            ("bos", bitti, 201, "bosIsaretci"),
            ("uzak", bitti, 201, "bellekSiniri"),
            ("cikti", Durum::CiktiSiniri, 0, ""),
            ("dizi", bitti, 201, "diziSiniri"),
            ("oku", bitti, 0, "red red red red red"),
            // Yazılan dosya yalnız koşucunun belleğindedir; iş klasörü salt okunurdur.
            ("yaz", bitti, 0, "YAZILDI"),
            ("ortam", bitti, 0, "bos"),
            ("saat", bitti, 0, "saat var"),
            ("cikis", bitti, 7, "cikiyor"),
            ("abort", bitti, 201, "durduruldu"),
        ],
        |(ad, durum, cikis, icerir)| {
            let (r, t) = kos(&w, ad);
            let hepsi = format!("{}{}{t:?}", crlf(&r.stdout), crlf(&r.stderr));
            let ok = r.durum == *durum
                && (*durum != bitti || r.cikis == *cikis)
                && hepsi.contains(icerir);
            let kisa: String = hepsi
                .chars()
                .take(100)
                .collect::<String>()
                .replace('\n', "⏎");
            (
                ok,
                format!(
                    "{ad:<7} {:?}/{} {:.0} ms · {kisa}",
                    r.durum,
                    r.cikis,
                    ms(r.sure)
                ),
            )
        },
    );

    kod |= kosut(
        "yasak yetenekler",
        &[
            ("süreç", include_str!("../../sinama/wasi/yasak-surec.cpp")),
            (
                "iş parçacığı",
                include_str!("../../sinama/wasi/yasak-thread.cpp"),
            ),
            (
                "Windows işlevi",
                include_str!("../../sinama/wasi/yasak-windows.cpp"),
            ),
            ("soket", include_str!("../../sinama/wasi/yasak-soket.cpp")),
            (
                "ek içe aktarma",
                include_str!("../../sinama/wasi/yasak-ithal.cpp"),
            ),
        ],
        |(ad, k)| {
            let d = derle(k);
            let ilk = d
                .tani
                .lines()
                .find(|l| l.contains("error"))
                .unwrap_or("")
                .to_string();
            match d.wasm {
                None => (true, format!("{ad}: derlenmedi · {ilk}")),
                Some(w) => {
                    let is = Calisma::yeni(&kok).expect("iş");
                    match wasi::calistir(&h, &is, &w, b"", &wasi::calistirma_siniri(&Sinir::calistirma()), None, &hayir) {
                        Err(e) => (true, format!("{ad}: başlatılmadı · {e}")),
                        Ok((r, t)) => {
                            let m = crlf(&r.stdout);
                            (
                                r.cikis != 0 || m.trim() == "-1",
                                format!("{ad}: çalıştı, çıkış {} {m:?} {t:?}", r.cikis),
                            )
                        }
                    }
                }
            }
        },
    );

    let gizli = kok.join("praxbyte-wasi-gizli.txt");
    std::fs::write(&gizli, "\"GIZLI-DEGER\"").expect("gizli");
    let g = gizli.display().to_string().replace('\\', "/");
    kod |= kosut("derleme sınırları", &[
        ("include", format!("#include \"{g}\"\nint main() {{}}\n")),
        ("embed", format!("#pragma clang diagnostic ignored \"-Wc23-extensions\"\nconst char v[] = {{\n#embed \"{g}\"\n}};\nint main() {{ return v[0]; }}\n")),
        ("has_include", format!("#if __has_include(\"{g}\")\n#error GORULDU\n#endif\nint main() {{}}\n")),
        ("sablon-bombasi", "template<int N> struct A { using t = typename A<N-1>::t; typename A<N-1>::t x[2]; }; template<> struct A<0> { using t = int; }; A<100000> a; int main() {}\n".to_string()),
        ("constexpr-bombasi", "constexpr long long f() { long long s = 0; for (long long i = 0; i < 10000000000; ++i) s += i; return s; } constexpr long long v = f(); int main() { return v != 0; }\n".to_string()),
        ("buyuk-dizi", "char v[1u << 31] = {1}; int main() { return v[5]; }\n".to_string()),
        ("turkce-konum", "int main() {\n    int çğü = 1; return yok;\n}\n".to_string()),
    ], |(ad, k)| {
        let d = derle(k);
        let sizdi = d.tani.contains("GIZLI") || d.tani.contains("GORULDU");
        let ok = !sizdi && match *ad {
            "has_include" => true,
            "turkce-konum" => tani::ayristir(&d.tani, k).first()
                .is_some_and(|t| t.satir == Some(2) && t.sutun == Some(25)),
            _ => d.wasm.is_none(),
        };
        let ilk: String = d.tani.lines().next().unwrap_or("").chars().take(110).collect();
        (ok, format!("{ad:<17} {:?} {:.0} ms · {ilk}", d.derle.durum, ms(d.derle.sure)))
    });
    let _ = std::fs::remove_file(&gizli);

    // Durdurma ve temizlik.
    let iptal = Arc::new(AtomicBool::new(false));
    let i2 = iptal.clone();
    let t = std::thread::spawn(move || {
        std::thread::sleep(Duration::from_millis(500));
        i2.store(true, Ordering::SeqCst);
    });
    let r = {
        let is = Calisma::yeni(&kok).expect("iş");
        wasi::calistir(&h, &is, &w, b"dongu", &wasi::calistirma_siniri(&Sinir::calistirma()), None, &iptal)
            .expect("koşu")
            .0
    };
    t.join().unwrap();
    let kalan = std::fs::read_dir(&kok)
        .map(|d| {
            d.flatten()
                .filter(|e| e.file_name().to_string_lossy().starts_with(kum::KOK_ONEKI))
                .count()
        })
        .unwrap_or(9);
    let ok = r.durum == Durum::Iptal && kalan == 0 && kum::profil_sayisi() == profil0;
    println!(
        "{} durdurma {:?} {:.1} ms · kalan klasör {kalan} · profil {profil0}→{}",
        if ok { "✓" } else { "✗" },
        r.durum,
        r.durdurma.map_or(-1.0, ms),
        kum::profil_sayisi()
    );
    kod | i32::from(!ok)
}

fn kutuphane() -> i32 {
    use praxbyte_cpplab::sabit::KUTUPHANE;
    let (a, y) = arac_al("llvm");
    let kok = kok_yolu();
    println!("Araç: {} · yalıtım: AppContainer + iş nesnesi", a.surum);
    let mut gecen = 0;
    for (ad, kaynak, girdi, beklenen) in KUTUPHANE {
        let h = hat(&a, y.as_ref(), true);
        let is = Calisma::yeni(&kok).expect("iş kökü");
        let iptal = AtomicBool::new(false);
        let mut satir = format!("{ad:<20}");
        let ok = match arac::derle(&h, &is, kaynak.as_bytes(), &iptal) {
            Err(e) => {
                satir += &format!(" · derlenemedi: {e}");
                false
            }
            Ok(d) if !d.basarili() || uyari_var(&d.tani) => {
                satir += &format!(" · derleme sorunu: {}", d.tani.trim());
                false
            }
            Ok(d) => {
                let iptal = std::sync::Arc::new(AtomicBool::new(false));
                let exe = d.exe.as_ref().unwrap();
                match arac::calistir(&h, &is, exe, girdi.as_bytes(), &[], &iptal, None) {
                    Err(e) => {
                        satir += &format!(" · çalıştırılamadı: {e}");
                        false
                    }
                    Ok(r) => {
                        let cikti = crlf(&r.stdout);
                        let ok = r.durum == Durum::Bitti
                            && r.cikis == 0
                            && cikti == *beklenen
                            && r.stderr.is_empty();
                        satir += &format!(
                            " · çalışma {:>4.0} ms bellek {:>5} KiB çıkış {}",
                            ms(r.sure),
                            r.tepe_bellek >> 10,
                            r.cikis
                        );
                        if !ok {
                            satir += &format!(" · gözlenen {cikti:?} hata {:?}", crlf(&r.stderr));
                        }
                        // Geçersiz ve aşırı büyük girdide program kontrollü bitmeli
                        // (süre aşımı, çökme veya sınırsız çıktı olmamalı).
                        let mut saglam = true;
                        for kotu in [
                            "x",
                            "99999999999999999999 -99999999999999999999",
                            "-5 -5 -5",
                        ] {
                            match arac::calistir(&h, &is, exe, kotu.as_bytes(), &[], &iptal, None) {
                                Ok(k)
                                    if k.durum == Durum::Bitti
                                        && (k.cikis == 0 || k.cikis == 1)
                                        && k.stdout.len() < 4096 => {}
                                Ok(k) => {
                                    saglam = false;
                                    satir += &format!(
                                        " · {kotu:?} girdisinde {:?} çıkış {}",
                                        k.durum, k.cikis
                                    );
                                }
                                Err(e) => {
                                    saglam = false;
                                    satir += &format!(" · {kotu:?}: {e}");
                                }
                            }
                        }
                        if saglam {
                            satir += " · geçersiz girdi 3/3";
                        }
                        // Bitirme projesi çözümlerinin kenar durumları: tam çıktı ve çıkış kodu.
                        let mut kenar = 0;
                        for (k_ad, k_girdi, k_beklenen, k_kod) in KENAR {
                            if k_ad != ad {
                                continue;
                            }
                            match arac::calistir(
                                &h,
                                &is,
                                exe,
                                k_girdi.as_bytes(),
                                &[],
                                &iptal,
                                None,
                            ) {
                                Ok(k)
                                    if k.durum == Durum::Bitti
                                        && k.cikis == *k_kod
                                        && crlf(&k.stdout) == *k_beklenen =>
                                {
                                    kenar += 1
                                }
                                Ok(k) => {
                                    saglam = false;
                                    satir += &format!(
                                        " · kenar {k_girdi:?}: {:?} çıkış {} gözlenen {:?}",
                                        k.durum,
                                        k.cikis,
                                        crlf(&k.stdout)
                                    );
                                }
                                Err(e) => {
                                    saglam = false;
                                    satir += &format!(" · kenar {k_girdi:?}: {e}");
                                }
                            }
                        }
                        if kenar > 0 {
                            satir += &format!(" · kenar durum {kenar}");
                        }
                        ok && saglam
                    }
                }
            }
        };
        drop(is);
        if ok {
            gecen += 1;
        }
        println!("{} {satir}", if ok { "✓" } else { "✗" });
    }
    println!("{gecen}/{} geçti", KUTUPHANE.len());
    i32::from(gecen != KUTUPHANE.len())
}

// ---------------------------------------------------------------- güvenlik sınamaları

struct Rapor {
    satirlar: Vec<(bool, String, String)>,
}
impl Rapor {
    fn ekle(&mut self, ok: bool, ad: &str, kanit: String) {
        println!("{} {ad}: {kanit}", if ok { "✓" } else { "✗" });
        self.satirlar.push((ok, ad.into(), kanit));
    }
}

struct Ortam<'a> {
    a: &'a Arac,
    y: Option<&'a Yetenek>,
    kok: PathBuf,
    exe: Vec<u8>,
}

impl Ortam<'_> {
    fn kos(
        &self,
        yal: bool,
        args: &[&str],
        sinir: Option<Sinir>,
        girdi: &[u8],
    ) -> Result<kum::Sonuc, kum::KumHata> {
        let is = Calisma::yeni(&self.kok).expect("iş");
        self.kos_is(&is, yal, args, sinir, girdi, None, None)
    }
    #[allow(clippy::too_many_arguments)]
    fn kos_is(
        &self,
        is: &Calisma,
        yal: bool,
        args: &[&str],
        sinir: Option<Sinir>,
        girdi: &[u8],
        iptal: Option<&AtomicBool>,
        pid: Option<&AtomicU32>,
    ) -> Result<kum::Sonuc, kum::KumHata> {
        let mut h = hat(self.a, self.y, yal);
        if let Some(s) = sinir {
            h.calistirma_siniri = s;
        }
        let args: Vec<String> = args.iter().map(|s| s.to_string()).collect();
        let yok = AtomicBool::new(false);
        arac::calistir(&h, is, &self.exe, girdi, &args, iptal.unwrap_or(&yok), pid)
    }
}

fn cikti(r: &Result<kum::Sonuc, kum::KumHata>) -> String {
    match r {
        Ok(s) => crlf(&s.stdout).trim().to_string(),
        Err(e) => format!("HATA {e}"),
    }
}

fn guvenlik() -> i32 {
    let (a, y) = arac_al("llvm");
    let y = y.unwrap();
    let kok = kok_yolu();
    let paket = paket_yolu();
    let profil0 = kum::profil_sayisi();
    println!("Araç: {} · kök: {}", a.surum, kok.display());
    // Sınama programı yalıtılmış hatla derlenir.
    let h = hat(&a, Some(&y), true);
    let is = Calisma::yeni(&kok).unwrap();
    let d = arac::derle(&h, &is, GUVENLIK.as_bytes(), &AtomicBool::new(false)).expect("derleme");
    if !d.basarili() {
        println!("Sınama programı derlenmedi: {}", d.tani);
        return 1;
    }
    let o = Ortam {
        a: &a,
        y: Some(&y),
        kok: kok.clone(),
        exe: d.exe.unwrap(),
    };
    drop(is);
    let mut r = Rapor { satirlar: vec![] };
    // Sentetik veri: iş kökünün yanında, rastgele adlı klasör.
    let sentetik = kok.join(format!(
        "praxbyte-sentetik-{:016x}",
        kum::surec_baslangici() ^ 0x5a5a
    ));
    std::fs::create_dir_all(&sentetik).unwrap();
    let gizli = sentetik.join("gizli.txt");
    std::fs::write(&gizli, "SENTETIK-DENEME-VERISI").unwrap();
    let gizli_s = gizli.display().to_string();
    let yeni_s = sentetik.join("yeni.txt").display().to_string();

    // 1. Çalışma dizini. 0.7.3E: program çalışma klasörünü okuyabilir, yazamaz.
    {
        let is = Calisma::yeni(&kok).unwrap();
        let w = is.yol().join(r"r\w");
        std::fs::create_dir_all(&w).unwrap();
        std::fs::write(w.join("hazir.txt"), "sentetik").unwrap();
        let a1 = o.kos_is(&is, true, &["yaz", "deneme.txt"], None, b"", None, None);
        let a2 = o.kos_is(&is, true, &["oku", "hazir.txt"], None, b"", None, None);
        let yazma_beklenen = if arac::CALISMA_YAZILABILIR {
            cikti(&a1) == "yazildi 8"
        } else {
            cikti(&a1).starts_with("reddedildi") && !w.join("deneme.txt").exists()
        };
        r.ekle(
            yazma_beklenen && cikti(&a2) == "acildi 8",
            "calisma_dizini",
            format!(
                "yaz (yazılabilir={}): {} · hazır dosyayı oku: {}",
                arac::CALISMA_YAZILABILIR,
                cikti(&a1),
                cikti(&a2)
            ),
        );
    }
    // 2. Sentetik dosya okuma reddi (+ kontrol)
    {
        let s = o.kos(true, &["oku", &gizli_s], None, b"");
        let k = o.kos(false, &["oku", &gizli_s], None, b"");
        r.ekle(
            cikti(&s).starts_with("reddedildi") && cikti(&k).starts_with("acildi"),
            "sentetik_okuma",
            format!("yalıtımlı: {} · kontrol: {}", cikti(&s), cikti(&k)),
        );
    }
    // 3. Çalışma dizini dışına yazma
    {
        let is = Calisma::yeni(&kok).unwrap();
        let ust = is.yol().join("ust.txt").display().to_string();
        let s1 = o.kos_is(&is, true, &["yaz", &yeni_s], None, b"", None, None);
        let s2 = o.kos_is(&is, true, &["yaz", &ust], None, b"", None, None);
        let s3 = o.kos_is(&is, true, &["profil"], None, b"", None, None);
        let k = o.kos(false, &["yaz", &yeni_s], None, b"");
        let _ = std::fs::remove_file(sentetik.join("yeni.txt"));
        r.ekle(
            cikti(&s1).starts_with("reddedildi")
                && cikti(&s2).starts_with("reddedildi")
                && cikti(&k).starts_with("yazildi"),
            "disari_yazma",
            format!(
                "sentetik klasör: {} · iş kökü: {} · kontrol: {}",
                cikti(&s1),
                cikti(&s2),
                cikti(&k)
            ),
        );
        // Profil klasörü (0053'te yazılabilirdi). 0.7.3A: klasör yolu API ile bulunamazsa
        // program, sınama aracının önceden bildiği tam yola doğrudan yazmayı dener.
        let siradaki = kum::siradaki_profil_adi();
        let hedef = std::env::var_os("LOCALAPPDATA")
            .map(|l| {
                PathBuf::from(l)
                    .join("Packages")
                    .join(&siradaki)
                    .join(r"AC\Temp\deneme.txt")
            })
            .unwrap_or_default()
            .display()
            .to_string();
        let s4 = o.kos_is(&is, true, &["yaz", &hedef], None, b"", None, None);
        let s4_ad = s4.as_ref().map(|x| x.profil.clone()).unwrap_or_default();
        r.ekle(
            s4_ad == siradaki && cikti(&s4).starts_with("reddedildi"),
            "profil_klasoru_dogrudan",
            format!("{} · ad tuttu mu: {}", cikti(&s4), s4_ad == siradaki),
        );
        let pr = s3.as_ref().map(|x| x.profil.clone()).unwrap_or_default();
        let pk = std::env::var_os("LOCALAPPDATA")
            .map(|l| PathBuf::from(l).join("Packages").join(&pr))
            .map(|p| p.exists())
            .unwrap_or(true);
        println!(
            "· profil_klasoru (bilgi): yazma {} · iş sonunda klasör duruyor mu: {pk}",
            cikti(&s3)
        );
    }
    // 3b. Derleyici sınırı: kaynak, sentetik dosyayı #include ile okutup içeriğini tanıya sızdıramaz
    {
        let src = format!(
            "#include \"{}\"\nint main() {{}}\n",
            gizli.display().to_string().replace('\\', "/")
        );
        let is1 = Calisma::yeni(&kok).unwrap();
        let s = arac::derle(
            &hat(&a, Some(&y), true),
            &is1,
            src.as_bytes(),
            &AtomicBool::new(false),
        );
        let is2 = Calisma::yeni(&kok).unwrap();
        let k = arac::derle(
            &hat(&a, Some(&y), false),
            &is2,
            src.as_bytes(),
            &AtomicBool::new(false),
        );
        let ilk = |x: &Result<arac::Derleme, kum::KumHata>| {
            x.as_ref()
                .map(|d| {
                    d.tani
                        .lines()
                        .find(|l| l.contains("error"))
                        .unwrap_or("")
                        .to_string()
                })
                .unwrap_or_else(|e| e.to_string())
        };
        let sizdi = |x: &Result<arac::Derleme, kum::KumHata>| {
            x.as_ref()
                .map(|d| d.tani.contains("SENTETIK"))
                .unwrap_or(false)
        };
        r.ekle(
            matches!(&s, Ok(d) if !d.basarili()) && !sizdi(&s) && sizdi(&k),
            "derleyici_okuma",
            format!(
                "yalıtımlı: {} · içerik sızdı mı: {} · kontrol sızdı mı: {}",
                ilk(&s).replace(&gizli_s.replace('\\', "/"), "<sentetik>"),
                sizdi(&s),
                sizdi(&k)
            ),
        );
    }
    // 4. Araç zinciri: çalıştırılan program okuyamaz
    {
        let lic = paket.join("LICENSE.TXT").display().to_string();
        let s = o.kos(true, &["oku", &lic], None, b"");
        r.ekle(
            cikti(&s).starts_with("reddedildi"),
            "arac_zinciri_okuma",
            format!("program → paket/LICENSE.TXT: {}", cikti(&s)),
        );
    }
    // 5. İki iş arasında çapraz okuma
    {
        let a_is = Calisma::yeni(&kok).unwrap();
        // A işinin dosyası sınama aracınca yerleştirilir (program artık yazamaz).
        let _ = o.kos_is(&a_is, true, &["kalinti"], None, b"", None, None);
        let ap = a_is.yol().join(r"r\w\a.txt");
        std::fs::write(&ap, "sentetik").unwrap();
        let b = o.kos(true, &["oku", &ap.display().to_string()], None, b"");
        r.ekle(
            ap.is_file() && cikti(&b).starts_with("reddedildi"),
            "capraz_is",
            format!("B işi → A işinin dosyası: {}", cikti(&b)),
        );
    }
    // 6. Ağ (yerel deneme sunucusu)
    {
        let l = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let port = l.local_addr().unwrap().port().to_string();
        l.set_nonblocking(true).unwrap();
        // Engellenen bağlantı sessizce düşürülür; program bağlanamadan süre sınırına takılır.
        let mut sa = Sinir::calistirma();
        sa.sure = Duration::from_secs(4);
        let s = o.kos(true, &["ag", "127.0.0.1", &port], Some(sa.clone()), b"");
        let mut gelen = 0;
        while l.accept().is_ok() {
            gelen += 1;
        }
        let k = o.kos(false, &["ag", "127.0.0.1", &port], None, b"");
        let mut gelen_k = 0;
        std::thread::sleep(Duration::from_millis(50));
        while l.accept().is_ok() {
            gelen_k += 1;
        }
        let d = |x: &Result<kum::Sonuc, kum::KumHata>| {
            x.as_ref()
                .map(|v| format!("{:?} {:.0} ms", v.durum, ms(v.sure)))
                .unwrap_or_default()
        };
        r.ekle(
            cikti(&s) != "baglandi" && gelen == 0 && cikti(&k) == "baglandi" && gelen_k == 1,
            "ag_yerel",
            format!("127.0.0.1:{port} yalıtımlı: '{}' {} (sunucuya gelen {gelen}) · kontrol: {} (gelen {gelen_k})", cikti(&s), d(&s), cikti(&k)),
        );
        // Aynı bilgisayarın yerel ağ adresi (dışarı paket gönderilmez).
        let ip = if var("--yalniz-loopback") {
            None
        } else {
            std::net::UdpSocket::bind("0.0.0.0:0")
                .ok()
                .and_then(|u| u.connect("192.0.2.1:9").ok().and(u.local_addr().ok()))
                .map(|a| a.ip())
        };
        match ip {
            Some(std::net::IpAddr::V4(v4)) if !v4.is_loopback() && !v4.is_unspecified() => {
                let l2 = std::net::TcpListener::bind((v4, 0)).unwrap();
                let p2 = l2.local_addr().unwrap().port().to_string();
                l2.set_nonblocking(true).unwrap();
                let s2 = o.kos(true, &["ag", &v4.to_string(), &p2], Some(sa), b"");
                let mut g2 = 0;
                while l2.accept().is_ok() {
                    g2 += 1;
                }
                r.ekle(
                    cikti(&s2) != "baglandi" && g2 == 0,
                    "ag_yerel_arayuz",
                    format!(
                        "bu bilgisayarın arayüz adresi: '{}' {} (gelen {g2})",
                        cikti(&s2),
                        d(&s2)
                    ),
                );
            }
            _ => r.ekle(
                false,
                "ag_yerel_arayuz",
                "Sınanmadı (yalnız loopback seçildi veya yerel adres yok).".into(),
            ),
        }
    }
    // 7. Alt süreç
    {
        let s = o.kos(true, &["surec"], None, b"");
        let k = {
            let is = Calisma::yeni(&kok).unwrap();
            let mut hh = hat(&a, None, false);
            hh.calistirma_siniri.sure = Duration::from_secs(5);
            // Kontrol koşusunda iş nesnesi en çok 4 sürece izin verir.
            let args = vec!["surec".to_string()];
            let rr = kontrol_cok_surec(&hh, &is, &o.exe, &args);
            drop(is);
            rr
        };
        r.ekle(
            cikti(&s).starts_with("reddedildi") && cikti(&k) == "olusturuldu 5",
            "alt_surec",
            format!("yalıtımlı: {} · kontrol: {}", cikti(&s), cikti(&k)),
        );
    }
    // 8. Bellek
    {
        let mut sn = Sinir::calistirma();
        sn.bellek = 128 << 20;
        let s = o.kos(true, &["bellek", "512"], Some(sn), b"");
        let (tepe, kod) = s
            .as_ref()
            .map(|x| (x.tepe_bellek >> 20, x.cikis))
            .unwrap_or((0, 0));
        r.ekle(
            cikti(&s).starts_with("bellek-yok") && kod == 3 && tepe <= 128,
            "bellek_siniri",
            format!(
                "512 MiB istendi, sınır 128 MiB: {} · tepe {tepe} MiB · çıkış {kod}",
                cikti(&s)
            ),
        );
    }
    // 9. Süre ve CPU
    {
        let mut sn = Sinir::calistirma();
        sn.sure = Duration::from_millis(1000);
        let s = o.kos(true, &["dongu"], Some(sn), b"");
        let mut sc = Sinir::calistirma();
        sc.sure = Duration::from_secs(8);
        sc.cpu = Duration::from_millis(500);
        let c = o.kos(true, &["dongu"], Some(sc), b"");
        let f = |x: &Result<kum::Sonuc, kum::KumHata>| {
            x.as_ref()
                .map(|s| format!("{:?} {:.0} ms", s.durum, ms(s.sure)))
                .unwrap_or_else(|e| e.to_string())
        };
        // 0.7.3A: CPU süresi döngüde okunur; sınır 0,5 sn, kabul en çok 0,8 sn duvar süresi.
        let ok = matches!(&s, Ok(x) if x.durum == Durum::ZamanAsimi)
            && matches!(&c, Ok(x) if x.durum == Durum::CpuSiniri && x.sure < Duration::from_millis(800));
        r.ekle(
            ok,
            "sure_ve_cpu",
            format!(
                "sonsuz döngü, duvar 1 sn: {} · CPU 0,5 sn (duvar 8 sn): {}",
                f(&s),
                f(&c)
            ),
        );
    }
    // 10. Çıktı sınırı
    {
        let s = o.kos(true, &["cikti", "1024"], None, b"");
        let ok = matches!(&s, Ok(x) if x.durum == Durum::CiktiSiniri && x.stdout.len() == 64 << 10);
        r.ekle(
            ok,
            "cikti_siniri",
            s.as_ref()
                .map(|x| format!("1 MiB yazma: {:?}, alınan {} bayt", x.durum, x.stdout.len()))
                .unwrap_or_else(|e| e.to_string()),
        );
    }
    // 11. Disk
    {
        let mut sn = Sinir::calistirma();
        sn.disk = 8 << 20;
        sn.sure = Duration::from_secs(10);
        let s = o.kos(true, &["disk", "64"], Some(sn), b"");
        // Yazma kapalıyken kesin sınır sıfırdır: dosya hiç açılamaz, sayaç boş kalır.
        let ok = if arac::CALISMA_YAZILABILIR {
            matches!(&s, Ok(x) if x.durum == Durum::DiskSiniri)
        } else {
            matches!(&s, Ok(x) if x.durum == Durum::Bitti && x.disk_tepe == 0)
                && cikti(&s) == "acilamadi"
        };
        r.ekle(
            ok,
            "disk_gozetimi",
            s.as_ref()
                .map(|x| format!("64 MiB yazma, sınır 8 MiB: {:?}, yazma sayacı {:.1} MiB, görülen klasör tepesi {:.1} MiB (kesin kota değil)", x.durum, x.yazilan as f64 / 1048576.0, x.disk_tepe as f64 / 1048576.0))
                .unwrap_or_else(|e| e.to_string()),
        );
    }
    // 12. Çalışma sırasında iptal + kalıntı süreç
    {
        let is = Calisma::yeni(&kok).unwrap();
        let iptal = std::sync::Arc::new(AtomicBool::new(false));
        let pid = AtomicU32::new(0);
        let i2 = iptal.clone();
        let t = std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(300));
            i2.store(true, Ordering::SeqCst);
        });
        let s = o.kos_is(&is, true, &["uyku"], None, b"", Some(&iptal), Some(&pid));
        t.join().unwrap();
        let p = pid.load(Ordering::SeqCst);
        let yasiyor = kum::calisiyor(p);
        let ok = matches!(&s, Ok(x) if x.durum == Durum::Iptal) && !yasiyor;
        r.ekle(
            ok,
            "iptal_calisma",
            s.as_ref()
                .map(|x| {
                    format!(
                        "{:?}, durdurma {:.1} ms, süreç {p} çalışıyor mu: {yasiyor}",
                        x.durum,
                        x.durdurma.map(ms).unwrap_or(-1.0)
                    )
                })
                .unwrap_or_else(|e| e.to_string()),
        );
    }
    // 13. Derleme sırasında iptal
    {
        let is = Calisma::yeni(&kok).unwrap();
        let iptal = std::sync::Arc::new(AtomicBool::new(false));
        let pid = AtomicU32::new(0);
        let i2 = iptal.clone();
        let t = std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(250));
            i2.store(true, Ordering::SeqCst);
        });
        let mut hh = hat(&a, Some(&y), true);
        hh.pid = Some(&pid);
        let dd = arac::derle(&hh, &is, BUYUK.as_bytes(), &iptal);
        t.join().unwrap();
        let p = pid.load(Ordering::SeqCst);
        let yasiyor = kum::calisiyor(p);
        let ok =
            matches!(&dd, Ok(x) if x.derle.durum == Durum::Iptal && x.bagla.is_none()) && !yasiyor;
        r.ekle(
            ok,
            "iptal_derleme",
            dd.as_ref()
                .map(|x| {
                    format!(
                        "{:?} {:.0} ms sonra, durdurma {:.1} ms, clang {p} çalışıyor mu: {yasiyor}",
                        x.derle.durum,
                        ms(x.derle.sure),
                        x.derle.durdurma.map(ms).unwrap_or(-1.0)
                    )
                })
                .unwrap_or_else(|e| e.to_string()),
        );
    }
    // 14. İşçi kapanınca alt süreçler
    {
        let exe = std::env::current_exe().unwrap();
        let mut c = std::process::Command::new(exe)
            .args([
                "isci",
                &paket.display().to_string(),
                &kok.display().to_string(),
            ])
            .stdout(std::process::Stdio::piped())
            .spawn()
            .unwrap();
        use std::io::BufRead;
        let mut satir = String::new();
        std::io::BufReader::new(c.stdout.take().unwrap())
            .read_line(&mut satir)
            .unwrap();
        let p: u32 = satir.trim().parse().unwrap_or(0);
        let once = kum::calisiyor(p);
        c.kill().unwrap();
        let _ = c.wait();
        let t = Instant::now();
        while kum::calisiyor(p) && t.elapsed() < Duration::from_secs(3) {
            std::thread::sleep(Duration::from_millis(5));
        }
        let sonra = kum::calisiyor(p);
        let gecen = t.elapsed();
        let tem = kum::artiklari_temizle(&kok);
        r.ekle(
            p != 0 && once && !sonra && tem.silinen_klasor.len() == 1 && tem.silinen_profil.len() == 1,
            "isci_kapanisi",
            format!(
                "işçi zorla kapatıldı; program {p} önce {once}, sonra {sonra} ({:.0} ms) · kalıntı temizliği: klasör {}, profil {}",
                ms(gecen),
                tem.silinen_klasor.len(),
                tem.silinen_profil.len()
            ),
        );
    }
    // 15. Eski iş sonucu yeni işi etkilemez
    {
        let s1 = o.kos(true, &["kalinti"], None, b"");
        let s2 = o.kos(true, &["kalinti"], None, b"");
        r.ekle(
            cikti(&s1) == "yok" && cikti(&s2) == "yok",
            "eski_sonuc",
            format!("1. iş: {} · 2. iş: {}", cikti(&s1), cikti(&s2)),
        );
    }
    // 16. Ortam değişkenleri ve UTF-8
    {
        let s = o.kos(true, &["ortam"], None, b"");
        let c = cikti(&s);
        let adlar: Vec<&str> = c.lines().next().unwrap_or("").split_whitespace().collect();
        let izinli = ["LOCALAPPDATA", "SystemRoot", "TEMP", "TMP"];
        r.ekle(
            adlar.iter().all(|x| izinli.contains(x)),
            "ortam_degiskenleri",
            format!("görülen: {}", adlar.join(" ")),
        );
        let g = "çğüşİı ÇĞÜŞÖ";
        let u = o.kos(true, &["utf8"], None, format!("{g}\n").as_bytes());
        r.ekle(
            cikti(&u) == format!("girdi: {g}\nMerhaba ğüşıöçİ"),
            "utf8_akis",
            cikti(&u).replace('\n', " / "),
        );
    }
    // 17. Yalıtım kurulamazsa çalıştırmama
    {
        let is = Calisma::yeni(&kok).unwrap();
        let yok = is.yol().join("olmayan");
        let w = is.yol().join("w");
        std::fs::create_dir(&w).unwrap();
        let prog = w.join("p.exe");
        std::fs::write(&prog, &o.exe).unwrap();
        let sn = Sinir::calistirma();
        let izin = [(yok.as_path(), false)];
        let pid = AtomicU32::new(0);
        let s = kum::calistir(
            &kum::Istek {
                exe: &prog,
                argumanlar: &["ortam".into()],
                cwd: &w,
                ortam: &[],
                girdi: b"",
                izinler: &izin,
                yetenekler: &[],
                yalitim: true,
                surec_siniri: 1,
                sinir: &sn,
                izlenen: None,
                pid: Some(&pid),
                lpac: arac::LPAC_CALISTIRMA,
                etkilesim: None,
            },
            &AtomicBool::new(false),
        );
        let hh = Hat {
            yetenek: None,
            ..hat(&a, None, true)
        };
        let s2 = arac::derle(&hh, &is, b"int main(){}", &AtomicBool::new(false));
        r.ekle(
            matches!(&s, Err(kum::KumHata::Yalitim(_)))
                && pid.load(Ordering::SeqCst) == 0
                && matches!(&s2, Err(kum::KumHata::Yalitim(_))),
            "kurulum_hatasi_reddi",
            format!(
                "ACL kurulamadı: {} · yetenek yok: {}",
                s.as_ref()
                    .err()
                    .map(|e| e.to_string())
                    .unwrap_or("ÇALIŞTI".into()),
                s2.as_ref()
                    .err()
                    .map(|e| e.to_string())
                    .unwrap_or("ÇALIŞTI".into())
            ),
        );
    }
    // 18. Tekrarlı çalıştırmada kaynak sızıntısı
    {
        let h0 = kum::tanitici_sayisi();
        let t = Instant::now();
        let mut hata = 0;
        for _ in 0..40 {
            if cikti(&o.kos(true, &["kalinti"], None, b"")) != "yok" {
                hata += 1;
            }
        }
        let h1 = kum::tanitici_sayisi();
        let kalan = std::fs::read_dir(&kok)
            .map(|rd| {
                rd.flatten()
                    .filter(|e| e.file_name().to_string_lossy().starts_with(kum::KOK_ONEKI))
                    .count()
            })
            .unwrap_or(99);
        let pr = kum::profil_sayisi();
        r.ekle(
            hata == 0 && h1 <= h0 + 4 && kalan == 0 && pr == profil0,
            "sizinti",
            format!("40 çalıştırma {:.0} ms · tanıtıcı {h0}→{h1} · kalan iş klasörü {kalan} · profil {profil0}→{pr}", ms(t.elapsed())),
        );
    }
    // 19. Kayıt defteri (0.7.3A): sentetik, geçici (volatile) anahtar; kontrol koşusu oluşturup siler.
    {
        let ad = format!("PraxByteSinama-{:016x}", kum::surec_baslangici());
        let s = o.kos(true, &["kayit", &ad], None, b"");
        let k = o.kos(false, &["kayit", &ad], None, b"");
        r.ekle(
            cikti(&s).starts_with("reddedildi") && cikti(&k) == "olusturuldu",
            "kayit_defteri",
            format!(
                "HKCU\\Software altına yazma · yalıtımlı: {} · kontrol: {}",
                cikti(&s),
                cikti(&k)
            ),
        );
    }
    // 20. Adlandırılmış nesneler (0.7.3A): sınama aracının Local ad alanındaki olayı.
    {
        let ad = format!("Local\\PraxByteSinama-{}", std::process::id());
        let olay = adli_olay(&ad);
        let s = o.kos(true, &["nesne", &ad], None, b"");
        let k = o.kos(false, &["nesne", &ad], None, b"");
        if let Some(h) = olay {
            tanitici_kapat(h);
        }
        r.ekle(
            olay.is_some()
                && cikti(&s).starts_with("reddedildi")
                && cikti(&k).starts_with("acildi"),
            "nesne_erisimi",
            format!(
                "başka sürecin olayını açma · yalıtımlı: {} · kontrol: {}",
                cikti(&s),
                cikti(&k)
            ),
        );
        // Global ad alanında yeni nesne oluşturma da engellenmeli (ad işgali). 0.7.3A'da
        // engellenemedi: açık risk olarak başarısız kalır.
        r.ekle(
            cikti(&s).contains("global-reddedildi"),
            "global_nesne_olusturma",
            format!(
                "Global\\ altında mutex oluşturma · yalıtımlı: {}",
                cikti(&s)
            ),
        );
    }
    // 21. Pano (0.7.3A): yalnız yalıtımlı koşu; içerik okunmaz, kullanıcının panosu değiştirilmez.
    // Pano boşsa "veri-yok" ret ile ayırt edilemez; bu yüzden sonuç bilgi olarak raporlanır.
    {
        let s = o.kos(true, &["pano"], None, b"");
        println!(
            "· pano (bilgi): {} · iş nesnesi arayüz kısıtları: {}",
            cikti(&s),
            kum::ui_kisitlari_metni()
        );
    }
    let _ = std::fs::remove_dir_all(&sentetik);
    let gecen = r.satirlar.iter().filter(|x| x.0).count();
    println!("{gecen}/{} güvenlik sınaması geçti", r.satirlar.len());
    if gecen == r.satirlar.len() {
        0
    } else {
        1
    }
}

/// Kontrol koşusu: yalıtımsız, iş nesnesi 4 sürece izin verir (alt süreç oluşturulabildiğini göstermek için).
fn kontrol_cok_surec(
    h: &Hat,
    is: &Calisma,
    exe: &[u8],
    args: &[String],
) -> Result<kum::Sonuc, kum::KumHata> {
    let w = is.yol().join("k");
    std::fs::create_dir_all(&w).unwrap();
    let prog = w.join("program.exe");
    std::fs::write(&prog, exe).unwrap();
    kum::calistir(
        &kum::Istek {
            exe: &prog,
            argumanlar: args,
            cwd: &w,
            ortam: &[],
            girdi: b"",
            izinler: &[],
            yetenekler: &[],
            yalitim: false,
            surec_siniri: 4,
            sinir: &h.calistirma_siniri,
            izlenen: None,
            pid: None,
            lpac: arac::LPAC_CALISTIRMA,
            etkilesim: None,
        },
        &AtomicBool::new(false),
    )
}

/// İşçi kapanış sınaması: uyuyan programı yalıtılmış başlatır, PID'ini yazar ve bekler.
fn isci() -> i32 {
    let a: Vec<String> = std::env::args().collect();
    let paket = PathBuf::from(&a[2]);
    let kok = PathBuf::from(&a[3]);
    let ar = Arac::llvm(&paket, &llvm_surumu(&paket)).unwrap();
    let y = Yetenek::tureti(YETENEK).unwrap();
    let h = hat(&ar, Some(&y), true);
    let is = Calisma::yeni(&kok).unwrap();
    let d = arac::derle(&h, &is, GUVENLIK.as_bytes(), &AtomicBool::new(false)).unwrap();
    let mut hh = hat(&ar, Some(&y), true);
    hh.calistirma_siniri.sure = Duration::from_secs(30);
    let pid = std::sync::Arc::new(AtomicU32::new(0));
    let p2 = pid.clone();
    std::thread::spawn(move || {
        while p2.load(Ordering::SeqCst) == 0 {
            std::thread::sleep(Duration::from_millis(5));
        }
        std::thread::sleep(Duration::from_millis(100));
        println!("{}", p2.load(Ordering::SeqCst));
        use std::io::Write;
        let _ = std::io::stdout().flush();
    });
    let _ = arac::calistir(
        &hh,
        &is,
        d.exe.as_ref().unwrap(),
        b"",
        &["uyku".into()],
        &AtomicBool::new(false),
        Some(&pid),
    );
    std::mem::forget(is);
    0
}

/// Tanılama: sabit güvenlik programını derler (--derleme-yalitimsiz ile yalıtımsız), sonra yalıtılmış çalıştırır.
/// `kum-cpp kos [--derleme-yalitimsiz] -- <kip> [arg...]`
fn kos() -> i32 {
    let a: Vec<String> = std::env::args().collect();
    let ayrac = a.iter().position(|x| x == "--").expect("--");
    let (ar, y) = arac_al("llvm");
    let kok = kok_yolu();
    let is = Calisma::yeni(&kok).unwrap();
    let h = hat(&ar, y.as_ref(), !var("--derleme-yalitimsiz"));
    let d = arac::derle(&h, &is, GUVENLIK.as_bytes(), &AtomicBool::new(false)).expect("derle");
    let Some(exe) = d.exe else {
        println!("derlenmedi: {}", d.tani);
        return 1;
    };
    let h = hat(&ar, y.as_ref(), true);
    let mut h = h;
    if let Some(c) = arg("--cpu-ms") {
        h.calistirma_siniri.cpu = Duration::from_millis(c.parse().unwrap());
        h.calistirma_siniri.sure = Duration::from_secs(8);
    }
    let r = arac::calistir(
        &h,
        &is,
        &exe,
        b"",
        &a[ayrac + 1..],
        &AtomicBool::new(false),
        None,
    );
    match &r {
        Ok(x) => println!(
            "{} · {:?} çıkış 0x{:X} {:.0} ms · hata: {}",
            cikti(&r),
            x.durum,
            x.cikis,
            ms(x.sure),
            crlf(&x.stderr).trim()
        ),
        Err(e) => println!("{e}"),
    }
    0
}

// ---------------------------------------------------------------- ölçüm

fn ozet(v: &mut [f64]) -> String {
    if v.is_empty() {
        return "-".into();
    }
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    format!("{:.0} [{:.0}–{:.0}]", v[v.len() / 2], v[0], v[v.len() - 1])
}

fn olcum() -> i32 {
    let n: usize = arg("--tekrar").and_then(|s| s.parse().ok()).unwrap_or(7);
    let kok = kok_yolu();
    let programlar: [(&str, String); 3] = [
        (
            "küçük",
            "#include <iostream>\nint main() { std::cout << \"Merhaba\\n\"; }\n".to_string(),
        ),
        ("orta", ORTA.to_string()),
        ("büyük", BUYUK.to_string()),
    ];
    println!("Tekrar {n}; değerler ortanca [en az–en çok], ms ve MiB. İlk koşu ayrı yazılır.");
    println!("| Araç | Yalıtım | Program | İlk derleme | Derleme | Bağlama | Çalışma | Hazırlık+kapanış | Derleyici MiB | Bağlayıcı MiB | Program MiB | İş klasörü KiB | EXE KiB |");
    println!("|---|---|---|---|---|---|---|---|---|---|---|---|---|");
    for tur in ["llvm"] {
        let (a, y) = arac_al(tur);
        for yal in [true, false] {
            for (ad, src) in &programlar {
                let h = hat(&a, y.as_ref(), yal);
                let (mut dv, mut bv, mut cv, mut hv, mut dm, mut bm, mut pm) =
                    (vec![], vec![], vec![], vec![], vec![], vec![], vec![]);
                let mut ilk = 0.0;
                let (mut klasor, mut exe_kb) = (0u64, 0usize);
                for i in 0..=n {
                    let is = Calisma::yeni(&kok).unwrap();
                    let d = arac::derle(&h, &is, src.as_bytes(), &AtomicBool::new(false))
                        .expect("derle");
                    let b = d.bagla.as_ref().expect("bağlama");
                    assert!(d.basarili(), "{}", d.tani);
                    klasor = kum::klasor_boyutu(&is.yol().join("d"));
                    exe_kb = d.exe.as_ref().unwrap().len() >> 10;
                    let r = arac::calistir(
                        &h,
                        &is,
                        d.exe.as_ref().unwrap(),
                        b"",
                        &[],
                        &AtomicBool::new(false),
                        None,
                    )
                    .expect("çalıştır");
                    assert_eq!(r.durum, Durum::Bitti);
                    if i == 0 {
                        ilk = ms(d.derle.sure) + ms(b.sure);
                        continue;
                    }
                    dv.push(ms(d.derle.sure));
                    bv.push(ms(b.sure));
                    cv.push(ms(r.sure));
                    hv.push(ms(d.derle.hazirlik
                        + d.derle.kapanis
                        + b.hazirlik
                        + b.kapanis
                        + r.hazirlik
                        + r.kapanis));
                    dm.push(d.derle.tepe_bellek as f64 / 1048576.0);
                    bm.push(b.tepe_bellek as f64 / 1048576.0);
                    pm.push(r.tepe_bellek as f64 / 1048576.0);
                }
                println!(
                    "| {} | {} | {ad} | {ilk:.0} | {} | {} | {} | {} | {} | {} | {} | {} | {exe_kb} |",
                    if tur == "llvm" { "LLVM-MinGW" } else { "MSVC" },
                    if yal { "var" } else { "yok" },
                    ozet(&mut dv),
                    ozet(&mut bv),
                    ozet(&mut cv),
                    ozet(&mut hv),
                    ozet(&mut dm),
                    ozet(&mut bm),
                    ozet(&mut pm),
                    klasor >> 10,
                );
            }
        }
    }
    0
}

// ---------------------------------------------------------------- dil paketi

/// Çekirdek pakete girecek yollar (kaynak pakete göre). Bağımlılık gerekçesi rapor 0054'te.
fn cekirdek_mi(rel: &str) -> bool {
    const BIN: &[&str] = &[
        "bin/clang-23.exe",
        "bin/ld.lld.exe",
        "bin/libLLVM-23.dll",
        "bin/libclang-cpp.dll",
        "bin/libc++.dll",
        "bin/libunwind.dll",
    ];
    if BIN.contains(&rel) || rel == "LICENSE.TXT" {
        return true;
    }
    if rel.starts_with("include/")
        || rel.starts_with("x86_64-w64-mingw32/")
        || rel.starts_with("lib/clang/23/include/")
        || rel.starts_with("share/libc++/")
    {
        return true;
    }
    if let Some(r) = rel.strip_prefix("lib/clang/23/lib/windows/") {
        return r.contains("x86_64");
    }
    false
}

fn paket_uret() -> i32 {
    let a: Vec<String> = std::env::args().collect();
    let (kaynak, hedef) = (PathBuf::from(&a[2]), PathBuf::from(&a[3]));
    if hedef.exists() {
        println!("Hedef zaten var: {}", hedef.display());
        return 1;
    }
    let liste = paket::dosyalari_listele(&kaynak).expect("kaynak");
    let t = Instant::now();
    let mut n = 0;
    for rel in liste.iter().filter(|r| cekirdek_mi(r)) {
        let h = hedef.join(rel);
        std::fs::create_dir_all(h.parent().unwrap()).unwrap();
        std::fs::copy(kaynak.join(rel), &h).unwrap();
        n += 1;
    }
    // Lisans dosyaları (0.7.3A): PraxByte'ın eklediği metinler research/cpp-lab/lisans altındadır
    // ve Git'te izlenir. COPYING.LGPLv2.1, MinGW-w64 belgesinin gösterdiği yere konur.
    let lisans = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(r"..\..\research\cpp-lab\lisans");
    for (ad, hedef_rel) in [
        (
            "COPYING.LGPLv2.1",
            "x86_64-w64-mingw32/share/mingw32/COPYING.LGPLv2.1",
        ),
        (
            "UCUNCU-TARAF-BILDIRIMLERI.txt",
            "UCUNCU-TARAF-BILDIRIMLERI.txt",
        ),
    ] {
        let h = hedef.join(hedef_rel);
        std::fs::create_dir_all(h.parent().unwrap()).unwrap();
        if let Err(e) = std::fs::copy(lisans.join(ad), &h) {
            println!("Lisans dosyası eklenemedi ({ad}): {e}. Paket üretilmedi.");
            let _ = std::fs::remove_dir_all(&hedef);
            return 1;
        }
    }
    std::fs::write(
        hedef.join("PRAXBYTE-BENIOKU.txt"),
        "PraxByte C++ dil paketi (dağıtım için henüz onaylanmadı)\n\
         Kaynak: https://github.com/mstorsjo/llvm-mingw/releases/tag/20261215\n\
         Arşiv: llvm-mingw-20261215-ucrt-x86_64.zip, SHA-256 3A8A99A53BA23F48E8F9C41214E3170A97AEB1B0B7D9DD2EB4E2C514669A2797\n\
         Yalnız x86_64 hedefi, clang, lld, başlıklar, kitaplıklar ve lisans dosyaları alındı.\n\
         Lisanslar: LICENSE.TXT (LLVM, Apache-2.0 WITH LLVM-exception), x86_64-w64-mingw32/share/mingw32/COPYING* (MinGW-w64;\n\
         COPYING.LGPLv2.1 gnu.org resmî metni, PraxByte ekledi), UCUNCU-TARAF-BILDIRIMLERI.txt (xxHash, BLAKE3, ConvertUTF, Ryu).\n",
    )
    .unwrap();
    // Lisans envanterini koru: gerekli bildirim dosyalarından biri yoksa paket üretilmez.
    const GEREKLI: &[&str] = &[
        "LICENSE.TXT",
        "UCUNCU-TARAF-BILDIRIMLERI.txt",
        "x86_64-w64-mingw32/share/mingw32/COPYING",
        "x86_64-w64-mingw32/share/mingw32/COPYING.MinGW-w64.txt",
        "x86_64-w64-mingw32/share/mingw32/COPYING.MinGW-w64-runtime.txt",
        "x86_64-w64-mingw32/share/mingw32/COPYING.winpthreads.txt",
        "x86_64-w64-mingw32/share/mingw32/COPYING.winstorecompat.txt",
        "x86_64-w64-mingw32/share/mingw32/COPYING.LGPLv2.1",
    ];
    let eksik: Vec<&str> = GEREKLI
        .iter()
        .copied()
        .filter(|r| !hedef.join(r).is_file())
        .collect();
    if !eksik.is_empty() {
        println!("Lisans bildirimi eksik: {eksik:?}. Paket üretilmedi.");
        let _ = std::fs::remove_dir_all(&hedef);
        return 1;
    }
    let alanlar = vec![
        ("paket".into(), "cpp-llvm-mingw-ucrt-x64".into()),
        ("surum".into(), "20261215".into()),
        ("llvm".into(), "23.1.8".into()),
        ("hedef".into(), "x86_64-w64-mingw32".into()),
        ("derleyici".into(), "bin/clang-23.exe".into()),
        ("baglayici".into(), "bin/ld.lld.exe".into()),
    ];
    let b = paket::bildirim_uret(&hedef, alanlar).expect("bildirim");
    let metin = b.metin();
    std::fs::write(hedef.join(paket::BILDIRIM), &metin).unwrap();
    let toplam: u64 = b.dosyalar.iter().map(|d| d.boyut).sum();
    println!(
        "{n} dosya kopyalandı, bildirimde {} dosya, {:.1} MiB, {:.1} sn. Bildirim SHA-256: {}",
        b.dosyalar.len(),
        toplam as f64 / 1048576.0,
        t.elapsed().as_secs_f64(),
        kum::sha256(metin.as_bytes()).unwrap()
    );
    0
}

/// WASI SDK'dan pakete giren dosyalar: derleyici, bağlayıcı, C++20 başlıkları ve istisnalı
/// (`eh`) kitaplıklar. C++03 başlık kopyası, istisnasız sürüm, LTO ve paylaşımlı kitaplıklar girmez.
fn wasi_cekirdek_mi(r: &str) -> bool {
    const LIB: &str = "share/wasi-sysroot/lib/wasm32-wasip1/";
    if let Some(l) = r.strip_prefix(LIB) {
        return [
            "crt1-command.o",
            "libc.a",
            "libc-printscan-long-double.a",
            "eh/libc++.a",
            "eh/libc++abi.a",
            "eh/libunwind.a",
        ]
        .contains(&l);
    }
    matches!(r, "bin/clang.exe" | "bin/wasm-ld.exe" | "VERSION")
        || r.starts_with("lib/clang/23/include/")
        || r == "lib/clang/23/lib/wasm32-unknown-wasip1/libclang_rt.builtins.a"
        || (r.starts_with("share/wasi-sysroot/include/")
            && !r.contains("/__cxx03/")
            && !r.contains("/v1/experimental/"))
}

fn wasi_paket_uret() -> i32 {
    let a: Vec<PathBuf> = std::env::args().skip(2).map(PathBuf::from).collect();
    let [kaynak, kosucu, hedef] = a.as_slice() else {
        println!("kullanım: wasi-paket-uret <wasi-sdk> <koşucu.exe> <hedef>");
        return 2;
    };
    if hedef.exists() {
        println!("Hedef zaten var: {}", hedef.display());
        return 1;
    }
    let kopyala = |k: &Path, rel: &str| {
        let h = hedef.join(rel);
        std::fs::create_dir_all(h.parent().unwrap()).expect("klasör");
        std::fs::copy(k, &h).expect(rel);
    };
    for rel in paket::dosyalari_listele(kaynak).expect("kaynak") {
        if wasi_cekirdek_mi(&rel) {
            kopyala(&kaynak.join(&rel), &rel);
        }
    }
    kopyala(kosucu, "kosucu/praxbyte-wasi-kosucu.exe");
    let lisans = Path::new(env!("CARGO_MANIFEST_DIR")).join("lisans");
    for l in ["WASI-BILDIRIMLERI.txt", "KOSUCU-BILDIRIMLERI.txt"] {
        kopyala(&lisans.join(l), l);
    }
    std::fs::write(
        hedef.join("PRAXBYTE-BENIOKU.txt"),
        "PraxByte yardımcı derleyici paketi: C, C++ ve Arduino programlarını çalıştırır.\n\
         Tek başına bir uygulama değildir; PraxByte'ın Ayarlar > Bileşenler bölümünden kurulur.\n\
         Kaynak: https://github.com/WebAssembly/wasi-sdk/releases/tag/wasi-sdk-35 (LLVM 23.1.6)\n\
         Yalnız wasm32-wasip1 hedefi, clang, wasm-ld, başlıklar ve gereken kitaplıklar alındı.\n\
         clang ve wasm-ld, Microsoft Visual C++ çalışma kitaplığını ister; kitaplık pakette yoktur.\n\
         Kitaplık Microsoft'un kendi adresinden kurulur: https://aka.ms/vs/17/release/vc_redist.x64.exe\n\
         Dosyalar değiştirilmedi. kosucu/praxbyte-wasi-kosucu.exe PraxByte projesinin kendi programıdır:\n\
         https://github.com/kilicaslanmustafaberk/PraxByte (crates/wasi-kosucu)\n\
         Lisanslar: WASI-BILDIRIMLERI.txt ve KOSUCU-BILDIRIMLERI.txt.\n",
    )
    .expect("beni oku");
    let alanlar = [
        ("paket", "cpp-wasi-x64"),
        ("surum", paket::WASI_SURUM),
        ("llvm", "23.1.6"),
        ("hedef", "wasm32-wasip1"),
        ("derleyici", "bin/clang.exe"),
        ("baglayici", "bin/wasm-ld.exe"),
        ("kosucu", "kosucu/praxbyte-wasi-kosucu.exe"),
    ];
    let b = paket::bildirim_uret(
        hedef,
        alanlar.map(|(k, v)| (k.to_string(), v.to_string())).into(),
    )
    .expect("bildirim");
    let metin = b.metin();
    std::fs::write(hedef.join(paket::BILDIRIM), &metin).expect("bildirim");
    let toplam: u64 = b.dosyalar.iter().map(|d| d.boyut).sum();
    println!(
        "{} dosya, {:.1} MiB. Bildirim SHA-256: {}",
        b.dosyalar.len(),
        toplam as f64 / 1048576.0,
        kum::sha256(metin.as_bytes()).unwrap()
    );
    0
}

/// `paket-denetle <paket> <sürüm>`: doğrulama süreleri ve bozuk paket halleri. Asıl pakete
/// yazmaz; bozma denemeleri geçici klasördeki kopyada yapılır.
fn paket_denetle() -> i32 {
    let a: Vec<String> = std::env::args().collect();
    let (asil, surum) = (PathBuf::from(&a[2]), a[3].as_str());
    let ozet = kum::sha256(&std::fs::read(asil.join(paket::BILDIRIM)).expect("bildirim")).unwrap();
    let mut r = Rapor { satirlar: vec![] };
    for (ad, d) in [("hizli", paket::Derinlik::Hizli), ("tam", paket::Derinlik::Tam)] {
        let mut s: Vec<f64> = vec![];
        let mut iyi = true;
        for _ in 0..6 {
            let t = Instant::now();
            iyi &= paket::dogrula(&asil, &ozet, surum, d).is_ok();
            s.push(ms(t.elapsed()));
        }
        let ilk = s.remove(0);
        r.ekle(iyi, ad, format!("ilk {ilk:.0} ms, sonraki {} ms", ozet_ms(&mut s)));
    }
    let kok = std::env::temp_dir().join(format!("PraxByte Paket ğüşİ {}", std::process::id()));
    let kopya = kok.join("C++ paketi");
    fn kopyala(a: &Path, b: &Path) {
        std::fs::create_dir_all(b).unwrap();
        for g in std::fs::read_dir(a).unwrap() {
            let g = g.unwrap();
            let h = b.join(g.file_name());
            if g.file_type().unwrap().is_dir() {
                kopyala(&g.path(), &h);
            } else {
                std::fs::copy(g.path(), &h).unwrap();
            }
        }
    }
    kopyala(&asil, &kopya);
    let bak = |s: &str| paket::dogrula(&kopya, &ozet, s, paket::Derinlik::Tam).map(|_| ());
    r.ekle(bak(surum).is_ok(), "tasinmis_turkce_yol", String::new());
    let red = |r: &mut Rapor, ad: &str, x: Result<(), paket::PaketHata>| {
        let m = x.err().map(|e| e.to_string());
        r.ekle(m.is_some(), ad, m.unwrap_or("KABUL EDİLDİ".into()));
    };
    red(&mut r, "yanlis_surum", bak("0-0"));
    let clang = kopya.join("bin").join("clang.exe");
    let asil_icerik = std::fs::read(&clang).unwrap();
    let mut degisik = asil_icerik.clone();
    let orta = degisik.len() / 2;
    degisik[orta] ^= 1;
    std::fs::write(&clang, &degisik).unwrap();
    red(&mut r, "tek_bit_degismis", bak(surum));
    std::fs::write(&clang, &asil_icerik[..orta]).unwrap();
    red(&mut r, "yarim_dosya", bak(surum));
    std::fs::remove_file(&clang).unwrap();
    red(&mut r, "eksik_dosya", bak(surum));
    std::fs::write(&clang, &asil_icerik).unwrap();
    let ek = kopya.join("bin").join("fazla.dll");
    std::fs::write(&ek, b"x").unwrap();
    red(&mut r, "fazladan_dll", bak(surum));
    std::fs::remove_file(&ek).unwrap();
    r.ekle(bak(surum).is_ok(), "onarilinca_gecer", String::new());
    let b = kopya.join(paket::BILDIRIM);
    let mut m = std::fs::read(&b).unwrap();
    m.push(b'\n');
    std::fs::write(&b, m).unwrap();
    red(&mut r, "bildirim_degismis", bak(surum));
    // Yalnız bu komutun oluşturduğu kopya silinir.
    let _ = std::fs::remove_dir_all(&kok);
    i32::from(r.satirlar.iter().any(|s| !s.0))
}

fn ozet_ms(s: &mut [f64]) -> String {
    s.sort_by(f64::total_cmp);
    format!("{:.0} [{:.0}–{:.0}]", s[s.len() / 2], s[0], s[s.len() - 1])
}

fn paket_sina() -> i32 {
    let a: Vec<String> = std::env::args().collect();
    let asil = PathBuf::from(&a[2]);
    let ozet = kum::sha256(&std::fs::read(asil.join(paket::BILDIRIM)).expect("bildirim")).unwrap();
    let mut r = Rapor { satirlar: vec![] };
    let olc = |p: &Path, d: paket::Derinlik| {
        let t = Instant::now();
        let x = paket::dogrula(p, &ozet, "20261215", d);
        (x, t.elapsed())
    };
    // Sağlam paket, hızlı ve tam denetim süreleri
    let (h, th) = olc(&asil, paket::Derinlik::Hizli);
    let (t, tt) = olc(&asil, paket::Derinlik::Tam);
    r.ekle(
        h.is_ok() && t.is_ok(),
        "saglam_paket",
        format!(
            "hızlı {:.0} ms, tam SHA-256 {:.0} ms, {} dosya {:.1} MiB",
            ms(th),
            ms(tt),
            t.as_ref().map(|x| x.dosya).unwrap_or(0),
            t.as_ref().map(|x| x.bayt as f64 / 1048576.0).unwrap_or(0.0)
        ),
    );
    // Yanlış sürüm beklentisi ve bildirim özeti
    let s = paket::dogrula(&asil, &ozet, "20261202", paket::Derinlik::Hizli);
    r.ekle(
        matches!(s, Err(paket::PaketHata::Surum { .. })),
        "yanlis_surum",
        s.err().map(|e| e.to_string()).unwrap_or_default(),
    );
    let s = paket::dogrula(&asil, &"0".repeat(64), "20261215", paket::Derinlik::Hizli);
    r.ekle(
        matches!(s, Err(paket::PaketHata::Bildirim(_))),
        "bildirim_ozeti",
        s.err().map(|e| e.to_string()).unwrap_or_default(),
    );
    // Taşınmış ve Türkçe + boşluklu klasör (aynı birimde yeniden adlandırma)
    let ust = asil.parent().unwrap();
    let tasinan = ust.join("Taşınmış Paket ğüşİ").join("C++ dil paketi");
    std::fs::create_dir_all(tasinan.parent().unwrap()).unwrap();
    std::fs::rename(&asil, &tasinan).unwrap();
    let geri = |r: &mut Rapor| {
        std::fs::rename(&tasinan, &asil).unwrap();
        let _ = std::fs::remove_dir(tasinan.parent().unwrap());
        let _ = r;
    };
    {
        let (v, _) = olc(&tasinan, paket::Derinlik::Tam);
        let y = Yetenek::tureti(YETENEK).unwrap();
        let derleme = Arac::llvm(&tasinan, &llvm_surumu(&tasinan)).and_then(|ar| {
            let kok = std::env::temp_dir().join("PraxByte Deneme ğüş İ");
            std::fs::create_dir_all(&kok).unwrap();
            let h = hat(&ar, Some(&y), true);
            let is = Calisma::yeni(&kok).unwrap();
            let src = "#include <iostream>\n#include <string>\nint main() { std::string s; std::getline(std::cin, s); std::cout << \"Merhaba \" << s << \" ğüşİ\\n\"; }\n";
            let d = arac::derle(&h, &is, src.as_bytes(), &AtomicBool::new(false)).map_err(|e| e.to_string())?;
            let exe = d.exe.ok_or(d.tani)?;
            let rr = arac::calistir(&h, &is, &exe, "Çağrı\n".as_bytes(), &[], &AtomicBool::new(false), None).map_err(|e| e.to_string())?;
            drop(is);
            let _ = std::fs::remove_dir(&kok);
            Ok(crlf(&rr.stdout))
        });
        r.ekle(
            v.is_ok() && derleme.as_deref() == Ok("Merhaba Çağrı ğüşİ\n"),
            "tasinmis_turkce_bosluklu",
            format!(
                "{} · bütünlük {} · derle+çalıştır: {:?}",
                tasinan.display(),
                v.is_ok(),
                derleme
            ),
        );
    }
    geri(&mut r);
    // Değişmiş dosya (aynı boyut, farklı içerik) → yalnız tam denetim yakalar
    {
        let p = asil.join("include/c++/v1/version");
        let eski = std::fs::read(&p).unwrap();
        let mut yeni = eski.clone();
        let i = yeni.len() - 2;
        yeni[i] ^= 0x20;
        std::fs::write(&p, &yeni).unwrap();
        let (hz, _) = olc(&asil, paket::Derinlik::Hizli);
        let (tm, _) = olc(&asil, paket::Derinlik::Tam);
        std::fs::write(&p, &eski).unwrap();
        r.ekle(
            hz.is_ok() && matches!(tm, Err(paket::PaketHata::Degismis(_))),
            "degismis_dosya",
            format!(
                "aynı boyutta bayt değişimi: hızlı denetim {} · tam denetim {}",
                if hz.is_ok() {
                    "fark etmedi (beklenen sınır)"
                } else {
                    "yakaladı"
                },
                tm.err().map(|e| e.to_string()).unwrap_or("geçti".into())
            ),
        );
    }
    // Eksik DLL
    {
        let p = asil.join("bin/libc++.dll");
        let g = asil.join("bin/libc++.dll.gecici");
        std::fs::rename(&p, &g).unwrap();
        let (v, _) = olc(&asil, paket::Derinlik::Hizli);
        std::fs::rename(&g, &p).unwrap();
        r.ekle(
            matches!(v, Err(paket::PaketHata::Eksik(_))),
            "eksik_dll",
            v.err().map(|e| e.to_string()).unwrap_or_default(),
        );
    }
    // Fazladan DLL (DLL yerleştirme)
    {
        let p = asil.join("bin/version.dll");
        std::fs::write(&p, b"sentetik").unwrap();
        let (v, _) = olc(&asil, paket::Derinlik::Hizli);
        std::fs::remove_file(&p).unwrap();
        r.ekle(
            matches!(v, Err(paket::PaketHata::Fazla(_))),
            "fazla_dll",
            v.err().map(|e| e.to_string()).unwrap_or_default(),
        );
    }
    // Paket yok
    {
        let (v, _) = olc(&asil.join("olmayan"), paket::Derinlik::Hizli);
        r.ekle(
            matches!(v, Err(paket::PaketHata::Yok(_))),
            "paket_yok",
            v.err().map(|e| e.to_string()).unwrap_or_default(),
        );
    }
    let (son, _) = olc(&asil, paket::Derinlik::Tam);
    r.ekle(
        son.is_ok(),
        "son_durum_saglam",
        "sınamalardan sonra paket yeniden tam doğrulandı".into(),
    );
    let gecen = r.satirlar.iter().filter(|x| x.0).count();
    println!("{gecen}/{} paket sınaması geçti", r.satirlar.len());
    if gecen == r.satirlar.len() {
        0
    } else {
        1
    }
}

extern "system" {
    fn CreateEventW(
        attr: *mut std::ffi::c_void,
        manual: i32,
        initial: i32,
        name: *const u16,
    ) -> isize;
    fn CloseHandle(h: isize) -> i32;
}

/// Sınama için adlandırılmış olay (yalnız bu süreç ömrünce yaşar).
fn adli_olay(ad: &str) -> Option<isize> {
    let w: Vec<u16> = ad.encode_utf16().chain(std::iter::once(0)).collect();
    let h = unsafe { CreateEventW(std::ptr::null_mut(), 1, 0, w.as_ptr()) };
    (h != 0).then_some(h)
}

fn tanitici_kapat(h: isize) {
    unsafe { CloseHandle(h) };
}
