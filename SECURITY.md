# Profil, kurtarma ve yalıtım

Bu belge uygulamanın güvenlik tasarımını ve bilinen sınırlarını anlatır. Özel bir güvenlik bildirim kanalı henüz belirlenmedi. Genel issue'lara parola, profil dosyası, kişisel bilgi ya da ayrıntılı saldırı kodu yazma.

This document describes the security design and known limits (in Turkish). There is no private reporting channel yet; please do not put secrets, profile files or exploit code in public issues.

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

## Arayüz güvenliği · Aşama 0.6B.1

- İçerik güvenlik politikası (Content Security Policy, CSP): komut dosyaları yalnız uygulama paketinden (`script-src 'self'`); `unsafe-inline` ve `unsafe-eval` komut dosyalarına verilmez. Ağ, çerçeve, form ve nesne kaynakları kapalıdır.
- Stil politikası iki belgeye ayrıldı. Ana belge (`index.html`, başlangıç ekranı ve CodeMirror) Tauri'nin her yanıtta ürettiği rastgele stil nonce'ını taşır; nonce varken tarayıcı `'unsafe-inline'` değerini yok sayar ve nonce'sız satır içi stil engellenir. CodeMirror stilleri bu nonce ile eklenir. Sabit veya tahmin edilebilir nonce kullanılmaz.
- Monaco satır içi stil gerektirdiği için ayrı belgede (`monaco.html`) çalışır; yalnız orada stiller için `'unsafe-inline'` geçerlidir. Editör değişimi belge değişimidir; Monaco ve işçileri bellekten bırakılır.
- Üretim EXE'sinde ölçüm modunda yapılan denetim (0007): ana belgede nonce var, nonce'sız stil engellendi, CSP ihlali 0; Monaco belgesinde nonce yok, ihlal 0.
- Tauri izinleri yalnız ana pencere için ve kullanılan komutlarla sınırlıdır: uygulama sürümü, olay dinleme/bırakma ve 11 uygulama komutu (sistem denetimi, bayraklar, ayar okuma/yazma, pencere bilgisi, mod, tam ekran, monitöre taşıma, küçültme, kapatma onayı ve çıkış). Dosya sistemi, kabuk, ağ ve süreç izinleri yoktur.
- Ayar dosyası (K28) yalnız arayüz tercihlerini tutar: izinli üst anahtarlar, sürüm 1, en çok 32 KiB, atomik yazım. Öğrenci kodu, not ve gizli bilgi yazılmaz (kabul testinde dosya içeriği denetlendi). Bozuk dosya `ayarlar.bozuk.json` adıyla ayrılır ve uygulama varsayılanlarla açılır.
- Kapatma isteği (Alt+F4, pencere kapatma) önce çıkış paneline gider. Arayüz 5 saniyede yanıt vermezse sonraki kapatma isteği engellenmez. Windows oturum kapatma ve kapanma iletileri yakalanmaz.

## Yerel veri bütünlüğü · Aşama 0.6C.1

- Tüm bağlantılar tek işlevden açılır: SQLITE_DBCONFIG_DEFENSIVE, `foreign_keys = ON`, `trusted_schema = OFF`, `synchronous = FULL`, URI yorumlanmaz, açılışta `quick_check` ve `foreign_key_check`. Tüm sorgular parametreli; görünen ad yalnız parametre olarak yazılır.
- Profil kimliği yalnız 32 küçük onaltılık karakter olarak kabul edilir, bu yüzden yol olarak güvenlidir. Görünen ad dosya veya klasör adı olmaz.
- Bozuk dosya, boş profil dosyası ve yeni sürümlü dosya hata verir; dosya değiştirilmez, silinmez, yan dosya oluşmaz. Eksik profil dosyası yeniden oluşturulmaz.
- Profil oluşturma kayıt satırı, klasör ve dosyayı birlikte yapar; bir adım başarısızsa satır geri alınır ve yalnız o çağrının açtığı klasör silinir.
- Veriler şifreli değildir ve öyle tanıtılmaz. `protection` sütunu ve tek bağlantı giriş noktası, K16 şifrelemesinin (anahtar ilk komuttan önce) eklenmesine yer bırakır. Parola veya kurtarma yanıtı saklanmaz.
- Kayıt dosyası bozulursa profil listesi açılmaz (profil dosyalarına dokunulmaz). Listeyi profil dosyalarından yeniden kurma 0.6C.2 veya yedek aşamasında ele alınmalı.

## Profil komutları · Aşama 0.6C.2

- 7 yeni komut yalnız ana pencereye izinli (`tauri.conf.json` desktop-main). Arayüze SQL, dosya yolu veya genel dosya sistemi erişimi verilmez; hata iletileri yol içermez.
- Profil açılırken sahiplik (`profile_meta.profile_id`), bütünlük (`quick_check`) ve şema sürümü mevcut denetimlerle doğrulanır. Okunamayan kayıt boş kayıtla değiştirilmez; arayüz "okunamadı" ile "hiç profil yok" durumunu ayırır.
- Profiller şifresiz ve parolasızdır; arayüz bunları güvenli veya şifreli olarak tanıtmaz. Tek bilgisayarı paylaşan kişiler birbirinin profilini açabilir.

