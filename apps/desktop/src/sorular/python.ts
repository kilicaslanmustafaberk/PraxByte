/**
 * Python soruları (0.9.6). Hatalı programlar, bütün düzeltme seçenekleri ve tahmin soruları gerçek Python'da
 * çalıştırılarak sınanır (tools/egitim/python-dogrula.mjs).
 */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("python");
const t = tahminKur("python", "Program ekrana ne yazar?");

export const HATALAR: HataSorusu[] = [
  h(
    "tirnaksiz-metin",
    "p00-ilk-program",
    "Kolay",
    "calisma",
    "Ekrana Merhaba yazılsın.",
    `
ad = "Ece"
print(Merhaba)
print(ad)`,
    2,
    "Merhaba\nEce",
    ['print("Merhaba")', "print = Merhaba", "Merhaba()"],
    [
      "Tırnaksız Merhaba bir değişken adı sayılıyor.",
      "print iki kez kullanılamaz.",
      "ad değişkeni önce yazdırılmalı.",
    ],
    "Tırnak içindeki yazı metindir. Tırnaksız sözcük değişken adı sayılır; tanımlı değilse NameError çıkar.",
  ),
  h(
    "ara-isareti",
    "p00-ilk-program",
    "Orta",
    "mantik",
    "Tarih 5.4.2026 biçiminde yazılsın.",
    `
gun, ay, yil = 5, 4, 2026
print(gun, ay, yil, end=".")`,
    2,
    "5.4.2026",
    [
      'print(gun, ay, yil, sep=".")',
      "print(gun + ay + yil)",
      'print("gun.ay.yil")',
    ],
    [
      "end araya değil satır sonuna yazılır; ara için sep gerekir.",
      "print en çok iki değer alır.",
      "Sayılar print ile yazdırılamaz.",
    ],
    "sep değerlerin arasına, end ise satırın en sonuna yazılır. İkisi de verilmezse araya boşluk, sona satır sonu konur.",
  ),
  h(
    "eski-toplam",
    "p01-degiskenler",
    "Kolay",
    "mantik",
    "Yeni fiyatla tutar yazılsın.",
    `
fiyat = 10
adet = 3
tutar = fiyat * adet
fiyat = 12
print(tutar)`,
    5,
    "36",
    ["print(fiyat * adet)", "print(tutar + 2)", "print(fiyat + adet)"],
    [
      "tutar, fiyat değişmeden önce hesaplandı.",
      "fiyat ikinci kez değer alamaz.",
      "print eski değerleri hatırlar.",
    ],
    "Değişken formülü değil sonucu tutar. Değer değişince hesap yeniden yapılmalıdır.",
  ),
  h(
    "tam-bolme",
    "p01-sayilar",
    "Kolay",
    "mantik",
    "Kaç kutunun dolduğu tam sayı olarak yazılsın.",
    `
elma = 17
kutu = 5
print(elma / kutu)`,
    3,
    "3",
    [
      "print(elma // kutu)",
      "print(elma % kutu)",
      "print(round(elma / kutu, 1))",
    ],
    [
      "/ ondalıklı sonuç verir; tam bölüm için // gerekir.",
      "17 sayısı 5'e bölünemez.",
      "Önce kutu, sonra elma yazılmalı.",
    ],
    "// bölümü aşağı yuvarlayıp tam sayı verir; % ise bölmeden artanı gösterir.",
  ),
  h(
    "f-unutuldu",
    "p01-metinler",
    "Kolay",
    "mantik",
    "Puan metnin içinde görünsün.",
    `
puan = 90
print("Puanın: {puan}")`,
    2,
    "Puanın: 90",
    [
      'print(f"Puanın: {puan}")',
      'print("Puanın: puan")',
      'print("Puanın: " + "puan")',
    ],
    [
      "Tırnağın önünde f yok; süslü ayraç olduğu gibi yazılıyor.",
      "puan metin olarak tanımlanmalıydı.",
      "Süslü ayraç metinde kullanılamaz.",
    ],
    "Tırnağın önünde f varsa süslü ayraç içindeki ifade hesaplanıp metne yerleştirilir.",
  ),
  h(
    "strip-sonucu",
    "p01-metinler",
    "Orta",
    "mantik",
    "Addaki boşluklar temizlensin.",
    `
ad = "  Can "
ad.strip()
print("[" + ad + "]")`,
    2,
    "[Can]",
    ["ad = ad.strip()", "ad.replace(' ', '')", "strip = ad"],
    [
      "strip yeni metin döndürür; sonuç bir ada bağlanmadı.",
      "strip yalnız harfleri siler.",
      "Köşeli ayraç boşlukları geri getiriyor.",
    ],
    "Metin değiştirilemez; strip gibi metotlar yeni metin verir ve sonucu bir ada bağlamak gerekir.",
  ),
  h(
    "girdi-metin",
    "p01-girdi-ve-donusum",
    "Kolay",
    "calisma",
    "Gelecek yılki yaş yazılsın.",
    `
yas = input()
print(yas + 1)`,
    1,
    "18",
    ["yas = int(input())", "yas = str(input())", "yas = input(1)"],
    [
      "input metin döndürür; metinle sayı toplanamaz.",
      "yas ayrılmış bir sözcüktür.",
      "print içinde toplama yapılamaz.",
    ],
    "input her zaman metin verir. Hesaptan önce int ile çevrilir.",
    { girdi: "17" },
  ),
  h(
    "genis-kosul",
    "p02-if-elif-else",
    "Orta",
    "mantik",
    "95 alan A görsün.",
    `
puan = 95
if puan >= 50:
    print("C")
elif puan >= 90:
    print("A")`,
    2,
    "A",
    ["if 50 <= puan < 90:", "if puan > 50:", "if puan >= 95 or puan >= 50:"],
    [
      "İlk koşul da doğru olduğu için ikinciye hiç bakılmıyor.",
      "elif yalnız else'ten sonra yazılır.",
      "90 ile 50 karşılaştırılamaz.",
    ],
    "Zincir ilk doğru koşulda biter. Aralığı daraltmak ya da dar koşulu başa almak gerekir.",
  ),
  h(
    "or-metni",
    "p02-if-elif-else",
    "Zor",
    "mantik",
    "Salı günü “Açık” yazılsın.",
    `
gun = "sal"
if gun == "cmt" or "paz":
    print("Kapalı")
else:
    print("Açık")`,
    2,
    "Açık",
    [
      'if gun == "cmt" or gun == "paz":',
      'if gun == ("cmt" or "paz") or gun:',
      'if "cmt" or "paz" == gun:',
    ],
    [
      "“paz” dolu bir metin olduğu için koşul hep doğru sayılıyor.",
      "or yalnız sayılarla çalışır.",
      "else bloğu hiç çalışmaz.",
    ],
    "or iki yanında da tam koşul ister. Boş olmayan metin tek başına doğru sayılır.",
  ),
  h(
    "artmayan-sayac",
    "p02-while",
    "Orta",
    "mantik",
    "Yalnız tek sayılar toplansın (1 + 3 + 5).",
    `
n = 0
toplam = 0
while n < 5:
    n += 1
    if n % 2 == 0:
        break
    toplam += n
print(toplam)`,
    6,
    "9",
    ["continue", "pass", "toplam += n"],
    [
      "break döngüyü bitiriyor; yalnız o turu atlamak gerekiyordu.",
      "while içinde if kullanılamaz.",
      "n sıfırdan başlatılamaz.",
    ],
    "break döngüden çıkar, continue yalnız o turun kalanını atlar.",
  ),
  h(
    "bir-eksik",
    "p02-for-ve-range",
    "Kolay",
    "mantik",
    "1 ile 5 arası (5 dahil) toplansın.",
    `
toplam = 0
for i in range(1, 5):
    toplam += i
print(toplam)`,
    2,
    "15",
    ["for i in range(1, 6):", "for i in range(5):", "for i in range(0, 5):"],
    [
      "range son değeri almaz; 5 toplama girmiyor.",
      "range 0'dan başlamak zorundadır.",
      "toplam döngünün içinde başlatılmalı.",
    ],
    "range son değere gelmeden durur; 5'i de almak için bir fazlası, yani 6 yazılır.",
  ),
  h(
    "sort-none",
    "p03-listeler",
    "Orta",
    "calisma",
    "En küçük sayı yazılsın.",
    `
l = [30, 10, 20]
l = l.sort()
print(l[0])`,
    2,
    "10",
    ["l = sorted(l)", "l = l.append(0)", "sorted(l)"],
    [
      "sort listeyi yerinde sıralar ve None döndürür.",
      "sort yalnız metinleri sıralar.",
      "l[0] ilk değil, son öğedir.",
    ],
    "Ya yalnız l.sort() yazılır ya da sorted ile yeni liste alınır.",
  ),
  h(
    "ortak-liste",
    "p03-listeler",
    "Zor",
    "mantik",
    "Asıl liste değişmesin.",
    `
asil = [1, 2]
kopya = asil
kopya.append(3)
print(asil)`,
    2,
    "[1, 2]",
    ["kopya = asil.copy()", "kopya = (asil)", "asil = kopya = [1, 2]"],
    [
      "Atama listeyi kopyalamaz; iki ad aynı listeyi gösterir.",
      "append iki listeye birden eklemek için yazılmıştır.",
      "print her zaman son listeyi yazar.",
    ],
    "Atama yalnız ikinci bir ad verir. Ayrı bir liste için copy kullanılır.",
  ),
  h(
    "bos-kume",
    "p03-demet-ve-kume",
    "Orta",
    "calisma",
    "Farklı ad sayısı yazılsın.",
    `
adlar = {}
for a in ["Ada", "Can", "Ada"]:
    adlar.add(a)
print(len(adlar))`,
    1,
    "2",
    ["adlar = set()", "adlar = ()", "adlar = []"],
    [
      "{} boş küme değil boş sözlük oluşturur; sözlükte add yoktur.",
      "Kümeye metin eklenemez.",
      "len kümelerde çalışmaz.",
    ],
    "Boş süslü ayraç sözlüğe ayrıldığı için boş küme set() ile oluşturulur.",
  ),
  h(
    "eksik-anahtar",
    "p03-sozlukler",
    "Orta",
    "calisma",
    "Harfler sayılsın.",
    `
s = {}
for harf in "ata":
    s[harf] = s[harf] + 1
print(s)`,
    3,
    "{'a': 2, 't': 1}",
    ["s[harf] = s.get(harf, 0) + 1", "s[harf] = 1", "s = s + harf"],
    [
      "Harf ilk kez görüldüğünde anahtar yok; KeyError çıkıyor.",
      "Sözlüğün anahtarı metin olamaz.",
      "for metin üzerinde dolaşamaz.",
    ],
    "get, olmayan anahtar için 0 verir; böylece ilk görülen harf 1 olur.",
  ),
  h(
    "return-yok",
    "p04-def-ve-return",
    "Kolay",
    "mantik",
    "Sonuç 25 yazılsın.",
    `
def kare(x):
    x * x
print(kare(5))`,
    2,
    "25",
    ["return x * x", "print(x * x)", "x = x * x"],
    [
      "Hesap yapılıyor ama geri verilmiyor; fonksiyon None döndürüyor.",
      "Fonksiyonun adı kare olamaz.",
      "print fonksiyon çağıramaz.",
    ],
    "return yazılmazsa hesap boşa gider; değer çağıran yere ancak return ile döner.",
  ),
  h(
    "ortak-varsayilan",
    "p04-parametreler",
    "Zor",
    "mantik",
    "Her çağrı kendi listesiyle başlasın.",
    `
def ekle(x, l=[]):
    l = l
    l.append(x)
    return l
ekle(1)
print(ekle(2))`,
    2,
    "[2]",
    ["l = list(l)", "l = l or l", "l += []"],
    [
      "Varsayılan liste bir kez oluşturulur ve çağrılar onu paylaşır.",
      "append listeyi her seferinde siler.",
      "print ilk çağrıyı yeniden çalıştırır.",
    ],
    "Gövdede yeni liste oluşturulunca paylaşılan liste değişmez. Yaygın çözüm varsayılanı None yapmaktır.",
  ),
  h(
    "yanlis-tur",
    "p04-hata-yakalama",
    "Orta",
    "calisma",
    "Harf yazılınca program durmasın, uyarı versin.",
    `
try:
    print(int("on"))
except TypeError:
    print("Sayı yaz")`,
    3,
    "Sayı yaz",
    ["except ValueError:", "except ZeroDivisionError:", "except NameError:"],
    [
      "int uygun olmayan metinde ValueError verir; TypeError bunu yakalamaz.",
      "try içinde print kullanılamaz.",
      "except her zaman bütün hataları yakalar.",
    ],
    "except satırındaki tür, çıkan hatanın türüyle uyuşmazsa hata yakalanmaz ve program durur.",
  ),
  h(
    "iki-nokta-yok",
    "p04-def-ve-return",
    "Kolay",
    "derleme",
    "Fonksiyon tanımlansın ve Selam yazsın.",
    `
def selam()
    print("Selam")
selam()`,
    1,
    "Selam",
    ["def selam():", "def selam() {", "function selam():"],
    [
      "def satırı iki noktayla bitmeli.",
      "Fonksiyonun parametresi olmak zorunda.",
      "Çağrı tanımdan önce yazılmalı.",
    ],
    "Blok açan her satır (def, if, for, while) iki noktayla biter; yoksa program hiç başlamaz.",
  ),
  h(
    "yorumdaki-kod",
    "p00-python-nedir",
    "Kolay",
    "mantik",
    "İki satır da yazılsın.",
    `
print("Bir")
# print("İki")`,
    2,
    "Bir\nİki",
    ['print("İki")', '#print("İki")', '"İki"'],
    [
      "# işaretinden sonrası çalıştırılmaz.",
      "Aynı programda iki print olamaz.",
      "Son satır her zaman atlanır.",
    ],
    "Denemek için kapatılan satırın başındaki # kaldırılmadıkça Python o satırı atlar.",
  ),
  h(
    "ayrac-eksik",
    "p00-hata-okuma",
    "Kolay",
    "derleme",
    "7 yazılsın.",
    `
print(max(3, 7)`,
    1,
    "7",
    ["print(max(3, 7))", "print max(3, 7)", "print((max(3, 7)"],
    [
      "İki ayraç açıldı, biri kapandı.",
      "max iki sayıyla çalışmaz.",
      "print içinde fonksiyon çağrılamaz.",
    ],
    "Açılan her ayraç kapanmalıdır; iç içe çağrıda ayraçları içten dışa say.",
  ),
  h(
    "yanlis-sira",
    "p01-degiskenler",
    "Orta",
    "mantik",
    "a ile b yer değiştirsin: 2 1.",
    `
a, b = 1, 2
a, b = a, b
print(a, b)`,
    2,
    "2 1",
    ["a, b = b, a", "a = b = a", "a, b = b, b"],
    [
      "Sağdaki sıra soldakiyle aynı; hiçbir değer yer değiştirmiyor.",
      "İki değişken aynı değeri tutamaz.",
      "print değerleri ters sırada yazar.",
    ],
    "Sağ taraf önce bütünüyle okunur, sonra adlara dağıtılır; bu yüzden a, b = b, a ara değişken istemeden yer değiştirir.",
  ),
  h(
    "yuzde",
    "p01-sayilar",
    "Orta",
    "mantik",
    "200 liranın yüzde 15'i yazılsın.",
    `
tutar = 200
print(tutar % 15)`,
    2,
    "30.0",
    ["print(tutar * 15 / 100)", "print(tutar / 15)", "print(tutar // 15)"],
    [
      "% yüzde değil, bölmeden kalanı hesaplar.",
      "Yüzde yalnız ondalıklı sayılarla bulunur.",
      "tutar metin olduğu için hesap yapılamaz.",
    ],
    "Yüzde almak için oranla çarpıp yüze bölersin; % işleci kalanı verir.",
  ),
  h(
    "buyuk-kucuk",
    "p01-metinler",
    "Orta",
    "mantik",
    "Yazım farkı olsa da eşleşsin: True.",
    `
yanit = "EVET"
print(yanit == "evet")`,
    2,
    "True",
    [
      'print(yanit.lower() == "evet")',
      'print(yanit = "evet")',
      'print(yanit.strip() == "evet")',
    ],
    [
      "Karşılaştırma büyük ve küçük harfi ayırır.",
      "== metinlerde kullanılamaz.",
      "Metnin başında gizli bir boşluk var.",
    ],
    "Kullanıcı girişini karşılaştırmadan önce lower ile aynı biçime getirmek yaygın bir yoldur.",
  ),
  h(
    "sayac-iceride",
    "p02-while",
    "Zor",
    "mantik",
    "1 ile 3 arası toplansın.",
    `
n = 1
while n <= 3:
    toplam = 0
    toplam = toplam + n
    n += 1
print(toplam)`,
    3,
    "6",
    ["toplam = toplam if n > 1 else 0", "toplam = n - 1", "toplam = 1"],
    [
      "toplam her turda yeniden sıfırlanıyor.",
      "Döngü yalnız iki kez dönüyor.",
      "n += 1 satırı print'ten sonra olmalı.",
    ],
    "Toplayıcı bir kez, döngüden önce başlatılmalıdır. Bu satırda kalacaksa yalnız ilk turda sıfırlanabilir.",
  ),
  h(
    "tek-oge-demet",
    "p03-demet-ve-kume",
    "Zor",
    "calisma",
    "Demetin uzunluğu yazılsın.",
    `
renkler = (255)
print(len(renkler))`,
    1,
    "1",
    ["renkler = (255,)", "renkler = 255", "renkler = ((255))"],
    [
      "Virgül olmadığı için bu bir demet değil, 255 sayısıdır.",
      "len yalnız listelerle çalışır.",
      "Demetin en az iki öğesi olmalıdır.",
    ],
    "Demeti ayraç değil virgül kurar; tek öğeli demette de virgül yazılır.",
  ),
  h(
    "dilim-sonu",
    "p03-dilim-ve-gezme",
    "Kolay",
    "mantik",
    "İlk üç ölçüm yazılsın.",
    `
olcum = [4, 6, 5, 9]
print(olcum[0:2])`,
    2,
    "[4, 6, 5]",
    ["print(olcum[0:3])", "print(olcum[1:3])", "print(olcum[2])"],
    [
      "Dilimin son sınırı dahil değildir.",
      "Dilim listenin yalnız sonundan alınır.",
      "Sıra numaraları birden başlar.",
    ],
    "Dilimdeki öğe sayısı son sınır eksi baş sınırdır; üç öğe için 0:3 gerekir.",
  ),
  h(
    "liste-ic-ice",
    "p03-listeler",
    "Orta",
    "mantik",
    "Liste [1, 2, 3, 4] olsun.",
    `
l = [1, 2]
l.append([3, 4])
print(l)`,
    2,
    "[1, 2, 3, 4]",
    ["l.extend([3, 4])", "l.append(3, 4)", "l.pop([3, 4])"],
    [
      "append verilen listeyi tek öğe olarak ekler.",
      "append yalnız metin ekler.",
      "print iç içe listeleri yanlış gösterir.",
    ],
    "extend verilen topluluğun öğelerini tek tek ekler; append ne verirsen onu tek öğe yapar.",
  ),
  h(
    "eksik-arguman",
    "p04-parametreler",
    "Orta",
    "calisma",
    "KDV oranı verilmezse 20 kullanılsın.",
    `
def kdvli(fiyat, oran):
    return fiyat + fiyat * oran / 100
print(kdvli(50))`,
    1,
    "60.0",
    [
      "def kdvli(fiyat, oran=20):",
      "def kdvli(fiyat):",
      "def kdvli(oran, fiyat):",
    ],
    [
      "oran için varsayılan değer yok, çağrıda da verilmedi.",
      "Fonksiyon iki değer alamaz.",
      "return hesabı print'ten önce yapamaz.",
    ],
    "Varsayılan değer tanımda verilirse çağrıda o değeri yazmak isteğe bağlı olur.",
  ),
  h(
    "strip-saklanmadi",
    "p05-metin-yontemleri",
    "Kolay",
    "mantik",
    "Adın çevresindeki boşluklar atılsın.",
    `
ad = "  Ada  "
ad.strip()
print("[" + ad + "]")`,
    2,
    "[Ada]",
    ["ad = ad.strip()", 'ad.strip(" ")', "print(ad.strip())"],
    [
      "strip yeni metin döndürür, sonucu saklanmamış.",
      "strip yalnız sondaki boşluğu atar.",
      "strip için ayraç içinde boşluk yazılmalı.",
    ],
    "Metin yerinde değişmez. Yöntemin döndürdüğü yeni metin bir ada bağlanmazsa kaybolur.",
  ),
  h(
    "join-sirasi",
    "p05-metin-yontemleri",
    "Orta",
    "calisma",
    "Adlar aralarında tire ile yazılsın.",
    `
adlar = ["ada", "can"]
print(adlar.join("-"))`,
    2,
    "ada-can",
    ['print("-".join(adlar))', 'print(adlar + "-")', 'print("-" + adlar)'],
    [
      "join listenin değil ayracın yöntemidir.",
      "Liste join ile yalnız sayı birleştirir.",
      "join tek tırnak ister.",
    ],
    "join ayracın yöntemidir; önce ayraç, ayraç içinde liste yazılır. Listenin böyle bir yöntemi yoktur.",
  ),
  h(
    "olcut-cagrisi",
    "p05-siralama-ve-lambda",
    "Orta",
    "calisma",
    "En uzun ad yazılsın.",
    `
adlar = ["nar", "karpuz", "elma"]
sirali = sorted(adlar, key=len())
print(sirali[-1])`,
    2,
    "karpuz",
    [
      "sirali = sorted(adlar, key=len)",
      "sirali = sorted(adlar, len)",
      "sirali = adlar.sorted(key=len)",
    ],
    [
      "Ayraçlar len'i sıralamadan önce, değersiz çağırıyor.",
      "len yalnız sayılarla çalışır.",
      "sorted en uzunu başa koyar.",
    ],
    "key'e fonksiyonun kendisi verilir; onu her eleman için sorted çağırır. Ayraç yazınca fonksiyon hemen ve değersiz çağrılır.",
  ),
  h(
    "ayni-satir",
    "p05-ic-ice-veri",
    "Zor",
    "mantik",
    "Yalnız ilk satırın ilk hücresi 1 olsun.",
    `
t = [[0] * 2] * 2
t[0][0] = 1
print(t)`,
    1,
    "[[1, 0], [0, 0]]",
    [
      "t = [[0] * 2 for _ in range(2)]",
      "t = [[0, 0]] * 2",
      "t = list([[0] * 2] * 2)",
    ],
    [
      "İki satır aynı listedir.",
      "t[0][0] ikinci satırı gösterir.",
      "0 değerine atama yapılamaz.",
    ],
    "Dıştaki yineleme iki ayrı satır kurmaz, aynı satırı iki kez gösterir. Üretim yazımı her turda yeni satır oluşturur.",
  ),
  h(
    "yerel-sayac",
    "p06-kapsam",
    "Orta",
    "calisma",
    "Sayaç bir artıp 1 yazsın.",
    `
n = 0

def artir():
    n = n + 1

artir()
print(n)`,
    4,
    "1",
    ["    global n; n = n + 1", "    n += 1", "    m = n + 1"],
    [
      "Atama n'yi fonksiyona yerel yapıyor.",
      "n sıfır olduğu için artırılamıyor.",
      "artir çağrılmıyor.",
    ],
    "Fonksiyonda atama yapılan ad yerel sayılır; değeri yokken okunmaya çalışılır. global atamayı dosya düzeyindeki ada yöneltir.",
  ),
  h(
    "modul-adi",
    "p06-modul-ve-import",
    "Kolay",
    "calisma",
    "16'nın karekökü yazılsın.",
    `
import math
print(sqrt(16))`,
    2,
    "4.0",
    ["print(math.sqrt(16))", "print(math(16))", "print(sqrt.math(16))"],
    [
      "Ad modül üzerinden kullanılmalı.",
      "sqrt ondalık sayı ister.",
      "math modülü ayrıca kurulmalı.",
    ],
    "import math yalnız math adını getirir. İçindeki fonksiyona noktayla ulaşılır ya da from ile adı ayrıca alınır.",
  ),
  h(
    "genel-once",
    "p06-hata-turleri-ve-finally",
    "Zor",
    "mantik",
    "Sıfıra bölmede 'sıfır' yazılsın.",
    `
try:
    print(1 / 0)
except Exception:
    print("hata")
except ZeroDivisionError:
    print("sıfır")`,
    3,
    "sıfır",
    ["except ValueError:", "except BaseException:", "except:"],
    [
      "Genel tür önce yazıldığı için özel bölüm hiç denenmiyor.",
      "ZeroDivisionError yakalanamaz.",
      "try içinde print kullanılamaz.",
    ],
    "except bölümleri yukarıdan aşağı denenir ve ilk uyan çalışır. Genel tür üstte olunca özel olana sıra gelmez.",
  ),
  h(
    "ustune-yazma",
    "p07-dosya-okuma-yazma",
    "Orta",
    "mantik",
    "Dosyada iki satır da bulunsun.",
    `
for s in ["bir", "iki"]:
    with open("n.txt", "w") as d:
        d.write(s + "\\n")
print(open("n.txt").read())`,
    2,
    "bir\niki",
    [
      '    with open("n.txt", "a") as d:',
      '    with open("n.txt", "r") as d:',
      '    with open("n2.txt", "w") as d:',
    ],
    [
      "w kipi her açılışta dosyayı boşaltır.",
      "write satır sonu yazamaz.",
      "Dosya okunmadan kapanmalı.",
    ],
    "w kipi dosyayı açar açmaz boşaltır; yalnız son turdaki satır kalır. Sona eklemek için a kipi kullanılır.",
  ),
  h(
    "csv-metin",
    "p07-csv",
    "Orta",
    "mantik",
    "Adetlerin toplamı yazılsın.",
    `
import csv
l = list(csv.DictReader(["adet", "2", "3"]))
print(l[0]["adet"] + l[1]["adet"])`,
    3,
    "5",
    [
      'print(int(l[0]["adet"]) + int(l[1]["adet"]))',
      'print(str(l[0]["adet"]) + l[1]["adet"])',
      'print(l[1]["adet"] + l[2]["adet"])',
    ],
    [
      "CSV'den gelen değerler metindir.",
      "Başlık da toplama giriyor.",
      "DictReader sıra numarası kabul etmez.",
    ],
    "csv modülü bütün değerleri metin verir. Metinler toplanınca yan yana gelir; hesap için int ile çevrilir.",
  ),
  h(
    "self-unuttu",
    "p08-sinif-ve-nesne",
    "Kolay",
    "calisma",
    "Kedi miyav desin.",
    `
class Kedi:
    def ses():
        return "miyav"

print(Kedi().ses())`,
    2,
    "miyav",
    ["    def ses(self):", "    def ses(Kedi, x):", "    def ses(self, ad):"],
    [
      "Nesneyi karşılayacak parametre yok.",
      "Sınıf adı küçük harfle yazılmalı.",
      "return yerine print yazılmalı.",
    ],
    "Nesne üzerinden çağrılan yönteme Python nesneyi ilk değer olarak gönderir. Onu karşılayan self yazılmazsa sayı uyuşmaz.",
  ),
  h(
    "paylasilan-liste",
    "p08-sinif-duzeyi",
    "Zor",
    "mantik",
    "İkinci sepet boş kalsın.",
    `
class Sepet:
    def __init__(self, l=[]):
        self.l = l

a, b = Sepet(), Sepet()
a.l.append(1)
print(b.l)`,
    3,
    "[]",
    [
      "        self.l = list(l)",
      "        self.l = self.l",
      "        Sepet.l = l",
    ],
    [
      "Varsayılan liste bir kez oluşur ve paylaşılır.",
      "append b'yi de çağırır.",
      "İki nesne aynı anda oluşturulamaz.",
    ],
    "Varsayılan değer fonksiyon tanımlanırken bir kez kurulur. Kopyası alınmazsa bütün nesneler aynı listeyi değiştirir.",
  ),
  h(
    "super-yok",
    "p08-kalitim",
    "Orta",
    "calisma",
    "Kedinin adı yazılsın.",
    `
class Hayvan:
    def __init__(self, ad):
        self.ad = ad

class Kedi(Hayvan):
    def __init__(self, ad):
        self.tur = "kedi"

print(Kedi("Duman").ad)`,
    7,
    "Duman",
    [
      "        super().__init__(ad)",
      "        super().ad",
      "        Hayvan.ad = None",
    ],
    [
      "Üst sınıfın başlatıcısı çağrılmıyor.",
      "Kedi ad alamaz.",
      "ad alanı yalnız Hayvan'da okunur.",
    ],
    "Alt sınıf kendi __init__ yöntemini yazınca üstteki kendiliğinden çalışmaz. super ile çağrılmazsa ad alanı hiç oluşmaz.",
  ),
  h(
    "tukenen-zip",
    "p09-yineleyici",
    "Orta",
    "mantik",
    "İki satırda da 2 yazılsın.",
    `
z = zip([1, 2], [3, 4])
print(len(list(z)))
print(len(list(z)))`,
    1,
    "2\n2",
    [
      "z = list(zip([1, 2], [3, 4]))",
      "z = iter(zip([1, 2], [3, 4]))",
      "z = zip([1, 2, 3], [3, 4])",
    ],
    [
      "zip yineleyicidir ve bir kez tükenir.",
      "len zip ile yalnız bir kez çalışır.",
      "İkinci list çağrısı boş liste ister.",
    ],
    "zip değerleri bir kez verir; ilk list hepsini tüketir. Birden çok gezmek için sonuç listede saklanır.",
  ),
  h(
    "return-yield",
    "p09-uretec",
    "Orta",
    "calisma",
    "1 ve 2 değerleri listelensin.",
    `
def u():
    for x in (1, 2):
        return x

print(list(u()))`,
    3,
    "[1, 2]",
    ["        yield x", "        return [x]", "        print(x)"],
    [
      "return ilk değerde fonksiyonu bitiriyor.",
      "Demet for ile gezilmez.",
      "list fonksiyon sonucunu alamaz.",
    ],
    "return ilk turda fonksiyonu bitirir ve sayı döndürür. yield her değeri verip kaldığı yerden sürer.",
  ),
  h(
    "sinir-testi",
    "p10-assert-ile-test",
    "Kolay",
    "calisma",
    "50 alan geçsin ve test geçsin.",
    `
def gecti(n):
    return n > 50

assert gecti(50)
print("test geçti")`,
    2,
    "test geçti",
    ["    return n >= 50", "    return n < 50", "    return n > 51"],
    [
      "Sınır değeri dışarıda kalıyor.",
      "assert parantez ister.",
      "gecti True yerine metin döndürmeli.",
    ],
    "50'nin kendisi de geçmelidir; > işareti onu dışarıda bırakır. Sınır değerini sınayan test bu hatayı yakalar.",
  ),
  h(
    "ikili-sonsuz",
    "p11-arama-ve-hiz",
    "Zor",
    "mantik",
    "Aranan değerin sırası yazılsın.",
    `
l, x = [2, 4, 6, 8], 8
a, b, s = 0, 3, -1
while a < b:
    o = (a + b) // 2
    if l[o] == x:
        s = o
        break
    if l[o] < x:
        a = o + 1
    else:
        b = o - 1
print(s)`,
    3,
    "3",
    ["while a <= b:", "while a != b:", "while b < a:"],
    [
      "Tek eleman kaldığında döngü erken bitiyor.",
      "Liste büyükten küçüğe olmalı.",
      "o hesabı ondalık çıkıyor.",
    ],
    "Aralıkta tek eleman kaldığında a ile b eşittir. Koşul eşitliği kapsamazsa o son elemana hiç bakılmaz.",
  ),
  h(
    "durma-yok",
    "p11-ozyineleme",
    "Orta",
    "calisma",
    "4 için 10 yazılsın.",
    `
def topla(n):
    return n + topla(n - 1)

print(topla(4))`,
    2,
    "10",
    [
      "    return 0 if n == 0 else n + topla(n - 1)",
      "    return n + topla(n)",
      "    return topla(n - 1)",
    ],
    ["Durma koşulu yok.", "n her çağrıda büyüyor.", "topla sayı döndüremez."],
    "Durma koşulu olmayan özyineleme sınır dolana kadar sürer. En küçük durum için yanıt çağrı yapmadan verilmelidir.",
  ),
];

