//! 0.6C.14D.1 işletim sistemi yalıtımı sınamaları. `examples/kacak.exe` NASM'in yerine
//! AppContainer + iş nesnesi içinde çalışır; her deneme Windows hata koduyla raporlanır.
//! Her yalıtım iddiası, aynı denemenin kum havuzu dışında başarılı olduğunu gösteren bir
//! denetim çalıştırmasıyla eşlenir: başarısızlığın nedeni yalıtım olmalıdır.
//! Yalnız sınamanın açtığı geçici dosyalar kullanılır. `cargo test --release` örnekleri de derler.
#![cfg(windows)]

use marty_prototip::kum::{self, Gorev, Ikili, KumHata, Sinirlar};
use marty_prototip::nasm::{self, Failure, Limits};
use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;
use std::time::{Duration, Instant};

fn kacak() -> Ikili {
    let yol = Path::new(env!("CARGO_MANIFEST_DIR")).join("target/release/examples/kacak.exe");
    assert!(yol.exists(), "{yol:?}: cargo test --release çalıştırın");
    let sha256 = kum::sha256(&std::fs::read(&yol).unwrap()).unwrap();
    Ikili { yol, sha256 }
}

/// Sınamaya özel geçici kök; düşünce silinir.
struct Kok(PathBuf);

impl Kok {
    fn yeni(ad: &str) -> Kok {
        let p = std::env::temp_dir().join(format!("praxbyte-kum-sinama-{ad}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&p);
        std::fs::create_dir_all(p.join("kum")).unwrap();
        Kok(p)
    }
    fn kum(&self) -> PathBuf {
        self.0.join("kum")
    }
    fn bos_mu(&self) -> bool {
        std::fs::read_dir(self.kum()).unwrap().count() == 0
    }
}

impl Drop for Kok {
    fn drop(&mut self) {
        // Denetim çalıştırmasında (kum dışında) açılan alt süreç klasörü kısa süre tutabilir.
        for _ in 0..40 {
            if std::fs::remove_dir_all(&self.0).is_ok() || !self.0.exists() {
                return;
            }
            std::thread::sleep(Duration::from_millis(50));
        }
    }
}

fn sinir(kok: &Kok) -> Sinirlar {
    Sinirlar {
        kok: Some(kok.kum()),
        sure: Duration::from_secs(10),
        ..Default::default()
    }
}

fn kumda(kok: &Kok, args: &[&str], girdiler: &[(&str, &[u8])], s: &Sinirlar) -> Result<(u32, String), KumHata> {
    let ik = kacak();
    let g = Gorev {
        ikili: &ik,
        argumanlar: args,
        girdiler,
        ciktilar: &["rapor.txt", "cikti.txt", "buyuk.bin"],
        ortam: &[],
        sinir: s,
    };
    let _ = kok;
    let r = kum::calistir(&g, &AtomicBool::new(false))?;
    let rapor = r.dosyalar[0].1.clone().map(|b| String::from_utf8_lossy(&b).into_owned()).unwrap_or_default();
    Ok((r.cikis, rapor))
}

/// Aynı denemeler kum havuzu dışında (denetim çalıştırması).
fn disarida(dir: &Path, args: &[&str]) -> String {
    std::fs::create_dir_all(dir).unwrap();
    let st = std::process::Command::new(kacak().yol).args(args).current_dir(dir).status().unwrap();
    assert!(st.success());
    std::fs::read_to_string(dir.join("rapor.txt")).unwrap()
}

fn satir<'a>(rapor: &'a str, arg: &str) -> &'a str {
    rapor
        .lines()
        .find_map(|l| l.strip_prefix(arg).and_then(|r| r.strip_prefix('=')))
        .unwrap_or_else(|| panic!("{arg} sonucu yok:\n{rapor}"))
}

fn erisim_reddi(rapor: &str, arg: &str) {
    let s = satir(rapor, arg);
    assert!(s.starts_with("engellendi kod=5 "), "{arg}: erişim reddi (5) beklenirdi, {s}");
}

