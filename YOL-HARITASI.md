# PraxByte yol haritası

Bu dosya yapılacak işlerin tek listesidir. `YOL-HARITASI.html` aynı veriden üretilir: `node tools/yol-haritasi/uret.mjs`. Bir işi başlatmak için kimliğini yazmak yeterlidir (örnek: "N01 işini yap"). Raporlar yalnız geliştirme bilgisayarındadır.

Doğrulama düzeyleri birbirinin yerine geçmez. Tarayıcı testinden geçen iş, gerçek EXE'de denenmiş sayılmaz. Listede "Gerçek kullanıcı tarafından doğrulandı" düzeyine ulaşan iş henüz yoktur.

## Bugünkü durum

- Son güncelleme: 28.12.2026
- En son çalışma: 0135-B
- Kullanılabilen günlük sürüm: 0.9.9-gelistirme10
- En güncel aday: 0.9.9-gelistirme10

## Kritik sorunlar

- **E02** Derslerin hiçbiri henüz insan incelemesinden geçmedi.
- **G04** Uygulama ve derleyici paketi yalnız Windows Sandbox'ta denendi (standart hesap dahil); ikinci bir gerçek bilgisayarda denenmedi.
- **R02** Depoda lisans yok; başkaları kodu izinle kullanamaz.
- **F03** 4 GB ve 8 GB bellekli bilgisayarda deneme yok.

## Sıradaki önerilen beş görev

1. **P06** İki monitör, gerçek ölçek ve fiziksel tuşla kısa deneme
2. **G04** Gerçek ikinci bilgisayarda, yönetici olmayan hesapla kurulum
3. **E01** C++ derslerinin ayrıntılı okunması
4. **S01** Ekran okuyucuyla ana akış
5. **G06** Güncel tanıtım belgeleri

## Kullanıcı kararı bekleyenler

- **R02** Kod ve ders içeriği hangi lisansla açılsın?
- **B02** GitHub'da özel güvenlik bildirimi açılsın mı?
- **C08** Ayrı bir sınama klasörüne MySQL indirilip yeni kalıcılık gerçek motorda denensin mi?
- **Y05** Ayrı bir sınama klasörüne model indirilip öğretmen gerçek modelle denensin mi?
- **L08** SQL Server LocalDB kurulsun mu?

## 1.0.0'a kalan önemli işler

- **R02** Lisans seçimi
- **G04** Gerçek ikinci bilgisayarda kurulum (Sandbox denemesi geçti)
- **K02** Güncelleme anahtarı ve gerçek yayınla deneme
- **E02** Derslerin insan incelemesi
- **F03** Zayıf bilgisayarda deneme
- **G06** Güncel tanıtım belgeleri

## Alan: Genel uygulama altyapısı

### A01 · On eğitimli çevrimdışı uygulama

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: Tauri, Rust, React ve SQLite üzerinde hesapsız ve çevrimdışı çalışan Windows uygulaması.
- Bağımlılık: Yok
- Kabul: 502 ders, 1.486 soru ve 207 uygulama katalogdan okunsun
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 27.12.2026
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: Yeni eğitim eklenince sayımı yenile

### P07 · Özel C++ derlemesi ve çıktı tutarlılığı

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: Özel yapılandırmayla derlenen test ayrı koşulmuyor; ara sıra boş çıktı görüldü.
- Bağımlılık: Yok
- Kabul: Test ayrı derlensin, boş çıktıda tanı kaydı alınsın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: Boş çıktıyı yeniden üreten koşuyu yaz

### A10 · Açılış geçişi

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Orta
- Açıklama: Uygulama açılırken mavi koyu zeminde logo ve ad kısa süre belirginleşir; Ayarlar'dan kapatılabilir.
- Bağımlılık: Yok
- Kabul: Yapay bekleme yok, beyaz ekran yok, sekme geçişinde yinelenmez, azaltılmış harekete uyar
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: Öğrenciden görüş al

## Alan: Arayüz ve navigasyon

### A02 · Üst menü ve metro haritası

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: Yatay menü, eğitim haritası ve laboratuvarlar arasında her yöne geçiş.
- Bağımlılık: Yok
- Kabul: 30 yönlü geçiş, iki editörde 16 geçiş; art arda basışta son basılan ekran açılsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0132-ClaudeCode.md](Raporlar/0132-ClaudeCode.md)
- Sıradaki: Yeni kayıtlı ekran eklenince aynı çıkış sırasını kullan

### P01 · Son EXE ile görünür öğrenci akışı

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Kritik
- Açıklama: Gerçek dosya seçici, F11, Esc, kapanış, not ve profil düğmeleri ekranda denenir.
- Bağımlılık: A09
- Kabul: Görünür testlerin hepsi son adayda geçsin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: Her yeni adayda yinele

### P06 · Gerçek ekran ve donanım denemesi

- Durum: ⬜ Başlanmadı
- Öncelik: Yüksek
- Açıklama: Fiziksel tuş, yan fare düğmesi, iki monitör ve gerçek ekran ölçeği otomasyonla tam ölçülemiyor.
- Bağımlılık: Yok
- Kabul: Kullanıcı iki monitörde ve %125 ölçekte ana akışı tamamlasın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: Kullanıcıyla kısa deneme listesi yap

### U01 · Üç marka teması prototipi

- Durum: 🟣 Kullanıcı kararı gerekiyor
- Öncelik: Orta
- Açıklama: Yeşil logo ile mavi arayüz uyumu için karşılaştırma. Kullanıcı şimdilik mavi temanın kalmasını istedi.
- Bağımlılık: Yok
- Kabul: Aynı ekranların açık ve koyu karşılaştırması, karşıtlık ölçümü
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0129-B-Codex.md](Raporlar/0129-B-Codex.md)
- Sıradaki: Kullanıcı isterse prototip hazırla

