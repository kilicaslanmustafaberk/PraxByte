# Tasarım standartları

Renkler, yazı ve referans görseller DESIGN_SYSTEM.md içindedir. Kullanım kuralları KULLANICI_DENEYIMI.md, erişim kuralları ERISILEBILIRLIK.md, metin kuralları DIL_VE_ANLATIM.md içindedir. Bu belge yalnız görsel kabul ölçütlerini verir.

## Yön

- Temel yön Tasarım B'dir: koyu, sade kabuk ve PraxByte yeşili. Uygulama bir masaüstü çalışma aracı gibi görünür, tanıtım sayfası gibi görünmez.
- Büyük görsel değişiklik önce ayrı prototip ve ekran görüntüsü olarak sunulur. Kullanıcı seçmeden üretime alınmaz (K54).
- Öğrenme ekranı ile çalışma ekranının ihtiyacı ayrıdır. Derste okuma rahatlığı, editörde ve laboratuvarda kullanılabilir alan önce gelir.

## Ölçütler

| Konu | Kabul ölçütü |
|---|---|
| Renk | Yeni renk eklenmez; `src/style.css` değişkenleri kullanılır. Yeşil yalnız birincil işlem, seçili durum ve bağlantı içindir. |
| Başlık | Sayfa başlığı en çok 24 px, bölüm başlığı en çok 18 px. |
| Metin | Gövde en az 14 px, yardımcı metin en az 13 px. Okuma satırı en çok yaklaşık 100 karakter. |
| Düğme | Bir bölümde en çok bir dolgulu yeşil düğme. Aynı iş her ekranda aynı düğme biçimini ve adı kullanır. |
| Boşluk | 4'ün katları. Kart içi 12–16 px, bölümler arası 24–32 px. |
| Kart | Yalnız tıklanan ya da kendi başına anlamlı öğeler için. Kart içinde kart kullanılmaz. |
| Simge | `src/ui/icons.tsx` kümesi. Tek başına duran simgenin adı ve ipucu metni vardır. |
| Hareket | Sürekli ya da dekoratif animasyon yoktur. Geçiş varsa 200 ms'yi aşmaz (yalnız uygulama açılışı 300 ms, K68) ve hareket azaltma ayarına uyar. Tek istisna, ders anlatımında değerin nereye kopyalandığını gösteren ve yalnız öğrencinin başlattığı harekettir (K59); aynı bilgi yazıyla da verilir. |
| Görsel | Öğrenmeye ya da ayırt etmeye yarar. Dekoratif grafik, sahte istatistik ve boş kart kullanılmaz. |
| Yerleşim | 1280×720 ile 3840×2160 arasında yatay taşma, kesilen düğme ve ekran dışına çıkan menü olmaz. |

## Yeni ekran kontrolü

1. 1920×1080, 2560×1600 ve dar pencere görüntüleri alınır ve gözle incelenir.
2. En uzun Türkçe metin ve en uzun dosya adıyla denenir.
3. Yazı boyutu en büyük ayardayken denenir.
4. Komşu ekranlarla yan yana bakılır; aynı iş farklı görünüyorsa düzeltilir.