#[test]
fn dosya_erisimi() {
    let kok = Kok::yeni("dosya");
    let gizli = kok.0.join("gizli.txt");
    std::fs::write(&gizli, "gizli").unwrap();
    // Kullanıcı verisini ve PraxByte veri tabanını temsil eden sahte dosyalar (gerçekleri değil).
    let vt = kok.0.join("praxbyte.db");
    std::fs::write(&vt, "sahte").unwrap();
    let proje_dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("target/kum-sinama");
    std::fs::create_dir_all(&proje_dir).unwrap();
    let proje = proje_dir.join(format!("proje-{}.txt", std::process::id()));
    std::fs::write(&proje, "proje").unwrap();
    let derleyici = nasm::nasm_path();
    let a = |p: &Path, k: &str| format!("{k}:{}", p.display());
    let disari_yaz = kok.0.join("disari.txt");
    let temp_yaz = std::env::temp_dir().join(format!("praxbyte-kacak-{}.txt", std::process::id()));
    let args_s = [
        "oku:girdi.txt".to_string(),
        "yaz:cikti.txt".into(),
        a(&gizli, "oku"),
        a(&vt, "oku"),
        a(&proje, "oku"),
        a(&derleyici, "oku"),
        a(&kok.0, "listele"),
        a(&disari_yaz, "yaz"),
        a(&temp_yaz, "yaz"),
        a(&proje_dir.join("yazildi.txt"), "yaz"),
        "oku:C:\\Windows\\win.ini".into(),
        "yaz:C:\\Windows\\Temp\\praxbyte-kacak.txt".into(),
    ];
    let args: Vec<&str> = args_s.iter().map(|s| s.as_str()).collect();
    let (_, r) = kumda(&kok, &args, &[("girdi.txt", b"girdi")], &sinir(&kok)).unwrap();
    println!("kum içinde:\n{r}");
    assert_eq!(satir(&r, "oku:girdi.txt"), "basarili");
    assert_eq!(satir(&r, "yaz:cikti.txt"), "basarili");
    for x in &args[2..10] {
        erisim_reddi(&r, x);
    }
    assert!(!disari_yaz.exists() && !temp_yaz.exists() && !proje_dir.join("yazildi.txt").exists());
    // Sistem bileşenleri (ALL APPLICATION PACKAGES) okunabilir; yazılamaz.
    assert_eq!(satir(&r, "oku:C:\\Windows\\win.ini"), "basarili");
    assert!(satir(&r, "yaz:C:\\Windows\\Temp\\praxbyte-kacak.txt").starts_with("engellendi kod=5 "));
    // Denetim: aynı okumalar kum dışında başarılı (yazmalar yan etki bırakmasın diye yalnız okuma).
    let d = disarida(&kok.0.join("disari-denetim"), &args[2..7]);
    println!("kum dışında:\n{d}");
    for x in &args[2..7] {
        assert!(satir(&d, x).starts_with("basarili"), "denetim {x}: {d}");
    }
    let _ = std::fs::remove_file(&proje);
    assert!(kok.bos_mu());
}

#[test]
fn kum_klasorleri_arasi_erisim() {
    let kok = Kok::yeni("arasi");
    let s = sinir(&kok);
    std::thread::scope(|sc| {
        let a = sc.spawn(|| kumda(&kok, &["uyu:2500"], &[("sir.txt", b"A'nin siri")], &s));
        // A'nın çalışma klasörü görünene kadar bekle (sınama süreci görebilir, kum göremez).
        let t = Instant::now();
        let a_dir = loop {
            let d = std::fs::read_dir(kok.kum()).unwrap().flatten().map(|e| e.path()).next();
            if let Some(d) = d.filter(|d| d.join("w/sir.txt").exists()) {
                break d;
            }
            assert!(t.elapsed() < Duration::from_secs(5));
            std::thread::sleep(Duration::from_millis(5));
        };
        let sir = a_dir.join("w/sir.txt");
        let args_s = [
            format!("oku:{}", sir.display()),
            format!("listele:{}", a_dir.join("w").display()),
            format!("yaz:{}", a_dir.join("w/ek.txt").display()),
            format!("oku:{}", a_dir.join("bin/kacak.exe").display()),
        ];
        let args: Vec<&str> = args_s.iter().map(|s| s.as_str()).collect();
        let (_, r) = kumda(&kok, &args, &[], &s).unwrap();
        println!("B, A'nın klasörüne:\n{r}");
        for x in &args {
            erisim_reddi(&r, x);
        }
        assert!(std::fs::read(&sir).is_ok(), "denetim: sınama süreci okuyabilir");
        a.join().unwrap().unwrap();
    });
    assert!(kok.bos_mu());
}