### U05 · Varsayılan yeni tema

- Durum: ⏸ Ertelendi
- Öncelik: Düşük
- Açıklama: Yeni temaya geçiş; mavi tema korunurken beklemede.
- Bağımlılık: U01
- Kabul: Var olan tercihler korunur
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0129-B-Codex.md](Raporlar/0129-B-Codex.md)
- Sıradaki: U01 kararını bekle

### U06 · Haritada küçük ekran ve yakınlaştırma

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: Büyük harita ekrana sığdırılınca etiketler çok küçülüyor.
- Bağımlılık: Yok
- Kabul: Etiketler her ölçekte okunur, odak ve geri dönüş çalışır
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti
- Son doğrulama: 27.12.2026
- Rapor: [0127-ClaudeCode.md](Raporlar/0127-ClaudeCode.md)
- Sıradaki: Sığdırmada en küçük yazı boyu koy

### U07 · Ayarlarda arama

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Orta
- Açıklama: Ayarlar penceresinde ada göre arama; ilk uyan bölüm açılır.
- Bağımlılık: Yok
- Kabul: Yazılan sözcüğe uyan ayar bölümü gösterilsin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: Yeni ayar eklenince arama dizinine de ekle

### U08 · Çevrimdışı durum göstergesi

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Düşük
- Açıklama: Model ve MySQL indirme onayında ve geri bildirimde bağlantı yoksa yazıyla söylenir.
- Bağımlılık: Yok
- Kabul: Yalnız internet isteyen işlerin yanında durum görünsün
- Doğrulama: Kaynak kodda mevcut · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: İnternet isteyen yeni iş eklenince aynı notu kullan

## Alan: Profil ve kullanıcı yönetimi

### A07 · Profil yönetimi ve ilerleme sıfırlama

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: Ad ve simge değiştirme, silme, tek ya da bütün eğitimlerin ilerlemesini sıfırlama.
- Bağımlılık: Yok
- Kabul: Diğer profiller ve notlar etkilenmesin, sıfırlamadan önce yedek alınsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 27.12.2026
- Rapor: [0129-B-Codex.md](Raporlar/0129-B-Codex.md)
- Sıradaki: Silme ile sıfırlama farkını öğrenciyle dene

### P04 · Silinen profili yedekten geri getirme

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: Seçim ekranında yedekten yeni profil oluşturulur; asıl yedek değişmez.
- Bağımlılık: A07
- Kabul: Ad çakışması ve bozuk yedek güvenle ele alınsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: Yedeği arayüzden kalıcı silme seçeneğini değerlendir

### P05 · İsteğe bağlı profil kilidi

- Durum: 🟣 Kullanıcı kararı gerekiyor
- Öncelik: Orta
- Açıklama: Bugün parola yok. Kilit eklenirse unutulan parolada veri kaybı doğabilir.
- Bağımlılık: Yok
- Kabul: Tehdit modeli ve kurtarma yolu onaylansın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0129-B-Codex.md](Raporlar/0129-B-Codex.md)
- Sıradaki: Kullanıcı kararını al

## Alan: Kayıt ve yedekleme

### A03 · Güvenilir kayıt ve kapanış

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Kritik
- Açıklama: Geciken kayıt yeni metni ezmez; kapanış ve yedek, bekleyen yazımı tamamlar.
- Bağımlılık: Yok
- Kabul: Zorla kapatma ve hızlı kapanışta kayıt durur
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0129-C-ClaudeCode.md](Raporlar/0129-C-ClaudeCode.md)
- Sıradaki: Yeni ekranların kaydını aynı teste ekle

### A04 · Eski sürümden veri geçişi

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: 0.9.6 verisi yeni sürümde açılır; tanınmayan parçalı devre ayrı kopyada korunur.
- Bağımlılık: Yok
- Kabul: Eski profil, not, proje ve devre eksiksiz açılsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 27.12.2026
- Rapor: [0129-B-Codex.md](Raporlar/0129-B-Codex.md)
- Sıradaki: Şema değişirse yeni geçiş testi yaz

### P03 · Hata ve kesinti anında kayıt

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Yüksek
- Açıklama: Kayıt hatası, kota, eski yazım ve zorla kapatma denendi. Gerçekten dolu disk denenmedi.
- Bağımlılık: A03
- Kabul: Dolu diskte metin kaybolmaz ve hata açıkça söylenir
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0129-C-ClaudeCode.md](Raporlar/0129-C-ClaudeCode.md)
- Sıradaki: Küçük sanal diskle gerçek dolu disk denemesi yap

## Alan: Eğitim sistemi

### E01 · Ayrıntılı ders incelemesi

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Yüksek
- Açıklama: Riskli soru ve anlatımlar okunup düzeltildi; 0130, 0131 ve 0133'te 14 ders dosyası değişti.
- Bağımlılık: Yok
- Kabul: Her dersin kimliğiyle inceleme sonucu yazılsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti
- Son doğrulama: 28.12.2026
- Rapor: [0133-ClaudeCode.md](Raporlar/0133-ClaudeCode.md)
- Sıradaki: C++ derslerinden okumayı sürdür

### E02 · İnsan incelemesi

- Durum: 🔴 Engellendi
- Öncelik: Kritik
- Açıklama: Hiçbir ders henüz bir uzman ya da öğrenci tarafından onaylanmadı.
- Bağımlılık: Yok
- Kabul: Kimlik bazında insan geri bildirimi kaydedilsin
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: İlk on ders için inceleyecek kişiyi belirle

### E07 · İngilizce ders içeriği

