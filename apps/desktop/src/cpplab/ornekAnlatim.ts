/**
 * Hazır örneklerin açılır ayrıntıları (0.7.8B): gerçek kullanım, adım adım okuma, denenecek
 * girdiler ve sık yapılan hatalar. Temel fikir önce, girdi denetimi sonra anlatılır.
 * `dene` satırlarındaki sonuçlar tools/egitim/cpp-ornek-denemeleri.mjs ile gerçek derleyicide
 * sınanır. Metinler insan incelemesinden geçmedi.
 */
export interface Deneme {
  /** Öğrenciden isteneni ya da görülecek şeyi söyler. */
  gorev: string;
  girdi: string;
  /** Programın tam çıktısı, satır satır. */
  sonuc: readonly string[];
}
export interface OrnekAnlatimi {
  /** Gerçek hayatta nerede kullanılır. */
  kullanim: string;
  adimlar: readonly string[];
  dene: readonly Deneme[];
  hatalar: readonly string[];
}

const d = (gorev: string, girdi: string, ...sonuc: string[]): Deneme => ({
  gorev,
  girdi,
  sonuc,
});

export const ORNEK_ANLATIMI: Readonly<Record<string, OrnekAnlatimi>> = {
  "merhaba-dunya": {
    kullanim:
      "Yeni bir bilgisayarda derleyicinin çalıştığını denemek için ilk bu program yazılır.",
    adimlar: [
      "#include <iostream> ekrana yazma araçlarını getirir.",
      "Program main fonksiyonundan başlar.",
      "std::cout << ile metin yazılır; \\n satırı bitirir.",
      "return 0, programın sorunsuz bittiğini bildirir.",
    ],
    dene: [],
    hatalar: ["Satır sonundaki noktalı virgülü unutmak derleme hatası verir."],
  },
  "toplam-temel": {
    kullanim: "İki faturanın ya da iki ürünün tutarını toplamak gibi.",
    adimlar: [
      "a ve b için yer ayrılır ve ikisi de 0 ile başlatılır.",
      "std::cin girdideki iki sayıyı sırayla a ve b'ye koyar.",
      "İkisi toplanır ve ekrana yazılır.",
    ],
    dene: [
      d("Eksi sayı kullan.", "-8 3", "Toplam: -5"),
      d(
        "Sayı yerine harf yaz. Okuma başarısız olur ve sonuç yanıltıcı biçimde 0 çıkar.",
        "elma 5",
        "Toplam: 0",
      ),
    ],
    hatalar: [
      "Okumanın başarılı olduğunu denetlememek. Denetimli hâli bir sonraki örnektedir.",
      "Değişkeni başlatmadan kullanmak: içinde ne olduğu belli değildir.",
    ],
  },
  "iki-sayi-toplam": {
    kullanim:
      "Kullanıcıdan sayı alan her program, hesaptan önce girdinin gerçekten sayı olduğunu denetler.",
    adimlar: [
      "Temel fikir: iki sayıyı oku, topla, yaz.",
      "Birinci denetim: if (!(std::cin >> a >> b)) okuma başarısızsa programı 1 koduyla bitirir.",
      "İkinci denetim: çok büyük sayılar reddedilir, böylece toplam türe sığar.",
    ],
    dene: [
      d("Harf gir ve denetimi gör.", "elma 5", "Lütfen iki tam sayı gir."),
      d(
        "Sınırın dışına çık.",
        "2000000000000 1",
        "Sayılar -10^12 ile 10^12 arasında olmalı.",
      ),
    ],
    hatalar: [
      "Toplamı alıp sonra taşma aramak: işaretli tamsayı taşması tanımsız davranıştır, denetim toplamadan önce yapılır.",
    ],
  },
  "yas-sor": {
    kullanim: "Kullanıcıya soru soran bütün konsol programları.",
    adimlar: [
      "Soru yazılır. Sonunda yeni satır olmadığı için yanıt sorunun yanına yazılır.",
      "std::cin, Enter'a basılınca sayıyı yas değişkenine koyar.",
      "Okunan değer ekrana yazılır.",
    ],
    dene: [
      d("Başka bir yaş yaz.", "35", "Yaşınızı giriniz: Yaşınız: 35"),
      d(
        "Sayı yerine harf yaz.",
        "yirmi",
        "Yaşınızı giriniz: Lütfen bir sayı yaz.",
      ),
    ],
    hatalar: [
      "Önceden hazırlanan girdiyle çalıştırınca yanıtı ekranda aramak. Program değeri okur ama sen yazmadığın için ekranda görünmez.",
    ],
  },
  "isim-al": {
    kullanim: "Kayıt formunda ad soyad almak.",
    adimlar: [
      "Önce soru yazılır.",
      "std::getline satırın tamamını okur; boşluk okumayı bitirmez.",
      "Satır boşsa uyarı, doluysa selam yazılır.",
    ],
    dene: [
      d(
        "İki sözcüklü bir ad yaz.",
        "Ayşe Nur",
        "Adınızı giriniz: ",
        "Merhaba, Ayşe Nur! Hoş geldin.",
      ),
      d("Kutuyu boş bırak.", "", "Adınızı giriniz: ", "İsim girilmedi."),
    ],
    hatalar: [
      "std::cin >> ad yazmak: yalnız ilk sözcük okunur.",
      ">> ile okuduktan hemen sonra getline çağırmak: satırda kalan boş bölüm okunur.",
    ],
  },
  "dort-islem": {
    kullanim:
      "Yolcuları araçlara bölüştürmek: bölüm araç, kalan artan kişidir.",
    adimlar: [
      "İki sayı okunur ve sınırları denetlenir.",
      "Toplama, çıkarma ve çarpma doğrudan yazılır.",
      "Bölmeden önce bölenin 0 olmadığına bakılır.",
      "Tamsayı bölmesi küsuratı atar; atılan bölüm % ile bulunur.",
    ],
    dene: [
      d(
        "Bölen olarak 0 ver.",
        "7 0",
        "7 + 0 = 7",
        "7 - 0 = 7",
        "7 * 0 = 0",
        "Sıfıra bölme tanımsızdır.",
      ),
      d(
        "Eksi sayıda kalana bak: kalan, bölünenin işaretini alır.",
        "-7 2",
        "-7 + 2 = -5",
        "-7 - 2 = -9",
        "-7 * 2 = -14",
        "-7 / 2 = -3 (kalan -1)",
      ),
    ],
    hatalar: [
      "7 / 2 sonucunun 3.5 olmasını beklemek: iki tamsayı bölününce sonuç 3'tür.",
      "Sıfıra bölmeyi denetlememek: tamsayıda program çökebilir.",
    ],
  },
  sicaklik: {
    kullanim: "Hava durumu ve mutfak ölçülerinde birim çevirmek.",
    adimlar: [
      "Celsius değeri double olarak okunur.",
      "Formül uygulanır: F = C × 9 / 5 + 32.",
      "std::fixed ve std::setprecision(1) ile tek ondalık basamak yazılır.",
    ],
    dene: [
      d("Suyun kaynama noktasını çevir.", "100", "100.0 °C = 212.0 °F"),
      d("İki ölçeğin eşit olduğu değeri dene.", "-40", "-40.0 °C = -40.0 °F"),
    ],
    hatalar: [
      "9 / 5 yazmak: iki tamsayı bölünür ve sonuç 1 olur. 9.0 / 5.0 yazılır.",
      "Ondalığı virgülle yazmak: C++ girdisinde ayırıcı noktadır (36.6).",
    ],
  },
  "harf-notu": {
    kullanim: "Puanı, müşteriyi ya da riski aralıklara göre sınıflamak.",
    adimlar: [
      "Puan okunur ve 0–100 aralığı denetlenir.",
      "Koşullar en yüksekten başlayarak sırayla sorulur.",
      "İlk doğru koşulda durulur; geri kalanına bakılmaz.",
    ],
    dene: [
      d("Tam sınırdaki puanı dene.", "85", "Puan: 85, harf notu: A"),
      d("Sınırın bir altını dene.", "84", "Puan: 84, harf notu: B"),
    ],
    hatalar: [
      "Koşulları küçükten büyüğe sıralamak: puan >= 50 ilk sorulursa 90 da D olur.",
      "85 <= puan <= 100 yazmak: C++ bunu matematikteki gibi yorumlamaz; && kullanılır.",
    ],
  },
  "sinif-gecme": {
    kullanim:
      "Birden çok şartın birlikte arandığı kararlar: yaş ve belge gibi.",
    adimlar: [
      "Vize ve final okunur.",
      "Yüzde 40 ve 60 ağırlık, 4 ve 6 ile çarpılarak tamsayıda hesaplanır.",
      "Geçmek için iki koşul && ile birlikte aranır.",
    ],
    dene: [
      d(
        "Ortalaması yeten ama finali düşük öğrenciyi dene.",
        "100 45",
        "Ortalama: 67.0",
        "Durum: Kaldı (ortalama ve final en az 50 olmalı)",
      ),
      d("Tam sınırı dene.", "50 50", "Ortalama: 50.0", "Durum: Geçti"),
    ],
    hatalar: ["&& yerine || yazmak: koşullardan biri yetince geçmiş sayılır."],
  },
  "en-buyuk-sayi": {
    kullanim: "En yüksek teklifi ya da en sıcak günü bulmak.",
    adimlar: [
      "İlk sayı şimdilik en büyük kabul edilir.",
      "Sıradaki sayı daha büyükse en büyük güncellenir.",
      "Aynı yöntem yüz sayıda da işler.",
    ],
    dene: [
      d("Üçünü de eksi ver.", "-9 -4 -7", "En büyük sayı: -4"),
      d("Eşit sayı kullan.", "5 5 2", "En büyük sayı: 5"),
    ],
    hatalar: [
      "en_buyuk değişkenini 0 ile başlatmak: bütün sayılar eksiyse sonuç yanlış olur.",
    ],
  },
  "market-indirimi": {
    kullanim: "Alışveriş tutarına göre kademeli indirim.",
    adimlar: [
      "Tutar tam lira olarak okunur.",
      "Önce yüksek kademe (500 TL), sonra düşük kademe (200 TL) sorulur.",
      "Lira × (100 − oran) doğrudan kuruş verir.",
      "Kuruş 100'e bölünüp lira ve kuruş olarak yazılır.",
    ],
    dene: [
      d("Eşiğin altını dene.", "199", "İndirim: %0", "Ödenecek: 199.00 TL"),
      d("Üst eşiği dene.", "500", "İndirim: %15", "Ödenecek: 425.00 TL"),
    ],
    hatalar: [
      "Parayı double ile toplamak: 0.10 gibi değerler ikili tabanda tam yazılamaz ve hata birikir.",
    ],
  },
  "otopark-ucreti": {
    kullanim: "Başlayan saatin tam sayıldığı kiralama ve otopark ücretleri.",
    adimlar: [
      "(dakika + 59) / 60 başlayan saati tam saate tamamlar.",
      "İlk saat 40 TL, sonraki her saat 25 TL eklenir.",
      "Sonuç 300 TL'yi aşarsa 300 yazılır.",
    ],
    dene: [
      d("Tam bir saati dene.", "60", "Süre: 60 dk (1 saat)", "Ücret: 40 TL"),
      d(
        "Bir dakika daha ekle; ikinci saat başlar.",
        "61",
        "Süre: 61 dk (2 saat)",
        "Ücret: 65 TL",
      ),
    ],
    hatalar: ["dakika / 60 yazmak: 61 dakika 1 saat sayılır."],
  },
  "carpim-tablosu": {
    kullanim: "Taksit ya da fiyat listesi gibi düzenli tablolar.",
    adimlar: [
      "Sayaç i, 1'den başlar.",
      "i <= 10 olduğu sürece bir satır yazılır.",
      "Her turdan sonra i bir artar.",
    ],
    dene: [d("Sınırın dışını dene.", "13", "1 ile 12 arasında bir sayı gir.")],
    hatalar: ["i < 10 yazmak: son satır (n x 10) eksik kalır."],
  },
  faktoriyel: {
    kullanim:
      "Kaç farklı sıralama yapılabileceğini saymak: 5 kişi 5! biçimde dizilir.",
    adimlar: [
      "Sonuç 1 ile başlar.",
      "2'den n'ye kadar her sayı sonuçla çarpılır.",
      "n 20'yi aşarsa hesaba başlanmaz, çünkü 21! türe sığmaz.",
    ],
    dene: [
      d("0! değerini gör.", "0", "0! = 1"),
      d(
        "Sığmayan ilk değeri dene.",
        "21",
        "En fazla 20 girilebilir; 21! 64 bitlik sayıya sığmaz.",
      ),
    ],
    hatalar: ["Sonucu 0 ile başlatmak: çarpım hep 0 kalır."],
  },
  "asal-sayi": {
    kullanim: "Şifreleme yöntemleri büyük asal sayılara dayanır.",
    adimlar: [
      "2'den küçük sayılar asal değildir.",
      "2'den başlayarak bölen aranır; karekökten sonrasına bakmak gerekmez.",
      "Bölen bulununca break ile döngüden çıkılır.",
    ],
    dene: [
      d("1 sayısını dene.", "1", "1 asal sayı değildir."),
      d("Bir asalın karesini dene.", "49", "49 asal sayı değildir."),
    ],
    hatalar: [
      "i * i <= n yazmak küçük sayılarda doğrudur, ama çok büyük n'de i * i taşabilir; burada i <= n / i kullanılır.",
    ],
  },
  fibonacci: {
    kullanim: "Bir sonraki değerin önceki iki değere bağlı olduğu diziler.",
    adimlar: [
      "İlk iki değer 0 ve 1'dir.",
      "a yazılır, sonra a + b yeni değer olarak saklanır.",
      "a ve b bir adım kaydırılır.",
    ],
    dene: [
      d("Yalnız ilk terimi iste.", "1", "0"),
      d("Altı terim iste.", "6", "0 1 1 2 3 5"),
    ],
    hatalar: [
      "a = b; b = a + b; yazmak: a değiştiği için yeni değer yanlış olur. Önce toplam saklanır.",
    ],
  },
  "yildiz-ucgen": {
    kullanim: "Satır ve sütunla çalışan her çizim: salon planı, oyun tahtası.",
    adimlar: [
      "Dış döngü satırları sayar.",
      "İlk iç döngü baştaki boşlukları yazar.",
      "İkinci iç döngü 2 × satır − 1 yıldız yazar.",
      "Satır bitince \\n yazılır.",
    ],
    dene: [d("Yüksekliği 2 yap.", "2", " *", "***")],
    hatalar: ["\\n'i iç döngüye koymak: her yıldız ayrı satıra düşer."],
  },
  "yildiz-sekilleri": {
    kullanim: "Çok satırlı metin çıktısı ve hizalama: fiş, tablo, takvim.",
    adimlar: [
      "Her satır için iki soru sorulur: kaç boşluk, kaç yıldız?",
      "satirYaz bu iki sayıyı alıp bir satır yazar.",
      "Sağa dayalı üçgende boşluk n − satır, yıldız satır kadardır; ikisinin toplamı hep n olur.",
      "Ters üçgende satır sayacı n’den 1’e iner.",
    ],
    dene: [
      d(
        "Boyutu 1 yap; bütün şekiller tek yıldıza iner.",
        "1",
        "Kare",
        "*",
        "Sola dayalı üçgen",
        "*",
        "Sağa dayalı üçgen",
        "*",
        "Ters üçgen",
        "*",
      ),
    ],
    hatalar: [
      "Boşluk ile yıldız döngüsünü iç içe yazmak: ikisi art arda çalışmalıdır.",
      "Ters üçgende ++satir yazmak: koşul hep doğru kalır, döngü beklenen yerde bitmez.",
    ],
  },
  "cin-ve-getline": {
    kullanim: "Önce numara, sonra ad soyad isteyen her kayıt programı.",
    adimlar: [
      "std::cin >> numara sayıyı alır, satır sonunu girdide bırakır.",
      "İlk getline yalnız o satır sonuna kadar olan kısmı okur; bu yüzden metin boştur.",
      "İkinci getline ad soyadı boşluğuyla birlikte alır.",
      "Aynı ad >> ile okununca ilk boşlukta durulur.",
    ],
    dene: [
      d(
        "Sayının yanına bir şey yaz; ilk getline onu yakalar.",
        "42 kapı\nCan Er\nCan Er",
        "Sayıdan kalan: [ kapı]",
        "getline ile: [Can Er]",
        ">> ile: [Can]",
        "Numara: 42",
      ),
      d(
        "Ad satırını boş bırak.",
        "7\n\n",
        "Sayıdan kalan: []",
        "Ad satırı eksik.",
      ),
    ],
    hatalar: [
      "Sayıdan hemen sonra getline çağırıp adı beklemek: gelen metin boş olur. Kalan satırı önce oku ya da std::ws kullan.",
    ],
  },
  "tamsayi-bolme": {
    kullanim: "Paylaştırma, sayfa sayısı hesabı, dakikayı saate çevirme.",
    adimlar: [
      "/ iki tamsayıyla tam bölümü verir.",
      "% bölmeden kalanı verir.",
      "double yanlis satırında bölme yine int ile yapılır; double yalnız sonucu saklar.",
      "static_cast<double>(elma) bölmeden önce çalışır, bu yüzden küsurat korunur.",
    ],
    dene: [
      d(
        "Tam bölünen iki sayı ver.",
        "20 5",
        "Kişi başı tam elma: 4",
        "Artan elma: 0",
        "Geç dönüşüm: 4.00",
        "Bölmeden önce dönüşüm: 4.00",
      ),
      d(
        "Bölünen küçük olsun; oran hesabında en sık görülen tuzak budur.",
        "3 4",
        "Kişi başı tam elma: 0",
        "Artan elma: 3",
        "Geç dönüşüm: 0.00",
        "Bölmeden önce dönüşüm: 0.75",
      ),
    ],
    hatalar: [
      "Sonucu double değişkene koymanın yeteceğini sanmak.",
      "Böleni denetlememek: tamsayıda sıfıra bölmek tanımsız davranıştır.",
    ],
  },
  "pointer-temel": {
    kullanim:
      "“Bulursan yerini söyle, bulamazsan yok de” biçimindeki arama fonksiyonları.",
    adimlar: [
      "&stok, stok değişkeninin adresidir; p bu adresi tutar.",
      "*p o adresteki değerdir. *p = 25 yazınca stok 25 olur.",
      "bul, elemanın adresini ya da nullptr döndürür.",
      "yer - raflar iki adres arasındaki eleman sayısını, yani sırayı verir.",
    ],
    dene: [
      d(
        "Dizide olmayan bir sayı ara; nullptr dalı çalışır.",
        "99",
        "*p = 10",
        "stok = 25",
        "99 bulunamadı.",
      ),
      d(
        "İlk elemanı ara.",
        "40",
        "*p = 10",
        "stok = 25",
        "40 bulundu, sırası 0",
        "Raflar: 0 15 60",
      ),
    ],
    hatalar: [
      "nullptr denetimi yapmadan *yer yazmak.",
      "Fonksiyondan yerel değişkenin adresini döndürmek: fonksiyon bitince o değişken yoktur.",
    ],
  },
  "dinamik-bellek": {
    kullanim:
      "Boyutu program çalışırken belli olan listeler; ömrü bir blokla sınırlı kaynaklar.",
    adimlar: [
      "new int[n] n tamsayılık yer alır; delete[] aynı yeri geri verir.",
      "vector aynı işi yapar, geri vermeyi unutma ihtimali yoktur.",
      "unique_ptr kutunun sahibidir; süslü parantez bitince kutu kendiliğinden silinir.",
      "Çıktıda “silindi” satırının “Blok bitti” satırından önce geldiğine bak.",
    ],
    dene: [
      d(
        "n değerini 1 yap.",
        "1",
        "Karelerin toplamı: 1",
        "vector boyutu: 1",
        "Kutu 1 oluştu",
        "Blok içinde kutu 1 kullanılıyor",
        "Kutu 1 silindi",
        "Blok bitti",
      ),
    ],
    hatalar: [
      "new[] ile alınanı delete ile silmek: köşeli parantez unutulmamalıdır.",
      "delete[] sonrasında aynı pointer’ı kullanmak ya da ikinci kez silmek.",
      "Yeni kodda gereksiz yere new kullanmak: önce vector ve unique_ptr düşünülmelidir.",
    ],
  },
  "kalitim-sekiller": {
    kullanim:
      "Farklı ödeme türleri, farklı bildirim kanalları, çizim programındaki nesneler.",
    adimlar: [
      "Sekil yalnız ne yapılabileceğini söyler; = 0 gövdenin türetilmiş sınıfta yazılacağını bildirir.",
      "Dikdortgen ve Daire aynı fonksiyonları kendilerine göre yazar.",
      "Liste taban sınıf pointer’ları tutar.",
      "s->alan() çağrısında nesnenin gerçek türündeki fonksiyon çalışır.",
    ],
    dene: [],
    hatalar: [
      "Taban sınıfın destructor’ını virtual yapmamak: nesne taban pointer’ıyla silinirse davranış tanımsızdır.",
      "override yazmamak: imza yanlışsa derleyici bunu söyleyemez.",
      "Nesneleri vector<Sekil> içinde değer olarak tutmaya çalışmak.",
    ],
  },
  ozyineleme: {
    kullanim: "Klasör ağacını gezmek, iç içe yorumları listelemek.",
    adimlar: [
      "Her çağrı kendi n değerini ayrı tutar.",
      "n 1 olunca yeni çağrı yapılmaz; dönüşler başlar.",
      "Bekleyen çağrılar ters sırayla tamamlanır ve sonucu çarpar.",
    ],
    dene: [
      d(
        "0 ver; ilk çağrı hemen döner.",
        "0",
        "faktoriyel(0) çağrıldı",
        "1 döndü",
        "0! = 1",
      ),
    ],
    hatalar: [
      "Durma koşulunu yazmamak: çağrılar yığını doldurur ve program durur.",
      "n - 1 yerine n ile çağırmak: durma koşuluna hiç ulaşılmaz.",
    ],
  },
  "kelime-sayaci": {
    kullanim:
      "Anket oylarını saymak, ürün satış adedi, metinde kelime sıklığı.",
    adimlar: [
      "Her kelime map’te anahtardır, değeri kaç kez görüldüğüdür.",
      "sayac[kelime] yoksa 0 ile oluşur, ++ onu artırır.",
      "map anahtarları sıralı gezer; çıktı bu yüzden sıralıdır.",
      "En büyük değer gezerken bulunur.",
    ],
    dene: [
      d(
        "Büyük-küçük harf farkının ayrı kelime sayıldığını gör.",
        "Ev ev EV",
        "EV: 1",
        "Ev: 1",
        "ev: 1",
        "Toplam 3 kelime, 3 farklı",
        "En çok geçen: EV",
      ),
    ],
    hatalar: [
      "Yalnız var mı diye bakarken sayac[k] yazmak: yok olan anahtarı oluşturur. Bunun için contains ya da find kullan.",
    ],
  },
  "not-ortalamasi": {
    kullanim: "Sınıf ortalaması, haftalık ortalama sıcaklık.",
    adimlar: [
      "Önce kaç not geleceği okunur.",
      "Notlar diziye okunurken toplam biriktirilir.",
      "Toplam double'a çevrilip adede bölünür.",
    ],
    dene: [
      d("Küsuratlı sonuç al.", "3\n70 80 85", "Ortalama: 78.33"),
      d(
        "Adedi 3 yazıp iki not ver.",
        "3\n70 80",
        "Her not 0 ile 100 arasında olmalı.",
      ),
    ],
    hatalar: [
      "toplam / adet yazmak: ikisi de int olduğu için küsurat atılır.",
      "Adet 0 iken bölmek: burada adet en az 1 olarak denetlenir.",
    ],
  },
  "en-buyuk-en-kucuk": {
    kullanim: "Günün en düşük ve en yüksek sıcaklığını bulmak.",
    adimlar: [
      "Sayılar diziye okunur.",
      "En büyük ve en küçük, ilk elemanla başlar.",
      "Dizi bir kez gezilir ve ikisi birlikte güncellenir.",
    ],
    dene: [d("Tek eleman ver.", "1\n7", "En büyük: 7", "En küçük: 7")],
    hatalar: [
      "En küçüğü 0 ile başlatmak: bütün sayılar artıysa sonuç yanlış 0 olur.",
    ],
  },
  "ortalama-ustu": {
    kullanim: "Ortalamanın üstünde satış yapan şubeleri listelemek.",
    adimlar: [
      "Birinci geçişte toplam ve ortalama bulunur.",
      "İkinci geçişte her not ortalamayla karşılaştırılır.",
      "Ortalama baştan bilinmediği için dizi saklanır.",
    ],
    dene: [
      d(
        "Bütün notları eşit ver.",
        "3\n60 60 60",
        "Ortalama: 60.00",
        "Ortalamanın üstündekiler:",
      ),
    ],
    hatalar: ["Tek geçişte seçmeye çalışmak: ortalama henüz belli değildir."],
  },
  "basit-siralama": {
    kullanim:
      "Sıralamanın mantığını öğrenmek içindir; gerçek programda std::sort kullanılır.",
    adimlar: [
      "Komşu iki eleman karşılaştırılır.",
      "Soldaki büyükse yerleri değiştirilir.",
      "Her tur sonunda en büyük eleman yerine oturur, sonraki tur bir kısa sürer.",
    ],
    dene: [
      d("Ters sıralı dizi ver.", "4\n9 7 5 1", "Sıralı: 1 5 7 9"),
      d("Yinelenen sayı ver.", "4\n3 1 3 1", "Sıralı: 1 1 3 3"),
    ],
    hatalar: [
      "İç döngüyü adet'e kadar sürdürmek: dizi[i + 1] dizinin dışına taşar.",
    ],
  },
  "matris-islemleri": {
    kullanim: "Oyunlarda ve grafiklerde döndürme, ölçekleme hesapları.",
    adimlar: [
      "oku fonksiyonu bir matrisin dört sayısını okur.",
      "Toplamda aynı yerdeki elemanlar toplanır.",
      "Çarpımda birincinin satırı ikincinin sütunuyla çarpılıp toplanır.",
    ],
    dene: [
      d(
        "İkinci matris birim matris olsun; çarpım ilk matrisi verir.",
        "1 2\n3 4\n1 0\n0 1",
        "Toplam:",
        "2 2",
        "3 5",
        "Çarpım:",
        "1 2",
        "3 4",
      ),
    ],
    hatalar: [
      "Çarpımı eleman eleman yapmak: matris çarpımı satır ile sütunu birleştirir.",
    ],
  },
  "fonksiyon-cagrisi": {
    kullanim: "Aynı hesabı tek yerde yazıp adıyla çağırmak.",
    adimlar: [
      "kare(x) sonucu return ile geri verir.",
      "kup(x), kare(x) sonucunu kullanır.",
      "main yalnız okur, çağırır ve yazar.",
    ],
    dene: [
      d(
        "Eksi sayı dene.",
        "-3",
        "-3 sayısının karesi: 9",
        "-3 sayısının küpü: -27",
      ),
    ],
    hatalar: [
      "Fonksiyonu kullanıldığı yerden sonra yazmak: derleyici adı tanımaz; önce bildirim gerekir.",
    ],
  },
  "referans-degistirme": {
    kullanim: "Sıralamada iki elemanın yerini değiştirmek.",
    adimlar: [
      "int& parametre, çağıranın değişkeninin başka bir adıdır.",
      "Bir değer geçici değişkende saklanır.",
      "Fonksiyon bitince a ve b gerçekten değişmiştir.",
    ],
    dene: [
      d("Eşit sayı ver.", "4 4", "Önce: a = 4, b = 4", "Sonra: a = 4, b = 4"),
    ],
    hatalar: [
      "& işaretini unutmak: fonksiyon kopyaları değiştirir, a ve b aynı kalır.",
    ],
  },
  "sinif-nesne": {
    kullanim: "Banka hesabı, sepet, oyuncu gibi kendi kuralları olan veriler.",
    adimlar: [
      "bakiye_ private olduğu için dışarıdan değiştirilemez.",
      "yatir ve cek tutarı denetler; sonucu true ya da false ile bildirir.",
      "main, hesabı yalnız bu fonksiyonlarla kullanır.",
    ],
    dene: [],
    hatalar: [
      "bakiye_ üyesini public yapmak: kurallar atlanarak eksi bakiye yazılabilir.",
      "yatir içinde eksi tutarı denetlememek: para yatırma bakiyeyi azaltırdı.",
    ],
  },
  "vector-kullanimi": {
    kullanim: "Kaç eleman geleceği baştan bilinmeyen listeler.",
    adimlar: [
      "Boş bir vector oluşturulur.",
      "Girdi bitene kadar okunan her sayı push_back ile sona eklenir.",
      "Sayıların büyüklüğü sınırlanır; toplam bu yüzden taşmaz.",
      "Eleman yoksa back() çağrılmaz.",
    ],
    dene: [
      d("Kutuyu boş bırak.", "", "Hiç sayı okunmadı."),
      d(
        "Araya harf koy; okuma orada durur.",
        "4 8 elma 15",
        "Sayı olmayan bir girdide okuma durdu.",
        "Okunan sayı adedi: 2",
        "Toplam: 12",
        "Son eleman: 8",
      ),
    ],
    hatalar: [
      "Boş vector'de back() ya da [0] kullanmak tanımsız davranıştır.",
      "Toplamın türünü düşünmemek: çok büyük sayıların toplamı long long'a da sığmayabilir.",
    ],
  },
  "stl-siralama": {
    kullanim: "Müşteri, ürün ya da dosya listelerini sıralamak.",
    adimlar: [
      "Adlar vector'e okunur.",
      "std::sort listeyi küçükten büyüğe sıralar.",
      "std::stable_sort uzunluğa göre yeniden sıralar; eşitlerin sırası bozulmaz.",
    ],
    dene: [
      d(
        "Türkçe harfle başlayan ad ekle ve sırasına bak.",
        "Zeynep Çağla Ali",
        "Sıralı: Ali Zeynep Çağla",
        "En kısa ad: Ali",
      ),
    ],
    hatalar: [
      "Sonucu Türkçe alfabe sırası sanmak: std::string bayt değerine göre karşılaştırılır; Ç, Ş ve İ gibi harfler Z'den sonra gelir.",
      "size() sonucunu harf sayısı sanmak: ç, ğ, ş gibi harfler UTF-8'de iki bayttır.",
    ],
  },
  lambda: {
    kullanim: "Sıralama ve arama kuralını, kullanıldığı yerde kısaca yazmak.",
    adimlar: [
      "cift_mi, bir sayı alıp true ya da false döndüren küçük bir fonksiyondur.",
      "count_if bu kuralı her elemana uygular ve doğru olanları sayar.",
      "[carpan] dışarıdaki değişkenin kopyasını lambda içine alır.",
    ],
    dene: [],
    hatalar: [
      "Dış değişkeni yakalamadan kullanmak: derleyici hata verir.",
      "[&] ile yakalanan yerel değişkeni ömrü bittikten sonra kullanmak tanımsız davranıştır.",
    ],
  },
  raii: {
    kullanim: "Dosya, bağlantı ya da kilidin unutulmadan kapanması.",
    adimlar: [
      "Nesne oluşunca kurucu kaynağı açar.",
      "Kapsamın sonunda yıkıcı kendiliğinden çalışır.",
      "Son açılan ilk kapanır.",
    ],
    dene: [],
    hatalar: [
      "Kaynağı elle kapatmaya güvenmek: erken return ya da istisna kapatma satırını atlatır.",
    ],
  },
  "guvenli-okuma": {
    kullanim: "Yanlış girişte kapanmak yerine yeniden soran formlar.",
    adimlar: [
      "Temel fikir: geçerli değer gelene kadar sor.",
      "Okuma başarısızsa cin hata durumunda kalır; clear bu durumu kaldırır.",
      "ignore satırın kalanını atar.",
      "Girdi tamamen bittiyse beklemek yerine program biter.",
    ],
    dene: [
      d(
        "Doğrudan geçerli yaş ver.",
        "42",
        "Yaşını yaz (0-130):",
        "Kaydedildi: 42",
      ),
      d(
        "Hiç geçerli değer verme.",
        "yok",
        "Yaşını yaz (0-130):",
        "Geçersiz giriş, yeniden dene:",
        "Geçerli bir yaş girilmedi.",
      ),
    ],
    hatalar: [
      "clear çağırıp ignore'u unutmak: aynı hatalı metin sonsuza kadar yeniden okunur.",
      "Girdinin bitmesini (eof) denetlememek: döngü hiç bitmez.",
    ],
  },
  "tasma-denetimi": {
    kullanim: "Stok, sayaç ve para hesaplarında sınırın aşılmasını yakalamak.",
    adimlar: [
      "numeric_limits int'in en küçük ve en büyük değerini verir.",
      "Toplamadan önce kalan yer hesaplanır: en_buyuk - b.",
      "Sığmıyorsa int toplamı hiç yapılmaz.",
      "long long daha geniştir; bir sayı önce dönüştürülür, sonra toplanır.",
    ],
    dene: [
      d(
        "Tam sınıra ulaş.",
        "2147483646 1",
        "int aralığı: -2147483648 ile 2147483647",
        "int ile toplam: 2147483647",
        "long long ile toplam: 2147483647",
      ),
      d(
        "Alt sınırı aş.",
        "-2147483648 -1",
        "int aralığı: -2147483648 ile 2147483647",
        "Toplam int türüne sığmaz.",
        "long long ile toplam: -2147483649",
      ),
    ],
    hatalar: [
      "İşaretli taşmada sayının “başa döneceğine” güvenmek: C++ bunu söz vermez, davranış tanımsızdır.",
      "static_cast<long long>(a + b) yazmak: toplama önce int ile yapılır ve taşma olmuş olur.",
    ],
  },
  "dizi-siniri": {
    kullanim:
      "Kullanıcının seçtiği koltuk, sayfa ya da sıra numarasını denetlemek.",
    adimlar: [
      "Beş not sabit bir dizide durur.",
      "Kullanıcı 1'den, dizi 0'dan sayar; bu yüzden sira - 1 kullanılır.",
      "Diziye erişmeden önce sıra denetlenir.",
    ],
    dene: [
      d("Son sırayı dene.", "5", "5. öğrencinin notu: 100"),
      d(
        "Bir fazlasını dene.",
        "6",
        "6. öğrenci yok; 1 ile 5 arasında bir sayı gir.",
      ),
    ],
    hatalar: [
      "notlar[5] yazmak: beş elemanlı dizinin son geçerli indisi 4'tür.",
      "Program çalıştı diye erişimi doğru sanmak: sınır dışı erişim bazen sessizce yanlış değer verir.",
    ],
  },
  "para-bicimi": {
    kullanim:
      "Fişte ve faturada tutarı iki basamaklı yazmak, yüzdeyi yuvarlamak.",
    adimlar: [
      "Tutar kuruş olarak tutulur: 12345 kuruş 123,45 TL'dir.",
      "kurus / 100 lirayı, kurus % 100 kalan kuruşu verir.",
      "Kalan 10'dan küçükse önüne 0 yazılır.",
      "Yüzdede 50 eklenip 100'e bölünür; yarım kuruş yukarı yuvarlanır.",
    ],
    dene: [
      d(
        "Tek basamaklı kuruşa bak.",
        "1205 20",
        "Tutar: 12.05 TL",
        "Yüzde 20: 2.41 TL",
      ),
      d(
        "Yarım kuruş çıkan bir tutar dene: 0,05 TL'nin yüzde 10'u.",
        "5 10",
        "Tutar: 0.05 TL",
        "Yüzde 10: 0.01 TL",
      ),
    ],
    hatalar: ["Öndeki 0'ı unutmak: 12.05 yerine 12.5 yazılır."],
  },
  "fiyat-okuma": {
    kullanim: "Kasada yazılan “12.50” metnini hesaplanabilir sayıya çevirmek.",
    adimlar: [
      "Fiyat metin olarak okunur ve noktanın yeri bulunur.",
      "Noktadan sonra tam iki basamak aranır.",
      "Her rakam için eldeki sayı 10 ile çarpılıp rakam eklenir.",
      "Nokta atlandığı için sonuç doğrudan kuruş olur.",
    ],
    dene: [
      d("Kuruşu 05 olan fiyatı dene.", "3.05", "3.05 TL = 305 kuruş"),
      d(
        "Tek ondalık basamak yaz.",
        "12.5",
        "Fiyatı 12.50 biçiminde yaz (en çok 6 basamak lira).",
      ),
    ],
    hatalar: [
      "Rakam karakterini sayı sanmak: '7' - '0' işlemi 7 değerini verir.",
      "std::stod ile okuyup 100'le çarpmak: bazı fiyatlarda bir kuruş eksik çıkabilir.",
    ],
  },
  "sepet-toplami": {
    kullanim: "Birkaç kalemlik sipariş toplamı.",
    adimlar: [
      "Önce kaç satır geleceği okunur.",
      "Her satırda adet × fiyat hesaplanır ve toplama eklenir.",
      "Geçersiz satır continue ile atlanır.",
      "Satır eksikse break ile çıkılır ve eldeki toplam yazılır.",
    ],
    dene: [
      d(
        "İki satır söyleyip bir satır ver.",
        "2\n3 10",
        "1. satır: 30 TL",
        "2. satır okunamadı.",
        "Toplam: 30 TL",
      ),
    ],
    hatalar: [
      "toplam değişkenini döngünün içinde tanımlamak: her turda sıfırlanır.",
    ],
  },
  "atm-simulasyonu": {
    kullanim: "Seçime göre iş yapan bütün menülü programlar.",
    adimlar: [
      "Bakiye 1000 TL ile başlar.",
      "Döngü her turda bir seçim okur; 0 gelince biter.",
      "Tutar önce kurala, sonra bakiyeye göre denetlenir.",
      "Bakiye yalnız bütün denetimler geçilince değişir.",
    ],
    dene: [
      d(
        "Bakiyenin tamamını çek.",
        "2 1000 1 0",
        "Çekildi: 1000 TL",
        "Bakiye: 0 TL",
        "Son bakiye: 0 TL",
      ),
      d(
        "10'un katı olmayan tutar ve olmayan bir seçim dene.",
        "2 55 9 0",
        "Tutar 10 ile 10000 TL arasında ve 10'un katı olmalı.",
        "Geçersiz seçim: 9",
        "Son bakiye: 1000 TL",
      ),
    ],
    hatalar: [
      "Önce bakiyeyi düşürüp sonra denetlemek: bakiye eksiye iner.",
      "Eksi tutarı denetlememek: eksi çekim bakiyeyi artırır.",
    ],
  },
  "gider-takibi": {
    kullanim: "Aylık harcamaları türlerine göre özetlemek.",
    adimlar: [
      "Türler ve toplamlar aynı sırada iki dizide durur.",
      "Okunan tür dizide aranır ve yeri bulunur; yoksa “diğer” kullanılır.",
      "Tutar o yerdeki toplama eklenir.",
      "Sonda toplamlar ve en çok harcanan tür yazılır.",
    ],
    dene: [
      d(
        "Bir tutarı 0 yap.",
        "market 0\nfatura 75",
        "Geçersiz tutar atlandı: market",
        "market: 0 TL",
        "ulaşım: 0 TL",
        "fatura: 75 TL",
        "diğer: 0 TL",
        "Toplam: 75 TL",
        "En çok harcanan: fatura",
      ),
    ],
    hatalar: [
      "toplamlar dizisini başlatmamak: {} yazılmazsa içinde rastgele değerler olur.",
      "Market ile market'i aynı sanmak: karşılaştırma büyük-küçük harfe duyarlıdır.",
    ],
  },
};
