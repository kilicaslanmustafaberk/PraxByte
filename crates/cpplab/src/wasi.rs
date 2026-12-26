//! Öğrenci kodunun hibrit hattı (0.7.10B): C++ → WebAssembly → koşucu.
//!
//! Üç adımın her biri ayrı süreç, ayrı AppContainer kimliği ve ayrı iş nesnesiyle çalışır
//! ([`crate::kum`]); alt süreç açılamaz.
//! 1. Derleme: WASI SDK `clang` (`wasm32-wasip1`).
//! 2. Bağlama: `wasm-ld` doğrudan.
//! 3. Çalıştırma: `praxbyte-wasi-kosucu`, modülü Wasmtime ile çalıştırır. Konuk program Windows
//!    işlevi çağıramaz; yalnız standart akışlar, saat, rastgele sayı, çıkış ve bellekte duran
//!    geçici bir dosya alanı vardır.
//!
//! Derleyici ile çalışan program ayrı güvenlik sınırlarıdır: koşucu süreci derleyicinin
//! yeteneğini taşımaz ve derleyici paketini okuyamaz. Yerel Windows EXE'si üretilmez; bu hattın
//! yerel derleyiciye (`arac`) geri dönüşü yoktur.
//!
//! Tanımsız davranış denetimi her derlemede açıktır. WebAssembly'de 0 adresi geçerli bellektir;
//! denetim olmasa boş işaretçiye yazma sessizce geçerdi (0067).

use crate::kum::{self, Calisma, Durum, Etkilesim, Istek, KumHata, Olay, Sinir, Sonuc, Yetenek};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU32};
use std::sync::Arc;

/// Derleyici ve bağlayıcı bu yeteneği taşır; paketin tamamı yalnız bu yeteneğe okunur.
pub const YETENEK_ARAC: &str = "praxbyteCppWasiArac";
/// Koşucu süreci yalnız bunu taşır; paketin `kosucu` klasöründen başka yeri okuyamaz.
pub const YETENEK_KOSUCU: &str = "praxbyteCppWasiKosucu";

/// Sabit derleme seçenekleri; `{kok}` paket köküdür. Kaynaktan ya da kullanıcıdan seçenek
/// alınmaz. `tools/egitim/cpp-dogrula.mjs` bu listeyi buradan okur, düzeni değişmemelidir.
pub const DERLEME: &[&str] = &[
    "--no-default-config",
    "--driver-mode=g++",
    "--target=wasm32-wasip1",
    "--sysroot={kok}/share/wasi-sysroot",
    "-std=c++20",
    "-fwasm-exceptions",
    "-mllvm",
    "-wasm-use-legacy-eh=false",
    "-Wall",
    "-Wextra",
    "-pedantic-errors",
    "-finput-charset=UTF-8",
    "-fexec-charset=UTF-8",
    "-fno-color-diagnostics",
    "-fno-caret-diagnostics",
    "-fdiagnostics-show-option",
    "-fintegrated-cc1",
    "-fsanitize=undefined",
    "-fsanitize-minimal-runtime",
    "-fno-sanitize-recover=undefined",
    "-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_DEBUG",
    "-gline-tables-only",
    "-c",
];

/// C programının derleme seçenekleri (0.9.7). Aynı clang bu kez C derleyicisi olarak, C17
/// standardıyla çalışır: `class`, `cout` gibi C++ yazımları hatadır. Dosya adı `main.cpp` kalır,
/// çünkü tanı ayrıştırıcısı ile koşucunun satır bilgisi bu adı arar; dili belirleyen `-x c`'dir.
/// `tools/egitim/c-dogrula.mjs` bu listeyi buradan okur, düzeni değişmemelidir.
pub const DERLEME_C: &[&str] = &[
    "--no-default-config",
    "--target=wasm32-wasip1",
    "--sysroot={kok}/share/wasi-sysroot",
    "-x",
    "c",
    "-std=c17",
    "-Wall",
    "-Wextra",
    "-pedantic-errors",
    "-finput-charset=UTF-8",
    "-fexec-charset=UTF-8",
    "-fno-color-diagnostics",
    "-fno-caret-diagnostics",
    "-fdiagnostics-show-option",
    "-fintegrated-cc1",
    "-fsanitize=undefined",
    "-fsanitize-minimal-runtime",
    "-fno-sanitize-recover=undefined",
    "-gline-tables-only",
    "-c",
];

