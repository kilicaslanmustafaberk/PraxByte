//! PraxByte C++ laboratuvarı arka ucu (0.7.3A).
//!
//! Derleme, bağlama ve çalıştırma üç ayrı güvenlik sınırıdır: her adım ayrı süreç, ayrı
//! AppContainer kimliği ve ayrı iş nesnesi (Job Object) ile çalışır; alt süreç açılamaz.
//! Derleyici ve bağlayıcı yalnız C++ dil paketini (adlandırılmış yetenekle) ve iş klasörünü
//! görür; çalışan program paketi göremez.
//!
//! - `kum`: AppContainer + iş nesnesi ile tek süreçli yalıtılmış çalıştırma.
//! - `arac`: LLVM-MinGW derle → bağla → çalıştır hattı (sabit seçenekler).
//! - `paket`: dil paketi bildirimi, tam ve hızlı bütünlük denetimi, oturum boyu kilit.
//! - `konum`: paketin Program Files altındaki yeri (bilinen klasör API'si).
//! - `koruma`: öğrenci paketinin sıradan kullanıcıya yazmaya kapalı olduğunun denetimi.
//! - `tani`: derleyici tanıları, satır ve UTF-16 sütun.
//! - `oturum`: oturum ve istek kimlikleri, profil bağı, iptal, eski sonuçların atılması.
//! - `wasi`: öğrenci kodunun hibrit hattı (C++ → WebAssembly → koşucu); yerel EXE üretmez.
//! - `sabit`: güvenlik kabulüne kadar izin verilen sabit, incelenmiş örnekler.
//!
//! Yalıtım kurulamazsa hiçbir adım çalıştırılmaz; yalıtımsız yedek yol yoktur.
#![cfg(windows)]

#[cfg(all(not(debug_assertions), feature = "kontrol-kosusu"))]
compile_error!("cpplab: kontrol-kosusu (yalıtımsız karşılaştırma) release derlemesinde açılamaz.");

/// Bu derlemede yalıtımsız karşılaştırma koşusu açık mı (masaüstü uygulaması denetler).
pub const KONTROL_KOSUSU: bool = cfg!(feature = "kontrol-kosusu");

pub mod arac;
pub mod konum;
pub mod koruma;
pub mod kum;
pub mod oturum;
pub mod paket;
pub mod sabit;
pub mod tani;
pub mod wasi;