- Durum: 🟣 Kullanıcı kararı gerekiyor
- Öncelik: Orta
- Açıklama: Arayüz ve ders anlatımı İngilizce; 182 uygulama ile soru bankası Türkçe. 219 dersin alıştırması çevrilmedi.
- Bağımlılık: Yok
- Kabul: Eksik bölümler ekranda açıkça belirtilsin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: İngilizcenin ne zaman açılacağına karar ver

### E08 · Alan bilgisi projeleri

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: Akıllı sera gibi, birkaç eğitimi aynı veriyle birleştiren ortak projeler.
- Bağımlılık: Yok
- Kabul: Her aşama hazır veriyle tek başına açılsın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0129-B-Codex.md](Raporlar/0129-B-Codex.md)
- Sıradaki: Akıllı sera senaryosunu yaz

## Alan: Öğrenme haritası

### E09 · Metro haritası ve ders durakları

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Orta
- Açıklama: Eğitimler hat, dersler durak olarak görünür; açık ve koyu görünüm vardır.
- Bağımlılık: Yok
- Kabul: Duraklar ders kaydıyla aynı durumu göstersin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 27.12.2026
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: U06 ile küçük ekranı iyileştir

### E04 · Gelişim merkezi

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: Gün, hafta ve ay özeti; ilk deneme ile tekrar ayrımı gerçek etkinlikten hesaplanır.
- Bağımlılık: Yok
- Kabul: İlk deneme ve tekrar ayrı görünsün
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti
- Son doğrulama: 27.12.2026
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: Haftalık hedefi öğrenciyle dene

## Alan: Soru ve tekrar sistemi

### E10 · Değişken sorular ve tekrar

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: Sorular üretilir, yanlışlar tekrar listesine girer, benzer soru istenebilir.
- Bağımlılık: Yok
- Kabul: Üretilen her sorunun yanıtı denetimden geçsin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: E06 ile eşdeğer yanıtları genişlet

### E06 · Soru ve görsel kalitesi

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: Eşdeğer doğru yanıtlar ve farklı bağlamlar genişletiliyor.
- Bağımlılık: Yok
- Kabul: Doğru ama farklı yazılmış yanıt yanlış sayılmasın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti
- Son doğrulama: 27.12.2026
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: Bildirilen soru hatalarını kimlikle topla

### E11 · Kodu Tahmin Et

- Durum: ⏸ Ertelendi
- Öncelik: Orta
- Açıklama: Yazmaç, bayrak, bellek ve çıktı tahmini için beş zorluk düzeyli çalışma (K48).
- Bağımlılık: E10
- Kabul: Doğru yanıt gerçek emülatörden gelsin
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0129-B-Codex.md](Raporlar/0129-B-Codex.md)
- Sıradaki: İlk sürümü Assembly ile sınırlayarak tasarla

## Alan: Kod editörü

### U03 · Editörün amacı ve laboratuvara aktarma

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Orta
- Açıklama: Editör örnek inceler, kod çalıştırmaz; bu açıkça yazılı ve kod laboratuvarda yeni çalışma olarak açılır.
- Bağımlılık: Yok
- Kabul: Var olan çalışmanın üstüne yazılmasın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: Öğrencinin farkı anlayıp anlamadığını dene

### U04 · Kod stüdyosu

- Durum: 🟣 Kullanıcı kararı gerekiyor
- Öncelik: Orta
- Açıklama: Çok dosyalı proje, sekmeler ve gerçek motorlarla tek çalışma alanı.
- Bağımlılık: U03
- Kabul: Kapsam ve ad prototip üzerinden seçilsin
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0129-B-Codex.md](Raporlar/0129-B-Codex.md)
- Sıradaki: Kullanıcı kararını al

## Alan: Not defteri

### E12 · Temel not defteri

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: Düz metin, otomatik kayıt, arama, çöp kutusu ve dışa aktarma.
- Bağımlılık: Yok
- Kabul: Kayıp olmadan kapanış ve geri alma
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: E13 kapsamını seç

### E13 · Gelişmiş not defteri

- Durum: ⏸ Ertelendi
- Öncelik: Düşük
- Açıklama: Zengin metin, görsel, klasör, etiket, sürüm geçmişi ve PDF.
- Bağımlılık: E12
- Kabul: Yeni biçim eski notları bozmasın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: En çok istenen iki özelliği seç

## Alan: Meslek simülasyonu

### E05 · Meslek görevleri

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: 25 görev var; Yıldız Market senaryosunda üç görev birbirine bağlı.
- Bağımlılık: Yok
- Kabul: Birden çok bağlı senaryo ve farklı doğru çözüm
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti
- Son doğrulama: 27.12.2026
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: İkinci bağlı senaryoyu yaz

### E14 · Mülakat ve kariyer yolları

- Durum: ⏸ Ertelendi
- Öncelik: Düşük
- Açıklama: İş görüşmesi soruları ve rol bazlı çalışma planı.
- Bağımlılık: E05
- Kabul: Puan zorunlu olmasın, öğretmensiz ilerlenebilsin
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: E05 bitince kapsamı yaz

## Alan: Teknik İngilizce

### E03 · Teknik İngilizce kartları

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: 45 terim kartı ve tekrar düzeni var.
- Bağımlılık: Yok
- Kabul: Hata metinleri ve ders bağlantıları da kapsansın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti
- Son doğrulama: 27.12.2026
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: Sık derleyici hatalarını kart yap

## Alan: Yapay zekâ öğretmeni

### A08 · Yerel öğretmen ve model yönetimi

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: İsteğe bağlı yerel model; durdurma, bellekten çıkarma ve diskten kaldırma ayrı işlemlerdir.
- Bağımlılık: Yok
- Kabul: Model yokken bütün dersler çalışsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 27.12.2026
- Rapor: [0129-B-Codex.md](Raporlar/0129-B-Codex.md)
- Sıradaki: Y02 ölçümünü yap