/// Öğrenci kaynağının dili.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Dil {
    Cpp,
    C,
}

/// Sabit bağlama satırı. `-lc-printscan-long-double` olmadan `long double` yazdırmak programı
/// durdurur (0.7.10A müfredat taramasında bulundu). `{izinli}` içe aktarılmasına izin verilen denetim işlevlerinin listesidir;
/// başka tanımsız ad bağlama hatası verir.
pub const BAGLAMA: &[&str] = &[
    "-m",
    "wasm32",
    "--stack-first",
    "-z",
    "stack-size=1048576",
    "--export=__stack_pointer",
    "--allow-undefined-file={izinli}",
    "-L{kok}/share/wasi-sysroot/lib/wasm32-wasip1/eh",
    "-L{kok}/share/wasi-sysroot/lib/wasm32-wasip1",
    "{kok}/share/wasi-sysroot/lib/wasm32-wasip1/crt1-command.o",
    "{obj}",
    "-lunwind",
    "-lc++",
    "-lc++abi",
    "-lc-printscan-long-double",
    "-lc",
    "{kok}/lib/clang/23/lib/wasm32-unknown-wasip1/libclang_rt.builtins.a",
    "-o",
    "{wasm}",
];

/// Koşucunun karşıladığı denetim işlevleri (compiler-rt `ubsan_minimal`). Yetki vermezler:
/// çağrılınca program durur ve nedeni bildirilir.
pub const DENETIM: &[&str] = &[
    "__ubsan_handle_type_mismatch_minimal_abort",
    "__ubsan_handle_alignment_assumption_minimal_abort",
    "__ubsan_handle_add_overflow_minimal_abort",
    "__ubsan_handle_sub_overflow_minimal_abort",
    "__ubsan_handle_mul_overflow_minimal_abort",
    "__ubsan_handle_negate_overflow_minimal_abort",
    "__ubsan_handle_divrem_overflow_minimal_abort",
    "__ubsan_handle_shift_out_of_bounds_minimal_abort",
    "__ubsan_handle_out_of_bounds_minimal_abort",
    "__ubsan_handle_local_out_of_bounds_minimal_abort",
    "__ubsan_handle_vla_bound_not_positive_minimal_abort",
    "__ubsan_handle_float_cast_overflow_minimal_abort",
    "__ubsan_handle_load_invalid_value_minimal_abort",
    "__ubsan_handle_invalid_builtin_minimal_abort",
    "__ubsan_handle_function_type_mismatch_minimal_abort",
    "__ubsan_handle_nonnull_arg_minimal_abort",
    "__ubsan_handle_nonnull_return_minimal_abort",
    "__ubsan_handle_pointer_overflow_minimal_abort",
    "__ubsan_handle_builtin_unreachable_minimal",
    "__ubsan_handle_missing_return_minimal",
];

/// Konuk programın kullanabileceği en çok bellek (MiB). Süreç sınırı bundan ayrı uygulanır.
pub const KONUK_BELLEK_MIB: u32 = 64;
/// Modülü makine koduna çevirme payı: yaklaşık 0,5–0,8 sn CPU ölçüldü (0076).
const CEVIRI_PAYI: std::time::Duration = std::time::Duration::from_secs(1);

/// Koşucunun sınırı: programın kendi sınırı ile modülü makine koduna çevirme payı.
pub fn calistirma_siniri(program: &Sinir) -> Sinir {
    Sinir {
        sure: program.sure + CEVIRI_PAYI,
        cpu: program.cpu + CEVIRI_PAYI,
        ..program.clone()
    }
}
const WASM_SINIRI: u64 = 64 << 20;

#[derive(Clone, Debug)]
pub struct WasiArac {
    pub kok: PathBuf,
    pub derleyici: PathBuf,
    pub baglayici: PathBuf,
    pub kosucu: PathBuf,
}

