/** C++ uygulamalı çalışmaları, on üçüncü bölüm (0.9.5): derleyici uyarılarını izlemek ve eşitlikli oylama. */
import { kod, type Uygulama } from "./tip.ts";

export const CPP_13: Uygulama[] = [
  {
    id: "cpp.uygulama.hiz-raporu",
    ad: "Derleyicinin uyardığı hız raporu",
    sure: "25–35 dakika",
    senaryo:
      "Bir bisiklet kulübü, turdaki hız ölçümlerinden ortalamayı ve ortalamanın üstünde geçen ölçüm sayısını istiyor. Program derleniyor ama derleyici iki uyarı veriyor. Rapor da yanlış: ortalama hep tam sayı çıkıyor. Uyarıları susturmadan, nedenlerini düzelteceksin.",
    hedefler: [
      "Uyarı iletisinden satırı ve nedeni bulmak",
      "Ortalamayı ondalıklı hesaplamak",
      "Hiç ölçüm yokken sıfıra bölmemek",
    ],
    dersler: [
      ["cpp.c03-tur-donusumleri", "Tür dönüşümleri"],
      ["cpp.c08-derleyici-iletileri", "Derleyici iletilerini okuma"],
      ["cpp.c16-vector", "vector"],
    ],
    ornekler: [
      {
        ad: "Dört ölçüm",
        giris: "4 18 25 22 20",
        cikis: "Ortalama: 21.2\nÜstünde: 2",
      },
      {
        ad: "Ölçüm yok",
        giris: "0",
        cikis: "Ölçüm yok",
      },
    ],
    adimlar: [
      {
        ad: "İletileri sırala",
        gorev:
          "Kodu uyarılar açıkken derle. Her uyarı için satırı ve kendi cümlenle nedenini yaz.",
        ipuclari: [
          "Kullanılmayan değişken ile işaretli ve işaretsiz sayının karşılaştırılması birer uyarı doğurur.",
          "İlk iletiden başla; düzelttikten sonra yeniden derle.",
        ],
      },
      {
        ad: "Hesabı düzelt",
        gorev:
          "Ortalamayı ondalıklı böl. Derleyici bu hatayı söylemez; örnekteki sonuçla karşılaştırınca görürsün.",
        ipuclari: [
          "İki int bölünürse kesir atılır; sonuç double değişkene konsa da geri gelmez.",
          "static_cast<double>(toplam) / v.size()",
        ],
      },
      {
        ad: "Boş turu karşıla",
        gorev: "Ölçüm sayısı 0 ise “Ölçüm yok” yaz ve bitir.",
        ipuclari: ["v.empty()"],
      },
    ],
    baslangic: kod(String.raw`
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> v(n);
    for (int& x : v) std::cin >> x;

    int toplam = 0;
    int enBuyuk = 0;                          // uyarı: kullanılmıyor
    for (int i = 0; i < v.size(); ++i) {      // uyarı: işaretli ve işaretsiz
        toplam += v[i];
    }
    const double ortalama = n == 0 ? 0 : toplam / n;

    int ustunde = 0;
    for (int x : v) {
        if (x > ortalama) ++ustunde;
    }
    std::cout << std::fixed << std::setprecision(1)
              << "Ortalama: " << ortalama << "\nÜstünde: " << ustunde << '\n';
}`),
    hatalar: [
      {
        hata: "Uyarıyı kapatmak",
        neden:
          "İleti kaybolur, neden kalır. Uyarı çoğu kez henüz görmediğin bir hatanın yerini söyler.",
      },
      {
        hata: "static_cast<double>(toplam / n) yazmak",
        neden:
          "Bölme çevirmeden önce tamsayılarla yapılır ve kesir atılmıştır. Çevrilecek olan, bölünen sayıdır.",
      },
      {
        hata: "Ortalamayı yuvarlayıp sonra karşılaştırmak",
        neden:
          "21.25 yerine 21.2 ya da 21 kullanılırsa sınırdaki ölçüm yanlış tarafa geçer. Yuvarlama yalnız yazarken yapılır.",
      },
    ],
    sinirlar: ["Hiç ölçüm yok", "Bütün ölçümler eşit", "Tek ölçüm"],
    cozum: kod(String.raw`
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> v(n);
    for (int& x : v) std::cin >> x;
    if (v.empty()) {
        std::cout << "Ölçüm yok\n";
        return 0;
    }

    int toplam = 0;
    for (int x : v) toplam += x;
    const double ortalama = static_cast<double>(toplam) / n;

    int ustunde = 0;
    for (int x : v) {
        if (x > ortalama) ++ustunde;
    }
    std::cout << std::fixed << std::setprecision(1)
              << "Ortalama: " << ortalama << "\nÜstünde: " << ustunde << '\n';
}`),
    alternatif: {
      ad: "Standart algoritmalarla",
      kod: kod(String.raw`
#include <algorithm>
#include <iomanip>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> v(n);
    for (int& x : v) std::cin >> x;
    if (v.empty()) {
        std::cout << "Ölçüm yok\n";
        return 0;
    }
    const double ortalama = std::accumulate(v.begin(), v.end(), 0.0) / n;
    const auto ustunde = std::count_if(
        v.begin(), v.end(), [ortalama](int x) { return x > ortalama; });
    std::cout << std::fixed << std::setprecision(1)
              << "Ortalama: " << ortalama << "\nÜstünde: " << ustunde << '\n';
}`),
      fark: "Döngü yazılmadığı için sıra numarasıyla ilgili uyarılar hiç doğmaz. accumulate toplamın türünü başlangıç değerinden alır: 0.0 yerine 0 yazılırsa toplama yine int ile yapılır.",
    },
    oz: [
      "Programı uyarılar açıkken derledim ve hiç uyarı kalmadı.",
      "Kesrin neden kaybolduğunu ve derleyicinin bunu neden söylemediğini anlatabiliyorum.",
      "Bütün ölçümler eşitken üstünde kalanın 0 olduğunu denedim.",
    ],
  },
  {
    id: "cpp.uygulama.sinif-baskani",
    ad: "Sınıf başkanı seçiminde eşitlik",
    sure: "30–40 dakika",
    senaryo:
      "Oylar tek tek okunuyor ve en çok oy alan ad başkan ilan ediliyor. Geçen yıl iki aday eşit oy aldı, program yalnız birini yazdı ve itiraz geldi. Eşitlikte bütün adları göstereceksin; kazanan oyların yarısını geçmiyorsa ikinci tur gerektiğini de söyleyeceksin.",
    hedefler: [
      "Adları oylarıyla birlikte map içinde saymak",
      "En yüksek değeri birden çok adın paylaşabileceğini düşünmek",
      "Yarıdan fazla koşulunu bölme yapmadan yazmak",
    ],
    dersler: [
      [
        "cpp.c04-karsilastirma-mantiksal",
        "Karşılaştırma ve mantıksal operatörler",
      ],
      ["cpp.c06-string-temel", "string ile metin"],
      ["cpp.c16-map", "map ve unordered_map"],
      ["cpp.c20-structured-binding", "Yapısal bağlama (structured bindings)"],
    ],
    ornekler: [
      {
        ad: "Açık kazanan",
        giris: "5 Ada Can Ada Ada Can",
        cikis: "En çok oy: 3\nÖnde: Ada\nSonuç: Ada seçildi",
      },
      {
        ad: "Eşitlik",
        giris: "4 Can Ada Can Ada",
        cikis: "En çok oy: 2\nÖnde: Ada Can\nSonuç: ikinci tur",
      },
    ],
    adimlar: [
      {
        ad: "Oyları say",
        gorev: "Her adı map'te anahtar yap ve gördükçe değerini artır.",
        ipuclari: ["++oy[ad]; ilk kez görülen adı 0 ile başlatır."],
      },
      {
        ad: "En yükseği bul",
        gorev:
          "Önce yalnız en yüksek oy sayısını bul; adları ikinci bir gezintide topla.",
        ipuclari: [
          "for (const auto& [ad, sayi] : oy)",
          "map adları alfabetik gezer; sıralama gerekmez.",
        ],
      },
      {
        ad: "Sonucu söyle",
        gorev:
          "Kazananın oyu toplamın yarısından fazlaysa adı, değilse “ikinci tur” yaz.",
        ipuclari: ["enCok * 2 > n", "Yarıdan fazlaysa eşitlik zaten olamaz."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <map>
#include <string>

int main() {
    int n = 0;
    std::cin >> n;
    std::map<std::string, int> oy;
    std::string kazanan;
    for (int i = 0; i < n; ++i) {
        std::string ad;
        std::cin >> ad;
        if (++oy[ad] > oy[kazanan]) kazanan = ad;  // eşitliği göstermiyor
    }
    std::cout << "Sonuç: " << kazanan << " seçildi\n";
}`),
    hatalar: [
      {
        hata: "enCok >= n / 2 yazmak",
        neden:
          "n = 5 iken n / 2 sonucu 2'dir ve 5 oyun 2'si yeterli sayılır. Tam yarısı da yarıdan fazla değildir. enCok * 2 > n yazınca kesir hiç oluşmaz.",
      },
      {
        hata: "Olmayan adı oy[ad] ile sormak",
        neden:
          "Köşeli ayraç, bulamadığı anahtarı 0 değeriyle ekler. Başlangıç kodunda boş ad da böylece aday olur.",
      },
      {
        hata: "Eşitlikte ilk okunan adı seçmek",
        neden:
          "Sonuç oyların okunma sırasına bağlı kalır. Aynı oylar başka sırayla okunsa başka biri kazanırdı.",
      },
    ],
    sinirlar: [
      "Hiç oy yok",
      "Tek oy",
      "En çok oyu alan var ama yarıyı geçmiyor",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <map>
#include <string>

int main() {
    int n = 0;
    std::cin >> n;
    std::map<std::string, int> oy;
    for (int i = 0; i < n; ++i) {
        std::string ad;
        std::cin >> ad;
        ++oy[ad];
    }
    if (oy.empty()) {
        std::cout << "Oy yok\n";
        return 0;
    }

    int enCok = 0;
    for (const auto& [ad, sayi] : oy) {
        if (sayi > enCok) enCok = sayi;
    }
    std::cout << "En çok oy: " << enCok << "\nÖnde:";
    std::string ilk;
    for (const auto& [ad, sayi] : oy) {
        if (sayi != enCok) continue;
        if (ilk.empty()) ilk = ad;
        std::cout << ' ' << ad;
    }
    std::cout << "\nSonuç: "
              << (enCok * 2 > n ? ilk + " seçildi" : "ikinci tur") << '\n';
}`),
    alternatif: {
      ad: "Oy sayısından adlara giden ikinci tablo",
      kod: kod(String.raw`
#include <iostream>
#include <map>
#include <set>
#include <string>

int main() {
    int n = 0;
    std::cin >> n;
    std::map<std::string, int> oy;
    for (int i = 0; i < n; ++i) {
        std::string ad;
        std::cin >> ad;
        ++oy[ad];
    }
    if (oy.empty()) {
        std::cout << "Oy yok\n";
        return 0;
    }
    std::map<int, std::set<std::string>> adlar;
    for (const auto& [ad, sayi] : oy) adlar[sayi].insert(ad);

    const auto& [enCok, onde] = *adlar.rbegin();
    std::cout << "En çok oy: " << enCok << "\nÖnde:";
    for (const auto& ad : onde) std::cout << ' ' << ad;
    std::cout << "\nSonuç: "
              << (enCok * 2 > n ? *onde.begin() + " seçildi" : "ikinci tur")
              << '\n';
}`),
      fark: "Adlar oy sayısına göre gruplanır; map sıralı olduğu için en yüksek sayı sondadır. İkinciyi ve üçüncüyü de yazmak gerekirse aynı tablodan okunur. Yalnız birinciler gerekiyorsa ikinci tabloyu kurmak fazladan iştir.",
    },
    oz: [
      "Aynı oyları başka sırayla girip sonucun değişmediğini gördüm.",
      "En çok oyu alanın neden seçilmiş sayılmayabileceğini açıklayabiliyorum.",
      "oy[ad] yazımının tabloya yeni anahtar ekleyebildiğini biliyorum.",
    ],
  },
];
