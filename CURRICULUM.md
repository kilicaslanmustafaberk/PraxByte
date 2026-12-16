# Müfredat planı

Mufredat/PraxByte-Mufredat-v04.xlsx okunabilir çalışma kitabıdır. Aynı içeriğin arama ve inceleme için UTF-8 TSV karşılığı da pakettedir. Her iki biçim tek veri kümesinin görünümüdür. Sonraki değişikliklerde tek kaynaktan birlikte üret.

| Dosya | İçerik |
|---|---|
| 01–03 | Özet, kararlar, kurtarma |
| 04–06 | Yeni eğitim yolları, altyapı, sınama |
| 07–08 | Tekrar ve boşluk bulguları, 76 modül |
| 09–10 | Örnek görevler ve bitirme projeleri |
| 11–12 | İçerik kontrol listesi ve kaynaklar |

## İlk kapsam

C++ 19, 8086 17, ortak SQL 14, T-SQL 5, MySQL 5 ve JavaScript 16 modül taslağı. Bu sayılar konu sayısını sınırlamaz. Taslaktaki 15 soru ve 15 proje bir başlangıç örneklemidir. Hazır ders veya çalıştırılmış test sayılmaz.

## Sonraki kapsam

- C, Python, TypeScript, Java, C#, PHP, HTML, CSS, Bash, PowerShell, Git, Git Bash ve GitHub. Git temel işlemleri yerel, gerçek uzak işlemler isteğe bağlı ve çevrimiçi.
- React, Node.js, Express, REST, ASP.NET Core, Docker, JSON, HTTP, HTTPS, npm, Tailwind, Bootstrap, FastAPI, Laravel ve Spring Boot. Erişilebilirlik, performans, test ve güvenli geliştirme dahil.
- YZ ve görüntü işleme temelleri, işletim sistemleri, Linux, Windows, ağ, savunma odaklı siber güvenlik, olay müdahalesi, adli bilişim ve endüstriyel sistem güvenliği. Kontrollü ve sentetik vakalar kullan.
- Elektroniğe sıfırdan başla. Sanal deney masası, breadboard, multimetre, devre elemanları, mikrodenetleyiciler ve gömülü sistemler. Gerçek kart desteği sonraya kalır. Gerekli matematik konu içinde öğretilir.
- 04.tsv içindeki 10 eğitim yolunu ortak ders kimlikleriyle bağla. Yeni bir meslekte aynı konu otomatik olarak sıfırlanmasın. Üniversite ve junior hazırlık işaretlerini bağımsız bir beceri değerlendirmesiyle destekle. İş garantisi verme.

## Ortak proje

Akıllı serada ölçüm al, kaydet, sorgula, göster, bağlantı kaybını gözle ve raporla. Her aşama tek başına hazır veriyle de açılır. Mülakat ve iş simülasyonunda yalnız görevin o anında bilinebilecek kayıtları göster. Örneğin 09.22 görevinde 09.23 bağlantı dönüşü henüz bilinemez.

## Müfredat yönetimi (0.6C.7)

Yukarıdaki çalışma kitabı tasarım arşividir (git dışı). Uygulamanın ve kalite aracının okuduğu müfredat dile göre ayrı dosyalarda, git içindedir:

| Dosya | İçerik |
|---|---|
| `egitim/mufredat/<dil>.json` | Dil > Seviye > Modül > Konu > Alt başlık. Konu başına öğrenme hedefleri, ön bilgi, ilgili önceki konular, kaynak bölümleri, uygulamadaki ders kimliği. Dosyadaki sıra önerilen sıradır. |
| `egitim/kaynaklar.json` | Kaynak kaydı (KAYNAKLAR.md). |
| `EGITIM_DURUMU.json` | Geliştirme üretim durumu: aktif görev, konu başına aşama, içerik sürümü, teknik doğrulama ve alıştırma durumu, düzeltme listesi. |

**Kimlikler değişmez.** Biçim `<dil>.<modül kodu>.<konu>` ve `<konu>.<alt başlık>`. Modül kodları v04 taslağından (A01–A17) korunur; yeni modüller yeni kod alır. Uygulamadaki ders kimliği (ör. `asm8086.01-mov`) ayrı tutulur ve konuya `uygulamaDersi` ile bağlanır; öğrenci ilerlemesi bu kimlikte kalır.

**Serbest erişim.** Ön bilgi ve sıra yalnız öneridir; öğrenci her konuyu açabilir.

**Geliştirme ve öğrenci ilerlemesi ayrıdır.** EGITIM_DURUMU.json yalnız içerik üretimini izler. Öğrenci ilerlemesi profil veritabanındadır (K34, K35) ve bu dosyalarla karışmaz.

**Üretim aşamaları:** Planlandı → Hazırlanıyor → Teknik doğrulama bekliyor → Alıştırmalar hazırlanıyor → Test ediliyor → Tamamlandı; herhangi bir adımda Düzeltme gerekiyor. "Tamamlandı" için teknik doğrulama `dogrulandi` ve alıştırmalar `hazir` olmalı (kalite aracı denetler).

**Devir.** Devralan kişi yalnız EGITIM_DURUMU.json `aktifGorev`, ilgili konunun kaydı, KARARLAR K36 ve DEVIR.md'yi okur. Her anlamlı işlemden sonra durum dosyası güncellenir. Modül sonu kuralı KALITE_KONTROL.md içindedir.

**Üretim yöntemi (konu başına).** 1) Kaynak bölümünü aç, iddiaları listele. 2) EGITIM_STANDARTLARI.md'ye göre anlatımı yaz. 3) Üç üreteci SORU_STANDARTLARI.md'ye göre yaz, en az iki kurgu ailesiyle. 4) `kalite.mjs` ve testler. 5) Durumu güncelle. 6) Modül bitince kalite özeti ve yerel commit.

**Öncelik grubu:** Assembly 8086, C++, T-SQL, Python, JavaScript; önce temel ve orta seviye. Diğer onaylı eğitimler ROADMAP'te kalır.
