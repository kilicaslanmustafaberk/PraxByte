# LLVM-MinGW 20261215 teknik lisans envanteri

20.12.2026 · 0.7.2D · Claude Code. Bu belge teknik bir envanterdir; hukuki uygunluk görüşü veya dağıtım izni değildir. Ticari dağıtımdan önce hukuk incelemesi gerekir. Henüz dağıtım veya yayın yapılmadı.

**Kaynak arşiv** — `llvm-mingw-20261215-ucrt-x86_64.zip`, 190 743 735 bayt, SHA-256 `3A8A99A5…669A2797` (tamamı `Hazirla-LLVM.ps1` içinde). Resmî sürüm sayfası: <https://github.com/mstorsjo/llvm-mingw/releases/tag/20261215>. Yayıncı: GitHub Actions ile mstorsjo/llvm-mingw deposu. Proje imza, özet dosyası veya GitHub attestation yayımlamıyor (API sorgusu 404). Karşılaştırılan özet, GitHub'ın sürüm API'sinde verdiği `digest` alanıdır. Bu değer GitHub'ın yükleme anında hesapladığı özettir. İndirme yolunun bozulmadığını gösterir; derlemenin kaynak koddan doğru üretildiğini kanıtlamaz.

## Bileşenler

Sütun “Çekirdek”: 0.7.2D çekirdek paketinde (`kum-cpp paket-uret`) bulunup bulunmadığı.

| Bileşen | Sürüm | Resmî kaynak | Lisans (paketteki belgeye göre) | Korunacak bildirim | Çekirdek | Belirsiz veya açık |
|---|---|---|---|---|---|---|
| Clang, LLD, LLVM kitaplıkları (`clang-23.exe`, `ld.lld.exe`, `libLLVM-23.dll`, `libclang-cpp.dll`) | 23.1.8 (8bd1f7f0) | llvm.org, github.com/llvm/llvm-project | Apache-2.0 WITH LLVM-exception; eski kodda NCSA | `LICENSE.TXT` (iki lisans metni ve üçüncü taraf notu) | Evet | LLVM içindeki üçüncü taraf alt dizinlerinin kendi lisansları pakette ayrı dosya olarak yok |
| libc++, libc++abi, libunwind, compiler-rt builtins | 23.1.8 | llvm-project | Apache-2.0 WITH LLVM-exception | `LICENSE.TXT` | Evet | Derlenen öğrenci programına statik olarak girer. LLVM istisnası bu durumda bildirim yükünü kaldırır; yorum hukukçuya bırakıldı |
| MinGW-w64 başlıkları ve çalışma zamanı (`include/`, `x86_64-w64-mingw32/`) | Paket sürümüyle gelen (git sürümü belgelenmemiş) | mingw-w64.org | Çoğunlukla ZPL 2.1; bazı parçalar kamu malı, BSD, MIT | `x86_64-w64-mingw32/share/mingw32/COPYING*` | Evet | DirectX/DDK başlıkları ve Wine'dan alınan bazı başlık/IDL dosyaları LGPLv2.1+. Belgenin işaret ettiği `COPYING.LGPLv2.1` dosyası pakette yok. Dağıtımda LGPL metni eklenmeli ve kaynak sunma yükü incelenmeli |
| winpthreads | Pakete dahil | mingw-w64 | MIT ve BSD benzeri | `COPYING.winpthreads.txt` | Evet (`x86_64-w64-mingw32` altında) | Yok |
| winstorecompat | Pakete dahil | mingw-w64 | MIT | `COPYING.winstorecompat.txt` | Evet (dosya olarak) | Kullanılmıyor; yine de bildirim korunur |
| LLDB, lldb-dap, lldb-server | 23.1.8 | llvm-project | Apache-2.0 WITH LLVM-exception | `LICENSE.TXT` | Hayır (gelecek hata ayıklama bileşeni) | Python'a bağlı (`liblldb.dll` → `libpython3.14.dll`) |
| Python | 3.14 (gömülü) | python.org | PSF lisansı ve ekleri | `python/LICENSE.txt` | Hayır | Yalnız LLDB için. Python içindeki üçüncü taraf kitaplıkların ayrı bildirimleri ayrıca listelenmeli |
| libffi | Pakete dahil | sourceware.org/libffi | MIT | `python/share/libffi/LICENSE.txt` | Hayır | Python ile birlikte |
| BusyBox | Pakete dahil | busybox.net | GPLv2 | `busybox/LICENSE.txt` | Hayır | Dağıtılırsa karşılık gelen kaynak sunma yükümlülüğü doğar. Çekirdeğe alınmadı |
| GNU make | Pakete dahil (busybox altı) | gnu.org | GPLv3 | `share/make/COPYING.txt` | Hayır | GPLv3 kaynak sunma yükü. Çekirdeğe alınmadı |
| gendef | Pakete dahil | mingw-w64 | GPLv3 | `share/gendef/COPYING.txt` | Hayır | Çekirdeğe alınmadı |
| widl | Pakete dahil | mingw-w64 / Wine | ZPL ve LGPL parçalar | `share/widl/COPYING.txt` | Hayır | Çekirdeğe alınmadı |
| Diğer hedefler (aarch64, armv7, i686, arm64ec) | Pakete dahil | — | Yukarıdakiyle aynı | — | Hayır | x86_64 dışı; kanıtlanmış bağımlılık yok |

