# T-SQL ön hazırlığı (0.8)

22.12.2026. Araştırma, mimari öneri, müfredat taslağı ve yol haritasıdır. SQL Server kurulmadı, servis değiştirilmedi, uygulamaya SQL kodu eklenmedi. Buradaki seçimler öneridir; K19 "Araştırılacak" durumunda kalır.

Kanıt türleri: **[B]** resmî belgede okundu, **[Y]** bu bilgisayarda salt okunur bakıldı, **[V]** varsayım, denenmeden kesinleşmez.

## Kısa sonuç

- Önerilen motor: SQL Server Express **LocalDB**. Gerçek T-SQL çalıştırır, sürekli açık servis istemez, kullanıcının kendi hesabıyla açılır ve çevrimdışıdır.
- SQLite, T-SQL yerine gösterilmeyecek. LocalDB yoksa dersler okunur, sorgu çalıştırma kapalı olur ve nedeni yazılır.
- En büyük üç belirsizlik: kurulumun yönetici izni istemesi, dağıtım lisansı ve öğrenci sorgusunun dosya sistemine erişimi. Üçü de küçük bir prototiple ve lisans metniyle kapanmalıdır.

## Motor seçenekleri

| Seçenek | Artı | Eksi | Sonuç |
| --- | --- | --- | --- |
| LocalDB (Express'in özelliği) | Bağlanınca kendiliğinden açılır; veritabanı motorunun ikilileri bir kez kurulur; her uygulama kendi adlandırılmış örneğini kullanabilir [B] | MSI kurulumu; örnek sahibi tam yetkilidir; harmanlama (collation) örnek düzeyinde değişmez [B] | **Öneri** |
| SQL Server Express, tam kurulum | SQL Server Agent dışındaki çoğu araç; servis olarak çalışır | Sürekli servis, daha büyük kurulum, açılışta kaynak kullanımı | Yalnız LocalDB engellenirse |
| Bulut (Azure SQL ücretsiz katman) | Kurulum yok | Hesap ve internet ister; proje kuralına aykırı | Elendi |
| SQLite ya da başka gömülü motor | Küçük, kurulumsuz | T-SQL değildir: `TOP`, `TRY…CATCH`, değişkenler ve saklı yordamlar yok ya da farklıdır | T-SQL için elendi |
| Kendi T-SQL yorumlayıcımız | Tam denetim | Gerçek davranıştan sapar, büyük iş | Elendi |

### Sınırlar ve gereksinimler

| Konu | Bilgi | Kanıt |
| --- | --- | --- |
| Sürüm | SQL Server 2025'te LocalDB, Express indirmesinin içindedir | [B] |
| Veritabanı boyutu | Express'te en çok 50 GB; eğitim için fazlasıyla yeterli | [B] |
| İşlemci | 1 soket ya da 4 çekirdekten küçük olanı | [B] |
| Arabellek belleği | En çok 1.410 MB; `max server memory` ile düşürülmesi önerilir | [B], ayar [V] |
| Bellek | Express için en az 512 MB, önerilen 1 GB | [B] |
| Disk | Genel SQL Server kurulumu için en az 6 GB yazıyor. LocalDB'nin gerçek kapladığı yer bu belgede ayrı verilmiyor; ölçülecek | [B] / ölçüm yok |
| Windows | Windows 10 ve 11 Home, Pro; yalnız x64 | [B] |
| Bu bilgisayar | LocalDB kaydı yok. Diskin fiziksel sektörü 4096 bayt | [Y] |

**NVMe sektör riski.** Windows 11'de bazı NVMe diskler 4 KB'den büyük sektör bildirir ve LocalDB kurulumu ya da açılışı başarısız olur [B]. Microsoft'un çözümü kayıt defteri değişikliğidir. PraxByte bunu kendisi yapmamalı; sektörü önceden okuyup anlaşılır bir ileti göstermeli.

### Lisans

Express ücretsizdir ve indirme sayfası ISV'lerin yeniden dağıtımına uygun olduğunu söyler. Bu, lisans metninin yerini tutmaz; 2025 yeniden dağıtım koşulları bu araştırmada bulunamadı. Metin okunup onaylanana kadar öneri: MSI'yı PraxByte ile dağıtma, öğrenciyi Microsoft'un resmî indirme sayfasına yönlendir. İnternetsiz sınıflar için kurumun kendi indirdiği MSI kullanılabilir. Sessiz kurulumda lisans kabul değişkenini öğrenci adına PraxByte vermemelidir.

## Mimari önerisi

```
Editör → Tauri komutu (Rust) → sorgu işi → LocalDB "PraxByte" adlı özel örnek
                                   └ profil başına veritabanı (.mdf/.ldf ayrı klasörde)
```

1. **Dil paketi mantığı.** C++ paketinde olduğu gibi "SQL desteği kurulu mu?" sorusu ayrı bir durumdur. Yoksa uygulamanın geri kalanı etkilenmez.
2. **Özel örnek.** Otomatik `MSSQLLocalDB` örneği başka programlarla paylaşılır. PraxByte kendi adlandırılmış örneğini kurar; başkasının veritabanına dokunmaz.
3. **Profil başına veritabanı.** Ad, profil kimliğinden türetilir; öğrencinin yazdığı ad SQL metnine eklenmez. Dosyalar profil verisinden ayrı klasördedir (K19, K29).
4. **İki bağlantı.** Yönetim bağlantısı kurulum ve sıfırlama yapar. Öğrencinin sorgusu ayrı bağlantıda, yalnız kendi veritabanında yetkisi olan bir kullanıcıyla çalışır.
5. **Sınırlar.** Sorgu süresi (öneri 5 sn), satır (öneri 1.000), sonuç boyutu (öneri 1 MB) ve veritabanı boyutu (öneri 64 MB `MAXSIZE`) sınırlanır. İptal, TDS iptal iletisiyle yapılır; yanıt gelmezse bağlantı kapatılır. Resource Governor Express'te yoktur [B]; ağır sorguyu yalnız bu sınırlar durdurur.
6. **Kapanış.** Son laboratuvar kapanınca örnek durdurulur; artık süreç sınaması C++'taki gibi yapılır.

### Güvenlik

LocalDB örneğinin sahibi örnek üzerinde tam yetkilidir ve süreç Windows kullanıcısının haklarıyla çalışır. Yetki azaltılmazsa öğrenci sorgusu bilgisayardaki dosyaları okuyabilir. Bu yüzden:

- Öğrenci oturumu `EXECUTE AS USER = '…' WITH NO REVERT` ile daraltılır; bu bağlam oturum bitene kadar geri alınamaz [B]. Veritabanı kullanıcısına geçince sunucu düzeyindeki yetkilerin düştüğü sınanmalıdır [V].
- `BULK INSERT` için gereken `ADMINISTER BULK OPERATIONS` [B], `xp_cmdshell`, `OPENROWSET`, `CREATE ASSEMBLY`, bağlı sunucu ve `BACKUP/RESTORE` için ret sınamaları yazılır.
- C++ laboratuvarındaki AppContainer sınırı burada **yoktur**. Motor AppContainer dışında çalışır; bu fark SECURITY.md'ye yazılmadan özellik açılmamalıdır.
- Öğrenci sorgusu komut metnine eklenmez. Çalıştırılan metin öğrencinin kendisidir; yönetim komutları her zaman ayrı bağlantıdadır.

### Sıfırlama

Express'te her yerde çalışacak en basit yol: veritabanını düşür, güvenilir kurulum betiğinden yeniden oluştur. Küçük eğitim verisinde yeterlidir [V]. Veritabanı anlık görüntüsü (snapshot) ikinci seçenektir; sürüm desteği ve hızı ölçülür. Sıfırlama yalnız veritabanına uygulanır; öğrencinin kayıtlı sorguları silinmez. İşlem öncesinde ne silineceği yazılır.

### Sonuç tablosu ve değerlendirme

- Birden çok sonuç kümesi, etkilenen satır sayısı ve `PRINT` iletileri sırayla gösterilir. `NULL`, boş metinden ayrı görünür.
- **Sorgu denetimi:** öğrencinin sonucu, aynı başlangıç verisinde örnek çözümün sonucuyla karşılaştırılır. Sütun sayısı ve değerler zorunlu, sütun adı yalnız görev isterse zorunludur. Sıra yalnız görev `ORDER BY` istiyorsa karşılaştırılır; aksi hâlde yinelenen satırlar sayılarak sırasız karşılaştırılır.
- **Tek veriyle geçmeyi önleme:** her görev en az iki farklı veri kümesinde denenir (boş tablo, `NULL`, eşit değerler, eşleşmeyen satır).
- **Veri değiştiren görev:** işlem içinde çalıştırılır, ilgili tablolar karşılaştırılır, sonra geri alınır. Öğrenci kendi `COMMIT` komutunu yazıyorsa geri alma yetmez; o görevde veritabanı yeniden kurulur.
- **Ön denetim:** `SET NOEXEC ON` sorguyu çalıştırmadan ayrıştırır ve derler, ancak bulunmayan nesnelerde hata vermez [B]. Bu nedenle "sorgu doğru" anlamına gelmez.

### Türkçe hata açıklaması

Motor iletisi her zaman aynen gösterilir; altına numaraya göre Türkçe açıklama eklenir. Açıklaması olmayan numarada uydurma yapılmaz, yalnız özgün ileti görünür. İlk küme (prototipte gerçek iletiyle doğrulanacak): 102 söz dizimi, 207 geçersiz sütun, 208 geçersiz nesne, 245 dönüştürme, 512 alt sorgu birden çok değer, 515 `NULL` eklenemez, 547 kısıt çakışması, 2627 ve 2601 yinelenen anahtar, 8120 `GROUP BY` eksik, 8134 sıfıra bölme, 1205 kilitlenme kurbanı.

### Türkçe metin

Örnek harmanlaması `SQL_Latin1_General_CP1_CI_AS`'tır ve değiştirilemez; veritabanı ve sütun harmanlaması serbesttir [B]. Eğitim veritabanı `Turkish_CI_AS` ile kurulur, metin sütunları `nvarchar` ve sabitler `N'…'` olur. `tempdb` farklı harmanlamada kaldığı için geçici tablo karşılaştırmalarında `COLLATE DATABASE_DEFAULT` gerekir; bu bir ders konusudur.

## Örnek iş veritabanı

Tek senaryo, küçükten büyüğe açılır: **mahalle marketi**. C++ projesindeki market fişiyle aynı dünyadır.

`Kategori`, `Urun`, `Musteri`, `Siparis`, `SiparisSatiri`, `Stok`, `Odeme`. Para `decimal(12,2)`, tarih `date` ya da `datetime2`. Veride bilerek bulunacaklar: siparişi olmayan müşteri, hiç satılmayan ürün, `NULL` telefon, aynı adlı iki müşteri, iade edilmiş sipariş. İkinci küçük senaryo okul kaydıdır (öğrenci, ders, not) ve `JOIN` pekiştirmesi içindir.

## Müfredat taslağı

Taslaktır; ders sayısı ve sıra onaylanmadı.

| Modül | Konular | İş sorusu örneği |
| --- | --- | --- |
| T00 Başlangıç | Tablo, satır, sütun, anahtar; sorgu çalıştırma ve sonuç okuma | Ürün listesini göster |
| T01 `SELECT` | Sütun seçme, takma ad, ifade, `DISTINCT`, `TOP` | KDV dâhil fiyatı hesapla |
| T02 `WHERE` | Karşılaştırma, `AND/OR`, `IN`, `BETWEEN`, `LIKE`, `NULL` | Telefonu olmayan müşteriler |
| T03 `ORDER BY` | Sıralama, eşitlik bozma, `OFFSET … FETCH` | En pahalı beş ürün |
| T04 Fonksiyonlar | Metin, tarih, sayı, `CAST`, `COALESCE`, `CASE` | Siparişleri aya göre etiketle |
| T05 `GROUP BY` | `COUNT`, `SUM`, `AVG`, `HAVING`, `NULL` etkisi | Kategori başına ciro |
| T06 `JOIN` | `INNER`, `LEFT`, çoklu birleştirme, çoğalan satır hatası | Hiç sipariş vermeyen müşteriler |
| T07 Alt sorgu ve CTE | `EXISTS`, ilişkili alt sorgu, `WITH`, `NOT IN` ve `NULL` | Ortalamanın üstünde satan ürünler |
| T08 Pencere fonksiyonları | `ROW_NUMBER`, `RANK`, `SUM() OVER` | Müşterinin son siparişi |
| T09 Veri değiştirme | `INSERT`, `UPDATE`, `DELETE`, `OUTPUT`, `WHERE` unutma | Fiyat güncelle, etkileneni önce gör |
| T10 Tablo tasarımı | Türler, `PRIMARY/FOREIGN KEY`, `CHECK`, normalleştirme | Eksi stoğu engelle |
| T11 İşlemler (transaction) | `BEGIN/COMMIT/ROLLBACK`, yalıtım düzeyi, kilitlenme | Sipariş ve stok birlikte değişsin |
| T12 Programlama | Değişken, `IF`, `WHILE`, görünüm, saklı yordam, fonksiyon | Aylık rapor yordamı |
| T13 Dizin ve başarım | Dizin, sorgu planı okuma, aranabilir (sargable) koşul | Yavaş sorguyu açıkla |
| T14 Hata yönetimi | `TRY…CATCH`, `THROW`, `XACT_ABORT`, `XACT_STATE()` | Yarım kalan siparişi geri al |

T00–T06 Temel, T07–T11 Orta, T12–T14 İleri. Dil sonu projeleri için adaylar: gün sonu satış raporu (Kolay), sipariş ve stok işlemi (Orta), hata yönetimli raporlama paketi (Zor).

**İlerleme kaydı.** Ders işaretleri ve alıştırma sonuçları mevcut profil düzenine yazılır; kimlik öneki `tsql.` olur. Öğrencinin sorguları C++ çalışma dosyaları gibi profilde metin olarak saklanır. Eğitim veritabanı ilerleme sayılmaz, silinip yeniden kurulabilir.

## Yol haritası

| Adım | İş | Bitiş ölçütü |
| --- | --- | --- |
| 0.8.0 | Kullanıcı kararı: LocalDB'nin bu bilgisayara kurulması ve lisans metninin okunması | Yazılı onay |
| 0.8.1 | Prototip (uygulama dışında): bağlan, sorgula, iptal et, sıfırla, artık süreç; disk, bellek ve ilk açılış ölçümü | Ölçümler ve yetki ret sınamaları raporda |
| 0.8.2 | Karar kaydı: motor, dağıtım, yalıtım farkı | KARARLAR ve SECURITY güncel |
| 0.8.3 | Rust `sqllab` parçası ve sınamalar; arayüzde kapalı | Süre, satır ve yetki sınırları gerçek motorda geçti |
| 0.8.4 | Sorgu ekranı, sonuç tablosu, Türkçe hata açıklaması | Klavye, 1920×1080 ve 2560×1600 kabulü |
| 0.8.5 | T00–T03 dersleri ve sorgu değerlendirmesi | Her alıştırma gerçek motorda doğrulandı |
| Sonrası | T04–T14, sonra üç proje | Modül başına kalite denetimi |

Rust bağlantı bileşeni seçilmedi. Adaylar: Windows ODBC sürücüsü ya da saf Rust TDS istemcisi. LocalDB adlandırılmış kanal (named pipe) kullandığı için saf Rust seçeneğinin kanal desteği 0.8.1'de denenmelidir [V].

## Kullanıcıdan gereken kararlar

1. LocalDB'nin prototip için bu bilgisayara kurulması (MSI, büyük olasılıkla yönetici izni).
2. LocalDB'nin öğrenciye resmî sayfadan mı kurdurulacağı, lisans uygunsa uygulamayla mı verileceği.
3. SQL motorunun AppContainer dışında, azaltılmış veritabanı yetkisiyle çalışmasının kabulü.

## Kaynaklar

Erişim 22.12.2026, Microsoft Learn (SQL Server 2025 görünümü) ve Microsoft Download Center.

- LocalDB: `learn.microsoft.com/sql/database-engine/configure-windows/sql-server-express-localdb`
- Sürümler ve özellikler: `learn.microsoft.com/sql/sql-server/editions-and-components-of-sql-server-2025`
- Donanım ve yazılım gereksinimleri: `learn.microsoft.com/sql/sql-server/install/hardware-and-software-requirements-for-installing-sql-server-2025`
- 4 KB'den büyük sektör sorunu: `learn.microsoft.com/troubleshoot/sql/database-engine/database-file-operations/troubleshoot-os-4kb-disk-sector-size`
- Resource Governor, `EXECUTE AS`, `BULK INSERT`, `SET NOEXEC`: Microsoft Learn T-SQL başvurusu
- Express indirme sayfası: `microsoft.com/download/details.aspx?id=108836`
