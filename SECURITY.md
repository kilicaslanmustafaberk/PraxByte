# Profil, kurtarma ve yalıtım

## Kesin kullanıcı akışı

Parola koruması isteğe bağlıdır. Kurtarma sorusunu yalnız parolalı profilde isteğe bağlı sun. Seçilmezse yanıt isteme ve soruyla sıfırlama sunma. Seçilirse kullanıcı hatırlayacağı bir soruyu seçip cevabını doğrular. Örnek soru “En sevdiğin yemek nedir?” olur. Parolamı unuttum ekranı aynı soruyu gösterir. Doğru yanıt kurtarma işlemini başlatır. Yeni parola iki kez girilir. Eski parola gösterilmez. Oturum açma veya kurtarma için hiçbir harici kimlik sağlayıcısı kullanılmaz.

## Teknik öneri ve sınır

Bir sorunun yanıtı tahmin edilebilir. Bu riski şifreleme açılırken bir cümleyle açıkla. Hesap, Windows oturumu veya donanım kimliğine bağlamadan PraxByte’ın kurulumda ürettiği rastgele bir sırrı yanıtla birlikte kullanmayı değerlendir. Kullanıcının bu sırrı ezberlemesi gerekmez. Yerel sırrı profil yedeğine katma. Bu önlem, yalnız yedek dosyasına erişim ile aynı kuruluma tam erişim arasındaki farkı korumayı amaçlar. Aynı kuruluma erişen biri yanıtı tahmin edebilir. Kurtarma sorusunu seçmemiş kullanıcıya parola kaybının sonucunu açıkla.

- Cevabı doğrudan şifreleme anahtarı yapma. Parolaları, cevapları ve korumasız gizli anahtarları günlüklerde, sohbetlerde, yedeklerde veya düz metin dosyalarında tutma.
- Her profil için ayrı rastgele veri anahtarı, modern parola türetme ve bütünlüğü de doğrulayan şifreleme kullanmayı değerlendir. Hazır, bakımı yapılan kitaplıkları ve güvenlik incelemesini tercih et. K7–K9, K11 kaynaklarını oku. Kurtarma tasarımı ve kitaplık seçimi henüz doğrulanmadı.
- Türkçe yanıt eşleme kurallarını önceden açıkla. Parolayı sessizce değiştirme. Başarısız denemelerde ölçülü gecikme uygula. Veriyi silme veya kalıcı kilitleme yapma.
- Kurtarma, veri anahtarını kaybetmeden yeni parolayla yeniden koruyabilmeli. Değişikliği doğrulamadan önceki tutarlı durumu terk etme. Güncel yedeği yenilemeyi öner.
- Yeni kurulumda eski yedek kendi oluşturulduğu tarihteki parolayla açılır. Kuruluma özel sır da parola da yoksa erişim kaybolabilir. Bu sınırı şifreleme kurulurken, dışa aktarırken ve parola değiştirirken belirt.
- Şifrelemenin kapsadığı ve kapsamadığı verileri listele. Açık profilde çalışan kodun gizli kayıtlara erişmesini engelle. Dışarıya kaydedilen proje ve eski düz metin kopyaları otomatik olarak korunmaz.

## Kod çalıştırma ve dağıtım

Kullanıcı kodunu, içe aktarılan projeleri, ders içeriğini ve yapay zekâ yanıtlarını güvenilmeyen girdi kabul et. Sınırlandırılmış ayrı çalışma ortamı kullan. Web önizlemesine masaüstü uygulamasının ayrıcalıklı arayüzünü verme. Kişisel klasörler, anahtarlar ve ağ varsayılan kapalı olsun. Süre, bellek, süreç sayısı ve çıktı boyutu sınırları ile durdurma sun. Yalıtım sağlanamazsa yürütmeyi engelle ve nedenini açıkla. Windows Sandbox zorunlu değildir. LocalDB örneği veya profil ayrımı tek başına yetki sınırı sayılmaz.

GitHub kimlik bilgilerini profilden ve yedeklerden ayır. Yükleme, paylaşma ve Git işlemlerinin hedefini görünür kıl. Güncelleme imzasını doğrula. Açık kaynak paylaşımından önce bağımlılık, model, eğitim içeriği ve görsellerin kullanım haklarını incele.
