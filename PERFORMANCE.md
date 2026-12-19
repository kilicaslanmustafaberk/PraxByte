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
- 16.12.2026 prizde kısa ölçüm (0007, üretim EXE, yalıtılmış profil ve ayarlar, normal pencere 1280×800): başlangıç ekranı önde boşta 120 sn orantılı 133 MiB, özel çalışma kümesi ortalama 95 MiB, CPU ortalama %0,003 (24 mantıksal işlemci); arka planda ve küçültülmüşken orantılı yaklaşık 138 MiB, özel çalışma kümesi 99 MiB. Açılış ve kapanış (5 tur): kullanılabilir ekran ortalama 480 ms, kapanış (çıkış paneli onayından sonra) ortalama 818 ms, artık süreç 0.
- Aynı gün editör açılışı (3 tur, ortalama): CodeMirror 6 ilk açılış 396 ms, ek orantılı bellek +34 MiB; Monaco ilk açılış 491 ms, ek orantılı bellek +64 MiB. Monaco artık ayrı belgede açıldığı için bu süre ve bellek sayfa geçişini de içerir; 0006 değerleriyle bire bir karşılaştırılamaz. Ana ekrana dönünce ek bellek kalıyor (CodeMirror +34, Monaco +58 MiB) ve ikinci açılışta yaklaşık 10–25 MiB daha artıyor. Uzun seride sürekli büyüme olup olmadığı ölçülmedi.

## Editörden dönüş belleği · referans (0011, K32)

K24 yalnız ilk açılıştaki oturmuş ana ekranda geçerli. Editörden dönüş ayrı ölçüt; sorun çözülmüş sayılmaz. Ölçüm: 16.12.2026, prizde, üretim EXE, `Measure-PraxByte.ps1 -Scenario Cycles -Rounds 5`, normal pencere, ölçüm modu, sonuçlar `%TEMP%\pb11-perf` (git dışı).

| Ölçüm (orantılı / özel MiB) | CodeMirror 6 | Monaco Editor |
|---|---|---|
| Oturmuş ana ekran, ilk açılış (Idle, 20 sn ısınma) | 130 / 96 | 130 / 96 |
| Dönüşten 120 sn sonra, 5. tur | 178 / 138 (3 ölçüm 177,5–178,4) | 197–212 / 154–171 (3 ölçüm) |
| Oluşturucu süreç artışı | +20 | +41 |
| GPU süreci artışı | +3 | +9 |
| Sonraki açılış süresi | ~350 ms (ilk 400) | ~430 ms (ilk 513) |

- Boşta CPU: önde %0,03, arka planda %0,004, küçültülmüş %0. Uygulamanın iGPU/dGPU kullanımı %0.
- Yeniden araştırma ölçütü: aynı senaryoda turlar boyunca sürekli büyüme, referansın belirgin üstünde dönüş belleği veya açılış süresi, ya da boşta CPU/GPU artışı.

### Laboratuvardan dönüş (0040, K32 kapsamında ölçüm)

19.12.2026, prizde, üretim EXE (15 532 544 bayt), `node tools/acceptance/lab-k32.mjs <exe> <geçici> <sonuç.json> [editör]`; ölçüm `tools/performance/Snapshot-PraxByte.ps1` (Measure-PraxByte ile aynı hesap). Her editör ayrı oturumda 5 tur: ana ekran → laboratuvar → derle → ~131 000 adım yürüt (100 000 adımlık geçmiş dolar) → ana ekran. K24 ve K32 kararları değişmedi.

| Ölçüm (orantılı / özel MiB) | CodeMirror 6 | Monaco Editor |
|---|---|---|
| Ana ekran, tur öncesi | 129 / 85 | 171 / 126 (Monaco geçişi için laboratuvar bir kez açılmıştı) |
| Laboratuvar, geçmiş dolu (1. tur) | 170 / 125 | 211 / 165 |
| Dönüş 1. / 10. sn, turlar 1–4 | 159–181 / 112–135 | 184–220 / 137–174 |
| Dönüş, 5. tur, 10 / 30 / 60 / 120. sn | 152 / 104 – 153 / 105 | 176 / 129 – 178 / 131 |
| Uygulama süreci: geçmiş dolu → dönüş | 18,9 → 8,5–9,3 | 19,3 → 8,8–9,6 |
| Laboratuvar açılışı | 338–447 ms | 332–437 ms |

- Dönüşten 120 sn sonra değerler 0011 editör referansının altında (CodeMirror 178/138, Monaco 197–212/154–171).
- Turlar boyunca sürekli büyüme yok; oluşturucu süreç turlar arasında çöp toplamaya göre iniş çıkış gösteriyor.
- CPU dönüşte %0–0,065 (24 mantıksal işlemciye göre). WebView2 süreç sayısı 6, iş parçacığı 174–190, kalan NASM süreci 0, geçici klasör ve AppContainer kalıntısı 0.
