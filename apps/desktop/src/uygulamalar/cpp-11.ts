/** C++ uygulamalı çalışmaları, on birinci bölüm (0.9.5): doğru algoritmayı seçme, kuyrukla en kısa yol ve kalıcı hata sayımı. */
import { kod, type Uygulama } from "./tip.ts";

export const CPP_11: Uygulama[] = [
  {
    id: "cpp.uygulama.toplanti-odasi",
    ad: "Tek odaya en çok toplantı",
    sure: "35–50 dakika",
    senaryo:
      "Bir ofiste tek toplantı odası var ve istekler çakışıyor. Hangi istekleri kabul edersen en çok toplantı yapılır? Akla gelen ilk kural her zaman doğru sonuç vermez; önce kuralını küçük örneklerle sına, sonra kodla.",
    hedefler: [
      "Birkaç aday kuraldan doğru olanı karşı örnekle seçmek",
      "Yapıları bir alanına göre sıralamak",
      "Çakışmayı tek değerle izlemek",
    ],
    dersler: [
      ["cpp.c11-struct", "struct"],
      ["cpp.c17-algoritmalar", "Hazır algoritmalar"],
      ["cpp.c17-lambda", "Lambda"],
    ],
    ornekler: [
      {
        ad: "Uzun toplantı araya girer",
        giris: "3 9 17 9 10 10 11",
        cikis: "9-10\n10-11\nToplam 2",
      },
      {
        ad: "Kısa olan iki uzunu böler",
        giris: "3 9 12 11 13 12 15",
        cikis: "9-12\n12-15\nToplam 2",
      },
    ],
    adimlar: [
      {
        ad: "Kuralını sına",
        gorev:
          "Üç aday kural var: önce başlayan, en kısa süren, önce biten. İki örneği her kuralla elle çöz.",
        ipuclari: [
          "Önce başlayanı seçmek ilk örnekte tek toplantı bırakır.",
          "En kısayı seçmek ikinci örnekte 11-13'ü alır ve öteki ikisini engeller.",
        ],
      },
      {
        ad: "İstekleri oku",
        gorev: "Başlangıç ve bitişi bir struct içinde tutup vector'e ekle.",
        ipuclari: ["İlk sayı istek adedidir."],
      },
      {
        ad: "Sırala",
        gorev: "İstekleri bitiş saatine göre küçükten büyüğe sırala.",
        ipuclari: [
          "std::sort'a iki isteği karşılaştıran bir lambda ver.",
          "Karşılaştırmada < kullan; <= sıralama kuralını bozar.",
        ],
      },
      {
        ad: "Seç",
        gorev:
          "Oda boşaldıktan sonra başlayan her isteği kabul et ve odanın yeni boşalma saatini sakla.",
        ipuclari: [
          "Bir toplantı 10'da biterse öteki 10'da başlayabilir: koşul >= olmalı.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <vector>

struct Istek {
    int bas;
    int bit;
};

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<Istek> l;
    for (int i = 0; i < n; ++i) {
        Istek x{};
        std::cin >> x.bas >> x.bit;
        l.push_back(x);
    }
    // sırala, sonra oda boşken başlayanları seç
}`),
    hatalar: [
      {
        hata: "Başlangıca göre sıralamak",
        neden:
          "Erken başlayan ama bütün gün süren istek odayı kapatır; kalanlara yer kalmaz.",
      },
      {
        hata: "Bitişik toplantıları çakışıyor saymak",
        neden:
          "x.bas > bos yazılmış. Biri biterken öteki başlayabilir; eşitlik kabul edilmeli.",
      },
      {
        hata: "Karşılaştırmada <= kullanmak",
        neden:
          "std::sort eşit iki öğe için false bekler. <= tanımsız davranışa yol açabilir.",
      },
    ],
    sinirlar: [
      "Hiç istek yoksa toplam 0'dır.",
      "Aynı saatte biten istekler",
      "Kural toplantı sayısını en çok yapar; odanın dolu kaldığı süreyi değil.",
    ],
    cozum: kod(String.raw`
#include <algorithm>
#include <iostream>
#include <vector>

struct Istek {
    int bas;
    int bit;
};

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<Istek> l;
    for (int i = 0; i < n; ++i) {
        Istek x{};
        std::cin >> x.bas >> x.bit;
        l.push_back(x);
    }
    std::sort(l.begin(), l.end(),
              [](const Istek& a, const Istek& b) { return a.bit < b.bit; });
    int bos = 0;
    int toplam = 0;
    for (const Istek& x : l) {
        if (x.bas < bos) continue;
        std::cout << x.bas << '-' << x.bit << '\n';
        bos = x.bit;
        ++toplam;
    }
    std::cout << "Toplam " << toplam << '\n';
}`),
    alternatif: {
      ad: "Sıralamadan en erken biteni aramak",
      kod: kod(String.raw`
#include <iostream>
#include <vector>

struct Istek {
    int bas;
    int bit;
};

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<Istek> l(n);
    for (Istek& x : l) std::cin >> x.bas >> x.bit;
    int bos = 0;
    int toplam = 0;
    while (true) {
        const Istek* sec = nullptr;
        for (const Istek& x : l)
            if (x.bas >= bos && (!sec || x.bit < sec->bit)) sec = &x;
        if (!sec) break;
        std::cout << sec->bas << '-' << sec->bit << '\n';
        bos = sec->bit;
        ++toplam;
    }
    std::cout << "Toplam " << toplam << '\n';
}`),
      fark: "Kural aynıdır, liste sırası bozulmaz. Her seçim için bütün liste yeniden gezilir; binlerce istekte sıralamalı çözüm çok daha hızlıdır. Başlangıcı bitişine eşit olan istek burada sonsuz döngü yapar, böyle istek gelmemelidir.",
    },
    oz: [
      "Yanlış iki kuralı çürüten birer örnek gösterebiliyorum.",
      "Bitişik iki toplantının birlikte kabul edildiğini denedim.",
      "Amaç odanın en uzun süre dolu kalması olsaydı kuralın yetmeyeceğini biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.metro",
    ad: "Metroda en az durakla gitmek",
    sure: "40–60 dakika",
    senaryo:
      "Metro duraklarının birbirine bağlı olduğu çiftler veriliyor. Bir duraktan ötekine en az kaç durak ilerleyerek gidilir? Yol yoksa bunu söyle. Duraklar numaralıdır ve hatlar iki yönlü çalışır.",
    hedefler: [
      "Bağlantıları komşu listesi olarak saklamak",
      "Kuyrukla dalga dalga ilerlemek",
      "Aynı yeri ikinci kez gezmemek",
    ],
    dersler: [
      ["cpp.c16-vector", "vector"],
      ["cpp.c21-yigin-kuyruk", "Yığın ve kuyruk"],
      ["cpp.c05-while-dowhile", "while ve do-while"],
    ],
    ornekler: [
      {
        ad: "İki yoldan kısa olan",
        giris: "6 6 1 2 2 3 3 4 1 5 5 4 4 6 1 6",
        cikis: "3 durak",
      },
      {
        ad: "Bağlantı yok",
        giris: "4 2 1 2 3 4 1 4",
        cikis: "Yol yok",
      },
    ],
    adimlar: [
      {
        ad: "Girdiyi çöz",
        gorev:
          "İlk iki sayı durak ve bağlantı adedidir. Sonra bağlantı çiftleri, en sonda başlangıç ve varış gelir.",
        ipuclari: ["İlk örnekte 6 durak, 6 bağlantı var; 1'den 6'ya gidilir."],
      },
      {
        ad: "Komşuları yaz",
        gorev: "Her durak için bağlı olduğu durakların listesini tut.",
        ipuclari: [
          "vector içinde vector kullan; numaralar 1'den başladığı için bir fazla yer ayır.",
          "Hat iki yönlüdür: a'ya b'yi, b'ye a'yı ekle.",
        ],
      },
      {
        ad: "Dalga dalga gez",
        gorev:
          "Başlangıcı kuyruğa koy. Kuyruktan çıkan durağın görülmemiş komşularına bir fazla uzaklık ver ve onları kuyruğa ekle.",
        ipuclari: [
          "Uzaklıkları -1 ile başlat; -1 henüz görülmedi demektir.",
          "Kuyruk önce yakın durakları verir, bu yüzden ilk bulunan uzaklık en kısadır.",
        ],
      },
      {
        ad: "Sonucu yaz",
        gorev: "Varışın uzaklığı hâlâ -1 ise yol olmadığını yaz.",
        ipuclari: ["Başlangıç ile varış aynıysa yanıt 0 duraktır."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <queue>
#include <vector>

int main() {
    int durak = 0, bag = 0;
    std::cin >> durak >> bag;
    std::vector<std::vector<int>> komsu(durak + 1);
    // bağlantıları iki yönlü ekle
    int bas = 0, var = 0;
    std::cin >> bas >> var;
    std::vector<int> uzak(durak + 1, -1);
    std::queue<int> sira;
    // başlangıçtan dalga dalga ilerle
}`),
    hatalar: [
      {
        hata: "Program hiç bitmiyor",
        neden:
          "Görülen duraklar yeniden kuyruğa giriyor; iki komşu durmadan birbirini ekler. Yalnız uzaklığı -1 olanı ekle.",
      },
      {
        hata: "Kuyruk yerine yığın kullanmak",
        neden:
          "Yığın son ekleneni önce verir. Bir yol bulunur ama en kısa olduğu güvenceye alınmaz.",
      },
      {
        hata: "Bağlantıyı tek yönlü eklemek",
        neden:
          "Geri yönde gidilen yollar kaybolur ve yanlışlıkla “Yol yok” çıkar.",
      },
    ],
    sinirlar: [
      "Başlangıç ile varış aynı durak",
      "Birbirinden kopuk iki hat",
      "Bütün duraklar arası süre eşit sayılır; süreler farklıysa bu yöntem yetmez.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <queue>
#include <vector>

int main() {
    int durak = 0, bag = 0;
    std::cin >> durak >> bag;
    std::vector<std::vector<int>> komsu(durak + 1);
    for (int i = 0; i < bag; ++i) {
        int a = 0, b = 0;
        std::cin >> a >> b;
        komsu[a].push_back(b);
        komsu[b].push_back(a);
    }
    int bas = 0, var = 0;
    std::cin >> bas >> var;
    std::vector<int> uzak(durak + 1, -1);
    std::queue<int> sira;
    uzak[bas] = 0;
    sira.push(bas);
    while (!sira.empty()) {
        const int d = sira.front();
        sira.pop();
        for (int k : komsu[d]) {
            if (uzak[k] != -1) continue;
            uzak[k] = uzak[d] + 1;
            sira.push(k);
        }
    }
    if (uzak[var] == -1) std::cout << "Yol yok\n";
    else std::cout << uzak[var] << " durak\n";
}`),
    alternatif: {
      ad: "Kuyruk yerine iki liste",
      kod: kod(String.raw`
#include <iostream>
#include <vector>

int main() {
    int durak = 0, bag = 0;
    std::cin >> durak >> bag;
    std::vector<std::vector<int>> komsu(durak + 1);
    for (int i = 0; i < bag; ++i) {
        int a = 0, b = 0;
        std::cin >> a >> b;
        komsu[a].push_back(b);
        komsu[b].push_back(a);
    }
    int bas = 0, var = 0;
    std::cin >> bas >> var;
    std::vector<bool> goruldu(durak + 1, false);
    std::vector<int> dalga{bas};
    goruldu[bas] = true;
    for (int adim = 0; !dalga.empty(); ++adim) {
        std::vector<int> sonraki;
        for (int d : dalga) {
            if (d == var) {
                std::cout << adim << " durak\n";
                return 0;
            }
            for (int k : komsu[d])
                if (!goruldu[k]) {
                    goruldu[k] = true;
                    sonraki.push_back(k);
                }
        }
        dalga = sonraki;
    }
    std::cout << "Yol yok\n";
}`),
      fark: "Her dalga ayrı listededir; adım sayısı uzaklık yerine geçer ve varışa gelince arama erken biter. Bütün durakların uzaklığı gerekiyorsa kuyruklu çözüm daha uygundur.",
    },
    oz: [
      "İlk örnekte iki yolu da kâğıtta gösterebiliyorum.",
      "Kopuk iki hatta programın bittiğini denedim.",
      "Kuyruğun neden en kısa yolu verdiğini söyleyebiliyorum.",
    ],
  },
];
