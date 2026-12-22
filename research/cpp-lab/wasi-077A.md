# 0.7.7A | WASI prototipi ve mimari karşılaştırması

22.12.2026. Araştırma belgesidir; ürün kodu değişmedi, `KULLANICI_KODU` kapalıdır. Ölçümler bu bilgisayarda alındı (Windows 11, 24 mantıksal işlemci). Ölçülmeyen şeyler ayrıca belirtilmiştir.

## 1. Denenen yapı

Kaynak kod → `clang` (AppContainer 1) → `wasm-ld` (AppContainer 2) → `wasi-kosucu` (AppContainer 3) → konuk program (WebAssembly).

- Derleyici: WASI SDK 35.0 (Clang 23.1.6, wasi-libc, libc++), hedef `wasm32-wasip1`. SHA-256 GitHub sürüm kaydıyla doğrulandı.
- Çalışma ortamı: Wasmtime 48.0.12. 48, uzun süreli destek (LTS) sürümüdür; güvenlik düzeltmeleri 24 ay geri taşınır. `wasi-kosucu` yaklaşık 330 satırlık kendi kodumuzdur.
- `wasmtime-wasi` kitaplığı bilerek kullanılmadı. Koşucu yalnız girdi, çıktı, saat, rastgele sayı ve çıkış işlevlerini sağlar. Dosya, ağ ve süreç kodu ikilide yoktur.
- Süre, CPU, çıktı ve bellek sınırını ürünün mevcut yalıtım katmanı (`crates/cpplab/src/kum.rs`) değişmeden uygular.
- Mevcut LLVM-MinGW paketi WebAssembly hedefini içermez (`--print-targets`: yalnız ARM, AArch64, x86, NVPTX) ve `wasm-ld` taşımaz. Ayrı paket gerekir.
- `wasmi` 2.0.6 elendi: exception (istisna) önerisini desteklemiyor.

Yeniden üretme (`research/cpp-lab` içinde): `Hazirla-WASI.ps1`; `wasi/kosucu` ve `wasi/surucu` için `cargo build --release`; `subst W: <arac klasörü>`; `WASI_KOK=W:\wasi-sdk-35-cekirdek`; `wasi-surucu hazirla | uyum | guvenlik | etkilesim | olcum`; `subst W: /D`. Sürücü harfi yalnız denemede gerekir: LLVM kendi yolunu `GetLongPathNameW` ile çözer ve AppContainer kullanıcı profili üstünü listeleyemez (0053). Program Files altındaki pakette bu sorun yoktur.

## 2. Uyumluluk

| Konu | Sonuç |
|---|---|
| 30 hazır örnek (3 proje çözümü dahil) | 30/30 beklenen çıktı; ayrıca 6 kötü girdide yerel derlemeyle aynı çıktı, hata metni ve çıkış kodu |
| C++20: concept, ranges, `<=>`, span, optional, variant, map, akıllı işaretçi, RAII, şablon | Yerel derlemeyle bayt bayt aynı çıktı |
| Exception | Çalışıyor. `-fwasm-exceptions -mllvm -wasm-use-legacy-eh=false -lunwind` gerekir |
| Türkçe UTF-8 çıktı, girdi, hata sütunu | Doğru; `tani.rs` ayrıştırıcısı değişmeden çalışıyor |
| Etkileşimli girdi, EOF, durdurma, süre sınırı | 7/7; Türkçe satır gidiş-dönüş 0,1 ms, durdurma 4 ms |
| `std::thread` | Derlenir, çalışınca durur. Müfredatın bu bölümü çalıştırılamaz |
| Dosya işlemleri | Açma reddedilir (bugünkü yerel yapıda da yazma kapalı) |

Veri türü farkları (WASI / yerel): `size_t` ve işaretçi 4 / 8 bayt, `wchar_t` 4 / 2, `long double` 113 / 64 bit hassasiyet. `int`, `long`, `long long` aynıdır (4, 4, 8). `sizeof(int*)` gösteren derslerde bu fark açıkça yazılmalıdır.

**Eğitim doğruluğu için önemli bulgu.** WebAssembly'de 0 adresi geçerli bellektir: boş işaretçiye yazma sessizce geçer, yerelde program çöker. Derlemeye `-fsanitize=undefined -fsanitize-trap=undefined` eklenince boş işaretçi, sabit dizi sınırı ve sıfıra bölme programı durdurur. Bu seçenekle 30/30 örnek yine doğru çalıştı; modül %4 büyüdü. Serbest kod açılırsa bu seçenek zorunlu sayılmalıdır. Koşucu hangi kuralın bozulduğunu söyleyemez, yalnız "tanımsız davranış ya da abort" der.

## 3. Güvenlik: derleme ve çalıştırma ayrı

