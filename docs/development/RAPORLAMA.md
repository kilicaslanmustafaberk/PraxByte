# PraxByte | Görev sonu raporu

Amaç, öğrencinin neyin değiştiğini ve neye güvenebileceğini anlayabilmesi, ayrıca raporu tek başına teknik incelemeye gönderebilmesidir. Her iki araç aynı düzeni kullanır. Kısa, sade Türkçe yaz. Teknik terimleri ilk kullanımda açıkla.

## Ne zaman ve nereye?

- Kullanıcının verdiği her görev bittiğinde, çalışma engellendiğinde, aşama kapanırken veya planlı araç değişiminde rapor ver. Aynı anda gerçekleşen olaylar için tek rapor yeterlidir. Bir görev içindeki komutları, değişiklikleri ve testleri bir arada özetle. Küçük ara adımlarda DEVIR.md güncel kalsın.
- Yazma yetkin varsa ilk raporda Raporlar/ klasörünü oluştur. Yalnız dosya adlarından sıradaki numarayı bul. Örnek dosya adları Raporlar/0001-Codex.md ve Raporlar/0002-ClaudeCode.md olabilir. Mevcut dosyanın üzerine yazma. Raporu UTF-8 olarak kaydet, tekrar açıp kontrol et. Ardından DEVIR.md içine son raporun göreli yolunu ve varsa bekleyen kararı yaz.
- Sohbet sonunda sonucu, varsa önemli riski, önerilen sonraki adımı ve raporun tam göreli yolunu belirt. Dosya kaydedilemediyse bunu bildir ve raporu doğrudan sohbette ver. Salt okunur işte yalnız sohbeti kullan.
- Sonlandırma fırsatı olmadan kota biterse devralan araç REHBER.md içindeki kesinti adımlarını uygular. Eksik raporu kendi adıyla “Kesinti sonrası inceleme” olarak hazırlar. Önceki aracın kaydıyla bizzat doğruladığı sonuçları ayırır. Kanıtı olmayan testi geçti saymaz.
- Raporu veya dosyaları dışarıya kendiliğinden gönderme. Parola, erişim anahtarı, kişisel bilgi, kullanıcıya özel tam yol, özel kod ve ham günlük paylaşma. Gerekli hata metnini hassas verilerden arındır. Paylaşılacak tek dosya kendi başına anlaşılabilir olsun.

## Ortak şablon

Köşeli parantezleri gerçek verilerle doldur. Başlık dahil ilk 15 satırı tek başına anlaşılır görev özeti olarak kullan. Sonucu, değişen yolları, kontrol kanıtını, eksikleri, kritik riskleri ve sıradaki adımı bu alanda ver. Normal görevde kısa tut, yaklaşık bir sayfa hedefle. Kritik bulguları uzunluk nedeniyle atlama. Önceki raporları tekrar etme. Yalnız mevcut sonucu anlamak için gereken kanıtı ve iş numarasını ekle. Devirde önce bu özeti, sonra yalnız ilgili bölümü oku.

# PraxByte | [İş kimliği ve kısa görev adı]

[Tarih] · [Codex veya Claude Code] · [Aşama] · [Tamamlandı / Kısmen tamamlandı / Engellendi / Devredildi]

**Kısa sonuç** — [İstenen sonuç, gerçekte çalışan kısım ve kalan eksik. Önceki rapora bağlıysa numarası.]

**Yapılan işlemler** — [Önemli değişiklikler ve gerekçeleri. İlgili dosya yolları, kurulan veya değişen bileşenler ve sürümler. Varsa Git dalı ve doğrulanan sürüm. Kaydedilmemiş değişiklikleri ayır.]

**Doğrulama ortamı** — [İşletim sistemi, ilgili sürümler ve gerekli donanım koşulları. Tasarım incelemesiyse incelenen belge ve kaynaklar.]

**Özette belirtilecekler** — [Kritik risk, eksik kanıt, sonraki adım ve gereken kullanıcı kararı]

## Kontrol kanıtları

| Kontrol veya komut | Beklenen | Gözlenen ve kanıt | Durum |
|---|---|---|---|
| [Tekrarlanabilir kısa adım] | [Kabul ölçütü] | [Gerçek çıktı özeti veya hata] | [Geçti / Başarısız / Çalıştırılmadı / Ortam engeli] |

**Açık riskler ve eksikler** — [İlgili güvenlik, performans, çevrimdışı çalışma, veri kaybı veya eğitim doğruluğu etkileri. Ölçülmeyeni ve sınanmayanı belirt. Hata varsa düzeltme ve tekrar sınama durumunu ekle.]

**Önerilen sonraki adım** — [Tek somut işlem ve başarı ölçütü. Karar gerekiyorsa seçenekler ve öneri. Karar yoksa bunu açıkça yaz.]

## Kapanış bilgileri

Her çalışma raporu şu satırlarla biter (K86). `node tools/surum/bitir.mjs` ilk beşini üretir. Bilinmeyen değer tahmin edilmez.

| Bilgi | Değer |
|---|---|
| Günlük uygulama sürümü ve EXE SHA-256 özeti | |
| GitHub son commit bağlantısı | |
| Yerel ve uzak kaynak eşleşmesi | |
| Test sonuçları | |
| Geri dönüş sürümü | |
| Kullanıcı verilerinin korunma durumu | |
| Temizlenen gereksiz dosyalar | |
| Açık kalan sorunlar | |
| Yol haritası ve sıradaki görev | |

## Ortak inceleme

- Rapor kapanmadan önce DEVIR.md ile tutarlılığı kontrol et. Başarı için gereken bir ölçüm eksikse bunu görünür kıl. Bir tasarımın onaylanması, uygulamanın test edildiği anlamına gelmez.
- Kullanıcının geri getirdiği inceleme notlarını ilgili iş numarasıyla eşleştir. Doğrulanmış düzeltmeleri ve açık kalan bulguları takip eden raporda belirt. Eski raporların içeriğini değiştirme.
- Kullanıcının onayladığı kapsam içinde ilerle. Yeni aşamaya geçmek veya onaylı bir ürün kararını değiştirmek için kullanıcının kararını bekle.
