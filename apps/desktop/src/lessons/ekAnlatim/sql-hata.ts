/** SQL derslerinin üçüncü sık yapılan hatası (0.9.4): [hata, neden yapılır, doğrusu]. Dersin kendi hatalarının sonuna eklenir. */
export const HATA: Record<string, [string, string, string][]> = {
  "tsql.t00-veri-ve-veritabani": [
    [
      "Bütün veriyi tek bir dosyada tutup birkaç kişiyle aynı anda değiştirmek",
      "Küçük bir listede dosya yeterli gelir.",
      "İki kişi aynı anda kaydedince birinin değişikliği kaybolabilir. DBMS, eşzamanlı değişiklikleri sıraya koyar ve tanımladığın kuralları herkese uygular.",
    ],
  ],
  "tsql.t00-tablo-satir-sutun": [
    [
      "Satırların tabloda belli bir sırada durduğuna güvenmek",
      "Ekranda hep aynı sırayla görünürler.",
      "Tablo sırasız bir kümedir. Belli bir satırı sırasıyla değil, içindeki bir değerle iste; sıralı görmek için ORDER BY yaz.",
    ],
  ],
  "tsql.t00-birincil-anahtar": [
    [
      "T.C. kimlik numarası ya da telefonu birincil anahtar yapmak",
      "Herkeste farklı olduğu için uygun görünür.",
      "Bu değerler kişiseldir, bazen bilinmez, bazen değişir. Anlam taşımayan bir numara seç; telefonu ayrı sütunda tut.",
    ],
  ],
  "tsql.t00-yabanci-anahtar": [
    [
      "Öğrencisi olan bir bölümü önce silmeye çalışmak",
      "Bölüm kendi tablosunda bağımsız bir satır gibi durur.",
      "SQL Server silmeyi reddeder, çünkü öğrenci satırları sahipsiz kalırdı. Önce öğrencileri başka bölüme taşı ya da bağlarını kaldır.",
    ],
  ],
  "tsql.t00-null": [
    [
      "Boş metin ile NULL’ı aynı saymak",
      "İkisi de ekranda boş bir hücre gibi görünebilir.",
      "Boş metin bilinen bir değerdir: “hiç karakter yok”. NULL ise bilinmeyen değerdir. SQL Server ikisini ayrı saklar; hangisini kullanacağını baştan kararlaştır.",
    ],
  ],
  "tsql.t00-sql-ve-araclar": [
    [
      "SQL’i C++ gibi adım adım çalışan bir dil sanmak",
      "Komutlar yukarıdan aşağıya okunur.",
      "Bir SELECT, hangi sonucu istediğini anlatır; satırlara hangi yolla ulaşılacağını sunucu seçer. Adımları değil, istediğin sonucu yaz.",
    ],
  ],
  "tsql.t01-select-from": [
    [
      "Kalıcı bir sorguda SELECT * bırakmak",
      "Yazması kısadır ve bütün bilgi gelir.",
      "Gereksiz sütunlar da taşınır. Tabloya sonradan sütun eklenince sonucun biçimi değişir. Verinin yapısını ilk kez incelerken kullan; sonra gereken sütunları adıyla yaz.",
    ],
  ],
  "tsql.t01-hesap-ve-takma-ad": [
    [
      "İçinde boşluk olan takma adı yalın yazmak: AS Kdvli Fiyat",
      "Ekranda başlığın boşluklu görünmesi istenir.",
      "SQL Server ilk sözcüğü ad sayar, ikincisinde söz dizimi hatası verir. KdvliFiyat yaz ya da köşeli parantez kullan: [Kdvli Fiyat].",
    ],
  ],
  "tsql.t01-distinct": [
    [
      "Tekrar eden satırları ayırmak için sorguya kimlik sütununu ekleyip yine DISTINCT yazmak",
      "DISTINCT her durumda satır sayısını azaltır sanılır.",
      "UrunId her satırda farklıdır; satırların hepsi zaten benzersiz olur ve hiçbiri elenmez. Yalnız tekrarsız görmek istediğin sütunları seç.",
    ],
  ],
  "tsql.t02-in-between": [
    [
      "IN yerine Sehir = N'Ankara' OR N'İzmir' yazmak",
      "Konuşurken “Ankara ya da İzmir” deriz.",
      "OR’un iki yanında da tam bir koşul olmalıdır; bu yazım hata verir. Sehir IN (N'Ankara', N'İzmir') ya da iki ayrı eşitlik yaz.",
    ],
  ],
  "tsql.t02-like": [
    [
      "İçinde % geçen metni doğrudan LIKE '%50%%' ile aramak",
      "Yüzde işareti normal bir karakter sanılır.",
      "% her zaman “herhangi bir metin” demektir. Gerçek yüzde işaretini köşeli parantezle ara: LIKE N'%50[%]%'.",
    ],
  ],
  "tsql.t03-order-by": [
    [
      "Metin olarak saklanan sayıları sıralayıp 9, 10, 100 beklemek",
      "Değerler rakamlardan oluşur.",
      "Metin soldan karakter karakter karşılaştırılır: 10, 100, 9 gelir. Sayıyı sayı türünde sakla.",
    ],
  ],
  "tsql.t03-top": [
    [
      "TOP 3 sonucunun eşit değerleri de kapsadığını sanmak",
      "Üçüncüyle aynı fiyatta bir ürün daha varsa onun da geleceği düşünülür.",
      "TOP 3 en çok üç satır verir; eşitlerden hangisinin geleceği belli olmaz. Eşitleri de istiyorsan TOP (3) WITH TIES, belirli bir seçim istiyorsan ikinci bir sıralama sütunu yaz.",
    ],
  ],
  "tsql.t04-metin-fonksiyonlari": [
    [
      "LEN ile metnin sonundaki boşlukları da saydığını sanmak",
      "LEN uzunluk demektir; bütün karakterleri sayması beklenir.",
      "SQL Server’da LEN sondaki boşlukları saymaz. Fazladan boşluk arıyorsan metnin sonuna bir karakter ekleyip uzunluktan 1 çıkar.",
    ],
  ],
  "tsql.t04-sayi-fonksiyonlari": [
    [
      "Eksi sayıda FLOOR’un kesri attığını sanmak",
      "Artı sayılarda FLOOR(2.7) = 2 olduğu için kural bu sanılır.",
      "FLOOR aşağıya iner: FLOOR(-2.3) = -3. Yalnız kesri atmak istiyorsan ROUND(x, 0, 1) kullan.",
    ],
  ],
  "tsql.t04-tarih-fonksiyonlari": [
    [
      "Tarihi '03.04.2026' biçiminde yazmak",
      "Günlük hayatta tarih böyle yazılır.",
      "Sunucunun dil ayarına göre 3 Nisan da 4 Mart da okunabilir. date türü için 'YYYY-AA-GG' biçimi, yani '2026-04-03' her ayarda aynı anlama gelir.",
    ],
  ],
  "tsql.t04-cast-ve-convert": [
    [
      "Dönüşmeyebilecek metinlerde CAST kullanmak",
      "Birkaç satırda denenince çalışır.",
      "Tek bir “yok” değeri bütün sorguyu hatayla durdurur. TRY_CAST o satırda NULL verir; böylece bozuk değerleri de bulabilirsin.",
    ],
  ],
  "tsql.t04-coalesce-ve-case": [
    [
      "CASE dallarını geniş koşuldan dar koşula sıralamak",
      "Bütün koşulların denetlendiği sanılır.",
      "İlk doğru dal seçilir, kalanlara bakılmaz. >= 50 önce yazılırsa 90 alan da “geçti” olur. En dar koşulu öne al.",
    ],
  ],
  "tsql.t05-count-sum-ve-avg": [
    [
      "Hiç satır yokken SUM’dan 0 beklemek",
      "Toplanacak bir şey yoksa toplamın sıfır olması doğal gelir.",
      "SUM, AVG, MIN ve MAX boş kümede NULL verir; yalnız COUNT 0 döner. Sıfır gerekiyorsa COALESCE(SUM(Adet), 0) yaz.",
    ],
  ],
  "tsql.t05-group-by": [
    [
      "Satırı olmayan grubun 0 ile listeleneceğini sanmak",
      "Dört kategori varsa dört satır beklenir.",
      "GROUP BY yalnız var olan satırlardan grup kurar. Ürünü olmayan kategori listede görünmez; onu görmek için kategori tablosundan başlamak gerekir.",
    ],
  ],
  "tsql.t05-having": [
    [
      "Her satırı ilgilendiren koşulu HAVING’e yazmak",
      "Sonuç bazen aynı çıkar.",
      "Stok > 0 gibi satır koşulunu WHERE’e yaz: gereksiz satırlar gruplamadan önce elenir. HAVING’i yalnız COUNT ve SUM gibi grup sonuçları için kullan.",
    ],
  ],
  "tsql.t05-ozet-fonksiyonlarinda-null": [
    [
      "NULL’ları 0 yapıp ortalama almak: AVG(COALESCE(Ortalama, 0))",
      "Boş değerlerin sonucu bozacağı düşünülür.",
      "Notu girilmemiş öğrenci 0 almış sayılır ve ortalama düşer. Bilinmeyeni hesaba katmamak istiyorsan AVG(Ortalama) yeter.",
    ],
  ],
  "tsql.t06-inner-join": [
    [
      "INNER JOIN sonucunda bütün ürünleri beklemek",
      "Sorgu Urun tablosundan başlar.",
      "Kategorisi NULL olan ürünün eşi yoktur ve sonuçta görünmez. Birleştirmeden sonra satır sayısını tablonunkiyle karşılaştır.",
    ],
  ],
  "tsql.t06-left-join": [
    [
      "Boş grupları COUNT(*) ile sayıp 0 beklemek",
      "Eşi olmayan satırda sayılacak bir şey yok gibi görünür.",
      "LEFT JOIN o grup için bir satır üretir ve COUNT(*) 1 verir. Sağ tablonun anahtarını say: COUNT(u.UrunId).",
    ],
  ],
  "tsql.t06-diger-birlestirmeler": [
    [
      "FULL JOIN sonucunda yalnız sol tablonun anahtarını göstermek",
      "Anahtar iki tabloda da aynı değeri taşır sanılır.",
      "Yalnız sağda bulunan satırda sol anahtar NULL’dır ve satırın kime ait olduğu anlaşılmaz. COALESCE(sol.Id, sag.Id) yaz.",
    ],
  ],
  "tsql.t06-self-join": [
    [
      "Yöneticisi olmayan çalışanın da INNER JOIN ile geleceğini sanmak",
      "Aynı tablo olduğu için bütün çalışanlar iki yanda da vardır.",
      "En üstteki kişinin YoneticiId değeri NULL’dır ve hiçbir satırla eşleşmez. Onu da göstermek için LEFT JOIN kullan.",
    ],
  ],
  "tsql.t06-coklu-birlestirme": [
    [
      "LEFT JOIN’den sonra gelen tabloyu INNER JOIN ile bağlamak",
      "İlk LEFT JOIN’in satırları sonuna kadar koruduğu düşünülür.",
      "Eşi olmayan satırda ara tablonun sütunları NULL’dır; sonraki INNER JOIN bu satırı eler. Zincirin devamında da LEFT JOIN kullan.",
    ],
  ],
  "tsql.t06-cogalan-satir-hatasi": [
    [
      "İki ayrı ayrıntı tablosunu aynı sorguda ana tabloya bağlayıp toplamak",
      "Her tablo ana tabloya doğru sütunla bağlanmıştır.",
      "3 ödeme ile 4 kalem 12 satır üretir; iki toplam da şişer. Her ayrıntıyı önce kendi içinde topla, sonra tek satır olarak bağla.",
    ],
  ],
  "tsql.t07-alt-sorgular": [
    [
      "Alt sorgu satır bulamayınca karşılaştırmanın 0 ile yapılacağını sanmak",
      "Boş sonucun sıfır gibi davranması beklenir.",
      "Tek değerli boş alt sorgu NULL verir. Fiyat > NULL bilinmez sayılır ve hiçbir satır gelmez; hata iletisi de çıkmaz.",
    ],
  ],
  "tsql.t07-exists-ve-not-exists": [
    [
      "EXISTS içinde doğru sütunu seçmeye çalışmak",
      "Alt sorgunun döndürdüğü değere bakıldığı düşünülür.",
      "EXISTS yalnız satır olup olmadığına bakar. SELECT 1 yazmak yeterlidir; önemli olan alt sorgunun WHERE koşuludur.",
    ],
  ],
  "tsql.t07-kume-islemleri": [
    [
      "Sütunların adlarına göre eşleştiğini sanmak",
      "İki sorguda da aynı adlar vardır.",
      "UNION, sütunları sırayla eşler. Birinde Ad, Sehir; ötekinde Sehir, Ad yazılırsa hata çıkmaz ama değerler karışır.",
    ],
  ],
  "tsql.t07-with-ile-cte": [
    [
      "CTE’nin sonucu bir kez hesaplayıp sakladığını sanmak",
      "Bir ad verildiği için geçici tablo gibi görünür.",
      "CTE bir sorgunun adıdır. Aynı sorguda iki kez kullanılırsa iki kez hesaplanabilir. Sonucu saklamak gerekirse geçici tablo kullanılır.",
    ],
  ],
  "tsql.t08-row-number-ve-rank": [
    [
      "Her grubun birincisini ararken PARTITION BY yazmamak",
      "ORDER BY’ın yeterli olduğu düşünülür.",
      "Numaralar bütün tabloda tek sıra verir ve yalnız bir satır 1 alır. PARTITION BY KategoriId, her kategoride sayımı yeniden başlatır.",
    ],
  ],
  "tsql.t08-over-ile-ara-toplam": [
    [
      "Aynı güne ait iki satırda birikimli toplamın satır satır artmasını beklemek",
      "Her satırın bir öncekine eklendiği düşünülür.",
      "Yalnız ORDER BY yazılınca eşit değerler birlikte toplanır. ROWS UNBOUNDED PRECEDING ekle ve eşitliği bozacak ikinci bir sıralama sütunu yaz.",
    ],
  ],
  "tsql.t08-sayfalama-offset-ve-fetch": [
    [
      "Yalnız tekrar edebilen bir sütuna göre sayfalamak",
      "Her sayfa kendi içinde sıralı görünür.",
      "Aynı fiyatlı ürünlerin sırası her sorguda değişebilir; bir ürün iki sayfada çıkar, bir başkası hiç çıkmaz. Sıralamanın sonuna UrunId ekle.",
    ],
  ],
  "tsql.t09-insert": [
    [
      "INSERT INTO Urun VALUES (…) yazıp sütunları belirtmemek",
      "Bütün sütunlar sırayla dolduruldu.",
      "Tabloya sütun eklenince komut bozulur; sırayı karıştırırsan değer yanlış sütuna gidebilir. Sütun adlarını her zaman yaz.",
    ],
  ],
  "tsql.t09-update": [
    [
      "İki sütunun değerini değiştirirken ikinci atamanın yeni değeri göreceğini sanmak",
      "Atamalar soldan sağa çalışan satırlara benzer.",
      "SET içindeki bütün ifadeler satırın eski hâlini okur. SET A = B, B = A iki değeri gerçekten yer değiştirir.",
    ],
  ],
  "tsql.t09-delete": [
    [
      "Son satırı silince numarasının yeniden kullanılacağını sanmak",
      "Tabloda artık o numara yoktur.",
      "DELETE, IDENTITY sayacını geri almaz; yeni satır bir sonraki numarayı alır. Numaralarda boşluk kalması olağandır.",
    ],
  ],
  "tsql.t09-where-unutmanin-sonucu": [
    [
      "UPDATE’i önce SELECT ile denememek",
      "WHERE koşulu doğru göründüğü için gerek duyulmaz.",
      "Aynı WHERE ile SELECT çalıştır, gelen satırlara bak, sonra SELECT satırını UPDATE’e çevir. Önemli değişikliği işlem içinde yap.",
    ],
  ],
  "tsql.t09-output-ve-truncate": [
    [
      "TRUNCATE’e WHERE yazmaya çalışmak",
      "DELETE gibi bir silme komutudur.",
      "TRUNCATE tablonun bütün satırlarını boşaltır, koşul almaz. Bir bölümünü silmek için DELETE … WHERE kullan.",
    ],
  ],
  "tsql.t10-create-table": [
    [
      "Para tutarını float yapmak",
      "Kesirli sayı için float yeterli görünür.",
      "float birçok ondalık değeri tam saklayamaz ve toplamda kuruş farkı çıkabilir. Para için decimal(10,2) gibi kesin bir tür seç.",
    ],
  ],
  "tsql.t10-check-unique-ve-default": [
    [
      "DEFAULT’un NULL gönderilince de çalışacağını sanmak",
      "Değer verilmediği düşünülür.",
      "NULL da açıkça verilmiş bir değerdir ve olduğu gibi yazılır. DEFAULT yalnız sütun INSERT’te hiç anılmazsa ya da DEFAULT yazılırsa kullanılır.",
    ],
  ],
  "tsql.t10-alter-table-ve-drop": [
    [
      "Sütunun uzunluğunu düşünmeden kısaltmak: nvarchar(100) yerine nvarchar(10)",
      "Yeni kayıtlar zaten kısa olacaktır.",
      "Daha uzun bir değer varsa ALTER COLUMN hata verir ve değişiklik yapılmaz. Önce en uzun değeri MAX(LEN(Ad)) ile bul.",
    ],
  ],
  "tsql.t10-iliski-turleri-ve-er": [
    [
      "Ara tabloda aynı çiftin iki kez yazılmasını engellememek",
      "İki yabancı anahtarın yettiği düşünülür.",
      "Yabancı anahtar yalnız kaydın var olduğunu denetler. Aynı öğrenci aynı derse iki kez yazılmasın diye iki sütunu birlikte birincil anahtar ya da UNIQUE yap.",
    ],
  ],
  "tsql.t10-normallestirme": [
    [
      "Hesaplanabilen toplamı ayrı sütunda tutup elle güncellemek",
      "Her seferinde toplamak gereksiz görünür.",
      "Bir kalem değişip toplam değişmezse iki bilgi çelişir. Toplamı sorguda hesapla; hız için saklayacaksan güncel kalmasını sağlayan bir kural koy.",
    ],
  ],
  "tsql.t11-begin-commit-ve-rollback": [
    [
      "İşlemi açık tutup kullanıcıdan yanıt beklemek",
      "Onay gelmeden kesinleşmesin istenir.",
      "Beklerken kilitler durur ve başka kullanıcılar da bekler. Bilgileri işlemden önce topla; BEGIN ile COMMIT arasını kısa tut.",
    ],
  ],
  "tsql.t11-yalitim-duzeyleri": [
    [
      "READ COMMITTED’da aynı satırı iki kez okuyunca aynı değeri beklemek",
      "İki okuma aynı işlemin içindedir.",
      "İki okuma arasında başka bir işlem değeri değiştirip kesinleştirebilir. Değişmemesi gerekiyorsa REPEATABLE READ ya da SNAPSHOT gerekir.",
    ],
  ],
  "tsql.t11-kilitlenme-deadlock": [
    [
      "Uzun süren her beklemeye deadlock demek",
      "İkisinde de sorgu ilerlemez.",
      "Tek yönlü beklemede öteki işlem bitince sıra gelir. Deadlock’ta iki işlem birbirini bekler; SQL Server birini 1205 hatasıyla sonlandırır.",
    ],
  ],
  "tsql.t12-degisken-ve-if": [
    [
      "IF’ten sonra BEGIN … END yazmadan iki komut sıralamak",
      "Girintili yazılınca ikisi de koşula bağlı görünür.",
      "Koşul yalnız ilk komutu kapsar, ikincisi her durumda çalışır. Birden çok komutu BEGIN … END arasına al.",
    ],
  ],
  "tsql.t12-while-dongusu": [
    [
      "CONTINUE’yu sayacı artırmadan önce yazmak",
      "Yalnız o turun atlanacağı düşünülür.",
      "Artırma satırı da atlanır; sayaç değişmez ve döngü aynı turda takılır. Sayacı CONTINUE’dan önce artır.",
    ],
  ],
  "tsql.t12-gecici-tablo-ve-tablo-degiskeni": [
    [
      "ROLLBACK’in tablo değişkenindeki satırları da geri alacağını sanmak",
      "Geçici tabloda böyle olur.",
      "Tablo değişkeni işlemin geri alınmasından etkilenmez; satırlar kalır. Bu, hata bilgisini ROLLBACK’ten sonraya taşımaya yarar.",
    ],
  ],
  "tsql.t12-gorunum-view": [
    [
      "Görünümün içine ORDER BY yazıp sıralı sonuç beklemek",
      "Sorguda sıralama vardır.",
      "TOP ya da OFFSET olmadan görünümde ORDER BY yazılamaz; yazılsa da dış sorgunun sırasını güvenceye almaz. ORDER BY’ı görünümü okuyan sorguya yaz.",
    ],
  ],
  "tsql.t12-sakli-yordam-stored-procedure": [
    [
      "Dışarıdan gelen metni sorguya ekleyip EXEC ile çalıştırmak",
      "Değer yalnız bir ad gibi görünür.",
      "Gelen metin SQL komutu içerebilir; buna SQL enjeksiyonu denir. Değeri parametre olarak kullan; dinamik sorgu gerekiyorsa sp_executesql’e parametre ver.",
    ],
  ],
  "tsql.t12-kullanici-tanimli-fonksiyon": [
    [
      "Fonksiyonun içinde tabloyu güncellemeye çalışmak",
      "Yordamda yapılabildiği için fonksiyonda da olur sanılır.",
      "Fonksiyon veritabanındaki tabloları değiştiremez; değer hesaplar. Veri değiştirecek işi saklı yordama yaz.",
    ],
  ],
  "tsql.t12-tetikleyici": [
    [
      "Tetikleyicideki hatanın asıl komutu etkilemeyeceğini sanmak",
      "Tetikleyici sonradan çalışan ayrı bir kod gibi görünür.",
      "Tetikleyici, kendisini başlatan komutla aynı işlemdedir. İçinde hata çıkar ya da ROLLBACK çalışırsa asıl değişiklik de geri alınır.",
    ],
  ],
  "tsql.t13-dizin-index": [
    [
      "(Soyad, Ad) dizininin yalnız Ad ile aramayı da hızlandıracağını sanmak",
      "Ad dizinde yer alır.",
      "Dizin önce Soyad’a göre sıralıdır, telefon rehberi gibi. Yalnız Ad ile ararken aranan yere doğrudan gidilemez. Sık aranan sütunu öne koy.",
    ],
  ],
  "tsql.t13-sorgu-plani-okuma": [
    [
      "Planı birkaç satırlık deneme verisiyle değerlendirmek",
      "Sorgu aynıdır, planın da aynı olacağı düşünülür.",
      "Küçük tabloda bütün satırları okumak çoğu zaman en ucuz yoldur. Gerçeğe yakın sayıda satırla dene; tahmini ve gerçek satır sayılarını karşılaştır.",
    ],
  ],
  "tsql.t13-aranabilir-sargable-kosul": [
    [
      "varchar sütununu N'…' ile karşılaştırmanın hiçbir etkisi olmadığını sanmak",
      "Sonuç satırları aynıdır.",
      "nvarchar türü önceliklidir; sütun dönüştürülebilir ve dizinde doğrudan arama kaybolabilir. Değeri sütunla aynı türde yaz.",
    ],
  ],
  "tsql.t14-try-ve-catch": [
    [
      "CATCH bloğunu boş bırakmak",
      "Hata iletisi görünmeyince sorun çözülmüş sanılır.",
      "Komut başarısız olmuştur ama kimse bilmez. Hatayı kaydet, gerekirse işlemi geri al ve THROW ile yukarı bildir.",
    ],
  ],
  "tsql.t14-throw": [
    [
      "CATCH içinde THROW’dan önceki komutu ; ile bitirmemek",
      "Noktalı virgül çoğu komutta isteğe bağlıdır.",
      "ROLLBACK THROW yazımında THROW bir ad gibi okunabilir ve hata yeniden fırlatılmaz. Önceki komutu ; ile bitir.",
    ],
  ],
  "tsql.t14-xact-abort-ve-xact-state": [
    [
      "XACT_ABORT ON’un tek başına hatayı uygulamadan gizlediğini sanmak",
      "İşlem kendiliğinden geri alınır.",
      "İşlem geri alınır ama hata yine çağırana ulaşır. Kullanıcıya anlaşılır bir ileti göstermek için hatayı yakalamak gerekir.",
    ],
  ],
};
