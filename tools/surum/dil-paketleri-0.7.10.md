# C++ dil paketleri ve dağıtım seçenekleri (0.7.10C)

22.12.2026. Ölçümler geliştirme makinesindendir. Dağıtım kararı verilmedi; bu belge kararı hazırlar.

## İki paket

| | Yerel (`cpp-llvm-mingw-20261215`) | Öğrenci (`cpp-wasi-35`, sürüm 35-1) |
| --- | --- | --- |
| Görevi | Hazır örnekleri Windows programına çevirir | Öğrenci dosyasını WebAssembly'ye çevirir ve çalıştırır |
| Kaynak | LLVM-MinGW 20261215 (LLVM 23.1.8) | WASI SDK 35 (LLVM 23.1.6) ve PraxByte koşucusu (Wasmtime 48.0.12) |
| Açılmış boyut | 324,9 MiB, 5204 dosya | 129,5 MiB, 1617 dosya |
| ZIP (Deflate) | 79,9 MiB | 50,0 MiB |
| XZ (LZMA2 ve x86 süzgeci) | 44,9 MiB | 26,3 MiB |
| Hızlı denetim (her derlemeden önce) | 221 ms | 77 ms |
| Tam SHA-256 denetimi, dosyalar önbellekteyken | 665 ms (ilk 719) | 241 ms (ilk 268) |
| Sistemden beklenen | Yok | Microsoft Visual C++ çalışma kitaplığı (MSVCP140, VCRUNTIME140, VCRUNTIME140_1) |

Bilgisayar yeni açıldığında, dosyalar diskten ilk kez okunurken geçen süre ölçülmedi; bu süre daha uzun olacaktır.

**Öğrenci paketinin içeriği:** `clang.exe`, `wasm-ld.exe`, clang başlıkları, `wasm32-wasip1` için libc, istisna destekli libc++, libc++abi, libunwind ve compiler-rt, PraxByte koşucusu, iki lisans dosyası, sürüm ve özet bildirimi. WASI SDK'nın tamamı (indirilen arşiv 643 MiB) dağıtılmaz. Koşucu statik bağlandığı için ek DLL istemez.

## Seçenekler

| Ölçüt | A · Ayrı iki paket | B · Tek birleşik paket | C · İsteğe bağlı paketler |
| --- | --- | --- | --- |
| İndirme (XZ) | 44,9 + 26,3 MiB | 71,2 MiB | Seçilen kadar |
| Ortak dosya kazancı | Yok | Yok: içeriği aynı tek dosya bulunmadı | Yok |
| Güncelleme | Biri değişince yalnız o indirilir | Her değişiklikte 71,2 MiB | A ile aynı |
| Doğrulama | Öğrenci paketi yalnız ilk öğrenci derlemesinde | Her açılışta ikisi birden, yaklaşık 0,9 sn | A ile aynı |
| Yetki ayrımı | Koşucu derleyici paketini okuyamaz | Klasör izinleri ayrıca bölünmeli | A ile aynı |
| Çevrimdışı kullanım | Evet | Evet | Evet; seçilmeyen paket sonradan ayrıca alınır |

**Öneri:** A paketleri, C kurulum biçimiyle. Paketler ayrı kalsın, kurulumda ikisi de seçilebilsin. Birleştirmek yer kazandırmıyor, güncellemeyi ve yetki ayrımını zorlaştırıyor. Uygulama bugün bu yapıya göre yazıldı: her paketin sürümü ve bildirim özeti ayrı sabittir.

**Kullanıcı kararı gerektirebilecek ek bilgi:** Öğrenci paketi 39 hazır örneğin tamamını da aynı çıktıyla çalıştırdı. İleride tek paketle (26 MiB indirme) yetinmek mümkündür. Bedeli, derlemenin yaklaşık 0,6 sn yerine 1,1 sn sürmesi ve öğrencinin gerçek Windows programı görmemesidir. Onaylı karar iki ortamı korumaktır; değiştirilmedi.

## Paket eksik ya da bozuksa

| Durum | Sonuç |
| --- | --- |
| Paket klasörü yok, sürüm farklı, dosya eksik, tek bit değişmiş, dosya yarım, fazladan DLL var, bildirim değişmiş | Derleme başlamaz, neden Türkçe yazılır (yapay kopyada denendi) |
| Yalnız öğrenci paketi sorunlu | Hazır örnekler çalışır; öğrenci dosyası düzenlenir ama çalışmaz, yerel derleyiciye geçilmez |
| Yerel paket sorunlu | Laboratuvarda çalıştırma kapanır; dersler, dosyalar, 8086 laboratuvarı etkilenmez |
| Visual C++ kitaplığı yok | Eksik DLL adıyla söylenir (birim düzeyinde; kitaplıksız temiz makinede denenmedi) |

Hızlı denetim boyut ve dosya listesine bakar; aynı boyutta değişmiş dosyayı yalnız tam denetim yakalar. Tam denetim oturum açılışında ve ilk öğrenci derlemesinde yapılır, ardından çalıştırılabilir dosyalar oturum boyunca kilitlenir.

## Lisans durumu

- Uygulamanın 269, koşucunun 86 bileşeninin hepsinin lisans metni dökümde var. Paketinde metin bulunmayan bileşenler için metin, aynı sürümün resmî deposundan alındı; kaynaklar `ek-lisanslar/KAYNAKLAR.md` içinde.
- LLVM, libc++, compiler-rt: Apache-2.0, LLVM istisnasıyla. wasi-libc: çoklu lisans, musl bölümü MIT. Wasmtime: Apache-2.0, LLVM istisnasıyla. Metinler paketin içindedir.
- **Kesinleşmedi:** Visual C++ kitaplığının nasıl sunulacağı. DLL'leri paketle dağıtmak Microsoft'un yeniden dağıtım koşullarına bağlıdır; hukuki değerlendirme yapılmadı. Bugün yalnız sistemde bulunup bulunmadığına bakılır.

## Kurulum betikleri

`crates/cpplab/kur/Kur-CppPaketi.ps1 -Tur Yerel|Wasi` ve `Kaldir-CppPaketi.ps1 -Tur …`. Yönetici yetkisi ve Program Files gerektirdiği için `Wasi` türü çalıştırılmadı; sözdizimi ve sabitlerinin Rust ile aynı olduğu denetlendi. Paket klasörünün üst klasörleri AppContainer tarafından listelenebilir olmalıdır; Program Files bu koşulu sağlar, kullanıcı klasörü sağlamaz.

## Başka diller

Her paket aynı bildirim biçimini kullanır: ad, sürüm, hedef, çalıştırılabilir dosyalar, dosya özetleri. Yeni bir dil kendi paketiyle aynı doğrulama ve kilitleme işlevlerini kullanabilir. Bunun için genel bir eklenti çatısı kurulmadı.
