# Değişiklikler

## 0.9.9-aday (yayımlanmadı)

- Derleyici paketi kurulamadığında gerçek neden, çözüm önerisi ve teknik ayrıntı Türkçe ve İngilizce gösteriliyor. Neden bilinmiyorsa disk ya da izin sorunu denmiyor. Uzun kurulum adımında ne yapıldığı ve geçen süre görünüyor; C, C++ ve devre laboratuvarından Bileşenler bölümüne tek düğmeyle geçiliyor.
- Profil adı ve simgesi değiştirilebiliyor, ilerleme sıfırlanabiliyor, silinen profil yedeğinden yeni profil olarak geri getirilebiliyor. Yedek almadan önce bekleyen kayıtlar tamamlanıyor.
- Yardım bölümünden, dersten ve sorudan geri bildirim hazırlanabiliyor. Metin gönderilmeden önce gösteriliyor; panoya ya da dosyaya kaydedilebiliyor.
- C ve C++ çalışma kaydı, bellek görevleri, osiloskop, robot el, renkli ve adlandırılabilen kablolar, bilgisayar donanımı laboratuvarı ve teknik İngilizce kartları eklendi.
- Kod editöründeki örnek, laboratuvarda yeni çalışma olarak açılabiliyor. Hafif, Dengeli ve Tam çalışma düzeyleri eklendi.
- Kısa bir açılış geçişi eklendi; Ayarlar'dan kapatılabiliyor ve açılışı bekletmiyor.
- Menüye art arda basıldığında son basılan ekran açılıyor. Not defteri kaydederken ya da başka ekran yüklenirken yapılan basış artık yok sayılmıyor.
- MySQL, SQL Server ve SQLite'ta öğrencinin tabloları kalıcı oldu. Örnek veritabanı yalnız ilk açılışta kuruluyor; her profilin veritabanı ayrı. Sıfırlama onay istiyor ve önce yedek alıyor. Önceki sürümün veritabanı korunuyor ve listeden açılabiliyor. Bu yol gerçek MySQL ve SQL Server ile henüz denenmedi.
- SQL laboratuvarına kalıcı "Kendi veritabanım" alanı eklendi.
- Assembly, C++, kod editörü, proje ve notlardan çıkarken kayıt sürüyorsa menüde son basılan ekran açılıyor. Kayıt başarısızsa ekranda kalınıyor.
- Yapay zekâ öğretmeni durdurulduktan sonra sorulan soruda boş yanıtı ve kopan bağlantıyı bir kez yeniden deniyor. Yanıt hazır dersten geldiyse bunu ve nedenini yazıyor.
- Altı dersli "Bilgisayar Donanımı" eğitimi eklendi: 24 soru, 30 terim, harita durakları ve kapak. Donanım laboratuvarı ile dersler birbirine düğmeyle bağlı.
- C, C++ ve Arduino paketi Ayarlar → Bileşenler bölümünden indirilip kurulabiliyor. İndirme durdurulup sürdürülebiliyor; paket dosyadan kurulabiliyor, doğrulanıyor, onarılıyor ve kaldırılıyor. Komut yazmak gerekmiyor.
- Hazır C++ örnekleri için ayrı 337 MB'lık paket gerekmiyor; örnekler aynı paketle çalışıyor.
- C, Python ve Git derslerinde gereğinden kesin üç anlatım düzeltildi.
- Kurulum ve kaldırma ekranlarındaki Türkçe yazım hataları düzeltildi. Dil penceresi iki dilde yazıyor; kaldırma ekranı hangi verinin silineceğini açıkça söylüyor.
- Aday sürümler numarayla ayrılıyor ve kurulum paketi eski adayın üzerine yükseltme yapabiliyor.
- Ayarlar'a Bileşenler bölümü eklendi: hangi aracın PraxByte ile geldiğini, hangisinin kurulu ya da eksik olduğunu, lisansını ve kurulum koşulunu tek listede gösteriyor.
- Belleği yetmeyen bilgisayarda yapay zekâ modeli artık "önerilen" diye gösterilmiyor.
- Ayarlarda ada göre arama eklendi. İnternet isteyen indirme onaylarında bağlantı yoksa bu yazıyla söyleniyor.

## 0.9.8-aday

0.9.3 ile 0.9.8 arasındaki geliştirmeler. Kurulum paketi yayımlanmadı.

- Dokuz eğitimde 502 ders, 1.474 soru, 204 uygulama ve 21 bitirme projesi bulunuyor. Web laboratuvarında ayrıca 21 proje var.
- Python, C, Git, web ve elektronik laboratuvarları ile yerel öğretmen eklendi. Harita, profil yedekleri ve sınavlar genişletildi.
- Python, C, JavaScript ve web editörleri, geçici yazma hatasından sonra aynı metni yeniden kaydetmeyi deniyor. Okunamayan dosya listesi boş listeyle değiştirilmiyor.
- Kapatma panelinin iki denetim arasında açılıp kapandığı durum izleniyor. Windows dosya seçicisiyle kurtarma kopyasının aralıklı başarısızlığı henüz açıklanamadı.
- Test seçimi eksik olduğunda koşucu hata veriyor. Git karşılaştırmaları geçici klasörün üstündeki depoya bakmıyor.

Bilinen sınırlar ve isteğe bağlı paketler için [Windows rehberine](docs/installation/WINDOWS.md) bak.