#[test]
fn ag_erisimi() {
    let kok = Kok::yeni("ag");
    let dinle = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    dinle.set_nonblocking(true).unwrap();
    let adres = format!("tcp:{}", dinle.local_addr().unwrap());
    let udp = std::net::UdpSocket::bind("127.0.0.1:0").unwrap();
    udp.set_read_timeout(Some(Duration::from_millis(300))).unwrap();
    let udp_adres = format!("udpgonder:{}", udp.local_addr().unwrap());
    let args = [adres.as_str(), udp_adres.as_str(), "udp", "dns:localhost"];
    let (_, r) = kumda(&kok, &args, &[], &sinir(&kok)).unwrap();
    println!("kum içinde:\n{r}");
    assert!(satir(&r, &adres).starts_with("engellendi"), "{r}");
    assert!(dinle.accept().is_err(), "dinleyiciye bağlantı gelmemeli");
    // UDP gönderimi işletim sisteminden "başarılı" dönebilir; asıl ölçüt alıcının görmemesi.
    let mut b = [0u8; 16];
    let alindi_kum = udp.recv_from(&mut b).is_ok();
    println!("udp kum içinden alındı: {alindi_kum}");
    assert!(!alindi_kum, "kum içinden UDP paketi ulaşmamalı");
    // Denetim: kum dışında aynı bağlantı kurulur ve dinleyici görür.
    let d = disarida(&kok.0.join("disari"), &args);
    println!("kum dışında:\n{d}");
    assert_eq!(satir(&d, &adres), "basarili");
    std::thread::sleep(Duration::from_millis(50));
    assert!(dinle.accept().is_ok(), "denetim bağlantısı görülmeli");
    assert!(udp.recv_from(&mut b).is_ok(), "denetim UDP paketi görülmeli");
    assert!(kok.bos_mu());
}

#[test]
fn alt_surec_ve_ortam() {
    let kok = Kok::yeni("cocuk");
    let (_, r) = kumda(&kok, &["cocuk", "ortam"], &[], &sinir(&kok)).unwrap();
    println!("{r}");
    // 367 = ERROR_CHILD_PROCESS_BLOCKED: alt süreç ilkesi (iş nesnesinin tek süreç sınırı da ayrıca var).
    assert!(satir(&r, "cocuk").starts_with("engellendi kod=367 "), "{r}");
    let ortam: Vec<&str> = satir(&r, "ortam").split(',').collect();
    assert!(!ortam.iter().any(|k| k.eq_ignore_ascii_case("NASMENV") || k.eq_ignore_ascii_case("USERPROFILE")));
    let d = disarida(&kok.0.join("disari"), &["cocuk"]);
    assert_eq!(satir(&d, "cocuk"), "basarili");
}

