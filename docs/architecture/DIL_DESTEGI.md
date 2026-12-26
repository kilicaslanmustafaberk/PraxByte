# İngilizce dil desteği | İnceleme ve plan

Son güncelleme 24.12.2026. Hedef (kullanıcı onaylı): kurulumda dil seçimi ve Ayarlar'dan dil değiştirme; Türkçe ve İngilizce. Bu belge altyapıyı anlatır. **İngilizce seçeneği tamamlanana kadar uygulamada gösterilmez.**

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

1. **Soru özeti (`soruOzeti`)** soru metnini de kapsar. Çevrilen soru farklı özet verir ve kayıtlı yanlış, "içeriği güncellendi" diye görünür. Çözüm: özet her zaman Türkçe kaynaktan hesaplanır. Alıştırmalar henüz çevrilmediği için bugün etkisi yoktur; ilk soru çevirisinden önce yapılmalıdır.
2. **Son okunan bölüm** (çözüldü, 0.9.5): çevrilen bölüm Türkçe başlığını `asil` alanında taşır ve yer hep bununla saklanır. Eski kayıtlar olduğu gibi okunur.

## Seçilen yaklaşım

Yeni bağımlılık eklenmez. `apps/desktop/src/dil/` içinde:

- `tr.ts`: Türkçe metinler. Türü, diğer dillerin uyması gereken biçimdir; eksik çeviri derlemede hata verir.
- `en.ts`: İngilizce karşılıklar. Yalnız seçilirse yüklenir.
- `index.ts`: etkin dil ve `metinler()` işlevi.

Değişken içeren metinler işlevdir: `dersBasla: (ad) => ...`. Böylece Türkçe eklerin ve İngilizce sözcük sırasının farkı cümle parçalayarak çözülmeye çalışılmaz. Tarih ve sayı biçimi `Intl` ile dilden alınır.

**Teknik deneme (0.9.2):** ana menü ve ana sayfa metinleri bu yapıya taşındı ve İngilizce karşılıkları yazıldı. Görünen Türkçe metin değişmedi. Eğitim kartlarındaki durum ve düğme metinleri (“Henüz başlamadın”, “Başla: …”) başka ekranlarla ortak bileşenlerden geldiği için henüz taşınmadı; denemede Türkçe görünür. İngilizce, yalnız gizli testte açılır; ayarlarda ya da üretim sürümünde seçilemez.

**0.9.3:** eğitim merkezinin sekmeleri, eğitim kartları ve uygulamalı çalışmalar ekranının arayüz metinleri de taşındı. Çalışmaların kendi içeriği (senaryo, adımlar, ipuçları) Türkçedir. Bütün uygulamanın çevrildiği anlamına gelmez; İngilizce hâlâ seçilemez. **Öneri:** dil, uygulama içinde Ayarlar'dan değişsin; kurulumda yalnız ilk değer sorulsun. Böylece dil değiştirmek için yeniden kurulum gerekmez.

**0.9.4:** ders sayfasının başlıkları ve hata rehberi ekranının arayüz metinleri taşındı. Eğitim başına üç, toplam dokuz dersin anlatımı İngilizce yazıldı (`dersler-en.ts`). Çeviri asıl derse eklenir (`dersCeviri.ts`): kimlik, kod, çıktı, alıştırma ve kaynak değişmez; birim testi bölüm, paragraf ve tablo sayılarını karşılaştırır. Alıştırmalar Türkçedir ve ekranda böyle yazar. İngilizce metinleri henüz bir insan gözden geçirmedi. Dil seçimi uygulamada yoktur; deneme yalnız görünmez kabul testinde açılır.

**0.9.5 (24.12.2026):** uygulamanın bütün ekran metinleri çevrildi. İngilizce yine normal kullanıcıya kapalıdır, çünkü sorular ve uygulamalı çalışmalar Türkçedir. 25.12.2026 itibarıyla 303 dersin tamamının anlatımı çevrildi (C++ 87, Assembly 67, SQL 65, JavaScript 60, HTML ve CSS 24). JavaScript ve HTML/CSS derslerinin (84 ders) alıştırmaları, ipuçları, seçenekleri ve çözüm açıklamaları ile JavaScript’in etkileşimli konuları da çevrildi; bu 80 ders baştan sona İngilizcedir. Dil karşılaştırmaları da çevrildi. C++, Assembly ve SQL alıştırmaları ile etkileşimli konuları, sözlük, çalışmalar ve soru bankası Türkçedir.

Alıştırma ve etkileşimli konu metinleri değerlerden üretildiği için kalıpla çevrilir: sayı ve tırnaklı değer `{0}`, `{1}` olur, kalan cümle sözlükte aranır (`alistirmaCeviri.ts`, `etkilesim/ceviri.ts`; sözlükler `alistirma-en-js.ts`, `alistirma-en-web.ts`, `konu-en-js.ts`, `karsilastirma-en.ts`). Birim testleri eksik kalıbı, değişen kodu ve değişen cevabı yakalar. Çevirileri bir insan henüz gözden geçirmedi.

| Bölüm | Toplam | Çevrilen | Eksik |
|---|---|---|---|
| Ekran metni (`cev("…")`, `arayuz-en.ts`) | 2.579 | 2.579 | 0 |
| Ders ve modül adı, ders özeti (`katalog-en.ts`) | 664 | 664 | 0 |
| Ders anlatımı (`dersler-en*.ts`) | 303 | 303 | 0 |
| Alıştırmaları da çevrilmiş ders | 303 | 84 | 219 |
| Dil karşılaştırması (`karsilastirma-en.ts`) | 33 | 33 | 0 |
| Uygulamalı çalışma içeriği | 182 | 0 | 182 |
| Soru bankası içeriği | 1.202 | 0 | 1.202 |

Ekran metinleri kaynakta Türkçe durur: `cev("Kaydet")`. Etkin dil İngilizceyse aynı metin `arayuz-en.ts` içinden bulunur; `{0}`, `{1}` yerlerine değerler yazılır. Yeni bir ekran metni eklerken `cev` kullanılır ve İngilizcesi sözlüğe yazılır. Yazılmazsa `dil.test.mjs` hata verir; aynı test kullanılmayan anahtarı ve değişkeni bozulmuş çeviriyi de bulur. Veriden gelen adlar (`Temel`, örnek ve proje adları) `cevAd` ile `adlar-en.ts` içinden alınır. Tarih biçimi `yerel()` ile seçilir.

Geliştirme sunucusunda dil, Ayarlar › Erişilebilirlik › **Dil / Language** seçeneğinden değişir; sayfa yenilenir ve kayıtlara dokunulmaz. Yayın paketine bu seçenek ve İngilizce sözlük girmez. `main.tsx` önce dili, sonra `basla.tsx` ile uygulamayı yükler; çünkü bazı metinler modül yüklenirken okunur. `tools/acceptance/dil-ekranlari.mjs` kırk ekranı İngilizce açar ve arayüzde Türkçe kalan metin bulursa hata verir. Çeviriyi henüz bir insan gözden geçirmedi.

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
