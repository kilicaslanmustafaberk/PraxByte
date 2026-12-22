//! PraxByte 0.7.10B: tek bir WASI Preview 1 modülünü çalıştıran küçük koşucu.
//!
//! Kullanım: `praxbyte-wasi-kosucu <modul.wasm> [--bellek MiB] [--im <metin>] [--olcum]`
//!
//! Program tuzağa (trap) düşerse hata akışının sonuna `\u{1}<im> tuzak <neden> [satır]` yazılır.
//! `im` başlatanın her çalıştırma için ürettiği rastgele metindir; konuk program argümanları
//! göremediği için bu satırı taklit edemez.
//!
//! Konuk programa verilenler: standart girdi, çıktı ve hata akışı, saat, rastgele sayı, çıkış ve
//! yalnız bellekte duran geçici bir dosya alanı ([`dosya`]).
//! Verilmeyenler: gerçek disk, ağ, süreç açma, ortam değişkeni, iş parçacığı. Bu işlevlerin
//! kodu ikilide yoktur; istenirse "desteklenmiyor" (ENOSYS) hatası döner.
//!
//! Süre, CPU, çıktı ve toplam bellek sınırını koşucu değil, onu başlatan `cpplab::kum`
//! (AppContainer + iş nesnesi) uygular. Koşucu yalnız konuğun doğrusal belleğini sınırlar.
//! Böylece WebAssembly sınırı aşılsa bile işletim sistemi sınırı ayakta kalır.

mod dosya;

use dosya::{Dosyalar, EBADF, KOK};
use std::fs::File;
use std::io::{Read, Write};
use std::mem::ManuallyDrop;
use std::os::windows::io::{AsRawHandle, FromRawHandle};
use std::time::{Instant, SystemTime, UNIX_EPOCH};
use wasmtime::{
    Caller, Config, Engine, Extern, ExternType, Linker, Memory, Module, OptLevel, Result, Store,
    StoreLimits, StoreLimitsBuilder, ThrownException, Trap, Val, WasmBacktrace,
    WasmBacktraceDetails,
};

const BASARI: i32 = 0;
const EFAULT: i32 = 21;
const EIO: i32 = 29;
const EINVAL: i32 = 28;
const ENOSYS: i32 = 52;
const ESPIPE: i32 = 70;

/// Koşucunun kendi çıkış kodları. Konuk da bu sayılarla çıkabilir; başlatan taraf kararını hata
/// akışındaki işarete göre verir.
const CIKIS_TUZAK: i32 = 201;
const CIKIS_KURULUM: i32 = 202;
/// `-fsanitize-minimal-runtime` denetimlerinin çağırdığı işlevler. Yetki vermez: yalnız nedeni
/// taşıyıp programı durdurur.
const DENETIM: &str = "__ubsan_handle_";

struct Durum {
    sinir: StoreLimits,
    girdi: ManuallyDrop<File>,
    cikti: ManuallyDrop<File>,
    hata: ManuallyDrop<File>,
    basla: Instant,
    dosyalar: Dosyalar,
}

/// `proc_exit` çağrısını taşıyan hata türü.
#[derive(Debug)]
struct Cikis(i32);
impl std::fmt::Display for Cikis {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "çıkış {}", self.0)
    }
}
impl std::error::Error for Cikis {}

/// Derleyicinin eklediği tanımsız davranış denetimi bir kural ihlali buldu.
#[derive(Debug)]
struct Ihlal(&'static str);
impl std::fmt::Display for Ihlal {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(self.0)
    }
}
impl std::error::Error for Ihlal {}

fn ihlal_adi(islev: &str, ilk: Option<&Val>) -> &'static str {
    let ad = islev.trim_start_matches(DENETIM);
    let ad = ad.trim_end_matches("_abort").trim_end_matches("_minimal");
    match ad {
        "add_overflow" | "sub_overflow" | "mul_overflow" | "negate_overflow" => "tamsayiTasmasi",
        "divrem_overflow" => "sifiraBolme",
        "shift_out_of_bounds" => "gecersizKaydirma",
        "out_of_bounds" | "local_out_of_bounds" => "diziSiniri",
        // Denetlenen adres verilir: 0 ise boş işaretçi, değilse hizasız erişim.
        "type_mismatch" => match ilk {
            Some(Val::I32(0)) | None => "bosIsaretci",
            _ => "gecersizIsaretci",
        },
        "pointer_overflow" => "gecersizIsaretci",
        "missing_return" => "eksikReturn",
        "float_cast_overflow" => "gecersizDonusum",
        "load_invalid_value" => "gecersizDeger",
        "function_type_mismatch" => "gecersizCagri",
        _ => "tanimsizDavranis",
    }
}