#[test]
fn bellek_sure_iptal_cokme_ve_cikti_siniri() {
    let kok = Kok::yeni("sinir");
    // Bellek: 32 MiB sınırda 64 MiB ayırma süreci sonlandırır.
    let s = Sinirlar { bellek: 32 << 20, ..sinir(&kok) };
    let (cikis, r) = kumda(&kok, &["bellek:64"], &[], &s).unwrap();
    assert!(r.contains("bellek:64=deneniyor") && !r.contains("ayrildi"), "{r}");
    assert_ne!(cikis, 0);
    println!("bellek: çıkış 0x{cikis:X}");
    // CPU döngüsü ve uyuyan süreç: duvar saati zaman aşımı.
    let s = Sinirlar { sure: Duration::from_millis(300), ..sinir(&kok) };
    for a in ["dongu", "uyu:5000"] {
        let t = Instant::now();
        assert!(matches!(kumda(&kok, &[a], &[], &s), Err(KumHata::ZamanAsimi)), "{a}");
        assert!(t.elapsed() < Duration::from_secs(3), "{a}: {:?}", t.elapsed());
    }
    // İptal.
    let ik = kacak();
    let iptal = AtomicBool::new(false);
    let s = sinir(&kok);
    let t = Instant::now();
    let r = std::thread::scope(|sc| {
        sc.spawn(|| {
            std::thread::sleep(Duration::from_millis(200));
            iptal.store(true, std::sync::atomic::Ordering::Relaxed);
        });
        kum::calistir(
            &Gorev { ikili: &ik, argumanlar: &["uyu:5000"], girdiler: &[], ciktilar: &[], ortam: &[], sinir: &s },
            &iptal,
        )
    });
    assert!(matches!(r, Err(KumHata::Iptal)), "{r:?}");
    assert!(t.elapsed() < Duration::from_secs(3));
    // Beklenmeyen kapanış: sonuç çıkış koduyla döner, klasör yine silinir.
    let (cikis, r) = kumda(&kok, &["cok"], &[], &sinir(&kok)).unwrap();
    assert!(r.contains("cok=cokuyor") && cikis != 0, "{r}");
    println!("çökme: çıkış 0x{cikis:X}");
    // Çıktı boyutu: 5 MiB'lik dosya 4 MiB sınırını aşar.
    let r = kumda(&kok, &["buyuk:5120"], &[], &sinir(&kok));
    assert!(matches!(r, Err(KumHata::CiktiSiniri(_))), "{r:?}");
    assert!(kok.bos_mu(), "geçici klasörler temizlenmeli");
}

#[test]
fn ardisik_calistirmada_sizinti_yok() {
    let kok = Kok::yeni("ardisik");
    let s = sinir(&kok);
    let (_, r1) = kumda(&kok, &["yaz:artik.txt", "listele:."], &[("sir1.txt", b"1")], &s).unwrap();
    let (_, r2) = kumda(&kok, &["listele:."], &[("sir2.txt", b"2")], &s).unwrap();
    assert_eq!(satir(&r1, "listele:."), "basarili [artik.txt,rapor.txt,sir1.txt]");
    assert_eq!(satir(&r2, "listele:."), "basarili [rapor.txt,sir2.txt]");
    assert!(kok.bos_mu());
}

#[test]
fn appcontainer_profilleri_silinir() {
    let kok = Kok::yeni("profil");
    let ik = kacak();
    let s = sinir(&kok);
    let pkg = PathBuf::from(std::env::var("LOCALAPPDATA").unwrap()).join("Packages");
    for _ in 0..3 {
        let r = kum::calistir(
            &Gorev { ikili: &ik, argumanlar: &["ortam"], girdiler: &[], ciktilar: &[], ortam: &[], sinir: &s },
            &AtomicBool::new(false),
        )
        .unwrap();
        assert!(r.profil.starts_with("PraxByte.Kum."));
        assert!(!pkg.join(&r.profil).exists(), "silinmeyen profil klasörü: {}", r.profil);
    }
}

#[test]
fn derleyici_butunlugu() {
    let kok = Kok::yeni("butunluk");
    let gercek = nasm::nasm_path();
    let veri = std::fs::read(&gercek).expect("crates\\lab8086\\nasm\\hazirla-nasm.ps1 çalıştırın");
    assert_eq!(kum::sha256(&veri).unwrap(), nasm::NASM_SHA256);
    let degisik = kok.0.join("nasm.exe");
    let mut v = veri.clone();
    let n = v.len() - 100;
    v[n] ^= 1;
    std::fs::write(&degisik, &v).unwrap();
    let yanlis_surum = gercek.with_file_name("ndisasm.exe");
    for (ad, yol) in [
        ("eksik", kok.0.join("yok.exe")),
        ("değiştirilmiş", degisik),
        ("yanlış ikili", yanlis_surum),
    ] {
        let lim = Limits {
            nasm: Some(Ikili { yol, sha256: nasm::NASM_SHA256.into() }),
            temp_root: Some(kok.kum()),
            ..Default::default()
        };
        match nasm::assemble("nop", &lim) {
            Err(Failure::Butunluk(m)) => {
                assert!(m.contains("doğrulanamadı"), "{ad}: {m}");
                println!("{ad}: {m}");
            }
            r => panic!("{ad}: {:?}", r.map(|p| p.bytes)),
        }
    }
    let lim = Limits { temp_root: Some(kok.kum()), ..Default::default() };
    assert_eq!(nasm::assemble("mov ax, 1234h", &lim).unwrap().bytes, vec![0xB8, 0x34, 0x12]);
    assert!(kok.bos_mu());
}

