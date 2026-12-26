/** C++ uygulamalı çalışmaları, ikinci bölüm (0.9.4). Çözümler gerçek derleyicide yürütülerek sınanır. */
import { kod, type Uygulama } from "./tip.ts";

export const CPP_2: Uygulama[] = [
  {
    id: "cpp.uygulama.harf-notu",
    ad: "Harf notu hesaplama",
    sure: "20–30 dakika",
    senaryo:
      "Bir bölüm, vizenin %40’ını ve finalin %60’ını alarak dönem notunu hesaplıyor. Finali 45’in altında olan öğrenci, ortalaması ne olursa olsun FF alıyor. Öğrencinin notunu harfe çeviren küçük programı yazacaksın.",
    hedefler: [
      "Ağırlıklı ortalamayı kesir kaybetmeden hesaplamak",
      "Aralıkları doğru sırayla denetlemek",
      "Hesabı ayrı bir fonksiyona taşımak",
    ],
    dersler: [
      ["cpp.c04-if-else", "if ve else"],
      ["cpp.c03-aritmetik", "Aritmetik"],
      ["cpp.c07-parametre-donus", "Parametre ve dönüş değeri"],
    ],
    ornekler: [
      { ad: "Yüksek not", giris: "80 90", cikis: "Dönem notu: 86.0\nHarf: BA" },
      {
        ad: "Ortalama iyi, final düşük",
        giris: "100 40",
        cikis: "Dönem notu: 64.0\nHarf: FF",
      },
    ],
    adimlar: [
      {
        ad: "Dönem notunu bul",
        gorev:
          "Vize ve finali tam sayı olarak oku, ağırlıklı ortalamayı tek ondalıkla yaz.",
        ipuclari: [
          "0.4 ile çarpınca sonuç double olur.",
          "Tek ondalık için std::fixed ve std::setprecision(1) gerekir.",
        ],
      },
      {
        ad: "Harfi seç",
        gorev:
          "90 ve üzeri AA, 80 ve üzeri BA, 70 ve üzeri BB, 60 ve üzeri CC, 50 ve üzeri DD, altı FF olsun.",
        ipuclari: [
          "En yüksek sınırdan başla; ilk uyan koşulda dur.",
          "Her koşulda alt sınırı yazman yeter. Üst sınırı önceki koşul elemiştir.",
        ],
      },
      {
        ad: "Final kuralını ekle",
        gorev: "Final 45’in altındaysa harf her zaman FF olsun.",
        ipuclari: ["Bu denetim, harf aralıklarından önce yapılmalı."],
      },
    ],
    baslangic: kod(String.raw`
#include <iomanip>
#include <iostream>
#include <string>

std::string harf(double notu, int final) {
    // Önce final kuralı, sonra aralıklar
    return "?";
}

int main() {
    int vize, final;
    std::cin >> vize >> final;
    // Dönem notunu hesapla ve yaz
}`),
    hatalar: [
      {
        hata: "Koşulları 50’den başlatmak",
        neden: "95 de 50’den büyüktür. İlk koşul uyar ve öğrenci DD alır.",
      },
      {
        hata: "Oranı 40 / 100 diye yazmak",
        neden:
          "İki taraf da tam sayı olduğu için sonuç 0 olur; vize hiç sayılmaz.",
      },
      {
        hata: "Final kuralını sona koymak",
        neden: "Fonksiyon daha önce return yaptığı için kural hiç çalışmaz.",
      },
    ],
    sinirlar: [
      "Final tam 45 ise kural uygulanmaz.",
      "Dönem notu tam 50.0 ise harf DD’dir.",
    ],
    cozum: kod(String.raw`
#include <iomanip>
#include <iostream>
#include <string>

std::string harf(double notu, int final) {
    if (final < 45) return "FF";
    if (notu >= 90) return "AA";
    if (notu >= 80) return "BA";
    if (notu >= 70) return "BB";
    if (notu >= 60) return "CC";
    if (notu >= 50) return "DD";
    return "FF";
}

int main() {
    int vize, final;
    std::cin >> vize >> final;
    double notu = (vize * 4 + final * 6) / 10.0;
    std::cout << std::fixed << std::setprecision(1);
    std::cout << "Dönem notu: " << notu << "\n";
    std::cout << "Harf: " << harf(notu, final) << "\n";
}`),
    alternatif: {
      ad: "Aralıkları tabloda tutmak",
      kod: kod(String.raw`
#include <iomanip>
#include <iostream>
#include <string>

struct Aralik {
    double alt;
    const char* harf;
};
const Aralik TABLO[] = {{90, "AA"}, {80, "BA"}, {70, "BB"}, {60, "CC"}, {50, "DD"}};

std::string harf(double notu, int final) {
    if (final >= 45)
        for (const Aralik& a : TABLO)
            if (notu >= a.alt) return a.harf;
    return "FF";
}

int main() {
    int vize, final;
    std::cin >> vize >> final;
    double notu = (vize * 4 + final * 6) / 10.0;
    std::cout << std::fixed << std::setprecision(1);
    std::cout << "Dönem notu: " << notu << "\nHarf: " << harf(notu, final) << "\n";
}`),
      fark: "Sınırlar değişince yalnız tablo değişir, koşullara dokunulmaz. Az sayıda aralıkta if zinciri daha kolay okunur.",
    },
    oz: [
      "Koşulların sırasının neden önemli olduğunu açıklayabiliyorum.",
      "vize * 0.4 ile vize * 40 / 100 yazımlarının farkını biliyorum.",
      "Yeni bir harf aralığını nereye ekleyeceğimi biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.ogrenci-siralama",
    ad: "Öğrenci başarı sıralaması",
    sure: "30–40 dakika",
    senaryo:
      "Bir kurs, öğrencileri puanlarına göre sıralayıp ilk üçe ödül verecek. Aynı puanı alanlar aynı sırayı paylaşır ve kendi aralarında ada göre dizilir. Üçüncü sırada eşitlik varsa hepsi ödül alır.",
    hedefler: [
      "Ad ile puanı tek bir yapıda tutmak",
      "std::sort için iki ölçütlü karşılaştırma yazmak",
      "Eşit puanlara aynı sırayı vermek",
    ],
    dersler: [
      ["cpp.c11-struct", "struct"],
      ["cpp.c17-algoritmalar", "Hazır algoritmalar"],
      ["cpp.c17-lambda", "Lambda"],
    ],
    ornekler: [
      {
        ad: "İkincilikte eşitlik",
        giris: "5\nCan 80\nAda 95\nEce 80\nMert 60\nDeniz 70",
        cikis: "1. Ada 95\n2. Can 80\n2. Ece 80",
      },
      {
        ad: "Üçüncülükte eşitlik",
        giris: "4\nZeki 50\nAli 90\nBora 50\nCem 70",
        cikis: "1. Ali 90\n2. Cem 70\n3. Bora 50\n3. Zeki 50",
      },
    ],
    adimlar: [
      {
        ad: "Kayıtları oku",
        gorev: "Önce öğrenci sayısını, sonra her satırda ad ve puanı oku.",
        ipuclari: ["std::string ad; int puan; içeren bir struct tanımla."],
      },
      {
        ad: "Sırala",
        gorev:
          "Puanı yüksek olan önce gelsin; puanlar eşitse ad küçük olan önce gelsin.",
        ipuclari: [
          "Karşılaştırma fonksiyonu “a, b’den önce mi gelsin?” sorusuna yanıt verir.",
          "Puanlar farklıysa puana, değilse ada göre dön.",
        ],
      },
      {
        ad: "Sırayı yaz",
        gorev:
          "Öğrencinin sırası, ondan yüksek puanlı kişi sayısının bir fazlasıdır. Sırası 3’ü aşınca dur.",
        ipuclari: [
          "Puan bir öncekiyle aynıysa sıra değişmez.",
          "Puan değiştiyse yeni sıra i + 1’dir.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Ogrenci {
    std::string ad;
    int puan;
};

int main() {
    int n;
    std::cin >> n;
    std::vector<Ogrenci> liste(n);
    // 1) Oku  2) Sırala  3) İlk üç sırayı yaz
}`),
    hatalar: [
      {
        hata: "Karşılaştırmada >= kullanmak",
        neden:
          "Eşit iki öğrenci için “ikisi de önce” denmiş olur. std::sort böyle bir ölçütle tanımsız davranır.",
      },
      {
        hata: "İlk üç satırı yazıp durmak",
        neden: "Üçüncülükte eşitlik varsa bir öğrencinin hakkı yenir.",
      },
      {
        hata: "Eşitlikten sonraki sırayı bir artırmak",
        neden: "İki kişi ikinciyse sonraki kişi üçüncü değil, dördüncüdür.",
      },
    ],
    sinirlar: [
      "Üçten az öğrenci olabilir.",
      "Herkes aynı puanı almış olabilir.",
    ],
    cozum: kod(String.raw`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Ogrenci {
    std::string ad;
    int puan;
};

int main() {
    int n;
    std::cin >> n;
    std::vector<Ogrenci> liste(n);
    for (Ogrenci& o : liste) std::cin >> o.ad >> o.puan;
    std::sort(liste.begin(), liste.end(), [](const Ogrenci& a, const Ogrenci& b) {
        if (a.puan != b.puan) return a.puan > b.puan;
        return a.ad < b.ad;
    });
    int sira = 0;
    for (int i = 0; i < n; i++) {
        if (i == 0 || liste[i].puan != liste[i - 1].puan) sira = i + 1;
        if (sira > 3) break;
        std::cout << sira << ". " << liste[i].ad << " " << liste[i].puan << "\n";
    }
}`),
    alternatif: {
      ad: "Sırayı saymak",
      kod: kod(String.raw`
#include <algorithm>
#include <iostream>
#include <string>
#include <tuple>
#include <vector>

struct Ogrenci {
    std::string ad;
    int puan;
};

int main() {
    int n;
    std::cin >> n;
    std::vector<Ogrenci> liste(n);
    for (Ogrenci& o : liste) std::cin >> o.ad >> o.puan;
    std::sort(liste.begin(), liste.end(), [](const Ogrenci& a, const Ogrenci& b) {
        return std::tie(b.puan, a.ad) < std::tie(a.puan, b.ad);
    });
    for (const Ogrenci& o : liste) {
        auto sira = 1 + std::count_if(liste.begin(), liste.end(),
                                      [&](const Ogrenci& x) { return x.puan > o.puan; });
        if (sira <= 3) std::cout << sira << ". " << o.ad << " " << o.puan << "\n";
    }
}`),
      fark: "Sıranın tanımı koda doğrudan yazılmış olur. Her öğrenci için liste yeniden gezildiğinden çok büyük listelerde yavaş kalır.",
    },
    oz: [
      "Karşılaştırma fonksiyonunun ne zaman true döndürdüğünü söyleyebiliyorum.",
      "Eşitlikten sonraki sıranın neden atladığını açıklayabiliyorum.",
      "Puanı düşük olanı öne almak için neyi değiştireceğimi biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.kutuphane",
    ad: "Kütüphane ödünç takibi",
    sure: "40–50 dakika",
    senaryo:
      "Mahalle kitaplığı hangi kitabın kimde olduğunu takip etmek istiyor. Programa komutlar gelir: ver, al ve listele. Zaten verilmiş kitap ikinci kez verilemez; rafta duran kitap geri alınamaz.",
    hedefler: [
      "Kitap ile üyeyi map’te eşlemek",
      "Metin komutlarını ayırt etmek",
      "Geçersiz işlemi veriyi bozmadan reddetmek",
    ],
    dersler: [
      ["cpp.c16-map", "map"],
      ["cpp.c05-while-dowhile", "while"],
      ["cpp.c06-string-temel", "string"],
      ["cpp.c20-structured-binding", "Yapısal bağlama (structured bindings)"],
    ],
    ornekler: [
      {
        ad: "Bir çakışma",
        giris:
          "ver Simyaci Ali\nver Simyaci Ece\nver Kuyucakli Ece\nlistele\nson",
        cikis:
          "Verildi: Simyaci\nZaten Ali üzerinde\nVerildi: Kuyucakli\nKuyucakli: Ece\nSimyaci: Ali",
      },
      {
        ad: "Geri alma",
        giris: "al Nutuk\nver Nutuk Can\nal Nutuk\nlistele\nson",
        cikis:
          "Zaten rafta: Nutuk\nVerildi: Nutuk\nGeri alındı: Nutuk\nÖdünçte kitap yok",
      },
    ],
    adimlar: [
      {
        ad: "Komut döngüsü",
        gorev:
          "“son” gelene kadar bir komut sözcüğü oku ve hangi komut olduğuna karar ver.",
        ipuclari: [
          'while (std::cin >> komut && komut != "son") hem okur hem sonu denetler.',
        ],
      },
      {
        ad: "Ver ve al",
        gorev:
          "ver komutunda kitap ve üye, al komutunda yalnız kitap okunur. Çakışmaları bildir.",
        ipuclari: [
          "find, kitap yoksa end() döndürür.",
          "odunc[kitap] yazmak, kitap yoksa boş bir kayıt ekler. Sormak için find kullan.",
        ],
      },
      {
        ad: "Listele",
        gorev: "Ödünçteki kitapları ada göre sıralı yaz; hiç yoksa bunu söyle.",
        ipuclari: ["std::map anahtarlarını zaten sıralı tutar."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, std::string> odunc;  // kitap → üye
    std::string komut, kitap, uye;
    while (std::cin >> komut && komut != "son") {
        // ver, al, listele
    }
}`),
    hatalar: [
      {
        hata: 'if (odunc[kitap] != "") ile sormak',
        neden:
          "Köşeli parantez olmayan kitabı da ekler; listede sahipsiz kitaplar belirir.",
      },
      {
        hata: "ver komutunda eski üyenin üstüne yazmak",
        neden: "Kitabın gerçekte kimde olduğu bilgisi kaybolur.",
      },
      {
        hata: "Komutu tanıyıp kalan sözcükleri okumamak",
        neden: "Okunmayan kitap adı sonraki turda komut sanılır.",
      },
    ],
    sinirlar: [
      "Aynı kitap geri alındıktan sonra yeniden verilebilir.",
      "Listele, hiç ödünç yokken de çalışmalı.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, std::string> odunc;
    std::string komut, kitap, uye;
    while (std::cin >> komut && komut != "son") {
        if (komut == "ver") {
            std::cin >> kitap >> uye;
            auto i = odunc.find(kitap);
            if (i != odunc.end()) {
                std::cout << "Zaten " << i->second << " üzerinde\n";
            } else {
                odunc[kitap] = uye;
                std::cout << "Verildi: " << kitap << "\n";
            }
        } else if (komut == "al") {
            std::cin >> kitap;
            if (odunc.erase(kitap) == 0) std::cout << "Zaten rafta: " << kitap << "\n";
            else std::cout << "Geri alındı: " << kitap << "\n";
        } else if (komut == "listele") {
            if (odunc.empty()) std::cout << "Ödünçte kitap yok\n";
            for (const auto& [k, u] : odunc) std::cout << k << ": " << u << "\n";
        }
    }
}`),
    alternatif: {
      ad: "Komutları fonksiyonlara ayırmak",
      kod: kod(String.raw`
#include <iostream>
#include <map>
#include <string>

using Defter = std::map<std::string, std::string>;

void ver(Defter& d) {
    std::string kitap, uye;
    std::cin >> kitap >> uye;
    auto [i, yeni] = d.try_emplace(kitap, uye);
    if (yeni) std::cout << "Verildi: " << kitap << "\n";
    else std::cout << "Zaten " << i->second << " üzerinde\n";
}
void al(Defter& d) {
    std::string kitap;
    std::cin >> kitap;
    std::cout << (d.erase(kitap) ? "Geri alındı: " : "Zaten rafta: ") << kitap << "\n";
}
void listele(const Defter& d) {
    if (d.empty()) std::cout << "Ödünçte kitap yok\n";
    for (const auto& [k, u] : d) std::cout << k << ": " << u << "\n";
}

int main() {
    Defter d;
    std::string komut;
    while (std::cin >> komut && komut != "son") {
        if (komut == "ver") ver(d);
        else if (komut == "al") al(d);
        else if (komut == "listele") listele(d);
    }
}`),
      fark: "Her komut kendi fonksiyonunda durur ve ayrı denenebilir. try_emplace, arama ile eklemeyi tek adımda yapar.",
    },
    oz: [
      "find ile köşeli parantez arasındaki farkı açıklayabiliyorum.",
      "erase’in döndürdüğü sayının ne anlattığını biliyorum.",
      "Bir üyenin elindeki kitapları listeleyen yeni bir komut ekleyebilirim.",
    ],
  },
  {
    id: "cpp.uygulama.otopark",
    ad: "Otopark ücreti",
    sure: "25–35 dakika",
    senaryo:
      "Bir otoparkta ilk 15 dakika ücretsiz. Sonrasında ilk saat 40 lira, başlayan her ek saat 20 lira; bir günlük ücret 200 lirayı geçmez. Giriş ve çıkış saatleri aynı gün içindedir. Aracın ücretini hesaplayacaksın.",
    hedefler: [
      "Saat ve dakikayı tek birime çevirmek",
      "Başlayan saati yukarı yuvarlamak",
      "Ücrete üst sınır koymak",
    ],
    dersler: [
      ["cpp.c03-aritmetik", "Aritmetik"],
      ["cpp.c04-if-else", "if ve else"],
      ["cpp.c02-sabitler", "Sabitler"],
      ["cpp.c07-parametre-donus", "Parametreler ve dönüş değerleri"],
    ],
    ornekler: [
      {
        ad: "Bir saat on dakika",
        giris: "09:20 10:30",
        cikis: "Süre: 1 sa 10 dk\nÜcret: 60 TL",
      },
      {
        ad: "Kısa bekleme",
        giris: "14:00 14:15",
        cikis: "Süre: 0 sa 15 dk\nÜcret: 0 TL",
      },
      {
        ad: "Hatalı kayıt",
        giris: "18:00 17:30",
        cikis: "Çıkış girişten önce olamaz",
      },
    ],
    adimlar: [
      {
        ad: "Dakikaya çevir",
        gorev:
          "“09:20” biçimindeki iki saati oku ve gün başından geçen dakikaya çevir.",
        ipuclari: [
          "Sayı, tek karakter, sayı: int saat; char ayrac; int dakika;",
          "Toplam dakika = saat * 60 + dakika.",
        ],
      },
      {
        ad: "Süreyi yaz",
        gorev:
          "Farkı saat ve dakika olarak göster. Fark eksi ise ileti verip bitir.",
        ipuclari: ["Bölme saati, kalan (%) dakikayı verir."],
      },
      {
        ad: "Ücreti hesapla",
        gorev:
          "Ücretsiz süreyi, başlayan saatleri ve günlük üst sınırı uygula.",
        ipuclari: [
          "Yukarı yuvarlanan saat: (dakika + 59) / 60",
          "Üst sınır için std::min kullanabilirsin.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <algorithm>
#include <iostream>

int dakikaOku() {
    int saat, dakika;
    char ayrac;
    std::cin >> saat >> ayrac >> dakika;
    return 0;  // gün başından geçen dakika
}

int main() {
    int giris = dakikaOku();
    int cikis = dakikaOku();
    // Süreyi ve ücreti yaz
}`),
    hatalar: [
      {
        hata: "Süreyi doğrudan 60’a bölmek",
        neden:
          "70 dakika 1 saat sayılır; başlayan ikinci saatin ücreti alınmaz.",
      },
      {
        hata: "Saatleri ondalıklı sayı gibi çıkarmak",
        neden:
          "10.30 − 9.20 = 1.10 rastlantıyla doğru görünür; 10.10 − 9.50 için yanlış çıkar.",
      },
      {
        hata: "Tam 60 dakikayı iki saat saymak",
        neden:
          "dakika / 60 + 1 yazımı tam saatlerde bir saat fazla ücret alır.",
      },
    ],
    sinirlar: [
      "Tam 15 dakika ücretsizdir, 16 dakika değildir.",
      "Tam 60 dakika bir saattir.",
    ],
    cozum: kod(String.raw`
#include <algorithm>
#include <iostream>

constexpr int UCRETSIZ = 15, ILK_SAAT = 40, EK_SAAT = 20, GUNLUK = 200;

int dakikaOku() {
    int saat, dakika;
    char ayrac;
    std::cin >> saat >> ayrac >> dakika;
    return saat * 60 + dakika;
}

int ucret(int dakika) {
    if (dakika <= UCRETSIZ) return 0;
    int saat = (dakika + 59) / 60;
    return std::min(ILK_SAAT + (saat - 1) * EK_SAAT, GUNLUK);
}

int main() {
    int giris = dakikaOku();
    int cikis = dakikaOku();
    int sure = cikis - giris;
    if (sure < 0) {
        std::cout << "Çıkış girişten önce olamaz\n";
        return 0;
    }
    std::cout << "Süre: " << sure / 60 << " sa " << sure % 60 << " dk\n";
    std::cout << "Ücret: " << ucret(sure) << " TL\n";
}`),
    alternatif: {
      ad: "Ücreti saat saat eklemek",
      kod: kod(String.raw`
#include <iostream>

int main() {
    int s1, d1, s2, d2;
    char x;
    std::cin >> s1 >> x >> d1 >> s2 >> x >> d2;
    int sure = (s2 - s1) * 60 + (d2 - d1);
    if (sure < 0) {
        std::cout << "Çıkış girişten önce olamaz\n";
        return 0;
    }
    int ucret = 0;
    if (sure > 15) {
        ucret = 40;
        for (int kalan = sure - 60; kalan > 0 && ucret < 200; kalan -= 60) ucret += 20;
    }
    std::cout << "Süre: " << sure / 60 << " sa " << sure % 60 << " dk\n";
    std::cout << "Ücret: " << ucret << " TL\n";
}`),
      fark: "Döngü, kuralı cümledeki gibi anlatır: “başlayan her saat için 20 lira ekle”. Formül daha kısadır; sabitlerin adlı olması da kuralı değiştirmeyi kolaylaştırır.",
    },
    oz: [
      "(dakika + 59) / 60 yazımının neden yukarı yuvarladığını açıklayabiliyorum.",
      "15, 16, 60 ve 61 dakikanın ücretini kâğıtta bulabiliyorum.",
      "Gece yarısını geçen bir park için neyi değiştireceğimi düşündüm.",
    ],
  },
  {
    id: "cpp.uygulama.sinema",
    ad: "Sinema koltuk planı",
    sure: "35–45 dakika",
    senaryo:
      "Küçük bir salonda 4 sıra ve her sırada 6 koltuk var. Müşteri sıra ve koltuk numarası söyler; koltuk boşsa satılır. Sonda salonun planı ve kalan koltuk sayısı gösterilir.",
    hedefler: [
      "İki boyutlu veriyi satır ve sütunla kullanmak",
      "Girdinin salonun içinde olup olmadığını denetlemek",
      "1’den başlayan numarayı 0’dan başlayan indise çevirmek",
    ],
    dersler: [
      ["cpp.c06-cok-boyutlu-diziler", "Çok boyutlu diziler"],
      ["cpp.c05-ic-ice-donguler", "İç içe döngüler"],
      ["cpp.c04-karsilastirma-mantiksal", "Mantıksal işlemler"],
      ["cpp.c06-string-temel", "string ile metin"],
      ["cpp.c16-vector", "vector"],
    ],
    ornekler: [
      {
        ad: "Üç istek, biri dolu",
        giris: "3\n1 1\n2 3\n1 1",
        cikis:
          "Satıldı\nSatıldı\nKoltuk dolu\nX.....\n..X...\n......\n......\nBoş koltuk: 22",
      },
      {
        ad: "Olmayan koltuk",
        giris: "2\n5 1\n4 6",
        cikis:
          "Böyle bir koltuk yok\nSatıldı\n......\n......\n......\n.....X\nBoş koltuk: 23",
      },
    ],
    adimlar: [
      {
        ad: "Boş salonu kur",
        gorev: "Bütün koltukları “.” olan 4 satırlık bir plan hazırla.",
        ipuclari: ["std::vector<std::string> salon(4, std::string(6, '.'));"],
      },
      {
        ad: "İsteği denetle",
        gorev: "Önce koltuğun var olduğuna, sonra boş olduğuna bak.",
        ipuclari: [
          "Sıra 1–4, koltuk 1–6 arasında olmalı.",
          "Müşterinin 1. sırası dizide 0. satırdır.",
        ],
      },
      {
        ad: "Planı yaz",
        gorev: "Satırları alt alta yaz ve boş koltukları say.",
        ipuclari: [
          "Satılan koltukları sayarsan boş sayısı 24’ten çıkarılarak bulunur.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <string>
#include <vector>

int main() {
    const int SIRA = 4, KOLTUK = 6;
    std::vector<std::string> salon(SIRA, std::string(KOLTUK, '.'));
    int istek;
    std::cin >> istek;
    // Her istek için sıra ve koltuk oku
}`),
    hatalar: [
      {
        hata: "Denetlemeden salon[sira][koltuk] kullanmak",
        neden:
          "Numara 1 kayar; ayrıca son sıra ya da koltukta dizinin dışına çıkılır.",
      },
      {
        hata: "Önce doluluğa, sonra sınıra bakmak",
        neden:
          "Olmayan koltuğu okumak zaten hatadır. Sınır denetimi önce gelmelidir.",
      },
      {
        hata: "Satır ile sütunu karıştırmak",
        neden: "5. koltuk olabilir ama 5. sıra yoktur; sınırlar farklıdır.",
      },
    ],
    sinirlar: [
      "0 ve eksi numaralar da olmayan koltuktur.",
      "Hiç istek gelmeyebilir.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <string>
#include <vector>

int main() {
    const int SIRA = 4, KOLTUK = 6;
    std::vector<std::string> salon(SIRA, std::string(KOLTUK, '.'));
    int istek, bos = SIRA * KOLTUK;
    std::cin >> istek;
    for (int i = 0; i < istek; i++) {
        int s, k;
        std::cin >> s >> k;
        if (s < 1 || s > SIRA || k < 1 || k > KOLTUK) {
            std::cout << "Böyle bir koltuk yok\n";
        } else if (salon[s - 1][k - 1] == 'X') {
            std::cout << "Koltuk dolu\n";
        } else {
            salon[s - 1][k - 1] = 'X';
            bos--;
            std::cout << "Satıldı\n";
        }
    }
    for (const std::string& satir : salon) std::cout << satir << "\n";
    std::cout << "Boş koltuk: " << bos << "\n";
}`),
    alternatif: {
      ad: "Salonu sınıf yapmak",
      kod: kod(String.raw`
#include <iostream>

class Salon {
public:
    const char* sat(int s, int k) {
        if (s < 1 || s > SIRA || k < 1 || k > KOLTUK) return "Böyle bir koltuk yok";
        bool& koltuk = dolu[s - 1][k - 1];
        if (koltuk) return "Koltuk dolu";
        koltuk = true;
        return "Satıldı";
    }
    void yaz() const {
        int bos = 0;
        for (const auto& satir : dolu) {
            for (bool d : satir) {
                std::cout << (d ? 'X' : '.');
                if (!d) bos++;
            }
            std::cout << "\n";
        }
        std::cout << "Boş koltuk: " << bos << "\n";
    }

private:
    static constexpr int SIRA = 4, KOLTUK = 6;
    bool dolu[SIRA][KOLTUK] = {};
};

int main() {
    Salon salon;
    int istek, s, k;
    std::cin >> istek;
    while (istek-- > 0 && std::cin >> s >> k) std::cout << salon.sat(s, k) << "\n";
    salon.yaz();
}`),
      fark: "Koltuk dizisi gizlidir; dışarıdan yalnız sat ve yaz kullanılır. Denetimi atlayarak koltuk değiştirmek mümkün olmaz.",
    },
    oz: [
      "Numaradan neden 1 çıkardığımı açıklayabiliyorum.",
      "Sınır denetiminin neden ilk sırada olduğunu biliyorum.",
      "Yan yana iki boş koltuk arayan bir işlem ekleyebilirim.",
    ],
  },
  {
    id: "cpp.uygulama.kargo",
    ad: "Kargo ücreti ve teslim listesi",
    sure: "30–40 dakika",
    senaryo:
      "Kargo şirketi ücreti gerçek ağırlıkla hacim ağırlığının büyüğüne göre alıyor. Hacim ağırlığı = en × boy × yükseklik / 3000 (santimetre). İlk 5 kilogram 60 lira, sonrası için başlayan her kilogram 8 lira. Gönderilerin ücretlerini ve toplamı yazacaksın.",
    hedefler: [
      "İki ölçüden büyük olanı seçmek",
      "Başlayan kilogramı yukarı yuvarlamak",
      "Hesabı fonksiyonda tutup listeye uygulamak",
    ],
    dersler: [
      ["cpp.c07-fonksiyon-temel", "Fonksiyon"],
      ["cpp.c03-tur-donusumleri", "Tür dönüşümleri"],
      ["cpp.c05-for-dongusu", "for döngüsü"],
      ["cpp.c07-parametre-donus", "Parametreler ve dönüş değerleri"],
    ],
    ornekler: [
      {
        ad: "Hafif ama büyük kutu",
        giris: "2\nK1 2.0 60 50 40\nK2 5.0 20 20 10",
        cikis: "K1: 40 kg, 340 TL\nK2: 5 kg, 60 TL\nToplam: 400 TL",
      },
    ],
    adimlar: [
      {
        ad: "Gönderiyi oku",
        gorev:
          "Her satırda kod, ağırlık (kesirli) ve üç kenar (tam sayı) vardır.",
        ipuclari: ["Ağırlık double, kenarlar int olsun."],
      },
      {
        ad: "Ücret ağırlığını bul",
        gorev:
          "Hacim ağırlığını hesapla, gerçek ağırlıkla karşılaştır, büyüğünü yukarı yuvarla.",
        ipuclari: [
          "en * boy * yukseklik / 3000 tam sayı bölmesidir; 3000.0 yaz.",
          "std::ceil yukarı yuvarlar ve <cmath> içindedir.",
        ],
      },
      {
        ad: "Ücreti ve toplamı yaz",
        gorev:
          "İlk 5 kilogram sabit, sonrası kilogram başına 8 lira. Sonda toplamı göster.",
        ipuclari: [
          "5 kilogramın altındaki gönderide ek ücret eksiye düşmesin: std::max(0, kg - 5)",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <algorithm>
#include <cmath>
#include <iostream>
#include <string>

int ucretAgirligi(double kg, int en, int boy, int yuk) {
    return 0;
}

int main() {
    int n;
    std::cin >> n;
    // Her gönderi için ücret yaz, toplamı biriktir
}`),
    hatalar: [
      {
        hata: "Hacim ağırlığını tam sayı bölmesiyle bulmak",
        neden:
          "5,9 kilogram 5 sayılır; yukarı yuvarlamadan önce kesir kaybolur.",
      },
      {
        hata: "Yalnız gerçek ağırlığa bakmak",
        neden: "Büyük ve hafif kutu araçta çok yer kaplar ama ucuz görünür.",
      },
      {
        hata: "5 kilogramın altında indirim yapmak",
        neden: "(kg − 5) eksi olur ve sabit ücret azalır.",
      },
    ],
    sinirlar: [
      "Tam 5 kilogram ek ücret almaz.",
      "5,1 kilogram 6 kilogram sayılır.",
    ],
    cozum: kod(String.raw`
#include <algorithm>
#include <cmath>
#include <iostream>
#include <string>

int ucretAgirligi(double kg, int en, int boy, int yuk) {
    double hacim = en * boy * yuk / 3000.0;
    return static_cast<int>(std::ceil(std::max(kg, hacim)));
}
int ucret(int kg) { return 60 + std::max(0, kg - 5) * 8; }

int main() {
    int n, toplam = 0;
    std::cin >> n;
    for (int i = 0; i < n; i++) {
        std::string kod;
        double kg;
        int en, boy, yuk;
        std::cin >> kod >> kg >> en >> boy >> yuk;
        int a = ucretAgirligi(kg, en, boy, yuk);
        std::cout << kod << ": " << a << " kg, " << ucret(a) << " TL\n";
        toplam += ucret(a);
    }
    std::cout << "Toplam: " << toplam << " TL\n";
}`),
    alternatif: {
      ad: "Gönderiyi yapı yapmak",
      kod: kod(String.raw`
#include <cmath>
#include <iostream>
#include <string>

struct Gonderi {
    std::string kod;
    double kg = 0;
    int en = 0, boy = 0, yuk = 0;

    int agirlik() const {
        double hacim = en * boy * yuk / 3000.0;
        return static_cast<int>(std::ceil(hacim > kg ? hacim : kg));
    }
    int ucret() const {
        int a = agirlik();
        return a <= 5 ? 60 : 60 + (a - 5) * 8;
    }
};

int main() {
    int n, toplam = 0;
    std::cin >> n;
    for (Gonderi g; n > 0 && std::cin >> g.kod >> g.kg >> g.en >> g.boy >> g.yuk; n--) {
        std::cout << g.kod << ": " << g.agirlik() << " kg, " << g.ucret() << " TL\n";
        toplam += g.ucret();
    }
    std::cout << "Toplam: " << toplam << " TL\n";
}`),
      fark: "Veri ile ona ait hesap bir arada durur. Gönderilere teslim tarihi gibi yeni bilgiler eklenecekse yapı daha rahat büyür.",
    },
    oz: [
      "3000 yerine neden 3000.0 yazdığımı açıklayabiliyorum.",
      "std::max(0, kg - 5) olmadan 3 kilogramın ücretini hesaplayabiliyorum.",
      "Bölgeye göre farklı kilogram ücreti eklemek için neyi değiştireceğimi biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.maas",
    ad: "Maaş ve mesai hesabı",
    sure: "25–35 dakika",
    senaryo:
      "Bir atölyede haftalık çalışma 45 saattir. Bunu aşan her saat 1,5 kat ücretlidir. Çalışanların saat ücreti ve haftalık saatleri veriliyor; haftalık ücretleri ve kimin fazla mesai yaptığını göstereceksin. Kesintiler bu çalışmada yoktur.",
    hedefler: [
      "Normal ve fazla saati ayırmak",
      "Parayı kuruş kaybetmeden göstermek",
      "Geçersiz saati hesaba almamak",
    ],
    dersler: [
      ["cpp.c04-if-else", "if ve else"],
      ["cpp.c05-while-dowhile", "while"],
      ["cpp.c02-sabitler", "Sabitler"],
      ["cpp.c05-break-continue", "break ve continue"],
      ["cpp.c06-string-temel", "string ile metin"],
    ],
    ornekler: [
      {
        ad: "Üç çalışan",
        giris: "Ali 100 40\nEce 120 50\nCan 100 200",
        cikis:
          "Ali: 4000.00 TL\nEce: 6300.00 TL (mesai 5 saat)\nCan: saat geçersiz\nToplam: 10300.00 TL",
      },
    ],
    adimlar: [
      {
        ad: "Dosya sonuna kadar oku",
        gorev:
          "Kaç çalışan olduğu verilmez. Girdi bitene kadar ad, saat ücreti ve saat oku.",
        ipuclari: ["while (std::cin >> ad >> ucret >> saat)"],
      },
      {
        ad: "Saatleri ayır",
        gorev: "0–100 dışındaki saati geçersiz say. Normal ve fazla saati bul.",
        ipuclari: [
          "Fazla saat = std::max(0, saat - 45), normal saat = saat - fazla.",
        ],
      },
      {
        ad: "Ücreti yaz",
        gorev:
          "İki ondalıkla göster; mesai varsa saatini de yaz. Sonda toplam ver.",
        ipuclari: [
          "std::fixed ve std::setprecision(2) bir kez yazılınca sürer.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <algorithm>
#include <iomanip>
#include <iostream>
#include <string>

int main() {
    std::string ad;
    int ucret, saat;
    double toplam = 0;
    std::cout << std::fixed << std::setprecision(2);
    while (std::cin >> ad >> ucret >> saat) {
        // Denetle, hesapla, yaz
    }
    std::cout << "Toplam: " << toplam << " TL\n";
}`),
    hatalar: [
      {
        hata: "45 saati aşınca bütün saatleri 1,5 ile çarpmak",
        neden:
          "Yalnız aşan saatler artırımlıdır; 46 saat çalışan neredeyse yarı kadar fazla para alırdı.",
      },
      {
        hata: "Çarpanı 3 / 2 yazmak",
        neden: "Tam sayı bölmesi 1 verir; mesai farkı hiç ödenmez.",
      },
      {
        hata: "Geçersiz kaydı toplama katmak",
        neden: "200 saat gibi bir yazım hatası bütün toplamı bozar.",
      },
    ],
    sinirlar: [
      "Tam 45 saat mesai değildir.",
      "0 saat geçerlidir ve ücret 0’dır.",
    ],
    cozum: kod(String.raw`
#include <algorithm>
#include <iomanip>
#include <iostream>
#include <string>

constexpr int HAFTALIK = 45;
constexpr double MESAI = 1.5;

int main() {
    std::string ad;
    int ucret, saat;
    double toplam = 0;
    std::cout << std::fixed << std::setprecision(2);
    while (std::cin >> ad >> ucret >> saat) {
        if (saat < 0 || saat > 100) {
            std::cout << ad << ": saat geçersiz\n";
            continue;
        }
        int fazla = std::max(0, saat - HAFTALIK);
        double para = (saat - fazla) * ucret + fazla * ucret * MESAI;
        toplam += para;
        std::cout << ad << ": " << para << " TL";
        if (fazla > 0) std::cout << " (mesai " << fazla << " saat)";
        std::cout << "\n";
    }
    std::cout << "Toplam: " << toplam << " TL\n";
}`),
    alternatif: {
      ad: "Kuruşla hesaplamak",
      kod: kod(String.raw`
#include <iomanip>
#include <iostream>
#include <string>

void para(long long kurus) {
    std::cout << kurus / 100 << "." << std::setw(2) << std::setfill('0') << kurus % 100 << " TL";
}

int main() {
    std::string ad;
    int ucret, saat;
    long long toplam = 0;
    while (std::cin >> ad >> ucret >> saat) {
        std::cout << ad << ": ";
        if (saat < 0 || saat > 100) {
            std::cout << "saat geçersiz\n";
            continue;
        }
        int fazla = saat > 45 ? saat - 45 : 0;
        // Her saat 100 kuruş × ücret; fazla saatte 150 kuruş × ücret.
        long long kurus = (saat - fazla) * 100LL * ucret + fazla * 150LL * ucret;
        toplam += kurus;
        para(kurus);
        if (fazla) std::cout << " (mesai " << fazla << " saat)";
        std::cout << "\n";
    }
    std::cout << "Toplam: ";
    para(toplam);
    std::cout << "\n";
}`),
      fark: "Tam sayı kuruş, ondalıklı sayının küçük yuvarlama artıklarını taşımaz. Muhasebe gibi işlerde bu yol seçilir.",
    },
    oz: [
      "Normal ve fazla saati neden ayrı topladığımı açıklayabiliyorum.",
      "continue satırı olmasaydı ne olacağını söyleyebiliyorum.",
      "Pazar mesaisi için 2 katı ücreti nasıl ekleyeceğimi biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.kelime",
    ad: "Metinde kelime analizi",
    sure: "30–40 dakika",
    senaryo:
      "Bir editör, yazarın aynı sözcüğü çok yinelediğini düşünüyor. Metindeki sözcükleri sayıp en sık geçen üçünü göstereceksin. Büyük ve küçük harf farkı ile sondaki noktalama sayılmaz. Metin yalnız İngiliz alfabesindeki harflerle yazılmıştır.",
    hedefler: [
      "Sözcüğü saymadan önce aynı biçime getirmek",
      "map ile sayaç tutmak",
      "Sonucu sayıya, sonra alfabeye göre sıralamak",
    ],
    dersler: [
      ["cpp.c16-map", "map"],
      ["cpp.c06-karakterler", "char"],
      ["cpp.c17-algoritmalar", "Hazır algoritmalar"],
      ["cpp.c17-lambda", "Lambda ifadeleri"],
    ],
    ornekler: [
      {
        ad: "Karışık harf ve nokta",
        giris: "Kedi geldi. kedi gitti, kopek geldi!",
        cikis: "Sözcük: 6, farklı: 4\ngeldi 2\nkedi 2\ngitti 1",
      },
      { ad: "Yalnız noktalama", giris: "... !", cikis: "Sözcük: 0, farklı: 0" },
    ],
    adimlar: [
      {
        ad: "Sözcüğü temizle",
        gorev:
          "Okunan parçadaki harf olmayan karakterleri at, kalanları küçük harfe çevir.",
        ipuclari: [
          "std::isalpha harf mi diye sorar, std::tolower küçültür; ikisi de <cctype> içindedir.",
          "char eksi olabilir; bu fonksiyonlara vermeden önce unsigned char’a çevir.",
        ],
      },
      {
        ad: "Say",
        gorev: "Boş kalmayan her sözcüğün sayacını bir artır.",
        ipuclari: ["sayac[sozcuk]++ ilk kez görülen sözcükte 0’dan başlar."],
      },
      {
        ad: "İlk üçü yaz",
        gorev: "Çok geçen önce; eşitse alfabede önce gelen önce yazılsın.",
        ipuclari: [
          "map anahtara göre sıralıdır, sayıya göre değil. Çiftleri bir vector’e kopyala.",
          "Karşılaştırma: sayılar farklıysa büyük olan, değilse adı küçük olan önce.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <algorithm>
#include <cctype>
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::map<std::string, int> sayac;
    std::string parca;
    int toplam = 0;
    while (std::cin >> parca) {
        // Temizle ve say
    }
    // Sırala, ilk üçü yaz
}`),
    hatalar: [
      {
        hata: "Temizlemeden saymak",
        neden: "“geldi.” ile “geldi!” iki ayrı sözcük sayılır.",
      },
      {
        hata: "Boş kalan parçayı saymak",
        neden:
          "Yalnız noktalamadan oluşan parça, adı boş bir sözcük gibi listeye girer.",
      },
      {
        hata: "Döngüyü hep üç kez döndürmek",
        neden: "Üçten az farklı sözcük varsa vector’ün dışı okunur.",
      },
    ],
    sinirlar: ["Metin boş olabilir.", "Üçten az farklı sözcük olabilir."],
    cozum: kod(String.raw`
#include <algorithm>
#include <cctype>
#include <iostream>
#include <map>
#include <string>
#include <vector>

std::string temizle(const std::string& s) {
    std::string t;
    for (unsigned char c : s)
        if (std::isalpha(c)) t += static_cast<char>(std::tolower(c));
    return t;
}

int main() {
    std::map<std::string, int> sayac;
    std::string parca;
    int toplam = 0;
    while (std::cin >> parca) {
        std::string s = temizle(parca);
        if (s.empty()) continue;
        sayac[s]++;
        toplam++;
    }
    std::vector<std::pair<std::string, int>> l(sayac.begin(), sayac.end());
    std::sort(l.begin(), l.end(), [](const auto& a, const auto& b) {
        if (a.second != b.second) return a.second > b.second;
        return a.first < b.first;
    });
    std::cout << "Sözcük: " << toplam << ", farklı: " << l.size() << "\n";
    for (std::size_t i = 0; i < l.size() && i < 3; i++)
        std::cout << l[i].first << " " << l[i].second << "\n";
}`),
    alternatif: {
      ad: "Kararlı sıralamadan yararlanmak",
      kod: kod(String.raw`
#include <algorithm>
#include <cctype>
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::map<std::string, int> sayac;
    std::string s;
    int toplam = 0;
    while (std::cin >> s) {
        std::erase_if(s, [](unsigned char c) { return !std::isalpha(c); });
        std::transform(s.begin(), s.end(), s.begin(),
                       [](unsigned char c) { return static_cast<char>(std::tolower(c)); });
        if (!s.empty()) {
            ++sayac[s];
            ++toplam;
        }
    }
    // map zaten alfabetik; stable_sort eşitlerin bu sırasını korur.
    std::vector<std::pair<std::string, int>> l(sayac.begin(), sayac.end());
    std::stable_sort(l.begin(), l.end(),
                     [](const auto& a, const auto& b) { return a.second > b.second; });
    std::cout << "Sözcük: " << toplam << ", farklı: " << l.size() << "\n";
    if (l.size() > 3) l.resize(3);
    for (const auto& [ad, n] : l) std::cout << ad << " " << n << "\n";
}`),
      fark: "stable_sort eşit sayılı sözcüklerin alfabetik sırasını bozmaz; karşılaştırmada ikinci ölçüt gerekmez. Bunun neden çalıştığını bir yorumla belirtmek gerekir.",
    },
    oz: [
      "map’in neden sayıya göre sıralı olmadığını açıklayabiliyorum.",
      "Boş sözcüğün nasıl oluştuğunu gösterebiliyorum.",
      "En az 4 harfli sözcükleri saymak için neyi değiştireceğimi biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.sepet",
    ad: "Alışveriş sepetinde indirim",
    sure: "35–45 dakika",
    senaryo:
      "Bir internet mağazası iki kampanya uyguluyor: aynı üründen üç alınca biri ücretsiz ve ara toplam 500 lirayı geçince kalan tutara %10 indirim. Önce ürün kampanyası, sonra sepet indirimi uygulanır. Sepet özetini hazırlayacaksın.",
    hedefler: [
      "İndirimleri doğru sırayla uygulamak",
      "Ücretsiz ürün sayısını bölmeyle bulmak",
      "Parayı kuruş olarak hesaplayıp lira olarak göstermek",
    ],
    dersler: [
      ["cpp.c04-kosul-ifadesi", "Koşul işleci ?:"],
      ["cpp.c11-struct", "struct"],
      ["cpp.c16-vector", "vector"],
      ["cpp.c03-aritmetik", "Aritmetik"],
    ],
    ornekler: [
      {
        ad: "İki kampanya birlikte",
        giris: "2\ndefter 100 4\ncanta 450 1",
        cikis:
          "defter: 300 TL (1 ücretsiz)\ncanta: 450 TL\nAra toplam: 750 TL\nİndirim: 75 TL\nÖdenecek: 675 TL",
      },
      {
        ad: "Sınırın tam üstünde değil",
        giris: "1\nmont 500 1",
        cikis: "mont: 500 TL\nAra toplam: 500 TL\nÖdenecek: 500 TL",
      },
    ],
    adimlar: [
      {
        ad: "Satır tutarını bul",
        gorev:
          "Her ürün için ad, tam sayı fiyat ve adet oku. Üçte bir ücretsiz kuralını uygula.",
        ipuclari: [
          "Ücretsiz adet = adet / 3. Tam sayı bölmesi burada tam istediğin şeyi yapar.",
        ],
      },
      {
        ad: "Sepet indirimini uygula",
        gorev:
          "Ara toplam 500’den büyükse %10 indirim yap. İndirim lira altını aşağı yuvarlansın.",
        ipuclari: [
          "Koşul > 500 olmalı; tam 500 indirim almaz.",
          "indirim = ara / 10",
        ],
      },
      {
        ad: "Özeti yaz",
        gorev: "Ücretsiz ürün ve indirim satırını yalnız varsa göster.",
        ipuclari: ["Koşullu yazıları ayrı bir if içinde bas."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <string>

int main() {
    int n, ara = 0;
    std::cin >> n;
    for (int i = 0; i < n; i++) {
        std::string ad;
        int fiyat, adet;
        std::cin >> ad >> fiyat >> adet;
        // Ücretsiz adet, satır tutarı, ara toplam
    }
    // Sepet indirimi ve ödenecek tutar
}`),
    hatalar: [
      {
        hata: "Sepet indirimini ürün kampanyasından önce hesaplamak",
        neden:
          "Ücretsiz ürünün parası da sınırı geçmeye sayılır ve hak edilmeyen indirim verilir.",
      },
      {
        hata: "adet >= 3 ise tek ürün düşmek",
        neden: "6 ürün alanın iki ücretsiz hakkı vardır.",
      },
      {
        hata: ">= 500 yazmak",
        neden: "Kural “500’ü geçince” der; tam 500 bu kurala girmez.",
      },
    ],
    sinirlar: ["6 adetten ikisi ücretsizdir.", "Boş sepetin toplamı 0’dır."],
    cozum: kod(String.raw`
#include <iostream>
#include <string>

int main() {
    int n, ara = 0;
    std::cin >> n;
    for (int i = 0; i < n; i++) {
        std::string ad;
        int fiyat, adet;
        std::cin >> ad >> fiyat >> adet;
        int ucretsiz = adet / 3;
        int tutar = (adet - ucretsiz) * fiyat;
        ara += tutar;
        std::cout << ad << ": " << tutar << " TL";
        if (ucretsiz > 0) std::cout << " (" << ucretsiz << " ücretsiz)";
        std::cout << "\n";
    }
    int indirim = ara > 500 ? ara / 10 : 0;
    std::cout << "Ara toplam: " << ara << " TL\n";
    if (indirim > 0) std::cout << "İndirim: " << indirim << " TL\n";
    std::cout << "Ödenecek: " << ara - indirim << " TL\n";
}`),
    alternatif: {
      ad: "Hesap ile yazdırmayı ayırmak",
      kod: kod(String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Satir {
    std::string ad;
    int fiyat = 0, adet = 0;
    int ucretsiz() const { return adet / 3; }
    int tutar() const { return (adet - ucretsiz()) * fiyat; }
};
int sepetIndirimi(int ara) { return ara > 500 ? ara / 10 : 0; }

int main() {
    int n;
    std::cin >> n;
    std::vector<Satir> sepet(n);
    int ara = 0;
    for (Satir& s : sepet) {
        std::cin >> s.ad >> s.fiyat >> s.adet;
        ara += s.tutar();
    }
    for (const Satir& s : sepet) {
        std::cout << s.ad << ": " << s.tutar() << " TL";
        if (s.ucretsiz()) std::cout << " (" << s.ucretsiz() << " ücretsiz)";
        std::cout << "\n";
    }
    const int indirim = sepetIndirimi(ara);
    std::cout << "Ara toplam: " << ara << " TL\n";
    if (indirim) std::cout << "İndirim: " << indirim << " TL\n";
    std::cout << "Ödenecek: " << ara - indirim << " TL\n";
}`),
      fark: "Kurallar küçük fonksiyonlarda durur; ekrana yazmadan tek başına denenebilir. Kampanya değişince yazdırma kodu etkilenmez.",
    },
    oz: [
      "İndirim sırasını değiştirince sonucun neden değiştiğini gösterebiliyorum.",
      "3, 5 ve 6 adet için ücretsiz sayısını bulabiliyorum.",
      "Kupon kodu eklemek için hangi satırdan sonra işlem yapacağımı biliyorum.",
    ],
  },
];
