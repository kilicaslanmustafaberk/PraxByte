# marty-prototip · 0.6C.14B

Üretim uygulamasından bağımsız fizibilite prototipi. MartyPC `marty_core` Intel 8086 çekirdeğini BIOS, ROM, disk ve aygıt olmadan, elle çevrilmiş makine kodu baytlarıyla sürer. Ayrıntılar: Raporlar/0024 ve 0025-ClaudeCode.md (yerel).

- Kaynak: MartyPC `05c0d088e84ad6bbfac9b3f0d051e7eadefd9f44` (Cargo git bağımlılığı, sürümler Cargo.lock içinde sabit). Harici kaynak depoya kopyalanmaz.
- Önce yamalı kopya: `powershell -NoProfile -ExecutionPolicy Bypass -File yama\hazirla.ps1` (sabit commit'i `ext\martypc` içine seyrek alır, `yama\*.patch` dosyalarını uygular).
  - `01-sanal-port.patch`: dinamik sanal port bağlantısı (`VirtualPorts`).
  - `02-hafif-cekirdek.patch`: fluxfox özelliklerini azaltır, CGA/MDA/TGA yazı tipi ROM'larını `rom_fonts` özelliğine bağlar.
- Sınama: `cargo test --release` (çekirdek 8, port 4, geri adım 3; `tests/`)
- Ölçüm: `cargo run --release -- hiz` ve `cargo run --release -- bosta`
- İlk derleme ağ ister (crates.io ve GitHub). Sonrası `--offline` çalışır.
