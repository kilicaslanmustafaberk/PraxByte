# SQL Server hazırlığı

Bu klasör, SQL ve T-SQL derslerini gerçek SQL Server’da sınamak için gereken betikleri üretir. **Hiçbiri henüz gerçek SQL Server’da çalıştırılmadı.** Derslerdeki sonuçlar şimdiye kadar yalnız ayrı bir JavaScript hesabı ve SQLite ile karşılaştırıldı.

SQL Server veya LocalDB kurulumu ayrı bir kullanıcı onayı ister. Buradaki araçlar kurulum yapmaz.

## Dosyalar

| Dosya | Görevi |
|---|---|
| `uret.mjs` | Veritabanı betiklerini, sınama listesini ve envanteri yeni bir klasöre üretir. Sunucuya bağlanmaz. |
| `sina.ps1` | Listeyi LocalDB’de yürütür ve ham çıktıyı `ham.jsonl` dosyasına yazar. `-Deneme` ile bağlanmadan listeyi denetler. |
| `karsilastir.mjs` | Ham çıktıyı beklenen sonuçlarla karşılaştırır, `sonuc.json` yazar. |
| `ortak.mjs` | Üretim ve karşılaştırma kuralları. |

Üretilen dosyalar depoya eklenmez; ders verisinden her an yeniden üretilir.

## Sıra

```powershell
node tools/sqlserver/uret.mjs <yeni-klasör> 60
```

```powershell
powershell -File tools\sqlserver\sina.ps1 -Klasor <yeni-klasör> -Deneme
```

Buradan sonrası SQL Server LocalDB ister ve kullanıcı onayına bağlıdır. Önce ayrı örnek açılır:

```powershell
sqllocaldb create PraxByteSinama
```

```powershell
powershell -File tools\sqlserver\sina.ps1 -Klasor <yeni-klasör>
```

```powershell
node tools/sqlserver/karsilastir.mjs <yeni-klasör>
```

İkinci sayı tohum sayısıdır: her soru ailesinden kaç farklı soru üretileceğini belirler.

## Üretilen veritabanları

Her veritabanı için üç betik vardır: `olustur`, `sifirla`, `kaldir`.

- `PraxUniversite`, `PraxMarket`, `PraxKutuphane`, `PraxPersonel`: öğrencinin çalışacağı ayrı veritabanları.
- `PraxByteSinama`: bütün tabloları bir arada tutan sınama veritabanı. Öğrenciye açılmaz.

Tablolar ve satırlar `apps/desktop/src/lessons/tsql/veri.ts` dosyasından gelir; ayrı bir kopya tutulmaz. Kişi ve ürün adları uydurmadır.

## Sıfırlama ve koruma

- `olustur`, aynı adlı veritabanı varsa durur ve ona dokunmaz.
- Oluşturulan veritabanına `PraxByteEgitim` adlı bir işaret (extended property) konur. `sifirla` ve `kaldir`, adı ve bu işareti denetler; tutmazsa `SET NOEXEC ON` ile sonraki bütün komutları durdurur.
- `sifirla` öğrencinin eklediği tablo, görünüm, yordam ve fonksiyonları da kaldırır, sonra ilk verileri yazar. Geri yükleme için ayrı yedek dosyası gerekmez.
- `sina.ps1` yalnız `(localdb)\PraxByteSinama` örneğine bağlanır. Sunucu adı parametre değildir. Bağlandığı örnek LocalDB değilse durur.
- Öğrencinin ilerlemesi, notları ve proje sorguları profil dosyasındadır (`profil.sqlite`). Eğitim veritabanını sıfırlamak bunları etkilemez.

İleride uygulamadan sıfırlama yapılırsa öğrenciye önce “Bu veritabanında yaptığın değişiklikler silinecek” diye sorulmalı, yazdığı sorgular korunmalıdır.

## Harmanlama (collation) ve Türkçe

- LocalDB örneğinin harmanlaması `SQL_Latin1_General_CP1_CI_AS` olarak sabittir; değiştirilemez. Bu nedenle `Turkish_CI_AS` her veritabanında `COLLATE` ile verilir.
- `CI` büyük küçük harf ayırmaz, `AS` aksanı ayırır. Türkçe harmanlamada `I` ile `ı`, `İ` ile `i` eşleşir.
- Geçici tablolar `tempdb` içinde açılır ve varsayılan olarak onun harmanlamasını alır. Metin sütunuyla birleştirme harmanlama çakışması hatası verebilir. T12 geçici tablo örnekleri bu yüzden özellikle izlenmelidir. Çözüm: sütunda `COLLATE DATABASE_DEFAULT`.
- Unicode metin `N'…'` ile yazılır. Üretilen `.sql` dosyaları BOM’lu UTF-8’dir.

## Sürüm

- En düşük sürüm: SQL Server 2016 SP1. Dersler `CREATE OR ALTER` (2016 SP1) ve `DROP TABLE IF EXISTS` (2016) kullanır.
- Hangi sürümün dağıtılacağı seçilmedi (K19 araştırma adayıdır). `sina.ps1` kullanılan sürümü çıktının başına yazar.
- Çevrimdışı çalışma için gerekenler: LocalDB kurulum dosyası ve lisans metni. `sina.ps1`, Windows PowerShell 5.1 içindeki `System.Data.SqlClient` ile çalışır; ek paket indirmez.

## Sınama türleri

| Tür | Anlamı |
|---|---|
| otomatik | Sonuç, tablo, ileti ya da hata numarası kendiliğinden karşılaştırılır. |
| elle okunacak | Çalıştırılır; çıktı `sonuc.json` içine beklentisiyle yazılır, karar insanındır. |
| iki oturum | Yalıtım ve kilitlenme örnekleri; iki ayrı oturumda elle sınanır. |
| metin | Sorgu planı ya da yarım kod parçası; tek başına çalışmaz. |
| sonsuz döngü | Bilerek bitmeyen döngü; çalıştırılmaz. |
| örnek şema gerekli | Boşluklu sütun adı örneği; kendi tablosu ister. |

Beklentide söz edilmeyen kısıt hataları sorunun parçası olabilir. Sonuç tutuyorsa kabul edilir, ama `kisitHatasiyla` listesinde ayrıca gösterilir.

## Kaynaklar

- [SQL Server Express LocalDB](https://learn.microsoft.com/en-us/sql/database-engine/configure-windows/sql-server-express-localdb?view=sql-server-ver17)
- [CREATE PROCEDURE](https://learn.microsoft.com/en-us/sql/t-sql/statements/create-procedure-transact-sql?view=sql-server-ver16)
- [DROP TABLE](https://learn.microsoft.com/en-us/sql/t-sql/statements/drop-table-transact-sql?view=sql-server-ver17)
- [Set or Change the Column Collation](https://learn.microsoft.com/en-us/sql/relational-databases/collations/set-or-change-the-column-collation?view=sql-server-ver16)
- [FireInfoMessageEventOnUserErrors](https://learn.microsoft.com/en-us/dotnet/api/system.data.sqlclient.sqlconnection.fireinfomessageeventonusererrors?view=netframework-4.8.1)

## Sözlük örnekleri

`uret.mjs`, sözlükteki SQL terimlerinin örneklerini `terim-ornekleri.json` dosyasına da yazar. Örneklerin bir bölümü tek başına çalışan komut değil, kısa söz dizimi parçasıdır; geçici bir veritabanında elle denenir.