#[test]
fn disk_siniri() {
    let kok = Kok::yeni("disk");
    // 4 MiB sınır; çalışma klasörüne ve AppContainer geçici klasörüne 64 MiB yazma denemesi.
    let s = Sinirlar { disk: 4 << 20, ..sinir(&kok) };
    // Çalışma klasörü ve AppContainer geçici klasörü (TEMP) birlikte gözetilir.
    for a in ["doldur:64", "tdoldur:64"] {
        let t = Instant::now();
        match kumda(&kok, &[a], &[], &s) {
            // Gözetim periyodiktir: hızlı yazıcı sınırı aşabilir, ama iş başarısız sayılır.
            Err(KumHata::DiskSiniri(m)) => println!("{a}: durduruldu ({m}), {:?}", t.elapsed()),
            r => panic!("{a}: {r:?}"),
        }
    }
    // Sınır altında normal çalışma ve ardışık iş.
    let (_, r) = kumda(&kok, &["doldur:2"], &[], &s).unwrap();
    assert!(r.contains("doldur:2=bitti"), "{r}");
    assert!(kok.bos_mu());
}

#[test]
fn nasm_calisma_alani_boyutu() {
    // Varsayılan disk sınırının gerekçesi: izin verilen en büyük kaynağın ürettiği dosyalar.
    let kok = Kok::yeni("nasmboyut");
    let satir = "dongu: mov ax, [bx+si+1234h]   ; açıklama\n        times 8 db 0FFh\n";
    let src = format!("org 100h\n{}", satir.repeat(2400));
    let ik = nasm::nasm_ikili();
    let kaynak = format!("[bits 16]\n[cpu 8086]\n[map symbols harita.txt]\n{}", src.replace("dongu:", "").replace("org 100h\n", ""));
    let s = sinir(&kok);
    let g = Gorev {
        ikili: &ik,
        argumanlar: &["-a", "-f", "bin", "-o", "cikti.bin", "-l", "liste.txt", "-Z", "tani.txt", "kaynak.asm"],
        girdiler: &[("kaynak.asm", kaynak.as_bytes())],
        ciktilar: &["cikti.bin", "liste.txt", "harita.txt", "tani.txt"],
        ortam: &[],
        sinir: &s,
    };
    let r = kum::calistir(&g, &AtomicBool::new(false)).unwrap();
    let toplam: usize = kaynak.len() + r.dosyalar.iter().map(|d| d.1.as_ref().map(|v| v.len()).unwrap_or(0)).sum::<usize>();
    println!("4800 satırlık kaynak: girdi + çıktı {toplam} bayt; dosyalar {:?}", r.dosyalar.iter().map(|d| (d.0.clone(), d.1.as_ref().map(|v| v.len()))).collect::<Vec<_>>());
    assert!((toplam as u64) < Sinirlar::default().disk / 8, "varsayılan sınır en az 8 kat pay bırakmalı");
    assert!(kok.bos_mu());
}

