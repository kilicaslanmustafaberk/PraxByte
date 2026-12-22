//! PraxByte 0.7.7A araştırma prototipi: tek bir WASI Preview 1 modülünü çalıştıran küçük koşucu.
//!
//! Kullanım: `wasi-kosucu <modul.wasm> [--bellek MiB] [--olcum]`
//!
//! Konuk programa verilenler: standart girdi, çıktı ve hata akışı, saat, rastgele sayı, çıkış.
//! Verilmeyenler: dosya sistemi, ağ, süreç açma, ortam değişkeni, iş parçacığı. Bu işlevlerin
//! kodu ikilide yoktur; istenirse "desteklenmiyor" (ENOSYS) hatası döner.
//!
//! Süre, CPU, çıktı ve toplam bellek sınırını koşucu değil, onu başlatan `cpplab::kum`
//! (AppContainer + iş nesnesi) uygular. Koşucu yalnız konuğun doğrusal belleğini sınırlar.
//! Böylece WebAssembly sınırı aşılsa bile işletim sistemi sınırı ayakta kalır.

use std::fs::File;
use std::io::{Read, Write};
use std::mem::ManuallyDrop;
use std::os::windows::io::{AsRawHandle, FromRawHandle};
use std::time::{Instant, SystemTime, UNIX_EPOCH};
use wasmtime::{
    Caller, Config, Engine, Extern, ExternType, Linker, Memory, Module, OptLevel, Result, Store,
    StoreLimits, StoreLimitsBuilder, Trap, Val,
};

const BASARI: i32 = 0;
const EBADF: i32 = 8;
const EFAULT: i32 = 21;
const EIO: i32 = 29;
const EINVAL: i32 = 28;
const ENOSYS: i32 = 52;
const ESPIPE: i32 = 70;

/// Koşucunun kendi çıkış kodları. Başlatan taraf ayrıca hata akışındaki işareti okur.
const CIKIS_TUZAK: i32 = 201;
const CIKIS_KURULUM: i32 = 202;
/// Hata akışının sonuna yazılan makinece okunur satırın başı.
const ISARET: &str = "\u{1}PB-WASI ";