## Dağıtım öncesi açık işler

1. Çekirdek pakete LGPLv2.1 tam metni eklenmeli ve LGPL'li başlıkların kaynak sunma yükü değerlendirilmeli.
   - 0.7.3A (20.12.2026): Teknik kısım tamam. GNU'nun resmî metni (`https://www.gnu.org/licenses/old-licenses/lgpl-2.1.txt`, SHA-256 `20E50FE7…5D95`, 26.419 bayt) `research/cpp-lab/lisans/COPYING.LGPLv2.1` olarak saklandı. Paket üretimi bu dosyayı `x86_64-w64-mingw32/share/mingw32/` altına koyar ve bildirime ekler. mingw-w64 deposundaki ham dosya yolları erişilemediği için GNU kaynağı kullanıldı.
   - Kaynak sunma yükünün değerlendirilmesi hukukî konu olarak açık kalıyor.
2. LLVM'nin üçüncü taraf alt bileşenleri (ör. libc++ içindeki ryu, LLVM Support içindeki zlib benzeri parçalar) derlenmiş ikililerde varsa bildirimleri listelenmeli. Paket bu listeyi ayrıca sağlamıyor.
   - 0.7.3A: Paketteki ikililerde iz arandı. Bulunanlar: xxHash (BSD-2; libLLVM, libclang-cpp, ld.lld), BLAKE3 (CC0/Apache-2.0), ConvertUTF (Unicode bildirimi), Ryu (Boost 1.0; libc++).
   - Bunların metinleri `llvmorg-23.1.8` etiketinden birebir alındı ve `research/cpp-lab/lisans/UCUNCU-TARAF-BILDIRIMLERI.txt` dosyasında toplandı. Paket kökünde dağıtılıyor.
   - zlib ve zstd izine rastlanmadı.
   - Arama dize iziyle yapıldı; eksiksizlik hukukî inceleme gerektirir.
   - Paket üretimi bu iki dosyadan biri eksikse durur ve çıktıyı siler; bildirim özeti dosyaları kapsar.
3. Öğrencinin ürettiği EXE içine statik giren kitaplıklar (libc++, libunwind, compiler-rt, MinGW-w64 CRT) için PraxByte'ın öğrenciye bir bildirim göstermesi gerekip gerekmediği hukukçuya sorulmalı.
4. Hata ayıklama bileşeni eklenirse Python ve libffi bildirimleri, GPL araçlar eklenirse kaynak sunma yöntemi kayda geçmeli.
5. Bu envanter dosya adlarına ve paketteki lisans belgelerine dayanır. Her ikilinin kaynak kodu tek tek incelenmedi.
