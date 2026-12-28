# Bileşen yöneticisi gereksinimleri

28.12.2026 · 0135 ve 0135-B. Ne gerektiğini ve bugün ne olduğunu yazar. Ayarlar → Bileşenler bütün araçların durumunu, sürümünü, lisansını ve kurulum koşulunu tek listede gösterir (`apps/desktop/src/bilesen/`). C, C++ ve Arduino paketi bu ekrandan indirilir, dosyadan kurulur, doğrulanır, onarılır ve kaldırılır (`apps/desktop/src-tauri/src/bilesen.rs`). MySQL ve yapay zekâ kendi ekranlarında yönetilir.

## Sorun

Kurulum dosyası temiz bir bilgisayarda uygulamayı kurar ama C, C++ ve Arduino kodunu çalıştıran araç paketini getirmez. 0135'e kadar paket yalnız depodaki PowerShell betiğiyle kurulabiliyordu; sıradan öğrenci bunu yapamazdı. Artık tek düğme ve bir Windows onayı yeterlidir.

## Bugünkü durum

| Bileşen | Hangi özellik | Kurulumla gelir mi? | Uygulama içinden | Boyut |
|---|---|---|---|---|
| WebView2 | Bütün arayüz | Yoksa kurulum indirir | Gerekmez | Ölçülmedi |
| NASM | 8086 laboratuvarı | Evet | Gerekmez | Kurulumun içinde |
| Python, Git, SQLite, JavaScript, web | Kendi laboratuvarları | Evet | Gerekmez | Kurulumun içinde |
| WASI araç paketi | C, C++, Arduino kodu ve hazır örnekler | Hayır | İndirir, dosyadan kurar, doğrular, onarır, kaldırır | İndirme 50 MB, kurulu 134 MB |
| LLVM-MinGW paketi | Yok; yalnız geliştirme bilgisayarında hazır örnekleri Windows programı olarak çalıştırır | Hayır | Gerekmez ve yayımlanmaz | Kurulu 337 MB |
| MySQL motoru | MySQL sorguları | Hayır | İndirir, doğrular, kaldırır | İndirme 281 MB |
| Yapay zekâ motoru ve modeli | Yerel yardımcı | Hayır | İndirir, doğrular, kaldırır | Motor 31 MB; model seçime göre |
| SQL Server LocalDB | SQL Server sorguları | Hayır | Yok; Microsoft'un sitesinden kurulur | Ölçülmedi |
| Visual C++ kitaplığı | WASI paketinin clang ve wasm-ld araçları | Hayır | Eksikse Microsoft'un sunucusundan indirip kurar | İndirme 24 MB |

`praxbyte.exe` ve `nasm.exe` bu çalışma zamanına bağlı değildir; içe aktarma tabloları incelendi (0133). Temiz Windows'ta uygulama ve NASM ek çalışma zamanı olmadan çalıştı (0134).

## Hedef

1. **Tek yer.** Ayarlar'da her bileşen için ad, hangi derslerde işe yaradığı, kurulu mu, sürümü, diskte tuttuğu yer.
2. **Önce bilgi.** İndirmeden önce boyut, gereken boş yer, kaynak ve lisans görünür. Onaysız indirme başlamaz.
3. **Güvenli indirme.** Sabit adres, SHA-256 denetimi, yarım dosyadan sürdürme, vazgeçme. Doğrulanmayan dosya açılmaz. MySQL akışı bunu zaten yapıyor ve örnek alınır.
4. **Yarım kurulum olmaz.** Geçici klasöre açılır, doğrulanır, sonra yeniden adlandırılır. Hata olursa eski sürüm kalır.
5. **Kaldırma ve onarma.** Yalnız bileşenin kendi klasörü silinir. Öğrenci dosyası, veri tabanı ve profil korunur; kullanıcıya tutulan yer söylenir.
6. **İnternetsiz çalışma.** İndirme yapılamıyorsa hangi özelliğin kapalı, hangisinin açık olduğu yazar. Önceden indirilmiş paket dosyasından kurulabilir.
7. **Kendi ekranında yönlendirme.** Eksik bileşen laboratuvarda görülünce doğrudan ilgili satıra götüren düğme çıkar.
8. **Erişilebilirlik.** İlerleme ekran okuyucuya bildirilir, her işlem klavyeyle yapılır.