| Konu | Çalıştırılan program | Derleyici ve bağlayıcı |
|---|---|---|
| `Global\` adlı nesne | Kapandı: konuk Windows işlevi çağıramaz. `windows.h` yok; elle yazılan `env::CreateMutexW` içe aktarımı modül kurulurken reddedildi | Açık: derleyici süreci bu hakkı taşır. Kullanmak için Clang'da kod çalıştırma açığı gerekir |
| Dosya | Okuma ve yazma reddedildi (5 yol) | Paket ve iş klasörü dışı reddedildi (`#include`, `__has_include`) |
| Ağ | İşlev yok, soket kodu derlenmedi | AppContainer'da ağ yeteneği yok; loopback dışı arayüz hâlâ sınanmadı |
| Disk | Yazma yok | Gözetimli 128 MiB; kesin kota değil |
| CPU, süre, çıktı | 2 sn, 3 sn, 64 KiB uygulandı | 10 sn, 15 sn uygulandı; şablon ve `constexpr` bombası 1,6 sn içinde hata verdi |
| Bellek | Konuk 64 MiB, süreç 128 MiB; `malloc` düzgün başarısız oldu | 1 GiB; 2 GiB dizi "out of memory" ile bitti |
| Süreç açma | `system` bağlanamadı | Alt süreç yasağı sürüyor |
| Kalıntı | Klasör 0, profil 0 | Aynı |

WebAssembly tek başına yeterli sayılmamalıdır. Wasmtime 4 ve 17 Aralık 2026'da düzeltme yayımladı; ikisi kritik Cranelift açığıydı. 48.0.12 bunları içerir. Bu yüzden koşucu da AppContainer içinde çalışır: kaçış için iki bağımsız sınırın aşılması gerekir. Yeni açıklar için sürüm takibi kalıcı bir bakım işidir.

Denenmeyenler: fuzzing, yan kanal (Spectre), Windows 10, loopback dışı ağ, Clang'ın kendisine yönelik saldırı.

## 4. Ölçüm (5 tekrar, ortanca, ms)

| Örnek | WASI derle / bağla / çalıştır | Yerel derle / bağla / çalıştır |
|---|---|---|
| merhaba-dunya | 607 / 153 / 88 | 256 / 49 / 24 |
| stl-siralama | 944 / 152 / 92 | 431 / 50 / 24 |
| proje-envanter | 795 / 152 / 91 | 353 / 48 / 24 |

İlk koşu ortancadan en çok 5 ms farklıydı; dosya önbelleği sıcaktı. Bilgisayar yeniden başlatıldıktan sonraki ilk derleme ölçülmedi. 5 milyona kadar asal toplamı 215 / 91 ms. Çalışma tepe belleği 72–79 MiB (çeviri dahil) / 0,6 MiB. Program boyutu 258–302 KiB / 1,4–1,5 MiB.

Paket: WASI 163 MiB + koşucu 11 MiB; yerel 338 MiB.

## 5. Seçenekler

| | A. Bugünkü yerel | B. Güçlendirilmiş yerel | C. Yalnız WASI | D. Hibrit: WASI + AppContainer |
|---|---|---|---|---|
| `Global\` (çalışan program) | Açık | Belgelenmiş çözüm bulunamadı (0062) | Kapalı | Kapalı |
| Sınır sayısı (çalışan program) | 1 | 1 | 1 | 2 |
| Uyumluluk | Tam | Tam | 30/30; thread yok, 32 bit | C ile aynı |
| Derle + bağla + çalıştır | 0,33–0,51 sn | Aynı | Ölçülmedi, D'ye yakın beklenir | 0,85–1,19 sn |
| Paket | 338 MiB | 338 MiB | ~174 MiB | ~174 MiB |
| Bakım | LLVM-MinGW | LLVM-MinGW + özel kod | WASI SDK + Wasmtime | C ile aynı, yalıtım kodu zaten var |

**Öneri: D.** Açık kalan `Global\` ve disk maddelerini çalışan program için yapı gereği kapatan, iki sınırlı ve mevcut yalıtım kodunu değiştirmeden kullanan tek seçenektir. Maliyeti çalıştırma başına yaklaşık 0,6 saniyedir. Hazır örnekler geçiş süresince yerel derleyicide kalabilir; iki paket birlikte yaklaşık 512 MiB tutar. Uzun vadede tek pakete (WASI) inmek ayrı bir karardır.

## 6. Açılıştan önce kapanması gerekenler

1. Kullanıcı kararı (`KULLANICI_KODU`) ve WASI paketinin Program Files'a kurulması (yönetici ister).
2. Visual C++ çalışma zamanı: `clang.exe` ve `wasm-ld.exe`, `MSVCP140.dll`, `VCRUNTIME140.dll` ve `VCRUNTIME140_1.dll` ister. Temiz Windows'ta bulunmayabilir; pakete eklenmesi ve dağıtım koşulu incelenmelidir. Temiz makinede denenmedi.
3. Lisans: WASI SDK arşivinde lisans metni yok. LLVM (Apache-2.0 WITH LLVM-exception), wasi-libc (Apache-2.0/MIT, musl parçaları MIT) metinleri kaynak depolardan eklenmelidir. Koşucunun Rust bağımlılıkları izin verici lisanslıdır (Apache-2.0 WITH LLVM-exception, MIT, Unicode-3.0, Zlib, Unlicense/MIT).
4. Loopback dışı ağ sınaması, Windows 10 denemesi ve bağımsız güvenlik incelemesi.
5. Ders metinlerinde 32 bit işaretçi ve `size_t` notu.

Kaynaklar: github.com/WebAssembly/wasi-sdk (README, CppExceptions.md, sürüm 35), github.com/bytecodealliance/wasmtime (stability-release.md, güvenlik duyuruları, v48.0.12), github.com/wasmi-labs/wasmi (README).
