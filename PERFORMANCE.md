# Sessiz çalışma

Kullanıcı bilgisayarı Windows 11 Pro, i7-14650HX, 32 GB RAM ve RTX 5060 8 GB. Bu donanım asgari sistem gereksinimi değildir. Pilde sessiz, prizde dengeli mod başlangıç ayarıdır. Manuel seçim ve otomatiğe dönüş korunur.

- Uygulama başlangıcında yalnız ana görünüm ve gerekli profil verilerini hazırla. Kullanılmayan derleyicileri, veritabanı motorlarını, sanal ortamları ve modeli başlatma. Başka uygulamaların süreçlerini kapatma.
- Görünmeyen animasyonları durdur. Ders görselleri statik olsun. Gereksiz dosya taraması ve sık ağ sorgusu yapma. Öğretmeni yalnız talep edildiğinde kullan. Kısılmış pencerede devam eden derleme ve kayıtları kaybetme.
- Boşta ilk deneme hedefleri tüm uygulama süreçlerinde ortalama CPU en fazla %0,5, başlangıç ekranında orantılı bellek (ortak sayfalar paylaşan süreç sayısına bölünür) toplamı en fazla 160 MiB ve özel çalışma kümesi toplamı en fazla 120 MiB. Toplam çalışma kümesi bilgi için raporlanır; ortak sayfaları her süreçte yeniden saydığı için hedef değildir. Editör açıkken bu sınırlar doğrudan uygulanmaz; editörün ilave maliyeti başlangıç ekranına göre ayrıca ölçülür (K24). Bunlar onaylanmış ölçüm değildir.
- Önce uygulama kapalı 10 dakikalık referans al. Aynı güç profili ve ortamda açılış, ısınma sonrası 10 dakika boşta bekleme, okuma ve düzenlemeyi ayrı ölç. Sonra derleme, simülasyon ve model kullanımını ayrı dene. Pil ve prizde tekrarla.
- CPU, RAM, GPU, sıcaklık, fan sesi ve mümkünse fan devri kaydet. Sensör okunmuyorsa bunu belirt. Harici ekranın GPU etkisini aynı ekran düzeniyle kıyasla. Fan denetimine müdahale etme. Sıfır fan sesi garantisi verme.

## Editör karşılaştırması

KARARLAR.md K02 ve K15 için önce editörsüz referans al. Monaco Editor ve CodeMirror 6 ile aynı dosyayı, dil işlevlerini ve yazma akışını aynı dağıtım koşullarında ölç. İlk açılış, tuş gecikmesi, kapanışta kalan işçiler, CPU, özel bellek, çalışma kümesi ve GPU etkisini pilde ve prizde karşılaştır. Sonuçları kaydetmeden editör seçme.

- 16.12.2026 prizde ölçüm (0006, tools/performance Editor ve EditorOpen senaryoları, her açılış yalıtılmış WebView2 profiliyle): editörsüz başlangıç ekranı orantılı bellek yaklaşık 145 MiB, özel çalışma kümesi yaklaşık 106 MiB. Editör açıkken ek orantılı bellek ortancası Monaco yaklaşık 49 MiB, CodeMirror 6 yaklaşık 25 MiB. İlk açılış ortancası Monaco 494 ms, CodeMirror 387 ms. Ayrıntı ve sınırlar Raporlar/0006-ClaudeCode.md içinde.
- Ana ekrana dönüşte (sayfa yenilenir, aynı oluşturucu süreci kalır) bellek 120 sn içinde başlangıç düzeyine inmiyor. Sürekli büyüme görülmedi, nedeni doğrulanmadı. Pilde ölçüm henüz yapılmadı.