Karşılanan: 1'den 8'e kadar hepsi. Boş yer indirmeden ve kurulumdan önce ölçülür. C, C++ ve devre laboratuvarındaki eksik paket uyarısı "Bileşenler bölümünü aç" düğmesini taşır; paket kurulup Ayarlar kapatılınca laboratuvar kendiliğinden yeniden bağlanır.

## Kurulum neden başarısız oldu (0135-B)

Yönetici hakkıyla açılan ayrı süreç yalnız bir çıkış kodu verebilir. Neden ve Windows hata numarası bu koda sığdırılır (`src-tauri/src/bilesen/ariza.rs`). Arayüz nedeni Türkçe ve İngilizce anlatır (`src/bilesen/arizalar.ts`); hata kodu "Teknik ayrıntı" altındadır.

| Neden | Nasıl anlaşılır |
|---|---|
| Onay verilmedi | Windows 1223 |
| Yönetici izni alınamadı | Süreç Yöneticiler grubunda etkin değil; Windows 5 ya da 740; standart hesaplarda izin isteği kapalıyken 1260 |
| İzin penceresi (UAC) kapalı | `EnableLUA` 0 ve süreç yönetici değil. Yalnız okunur, değiştirilmez |
| Klasöre yazma izni yok | Yönetici sürecinde Windows 5 ya da 19 ve klasörde açık dosya yok |
| Yer yetersiz | Önceden ölçülen boş alan; Windows 39, 112, 1295 |
| Paket kullanımda | Windows 32 ya da 33; 5 ile birlikte klasörde açık dosya |
| Güvenlik politikası ya da programı | Windows 225, 226, 1260, 1625, 1643, 4551 |
| Microsoft kitaplığı kurulamadı ya da dosyası yok | Kurulumdan sonra kitaplığın hâlâ eksik olması; dosyadan kurmada dosyanın bulunmaması veya özetinin farklı olması |
| Paket bozuk ya da eksik | Boyut veya SHA-256 farkı; açılan dosyaların tam doğrulaması |
| Bilinmeyen | Yukarıdakilerin hiçbiri. Disk ya da izin sorunu denmez |

Yükseltme bayrağı tek başına yönetici hakkını göstermez: UAC kapalı Sandbox'ta kısıtlı süreçte de açık göründü. Bu yüzden Yöneticiler grubunun etkinliği de aranır. İletiler hiçbir durumda Windows güvenliğini kapatmayı önermez.

## İnternetsiz kurulum

