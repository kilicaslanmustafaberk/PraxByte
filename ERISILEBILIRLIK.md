# Erişilebilirlik standartları

Hedef, WCAG 2.2 AA ölçütlerinin masaüstü uygulamasındaki karşılığıdır. Otomatik denetim yalnız bir bölümünü yakalar; bu belgeye dayanarak “tam uyumlu” denmez. Ekran okuyucuyla ve gerçek kullanıcıyla yapılmayan sınama raporda açıkça yazılır.

| Konu | Kabul ölçütü | Nasıl denetlenir |
|---|---|---|
| Klavye | Her işlem fare olmadan yapılır; odak hiçbir yerde takılmaz. Kod editöründe Esc, ardından Tab odağı dışarı taşır. | Tab ve Shift+Tab ile gezinti |
| Odak | Etkileşimli öğede odak her zaman görünür: en az 2 px, zeminle en az 3:1 karşıtlık. Yapışık alan odağı örtmez. | Ekran görüntüsü |
| Sıra | Tab sırası görsel sırayla aynıdır; 0'dan büyük `tabindex` yoktur. | Otomatik denetim |
| Geçiş | Sayfa, bölüm ya da kart kaybolunca odak yeni içeriğin başlığına veya bir sonraki öğeye taşınır; `body` üzerinde kalmaz. | Kabul betiği |
| Ad | Her düğme, bağlantı ve form alanının adı vardır. Yer tutucu metin etiket yerine geçmez. | Otomatik denetim |
| Başlık | Sayfada bir `h1` vardır, düzey atlanmaz. | Otomatik denetim |
| Diyalog | Açılınca odak içeri girer, Esc kapatır, kapanınca açan öğeye döner. | Kabul betiği |
| Durum | Doğru, yanlış, kayıt ve hata yalnız renkle anlatılmaz; metin veya simge de bulunur. Sonuçlar ekran okuyucuya bildirilir. | Gözle ve `role` denetimi |
| Karşıtlık | Normal metin 4,5:1, büyük metin ve arayüz öğesi 3:1. | Otomatik hesap |
| Tıklama alanı | En az 24×24 px; ana düğmelerde en az 32 px yükseklik. Metin içindeki bağlantı hariçtir. | Otomatik ölçüm |
| Yazı boyutu | Arayüz %100–%150 büyütülebilir, içerik kaybolmaz. | Kabul betiği |
| Hareket | Uygulamada hareketli geçiş yoktur; bu yüzden ayrı bir ayar da yoktur. Hareket eklenirse Windows'un hareket azaltma ayarına uyması zorunludur. | Kaynakta `transition`, `animation` ve `smooth` araması |
| Yüksek karşıtlık | Windows karşıtlık temasında kenarlık, odak ve seçili durum görünür kalır. | `forced-colors` öykünmesi |
| Tablo | Gerçek tablo öğesi, sütun ve satır başlığı kullanılır. | Otomatik denetim |

Otomatik denetim: `node tools/acceptance/erisim.mjs <ekran-klasörü>`. `--cozunurluk` seçeneği aynı ölçütleri on üç ekran boyutunda uygular. Merkez, harita, ders panelleri ve odak modu için: `egitim-merkezi.mjs`. Ayar sınamaları: `erisim-ayar.mjs` (taklit) ve `erisim-masaustu.mjs` (gerçek uygulama).

Öğrencinin ayarları: Ayarlar > Erişilebilirlik bölümünde arayüz yazı boyutu (%100, 110, 125, 150), kod yazı boyutu, renk karşıtlığı ve varsayılana dönüş bulunur.
