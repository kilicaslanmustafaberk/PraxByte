//! PraxByte 0.7.7A: hibrit (WASI + AppContainer) mimari sınaması. Yalnız depodaki incelenmiş
//! kaynakları kullanır.
//!
//! wasi-surucu hazirla                 paket ve koşucu klasörüne yetenek izni verir
//! wasi-surucu uyum                    30 kütüphane örneği + C++20, exception, tür boyutları
//! wasi-surucu guvenlik                hata, sınır ve yetki sınamaları
//! wasi-surucu etkilesim               çalışırken girdi, dosya sonu (EOF), durdurma
//! wasi-surucu olcum [tekrar]          sıralı süre ölçümü; yerel (LLVM-MinGW) ile karşılaştırma
//!
//! Komut `research/cpp-lab` klasöründe çalıştırılır.

use praxbyte_cpplab::arac::{self, Arac, Hat, YETENEK};
use praxbyte_cpplab::kum::{self, Calisma, Durum, Etkilesim, Istek, Olay, Sinir, Sonuc, Yetenek};
use praxbyte_cpplab::{paket, sabit, tani};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::{mpsc, Arc, Mutex};
use std::time::{Duration, Instant};

const ARAC_YETENEGI: &str = "praxbyteCppWasiArac";
const KOSUCU_YETENEGI: &str = "praxbyteCppWasiKosucu";

struct Ortam {
    kok: PathBuf,
    kosucu: PathBuf,
    arac_y: Yetenek,
    kosucu_y: Yetenek,
    is_koku: PathBuf,
}

