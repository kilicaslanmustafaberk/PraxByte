# Üçüncü taraf bileşenler

Bu liste depodaki kaynaklar ve derlenen uygulama için bir yol göstericidir; hukukî değerlendirme değildir. PraxByte'ın kendi kodu için lisans seçilmedi.

| Bileşen | Lisans | Depodaki durumu |
|---|---|---|
| [MartyPC](https://github.com/dbalsom/martypc) (`marty_core`) | MIT, Copyright 2022-2026 Daniel Balsom | Kaynağı depoda yok; hazırlık betiği indirir. `crates/lab8086/yama/` içindeki yamalar bu koddan alıntı taşır. Lisans metni: [LICENSE-MartyPC.txt](crates/lab8086/yama/LICENSE-MartyPC.txt) |
| [NASM](https://www.nasm.us/) 3.02 | BSD-2-Clause | Depoda yok; hazırlık betiği indirir ve özetini doğrular. Derlenen uygulamanın yanında kendi lisans dosyasıyla durur. |
| LLVM-MinGW, WASI SDK, Wasmtime | Apache-2.0 (LLVM istisnasıyla) ve bileşen lisansları; bazı başlıklar LGPL | Depoda yok. Bildirimler: `crates/cpplab/lisans/`, `research/cpp-lab/lisans/` |
| SQLite | Kamu malı | `rusqlite` ile derleme sırasında alınır |
| React, Tauri, CodeMirror, Monaco Editor ve diğer paketler | Çoğunlukla MIT ve Apache-2.0; bazı Rust paketleri MPL-2.0 | Depoda yok; kilit dosyalarında sabittir. Sürümler ve lisanslar: [BAGIMLILIKLAR.md](docs/architecture/BAGIMLILIKLAR.md) |

Uygulama dağıtılırken lisans bildirimleri `node tools/surum/lisanslar.mjs <klasör>` ile üretilir. Metni paketinde bulunmayan bileşenler `tools/surum/ek-lisanslar/` içindedir.

Derslerde anılan kitap ve belgeler kaynak gösterilir; metinleri depoya kopyalanmaz. Bkz. [KAYNAKLAR.md](docs/education/KAYNAKLAR.md).
