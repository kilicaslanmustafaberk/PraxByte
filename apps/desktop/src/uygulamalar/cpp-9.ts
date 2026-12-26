/** C++ uygulamalı çalışmaları, dokuzuncu bölüm (0.9.4): metin, tablo, variant, ranges ve karma tablo. */
import { kod, type Uygulama } from "./tip.ts";

export const CPP_9: Uygulama[] = [
  {
    id: "cpp.uygulama.sifre",
    ad: "Bu şifre yeterli mi?",
    sure: "20–30 dakika",
    senaryo:
      "Kayıt formu şifrede en az 8 karakter, bir rakam ve bir büyük harf istiyor. Kullanıcıya yalnız “olmadı” demek yerine hangi kuralın eksik kaldığını yaz.",
    hedefler: [
      "Bir metni karakter karakter gezmek",
      "Karakterin türünü hazır fonksiyonlarla sormak",
      "Bütün eksikleri tek seferde bildirmek",
    ],
    dersler: [
      ["cpp.c05-for-dongusu", "for döngüsü"],
      ["cpp.c06-karakterler", "Karakterler"],
      ["cpp.c06-string-temel", "string ile metin"],
    ],
    ornekler: [
      { ad: "Uygun", giris: "Ankara2026", cikis: "Uygun" },
      {
        ad: "Üç eksik",
        giris: "abc",
        cikis:
          "En az 8 karakter gerekli\nEn az bir rakam gerekli\nEn az bir büyük harf gerekli",
      },
      {
        ad: "Bir eksik",
        giris: "ankara2026",
        cikis: "En az bir büyük harf gerekli",
      },
    ],
    adimlar: [
      {
        ad: "Uzunluğu denetle",
        gorev: "Şifreyi oku ve 8 karakterden kısaysa ilk iletiyi yaz.",
        ipuclari: ["sifre.size() karakter sayısını verir."],
      },
      {
        ad: "Karakterleri gez",
        gorev:
          "Rakam ve büyük harf bulunup bulunmadığını iki bool değişkende tut.",
        ipuclari: [
          "İkisi de false ile başlar; aranan bulununca true olur.",
          "<cctype> içindeki std::isdigit ve std::isupper kullanılabilir.",
        ],
      },
      {
        ad: "Eksikleri yaz",
        gorev: "Her eksik için ayrı ileti, hiç eksik yoksa “Uygun” yaz.",
        ipuclari: ["else if kullanırsan yalnız ilk eksik yazılır."],
      },
    ],
    baslangic: kod(String.raw`
#include <cctype>
#include <iostream>
#include <string>

int main() {
    std::string sifre;
    std::cin >> sifre;
    bool rakam = false, buyuk = false;
    // karakterleri gez, eksik kuralları yaz
}`),
    hatalar: [
      {
        hata: "Döngüde else ile bulunanı geri silmek",
        neden:
          "rakam = false; satırı her harfte yeniden çalışır. Sonuç yalnız son karaktere bağlı kalır.",
      },
      {
        hata: "Kuralları else if ile bağlamak",
        neden:
          "Kullanıcı bir eksiği düzeltir, sonra ikincisini öğrenir. Bağımsız kurallar için ayrı if kullan.",
      },
      {
        hata: "std::isdigit(c) çağrısına char’ı doğrudan vermek",
        neden:
          "Türkçe harflerin baytları char içinde eksi değer olabilir; bu fonksiyonlar eksi değerle tanımsız davranır. Önce unsigned char’a çevir.",
      },
    ],
    sinirlar: [
      "Tam 8 karakter yeterlidir.",
      "Ş ve ğ gibi harfler UTF-8’de iki bayttır. size() onları iki sayar, std::isupper da büyük harf saymaz.",
      "Gerçek uygulamalarda şifre ekrana yazılmaz ve düz metin olarak saklanmaz.",
    ],
    cozum: kod(String.raw`
#include <cctype>
#include <iostream>
#include <string>

int main() {
    std::string sifre;
    std::cin >> sifre;

    bool rakam = false, buyuk = false;
    for (char c : sifre) {
        unsigned char u = static_cast<unsigned char>(c);
        if (std::isdigit(u)) rakam = true;
        if (std::isupper(u)) buyuk = true;
    }

    bool uygun = true;
    if (sifre.size() < 8) {
        std::cout << "En az 8 karakter gerekli\n";
        uygun = false;
    }
    if (!rakam) {
        std::cout << "En az bir rakam gerekli\n";
        uygun = false;
    }
    if (!buyuk) {
        std::cout << "En az bir büyük harf gerekli\n";
        uygun = false;
    }
    if (uygun) std::cout << "Uygun\n";
}`),
    alternatif: {
      ad: "Eksikleri metinde biriktirmek",
      kod: kod(String.raw`
#include <iostream>
#include <string>

int main() {
    std::string sifre;
    std::cin >> sifre;

    int rakam = 0, buyuk = 0;
    for (char c : sifre) {
        if (c >= '0' && c <= '9') ++rakam;
        if (c >= 'A' && c <= 'Z') ++buyuk;
    }

    std::string eksik;
    if (sifre.size() < 8) eksik += "En az 8 karakter gerekli\n";
    if (rakam == 0) eksik += "En az bir rakam gerekli\n";
    if (buyuk == 0) eksik += "En az bir büyük harf gerekli\n";

    if (eksik.empty()) std::cout << "Uygun\n";
    else std::cout << eksik;
}`),
      fark: "Ayrı bir uygun değişkeni gerekmez; metnin boş olması yeterlidir. Karşılaştırma yalnız İngilizce harflere bakar ve kütüphane fonksiyonu istemez. Sayaç tuttuğu için kuralı “en az iki rakam” yapmak kolaydır.",
    },
    oz: [
      "Yalnız son karakteri rakam olan ve olmayan iki şifre denedim.",
      "7, 8 ve 9 karakterlik şifreleri denedim.",
      "Üç iletinin birlikte çıkabildiğini gördüm.",
    ],
  },
  {
    id: "cpp.uygulama.kargo-etiketi",
    ad: "Kargo etiketi yazdırma",
    sure: "20–30 dakika",
    senaryo:
      "Görevli önce paket sayısını, sonra alıcının adını ve adresini ayrı satırlarda giriyor. Her paket için sıra numaralı bir etiket yazdır. Ad ve adreste boşluk bulunabilir.",
    hedefler: [
      "Boşluk içeren bir satırın tamamını okumak",
      "Sayıdan sonra kalan satır sonunu temizlemek",
      "Aynı bilgiyi döngüyle birkaç kez yazdırmak",
    ],
    dersler: [
      ["cpp.c02-cin", "cin ile kullanıcı girdisi"],
      ["cpp.c05-for-dongusu", "for döngüsü"],
      ["cpp.c06-getline", "getline ile satır okuma"],
    ],
    ornekler: [
      {
        ad: "İki paket",
        giris: "2\nAyşe Yılmaz\nGül Sokak No 5",
        cikis:
          "Paket 1/2\nAyşe Yılmaz\nGül Sokak No 5\nPaket 2/2\nAyşe Yılmaz\nGül Sokak No 5",
      },
      {
        ad: "Adres yok",
        giris: "1\nAyşe Yılmaz",
        cikis: "Ad ve adres gerekli",
      },
    ],
    adimlar: [
      {
        ad: "Sorunu gör",
        gorev:
          "Adı std::cin >> ad ile oku ve “Ayşe Yılmaz” gir. Soyadı nereye gitti?",
        ipuclari: [">> ilk boşlukta durur; “Yılmaz” sıradaki okumayı bekler."],
      },
      {
        ad: "Satırı oku",
        gorev:
          "getline’a geç. Sayıdan hemen sonra çağırınca ad neden boş geliyor?",
        ipuclari: [
          ">> sayıyı alır, satır sonunu bırakır. getline o satır sonunu görüp boş satır döndürür.",
          "std::cin.ignore ile satırın kalanını at.",
        ],
      },
      {
        ad: "Etiketleri yaz",
        gorev: "Her paket için sıra, ad ve adres yaz.",
        ipuclari: ["Döngüyü 1’den başlatmak sırayı yazmayı kolaylaştırır."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <string>

int main() {
    int adet = 0;
    std::string ad, adres;
    std::cin >> adet;
    // satır sonunu temizle, adı ve adresi satır olarak oku
    // her paket için etiket yazdır
}`),
    hatalar: [
      {
        hata: "Sayıdan sonra doğrudan getline çağırmak",
        neden:
          "Ad boş kalır, gerçek ad da adresin yerine geçer. Etiketin bütün satırları bir kayar.",
      },
      {
        hata: "Her getline’dan önce ignore çağırmak",
        neden:
          "getline satır sonunu kendisi alır. İkinci ignore adresin satırını siler. Temizlik yalnız >> ile getline arasında gerekir.",
      },
      {
        hata: "Okumanın başarısını denetlememek",
        neden:
          "Adres satırı hiç gelmezse adres boş kalır ve eksik etiket basılır.",
      },
    ],
    sinirlar: [
      "Ad ya da adres boşsa etiket basılmaz.",
      "Paket sayısı 1’den küçükse hiçbir etiket çıkmaz.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <limits>
#include <string>

int main() {
    int adet = 0;
    std::string ad, adres;
    std::cin >> adet;
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    std::getline(std::cin, ad);
    std::getline(std::cin, adres);
    if (ad.empty() || adres.empty()) {
        std::cout << "Ad ve adres gerekli\n";
        return 0;
    }
    for (int i = 1; i <= adet; ++i) {
        std::cout << "Paket " << i << '/' << adet << '\n';
        std::cout << ad << '\n' << adres << '\n';
    }
}`),
    alternatif: {
      ad: "Bütün girdiyi satır olarak okumak",
      kod: kod(String.raw`
#include <iostream>
#include <string>

int main() {
    std::string ilk, ad, adres;
    std::getline(std::cin, ilk);
    std::getline(std::cin, ad);
    std::getline(std::cin, adres);
    if (ad.empty() || adres.empty()) {
        std::cout << "Ad ve adres gerekli\n";
        return 0;
    }
    int adet = std::stoi(ilk);
    for (int i = 1; i <= adet; ++i) {
        std::cout << "Paket " << i << '/' << adet << '\n';
        std::cout << ad << '\n' << adres << '\n';
    }
}`),
      fark: ">> ile getline karışmadığı için satır sonu sorunu hiç doğmaz. Sayı std::stoi ile metinden çevrilir; ilk satırda sayı yoksa std::stoi istisna fırlatır ve program durur.",
    },
    oz: [
      "ignore satırını silince etiketin nasıl kaydığını gördüm.",
      ">> ile getline’ın satır sonuna ne yaptığını açıklayabiliyorum.",
      "Adresi boş bırakıp iletiyi gördüm.",
    ],
  },
  {
    id: "cpp.uygulama.xox",
    ad: "XOX: kazanan var mı?",
    sure: "25–35 dakika",
    senaryo:
      "XOX tahtasının son hâli üç satır olarak veriliyor; boş kare nokta ile gösteriliyor. Üç aynı işaret yan yana, alt alta ya da çapraz dizilmişse kazananı yaz.",
    hedefler: [
      "İki boyutlu diziye satır satır okumak",
      "Satır, sütun ve çaprazı aynı döngüde denetlemek",
      "Boş kareleri kazanan saymamak",
    ],
    dersler: [
      ["cpp.c05-ic-ice-donguler", "İç içe döngüler"],
      ["cpp.c06-cok-boyutlu-diziler", "Çok boyutlu diziler"],
      ["cpp.c06-karakterler", "Karakterler"],
    ],
    ornekler: [
      { ad: "Çapraz", giris: "XO.\nOXO\n..X", cikis: "X kazandı" },
      { ad: "Sütun", giris: "XOX\n.OX\n.O.", cikis: "O kazandı" },
      { ad: "Berabere", giris: "XOX\nXOO\nOXX", cikis: "Kazanan yok" },
    ],
    adimlar: [
      {
        ad: "Tahtayı oku",
        gorev: "Dokuz kareyi 3 × 3 diziye oku ve denemek için yazdır.",
        ipuclari: [
          "char okurken >> boşlukları ve satır sonlarını kendisi atlar.",
        ],
      },
      {
        ad: "Bir satırı denetle",
        gorev: "Birinci satırda üç işaretin aynı ve dolu olduğunu sına.",
        ipuclari: [
          "a == b && b == c. a == b == c başka bir anlama gelir.",
          "Üç nokta da birbirine eşittir; boş kareyi ayrıca ele.",
        ],
      },
      {
        ad: "Satır ve sütunları gez",
        gorev: "i. satırı ve i. sütunu tek döngüde denetle.",
        ipuclari: ["Satırda ikinci sıra, sütunda birinci sıra değişir."],
      },
      {
        ad: "Çaprazları ekle",
        gorev: "İki çaprazı döngünün dışında denetle.",
        ipuclari: ["[0][0], [1][1], [2][2] ve [0][2], [1][1], [2][0]."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

int main() {
    char t[3][3] = {};
    // oku, satır + sütun + çaprazları denetle
    char kazanan = '.';
    if (kazanan == '.') std::cout << "Kazanan yok\n";
    else std::cout << kazanan << " kazandı\n";
}`),
    hatalar: [
      {
        hata: "t[i][0] == t[i][1] == t[i][2] yazmak",
        neden:
          "İlk karşılaştırma true ya da false verir; sonra bu 1 ya da 0, üçüncü karakterle karşılaştırılır. Hiçbir satır kazanmış görünmez.",
      },
      {
        hata: "Boş kareleri denetlememek",
        neden:
          "Üç nokta da aynıdır. Boş bir satır kazanan sayılır ve çaprazdaki gerçek sonuç kaybolabilir.",
      },
      {
        hata: "t[2, 0] yazmak",
        neden:
          "Virgül işleci yalnız son değeri verir; t[2, 0], t[0] demektir. İki boyut için iki ayrı köşeli ayraç gerekir.",
      },
    ],
    sinirlar: [
      "Program iki oyuncunun da kazandığı geçersiz tahtayı ayırt etmez.",
      "Oyun bitmemişse de “Kazanan yok” yazılır.",
    ],
    cozum: kod(String.raw`
#include <iostream>

int main() {
    char t[3][3] = {};
    for (int i = 0; i < 3; ++i)
        for (int j = 0; j < 3; ++j)
            std::cin >> t[i][j];

    char kazanan = '.';
    for (int i = 0; i < 3; ++i) {
        if (t[i][0] != '.' && t[i][0] == t[i][1] && t[i][1] == t[i][2])
            kazanan = t[i][0];
        if (t[0][i] != '.' && t[0][i] == t[1][i] && t[1][i] == t[2][i])
            kazanan = t[0][i];
    }
    bool capraz = (t[0][0] == t[1][1] && t[1][1] == t[2][2])
               || (t[0][2] == t[1][1] && t[1][1] == t[2][0]);
    if (capraz && t[1][1] != '.') kazanan = t[1][1];

    if (kazanan == '.') std::cout << "Kazanan yok\n";
    else std::cout << kazanan << " kazandı\n";
}`),
    alternatif: {
      ad: "Sekiz çizgiyi tabloya yazmak",
      kod: kod(String.raw`
#include <iostream>

int main() {
    char t[9] = {};
    for (int i = 0; i < 9; ++i) std::cin >> t[i];

    const int cizgi[8][3] = {
        {0, 1, 2}, {3, 4, 5}, {6, 7, 8},
        {0, 3, 6}, {1, 4, 7}, {2, 5, 8},
        {0, 4, 8}, {2, 4, 6},
    };
    char kazanan = '.';
    for (int i = 0; i < 8; ++i) {
        char a = t[cizgi[i][0]], b = t[cizgi[i][1]], c = t[cizgi[i][2]];
        if (a != '.' && a == b && b == c) kazanan = a;
    }

    if (kazanan == '.') std::cout << "Kazanan yok\n";
    else std::cout << kazanan << " kazandı\n";
}`),
      fark: "Kareler 0–8 diye numaralanır ve kazandıran sekiz çizgi veri olarak yazılır. Tek koşul hepsine yeter; satır, sütun ve çapraz ayrımı kalmaz. Tahta büyürse tabloyu elle yazmak zorlaşır, ilk çözümdeki döngü daha kolay genişler.",
    },
    oz: [
      "Tamamen boş bir tahtayla denedim.",
      "İki çaprazı da ayrı ayrı denedim.",
      "Sekiz kazanma çizgisini sayabiliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.ev-iletileri",
    ad: "Akıllı evden gelen iletiler",
    sure: "35–45 dakika",
    senaryo:
      "Akıllı evdeki aygıtlar üç tür ileti gönderiyor: sıcaklık (kesirli sayı), kapı durumu (açık ya da kapalı) ve serbest metin. Farklı türdeki iletileri tek listede sakla ve her birini kendi biçiminde yazdır.",
    hedefler: [
      "Birkaç türden birini tutan değişken tanımlamak",
      "İçinde o anda hangi türün olduğunu güvenle sormak",
      "Bilinmeyen iletiyi atlayıp devam etmek",
    ],
    dersler: [
      ["cpp.c06-getline", "getline ile satır okuma"],
      ["cpp.c11-union-variant", "union ve std::variant"],
      ["cpp.c16-vector", "vector"],
    ],
    ornekler: [
      {
        ad: "Üç tür",
        giris: "sicaklik 21.5\nkapi 1\nmesaj Pil zayıf",
        cikis: "Sıcaklık: 21.5\nKapı açık\nMesaj: Pil zayıf",
      },
      {
        ad: "Bilinmeyen tür",
        giris: "nem 40\nkapi 0",
        cikis: "Bilinmeyen tür: nem\nKapı kapalı",
      },
    ],
    adimlar: [
      {
        ad: "Türü tanımla",
        gorev: "double, bool ve std::string’den birini tutan Ileti türünü yaz.",
        ipuclari: ["using Ileti = std::variant<double, bool, std::string>;"],
      },
      {
        ad: "Oku ve sakla",
        gorev:
          "Satırın ilk sözcüğüne göre kalanı doğru türle oku ve listeye ekle.",
        ipuclari: [
          "Kapı için önce int oku, sonra deger != 0 ile bool yap.",
          "Metin için std::getline(std::cin >> std::ws, metin) kullan.",
        ],
      },
      {
        ad: "Yazdır",
        gorev: "Her iletinin türünü sorup uygun biçimde yaz.",
        ipuclari: [
          "std::holds_alternative<double>(i) türü sorar, std::get<double>(i) değeri verir.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <string>
#include <variant>
#include <vector>

using Ileti = std::variant<double, bool, std::string>;

int main() {
    std::vector<Ileti> iletiler;
    std::string tur;
    while (std::cin >> tur) {
        // türe göre oku ve ekle
        break;
    }
    // hepsini yazdır
}`),
    hatalar: [
      {
        hata: "Türü sormadan std::get çağırmak",
        neden:
          "İçinde başka tür varsa std::bad_variant_access istisnası fırlar ve yakalanmazsa program durur.",
      },
      {
        hata: "Kapıyı int olarak listeye eklemek",
        neden:
          "Üç türden hiçbiri int değildir ve derleyici, bilgi kaybettirebilecek dönüşümü senin yerine seçmez: kod derlenmez. Değeri açıkça bool yap.",
      },
      {
        hata: "Her tür için ayrı liste tutmak",
        neden:
          "İletilerin geliş sırası kaybolur; hangisinin önce olduğu bilinmez.",
      },
    ],
    sinirlar: [
      "Bilinmeyen türde satırın kalanı atlanır, sonraki satırdan devam edilir.",
      "Bilinmeyen tür iletisi okurken yazılır; öteki satırlar bütün girdi bitince çıkar.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <string>
#include <variant>
#include <vector>

using Ileti = std::variant<double, bool, std::string>;

int main() {
    std::vector<Ileti> iletiler;
    std::string tur;
    while (std::cin >> tur) {
        if (tur == "sicaklik") {
            double derece = 0;
            std::cin >> derece;
            iletiler.push_back(derece);
        } else if (tur == "kapi") {
            int deger = 0;
            std::cin >> deger;
            iletiler.push_back(deger != 0);
        } else if (tur == "mesaj") {
            std::string metin;
            std::getline(std::cin >> std::ws, metin);
            iletiler.push_back(metin);
        } else {
            std::string kalan;
            std::getline(std::cin, kalan);
            std::cout << "Bilinmeyen tür: " << tur << '\n';
        }
    }
    for (const Ileti& i : iletiler) {
        if (std::holds_alternative<double>(i))
            std::cout << "Sıcaklık: " << std::get<double>(i) << '\n';
        else if (std::holds_alternative<bool>(i))
            std::cout << (std::get<bool>(i) ? "Kapı açık\n" : "Kapı kapalı\n");
        else
            std::cout << "Mesaj: " << std::get<std::string>(i) << '\n';
    }
}`),
    alternatif: {
      ad: "std::visit ve aşırı yüklenmiş fonksiyonlar",
      kod: kod(String.raw`
#include <iostream>
#include <string>
#include <variant>
#include <vector>

using Ileti = std::variant<double, bool, std::string>;

void yaz(double derece) { std::cout << "Sıcaklık: " << derece << '\n'; }
void yaz(bool acik) { std::cout << (acik ? "Kapı açık\n" : "Kapı kapalı\n"); }
void yaz(const std::string& metin) { std::cout << "Mesaj: " << metin << '\n'; }

int main() {
    std::vector<Ileti> iletiler;
    std::string tur;
    while (std::cin >> tur) {
        if (tur == "sicaklik") {
            double derece = 0;
            std::cin >> derece;
            iletiler.push_back(derece);
        } else if (tur == "kapi") {
            int deger = 0;
            std::cin >> deger;
            iletiler.push_back(deger != 0);
        } else if (tur == "mesaj") {
            std::string metin;
            std::getline(std::cin >> std::ws, metin);
            iletiler.push_back(metin);
        } else {
            std::string kalan;
            std::getline(std::cin, kalan);
            std::cout << "Bilinmeyen tür: " << tur << '\n';
        }
    }
    for (const Ileti& i : iletiler)
        std::visit([](const auto& deger) { yaz(deger); }, i);
}`),
      fark: "std::visit içerideki değeri verir, derleyici de ona uygun yaz fonksiyonunu seçer. Türe hiç dönüşemeyen bir fonksiyon eksik kalırsa kod derlenmez; if zincirinde ise unutulan tür sessizce son dala düşer.",
    },
    oz: [
      "Üç türün de listede geliş sırasıyla durduğunu gördüm.",
      "Yanlış türle std::get çağırıp istisnayı gördüm ya da ne olacağını açıklayabiliyorum.",
      "Dördüncü bir tür eklemek için hangi satırların değişeceğini biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.hediye-karti",
    ad: "Hediye kartını tam bitirmek",
    sure: "30–40 dakika",
    senaryo:
      "Kartta kalan tutarı tam bitirecek iki ürün arıyorsun. Fiyatlar listedeki sırayla veriliyor. Toplamı kart tutarına eşit olan ve ikinci ürünü listede en önce gelen çifti bul.",
    hedefler: [
      "Aranan değeri hesaplayıp “bunu gördüm mü?” diye sormak",
      "Karma tabloyla iç içe döngüden kurtulmak",
      "Ürünü kendisiyle eşleştirmemek",
    ],
    dersler: [
      ["cpp.c05-ic-ice-donguler", "İç içe döngüler"],
      ["cpp.c21-karma-tablo", "Karma tablo"],
      ["cpp.c22-karmasiklik", "Karmaşıklık"],
    ],
    ornekler: [
      { ad: "Çift var", giris: "100 45 30 80 70 20", cikis: "30 + 70" },
      { ad: "Aynı fiyat", giris: "100 50 20 50", cikis: "50 + 50" },
      {
        ad: "Tek 50",
        giris: "100 50 20 60",
        cikis: "Tam tutan iki ürün yok",
      },
    ],
    adimlar: [
      {
        ad: "Bütün çiftleri dene",
        gorev:
          "Önce iç içe iki döngüyle çöz. 1000 ürün için en çok kaç çift denenir?",
        ipuclari: ["1000 × 999 / 2 = 499.500."],
      },
      {
        ad: "Eksik olanı hesapla",
        gorev:
          "Elindeki fiyat 70, kart 100 ise eşi kaç olmalı? Bu sayının daha önce geçip geçmediğini nasıl hızla öğrenirsin?",
        ipuclari: ["100 − 70 = 30. Gördüğün fiyatları unordered_set’te tut."],
      },
      {
        ad: "Tek geçişte bul",
        gorev: "Her fiyat için önce eşini ara, bulamazsan fiyatı kümeye ekle.",
        ipuclari: ["Sırayı değiştirirsen tek 50, kendisiyle eşleşir."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <unordered_set>

int main() {
    int kart = 0, fiyat = 0;
    std::cin >> kart;
    std::unordered_set<int> gorulen;
    while (std::cin >> fiyat) {
        // eşi daha önce görüldü mü?
    }
    std::cout << "Tam tutan iki ürün yok\n";
}`),
    hatalar: [
      {
        hata: "Fiyatı eşini aramadan önce eklemek",
        neden:
          "Kart 100, fiyat 50 iken eş de 50’dir ve kümede az önce eklediğin aynı ürün bulunur. Tek ürün iki kez satılmış olur.",
      },
      {
        hata: "Karma tabloda gezerek aramak",
        neden:
          "Döngüyle gezmek yine bütün ögelere bakar. Kazanç, contains ya da find ile doğrudan sormaktan gelir.",
      },
      {
        hata: "Kart tutarını aşan fiyatta eşi aramak zorunda sanmak",
        neden:
          "120 liralık üründe eş -20 çıkar; fiyatlar artı olduğu için bulunmaz. Ayrı bir koşul yazmasan da sonuç doğrudur.",
      },
    ],
    sinirlar: [
      "Hiç ürün ya da tek ürün varsa çift yoktur.",
      "Birden çok çift varsa ikinci ürünü en önce gelen yazılır.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <unordered_set>

int main() {
    int kart = 0, fiyat = 0;
    std::cin >> kart;
    std::unordered_set<int> gorulen;
    while (std::cin >> fiyat) {
        int es = kart - fiyat;
        if (gorulen.contains(es)) {
            std::cout << es << " + " << fiyat << '\n';
            return 0;
        }
        gorulen.insert(fiyat);
    }
    std::cout << "Tam tutan iki ürün yok\n";
}`),
    alternatif: {
      ad: "Bütün çiftleri denemek",
      kod: kod(String.raw`
#include <iostream>
#include <vector>

int main() {
    int kart = 0, fiyat = 0;
    std::cin >> kart;
    std::vector<int> f;
    while (std::cin >> fiyat) f.push_back(fiyat);

    for (std::size_t j = 0; j < f.size(); ++j)
        for (std::size_t i = 0; i < j; ++i)
            if (f[i] + f[j] == kart) {
                std::cout << f[i] << " + " << f[j] << '\n';
                return 0;
            }
    std::cout << "Tam tutan iki ürün yok\n";
}`),
      fark: "Ek küme gerekmez ve küçük listede yeterince hızlıdır. İş miktarı ürün sayısının karesiyle büyür: O(n²). Karma tablolu çözüm ortalama O(n) sürer, karşılığında görülen fiyatlar için bellek kullanır.",
    },
    oz: [
      "Tek 50 ve iki 50 bulunan listeleri denedim.",
      "Ürün sayısı on katına çıkınca iki çözümün işinin kaç katına çıktığını söyleyebiliyorum.",
      "İç döngünün neden j’den küçük i’lerde kaldığını açıklayabiliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.gunluk-duzeyi",
    ad: "Günlükte kaç hata var?",
    sure: "30–40 dakika",
    senaryo:
      "Bir programın günlük dosyasında her satır [HATA], [UYARI] ya da [BILGI] ile başlıyor. Her düzeyden kaç satır olduğunu bul. Düzeni bozuk satırları da ayrıca say. Satırların parçalarını kopyalamadan incele.",
    hedefler: [
      "Metnin bir bölümünü kopyalamadan göstermek",
      "Bozuk satırı fonksiyonun sonucundan anlamak",
      "Görünümün, gösterdiği metinden uzun yaşamamasını sağlamak",
    ],
    dersler: [
      ["cpp.c06-getline", "getline ile satır okuma"],
      ["cpp.c16-map", "map ve unordered_map"],
      ["cpp.c20-span-string-view", "span ve string_view"],
    ],
    ornekler: [
      {
        ad: "Dört satır",
        giris:
          "[HATA] disk dolu\n[UYARI] pil az\n[HATA] ağ koptu\nbasliksiz satir",
        cikis: "BILGI: 0\nHATA: 2\nUYARI: 1\nBozuk: 1",
      },
    ],
    adimlar: [
      {
        ad: "Satırları oku",
        gorev: "Bütün satırları getline ile oku ve say.",
        ipuclari: ["while (std::getline(std::cin, satir))"],
      },
      {
        ad: "Düzeyi ayır",
        gorev:
          "duzey(satir) fonksiyonu köşeli ayraçların arasını string_view olarak döndürsün. Düzen bozuksa boş dönsün.",
        ipuclari: [
          "İlk karakter [ olmalı.",
          "satir.find(']') bulamazsa std::string_view::npos verir.",
          "substr(1, son - 1) aradaki bölümdür.",
        ],
      },
      {
        ad: "Say",
        gorev:
          "Üç düzeyi baştan 0 olan bir map’te tut. Bilinmeyen düzeyi bozuk say.",
        ipuclari: [
          "map anahtarı std::string ise aramadan önce std::string(d) ile kopya üret.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <map>
#include <string>
#include <string_view>

std::string_view duzey(std::string_view satir) {
    // "[HATA] ..." için HATA, bozuk satır için boş
    return {};
}

int main() {
    std::map<std::string, int> sayi{{"BILGI", 0}, {"HATA", 0}, {"UYARI", 0}};
    int bozuk = 0;
    std::string satir;
    while (std::getline(std::cin, satir)) {
        // düzeyi bul ve say
    }
    for (const auto& [ad, n] : sayi) std::cout << ad << ": " << n << '\n';
    std::cout << "Bozuk: " << bozuk << '\n';
}`),
    hatalar: [
      {
        hata: "Görünümleri vector<string_view> içinde biriktirmek",
        neden:
          "Hepsi aynı satir değişkenini gösterir. Sonraki getline o metni değiştirir; eski görünümler yanlış ya da geçersiz veriye bakar.",
      },
      {
        hata: "find sonucunu denetlemeden substr çağırmak",
        neden:
          "] yoksa npos çok büyük bir sayıdır ve satırın kalanı düzey sanılır.",
      },
      {
        hata: "Satırda “HATA” geçmesine bakmak",
        neden:
          "“[BILGI] HATA kaydı temizlendi” satırı da hata sayılır. Yalnız baştaki ayraçların arasına bak.",
      },
    ],
    sinirlar: [
      "Boş satır bozuk sayılır.",
      "Büyük–küçük harf ayrımı vardır: [hata] bozuk sayılır.",
      "Hiç satır yoksa bütün sayılar 0’dır.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <map>
#include <string>
#include <string_view>

std::string_view duzey(std::string_view satir) {
    if (satir.empty() || satir[0] != '[') return {};
    std::size_t son = satir.find(']');
    if (son == std::string_view::npos) return {};
    return satir.substr(1, son - 1);
}

int main() {
    std::map<std::string, int> sayi{{"BILGI", 0}, {"HATA", 0}, {"UYARI", 0}};
    int bozuk = 0;
    std::string satir;
    while (std::getline(std::cin, satir)) {
        auto it = sayi.find(std::string(duzey(satir)));
        if (it == sayi.end()) ++bozuk;
        else ++it->second;
    }
    for (const auto& [ad, n] : sayi) std::cout << ad << ": " << n << '\n';
    std::cout << "Bozuk: " << bozuk << '\n';
}`),
    alternatif: {
      ad: "Satırın başını doğrudan sormak",
      kod: kod(String.raw`
#include <iostream>
#include <string>

int main() {
    int bilgi = 0, hata = 0, uyari = 0, bozuk = 0;
    std::string satir;
    while (std::getline(std::cin, satir)) {
        if (satir.starts_with("[BILGI]")) ++bilgi;
        else if (satir.starts_with("[HATA]")) ++hata;
        else if (satir.starts_with("[UYARI]")) ++uyari;
        else ++bozuk;
    }
    std::cout << "BILGI: " << bilgi << "\nHATA: " << hata
              << "\nUYARI: " << uyari << "\nBozuk: " << bozuk << '\n';
}`),
      fark: "C++20’deki starts_with ile parça ayırmaya ve map’e gerek kalmaz. Düzeyler az ve sabitse en okunur yol budur. Yeni düzey eklemek yeni değişken ve yeni dal ister; ilk çözümde tabloya bir satır eklemek yeter.",
    },
    oz: [
      "string_view’in metni kopyalamadığını, yalnız yerini ve uzunluğunu tuttuğunu biliyorum.",
      "“[HATA” gibi kapanmayan bir satır denedim.",
      "Fonksiyondan yerel bir std::string’in görünümünü döndürmenin neden yanlış olduğunu açıklayabiliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.duyuru-listesi",
    ad: "Duyuru: ilk üç uygun kişi",
    sure: "25–35 dakika",
    senaryo:
      "Gönüllü listesinden 18 yaşını doldurmuş ilk üç kişiyi çağıracaksın. Liste başvuru sırasındadır ve sıra değişmemelidir. İşi “süz, ilk üçünü al, yazdır” diye okunacak biçimde yaz.",
    hedefler: [
      "Süzme ve sınırlamayı görünümlerle zincirlemek",
      "Kaynağı kopyalamadan ve değiştirmeden okumak",
      "Uygun kişi üçten azsa da doğru çalışmak",
    ],
    dersler: [
      ["cpp.c11-struct", "struct"],
      ["cpp.c17-lambda", "Lambda"],
      ["cpp.c17-ranges", "Ranges"],
    ],
    ornekler: [
      {
        ad: "Beş başvuru",
        giris: "Ada 17\nBora 22\nCan 18\nDefne 30\nEkin 41",
        cikis: "Bora\nCan\nDefne",
      },
      { ad: "Az kişi", giris: "Ada 17\nBora 22", cikis: "Bora" },
      { ad: "Kimse yok", giris: "Ada 12", cikis: "Uygun kişi yok" },
    ],
    adimlar: [
      {
        ad: "Listeyi oku",
        gorev: "Ad ve yaşı bir yapıda tutup vector’e ekle.",
        ipuclari: ["while (std::cin >> k.ad >> k.yas)"],
      },
      {
        ad: "Süz",
        gorev: "18 ve üstünü veren bir görünüm yaz ve hepsini yazdır.",
        ipuclari: ["kisiler | std::views::filter(kosul)"],
      },
      {
        ad: "İlk üçünü al",
        gorev: "Zincire sınırlama ekle.",
        ipuclari: [
          "std::views::take(3), üçten az öge varsa olanı verir.",
          "take’i filter’dan önce yazarsan ne değişir?",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <ranges>
#include <string>
#include <vector>

struct Kisi {
    std::string ad;
    int yas = 0;
};

int main() {
    std::vector<Kisi> kisiler;
    Kisi k;
    while (std::cin >> k.ad >> k.yas) kisiler.push_back(k);
    // süz, ilk üçünü al, yazdır
}`),
    hatalar: [
      {
        hata: "take(3)’ü filter’dan önce yazmak",
        neden:
          "Önce ilk üç başvuru alınır, sonra süzülür. Ada elenince iki kişi kalır; Defne hiç görülmez.",
      },
      {
        hata: "Uygun olmayanları listeden silmek",
        neden:
          "Kaynak liste değişir ve 17 yaşındaki başvurular kaybolur. Görünüm yalnız gösterir, silmez.",
      },
      {
        hata: "Geçici bir listenin görünümünü saklamak",
        neden:
          "Görünüm veriyi kopyalamaz. Kaynak yok olunca geçersiz veriye bakar.",
      },
    ],
    sinirlar: [
      "18 yaşındaki kişi uygundur.",
      "Süzme, döngü ilerledikçe yapılır. Üçüncü kişi bulununca listenin kalanına bakılmaz.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <ranges>
#include <string>
#include <vector>

struct Kisi {
    std::string ad;
    int yas = 0;
};

int main() {
    std::vector<Kisi> kisiler;
    Kisi k;
    while (std::cin >> k.ad >> k.yas) kisiler.push_back(k);

    auto yetiskin = [](const Kisi& x) { return x.yas >= 18; };
    bool var = false;
    for (const Kisi& x : kisiler | std::views::filter(yetiskin)
                                 | std::views::take(3)) {
        std::cout << x.ad << '\n';
        var = true;
    }
    if (!var) std::cout << "Uygun kişi yok\n";
}`),
    alternatif: {
      ad: "Sayaçlı düz döngü",
      kod: kod(String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Kisi {
    std::string ad;
    int yas = 0;
};

int main() {
    std::vector<Kisi> kisiler;
    Kisi k;
    while (std::cin >> k.ad >> k.yas) kisiler.push_back(k);

    int secilen = 0;
    for (const Kisi& x : kisiler) {
        if (x.yas < 18) continue;
        std::cout << x.ad << '\n';
        if (++secilen == 3) break;
    }
    if (secilen == 0) std::cout << "Uygun kişi yok\n";
}`),
      fark: "Yeni başlık ya da görünüm bilgisi gerekmez ve C++20 öncesinde de çalışır. Koşul, sayaç ve break iç içe geçer. Zincirli yazımda her adım kendi adıyla görünür; adım eklemek ya da çıkarmak kolaydır.",
    },
    oz: [
      "İki adımın yerini değiştirip sonucu karşılaştırdım.",
      "Kaynak listenin değişmediğini gördüm.",
      "Dördüncü uygun kişiye neden hiç bakılmadığını açıklayabiliyorum.",
    ],
  },
];