fn bellek(c: &mut Caller<'_, Durum>) -> Option<Memory> {
    c.get_export("memory").and_then(Extern::into_memory)
}

fn u32_oku(m: &[u8], p: u32) -> Option<u32> {
    let p = p as usize;
    Some(u32::from_le_bytes(
        m.get(p..p.checked_add(4)?)?.try_into().ok()?,
    ))
}

fn yaz(m: &mut [u8], p: u32, v: &[u8]) -> Option<()> {
    let p = p as usize;
    m.get_mut(p..p.checked_add(v.len())?)?.copy_from_slice(v);
    Some(())
}

fn fd_write(mut c: Caller<'_, Durum>, fd: i32, iov: i32, n: i32, sonuc: i32) -> i32 {
    let Some(mem) = bellek(&mut c) else {
        return EFAULT;
    };
    let (m, d) = mem.data_and_store_mut(&mut c);
    let mut toplam = 0u32;
    for i in 0..(n as u32).min(1024) {
        let taban = (iov as u32).wrapping_add(i * 8);
        let (Some(p), Some(l)) = (u32_oku(m, taban), u32_oku(m, taban.wrapping_add(4))) else {
            return EFAULT;
        };
        let Some(v) = (p as usize)
            .checked_add(l as usize)
            .and_then(|s| m.get(p as usize..s))
        else {
            return EFAULT;
        };
        let r = match fd {
            1 => d.cikti.write_all(v).map_err(|_| EIO),
            2 => d.hata.write_all(v).map_err(|_| EIO),
            _ => d.dosyalar.yaz(fd, v),
        };
        if let Err(e) = r {
            return e;
        }
        toplam = toplam.wrapping_add(l);
    }
    yaz(m, sonuc as u32, &toplam.to_le_bytes()).map_or(EFAULT, |_| BASARI)
}

fn fd_read(mut c: Caller<'_, Durum>, fd: i32, iov: i32, n: i32, sonuc: i32) -> i32 {
    let Some(mem) = bellek(&mut c) else {
        return EFAULT;
    };
    let (m, d) = mem.data_and_store_mut(&mut c);
    let mut okunan = 0u32;
    for i in 0..(n as u32).min(1024) {
        let taban = (iov as u32).wrapping_add(i * 8);
        let (Some(p), Some(l)) = (u32_oku(m, taban), u32_oku(m, taban.wrapping_add(4))) else {
            return EFAULT;
        };
        if l == 0 {
            continue;
        }
        let Some(v) = (p as usize)
            .checked_add(l as usize)
            .and_then(|s| m.get_mut(p as usize..s))
        else {
            return EFAULT;
        };
        if fd != 0 {
            match d.dosyalar.oku(fd, v) {
                Ok(k) => okunan += k as u32,
                Err(e) => return e,
            }
            if okunan < l {
                break;
            }
            continue;
        }
        match d.girdi.read(v) {
            Ok(k) => okunan += k as u32,
            // Yazan uç kapandıysa dosya sonu (EOF) sayılır.
            Err(e) if e.kind() == std::io::ErrorKind::BrokenPipe => {}
            Err(_) => return EIO,
        }
        // Etkileşimli kullanım: eldeki veri hemen döndürülür, diğer tamponlar beklenmez.
        break;
    }
    yaz(m, sonuc as u32, &okunan.to_le_bytes()).map_or(EFAULT, |_| BASARI)
}

