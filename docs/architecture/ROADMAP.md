# Aşamalı geliştirme sırası

Bu sıra öneridir. Her adımın sonunda çalışan kapsamı, açık riskleri ve ölçümleri yaz. Onaylanmayan adımı tamamlanmış sayma.

| Aşama | Çıktı | Geçiş ölçütü |
|---|---|---|
| 0 | Windows için küçük arayüz ve profil denemesi, editör ve yalıtım adayları | Harici hesap yok, pil ve priz ölçümü, iki ekran ve güvenlik sınırları raporlandı |
| 1 | Kurulum, gezinme, ayarlar ve paneller | Seçili araçlarla çevrimdışı açılış, ayırıcılar ve monitör geçişi çalışıyor |
| 2 | Yerel profiller, isteğe bağlı şifreleme, kurtarma ve yedek | 01–11 ve 14–19 ilgili sınamaları, veri kaybı senaryoları ve yedek ayrımı doğrulandı |
| 3 | Eğitim motoru, not, sözlük, tekrar ve kaynak dizini | Bir konu tahmin, üç görev, ipucu ve devam etme ile uçtan uca yürütüldü |
| 4 | Editör ve güvenli çalıştırma altyapısı | Süre, bellek ve erişim kontrolleri, kullanıcı durdurması, yalıtım yokken güvenli davranış sınandı |
| 5 | C++ pilotu ve 8086 laboratuvarı | C05 ve A04–A07 örneklerinde adım izleme ve farklı doğru çözümler çalıştı |
| 6 | Ortak SQL, T-SQL, MySQL, JavaScript, HTML ve CSS | Akıllı sera verisi gerçek motorlarda sınandı, web önizlemesi yalıtıldı |
| 7 | Diğer diller, Git ve proje araçları | Her ortam ayrı kurulur, sürüm ve lisans kaydı vardır |
| 8 | Elektronik, iş istasyonları, ağ, güvenlik, test ve görüntü işleme | Bağımsız ve ortak senaryolar çevrimdışı çalıştı |
| 9 | İsteğe bağlı yerel öğretmen, kariyer yolları, teknik İngilizce ve mülakatlar | Model olmadan da ilerlenebilir. Puan ve günlük sınır yok |
| 10 | Genişletilmiş içerik ve yayın hazırlığı | İçerik, lisans, erişilebilirlik, güvenlik, güç ve sürüm geçişi kanıtları hazır |

## Eğitim içeriği öncelik grubu (kullanıcı kararı, 0.6C.7)

1. Assembly 8086, 2. C++, 3. T-SQL, 4. Python, 5. JavaScript. Önce temel ve orta seviye. Müfredat onaylı sırayla işlenir; her modül sonunda otomatik kalite kontrolü ve yerel commit, başarılıysa sonraki modül (KALITE_KONTROL.md). CURRICULUM.md içindeki diğer onaylı eğitimler (C, TypeScript, SQL çeşitleri, web, elektronik ve diğerleri) bu gruptan sonra gelir.

Durum (17.12.2026, ölçüm): Assembly 8086 için 67 ders yazıldı (Temel ve Orta A00–A15, B1–B5; İleri A16–A19, B6). Otomatik kalite denetimi ve testler geçti; 61 konunun tamamı insan incelemesi bekliyor. Dil sonu üç proje, serbest uzunlukta program yazma ve değerlendirme altyapısı kurulana kadar bekliyor (Raporlar/0018).

Durum (17.12.2026, 0.6C.11–12): proje çalışma ortamı kuruldu (dilden bağımsız veri modeli, sim8086 değerlendiricisi, işçide değerlendirme, otomatik kayıt, sürüm geçmişi, yedi düzey yardım). Üç bitirme projesi (otopark, depo sayım, sensör tamponu) uygulamada; örnek, alternatif ve tipik yanlış çözümlerle sınandı. Sırada: bağımsız Codex incelemesi (K44) ve kullanıcı incelemesi. Gerçek 8086 emülatörü ve diğer dillerin değerlendiricileri kapsam dışı (Raporlar/0019, 0020).