### Y01 · Öğretmenin doğruluğu

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Yüksek
- Açıklama: Görülmemiş 14 soruda 11 doğru, 2 eksik, 1 kısmen yanlış yanıt ölçüldü.
- Bağımlılık: Yok
- Kabul: Hatalar tek tek yazılsın, kaynak uygulama tarafından gösterilsin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti
- Son doğrulama: 27.12.2026
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: Yanlış yanıt veren konuları yeniden sına

### Y02 · Gerçek modelin süreç ölçümü

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: Yükleme, yanıt ve bellekten çıkarma gerçek modelle ölçülmedi.
- Bağımlılık: A08
- Kabul: Bellek ve süreç kapanınca geri verilsin
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: Yalıtılmış profille ölç

### Y03 · Gerçek indirme ve devam ettirme

- Durum: 🔴 Engellendi
- Öncelik: Orta
- Açıklama: Büyük indirme ayrı izin ve internet gerektiriyor.
- Bağımlılık: A08
- Kabul: Kesilen indirme kaldığı yerden sürsün
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0129-B-Codex.md](Raporlar/0129-B-Codex.md)
- Sıradaki: Kullanıcı izin verince dene

### Y04 · Kaynaklı ve kişisel yanıtlar

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: Yanıtın kaynağını uygulama seçer; kişisel sorular yerel kayıttan yanıtlanır.
- Bağımlılık: Yok
- Kabul: Yetersiz veri açıkça söylensin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti
- Son doğrulama: 27.12.2026
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: Belirsiz soru örneklerini çoğalt

### Y05 · Durdurmadan sonraki soru modele gitmiyor

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: Boş yanıt, kopan bağlantı ve çift gönderme giderildi; hazır yanıt nedenini yazar. İlk hatanın kesin nedeni kanıtlanamadı.
- Bağımlılık: Yok
- Kabul: Durdurmadan sonraki ilk soru yine modele gitsin ya da neden gitmediği yazsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti
- Son doğrulama: 28.12.2026
- Rapor: [0132-ClaudeCode.md](Raporlar/0132-ClaudeCode.md)
- Sıradaki: Ayrı sınama klasöründeki bir modelle yeniden üret

## Alan: Assembly 8086

### C01 · Assembly eğitimi ve laboratuvarı

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: 67 ders; NASM ve 8086 emülatörü, bayrak nedenleri açıklanır.
- Bağımlılık: Yok
- Kabul: Örnekler gerçek emülatörde çalışsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 27.12.2026
- Rapor: [0127-ClaudeCode.md](Raporlar/0127-ClaudeCode.md)
- Sıradaki: İnsan incelemesine ver

### C11 · 8087 ve PC donanımı ekleri

- Durum: ⏸ Ertelendi
- Öncelik: Düşük
- Açıklama: Kayan nokta işlemcisi ile klavye, ekran, port ve zamanlayıcı ayrıntıları.
- Bağımlılık: C01
- Kabul: Emülatör desteği doğrulansın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-ClaudeCode.md](Raporlar/0127-ClaudeCode.md)
- Sıradaki: Kapsamı öğrenci isteğine göre seç

## Alan: C

### C02 · C eğitimi ve laboratuvarı

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: 37 ders; gerçek derleyici, bellek izleme ve bitirme projeleri.
- Bağımlılık: Yok
- Kabul: Örnekler paketteki derleyiciyle çalışsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: İnsan incelemesine ver

## Alan: C++

### C03 · C++ eğitimi ve laboratuvarı

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: 87 ders; gerçek derleyici, kayıt tabanlı izleme ve bellek görselleri.
- Bağımlılık: Yok
- Kabul: Örnekler paketteki derleyiciyle çalışsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: İnsan incelemesine ver

### L01 · C ve C++ çalışma kaydı

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Orta
- Açıklama: Program bitince adım adım gezilir; adres, değer geçmişi ve 13 bellek görevi vardır.
- Bağımlılık: Yok
- Kabul: Değerler gerçek çalıştırmadan gelsin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti
- Son doğrulama: 27.12.2026
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: L02 sınırlarını daralt

### L02 · İzlemenin programı değiştirmemesi

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: goto ve longjmp içeren programlar izlenmiyor.
- Bağımlılık: L01
- Kabul: Tanımlı programda çıktı aynı kalsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti
- Son doğrulama: 27.12.2026
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: Desteklenmeyen yapıları ekranda açıkla

## Alan: Python

### C04 · Python eğitimi ve laboratuvarı

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: 49 ders; Pyodide ile yalıtılmış çalışma ve adım izleme.
- Bağımlılık: Yok
- Kabul: 261 izleme programı doğru sonuç versin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 27.12.2026
- Rapor: [0127-ClaudeCode.md](Raporlar/0127-ClaudeCode.md)
- Sıradaki: İnsan incelemesine ver

### L06 · Ders içinde kod deneme

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: Python ve C örnekleri ders içinde değiştirilip çalıştırılır; C++, JavaScript ve SQL için yok.
- Bağımlılık: Yok
- Kabul: Denemeler kaybolmadan laboratuvara aktarılsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 27.12.2026
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: JavaScript için ekle

## Alan: JavaScript

### C05 · JavaScript eğitimi ve laboratuvarı

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: 60 ders; QuickJS motoruyla yalıtılmış çalışma.
- Bağımlılık: Yok
- Kabul: Örnekler motorda çalışsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: İnsan incelemesine ver

## Alan: HTML ve CSS

