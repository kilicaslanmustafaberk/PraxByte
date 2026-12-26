/** Meslek görevi (0.9.5): Junior C++ geliştiricisi. Şirket, kişi ve veriler uydurmadır. */
import { kod, type Uygulama } from "./tip.ts";

export const IS_CPP: Uygulama[] = [
  {
    id: "cpp.uygulama.is-desi",
    ad: "Kargo faturasındaki eksik ücret",
    sure: "35–50 dakika",
    senaryo:
      "Bir kargo şirketinde ilk haftan. Ücret programı çalışıyor ama büyük ve hafif koliler için olması gerekenden az para yazıyor. Programı baştan yazmayacaksın; hatayı bulup düzelteceksin.",
    is: {
      rol: "Junior C++ geliştiricisi",
      yer: "Pusula Kargo · Faturalama ekibi",
      kimden: "Takım lideri",
      ileti:
        "Merhaba, hoş geldin! Müşterimiz 60×50×40 cm bir yastık kolisi göndermiş, 2 kilo diye en düşük ücreti yazmışız. Oysa kural belli: koli büyükse kilosuna değil hacmine bakarız. Ücret hesabını bir inceleyip düzeltir misin? Çıktının biçimi değişmesin, muhasebe onu okuyor.",
      kabul: [
        "Desi = en × boy × yükseklik / 3000. Ücrete esas değer, kilo ile desinin büyüğüdür.",
        "Küsurat bir üst tam sayıya yuvarlanır: 5,1 değeri 6 sayılır.",
        "İlk 5 birim 60 TL, sonraki her birim 8 TL.",
        "Çıktıdaki sözcükler ve sıra aynı kalır.",
      ],
      teslim:
        "Ücret yalnız kiloya göre hesaplanıyordu; artık kilo ile desinin büyüğü alınıyor ve küsurat yukarı yuvarlanıyor. Tam 5 birimlik koliyi ve küçük ama ağır koliyi ayrıca denedim. Eski faturaları düzeltmedim; hangilerinin etkilendiğine ayrıca bakılmalı.",
    },
    hedefler: [
      "Başkasının yazdığı kodda hatanın yerini bulmak",
      "Tam sayı bölmesinin kaybettirdiği küsuratı görmek",
      "Yalnız gereken satırları değiştirmek",
    ],
    dersler: [
      ["cpp.c03-aritmetik", "Aritmetik işleçler"],
      ["cpp.c07-fonksiyon-temel", "Fonksiyonlar"],
      ["cpp.c11-struct", "struct"],
    ],
    ornekler: [
      {
        ad: "Yastık kolisi ve kitap kolisi",
        giris: "2\nA101 2 60 50 40\nA102 7.5 30 20 10",
        cikis: "A101: 40 birim, 340 TL\nA102: 8 birim, 84 TL\nToplam: 424 TL",
      },
    ],
    adimlar: [
      {
        ad: "Hatayı gör",
        gorev:
          "A101 kolisinin ücretini kuraldan kâğıtta hesapla. Sonra eski programın aynı koli için ne yazacağını satır satır izle.",
        ipuclari: [
          "60 × 50 × 40 = 120000. Bunu 3000’e böl.",
          "Ücrete esas değer 40 birim: 60 + 35 × 8 = 340 TL. Eski program 2 kiloya bakıp 60 yazar.",
        ],
      },
      {
        ad: "Desiyi hesapla",
        gorev: "desi fonksiyonunu küsuratı da verecek biçimde düzelt.",
        ipuclari: [
          "İki yanı da int olan bölme küsuratı atar.",
          "Bölenin 3000.0 yazılması bölmeyi ondalıklı yapar.",
        ],
      },
      {
        ad: "Birimi bul",
        gorev: "Kilo ile desinin büyüğünü al ve yukarı yuvarla.",
        ipuclari: [
          "std::max iki değerin büyüğünü verir; iki değerin türü aynı olmalıdır.",
          "std::ceil yukarı yuvarlar. Sonucu int olarak sakla.",
        ],
      },
      {
        ad: "Sınırı dene",
        gorev:
          "Tam 5 birim ve 5,1 birim gelen kolileri dene. Boş listede toplam 0 yazmalı.",
        ipuclari: ["5 birim 60 TL, 5,1 kilo 6 birim ve 68 TL eder."],
      },
    ],
    baslangic: kod(`
#include <iostream>
#include <string>

struct Koli {
    std::string no;
    double kilo;
    int en, boy, yukseklik;
};

int desi(const Koli& k) {
    return k.en * k.boy * k.yukseklik / 3000;
}

int birim(const Koli& k) {
    return static_cast<int>(k.kilo);
}

int ucret(int birim) {
    if (birim <= 5) return 60;
    return 60 + (birim - 5) * 8;
}

int main() {
    int adet;
    std::cin >> adet;
    int toplam = 0;
    for (int i = 0; i < adet; i++) {
        Koli k;
        std::cin >> k.no >> k.kilo >> k.en >> k.boy >> k.yukseklik;
        int b = birim(k);
        std::cout << k.no << ": " << b << " birim, " << ucret(b) << " TL\\n";
        toplam += ucret(b);
    }
    std::cout << "Toplam: " << toplam << " TL\\n";
}`),
    hatalar: [
      {
        hata: "Yalnız örnek koliyi düzeltmek",
        neden:
          "Küçük ama ağır kolide kilo büyüktür. Her zaman desiye bakan çözüm bu kez kitap kolisini ucuza getirir.",
      },
      {
        hata: "Önce int’e çevirip sonra yuvarlamak",
        neden:
          "int’e çevirme küsuratı atar; ardından gelen std::ceil’in yuvarlayacağı bir şey kalmaz.",
      },
      {
        hata: "Çıktı biçimini güzelleştirmek",
        neden:
          "Çıktıyı başka bir program okuyor. İstenmeyen küçük bir değişiklik onu bozabilir.",
      },
    ],
    sinirlar: ["Hiç koli yok", "Tam 5 birim", "Kilo ve desi eşit"],
    cozum: kod(`
#include <algorithm>
#include <cmath>
#include <iostream>
#include <string>

struct Koli {
    std::string no;
    double kilo;
    int en, boy, yukseklik;
};

double desi(const Koli& k) {
    return k.en * k.boy * k.yukseklik / 3000.0;
}

int birim(const Koli& k) {
    return static_cast<int>(std::ceil(std::max(k.kilo, desi(k))));
}

int ucret(int birim) {
    if (birim <= 5) return 60;
    return 60 + (birim - 5) * 8;
}

int main() {
    int adet;
    std::cin >> adet;
    int toplam = 0;
    for (int i = 0; i < adet; i++) {
        Koli k;
        std::cin >> k.no >> k.kilo >> k.en >> k.boy >> k.yukseklik;
        int b = birim(k);
        std::cout << k.no << ": " << b << " birim, " << ucret(b) << " TL\\n";
        toplam += ucret(b);
    }
    std::cout << "Toplam: " << toplam << " TL\\n";
}`),
    alternatif: {
      ad: "Hazır fonksiyon kullanmadan",
      kod: kod(`
#include <iostream>
#include <string>

struct Koli {
    std::string no;
    double kilo;
    int en, boy, yukseklik;
};

int yukari(double x) {
    int tam = static_cast<int>(x);
    if (tam < x) tam++;
    return tam;
}

int birim(const Koli& k) {
    double desi = k.en * k.boy * k.yukseklik / 3000.0;
    if (desi > k.kilo) return yukari(desi);
    return yukari(k.kilo);
}

int ucret(int birim) {
    return birim <= 5 ? 60 : 60 + (birim - 5) * 8;
}

int main() {
    int adet;
    std::cin >> adet;
    int toplam = 0;
    for (int i = 0; i < adet; i++) {
        Koli k;
        std::cin >> k.no >> k.kilo >> k.en >> k.boy >> k.yukseklik;
        int b = birim(k);
        std::cout << k.no << ": " << b << " birim, " << ucret(b) << " TL\\n";
        toplam += ucret(b);
    }
    std::cout << "Toplam: " << toplam << " TL\\n";
}`),
      fark: "Yuvarlama kuralı kodda açıkça görünür. Hazır std::ceil ve std::max ise daha kısadır ve okuyan herkes ne yaptığını bilir.",
    },
    oz: [
      "Değiştirdiğim her satırın nedenini söyleyebiliyorum.",
      "Eski programın hangi kolilerde doğru sonuç verdiğini biliyorum.",
      "Çıktı biçimini değiştirmediğimi örnekle karşılaştırdım.",
    ],
  },
  {
    id: "cpp.uygulama.is-stok",
    ad: "Eksiye düşen depo stoğu",
    sure: "35–50 dakika",
    senaryo:
      "Bir kırtasiye toptancısının stok programı, elde olmayan ürünü de satıyor. Depoda sayım yapılınca ekranda eksi sayılar çıkmış. Hareketleri işleyen programı düzelteceksin.",
    is: {
      rol: "Junior C++ geliştiricisi",
      yer: "Defne Kırtasiye · Depo yazılımı",
      kimden: "Depo sorumlusu",
      ileti:
        "Selam. Dün 3 defter kalmışken 5 defterlik çıkış yazılmış, stok -2 görünüyor. Yetmeyen çıkışı hiç işlemesin, bana söylesin yeter. Bir de adını yanlış yazdığımız ürün için sıfır stokla yeni kayıt açılıyor; onu da istemiyoruz. Gün sonunda liste ürün adına göre sıralı çıksın.",
      kabul: [
        "Girdi hareketi ürün yoksa kaydı açar, varsa stoğu artırır.",
        "Çıkış, stok yetmiyorsa hiç işlenmez ve 'Yetersiz: ad' yazılır.",
        "Kayıtta olmayan ürünün çıkışı kayıt açmaz ve 'Bilinmeyen: ad' yazılır.",
        "En sonda bütün ürünler ada göre sıralı yazılır; stoğu 0 olan ürün de görünür.",
      ],
      teslim:
        "Çıkış artık önce ürünü arıyor, sonra stoğu denetliyor; ikisinden biri uymazsa stok değişmiyor. Tam stok kadar çıkışı ve yanlış yazılmış adı denedim. Program hareketleri dosyaya yazmıyor; kapanınca kaybolur. Eski eksi kayıtların sayımla düzeltilmesi gerekir.",
    },
    hedefler: [
      "map içinde kayıt açmadan aramak",
      "Koşulu değişiklikten önce denetlemek",
      "Hatalı hareketi atlayıp devam etmek",
    ],
    dersler: [
      ["cpp.c16-map", "map ve unordered_map"],
      ["cpp.c04-if-else", "if, else if ve else"],
      ["cpp.c05-for-dongusu", "for döngüsü"],
    ],
    ornekler: [
      {
        ad: "Yetmeyen çıkış ve yanlış ad",
        giris: "5\nG defter 3\nG kalem 10\nC defter 5\nC kalm 1\nC kalem 4",
        cikis: "Yetersiz: defter\nBilinmeyen: kalm\ndefter 3\nkalem 6",
      },
    ],
    adimlar: [
      {
        ad: "Hatayı gör",
        gorev:
          "Eski programı örnekle kâğıtta izle. defter kaça düşüyor, kalm nereden geliyor?",
        ipuclari: [
          "3 - 5 = -2; hiçbir satır stoğu denetlemiyor.",
          "stok[ad] ürün yoksa 0 değeriyle yeni kayıt açar.",
        ],
      },
      {
        ad: "Kayıt açmadan ara",
        gorev:
          "Çıkışta ürünü find ile ara; yoksa iletiyi yazıp sonraki harekete geç.",
        ipuclari: [
          "stok.find(ad) == stok.end() ürün yok demektir.",
          "continue döngünün kalanını atlar.",
        ],
      },
      {
        ad: "Önce denetle, sonra değiştir",
        gorev: "Stok yetmiyorsa iletiyi yaz; yetiyorsa azalt.",
        ipuclari: [
          "Bulunan kaydın sayısı y->second ile okunur.",
          "Tam stok kadar çıkış geçerlidir: < kullan, <= değil.",
        ],
      },
    ],
    baslangic: kod(`
#include <iostream>
#include <map>
#include <string>

int main() {
    int adet;
    std::cin >> adet;
    std::map<std::string, int> stok;
    for (int i = 0; i < adet; i++) {
        char tur;
        std::string ad;
        int sayi;
        std::cin >> tur >> ad >> sayi;
        if (tur == 'G') stok[ad] += sayi;
        else stok[ad] -= sayi;
    }
    for (const auto& u : stok) {
        std::cout << u.first << " " << u.second << "\\n";
    }
}`),
    hatalar: [
      {
        hata: "Yanlış yazılan ürün listede 0 ile duruyor",
        neden:
          "Denetim için stok[ad] kullanılmış. Köşeli ayraç, olmayan anahtarı ekler; find eklemez.",
      },
      {
        hata: "Stok önce azaltılıp sonra geri ekleniyor",
        neden:
          "Çalışır ama araya bir hata girerse stok yanlış kalır. Önce denetle, sonra değiştir.",
      },
      {
        hata: "Son defter satılamıyor",
        neden: "Koşulda <= yazılmış; tam stok kadar çıkış da reddediliyor.",
      },
    ],
    sinirlar: [
      "Hiç hareket yok",
      "Tam stok kadar çıkış",
      "Kayıttan önce gelen çıkış",
    ],
    cozum: kod(`
#include <iostream>
#include <map>
#include <string>

int main() {
    int adet;
    std::cin >> adet;
    std::map<std::string, int> stok;
    for (int i = 0; i < adet; i++) {
        char tur;
        std::string ad;
        int sayi;
        std::cin >> tur >> ad >> sayi;
        if (tur == 'G') {
            stok[ad] += sayi;
            continue;
        }
        auto y = stok.find(ad);
        if (y == stok.end()) std::cout << "Bilinmeyen: " << ad << "\\n";
        else if (y->second < sayi) std::cout << "Yetersiz: " << ad << "\\n";
        else y->second -= sayi;
    }
    for (const auto& u : stok) {
        std::cout << u.first << " " << u.second << "\\n";
    }
}`),
    alternatif: {
      ad: "Çıkışı ayrı fonksiyona almak",
      kod: kod(`
#include <iostream>
#include <map>
#include <string>

std::string cikis(std::map<std::string, int>& stok, const std::string& ad, int sayi) {
    if (stok.count(ad) == 0) return "Bilinmeyen: " + ad;
    if (stok.at(ad) < sayi) return "Yetersiz: " + ad;
    stok.at(ad) -= sayi;
    return "";
}

int main() {
    int adet;
    std::cin >> adet;
    std::map<std::string, int> stok;
    while (adet-- > 0) {
        char tur;
        std::string ad;
        int sayi;
        std::cin >> tur >> ad >> sayi;
        if (tur == 'G') {
            stok[ad] += sayi;
        } else {
            std::string ileti = cikis(stok, ad, sayi);
            if (!ileti.empty()) std::cout << ileti << "\\n";
        }
    }
    for (const auto& u : stok) {
        std::cout << u.first << " " << u.second << "\\n";
    }
}`),
      fark: "Kural tek yerde durur ve ayrı sınanabilir. Ürünü en çok üç kez arar; find ise bir kez arayıp bulunan kaydı kullanır.",
    },
    oz: [
      "stok[ad] ile stok.find(ad) farkını örnekle gösterebiliyorum.",
      "Tam stok kadar çıkışı denedim.",
      "Programın yapmadığı işi notuma yazdım.",
    ],
  },
];
