# PraxByte | Gerektiğinde açılacak kaynaklar

Önce DEVIR.md içindeki ilgili yolları kullan. Bu tablo, konu değiştiğinde veya doğru dosya bilinmediğinde yardımcı olur. Her satırdan yalnız gereken bölümü seç. Daha geniş incelemeyi risk veya kullanıcı talebi gerektiriyorsa kapsamı genişlet.

| İş | İlk bakılacak yer | Gerektiğinde |
|---|---|---|
| Kullanıcı kararı ve teknoloji durumu | KARARLAR.md ilgili kimlik | Kararda belirtilen teknik belge. Eski tabloları güncel karar ile karşılaştır. |
| Kapsam ve aşama | PRD.md ilgili başlık, ROADMAP.md ilgili satır | Mufredat/02.tsv kararları, 05.tsv adayları |
| Windows ve teknik seçim | ARCHITECTURE.md ilgili katman | BAGIMLILIKLAR.md, PERFORMANCE.md, 06.tsv satır 12, 13, 19 |
| Profil, kurtarma, yedek | SECURITY.md, 03.tsv ilgili adım | TESTING.md ve 06.tsv ilgili deneme numarası |
| Ekran ve paneller | DESIGN_SYSTEM.md, TASARIM_STANDARTLARI.md, ERISILEBILIRLIK.md, KULLANICI_DENEYIMI.md, DIL_VE_ANLATIM.md | Gorseller/ altında yalnız ilgili ekran. Marka/ logo dosyaları |
| Ders ve ortak beceriler | EGITIM_DURUMU.json aktif görev, egitim/mufredat/<dil>.json ilgili konu | EGITIM_STANDARTLARI.md, SORU_STANDARTLARI.md, KAYNAKLAR.md, KALITE_KONTROL.md, CURRICULUM.md "Müfredat yönetimi", 08.tsv eski modül kodu |
| Soru veya proje | 09.tsv modül kodu veya 10.tsv eğitim yolu | 11.tsv ölçüt ve 12.tsv kaynak kodu |
| Test ve hata | TESTING.md, ilgili uygulama testi | 06.tsv ilgili senaryo ve gerekirse SECURITY.md |

Numaralı TSV dosyaları Mufredat/ altındadır. İlk satır sütun adlarını verir. Excel ve TSV aynı müfredatı gösterir. Örneğin 8086 ADD dersi için 08.tsv ve 09.tsv içinde A04 kodunu ara. Komut ve bayrakları doğrularken 12.tsv içinden A1 kaynağına git. Görsel değişecekse Gorseller/04-8086.png yeterli başlangıçtır.

## Kaydı güncelleme

Bir iş için tek güncel DEVIR.md tut. Hedef yaklaşık 10–15 satırdır. Uzun kanıt varsa raporun ilgili bölümüne bağlan. Eski kayıtları alta ekleme. Yazarken önce yeni içeriği aynı klasörde geçici dosyaya kaydet, okunabilirliğini kontrol et ve tek işlemde değiştir. Mevcut kayıt değişmişse üzerine yazma.

| Alan | Kaydedilecek bilgi |
|---|---|
| Kayıt | Tarih, araç, aşama, iş kimliği ve durum |
| İş | Kullanıcının izin verdiği kapsam, bitiş ölçütü ve değişen önemli kararın kalıcı dosya yolu |
| Çalışma alanı | Varsa dal, kontrol edilen son commit, ilgili dosyalar ve önceden var olan değişiklikler |
| Son doğrulama | Son tamamlanan adım, ilgili test komutu, ortam ve sonuç. Hata varsa kısa belirti |
| Bekleyen işlem | Yarım rapor veya kurulumun yolunu, bileşenini ve son durumunu belirt. Değişiklikten önce hedef dosyaları ve işlemi kaydet. Kurulum varsa bileşeni belirt. Bittiğinde doğrulama durumunu yaz |
| Sıradaki adım | Tek somut işlem, gerekli dosya veya test, engel ve varsa açık kullanıcı kararı |

Aşama kararını yalnız geçici devir kaydında bırakma. Gelecekte ihtiyaç duyulacak ürün kararını ilgili kalıcı belgeye işle. Salt okunur incelemede dosya değiştirme. Kullanıcı sohbeti, gizli değerler ve makineye özel tam yolları kaydetme.

## Beklenmeyen kesinti

1. Yazma yapan önceki işlem sürüyorsa bekle. Aynı kurucuyu, veri dönüşümünü veya komutu hemen ikinci kez başlatma.
2. Git varsa `git status --short --branch` ve varsa `git rev-parse --short HEAD` sonuçlarını kayıtla karşılaştır. Yeni dosyalar dahil ilgili yolları belirle. Büyük farklarda önce yalnız ilgili yolun özetine bak. `git diff -- <yol>` ve `git diff --cached -- <yol>` ile gereken değişikliği incele. Yeni, izlenmeyen dosyaları ayrıca kontrol et.
3. Git yoksa kayıttaki yolları, gerçek dosyaları ve varsa ilgili testleri karşılaştır. DEVIR.md eksik veya bozuksa güvenilir son kayıt, ilgili değişiklikler ve mevcut kullanıcı talimatıyla durumu yeniden kur. Kapsamı çıkaramıyorsan yalnız eksik kararı sor.
4. Aynı işi yeniden üretmeden önce güvenli, ilgili en küçük kontrolü yap. Test edilmemiş bir değişikliği tamamlandı sayma. Kullanıcıya ait olabilecek değişiklikleri koru. Otomatik geri alma, silme, dal değiştirme, commit veya gönderim yapma.
5. Yazma yetkisi varsa kaydı düzelt, sonra sıradaki adıma geç.

## İlk canlı denemenin kabul ölçütleri

- Bir araç, deneme klasöründe küçük bir işin ilk adımını kaydeder. Diğeri yeni oturumda işin kapsamını, değişen yolu ve eksik testi doğru bulur. Rolleri değiştirip tekrar dene.
- Bir değişiklikten sonra kaydı bilerek eski bırak. Devralan araç farkı saptar, aynı değişikliği tekrarlamaz ve ilgili testi seçer.
- Önceden var olan ilgisiz bir kullanıcı dosyası korunur. Tek ders çalışmasında tüm görseller, Excel ve TSV dosyaları topluca açılmaz.
- Eski oturuma dönüldüğünde yeni DEVIR.md dikkate alınır. Bu kabul adımları iki yerel araçta denenene kadar sonuç beklemededir.
