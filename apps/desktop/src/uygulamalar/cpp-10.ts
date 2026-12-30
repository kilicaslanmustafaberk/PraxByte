/** C++ uygulamalı çalışmaları, onuncu bölüm (0.9.4): hata bildirme, şablon, static üye, derin kopya ve taşma. */
import { kod, type Uygulama } from "./tip.ts";

export const CPP_10: Uygulama[] = [
  {
    id: "cpp.uygulama.para-cekme",
    ad: "Bankamatik neden para vermedi?",
    sure: "30–40 dakika",
    senaryo:
      "Bankamatikte 1000 lira var ve en küçük banknot 50 lira. Hesap bakiyesi ile istenen tutarlar giriliyor. Para verilemiyorsa nedenini yaz ve bakiyeyi değiştirme. Denetim ile ekrana yazma ayrı fonksiyonlarda olsun.",
    hedefler: [
      "Bir işlemin neden olmadığını dönüş değeriyle bildirmek",
      "Başarısız işlemde veriyi hiç değiştirmemek",
      "Beklenen durum ile beklenmeyen hatayı ayırmak",
    ],
    dersler: [
      ["cpp.c04-switch-case", "switch case"],
      ["cpp.c11-enum", "enum class"],
      ["cpp.c15-hata-stratejileri", "Hata bildirme yolları"],
    ],
    ornekler: [
      {
        ad: "Dört istek",
        giris: "700 200 30 600 500",
        cikis:
          "200: verildi, kalan 500\n30: 50 liranın katı olmalı\n600: bakiye yetersiz\n500: verildi, kalan 0",
      },
      {
        ad: "Makinede para yok",
        giris: "5000 800 300",
        cikis: "800: verildi, kalan 4200\n300: makinede yeterli para yok",
      },
    ],
    adimlar: [
      {
        ad: "Sonuçları adlandır",
        gorev:
          "Olabilecek sonuçları bir enum class içinde topla: verildi, tutar geçersiz, bakiye yetersiz, makine boş.",
        ipuclari: ["true ve false, dört durumu birbirinden ayıramaz."],
      },
      {
        ad: "Denetle ve çek",
        gorev:
          "cek fonksiyonu önce bütün koşullara baksın, yalnız hepsi uygunsa bakiyeyi azaltsın.",
        ipuclari: [
          "Bakiye ve makinedeki para değişeceği için parametreleri & ile al.",
          "Sıra: tutar, bakiye, makine.",
        ],
      },
      {
        ad: "Sonucu yaz",
        gorev: "main’de dönen sonuca göre iletiyi yaz.",
        ipuclari: ["switch içinde her durumun ardına break koy."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

enum class Sonuc { Verildi, GecersizTutar, BakiyeYetersiz, MakineBos };

Sonuc cek(int& bakiye, int& makine, int tutar) {
    // koşullara bak; uygunsa ikisini de azalt
    return Sonuc::GecersizTutar;
}

int main() {
    int bakiye = 0, makine = 1000, tutar = 0;
    std::cin >> bakiye;
    while (std::cin >> tutar) {
        // cek'i çağır ve sonucu yaz
    }
}`),
    hatalar: [
      {
        hata: "Bakiyeyi denetimlerden önce azaltmak",
        neden:
          "Makinede para yoksa hesaptan para düşer ama müşteri para alamaz. Önce denetle, sonra değiştir.",
      },
      {
        hata: "Parametreleri & olmadan almak",
        neden:
          "Fonksiyon kopyaları azaltır; main’deki bakiye hiç değişmez ve sınırsız para çekilir.",
      },
      {
        hata: "Bakiye yetersizliğinde istisna fırlatmak",
        neden:
          "Bu her gün karşılaşılan olağan bir sonuçtur. Dönüş değeri akışı daha açık gösterir; istisna, işin sürdürülemeyeceği durumlara kalsın.",
      },
    ],
    sinirlar: [
      "0 ve eksi tutar geçersizdir.",
      "Birden çok neden varsa yalnız ilki yazılır: tutar, bakiye, makine sırasıyla.",
    ],
    cozum: kod(String.raw`
#include <iostream>

enum class Sonuc { Verildi, GecersizTutar, BakiyeYetersiz, MakineBos };

Sonuc cek(int& bakiye, int& makine, int tutar) {
    if (tutar <= 0 || tutar % 50 != 0) return Sonuc::GecersizTutar;
    if (tutar > bakiye) return Sonuc::BakiyeYetersiz;
    if (tutar > makine) return Sonuc::MakineBos;
    bakiye -= tutar;
    makine -= tutar;
    return Sonuc::Verildi;
}

int main() {
    int bakiye = 0, makine = 1000, tutar = 0;
    std::cin >> bakiye;
    while (std::cin >> tutar) {
        std::cout << tutar << ": ";
        switch (cek(bakiye, makine, tutar)) {
        case Sonuc::Verildi:
            std::cout << "verildi, kalan " << bakiye << '\n';
            break;
        case Sonuc::GecersizTutar:
            std::cout << "50 liranın katı olmalı\n";
            break;
        case Sonuc::BakiyeYetersiz:
            std::cout << "bakiye yetersiz\n";
            break;
        case Sonuc::MakineBos:
            std::cout << "makinede yeterli para yok\n";
            break;
        }
    }
}`),
    alternatif: {
      ad: "Nedeni metin olarak döndürmek",
      kod: kod(String.raw`
#include <iostream>
#include <string>

std::string engel(int bakiye, int makine, int tutar) {
    if (tutar <= 0 || tutar % 50 != 0) return "50 liranın katı olmalı";
    if (tutar > bakiye) return "bakiye yetersiz";
    if (tutar > makine) return "makinede yeterli para yok";
    return "";
}

int main() {
    int bakiye = 0, makine = 1000, tutar = 0;
    std::cin >> bakiye;
    while (std::cin >> tutar) {
        std::string neden = engel(bakiye, makine, tutar);
        std::cout << tutar << ": ";
        if (!neden.empty()) {
            std::cout << neden << '\n';
            continue;
        }
        bakiye -= tutar;
        makine -= tutar;
        std::cout << "verildi, kalan " << bakiye << '\n';
    }
}`),
      fark: "Kısadır ve switch istemez. Ama program nedene göre başka bir iş yapacaksa metin karşılaştırmak zorunda kalır; iletiyi değiştirmek o kodu bozar. enum class’ta neden ile gösterilen metin ayrıdır.",
    },
    oz: [
      "Başarısız istekten sonra bakiyenin aynı kaldığını gördüm.",
      "Bakiyenin tamamını çekmeyi denedim.",
      "Yeni bir neden eklemek için hangi satırların değişeceğini biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.en-kucuk-buyuk",
    ad: "Tek fonksiyon, iki tür veri",
    sure: "25–35 dakika",
    senaryo:
      "Hava istasyonu iki liste gönderiyor: sıcaklıklar ve gözlemci adları. İkisi için de en küçüğü ve en büyüğü yaz; adlarda bu, alfabe sırasıdır. Aynı aramayı iki kez yazmadan, tek şablonla çöz.",
    hedefler: [
      "Türden bağımsız bir fonksiyon yazmak",
      "Şablonun türden ne beklediğini söylemek",
      "Boş listeyi ayrıca ele almak",
    ],
    dersler: [
      ["cpp.c06-string-temel", "string ile metin"],
      ["cpp.c16-vector", "vector"],
      ["cpp.c18-fonksiyon-sablonu", "Fonksiyon şablonları"],
    ],
    ornekler: [
      {
        ad: "Sayı ve ad",
        giris: "3 21.5 -4 18\n2 Deniz Ayla",
        cikis: "-4 ile 21.5 arası\nAyla ile Deniz arası",
      },
      {
        ad: "Boş liste",
        giris: "0\n1 Can",
        cikis: "Kayıt yok\nCan ile Can arası",
      },
    ],
    adimlar: [
      {
        ad: "Önce sayılarla yaz",
        gorev:
          "vector<double> alan ve en küçük ile en büyüğü yazan aralikYaz fonksiyonunu yaz.",
        ipuclari: ["İkisini de listenin ilk öğesiyle başlat, 0 ile değil."],
      },
      {
        ad: "Şablona çevir",
        gorev: "double geçen yerleri T yap ve adlarla da dene.",
        ipuclari: [
          "template <typename T> void aralikYaz(const std::vector<T>& v)",
          "T’yi çağrıda yazman gerekmez; derleyici parametreden bulur.",
        ],
      },
      {
        ad: "Okumayı da ortaklaştır",
        gorev: "Adet ve öğeleri okuyan ikinci bir şablon yaz.",
        ipuclari: [
          "Dönüş türünde geçen T parametreden bulunamaz; oku<double>() diye yazılır.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <string>
#include <vector>

template <typename T>
void aralikYaz(const std::vector<T>& v) {
    // boşsa "Kayıt yok"; değilse en küçük ile en büyük
}

int main() {
    // iki listeyi oku ve yazdır
}`),
    hatalar: [
      {
        hata: "En küçüğü T enKucuk = 0 ile başlatmak",
        neden:
          "Metin 0 ile başlatılamaz, kod adlar için bozulur. Sayılarda da bütün değerler artıysa sonuç yanlışlıkla 0 kalır.",
      },
      {
        hata: "Boş listede v[0] okumak",
        neden:
          "Olmayan öğe okunur; bu tanımsız davranıştır. Önce empty() ile bak.",
      },
      {
        hata: "Şablonu her tür için ayrıca kopyalamak",
        neden:
          "Hata düzeltirken kopyalardan biri unutulur. Derleyici gereken her türü tek şablondan kendisi üretir.",
      },
    ],
    sinirlar: [
      "T, < ile karşılaştırılabilmeli ve << ile yazdırılabilmelidir. Değilse kod derlenmez.",
      "Metinler bayt sırasına göre karşılaştırılır; Ç, Ş gibi harfler Z’den sonra gelir.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <string>
#include <vector>

template <typename T>
std::vector<T> oku() {
    int adet = 0;
    std::cin >> adet;
    std::vector<T> v;
    T deger;
    for (int i = 0; i < adet && std::cin >> deger; ++i) v.push_back(deger);
    return v;
}

template <typename T>
void aralikYaz(const std::vector<T>& v) {
    if (v.empty()) {
        std::cout << "Kayıt yok\n";
        return;
    }
    T enKucuk = v[0], enBuyuk = v[0];
    for (const T& x : v) {
        if (x < enKucuk) enKucuk = x;
        if (enBuyuk < x) enBuyuk = x;
    }
    std::cout << enKucuk << " ile " << enBuyuk << " arası\n";
}

int main() {
    aralikYaz(oku<double>());
    aralikYaz(oku<std::string>());
}`),
    alternatif: {
      ad: "std::minmax_element ile",
      kod: kod(String.raw`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

template <typename T>
void okuVeYaz() {
    int adet = 0;
    std::cin >> adet;
    std::vector<T> v;
    T deger;
    for (int i = 0; i < adet && std::cin >> deger; ++i) v.push_back(deger);

    auto [enKucuk, enBuyuk] = std::minmax_element(v.begin(), v.end());
    if (enKucuk == v.end()) std::cout << "Kayıt yok\n";
    else std::cout << *enKucuk << " ile " << *enBuyuk << " arası\n";
}

int main() {
    okuVeYaz<double>();
    okuVeYaz<std::string>();
}`),
      fark: "Arama döngüsü kütüphaneden gelir ve listeyi tek kez gezer. Sonuç değer değil konumdur; boş listede ikisi de end() olur ve * ile okunmamalıdır.",
    },
    oz: [
      "Bütün sıcaklıkları eksi olan bir liste denedim.",
      "aralikYaz için derleyicinin kaç ayrı fonksiyon ürettiğini söyleyebiliyorum.",
      "Karşılaştırılamayan bir türle çağırınca hatanın derlemede çıktığını biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.sira-fisi",
    ad: "Sıra numarası veren makine",
    sure: "25–35 dakika",
    senaryo:
      "Şubede gelen her müşteriye sıradaki numara veriliyor. Numarayı fişi oluşturan kod değil, Fis sınıfının kendisi üretsin. Gün sonunda kaç fiş kesildiği sorulabilsin.",
    hedefler: [
      "Bütün nesnelerin paylaştığı bir üye tanımlamak",
      "Nesne oluşurken ona benzersiz numara vermek",
      "Nesne olmadan çağrılan üye fonksiyon yazmak",
    ],
    dersler: [
      ["cpp.c12-constructor-destructor", "Constructor ve destructor"],
      ["cpp.c12-statik-uyeler", "static üyeler"],
      ["cpp.c16-vector", "vector"],
    ],
    ornekler: [
      {
        ad: "Üç müşteri",
        giris: "Ada Bora Can",
        cikis: "1 Ada\n2 Bora\n3 Can\nKesilen fiş: 3",
      },
      { ad: "Müşteri yok", giris: "", cikis: "Kesilen fiş: 0" },
    ],
    adimlar: [
      {
        ad: "Fişi tanımla",
        gorev: "Ad ve numara tutan Fis sınıfını yaz. Numara nereden gelecek?",
        ipuclari: [
          "Dışarıdan verilen numara unutulabilir ya da iki kez kullanılabilir.",
        ],
      },
      {
        ad: "Ortak sayacı ekle",
        gorev: "Bütün fişlerin paylaştığı kesilen üyesini ekle.",
        ipuclari: [
          "inline static int kesilen = 0; yazınca sınıfın dışında ayrıca tanım gerekmez.",
          "Constructor’da numara için ++kesilen kullan.",
        ],
      },
      {
        ad: "Toplamı sor",
        gorev:
          "Hiç fiş nesnesi olmasa da çağrılabilen toplam fonksiyonunu ekle.",
        ipuclari: ["static int toplam() ve Fis::toplam()"],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <string>

class Fis {
public:
    explicit Fis(const std::string& ad) : ad_(ad) {
        // numarayı ver
    }
    void yaz() const { std::cout << no_ << ' ' << ad_ << '\n'; }

private:
    int no_ = 0;
    std::string ad_;
};

int main() {
    std::string ad;
    while (std::cin >> ad) {
        Fis f(ad);
        f.yaz();
    }
}`),
    hatalar: [
      {
        hata: "Sayacı static yapmamak",
        neden:
          "Her fişin kendi sayacı olur ve hepsi 0’dan başlar. Bütün müşteriler 1 numarayı alır.",
      },
      {
        hata: "static fonksiyonda no_ kullanmak",
        neden:
          "static fonksiyon belirli bir nesneye ait değildir; hangi fişin numarası olduğu bilinmez ve kod derlenmez.",
      },
      {
        hata: "Kopyalanan fişin yeni numara alacağını sanmak",
        neden:
          "Kopyalama başka bir constructor kullanır ve no_ değerini aynen kopyalar. İki fiş aynı numarayı taşır.",
      },
    ],
    sinirlar: [
      "Program kapanınca sayaç sıfırlanır. Günün kalanında sürmesi gerekiyorsa sayı dosyaya yazılmalıdır.",
      "Fiş nesnesi yok olunca toplam azalmaz; kesilen fiş sayısı geçmişi gösterir.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <string>

class Fis {
public:
    explicit Fis(const std::string& ad) : no_(++kesilen), ad_(ad) {}
    void yaz() const { std::cout << no_ << ' ' << ad_ << '\n'; }
    static int toplam() { return kesilen; }

private:
    inline static int kesilen = 0;
    int no_;
    std::string ad_;
};

int main() {
    std::string ad;
    while (std::cin >> ad) {
        Fis f(ad);
        f.yaz();
    }
    std::cout << "Kesilen fiş: " << Fis::toplam() << '\n';
}`),
    alternatif: {
      ad: "Sayacı makine nesnesinde tutmak",
      kod: kod(String.raw`
#include <iostream>
#include <string>

struct Fis {
    int no = 0;
    std::string ad;
};

class Makine {
public:
    Fis kes(const std::string& ad) { return Fis{++kesilen_, ad}; }
    int toplam() const { return kesilen_; }

private:
    int kesilen_ = 0;
};

int main() {
    Makine makine;
    std::string ad;
    while (std::cin >> ad) {
        Fis f = makine.kes(ad);
        std::cout << f.no << ' ' << f.ad << '\n';
    }
    std::cout << "Kesilen fiş: " << makine.toplam() << '\n';
}`),
      fark: "Her makinenin kendi sırası olur; iki şube aynı programda ayrı ayrı 1’den başlayabilir. Test etmek de kolaydır, çünkü her testte yeni makine kurulur. static sayaç programın tamamında tektir.",
    },
    oz: [
      "Sayacı static yapmadan ne olduğunu denedim.",
      "Fis::toplam() çağrısının neden nesne istemediğini açıklayabiliyorum.",
      "İki ayrı gişe için hangi çözümü seçeceğimi ve nedenini söyleyebiliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.cizim-yedegi",
    ad: "Çizimin yedeğini almak",
    sure: "40–50 dakika",
    senaryo:
      "Bir satırlık çizimin noktaları ayrılmış bellekte duruyor. Kullanıcı bir noktayı değiştirmeden önce yedek alıyor, beğenmezse yedeğe dönüyor. Yedek gerçekten ayrı olmalı ve ayrılan bellek yalnız bir kez geri verilmeli.",
    hedefler: [
      "Adresi kopyalamak ile veriyi kopyalamak arasındaki farkı görmek",
      "Destructor, kopya constructor ve kopya atamayı birlikte yazmak",
      "Belleği kendi yönetmeyen daha kısa çözümü tanımak",
    ],
    dersler: [
      ["cpp.c10-dinamik-bellek", "new ve delete"],
      ["cpp.c12-constructor-destructor", "Constructor ve destructor"],
      ["cpp.c19-sifir-uc-bes", "Sıfır, üç ve beş kuralı"],
    ],
    ornekler: [
      {
        ad: "Boya ve geri dön",
        giris: "5 2",
        cikis: "Çizim: ..#..\nYedek: .....\nGeri: .....",
      },
      {
        ad: "Çizimin dışı",
        giris: "3 7",
        cikis: "Çizim: ...\nYedek: ...\nGeri: ...",
      },
    ],
    adimlar: [
      {
        ad: "Belleği ayır ve geri ver",
        gorev:
          "Constructor new char[boy] ile yer ayırsın, destructor delete[] ile geri versin.",
        ipuclari: ["Bütün noktaları '.' ile doldur."],
      },
      {
        ad: "Kopyayı düşün",
        gorev:
          "Kopya constructor yazmadan Cizim yedek = cizim; dersen iki nesne neyi paylaşır?",
        ipuclari: [
          "Yalnız adres kopyalanır; ikisi de aynı noktaları gösterir.",
          "İki destructor aynı belleği geri vermeye çalışır.",
        ],
      },
      {
        ad: "Derin kopya yaz",
        gorev: "Yeni yer ayırıp noktaları tek tek kopyala.",
        ipuclari: ["Cizim(const Cizim& o) : Cizim(o.boy_) { … }"],
      },
      {
        ad: "Atamayı yaz",
        gorev:
          "cizim = yedek; için eski belleği geri ver, yenisini al. Kendine atamayı da düşün.",
        ipuclari: [
          "Parametreyi değer olarak al ve std::swap ile içerikleri değiştir. Eski bellek, parametre yok olurken geri verilir.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

class Cizim {
public:
    explicit Cizim(int boy) : boy_(boy), nokta_(new char[boy]) {
        for (int i = 0; i < boy_; ++i) nokta_[i] = '.';
    }
    ~Cizim() { delete[] nokta_; }
    // kopya constructor ve kopya atama

    void boya(int yer) {
        if (yer >= 0 && yer < boy_) nokta_[yer] = '#';
    }
    void yaz() const {
        for (int i = 0; i < boy_; ++i) std::cout << nokta_[i];
        std::cout << '\n';
    }

private:
    int boy_;
    char* nokta_;
};

int main() {
    int boy = 0, yer = 0;
    std::cin >> boy >> yer;
    Cizim cizim(boy);
    // yedek al, boya, ikisini yaz, yedeğe dön
}`),
    hatalar: [
      {
        hata: "Kopyalamayı derleyiciye bırakmak",
        neden:
          "Hazır kopya yalnız adresi alır. Çizimi boyayınca yedek de değişir; sonunda aynı bellek iki kez geri verilir ve program çökebilir.",
      },
      {
        hata: "delete[] yerine delete yazmak",
        neden:
          "new[] ile ayrılan bellek delete[] ile geri verilir. Karıştırmak tanımsız davranıştır.",
      },
      {
        hata: "Atamada önce kendi belleğini silmek",
        neden:
          "cizim = cizim; satırında kaynak da silinmiş olur. Önce kopyala, sonra değiştir.",
      },
    ],
    sinirlar: [
      "Çizimin dışındaki yer yok sayılır.",
      "Boy 1 ya da daha büyük olmalıdır.",
      "Günlük kodda std::vector ya da std::string kullan. Bu çalışma onların senin yerine ne yaptığını gösterir.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <utility>

class Cizim {
public:
    explicit Cizim(int boy) : boy_(boy), nokta_(new char[boy]) {
        for (int i = 0; i < boy_; ++i) nokta_[i] = '.';
    }
    ~Cizim() { delete[] nokta_; }
    Cizim(const Cizim& o) : Cizim(o.boy_) {
        for (int i = 0; i < boy_; ++i) nokta_[i] = o.nokta_[i];
    }
    Cizim& operator=(Cizim o) {
        std::swap(boy_, o.boy_);
        std::swap(nokta_, o.nokta_);
        return *this;
    }

    void boya(int yer) {
        if (yer >= 0 && yer < boy_) nokta_[yer] = '#';
    }
    void yaz() const {
        for (int i = 0; i < boy_; ++i) std::cout << nokta_[i];
        std::cout << '\n';
    }

private:
    int boy_;
    char* nokta_;
};

int main() {
    int boy = 0, yer = 0;
    std::cin >> boy >> yer;
    Cizim cizim(boy);
    Cizim yedek = cizim;
    cizim.boya(yer);
    std::cout << "Çizim: ";
    cizim.yaz();
    std::cout << "Yedek: ";
    yedek.yaz();
    cizim = yedek;
    std::cout << "Geri: ";
    cizim.yaz();
}`),
    alternatif: {
      ad: "Sıfır kuralı: belleği string’e bırakmak",
      kod: kod(String.raw`
#include <iostream>
#include <string>

class Cizim {
public:
    explicit Cizim(int boy) : nokta_(boy, '.') {}
    void boya(int yer) {
        if (yer >= 0 && yer < static_cast<int>(nokta_.size())) nokta_[yer] = '#';
    }
    void yaz() const { std::cout << nokta_ << '\n'; }

private:
    std::string nokta_;
};

int main() {
    int boy = 0, yer = 0;
    std::cin >> boy >> yer;
    Cizim cizim(boy);
    Cizim yedek = cizim;
    cizim.boya(yer);
    std::cout << "Çizim: ";
    cizim.yaz();
    std::cout << "Yedek: ";
    yedek.yaz();
    cizim = yedek;
    std::cout << "Geri: ";
    cizim.yaz();
}`),
      fark: "string kendi verisini doğru kopyalar ve geri verir; sınıfa destructor ya da kopya fonksiyonu yazılmaz. Gerçek projede bunu seç. new ile yazılan çözüm, belleği doğrudan yönetmen gerektiğinde ne yapacağını gösterir.",
    },
    oz: [
      "Kopya constructor olmadan yedeğin neden değiştiğini çizerek açıklayabiliyorum.",
      "Program boyunca kaç new[] ve kaç delete[] çalıştığını sayabiliyorum.",
      "Sıfır kuralının ne zaman yettiğini biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.tasmayan-sayac",
    ad: "Taşmadan toplayan sayaç",
    sure: "25–35 dakika",
    senaryo:
      "Bir video sitesinde izlenme sayıları int ile toplanıyor. Toplam int sınırını aşarsa sonuca güvenilemez. Taşma olmadan önce fark edip o sayıyı ekleme ve kullanıcıya haber ver.",
    hedefler: [
      "int’in alabileceği en büyük değeri bilmek",
      "Taşmayı olmadan önce denetlemek",
      "Tanımsız davranışa güvenmemek",
    ],
    dersler: [
      ["cpp.c02-veri-turleri", "Temel veri türleri"],
      ["cpp.c07-parametre-donus", "Parametreler ve return"],
      ["cpp.c23-tanimsiz-davranis", "Tanımsız davranış ve güvenli kod"],
    ],
    ornekler: [
      {
        ad: "Sığan toplam",
        giris: "1500000000 600000000",
        cikis: "Toplam: 2100000000",
      },
      {
        ad: "Taşma",
        giris: "2000000000 200000000 100000000",
        cikis: "200000000 eklenemedi\nToplam: 2100000000",
      },
    ],
    adimlar: [
      {
        ad: "Sınırı bul",
        gorev: "int’in en büyük değerini yazdır.",
        ipuclari: [
          "std::numeric_limits<int>::max() ve <limits>",
          "Bugünün bilgisayarlarında çoğunlukla 2147483647’dir.",
        ],
      },
      {
        ad: "Koşulu kur",
        gorev:
          "toplam + ek sığar mı sorusunu, toplama yapmadan nasıl sorarsın?",
        ipuclari: [
          "Eşitsizliği düzenle: ek > enBuyuk - toplam ise sığmaz.",
          "Sayılar eksi değilse enBuyuk - toplam taşmaz.",
        ],
      },
      {
        ad: "Güvenle ekle",
        gorev:
          "Sığmıyorsa ileti yaz ve toplamı değiştirme; sığıyorsa ekle. Eksi sayıları da kabul etme.",
        ipuclari: ["ekle fonksiyonu eklenip eklenmediğini bool ile bildirsin."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <limits>

bool ekle(int& toplam, int ek) {
    // sığmıyorsa false; sığıyorsa ekle ve true
    return false;
}

int main() {
    int toplam = 0, ek = 0;
    while (std::cin >> ek) {
        // ekle; olmadıysa bildir
    }
    std::cout << "Toplam: " << toplam << '\n';
}`),
    hatalar: [
      {
        hata: "toplam + ek < toplam diye denetlemek",
        neden:
          "Denetim taşmayı yaptıktan sonra soruyor. İşaretli taşma tanımsız davranıştır; derleyici bu koşulu her zaman yanlış sayıp silebilir.",
      },
      {
        hata: "Sonucu long long değişkene yazmak",
        neden:
          "long long t = toplam + ek; satırında toplama yine int ile yapılır ve taşar. Önce işlenenlerden birini çevir.",
      },
      {
        hata: "Taşınca eksi sayı çıkacağına güvenmek",
        neden:
          "Bu yalnız sık görülen bir sonuçtur, C++’ın verdiği bir söz değildir. Aynı kod başka ayarlarla başka davranabilir.",
      },
    ],
    sinirlar: [
      "Eksi izlenme sayısı eklenmez, o da bildirilir.",
      "Sığmayan sayı atlanır ama sonrakiler sığıyorsa eklenir.",
      "int’e hiç sığmayan bir girdi okuma hatası verir ve okuma orada biter.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <limits>

bool ekle(int& toplam, int ek) {
    if (ek < 0) return false;
    if (ek > std::numeric_limits<int>::max() - toplam) return false;
    toplam += ek;
    return true;
}

int main() {
    int toplam = 0, ek = 0;
    while (std::cin >> ek) {
        if (!ekle(toplam, ek)) std::cout << ek << " eklenemedi\n";
    }
    std::cout << "Toplam: " << toplam << '\n';
}`),
    alternatif: {
      ad: "Daha geniş türde toplayıp bakmak",
      kod: kod(String.raw`
#include <iostream>
#include <limits>

int main() {
    int toplam = 0, ek = 0;
    while (std::cin >> ek) {
        long long yeni = static_cast<long long>(toplam) + ek;
        if (ek < 0 || yeni > std::numeric_limits<int>::max())
            std::cout << ek << " eklenemedi\n";
        else
            toplam = static_cast<int>(yeni);
    }
    std::cout << "Toplam: " << toplam << '\n';
}`),
      fark: "Koşul düz okunur, eşitsizliği ters çevirmek gerekmez. Daha geniş bir tür bulunmasına dayanır; long long toplarken aynı yöntem kullanılamaz, ilk çözümdeki çıkarma her türde çalışır.",
    },
    oz: [
      "Toplamı tam 2147483647 yapıp bir sonraki 1’in eklenmediğini gördüm.",
      "Denetimin neden toplamadan önce yapıldığını açıklayabiliyorum.",
      "Eksi bir sayı denedim.",
    ],
  },
];
