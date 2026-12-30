/**
 * İleri C++ derslerinin (C19–C23) sorularına özel ipuçları.
 *
 * İpucu düşünme yolunu gösterir, yanıtı söylemez. Dizilerin sırası alıştırma
 * verisindeki soru sırasıyla aynıdır: üç kavram sorusu, eksik kod, üç çıktı
 * sorusu ve iki zor soru.
 */
export type IleriIpucu = {
  kolay: [string, string, string];
  tamamla: string;
  cikti: [string, string, string];
  zor: [string, string];
};

export const ILERI_IPUCLARI: Record<string, IleriIpucu> = {
  "cpp.c19-raii": {
    kolay: [
      "Sonra kurulan nesne öncekini kullanıyor olabilir. Hangisi önce gitmeli?",
      "Yıkıcı, yalnız kuruluşu tamamlanmış nesneler için çalışır. Hangi parça tamamlanmıştı?",
      "Erken return satırından sonra hangi satırların çalıştığını düşün.",
    ],
    tamamla: "Bir fonksiyonun kullanılmasını yasaklayan sözcüğü ara.",
    cikti: [
      "İç bloğun kapanan ayracında a nesnesine ne olur?",
      "Önce hangisi olur: dönüş değerinin hazırlanması mı, a'nın yıkılması mı?",
      "catch bloğuna girildiğinde a hâlâ yaşıyor mu?",
    ],
    zor: [
      "Yer b = a; satırı hangi kurucuyu ister? Sınıfta o kurucu nasıl bildirilmiş?",
      "İstisna atıldığında da çalışan tek yer neresidir?",
    ],
  },
  "cpp.c19-akilli-pointerlar": {
    kolay: [
      "Nesneyi kaç kişi silmekten sorumlu?",
      "Dış bağlantılar kopunca her birinin sahip sayacı kaçta kalır?",
      "Bu çağrıdan sonra nesnenin sahibi değişti mi?",
    ],
    tamamla: "Sahip sayısını artırmayan ve lock() sunan tür hangisi?",
    cikti: [
      "++*p işaretçiyi mi, gösterdiği sayıyı mı artırır?",
      "p bırakıldıktan sonra nesnenin kaç sahibi kalır?",
      "p.reset() çağrısından sonra güçlü bir sahip kaldı mı?",
    ],
    zor: [
      "Tek sahipli bir işaretçi kopyalansaydı kaç sahibi olurdu?",
      "Fonksiyon raporu yaşatacak mı, yoksa yalnız okuyacak mı?",
    ],
  },
  "cpp.c19-tasima": {
    kolay: [
      "Sonucu alan bir kurucu ya da atama yoksa veri bir yere gidebilir mi?",
      "Taşınan nesne yıkılmış değildir. Onunla hâlâ hangi iş yapılabilir?",
      "İçeriği devretmek kaynağı değiştirir. const buna izin verir mi?",
    ],
    tamamla: "Kaynağı “içi alınabilir” diye sunan standart fonksiyonu yaz.",
    cikti: [
      "b değişince a'nın elemanı da değişir mi?",
      "Sahiplik geçtikten sonra a dolu mu, boş mu?",
      "auto&& satırında yeni bir unique_ptr kuruldu mu?",
    ],
    zor: [
      "Taşımadan sonra a neyi gösterir?",
      "Derleyici, adı verilen yerel nesneyi doğrudan yerine kurabilir mi?",
    ],
  },
  "cpp.c19-sifir-uc-bes": {
    kolay: [
      "Üyelerden hangisi kendi belleğini yönetemiyor?",
      "Hazır kopya üyenin değerini aktarır. Buradaki üyenin değeri nedir?",
      "b bu satırdan önce var mıydı?",
    ],
    tamamla: "Derleyiciden hazır sürümü üretmesini isteyen sözcüğü yaz.",
    cikti: [
      "b'nin vektörü a'nınkiyle aynı mı, ayrı mı?",
      "Atamadan sonra b'nin eski noktası duruyor mu?",
      "a.noktalar yeni bir değer aldı. Toplama iki taraftan ne girer?",
    ],
    zor: [
      "main bitince kaç yıkıcı çalışır ve hangi adresi siler?",
      "Silme işini hangi hazır tür üstlenebilir?",
    ],
  },
  "cpp.c20-auto": {
    kolay: [
      "a, sinir'in kendisi mi yoksa yeni bir değişken mi?",
      "Değişikliğin asıl elemana ulaşması için neye bağlanmalısın?",
      "Tür ne zaman belirlenir: ilk değerde mi, her atamada mı?",
    ],
    tamamla: "s, elemanın kopyası değil ikinci adı olmalı.",
    cikti: [
      "++a satırından sonra x değişti mi?",
      "a ile x iki ayrı sayı mı, tek sayının iki adı mı?",
      "Çift parantezli decltype bir değer mi, referans mı bildirir?",
    ],
    zor: [
      "auto&, sabit bir değişkene bağlanınca const'ı atar mı, korur mu?",
      "Hangi satırda sağ taraf türü hiç belli etmiyor?",
    ],
  },
  "cpp.c20-structured-binding": {
    kolay: [
      "Üyelerin yapıdaki bildirim sırasına bak.",
      "Köşeli ayraçtaki adları ve yapının üyelerini say.",
      "Sıralı bir haritada hangi parça değişirse sıra bozulur?",
    ],
    tamamla: "Haritadaki öğenin kendisine bağlanan bildirim gerekiyor.",
    cikti: [
      "a değişince p.first de değişir mi? auto'nun yanında & var mı?",
      "a hangi üyenin adıdır ve & burada ne sağlar?",
      "k ile v'nin başlangıç değerlerini yaz, sonra v += k uygula.",
    ],
    zor: [
      "Haritadaki öğenin türü pair<const Anahtar, Deger> biçimindedir.",
      "Çağıran, dönen iki sayının hangisinin hangisi olduğunu nereden anlayacak?",
    ],
  },
  "cpp.c20-constexpr-consteval": {
    kolay: [
      "constexpr izin mi verir, zorunlu mu kılar?",
      "Kullanıcının gireceği sayı derleme sırasında bilinebilir mi?",
      "Bu denetim program oluşmadan önce mi, çalışırken mi yapılır?",
    ],
    tamamla: "constexpr'den daha katı olan, C++20 ile gelen sözcüğü yaz.",
    cikti: [
      "iki fonksiyonunun gövdesindeki işlem nedir?",
      "Önce paket(2) değerini bul, sonra x'e ekle.",
      "static_assert satırı dönen değeri etkiler mi?",
    ],
    zor: [
      "paket çağrısındaki argüman ne zaman belli olur?",
      "Dizi boyutu olabilmek için değerin sabit ifade olması gerekir.",
    ],
  },
  "cpp.c20-span-string-view": {
    kolay: [
      "span'ın içinde elemanlar mı durur, yerlerinin bilgisi mi?",
      "vector yer kalmayınca elemanlarını nereye koyar?",
      "Hangi tür iki kaynağı da kopyalamadan gösterebilir?",
    ],
    tamamla: "“Alt aralık” anlamına gelen üye fonksiyonu yaz.",
    cikti: [
      "s[0] ile a[0] aynı bellek mi?",
      "subspan(1) baştan kaç eleman atlar?",
      "Önek çıkarılınca görünümde kaç karakter kalır?",
    ],
    zor: [
      "Fonksiyon bittiğinde s'ye ne olur?",
      "Hangi seçenekte görünüm, baktığı metinden uzun yaşayabilir?",
    ],
  },
  "cpp.c20-cpp23": {
    kolay: [
      "Çağıran yalnız “yok” bilgisini mi, nedenini de mi istiyor?",
      "Dil kipi ile kitaplığın hazır olması aynı şey mi?",
      "Fonksiyonun adını “değer ya da …” diye oku.",
    ],
    tamamla: "Yedek değeri argüman olarak alan üye fonksiyonu yaz.",
    cikti: [
      "Dönen şey sayının kendisi mi, metninin uzunluğu mu?",
      "Sayı çift mi? optional dolu mu kaldı, boş mu?",
      "Saklanan kodu oku; dönüş satırındaki eklemeyi unutma.",
    ],
    zor: [
      "bul(2) dolu mu, boş mu döner? * işleci bunu denetler mi?",
      "Tür aynı anda yalnız tek seçeneği tutmalı ve C++20'de bulunmalı.",
    ],
  },
  "cpp.c21-bagli-liste": {
    kolay: [
      "Düğümün yeri zaten biliniyor. Geriye kaç bağlantı kalıyor?",
      "Düğümler bellekte yan yana mı durur?",
      "Dolaşan döngü nerede duracağını nasıl anlar?",
    ],
    tamamla:
      "Üyenin adını yaz, sonra akıllı işaretçiden sahipliği almadan adresi iste.",
    cikti: [
      "Yeni düğümün ardında hangi düğüm var?",
      "Liste 1, x, 3 iken baştaki düğüm silinirse başa ne gelir?",
      "Listede kaç düğüm var? Eşit değerler birleşir mi?",
    ],
    zor: [
      "bas yeni değerini aldığı anda eski düğümün sahibi kim?",
      "En sık yapılan işlem hangisi: ekleme mi, indisle okuma mı?",
    ],
  },
  "cpp.c21-yigin-kuyruk": {
    kolay: [
      "Hangi işte en son yapılan ilk ele alınır?",
      "C++'ta okuma ile silme aynı fonksiyonda mı yapılır?",
      "Okumadan önce neyi bilmen gerekir? Silinen değer okunabilir mi?",
    ],
    tamamla: "Kuyruğun önündeki öğeyi veren fonksiyonu yaz.",
    cikti: [
      "En son hangi değer eklendi?",
      "Kuyruğa ilk giren hangisiydi?",
      "Öndeki değer çıkarılıp sona eklendi. Kuyruğu baştan yaz.",
    ],
    zor: [
      "pop çağrısından sonra son hangi nesneye bağlı?",
      "En son açılan ayraç ne zaman kapanmalı?",
    ],
  },
  "cpp.c21-agac-temelleri": {
    kolay: [
      "Kökten başla: 6, 8'den küçük mü? Sonra 3 ile karşılaştır.",
      "Önce solu, sonra düğümün kendisini, en son sağı yaz.",
      "Ağacı çiz: her yeni değer öncekinin hangi yanına gider?",
    ],
    tamamla: "Hangi karşılaştırma doğruysa sol dal seçiliyor?",
    cikti: [
      "Hangi düğümün değeri döndürülüyor?",
      "Hedef kökten küçük. Hangi yana inilir ve orada ne var?",
      "map kayıtları ekleme sırasıyla mı, anahtar sırasıyla mı tutar?",
    ],
    zor: [
      "Kuralı yalnız ebeveyne göre değil, kökün bütün sol tarafına göre denetle.",
      "“İki tarih arası” sorusu için kayıtların hangi özelliği gerekir?",
    ],
  },
  "cpp.c21-karma-tablo": {
    kolay: [
      "Her seçeneğin 5'e bölümünden kalanı bul.",
      "Köşeli ayraç, bulamadığı anahtar için ne yapar?",
      "Tablo anahtarları sıralı ya da ekleme sırasında tutar mı?",
    ],
    tamamla: "Evet ya da hayır yanıtı veren, kayıt eklemeyen üye gerekiyor.",
    cikti: [
      "m[7] başlangıçta kaçtır? Sonra iki işlemi sırayla uygula.",
      "Aynı kovaya düşen iki farklı anahtar tek kayıt mı olur?",
      "Tabloda 2 anahtarı var mı?",
    ],
    zor: [
      "if koşulu hesaplanırken tabloya ne oldu?",
      "Bütün kayıtlar tek kovadaysa aranan nasıl bulunur?",
    ],
  },
  "cpp.c22-arama": {
    kolay: [
      "Bir yarıyı güvenle atabilmek için değerler hakkında ne bilmelisin?",
      "1000'i kaç kez ikiye bölersen 1'e inersin?",
      "Hazırlık işini de hesaba kat: sıralamak ne kadar iş?",
    ],
    tamamla: "Ortadaki değer elendi. Arama hangi indisten sürmeli?",
    cikti: [
      "Dönen şey değer mi, indis mi?",
      "x + 1 dizide gerçekten var mı?",
      "Hedeften küçük olmayan ilk elemanı soldan sağa ara.",
    ],
    zor: [
      "İkili aramanın ön koşulunu bu dizide denetle.",
      "Konum gerekiyor. Aranan yoksa ne döneceğini de düşün.",
    ],
  },
  "cpp.c22-siralama": {
    kolay: [
      "En küçüğü bul ve yalnız iki elemanın yerini değiştir.",
      "Eşitlerin önceki sırasını koruyan sıralamaya ne ad verilir?",
      "Soldaki eleman zaten küçükse iç döngü ne yapar?",
    ],
    tamamla: "Karşılaştırıcı “x, y'den önce mi gelmeli?” sorusuna yanıt verir.",
    cikti: [
      "Sıralama bitince en başta hangi değer durur?",
      "Üç değeri küçükten büyüğe yaz, ortadakini seç.",
      "a[2] sıralı dizinin neresidir?",
    ],
    zor: [
      "j hangi değerleri alıyor? Hangi eleman hiç karşılaştırılmıyor?",
      "Eşitlerin sırası önemli değilse hangi güvenceye gerek kalmaz?",
    ],
  },
  "cpp.c22-karmasiklik": {
    kolay: [
      "Girdi 2 katına çıkınca n² kaç katına çıkar?",
      "n çok büyüyünce toplamı hangi terim belirler?",
      "Büyük O bir adımın kaç saniye sürdüğünü söyler mi?",
    ],
    tamamla: "İkinci sayaç, birincinin hemen ardındaki elemandan başlamalı.",
    cikti: [
      "0'dan başlayıp x'e gelmeden duran döngü kaç tur atar?",
      "Dış döngünün her turunda iç döngü kaç kez döner?",
      "Sayıyı kâğıtta yarıla ve 1 olana kadar turları say.",
    ],
    zor: [
      "std::count tek çağrıda kaç elemana bakar?",
      "Görülen sayılar bir yerde saklanıyor. Bunun bedeli ne?",
    ],
  },
  "cpp.c23-coklu-dosya": {
    kolay: [
      "Çağrıyı derlemek için gövde mi, fonksiyonun biçimi mi gerekir?",
      "Dosyaları tek programda birleştiren araç hangisi?",
      "Koruma, tek bir .cpp dosyası çevrilirken işler.",
    ],
    tamamla:
      "Adı “satır içi” anlamına gelir; bugün asıl görevi çoklu tanıma izin vermektir.",
    cikti: [
      "ucret gövdesindeki işlem nedir?",
      "Hangi fonksiyon çağrılıyor: ucret mi, ek mi?",
      "Önce içteki çağrıyı hesapla.",
    ],
    zor: [
      "Farklı parametre türü, C++'ta aynı fonksiyon mudur?",
      "Derleyici çağrı satırına geldiğinde ucret adını görmüş müydü?",
    ],
  },
  "cpp.c23-tanimsiz-davranis": {
    kolay: [
      "Tek bir deneme, standardın verdiği bir güvence midir?",
      "Hangi işlemin sonucu int aralığına sığmaz?",
      "İndis sıfırdan başlar. Üç elemanın sonuncusu kaçıncı indistedir?",
    ],
    tamamla: "i = 3 için koşul yanlış, i = 2 için doğru olmalı.",
    cikti: [
      "x geçerli bir indis mi? Değilse hangi değer seçilir?",
      "x en büyük int değerine eşit mi?",
      "x tek mi, çift mi? p buna göre adres alır ya da boş kalır.",
    ],
    zor: [
      "Toplama ile denetimden hangisi önce çalışıyor?",
      "Hangi seçenek, okuma yapılmadan önce sınırı denetler?",
    ],
  },
  "cpp.c23-kod-duzeni": {
    kolay: [
      "Ad iki şeyi söylemeli: değerin ne olduğunu ve birimini.",
      "Hangi yorum, kodda görünmeyen bir nedeni anlatıyor?",
      "Yalnız ortalama hesabını sınamak isteseydin neye takılırdın?",
    ],
    tamamla: "Kargo ücretine yukarıda bir ad verilmiş.",
    cikti: [
      "Adet, birim fiyatla nasıl birleşir?",
      "Koşul >= mi, > mi? Adet eşiğin hangi yanında?",
      "Önce brüt tutarı, sonra indirimi bul.",
    ],
    zor: [
      "indirimKurus hangi birimde değer bekliyor, ona ne gönderilmiş?",
      "Bir sonraki oran değişikliğinde kaç yeri düzeltmek istersin?",
    ],
  },
};