fn fd_fdstat_get(mut c: Caller<'_, Durum>, fd: i32, p: i32) -> i32 {
    let Some(mem) = bellek(&mut c) else {
        return EFAULT;
    };
    if !(0..=2).contains(&fd) {
        // 3: klasör, 4: normal dosya. Hakların hepsi verilir; denetim açış kipindedir.
        let tur = if fd == KOK {
            3
        } else if c.data_mut().dosyalar.boyut(fd).is_ok() {
            4
        } else {
            return EBADF;
        };
        let mut b = [0u8; 24];
        b[0] = tur;
        b[8..24].fill(0xff);
        return yaz(mem.data_mut(&mut c), p as u32, &b).map_or(EFAULT, |_| BASARI);
    }
    // Karakter aygıtı, konumlama (seek) hakkı yok: C kitaplığı bunu uçbirim (terminal) sayar ve
    // satır sonunda çıktıyı boşaltır.
    let mut b = [0u8; 24];
    b[0] = 2;
    let hak: u64 = if fd == 0 { 1 << 1 } else { 1 << 6 };
    b[8..16].copy_from_slice(&hak.to_le_bytes());
    yaz(mem.data_mut(&mut c), p as u32, &b).map_or(EFAULT, |_| BASARI)
}

fn clock_time_get(mut c: Caller<'_, Durum>, tur: i32, _hassasiyet: i64, p: i32) -> i32 {
    let ns = match tur {
        0 => SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_nanos() as u64)
            .unwrap_or(0),
        1 => c.data().basla.elapsed().as_nanos() as u64,
        _ => return EINVAL,
    };
    let Some(mem) = bellek(&mut c) else {
        return EFAULT;
    };
    yaz(mem.data_mut(&mut c), p as u32, &ns.to_le_bytes()).map_or(EFAULT, |_| BASARI)
}

fn random_get(mut c: Caller<'_, Durum>, p: i32, n: i32) -> i32 {
    use std::hash::{BuildHasher, Hasher};
    let Some(mem) = bellek(&mut c) else {
        return EFAULT;
    };
    let m = mem.data_mut(&mut c);
    let (p, n) = (p as u32 as usize, n as u32 as usize);
    let Some(v) = p.checked_add(n).and_then(|s| m.get_mut(p..s)) else {
        return EFAULT;
    };
    // Yalnız eğitim amaçlı tohum; kriptografi için değildir.
    for parca in v.chunks_mut(8) {
        let r = std::collections::hash_map::RandomState::new()
            .build_hasher()
            .finish();
        parca.copy_from_slice(&r.to_le_bytes()[..parca.len()]);
    }
    BASARI
}

/// Sonucu bellekteki adrese yazar ya da hata numarasını döndürür.
fn sonuc_yaz(c: &mut Caller<'_, Durum>, p: i32, r: Result<Vec<u8>, i32>) -> i32 {
    match r {
        Err(e) => e,
        Ok(v) => match bellek(c) {
            Some(mem) => yaz(mem.data_mut(c), p as u32, &v).map_or(EFAULT, |_| BASARI),
            None => EFAULT,
        },
    }
}

fn yol(c: &mut Caller<'_, Durum>, p: i32, n: i32) -> Option<Vec<u8>> {
    let (p, n) = (p as u32 as usize, n as u32 as usize);
    if n > 1024 {
        return None;
    }
    let mem = bellek(c)?;
    Some(mem.data(c).get(p..p.checked_add(n)?)?.to_vec())
}

/// WASI `filestat`: yalnız tür ve boyut anlamlıdır.
fn dosya_bilgisi(tur: u8, boyut: u64) -> Vec<u8> {
    let mut b = vec![0u8; 64];
    b[16] = tur;
    b[24] = 1;
    b[32..40].copy_from_slice(&boyut.to_le_bytes());
    b
}