Güncelleme (22.12.2026, K49–K50): Rust, gelecekte eklenecek eğitimler listesine alındı; müfredatına başlanmadı. Go, yapay zekâ ve görüntü işleme eğitimleri ertelendi, iptal edilmedi.

## Yeni dillerin teknik hazırlığı (0.9.4 incelemesi, öneri)

Ders, soru, sözlük, not ve ilerleme sistemi dilden bağımsızdır; yeni bir eğitim katalog kaydı, içerik ve üreteçli alıştırmayla eklenir. Asıl iş, kodun güvenli çalıştırılmasıdır.

| Grup | Diller | Çalıştırma için gereken | Not |
|---|---|---|---|
| Mevcut C++ altyapısına en yakın | C | Aynı WASI derleyicisi | Yeni bağımlılık istemez; içerik ve sık hatalar C'ye göre yazılmalı |
| Yalnız anlatımla başlanabilir | Git ve GitHub, HTML, CSS | Çalıştırma gerekmez; HTML ve CSS için yalıtılmış önizleme | HTML ve CSS 0.9.5 ile yapıldı, 0.9.6 ile 73 derse çıktı; yalıtılmış önizleme (K70) |
| Yalıtılmış yorumlayıcı ister | JavaScript, Python, TypeScript, PHP | WebAssembly içinde çalışan motor; boyutu ve lisansı her dil için ayrıca araştırılır | JavaScript 0.9.5 ile yapıldı: QuickJS-ng motoru, 60 ders (K69). Diğerleri için motor seçilmedi |
| Derleyici ya da büyük çalışma ortamı ister | Rust, Java, C# | Ayrı paket; Rust derleyicisinin yalıtımda çalışması kanıtlanmadı | Rust eğitim dili olarak listede kalır |
| Sistem komutları | Bash, PowerShell | Gerçek kabuk açılmaz; önce hazır örnek ve adım adım anlatım | Serbest komut güvenlik kararı ister |
| Veritabanı | MySQL | Ayrı motor ya da SQL dersleriyle ortak anlatım | T-SQL ile farkları ayrı gösterilmeli |

Go, görüntü işleme ve yapay zekâ eğitimleri beklemededir. Bu tablo sıra kararı değildir; eğitim önceliği yukarıdaki kullanıcı kararına bağlıdır.

**JavaScript'ten sonraki diller (0.9.5 değerlendirmesi, öneridir; karar kullanıcınındır).** JavaScript eğitimi; ders biçiminin, soru üreteçlerinin, uygulamalı çalışmaların ve laboratuvar iskeletinin yeni dilde kod değiştirmeden kullanılabildiğini gösterdi. Yeni dilde asıl iş üç şeydir: güvenli çalıştırma yolu, örnekleri doğrulayan denetim ve içerik. Menüye boş eğitim konmaz; bir dil ilk modülü, laboratuvarı ve denetimi hazır olunca görünür.

| Sıra | Dil | Hazır olan | Eksik olan |
| --- | --- | --- | --- |
| 1 | Python | Yorumlayıcıyı ayrı Worker'da sınırla çalıştırma düzeni | WebAssembly yorumlayıcı seçimi: boyut, lisans, standart kitaplık kapsamı ölçülmedi |
| 2 | TypeScript | Çalıştırma motoru; Monaco ile gelen tür denetleyicisi | Tür hatalarının Türkçe açıklaması, denetleyicinin laboratuvara bağlanması |
| 3 | C | C++ derleyici paketi C de derler; sözlük ve bellek görselleri ortak | C başlıkları ve örnekleriyle deneme; öğrenci kodunda C++ ile aynı güvenlik kapısı |
| 4 | Git ve GitHub | Etkileşimli anlatım altyapısı | Commit ve dal grafiği benzetimi; gerçek hesap istemeden çalışmalı |
| 5 | Bash, PowerShell | Hazır örnek izleme düzeni | Sanal dosya ağacı; gerçek kabuk açılmaz |
| 6 | PHP | Yorumlayıcı düzeni | WebAssembly motoru araştırılmadı |
| 7 | Java, C# | Yok | Büyük çalışma ortamı; ayrı paket ve disk kararı |

