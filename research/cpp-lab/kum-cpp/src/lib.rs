//! PraxByte 0.7.2C/D: C++ derleme ve çalıştırma için iki ayrı güvenlik sınırı (araştırma prototipi).
//!
//! - `kum`: AppContainer + Job Object ile tek süreçli yalıtılmış çalıştırma, borulu girdi/çıktı.
//! - `arac`: LLVM-MinGW ve MSVC araç zincirleri; derle, bağla, çalıştır adımları.
//! - `paket`: dil paketi bildirimi ve dosya bütünlüğü denetimi.
//!
//! Yalıtım kurulamazsa hiçbir adım çalıştırılmaz; yalıtımsız yedek yol yoktur. `Yalitim::Yok`
//! yalnız ölçüm ve olumsuz testlerin karşılaştırma (kontrol) koşusu içindir, ürün yolu değildir.
#![cfg(windows)]

pub mod arac;
pub mod kum;
pub mod paket;
