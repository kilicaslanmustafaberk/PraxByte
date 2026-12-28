# Üçüncü taraf bileşenler

Bu liste depodaki kaynaklar ve derlenen uygulama için bir yol göstericidir; hukukî değerlendirme değildir. PraxByte'ın kendi kodu için lisans seçilmedi.

| Bileşen | Lisans | Depodaki durumu |
|---|---|---|
| [MartyPC](https://github.com/dbalsom/martypc) (`marty_core`) | MIT, Copyright 2022-2026 Daniel Balsom | Kaynağı depoda yok; hazırlık betiği indirir. `crates/lab8086/yama/` içindeki yamalar bu koddan alıntı taşır. Lisans metni: [LICENSE-MartyPC.txt](crates/lab8086/yama/LICENSE-MartyPC.txt) |
| [NASM](https://www.nasm.us/) 3.02 | BSD-2-Clause | Depoda yok; hazırlık betiği indirir ve özetini doğrular. Derlenen uygulamanın yanında kendi lisans dosyasıyla durur. |
| WASI SDK 35 (LLVM, libc++, wasi-libc, musl), Wasmtime | Apache-2.0 (LLVM istisnasıyla), MIT, BSD ve bileşen lisansları; pakette GPL ya da LGPL dosya bulunmadı (0135) | Depoda yok. Yardımcı paketle ayrı dağıtılır; bildirimler paketin içinde ve `crates/cpplab/lisans/` altında |
| LLVM-MinGW | Apache-2.0 (LLVM istisnasıyla) ve bileşen lisansları; bazı başlıklar LGPL | Dağıtılmaz; yalnız geliştirme bilgisayarında. Bildirimler: `research/cpp-lab/lisans/` |
| Microsoft Visual C++ çalışma kitaplığı | Microsoft lisans koşulları | PraxByte dağıtmaz; eksikse öğrencinin onayıyla Microsoft'un sunucusundan iner |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) b13714 (Vulkan paketi) | MIT; pakette LLVM OpenMP kitaplığı da vardır (Apache-2.0, LLVM istisnasıyla) | Depoda ve uygulamada yok. Kurulum betiği dosyaları özetleriyle denetler, lisans dosyalarını yanına koyar |
| [Gemma 4 E4B](https://huggingface.co/google/gemma-4-E4B-it-qat-q4_0-gguf) (Q4_0 GGUF) | Apache-2.0 (model kaydı) | Depoda ve uygulamada yok. İsteğe bağlı yapay zekâ öğretmeni için elle kurulur |
| SQLite | Kamu malı | `rusqlite` ile derleme sırasında alınır |
| QuickJS-ng ve quickjs-emscripten | MIT | npm paketi olarak alınır; WebAssembly dosyası uygulamanın içinde dağıtılır |
| [Pyodide](https://pyodide.org/) 314.0.8 ve CPython 3.14.2 | MPL-2.0 ve PSF lisansı | npm paketi olarak alınır; WebAssembly dosyaları uygulamanın içinde dağıtılır |
| [MySQL Community Server](https://dev.mysql.com/) 8.4.11 | GPL-2.0 | Depoda ve uygulamada yok. Öğrenci isterse Oracle'ın sunucusundan indirilir |
| Microsoft SQL Server LocalDB | Microsoft lisans koşulları | Depoda ve uygulamada yok. Kullanıcı kurmuşsa kullanılır |
| React, Tauri, CodeMirror, Monaco Editor ve diğer paketler | Çoğunlukla MIT ve Apache-2.0; bazı Rust paketleri MPL-2.0 | Depoda yok; kilit dosyalarında sabittir. Sürümler ve lisanslar: [BAGIMLILIKLAR.md](docs/architecture/BAGIMLILIKLAR.md) |

Uygulama dağıtılırken lisans bildirimleri `node tools/surum/lisanslar.mjs <klasör>` ile üretilir. Metni paketinde bulunmayan bileşenler `tools/surum/ek-lisanslar/` içindedir.

Derslerde anılan kitap ve belgeler kaynak gösterilir; metinleri depoya kopyalanmaz. Bkz. [KAYNAKLAR.md](docs/education/KAYNAKLAR.md).
