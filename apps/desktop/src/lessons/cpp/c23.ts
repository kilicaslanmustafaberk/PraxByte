import { core, ref } from "./common.ts";
import { practice } from "./practice.ts";

const lessons = [
  practice(
    "cpp.C23.coklu-dosya",
    "Bir fonksiyonun nasıl çağrıldığını gövdesinden ayır. Böylece farklı kaynak dosyaları aynı bildirimi kullanabilir.",
    "Bir ücret modülünü hem kasa programına hem de test programına bağlayabilirsin.",
    [
      "Derleme birimi",
      "translation unit",
      "Bir kaynak dosyasının başlıklarıyla birlikte ön işlemden geçmiş hali ayrı derlenir. Bağlayıcı (linker) birimlerdeki tanım ve kullanımları birleştirir.",
    ],
    'Örneği ayırmak için int ucret(int); bildirimini ucret.hpp içinde #ifndef UCRET_HPP, #define UCRET_HPP ve sonda #endif ile koru. ucret.cpp ve main.cpp başına #include "ucret.hpp" koy. ucret gövdesini yalnız ucret.cpp içinde tut. MSVC geliştirici terminalinde cl /std:c++20 /EHsc main.cpp ucret.cpp ile bağla. Koruma aynı birimde tekrar eklemeyi önler. #pragma once yaygın bir uzantıdır. Tek tanım kuralı (ODR) dış bağlantılı sıradan bir fonksiyon için program genelinde tek tanım ister. inline ve şablonlar belirli koşullarda birden çok birimde tanımlanabilir. C++20 modülleri export ve import ile arayüz sunar, derleme sırası araç desteğine bağlıdır. Burada tek birimde birleştirilmiş hali çalışıyor.',
    [],
    [
      "int ucret(int);",
      "int ucret(int adet) { return adet * 3; }",
      "inline int ek(int tutar) { return tutar + 2; }",
    ],
    [
      [
        "Bildirim",
        ["return ucret(x);"],
        (x) => 3 * x,
        "Bildirim parametre türünü verir. Üçle çarpma gövdede yapılır.",
        "Noktalı virgülle biten yalın fonksiyon bildirimi gövdeyi de sağlar.",
      ],
      [
        "Başlık yardımı",
        ["return ek(x);"],
        (x) => x + 2,
        "inline fonksiyonun gövdesi tutara iki ekler. Çağrının yerinde açılması zorunlu değildir.",
        "inline her zaman çağrıyı makine kodunda ortadan kaldırır.",
      ],
      [
        "Birleştirme",
        ["return ek(ucret(x));"],
        (x) => 3 * x + 2,
        "İç çağrının sonucu dış çağrıya aktarılır. Dosya ayrımı bu hesabı değiştirmez.",
        "Başlık koruması farklı birimlerdeki tüm çift tanımları engeller.",
      ],
    ],
    [
      ref("preprocessor/include", "Birden çok dosyalı program"),
      ref("language/definition", "Birden çok dosyalı program"),
    ],
    [
      "Hata hangi aşamada ortaya çıkar?",
      "6 adet için ucret fonksiyonu 18 üretir. ek bu tutara 2 ekler ve 20 döndürür. Çağrıyı derlemek için fonksiyonun bildirimi yeterlidir. Programı oluştururken bağlayıcının ucret tanımına da ulaşması gerekir.",
      "Bir ücret tarifesini değiştirirken başlıktaki parametre türünü koruyup gövdedeki çarpanı 4 yaparsan sonuçlar 24 ve 26 olur. Gövdenin bulunduğu dosyayı derleme dışında bırakırsan bildirim görünse bile bağlama başarısız olabilir. Bu dersin tek dosyalı örneğinde iki bölüm yan yana durur.",
    ],
  ),
  practice(
    "cpp.C23.tanimsiz-davranis",
    "Bir programın bir kez beklenen sonucu vermesiyle standart tarafından tanımlanmış olmasını ayır.",
    "Paket çözücüde uzunluk alanını kullanmadan önce gerçek tampon sınırına göre denetle.",
    [
      "Tanımsız davranış",
      "undefined behavior",
      "Standart bu durumda sonuç için şart koymaz. Dizi dışına erişim, işaretli tam sayı taşması ve ömrü bitmiş nesneyi okuma örnektir.",
    ],
    "Belirtilmemiş davranışta izinli seçeneklerden hangisinin seçildiği belgelenmek zorunda değildir. Örneğin bağımsız fonksiyon argümanlarının değerlendirme sırası değişebilir. Uygulamaya bağlı davranış belgelenir, düz char türünün işaretliliği gibi. MSVC /W4 ile uyarıları incele. Desteklenen ortamda /fsanitize=address ile bellek hatalarını ara. Temiz bir koşu bütün yolları kanıtlamaz. Aşağıdaki programlar riskli erişimi yapmadan denetler.",
    ["array", "limits"],
    [],
    [
      [
        "İndis",
        ["std::array<int,3> a{4,5,6};", "return x >= 0 && x < 3 ? a[x] : 0;"],
        (x) => (x >= 0 && x < 3 ? 4 + x : 0),
        "Koşullu ifade yalnız seçilen dalı değerlendirir. Üç elemanda geçerli son indis ikidir.",
        "Eleman sayısı da geçerli bir indistir.",
      ],
      [
        "Taşma",
        ["if (x == std::numeric_limits<int>::max()) return x;", "return x+1;"],
        (x) => x + 1,
        "Üst sınırda toplama atlanır. Bu örneğin küçük girdileri bir artar.",
        "İşaretli int taşması standart gereği daima başa sarar.",
      ],
      [
        "Boş işaretçi",
        ["int* p = x % 2 ? &x : nullptr;", "return p ? *p : 0;"],
        (x) => (x % 2 ? x : 0),
        "Tek girdide adres geçerlidir. Çift girdide işaretçi okunmadan sıfır seçilir.",
        "Boş işaretçinin gösterdiği değeri okumak güvenle sıfır verir.",
      ],
    ],
    [
      ref("language/ub", "Tanımsız davranış ve güvenli kod"),
      core("ES.65", "Geçersiz pointer'ın içeriğine erişme"),
    ],
    [
      "Seçilmeyen ifade neden önemli?",
      "Dizinin üç elemanı var. Geçerli indisler 0, 1 ve 2. Giriş 6 olunca koşulun ikinci kısmı yanlış çıkar. Koşullu işleç yalnız seçilen ifadeyi değerlendirir. Böylece diziye erişilmeden 0 elde edilir. Sonraki çağrı buna 1 ekler.",
      "Giriş 2 olsa diziden 6 okunur ve son değer 7 olur. Giriş −1 olsa ilk karşılaştırma başarısız olur ve güvenli dal seçilir. Benzer biçimde en büyük işaretli sayıya 1 eklemeden önce sınırı denetle. Önce taşırıp daha sonra sonucu sınamak güvenli değildir.",
    ],
  ),
  practice(
    "cpp.C23.kod-duzeni",
    "İş kuralını adıyla anlat. Bir okuyucu hesapla ilgili kararı tek bir yerde bulabilsin.",
    "Fatura toplamını ekrana yazdırmadan ayrı hesaplamak aynı kuralı hem testte hem kasada kullanmayı sağlar.",
    [
      "Tek görev",
      "single responsibility",
      "Bir fonksiyonun yaptığı işi kısa bir cümleyle söyle. Hesaplama, giriş ve sunumu bağımsız değişebiliyorlarsa ayır.",
    ],
    "Core Guidelines içinde F.2 tek bir mantıksal işlemi, F.3 kısa ve basit fonksiyonları ele alır. NL.1 açık kodu tekrarlayan yorumdan kaçınmayı önerir. Örneğin fiyatın kuruş cinsinden tutulma nedenini belgelemek faydalıdır. Adları kapsamla birlikte düşün. Küçük bir döngüde i yeterliyken dış arayüzde adet daha açıktır. Kurallar için gerekçeyi ve istisnaları da oku.",
    [],
    [
      "constexpr int birimKurus = 3;",
      "int tutarKurus(int adet) { return adet * birimKurus; }",
      "int indirimKurus(int adet) { return adet >= 5 ? 2 : 0; }",
    ],
    [
      [
        "Birim",
        ["return tutarKurus(x);"],
        (x) => 3 * x,
        "Ad sonucu kuruş olarak belirtir. Adet birim fiyatla çarpılır.",
        "Birim belirten değişken adı otomatik para dönüşümü yapar.",
      ],
      [
        "Eşik",
        ["return indirimKurus(x);"],
        (x) => (x >= 5 ? 2 : 0),
        "Eşitlik koşula dahildir. Beş ve üstü için indirim iki kuruştur.",
        "Kısa bir fonksiyonun sınır değerlerini sınamaya gerek yoktur.",
      ],
      [
        "Net tutar",
        [
          "int brut = tutarKurus(x);",
          "int indirim = indirimKurus(x);",
          "return brut - indirim;",
        ],
        (x) => 3 * x - (x >= 5 ? 2 : 0),
        "Ayrı fonksiyonlardan gelen iki kuruş değeri çıkarma işleminde birleşir.",
        "Hesap yapan her fonksiyon sonucunu ayrıca ekrana yazmalıdır.",
      ],
    ],
    [
      core("NL", "Adlandırma ve düzen kuralları"),
      core("F.3", "Fonksiyonları kısa ve basit tut"),
    ],
    [
      "Doğru sayı yanlış birimde olabilir",
      "6 adet ürünün her biri 3 kuruşsa tutar 18 kuruştur. İzlemede bu 18, adet bekleyen indirimKurus fonksiyonuna girer. 18 de 6 da eşikten büyük olduğu için sonuç 2 çıkar. Bu tek deneme birim karışıklığını gizler.",
      "2 adetle yeniden hesapla. Tutar 6 kuruş eder. Fonksiyona 6 gönderirsen 2 kuruş indirim çıkar, oysa 2 adet eşik altında kalır. Gerçek kasada indirimKurus fonksiyonuna doğrudan ürün adedini gönder. Eşiğin iki yanını da dene. 4 adette indirim 0, 5 adette 2 kuruştur.",
    ],
  ),
];
export const LESSONS = Object.fromEntries(lessons.map((l) => [l.id, l]));
