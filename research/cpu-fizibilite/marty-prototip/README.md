# marty-prototip · 0.6C.14B

Üretim uygulamasından bağımsız fizibilite prototipi. MartyPC `marty_core` Intel 8086 çekirdeğini BIOS, ROM, disk ve aygıt olmadan, elle çevrilmiş makine kodu baytlarıyla sürer. Ayrıntılar: Raporlar/0024-ClaudeCode.md (yerel).

- Kaynak: MartyPC `05c0d088e84ad6bbfac9b3f0d051e7eadefd9f44` (Cargo git bağımlılığı, sürümler Cargo.lock içinde sabit). Harici kaynak depoya kopyalanmaz.
- Sınama: `cargo test --release` (8 sınama, `tests/cekirdek.rs`)
- Ölçüm: `cargo run --release -- hiz` ve `cargo run --release -- bosta`
- İlk derleme ağ ister (crates.io ve GitHub). Sonrası `--offline` çalışır.