impl WasiArac {
    /// Doğrulanmış paket kökünden araç zinciri. Hiçbir dosya çalıştırılmaz.
    pub fn yeni(kok: &Path) -> Result<WasiArac, String> {
        // `canonicalize` sürücü harfini (subst) çözerdi; paket yolu zaten mutlaktır.
        if !kok.is_absolute() {
            return Err("paket kökü mutlak yol değil".into());
        }
        let a = WasiArac {
            derleyici: kok.join(r"bin\clang.exe"),
            baglayici: kok.join(r"bin\wasm-ld.exe"),
            kosucu: kok.join(r"kosucu\praxbyte-wasi-kosucu.exe"),
            kok: kok.into(),
        };
        for p in [&a.derleyici, &a.baglayici, &a.kosucu] {
            if !p.is_file() {
                return Err(format!("eksik dosya: {}", p.display()));
            }
        }
        Ok(a)
    }

    fn doldur(&self, sablon: &[&str]) -> Vec<String> {
        let kok = self.kok.display().to_string().replace('\\', "/");
        sablon
            .iter()
            .map(|s| {
                s.replace("{kok}", &kok)
                    .replace("{izinli}", "izinli.txt")
                    .replace("{obj}", "main.o")
                    .replace("{wasm}", "main.wasm")
            })
            .collect()
    }
}

/// Süreç yeteneklerinin ikisi de oturum boyunca tutulur.
pub struct Yetenekler {
    pub arac: Yetenek,
    pub kosucu: Yetenek,
}

impl Yetenekler {
    pub fn yeni() -> Result<Yetenekler, String> {
        Ok(Yetenekler {
            arac: Yetenek::tureti(YETENEK_ARAC)?,
            kosucu: Yetenek::tureti(YETENEK_KOSUCU)?,
        })
    }
}

pub struct WasiHat<'a> {
    pub arac: &'a WasiArac,
    pub yetenek: &'a Yetenekler,
    pub derleme_siniri: Sinir,
    pub pid: Option<&'a AtomicU32>,
}

#[derive(Debug)]
pub struct WasiDerleme {
    pub derle: Sonuc,
    pub bagla: Option<Sonuc>,
    pub tani: String,
    pub wasm: Option<Vec<u8>>,
}

/// Programın neden durduğu (koşucunun işareti). `neden` ön yüzün karar anahtarıdır.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Tuzak {
    pub neden: String,
    /// Hatanın oluştuğu yere en yakın, öğrenci dosyasındaki satır.
    pub satir: Option<u32>,
}

/// Kaynağı yalıtılmış iki adımda WebAssembly modülüne çevirir.
pub fn derle(
    h: &WasiHat,
    is: &Calisma,
    dil: Dil,
    kaynak: &[u8],
    iptal: &AtomicBool,
) -> Result<WasiDerleme, KumHata> {
    let sistem = |e: std::io::Error| KumHata::Sistem(e.to_string());
    let d = is.yol().join("d");
    std::fs::create_dir(&d).map_err(sistem)?;
    std::fs::write(d.join("main.cpp"), kaynak).map_err(sistem)?;
    std::fs::write(d.join("izinli.txt"), DENETIM.join("\n")).map_err(sistem)?;
    let ortam = ["TMP", "TEMP"].map(|k| (k.to_string(), d.display().to_string()));
    let izin = [(d.as_path(), true)];
    let kos = |exe: &Path, arg: &[String]| {
        kum::calistir(
            &Istek {
                exe,
                argumanlar: arg,
                cwd: &d,
                ortam: &ortam,
                girdi: b"",
                izinler: &izin,
                yetenekler: &[&h.yetenek.arac],
                yalitim: true,
                surec_siniri: 1,
                sinir: &h.derleme_siniri,
                izlenen: Some(&d),
                pid: h.pid,
                lpac: true,
                etkilesim: None,
            },
            iptal,
        )
    };
    let metin = |s: &Sonuc| {
        String::from_utf8_lossy(&s.stdout).into_owned() + &String::from_utf8_lossy(&s.stderr)
    };
    let mut args = h.arac.doldur(match dil {
        Dil::Cpp => DERLEME,
        Dil::C => DERLEME_C,
    });
    args.extend(["main.cpp", "-o", "main.o"].map(String::from));
    let derle = kos(&h.arac.derleyici, &args)?;
    let mut tani = metin(&derle);
    if derle.durum != Durum::Bitti || derle.cikis != 0 || !d.join("main.o").is_file() {
        return Ok(WasiDerleme {
            derle,
            bagla: None,
            tani,
            wasm: None,
        });
    }
    let bagla = kos(&h.arac.baglayici, &h.arac.doldur(BAGLAMA))?;
    tani += &metin(&bagla);
    let mut wasm = None;
    if bagla.durum == Durum::Bitti
        && bagla.cikis == 0
        && !main_var(&std::fs::read(d.join("main.o")).map_err(sistem)?)
    {
        // wasi-libc main'i zayıf simge olarak çağırır; eksikse bağlama başarılı görünür ve program
        // ilk adımda durur. İleti derleyiciden gelmediği için kendi ön ekimizle yazılır.
        tani += "praxbyte: error: undefined symbol: main\n";
        return Ok(WasiDerleme {
            derle,
            bagla: Some(bagla),
            tani,
            wasm: None,
        });
    }
    if bagla.durum == Durum::Bitti && bagla.cikis == 0 {
        // Yalnız normal dosya, yönlendirme değil, boyut sınırlı.
        let p = d.join("main.wasm");
        let md = p.symlink_metadata().map_err(sistem)?;
        if kum::yonlendirme(&md) || !md.is_file() || md.len() > WASM_SINIRI {
            return Err(KumHata::Istek("çıktı dosyası beklenen türde değil".into()));
        }
        wasm = Some(std::fs::read(&p).map_err(sistem)?);
    }
    Ok(WasiDerleme {
        derle,
        bagla: Some(bagla),
        tani,
        wasm,
    })
}

