/** Bellek görsellerinin ikinci bölümü (0.9.8). Biçimi ve üretimi konular.ts ile aynıdır. */
export type Girdi = [
  id: string,
  ders: string,
  ad: string,
  soru: string,
  yanit: string,
  kod: string,
  notlar: Record<number, string>,
];

export const EK_GORSELLER: Girdi[] = [
  [
    "py-sayilar",
    "python.p01-sayilar",
    "Üç ayrı bölme",
    "17 // 5 ile 17 % 5 birlikte neyi anlatır?",
    "17 kişi beşerli gruplanınca 3 dolu grup olur ve 2 kişi artar.",
    `
kisi = 17
grup = kisi // 5
artan = kisi % 5
ortalama = kisi / 5
kare = grup ** 2
print(grup, artan, ortalama, kare)`,
    {
      1: "Tam sayı; türü int.",
      2: "// tam bölmedir: kaç dolu grup olduğunu verir.",
      3: "% kalanı verir: gruba giremeyenler.",
      4: "/ her zaman ondalıklı sayı (float) üretir.",
      5: "** üs alır: 3 çarpı 3.",
      6: "Dört sonuç yan yana yazılacak.",
    },
  ],
  [
    "py-metin",
    "python.p01-metinler",
    "Metin yerinde değişmez",
    "ad.upper() çalışınca ad değişir mi?",
    "Hayır. Yeni bir metin üretilir; bir ada atamazsan kaybolur.",
    `
ad = "deniz"
ad.upper()
buyuk = ad.upper()
ilk = ad[0]
son = ad[-1]
selam = "Merhaba " + buyuk
print(ad, buyuk, ilk + son, len(selam))`,
    {
      1: "Beş karakterlik metin.",
      2: "Yeni metin üretilir ama hiçbir ada bağlanmaz.",
      3: "Bu kez sonuç buyuk adında saklanır.",
      4: "İndis 0’dan başlar.",
      5: "Eksi 1 son karakterdir.",
      6: "+ iki metni birleştirip yenisini üretir.",
      7: "ad hâlâ küçük harfli.",
    },
  ],
  [
    "py-if",
    "python.p02-if-elif-else",
    "Yalnız ilk doğru dal çalışır",
    "puan 85 iken puan >= 50 de doğrudur. Neden “Geçti” yazılmaz?",
    "elif yalnız önceki koşullar yanlışsa sınanır; ilk doğru daldan sonra ötekiler atlanır.",
    `
for puan in [85, 60, 30]:
    if puan >= 80:
        sonuc = "Pekiyi"
    elif puan >= 50:
        sonuc = "Geçti"
    else:
        sonuc = "Kaldı"
    print(puan, sonuc)`,
    {
      1: "Sıradaki puan alınır.",
      2: "Önce en yüksek sınır sorulur.",
      3: "Koşul doğruydu; öteki dallara bakılmaz.",
      4: "Yalnız ilk koşul yanlışsa buraya gelinir.",
      5: "80’in altında ama 50 ve üstünde.",
      7: "Hiçbir koşul doğru değilse else çalışır.",
      8: "Dallar burada yeniden birleşir.",
    },
  ],
  [
    "py-while",
    "python.p02-while",
    "Kaç turda biter?",
    "Bakiye 100’den başlayıp her turda 30 azalırsa döngü kaç tur atar?",
    "3 tur. 10 kalınca koşul yanlış olur ve döngü biter.",
    `
bakiye = 100
tur = 0
while bakiye >= 30:
    bakiye -= 30
    tur += 1
print(tur, bakiye)`,
    {
      1: "Başlangıç değeri.",
      2: "Tur sayacı.",
      3: "Koşul her turun başında yeniden sınanır.",
      4: "Koşulu değiştiren satır budur; olmasaydı döngü bitmezdi.",
      5: "Bir tur daha sayılır.",
      6: "Koşul yanlış olunca buraya geçilir.",
    },
  ],
  [
    "py-metin-yontem",
    "python.p05-metin-yontemleri",
    "Parçala, temizle, birleştir",
    "strip olmasaydı ikinci öğe ne olurdu?",
    'Başında boşluk kalırdı: " süt". Karşılaştırmalar bu yüzden tutmayabilir.',
    `
satir = "ekmek, süt, yumurta"
parcalar = satir.split(",")
temiz = []
for p in parcalar:
    temiz.append(p.strip())
print("süt" in parcalar, "süt" in temiz)
print("-".join(temiz))`,
    {
      1: "Tek bir metin.",
      2: "Virgüllerden bölünür; sonuç bir listedir.",
      3: "Temiz öğeler buraya gelecek.",
      4: "Sıradaki parça alınır.",
      5: "Baştaki ve sondaki boşluklar atılır.",
      6: "İlk listede boşluklu, ikincisinde boşluksuz öğe var.",
      7: "join öğeleri araya - koyarak birleştirir.",
    },
  ],
  [
    "py-uretim",
    "python.p05-uretimle-topluluk",
    "Tek satırda yeni liste",
    "sicak listesinde kaç öğe olur?",
    "İki. Koşulu sağlamayan 12 ile 18 alınmaz.",
    `
olcum = [12, 25, 18, 31]
fark = [x - 20 for x in olcum]
sicak = [x for x in olcum if x > 20]
harita = {x: x > 20 for x in olcum}
print(fark, sicak, harita[18])`,
    {
      1: "Dört ölçüm.",
      2: "Her öğe için bir değer hesaplanır; öğe sayısı değişmez.",
      3: "if bölümü süzer: yalnız uygun öğeler alınır.",
      4: "Süslü parantez ve iki nokta ile sözlük kurulur.",
      5: "İlk liste değişmedi, üç yeni topluluk oluştu.",
    },
  ],
  [
    "py-siralama-lambda",
    "python.p05-siralama-ve-lambda",
    "Neye göre sıralansın?",
    "sorted çalışınca liste kendisi değişir mi?",
    "Hayır. sorted yeni liste verir; list.sort ise listeyi yerinde sıralar.",
    `
urun = [("kalem", 12), ("silgi", 8), ("defter", 40)]
ucuz = sorted(urun, key=lambda u: u[1])
print(urun[0][0], ucuz[0][0])
urun.sort(reverse=True)
print(urun[0][0])`,
    {
      1: "Her öğe ad ve fiyattan oluşan bir demettir.",
      2: "lambda her öğeden karşılaştırılacak değeri çıkarır: fiyat.",
      3: "Asıl liste eski sırasında, ucuz listesi fiyata göre.",
      4: "sort listeyi yerinde değiştirir; ölçü verilmediği için ada bakar.",
      5: "Tersten alfabede silgi başa geçti.",
    },
  ],
  [
    "py-finally",
    "python.p06-hata-turleri-ve-finally",
    "Hata olsa da çalışan bölüm",
    "Sıfıra bölünen çağrıda finally çalışır mı?",
    "Evet. finally hata çıksa da çıkmasa da, return’den önce bile çalışır.",
    `
def bol(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None
    finally:
        print("kapandı")

x = bol(6, 3)
y = bol(6, 0)
print(x, y)`,
    {
      1: "Fonksiyon tanımlanır.",
      2: "Hata çıkabilecek bölüm.",
      3: "Bölme denenir; sıfırsa sonraki satıra değil except’e gidilir.",
      4: "Hatanın türü eşleşiyor.",
      5: "Değer dönmeden önce finally’ye uğranacak.",
      6: "Her iki yol da buradan geçer.",
      7: "Kapanış işi burada yapılır.",
      9: "Hatasız çağrı.",
      10: "Sıfıra bölme denenecek.",
      11: "İkinci sonuç None.",
    },
  ],
  [
    "py-kendi-hatan",
    "python.p06-kendi-hatan",
    "raise ile hata bildirmek",
    "cek içindeki return, hata olunca çalışır mı?",
    "Hayır. raise fonksiyonu hemen bırakır; çağıranın except bölümüne gidilir.",
    `
class YetersizBakiye(Exception):
    pass

def cek(bakiye, tutar):
    if tutar > bakiye:
        raise YetersizBakiye(tutar - bakiye)
    return bakiye - tutar

kalan = cek(100, 30)
try:
    kalan = cek(kalan, 90)
except YetersizBakiye as h:
    print("eksik:", h.args[0])
print(kalan)`,
    {
      1: "Kendi hata türümüz tanımlanır.",
      2: "Ek bir şey gerekmediği için gövde boş.",
      4: "Fonksiyon tanımlanır.",
      5: "Kural önce denetlenir.",
      6: "Hata nesnesi eksik tutarı taşır.",
      7: "Kural sağlandı; yeni bakiye döner.",
      9: "Sorunsuz çekim.",
      10: "Hata çıkabilecek bölüm.",
      11: "70 liradan 90 çekilmek isteniyor.",
      12: "Hata burada yakalanır, h nesneyi gösterir.",
      13: "Taşınan bilgi yazılır.",
      14: "Atama yarım kaldığı için kalan hâlâ 70.",
    },
  ],
  [
    "py-csv",
    "python.p07-csv",
    "CSV’den gelen her şey metindir",
    'satir["adet"] + 1 yazılsa ne olurdu?',
    "TypeError. CSV’de sayı yoktur; önce int ile çevirmek gerekir.",
    `
import csv
import io

dosya = io.StringIO("ad,adet\\nkalem,3\\nsilgi,5\\n")
toplam = 0
for satir in csv.DictReader(dosya):
    toplam += int(satir["adet"])
print(toplam)`,
    {
      1: "csv modülü alınır.",
      2: "Bellekte dosya gibi davranan metin için io alınır.",
      4: "Gerçek programda burada open ile dosya açılır.",
      5: "Toplam 0’dan başlar.",
      6: "İlk satır başlıktır; her sonraki satır bir sözlük olur.",
      7: "Metin sayıya çevrilip eklenir.",
      8: "3 + 5 yazılır.",
    },
  ],
  [
    "py-sinif-duzeyi",
    "python.p08-sinif-duzeyi",
    "Sınıfın verisi, nesnenin verisi",
    "Uye.sayi bütün nesnelerde ortak mıdır?",
    "Evet. Sınıfta tek bir sayi vardır; ad ise her nesnede ayrıdır.",
    `
class Uye:
    sayi = 0

    def __init__(self, ad):
        self.ad = ad
        Uye.sayi += 1

a = Uye("Ada")
b = Uye("Bora")
print(a.ad, b.ad, Uye.sayi)`,
    {
      1: "Sınıf tanımlanır.",
      2: "Sınıf niteliği: nesneye değil sınıfa aittir.",
      4: "Kurucu yöntem tanımlanır.",
      5: "Nesne niteliği: yalnız bu nesnede.",
      6: "Ortak sayaç sınıf adıyla artırılır.",
      8: "İlk üye.",
      9: "İkinci üye ayrı bir nesnedir.",
      10: "İki ayrı ad, tek ortak sayaç.",
    },
  ],
  [
    "py-ozel-yontem",
    "python.p08-ozel-yontemler",
    "+ işareti hangi yöntemi çağırır?",
    "p + q yazınca Python ne yapar?",
    "p’nin __add__ yöntemini çağırır; q öteki parametresine geçer.",
    `
class Nokta:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, o):
        return Nokta(self.x + o.x, self.y + o.y)

    def __str__(self):
        return f"({self.x}, {self.y})"

p = Nokta(1, 2)
q = Nokta(3, 4)
r = p + q
print(r)`,
    {
      1: "Sınıf tanımlanır.",
      2: "Kurucu tanımlanır.",
      3: "x niteliği yazılır.",
      4: "y niteliği yazılır.",
      6: "Toplama yöntemi tanımlanır.",
      7: "Yeni bir nokta kurulur; p ile q değişmez.",
      9: "Metne çevirme yöntemi tanımlanır.",
      10: "print’in göstereceği metin.",
      12: "İlk nokta.",
      13: "İkinci nokta.",
      14: "p.__add__(q) çağrılacak.",
      15: "print önce __str__ yöntemini çağırır.",
    },
  ],
  [
    "py-kapsulleme",
    "python.p08-kapsulleme",
    "Değer denetimden geçerek yazılır",
    "s.derece = 80 yazınca doğrudan nitelik mi değişir?",
    "Hayır. Önce setter yöntemi çalışır; sınır orada uygulanır.",
    `
class Firin:
    def __init__(self):
        self._derece = 20

    @property
    def derece(self):
        return self._derece

    @derece.setter
    def derece(self, d):
        self._derece = min(d, 60)

f = Firin()
f.derece = 80
print(f.derece)`,
    {
      1: "Sınıf tanımlanır.",
      2: "Kurucu tanımlanır.",
      3: "Baştaki alt çizgi “dışarıdan dokunma” demektir.",
      5: "Okuma yöntemi nitelik gibi kullanılacak.",
      6: "Okuma yöntemi tanımlanır.",
      7: "Saklanan değer verilir.",
      9: "Yazma yöntemi bağlanır.",
      10: "Yazma yöntemi tanımlanır.",
      11: "60’ın üstü kabul edilmez.",
      13: "Nesne kurulur.",
      14: "Atama setter’ı çağırır.",
      15: "Okuma da yöntemden geçer; 60 yazılır.",
    },
  ],
  [
    "py-kalitim",
    "python.p08-kalitim",
    "Hangi sınıfın yöntemi çalışır?",
    "k.tanit() içindeki self.ses() hangi sınıftan gelir?",
    "Kedi’den. Önce nesnenin kendi sınıfına bakılır, bulunamazsa üst sınıfa çıkılır.",
    `
class Hayvan:
    def __init__(self, ad):
        self.ad = ad

    def ses(self):
        return "..."

    def tanit(self):
        return self.ad + ": " + self.ses()

class Kedi(Hayvan):
    def ses(self):
        return "miyav"

k = Kedi("Pamuk")
print(k.tanit())`,
    {
      1: "Üst sınıf tanımlanır.",
      2: "Kurucu tanımlanır.",
      3: "Kedi kurucu yazmadı; üst sınıfınki çalışır.",
      5: "Genel ses yöntemi.",
      8: "Kedi’nin de kullanacağı yöntem.",
      9: "self.ses() nesnenin sınıfından aranır.",
      11: "Kedi, Hayvan’dan türetilir.",
      12: "ses yöntemi yeniden yazılır.",
      13: "Kedi’nin kendi yanıtı.",
      15: "Nesne kurulur.",
      16: "tanit üst sınıfta, ses alt sınıfta bulunur.",
    },
  ],
  [
    "py-veri-sinifi",
    "python.p08-veri-sinifi",
    "Eşit ama aynı değil",
    "a == b doğruysa a is b de doğru mudur?",
    "Hayır. == alanları karşılaştırır, is aynı nesne mi diye sorar.",
    `
from dataclasses import dataclass

@dataclass
class Urun:
    ad: str
    fiyat: float = 0

a = Urun("kalem", 12)
b = Urun("kalem", 12)
b2 = b
b2.fiyat = 15
print(a == b, a is b, b is b2, b)`,
    {
      1: "Hazır süsleyici alınır.",
      3: "Kurucu, karşılaştırma ve yazdırma kendiliğinden eklenecek.",
      4: "Sınıf tanımlanır.",
      5: "İlk alan; değeri verilmek zorunda.",
      6: "Verilmezse 0 olan alan.",
      8: "İlk nesne.",
      9: "Aynı değerlerle ikinci, ayrı bir nesne.",
      10: "Yeni nesne yok; b2 ile b aynı kutuyu gösterir.",
      11: "Değişiklik b’den de görünür.",
      12: "Fiyat değiştiği için a artık b’ye eşit değil.",
    },
  ],
  [
    "py-yineleyici",
    "python.p09-yineleyici",
    "next her çağrıda ilerler",
    "Aynı yineleyici ikinci kez list ile gezilirse ne çıkar?",
    "Yalnız kalan öğeler. Yineleyici başa dönmez.",
    `
harfler = ["a", "b", "c"]
it = iter(harfler)
ilk = next(it)
ikinci = next(it)
kalan = list(it)
yine = list(it)
print(ilk, ikinci, kalan, yine)`,
    {
      1: "Liste; istenildiği kadar baştan gezilir.",
      2: "Yineleyici, kalınan yeri tutan ayrı bir nesnedir.",
      3: "İlk öğe alınır, yer bir ilerler.",
      4: "Kaldığı yerden sürer.",
      5: "Geri kalanlar toplanır.",
      6: "Yineleyici bitti; boş liste gelir.",
      7: "Asıl liste hiç değişmedi.",
    },
  ],
  [
    "py-ikili-arama",
    "python.p11-arama-ve-hiz",
    "Her adımda yarısını elemek",
    "Sekiz öğede 31 kaç bakışta bulunur?",
    "İki bakışta. Baştan sırayla bakılsaydı altı bakış gerekirdi.",
    `
l = [3, 8, 12, 19, 25, 31, 40, 52]
aranan = 31
bas, son = 0, len(l) - 1
bakis = 0
while bas <= son:
    orta = (bas + son) // 2
    bakis += 1
    if l[orta] == aranan:
        break
    if l[orta] < aranan:
        bas = orta + 1
    else:
        son = orta - 1
print(orta, bakis)`,
    {
      1: "Liste sıralı olmalı; yoksa yöntem yanlış sonuç verir.",
      2: "Bulunacak değer.",
      3: "Aranacak bölgenin iki ucu.",
      4: "Karşılaştırma sayacı.",
      5: "Bölgede öğe kaldıkça sürer.",
      6: "Bölgenin ortası seçilir.",
      7: "Bir bakış daha.",
      8: "Ortadaki değer aranan mı?",
      9: "Bulundu; döngüden çıkılır.",
      10: "Ortadaki küçükse aranan sağdadır.",
      11: "Sol yarı elenir.",
      13: "Sağ yarı elenir.",
      14: "Bulunan indis 5, bakış sayısı 2.",
    },
  ],
  [
    "py-siralama-adim",
    "python.p11-siralama-algoritmalari",
    "Seçerek sıralama",
    "İlk turun sonunda hangi öğenin yeri kesinleşir?",
    "En küçük olanın. Her tur, kalanların en küçüğünü başa getirir.",
    `
l = [29, 10, 14, 7]
for i in range(len(l) - 1):
    en = i
    for j in range(i + 1, len(l)):
        if l[j] < l[en]:
            en = j
    l[i], l[en] = l[en], l[i]
print(l)`,
    {
      1: "Karışık liste.",
      2: "i’den öncesi artık sıralıdır.",
      3: "Şimdilik en küçük, baştaki kabul edilir.",
      4: "Geri kalanlar tek tek gezilir.",
      5: "Daha küçüğü var mı?",
      6: "En küçüğün yeri güncellenir.",
      7: "En küçük ile baştaki yer değiştirir.",
      8: "Üç turda dört öğe sıralandı.",
    },
  ],
  [
    "py-ozyineleme",
    "python.p11-ozyineleme",
    "Kendini çağıran fonksiyon",
    "carpim(4) sonucu ilk hangi çağrıdan döner?",
    "carpim(1)’den. Çağrılar üst üste birikir, değerler ters sırayla döner.",
    `
def carpim(n):
    if n <= 1:
        return 1
    alt = carpim(n - 1)
    return n * alt

print(carpim(4))`,
    {
      1: "Fonksiyon tanımlanır.",
      2: "Durma koşulu her çağrıda önce sınanır.",
      3: "En içteki çağrı; dönüş buradan başlar.",
      4: "Daha küçük bir iş için yeni çerçeve açılacak.",
      5: "Alttan gelen değer bu çerçevenin n’si ile çarpılır.",
      7: "İlk çağrı.",
    },
  ],
  [
    "c-tasma",
    "c.k02-tamsayi-turleri",
    "Bir bayta sığmayan sayı",
    "unsigned char 255 iken 1 artarsa ne olur?",
    "0 olur. İşaretsiz türde taşan bölüm atılır; işaretli türde ise sonuç tanımsızdır.",
    `
#include <stdio.h>

int main(void) {
    unsigned char dolu = 254;
    dolu++;
    dolu++;
    int genis = 254;
    genis += 2;
    printf("%d %d\\n", dolu, genis);
    return 0;
}`,
    {
      4: "Bir bayt 0 ile 255 arasını tutar.",
      5: "255: baytın bütün bitleri 1.",
      6: "Sığmayan bölüm atılacak ve sayı başa dönecek.",
      7: "int çoğu bilgisayarda dört bayttır.",
      8: "Geniş türde aynı toplam sorunsuzdur.",
      9: "İki sonuç yan yana.",
      10: "Program biter.",
    },
  ],
  [
    "c-ondalik",
    "c.k02-ondalik-ve-char",
    "7 / 2 neden 3 eder?",
    "double b = 7 / 2 yazınca b 3.5 olur mu?",
    "Hayır. Bölme iki int arasında yapılır, sonuç 3 olur; sonra double’a çevrilir.",
    `
#include <stdio.h>

int main(void) {
    double a = 7 / 2.0;
    double b = 7 / 2;
    char harf = 'A';
    int kod = harf;
    harf++;
    printf("%.1f %.1f %c %d\\n", a, b, harf, kod);
    return 0;
}`,
    {
      4: "Taraflardan biri ondalıklı: ondalıklı bölme yapılır.",
      5: "İki taraf da int: kesir kısmı atılır.",
      6: "char aslında küçük bir tam sayıdır.",
      7: "Harfin sayı karşılığı kopyalanır.",
      8: "Sıradaki harfe geçilir.",
      9: "%c harfi, %d sayıyı gösterir.",
      10: "Program biter.",
    },
  ],
  [
    "c-aritmetik",
    "c.k02-aritmetik",
    "Saniyeyi dakikaya çevirmek",
    "200 saniye kaç dakika kaç saniyedir?",
    "3 dakika 20 saniye: / dakikayı, % artan saniyeyi verir.",
    `
#include <stdio.h>

int main(void) {
    int sure = 200;
    int dakika = sure / 60;
    int saniye = sure % 60;
    int toplam = dakika * 60 + saniye;
    printf("%d:%d %d\\n", dakika, saniye, toplam);
    return 0;
}`,
    {
      4: "Toplam saniye.",
      5: "Tam sayı bölmesi: dolu dakikalar.",
      6: "Bölmeden artan saniye.",
      7: "Önce çarpma yapılır; sonuç başlangıç değeridir.",
      8: "Sonuç ve sağlaması yazılır.",
      9: "Program biter.",
    },
  ],
  [
    "c-if",
    "c.k03-if",
    "Koşullar yukarıdan aşağı sınanır",
    "sicaklik 35 iken hangi dallara bakılır?",
    "Yalnız ilkine. İlk doğru dal çalışır, else if satırına hiç gelinmez.",
    `
#include <stdio.h>

int main(void) {
    int olcum[3] = {35, 22, 4};
    int uyari = 0;
    for (int i = 0; i < 3; i++) {
        if (olcum[i] > 30) {
            uyari = 2;
        } else if (olcum[i] < 10) {
            uyari = 1;
        } else {
            uyari = 0;
        }
        printf("%d %d\\n", olcum[i], uyari);
    }
    return 0;
}`,
    {
      4: "Üç ölçüm yan yana durur.",
      5: "0 sorun yok, 1 soğuk, 2 sıcak.",
      6: "Sıradaki ölçüme geçilir.",
      7: "Önce sıcaklık sınırı sorulur.",
      8: "Sıcak: öteki dallar atlanır.",
      10: "Soğuk.",
      12: "İki koşul da yanlıştı.",
      14: "Dallar burada birleşir.",
      16: "Program biter.",
    },
  ],
  [
    "c-while",
    "c.k03-while",
    "Sayının basamaklarını toplamak",
    "472 için döngü kaç tur atar?",
    "3 tur: her turda bir basamak alınır ve sayı 10’a bölünür.",
    `
#include <stdio.h>

int main(void) {
    int sayi = 472;
    int toplam = 0;
    while (sayi > 0) {
        toplam += sayi % 10;
        sayi /= 10;
    }
    printf("%d\\n", toplam);
    return 0;
}`,
    {
      4: "Üç basamaklı sayı.",
      5: "Toplam 0’dan başlar.",
      6: "Basamak kaldıkça sürer.",
      7: "10’a bölümden kalan, son basamaktır.",
      8: "Son basamak atılır.",
      10: "2 + 7 + 4 yazılır.",
      11: "Program biter.",
    },
  ],
  [
    "c-for",
    "c.k03-for",
    "for satırının üç bölümü",
    "i++ ne zaman çalışır?",
    "Gövdeden sonra, koşul yeniden sınanmadan önce.",
    `
#include <stdio.h>

int main(void) {
    int carpim = 1;
    for (int i = 1; i <= 4; i++) {
        carpim *= i;
    }
    printf("%d\\n", carpim);
    return 0;
}`,
    {
      4: "Çarpım 1’den başlar; 0 olsaydı sonuç hep 0 çıkardı.",
      5: "Koşul sınanır. i yalnız döngünün içinde vardır.",
      6: "i, çarpıma katılır.",
      8: "Döngü bitti; i artık yok.",
      9: "Program biter.",
    },
  ],
  [
    "c-fonksiyon",
    "c.k04-fonksiyonlar",
    "Parametre bir kopyadır",
    "ikiKat içinde n değişince main’deki sayi değişir mi?",
    "Hayır. Fonksiyona değerin kopyası verilir; sonuç return ile geri gelir.",
    `
#include <stdio.h>

int ikiKat(int n) {
    n = n * 2;
    return n;
}

int main(void) {
    int sayi = 6;
    int sonuc = ikiKat(sayi);
    printf("%d %d\\n", sayi, sonuc);
    return 0;
}`,
    {
      4: "Yalnız bu çerçevedeki kopya değişir.",
      5: "Değer çağırana döner ve çerçeve kapanır.",
      9: "main’in değişkeni.",
      10: "Değer kopyalanıp fonksiyona geçilecek.",
      11: "sayi hâlâ 6.",
      12: "Program biter.",
    },
  ],
  [
    "c-static",
    "c.k04-kapsam-ve-static",
    "Çağrılar arasında yaşayan değişken",
    "say üç kez çağrılınca toplam hangi değeri alır?",
    "3. static değişken bir kez kurulur ve fonksiyon bitince silinmez.",
    `
#include <stdio.h>

int say(void) {
    static int toplam = 0;
    int yerel = 0;
    toplam++;
    yerel++;
    return toplam * 10 + yerel;
}

int main(void) {
    int a = say();
    int b = say();
    int c = say();
    printf("%d %d %d\\n", a, b, c);
    return 0;
}`,
    {
      4: "Yalnız program başında bir kez 0 yapılır.",
      5: "Her çağrıda yeniden kurulur.",
      6: "Önceki çağrının değeri üstüne eklenir.",
      7: "Her çağrıda 1 olur.",
      8: "Onlar basamağı static, birler basamağı yerel.",
      12: "İlk çağrı.",
      13: "İkinci çağrıda toplam 1’den sürer.",
      14: "Üçüncü çağrı.",
      15: "11, 21 ve 31 yazılır.",
      16: "Program biter.",
    },
  ],
  [
    "c-dizi-en-buyuk",
    "c.k05-diziler",
    "Dizide en büyüğü bulmak",
    "Beş elemanlı dizinin son indisi kaçtır?",
    "4. İndis 0’dan başlar; d[5] dizinin dışıdır.",
    `
#include <stdio.h>

int main(void) {
    int d[5] = {12, 7, 30, 18, 25};
    int en = d[0];
    for (int i = 1; i < 5; i++) {
        if (d[i] > en) {
            en = d[i];
        }
    }
    d[4] = 0;
    printf("%d %d\\n", en, d[4]);
    return 0;
}`,
    {
      4: "Beş int bellekte yan yana durur.",
      5: "İlk eleman şimdilik en büyük sayılır.",
      6: "1. indisten başlanır, 5’e gelince durulur.",
      7: "Sıradaki daha büyük mü?",
      8: "En büyük değer kopyalanır.",
      11: "Dizi değişir; en ayrı bir kopya olduğu için etkilenmez.",
      12: "Sonuç yazılır.",
      13: "Program biter.",
    },
  ],
  [
    "c-metin-kopya",
    "c.k05-string-h",
    "Metnin sonundaki görünmez karakter",
    '"Ada" kaç baytlık yer ister?',
    "4. Üç harften sonra metnin bittiğini gösteren \\0 vardır.",
    `
#include <stdio.h>
#include <string.h>

int main(void) {
    char ad[8] = "Ada";
    char kopya[8] = "";
    strcpy(kopya, ad);
    strcat(kopya, "Ay");
    kopya[0] = 'O';
    printf("%s %s %d\\n", ad, kopya, (int)strlen(kopya));
    return 0;
}`,
    {
      5: "Kalan yerler \\0 ile doldurulur.",
      6: "Boş metin: ilk karakteri \\0.",
      7: "Harfler \\0 ile birlikte kopyalanır.",
      8: "Ek, ilk \\0’ın yerinden başlar.",
      9: "Yalnız kopyanın ilk harfi değişir.",
      10: "strlen \\0’ı saymaz.",
      11: "Program biter.",
    },
  ],
  [
    "c-bitler",
    "c.k07-bitler",
    "Bir sayıda dört anahtar",
    "8 yani 1 << 3 hangi biti gösterir?",
    "Sağdan dördüncü biti; sayma 0’dan başlar.",
    `
#include <stdio.h>

int main(void) {
    int durum = 5;
    durum = durum | (1 << 3);
    durum = durum & ~(1 << 0);
    int ikinci = (durum >> 2) & 1;
    durum = durum ^ (1 << 1);
    printf("%d %d\\n", durum, ikinci);
    return 0;
}`,
    {
      4: "İkilik yazımı 0101: 0. ve 2. bit açık.",
      5: "| biti açar: 1101 olur.",
      6: "& ile tersi alınmış maske biti kapatır: 1100 olur.",
      7: "2. bit sağa kaydırılıp tek başına okunur.",
      8: "^ biti tersine çevirir: 1110 olur.",
      9: "1110 onluk sistemde 14’tür.",
      10: "Program biter.",
    },
  ],
  [
    "c-guvenli-metin",
    "c.k10-guvenli-metin",
    "Sığmayan metin nasıl kesilir?",
    "6 baytlık diziye “Merhaba” yazılırsa kaç harf kalır?",
    "5. snprintf son yeri \\0 için ayırır ve dizinin dışına yazmaz.",
    `
#include <stdio.h>

int main(void) {
    char kutu[6] = "";
    int gerek = snprintf(kutu, sizeof kutu, "%s", "Merhaba");
    int kesildi = gerek >= (int)sizeof kutu;
    printf("%s %d %d\\n", kutu, gerek, kesildi);
    return 0;
}`,
    {
      4: "Altı baytlık yer.",
      5: "Boyut verildiği için en çok 6 bayt yazılır.",
      6: "Dönen değer, metnin tamamı için gereken harf sayısıdır.",
      7: "Kesildiğini böyle anlarız.",
      8: "Program biter.",
    },
  ],
];
