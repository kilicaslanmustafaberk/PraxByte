# marty-prototip · 0.6C.14B

Üretim uygulamasından bağımsız fizibilite prototipi. MartyPC `marty_core` Intel 8086 çekirdeğini BIOS, ROM, disk ve aygıt olmadan, elle çevrilmiş makine kodu baytlarıyla sürer. Ayrıntılar: Raporlar/0024, 0025 ve 0026-ClaudeCode.md (yerel).

- Kaynak: MartyPC `05c0d088e84ad6bbfac9b3f0d051e7eadefd9f44` (Cargo git bağımlılığı, sürümler Cargo.lock içinde sabit). Harici kaynak depoya kopyalanmaz.
- Önce yamalı kopya: `powershell -NoProfile -ExecutionPolicy Bypass -File yama\hazirla.ps1` (sabit commit'i `ext\martypc` içine seyrek alır, `yama\*.patch` dosyalarını uygular).
  - `01-sanal-port.patch`: dinamik sanal port bağlantısı (`VirtualPorts`).
  - `02-hafif-cekirdek.patch`: fluxfox özelliklerini azaltır, CGA/MDA/TGA yazı tipi ROM'larını `rom_fonts` özelliğine bağlar.
- Sınama: `cargo test --release` (çekirdek 8, port 4, geri adım 3 + ek 4, SST 1; `tests/`)
- SingleStepTests 8086 v2 alt kümesi (0.6C.14B.2): `powershell -NoProfile -ExecutionPolicy Bypass -File sst\indir.ps1` seçili 193 dosyayı (4737 test, 1,25 MB) sabit commit `b5cf1e3`'ten indirip SHA-256 ile doğrular (`ext\sst`, Git'e girmez). Ayrıntılı sonuç `ext\sst\sonuc.txt`. Sınıflandırılmış farklar `sst\bilinen.txt`; sınıflandırılmamış fark sınamayı düşürür. Ortam değişkenleri: `SST_KUYRUKSUZ`, `SST_BOZ=yazmac|bellek|bayrak` (öz denetim), `SST_TEK=dosya:sıra`, `SST_ADIM`.
- Ölçüm: `cargo run --release -- hiz` ve `cargo run --release -- bosta`
- İlk derleme ağ ister (crates.io ve GitHub). Sonrası `--offline` çalışır.