### C06 · Web eğitimi ve laboratuvarı

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: 73 ders, 21 proje; yalıtılmış önizleme, Flex ve Grid çizimi.
- Bağımlılık: Yok
- Kabul: Önizleme internete çıkmasın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 27.12.2026
- Rapor: [0127-ClaudeCode.md](Raporlar/0127-ClaudeCode.md)
- Sıradaki: İnsan incelemesine ver

## Alan: SQL ve T-SQL

### C07 · SQL ve T-SQL eğitimi

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: 65 ders; yerel SQLite laboratuvarı ve motor farkları.
- Bağımlılık: Yok
- Kabul: Örnek sonuçlar motorda doğrulansın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: İnsan incelemesine ver

### L09 · Veritabanı deneyimi

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: Tablo ve ilişki görünümü, onaylı sıfırlama, kalıcı "Kendi veritabanım" ve üç motor farkı.
- Bağımlılık: C07
- Kabul: İlişkiler çizimle görünsün
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0132-ClaudeCode.md](Raporlar/0132-ClaudeCode.md)
- Sıradaki: Tablo ilişki görünümünü öğrenciyle dene

## Alan: MySQL

### C08 · Gerçek MySQL çalıştırma

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: Her profilin veritabanı ayrı ve kalıcı; sıfırlama onay ve yedek ister. Yeni davranış gerçek MySQL ile denenmedi.
- Bağımlılık: C07
- Kabul: Paket yokken ders çalışsın; tablolar kapanışta kaybolmasın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti
- Son doğrulama: 28.12.2026
- Rapor: [0132-ClaudeCode.md](Raporlar/0132-ClaudeCode.md)
- Sıradaki: İzin verilirse ayrı sınama klasöründeki MySQL ile dene

## Alan: SQL Server

### L08 · SQL Server LocalDB

- Durum: 🟣 Kullanıcı kararı gerekiyor
- Öncelik: Orta
- Açıklama: Gerçek T-SQL için Microsoft lisansı ve yönetici onayı gerekir.
- Bağımlılık: C07
- Kabul: 3.178 maddelik plan gerçek motorda koşsun
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0128-ClaudeCode.md](Raporlar/0128-ClaudeCode.md)
- Sıradaki: Kullanıcı kurulum kararını versin

## Alan: Git ve GitHub

### C09 · Git ve GitHub eğitimi

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: 35 ders; hesapsız benzetim ve komutların etkisini gösteren grafik.
- Bağımlılık: Yok
- Kabul: Gerçek depoya dokunulmasın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: İnsan incelemesine ver

## Alan: Elektronik ve Arduino

### C10 · Elektronik ve Arduino eğitimi

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: 29 ders; şema, breadboard, osiloskop ve Arduino benzetimi.
- Bağımlılık: Yok
- Kabul: Devre değerleri çözücü testinden geçsin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: İnsan incelemesine ver

### U02 · Kablo izleme ve renkler

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Orta
- Açıklama: 18 renk, özel renk, ad, kalınlık ve iki ucun vurgulanması.
- Bağımlılık: C10
- Kabul: Eski devreler aynı görünsün
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: Elle kablo yolu çizmeyi değerlendir

### L05 · Breadboard ve bileşenler

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: Çoğaltma, kalıcılık ve devre görevleri genişletiliyor.
- Bağımlılık: C10
- Kabul: Yeni parça eski kaydı bozmasın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: Çoğaltma kısayolunu görünür yap

## Alan: Robot el

### L04 · Robot el ve servo

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Düşük
- Açıklama: Beş duruşlu robot el, servo sinyaline bağlıdır; üç boyutlu görünüm kapatılabilir.
- Bağımlılık: C10
- Kabul: Duruş, sinyal değeriyle değişsin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: Birleşik bir görev ekle

## Alan: Bilgisayar donanımı

### N01 · Bilgisayar donanımı

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Yüksek
- Açıklama: Altı modüllü eğitim (parçalar, işlemci, bellek, depolama, uyum ve güç, açılış ve arıza), 24 soru ve laboratuvar var; dersler ile laboratuvar birbirine bağlı. İnsan incelemesi yok.
- Bağımlılık: Yok
- Kabul: İlk tam modül, uygulama, değerlendirme ve kayıt akışı
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0133-ClaudeCode.md](Raporlar/0133-ClaudeCode.md)
- Sıradaki: Dersleri bir donanım eğitmenine okut; sonra ağ kartı ve çevre birimleri modülünü planla

## Alan: İşletim sistemleri

### N03 · İşletim sistemleri

- Durum: ⬜ Başlanmadı
- Öncelik: Yüksek
- Açıklama: Süreç, bellek, dosya ve yetki kavramları.
- Bağımlılık: N01
- Kabul: İlk tam modül ve uygulama
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: N01 bitince modülü planla

### N02 · Windows temelleri

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: Ayarlar, hesaplar, hizmetler ve sorun giderme.
- Bağımlılık: N03
- Kabul: Gerçek Windows ayarı değişmesin
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Güvenli benzetim kapsamını yaz

### N04 · Linux

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: Dosya düzeni, kullanıcılar ve paketler.
- Bağımlılık: N03
- Kabul: Çevrimdışı benzetimle çalışsın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Kapsamı yaz

### N05 · Bash

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: Komutlar ve küçük betikler.
- Bağımlılık: N04
- Kabul: Gerçek kabuk açılmasın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Sanal dosya ağacını tasarla

### N06 · PowerShell

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: Nesne tabanlı komutlar ve betikler.
- Bağımlılık: N02
- Kabul: Gerçek kabuk açılmasın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Sanal komut kapsamını yaz

### N07 · Bilgisayar ağları

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: Adresleme, yönlendirme ve sık arızalar.
- Bağımlılık: N03
- Kabul: İlk tam modül ve benzetim
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Kapsamı yaz

