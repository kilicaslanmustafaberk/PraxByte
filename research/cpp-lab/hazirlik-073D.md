# C++ çalışma dosyaları ve serbest çalıştırma önkoşulları

## Bugünkü sınır

Dosyalarım, etkin profilin taslak deposunu kullanır. Ad uzantısız girilir, arayüz .cpp ekler. Bir dosya adı 1–40 harf, rakam, tire veya alt çizgiden oluşur. Aynı profil en çok 64 C++ dosyası tutar. Her belge en çok 20.000 karakter içerir. Kimlik cpp- ile başlar. Disk yolu alınmaz. Assembly dosyalarının sayacı ve genel editörün son belgesi ayrıdır.

Yeni dosya boş başlar. Örneği kopyala seçili hazır metni yeni adla kaydeder. Ctrl+S ve Kaydet hemen, otomatik kayıt son değişiklikten 650 ms sonra sıraya girer. Oturum ve depo sürümü kontrol edilir. Geçişte kayıt beklenir. Başarısızsa metin açık kalır. Ani güç kaybında son kayıttan sonraki değişiklikler kaybolabilir. Eski uygulama sürümleri cpp- kimliklerini reddedebilir. Geri dönüş sınaması yapılana kadar yalnız ayrı test profili kullan.

F7, F5 ve Shift+F5 hazır örnekler içindir. Girdi çalıştırma öncesinde alınır. Hata konumu tıklanınca ilgili satır ve sütuna gidilir. Çalışma dosyası seçildiğinde hazır kaynak ve derleme sonucu geçersizleşir. Editör metni yalnız kayıt işleminde okunur. Rust tarafında KULLANICI_KODU kapalıdır ve yalnız üç sabit kaynağın tam eşleşmesi kabul edilir.

## Sonraki aşama için öneri

1. Kesin disk sınırı ve Global nesne ayrımı sağlanmalı. Kapsamlı profil, ağ, paket dizini ve zorla kapanış kontrolleri desteklenen Windows sürümlerinde geçmeli. Yalıtım kurulamıyorsa iş reddedilmeli. Bunlar sağlansa da açılış ayrı kullanıcı kararı gerektirir.
2. Onaydan sonra derleme talebi yalnız etkin profil, belge kimliği ve kaydedilmiş sürümü taşımalı. Arka uç doğruladığı sürümün değişmez kopyasını işe bağlamalı. Belge veya sürüm değişince eski çıktı çalıştırılmamalı, tanı başka metne uygulanmamalı. Yalnızca bayrak değiştirmek yeterli olmaz.
3. Çok dosyalı çalışma için profil içi proje kimliği, açık dosya listesi ve tek giriş dosyası tanımlanabilir. Her işe yalnız seçilen belgelerin doğrulanmış kopyaları verilmeli. Proje toplamı da sınırlandırılmalı. Dış yol, kullanıcı derleyici bayrağı veya kabuk komutu alınmamalı. Bu sürümde her taslak bağımsızdır.
4. Ürün geçişinden önce eski sürüme dönüş, kayıt çakışması sonrası kurtarma, yeniden adlandırma ve silme akışları tasarlanmalı. Yeni adayın performansı kendi dosya özetiyle ölçülmeli.