export const TAHMINLER: TahminSorusu[] = [
  t(
    "sira",
    "p00-python-nedir",
    "Kolay",
    `
a = 1
print(a)
a = 2
print(a)`,
    ["1\n2", "2\n2", "1\n1", "2\n1"],
    "Satırlar sırayla çalışır; her print, değişkenin o andaki değerini yazar.",
  ),
  t(
    "end-ve-bos",
    "p00-ilk-program",
    "Orta",
    `
print("A", end="-")
print("B", "C", sep="+")
print("D")`,
    ["A-B+C\nD", "A-\nB+C\nD", "A-B C\nD", "A+B+C-D"],
    "end ilk satırın sonunu, sep ikinci satırın arasını belirler.",
  ),
  t(
    "yorum",
    "p00-hata-okuma",
    "Kolay",
    `
print("Bir")
# print("İki")
print("Üç")`,
    ["Bir\nÜç", "Bir\nİki\nÜç", "Bir", "Üç"],
    "# ile başlayan satır yorumdur; Python onu atlar ve bir sonraki satırdan sürer.",
  ),
  t(
    "degis-tokus",
    "p01-degiskenler",
    "Orta",
    `
a, b = 3, 8
a, b = b, a + b
print(a, b)`,
    ["8 11", "8 16", "3 8", "8 3"],
    "Sağ taraf bütünüyle eski değerlerle hesaplanır: b = 8, a + b = 11.",
  ),
  t(
    "eksi-bolme",
    "p01-sayilar",
    "Zor",
    `
print(-9 // 2)
print(-9 % 2)`,
    ["-5\n1", "-4\n-1", "-4.5\n1", "-5\n-1"],
    "// aşağı yuvarlar: -5. Kalan -9 - (-5 × 2) = 1 olur.",
  ),
  t(
    "oncelik",
    "p01-sayilar",
    "Orta",
    `
print(2 + 3 ** 2)
print(10 - 4 - 3)`,
    ["11\n3", "25\n3", "11\n9", "8\n3"],
    "Önce üs alınır. Aynı öncelikteki çıkarmalar soldan sağa yapılır.",
  ),
  t(
    "dizin-uzunluk",
    "p01-metinler",
    "Kolay",
    `
s = "bulut"
print(s[1], s[-2], len(s))`,
    ["u u 5", "b u 5", "u t 5", "u u 4"],
    "Sıra sıfırdan başlar: 1 ikinci harf, -2 sondan ikinci harftir; uzunluk ise beştir.",
  ),
  t(
    "carpim-metin",
    "p01-girdi-ve-donusum",
    "Orta",
    `
x = "3"
print(x * 2)
print(int(x) * 2)`,
    ["33\n6", "6\n6", "33\n33", "TypeError"],
    "Metin sayıyla çarpılınca yinelenir; int ile çevrilince hesap yapılır.",
  ),
  t(
    "elif-zinciri",
    "p02-if-elif-else",
    "Kolay",
    `
n = 12
if n > 10:
    print("büyük")
elif n > 5:
    print("orta")
print("son")`,
    ["büyük\nson", "büyük\norta\nson", "büyük", "orta\nson"],
    "Zincirde ilk doğru koşul çalışır; son satır zincirin dışındadır.",
  ),
  t(
    "bos-dogruluk",
    "p02-for-ve-range",
    "Zor",
    `
for x in ("", "0", 0, [0]):
    if x:
        print(repr(x))`,
    ["'0'\n[0]", "'0'", "''\n0", "'0'\n0\n[0]"],
    "Dolu metin ve dolu liste doğru sayılır; içlerindeki sıfır bunu değiştirmez.",
  ),
  t(
    "while-sonu",
    "p02-while",
    "Orta",
    `
n = 10
while n > 3:
    n -= 3
print(n)`,
    ["1", "3", "4", "0"],
    "10, 7, 4, 1: koşul 4 için de doğrudur, döngü 1 olunca biter.",
  ),
  t(
    "ic-ice",
    "p02-for-ve-range",
    "Orta",
    `
adet = 0
for i in range(3):
    for j in range(i):
        adet += 1
print(adet)`,
    ["3", "9", "6", "2"],
    "İçteki döngü i kadar döner: sırayla 0, 1 ve 2 kez, toplam 3.",
  ),
  t(
    "range-adim",
    "p02-for-ve-range",
    "Kolay",
    `
print(list(range(1, 10, 4)))`,
    ["[1, 5, 9]", "[1, 5]", "[4, 8]", "[1, 4, 7, 10]"],
    "1'den başlar ve dörder artar: 1, 5, 9. Sonraki 13 sınırı aşar; 10 dahil değildir.",
  ),
  t(
    "ayni-liste",
    "p03-listeler",
    "Zor",
    `
a = [1]
b = a
a = a + [2]
b.append(3)
print(a, b)`,
    [
      "[1, 2] [1, 3]",
      "[1, 2, 3] [1, 2, 3]",
      "[1, 2, 3] [1, 3]",
      "[1, 2] [1, 2, 3]",
    ],
    "a + [2] yeni bir liste oluşturur; b ilk listeyi göstermeyi sürdürür.",
  ),
  t(
    "dilim-kopya",
    "p03-dilim-ve-gezme",
    "Orta",
    `
l = [1, 2, 3, 4]
d = l[1:3]
d[0] = 9
print(l, d)`,
    [
      "[1, 2, 3, 4] [9, 3]",
      "[1, 9, 3, 4] [9, 3]",
      "[1, 2, 3, 4] [9, 3, 4]",
      "[9, 2, 3, 4] [9, 3]",
    ],
    "Dilim ayrı bir liste oluşturur; d içindeki değişiklik asıl listeye yansımaz.",
  ),
  t(
    "kume-fark",
    "p03-demet-ve-kume",
    "Kolay",
    `
a = {1, 2, 3}
b = {3, 4}
print(len(a - b), len(a | b))`,
    ["2 4", "3 5", "2 5", "1 4"],
    "Farkta 1 ve 2, birleşimde 1, 2, 3 ve 4 vardır.",
  ),
  t(
    "sozluk-guncelle",
    "p03-sozlukler",
    "Kolay",
    `
d = {"a": 1}
d["b"] = 2
d["a"] = 5
print(d)`,
    [
      "{'a': 5, 'b': 2}",
      "{'b': 2, 'a': 5}",
      "{'a': 1, 'b': 2, 'a': 5}",
      "{'a': 1, 'b': 2}",
    ],
    "Var olan anahtarın değeri değişir ve kayıt yerinde kalır; yeni anahtar sona eklenir.",
  ),
  t(
    "none-donus",
    "p04-def-ve-return",
    "Orta",
    `
def f(x):
    print(x)
y = f(4)
print(y)`,
    ["4\nNone", "4\n4", "None\n4", "4"],
    "f, 4 yazar ama return olmadığı için None döndürür; y bu değeri alır.",
  ),
  t(
    "adli-deger",
    "p04-parametreler",
    "Orta",
    `
def f(a, b=2, c=3):
    return a * 100 + b * 10 + c
print(f(1, c=5))`,
    ["125", "153", "152", "123"],
    "a 1 olur, b varsayılan 2 olarak kalır, c adıyla verilen 5'i alır: 100 + 20 + 5.",
  ),
  t(
    "try-akisi",
    "p04-hata-yakalama",
    "Orta",
    `
def f(x):
    try:
        return 10 // x
    except ZeroDivisionError:
        return -1
print(f(3), f(0))`,
    ["3 -1", "3.33 -1", "3 0", "ZeroDivisionError"],
    "İlk çağrı 10 // 3 = 3 verir; ikincisinde sıfıra bölme hatası yakalanır ve -1 döner.",
  ),
  t(
    "ayni-satir",
    "p00-ilk-program",
    "Kolay",
    `
print("5 + 2")
print(5 + 2)`,
    ["5 + 2\n7", "7\n7", "5 + 2\n5 + 2", "7\n5 + 2"],
    "Tırnak içindeki yazı olduğu gibi yazılır; tırnaksız ifade hesaplanır.",
  ),
  t(
    "kosede-atama",
    "p01-degiskenler",
    "Kolay",
    `
x = 4
y = x
x = 10
print(x, y)`,
    ["10 4", "10 10", "4 4", "4 10"],
    "y, atama anındaki 4 değerine bağlandı; x'in sonradan değişmesi y'yi etkilemez.",
  ),
  t(
    "yuvarlama",
    "p01-sayilar",
    "Zor",
    `
print(round(2.5), round(3.5))`,
    ["2 4", "3 4", "2 3", "3 3"],
    "round tam ortadaki sayıyı en yakın çift sayıya yuvarlar: 2.5 için 2, 3.5 için 4.",
  ),
  t(
    "split-join",
    "p01-metinler",
    "Orta",
    `
s = "a,b,c"
print("-".join(s.split(",")))`,
    ["a-b-c", "a,b,c", "-a-b-c", "['a', 'b', 'c']"],
    "split virgülden ayırıp liste yapar, join öğeleri tireyle birleştirir.",
  ),
  t(
    "not-ve-and",
    "p02-if-elif-else",
    "Orta",
    `
a = 5
if not a > 3 and a < 10:
    print("X")
else:
    print("Y")`,
    ["Y", "X", "X\nY", "SyntaxError"],
    "not yalnız a > 3 karşılaştırmasını çevirir ve False yapar; and sonucu da False olur.",
  ),
  t(
    "while-continue",
    "p02-while",
    "Zor",
    `
i = 0
while i < 4:
    i += 1
    if i == 2:
        continue
    print(i, end="")
print()`,
    ["134", "1234", "13", "0134"],
    "continue yalnız 2'nin yazılmasını atlar; döngü 4 yazıldıktan sonra biter.",
  ),
  t(
    "for-else",
    "p02-for-ve-range",
    "Zor",
    `
for n in (3, 5):
    if n == 5:
        break
else:
    print("bitti")
print(n)`,
    ["5", "bitti\n5", "3", "bitti\n3"],
    "break çalıştığı için else bloğu atlanır; n son aldığı değeri korur.",
  ),
  t(
    "sirali-metin",
    "p03-listeler",
    "Orta",
    `
l = ["10", "9", "2"]
print(sorted(l))`,
    ["['10', '2', '9']", "['2', '9', '10']", "['10', '9', '2']", "[2, 9, 10]"],
    "Metinler sayı değerine göre değil, karakter karakter sıralanır; '1' en öndedir.",
  ),
  t(
    "uretec-kosul",
    "p03-dilim-ve-gezme",
    "Orta",
    `
print([n * 10 for n in range(5) if n % 2])`,
    ["[10, 30]", "[0, 20, 40]", "[10, 20, 30, 40]", "[1, 3]"],
    "n % 2 tek sayılarda 1 olur ve doğru sayılır; 1 ile 3 seçilip onla çarpılır.",
  ),
  t(
    "acma-yildiz",
    "p03-demet-ve-kume",
    "Zor",
    `
ilk, *kalan = (7, 8, 9)
print(ilk, kalan)`,
    ["7 [8, 9]", "7 (8, 9)", "7 8", "[7, 8] 9"],
    "Yıldızlı ad geri kalan bütün değerleri bir listede toplar.",
  ),
  t(
    "sozluk-dolas",
    "p03-sozlukler",
    "Orta",
    `
d = {"x": 3, "y": 4}
t = 0
for k in d:
    t += d[k] * len(k)
print(t)`,
    ["7", "12", "2", "xy"],
    "Dolaşırken anahtarlar gelir; her anahtarın uzunluğu 1 olduğu için değerler toplanır.",
  ),
  t(
    "erken-donus",
    "p04-def-ve-return",
    "Kolay",
    `
def f(n):
    if n > 0:
        return "artı"
    return "sıfır ya da eksi"
print(f(0))`,
    ["sıfır ya da eksi", "artı", "None", "artı\nsıfır ya da eksi"],
    "0 sıfırdan büyük değildir; ilk return atlanır ve ikincisi çalışır.",
  ),
  t(
    "split-bos",
    "p05-metin-yontemleri",
    "Orta",
    `
print(len("a,,b".split(",")))`,
    ["3", "2", "4", "1"],
    "İki virgülün arasında boş bir metin vardır; o da parça sayılır.",
  ),
  t(
    "bicim-deger",
    "p05-bicimli-yazma",
    "Kolay",
    `
x = 2.678
print(f"{x:.1f}", x)`,
    ["2.7 2.678", "2.7 2.7", "2.6 2.678", "2.678 2.7"],
    "Biçim yalnız yazılan metni yuvarlar; değişkendeki sayı aynı kalır.",
  ),
  t(
    "secim-suzme",
    "p05-uretimle-topluluk",
    "Orta",
    `
l = [3, 8, 5]
print([x if x > 4 else 0 for x in l])`,
    ["[0, 8, 5]", "[8, 5]", "[3, 0, 0]", "[0, 0, 0]"],
    "Baştaki koşul değer atmaz; uymayan değerin yerine sıfır yazılır.",
  ),
  t(
    "kararli",
    "p05-siralama-ve-lambda",
    "Zor",
    `
l = ["bb", "a", "cc", "d"]
print(sorted(l, key=len))`,
    [
      "['a', 'd', 'bb', 'cc']",
      "['a', 'bb', 'cc', 'd']",
      "['bb', 'cc', 'a', 'd']",
      "['d', 'a', 'cc', 'bb']",
    ],
    "Uzunluğu eşit olanlar eski sırasını korur: önce a ile d, sonra bb ile cc.",
  ),
  t(
    "kapanis",
    "p06-kapsam",
    "Zor",
    `
def kur(k):
    return lambda x: x + k
a = kur(10)
b = kur(1)
print(a(1) + b(1))`,
    ["13", "22", "4", "12"],
    "Her çağrı kendi k değerini hatırlar: ilk fonksiyon 11, ikincisi 2 verir.",
  ),
  t(
    "finally-sirasi",
    "p06-hata-turleri-ve-finally",
    "Orta",
    `
def f():
    try:
        return "A"
    finally:
        print("B")
print(f())`,
    ["B\nA", "A\nB", "A", "B"],
    "finally bölümü değer dönmeden hemen önce çalışır; bu yüzden B önce yazılır.",
  ),
  t(
    "hata-sonrasi",
    "p06-kendi-hatan",
    "Orta",
    `
class Dur(Exception):
    pass
try:
    print("1")
    raise Dur("2")
    print("3")
except Dur as e:
    print(e)`,
    ["1\n2", "1\n2\n3", "1\n3", "2"],
    "raise akışı keser; üçüncü yazdırma atlanır ve iletinin kendisi yazdırılır.",
  ),
  t(
    "json-anahtar",
    "p07-json",
    "Zor",
    `
import json
d = json.loads(json.dumps({5: (1, 2)}))
print(d)`,
    ["{'5': [1, 2]}", "{5: (1, 2)}", "{'5': (1, 2)}", "{5: [1, 2]}"],
    "JSON anahtarları metindir ve demet türü yoktur; geri gelen veri buna göre değişir.",
  ),
  t(
    "yol-parca",
    "p07-klasor-ve-yol",
    "Kolay",
    `
from pathlib import Path
print(Path("a.tar.gz").suffix)`,
    [".gz", ".tar.gz", "gz", ".tar"],
    "suffix yalnız son noktadan başlayan bölümü verir; nokta sonuca dahildir ve önceki uzantılar sayılmaz.",
  ),
  t(
    "ayni-nesne",
    "p08-sinif-ve-nesne",
    "Kolay",
    `
class K:
    def __init__(self):
        self.n = 0
a = K()
b = a
b.n = 5
print(a.n)`,
    ["5", "0", "None", "K"],
    "Atama yeni nesne oluşturmaz; iki ad aynı nesneyi gösterir ve değişiklik ikisinde görünür.",
  ),
  t(
    "ortak-alan",
    "p08-sinif-duzeyi",
    "Zor",
    `
class A:
    x = 1
a, b = A(), A()
a.x = 5
A.x = 2
print(a.x, b.x)`,
    ["5 2", "2 2", "5 1", "5 5"],
    "a kendi alanını taşır, b ise her okumada sınıftaki değere bakar.",
  ),
  t(
    "esitlik",
    "p08-ozel-yontemler",
    "Orta",
    `
class P:
    def __init__(self, n):
        self.n = n
print(P(1) == P(1))`,
    ["False", "True", "None", "1"],
    "Sınıfa __eq__ yazılmamışsa nesne yalnız kendisine eşittir; içindeki değerlerin aynı olması sonucu değiştirmez.",
  ),
  t(
    "uretec-baslar",
    "p09-uretec",
    "Orta",
    `
def g():
    print("A")
    yield 1
x = g()
print("B")
next(x)`,
    ["B\nA", "A\nB", "A", "B"],
    "Çağrı yalnız üreteci oluşturur; gövde ilk next ile çalışmaya başlar.",
  ),
  t(
    "grup-sayisi",
    "p09-itertools-ve-with",
    "Orta",
    `
from itertools import groupby
print(len([k for k, g in groupby("aaba")]))`,
    ["3", "2", "4", "1"],
    "groupby yalnız yan yana duranları toplar; sondaki a yeni bir grup açar.",
  ),
  t(
    "tur-notu",
    "p10-okunur-kod",
    "Kolay",
    `
def f(x: int):
    return x * 2
print(f("5"))`,
    ["55", "10", "TypeError", "5"],
    "Tür notu değeri denetlemez ve çevirmez; metin iki kez yan yana yazılır.",
  ),
  t(
    "dongu-ici",
    "p11-ozyineleme",
    "Zor",
    `
def f(n):
    if n == 0:
        return ""
    return str(n) + f(n - 1) + str(n)
print(f(3))`,
    ["321123", "123321", "321", "333"],
    "Her çağrı içteki sonucun iki yanına kendi sayısını koyar; en dışta 3 kalır.",
  ),
];
