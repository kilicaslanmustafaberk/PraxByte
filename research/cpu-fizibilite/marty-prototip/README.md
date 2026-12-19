# marty-prototip · 0.6C.14B

Üretim uygulamasından bağımsız fizibilite prototipi. MartyPC `marty_core` Intel 8086 çekirdeğini BIOS, ROM, disk ve aygıt olmadan, elle çevrilmiş makine kodu baytlarıyla sürer. Ayrıntılar: Raporlar/0024–0027, 0029 ve 0030-ClaudeCode.md (yerel).

- Kaynak: MartyPC `05c0d088e84ad6bbfac9b3f0d051e7eadefd9f44` (Cargo git bağımlılığı, sürümler Cargo.lock içinde sabit). Harici kaynak depoya kopyalanmaz.
- Önce yamalı kopya: `powershell -NoProfile -ExecutionPolicy Bypass -File yama\hazirla.ps1` (sabit commit'i `ext\martypc` içine seyrek alır, `yama\*.patch` dosyalarını uygular).
  - `01-sanal-port.patch`: dinamik sanal port bağlantısı (`VirtualPorts`).
  - `02-hafif-cekirdek.patch`: fluxfox özelliklerini azaltır, CGA/MDA/TGA yazı tipi ROM'larını `rom_fonts` özelliğine bağlar.
  - `03-yazma-kancasi.patch` (0.6C.14B.3): bellek yazma kancası (`WriteLog`, `MemWrite`: adres, eski, yeni, genişlik, sıra). Kapalıyken (`None`) tahsis yok.
- Sınama: `cargo test --release` (çekirdek 8, port 4, geri adım 3 + ek 4, kanca 10, SST 1; `tests/`). Kancayla geri adım: `src/lib.rs` `kanca` modülü.
- SingleStepTests 8086 v2 alt kümesi (0.6C.14B.2): `powershell -NoProfile -ExecutionPolicy Bypass -File sst\indir.ps1` seçili 193 dosyayı (4737 test, 1,25 MB) sabit commit `b5cf1e3`'ten indirip SHA-256 ile doğrular (`ext\sst`, Git'e girmez). Ayrıntılı sonuç `ext\sst\sonuc.txt`. Sınıflandırılmış farklar `sst\bilinen.txt`; sınıflandırılmamış fark sınamayı düşürür. Ortam değişkenleri: `SST_KUYRUKSUZ`, `SST_KANCA` (kanca kayıtları son belleği açıklamalı), `SST_BOZ=yazmac|bellek|bayrak|kanca` (öz denetim), `SST_TEK=dosya:sıra`, `SST_ADIM`.
- Ölçüm: `cargo run --release -- hiz`, `cargo run --release -- bosta`, `cargo run --release -- olc A|B|C kisa|uzun` (A günlük kapalı, B 1 MiB karşılaştırma, C yazma kancası)
- İlk derleme ağ ister (crates.io ve GitHub). Sonrası `--offline` çalışır.
- Kısıtlı NASM (0.6C.14C): önce `powershell -NoProfile -ExecutionPolicy Bypass -File nasm\hazirla-nasm.ps1` (NASM 3.02, sabit SHA-256, `ext\nasm`). Katman `src/nasm.rs`: ön denetim kaynağı ayrıştırıp güvenli metne yeniden yazar; NASM `-a` (önişlemci kapalı), boş ortam, SHA-256 doğrulaması, işe özel AppContainer (`src/kum.rs`, yetenek yok) ve Windows iş nesnesi (tek süreç, bellek, CPU süresi, zaman aşımı, iptal) ile çalışır; liste ve sembol haritasından satır eşlemesi çıkarır. Sınama `tests/nasm.rs` ve `tests/kum.rs` (yalıtım yoklayıcısı `examples/kacak.rs`; `cargo test --release` örnekleri de derler). Müfredat uyumu: `node nasm/ders-kodlari.mts > ext/ders-kodlari.txt`, ardından `cargo test --release --test nasm_ders -- --ignored` (sonuç `ext/ders-uyum.txt`). Ölçüm: `cargo run --release -- nasm kucuk|orta|buyuk` ve `cargo run --release -- kum`.
