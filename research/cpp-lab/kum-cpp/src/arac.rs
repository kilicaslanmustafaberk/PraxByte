//! Araç zincirleri ve derle → bağla → çalıştır hattı.
//!
//! Her adım ayrı süreç ve ayrı AppContainer kimliğiyle çalışır:
//! 1. Derleme: `clang-23 -c` (cc1 süreç içinde, alt süreç yok) ya da `cl /c`.
//! 2. Bağlama: `ld.lld` doğrudan ya da `link.exe`. Böylece sürücünün alt süreç açmasına gerek kalmaz
//!    ve her iki adımda da alt süreç yasağı uygulanabilir.
//! 3. Çalıştırma: üretilen EXE yeni klasöre kopyalanır; araç zinciri yeteneği verilmez.
//!
//! Derleyiciye verilen seçenekler sabittir; kaynaktan ya da kullanıcıdan seçenek alınmaz.

use crate::kum::{self, Calisma, Durum, Istek, KumHata, Sinir, Sonuc, Yetenek};
use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;
use std::time::Duration;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Tur {
    Llvm,
    Msvc,
}

#[derive(Clone, Debug)]
pub struct Arac {
    pub tur: Tur,
    pub surum: String,
    pub derleyici: PathBuf,
    pub baglayici: PathBuf,
    /// Derleme adımının sabit seçenekleri (kaynak ve çıktı adı hariç).
    pub derleme: Vec<String>,
    /// Bağlama adımının sabit seçenekleri (`{obj}` ve `{exe}` yer tutucularıyla).
    pub baglama: Vec<String>,
    pub ortam: Vec<(String, String)>,
    /// Derleyicinin okuyacağı kök (LLVM paketi). MSVC'de None: Program Files zaten tüm
    /// uygulama paketlerine (ALL APPLICATION PACKAGES) okunur.
    pub kok: Option<PathBuf>,
}

/// LLVM-MinGW sabit derleme seçenekleri. -O0, C++20, UTF-8 kaynak ve yürütme karakter kümesi.
pub const LLVM_SECENEK: &[&str] = &[
    "--no-default-config",
    "--driver-mode=g++",
    "--target=x86_64-w64-mingw32",
    "-std=c++20",
    "-stdlib=libc++",
    "-Wall",
    "-Wextra",
    "-pedantic-errors",
    "-finput-charset=UTF-8",
    "-fexec-charset=UTF-8",
    "-fno-color-diagnostics",
    "-fno-caret-diagnostics",
    // Bu sürümde sürücü cc1 için alt süreç açıyor; alt süreç yasağı altında tek süreçte kalsın.
    "-fintegrated-cc1",
    "-c",
];

/// MSVC sabit seçenekleri (0052 ile aynı).
pub const MSVC_SECENEK: &[&str] = &[
    "/nologo",
    "/std:c++20",
    "/EHsc",
    "/W4",
    "/permissive-",
    "/utf-8",
    "/MT",
    "/diagnostics:column",
    "/c",
];

