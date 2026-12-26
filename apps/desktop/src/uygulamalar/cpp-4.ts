/** C++ uygulamalı çalışmaları, dördüncü bölüm (0.9.4): sınıf, operatör ve şablon. Çözümler gerçek derleyiciyle sınanır. */
import { kod, type Uygulama } from "./tip.ts";

export const CPP_4: Uygulama[] = [
  {
    id: "cpp.uygulama.kesir",
    ad: "Kesirlerle tam hesap",
    sure: "35–45 dakika",
    senaryo:
      "Bir tarif uygulamasında ölçüler kesirle veriliyor: 1/2 bardak, 1/3 bardak. Ondalıklı sayıya çevirince 1/3 tam yazılamaz. Kesri kendi türün yap, topla, sadeleştir ve en büyük ölçüyü bul.",
    hedefler: [
      "Geçerli durumunu kendisi koruyan bir sınıf yazmak",
      "+, < ve << işleçlerini kendi türün için tanımlamak",
      "Sadeleştirmeyi tek yerde yapmak",
    ],
    dersler: [
      ["cpp.c09-const-dogrulugu", "const doğruluğu"],
      ["cpp.c12-sinif-nesne", "Sınıflar ve nesneler"],
      ["cpp.c12-kapsulleme", "Kapsülleme"],
      ["cpp.c14-operator-asiri-yukleme", "Operatör aşırı yükleme"],
    ],
    ornekler: [
      {
        ad: "Üç ölçü",
        giris: "3\n1 2\n1 3\n2 12",
        cikis: "Toplam: 1\nEn büyük: 1/2",
      },
      {
        ad: "Paydası sıfır olan kayıt",
        giris: "2\n3 0\n6 8",
        cikis: "Geçersiz kesir atlandı\nToplam: 3/4\nEn büyük: 3/4",
      },
    ],
    adimlar: [
      {
        ad: "Kesri kur",
        gorev:
          "Pay ile paydayı private tut. Kurucu, kesri her zaman sade ve paydası artı olacak biçimde kursun.",
        ipuclari: [
          "İki sayının en büyük ortak bölenini bul ve ikisini de ona böl.",
          "Payda eksiyse pay ile paydanın işaretini birlikte değiştir.",
        ],
      },
      {
        ad: "Topla",
        gorev: "operator+ yaz: a/b + c/d = (a·d + c·b) / (b·d).",
        ipuclari: [
          "Sonucu Kesir kurucusuna ver; sadeleştirmeyi yeniden yazmana gerek kalmaz.",
        ],
      },
      {
        ad: "Karşılaştır",
        gorev: "operator< yaz. Bölme yapmadan karşılaştır.",
        ipuclari: ["Paydalar artıysa a/b < c/d ile a·d < c·b aynı şeydir."],
      },
      {
        ad: "Yazdır",
        gorev:
          "operator<< yaz. Payda 1 ise yalnız payı göster. Sonra kayıtları okuyup toplamı ve en büyüğü yaz.",
        ipuclari: [
          "İşlev, aldığı std::ostream’i geri döndürürse arka arkaya << yazılabilir.",
          "Payda 0 ise Kesir oluşturmadan kaydı atla.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

class Kesir {
public:
    Kesir(int pay, int payda) : pay_(pay), payda_(payda) {
        // sadeleştir ve paydayı artı yap
    }

private:
    int pay_;
    int payda_;
};

int main() {
    int n = 0;
    std::cin >> n;
    // kesirleri oku, topla, en büyüğünü bul
}`),
    hatalar: [
      {
        hata: "Karşılaştırırken int değerleri bölmek",
        neden:
          "1/2 ile 1/3 tam sayı bölmesinde ikisi de 0 olur ve eşit görünür. Çapraz çarpım kullan.",
      },
      {
        hata: "Yalnız paydaları toplamak",
        neden: "1/2 + 1/3, 2/5 değildir. Önce ortak payda gerekir.",
      },
      {
        hata: "En büyüğe 0/1 ile başlamak",
        neden:
          "Bütün kesirler eksiyse 0 en büyük çıkar, oysa listede yoktur. İlk geçerli kesirle başla.",
      },
    ],
    sinirlar: [
      "Eksi payda: 1/-2, −1/2 olarak saklanır.",
      "Hiç geçerli kesir yoksa toplam 0’dır, en büyük satırı yazılmaz.",
      "int kullanıldığı için çok büyük pay ve paydalar taşabilir; ölçüler küçük varsayılır.",
    ],
    cozum: kod(String.raw`
#include <iostream>

int ortakBolen(int a, int b) {
    while (b != 0) {
        int kalan = a % b;
        a = b;
        b = kalan;
    }
    return a < 0 ? -a : a;
}

class Kesir {
public:
    Kesir(int pay, int payda) : pay_(pay), payda_(payda) {
        int bolen = ortakBolen(pay_, payda_);
        if (payda_ < 0) bolen = -bolen;
        pay_ /= bolen;
        payda_ /= bolen;
    }
    int pay() const { return pay_; }
    int payda() const { return payda_; }

private:
    int pay_;
    int payda_;
};

Kesir operator+(const Kesir& a, const Kesir& b) {
    return Kesir(a.pay() * b.payda() + b.pay() * a.payda(),
                 a.payda() * b.payda());
}

bool operator<(const Kesir& a, const Kesir& b) {
    return a.pay() * b.payda() < b.pay() * a.payda();
}

std::ostream& operator<<(std::ostream& cikis, const Kesir& k) {
    cikis << k.pay();
    if (k.payda() != 1) cikis << '/' << k.payda();
    return cikis;
}

int main() {
    int n = 0;
    std::cin >> n;
    Kesir toplam(0, 1);
    Kesir enBuyuk(0, 1);
    bool varMi = false;
    for (int i = 0; i < n; ++i) {
        int pay = 0;
        int payda = 1;
        std::cin >> pay >> payda;
        if (payda == 0) {
            std::cout << "Geçersiz kesir atlandı\n";
            continue;
        }
        Kesir k(pay, payda);
        toplam = toplam + k;
        if (!varMi || enBuyuk < k) enBuyuk = k;
        varMi = true;
    }
    std::cout << "Toplam: " << toplam << '\n';
    if (varMi) std::cout << "En büyük: " << enBuyuk << '\n';
}`),
    alternatif: {
      ad: "Sınıf yazmadan, iki sayıyla hesaplamak",
      kod: kod(String.raw`
#include <iostream>

int ortakBolen(int a, int b) {
    return b == 0 ? (a < 0 ? -a : a) : ortakBolen(b, a % b);
}

void sadelestir(int& pay, int& payda) {
    int bolen = ortakBolen(pay, payda);
    if (payda < 0) bolen = -bolen;
    pay /= bolen;
    payda /= bolen;
}

void yaz(const char* ad, int pay, int payda) {
    std::cout << ad << pay;
    if (payda != 1) std::cout << '/' << payda;
    std::cout << '\n';
}

int main() {
    int n = 0;
    std::cin >> n;
    int tPay = 0, tPayda = 1;
    int bPay = 0, bPayda = 0;
    while (n-- > 0) {
        int pay = 0, payda = 1;
        std::cin >> pay >> payda;
        if (payda == 0) {
            std::cout << "Geçersiz kesir atlandı\n";
            continue;
        }
        sadelestir(pay, payda);
        tPay = tPay * payda + pay * tPayda;
        tPayda *= payda;
        sadelestir(tPay, tPayda);
        if (bPayda == 0 || bPay * payda < pay * bPayda) {
            bPay = pay;
            bPayda = payda;
        }
    }
    yaz("Toplam: ", tPay, tPayda);
    if (bPayda != 0) yaz("En büyük: ", bPay, bPayda);
}`),
      fark: "Kod daha kısadır, ama sadelestir çağrısını unutmamak her seferinde sana kalır. Sınıfta bunu kurucu yapar; sadeleşmemiş bir Kesir hiç oluşamaz.",
    },
    oz: [
      "1/3’ü double yerine kesir olarak saklamanın nedenini söyleyebiliyorum.",
      "Sadeleştirmenin neden kurucuda durduğunu açıklayabiliyorum.",
      "Çapraz çarpımın neden paydaların artı olmasını istediğini biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.son-olcumler",
    ad: "Son ölçümlerin ortalaması",
    sure: "35–45 dakika",
    senaryo:
      "Seradaki algılayıcı sürekli sıcaklık gönderiyor. Tek bir ölçüm oynayabildiği için ekranda son üç ölçümün ortalaması gösterilecek. Bütün geçmişi saklamak gerekmiyor; yer dolunca yeni ölçüm en eskisinin üzerine yazılsın. Aynı yapı ileride başka türlerle ve başka uzunlukla da kullanılacak.",
    hedefler: [
      "Türü ve boyu dışarıdan alan bir sınıf şablonu yazmak",
      "Sabit boyutlu diziyi halka gibi kullanmak",
      "Dizi dolmadan önceki durumu doğru hesaplamak",
    ],
    dersler: [
      ["cpp.c09-const-dogrulugu", "const doğruluğu"],
      ["cpp.c12-kapsulleme", "Kapsülleme"],
      ["cpp.c18-sinif-sablonu", "Sınıf şablonları"],
    ],
    ornekler: [
      {
        ad: "Dört ölçüm",
        giris: "20 22 24 32",
        cikis: "20\n21\n22\n26",
      },
      { ad: "Tek ölçüm", giris: "18.5", cikis: "18.5" },
    ],
    adimlar: [
      {
        ad: "Şablonu kur",
        gorev:
          "Tür T ve sabit boy Boy alan SonOlcumler sınıfını yaz. İçinde Boy elemanlı bir dizi olsun.",
        ipuclari: [
          "Şablon yalnız tür değil, sabit bir sayı da alabilir: template <typename T, int Boy>.",
        ],
      },
      {
        ad: "Ekle",
        gorev:
          "Yeni değeri sıradaki yere yaz. Dizinin sonuna gelince başa dön.",
        ipuclari: [
          "sira = (sira + 1) % Boy, sondan sonra 0 verir.",
          "Kaç yerin dolu olduğunu ayrı bir sayaçta tut; bu sayaç Boy’u geçmesin.",
        ],
      },
      {
        ad: "Ortala",
        gorev: "Yalnız dolu yerleri topla ve dolu sayısına böl.",
        ipuclari: [
          "İlk ölçümde 3’e değil 1’e bölünür.",
          "T int olsa bile sonucun kesri kaybolmasın: toplamı double tut.",
        ],
      },
      {
        ad: "Akışı oku",
        gorev:
          "Girdi bitene kadar ölçüm oku; her ölçümden sonra ortalamayı yaz.",
        ipuclari: ["while (std::cin >> olcum) girdi bitince durur."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

template <typename T, int Boy>
class SonOlcumler {
public:
    void ekle(const T& deger) {
        // sıradaki yere yaz
    }
    double ortalama() const {
        return 0;
    }

private:
    T yer_[Boy]{};
};

int main() {
    SonOlcumler<double, 3> son;
    double olcum = 0;
    while (std::cin >> olcum) {
        son.ekle(olcum);
        std::cout << son.ortalama() << '\n';
    }
}`),
    hatalar: [
      {
        hata: "Her zaman Boy’a bölmek",
        neden:
          "İlk ölçüm 20 iken boş iki yer 0 sayılır ve ortalama 6,67 görünür.",
      },
      {
        hata: "Sırayı başa döndürmemek",
        neden:
          "Dördüncü ölçüm dizinin dışına yazılır. Bu tanımsız davranıştır; program hata vermeden de yanlış çalışabilir.",
      },
      {
        hata: "Toplamı T türünde tutmak",
        neden:
          "T int olduğunda bölme de tam sayı bölmesi olur; 21,5 yerine 21 çıkar.",
      },
    ],
    sinirlar: [
      "Üçten az ölçüm varken yalnız gelenlerin ortalaması alınır.",
      "Hiç ölçüm gelmezse çıktı boş kalır.",
      "Boş yapıda ortalama istenirse 0’a bölünmez; 0 döner.",
    ],
    cozum: kod(String.raw`
#include <iostream>

template <typename T, int Boy>
class SonOlcumler {
public:
    void ekle(const T& deger) {
        yer_[sira_] = deger;
        sira_ = (sira_ + 1) % Boy;
        if (dolu_ < Boy) ++dolu_;
    }
    double ortalama() const {
        if (dolu_ == 0) return 0;
        double toplam = 0;
        for (int i = 0; i < dolu_; ++i) toplam += yer_[i];
        return toplam / dolu_;
    }

private:
    T yer_[Boy]{};
    int sira_ = 0;
    int dolu_ = 0;
};

int main() {
    SonOlcumler<double, 3> son;
    double olcum = 0;
    while (std::cin >> olcum) {
        son.ekle(olcum);
        std::cout << son.ortalama() << '\n';
    }
}`),
    alternatif: {
      ad: "vector’ün başından silmek",
      kod: kod(String.raw`
#include <iostream>
#include <vector>

int main() {
    const std::size_t boy = 3;
    std::vector<double> son;
    double olcum = 0;
    while (std::cin >> olcum) {
        son.push_back(olcum);
        if (son.size() > boy) son.erase(son.begin());
        double toplam = 0;
        for (double x : son) toplam += x;
        std::cout << toplam / son.size() << '\n';
    }
}`),
      fark: "Daha az kod ister ve ölçümler geliş sırasında durur. Buna karşılık baştan silmek kalan elemanları her seferinde kaydırır; boy 3 iken önemsizdir, binlerce ölçümde yavaşlatır. Halka hiçbir elemanı taşımaz.",
    },
    oz: [
      "% işlecinin sırayı nasıl başa döndürdüğünü örnekle gösterebiliyorum.",
      "Dolu sayacını silersem hangi çıktıların bozulacağını biliyorum.",
      "SonOlcumler<int, 5> yazınca derleyicinin ne ürettiğini açıklayabiliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.teklif",
    ad: "En uygun teklifi bulma",
    sure: "30–40 dakika",
    senaryo:
      "Bir ürün için birkaç satıcıdan teklif aldın. Belirli gün içinde teslim edebilenlerin en ucuzunu seçeceksin; seçilen teklife 10 lira kupon uygulanacak. Hiçbir satıcı zamanında yetiştiremeyebilir, program bunu da söylemeli.",
    hedefler: [
      "Bulunamama durumunu nullptr ile anlatmak",
      "Kopya yerine listedeki asıl elemana ulaşmak",
      "Pointer’ı kullanmadan önce denetlemek",
    ],
    dersler: [
      ["cpp.c09-pointer-mantigi", "Pointer mantığı"],
      ["cpp.c11-struct", "struct"],
      ["cpp.c16-vector", "vector"],
    ],
    ornekler: [
      {
        ad: "Zamanında gelen iki teklif",
        giris: "3 2\nAda 90 5\nBora 140 2\nCem 120 1",
        cikis: "Seçilen: Cem 110\nAda 90\nBora 140\nCem 110",
      },
      {
        ad: "Kimse yetişemiyor",
        giris: "1 1\nAda 90 5",
        cikis: "Uygun teklif yok\nAda 90",
      },
    ],
    adimlar: [
      {
        ad: "Teklifleri oku",
        gorev:
          "Teklif sayısını ve gün sınırını oku. Her teklifin satıcısını, fiyatını ve teslim gününü sakla.",
        ipuclari: ["Üç bilgiyi bir struct içinde topla."],
      },
      {
        ad: "En uygununu bul",
        gorev:
          "Uygun tekliflerin en ucuzunun adresini döndüren fonksiyonu yaz. Hiçbiri uymuyorsa nullptr döndür.",
        ipuclari: [
          "Listeyi referansla al. Kopyasını alırsan, fonksiyon bitince yok olan bir elemanın adresini döndürürsün.",
          "Başlangıçta aday nullptr’dır; ilk uygun teklif doğrudan aday olur.",
        ],
      },
      {
        ad: "Kuponu uygula",
        gorev:
          "Dönen pointer nullptr değilse fiyatı 10 azalt ve seçileni yaz. Sonunda bütün listeyi göster.",
        ipuclari: [
          "secilen->fiyat, (*secilen).fiyat yazmanın kısa yoludur.",
          "Listedeki fiyat da azaldıysa asıl elemana ulaşmışsın demektir.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Teklif {
    std::string satici;
    int fiyat = 0;
    int gun = 0;
};

Teklif* enUygun(std::vector<Teklif>& liste, int sinir) {
    return nullptr;
}

int main() {
    int n = 0;
    int sinir = 0;
    std::cin >> n >> sinir;
    // teklifleri oku, seç, kuponu uygula
}`),
    hatalar: [
      {
        hata: "nullptr denetimini atlamak",
        neden:
          "Uygun teklif yokken secilen->fiyat yazmak tanımsız davranıştır; program çoğunlukla çöker.",
      },
      {
        hata: "Döngüde for (Teklif t : liste) yazıp &t döndürmek",
        neden:
          "t elemanın kopyasıdır ve her turda yok olur. Dönen adres artık geçerli bir nesneyi göstermez.",
      },
      {
        hata: "Pointer elindeyken listeye push_back yapmak",
        neden:
          "vector büyürken elemanları başka yere taşıyabilir. Eski adres geçersiz kalır; seçimi bütün teklifler okunduktan sonra yap.",
      },
    ],
    sinirlar: [
      "Fiyatı eşit iki tekliften ilk yazılan seçilir.",
      "Teslim günü sınıra eşitse teklif uygundur.",
      "Hiç teklif yoksa “Uygun teklif yok” yazılır.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Teklif {
    std::string satici;
    int fiyat = 0;
    int gun = 0;
};

Teklif* enUygun(std::vector<Teklif>& liste, int sinir) {
    Teklif* aday = nullptr;
    for (Teklif& t : liste) {
        if (t.gun > sinir) continue;
        if (aday == nullptr || t.fiyat < aday->fiyat) aday = &t;
    }
    return aday;
}

int main() {
    int n = 0;
    int sinir = 0;
    std::cin >> n >> sinir;
    std::vector<Teklif> liste;
    for (int i = 0; i < n; ++i) {
        Teklif t;
        std::cin >> t.satici >> t.fiyat >> t.gun;
        liste.push_back(t);
    }

    Teklif* secilen = enUygun(liste, sinir);
    if (secilen == nullptr) {
        std::cout << "Uygun teklif yok\n";
    } else {
        secilen->fiyat -= 10;
        std::cout << "Seçilen: " << secilen->satici << ' '
                  << secilen->fiyat << '\n';
    }
    for (const Teklif& t : liste)
        std::cout << t.satici << ' ' << t.fiyat << '\n';
}`),
    alternatif: {
      ad: "Adres yerine sıra numarası döndürmek",
      kod: kod(String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Teklif {
    std::string satici;
    int fiyat = 0;
    int gun = 0;
};

int enUygunSira(const std::vector<Teklif>& liste, int sinir) {
    int aday = -1;
    for (int i = 0; i < static_cast<int>(liste.size()); ++i)
        if (liste[i].gun <= sinir &&
            (aday == -1 || liste[i].fiyat < liste[aday].fiyat))
            aday = i;
    return aday;
}

int main() {
    int n = 0;
    int sinir = 0;
    std::cin >> n >> sinir;
    std::vector<Teklif> liste(n);
    for (Teklif& t : liste) std::cin >> t.satici >> t.fiyat >> t.gun;

    int sira = enUygunSira(liste, sinir);
    if (sira == -1) {
        std::cout << "Uygun teklif yok\n";
    } else {
        liste[sira].fiyat -= 10;
        std::cout << "Seçilen: " << liste[sira].satici << ' '
                  << liste[sira].fiyat << '\n';
    }
    for (const Teklif& t : liste)
        std::cout << t.satici << ' ' << t.fiyat << '\n';
}`),
      fark: "Sıra numarası, listenin sonuna yeni teklif eklense de aynı elemanı gösterir; pointer geçersiz kalabilir. Buna karşılık −1’in “yok” demek olduğunu herkesin bilmesi gerekir.",
    },
    oz: [
      "Fonksiyonun neden vector’ü referansla aldığını söyleyebiliyorum.",
      "nullptr’ın hangi durumu anlattığını ve nerede denetlendiğini gösterebiliyorum.",
      "Pointer’ın ne zaman geçersiz kalabileceğine örnek verebiliyorum.",
    ],
  },
];