### N18 · Dosya sistemleri

- Durum: ⬜ Başlanmadı
- Öncelik: Düşük
- Açıklama: Bölüm, dizin ve silinen verinin durumu.
- Bağımlılık: N03
- Kabul: İlk tam modül
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Kapsamı yaz

### N19 · Sistem günlüklerinin incelenmesi

- Durum: ⬜ Başlanmadı
- Öncelik: Düşük
- Açıklama: Hazır günlüklerle neden bulma.
- Bağımlılık: N03
- Kabul: İlk tam modül
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Örnek günlük hazırla

## Alan: Gelecekte planlanan programlama dilleri

### N10 · TypeScript

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: JavaScript motoru ve tür denetleyicisi üstüne kurulur.
- Bağımlılık: C05
- Kabul: İlk tam modül ve tür hatalarının Türkçe açıklaması
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Denetleyiciyi laboratuvarda dene

### N08 · C# ve .NET

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: Büyük çalışma ortamı ister; ayrı paket kararı gerekir.
- Bağımlılık: Yok
- Kabul: Yalıtılmış çalıştırma kanıtlansın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Çalıştırma seçeneklerini araştır

### N09 · Java

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: Büyük çalışma ortamı ister; ayrı paket kararı gerekir.
- Bağımlılık: Yok
- Kabul: Yalıtılmış çalıştırma kanıtlansın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Çalıştırma seçeneklerini araştır

### N11 · PHP

- Durum: ⬜ Başlanmadı
- Öncelik: Düşük
- Açıklama: Yalıtılmış yorumlayıcı araştırılmadı.
- Bağımlılık: C06
- Kabul: İlk tam modül
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Yorumlayıcı ve lisansını araştır

### N12 · Veri yapıları ve algoritmalar

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: Liste, ağaç, arama ve sıralama.
- Bağımlılık: C03
- Kabul: İlk tam modül ve görsel
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: C++ derslerindeki örtüşmeyi çıkar

### N26 · Rust ve Go

- Durum: ⏸ Ertelendi
- Öncelik: Düşük
- Açıklama: Rust gelecek listesindedir, Go ertelendi (K49, K50).
- Bağımlılık: Yok
- Kabul: Yalıtılmış derleme kanıtlansın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Diğer dillerden sonra değerlendir

### N13 · Görüntü işleme temelleri

- Durum: ⏸ Ertelendi
- Öncelik: Düşük
- Açıklama: Piksel, renk ve süzgeçler.
- Bağımlılık: C04
- Kabul: İlk tam modül
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Python kitaplık kapsamını ölç

### N14 · OpenCV

- Durum: ⏸ Ertelendi
- Öncelik: Düşük
- Açıklama: Görüntü işleme kitaplığı.
- Bağımlılık: N13
- Kabul: Kitaplık çevrimdışı çalışsın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: N13 bitince değerlendir

### N15 · Yapay zekâ temelleri

- Durum: ⏸ Ertelendi
- Öncelik: Düşük
- Açıklama: Kavramlar ve sınırlar.
- Bağımlılık: C04
- Kabul: İlk tam modül
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Kapsamı yaz

### N16 · Makine öğrenmesine giriş

- Durum: ⏸ Ertelendi
- Öncelik: Düşük
- Açıklama: Veri, eğitim ve ölçme.
- Bağımlılık: N15
- Kabul: İlk tam modül
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: N15 bitince değerlendir

### N17 · Yerel model kullanımı

- Durum: ⏸ Ertelendi
- Öncelik: Düşük
- Açıklama: Bilgisayarda çalışan modelin kullanımı.
- Bağımlılık: N15, A08
- Kabul: İlk tam modül
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: N15 bitince değerlendir

## Alan: Gelecekte planlanan savunma ve dijital adli bilişim eğitimleri

### N20 · Dijital adli bilişim

- Durum: ⬜ Başlanmadı
- Öncelik: Düşük
- Açıklama: Hazır örnek veriyle kanıt inceleme.
- Bağımlılık: N18
- Kabul: Yalnız uygulamadaki örnek veri kullanılsın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Kapsam ve etik sınırları yaz

### N21 · Olay müdahalesi

- Durum: ⬜ Başlanmadı
- Öncelik: Düşük
- Açıklama: Bir güvenlik olayını adım adım ele alma.
- Bağımlılık: N19
- Kabul: İlk tam modül
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Örnek olay yaz

### N22 · Güvenli sistem yönetimi

- Durum: ⬜ Başlanmadı
- Öncelik: Düşük
- Açıklama: Yetki, güncelleme ve yedek düzeni.
- Bağımlılık: N03
- Kabul: İlk tam modül
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Kapsamı yaz

### N23 · Güvenli yazılım geliştirme

- Durum: ⬜ Başlanmadı
- Öncelik: Orta
- Açıklama: Girdi denetimi, sırlar ve bağımlılıklar.
- Bağımlılık: C03, C05
- Kabul: İlk tam modül
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Var olan derslerdeki güvenlik konularını çıkar

### N24 · Endüstriyel sistem güvenliği

- Durum: ⬜ Başlanmadı
- Öncelik: Düşük
- Açıklama: Yalnız savunma ve benzetim.
- Bağımlılık: N07
- Kabul: İlk tam modül
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Kapsamı yaz

### N25 · Yazılımın çalışma mantığını inceleme

- Durum: ⬜ Başlanmadı
- Öncelik: Düşük
- Açıklama: Kendi derlediği programı Assembly düzeyinde okuma.
- Bağımlılık: C01, C02
- Kabul: Yalnız öğrencinin kendi programı
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0127-yeni-egitim-plani.md](Raporlar/0127-yeni-egitim-plani.md)
- Sıradaki: Kapsamı yaz

