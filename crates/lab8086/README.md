# praxbyte-lab8086 · 0.6C.14G

PraxByte gerçek 8086 laboratuvarının çekirdeği (K46). Masaüstü uygulaması (`apps/desktop/src-tauri/src/lab.rs`) ve araştırma prototipi (`research/cpu-fizibilite/marty-prototip`) bu sandığı yol bağımlılığıyla kullanır. Mimari: `research/cpu-fizibilite/lab-mimari.md`.

- `lib.rs`: MartyPC `marty_core` Intel 8086 çekirdeğinin sarmalayıcısı (`Machine`), sanal portlar, bağımsız başvuru hesapları ve yazma kancalı geri adım günlüğü (`kanca`). BIOS, DOS, ROM ve aygıt yoktur.
- `bayrak.rs`: komut başına belirlenen, değişmeyen ve tanımsız bayraklar (Intel belgesi; SingleStepTests donanım verisiyle doğrulandı).
- `nasm.rs`, `kum.rs`: kısıtlı NASM 3.02 katmanı; SHA-256 doğrulaması, işe özel AppContainer ve Windows iş nesnesi. Yalıtım kurulamazsa derleme yapılmaz.
- `lab.rs`: oturum katmanı (ayrı iş parçacığında işlemci, dilimli yürütme, olaylar, panic yalıtımı).

Hazırlık (bu klasörde, `ext\` Git'e girmez):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File yama\hazirla.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File nasm\hazirla-nasm.ps1
```

MartyPC sabit commit `05c0d088e84ad6bbfac9b3f0d051e7eadefd9f44` (MIT) üç yamayla kullanılır (`yama/`). Kullanan her kök paket `[patch."https://github.com/dbalsom/martypc"]` ile `ext/martypc` kopyasını göstermelidir. Sınamalar prototipte: `research/cpu-fizibilite/marty-prototip` içinde `cargo test --release`. `hata-enjeksiyonu` özelliği yalnız sınamalar içindir; masaüstü uygulamasının release derlemesi bunu reddeder.
