# İngilizce dil desteği | İnceleme ve plan

23.12.2026. Hedef (kullanıcı onaylı): kurulumda dil seçimi ve Ayarlar'dan dil değiştirme; Türkçe ve İngilizce. Bu belge altyapıyı anlatır. **İngilizce seçeneği tamamlanana kadar uygulamada gösterilmez.**

## Metinler nerede?

Türkçe metin içeren satırların kabaca sayımıdır (23.12.2026); kesin çeviri birimi sayısı değildir.

| Yer | Satır |
|---|---|
| Menü, ayarlar, yardım, ana sayfa, profil | 256 |
| Not defteri ve kod editörü | 181 |
| Laboratuvarlar (Assembly, C++, SQL, merkez) | 1.299 |
| Projeler ekranı | 252 |
| Ders ekranları ve etkileşimli anlatım | 1.483 |
| Rust iletileri | 47 |
| Ders, soru ve proje içeriği | yaklaşık 3,9 MB kaynak dosyası |

Asıl iş ders içeriğidir. Arayüz metinleri içeriğin yanında küçüktür.

## Dilden bağımsız olan kimlikler

Şunlar kayıtlarda kullanılır ve çevrilmez: ders kimliği (`cpp.c05-for-dongusu`), soru kimliği ve üreteç sürümü, proje kimliği, sözlük terimi kimliği, dosya kimliği, ayar değerleri (`yuksek`, `egitim` gibi). İlerleme, notlar, dosyalar, yer imleri, yarım pratik ve tamamlanan projeler bu kimliklere bağlı olduğu için dil değişiminden etkilenmez.

İki istisna çözülmelidir:

1. **Soru özeti (`soruOzeti`)** soru metnini de kapsar. Çevrilen soru farklı özet verir ve kayıtlı yanlış, "içeriği güncellendi" diye görünür. Çözüm: özet her zaman Türkçe kaynaktan hesaplanır.
2. **Son okunan bölüm** başlık metniyle saklanır. Çözüm: bölüm sırası ya da sabit kimlik saklanır; eski kayıt okunmaya devam eder.

## Seçilen yaklaşım

Yeni bağımlılık eklenmez. `apps/desktop/src/dil/` içinde:

- `tr.ts`: Türkçe metinler. Türü, diğer dillerin uyması gereken biçimdir; eksik çeviri derlemede hata verir.
- `en.ts`: İngilizce karşılıklar. Yalnız seçilirse yüklenir.
- `index.ts`: etkin dil ve `metinler()` işlevi.

Değişken içeren metinler işlevdir: `dersBasla: (ad) => ...`. Böylece Türkçe eklerin ve İngilizce sözcük sırasının farkı cümle parçalayarak çözülmeye çalışılmaz. Tarih ve sayı biçimi `Intl` ile dilden alınır.

**Teknik deneme (0.9.2):** ana menü ve ana sayfa metinleri bu yapıya taşındı ve İngilizce karşılıkları yazıldı. Görünen Türkçe metin değişmedi. Eğitim kartlarındaki durum ve düğme metinleri (“Henüz başlamadın”, “Başla: …”) başka ekranlarla ortak bileşenlerden geldiği için henüz taşınmadı; denemede Türkçe görünür. İngilizce, yalnız gizli testte açılır; ayarlarda ya da üretim sürümünde seçilemez.

## Ders içeriği nasıl çevrilir?

- Her ders dosyasının yanında aynı kimlikleri taşıyan bir `en` dosyası olur. Kod, cevaplar ve üreteç mantığı ortaktır; yalnız metinler ayrılır.
- Kod içindeki anahtar sözcükler çevrilmez. Değişken adları ve ekrana yazılan metinler (`"Geçti"`) ilk aşamada Türkçe kalır; böylece beklenen çıktı ve cevap denetimi iki dilde aynıdır. Çevrilirse beklenen çıktı aynı kaynaktan üretilmelidir.
- Çevirisi olmayan ders İngilizcede "Türkçe gösteriliyor" etiketiyle açılır; gizlenmez.
- Rust iletileri kod ve değişken olarak döner, metni arayüz yazar. 47 ileti için küçük bir iştir.

## Sıra ve karar

1. Kalan arayüz ekranları (ayarlar, profil, yardım, ders kabuğu).
2. Yukarıdaki iki istisna.
3. Laboratuvarlar ve hata rehberi.
4. Bir modülle (ör. C++ C00) ders çevirisi denemesi ve insan incelemesi.
5. Kurulum ekranında ve ayarlarda dil seçimi.

**Kullanıcı kararı gerekenler:** ders çevirisinin sırası; İngilizcenin ders içeriği bitmeden "arayüz İngilizce, dersler Türkçe" biçiminde sunulup sunulmayacağı.