## Alan: Düşük donanım desteği

### F01 · Açılış ve bellek ölçümü

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: Ortanca soğuk açılış 490 ms; beş turda kalıcı bellek artışı görülmedi.
- Bağımlılık: Yok
- Kabul: Aynı profilde önce ve sonra ölçümü
- Doğrulama: Kaynak kodda mevcut · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0129-C-ClaudeCode.md](Raporlar/0129-C-ClaudeCode.md)
- Sıradaki: Büyük değişikliklerde yinele

### F02 · Hafif, Dengeli ve Tam düzeyleri

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: Editör açılışı Hafif'te 94 ms, Tam'da 567 ms; seçim geri alınabilir.
- Bağımlılık: Yok
- Kabul: Hiçbir düzey ders ya da kayıt silmesin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: F03 ile zayıf bilgisayarda dene

### F03 · Zayıf bilgisayarda deneme

- Durum: 🔴 Engellendi
- Öncelik: Yüksek
- Açıklama: 4 GB ve 8 GB bellekli gerçek bilgisayarda hiç denenmedi; uyumlu olduğu söylenemez.
- Bağımlılık: F02
- Kabul: i3 ve 4/8 GB sonuçları donanımla yazılsın
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: Okulda uygun bilgisayar bul

## Alan: Erişilebilirlik

### S01 · Klavye, odak ve karşıtlık

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Yüksek
- Açıklama: Klavyeyle ana akış, odak sırası, yazı boyu ve hareket azaltma testleri var.
- Bağımlılık: Yok
- Kabul: Ekran okuyucuyla ana akış tamamlansın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0130-ClaudeCode.md](Raporlar/0130-ClaudeCode.md)
- Sıradaki: Windows Ekran Okuyucusu ile gerçek deneme yap

## Alan: Hata ve talep bildirim sistemi

### B01 · Geri bildirim penceresi

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: Yardım, ders ve sorudan açılır; metin önizlenir, panoya ya da dosyaya kaydedilir, istenirse GitHub sayfası açılır.
- Bağımlılık: Yok
- Kabul: Hiçbir şey kendiliğinden gönderilmez; güvenlik sorunu herkese açık sayfaya yönlenmez
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: Şablonlar GitHub'a gönderilince gerçek sayfayı dene

### B02 · Güvenlik için özel bildirim kanalı

- Durum: 🟣 Kullanıcı kararı gerekiyor
- Öncelik: Yüksek
- Açıklama: GitHub'da özel güvenlik bildirimi kapalı; uygulama bunu açıkça söylüyor.
- Bağımlılık: B01
- Kabul: SECURITY.md ve uygulama aynı kanalı göstersin
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: Kullanıcı GitHub'da özel bildirimi açsın

## Alan: Kurulum

### K01 · Windows kurulum paketi

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Yüksek
- Açıklama: Dahili deneme paketi temiz Windows 11 Sandbox'ında Türkçe ve İngilizce kuruldu, yükseltildi ve kaldırıldı; öğrenci verisi korundu. İmzasızdır ve yayımlanmadı.
- Bağımlılık: Yok
- Kabul: Kurma, yükseltme ve kaldırma öğrenci verisini korusun
- Doğrulama: Temiz bilgisayarda doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0134-ClaudeCode.md](Raporlar/0134-ClaudeCode.md)
- Sıradaki: İmza ve lisans kararı; WebView2 olmayan bilgisayarda deneme

### G04 · Temiz Windows doğrulaması

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Kritik
- Açıklama: Windows Sandbox'ta ağ açık ve ağsız iki oturum geçti. 0135-B'de Sandbox içindeki gerçek standart hesapla kurulum, kullanım ve bileşen kurulumu denendi. Sandbox'ın sanal ekran kartında ilk içerik 9–10 saniye gecikir; gerçek bilgisayarda ölçülmeli. Windows 10 ve WebView2 olmayan bilgisayar denenmedi.
- Bağımlılık: K01
- Kabul: Standart kullanıcıyla kurulum, çevrimdışı açılış ve geri dönüş
- Doğrulama: Temiz bilgisayarda doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0135-B-ClaudeCode.md](Raporlar/0135-B-ClaudeCode.md)
- Sıradaki: Gerçek ikinci bilgisayarda yönetici olmayan hesapla kur; açılışta boş ekran süresini not et

### G02 · Günlük sürüme geçiş

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: Günlük sürüm 28.12.2026'da 0.9.6'dan 0.9.9-gelistirme8'e geçti; 0.9.6 geri dönüş için duruyor. Sonraki geçişler çalışma sonunda kendiliğinden yapılır (K86).
- Bağımlılık: P01
- Kabul: Profil yedeği, geri okuma ve geri dönüş provası
- Doğrulama: Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0134-ClaudeCode.md](Raporlar/0134-ClaudeCode.md)
- Sıradaki: Yok

## Alan: Güncelleme

### K02 · Uygulama içinden güncelleme

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Yüksek
- Açıklama: İmzalı güncelleme için tasarım ve kapalı prototip var; eklenti, yayın işi, arayüz bağlantısı ve sürüm düşürme yolu eksik (docs/architecture/GUNCELLEME.md).
- Bağımlılık: K01, R02
- Kabul: Eski imza, bozuk dosya, kesinti ve iptalde sürüm bozulmasın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti
- Son doğrulama: 28.12.2026
- Rapor: [0133-ClaudeCode.md](Raporlar/0133-ClaudeCode.md)
- Sıradaki: Önce K01 ve R02; sonra üretim anahtarını kullanıcı oluştursun

## Alan: Paket yönetimi