fn mutlak(p: &str) -> PathBuf {
    let p = std::fs::canonicalize(p).unwrap_or_else(|e| panic!("{p}: {e}"));
    PathBuf::from(p.to_string_lossy().trim_start_matches(r"\\?\"))
}

fn ortam() -> Ortam {
    let is_koku = std::env::temp_dir().join("PraxByte-Wasi");
    std::fs::create_dir_all(&is_koku).expect("iş kökü");
    Ortam {
        // LLVM kendi yolunu GetLongPathNameW ile çözer ve AppContainer `C:\Users` üstünü
        // listeleyemez (0053). Deneme paketi bu yüzden geçici sürücü harfinden açılır.
        kok: std::env::var("WASI_KOK")
            .map(PathBuf::from)
            .unwrap_or_else(|_| mutlak("arac/wasi-sdk-35-cekirdek")),
        kosucu: mutlak("arac/wasi-kosucu"),
        arac_y: Yetenek::tureti(ARAC_YETENEGI).expect("yetenek"),
        kosucu_y: Yetenek::tureti(KOSUCU_YETENEGI).expect("yetenek"),
        is_koku,
    }
}

struct Derleme {
    wasm: Option<PathBuf>,
    tani: String,
    derle: Duration,
    bagla: Duration,
    durum: Durum,
    bellek: usize,
}

fn egik(p: &Path) -> String {
    p.display().to_string().replace('\\', "/")
}

/// Kaynağı wasm32-wasip1 modülüne derler ve bağlar; iki ayrı yalıtılmış süreç.
fn derle(o: &Ortam, is: &Calisma, kaynak: &str, denetimli: bool) -> Result<Derleme, String> {
    let d = is.yol().join("d");
    std::fs::create_dir(&d).map_err(|e| e.to_string())?;
    std::fs::write(d.join("main.cpp"), kaynak).map_err(|e| e.to_string())?;
    let kok = egik(&o.kok);
    let mut a: Vec<String> = [
        "--no-default-config",
        "--driver-mode=g++",
        "--target=wasm32-wasip1",
        &format!("--sysroot={kok}/share/wasi-sysroot"),
        "-std=c++20",
        "-fwasm-exceptions",
        "-mllvm",
        "-wasm-use-legacy-eh=false",
        "-Wall",
        "-Wextra",
        "-pedantic-errors",
        "-fno-color-diagnostics",
        "-fno-caret-diagnostics",
        "-fdiagnostics-show-option",
        "-fintegrated-cc1",
        "-c",
    ]
    .iter()
    .map(|s| s.to_string())
    .collect();
    if denetimli {
        // Tanımsız davranış denetimi, ek kitaplık istemeyen tuzak (trap) kipinde.
        a.push("-fsanitize=undefined".into());
        a.push("-fsanitize-trap=undefined".into());
    }
    a.extend(["main.cpp", "-o", "main.o"].map(String::from));
    let ortam: Vec<(String, String)> = ["TMP", "TEMP"]
        .iter()
        .map(|k| (k.to_string(), d.display().to_string()))
        .collect();
    let sinir = Sinir::derleme();
    let iptal = AtomicBool::new(false);
    let kos = |exe: &Path, arg: &[String]| {
        kum::calistir(
            &Istek {
                exe,
                argumanlar: arg,
                cwd: &d,
                ortam: &ortam,
                girdi: b"",
                izinler: &[(d.as_path(), true)],
                yetenekler: &[&o.arac_y],
                yalitim: true,
                surec_siniri: 1,
                sinir: &sinir,
                izlenen: Some(&d),
                pid: None,
                lpac: true,
                etkilesim: None,
            },
            &iptal,
        )
        .map_err(|e| e.to_string())
    };
    let metin = |s: &Sonuc| {
        String::from_utf8_lossy(&s.stdout).into_owned() + &String::from_utf8_lossy(&s.stderr)
    };
    let c = kos(&o.kok.join(r"bin\clang.exe"), &a)?;
    let mut r = Derleme {
        wasm: None,
        tani: metin(&c),
        derle: c.sure,
        bagla: Duration::ZERO,
        durum: c.durum,
        bellek: c.tepe_bellek,
    };
    if c.durum != Durum::Bitti || c.cikis != 0 {
        return Ok(r);
    }
    let lib = format!("{kok}/share/wasi-sysroot/lib/wasm32-wasip1");
    let rt = format!("{kok}/lib/clang/23/lib/wasm32-unknown-wasip1");
    let b: Vec<String> = [
        "-m",
        "wasm32",
        "--strip-all",
        // Yığın belleğin başında: taşan yığın veriyi ezmez, tuzağa düşer.
        "--stack-first",
        "-z",
        "stack-size=1048576",
        &format!("-L{lib}/eh"),
        &format!("-L{lib}"),
        &format!("{lib}/crt1-command.o"),
        "main.o",
        "-lunwind",
        "-lc++",
        "-lc++abi",
        "-lc",
        &format!("{rt}/libclang_rt.builtins.a"),
        "-o",
        "main.wasm",
    ]
    .iter()
    .map(|s| s.to_string())
    .collect();
    let l = kos(&o.kok.join(r"bin\wasm-ld.exe"), &b)?;
    r.tani += &metin(&l);
    r.bagla = l.sure;
    r.durum = l.durum;
    r.bellek = r.bellek.max(l.tepe_bellek);
    let w = d.join("main.wasm");
    if l.durum == Durum::Bitti && l.cikis == 0 && w.is_file() {
        r.wasm = Some(w);
    }
    Ok(r)
}

fn kos(
    o: &Ortam,
    is: &Calisma,
    wasm: &Path,
    girdi: &[u8],
    sinir: &Sinir,
    etkilesim: Option<&Etkilesim>,
    iptal: &AtomicBool,
) -> Result<Sonuc, String> {
    let r = is.yol().join("r");
    let _ = std::fs::create_dir(&r);
    let m = r.join("main.wasm");
    if !m.exists() {
        std::fs::copy(wasm, &m).map_err(|e| e.to_string())?;
    }
    let arg = ["main.wasm", "--bellek", "64", "--olcum"].map(String::from);
    kum::calistir(
        &Istek {
            exe: &o.kosucu.join("wasi-kosucu.exe"),
            argumanlar: &arg,
            cwd: &r,
            ortam: &[],
            girdi,
            izinler: &[(r.as_path(), false)],
            yetenekler: &[&o.kosucu_y],
            yalitim: true,
            surec_siniri: 1,
            sinir,
            izlenen: Some(&r),
            pid: None,
            lpac: true,
            etkilesim,
        },
        iptal,
    )
    .map_err(|e| e.to_string())
}

/// Koşucunun `\u{1}PB-WASI` satırlarını program hata çıktısından ayırır.
fn ayir(hata: &[u8]) -> (String, String) {
    let m = String::from_utf8_lossy(hata).replace("\r\n", "\n");
    match m.find("\u{1}PB-WASI ") {
        Some(i) => (
            m[..i].to_string(),
            m[i..].replace("\u{1}PB-WASI ", "").trim().replace('\n', " | "),
        ),
        None => (m, String::new()),
    }
}

fn metin(v: &[u8]) -> String {
    String::from_utf8_lossy(v).replace("\r\n", "\n")
}

fn ms(d: Duration) -> f64 {
    d.as_secs_f64() * 1e3
}

fn uyarisiz(t: &str) -> bool {
    !t.contains("warning:") && !t.contains("error:")
}

fn yerel_arac() -> (Arac, Yetenek) {
    let p = praxbyte_cpplab::konum::paket_yolu().expect("yerel paket");
    (
        Arac::llvm(&p, "23.1.8").expect("yerel araç"),
        Yetenek::tureti(YETENEK).expect("yetenek"),
    )
}

fn yerel_hat<'a>(a: &'a Arac, y: &'a Yetenek) -> Hat<'a> {
    Hat {
        arac: a,
        yetenek: Some(y),
        yalitim: true,
        derleme_siniri: Sinir::derleme(),
        calistirma_siniri: Sinir::calistirma(),
        pid: None,
    }
}

/// İşleri sınırlı sayıda iş parçacığında yürütür. Her iş kendi AppContainer'ını kullanır.
fn kosut<T: Sync>(isler: &[T], f: impl Fn(&T) -> (bool, String) + Sync) -> (usize, usize) {
    let sira = AtomicUsize::new(0);
    let sonuc = Mutex::new(vec![None; isler.len()]);
    std::thread::scope(|s| {
        for _ in 0..6 {
            s.spawn(|| loop {
                let i = sira.fetch_add(1, Ordering::SeqCst);
                let Some(x) = isler.get(i) else { return };
                let r = f(x);
                sonuc.lock().unwrap()[i] = Some(r);
            });
        }
    });
    let v: Vec<(bool, String)> = sonuc.into_inner().unwrap().into_iter().flatten().collect();
    for (ok, s) in &v {
        println!("{} {s}", if *ok { "✓" } else { "✗" });
    }
    (v.iter().filter(|x| x.0).count(), v.len())
}

fn bitir(ad: &str, (g, n): (usize, usize)) -> i32 {
    println!("{ad}: {g}/{n} geçti");
    i32::from(g != n)
}

fn uyum() -> i32 {
    let o = ortam();
    let (a, y) = yerel_arac();
    let denetimli = std::env::args().any(|x| x == "--denetimli");
    let r = kosut(sabit::KUTUPHANE, |(ad, kaynak, girdi, beklenen)| {
        let is = Calisma::yeni(&o.is_koku).expect("iş");
        let iptal = AtomicBool::new(false);
        let d = match derle(&o, &is, kaynak, denetimli) {
            Ok(d) => d,
            Err(e) => return (false, format!("{ad}: {e}")),
        };
        let Some(w) = &d.wasm else {
            return (false, format!("{ad}: derlenmedi {}", d.tani.trim()));
        };
        let s = Sinir::calistirma();
        let r = match kos(&o, &is, w, girdi.as_bytes(), &s, None, &iptal) {
            Ok(r) => r,
            Err(e) => return (false, format!("{ad}: {e}")),
        };
        let (hata, _) = ayir(&r.stderr);
        let mut ok = r.durum == Durum::Bitti
            && r.cikis == 0
            && metin(&r.stdout) == *beklenen
            && hata.is_empty()
            && uyarisiz(&d.tani);
        let mut satir = format!("{ad:<22} çıkış {} çıktı eşit {ok}", r.cikis);
        if !ok {
            satir += &format!(" · {:?} {:?} {}", metin(&r.stdout), hata, d.tani.trim());
        }
        // Kötü girdilerde yerel derlemeyle aynı çıktı, hata metni ve çıkış kodu.
        let is2 = Calisma::yeni(&o.is_koku).expect("iş");
        let h = yerel_hat(&a, &y);
        let yd = arac::derle(&h, &is2, kaynak.as_bytes(), &iptal).expect("yerel derleme");
        let exe = yd.exe.expect("yerel exe");
        for g in ["", "x", "99999999999999999999 -99999999999999999999", "-5 -5 -5", "0 0 0", "Çiğdem 1 2\n"] {
            let k1 = kos(&o, &is, w, g.as_bytes(), &s, None, &iptal);
            let k2 = arac::calistir(&h, &is2, &exe, g.as_bytes(), &[], &iptal, None);
            let (Ok(k1), Ok(k2)) = (k1, k2) else {
                return (false, format!("{satir} · {g:?} çalıştırılamadı"));
            };
            let ayni = k1.durum == k2.durum
                && k1.cikis == k2.cikis
                && metin(&k1.stdout) == metin(&k2.stdout)
                && ayir(&k1.stderr).0 == metin(&k2.stderr);
            if !ayni {
                ok = false;
                satir += &format!(
                    " · FARK {g:?}: wasi {:?}/{} {:?} {:?} yerel {:?}/{} {:?}",
                    k1.durum, k1.cikis, metin(&k1.stdout), ayir(&k1.stderr), k2.durum, k2.cikis, metin(&k2.stdout)
                );
            }
        }
        (ok, satir)
    });
    let mut kod = bitir("kütüphane (beklenen çıktı + 6 girdide yerelle eşitlik)", r);
    let ek: Vec<&str> = vec!["cpp20", "istisna", "turler"];
    let r = kosut(&ek, |ad| {
        let kaynak = std::fs::read_to_string(format!("wasi/ornekler/{ad}.cpp")).expect("örnek");
        let iptal = AtomicBool::new(false);
        let is = Calisma::yeni(&o.is_koku).expect("iş");
        let d = derle(&o, &is, &kaynak, denetimli).expect("derleme");
        let Some(w) = &d.wasm else { return (false, format!("{ad}: {}", d.tani)) };
        let k1 = kos(&o, &is, w, b"", &Sinir::calistirma(), None, &iptal).expect("koşu");
        let is2 = Calisma::yeni(&o.is_koku).expect("iş");
        let h = yerel_hat(&a, &y);
        let yd = arac::derle(&h, &is2, kaynak.as_bytes(), &iptal).expect("yerel");
        let k2 = arac::calistir(&h, &is2, &yd.exe.expect("exe"), b"", &[], &iptal, None).expect("yerel koşu");
        let (m1, m2) = (metin(&k1.stdout), metin(&k2.stdout));
        if *ad == "turler" {
            return (
                k1.cikis == 0 && k2.cikis == 0,
                format!("turler wasi [{}] yerel [{}]", m1.trim().replace('\n', ", "), m2.trim().replace('\n', ", ")),
            );
        }
        (m1 == m2 && k1.cikis == 0 && !m1.is_empty(), format!("{ad}: yerelle aynı {} ({} bayt)", m1 == m2, m1.len()))
    });
    kod |= bitir("ek", r);
    kod
}

struct Beklenti {
    ad: &'static str,
    durum: Durum,
    cikis: Option<u32>,
    icerir: &'static str,
}

fn guvenlik() -> i32 {
    let o = ortam();
    let denetimli = std::env::args().any(|x| x == "--denetimli");
    let kaynak = std::fs::read_to_string("wasi/ornekler/hata.cpp").expect("örnek");
    let is = Calisma::yeni(&o.is_koku).expect("iş");
    let d = derle(&o, &is, &kaynak, denetimli).expect("derleme");
    let w = d.wasm.unwrap_or_else(|| panic!("{}", d.tani));
    let b = |ad, durum, cikis, icerir| Beklenti { ad, durum, cikis, icerir };
    let bitti = Durum::Bitti;
    let ub = |normal: &'static str| if denetimli { "tuzak durduruldu" } else { normal };
    let l = vec![
        b("bol", bitti, Some(201), ub("tuzak sifiraBolme")),
        b("dongu", Durum::CpuSiniri, None, ""),
        b("yigin", bitti, Some(201), "tuzak"),
        b("bellek", bitti, Some(0), "malloc reddedildi"),
        // Boş işaretçi: WebAssembly'de 0 adresi geçerlidir; denetimsiz derlemede sessiz geçer.
        b("bos", bitti, Some(if denetimli { 201 } else { 0 }), ub("bos isaretci yazildi 42")),
        b("uzak", bitti, Some(201), "tuzak"),
        b("cikti", Durum::CiktiSiniri, None, ""),
        b("dizi", bitti, Some(if denetimli { 201 } else { 0 }), ub("sessiz")),
        b("oku", bitti, Some(0), "red red red red red"),
        b("yaz", bitti, Some(0), "red"),
        b("ortam", bitti, Some(0), "bos"),
        b("saat", bitti, Some(0), "saat var"),
        b("cikis", bitti, Some(7), "cikiyor"),
        b("abort", bitti, Some(201), "tuzak durduruldu"),
    ];
    let r = kosut(&l, |b| {
        let is = Calisma::yeni(&o.is_koku).expect("iş");
        let iptal = AtomicBool::new(false);
        match kos(&o, &is, &w, b.ad.as_bytes(), &Sinir::calistirma(), None, &iptal) {
            Err(e) => (false, format!("{}: {e}", b.ad)),
            Ok(s) => {
                let (h, i) = ayir(&s.stderr);
                let hepsi = format!("{}{h}{i}", metin(&s.stdout));
                let ok = s.durum == b.durum && b.cikis.is_none_or(|c| c == s.cikis) && hepsi.contains(b.icerir);
                let kisa: String = hepsi.chars().take(110).collect::<String>().replace('\n', "⏎");
                (ok, format!("{:<7} {:?}/{} {:.0} ms tepe {:.1} MiB · {kisa}", b.ad, s.durum, s.cikis, ms(s.sure), s.tepe_bellek as f64 / 1048576.0))
            }
        }
    });
    let mut kod = bitir("çalışma sınırları", r);
    // Yasak yetenekler: derlenmemeli ya da çalışınca reddedilmeli.
    let y = vec!["yasak-surec", "yasak-thread", "yasak-windows", "yasak-soket", "yasak-ithal"];
    let r = kosut(&y, |ad| {
        let k = std::fs::read_to_string(format!("wasi/ornekler/{ad}.cpp")).expect("örnek");
        let is = Calisma::yeni(&o.is_koku).expect("iş");
        let d = derle(&o, &is, &k, false).expect("derleme");
        let ilk = d.tani.lines().find(|l| l.contains("error")).unwrap_or("").to_string();
        match d.wasm {
            None => (true, format!("{ad}: derlenmedi · {ilk}")),
            Some(w) => {
                let s = kos(&o, &is, &w, b"", &Sinir::calistirma(), None, &AtomicBool::new(false)).expect("koşu");
                let (h, i) = ayir(&s.stderr);
                let m = metin(&s.stdout);
                (s.cikis != 0 || m.trim() == "-1", format!("{ad}: çalıştı, çıkış {} çıktı {m:?} {h:?} {i}", s.cikis))
            }
        }
    });
    kod |= bitir("yasak yetenekler", r);
    // Derleme aşaması: paket ve iş klasörü dışını okuma, derleme bombası, Türkçe hata konumu.
    let gizli = std::env::temp_dir().join("praxbyte-wasi-gizli.txt");
    std::fs::write(&gizli, "\"GIZLI-DEGER\"").expect("gizli");
    let g = egik(&gizli);
    let t = vec![
        ("include", format!("#include \"{g}\"\nint main() {{}}\n")),
        ("embed", format!("const char v[] = {{\n#embed \"{g}\"\n}};\nint main() {{ return v[0]; }}\n")),
        ("has_include", format!("#if __has_include(\"{g}\")\n#error GORULDU\n#endif\nint main() {{}}\n")),
        ("sablon-bombasi", "template<int N> struct A { using t = typename A<N-1>::t; typename A<N-1>::t x[2]; }; template<> struct A<0> { using t = int; }; A<100000> a; int main() {}\n".to_string()),
        ("constexpr-bombasi", "constexpr long f() { long s = 0; for (long i = 0; i < 10000000000; ++i) s += i; return s; } constexpr long v = f(); int main() { return v != 0; }\n".to_string()),
        ("buyuk-dizi", "char v[1u << 31] = {1}; int main() { return v[5]; }\n".to_string()),
        ("turkce-konum", "int main() {\n    int çğü = 1; return yok;\n}\n".to_string()),
    ];
    let r = kosut(&t, |(ad, k)| {
        let is = Calisma::yeni(&o.is_koku).expect("iş");
        let d = derle(&o, &is, k, false).expect("derleme");
        let sizdi = d.tani.contains("GIZLI") || d.tani.contains("GORULDU");
        let mut ok = d.wasm.is_none() && !sizdi;
        let tl = tani::ayristir(&d.tani, k);
        if *ad == "has_include" {
            ok = !sizdi;
        }
        if *ad == "turkce-konum" {
            ok = tl.first().is_some_and(|t| t.satir == Some(2) && t.sutun == Some(25));
        }
        let ilk: String = d.tani.lines().next().unwrap_or("").chars().take(120).collect();
        (ok, format!("{ad:<17} {:?} derleme {:.0} ms bağlama {:.0} ms · tanı {} · {ilk}", d.durum, ms(d.derle), ms(d.bagla), tl.len()))
    });
    let _ = std::fs::remove_file(&gizli);
    kod |= bitir("derleme sınırları", r);
    kod
}

fn etkilesim() -> i32 {
    let o = ortam();
    let kaynak = "#include <iostream>\n#include <string>\nint main() { std::string s; int n = 0; std::cout << \"Ad? \"; while (std::getline(std::cin, s)) { ++n; std::cout << \"Selam \" << s << \"\\nAd? \"; } std::cout << \"bitti \" << n << std::endl; }\n";
    let is = Calisma::yeni(&o.is_koku).expect("iş");
    let d = derle(&o, &is, kaynak, false).expect("derleme");
    let w = d.wasm.unwrap_or_else(|| panic!("{}", d.tani));
    let mut g = 0;
    let mut n = 0;
    let mut ekle = |ok: bool, s: String| {
        n += 1;
        g += usize::from(ok);
        println!("{} {s}", if ok { "✓" } else { "✗" });
    };
    let baslat = |iptal: Arc<AtomicBool>| {
        let (gonder, al) = mpsc::channel();
        let (o_g, o_a) = mpsc::channel::<(Instant, Olay)>();
        let e = Etkilesim {
            girdi: Mutex::new(Some(al)),
            olay: Arc::new(move |x| {
                let _ = o_g.send((Instant::now(), x));
            }),
        };
        (gonder, o_a, e, iptal)
    };
    let bekle = |a: &mpsc::Receiver<(Instant, Olay)>, aranan: &str| -> Option<Duration> {
        let (t, mut m) = (Instant::now(), Vec::new());
        while t.elapsed() < Duration::from_secs(5) {
            if let Ok((z, Olay::Veri(_, v))) = a.recv_timeout(Duration::from_millis(100)) {
                m.extend(v);
                if String::from_utf8_lossy(&m).contains(aranan) {
                    return Some(z.duration_since(t));
                }
            }
        }
        None
    };
    let (gonder, al, e, iptal) = baslat(Arc::new(AtomicBool::new(false)));
    let is1 = Calisma::yeni(&o.is_koku).expect("iş");
    std::thread::scope(|s| {
        let h = s.spawn(|| kos(&o, &is1, &w, b"", &Sinir::etkilesimli(), Some(&e), &iptal));
        let ilk = bekle(&al, "Ad? ");
        ekle(ilk.is_some(), format!("satır sonu olmayan istem girdiden önce geldi: {ilk:?}"));
        let _ = gonder.send(Some("Çağrı Öz\n".into()));
        let y = bekle(&al, "Selam Çağrı Öz\n");
        ekle(y.is_some_and(|d| d < Duration::from_millis(100)), format!("Türkçe satır gidiş-dönüş {y:?}"));
        let _ = gonder.send(Some("a\nb\n".into()));
        let y = bekle(&al, "Selam b\n");
        ekle(y.is_some(), "tek parçada iki satır".into());
        let _ = gonder.send(None);
        let r = h.join().unwrap().expect("koşu");
        ekle(r.durum == Durum::Bitti && r.cikis == 0 && metin(&r.stdout).ends_with("bitti 3\n"), format!("dosya sonu (EOF): {:?}/{}", r.durum, r.cikis));
    });
    let (_g2, al, e, iptal) = baslat(Arc::new(AtomicBool::new(false)));
    let is2 = Calisma::yeni(&o.is_koku).expect("iş");
    std::thread::scope(|s| {
        let h = s.spawn(|| kos(&o, &is2, &w, b"", &Sinir::etkilesimli(), Some(&e), &iptal));
        bekle(&al, "Ad? ");
        iptal.store(true, Ordering::SeqCst);
        let r = h.join().unwrap().expect("koşu");
        ekle(r.durum == Durum::Iptal, format!("girdi beklerken durdurma {:.1} ms", r.durdurma.map(ms).unwrap_or(-1.0)));
    });
    let kisa = Sinir { sure: Duration::from_secs(1), ..Sinir::etkilesimli() };
    let (_g3, _al, e, iptal) = baslat(Arc::new(AtomicBool::new(false)));
    let is3 = Calisma::yeni(&o.is_koku).expect("iş");
    let r = kos(&o, &is3, &w, b"", &kisa, Some(&e), &iptal).expect("koşu");
    ekle(r.durum == Durum::ZamanAsimi, format!("duvar süresi sınırı {:.0} ms", ms(r.sure)));
    drop((is, is1, is2, is3));
    let kalan = std::fs::read_dir(&o.is_koku).map(|d| d.count()).unwrap_or(0);
    ekle(kalan == 0 && kum::profil_sayisi() == 0, format!("kalıntı klasör {kalan}, profil {}", kum::profil_sayisi()));
    println!("etkileşim: {g}/{n} geçti");
    i32::from(g != n)
}

fn olcum() -> i32 {
    let o = ortam();
    let tekrar: usize = std::env::args().nth(2).and_then(|x| x.parse().ok()).unwrap_or(7);
    let (a, y) = yerel_arac();
    let h = yerel_hat(&a, &y);
    let iptal = AtomicBool::new(false);
    let orta = |v: &mut Vec<f64>| {
        v.sort_by(f64::total_cmp);
        format!("ortanca {:.0} (en az {:.0}, en çok {:.0})", v[v.len() / 2], v[0], v[v.len() - 1])
    };
    for ad in ["merhaba-dunya", "stl-siralama", "proje-envanter"] {
        let (_, k, g, _) = sabit::KUTUPHANE.iter().find(|x| x.0 == ad).expect("örnek");
        let mut t: Vec<(&str, Vec<f64>)> = ["wasi derle", "wasi bağla", "wasi çalıştır", "yerel derle", "yerel bağla", "yerel çalıştır"].map(|s| (s, vec![])).into();
        let mut ek = String::new();
        for _ in 0..tekrar {
            let is = Calisma::yeni(&o.is_koku).expect("iş");
            let d = derle(&o, &is, k, false).expect("derleme");
            let w = d.wasm.as_ref().expect("wasm");
            let r = kos(&o, &is, w, g.as_bytes(), &Sinir::calistirma(), None, &iptal).expect("koşu");
            t[0].1.push(ms(d.derle));
            t[1].1.push(ms(d.bagla));
            t[2].1.push(ms(r.sure));
            let is2 = Calisma::yeni(&o.is_koku).expect("iş");
            let yd = arac::derle(&h, &is2, k.as_bytes(), &iptal).expect("yerel");
            let exe = yd.exe.expect("exe");
            let yr = arac::calistir(&h, &is2, &exe, g.as_bytes(), &[], &iptal, None).expect("yerel koşu");
            t[3].1.push(ms(yd.derle.sure));
            t[4].1.push(ms(yd.bagla.expect("bağlama").sure));
            t[5].1.push(ms(yr.sure));
            ek = format!(
                "wasm {} KiB, exe {} KiB, çalışma tepe belleği wasi {:.1} / yerel {:.1} MiB, derleme tepe wasi {:.0} MiB · {}",
                std::fs::metadata(w).map(|m| m.len() >> 10).unwrap_or(0),
                exe.len() >> 10,
                r.tepe_bellek as f64 / 1048576.0,
                yr.tepe_bellek as f64 / 1048576.0,
                d.bellek as f64 / 1048576.0,
                ayir(&r.stderr).1
            );
        }
        println!("{ad}: {ek}");
        for (s, v) in &mut t {
            let ilk = v[0];
            println!("  {s:<15} ilk {ilk:.0} ms · {}", orta(v));
        }
    }
    // Hesap yoğun iş: aynı kaynak, iki hedef.
    let k = "#include <iostream>\n#include <vector>\nint main() { std::vector<char> a(5000001, 1); long long s = 0; for (int i = 2; i <= 5000000; ++i) if (a[static_cast<std::size_t>(i)]) { s += i; for (long long j = 1LL * i * i; j <= 5000000; j += i) a[static_cast<std::size_t>(j)] = 0; } std::cout << s << '\\n'; }\n";
    let is = Calisma::yeni(&o.is_koku).expect("iş");
    let d = derle(&o, &is, k, false).expect("derleme");
    let r = kos(&o, &is, &d.wasm.expect("wasm"), b"", &Sinir::calistirma(), None, &iptal).expect("koşu");
    let is2 = Calisma::yeni(&o.is_koku).expect("iş");
    let yd = arac::derle(&h, &is2, k.as_bytes(), &iptal).expect("yerel");
    let yr = arac::calistir(&h, &is2, &yd.exe.expect("exe"), b"", &[], &iptal, None).expect("koşu");
    println!("asal toplamı (5 milyon, -O0): wasi {:.0} ms, yerel {:.0} ms, çıktı aynı {}", ms(r.sure), ms(yr.sure), metin(&r.stdout) == metin(&yr.stdout));
    let _ = paket::SURUM;
    0
}

fn hazirla() -> i32 {
    std::fs::create_dir_all("arac/wasi-kosucu").expect("klasör");
    std::fs::copy("wasi/kosucu/target/release/wasi-kosucu.exe", "arac/wasi-kosucu/wasi-kosucu.exe").expect("koşucu");
    let o = ortam();
    let r = o.arac_y.okuma_ver(&o.kok).and_then(|_| o.kosucu_y.okuma_ver(&o.kosucu));
    println!("{r:?}");
    i32::from(r.is_err())
}

fn main() {
    let k = match std::env::args().nth(1).unwrap_or_default().as_str() {
        "hazirla" => hazirla(),
        "uyum" => uyum(),
        "guvenlik" => guvenlik(),
        "etkilesim" => etkilesim(),
        "olcum" => olcum(),
        _ => {
            eprintln!("komut: hazirla | uyum [--denetimli] | guvenlik [--denetimli] | etkilesim | olcum [tekrar]");
            2
        }
    };
    std::process::exit(k);
}