fn dosya_islevleri(l: &mut Linker<Durum>) -> Result<()> {
    const W: &str = "wasi_snapshot_preview1";
    // Tek önceden açık klasör: bellekteki kök.
    l.func_wrap(
        W,
        "fd_prestat_get",
        |mut c: Caller<'_, Durum>, fd: i32, p: i32| {
            let r = if fd == KOK {
                Ok(vec![0, 0, 0, 0, 1, 0, 0, 0])
            } else {
                Err(EBADF)
            };
            sonuc_yaz(&mut c, p, r)
        },
    )?;
    l.func_wrap(
        W,
        "fd_prestat_dir_name",
        |mut c: Caller<'_, Durum>, fd: i32, p: i32, n: i32| {
            let r = if fd != KOK {
                Err(EBADF)
            } else if n < 1 {
                Err(EINVAL)
            } else {
                Ok(b"/".to_vec())
            };
            sonuc_yaz(&mut c, p, r)
        },
    )?;
    l.func_wrap(
        W,
        "path_open",
        |mut c: Caller<'_, Durum>,
         fd: i32,
         _izle: i32,
         p: i32,
         n: i32,
         bayrak: i32,
         hak: i64,
         _miras: i64,
         fdb: i32,
         sonuc: i32| {
            if fd != KOK {
                return EBADF;
            }
            let Some(y) = yol(&mut c, p, n) else {
                return EFAULT;
            };
            let r = c.data_mut().dosyalar.ac(&y, bayrak, hak, fdb);
            sonuc_yaz(&mut c, sonuc, r.map(|f| f.to_le_bytes().to_vec()))
        },
    )?;
    l.func_wrap(W, "fd_close", |mut c: Caller<'_, Durum>, fd: i32| {
        if (0..=2).contains(&fd) {
            BASARI
        } else {
            c.data_mut().dosyalar.kapat(fd)
        }
    })?;
    l.func_wrap(
        W,
        "fd_seek",
        |mut c: Caller<'_, Durum>, fd: i32, o: i64, w: i32, p: i32| {
            if (0..=2).contains(&fd) {
                return ESPIPE;
            }
            let r = c.data_mut().dosyalar.konumla(fd, o, w);
            sonuc_yaz(&mut c, p, r.map(|k| k.to_le_bytes().to_vec()))
        },
    )?;
    l.func_wrap(W, "fd_fdstat_set_flags", |_fd: i32, _b: i32| BASARI)?;
    l.func_wrap(
        W,
        "fd_filestat_get",
        |mut c: Caller<'_, Durum>, fd: i32, p: i32| {
            let r = match fd {
                0..=2 => Ok(dosya_bilgisi(2, 0)),
                KOK => Ok(dosya_bilgisi(3, 0)),
                _ => c.data_mut().dosyalar.boyut(fd).map(|b| dosya_bilgisi(4, b)),
            };
            sonuc_yaz(&mut c, p, r)
        },
    )?;
    l.func_wrap(
        W,
        "path_filestat_get",
        |mut c: Caller<'_, Durum>, fd: i32, _izle: i32, p: i32, n: i32, sonuc: i32| {
            if fd != KOK {
                return EBADF;
            }
            let Some(y) = yol(&mut c, p, n) else {
                return EFAULT;
            };
            let r = c
                .data()
                .dosyalar
                .yol_boyutu(&y)
                .map(|b| dosya_bilgisi(4, b));
            sonuc_yaz(&mut c, sonuc, r)
        },
    )?;
    l.func_wrap(
        W,
        "path_unlink_file",
        |mut c: Caller<'_, Durum>, fd: i32, p: i32, n: i32| {
            if fd != KOK {
                return EBADF;
            }
            let Some(y) = yol(&mut c, p, n) else {
                return EFAULT;
            };
            c.data_mut().dosyalar.sil(&y).map_or_else(|e| e, |_| BASARI)
        },
    )?;
    l.func_wrap(
        W,
        "path_rename",
        |mut c: Caller<'_, Durum>, fd: i32, p: i32, n: i32, fd2: i32, p2: i32, n2: i32| {
            if fd != KOK || fd2 != KOK {
                return EBADF;
            }
            let (Some(a), Some(b)) = (yol(&mut c, p, n), yol(&mut c, p2, n2)) else {
                return EFAULT;
            };
            c.data_mut()
                .dosyalar
                .tasi(&a, &b)
                .map_or_else(|e| e, |_| BASARI)
        },
    )?;
    Ok(())
}

/// Argüman ve ortam değişkeni sayıları: ikisi de her zaman boştur.
fn bos_boyut(mut c: Caller<'_, Durum>, a: i32, b: i32) -> i32 {
    let Some(mem) = bellek(&mut c) else {
        return EFAULT;
    };
    let m = mem.data_mut(&mut c);
    if yaz(m, a as u32, &[0; 4]).is_none() || yaz(m, b as u32, &[0; 4]).is_none() {
        return EFAULT;
    }
    BASARI
}