### K03 · İsteğe bağlı derleyici ve veritabanı paketleri

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Kritik
- Açıklama: Ayarlar → Bileşenler bölümü C, C++ ve Arduino paketini indirir, dosyadan kurar, doğrular, onarır ve kaldırır; eksik Microsoft kitaplığını da kurar. Kurulamazsa gerçek neden, çözüm ve teknik ayrıntı iki dilde gösterilir; laboratuvar uyarısından bu bölüme tek düğmeyle geçilir. Paket GitHub'da ön sürüm olarak yayımlandı. MySQL ve yapay zekâ kendi ekranlarında yönetilir. Gereksinimler docs/architecture/BILESEN_YONETICISI.md dosyasında.
- Bağımlılık: Yok
- Kabul: Paket boyutu, sürümü ve kaldırma tek ekranda
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0135-B-ClaudeCode.md](Raporlar/0135-B-ClaudeCode.md)
- Sıradaki: Gerçek ikinci bilgisayarda dene (G04)

## Alan: Açık kaynak lisansları

### R02 · Projenin lisansı

- Durum: 🟣 Kullanıcı kararı gerekiyor
- Öncelik: Kritik
- Açıklama: Depoda LICENSE yok; bu yüzden kod görünür ama kullanım izni verilmiş sayılmaz.
- Bağımlılık: Yok
- Kabul: Kod ve ders içeriği için lisans seçilsin
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: GPL-3.0, Apache-2.0 ya da MIT arasından seç

### R03 · Üçüncü taraf bildirimleri

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Yüksek
- Açıklama: Kitaplık lisansları adayda klasör olarak bulunur ve UCUNCU-TARAF.md içinde yazılıdır.
- Bağımlılık: R02
- Kabul: Dağıtılan her parçanın lisansı pakette olsun
- Doğrulama: Kaynak kodda mevcut
- Son doğrulama: 28.12.2026
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: Dağıtım öncesi hukuki inceleme iste

## Alan: GitHub

### G03 · Bekleyen değişikliklerin commit ve push işlemi

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: Bütün işler `main` dalında; yerel ve uzak eşleşiyor. Gönderim artık her çalışmanın sonunda yapılır (K86).
- Bağımlılık: Yok
- Kabul: Dosya seçimi, ortak katkı satırı ve uzak doğrulama
- Doğrulama: Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0134-ClaudeCode.md](Raporlar/0134-ClaudeCode.md)
- Sıradaki: Yok

### R01 · Topluluk dosyaları ve şablonlar

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: Bildirim şablonları yerelde hazır; davranış kuralları metni yok.
- Bağımlılık: G03
- Kabul: Şablonlar uzak depoda görünsün
- Doğrulama: Kaynak kodda mevcut
- Son doğrulama: 28.12.2026
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: Commit kararıyla birlikte gönder

### R04 · GitHub katkıcı listesindeki eski kayıt

- Durum: 🔴 Engellendi
- Öncelik: Düşük
- Açıklama: Listedeki Claude kaydı temizlenen eski commit'lerden kalma önbellektir; bugünkü geçmişte yoktur.
- Bağımlılık: Yok
- Kabul: Liste yalnız gerçek katkıcıları göstersin
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: Kullanıcı GitHub Destek'e yazsın

## Alan: Test ve kalite kontrolü

### A09 · Test kataloğu ve gizli EXE testleri

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Yüksek
- Açıklama: Birim, tarayıcı, gizli ve görünür masaüstü testleri tek komuttan koşar.
- Bağımlılık: Yok
- Kabul: Çalışmayan test geçti sayılmasın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0132-ClaudeCode.md](Raporlar/0132-ClaudeCode.md)
- Sıradaki: Yeni testleri kataloğa ekle; sınama klasörü koruması zorunludur

### A05 · Yol haritası ve durum kaydı

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Orta
- Açıklama: Bu dosya ve HTML görünümü aynı veriden üretilir.
- Bağımlılık: Yok
- Kabul: İki dosya çelişmesin, bağlantılar açılsın
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti
- Son doğrulama: 28.12.2026
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: Her çalışma sonunda güncelle

## Alan: Sürüm yayınlama hazırlığı

### G01 · Son kaynak ve aday eşleşmesi

- Durum: ✅ Tamamlandı ve doğrulandı
- Öncelik: Kritik
- Açıklama: Son değişikliklerden tek aday üretilir ve hedefli testler yinelenir.
- Bağımlılık: A09
- Kabul: Kaynak özeti ile EXE eşleşsin
- Doğrulama: Kaynak kodda mevcut · Birim testinden geçti · Tarayıcı testinden geçti · Gerçek EXE'de doğrulandı
- Son doğrulama: 28.12.2026
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: Kaynak değişince yeni aday üret

### G05 · 1.0.0 yayını

- Durum: 🟣 Kullanıcı kararı gerekiyor
- Öncelik: Yüksek
- Açıklama: Lisans, kurulum, güncelleme ve temiz bilgisayar denemesi bitmeden yayın yok.
- Bağımlılık: R02, K01, K02, G04, E02, F03
- Kabul: GitHub Releases'te imzalı ve denenmiş paket
- Doğrulama: Yok
- Son doğrulama: Yok
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: Bağımlı işleri bitir

### G06 · Tanıtım belgeleri ve görseller

- Durum: 🟡 Kısmen tamamlandı
- Öncelik: Orta
- Açıklama: README ve kurulum belgesi var; görseller 0.9.8'den kalma.
- Bağımlılık: G01
- Kabul: Görseller güncel sürümü göstersin
- Doğrulama: Kaynak kodda mevcut
- Son doğrulama: 28.12.2026
- Rapor: [0131-ClaudeCode.md](Raporlar/0131-ClaudeCode.md)
- Sıradaki: Yeni görünümle ekran görüntüsü al