## Taslak ve kurtarma sınırı · 0.6C.3

- Ana pencere yalnız tipli komutlarla okur ve yazar. Rust, izinli örnek kimliklerini ve bağlamı denetler. Taslak okuma, yazma ve profil ayarlarının yazılması açık profil ve o açılışa ait sayaçla sınırlandırılır. Sayaç bir parola değildir. Şifreleme ve parola koruması henüz yoktur. Yerel dosyalara erişebilen biri profil içeriğini okuyabilir.
- Öğrenci metni ortak ayarlara veya uygulama günlüğüne eklenmez. Profilsiz metin yalnız WebView oturum deposunda tutulur. Profil çıkışında geçici çalışma alanı temizlenir. Bu işlem adli düzeyde güvenli silme sağlamaz.
- `recovery_copy` yalnız metin alır. Windows dosya seçicisinde kullanıcı yeni bir .txt dosyası seçer. Yol ön yüze verilmez. Mevcut dosya değiştirilmez. Ağ paylaşımı biçimindeki yollar ve alternatif veri akışları kabul edilmez. Kullanıcı eşitlenen bir klasörü seçebilir. Pano geçmişi ve dışarı alınan düz metin kopyası profil dışındadır. İkisi de taslağı kaydedilmiş saydırmaz.
- Hata sırasında belge değişimi durur. Kayıpsız seçenekler, dosya adlı ikinci onay ve güvenli ilk odak K31'e tabidir. Ani sonlandırmada yalnız son başarılı SQLite işlemi beklenir. Yedekleme veya bozuk profil listesini kurtarma bu özelliğe dahil değildir.

## Not defteri sınırı · 0.6C.4

- Not komutları yalnız etkin profilin oturum anahtarıyla (profil kimliği ve açılış sayacı) çalışır; eski oturum reddedilir. Kimlik, uzunluk ve denetim karakterleri Rust'ta doğrulanır; SQL parametrelidir. Genel SQL veya dosya erişimi yoktur.
- Not içeriği yalnız düz metin olarak gösterilir, HTML veya JS olarak çalıştırılmaz. Günlüklere başlık veya gövde yazılmaz. Ağ, telemetri ve dış hizmet yoktur.
- Profil değişiminde sayfa yeniden yüklenir, önceki profilin notları bellekte kalmaz. Profiller şifreli değildir; arayüz bunu açıkça söyler. Profilsiz kullanımda not saklanmadığı belirtilir.
- Kalıcı silme ve çöpü boşaltma açık onay ister; varsayılan odak Vazgeç, ESC iptal eder.

## Ders ilerleme sınırı · 0.6C.5

- Ders kimliği Rust'ta doğrulanır (küçük harf, rakam, nokta, tire; en çok 64). Yalnız iki işaret saklanır; ders içeriği veya alıştırma yanıtı profile yazılmaz. Kaynak bağlantıları açılmaz, yalnız metin olarak gösterilir.
- 0.6C.6: Yanlış örnek kaydı yalnız ders ve soru kimliği, tohum ve üreteç sürümünü tutar; kullanıcı yanıtı saklanmaz. Kod tamamlama girdisi yalnız düzenli ifadeyle okunur, çalıştırılmaz.

## Yedek sınırı · 0.7.14B

- Dört yedek komutu (listele, al, geri yükle, sil) yalnız ana pencereye izinlidir. Arayüz yol göndermez; yalnız uygulamanın ürettiği biçimdeki yedek adı kabul edilir. Alma ve silme etkin profil oturumu ister. Başka bir profil açıkken geri yükleme yapılmaz.
- Yedekteki profil kimliği, şema sürümü, SQLite bütünlüğü ve içerik özeti denetlenmeden geri yükleme başlamaz. Özet kazara bozulmayı yakalar; dosyayı ve adını birlikte değiştirebilen birine karşı koruma değildir.
- Yedekler profil gibi şifresizdir ve aynı disktedir. Disk arızasına veya bilgisayarın kaybına karşı koruma sağlamaz; arayüz bunu söyler.

## C++ temizlik ve disk sınırı · 0.7.14C

- İş klasörü ve AppContainer profili silinince sonuç işletim sisteminden okunur. Silinemeyen öğe üç kez denenir, sonra listede tutulur ve sonraki derlemeden önce ve kapanışta yeniden denenir. 20 öğe birikirse yeni derleme yapılmaz. Uygulama aniden kapanırsa kalanları sonraki açılış temizler.
- Derleme, geçici klasörün diskinde 512 MB boş alan yoksa başlamaz. Derleyicinin 128 MB sınırı gözetimle uygulanır; kısa süreli aşım mümkündür ve bu kesin bir kota değildir.
- Açık kalan konular: yerel derleyici sürecinin `Global\` ad alanında nesne oluşturabilmesi, ağ arayüzü sınaması, Windows 10 ve temiz bilgisayar kabulü. Bunlar çözülmüş sayılmaz. Öğrenci kodunu çalıştırma üretimde kapalıdır.