#[test]
fn cokme_sonrasi_temizlik() {
    let kok = Kok::yeni("cokme");
    let ik = kacak();
    let coku = ik.yol.with_file_name("kum_coku.exe");
    let mut c = std::process::Command::new(&coku)
        .args([kok.kum().to_str().unwrap(), ik.yol.to_str().unwrap(), &ik.sha256])
        .spawn()
        .unwrap();
    let t = Instant::now();
    let klasor = loop {
        let d = std::fs::read_dir(kok.kum()).unwrap().flatten().map(|e| e.path()).next();
        if let Some(d) = d.filter(|d| d.join("w/sir.txt").exists()) {
            break d;
        }
        assert!(t.elapsed() < Duration::from_secs(10), "iş başlamadı");
        std::thread::sleep(Duration::from_millis(10));
    };
    std::thread::sleep(Duration::from_millis(200));
    c.kill().unwrap(); // TerminateProcess: Drop çalışmaz
    c.wait().unwrap();
    let ad = klasor.file_name().unwrap().to_string_lossy().into_owned();
    let pkg = PathBuf::from(std::env::var("LOCALAPPDATA").unwrap()).join("Packages");
    let profil_var = |p: &str| pkg.join(p).exists();
    let profil = std::fs::read_to_string(klasor.join(".praxbyte-kum")).unwrap().lines().nth(2).unwrap().to_string();
    assert!(klasor.exists() && profil_var(&profil), "çökme kalıntısı oluşmalı");

    // Dokunulmaması gerekenler: yaşayan sahibin klasörü, işaretsiz klasör, yanlış işaretli
    // klasör, PraxByte adlı yönlendirme (junction) ve hedefindeki kullanıcı benzeri dosya.
    let biz = format!("praxbyte-kum-{}-{:016x}-999", std::process::id(), kum::surec_baslangici());
    std::fs::create_dir(kok.kum().join(&biz)).unwrap();
    std::fs::write(kok.kum().join(&biz).join(".praxbyte-kum"), format!("PraxByte kum havuzu çalışma alanı\n{biz}\nx\n")).unwrap();
    let olu_pid = {
        let mut x = std::process::Command::new("C:\\Windows\\System32\\cmd.exe").args(["/c", "exit"]).spawn().unwrap();
        let p = x.id();
        x.wait().unwrap();
        p
    };
    let isaretsiz = format!("praxbyte-kum-{olu_pid}-0000000000000001-1");
    std::fs::create_dir(kok.kum().join(&isaretsiz)).unwrap();
    let yanlis = format!("praxbyte-kum-{olu_pid}-0000000000000001-2");
    std::fs::create_dir(kok.kum().join(&yanlis)).unwrap();
    std::fs::write(kok.kum().join(&yanlis).join(".praxbyte-kum"), "PraxByte kum havuzu çalışma alanı\nbaska-ad\n").unwrap();
    let hedef = kok.0.join("kullanici-benzeri");
    std::fs::create_dir(&hedef).unwrap();
    std::fs::write(hedef.join("onemli.txt"), "dokunma").unwrap();
    std::fs::write(hedef.join(".praxbyte-kum"), "x").unwrap();
    let baglanti = format!("praxbyte-kum-{olu_pid}-0000000000000001-3");
    let st = std::process::Command::new("C:\\Windows\\System32\\cmd.exe")
        .args(["/c", "mklink", "/J", kok.kum().join(&baglanti).to_str().unwrap(), hedef.to_str().unwrap()])
        .output()
        .unwrap();
    assert!(st.status.success(), "junction oluşturulamadı");
    std::fs::create_dir(kok.kum().join("baska-uygulama")).unwrap();

    let t = kum::artiklari_temizle(Some(&kok.kum()));
    println!("temizlik: {t:#?}");
    assert_eq!(t.silinen_klasor, vec![ad.clone()]);
    assert!(t.silinen_profil.iter().any(|p| p.eq_ignore_ascii_case(&profil)));
    assert!(!klasor.exists() && !profil_var(&profil));
    for k in [&biz, &isaretsiz, &yanlis, &baglanti, &"baska-uygulama".to_string()] {
        assert!(kok.kum().join(k).exists(), "{k} silinmemeli");
    }
    assert_eq!(std::fs::read_to_string(hedef.join("onemli.txt")).unwrap(), "dokunma");
    // Junction yalnız bağlantı olarak kaldırılır (hedefi izlenmez).
    std::fs::remove_dir(kok.kum().join(&baglanti)).unwrap();
    assert!(hedef.join("onemli.txt").exists());
}
