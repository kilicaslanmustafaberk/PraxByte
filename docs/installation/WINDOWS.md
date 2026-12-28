# PraxByte Windows kurulum ve geri dönüş rehberi

0.9.9 bir doğrulama adayıdır. C ve C++ paketleri kurulum dosyasıyla gelmez ([gereksinimler](../architecture/BILESEN_YONETICISI.md)). İmzalı kurulum paketi yayımlanmadı. Kaynak derlemesi için [başlangıç rehberini](../development/BASLA.md) ve [sabit sürümleri](../architecture/BAGIMLILIKLAR.md) izle. Yeni bir Windows 11 x64 bilgisayarda standart kullanıcı hesabıyla deneme henüz gerekiyor.

## Paket içeriği

- Windows üzerinde WebView2 Runtime bulunmalı. Derleme için Rust MSVC, Windows SDK, Visual Studio C++ araçları, Git, Node.js ve npm gerekir.
- Derlemeden sonra praxbyte.exe, nasm ve Lisanslar aynı klasörde olmalı. Paket özetlerini dağıtımdan önce doğrula. [Üçüncü taraf kayıtlarını](../../UCUNCU-TARAF.md) incele.
- Dersler, yerel profil, SQLite, QuickJS ve Pyodide uygulamada gelir. Git laboratuvarı sanaldır. Gerçek Git karşılaştırması geliştirme testine aittir.
- C17, C++ öğrenci kodu ve Arduino benzetimi ortak WASI araç paketini kullanır. Paket Ayarlar → Bileşenler bölümünden kurulur ve yönetici onayı ister. Hazır C++ örnekleri de aynı paketle çalışır. [Kurulum betiği](../../crates/cpplab/kur/Kur-CppPaketi.ps1) yalnız geliştirme içindir. Özel sınama EXE’sini dağıtma.
- Model ve MySQL ayrı indirilir. İlk indirme için ağ, kurulum ve kullanım için disk alanı gerekir. Çevrimdışı denemede isteğe bağlı paketlerin hem bulunmadığı hem bulunduğu durumları dene.

## SQL motorları

| Motor | Görev | Sınama |
|---|---|---|
| SQLite | Bellekte hızlı sorgular | LIMIT ve örnek tablolar |
| MySQL | Ayrı yerel sunucu | Açılış, LIMIT, örnek veriler, sıfırlama ve kapanış |
| SQL Server LocalDB | Windows oturumuyla T-SQL | TOP, sistem işlevleri ve örnek tablolar. Gerçek motor doğrulaması bekliyor. |

SQL Server için [Microsoft LocalDB kurulumunu](https://learn.microsoft.com/en-us/sql/database-engine/configure-windows/sql-server-express-localdb?view=sql-server-ver17) izle. SQL Server 2025 Express kurulumunda LocalDB bileşenini seç. Lisansı ve gerekirse yönetici iznini kullanıcı değerlendirir. PraxByte kurulumu başlatmaz. Windows SQL Server ODBC sürücüsünü ve SqlLocalDB aracını denetle.

```powershell
Get-ChildItem "$env:ProgramFiles\Microsoft SQL Server\*\Tools\Binn\SqlLocalDB.exe"
Get-OdbcDriver -Name 'SQL Server' -Platform '64-bit'
SqlLocalDB versions
SqlLocalDB info
```

Komut bulunmazsa ilk satırda görünen tam yolu kullan. [SqlLocalDB komutları](https://learn.microsoft.com/en-us/sql/tools/sqllocaldb-utility?view=sql-server-ver17) kurulu sürümü ve örnek durumunu gösterir. Ayrı bir test hesabında PraxByteLab adının kişisel bir örnek için kullanılmadığını doğrula. Uygulamada SQL Server’ı aç, ardından `SqlLocalDB info PraxByteLab` ile durum ve kanal adını kontrol et. Kanal yoksa örneğin açılışını, bağlantı kurulamıyorsa sürücü ve Windows kullanıcı bağlamını incele. Başka bir örneği silme veya durdurma.

Depo kökünde `node tools/sql-motor/dene.mjs sqlserver` ile motor farklarını ve örnek verileri dene. Uygulamadan örnek tabloyu sorgula, test verisini sıfırla, kapatıp yeniden aç. SQLite sonucu bu denemenin yerine geçmez.

## Geçiş öncesi kontrol

Uygulama kapalıyken [profil yedeği](../../tools/surum/Profil-Yedegi.ps1) ile ayarlar ve veri klasörünü yedekle, Dogrula işlemiyle denetle. Varsayılan profil %APPDATA% altında app.praxbyte.desktop dizinindedir. %LOCALAPPDATA% altındaki model ve MySQL verileri ayrı tutulur. Profil yedeği bunları içermez.

Önce yapay profille [güncelleme betiğinin](../../tools/surum/Gunluk-Surum.ps1) Sinama kipini kullan. Önceki uygulamayı ve yedeği koru. Gerekirse kapalı uygulamada önceki EXE, nasm ve Lisanslar üçlüsünü birlikte geri getir. Profil geri yükleme gerekiyorsa önce güncel veriyi ayrıca yedekle. Kısayol hedefini ve dosya özetlerini yeniden doğrula. Bu işlemleri gerçek kullanıcı verisiyle test etme.

## Dağıtım öncesinde

Temiz makinede Türkçe ve farklı alfabelerden karakter içeren yolları, çevrimdışı ilk açılışı, profil geri yüklemeyi, yükseltmeyi ve geri dönüşü dene. Kod imzalama, lisans, dağıtılacak bileşenler ve güncelleme yöntemi proje sahiplerinin kararıdır.

## Salt okunur ön kontrol

Depo kökünde 64 bit PowerShell ile `./tools/surum/OnKosullar.ps1 -Aday <paket-klasörü>` çalıştır. [WebView2 kayıt denetimi](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/distribution) ve dosya varlığı kontrol edilir. Varsayılan konumlardaki isteğe bağlı araçlar ayrıca listelenir. Visual C++ çalışma zamanı dosyaları derleyici veya yerel model için gerekebilir. Denetim kurulum yapmaz, dosya bütünlüğünü veya çalışmayı kanıtlamaz. Kaldırmada yalnız uygulama dosyalarını ve ilgili kısayolu ayır. Profil, yedek, model ve veritabanlarını koru. Ortak çalışma zamanlarını kaldırma.

## Arduino benzetimi

[Arduino başvurusuna](https://docs.arduino.cc/language-reference/en/variables/data-types/int) göre ATmega tabanlı Uno kartında `int` 16 bittir. Masaüstü benzetiminde 32 bittir. Taşma ve bellek boyutu alıştırmalarını buna göre yorumla. Kartın bellek sınırı, kesmeleri ve donanım yazmaçları bire bir modellenmez. Zamanlama ve servo hareketi yaklaşıktır.