/// Nesne dosyasında `main` tanımı var mı? Clang bu hedefte `int main()` için `__main_void` ya da
/// `__original_main`, parametreli biçim için `__main_argc_argv` adını yazar.
fn main_var(nesne: &[u8]) -> bool {
    [
        &b"__main_void"[..],
        b"__original_main",
        b"__main_argc_argv",
    ]
    .iter()
    .any(|ad| nesne.windows(ad.len()).any(|w| w == *ad))
}

/// Modülü koşucuda çalıştırır. Koşucunun kendi iletisi hata akışından ayrılır.
/// `etkilesim` verilirse girdi çalışırken gelir ve çıktı canlı iletilir.
pub fn calistir(
    h: &WasiHat,
    is: &Calisma,
    wasm: &[u8],
    girdi: &[u8],
    sinir: &Sinir,
    etkilesim: Option<Etkilesim>,
    iptal: &AtomicBool,
) -> Result<(Sonuc, Option<Tuzak>), KumHata> {
    let sistem = |e: std::io::Error| KumHata::Sistem(e.to_string());
    let r = is.yol().join("r");
    std::fs::create_dir(&r).map_err(sistem)?;
    std::fs::write(r.join("main.wasm"), wasm).map_err(sistem)?;
    let im = im()?;
    let arg = [
        "main.wasm".to_string(),
        "--bellek".into(),
        KONUK_BELLEK_MIB.to_string(),
        "--im".into(),
        im.clone(),
    ];
    let etkilesim = etkilesim.map(|e| Etkilesim {
        girdi: e.girdi,
        olay: isaretsiz(e.olay, format!("\u{1}{im} ")),
    });
    let mut s = kum::calistir(
        &Istek {
            exe: &h.arac.kosucu,
            argumanlar: &arg,
            cwd: &r,
            ortam: &[],
            girdi,
            izinler: &[(r.as_path(), false)],
            yetenekler: &[&h.yetenek.kosucu],
            yalitim: true,
            surec_siniri: 1,
            sinir,
            izlenen: Some(&r),
            pid: h.pid,
            lpac: true,
            etkilesim: etkilesim.as_ref(),
        },
        iptal,
    )?;
    let ileti = isaret_ayir(&mut s.stderr, &im);
    match ileti
        .as_deref()
        .map(|i| i.split_once(' ').unwrap_or((i, "")))
    {
        Some(("tuzak", t)) => Ok((s, Some(tuzak_coz(t)))),
        // Modül kurulamadıysa program hiç başlamamıştır; sonuç üretilmez.
        Some((_, ayrinti)) => Err(KumHata::Sistem(format!(
            "program çalışma ortamında başlatılamadı ({ayrinti})"
        ))),
        None => Ok((s, None)),
    }
}