struct Durum {
    sinir: StoreLimits,
    girdi: ManuallyDrop<File>,
    cikti: ManuallyDrop<File>,
    hata: ManuallyDrop<File>,
    basla: Instant,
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

fn bellek(c: &mut Caller<'_, Durum>) -> Option<Memory> {
    c.get_export("memory").and_then(Extern::into_memory)
}

fn u32_oku(m: &[u8], p: u32) -> Option<u32> {
    let p = p as usize;
    Some(u32::from_le_bytes(m.get(p..p.checked_add(4)?)?.try_into().ok()?))
}

fn yaz(m: &mut [u8], p: u32, v: &[u8]) -> Option<()> {
    let p = p as usize;
    m.get_mut(p..p.checked_add(v.len())?)?.copy_from_slice(v);
    Some(())
}

fn fd_write(mut c: Caller<'_, Durum>, fd: i32, iov: i32, n: i32, sonuc: i32) -> i32 {
    let Some(mem) = bellek(&mut c) else { return EFAULT };
    let (m, d) = mem.data_and_store_mut(&mut c);
    let f = match fd {
        1 => &mut d.cikti,
        2 => &mut d.hata,
        _ => return EBADF,
    };
    let mut toplam = 0u32;
    for i in 0..(n as u32).min(1024) {
        let taban = (iov as u32).wrapping_add(i * 8);
        let (Some(p), Some(l)) = (u32_oku(m, taban), u32_oku(m, taban.wrapping_add(4))) else {
            return EFAULT;
        };
        let Some(v) = (p as usize).checked_add(l as usize).and_then(|s| m.get(p as usize..s))
        else {
            return EFAULT;
        };
        if f.write_all(v).is_err() {
            return EIO;
        }
        toplam = toplam.wrapping_add(l);
    }
    yaz(m, sonuc as u32, &toplam.to_le_bytes()).map_or(EFAULT, |_| BASARI)
}

fn fd_read(mut c: Caller<'_, Durum>, fd: i32, iov: i32, n: i32, sonuc: i32) -> i32 {
    if fd != 0 {
        return EBADF;
    }
    let Some(mem) = bellek(&mut c) else { return EFAULT };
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
        let Some(v) = (p as usize).checked_add(l as usize).and_then(|s| m.get_mut(p as usize..s))
        else {
            return EFAULT;
        };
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
    if !(0..=2).contains(&fd) {
        return EBADF;
    }
    let Some(mem) = bellek(&mut c) else { return EFAULT };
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
    let Some(mem) = bellek(&mut c) else { return EFAULT };
    yaz(mem.data_mut(&mut c), p as u32, &ns.to_le_bytes()).map_or(EFAULT, |_| BASARI)
}

fn random_get(mut c: Caller<'_, Durum>, p: i32, n: i32) -> i32 {
    use std::hash::{BuildHasher, Hasher};
    let Some(mem) = bellek(&mut c) else { return EFAULT };
    let m = mem.data_mut(&mut c);
    let (p, n) = (p as u32 as usize, n as u32 as usize);
    let Some(v) = p.checked_add(n).and_then(|s| m.get_mut(p..s)) else { return EFAULT };
    // Yalnız eğitim amaçlı tohum; kriptografi için değildir.
    for parca in v.chunks_mut(8) {
        let r = std::collections::hash_map::RandomState::new().build_hasher().finish();
        parca.copy_from_slice(&r.to_le_bytes()[..parca.len()]);
    }
    BASARI
}

/// Argüman ve ortam değişkeni sayıları: ikisi de her zaman boştur.
fn bos_boyut(mut c: Caller<'_, Durum>, a: i32, b: i32) -> i32 {
    let Some(mem) = bellek(&mut c) else { return EFAULT };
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
    l.func_wrap(W, "fd_close", |fd: i32| if (0..=2).contains(&fd) { BASARI } else { EBADF })?;
    l.func_wrap(W, "fd_seek", |fd: i32, _o: i64, _w: i32, _p: i32| {
        if (0..=2).contains(&fd) { ESPIPE } else { EBADF }
    })?;
    // Önceden açılmış klasör yok: C kitaplığı ilk EBADF yanıtında aramayı bırakır.
    l.func_wrap(W, "fd_prestat_get", |_fd: i32, _p: i32| EBADF)?;
    l.func_wrap(W, "clock_time_get", clock_time_get)?;
    l.func_wrap(W, "random_get", random_get)?;
    l.func_wrap(W, "args_sizes_get", bos_boyut)?;
    l.func_wrap(W, "environ_sizes_get", bos_boyut)?;
    l.func_wrap(W, "args_get", |_a: i32, _b: i32| BASARI)?;
    l.func_wrap(W, "environ_get", |_a: i32, _b: i32| BASARI)?;
    l.func_wrap(W, "sched_yield", || BASARI)?;
    l.func_wrap(W, "proc_exit", |k: i32| -> Result<()> { Err(wasmtime::Error::new(Cikis(k))) })?;
    // Modülün istediği diğer WASI işlevleri yetki vermez, yalnız ENOSYS döndürür.
    let mut reddedilen = Vec::new();
    for i in m.imports() {
        let ExternType::Func(t) = i.ty() else { continue };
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
    "fd_write", "fd_read", "fd_fdstat_get", "fd_close", "fd_seek", "fd_prestat_get",
    "clock_time_get", "random_get", "args_sizes_get", "environ_sizes_get", "args_get",
    "environ_get", "sched_yield", "proc_exit",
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

fn akis(h: std::os::windows::io::RawHandle) -> ManuallyDrop<File> {
    // Standart akışlar koşucu boyunca açıktır; File onları kapatmasın diye ManuallyDrop.
    ManuallyDrop::new(unsafe { File::from_raw_handle(h) })
}

fn calistir(yol: &str, mib: usize, olcum: bool) -> Result<i32> {
    let t0 = Instant::now();
    let mut k = Config::new();
    k.wasm_exceptions(true);
    k.cranelift_opt_level(OptLevel::None);
    k.max_wasm_stack(1 << 20);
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
            } else if let Some(t) = e.downcast_ref::<Trap>() {
                (CIKIS_TUZAK, Some(tuzak_adi(*t).to_string()))
            } else {
                (CIKIS_TUZAK, Some(format!("diger {e}")))
            }
        }
    };
    if let Some(t) = tuzak {
        eprintln!("{ISARET}tuzak {t}");
    }
    if olcum {
        eprintln!(
            "{ISARET}olcum ceviri_ms={:.1} calisma_ms={:.1} modul={} reddedilen={}",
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
    let mib = a
        .iter()
        .position(|x| x == "--bellek")
        .and_then(|i| a.get(i + 1))
        .and_then(|v| v.parse().ok())
        .unwrap_or(64usize)
        .min(1024);
    let Some(yol) = a.first().filter(|y| !y.starts_with("--")) else {
        eprintln!("Kullanım: wasi-kosucu <modul.wasm> [--bellek MiB] [--olcum]");
        std::process::exit(CIKIS_KURULUM);
    };
    match calistir(yol, mib, a.iter().any(|x| x == "--olcum")) {
        Ok(k) => std::process::exit(k),
        Err(e) => {
            eprintln!("{ISARET}kurulum {e:?}");
            std::process::exit(CIKIS_KURULUM);
        }
    }
}
