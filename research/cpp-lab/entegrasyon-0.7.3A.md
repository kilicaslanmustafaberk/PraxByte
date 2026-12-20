# 0.7.3A C++ çalıştırma entegrasyonu: teknik zemin

20.12.2026 · Claude Code · Öneri. Ana uygulamaya henüz bağlanmadı, yeni arayüz yok. Kaynak: `research/cpp-lab/kum-cpp` (0.7.2C/D), Raporlar/0053 ve 0054. Örnek alınan mevcut düzen: `apps/desktop/src-tauri/src/lab.rs` (8086 laboratuvarı, K46). K24 ve K32 değişmez.

## Başlamadan önce verilmesi gereken kararlar

1. **Paket yeri.** clang açılışta kendi yolunu `GetLongPathNameW` ile çözüyor. Bu işlev 8.3 biçimine uyan her yol parçası (ör. `Users`) için üst klasörü listeliyor. AppContainer `C:\` kökünü listeleyemediğinden kullanıcı profili altındaki (`%LOCALAPPDATA%` dahil) hiçbir yolda yalıtılmış clang açılmıyor (0053, ölçüldü). Seçenekler:
   - A. `C:\Program Files\PraxByte\Paketler\…` (makine geneli kurulum, kurulumda bir kez yönetici onayı). Windows'un hazır izinleri yeterli.
   - B. `C:\` altında 8.3'e uymayan adlı kullanıcı klasörü (ör. `C:\PraxByte Paketleri\`), devralma kapalı, yalnız kullanıcı + SYSTEM + Yöneticiler + PraxByte araç zinciri yeteneği. Yönetici gerekmez. 0053 deneyi bu biçimde geçti.
   - C. Kullanıcı profili altında kalıp derleyiciyi AppContainer dışında çalıştırmak. Önerilmez: alt süreç yasağı kalır ama dosya okuma sınırı kaybolur.
   Öneri: A, kurulum yönetici gerektirmeyecekse B. Karar kullanıcıya aittir.
2. **Paket edinimi.** Bu aşamada indirme arayüzü yok. Paket kullanıcı tarafından ayrı edinilip seçilen klasöre açılır; uygulama yalnız doğrular.
3. **Lisans.** `lisans-envanteri.md` açık maddeleri (LGPLv2.1 metni, üçüncü taraf bildirimleri) dağıtımdan önce kapanmalı.

## Bileşenler

| Katman | Dosya (öneri) | Görev |
|---|---|---|
| Rust çekirdek | `crates/cpplab` | `kum-cpp` içindeki `kum`, `arac`, `paket` modüllerinin ürün kopyası. Sınama komutları ve `Yalitim::Yok` kontrol yolu ürün derlemesine girmez (özellik bayrağı ile ayrılır, derleme betiği denetler, 8086'daki `hata-enjeksiyonu` gibi). |
| Tauri bağlantısı | `apps/desktop/src-tauri/src/cpplab.rs` | `CppState`, komutlar, olaylar, profil bağı. |
| TypeScript servis | `apps/desktop/src/lessons/cpplab.ts` | Tipli komut sarmalayıcıları, olay aboneliği, eski oturum sonuçlarını atma. |
| Arayüz | Sonraki aşama | Bu belgenin kapsamı dışında. |

## İşçi modeli

- Uygulama süreci içinde tek bir C++ oturum iş parçacığı. Derleme ve çalıştırma bu iş parçacığından `kum::calistir` ile ayrı süreçler olarak başlar. Aynı anda en çok bir derleme ve bir çalıştırma.
- Her adım ayrı AppContainer profili, ayrı iş nesnesi, alt süreç yasağı, yalnız üç boru ucu. Derleme ve bağlama `praxbyteCppAracZinciri` yeteneğini taşır; çalıştırma hiçbir yetenek taşımaz.
- Ayrı yardımcı EXE (işçi süreci) gerekmiyor: sınırlar iş nesnesindedir ve `KILL_ON_JOB_CLOSE`, ana süreç çökse bile çocukları kapatır (0053 `isci_kapanisi`). İleride uygulama sürecini de korumak istenirse aynı `kum` kodu ayrı bir işçi EXE'ye taşınabilir.
- Açılışta ve kapanışta `kum::artiklari_temizle` çağrılır (sahibi yaşamayan iş klasörü ve profiller).

## Tauri komutları (öneri)

Ön yüz yol, seçenek, ortam değişkeni veya çalıştırılabilir dosya belirleyemez. Bütün komutlar `oturum` kimliği alır; kimlik etkin profil oturumuna bağlıdır.

| Komut | Girdi | Çıktı |
|---|---|---|
| `cpp_durum` | — | paket var/yok/bozuk/yanlış sürüm, sürüm, doğrulama zamanı |
| `cpp_ac` | profil oturumu | `oturum` kimliği |
| `cpp_derle` | `oturum`, kaynak (UTF-8, en çok 256 KiB), istek kimliği | olay akışı + `DerlemeSonucu` |
| `cpp_calistir` | `oturum`, istek kimliği, standart girdi (en çok 16 KiB), isteğe bağlı satır satır girdi | olay akışı + `CalismaSonucu` |
| `cpp_girdi` | `oturum`, istek kimliği, metin | etkileşimli girdi (ikinci adım; ilk sürümde toplu girdi yeterli) |
| `cpp_iptal` | `oturum`, istek kimliği | onay; iş nesnesi sonlandırılır |
| `cpp_kapat` | `oturum` | çalışan işler iptal, klasörler silinir |

Olay: `pb-cpp-olay` yalnız ana pencereye, `{oturum, istek, tur: "stdout"|"stderr"|"durum"|"bitti", veri}`. Çıktı borusu en çok 64 KiB; aşılırsa iş durur ve `CiktiSiniri` döner. Canlı akış için okuyucu iş parçacığı parçaları (ör. 4 KiB veya 50 ms) olaya çevirir.

## Akışlar

- **Derleme isteği** — oturum ve istek kimliği doğrulanır → paket hızlı denetimi (varlık, boyut, fazla EXE/DLL; açılışta bir kez tam SHA-256) → işe özel kök → `arac::derle` (clang `-c` + `ld.lld`) → tanılar ayrıştırılır → EXE bellekte tutulur, derleme klasörü silinir.
- **Çalıştırma isteği** — son başarılı derlemenin EXE'si yeni `r\bin` klasörüne salt okunur kopyalanır → `arac::calistir` (3 sn duvar, 2 sn CPU, 128 MiB, 64 KiB çıktı, 16 MiB disk gözetimi) → sonuç.
- **Standart girdi** — ilk sürümde tamamı çalıştırmadan önce verilir ve boru kapatılır (EOF). Etkileşimli girdi için `kum` içinde girdi borusu açık tutulup `cpp_girdi` ile yazılır; süre sınırı bekleme sırasında da işler (öğrenci yazarken süre dolmaması için etkileşimli kipte duvar süresi uzatılmalı, CPU sınırı korunmalı).
- **Hata akışı** — stdout ve stderr ayrı borular; konsol ayrımı korunur.
- **Derleyici hata konumları** — LLVM biçimi `main.cpp:SATIR:SÜTUN: error: …`. `-fno-caret-diagnostics` ve `-fno-color-diagnostics` açık. Sütun UTF-8 bayt sırasıdır; editöre aktarırken satırın UTF-8 baytları UTF-16 konumuna çevrilir (Türkçe harf 2 bayt, sekme 1). Türkçe açıklama tanı anahtarına (`-fdiagnostics-format` yerine mesaj kalıbı veya `-fdiagnostics-show-option` ile uyarı adı) göre çevrimdışı tablodan gelir; eşleşme yoksa özgün İngilizce metin gösterilir.
- **İptal** — `cpp_iptal` atomik bayrağı kurar; döngü 1 ms içinde iş nesnesini sonlandırır. Ölçüm: çalıştırmada 1–2 ms, derlemede 6–8 ms (0053).
- **Oturum kimliği** — her yanıt ve olay `oturum` + `istek` taşır; ön yüz etkin olmayanları atar. Yeni derleme, aynı oturumdaki eski çalıştırmayı iptal eder.
- **Profil değişimi** — `lab.rs` ile aynı: profil oturumu değişince C++ oturumu kapanır, işler iptal edilir, klasörler silinir, eski kimlikle gelen istek reddedilir. Öğrenci kodu profil veritabanına yalnız mevcut taslak komutlarıyla yazılır; işçiye profil yolu verilmez.
- **Uygulama kapanışı** — kapatma onayı sırasında `cpp_kapat`; iş nesnesi tanıtıcıları kapanınca süreçler sonlanır. Ani kapanmada kalanları sonraki açılıştaki temizlik siler.
- **Paket bulunamadı** — `cpp_durum` bunu bildirir; derleme düğmesi kapalı, açıklama gösterilir. PATH'te başka derleyici aranmaz, MSVC'ye geri dönülmez.
- **Geçici dosya temizliği** — iş kökü `Calisma` düşünce silinir; işaret dosyası ve sahip PID + başlangıç zamanı adla taşınır.
- **Yalıtım kurulamadı** — `KumHata::Yalitim` kullanıcıya “güvenli çalışma ortamı kurulamadı, kod çalıştırılmadı” olarak gösterilir. Yalıtımsız deneme yoktur.

## İleride hata ayıklayıcı

Paket 23.1.8 `lldb-dap.exe` içeriyor (Python'a bağlı, çekirdeğe alınmadı). Hata ayıklama için: `-g -O0` ile DWARF, ayrı AppContainer'da `lldb-dap` + hedef süreç. lldb-server hedefi alt süreç olarak başlattığı için alt süreç yasağı yerine iş nesnesi süreç sayısı 2 ile sınırlanmalı; bu ayrı güvenlik denemesi gerektirir. Serbest LLDB komutu, betik ve ifade değerlendirmesi kapalı tutulur (0051).

## Sırayla uygulama adımları

1. `crates/cpplab` oluştur, `kum-cpp` modüllerini taşı, sınama komutlarını özellik bayrağıyla ayır; `cargo test` ile 12 sabit + 20 güvenlik sınamasını tekrar et.
2. Paket yeri kararını uygula; `cpp_durum` ve paket doğrulamasını bağla (bildirim özeti uygulamaya gömülü).
3. `cpp_ac`, `cpp_derle`, `cpp_iptal`, `cpp_kapat` ve olaylar; profil değişimi sınamaları (`lab.rs/tests.rs` örnek).
4. `cpp_calistir` toplu girdi; sonra etkileşimli girdi.
5. TypeScript servis katmanı ve birim sınamaları; arayüz ayrı aşama.
6. K24 ölçümü: oturum açılmadıkça iş parçacığı ve süreç yok; boştaki bellek değişmemeli.