## İsteğe bağlı gelecek modüller (kullanıcı kararı, 0.6C.8)

- Assembly 8086 eki: 8087 kayan nokta yardımcı işlemcisi (ESC/WAIT arayüzü A19'da kalır).
- Assembly 8086 eki: PC donanımı ayrıntıları (klavye, ekran, seri ve paralel port, zamanlayıcı). Genel giriş/çıkış ve kesme konuları A16'da kalır.

Fiziksel kartlar, yeni işletim sistemleri ve sertifika sınavlarına hazırlık ileri sürümlere ayrılır.

## Not defteri: ileri özellikler (kayıt, uygulanmadı)

0.6C.4 yalnız temel not defterini kurdu: düz metin, otomatik kayıt, arama ve çöp kutusu. Kullanıcı kararı: temel not defterinden sonra eğitim sistemine geçilir, aşağıdakiler daha sonra ele alınır. Hepsi aday, hiçbiri kesin değildir.

- Düzen: zengin metin editörü (rich text), Notion benzeri blok düzeni, seçime göre biçim araçları, isteğe bağlı üst araç çubuğu, başlıklar, renk, kalın ve italik, tablo ve kontrol listesi.
- Görsel: resim ekleme ve ekran görüntüsü yapıştırma, serbest çizim, şekil, ok ve metin kutusu, resim üstüne çizim.
- Kod: sözdizimi renkli kod blokları, kodu kopyalama ve laboratuvarda açma.
- Düzenleme: klasörler ve otomatik ders grupları, özel etiketler ve favoriler, hızlı notlar, not şablonları.
- Bağlantı: ders, konu ve kod satırı bağlantıları; kod değişince satır bağlantısının korunması; ders ile not arasında çift yönlü bağlantı; ders içinde boyutu değişen not paneli.
- Tekrar: hazır ve özel tekrar durumları, "Tekrar çalışılacaklar" ekranı.
- Geçmiş ve dışa aktarma: son 10 sürüm geçmişi; PDF, DOCX, Markdown ve TXT dışa aktarma; bir dersin notlarını toplu dışa aktarma.

Altyapı notu: `notes.format` sütunu bugün yalnız `text` kabul eder. Yeni biçim, şema yükseltmesi ve dönüştürme sınamasıyla eklenir.

## Güncel öncelik · 19.12.2026 · K47
Önce kullanılabilirlik, eğitim kalitesi, teknik doğruluk ve uygulamalı öğrenme gelir. Planlı eğitimler ek özelliklerden önce tamamlanacak. Yukarıdaki diğer işler ve yayın riskleri korunur.
1. 0.6C.15 — Başlangıç ve gerçek Assembly turu, yardım, günlük erişim.
2. 0.6C.16 — Mikrobilgisayar ve Assembly final hazırlığı, 67 dersin öğrenci açısından denetimi. Sınav kapsamı bilinmiyor.
3. 0.6C.17 — Doğrulanan ders örneklerini ayrı çalışma alanında gerçek laboratuvara bağla.
4. 0.6C.18 — Ayrı yerel Windows sürümü, çevrimdışı masaüstü kabulü ve duruş. İmza, kurulum ve genel yayın açık kalır.

## Gelecek işler · Kodu Tahmin Et · K48
Beş zorluk seviyesi, performansa göre zorluk önerisi, değişken soru şablonları, gerçek emülatör doğrulaması. Yazmaç, bayrak, bellek, yığın ve port tahmini. Açıklamalı çözüm, yanlışları tekrar çözme, benzer soru üretimi, konu bazlı başarı ve zayıf konu analizi. Serbest alıştırma, süreli sınav, özel çalışma oturumu ve kendi kodundan tahmin. Diğer programlama dillerine genişleyebilir altyapı. Uygulama ertelendi.
