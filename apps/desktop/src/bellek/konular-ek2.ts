import type { Girdi } from "./konular-ek.ts";

/** Bellek görsellerinin üçüncü bölümü (0.9.8). Biçimi ve üretimi konular.ts ile aynıdır. */
export const EK_GORSELLER_2: Girdi[] = [
  [
    "py-ilk",
    "python.p00-ilk-program",
    "Satırlar yukarıdan aşağıya çalışır",
    'print(3 + 4) ile print("3 + 4") aynı şeyi mi yazar?',
    "Hayır. Tırnaksız olan hesaplanır ve 7 yazılır; tırnak içindeki olduğu gibi yazılır.",
    `
print("Merhaba")
print(3 + 4)
print("3 + 4")
print("Sonuç:", 3 + 4)`,
    {
      1: "Tırnak içindeki metin olduğu gibi yazılır.",
      2: "Tırnak yok; önce toplam hesaplanır.",
      3: "Tırnak var; işlem yapılmaz.",
      4: "Virgül iki değeri araya boşluk koyarak yazar.",
    },
  ],
  [
    "py-donusum",
    "python.p01-girdi-ve-donusum",
    "Metin mi, sayı mı?",
    "input() “12” verdiğinde metin * 2 kaç olur?",
    "1212. Metin iki kez yazılır; toplama ya da çarpma için önce int ile sayıya çevrilir.",
    `
metin = "12"
iki_kez = metin * 2
sayi = int(metin)
iki_kati = sayi * 2
ondalik = float("2.5")
print(iki_kez, iki_kati, ondalik + sayi)`,
    {
      1: "input() da böyle bir metin verir; tırnaklara dikkat et.",
      2: "Metin çarpılınca yinelenir.",
      3: "int metinden tam sayı üretir.",
      4: "Bu kez gerçekten çarpılır.",
      5: "Ondalıklı metin için float gerekir.",
      6: "Üç ayrı sonuç yan yana yazılacak.",
    },
  ],
  [
    "py-bicim",
    "python.p05-bicimli-yazma",
    "Yazılan değişir, değer değişmez",
    'f"{fiyat:.2f}" yazınca fiyat yuvarlanır mı?',
    "Hayır. Yalnız ekrana gidecek yeni metin iki basamaklı olur; fiyat aynı kalır.",
    `
ad = "çay"
fiyat = 12.3456
iki = f"{fiyat:.2f}"
sola = f"{ad:<6}|"
saga = f"{ad:>6}|"
binlik = f"{1234567:,}"
print(iki, sola, saga, binlik, fiyat)`,
    {
      1: "Üç harfli metin.",
      2: "Dört ondalık basamağı var.",
      3: ".2f noktadan sonra iki basamak yazar; sonuç bir metindir.",
      4: "< sola yaslar, 6 toplam genişliktir.",
      5: "> sağa yaslar; boşluklar başa gelir.",
      6: ", binlik ayırıcı koyar.",
      7: "fiyat hâlâ ilk değerinde.",
    },
  ],
  [
    "py-assert",
    "python.p10-assert-ile-test",
    "Test geçerse sessiz kalır",
    "assert doğruysa ekrana ne yazar?",
    "Hiçbir şey. Yalnız koşul yanlışsa program AssertionError ile durur.",
    `
def indirimli(fiyat, oran):
    return fiyat - fiyat * oran / 100

sonuc = indirimli(200, 10)
assert sonuc == 180
assert indirimli(50, 0) == 50
print("Testler geçti")`,
    {
      1: "Fonksiyon tanımlanır; henüz çalışmaz.",
      2: "Bu çağrının kendi fiyat ve oran değerleri var.",
      4: "Sınanacak sonuç üretilir.",
      5: "Koşul doğru; program sessizce sürer.",
      6: "Kenar durum: indirim yoksa fiyat değişmemeli.",
      7: "Buraya gelindiyse iki test de geçti.",
    },
  ],
  [
    "py-hata-bul",
    "python.p10-hata-ayiklama",
    "Yanlış satırı değerlerden bul",
    "Ortalama 5 çıkmalıydı, neden 2 çıktı?",
    "toplam = 0 döngünün içinde. Her turda sıfırlandığı için yalnız son not toplanıyor.",
    `
notlar = [4, 5, 6]
for n in notlar:
    toplam = 0
    toplam = toplam + n
ortalama = toplam / len(notlar)
print(ortalama)`,
    {
      1: "Beklenen ortalama 5.",
      2: "Sıradaki not alınır.",
      3: "Hata burada: önceki toplam siliniyor.",
      4: "Yalnız bu turun notu kalıyor.",
      5: "15 yerine yalnız 6, üçe bölünüyor.",
      6: "Düzeltmek için toplam = 0 döngüden önceye alınır.",
    },
  ],
  [
    "py-regex",
    "python.p11-duzenli-ifadeler",
    "Desen metinde ne bulur?",
    "\\d+ deseni “A12 B7” içinde kaç parça bulur?",
    "İki: 12 ve 7. + işareti yan yana rakamları tek parça sayar.",
    String.raw`
import re
metin = "A12 B7 C305"
sayilar = re.findall(r"\d+", metin)
tekler = re.findall(r"\d", metin)
kodlar = re.findall(r"[A-Z]\d+", metin)
toplam = sum(int(s) for s in sayilar)
print(sayilar, len(tekler), kodlar, toplam)`,
    {
      1: "Düzenli ifade modülü.",
      2: "İçinde arama yapılacak metin.",
      3: "\\d bir rakam, + bir ya da daha çok demektir.",
      4: "+ olmayınca her rakam ayrı parçadır.",
      5: "Bir büyük harf ve ardından rakamlar.",
      6: "Bulunanlar metindir; toplamak için int gerekir.",
      7: "Dört sonuç yazılacak.",
    },
  ],
  [
    "py-sayac",
    "python.p06-standart-kitaplik",
    "Saymayı kitaplığa bırak",
    "Counter olmasaydı aynı sayımı nasıl yapardın?",
    "Boş bir sözlük açıp her harf için değeri 1 artırırdın. Counter bunu hazır yapar.",
    `
from collections import Counter
metin = "kalem"
elle = {}
for h in metin + "ak":
    elle[h] = elle.get(h, 0) + 1
hazir = Counter(metin + "ak")
ayni = dict(hazir) == elle
print(hazir["k"], hazir["z"], ayni)`,
    {
      1: "Counter, collections modülünden alınır.",
      2: "Sayılacak metin.",
      3: "Önce aynı işi elle yapalım.",
      4: "Sıradaki harf alınır.",
      5: "get, harf yoksa 0 verir; üstüne 1 eklenir.",
      6: "Counter aynı sayımı tek satırda yapar.",
      7: "İki sayım karşılaştırılır.",
      8: "Olmayan harf için hata değil 0 döner.",
    },
  ],
  [
    "c-ilk",
    "c.k01-ilk-program",
    "main içindeki sıra",
    "\\n olmasaydı iki yazı nasıl görünürdü?",
    "Yan yana. printf satır sonunu kendiliğinden koymaz.",
    `
#include <stdio.h>

int main(void) {
    printf("Merhaba ");
    printf("C\\n");
    printf("Bitti\\n");
    return 0;
}`,
    {
      4: "Sonunda \\n yok; imleç aynı satırda kalır.",
      5: "Yazı kaldığı yerden sürer, \\n ile satır biter.",
      6: "Yeni satıra yazılır.",
      7: "0, programın sorunsuz bittiğini bildirir.",
    },
  ],
  [
    "c-bicim",
    "c.k01-bicim-belirtecleri",
    "Aynı değer, başka görünüş",
    "65 sayısı %c ile yazılınca ne görünür?",
    "A harfi. Bellekteki değer aynıdır; belirteç yalnız nasıl yazılacağını söyler.",
    `
#include <stdio.h>

int main(void) {
    int kod = 65;
    double oran = 2.0 / 3.0;
    printf("%d %c %x\\n", kod, kod, (unsigned)kod);
    printf("%f %.2f\\n", oran, oran);
    printf("[%5d] [%-5d]\\n", kod, kod);
    return 0;
}`,
    {
      4: "Dört baytlık tam sayı.",
      5: "Sekiz baytlık ondalıklı sayı.",
      6: "%d onluk, %c karakter, %x on altılık yazar.",
      7: "%f altı basamak, %.2f iki basamak yazar.",
      8: "5 en az genişliktir; eksi işareti sola yaslar.",
      9: "İki değişkenin değeri hiç değişmedi.",
    },
  ],
  [
    "c-scanf",
    "c.k02-scanf",
    "scanf neden adres ister?",
    "Klavyeden “7 elma” girilirse iki tam sayı bekleyen scanf kaç döndürür?",
    "1. İlk sayı okunur, ikincisi harfe takılır ve değişken eski değerinde kalır.",
    `
#include <stdio.h>

int main(void) {
    int a = 0;
    int b = 0;
    int okunan = sscanf("12 30", "%d %d", &a, &b);
    printf("%d: %d %d\\n", okunan, a, b);
    okunan = sscanf("7 elma", "%d %d", &a, &b);
    printf("%d: %d %d\\n", okunan, a, b);
    return 0;
}`,
    {
      4: "Okunacak değerin yeri hazır.",
      5: "İkinci yer.",
      6: "sscanf klavye yerine metinden okur; kuralları scanf ile aynıdır. &a, a’nın adresidir.",
      7: "İki sayı da adreslerine yazıldı.",
      8: "İkinci %d “elma” sözcüğüne takılır.",
      9: "Dönen 1, yalnız bir değer okunduğunu söyler; b eski değerinde.",
      10: "Bu yüzden dönen değer her zaman denetlenir.",
    },
  ],
  [
    "c-switch",
    "c.k03-switch",
    "break unutulursa",
    "gun 2 iken neden iki satır yazılır?",
    "case 2’nin sonunda break yok; çalışma case 3’ün içine akar.",
    `
#include <stdio.h>

int main(void) {
    int gun = 2;
    int is = 0;
    switch (gun) {
    case 1:
        is = 10;
        break;
    case 2:
        is = 20;
    case 3:
        is = is + 5;
        break;
    default:
        is = -1;
    }
    printf("%d\\n", is);
    return 0;
}`,
    {
      4: "Seçimi bu değer belirler.",
      5: "Sonuç burada tutulacak.",
      6: "Değere uyan case aranır; case 1 atlanır.",
      11: "case 2 uyar, içine girilir. Ardında break yok.",
      12: "Bir sonraki case’e akılır; değer yeniden sorulmaz.",
      13: "20’nin üstüne 5 eklendi.",
      14: "break switch’ten çıkarır; default çalışmaz.",
      18: "25 yazılır; break olsaydı 20 yazılırdı.",
      19: "Program biter.",
    },
  ],
  [
    "c-satir",
    "c.k05-satir-okuma",
    "Satır sonunu temizle",
    "fgets ile okunan adın sonunda neden fazladan bir satır atlanır?",
    "fgets, Enter tuşunun \\n karakterini de diziye koyar.",
    `
#include <stdio.h>
#include <string.h>

int main(void) {
    char ad[10] = "Ali Can\\n";
    int once = (int)strlen(ad);
    int yer = (int)strcspn(ad, "\\n");
    ad[yer] = '\\0';
    printf("[%s] %d %d\\n", ad, once, (int)strlen(ad));
    return 0;
}`,
    {
      5: "fgets’in bıraktığı içerik böyledir: boşluk da \\n da içindedir.",
      6: "\\n de sayılır.",
      7: "strcspn, \\n karakterinin kaçıncı yerde olduğunu verir.",
      8: "O yere \\0 konur; metin orada biter.",
      9: "Ad artık tek satırda ve bir harf daha kısa.",
      10: "Program biter.",
    },
  ],
  [
    "c-const-isaretci",
    "c.k06-const-isaretci",
    "Oku ama değiştirme",
    "const int *p tanımından sonra p++ yazılabilir mi?",
    "Evet. Değişmeyen, p’nin gösterdiği sayıdır; p başka bir yeri gösterebilir.",
    `
#include <stdio.h>

int main(void) {
    int not[3] = {70, 85, 90};
    const int *p = not;
    int toplam = *p;
    p++;
    toplam = toplam + *p;
    not[1] = 60;
    printf("%d %d\\n", toplam, *p);
    return 0;
}`,
    {
      4: "Üç tam sayı yan yana.",
      5: "p dizinin başını gösterir; *p = 5 yazmak derlenmez.",
      6: "Okumak serbesttir.",
      7: "p bir sonraki sayıya geçer; bu da serbesttir.",
      8: "85 eklenir.",
      9: "Dizi const değil; kendi adıyla değiştirilebilir.",
      10: "*p yeni değeri, 60’ı okur.",
      11: "Program biter.",
    },
  ],
  [
    "c-enum",
    "c.k07-enum-ve-typedef",
    "Adların arkasındaki sayılar",
    "KIRMIZI, SARI, YESIL adlarının değeri kaçtır?",
    "0, 1 ve 2. enum, ilk addan başlayıp birer artırır.",
    `
#include <stdio.h>
enum isik { KIRMIZI, SARI, YESIL };

int main(void) {
    int simdi = KIRMIZI;
    simdi = SARI;
    int gec = simdi == YESIL;
    simdi = YESIL;
    gec = simdi == YESIL;
    printf("%d %d\\n", simdi, gec);
    return 0;
}`,
    {
      5: "Bellekte yalnız 0 sayısı durur; ad derlemede kullanılır.",
      6: "SARI 1’dir.",
      7: "1 ile 2 eşit değil; sonuç 0.",
      8: "YESIL 2’dir.",
      9: "Şimdi eşit; sonuç 1.",
      10: "Adlar değil sayılar yazılır.",
      11: "Program biter.",
    },
  ],
  [
    "c-makro",
    "c.k09-onislemci",
    "Makro metni yapıştırır",
    "KARE(1 + 2) neden 9 değil 5 verir?",
    "x yerine 1 + 2 aynen yazılır: 1 + 2 * 1 + 2. Çarpma önce yapılır.",
    `
#include <stdio.h>
#define KARE(x) x * x
#define DOGRU_KARE(x) ((x) * (x))

int main(void) {
    int a = KARE(3);
    int b = KARE(1 + 2);
    int c = DOGRU_KARE(1 + 2);
    printf("%d %d %d\\n", a, b, c);
    return 0;
}`,
    {
      6: "3 * 3 olur; sorun görünmez.",
      7: "1 + 2 * 1 + 2 olur.",
      8: "Ayraçlar işlemin sırasını korur.",
      9: "Aynı işlem, iki ayrı sonuç.",
      10: "Program biter.",
    },
  ],
  [
    "c-hata-kodu",
    "c.k10-hata-yonetimi",
    "Sonuç ayrı, hata ayrı",
    "Fonksiyon hem sonucu hem hatayı nasıl bildirir?",
    "Dönen değerle hatayı, adresini aldığı değişkenle sonucu bildirir.",
    `
#include <stdio.h>

int bol(int a, int b, int *sonuc) {
    if (b == 0) {
        return 1;
    }
    *sonuc = a / b;
    return 0;
}

int main(void) {
    int x = -1;
    int hata = bol(12, 4, &x);
    printf("%d %d\\n", hata, x);
    hata = bol(12, 0, &x);
    printf("%d %d\\n", hata, x);
    return 0;
}`,
    {
      4: "Sıfıra bölme önce denetlenir.",
      5: "Bölme yapılmadan 1, yani hata döner.",
      7: "Sonuç main içindeki x’in yerine yazılır.",
      8: "0, sorun yok demektir.",
      12: "Sonucun yazılacağı yer.",
      13: "x’in adresi verilir.",
      14: "Hata 0; x güvenle kullanılır.",
      15: "Bu kez bölen 0.",
      16: "Hata 1; x’e dokunulmadı, eski değerinde.",
      17: "Program biter.",
    },
  ],
];
