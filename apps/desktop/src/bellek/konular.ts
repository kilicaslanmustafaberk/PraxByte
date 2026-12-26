/**
 * Python ve C için bellek görselleri (0.9.8). Adımlar elle yazılmaz: `tools/egitim/bellek-uret.mjs` programı gerçek
 * ortamında (Pyodide ya da WASI C derleyicisi) çalıştırıp `izler.json` dosyasına kaydeder. Burada yalnız program,
 * ön soru ve satır açıklamaları durur.
 */
import { EK_GORSELLER } from "./konular-ek.ts";
import { EK_GORSELLER_2 } from "./konular-ek2.ts";
import type { BellekGorseli } from "./tip.ts";

const g = (
  id: string,
  ders: string,
  ad: string,
  soru: string,
  yanit: string,
  kod: string,
  notlar: Record<number, string>,
): BellekGorseli => ({
  id,
  ders,
  dil: ders.startsWith("c.") ? "c" : "python",
  ad,
  soru,
  yanit,
  kod: kod.trim(),
  notlar,
});

export const BELLEK_GORSELLERI: BellekGorseli[] = [
  g(
    "py-degisken",
    "python.p01-degiskenler",
    "Değişkenin değeri değişince",
    "b = a yazıldıktan sonra a değişirse b de değişir mi?",
    "Hayır. a = 10 satırı a adını yeni bir değere bağlar; b eski değerinde kalır.",
    `
a = 5
b = a
a = 10
ad = "Ada"
gecti = True
print(a, b, ad, gecti)`,
    {
      1: "a adı 5 değerine bağlanacak.",
      2: "b, a’nın şu anki değerini alacak. İki ad arasında kalıcı bir bağ kurulmaz.",
      3: "Yalnız a yeniden bağlanacak.",
      4: "Metin değeri; türü str.",
      5: "Mantıksal değer; türü bool.",
      6: "Dört değer yan yana yazılacak.",
    },
  ),
  g(
    "py-liste",
    "python.p03-listeler",
    "Liste büyür, küçülür",
    "insert(1, 15) sonrasında 20 kaçıncı indise geçer?",
    "2. indise. Araya giren öğe, sağındakileri birer yer kaydırır.",
    `
sayilar = [10, 20, 30]
sayilar.append(40)
sayilar.insert(1, 15)
sayilar[0] = 5
sayilar.pop()
sayilar.remove(20)
son = sayilar[-1]
print(sayilar, son)`,
    {
      1: "Üç öğeli liste oluşacak; indisler 0’dan başlar.",
      2: "append yeni öğeyi sona koyar.",
      3: "insert araya koyar; sağdakiler kayar.",
      4: "İndisle atama öğeyi yerinde değiştirir.",
      5: "pop son öğeyi çıkarır.",
      6: "remove değeri arar ve ilk bulduğunu çıkarır.",
      7: "Eksi 1, sondan birinci öğedir.",
      8: "Kalan liste ve son öğe yazılacak.",
    },
  ),
  g(
    "py-dilim",
    "python.p03-dilim-ve-gezme",
    "Dilim yeni bir listedir",
    "bas listesine 99 yazılınca harfler listesi değişir mi?",
    "Hayır. Dilim, öğeleri yeni bir listeye kopyalar.",
    `
sayilar = [10, 20, 30, 40, 50]
bas = sayilar[:2]
orta = sayilar[1:4]
ters = sayilar[::-1]
bas[0] = 99
print(sayilar[0], bas[0], orta, sayilar[-2])`,
    {
      1: "Beş öğeli liste.",
      2: "0 ve 1. indisler alınır; 2 dahil değildir.",
      3: "1, 2 ve 3. indisler alınır.",
      4: "Adım eksi 1 olunca sondan başa gidilir.",
      5: "Yalnız dilimden doğan yeni liste değişir.",
      6: "Eksi 2, sondan ikinci öğedir.",
    },
  ),
  g(
    "py-ayni-liste",
    "python.p05-ic-ice-veri",
    "İki ad, tek liste",
    "b.append(3) çalışınca a neyi gösterir?",
    "[1, 2, 3]. b = a yeni liste oluşturmaz; iki ad aynı listeyi gösterir.",
    `
a = [1, 2]
b = a
b.append(3)
print(a)
c = a.copy()
c.append(4)
print(a, c)
print(a is b, a is c)`,
    {
      1: "Bir liste oluşacak ve a onu gösterecek.",
      2: "Yeni liste yok: b de aynı kutuya bakacak.",
      3: "Tek bir liste var; değişiklik iki addan da görünür.",
      4: "a üzerinden de üç öğe görünecek.",
      5: "copy öğeleri yeni bir listeye kopyalar.",
      6: "Yalnız c’nin listesi büyür.",
      7: "İki ayrı liste yazılacak.",
      8: "is, iki adın aynı nesneyi gösterip göstermediğini sorar.",
    },
  ),
  g(
    "py-sig-kopya",
    "python.p05-ic-ice-veri",
    "copy yalnız dış listeyi kopyalar",
    "kopya[0].append(9) çalışınca tablo değişir mi?",
    "Evet. Dış liste kopyalandı ama iç listeler ortak kaldı.",
    `
tablo = [[1, 2], [3, 4]]
kopya = tablo.copy()
kopya[0].append(9)
kopya[1] = [0]
print(tablo)
print(kopya)`,
    {
      1: "Dış liste, iki iç listeyi gösterir.",
      2: "Yeni bir dış liste; okları aynı iç listelere gider.",
      3: "Ortak iç liste değişecek; iki taraftan da görünür.",
      4: "Yalnız kopyanın 1. hücresi yeni bir listeye bakacak.",
      5: "İlk satırda 9 var, ikinci satır eski hâlinde.",
      6: "Kopyanın hâli.",
    },
  ),
  g(
    "py-demet-kume",
    "python.p03-demet-ve-kume",
    "Demet sabit, küme tekrarsız",
    "Kümeye 3 iki kez eklenirse kaç öğe olur?",
    "Bir tane. Küme aynı değeri ikinci kez saklamaz.",
    `
nokta = (4, 7)
x, y = nokta
renkler = {3, 1, 3}
renkler.add(1)
renkler.add(8)
print(x + y, len(renkler), 3 in renkler)`,
    {
      1: "Demet oluşur; öğeleri sonradan değişmez.",
      2: "Demetin öğeleri iki ada dağıtılır.",
      3: "Yinelenen 3 bir kez saklanır.",
      4: "1 zaten var; küme değişmez.",
      5: "Yeni değer eklenir. Kümenin sırası yoktur.",
      6: "in ile üyelik sorulur.",
    },
  ),
  g(
    "py-sozluk",
    "python.p03-sozlukler",
    "Anahtar ve değer",
    'stok["elma"] = 7 yeni bir kayıt mı ekler?',
    "Hayır. Anahtar varsa değeri değişir; yoksa yeni kayıt eklenir.",
    `
stok = {"elma": 5, "armut": 2}
stok["elma"] = 7
stok["kiraz"] = 4
del stok["armut"]
for ad, adet in stok.items():
    print(ad, adet)
print(stok.get("incir", 0))`,
    {
      1: "Her anahtar bir değere bağlanır.",
      2: "Anahtar var: değeri değişir.",
      3: "Anahtar yok: yeni kayıt eklenir.",
      4: "Kayıt tümüyle silinir.",
      5: "Sıradaki anahtar ile değer ad ve adet değişkenlerine geçer.",
      6: "Bu turun kaydı yazılır.",
      7: "get, anahtar yoksa hata yerine verilen değeri döndürür.",
    },
  ),
  g(
    "py-dongu",
    "python.p02-for-ve-range",
    "İç içe döngü ve birikim",
    "İçteki satır toplam kaç kez çalışır?",
    "6 kez. Dıştaki 2 turun her birinde içteki döngü 3 tur atar.",
    `
toplam = 0
for satir in range(1, 3):
    for sutun in range(1, 4):
        toplam += satir * sutun
    print(satir, toplam)`,
    {
      1: "Toplam 0’dan başlar.",
      2: "Dış döngü: satir 1 ve 2 olur.",
      3: "İç döngü her dış turda baştan başlar.",
      4: "O anki çarpım toplama eklenir.",
      5: "İç döngü bitti; ara toplam yazılır.",
    },
  ),
  g(
    "py-fonksiyon",
    "python.p04-def-ve-return",
    "Çağrı, dönen değer ve çağıran satır",
    "kare(3) çalışırken ana programdaki n değişir mi?",
    "Hayır. Fonksiyonun kendi n’si vardır; ana programdaki n ayrı durur.",
    `
def kare(n):
    sonuc = n * n
    return sonuc

n = 10
a = kare(3)
b = kare(a)
print(n, a, b)`,
    {
      1: "Fonksiyon tanımlanır; içi henüz çalışmaz.",
      2: "Yeni çerçevede çarpım hesaplanır.",
      3: "Değer çağıran satıra döner; çerçeve kapanır.",
      5: "Ana programın kendi n’si.",
      6: "Çağrı yeni bir çerçeve açar; oradaki n 3’tür.",
      7: "Önceki sonuç yeni çağrıya verilir.",
      8: "Ana programdaki n değişmedi.",
    },
  ),
  g(
    "py-varsayilan",
    "python.p04-parametreler",
    "Listeyi alan fonksiyon",
    "ekle fonksiyonu listeyi değiştirince çağıran bunu görür mü?",
    "Evet. Parametre aynı listeyi gösterir. Yeniden bağlanırsa bağ kopar.",
    `
def ekle(liste, deger):
    liste.append(deger)
    liste = [0]

notlar = [70, 80]
ekle(notlar, 95)
print(notlar)`,
    {
      1: "Fonksiyon tanımlanır.",
      2: "Çağıranın listesi büyür: iki ad aynı kutuya bakıyor.",
      3: "Yalnız yerel ad yeni bir listeye bağlanır; çağıranınki etkilenmez.",
      5: "Ana programın listesi.",
      6: "liste adı, notlar ile aynı kutuyu gösterecek.",
      7: "95 eklendi, [0] görünmüyor.",
    },
  ),
  g(
    "py-kapsam",
    "python.p06-kapsam",
    "Yerel ve genel ad",
    "arttir() bitince genel sayac kaçtır?",
    "1. global yazıldığı için fonksiyon genel adı değiştirir; dene() yalnız kendi yerelini değiştirir.",
    `
sayac = 0

def dene():
    sayac = 50

def arttir():
    global sayac
    sayac += 1

dene()
arttir()
print(sayac)`,
    {
      1: "Genel ad.",
      3: "Tanımlanır, çalışmaz.",
      4: "Fonksiyonun içinde yeni bir yerel ad doğar.",
      6: "Tanımlanır, çalışmaz.",
      8: "global sayesinde ana programdaki ad değişir.",
      10: "dene kendi çerçevesinde çalışacak.",
      11: "arttir genel ada dokunacak.",
      12: "Genel ad yazılır.",
    },
  ),
  g(
    "py-sinif",
    "python.p08-sinif-ve-nesne",
    "Bir sınıf, iki nesne",
    "a.yatir(50) b’nin bakiyesini değiştirir mi?",
    "Hayır. Her nesnenin kendi nitelikleri vardır; self o anki nesneyi gösterir.",
    `
class Hesap:
    def __init__(self, sahip, bakiye):
        self.sahip = sahip
        self.bakiye = bakiye

    def yatir(self, tutar):
        self.bakiye += tutar

a = Hesap("Ada", 100)
b = Hesap("Bora", 20)
a.yatir(50)
print(a.bakiye, b.bakiye)`,
    {
      1: "Sınıf tanımlanır; henüz nesne yok.",
      2: "Nesne kurulurken çalışacak yöntem tanımlanır.",
      3: "self yeni nesneyi gösterir; ilk niteliği yazılır.",
      4: "İkinci niteliği yazılır.",
      6: "Bakiyeyi değiştiren yöntem tanımlanır.",
      7: "self, a’nın gösterdiği nesnedir.",
      9: "Yeni nesne oluşur ve __init__ çalışır.",
      10: "İkinci nesne ayrı bir kutudur.",
      11: "Yöntem a üzerinden çağrılır; self = a.",
      12: "Yalnız a değişti.",
    },
  ),
  g(
    "py-uretec",
    "python.p09-uretec",
    "yield bekler, sonra kaldığı yerden sürer",
    "Üreteç oluşturulduğu anda içindeki satırlar çalışır mı?",
    "Hayır. Gövde ilk next ile başlar, her yield’da bekler.",
    `
def say(n):
    i = 1
    while i <= n:
        yield i
        i += 1

u = say(2)
print("hazır")
print(next(u))
print(next(u))
print(list(u))`,
    {
      1: "Üreteç fonksiyonu tanımlanır.",
      2: "İlk next ile gövde başlar.",
      3: "Koşul her sürdürmede yeniden sınanır.",
      4: "Değer verilir ve üreteç burada bekler; i saklanır.",
      5: "Sonraki next ile buradan sürer.",
      7: "Üreteç oluşur, gövdesi çalışmaz.",
      8: "Gövdeden önce bu yazı görünür.",
      9: "İlk değer istenir.",
      10: "Kaldığı yerden sürer.",
      11: "Kalan değer yok; liste boştur.",
    },
  ),
  g(
    "py-hata",
    "python.p04-hata-yakalama",
    "Hata olunca akış nereye gider?",
    'int("on") satırından sonraki satır çalışır mı?',
    "Hayır. Akış doğrudan uygun except bölümüne atlar.",
    `
toplam = 0
for metin in ["7", "on", "5"]:
    try:
        sayi = int(metin)
        toplam += sayi
    except ValueError:
        print("Sayı değil:", metin)
print(toplam)`,
    {
      1: "Toplam 0’dan başlar.",
      2: "Sıradaki metin alınır.",
      3: "Hata çıkabilecek bölüm.",
      4: "Dönüşüm denenir.",
      5: "Yalnız dönüşüm başarılıysa çalışır.",
      6: "Çıkan hatanın türü burayla karşılaştırılır.",
      7: "Hatalı metin bildirilir; döngü sürer.",
      8: "7 + 5 yazılır.",
    },
  ),
  g(
    "py-json",
    "python.p07-json",
    "Metin ile veri arasında JSON",
    "json.dumps sonucu sözlük müdür?",
    "Hayır, metindir (str). json.loads o metinden yeni bir sözlük kurar.",
    `
import json

veri = {"ad": "Ada", "notlar": [90, 85]}
metin = json.dumps(veri)
geri = json.loads(metin)
geri["notlar"].append(70)
print(type(metin).__name__, len(veri["notlar"]), len(geri["notlar"]))`,
    {
      1: "json modülü alınır.",
      3: "Sözlüğün içinde bir liste var.",
      4: "dumps veriyi tek bir metne çevirir.",
      5: "loads metinden yeni nesneler kurar.",
      6: "Yalnız yeni listeye eklenir.",
      7: "İki liste ayrı: 2 ve 3 öğe.",
    },
  ),
  g(
    "py-dosya",
    "python.p07-dosya-okuma-yazma",
    "Dosyayı satır satır okumak",
    "strip() olmasa isimler listesinde ne kalırdı?",
    "Her satırın sonundaki \\n karakteri de metnin içinde kalırdı.",
    `
with open("adlar.txt", "w", encoding="utf-8") as f:
    f.write("Ada\\nBora\\n")
isimler = []
with open("adlar.txt", encoding="utf-8") as f:
    for satir in f:
        isimler.append(satir.strip())
print(isimler)`,
    {
      1: "Dosya yazmak için açılır; with bitince kapanır.",
      2: "İki satır yazılır.",
      3: "Boş liste.",
      4: "Aynı dosya okumak için açılır.",
      5: "Sıradaki satır, sonundaki \\n ile gelir.",
      6: "strip satır sonunu atar, liste büyür.",
      7: "Okunan adlar.",
    },
  ),
  g(
    "c-degisken",
    "c.k02-degiskenler",
    "Değişken bellekte bir yerdir",
    "Değer verilmemiş toplam değişkeninde ne vardır?",
    "Belirsiz bir değer. Okumadan önce mutlaka değer ver.",
    `
#include <stdio.h>

int main(void) {
    int elma = 3;
    int armut = 4;
    int toplam;
    toplam = elma + armut;
    elma = 10;
    printf("%d\\n", toplam);
    return 0;
}`,
    {
      4: "elma için yer ayrılır ve 3 yazılır.",
      5: "armut ayrı bir yerdir.",
      6: "Yer ayrılır ama değer verilmez.",
      7: "İki değer okunur, toplam yazılır.",
      8: "elma değişir; toplam kendiliğinden yenilenmez.",
      9: "toplam 7 olarak kalır.",
      10: "main biter.",
    },
  ),
  g(
    "c-adres",
    "c.k06-adres-ve-isaretci",
    "& adresi verir, * o adrese gider",
    "*p = 20 satırı hangi değişkeni değiştirir?",
    "sayi değişkenini. p’nin içinde sayi’nin adresi vardır.",
    `
#include <stdio.h>

int main(void) {
    int sayi = 7;
    int baska = 1;
    int *p = &sayi;
    *p = 20;
    p = &baska;
    *p = 30;
    printf("%d %d\\n", sayi, baska);
    return 0;
}`,
    {
      4: "sayi bellekte yer alır.",
      5: "baska ayrı bir yerdir.",
      6: "&sayi, sayi’nin adresidir; p onu saklar.",
      7: "* ile adrese gidilir: sayi değişir.",
      8: "p artık baska’yı gösterir. sayi etkilenmez.",
      9: "Aynı yazım bu kez baska’yı değiştirir.",
      10: "İki değer yazılır.",
      11: "main biter.",
    },
  ),
  g(
    "c-parametre",
    "c.k06-isaretci-parametre",
    "Değerle ve adresle aktarım",
    "degerle(x) çağrısı x’i değiştirir mi?",
    "Hayır. Fonksiyon değerin kopyasını alır. Adres alan fonksiyon ise asıl değişkeni değiştirir.",
    `
#include <stdio.h>

void degerle(int n) {
    n = n + 98;
}

void adresle(int *n) {
    *n = 50;
}

int main(void) {
    int x = 1;
    degerle(x);
    adresle(&x);
    printf("%d\\n", x);
    return 0;
}`,
    {
      4: "Yalnız kopya değişir.",
      5: "Fonksiyon biter; kopya yok olur.",
      8: "Adrese gidilir: main içindeki x değişir.",
      9: "Fonksiyon biter.",
      12: "x için yer ayrılır.",
      13: "x’in değeri kopyalanıp verilir.",
      14: "x’in adresi verilir.",
      15: "50 yazılır.",
      16: "main biter.",
    },
  ),
  g(
    "c-dizi",
    "c.k06-isaretci-ve-dizi",
    "Dizi elemanları yan yana durur",
    "p + 2 kaç bayt ileriyi gösterir?",
    "int 4 bayt olduğu için 8 bayt. İşaretçi eleman eleman ilerler.",
    `
#include <stdio.h>

int main(void) {
    int not[4] = {70, 85, 90, 60};
    int *p = not;
    p = p + 2;
    *p = 100;
    p[1] = 65;
    printf("%d %d\\n", not[2], not[3]);
    return 0;
}`,
    {
      4: "Dört eleman art arda dizilir.",
      5: "Dizinin adı, ilk elemanın adresi yerine geçer.",
      6: "İki eleman ileri gidilir.",
      7: "Gösterilen eleman, not[2], değişir.",
      8: "p[1], p’den bir sonraki elemandır: not[3].",
      9: "Değişen iki eleman yazılır.",
      10: "main biter.",
    },
  ),
  g(
    "c-metin",
    "c.k05-metinler",
    "Metnin sonundaki \\0",
    "ad[2] = '\\0' yazılınca printf ne yazar?",
    "ad yazar. printf ilk \\0 karakterinde durur; sonrası bellekte kalır ama yazılmaz.",
    `
#include <stdio.h>

int main(void) {
    char ad[8] = "Adana";
    ad[0] = 'a';
    ad[2] = '\\0';
    printf("%s\\n", ad);
    return 0;
}`,
    {
      4: "Beş harf ve sonuna \\0 yazılır; kalan yerler de \\0’dır.",
      5: "Tek karakter değişir.",
      6: "Metin artık iki harflidir.",
      7: "Yazma ilk \\0’da durur.",
      8: "main biter.",
    },
  ),
  g(
    "c-heap",
    "c.k08-malloc-ve-free",
    "malloc, free ve boşa kalan işaretçi",
    "free(d) sonrasında d’nin içindeki adres silinir mi?",
    "Hayır. Adres durur ama yer artık senin değildir. Bu yüzden d = NULL yazılır.",
    `
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *d = malloc(3 * sizeof(int));
    if (d == NULL) return 1;
    d[0] = 5;
    d[1] = 6;
    d[2] = 7;
    printf("%d\\n", d[0] + d[1] + d[2]);
    free(d);
    d = NULL;
    return 0;
}`,
    {
      5: "Heap’ten üç int’lik yer istenir. İçi belirsizdir.",
      6: "Yer verilmemişse malloc NULL döndürür.",
      7: "İlk eleman yazılır.",
      8: "İkinci eleman yazılır.",
      9: "Üçüncü eleman yazılır.",
      10: "Üç değer okunur.",
      11: "Yer geri verilir. Bundan sonra okumak tanımsız davranıştır.",
      12: "İşaretçi, yanlışlıkla kullanılmasın diye boşaltılır.",
      13: "main biter.",
    },
  ),
  g(
    "c-realloc",
    "c.k08-buyuyen-dizi",
    "Dolunca büyüyen dizi",
    "realloc eski değerleri korur mu?",
    "Evet. Gerekirse yeni bir yere taşır; bu yüzden dönen adres saklanır.",
    `
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int boy = 0, yer = 2;
    int *d = calloc(yer, sizeof(int));
    if (d == NULL) return 1;
    for (int i = 1; i <= 3; i++) {
        if (boy == yer) {
            int *yeni = realloc(d, 2 * yer * sizeof(int));
            if (yeni == NULL) break;
            d = yeni;
            yer = 2 * yer;
        }
        d[boy] = i * 10;
        boy++;
    }
    printf("%d %d\\n", boy, yer);
    free(d);
    return 0;
}`,
    {
      5: "Dizide 0 öğe var, 2 öğelik yer istenecek.",
      6: "calloc yeri ayırır ve sıfırlar.",
      7: "Yer verilmemişse calloc NULL döndürür.",
      8: "Üç değer eklenecek.",
      9: "Yer doldu mu?",
      10: "İki katı yer istenir; eski değerler korunur.",
      11: "Yer büyütülemezse eski dizi yerinde kalır.",
      12: "Yeni adres saklanır.",
      13: "Yeni kapasite yazılır.",
      15: "Değer ilk boş yere yazılır.",
      16: "Öğe sayısı artar.",
      18: "3 öğe, 4 öğelik yer.",
      19: "Yer geri verilir.",
      20: "main biter.",
    },
  ),
  g(
    "c-struct",
    "c.k07-struct",
    "struct kopyası ve adresi",
    "b = a sonrasında b.puan değişirse a etkilenir mi?",
    "Hayır. struct ataması bütün alanları kopyalar.",
    `
#include <stdio.h>

struct Ogrenci {
    int no;
    int puan;
};

int main(void) {
    struct Ogrenci a = {12, 80};
    struct Ogrenci b = a;
    struct Ogrenci *p = &a;
    b.puan = 40;
    p->puan = 95;
    printf("%d %d\\n", a.puan, b.puan);
    return 0;
}`,
    {
      9: "İki alan yan yana durur.",
      10: "Bütün alanlar yeni bir yere kopyalanır.",
      11: "p, a’nın adresini saklar.",
      12: "Yalnız kopya değişir.",
      13: "->, adresteki struct’ın alanına gider: a değişir.",
      14: "95 ve 40 yazılır.",
      15: "main biter.",
    },
  ),
  g(
    "c-bagli-liste",
    "c.k08-bagli-liste",
    "Düğümler birbirini gösterir",
    "Listenin bittiği nasıl anlaşılır?",
    "Son düğümün sonraki alanı NULL’dır.",
    `
#include <stdio.h>
#include <stdlib.h>

struct Dugum {
    int deger;
    struct Dugum *sonraki;
};

int main(void) {
    struct Dugum *bas = NULL;
    for (int i = 1; i <= 3; i++) {
        struct Dugum *y = malloc(sizeof *y);
        if (y == NULL) return 1;
        y->deger = i * 10;
        y->sonraki = bas;
        bas = y;
    }
    while (bas != NULL) {
        struct Dugum *s = bas->sonraki;
        printf("%d\\n", bas->deger);
        free(bas);
        bas = s;
    }
    return 0;
}`,
    {
      10: "Liste boş: bas hiçbir düğümü göstermez.",
      11: "Üç düğüm başa eklenecek.",
      12: "Yeni düğüm heap’te yer alır.",
      13: "Yer verilmemişse malloc NULL döndürür.",
      14: "Değeri yazılır.",
      15: "Yeni düğüm eski başı gösterir.",
      16: "Baş artık yeni düğümdür.",
      18: "Düğüm kaldıkça sürer.",
      19: "Silmeden önce sıradaki düğüm saklanır.",
      20: "Değer yazılır.",
      21: "Düğüm geri verilir.",
      22: "Saklanan düğüme geçilir.",
      24: "main biter.",
    },
  ),
  g(
    "c-ozyineleme",
    "c.k04-ozyineleme",
    "Her çağrının kendi n’si vardır",
    "faktoriyel(3) çağrısında aynı anda en çok kaç n bulunur?",
    "Üç. Her çağrı stack’te kendi çerçevesini açar; dönüşte çerçeveler sondan başa kapanır.",
    `
#include <stdio.h>

int faktoriyel(int n) {
    if (n <= 1) return 1;
    int alt = faktoriyel(n - 1);
    return n * alt;
}

int main(void) {
    int sonuc = faktoriyel(3);
    printf("%d\\n", sonuc);
    return 0;
}`,
    {
      4: "Durma koşulu sınanır.",
      5: "Kendini daha küçük bir n ile çağırır ve bekler.",
      6: "Alt çağrının sonucu n ile çarpılıp döner.",
      10: "İlk çağrı yapılır.",
      11: "6 yazılır.",
      12: "main biter.",
    },
  ),
  ...[...EK_GORSELLER, ...EK_GORSELLER_2].map((x) => g(...x)),
];
