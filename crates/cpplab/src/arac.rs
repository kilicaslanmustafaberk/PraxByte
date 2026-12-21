//! LLVM-MinGW araç zinciri ve derle → bağla → çalıştır hattı (0.7.3A).
//!
//! Her adım ayrı süreç ve ayrı AppContainer kimliğiyle çalışır:
//! 1. Derleme: `clang-23 -c` (cc1 süreç içinde, alt süreç yok).
//! 2. Bağlama: `ld.lld` doğrudan. Böylece sürücünün alt süreç açmasına gerek kalmaz ve her iki
//!    adımda da alt süreç yasağı uygulanabilir.
//! 3. Çalıştırma: üretilen EXE yeni klasöre salt okunur kopyalanır; araç zinciri yeteneği
//!    verilmez.
//!
//! Araştırma prototipinden farkı: bağlama satırı sürücüden (`clang -###`) yalıtımsız
//! türetilmez; sabit şablondan paket köküne göre kurulur. Sürüm paket bildiriminden okunur.
//! Böylece ürün paket içindeki hiçbir dosyayı yalıtım dışında çalıştırmaz. Derleyiciye verilen
//! seçenekler sabittir; kaynaktan ya da kullanıcıdan seçenek alınmaz. MSVC karşılaştırması
//! yalnız araştırma prototipinde kalır.

use crate::kum::{self, Calisma, Durum, Istek, KumHata, Sinir, Sonuc, Yetenek};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU32};

/// Derleme ve bağlama süreçleri kısıtlı AppContainer (LPAC) olarak çalışır mı.
pub const LPAC_DERLEME: bool = true;
/// Öğrenci programı kısıtlı AppContainer (LPAC) olarak çalışır mı.
pub const LPAC_CALISTIRMA: bool = true;

/// Derleyici süreci bu adlandırılmış yeteneği taşır; paket klasörü yalnız bu yeteneğe okunur.
pub const YETENEK: &str = "praxbyteCppAracZinciri";

/// LLVM-MinGW sabit derleme seçenekleri. -O0, C++20, UTF-8 kaynak ve yürütme karakter kümesi.
pub const DERLEME_SECENEK: &[&str] = &[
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
    // Uyarı adı tanıda görünsün ([-Wsign-compare]); Türkçe açıklama tablosu bu anahtarı kullanır.
    "-fdiagnostics-show-option",
    // Bu sürümde sürücü cc1 için alt süreç açıyor; alt süreç yasağı altında tek süreçte kalsın.
    "-fintegrated-cc1",
    "-c",
];

/// Sabit bağlama satırı. `{kok}` paket kökü, `{obj}` ve `{exe}` iş klasöründeki dosyalardır.
/// Kaynak: `clang --driver-mode=g++ --target=x86_64-w64-mingw32 -stdlib=libc++
/// -rtlib=compiler-rt -unwindlib=libunwind -fuse-ld=lld -static a.o -o a.exe -###`
/// çıktısı (LLVM-MinGW 20261215, 20.12.2026). Paket sürümü değişirse yeniden üretilmelidir.
pub const BAGLAMA_SABLON: &[&str] = &[
    "-m",
    "i386pep",
    "-Bstatic",
    "-o",
    "{exe}",
    r"{kok}\x86_64-w64-mingw32\lib\crt2.o",
    r"{kok}\x86_64-w64-mingw32\lib\crtbegin.o",
    r"-L{kok}\x86_64-w64-mingw32\lib",
    r"-L{kok}\x86_64-w64-mingw32\mingw\lib",
    r"-L{kok}\lib",
    r"-L{kok}\lib\clang\23\lib\windows",
    "{obj}",
    "-lc++",
    "--start-group",
    "-lmingw32",
    r"{kok}\lib\clang\23\lib\windows\libclang_rt.builtins-x86_64.a",
    "-l:libunwind.a",
    "-lmoldname",
    "-lmingwex",
    "-lmsvcrt",
    "-ladvapi32",
    "-lshell32",
    "-luser32",
    "-lkernel32",
    "--end-group",
    r"{kok}\x86_64-w64-mingw32\lib\crtend.o",
];

