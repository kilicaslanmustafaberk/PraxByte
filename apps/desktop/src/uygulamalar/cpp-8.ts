/** C++ uygulamalı çalışmaları, sekizinci bölüm (0.9.4): ilk derslerden sonra yapılabilecek küçük programlar. */
import { kod, type Uygulama } from "./tip.ts";

export const CPP_8: Uygulama[] = [
  {
    id: "cpp.uygulama.para-ustu",
    ad: "Kasada para üstü",
    sure: "15–25 dakika",
    senaryo:
      "Kasiyer ürünün fiyatını ve müşterinin verdiği parayı giriyor. Program para üstünü bulsun ve hangi paradan kaç tane verileceğini yazsın. Tutarlar tam liradır ve verilen para yeterlidir.",
    hedefler: [
      "İki sayı okuyup değişkenlerde tutmak",
      "Tam sayı bölmesiyle “kaç tane sığar?” sorusunu yanıtlamak",
      "% işleciyle geriye kalanı bulmak",
    ],
    dersler: [
      ["cpp.c02-veri-turleri", "Temel veri türleri ve değer aralıkları"],
      ["cpp.c02-degiskenler", "Değişkenler"],
      ["cpp.c02-cin", "cin ile kullanıcı girdisi"],
      ["cpp.c03-aritmetik", "Aritmetik işlemler"],
    ],
    ornekler: [
      {
        ad: "63 liralık ürün",
        giris: "63 200",
        cikis:
          "Para üstü: 137\n100 TL: 1\n50 TL: 0\n20 TL: 1\n10 TL: 1\n5 TL: 1\n1 TL: 2",
      },
      {
        ad: "Tam para",
        giris: "50 50",
        cikis:
          "Para üstü: 0\n100 TL: 0\n50 TL: 0\n20 TL: 0\n10 TL: 0\n5 TL: 0\n1 TL: 0",
      },
    ],
    adimlar: [
      {
        ad: "Elle böl",
        gorev:
          "137 lirayı en az sayıda parayla kâğıt üzerinde ver. Her adımda elinde ne kaldığını yaz.",
        ipuclari: ["100 verince 37, 20 verince 17, 10 verince 7 kalır."],
      },
      {
        ad: "Para üstünü bul",
        gorev: "İki sayıyı oku ve farkı yazdır.",
        ipuclari: ["std::cin >> fiyat >> verilen; iki sayıyı sırayla okur."],
      },
      {
        ad: "İlk parayı ayır",
        gorev: "Kaç tane 100 lira verileceğini ve geriye kalanı bul.",
        ipuclari: [
          "137 / 100 = 1. Tam sayılar bölününce kesir atılır.",
          "137 % 100 = 37. Bu, bölmeden kalandır.",
        ],
      },
      {
        ad: "Ötekileri ekle",
        gorev:
          "Aynı iki satırı 50, 20, 10, 5 ve 1 lira için, hep kalan üzerinden yinele.",
        ipuclari: ["Her satırdan sonra kalan değişkenini güncelle."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

int main() {
    int fiyat = 0, verilen = 0;
    std::cin >> fiyat >> verilen;
    int kalan = verilen - fiyat;
    std::cout << "Para üstü: " << kalan << '\n';
    // her para için: kaç tane sığar, geriye ne kalır?
}`),
    hatalar: [
      {
        hata: "Kalanı güncellemeyi unutmak",
        neden:
          "50’lik için de 137 / 50 = 2 bulunur ve müşteriye fazladan para verilir.",
      },
      {
        hata: "Önce kalanı değiştirip sonra bölmek",
        neden:
          "kalan %= 100 satırından sonra kalan / 100 hep 0’dır. Önce böl, sonra kalanı al.",
      },
      {
        hata: "Değişkenleri double yapmak",
        neden:
          "double bölmede kesir atılmaz: 137 / 100 = 1.37 olur. Ayrıca % işleci double ile çalışmaz.",
      },
    ],
    sinirlar: [
      "Para üstü 0 ise bütün satırlar 0 yazar.",
      "Verilen paranın yetmediği durum bu çalışmada yoktur. if dersinden sonra bu denetimi ekleyebilirsin.",
    ],
    cozum: kod(String.raw`
#include <iostream>

int main() {
    int fiyat = 0, verilen = 0;
    std::cin >> fiyat >> verilen;
    int kalan = verilen - fiyat;
    std::cout << "Para üstü: " << kalan << '\n';

    std::cout << "100 TL: " << kalan / 100 << '\n';
    kalan %= 100;
    std::cout << "50 TL: " << kalan / 50 << '\n';
    kalan %= 50;
    std::cout << "20 TL: " << kalan / 20 << '\n';
    kalan %= 20;
    std::cout << "10 TL: " << kalan / 10 << '\n';
    kalan %= 10;
    std::cout << "5 TL: " << kalan / 5 << '\n';
    kalan %= 5;
    std::cout << "1 TL: " << kalan << '\n';
}`),
    alternatif: {
      ad: "% yerine çıkarma kullanmak",
      kod: kod(String.raw`
#include <iostream>

int main() {
    int fiyat = 0, verilen = 0;
    std::cin >> fiyat >> verilen;
    int kalan = verilen - fiyat;
    std::cout << "Para üstü: " << kalan << '\n';

    int yuzluk = kalan / 100;
    kalan = kalan - yuzluk * 100;
    int ellilik = kalan / 50;
    kalan = kalan - ellilik * 50;
    int yirmilik = kalan / 20;
    kalan = kalan - yirmilik * 20;
    int onluk = kalan / 10;
    kalan = kalan - onluk * 10;
    int beslik = kalan / 5;
    kalan = kalan - beslik * 5;

    std::cout << "100 TL: " << yuzluk << '\n';
    std::cout << "50 TL: " << ellilik << '\n';
    std::cout << "20 TL: " << yirmilik << '\n';
    std::cout << "10 TL: " << onluk << '\n';
    std::cout << "5 TL: " << beslik << '\n';
    std::cout << "1 TL: " << kalan << '\n';
}`),
      fark: "% işlecinin ne yaptığını adım adım gösterir. Hesap ile yazdırma ayrıldığı için adetleri sonradan başka yerde de kullanabilirsin. Karşılığında daha çok değişken vardır.",
    },
    oz: [
      "137 / 50 ile 137 % 50 sonuçlarını çalıştırmadan söyleyebiliyorum.",
      "Paraların toplamının para üstüne eşit olduğunu denetledim.",
      "Kendi seçtiğim iki tutarla denedim.",
    ],
  },
  {
    id: "cpp.uygulama.su-faturasi",
    ad: "Kademeli su faturası",
    sure: "20–30 dakika",
    senaryo:
      "Bir belediyede suyun ilk 10 metreküpü 8 lira, sonraki 10 metreküpü 12 lira, 20’nin üstü 20 liradır. Her kademenin fiyatı yalnız o kademedeki suya uygulanır. Kullanılan metreküpten faturayı hesapla.",
    hedefler: [
      "Aralıkları if, else if ve else ile ayırmak",
      "Kademeli tarifenin hesabını doğru kurmak",
      "Sınır değerlerini ayrıca denemek",
    ],
    dersler: [
      ["cpp.c03-oncelik", "Operatör öncelikleri ve değerlendirme sırası"],
      [
        "cpp.c04-karsilastirma-mantiksal",
        "Karşılaştırma ve mantıksal operatörler",
      ],
      ["cpp.c04-if-else", "if, else if ve else"],
    ],
    ornekler: [
      { ad: "Üç kademe", giris: "25", cikis: "Fatura: 300 TL" },
      { ad: "Tam sınırda", giris: "10", cikis: "Fatura: 80 TL" },
      { ad: "Eksi değer", giris: "-3", cikis: "Geçersiz kullanım" },
    ],
    adimlar: [
      {
        ad: "Elle hesapla",
        gorev:
          "25 metreküpün kaçı hangi kademeye düşer? Üç tutarı ayrı yazıp topla.",
        ipuclari: ["10 × 8 + 10 × 12 + 5 × 20 = 300."],
      },
      {
        ad: "İlk kademe",
        gorev: "10 ve altındaki kullanım için tutarı bul.",
        ipuclari: ["Eksi değeri bundan önce ele."],
      },
      {
        ad: "Öteki kademeler",
        gorev:
          "20’ye kadar olanı ve üstünü ekle. Dolan kademelerin tutarı her zaman aynıdır.",
        ipuclari: [
          "Birinci kademe dolunca 80 lira tutar.",
          "İkinci kademe için: 80 + (kullanim - 10) * 12.",
        ],
      },
      {
        ad: "Sınırları dene",
        gorev: "0, 10, 11, 20 ve 21 ile çalıştır.",
        ipuclari: ["Sırayla 0, 80, 92, 200 ve 220 çıkmalı."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

int main() {
    int kullanim = 0;
    std::cin >> kullanim;
    // eksi değer, ilk 10, sonraki 10, 20'nin üstü
}`),
    hatalar: [
      {
        hata: "Bütün suyu son kademenin fiyatıyla çarpmak",
        neden:
          "25 × 20 = 500 çıkar; doğrusu 300’dür. Üstelik 20’den 21’e geçince fatura birden iki katına fırlar.",
      },
      {
        hata: "if (10 < kullanim < 20) yazmak",
        neden:
          "C++ önce 10 < kullanim sonucunu (0 ya da 1) bulur, sonra onu 20 ile karşılaştırır. Koşul her zaman doğru olur. İki koşulu && ile birleştir.",
      },
      {
        hata: "Kademeleri else kullanmadan ayrı if’lerle yazmak",
        neden:
          "kullanim <= 10 olan değer kullanim <= 20 koşulunu da sağlar; iki tutar birden hesaplanır.",
      },
    ],
    sinirlar: [
      "0 metreküpte fatura 0 liradır.",
      "10 ve 20, alttaki kademeye aittir.",
      "Gerçek faturalarda vergi ve sabit ücret de vardır; burada yoktur.",
    ],
    cozum: kod(String.raw`
#include <iostream>

int main() {
    int kullanim = 0;
    std::cin >> kullanim;

    int tutar = 0;
    if (kullanim < 0) {
        std::cout << "Geçersiz kullanım\n";
        return 0;
    } else if (kullanim <= 10) {
        tutar = kullanim * 8;
    } else if (kullanim <= 20) {
        tutar = 80 + (kullanim - 10) * 12;
    } else {
        tutar = 200 + (kullanim - 20) * 20;
    }
    std::cout << "Fatura: " << tutar << " TL\n";
}`),
    alternatif: {
      ad: "Fiyat farkını üstüne eklemek",
      kod: kod(String.raw`
#include <iostream>

int main() {
    int kullanim = 0;
    std::cin >> kullanim;
    if (kullanim < 0) {
        std::cout << "Geçersiz kullanım\n";
        return 0;
    }

    int tutar = kullanim * 8;
    if (kullanim > 10) tutar += (kullanim - 10) * 4;
    if (kullanim > 20) tutar += (kullanim - 20) * 8;
    std::cout << "Fatura: " << tutar << " TL\n";
}`),
      fark: "Bütün su önce 8 liradan hesaplanır; pahalı kademelerin yalnız farkı eklenir (12 − 8 = 4, 20 − 12 = 8). 80 ve 200 gibi önceden hesaplanmış sayılar yoktur. Yeni kademe eklemek tek satırdır, ama tarifeye bakan biri 4 ve 8’in nereden geldiğini açıklama olmadan anlamaz.",
    },
    oz: [
      "Sınırdaki beş değeri çalıştırıp elle bulduğumla karşılaştırdım.",
      "İki çözümün 21 metreküp için neden aynı sonucu verdiğini gösterebiliyorum.",
      "Koşulların sırasını değiştirince ne bozulacağını biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.birikim",
    ad: "Hedefe kaç ayda ulaşırım?",
    sure: "20–30 dakika",
    senaryo:
      "Elinde bir miktar para var, her ay sabit bir tutar ekliyorsun. Her altıncı ayda 500 lira ikramiye de geliyor. Hedefe kaç ayda ulaşacağını ve o gün elinde ne kadar olacağını bul.",
    hedefler: [
      "Kaç kez döneceği bilinmeyen bir döngü yazmak",
      "Döngü içinde her altıncı turu ayırmak",
      "Hiç bitmeyecek döngüyü baştan önlemek",
    ],
    dersler: [
      ["cpp.c03-aritmetik", "Aritmetik işlemler"],
      ["cpp.c04-if-else", "if, else if ve else"],
      ["cpp.c05-while-dowhile", "while ve do-while"],
    ],
    ornekler: [
      {
        ad: "İkramiyeli",
        giris: "1000 400 4000",
        cikis: "7 ay\nBirikim: 4300 TL",
      },
      {
        ad: "Zaten yeterli",
        giris: "5000 100 4000",
        cikis: "0 ay\nBirikim: 5000 TL",
      },
      {
        ad: "Para eklenmiyor",
        giris: "1000 0 4000",
        cikis: "Aylık tutar 0’dan büyük olmalı",
      },
    ],
    adimlar: [
      {
        ad: "Tabloyu doldur",
        gorev:
          "Birinci örnek için ay ve birikim sütunlu bir tablo yap. İkramiye hangi satırda görünüyor?",
        ipuclari: ["5. ayda 3000, 6. ayda 3900, 7. ayda 4300."],
      },
      {
        ad: "Döngüyü kur",
        gorev:
          "Birikim hedeften küçük olduğu sürece ayı bir artır ve aylık tutarı ekle.",
        ipuclari: ["while (birikim < hedef)"],
      },
      {
        ad: "İkramiyeyi ekle",
        gorev: "Ay sayısı 6’ya tam bölünüyorsa 500 lira daha ekle.",
        ipuclari: ["ay % 6 == 0", "Ayı artırdıktan sonra denetle."],
      },
      {
        ad: "Bitmeyen döngüyü önle",
        gorev: "Aylık tutar 0 ya da eksiyse hesaba başlamadan ileti yaz.",
        ipuclari: ["Bu denetim döngüden önce olmalı."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

int main() {
    int birikim = 0, aylik = 0, hedef = 0;
    std::cin >> birikim >> aylik >> hedef;
    int ay = 0;
    // birikim hedefe ulaşana kadar aylık tutarı ekle
    std::cout << ay << " ay\n";
    std::cout << "Birikim: " << birikim << " TL\n";
}`),
    hatalar: [
      {
        hata: "while (birikim != hedef) yazmak",
        neden:
          "Birikim 3900’den 4300’e geçer, 4000’e hiç eşit olmaz. Döngü durmaz. Küçüklük koşulu kullan.",
      },
      {
        hata: "Ayı artırmadan önce ikramiyeye bakmak",
        neden:
          "İlk turda ay 0’dır ve 0 % 6 da 0’dır. İkramiye daha ilk ayda eklenir.",
      },
      {
        hata: "do-while kullanmak",
        neden:
          "Gövde en az bir kez çalışır. Hedefe zaten ulaşmış kişiye de 1 ay yazılır.",
      },
    ],
    sinirlar: [
      "Birikim başta yeterliyse sonuç 0 aydır.",
      "Aylık tutar 0 ise ikramiye de hesaplanmaz; program ileti yazıp biter.",
      "Son birikim hedeften büyük olabilir.",
    ],
    cozum: kod(String.raw`
#include <iostream>

int main() {
    int birikim = 0, aylik = 0, hedef = 0;
    std::cin >> birikim >> aylik >> hedef;
    if (aylik <= 0) {
        std::cout << "Aylık tutar 0’dan büyük olmalı\n";
        return 0;
    }
    int ay = 0;
    while (birikim < hedef) {
        ++ay;
        birikim += aylik;
        if (ay % 6 == 0) birikim += 500;
    }
    std::cout << ay << " ay\n";
    std::cout << "Birikim: " << birikim << " TL\n";
}`),
    alternatif: {
      ad: "Ayı for ile saymak",
      kod: kod(String.raw`
#include <iostream>

int main() {
    int baslangic = 0, aylik = 0, hedef = 0;
    std::cin >> baslangic >> aylik >> hedef;
    if (aylik <= 0) {
        std::cout << "Aylık tutar 0’dan büyük olmalı\n";
        return 0;
    }
    int birikim = baslangic;
    int ay = 0;
    for (; birikim < hedef; ++ay)
        birikim = baslangic + (ay + 1) * aylik + (ay + 1) / 6 * 500;
    std::cout << ay << " ay\n";
    std::cout << "Birikim: " << birikim << " TL\n";
}`),
      fark: "Birikim her turda eski değerin üstüne eklenmez; ay sayısından baştan hesaplanır. (ay + 1) / 6 geçen altı aylık dönem sayısını verir. Formül doğruysa istediğin ayı döngüsüz de sorabilirsin. Adım adım toplama ise okuması daha kolay olandır.",
    },
    oz: [
      "Tabloyu elle doldurup programın sonucuyla karşılaştırdım.",
      "Döngünün neden mutlaka biteceğini açıklayabiliyorum.",
      "İkramiyenin 6. aydan önce hedefe ulaşan birine eklenmediğini denedim.",
    ],
  },
  {
    id: "cpp.uygulama.sicak-gun",
    ad: "Haftanın en sıcak günü",
    sure: "25–35 dakika",
    senaryo:
      "Bir hafta boyunca her öğlen ölçülen sıcaklıklar veriliyor. En sıcak günü ve haftanın ortalamasından sıcak kaç gün olduğunu bul. Ortalama ancak yedi değer okunduktan sonra belli olur.",
    hedefler: [
      "Yedi değeri bir dizide saklamak",
      "En büyük değerin yerini bulmak",
      "Aynı verinin üzerinden ikinci kez geçmek",
    ],
    dersler: [
      ["cpp.c05-for-dongusu", "for döngüsü"],
      ["cpp.c05-dongu-kaliplari", "Döngü kalıpları"],
      ["cpp.c06-diziler", "Diziler"],
    ],
    ornekler: [
      {
        ad: "Ilık hafta",
        giris: "18 21 19 25 24 17 16",
        cikis: "En sıcak: 4. gün, 25 derece\nOrtalamanın üstünde: 3 gün",
      },
      {
        ad: "Hep eksi",
        giris: "-5 -3 -8 -3 -6 -9 -8",
        cikis: "En sıcak: 2. gün, -3 derece\nOrtalamanın üstünde: 3 gün",
      },
    ],
    adimlar: [
      {
        ad: "Neden dizi?",
        gorev:
          "Değerleri okurken ortalamadan sıcak günleri saymayı dene. Hangi bilgi eksik kalıyor?",
        ipuclari: ["İlk günü okurken haftanın ortalamasını bilmiyorsun."],
      },
      {
        ad: "Oku ve topla",
        gorev: "Yedi değeri diziye oku, bir yandan topla.",
        ipuclari: ["Dizinin yerleri 0’dan 6’ya kadar gider."],
      },
      {
        ad: "En sıcağın yerini bul",
        gorev:
          "Değeri değil yerini sakla. Başlangıçta 0. yeri en sıcak kabul et.",
        ipuclari: [
          "derece[i] > derece[enSicak] ise enSicak = i.",
          "Yazdırırken 1 ekle; insanlar günleri 1’den sayar.",
        ],
      },
      {
        ad: "İkinci geçiş",
        gorev: "Ortalamadan sıcak günleri say.",
        ipuclari: [
          "Kesirle uğraşmamak için derece[i] * 7 > toplam karşılaştırmasını kullanabilirsin.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

int main() {
    int derece[7] = {};
    int toplam = 0;
    // 1) oku ve topla
    // 2) en sıcak günün yerini bul
    // 3) ortalamadan sıcak günleri say
}`),
    hatalar: [
      {
        hata: "En büyüğü 0 ile başlatmak",
        neden:
          "Bütün günler eksiyse hiçbir değer 0’dan büyük olmaz ve olmayan bir sıcaklık yazılır. İlk günle başla.",
      },
      {
        hata: "i <= 7 koşulu",
        neden:
          "derece[7] dizinin dışındadır. Program bazen çalışır gibi görünür, bazen yanlış sonuç verir ya da çöker.",
      },
      {
        hata: "Ortalamayı toplam / 7 ile bulup karşılaştırmak",
        neden:
          "Tam sayı bölmesi kesri atar. Eksi sıcaklıklarda sonuç bozulur: toplam -45 iken gerçek ortalama -6.43’tür, int bölmesi -6 verir ve -6 derecelik gün sayılmaz.",
      },
    ],
    sinirlar: [
      "En yüksek sıcaklık iki kez görülürse ilk gün yazılır.",
      "Bütün günler aynıysa ortalamanın üstünde 0 gün vardır.",
    ],
    cozum: kod(String.raw`
#include <iostream>

int main() {
    int derece[7] = {};
    int toplam = 0;
    for (int i = 0; i < 7; ++i) {
        std::cin >> derece[i];
        toplam += derece[i];
    }

    int enSicak = 0;
    for (int i = 1; i < 7; ++i)
        if (derece[i] > derece[enSicak]) enSicak = i;

    int ustunde = 0;
    for (int i = 0; i < 7; ++i)
        if (derece[i] * 7 > toplam) ++ustunde;

    std::cout << "En sıcak: " << enSicak + 1 << ". gün, "
              << derece[enSicak] << " derece\n";
    std::cout << "Ortalamanın üstünde: " << ustunde << " gün\n";
}`),
    alternatif: {
      ad: "Ortalamayı double ile hesaplamak",
      kod: kod(String.raw`
#include <iostream>

int main() {
    const int gunSayisi = 7;
    int derece[gunSayisi] = {};
    int toplam = 0;
    int enSicak = 0;
    for (int i = 0; i < gunSayisi; ++i) {
        std::cin >> derece[i];
        toplam += derece[i];
        if (derece[i] > derece[enSicak]) enSicak = i;
    }

    double ortalama = static_cast<double>(toplam) / gunSayisi;
    int ustunde = 0;
    for (int d : derece)
        if (d > ortalama) ++ustunde;

    std::cout << "En sıcak: " << enSicak + 1 << ". gün, "
              << derece[enSicak] << " derece\n";
    std::cout << "Ortalamanın üstünde: " << ustunde << " gün\n";
}`),
      fark: "Ortalama açıkça görünür ve istenirse yazdırılabilir. En sıcak gün okurken bulunur; bir döngü azalır. Gün sayısı tek yerde durduğu için bir aylık ölçüme çevirmek kolaydır.",
    },
    oz: [
      "Bütün günleri eksi olan bir haftayla denedim.",
      "Neden iki ayrı geçiş gerektiğini açıklayabiliyorum.",
      "Dizinin son geçerli yerinin 6 olduğunu biliyorum.",
    ],
  },
];