/// Her çalıştırma için tahmin edilemez işaret; öğrenci programı koşucunun iletisini taklit edemez.
fn im() -> Result<String, KumHata> {
    use std::hash::{BuildHasher, Hasher};
    let r = || {
        std::collections::hash_map::RandomState::new()
            .build_hasher()
            .finish()
    };
    Ok(format!("PB{:016x}{:016x}", r(), r()))
}

/// İşaretli satırı hata akışından çıkarır ve içeriğini döndürür.
fn isaret_ayir(stderr: &mut Vec<u8>, im: &str) -> Option<String> {
    let bas = format!("\u{1}{im} ");
    let i = stderr
        .windows(bas.len())
        .rposition(|w| w == bas.as_bytes())?;
    let ileti = String::from_utf8_lossy(&stderr[i + bas.len()..])
        .trim_end()
        .to_string();
    stderr.truncate(i);
    Some(ileti)
}

fn tuzak_coz(t: &str) -> Tuzak {
    let mut p = t.split(' ');
    Tuzak {
        neden: p.next().unwrap_or("diger").into(),
        satir: p.next().and_then(|s| s.parse().ok()),
    }
}

/// Canlı hata akışından koşucunun satırını çıkarır. Koşucu işareti tek yazmayla gönderir.
fn isaretsiz(olay: kum::OlayIsleyici, bas: String) -> kum::OlayIsleyici {
    Arc::new(move |o| match o {
        Olay::Veri(kum::Akis::Hata, mut v) => {
            if let Some(i) = v.windows(bas.len()).position(|w| w == bas.as_bytes()) {
                v.truncate(i);
            }
            if !v.is_empty() {
                olay(Olay::Veri(kum::Akis::Hata, v));
            }
        }
        o => olay(o),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn kosucu_iletisi_program_ciktisindan_ayrilir() {
        let mut e = "öğrenci\n\u{1}PBx tuzak diziSiniri 12\n"
            .as_bytes()
            .to_vec();
        assert_eq!(
            isaret_ayir(&mut e, "PBx").as_deref(),
            Some("tuzak diziSiniri 12")
        );
        assert_eq!(e, "öğrenci\n".as_bytes());
        // Başka işaretle yazılan satır programın kendi çıktısıdır.
        let mut e = b"\x01PBy tuzak sifiraBolme\n".to_vec();
        assert_eq!(isaret_ayir(&mut e, "PBx"), None);
        assert_ne!(im().unwrap(), im().unwrap());
        assert_eq!(
            tuzak_coz("bosIsaretci"),
            Tuzak {
                neden: "bosIsaretci".into(),
                satir: None
            }
        );
    }

    #[test]
    fn main_nesne_dosyasinda_aranir() {
        assert!(main_var(b"\0asm..\x0b__main_void.."));
        assert!(main_var(b"__main_argc_argv"));
        assert!(!main_var(b"\0asm..\x04main.o Main"));
        assert!(!main_var(b""));
    }

    #[test]
    fn denetimler_her_derlemede_acik_ve_baglama_sabit() {
        for s in [
            "-fsanitize=undefined",
            "-fno-sanitize-recover=undefined",
            "-pedantic-errors",
            "-fintegrated-cc1",
        ] {
            assert!(DERLEME.contains(&s), "{s}");
        }
        let a = WasiArac {
            kok: r"C:\Program Files\P".into(),
            derleyici: PathBuf::new(),
            baglayici: PathBuf::new(),
            kosucu: PathBuf::new(),
        };
        let b = a.doldur(BAGLAMA);
        assert!(b.iter().all(|s| !s.contains('{')));
        assert!(b.contains(
            &"C:/Program Files/P/share/wasi-sysroot/lib/wasm32-wasip1/crt1-command.o".to_string()
        ));
        assert!(DENETIM.iter().all(|d| d.starts_with("__ubsan_handle_")));
    }
}