1. İnterneti olan bir bilgisayarda paketi [yayın sayfasından](https://github.com/kilicaslanmustafaberk/PraxByte/releases/tag/derleyici-wasi-35-2) indir.
2. Hedef bilgisayarda Microsoft Visual C++ kitaplığı yoksa "Dosyadan kur" kutusunda yazan sabit Microsoft adresinden `VC_redist.x64.exe` dosyasını indir. Microsoft'un genel bağlantısı daha yeni bir sürüm verebilir; PraxByte özeti farklı dosyayı çalıştırmaz.
3. Dosyanın Özellikler → Dijital İmzalar bölümünde "Microsoft Corporation" yazdığını gör. Beklenen SHA-256 aynı kutudadır.
4. İki dosyayı aynı klasöre koy ve "Dosyadan kur" ile ZIP'i seç.

## Paketi yayımlama

1. `node tools/surum/derleyici-paketi.mjs <boş klasör>` paketi üretir. Koşucuyu bilgisayar yolları temizlenmiş olarak derler, paketi oluşturur, kullanıcı adı, yol, anahtar ve gereksiz dosya arar, lisans dosyalarını denetler; bulgu varsa durur.
2. Bildirim özeti `paket.rs` ve `Kur-CppPaketi.ps1` dosyalarına, ZIP boyutu ve özeti `bilesen.rs` dosyasına yazılır.
3. ZIP ve `SHA256SUMS.txt`, `derleyici-wasi-<sürüm>` etiketiyle **ön sürüm** olarak yüklenir ve "en son sürüm" işaretlenmez. Yayımlanan dosya değiştirilmez; yeni paket yeni etiket alır.

## Karar gerektiren konular

| Konu | Seçenekler | Öneri |
|---|---|---|
| WASI paketinin kurulum yeri | Program Files (yönetici onayı) ya da kullanıcı klasörü (onaysız) | Bugünkü yalıtım, paketin öğrenci hesabınca değiştirilememesine dayanıyor. Kullanıcı klasörü SECURITY.md incelemesi ister. Önce Program Files ve tek onay |
| Paketin barındırılması | Karar verildi (K88) | Ana deponun Releases bölümünde ön sürüm |
| Kurulumun içine koymak | Evet ya da isteğe bağlı bileşen | İsteğe bağlı. Kurulum bugün 17,6 MB; paket onu birkaç kat büyütür |

## Kabul denemesi (0135)

Windows Sandbox'ta (Windows 11, geliştirme aracı ve Visual C++ kitaplığı yok) yayımlanan paketle yapıldı.

| Deneme | Sonuç |
|---|---|
| Paket yokken C++ laboratuvarı | Eksikliği ve kurulacağı yeri yazar |
| İndirmeyi yarıda kesme ve sürdürme | Kaldığı yerden sürdü |
| Yönetici onayına yanıt vermeme (Windows iki dakikada reddeder) | "Yönetici onayı verilmedi. Hiçbir şey değişmedi." |
| İndirip kurma, Microsoft kitaplığıyla birlikte | Kuruldu; C, C++ ve Arduino programları çalıştı |
| Ağ bağdaştırıcısı olmadan dosyadan kurma | Kuruldu; aynı programlar çalıştı |
| Bozuk ZIP | Reddedildi, Program Files'a yazılmadı |
| Kurulu pakette bir dosyayı bozma, doğrulama, onarma | Yakalandı ve onarıldı |
| Kaldırma | Paket klasörü silindi, öğrenci kayıtları durdu |

Sandbox'ta UAC kapalı gelir; onay denemesi için Sandbox içinde açılmalıdır. 0135'te bu durum "Program Files klasörüne yazılamadı" diye anlatılıyordu; 0135-B ile gerçek neden yazılır.

Gerçek standart (yönetici olmayan) Sandbox hesabıyla, 0135-B:

| Deneme | Sonuç |
|---|---|
| Uygulamanın kurulması ve kullanılması | Yönetici izni istemedi; 18 öğrenci kaydı oluştu ve sonuna kadar eksilmedi |
| Standart hesapta izin isteği kurumca kapalı | "Yönetici izni gerekiyor" ve okul bilgisayarı önerisi; inen 75 MB durdu |
| İzin penceresine yanıt vermeme | "Yönetici izni verilmediği için kurulum yapılmadı"; inen 75 MB durdu |
| Aynı komutun Sandbox'ın sistem hesabıyla çalıştırılması | Microsoft kitaplığıyla 246 saniyede kuruldu; C++, C ve Arduino programları standart hesapta çalıştı |
| Dolu disk (200 MB boş) | Kurulum başlamadan "yer yetersiz" sonucu; klasör oluşmadı |
| Paketin bir dosyası açıkken yeniden kurma | "Kullanımda" sonucu; paket değişmedi |
| Kurulum sürecini dosyalar açılırken iki kez öldürme | Kurulu paketin 1617 dosyası aynı kaldı. Yarım klasör sonraki kurulum ya da kaldırmaya kadar diskte durur |
| Çalışan paket varken indirmeyi %30'dan sonra durdurma | Paketin bütün dosyaları doğru; indirme sürdürülebilir |
| UAC kapalı oturum | Hiç indirmeden "izin penceresi kapalı" |

Denenmedi: Windows 10, gerçek ikinci bilgisayar, standart hesapta başka bir yöneticinin parolasının yazılması.
