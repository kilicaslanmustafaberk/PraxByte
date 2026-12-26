/** C++ uygulamalı çalışmaları, altıncı bölüm (0.9.4): enum, dosya, küme, bağlı liste ve ikili arama. */
import { kod, type Uygulama } from "./tip.ts";

export const CPP_6: Uygulama[] = [
  {
    id: "cpp.uygulama.siparis-durumu",
    ad: "Siparişin durumunu izlemek",
    sure: "30–40 dakika",
    senaryo:
      "Bir sipariş alınır, hazırlanır, yola çıkar ve teslim edilir. Yola çıktıktan sonra iptal edilemez. Durumu metinle ya da sayıyla tutunca anlamsız değerler oluşuyor; izin verilen durumları ve geçişleri kodda göster.",
    hedefler: [
      "Sınırlı sayıdaki durumu enum class ile adlandırmak",
      "Hangi geçişe izin verildiğini tek yerde toplamak",
      "İzin verilmeyen isteği durumu bozmadan reddetmek",
    ],
    dersler: [
      ["cpp.c04-switch-case", "switch-case"],
      ["cpp.c07-parametre-donus", "Parametreler ve dönüş değerleri"],
      ["cpp.c11-enum", "enum ve enum class"],
    ],
    ornekler: [
      {
        ad: "Olağan yol",
        giris: "ilerle ilerle ilerle son",
        cikis: "Hazırlanıyor\nYolda\nTeslim edildi",
      },
      {
        ad: "Geç kalmış iptal",
        giris: "ilerle ilerle iptal son",
        cikis: "Hazırlanıyor\nYolda\nReddedildi: Yolda",
      },
      {
        ad: "İptalden sonra",
        giris: "iptal ilerle son",
        cikis: "İptal edildi\nReddedildi: İptal edildi",
      },
    ],
    adimlar: [
      {
        ad: "Durumları çiz",
        gorev:
          "Beş durumu kâğıda yaz ve izin verilen geçişleri oklarla göster. Hangi iki durumdan hiç ok çıkmıyor?",
        ipuclari: [
          "Teslim edilmiş ya da iptal edilmiş sipariş artık değişmez.",
        ],
      },
      {
        ad: "Durumu adlandır",
        gorev:
          "enum class Durum yaz ve her durumun ekranda görünecek adını veren bir fonksiyon ekle.",
        ipuclari: [
          "enum class değeri cout ile doğrudan yazdırılamaz; switch ile metne çevir.",
        ],
      },
      {
        ad: "Geçişleri yaz",
        gorev:
          "ilerlet ve iptalEt fonksiyonları durumu değiştirebilirse true, değiştiremezse false döndürsün.",
        ipuclari: [
          "Değişecek durumu referansla al.",
          "İzin verilmeyen durumda hiçbir atama yapmadan false döndür.",
        ],
      },
      {
        ad: "Komutları bağla",
        gorev: "“son” gelene kadar komut oku ve sonucu yazdır.",
        ipuclari: ["Reddedilen istekte durumun şimdiki adını da göster."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <string>

enum class Durum { Alindi, Hazirlaniyor, Yolda, Teslim, Iptal };

// const char* ad(Durum d)
// bool ilerlet(Durum& d)
// bool iptalEt(Durum& d)

int main() {
    Durum durum = Durum::Alindi;
    std::string komut;
    while (std::cin >> komut && komut != "son") {
        // komutu uygula, yeni durumu ya da reddi yazdır
    }
}`),
    hatalar: [
      {
        hata: "Geçişi durumun sayısını bir artırarak yapmak",
        neden:
          "Teslim’den sonra Iptal gelir: teslim edilmiş sipariş iptal edilmiş görünür. Sıradaki değer her zaman izin verilen durum değildir.",
      },
      {
        hata: "Denetimi yalnız main içinde yapmak",
        neden:
          "Durumu değiştiren ikinci bir yer eklenince kural orada unutulur. Kuralı durumu değiştiren fonksiyona koy.",
      },
      {
        hata: "Önce durumu değiştirip sonra izin var mı diye bakmak",
        neden:
          "Reddedilen istekten sonra durum bozulmuş olur. Önce denetle, sonra değiştir.",
      },
    ],
    sinirlar: [
      "Teslim edilmiş sipariş ne ilerler ne iptal edilir.",
      "İptal edilmiş siparişe ikinci kez iptal istemek de reddedilir.",
      "Tanınmayan komut durumu değiştirmez.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <string>

enum class Durum { Alindi, Hazirlaniyor, Yolda, Teslim, Iptal };

const char* ad(Durum d) {
    switch (d) {
        case Durum::Alindi: return "Alındı";
        case Durum::Hazirlaniyor: return "Hazırlanıyor";
        case Durum::Yolda: return "Yolda";
        case Durum::Teslim: return "Teslim edildi";
        case Durum::Iptal: return "İptal edildi";
    }
    return "?";
}

bool ilerlet(Durum& d) {
    switch (d) {
        case Durum::Alindi: d = Durum::Hazirlaniyor; return true;
        case Durum::Hazirlaniyor: d = Durum::Yolda; return true;
        case Durum::Yolda: d = Durum::Teslim; return true;
        case Durum::Teslim:
        case Durum::Iptal: return false;
    }
    return false;
}

bool iptalEt(Durum& d) {
    if (d != Durum::Alindi && d != Durum::Hazirlaniyor) return false;
    d = Durum::Iptal;
    return true;
}

int main() {
    Durum durum = Durum::Alindi;
    std::string komut;
    while (std::cin >> komut && komut != "son") {
        bool oldu = false;
        if (komut == "ilerle") oldu = ilerlet(durum);
        if (komut == "iptal") oldu = iptalEt(durum);
        if (oldu) {
            std::cout << ad(durum) << '\n';
        } else {
            std::cout << "Reddedildi: " << ad(durum) << '\n';
        }
    }
}`),
    alternatif: {
      ad: "Geçişleri tabloda tutmak",
      kod: kod(String.raw`
#include <iostream>
#include <string>

enum class Durum { Alindi, Hazirlaniyor, Yolda, Teslim, Iptal };

struct Gecis {
    std::string komut;
    Durum once;
    Durum sonra;
};

const Gecis gecisler[] = {
    {"ilerle", Durum::Alindi, Durum::Hazirlaniyor},
    {"ilerle", Durum::Hazirlaniyor, Durum::Yolda},
    {"ilerle", Durum::Yolda, Durum::Teslim},
    {"iptal", Durum::Alindi, Durum::Iptal},
    {"iptal", Durum::Hazirlaniyor, Durum::Iptal},
};

const char* const adlar[] = {"Alındı", "Hazırlanıyor", "Yolda",
                             "Teslim edildi", "İptal edildi"};

int main() {
    Durum durum = Durum::Alindi;
    std::string komut;
    while (std::cin >> komut && komut != "son") {
        bool oldu = false;
        for (const Gecis& g : gecisler) {
            if (g.komut == komut && g.once == durum) {
                durum = g.sonra;
                oldu = true;
                break;
            }
        }
        std::cout << (oldu ? "" : "Reddedildi: ")
                  << adlar[static_cast<int>(durum)] << '\n';
    }
}`),
      fark: "Bütün kurallar beş satırlık bir tabloda okunur ve yeni geçiş eklemek bir satırdır. Karşılığında ad dizisinin sırası enum ile aynı kalmalıdır; derleyici bunu denetlemez.",
    },
    oz: [
      "İzin verilen geçişleri koda bakmadan çizebiliyorum.",
      "Reddedilen istekten sonra durumun değişmediğini gösterebiliyorum.",
      "enum class yerine int kullanılsaydı hangi hatanın derlenebileceğini söyleyebiliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.harcama-gunlugu",
    ad: "Harcama günlüğünü dosyada tutmak",
    sure: "30–40 dakika",
    senaryo:
      "Harcamalarını yazdığın program kapanınca her şey siliniyor. Kayıtları bir dosyaya yaz, sonra dosyayı yeniden açıp özet çıkar. Dosyadaki bozuk bir satır bütün özeti durdurmasın.",
    hedefler: [
      "Dosyaya yazmak ve kapandıktan sonra yeniden okumak",
      "Dosyanın açılıp açılmadığını denetlemek",
      "Bozuk satırı atlayıp sayısını bildirmek",
    ],
    dersler: [
      ["cpp.c06-getline", "getline ile satır okuma"],
      ["cpp.c07-parametre-donus", "Parametreler ve dönüş değerleri"],
      ["cpp.c15-dosya-islemleri", "Dosya işlemleri"],
    ],
    ornekler: [
      {
        ad: "Üç kayıt",
        giris: "kira 9000\nmarket 1450\nulasim 600",
        cikis: "Kayıt: 3\nToplam: 11050\nAtlanan: 0",
      },
      {
        ad: "Bozuk satır",
        giris: "market 200\nkahve yetmis\nkitap 180",
        cikis: "Kayıt: 2\nToplam: 380\nAtlanan: 1",
      },
      {
        ad: "Hiç kayıt yok",
        giris: "",
        cikis: "Kayıt: 0\nToplam: 0\nAtlanan: 0",
      },
    ],
    adimlar: [
      {
        ad: "Satırları dosyaya yaz",
        gorev:
          "Girdideki her satırı harcama.txt dosyasına aynen yaz. Dosya açılamazsa ileti verip programı bitir.",
        ipuclari: [
          "Yazma işini ayrı bir blokta ya da fonksiyonda yap; blok bitince dosya kapanır.",
        ],
      },
      {
        ad: "Yeniden oku",
        gorev: "Dosyayı ifstream ile aç ve satır satır oku.",
        ipuclari: [
          "while (std::getline(dosya, satir)) okuma başarısız olunca durur.",
        ],
      },
      {
        ad: "Satırı çöz",
        gorev: "Her satırdan bir ad ve bir tutar al. Olmuyorsa satırı atla.",
        ipuclari: [
          "Boş satırı baştan geç: if (satir.empty()) continue;",
          "Satırı std::istringstream içine koyup >> ile oku.",
          "if (akis >> ad >> tutar) iki okumanın da başarılı olduğunu söyler.",
        ],
      },
      {
        ad: "Özeti yaz",
        gorev:
          "Geçerli kayıt sayısını, toplamı ve atlanan satır sayısını yazdır.",
        ipuclari: ["Deneme dosyasını en sonda std::remove ile sil."],
      },
    ],
    baslangic: kod(String.raw`
#include <cstdio>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>

int main() {
    const char* dosyaAdi = "harcama.txt";
    std::string satir;

    // 1) girdideki satırları dosyaya yaz
    // 2) dosyayı yeniden aç, satırları çöz
    // 3) özeti yazdır

    std::remove(dosyaAdi);
}`),
    hatalar: [
      {
        hata: "Yazma akışı açıkken aynı dosyayı okumak",
        neden:
          "Yazılanlar henüz bellekte bekliyor olabilir; okuyan taraf eksik içerik görür. Önce yazma akışını kapat.",
      },
      {
        hata: "while (!dosya.eof()) ile okumak",
        neden:
          "Dosya sonu ancak başarısız bir okumadan sonra anlaşılır; son satır iki kez işlenebilir. Okumanın kendisini koşul yap.",
      },
      {
        hata: "Bozuk satırda aynı dosya akışından >> ile okumayı sürdürmek",
        neden:
          "Akış hata durumunda kalır ve sonraki bütün satırlar okunamaz. Satırı önce getline ile alırsan hata yalnız o satırda kalır.",
      },
    ],
    sinirlar: [
      "Boş dosyada üç değer de 0 olur.",
      "Boş satır ne kayıt ne de atlanan sayılır; yok sayılır.",
      "Program iki kez aynı anda çalışırsa ikisi de aynı dosyaya yazar. Bu çalışma buna karşı korumaz.",
    ],
    cozum: kod(String.raw`
#include <cstdio>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>

bool kaydet(const char* dosyaAdi) {
    std::ofstream dosya(dosyaAdi);
    if (!dosya) return false;
    std::string satir;
    while (std::getline(std::cin, satir)) {
        dosya << satir << '\n';
    }
    return true;
}

int main() {
    const char* dosyaAdi = "harcama.txt";
    if (!kaydet(dosyaAdi)) {
        std::cout << "Dosya açılamadı\n";
        return 1;
    }

    std::ifstream dosya(dosyaAdi);
    std::string satir;
    int kayit = 0;
    int atlanan = 0;
    int toplam = 0;
    while (std::getline(dosya, satir)) {
        if (satir.empty()) continue;
        std::istringstream akis(satir);
        std::string ad;
        int tutar = 0;
        if (akis >> ad >> tutar) {
            kayit++;
            toplam += tutar;
        } else {
            atlanan++;
        }
    }
    dosya.close();
    std::remove(dosyaAdi);

    std::cout << "Kayıt: " << kayit << '\n';
    std::cout << "Toplam: " << toplam << '\n';
    std::cout << "Atlanan: " << atlanan << '\n';
}`),
    alternatif: {
      ad: "Satırları tek tek sona eklemek",
      kod: kod(String.raw`
#include <cstdio>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>

struct Ozet {
    int kayit = 0;
    int atlanan = 0;
    int toplam = 0;
};

void ekle(const std::string& dosyaAdi, const std::string& satir) {
    std::ofstream dosya(dosyaAdi, std::ios::app);
    dosya << satir << '\n';
}

Ozet ozetle(const std::string& dosyaAdi) {
    Ozet sonuc;
    std::ifstream dosya(dosyaAdi);
    std::string satir;
    while (std::getline(dosya, satir)) {
        if (satir.empty()) continue;
        std::istringstream akis(satir);
        std::string ad;
        int tutar = 0;
        if (akis >> ad >> tutar) {
            sonuc.kayit++;
            sonuc.toplam += tutar;
        } else {
            sonuc.atlanan++;
        }
    }
    return sonuc;
}

int main() {
    const std::string dosyaAdi = "harcama-ek.txt";
    std::remove(dosyaAdi.c_str());

    std::string satir;
    while (std::getline(std::cin, satir)) ekle(dosyaAdi, satir);

    const Ozet o = ozetle(dosyaAdi);
    std::remove(dosyaAdi.c_str());
    std::cout << "Kayıt: " << o.kayit << '\n'
              << "Toplam: " << o.toplam << '\n'
              << "Atlanan: " << o.atlanan << '\n';
}`),
      fark: "Her kayıt hemen dosyaya geçer; program yarıda kapanırsa önceki kayıtlar kalır. Dosya her satırda yeniden açıldığı için çok sayıda kayıtta yavaştır.",
    },
    oz: [
      "Yazma akışının tam olarak nerede kapandığını gösterebiliyorum.",
      "Bozuk satırdan sonraki kayıtların neden okunabildiğini açıklayabiliyorum.",
      "std::ios::app yazılmazsa dosyaya ne olacağını biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.yoklama",
    ad: "İki günün yoklamasını karşılaştırmak",
    sure: "25–35 dakika",
    senaryo:
      "Atölyenin iki gününde kapıda ad alındı. Bazıları aynı gün iki kez yazılmış. Kaç farklı kişi geldi, iki gün de gelenler kim, yalnız ilk gün gelenler kim?",
    hedefler: [
      "Yinelenen adları kendiliğinden eleyen kapsayıcıyı seçmek",
      "İki kümenin ortağını ve farkını bulmak",
      "Boş sonucu anlaşılır yazmak",
    ],
    dersler: [
      ["cpp.c07-parametre-donus", "Parametreler ve dönüş değerleri"],
      ["cpp.c16-vector", "vector"],
      ["cpp.c16-set", "set ve diğer kapsayıcılar"],
    ],
    ornekler: [
      {
        ad: "Yinelenen adlar",
        giris: "4 Ece Can Ece Ada\n3 Can Naz Ada",
        cikis: "Farklı kişi: 4\nİki gün: Ada Can\nYalnız ilk gün: Ece",
      },
      {
        ad: "Ortak kimse yok",
        giris: "2 Ece Can\n1 Naz",
        cikis: "Farklı kişi: 3\nİki gün: -\nYalnız ilk gün: Can Ece",
      },
    ],
    adimlar: [
      {
        ad: "Bir günü oku",
        gorev: "Önce sayı, sonra adlar gelir. Adları bir kümeye koy.",
        ipuclari: [
          "std::set aynı adı ikinci kez eklemez ve adları sıralı tutar.",
        ],
      },
      {
        ad: "Farklı kişileri say",
        gorev: "İki günü tek kümede birleştir.",
        ipuclari: ["İkinci günün adlarını ilk günün kopyasına ekle."],
      },
      {
        ad: "Ortakları ve farkı bul",
        gorev:
          "İlk günün her adı için ikinci günde olup olmadığına bak ve iki listeden birine ekle.",
        ipuclari: ["ikinci.contains(ad) yanıtı verir, kümeye bir şey eklemez."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <set>
#include <string>
#include <vector>

int main() {
    // 1) iki günün adlarını iki kümeye oku
    // 2) farklı kişi sayısını bul
    // 3) iki gün de gelenleri ve yalnız ilk gün gelenleri ayır
    // Liste boşsa "-" yazdır.
}`),
    hatalar: [
      {
        hata: "İki günün sayılarını toplamak",
        neden:
          "4 + 3 = 7 yazılan ad sayısıdır. Aynı kişi iki kez ve iki gün de yazılmış olabilir.",
      },
      {
        hata: "Her ad için ikinci listenin tamamını dolaşmak",
        neden:
          "Doğru sonuç verir ama iş n × m büyür. set içinde arama her seferinde yalnız birkaç karşılaştırma ister.",
      },
      {
        hata: "Büyük ve küçük harfli yazımı aynı sanmak",
        neden:
          "Ece ile ece iki ayrı metindir. Aynı sayılacaklarsa kümeye koymadan önce tek biçime çevrilmelidir.",
      },
    ],
    sinirlar: [
      "Bir gün kimse gelmemiş olabilir: sayı 0’dır.",
      "Yazdırılan adlar girdi sırasıyla değil, alfabetik gelir. Türkçe harflerin sırası sözlükteki gibi olmayabilir.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <set>
#include <string>
#include <vector>

std::set<std::string> gunuOku() {
    int n = 0;
    std::cin >> n;
    std::set<std::string> adlar;
    for (int i = 0; i < n; i++) {
        std::string ad;
        std::cin >> ad;
        adlar.insert(ad);
    }
    return adlar;
}

void yaz(const std::string& baslik, const std::vector<std::string>& liste) {
    std::cout << baslik << ":";
    if (liste.empty()) std::cout << " -";
    for (const std::string& ad : liste) std::cout << ' ' << ad;
    std::cout << '\n';
}

int main() {
    const std::set<std::string> ilk = gunuOku();
    const std::set<std::string> ikinci = gunuOku();

    std::set<std::string> hepsi = ilk;
    for (const std::string& ad : ikinci) hepsi.insert(ad);

    std::vector<std::string> ortak;
    std::vector<std::string> yalnizIlk;
    for (const std::string& ad : ilk) {
        if (ikinci.contains(ad)) {
            ortak.push_back(ad);
        } else {
            yalnizIlk.push_back(ad);
        }
    }

    std::cout << "Farklı kişi: " << hepsi.size() << '\n';
    yaz("İki gün", ortak);
    yaz("Yalnız ilk gün", yalnizIlk);
}`),
    alternatif: {
      ad: "Her kişinin geldiği günleri tek tabloda tutmak",
      kod: kod(String.raw`
#include <iostream>
#include <map>
#include <string>

struct Gunler {
    bool ilk = false;
    bool ikinci = false;
};

int main() {
    std::map<std::string, Gunler> kisiler;
    for (int gun = 1; gun <= 2; gun++) {
        int n = 0;
        std::cin >> n;
        for (int i = 0; i < n; i++) {
            std::string ad;
            std::cin >> ad;
            if (gun == 1) kisiler[ad].ilk = true;
            else kisiler[ad].ikinci = true;
        }
    }

    std::string ortak;
    std::string yalnizIlk;
    for (const auto& kayit : kisiler) {
        const Gunler& g = kayit.second;
        if (g.ilk && g.ikinci) ortak += " " + kayit.first;
        else if (g.ilk) yalnizIlk += " " + kayit.first;
    }

    std::cout << "Farklı kişi: " << kisiler.size() << '\n';
    std::cout << "İki gün:" << (ortak.empty() ? " -" : ortak) << '\n';
    std::cout << "Yalnız ilk gün:" << (yalnizIlk.empty() ? " -" : yalnizIlk)
              << '\n';
}`),
      fark: "Gün sayısı artarsa her kişi için bir sayaç ya da işaret eklemek yeter; kümelerle her gün çifti ayrı karşılaştırılırdı. İki gün için kümeli çözüm daha doğrudan okunur.",
    },
    oz: [
      "Yinelenen adın neden bir kez sayıldığını açıklayabiliyorum.",
      "Yalnız ikinci gün gelenleri de bulacak değişikliği yapabiliyorum.",
      "contains yerine [] kullanılan bir tabloda neyin yanlış gideceğini biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.calma-listesi",
    ad: "Çalma listesini düğümlerle kurmak",
    sure: "40–50 dakika",
    senaryo:
      "Çalma listesinde her şarkı bir sonrakini gösteriyor. Sona şarkı ekle, adı verilen ilk şarkıyı çıkar ve listeyi yazdır. Baştaki, ortadaki ve sondaki şarkıyı çıkarmak ayrı ayrı doğru çalışmalı.",
    hedefler: [
      "Düğümleri birbirine unique_ptr ile bağlamak",
      "Bağı doğru sırayla değiştirerek düğüm çıkarmak",
      "Listenin başındaki özel durumu ele almak",
    ],
    dersler: [
      ["cpp.c19-tasima", "Kopyalama ve taşıma (move semantics)"],
      ["cpp.c12-kapsulleme", "Kapsülleme"],
      ["cpp.c19-akilli-pointerlar", "Akıllı pointer'lar"],
      ["cpp.c21-bagli-liste", "Bağlı liste"],
    ],
    ornekler: [
      {
        ad: "Ortadan çıkarma",
        giris: "ekle gece ekle ruzgar ekle liman sil ruzgar yaz son",
        cikis: "gece > liman",
      },
      {
        ad: "Baştan çıkarma",
        giris: "ekle gece ekle liman sil gece yaz son",
        cikis: "liman",
      },
      {
        ad: "Olmayan şarkı ve boş liste",
        giris: "sil gece yaz son",
        cikis: "Yok: gece\n(boş)",
      },
    ],
    adimlar: [
      {
        ad: "Düğümü tanımla",
        gorev:
          "Sarki yapısında ad ve sonraki şarkının sahibi olan bir unique_ptr tut.",
        ipuclari: [
          "Bir düğümün tek sahibi vardır: ondan önceki düğüm ya da listenin başı.",
        ],
      },
      {
        ad: "Sona ekle",
        gorev: "Son düğümü bul ve yeni şarkıyı onun ardına bağla.",
        ipuclari: [
          "Dolaşırken sahip olmayan bir pointer kullan: Sarki* o = bas.get();",
          "Liste boşsa yeni düğüm baş olur.",
        ],
      },
      {
        ad: "Çıkar",
        gorev:
          "Çıkarılacak düğümden bir öncekini bul ve onu iki sonrakine bağla.",
        ipuclari: [
          "o->sonraki = std::move(o->sonraki->sonraki); aradaki düğümü bırakır ve onu yok eder.",
          "Baştaki düğümün öncesi yoktur; onu ayrı ele al.",
        ],
      },
      {
        ad: "Yazdır",
        gorev: "Adları “ > ” ile ayırarak yaz; liste boşsa (boş) yaz.",
        ipuclari: ["Ayırıcıyı yalnız sonraki düğüm varsa yazdır."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <memory>
#include <string>

struct Sarki {
    std::string ad;
    std::unique_ptr<Sarki> sonraki;
};

class CalmaListesi {
    std::unique_ptr<Sarki> bas;

public:
    // void ekle(const std::string& ad)
    // bool sil(const std::string& ad)
    // void yaz() const
};

int main() {
    CalmaListesi liste;
    std::string komut;
    std::string ad;
    while (std::cin >> komut && komut != "son") {
        // ekle AD, sil AD, yaz
    }
}`),
    hatalar: [
      {
        hata: "Dolaşırken unique_ptr’ı taşımak",
        neden:
          "auto o = std::move(bas) yazınca liste boşalır. Dolaşmak için sahip olmayan bir pointer yeter: bas.get().",
      },
      {
        hata: "Baştaki şarkıyı genel döngüyle çıkarmaya çalışmak",
        neden:
          "Döngü her zaman bir sonraki düğüme bakar; ilk düğüm hiç denenmez. Baş ayrı denetlenmelidir.",
      },
      {
        hata: "Boş listede bas->ad okumak",
        neden:
          "bas nullptr iken üyeye erişmek tanımsız davranıştır. Önce listenin boş olup olmadığına bak.",
      },
    ],
    sinirlar: [
      "Aynı ad iki kez varsa yalnız ilki çıkarılır.",
      "Tek şarkı çıkarılınca liste boş kalır ve yeniden ekleme çalışır.",
      "Çok uzun listede unique_ptr zinciri iç içe yıkılır ve yığını doldurabilir. Gerçek işte std::list ya da std::vector kullan.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <memory>
#include <string>

struct Sarki {
    std::string ad;
    std::unique_ptr<Sarki> sonraki;
};

class CalmaListesi {
    std::unique_ptr<Sarki> bas;

public:
    void ekle(const std::string& ad) {
        auto yeni = std::make_unique<Sarki>();
        yeni->ad = ad;
        if (!bas) {
            bas = std::move(yeni);
            return;
        }
        Sarki* o = bas.get();
        while (o->sonraki) o = o->sonraki.get();
        o->sonraki = std::move(yeni);
    }

    bool sil(const std::string& ad) {
        if (!bas) return false;
        if (bas->ad == ad) {
            bas = std::move(bas->sonraki);
            return true;
        }
        Sarki* o = bas.get();
        while (o->sonraki && o->sonraki->ad != ad) o = o->sonraki.get();
        if (!o->sonraki) return false;
        o->sonraki = std::move(o->sonraki->sonraki);
        return true;
    }

    void yaz() const {
        if (!bas) std::cout << "(boş)";
        for (const Sarki* o = bas.get(); o != nullptr; o = o->sonraki.get()) {
            std::cout << o->ad;
            if (o->sonraki) std::cout << " > ";
        }
        std::cout << '\n';
    }
};

int main() {
    CalmaListesi liste;
    std::string komut;
    std::string ad;
    while (std::cin >> komut && komut != "son") {
        if (komut == "yaz") {
            liste.yaz();
        } else if (std::cin >> ad) {
            if (komut == "ekle") liste.ekle(ad);
            if (komut == "sil" && !liste.sil(ad)) {
                std::cout << "Yok: " << ad << '\n';
            }
        }
    }
}`),
    alternatif: {
      ad: "Hazır std::list kullanmak",
      kod: kod(String.raw`
#include <algorithm>
#include <iostream>
#include <list>
#include <string>

int main() {
    std::list<std::string> liste;
    std::string komut;
    std::string ad;
    while (std::cin >> komut && komut != "son") {
        if (komut == "yaz") {
            if (liste.empty()) std::cout << "(boş)";
            for (auto it = liste.begin(); it != liste.end(); ++it) {
                if (it != liste.begin()) std::cout << " > ";
                std::cout << *it;
            }
            std::cout << '\n';
            continue;
        }
        std::cin >> ad;
        if (komut == "ekle") {
            liste.push_back(ad);
        } else if (komut == "sil") {
            auto yer = std::find(liste.begin(), liste.end(), ad);
            if (yer == liste.end()) std::cout << "Yok: " << ad << '\n';
            else liste.erase(yer);
        }
    }
}`),
      fark: "Bağları kitaplık yönetir, sona ekleme de listeyi dolaşmaz. Gerçek programda bunu seç; düğümleri elle bağlamak, içeride ne olduğunu öğrenmek içindir.",
    },
    oz: [
      "Ortadaki düğüm çıkarken hangi bağın değiştiğini çizebiliyorum.",
      "Çıkarılan düğümü kimin, ne zaman yok ettiğini söyleyebiliyorum.",
      "Tek düğümlü listede çıkarmayı elle izledim.",
    ],
  },
  {
    id: "cpp.uygulama.butce",
    ad: "Bütçeye uyan ürünleri hızlı bulmak",
    sure: "25–35 dakika",
    senaryo:
      "Fiyat listesi küçükten büyüğe sıralı. Müşterinin bütçesine kaç ürün sığıyor ve sığanların en pahalısı ne kadar? Bütün listeyi dolaşmadan bul.",
    hedefler: [
      "Sıralı listede aralığı her adımda yarıya indirmek",
      "Eşit fiyatların sonunu doğru bulmak",
      "Hiç ürün sığmayan durumu ayrı ele almak",
    ],
    dersler: [
      ["cpp.c05-while-dowhile", "while ve do-while"],
      ["cpp.c16-vector", "vector"],
      ["cpp.c22-arama", "Arama algoritmaları"],
    ],
    ornekler: [
      {
        ad: "Eşit fiyatlar",
        giris: "6 40 75 120 120 120 300\n120",
        cikis: "Sığan: 5\nEn pahalısı: 120",
      },
      {
        ad: "Arada kalan bütçe",
        giris: "6 40 75 120 120 120 300\n100",
        cikis: "Sığan: 2\nEn pahalısı: 75",
      },
      {
        ad: "Hiçbiri sığmıyor",
        giris: "3 40 75 120\n39",
        cikis: "Sığan: 0\nEn pahalısı: -",
      },
    ],
    adimlar: [
      {
        ad: "Aranan yeri tanımla",
        gorev:
          "“Bütçeden büyük ilk fiyatın yeri” kaç ürünün sığdığını neden doğrudan verir?",
        ipuclari: [
          "Yer 0’dan sayılır; 5 numaralı yerin önünde tam 5 ürün vardır.",
        ],
      },
      {
        ad: "Aralığı kur",
        gorev:
          "sol = 0 ve sag = boyut ile başla. Yanıt bu aralıkta bir yerdir.",
        ipuclari: ["Hiçbir fiyat büyük değilse yanıt boyutun kendisidir."],
      },
      {
        ad: "Yarıya indir",
        gorev:
          "Ortadaki fiyat bütçeye sığıyorsa sol tarafı, sığmıyorsa sağ tarafı daralt.",
        ipuclari: [
          "Sığıyorsa sol = orta + 1: yanıt kesinlikle ortadan sonradır.",
          "Sığmıyorsa sag = orta: yanıt orta olabilir, onu dışarıda bırakma.",
        ],
      },
      {
        ad: "Sonucu yaz",
        gorev: "Sığan ürün varsa en pahalısını, yoksa “-” yazdır.",
        ipuclari: ["En pahalısı, bulunan yerin bir önündedir."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> fiyatlar(n);
    for (int& f : fiyatlar) std::cin >> f;
    int butce = 0;
    std::cin >> butce;

    int sol = 0;
    int sag = n;
    // aralığı, bütçeden büyük ilk fiyatın yeri kalana dek daralt
}`),
    hatalar: [
      {
        hata: "Bütçeye eşit fiyat bulununca durmak",
        neden:
          "Eşit fiyatlardan birine rastlamak, sonuncusunu bulmak değildir. 120 liralık üç üründen ikisi sayılmayabilir.",
      },
      {
        hata: "Sığan ortada sol = orta yazmak",
        neden:
          "Aralık iki elemana inince orta yine sol olur, aralık daralmaz ve döngü bitmez.",
      },
      {
        hata: "Sonuç 0 iken fiyatlar[sonuc - 1] okumak",
        neden:
          "−1 numaralı eleman yoktur; tanımsız davranıştır. Önce hiç ürün sığmadı mı diye bak.",
      },
    ],
    sinirlar: [
      "Bütün ürünler sığıyorsa sonuç listenin boyutudur.",
      "Boş listede sonuç 0’dır.",
      "Liste sıralı değilse yöntem yanlış yanıt verir ve bunu haber vermez.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <vector>

int sigan(const std::vector<int>& fiyatlar, int butce) {
    int sol = 0;
    int sag = static_cast<int>(fiyatlar.size());
    while (sol < sag) {
        int orta = sol + (sag - sol) / 2;
        if (fiyatlar[orta] <= butce) {
            sol = orta + 1;
        } else {
            sag = orta;
        }
    }
    return sol;
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> fiyatlar(n);
    for (int& f : fiyatlar) std::cin >> f;
    int butce = 0;
    std::cin >> butce;

    const int adet = sigan(fiyatlar, butce);
    std::cout << "Sığan: " << adet << '\n';
    std::cout << "En pahalısı: ";
    if (adet == 0) {
        std::cout << "-\n";
    } else {
        std::cout << fiyatlar[adet - 1] << '\n';
    }
}`),
    alternatif: {
      ad: "std::upper_bound kullanmak",
      kod: kod(String.raw`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> fiyatlar(n);
    for (int& f : fiyatlar) std::cin >> f;
    int butce = 0;
    std::cin >> butce;

    auto ilkBuyuk =
        std::upper_bound(fiyatlar.begin(), fiyatlar.end(), butce);
    std::cout << "Sığan: " << ilkBuyuk - fiyatlar.begin() << '\n';
    std::cout << "En pahalısı: ";
    if (ilkBuyuk == fiyatlar.begin()) std::cout << "-\n";
    else std::cout << *(ilkBuyuk - 1) << '\n';
}`),
      fark: "upper_bound tam olarak “verilenden büyük ilk yer”i bulur; sınır hatası yapma olasılığı kalmaz. lower_bound seçilseydi bütçeye eşit fiyatlar dışarıda kalırdı.",
    },
    oz: [
      "120 bütçesi için sol, sag ve orta değerlerini elle izledim.",
      "Koşulda <= yerine < yazılırsa hangi örneğin bozulacağını biliyorum.",
      "Bir milyon fiyatta en çok yaklaşık 20 adım yeteceğini açıklayabiliyorum.",
    ],
  },
];