#[derive(Clone, Debug)]
pub struct Arac {
    /// Paket bildirimindeki LLVM sürümü (ör. 23.1.8).
    pub surum: String,
    pub kok: PathBuf,
    pub derleyici: PathBuf,
    pub baglayici: PathBuf,
}

impl Arac {
    /// Doğrulanmış paket kökünden araç zinciri. Hiçbir dosya çalıştırılmaz.
    pub fn llvm(kok: &Path, surum: &str) -> Result<Arac, String> {
        let kok = std::fs::canonicalize(kok).map_err(|e| format!("paket kökü: {e}"))?;
        let kok = PathBuf::from(kok.to_string_lossy().trim_start_matches(r"\\?\"));
        let derleyici = kok.join(r"bin\clang-23.exe");
        let baglayici = kok.join(r"bin\ld.lld.exe");
        for p in [&derleyici, &baglayici] {
            if !p.is_file() {
                return Err(format!("eksik dosya: {}", p.display()));
            }
        }
        Ok(Arac {
            surum: surum.into(),
            kok,
            derleyici,
            baglayici,
        })
    }

    fn baglama(&self, obj: &str, exe: &str) -> Vec<String> {
        let kok = self.kok.display().to_string();
        BAGLAMA_SABLON
            .iter()
            .map(|s| {
                s.replace("{kok}", &kok)
                    .replace("{obj}", obj)
                    .replace("{exe}", exe)
            })
            .collect()
    }
}

/// Hat seçenekleri.
pub struct Hat<'a> {
    pub arac: &'a Arac,
    /// Araç zinciri okuma yeteneği. Yalıtımlı derlemede zorunludur; yoksa derleme başlamaz.
    pub yetenek: Option<&'a Yetenek>,
    /// Yalnız `kontrol-kosusu` özelliğiyle false olabilir (kum.rs).
    pub yalitim: bool,
    pub derleme_siniri: Sinir,
    pub calistirma_siniri: Sinir,
    /// Derleyici ya da bağlayıcı başlayınca süreç kimliği (sınama için).
    pub pid: Option<&'a AtomicU32>,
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
    if h.yalitim && h.yetenek.is_none() {
        return Err(KumHata::Yalitim("araç zinciri yeteneği yok".into()));
    }
    let d = is.yol().join("d");
    std::fs::create_dir(&d).map_err(|e| KumHata::Sistem(e.to_string()))?;
    std::fs::write(d.join("main.cpp"), kaynak).map_err(|e| KumHata::Sistem(e.to_string()))?;
    let (obj, exe) = ("main.o", "main.exe");
    let mut ortam = Vec::new();
    for k in ["TMP", "TEMP"] {
        ortam.push((k.to_string(), d.display().to_string()));
    }
    let mut args: Vec<String> = DERLEME_SECENEK.iter().map(|s| s.to_string()).collect();
    args.extend(["main.cpp".into(), "-o".into(), obj.into()]);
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
                lpac: LPAC_DERLEME,
                etkilesim: None,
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
    let bargs = h.arac.baglama(obj, exe);
    let bagla = kum::calistir(&istek!(&h.arac.baglayici, &bargs), iptal)?;
    tani += &String::from_utf8_lossy(&bagla.stdout);
    tani += &String::from_utf8_lossy(&bagla.stderr);
    let mut cikti = None;
    if bagla.durum == Durum::Bitti && bagla.cikis == 0 {
        // Yalnız normal dosya, yönlendirme değil, boyut sınırlı.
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

/// 0.7.3E: Çalıştırılan program hiçbir klasöre yazamaz; çalışma klasörü yalnız okunur.
/// Windows'ta yönetici yetkisi ve sistem geneli ayar gerektirmeyen, belgelenmiş bir kesin
/// disk kotası yoktur (NTFS kotası birim geneli ve yönetici işidir, iş nesnesinin G/Ç
/// sınırları yalnız bildirim üretir). Yazma izni verilmeyerek çalıştırma aşamasının disk
/// tüketimi sıfırda tutulur. Dosya dersleri açılırken bu karar kota tasarımıyla birlikte
/// yeniden ele alınmalıdır; o zamana kadar gözetim (izlenen klasör) ikinci savunmadır.
pub const CALISMA_YAZILABILIR: bool = false;

/// EXE'yi işin `r\bin` klasörüne kopyalayıp `r\w` çalışma klasöründe yalıtılmış çalıştırır.
/// Araç zinciri yeteneği verilmez. Çalışma klasörünün yazılabilirliği
/// [`CALISMA_YAZILABILIR`] ile belirlenir.
pub fn calistir(
    h: &Hat,
    is: &Calisma,
    exe: &[u8],
    girdi: &[u8],
    args: &[String],
    iptal: &AtomicBool,
    pid: Option<&AtomicU32>,
) -> Result<Sonuc, KumHata> {
    calistir_ic(h, is, exe, girdi, args, iptal, pid, &h.calistirma_siniri, None)
}

/// 0.7.3F prototipi: aynı yalıtımla, çalışırken girdi alan ve çıktıyı canlı ileten çalıştırma.
/// Yalnız güvenilir sabit örnekler içindir; sınırlar çağıranın verdiği `sinir` ile uygulanır
/// (öneri: [`kum::Sinir::etkilesimli`]).
#[allow(clippy::too_many_arguments)]
pub fn calistir_etkilesimli(
    h: &Hat,
    is: &Calisma,
    exe: &[u8],
    args: &[String],
    sinir: &kum::Sinir,
    etkilesim: &kum::Etkilesim,
    iptal: &AtomicBool,
    pid: Option<&AtomicU32>,
) -> Result<Sonuc, KumHata> {
    calistir_ic(h, is, exe, b"", args, iptal, pid, sinir, Some(etkilesim))
}

#[allow(clippy::too_many_arguments)]
fn calistir_ic(
    h: &Hat,
    is: &Calisma,
    exe: &[u8],
    girdi: &[u8],
    args: &[String],
    iptal: &AtomicBool,
    pid: Option<&AtomicU32>,
    sinir: &kum::Sinir,
    etkilesim: Option<&kum::Etkilesim>,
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
    let izin = [(bin.as_path(), false), (w.as_path(), CALISMA_YAZILABILIR)];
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
            sinir,
            izlenen: Some(&w),
            pid,
            lpac: LPAC_CALISTIRMA,
            etkilesim,
        },
        iptal,
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn baglama_satiri_paket_kokune_gore_kurulur() {
        let a = Arac {
            surum: "23.1.8".into(),
            kok: PathBuf::from(r"C:\Program Files\PraxByte\Paketler\p"),
            derleyici: PathBuf::new(),
            baglayici: PathBuf::new(),
        };
        let b = a.baglama("main.o", "main.exe");
        assert_eq!(b.len(), BAGLAMA_SABLON.len());
        assert!(b.contains(&"main.o".to_string()));
        assert_eq!(b[4], "main.exe");
        assert_eq!(
            b[5],
            r"C:\Program Files\PraxByte\Paketler\p\x86_64-w64-mingw32\lib\crt2.o"
        );
        assert!(b.iter().all(|s| !s.contains('{')));
    }

    #[test]
    fn derleme_secenekleri_alt_surec_acmaz_ve_tek_adimdir() {
        assert!(DERLEME_SECENEK.contains(&"-fintegrated-cc1"));
        assert!(DERLEME_SECENEK.contains(&"-c"));
        assert!(DERLEME_SECENEK.contains(&"-pedantic-errors"));
    }
}
