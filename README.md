# PraxByte

PraxByte, öğrencinin kendi hızında ilerleyebileceği Türkçe ve çevrimdışı bir masaüstü eğitim laboratuvarı projesidir.

**Aşama 0.5** ilk teknik pencereyi kapsar. “Sistemi kontrol et” düğmesi Rust çekirdeğine sabit bir istek gönderir. Bu kontrol yalnızca arayüz bağlantısını doğrular. Ders, editör, veritabanı ve öğrenci kodu çalıştırma henüz yoktur.

## Proje düzeni

- `apps/desktop/src/` React ve TypeScript arayüzünü, `apps/desktop/src-tauri/` Rust uygulamasını ve izinlerini içerir.
- `Marka/` özgün logo dosyalarını içerir. Yerel tasarım ve müfredat arşivleri uygulamanın parçası değildir.
- [Kararlar](KARARLAR.md), [bağımlılıklar](BAGIMLILIKLAR.md) ve [rehber](REHBER.md) geliştirme için başlangıç noktalarıdır.

## Windows üzerinde geliştirme

Node.js, npm, kararlı Rust MSVC araç zinciri, C++ Build Tools, Windows SDK ve WebView2 gerekir. Sınanan sürümler bağımlılık kaydındadır. İlk paket indirmeleri bağlantı gerektirir. Depo kökünden PowerShell ile çalıştırın.

```powershell
Set-Location apps/desktop
npm ci --ignore-scripts
npm run desktop:dev
```

Geliştirme penceresini kapattıktan sonra aynı klasörde doğrulama ve kurucusuz üretim derlemesi yapılabilir.

```powershell
npm run check
npm run build
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo clippy --manifest-path src-tauri/Cargo.toml --locked --all-targets -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml --locked
npm run desktop:build
.\src-tauri\target\release\praxbyte.exe
```

Üretim EXE dosyası Vite sunucusu gerektirmez. Proje geliştirme aşamasındadır. Yayın yapılmadı ve açık kaynak lisansı seçilmedi.
