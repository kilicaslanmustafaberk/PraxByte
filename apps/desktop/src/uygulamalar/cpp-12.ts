/** C++ uygulamalı çalışmaları, on ikinci bölüm (0.9.5): işaretçi aralığı, derlemede hesaplama ve aşırı yükleme. */
import { kod, type Uygulama } from "./tip.ts";

export const CPP_12: Uygulama[] = [
  {
    id: "cpp.uygulama.isinma-sureci",
    ad: "Fırın sensörü: en uzun ısınma",
    sure: "25–35 dakika",
    senaryo:
      "Bir fırının sensör kitaplığı ölçümleri vector olarak değil, dizinin başını ve sonunu gösteren iki pointer (adres tutan değişken) olarak veriyor. Sıcaklığın aralıksız yükseldiği en uzun bölümü bulacaksın. Eski kod son ölçümden bir sonrasını da okuyor.",
    hedefler: [
      "Bir diziyi baş ve son pointer ile gezmek",
      "Son adresin okunmayacağını bilmek",
      "İki pointer'ın farkından uzunluk bulmak",
    ],
    dersler: [
      ["cpp.c09-pointer-mantigi", "Pointer mantığı"],
      ["cpp.c09-pointer-dizi", "Pointer ve diziler"],
      ["cpp.c11-struct", "struct"],
      ["cpp.c16-vector", "vector"],
    ],
    ornekler: [
      {
        ad: "Ortada uzun ısınma",
        giris: "7 90 85 88 92 97 95 96",
        cikis: "Uzunluk: 4\nÖlçümler: 85 88 92 97",
      },
      {
        ad: "Hep soğuyor",
        giris: "3 90 80 70",
        cikis: "Uzunluk: 1\nÖlçümler: 90",
      },
    ],
    adimlar: [
      {
        ad: "Aralığı gez",
        gorev:
          "bas'tan başlayıp son'a gelene kadar ilerleyen bir pointer kullan. son, son öğenin bir ötesidir; içindeki değer okunmaz.",
        ipuclari: ["for (const int* p = bas; p != son; ++p)"],
      },
      {
        ad: "Bölümü izle",
        gorev:
          "Yükseliş bozulunca yeni bölüm başlat. Bölümün başladığı adresi sakla.",
        ipuclari: [
          "p[-1] bir önceki öğedir; ilk öğede kullanılamaz.",
          "Eşit iki ölçüm yükseliş değildir: koşul *p <= p[-1].",
        ],
      },
      {
        ad: "En uzunu sakla",
        gorev:
          "Her adımda bölümün uzunluğunu bul; öncekinden uzunsa başını ve uzunluğunu sakla.",
        ipuclari: [
          "Aynı dizideki iki pointer'ın farkı, aradaki öğe sayısıdır: p - bolum + 1",
          "Eşit uzunlukta ilk bölüm kalsın: < kullan.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <vector>

struct Aralik {
    const int* bas;
    const int* son;
};

Aralik enUzunIsinma(const int* bas, const int* son) {
    // [bas, son) içinde en uzun yükselişi bul
    return {bas, son};
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> v(n);
    for (int& x : v) std::cin >> x;
    const Aralik a = enUzunIsinma(v.data(), v.data() + v.size());
    std::cout << "Uzunluk: " << a.son - a.bas << "\nÖlçümler:";
    for (const int* p = a.bas; p != a.son; ++p) std::cout << ' ' << *p;
    std::cout << '\n';
}`),
    hatalar: [
      {
        hata: "p <= son yazmak",
        neden:
          "son dizinin dışını gösterir. Onu okumak tanımsız davranıştır; bazen anlamsız bir sayı, bazen çökme görürsün.",
      },
      {
        hata: "İlk öğede p[-1] okumak",
        neden:
          "Dizinin başından önce öğe yoktur. Önce p'nin başta olup olmadığını denetle ya da ikinci öğeden başla.",
      },
      {
        hata: "Son bölümün kaçması",
        neden:
          "Uzunluk yalnız yükseliş bozulunca karşılaştırılıyor. Dizi yükselerek biterse son bölüm hiç denetlenmez.",
      },
    ],
    sinirlar: [
      "Hiç ölçüm yok",
      "Tek ölçüm",
      "Dizinin sonuna kadar süren yükseliş",
      "Art arda eşit iki ölçüm",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <vector>

struct Aralik {
    const int* bas;
    const int* son;
};

Aralik enUzunIsinma(const int* bas, const int* son) {
    Aralik enIyi{bas, bas};
    const int* bolum = bas;
    for (const int* p = bas; p != son; ++p) {
        if (p != bas && *p <= p[-1]) bolum = p;
        if (enIyi.son - enIyi.bas < p - bolum + 1) enIyi = {bolum, p + 1};
    }
    return enIyi;
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> v(n);
    for (int& x : v) std::cin >> x;
    const Aralik a = enUzunIsinma(v.data(), v.data() + v.size());
    std::cout << "Uzunluk: " << a.son - a.bas << "\nÖlçümler:";
    for (const int* p = a.bas; p != a.son; ++p) std::cout << ' ' << *p;
    std::cout << '\n';
}`),
    alternatif: {
      ad: "Bölümden bölüme atlamak",
      kod: kod(String.raw`
#include <iostream>
#include <vector>

struct Aralik {
    const int* bas;
    const int* son;
};

Aralik enUzunIsinma(const int* bas, const int* son) {
    Aralik enIyi{bas, bas};
    while (bas != son) {
        const int* bitis = bas + 1;
        while (bitis != son && bitis[-1] < *bitis) ++bitis;
        if (bitis - bas > enIyi.son - enIyi.bas) enIyi = {bas, bitis};
        bas = bitis;
    }
    return enIyi;
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> v(n);
    for (int& x : v) std::cin >> x;
    const Aralik a = enUzunIsinma(v.data(), v.data() + v.size());
    std::cout << "Uzunluk: " << a.son - a.bas << "\nÖlçümler:";
    for (const int* p = a.bas; p != a.son; ++p) std::cout << ' ' << *p;
    std::cout << '\n';
}`),
      fark: "Dış döngü her turda bir bölümü bütünüyle geçer; p[-1] için baş denetimi gerekmez. İç içe iki döngü olsa da her öğeye bir kez bakılır, hız aynıdır.",
    },
    oz: [
      "Boş diziyle, tek öğeyle ve sonuna kadar yükselen diziyle denedim.",
      "Son adresin neden okunmadığını ama karşılaştırılabildiğini söyleyebiliyorum.",
      "Yeni kodda aynı işi std::span ile yapabileceğimi biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.seviye-tablosu",
    ad: "Oyunda seviye tablosu: derlerken hesapla",
    sure: "25–35 dakika",
    senaryo:
      "Bir oyunda her seviyeye geçmek için gereken toplam puan bir kurala bağlı: n. seviyeden sonrakine geçmek 100 × n puan ister. Tabloyu elle yazan biri bir sayıyı yanlış girmiş ve oyuncular 7. seviyede takılmış. Tabloyu derleyiciye hesaplatıp doğruluğunu da derlerken denetleyeceksin.",
    hedefler: [
      "constexpr fonksiyonla derleme sırasında tablo üretmek",
      "static_assert ile yanlış tabloyu programa dönüşmeden yakalamak",
      "Puandan seviyeyi bulmak",
    ],
    dersler: [
      ["cpp.c16-array-deque-list", "array, deque ve list"],
      ["cpp.c17-algoritmalar", "Hazır algoritmalar"],
      ["cpp.c20-constexpr-consteval", "constexpr ve consteval fonksiyonlar"],
    ],
    ornekler: [
      {
        ad: "Yeni oyuncu ve deneyimli oyuncu",
        giris: "2 0 650",
        cikis: "0 puan: seviye 1, kalan 100\n650 puan: seviye 4, kalan 350",
      },
      {
        ad: "Son seviye",
        giris: "1 9000",
        cikis: "9000 puan: seviye 10, en üst",
      },
    ],
    adimlar: [
      {
        ad: "Tabloyu üret",
        gorev:
          "On öğeli bir std::array döndüren constexpr fonksiyon yaz. İlk seviye 0 puanla başlar; her eşik öncekine 100 × n ekler.",
        ipuclari: [
          "std::array<int, 10> t{}; bütün öğeleri 0 yapar.",
          "t[i] = t[i - 1] + 100 * i;",
        ],
      },
      {
        ad: "Derlerken denetle",
        gorev:
          "Bildiğin iki değeri static_assert ile yaz: 4. seviye 600, 10. seviye 4500 puanda başlar.",
        ipuclari: [
          "constexpr auto ESIK = esikler();",
          "Kural bozulursa program hiç oluşmaz ve derleyici satırı gösterir.",
        ],
      },
      {
        ad: "Seviyeyi bul",
        gorev:
          "Puanı aşmayan son eşiği bul. Sıra numarası sıfırdan başladığı için seviyeyi doğru say.",
        ipuclari: [
          "std::upper_bound, puandan büyük olan ilk eşiği verir.",
          "Baştan uzaklığı doğrudan seviye numarasıdır.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <array>
#include <iostream>

// 7. seviyenin eşiği yanlış yazılmış
const std::array<int, 10> ESIK{0, 100, 300, 600, 1000, 1500, 21000, 2800, 3600, 4500};

int main() {
    int n = 0;
    std::cin >> n;
    for (int i = 0; i < n; ++i) {
        int puan = 0;
        std::cin >> puan;
        // seviyeyi ve sonraki seviyeye kalanı yaz
    }
}`),
    hatalar: [
      {
        hata: "static_assert “sabit ifade değil” diyor",
        neden:
          "Tablo const ama constexpr değil ya da fonksiyonun başında constexpr yok. Derleyici değeri derlerken bilmek zorunda.",
      },
      {
        hata: "Tam eşikteki oyuncu bir alt seviyede",
        neden:
          "lower_bound kullanılmış. Puan eşiğe eşitse o seviyeye geçilmiş olur; upper_bound gerekir.",
      },
      {
        hata: "En üst seviyede anlamsız “kalan” çıkıyor",
        neden:
          "Tablonun dışındaki öğe okunuyor. Son seviyede sonraki eşik yoktur; önce onu denetle.",
      },
    ],
    sinirlar: [
      "0 puan",
      "Tam eşikteki puan",
      "Son seviyeyi aşan puan",
      "Eksi puan gelmediği varsayılır.",
    ],
    cozum: kod(String.raw`
#include <algorithm>
#include <array>
#include <iostream>

constexpr std::array<int, 10> esikler() {
    std::array<int, 10> t{};
    for (int i = 1; i < 10; ++i) t[i] = t[i - 1] + 100 * i;
    return t;
}

constexpr auto ESIK = esikler();
static_assert(ESIK[3] == 600);
static_assert(ESIK[9] == 4500);

int main() {
    int n = 0;
    std::cin >> n;
    for (int i = 0; i < n; ++i) {
        int puan = 0;
        std::cin >> puan;
        const auto sonraki = std::upper_bound(ESIK.begin(), ESIK.end(), puan);
        std::cout << puan << " puan: seviye " << sonraki - ESIK.begin();
        if (sonraki == ESIK.end()) std::cout << ", en üst\n";
        else std::cout << ", kalan " << *sonraki - puan << '\n';
    }
}`),
    alternatif: {
      ad: "Tablo tutmadan formülle bulmak",
      kod: kod(String.raw`
#include <iostream>

// n. seviyenin başladığı puan: 100 * (1 + 2 + ... + (n - 1))
constexpr int esik(int n) { return 50 * n * (n - 1); }
static_assert(esik(4) == 600);
static_assert(esik(10) == 4500);

int main() {
    int n = 0;
    std::cin >> n;
    for (int i = 0; i < n; ++i) {
        int puan = 0;
        std::cin >> puan;
        int seviye = 1;
        while (seviye < 10 && esik(seviye + 1) <= puan) ++seviye;
        std::cout << puan << " puan: seviye " << seviye;
        if (seviye == 10) std::cout << ", en üst\n";
        else std::cout << ", kalan " << esik(seviye + 1) - puan << '\n';
    }
}`),
      fark: "Kural tek formüle sığdığı için tablo gerekmez. Eşikler düzensizleşirse (ör. bir seviye bilerek zorlaştırılırsa) formül bozulur, tablo ise tek satırla değişir.",
    },
    oz: [
      "static_assert içindeki sayıyı bozup derlemenin durduğunu gördüm.",
      "Tam eşikteki ve en üst seviyedeki puanı denedim.",
      "constexpr ile const arasındaki farkı kendi cümlemle anlatabiliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.spor-ozeti",
    ad: "Spor saatinin gün özeti",
    sure: "20–30 dakika",
    senaryo:
      "Bir spor saati adım sayısını, koşulan mesafeyi ve uyku süresini aynı ekranda gösteriyor. Programda adimYaz, mesafeYaz, sureYaz gibi birbirine benzeyen fonksiyonlar çoğalmış. Aynı işi yapan fonksiyonları tek adda toplayacak, seyrek değişen birimi varsayılan değer yapacaksın.",
    hedefler: [
      "Aynı adı farklı parametre türleriyle kullanmak",
      "Varsayılan argümanla çağrıları kısaltmak",
      "Derleyicinin hangi fonksiyonu seçtiğini öngörmek",
    ],
    dersler: [
      ["cpp.c06-string-temel", "string ile metin"],
      ["cpp.c07-parametre-donus", "Parametreler ve dönüş değerleri"],
      [
        "cpp.c07-asiri-yukleme",
        "Fonksiyon aşırı yükleme ve varsayılan argüman",
      ],
    ],
    ornekler: [
      {
        ad: "Olağan gün",
        giris: "8450 5.25 7 5",
        cikis: "Adım: 8450\nKoşu: 5.2 km\nUyku: 7 sa 05 dk",
      },
      {
        ad: "Koşu yok",
        giris: "300 0 8 30",
        cikis: "Adım: 300\nKoşu: yok\nUyku: 8 sa 30 dk",
      },
    ],
    adimlar: [
      {
        ad: "Sayı ve mesafe",
        gorev:
          "yazi adında iki fonksiyon yaz: int alan sayıyı metne çevirsin, double alan bir basamakla ve birimiyle versin.",
        ipuclari: [
          'std::string yazi(double deger, const std::string& birim = "km")',
          "Bir basamak için std::ostringstream, std::fixed ve std::setprecision(1) kullan.",
        ],
      },
      {
        ad: "Süre",
        gorev:
          "İki int alan üçüncü yazi fonksiyonu saat ve dakikayı yazsın; dakika hep iki basamak olsun.",
        ipuclari: [
          'dakika < 10 ise önüne "0" koy.',
          "Parametre sayısı farklı olduğu için derleyici karıştırmaz.",
        ],
      },
      {
        ad: "Boş değeri göster",
        gorev: "Mesafe 0 ise “yok” yaz.",
        ipuclari: ["Bu kural mesafeye aittir; double alan fonksiyona koy."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <string>

std::string yazi(int deger) { return std::to_string(deger); }
// double ve iki int alan yazi fonksiyonlarını ekle

int main() {
    int adim = 0;
    double km = 0;
    int saat = 0;
    int dakika = 0;
    std::cin >> adim >> km >> saat >> dakika;
    std::cout << "Adım: " << yazi(adim) << '\n';
}`),
    hatalar: [
      {
        hata: "Koşu 5 diye yazılıyor",
        neden:
          "double alan fonksiyon yok; değer int'e çevrilip kesiri atılmış. Derleyici uyarı verir, uyarıyı oku.",
      },
      {
        hata: "“call to 'yazi' is ambiguous”",
        neden:
          "Verdiğin tür iki fonksiyona da aynı uzaklıkta, ör. long. Hangisini istediğini türü çevirerek belirt.",
      },
      {
        hata: "Yalnız dönüş türü farklı iki fonksiyon yazmak",
        neden:
          "Derleyici fonksiyonu verilen parametrelere göre seçer. Dönüş türü ayırt etmeye yetmez ve derleme hatası olur.",
      },
    ],
    sinirlar: ["Mesafe 0", "Tek basamaklı dakika", "0 saat 0 dakika uyku"],
    cozum: kod(String.raw`
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>

std::string yazi(int deger) { return std::to_string(deger); }

std::string yazi(double deger, const std::string& birim = "km") {
    if (deger == 0) return "yok";
    std::ostringstream s;
    s << std::fixed << std::setprecision(1) << deger << ' ' << birim;
    return s.str();
}

std::string yazi(int saat, int dakika) {
    const std::string sifir = dakika < 10 ? "0" : "";
    return yazi(saat) + " sa " + sifir + yazi(dakika) + " dk";
}

int main() {
    int adim = 0;
    double km = 0;
    int saat = 0;
    int dakika = 0;
    std::cin >> adim >> km >> saat >> dakika;
    std::cout << "Adım: " << yazi(adim) << '\n'
              << "Koşu: " << yazi(km) << '\n'
              << "Uyku: " << yazi(saat, dakika) << '\n';
}`),
    alternatif: {
      ad: "Her ölçüye kendi türünü vermek",
      kod: kod(String.raw`
#include <iomanip>
#include <iostream>

struct Mesafe { double km; };
struct Sure { int saat; int dakika; };

std::ostream& operator<<(std::ostream& o, const Mesafe& m) {
    if (m.km == 0) return o << "yok";
    return o << std::fixed << std::setprecision(1) << m.km << " km";
}

std::ostream& operator<<(std::ostream& o, const Sure& s) {
    return o << s.saat << " sa " << std::setw(2) << std::setfill('0')
             << s.dakika << " dk";
}

int main() {
    int adim = 0;
    Mesafe kosu{};
    Sure uyku{};
    std::cin >> adim >> kosu.km >> uyku.saat >> uyku.dakika;
    std::cout << "Adım: " << adim << "\nKoşu: " << kosu << "\nUyku: " << uyku
              << '\n';
}`),
      fark: "Mesafe ile süre ayrı türler olduğu için yanlış fonksiyonun seçilmesi olanaksızlaşır. Ölçü türleri çoğalan programda buna geç; üç satırlık özette aşırı yükleme yeterlidir. << işlecini yüklemeyi C14'te öğrenirsin.",
    },
    oz: [
      "yazi(5) ile yazi(5.0) çağrılarının farklı fonksiyona gittiğini gördüm.",
      "Tek basamaklı dakikayı denedim.",
      "Varsayılan argümanın neden en sağda durması gerektiğini söyleyebiliyorum.",
    ],
  },
];
