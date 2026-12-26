/** C++ uygulamalı çalışmaları, beşinci bölüm (0.9.4): ilk program, elle bellek yönetimi, hata ayıklama ve kod düzeni. Çözümler gerçek derleyiciyle sınanır. */
import { kod, type Uygulama } from "./tip.ts";

export const CPP_5: Uygulama[] = [
  {
    id: "cpp.uygulama.menu-panosu",
    ad: "Kafe panosu",
    sure: "10–15 dakika",
    senaryo:
      "Kafenin girişindeki ekranda günün menüsü görünecek. Ekran yalnız düz yazı gösteriyor. Satırları ve hizayı bozmadan panoyu yazdıran ilk programını yaz.",
    hedefler: [
      "Çalışan en küçük programı eksiksiz kurmak",
      "Metni ve satır sonunu doğru yerde yazdırmak",
      "Çıktıyı istenen çıktıyla karakter karakter karşılaştırmak",
    ],
    dersler: [
      ["cpp.c01-ilk-program", "İlk C++ programı"],
      ["cpp.c01-calisma-sirasi", "Programın çalışma sırası"],
      ["cpp.c01-cout", "cout ile çıktı"],
    ],
    ornekler: [
      {
        ad: "Pano",
        giris: "Giriş yok",
        cikis:
          '+----------------+\n| Bugün "taze"   |\n| Çay ....... 15 |\n| Kek ....... 40 |\n+----------------+\nAfiyet olsun!',
      },
    ],
    adimlar: [
      {
        ad: "İskeleti kur",
        gorev: "Boş bir main yaz ve çalıştığını gör.",
        ipuclari: ["std::cout kullanmak için <iostream> gerekir."],
      },
      {
        ad: "Çerçeveyi çiz",
        gorev: "Üst ve alt çizgiyi yazdır.",
        ipuclari: [
          "Program yukarıdan aşağıya çalışır; alt çizgi en son yazılmalı.",
          "Her satırı \\n ile bitir.",
        ],
      },
      {
        ad: "Satırları ekle",
        gorev:
          "Çay ve kek satırlarını yaz. Dik çizgiler alt alta gelsin; aradaki noktaları ve boşlukları say.",
        ipuclari: ["Her satır iki dik çizgi arasında 16 karakterdir."],
      },
      {
        ad: "Tırnağı göster",
        gorev: "taze sözcüğünü tırnak içinde yaz.",
        ipuclari: [
          "Metnin içindeki tırnağın önüne \\ koy; yoksa derleyici metnin bittiğini sanır.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

int main() {
    std::cout << "Afiyet olsun!\n";
}`),
    hatalar: [
      {
        hata: "Satır sonunda \\n yazmamak",
        neden:
          "Sonraki << kaldığı yerden devam eder; iki pano satırı yan yana yapışır.",
      },
      {
        hata: "Kaynakta yeni satıra geçince ekranda da geçileceğini sanmak",
        neden:
          "Kodun satırları çıktıyı etkilemez. Ekrandaki satırı yalnız \\n ya da std::endl bitirir.",
      },
      {
        hata: "Noktalı virgülü unutmak",
        neden:
          "Komut bitmemiş sayılır. PraxByte’taki derleyici eksikliği o satırın sonunda gösterir; başka derleyiciler bir sonraki satırı gösterebilir, o zaman bir üst satıra da bak.",
      },
    ],
    sinirlar: [
      "Fiyat 100’e çıkarsa satır bir karakter uzar; noktalardan birini silmek gerekir.",
    ],
    cozum: kod(String.raw`
#include <iostream>

int main() {
    std::cout << "+----------------+\n";
    std::cout << "| Bugün \"taze\"   |\n";
    std::cout << "| Çay ....... 15 |\n";
    std::cout << "| Kek ....... 40 |\n";
    std::cout << "+----------------+\n";
    std::cout << "Afiyet olsun!\n";
}`),
    alternatif: {
      ad: "Tek komutta yazmak",
      kod: kod(String.raw`
#include <iostream>

int main() {
    std::cout << "+----------------+\n"
              << "| Bugün \"taze\"   |\n"
              << "| Çay ....... " << 15 << " |\n"
              << "| Kek ....... " << 40 << " |\n"
              << "+----------------+\n"
              << "Afiyet olsun!\n";
}`),
      fark: "Çıktı aynıdır. Tek komutta noktalı virgül yalnız sondadır. Fiyatlar metinden ayrıldığı için ileride yerlerine değişken koymak kolaylaşır.",
    },
    oz: [
      "Programın hangi satırdan başladığını gösterebiliyorum.",
      "Bir \\n silersem çıktının nasıl değişeceğini önceden söyleyebiliyorum.",
      "Tırnağın önüne neden \\ koyduğumu açıklayabiliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.buyuyen-dizi",
    ad: "Kendi büyüyen dizin",
    sure: "40–50 dakika",
    senaryo:
      "Bir kapı sayacı gün boyunca sayı gönderiyor; kaç sayı geleceği belli değil. std::vector’ün içeride ne yaptığını görmek için diziyi elle büyüt: yer bitince iki kat yer ayır, eskileri taşı, eski belleği geri ver.",
    hedefler: [
      "Eleman sayısı ile ayrılan yeri ayrı izlemek",
      "Her new[] için tek bir delete[] çalıştırmak",
      "Eski belleği doğru anda bırakmak",
    ],
    dersler: [
      ["cpp.c09-pointer-mantigi", "Pointer mantığı"],
      ["cpp.c10-dinamik-bellek", "new ve delete"],
      ["cpp.c10-bellek-hatalari", "Bellek hataları ve tanımsız davranış"],
    ],
    ornekler: [
      {
        ad: "Beş ölçüm",
        giris: "4 8 15 16 23",
        cikis: "Eleman: 5, yer: 8, büyüme: 2\nSondan başa: 23 16 15 8 4",
      },
      {
        ad: "Tam sığan",
        giris: "7 9",
        cikis: "Eleman: 2, yer: 2, büyüme: 0\nSondan başa: 9 7",
      },
    ],
    adimlar: [
      {
        ad: "Başlangıç yerini ayır",
        gorev: "İki int’lik yer ayır; eleman sayısını 0 tut.",
        ipuclari: ["new int[yer] ilk elemanın adresini verir."],
      },
      {
        ad: "Oku ve ekle",
        gorev: "Giriş bitene kadar oku, sayıyı sıradaki boş yere yaz.",
        ipuclari: ["while (std::cin >> x) giriş bitince durur."],
      },
      {
        ad: "Yer bitince büyüt",
        gorev:
          "Eleman sayısı yere eşitse iki kat yer ayır, eskileri kopyala, eski belleği bırak.",
        ipuclari: [
          "Yazmadan önce denetle; sonra denetlersen dizinin dışına yazmış olursun.",
          "Sıra: yeni yer, kopyala, delete[] eski, pointer’ı yeni yere çevir.",
        ],
      },
      {
        ad: "Yazdır ve bırak",
        gorev:
          "Sayıları sondan başa yazdır. Program bitmeden belleği geri ver.",
        ipuclari: [
          "new[] ile alınan yer delete ile değil delete[] ile bırakılır.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

int main() {
    int yer = 2;
    int adet = 0;
    int* dizi = new int[yer];
    int x = 0;
    while (std::cin >> x) {
        // yer bittiyse büyüt, sonra ekle
    }
    // yazdır
    delete[] dizi;
}`),
    hatalar: [
      {
        hata: "Kopyalamadan önce eski belleği bırakmak",
        neden:
          "Bırakılmış bellekten okumak tanımsız davranıştır. Bazen doğru sayılar görünür, bazen program çöker.",
      },
      {
        hata: "Eski pointer’ı bırakmadan yeni adresi üstüne yazmak",
        neden:
          "Eski bloğun adresi kaybolur, artık bırakılamaz. Her büyümede bellek sızar.",
      },
      {
        hata: "Her eklemede yalnız bir yer daha ayırmak",
        neden:
          "Her yeni sayıda bütün dizi yeniden kopyalanır. 1000 sayı için yaklaşık yarım milyon kopya yapılır; iki katına çıkarınca toplam kopya 2000’i geçmez.",
      },
    ],
    sinirlar: [
      "Hiç sayı gelmezse eleman 0’dır ve ikinci satırda yalnız başlık görünür.",
      "Gerçek projede bunun yerine std::vector kullanılır; bir hata çıksa da belleği kendisi bırakır.",
    ],
    cozum: kod(String.raw`
#include <iostream>

int main() {
    int yer = 2;
    int adet = 0;
    int buyume = 0;
    int* dizi = new int[yer];
    int x = 0;
    while (std::cin >> x) {
        if (adet == yer) {
            int* yeni = new int[yer * 2];
            for (int i = 0; i < adet; ++i) {
                yeni[i] = dizi[i];
            }
            delete[] dizi;
            dizi = yeni;
            yer *= 2;
            ++buyume;
        }
        dizi[adet] = x;
        ++adet;
    }
    std::cout << "Eleman: " << adet << ", yer: " << yer
              << ", büyüme: " << buyume << '\n';
    std::cout << "Sondan başa:";
    for (int i = adet - 1; i >= 0; --i) {
        std::cout << ' ' << dizi[i];
    }
    std::cout << '\n';
    delete[] dizi;
}`),
    alternatif: {
      ad: "Büyütmeyi fonksiyona ayırmak",
      kod: kod(String.raw`
#include <iostream>

int* buyut(int* eski, int adet, int yeniYer) {
    int* yeni = new int[yeniYer];
    for (int i = 0; i < adet; ++i) {
        yeni[i] = eski[i];
    }
    delete[] eski;
    return yeni;
}

int main() {
    int yer = 2;
    int adet = 0;
    int buyume = 0;
    int* dizi = new int[yer];
    int x = 0;
    while (std::cin >> x) {
        if (adet == yer) {
            yer *= 2;
            dizi = buyut(dizi, adet, yer);
            ++buyume;
        }
        dizi[adet++] = x;
    }
    std::cout << "Eleman: " << adet << ", yer: " << yer
              << ", büyüme: " << buyume << '\n';
    std::cout << "Sondan başa:";
    while (adet > 0) {
        std::cout << ' ' << dizi[--adet];
    }
    std::cout << '\n';
    delete[] dizi;
}`),
      fark: "Bellek işi tek yerde toplanır ve ana döngü kısalır. buyut, aldığı belleği bıraktığı için çağıranın dönen adresi mutlaka saklaması gerekir; bunu fonksiyonun adı söylemez, açıklamayla belirtmek gerekir.",
    },
    oz: [
      "Kaç new[] ve kaç delete[] çalıştığını örnek üzerinde sayabiliyorum.",
      "Eleman sayısı ile ayrılan yer arasındaki farkı söyleyebiliyorum.",
      "Neden iki kat büyüttüğümü açıklayabiliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.hata-avi",
    ad: "Bozuk faturayı onarmak",
    sure: "30–40 dakika",
    senaryo:
      "Bir arkadaşın fatura programı yazdı. Derleniyor, çalışıyor ama müşteriler tutara itiraz ediyor. Programı baştan yazma; hatayı daralt, nedenini bul, düzelt ve bir daha oluşmasın diye denetim ekle.",
    hedefler: [
      "Beklenen sonucu çalıştırmadan önce elle hesaplamak",
      "Hatayı ara değerlerle tek satıra kadar daraltmak",
      "Bulduğun her hata için bir assert bırakmak",
    ],
    dersler: [
      ["cpp.c07-parametre-donus", "Parametreler ve dönüş değerleri"],
      ["cpp.c08-hata-ayiklayici", "Hata ayıklayıcı ile izleme"],
      ["cpp.c08-assert-ve-test", "assert ve basit sınama"],
    ],
    ornekler: [
      {
        ad: "İndirim sınırının altında",
        giris: "3 100",
        cikis: "Ara toplam: 300\nİndirim: 0\nÖdenecek: 300",
      },
      {
        ad: "Tam sınırda",
        giris: "5 100",
        cikis: "Ara toplam: 500\nİndirim: 50\nÖdenecek: 450",
      },
      {
        ad: "Küçük oranın kaybolması",
        giris: "7 85",
        cikis: "Ara toplam: 595\nİndirim: 59\nÖdenecek: 536",
      },
    ],
    adimlar: [
      {
        ad: "Beklenen sonucu yaz",
        gorev:
          "Kural: ara toplam 500 ve üzerindeyse yüzde 10 indirim yapılır, kuruş atılır. Üç örneği kâğıtta hesapla.",
        ipuclari: ["595’in yüzde 10’u 59,5’tir; kuruş atılınca 59 kalır."],
      },
      {
        ad: "Hatayı daralt",
        gorev:
          "Başlangıç kodunu üç örnekle çalıştır. Hangi satırdaki değer beklenenden ilk kez ayrılıyor?",
        ipuclari: [
          "Ara toplam doğruysa hata ondan sonradır.",
          "10 / 100 ifadesini tek başına yazdır.",
        ],
      },
      {
        ad: "Tek tek düzelt",
        gorev:
          "İki ayrı hata var. Birini düzelt, üç örneği yeniden çalıştır, sonra ötekine geç.",
        ipuclari: [
          "Tam sayı bölmesinde işlem sırası sonucu değiştirir: önce çarp, sonra böl.",
          "“500 ve üzeri” hangi karşılaştırmadır?",
        ],
      },
      {
        ad: "Denetim bırak",
        gorev:
          "indirim fonksiyonu için sınırın altını, tam sınırı ve bölmenin kesir verdiği bir değeri assert ile denetle.",
        ipuclari: ["assert(indirim(499) == 0) gibi kısa satırlar yeter."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

int indirim(int araToplam) {
    if (araToplam > 500) {
        return araToplam * (10 / 100);
    }
    return 0;
}

int main() {
    int adet = 0;
    int fiyat = 0;
    std::cin >> adet >> fiyat;
    int araToplam = adet * fiyat;
    std::cout << "Ara toplam: " << araToplam << '\n';
    std::cout << "İndirim: " << indirim(araToplam) << '\n';
    std::cout << "Ödenecek: " << araToplam - indirim(araToplam) << '\n';
}`),
    hatalar: [
      {
        hata: "Birkaç satırı birden değiştirip yeniden denemek",
        neden:
          "Sonuç düzelse bile hangi değişikliğin işe yaradığını bilemezsin; biri yeni bir hata eklemiş olabilir.",
      },
      {
        hata: "Yalnız itiraz edilen örneği denemek",
        neden:
          "Sınır hatası 500’de, bölme hatası her indirimde görünür. Tek örnek ikisinden birini gizler.",
      },
      {
        hata: "Girdiyi assert ile denetlemek",
        neden:
          "assert programcının varsayımını denetler ve yayın derlemesinde kapatılabilir. Kullanıcının yazdığı değer için if kullan.",
      },
    ],
    sinirlar: [
      "499 indirim almaz, 500 alır.",
      "Adet 0 ise üç satır da 0 gösterir.",
    ],
    cozum: kod(String.raw`
#include <cassert>
#include <iostream>

int indirim(int araToplam) {
    if (araToplam >= 500) {
        return araToplam * 10 / 100;
    }
    return 0;
}

int main() {
    assert(indirim(499) == 0);
    assert(indirim(500) == 50);
    assert(indirim(595) == 59);

    int adet = 0;
    int fiyat = 0;
    std::cin >> adet >> fiyat;
    int araToplam = adet * fiyat;
    std::cout << "Ara toplam: " << araToplam << '\n';
    std::cout << "İndirim: " << indirim(araToplam) << '\n';
    std::cout << "Ödenecek: " << araToplam - indirim(araToplam) << '\n';
}`),
    alternatif: {
      ad: "Oranı ve sınırı adlandırmak",
      kod: kod(String.raw`
#include <cassert>
#include <iostream>

const int indirimSiniri = 500;
const int indirimYuzdesi = 10;

int indirim(int araToplam) {
    if (araToplam < indirimSiniri) return 0;
    return araToplam * indirimYuzdesi / 100;
}

int main() {
    assert(indirim(indirimSiniri - 1) == 0);
    assert(indirim(indirimSiniri) == 50);
    assert(indirim(595) == 59);

    int adet = 0;
    int fiyat = 0;
    std::cin >> adet >> fiyat;
    int araToplam = adet * fiyat;
    int dusulen = indirim(araToplam);
    std::cout << "Ara toplam: " << araToplam << '\n'
              << "İndirim: " << dusulen << '\n'
              << "Ödenecek: " << araToplam - dusulen << '\n';
}`),
      fark: "Sınır değişince tek satır değişir ve denetimlerin bir bölümü onunla birlikte kayar. İndirim bir kez hesaplanıp saklandığı için iki satırda farklı değer görünmesi olanaksızdır.",
    },
    oz: [
      "İki hatayı da kendi sözlerimle açıklayabiliyorum.",
      "Her hatanın hangi örnekte göründüğünü gösterebiliyorum.",
      "Eski hatalı kodu geri koyarsam hangi assert’in duracağını biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.kod-toplama",
    ad: "Çalışan kodu okunur yapmak",
    sure: "35–45 dakika",
    senaryo:
      "Spor salonunun ücret programı doğru çalışıyor ama kimse dokunmaya cesaret edemiyor: a, b, x adları, açıklanmamış sayılar, iki kez yazılmış hesap. Çıktıyı hiç değiştirmeden kodu toparla.",
    hedefler: [
      "Davranışı değiştirmeden yapıyı değiştirmek",
      "Açıklanmamış sayılara ad vermek",
      "Yinelenen hesabı tek fonksiyona almak",
    ],
    dersler: [
      ["cpp.c02-sabitler", "Sabitler"],
      ["cpp.c07-parametre-donus", "Parametreler ve dönüş değerleri"],
      ["cpp.c23-kod-duzeni", "Kod düzeni ve C++ Core Guidelines"],
    ],
    ornekler: [
      {
        ad: "Bir yetişkin, iki öğrenci",
        giris: "1 2 3",
        cikis: "Yetişkin: 1800\nÖğrenci: 2160\nToplam: 3960",
      },
      {
        ad: "Yıllık üyelik",
        giris: "2 0 12",
        cikis: "Yetişkin: 12960\nÖğrenci: 0\nToplam: 12960",
      },
    ],
    adimlar: [
      {
        ad: "Bugünkü davranışı kaydet",
        gorev:
          "Başlangıç kodunu iki örnekle çalıştır ve çıktıyı sakla. Her değişiklikten sonra aynı çıktıyı görmelisin.",
        ipuclari: [
          "Sınır değerini de kaydet: 11 ay ve 12 ay farklı ücretlenir.",
        ],
      },
      {
        ad: "Adları düzelt",
        gorev: "a, b ve x’in ne olduğunu koddan çıkar ve anlamlı adlar ver.",
        ipuclari: [
          "x, her iki ücretle de çarpılıyor; 12 ile karşılaştırılıyor.",
        ],
      },
      {
        ad: "Sayılara ad ver",
        gorev: "600, 360, 12, 90 ve 100’den hangilerinin ada gereksinimi var?",
        ipuclari: [
          "100 yalnız yüzde hesabının parçasıdır; ötekiler salonun değişebilecek kurallarıdır.",
        ],
      },
      {
        ad: "Yinelemeyi kaldır",
        gorev: "İki kez yazılan indirim hesabını tek fonksiyona al.",
        ipuclari: ["Değişen yalnız kişi sayısı ve aylık ücrettir."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>

int main() {
    int a, b, x;
    std::cin >> a >> b >> x;
    int t = a * 600 * x;
    if (x >= 12) t = t * 90 / 100;
    int t2 = b * 360 * x;
    if (x >= 12) t2 = t2 * 90 / 100;
    std::cout << "Yetişkin: " << t << "\n" << "Öğrenci: " << t2 << "\n";
    std::cout << "Toplam: " << t + t2 << "\n";
}`),
    hatalar: [
      {
        hata: "Toparlarken yeni özellik de eklemek",
        neden:
          "Çıktı değişince bunun istenen değişiklik mi yoksa hata mı olduğu anlaşılmaz. Önce toparla, sonra ayrı bir adımda ekle.",
      },
      {
        hata: "Her satıra ne yaptığını yazan yorum koymak",
        neden:
          "“aylarla çarp” yorumu kodu yineler ve kod değişince yalan söyler. İyi bir ad yorumun yerini tutar; yorumu nedeni açıklamak için kullan.",
      },
      {
        hata: "Sabite değerinin adını vermek: const int altiYuz = 600",
        neden:
          "Fiyat 650 olunca ad yanlış kalır. Ad, sayının ne olduğunu değil neyi anlattığını söylemelidir.",
      },
    ],
    sinirlar: [
      "11 ayda indirim yoktur, 12 ayda vardır.",
      "Kişi sayısı 0 olabilir; ilgili satır 0 gösterir.",
    ],
    cozum: kod(String.raw`
#include <iostream>

const int yetiskinAylik = 600;
const int ogrenciAylik = 360;
const int uzunUyelikAyi = 12;
const int uzunUyelikYuzdesi = 90;

int grupUcreti(int kisi, int aylikUcret, int ay) {
    int ucret = kisi * aylikUcret * ay;
    if (ay >= uzunUyelikAyi) {
        ucret = ucret * uzunUyelikYuzdesi / 100;
    }
    return ucret;
}

int main() {
    int yetiskin = 0;
    int ogrenci = 0;
    int ay = 0;
    std::cin >> yetiskin >> ogrenci >> ay;

    int yetiskinUcreti = grupUcreti(yetiskin, yetiskinAylik, ay);
    int ogrenciUcreti = grupUcreti(ogrenci, ogrenciAylik, ay);

    std::cout << "Yetişkin: " << yetiskinUcreti << '\n';
    std::cout << "Öğrenci: " << ogrenciUcreti << '\n';
    std::cout << "Toplam: " << yetiskinUcreti + ogrenciUcreti << '\n';
}`),
    alternatif: {
      ad: "Tarifeyi tek yapıda toplamak",
      kod: kod(String.raw`
#include <iostream>

struct Tarife {
    int yetiskinAylik = 600;
    int ogrenciAylik = 360;
    int uzunUyelikAyi = 12;
    int uzunUyelikYuzdesi = 90;
};

int grupUcreti(const Tarife& tarife, int kisi, int aylikUcret, int ay) {
    int ucret = kisi * aylikUcret * ay;
    return ay >= tarife.uzunUyelikAyi
               ? ucret * tarife.uzunUyelikYuzdesi / 100
               : ucret;
}

int main() {
    const Tarife tarife;
    int yetiskin = 0;
    int ogrenci = 0;
    int ay = 0;
    std::cin >> yetiskin >> ogrenci >> ay;

    int yetiskinUcreti =
        grupUcreti(tarife, yetiskin, tarife.yetiskinAylik, ay);
    int ogrenciUcreti = grupUcreti(tarife, ogrenci, tarife.ogrenciAylik, ay);

    std::cout << "Yetişkin: " << yetiskinUcreti << '\n';
    std::cout << "Öğrenci: " << ogrenciUcreti << '\n';
    std::cout << "Toplam: " << yetiskinUcreti + ogrenciUcreti << '\n';
}`),
      fark: "Birden çok tarife gerekirse (yaz ve kış gibi) aynı fonksiyon ikisiyle de çalışır. Tek tarife varken fazladan parametre taşır; küçük programda sabitler daha yalındır.",
    },
    oz: [
      "Toparlamadan önce ve sonra çıktının aynı olduğunu gösterebiliyorum.",
      "Öğrenci ücreti değişirse tek satır değiştirmem yetiyor.",
      "Hangi sayıya neden ad verdiğimi, hangisine vermediğimi açıklayabiliyorum.",
    ],
  },
];