fn bagla(l: &mut Linker<Durum>, m: &Module) -> Result<Vec<String>> {
    const W: &str = "wasi_snapshot_preview1";
    l.func_wrap(W, "fd_write", fd_write)?;
    l.func_wrap(W, "fd_read", fd_read)?;
    l.func_wrap(W, "fd_fdstat_get", fd_fdstat_get)?;
    dosya_islevleri(l)?;
    l.func_wrap(W, "clock_time_get", clock_time_get)?;
    l.func_wrap(W, "random_get", random_get)?;
    l.func_wrap(W, "args_sizes_get", bos_boyut)?;
    l.func_wrap(W, "environ_sizes_get", bos_boyut)?;
    l.func_wrap(W, "args_get", |_a: i32, _b: i32| BASARI)?;
    l.func_wrap(W, "environ_get", |_a: i32, _b: i32| BASARI)?;
    l.func_wrap(W, "sched_yield", || BASARI)?;
    l.func_wrap(W, "proc_exit", |k: i32| -> Result<()> {
        Err(wasmtime::Error::new(Cikis(k)))
    })?;
    // Modülün istediği diğer WASI işlevleri yetki vermez, yalnız ENOSYS döndürür.
    let mut reddedilen = Vec::new();
    for i in m.imports() {
        let ExternType::Func(t) = i.ty() else {
            continue;
        };
        if i.module() == "env" && i.name().starts_with(DENETIM) {
            let ad = i.name().to_string();
            l.func_new("env", i.name(), t, move |_c, a, _r| {
                Err(wasmtime::Error::new(Ihlal(ihlal_adi(&ad, a.first()))))
            })?;
            continue;
        }
        if i.module() != W || BILINEN.contains(&i.name()) {
            continue;
        }
        reddedilen.push(i.name().to_string());
        l.func_new(W, i.name(), t, |_c, _a, r| {
            for v in r.iter_mut() {
                *v = Val::I32(ENOSYS);
            }
            Ok(())
        })?;
    }
    Ok(reddedilen)
}

const BILINEN: &[&str] = &[
    "fd_write",
    "fd_read",
    "fd_fdstat_get",
    "fd_close",
    "fd_seek",
    "fd_prestat_get",
    "clock_time_get",
    "random_get",
    "args_sizes_get",
    "environ_sizes_get",
    "args_get",
    "environ_get",
    "sched_yield",
    "proc_exit",
    "fd_prestat_dir_name",
    "path_open",
    "fd_fdstat_set_flags",
    "fd_filestat_get",
    "path_filestat_get",
    "path_unlink_file",
    "path_rename",
];

fn tuzak_adi(t: Trap) -> &'static str {
    match t {
        Trap::StackOverflow => "yiginTasmasi",
        Trap::MemoryOutOfBounds => "bellekSiniri",
        Trap::IntegerDivisionByZero => "sifiraBolme",
        Trap::IntegerOverflow => "tamsayiTasmasi",
        Trap::BadConversionToInteger => "gecersizDonusum",
        Trap::UnreachableCodeReached => "durduruldu",
        Trap::IndirectCallToNull | Trap::BadSignature | Trap::TableOutOfBounds => "gecersizCagri",
        _ => "diger",
    }
}

/// Hatanın oluştuğu yere en yakın, öğrencinin kendi dosyasındaki satır.
fn satir(e: &wasmtime::Error) -> Option<u32> {
    let iz = e.downcast_ref::<WasmBacktrace>()?;
    iz.frames()
        .iter()
        .flat_map(|f| f.symbols())
        .find(|s| s.file().is_some_and(|f| f.ends_with("main.cpp")))
        .and_then(|s| s.line())
}

fn akis(h: std::os::windows::io::RawHandle) -> ManuallyDrop<File> {
    // Standart akışlar koşucu boyunca açıktır; File onları kapatmasın diye ManuallyDrop.
    ManuallyDrop::new(unsafe { File::from_raw_handle(h) })
}