impl Arac {
    /// Paket kökünden LLVM-MinGW. Bağlama satırı sürücüden (`-###`) bir kez türetilir; ileride
    /// paket bildiriminde sabit tutulabilir.
    pub fn llvm(kok: &Path) -> Result<Arac, String> {
        let kok = std::fs::canonicalize(kok).map_err(|e| format!("paket kökü: {e}"))?;
        let kok = PathBuf::from(kok.to_string_lossy().trim_start_matches(r"\\?\"));
        let derleyici = kok.join(r"bin\clang-23.exe");
        let baglayici = kok.join(r"bin\ld.lld.exe");
        for p in [&derleyici, &baglayici] {
            if !p.is_file() {
                return Err(format!("eksik dosya: {}", p.display()));
            }
        }
        let surum = komut_cikti(&derleyici, &["--version"])?
            .lines()
            .next()
            .unwrap_or("")
            .to_string();
        let mut a: Vec<String> = LLVM_SECENEK
            .iter()
            .filter(|s| **s != "-c")
            .map(|s| s.to_string())
            .collect();
        a.retain(|s| !s.starts_with("-W") && !s.starts_with("-pedantic") && !s.starts_with("-f"));
        for s in [
            "-rtlib=compiler-rt",
            "-unwindlib=libunwind",
            "-fuse-ld=lld",
            "-static",
            "a.o",
            "-o",
            "a.exe",
            "-###",
        ] {
            a.push(s.into());
        }
        let refs: Vec<&str> = a.iter().map(String::as_str).collect();
        // Sürücü girdi dosyasının varlığını denetler; boş bir a.o geçici klasörde verilir.
        let gec = std::env::temp_dir().join(format!("praxbyte-llvm-satir-{}", std::process::id()));
        std::fs::create_dir_all(&gec).map_err(|e| e.to_string())?;
        std::fs::write(gec.join("a.o"), b"").map_err(|e| e.to_string())?;
        let t = komut_cikti_kl(&derleyici, &refs, Some(&gec));
        let _ = std::fs::remove_dir_all(&gec);
        let t = t?;
        let satir = t
            .lines()
            .find(|l| l.contains("ld.lld"))
            .ok_or("bağlama satırı bulunamadı")?;
        let mut parca = tirnak_coz(satir);
        if parca.is_empty() {
            return Err("bağlama satırı boş".into());
        }
        parca.remove(0); // ld.lld yolu; mutlak yol ayrıca kullanılır
        let baglama = parca
            .into_iter()
            .map(|s| match s.as_str() {
                "a.o" => "{obj}".to_string(),
                "a.exe" => "{exe}".to_string(),
                _ => s.replace('/', "\\"),
            })
            .collect();
        Ok(Arac {
            tur: Tur::Llvm,
            surum,
            derleyici,
            baglayici,
            derleme: LLVM_SECENEK.iter().map(|s| s.to_string()).collect(),
            baglama,
            ortam: vec![],
            kok: Some(kok),
        })
    }

    /// Kurulu MSVC (yalnız geliştirici karşılaştırması). vswhere ile bulunur.
    pub fn msvc() -> Result<Arac, String> {
        let pf = std::env::var("ProgramFiles(x86)").map_err(|_| "ProgramFiles(x86) yok")?;
        let vswhere = PathBuf::from(&pf).join(r"Microsoft Visual Studio\Installer\vswhere.exe");
        // vswhere kurulum kaydını ProgramData üzerinden bulur; bu yüzden ortamı temizlenmez.
        // Yalnız geliştirici bilgisayarında, sabit seçeneklerle, yalıtım dışında çağrılır.
        let o = std::process::Command::new(&vswhere)
            .args([
                "-latest",
                "-products",
                "*",
                "-requires",
                "Microsoft.VisualStudio.Component.VC.Tools.x86.x64",
                "-property",
                "installationPath",
            ])
            .output()
            .map_err(|e| format!("vswhere: {e}"))?;
        let vs = PathBuf::from(String::from_utf8_lossy(&o.stdout).trim());
        let ver = std::fs::read_to_string(
            vs.join(r"VC\Auxiliary\Build\Microsoft.VCToolsVersion.default.txt"),
        )
        .map_err(|e| format!("MSVC sürümü: {e}"))?;
        let ver = ver.trim();
        let vc = vs.join(r"VC\Tools\MSVC").join(ver);
        let sdk = PathBuf::from(&pf).join(r"Windows Kits\10");
        let mut kits: Vec<String> = std::fs::read_dir(sdk.join("Include"))
            .map_err(|e| format!("SDK: {e}"))?
            .flatten()
            .map(|e| e.file_name().to_string_lossy().into_owned())
            .filter(|n| {
                n.starts_with("10.")
                    && sdk
                        .join(r"Lib")
                        .join(n)
                        .join(r"um\x64\kernel32.lib")
                        .is_file()
            })
            .collect();
        kits.sort_by_key(|n| {
            n.split('.')
                .map(|x| x.parse::<u32>().unwrap_or(0))
                .collect::<Vec<_>>()
        });
        let kit = kits.pop().ok_or("Windows SDK bulunamadı")?;
        let inc = |s: &str| sdk.join("Include").join(&kit).join(s).display().to_string();
        let lib = |s: &str| sdk.join("Lib").join(&kit).join(s).display().to_string();
        let ortam = vec![
            (
                "INCLUDE".into(),
                format!(
                    "{};{};{};{}",
                    vc.join("include").display(),
                    inc("ucrt"),
                    inc("shared"),
                    inc("um")
                ),
            ),
            (
                "LIB".into(),
                format!(
                    "{};{};{}",
                    vc.join(r"lib\x64").display(),
                    lib(r"ucrt\x64"),
                    lib(r"um\x64")
                ),
            ),
            ("VSLANG".into(), "1033".into()),
        ];
        Ok(Arac {
            tur: Tur::Msvc,
            surum: format!("MSVC {ver} / SDK {kit}"),
            derleyici: vc.join(r"bin\Hostx64\x64\cl.exe"),
            baglayici: vc.join(r"bin\Hostx64\x64\link.exe"),
            derleme: MSVC_SECENEK.iter().map(|s| s.to_string()).collect(),
            baglama: ["/nologo", "/SUBSYSTEM:CONSOLE", "/OUT:{exe}", "{obj}"]
                .iter()
                .map(|s| s.to_string())
                .collect(),
            ortam,
            kok: None,
        })
    }
}

fn komut_cikti(exe: &Path, args: &[&str]) -> Result<String, String> {
    komut_cikti_kl(exe, args, None)
}

fn komut_cikti_kl(exe: &Path, args: &[&str], cwd: Option<&Path>) -> Result<String, String> {
    let mut c = std::process::Command::new(exe);
    if let Some(d) = cwd {
        c.current_dir(d);
    }
    let o = c
        .args(args)
        .env_clear()
        .env(
            "SystemRoot",
            std::env::var("SystemRoot").unwrap_or_default(),
        )
        .output()
        .map_err(|e| format!("{}: {e}", exe.display()))?;
    Ok(String::from_utf8_lossy(&o.stdout).into_owned() + &String::from_utf8_lossy(&o.stderr))
}

/// `"a" "b c"` biçimindeki satırı parçalara ayırır (clang -### çıktısı).
fn tirnak_coz(s: &str) -> Vec<String> {
    let mut v = Vec::new();
    let mut cur = String::new();
    let mut ic = false;
    let mut kacis = false;
    for ch in s.chars() {
        if kacis {
            cur.push(ch);
            kacis = false;
        } else if ch == '\\' && ic {
            kacis = true;
        } else if ch == '"' {
            if ic {
                v.push(std::mem::take(&mut cur));
            }
            ic = !ic;
        } else if ic {
            cur.push(ch);
        }
    }
    v
}

/// Hat seçenekleri.
pub struct Hat<'a> {
    pub arac: &'a Arac,
    /// LLVM araç zinciri okuma yeteneği (LLVM için zorunlu; MSVC için None).
    pub yetenek: Option<&'a Yetenek>,
    pub yalitim: bool,
    pub derleme_siniri: Sinir,
    pub calistirma_siniri: Sinir,
    /// Derleyici ya da bağlayıcı başlayınca süreç kimliği (sınama için).
    pub pid: Option<&'a std::sync::atomic::AtomicU32>,
}

#[derive(Debug)]
pub struct Derleme {
    pub derle: Sonuc,
    pub bagla: Option<Sonuc>,
    /// Derleyici ve bağlayıcı tanıları (stdout + stderr).
    pub tani: String,
    /// Başarılıysa üretilen EXE'nin içeriği.
    pub exe: Option<Vec<u8>>,
}

impl Derleme {
    pub fn basarili(&self) -> bool {
        self.exe.is_some()
    }
}

const EXE_SINIRI: u64 = 64 << 20;

/// Kaynağı yalıtılmış iki adımda derler ve bağlar. `is` işe özel köktür.
pub fn derle(h: &Hat, is: &Calisma, kaynak: &[u8], iptal: &AtomicBool) -> Result<Derleme, KumHata> {
    if h.arac.tur == Tur::Llvm && h.yalitim && h.yetenek.is_none() {
        return Err(KumHata::Yalitim("araç zinciri yeteneği yok".into()));
    }
    let d = is.yol().join("d");
    std::fs::create_dir(&d).map_err(|e| KumHata::Sistem(e.to_string()))?;
    std::fs::write(d.join("main.cpp"), kaynak).map_err(|e| KumHata::Sistem(e.to_string()))?;
    let (obj, exe) = match h.arac.tur {
        Tur::Llvm => ("main.o", "main.exe"),
        Tur::Msvc => ("main.obj", "main.exe"),
    };
    let mut ortam = h.arac.ortam.clone();
    for k in ["TMP", "TEMP"] {
        ortam.push((k.into(), d.display().to_string()));
    }
    let mut args = h.arac.derleme.clone();
    // Yalnız araştırma tanılaması: KUM_TANI=1 iken sürücü ayrıntısı (-v) eklenir.
    if std::env::var_os("KUM_TANI").is_some() && h.arac.tur == Tur::Llvm {
        args.push("-v".into());
    }
    match h.arac.tur {
        Tur::Llvm => args.extend(["main.cpp".into(), "-o".into(), obj.into()]),
        Tur::Msvc => args.extend(["main.cpp".into(), format!("/Fo:{obj}")]),
    }
    let izin = [(d.as_path(), true)];
    let yet: Vec<&Yetenek> = h.yetenek.into_iter().collect();
    macro_rules! istek {
        ($exe:expr, $args:expr) => {
            Istek {
                exe: $exe,
                argumanlar: $args,
                cwd: &d,
                ortam: &ortam,
                girdi: b"",
                izinler: &izin,
                yetenekler: &yet,
                yalitim: h.yalitim,
                surec_siniri: 1,
                sinir: &h.derleme_siniri,
                izlenen: Some(&d),
                pid: h.pid,
            }
        };
    }
    let derle = kum::calistir(&istek!(&h.arac.derleyici, &args), iptal)?;
    let mut tani = String::from_utf8_lossy(&derle.stdout).into_owned()
        + &String::from_utf8_lossy(&derle.stderr);
    if derle.durum != Durum::Bitti || derle.cikis != 0 || !d.join(obj).is_file() {
        return Ok(Derleme {
            derle,
            bagla: None,
            tani,
            exe: None,
        });
    }
    let bargs: Vec<String> = h
        .arac
        .baglama
        .iter()
        .map(|s| s.replace("{obj}", obj).replace("{exe}", exe))
        .collect();
    let bagla = kum::calistir(&istek!(&h.arac.baglayici, &bargs), iptal)?;
    tani += &String::from_utf8_lossy(&bagla.stdout);
    tani += &String::from_utf8_lossy(&bagla.stderr);
    let mut cikti = None;
    if bagla.durum == Durum::Bitti && bagla.cikis == 0 {
        // Yalnız normal dosya, yönlendirme değil, boyut sınırlı; tanıtıcı üzerinden okunur.
        let p = d.join(exe);
        let md = p
            .symlink_metadata()
            .map_err(|e| KumHata::Sistem(e.to_string()))?;
        if kum::yonlendirme(&md) || !md.is_file() || md.len() > EXE_SINIRI {
            return Err(KumHata::Istek("çıktı dosyası beklenen türde değil".into()));
        }
        cikti = Some(std::fs::read(&p).map_err(|e| KumHata::Sistem(e.to_string()))?);
    }
    Ok(Derleme {
        derle,
        bagla: Some(bagla),
        tani,
        exe: cikti,
    })
}

/// EXE'yi işin `r\bin` klasörüne kopyalayıp `r\w` çalışma klasöründe yalıtılmış çalıştırır.
/// Araç zinciri yeteneği verilmez. Çalışma klasörü yazılabilir (dosya derslerinde gerekir).
pub fn calistir(
    h: &Hat,
    is: &Calisma,
    exe: &[u8],
    girdi: &[u8],
    args: &[String],
    iptal: &AtomicBool,
    pid: Option<&std::sync::atomic::AtomicU32>,
) -> Result<Sonuc, KumHata> {
    let r = is.yol().join("r");
    let bin = r.join("bin");
    let w = r.join("w");
    for p in [&r, &bin, &w] {
        if !p.exists() {
            std::fs::create_dir(p).map_err(|e| KumHata::Sistem(e.to_string()))?;
        }
    }
    let prog = bin.join("program.exe");
    if !prog.exists() {
        std::fs::write(&prog, exe).map_err(|e| KumHata::Sistem(e.to_string()))?;
        let mut p = std::fs::metadata(&prog)
            .map_err(|e| KumHata::Sistem(e.to_string()))?
            .permissions();
        p.set_readonly(true);
        std::fs::set_permissions(&prog, p).map_err(|e| KumHata::Sistem(e.to_string()))?;
    }
    let ortam = vec![
        ("TMP".to_string(), w.display().to_string()),
        ("TEMP".to_string(), w.display().to_string()),
    ];
    let izin = [(bin.as_path(), false), (w.as_path(), true)];
    kum::calistir(
        &Istek {
            exe: &prog,
            argumanlar: args,
            cwd: &w,
            ortam: &ortam,
            girdi,
            izinler: &izin,
            yetenekler: &[],
            yalitim: h.yalitim,
            surec_siniri: 1,
            sinir: &h.calistirma_siniri,
            izlenen: Some(&w),
            pid,
        },
        iptal,
    )
}

/// Tanıdan ilk hata konumu: (satır, sütun, metin). LLVM: `main.cpp:4:18: error: ...`,
/// MSVC: `main.cpp(4,18): error C2065: ...`. Sütun derleyicinin verdiği değerdir (LLVM'de bayt).
pub fn ilk_hata(tani: &str) -> Option<(u32, u32, String)> {
    for l in tani.lines() {
        if let Some(r) = l.strip_prefix("main.cpp:") {
            let mut it = r.splitn(3, ':');
            let (a, b, c) = (it.next()?, it.next()?, it.next()?);
            if c.trim_start().starts_with("error") {
                return Some((a.parse().ok()?, b.parse().ok()?, c.trim().to_string()));
            }
        }
        if let Some(r) = l.strip_prefix("main.cpp(") {
            let (konum, kalan) = r.split_once("):")?;
            if kalan.trim_start().starts_with("error") {
                let (a, b) = konum.split_once(',')?;
                return Some((a.parse().ok()?, b.parse().ok()?, kalan.trim().to_string()));
            }
        }
    }
    None
}

pub fn ms(d: Duration) -> f64 {
    d.as_secs_f64() * 1000.0
}