fn calistir(yol: &str, mib: usize, im: &str, olcum: bool) -> Result<i32> {
    let t0 = Instant::now();
    let mut k = Config::new();
    k.wasm_exceptions(true);
    k.cranelift_opt_level(OptLevel::None);
    k.max_wasm_stack(1 << 20);
    k.wasm_backtrace_details(WasmBacktraceDetails::Enable);
    let motor = Engine::new(&k)?;
    let ham = std::fs::read(yol)?;
    let modul = Module::from_binary(&motor, &ham)?;
    let t_ceviri = t0.elapsed();
    let mut l = Linker::new(&motor);
    let red = bagla(&mut l, &modul)?;
    let durum = Durum {
        sinir: StoreLimitsBuilder::new()
            .memory_size(mib << 20)
            .instances(1)
            .memories(1)
            .tables(4)
            .table_elements(65_536)
            .build(),
        girdi: akis(std::io::stdin().as_raw_handle()),
        cikti: akis(std::io::stdout().as_raw_handle()),
        hata: akis(std::io::stderr().as_raw_handle()),
        basla: Instant::now(),
        dosyalar: Dosyalar::default(),
    };
    let mut s = Store::new(&motor, durum);
    s.limiter(|d| &mut d.sinir);
    let ornek = l.instantiate(&mut s, &modul)?;
    let basla = ornek.get_typed_func::<(), ()>(&mut s, "_start")?;
    let t1 = Instant::now();
    let r = basla.call(&mut s, ());
    let (kod, tuzak) = match r {
        Ok(()) => (0, None),
        Err(e) => {
            if let Some(c) = e.downcast_ref::<Cikis>() {
                (c.0, None)
            } else {
                let ad = if let Some(i) = e.downcast_ref::<Ihlal>() {
                    i.0
                } else if let Some(t) = e.downcast_ref::<Trap>() {
                    // Yığın belleğin başındadır (--stack-first): taşınca yığın göstergesi
                    // sıfırın altına iner ve erişim bellek sınırına takılır.
                    let gosterge = ornek
                        .get_global(&mut s, "__stack_pointer")
                        .and_then(|g| g.get(&mut s).i32());
                    match gosterge {
                        Some(g) if g < 0 && *t == Trap::MemoryOutOfBounds => "yiginTasmasi",
                        _ => tuzak_adi(*t),
                    }
                } else if e.is::<ThrownException>() {
                    "yakalanmayanIstisna"
                } else {
                    "diger"
                };
                let yer = satir(&e).map(|s| format!(" {s}")).unwrap_or_default();
                (CIKIS_TUZAK, Some(format!("{ad}{yer}")))
            }
        }
    };
    if let Some(t) = tuzak {
        // Tek yazma: başlatan taraf canlı akışta bu satırı bölünmeden ayırır.
        let _ = std::io::stderr().write_all(format!("\u{1}{im} tuzak {t}\n").as_bytes());
    }
    if olcum {
        eprintln!(
            "\u{1}{im} olcum ceviri_ms={:.1} calisma_ms={:.1} modul={} reddedilen={}",
            t_ceviri.as_secs_f64() * 1e3,
            t1.elapsed().as_secs_f64() * 1e3,
            ham.len(),
            red.join(",")
        );
    }
    Ok(kod)
}

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let deger = |ad: &str| a.iter().position(|x| x == ad).and_then(|i| a.get(i + 1));
    let im = deger("--im").cloned().unwrap_or_else(|| "PB-WASI".into());
    let mib = deger("--bellek")
        .and_then(|v| v.parse().ok())
        .unwrap_or(64usize)
        .min(1024);
    let Some(yol) = a.first().filter(|y| !y.starts_with("--")) else {
        eprintln!(
            "Kullanım: praxbyte-wasi-kosucu <modul.wasm> [--bellek MiB] [--im <metin>] [--olcum]"
        );
        std::process::exit(CIKIS_KURULUM);
    };
    match calistir(yol, mib, &im, a.iter().any(|x| x == "--olcum")) {
        Ok(k) => std::process::exit(k),
        Err(e) => {
            eprintln!("\u{1}{im} kurulum {e:?}");
            std::process::exit(CIKIS_KURULUM);
        }
    }
}
