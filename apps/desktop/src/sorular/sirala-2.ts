/** Satır sıralama soruları, 0.9.7 ekleri. Alanların sırası `sirala.ts` içindeki kurucuyla aynıdır; bütün dizilişler çalıştırılır. */
import type { SiralaVerisi } from "./sirala.ts";

export const CPP_EK: SiralaVerisi[] = [
  [
    "ilk-negatif",
    "c05-break-continue",
    "Orta",
    "Dizideki ilk eksi sayıyı bul, yazınca aramayı bitir.",
    `
for (int i = 0; i < 5; i++) {
    if (d[i] >= 0) continue;
    std::cout << d[i];
    break;
}`,
    "-4",
    "continue eksi olmayan sayıyı atlar. Yazmadan önce break gelseydi döngü hiçbir şey yazmadan biterdi.",
    { bas: "int d[5]{6, 2, -4, 9, -1};" },
  ],
  [
    "ters-yaz",
    "c06-diziler",
    "Orta",
    "Dizinin elemanlarını sondan başa doğru yaz.",
    `
int i = 3;
while (i >= 0) {
    std::cout << d[i];
    i--;
}`,
    "4321",
    "Dört elemanlı dizinin son sıra numarası 3’tür. Azaltma yazmadan önce gelseydi son eleman atlanır, sonda dizinin dışına çıkılırdı.",
    { bas: "int d[4]{1, 2, 3, 4};" },
  ],
  [
    "ortalama-bul",
    "c03-tur-donusumleri",
    "Orta",
    "Üç notun ortalamasını kesirli olarak hesapla ve yaz.",
    `
int toplam = a + b;
toplam += c;
double ort = toplam / 3.0;
std::cout << ort;`,
    "7.66667",
    "Toplam tamamlanmadan bölünürse üçüncü not hesaba girmez. 3.0 ile bölmek sonucun kesirli kalmasını sağlar.",
    { bas: "int a = 7;\nint b = 8;\nint c = 8;" },
  ],
  [
    "vektore-ekle",
    "c16-vector",
    "Kolay",
    "Boş vektöre 5 ve 8 ekle, sonra eleman sayısını ve son elemanı yaz.",
    `
std::vector<int> v;
v.push_back(5);
v.push_back(8);
std::cout << v.size() << ' ' << v.back();`,
    "2 8",
    "Vektör tanımlanmadan eleman eklenemez. push_back hep sona eklediği için son eklenen 8, back ile okunur.",
  ],
  [
    "metin-birlestir",
    "c06-string-temel",
    "Kolay",
    "Ad ile soyadı arada bir boşluk olacak biçimde birleştir ve yaz.",
    `
std::string tam = ad;
tam += ' ';
tam += soyad;
std::cout << tam;`,
    "Ada Can",
    "+= metnin sonuna ekler; bu yüzden ekleme sırası ekranda görünen sıradır.",
    { bas: 'std::string ad = "Ada";\nstd::string soyad = "Can";' },
  ],
  [
    "sahipligi-tasi",
    "c19-tasima",
    "Zor",
    "Akıllı işaretçiyi p’den q’ya taşı; p’nin boşaldığını, sonra değeri yaz.",
    `
auto p = std::make_unique<int>(12);
auto q = std::move(p);
if (!p) std::cout << "bos ";
std::cout << *q;`,
    "bos 12",
    "unique_ptr kopyalanamaz, yalnız taşınır. Taşımadan sonra eski işaretçi boştur ve değer yeni sahibinden okunur.",
  ],
  [
    "en-kucuk-yer",
    "c22-arama",
    "Orta",
    "En küçük elemanın sıra numarasını bul ve yaz.",
    `
int yer = 0;
for (int i = 1; i < 4; i++) {
    if (d[i] < d[yer]) yer = i;
}
std::cout << yer;`,
    "2",
    "Değer yerine sıra numarası saklanır. Karşılaştırmada o ana kadarki en küçük d[yer] ile okunur.",
    { bas: "int d[4]{9, 5, 1, 7};" },
  ],
  [
    "ic-ice-merdiven",
    "c05-ic-ice-donguler",
    "Orta",
    "Üç satırlık yıldız merdivenini yaz: 1, 2 ve 3 yıldız.",
    `
for (int i = 1; i <= 3; i++) {
    for (int j = 0; j < i; j++)
        std::cout << '*';
    std::cout << '/';
}`,
    "*/**/***/",
    "İç döngü bir satırın yıldızlarını, dıştaki kaçıncı satırda olunduğunu yönetir. Satır sonu işareti iç döngüden sonra, dıştakinin içinde kalır.",
  ],
  [
    "referansla-artir",
    "c09-referanslar",
    "Orta",
    "Dizideki her elemanı yerinde 10 artır, sonra hepsini yaz.",
    `
for (int& x : v)
    x += 10;
for (int x : v)
    std::cout << x << ' ';`,
    "11 12 13",
    "int& x elemanın kendisidir; artırma diziye işler. Yazan döngü önce gelseydi eski değerler görünürdü.",
    { bas: "int v[3]{1, 2, 3};" },
  ],
];

export const PYTHON_SIRA: SiralaVerisi[] = [
  [
    "selam",
    "p01-girdi-ve-donusum",
    "Kolay",
    "Metin olarak gelen yaşı sayıya çevir, bir artır ve yaz.",
    `
yas = int(metin)
yas = yas + 1
mesaj = "Seneye " + str(yas)
print(mesaj)`,
    "Seneye 21",
    "Metinle toplama yapılamaz; önce int ile sayıya, yazmadan önce yeniden str ile metne çevrilir.",
    { bas: 'metin = "20"' },
  ],
  [
    "toplam",
    "p02-for-ve-range",
    "Kolay",
    "1’den 4’e kadar olan sayıların toplamını bir kez yaz.",
    `
toplam = 0
for n in range(1, 5):
    toplam += n
print(toplam)`,
    "10",
    "Toplam döngüden önce sıfırlanır. print girintisiz olduğu için döngü bittikten sonra bir kez çalışır.",
  ],
  [
    "say-harf",
    "p03-sozlukler",
    "Orta",
    "Kelimedeki her harfin kaç kez geçtiğini say ve sözlüğü yaz.",
    `
sayac = {}
for harf in "kabak":
    eski = sayac.get(harf, 0)
    sayac[harf] = eski + 1
print(sayac)`,
    "{'k': 2, 'a': 2, 'b': 1}",
    "get, harf henüz yoksa 0 verir. Eski değer okunmadan yenisi yazılamaz; sözlük ilk ekleme sırasını korur.",
  ],
  [
    "liste-sirala",
    "p03-listeler",
    "Kolay",
    "Listeye 2 ekle, küçükten büyüğe sırala ve ilk elemanı çıkararak yaz.",
    `
l.append(2)
l.sort()
ilk = l.pop(0)
print(ilk, l)`,
    "2 [5, 9]",
    "Sıralama eklemeden önce yapılsaydı 2 sonda kalırdı. pop(0) ilk elemanı hem verir hem listeden çıkarır.",
    { bas: "l = [9, 5]" },
  ],
  [
    "fonksiyon-ortalama",
    "p04-def-ve-return",
    "Orta",
    "Listenin ortalamasını döndüren fonksiyonu yaz, çağır ve sonucu yaz.",
    `
def ortalama(l):
    t = sum(l)
    return t / len(l)
print(ortalama([4, 8]))`,
    "6.0",
    "Fonksiyon çağrılmadan önce tanımlanır. return’den sonraki satır çalışmayacağı için toplam ondan önce hesaplanır.",
  ],
  [
    "guvenli-cevir",
    "p04-hata-yakalama",
    "Orta",
    "Metni sayıya çeviren, çevrilemezse 0 döndüren fonksiyonu yaz.",
    `
def cevir(metin):
    try:
        return int(metin)
    except ValueError:
        return 0`,
    "7 0",
    "Hata verebilecek satır try altında durur. except yalnız ValueError gelirse çalışır ve yedek değeri verir.",
    { son: 'print(cevir("7"), cevir("on"))' },
  ],
  [
    "json-yaz-oku",
    "p07-json",
    "Orta",
    "Sözlüğü JSON metnine çevir, geri oku ve adı yaz.",
    `
import json
metin = json.dumps(kisi)
geri = json.loads(metin)
print(geri["ad"])`,
    "Ada",
    "dumps sözlükten metin üretir, loads metinden yeni sözlük kurar. Modül kullanılmadan önce içe aktarılır.",
    { bas: 'kisi = {"ad": "Ada", "puan": 9}' },
  ],
  [
    "sinif-sayac",
    "p08-sinif-ve-nesne",
    "Zor",
    "Bir artan sayaç sınıfı yaz: her nesne sıfırdan başlasın.",
    `
class Sayac:
    def __init__(self):
        self.n = 0
    def artir(self):
        self.n += 1`,
    "1",
    "__init__ her yeni nesnede bir kez çalışır ve başlangıç değerini koyar. Artırma onun dışında, ayrı yöntemdedir.",
    { son: "s = Sayac()\ns.artir()\nprint(s.n)", baska: "03412" },
  ],
];

export const C_SIRA: SiralaVerisi[] = [
  [
    "toplam-yaz",
    "k03-for",
    "Kolay",
    "1’den 5’e kadar olan sayıları topla ve sonucu bir kez yaz.",
    `
int toplam = 0;
for (int i = 1; i <= 5; i++) {
    toplam += i;
}
printf("%d", toplam);`,
    "15",
    "Toplam döngüden önce sıfırlanır; yazma satırı kapanan ayraçtan sonra geldiği için bir kez çalışır.",
  ],
  [
    "takas",
    "k06-adres-ve-isaretci",
    "Orta",
    "İki değişkeni adresleri üzerinden yer değiştir ve yaz.",
    `
int gecici = *p;
*p = *q;
*q = gecici;
printf("%d %d", a, b);`,
    "8 3",
    "İlk değer saklanmadan üzerine yazılırsa kaybolur. *p ve *q değişkenlerin kendisine ulaşır, bu yüzden a ile b değişir.",
    { bas: "int a = 3, b = 8;\nint *p = &a, *q = &b;" },
  ],
  [
    "uzunluk-bul",
    "k05-metinler",
    "Orta",
    "Metnin uzunluğunu strlen kullanmadan bul ve yaz.",
    `
int n = 0;
while (s[n] != '\\0') {
    n++;
}
printf("%d", n);`,
    "5",
    "Metin sıfır karakteriyle biter. Sayaç bu karaktere gelince durur ve onu saymaz.",
    { bas: 'char s[] = "kalem";' },
  ],
  [
    "metin-kur",
    "k05-string-h",
    "Orta",
    "Boş diziye önce “C”, sonra “17” koy; metni ve uzunluğunu yaz.",
    `
char h[10];
strcpy(h, "C");
strcat(h, "17");
printf("%s %zu", h, strlen(h));`,
    "C17 3",
    "strcat eklemek için var olan metnin sonunu arar; bu yüzden diziye önce strcpy ile geçerli bir metin konur.",
  ],
  [
    "en-buyuk",
    "k05-diziler",
    "Orta",
    "Dizideki en büyük değeri bul ve yaz.",
    `
int buyuk = d[0];
for (int i = 1; i < 4; i++) {
    if (d[i] > buyuk) buyuk = d[i];
}
printf("%d", buyuk);`,
    "-1",
    "Aramaya dizinin ilk elemanıyla başlanır. 0 ile başlansaydı bütün sayılar eksi olduğu için sonuç yanlış çıkardı.",
    { bas: "int d[4] = {-6, -1, -9, -3};" },
  ],
  [
    "basamak-topla",
    "k03-while",
    "Orta",
    "Sayının basamaklarını topla ve yaz.",
    `
int t = 0;
while (n > 0) {
    t += n % 10;
    n /= 10;
}
printf("%d", t);`,
    "12",
    "Son basamak alınmadan sayı bölünürse o basamak kaybolur. n sıfır olunca bakılacak basamak kalmaz.",
    { bas: "int n = 453;" },
  ],
  [
    "yapi-doldur",
    "k07-struct",
    "Orta",
    "Ürün yapısını tanımla, alanlarını doldur ve toplam tutarı yaz.",
    `
struct Urun { int adet; int fiyat; };
struct Urun u;
u.adet = 3;
u.fiyat = 20;
printf("%d", u.adet * u.fiyat);`,
    "60",
    "Önce türün kendisi, sonra o türden değişken tanımlanır. Alanlar doldurulmadan okunursa değerleri belirsizdir.",
    { baska: "01324" },
  ],
];

export const ELEKTRONIK_SIRA: SiralaVerisi[] = [
  [
    "yak-oku-sondur",
    "e05-dijital-giris",
    "Kolay",
    "LED’i yak ve durumunu yaz, sonra söndür ve yeni durumunu yaz.",
    `
  digitalWrite(13, HIGH);
  Serial.print(digitalRead(13));
  digitalWrite(13, LOW);
  Serial.println(digitalRead(13));`,
    "10",
    "Her okuma kendisinden önceki yazmanın sonucunu gösterir. print alt satıra geçmediği için iki durum yan yana görünür.",
    {
      bas: "void setup() {\n  Serial.begin(9600);\n  pinMode(13, OUTPUT);",
      son: "}\n\nvoid loop() {\n}",
    },
  ],
  [
    "gerilime-cevir",
    "e05-analog-giris",
    "Orta",
    "1023 okumasını önce volta, sonra milivolta çevirip yaz.",
    `
  float volt = okunan * 5.0 / 1023.0;
  int milivolt = volt * 1000;
  Serial.print(milivolt);
  Serial.println(" mV");`,
    "5000 mV",
    "Her satır bir öncekinin sonucunu kullanır. print alt satıra geçmediği için birim sayının yanına yazılır.",
    {
      bas: "void setup() {\n  Serial.begin(9600);\n  int okunan = 1023;",
      son: "}\n\nvoid loop() {\n}",
    },
  ],
  [
    "kenar-yakala",
    "e06-buton-sayaci",
    "Zor",
    "Okumalar arasında 1’den 0’a kaç geçiş olduğunu say.",
    `
  for (int i = 0; i < 6; i++) {
    int simdi = okumalar[i];
    if (onceki == 1 && simdi == 0) sayac++;
    onceki = simdi;
  }`,
    "2",
    "Önce yeni değer okunur, sonra eskisiyle karşılaştırılır. Eski değer karşılaştırmadan önce yenilenirse ikisi hep aynı olur.",
    {
      bas: "void setup() {\n  Serial.begin(9600);\n  int okumalar[] = {1, 0, 0, 1, 1, 0};\n  int onceki = 1;\n  int sayac = 0;",
      son: "  Serial.println(sayac);\n}\n\nvoid loop() {\n}",
    },
  ],
  [
    "hedefe-yaklas",
    "e06-servo",
    "Orta",
    "Açıyı 100’den 120’ye kadar ikişer derece artır, sonra son açıyı yaz.",
    `
  while (aci < 120) {
    aci += 2;
    kol.write(aci);
  }
  Serial.println(kol.read());`,
    "120",
    "Motora yeni açı yazılmadan önce açı artırılır. Yazma önce gelseydi motor son adımda 118 derecede kalırdı.",
    {
      bas: "#include <Servo.h>\n\nServo kol;\n\nvoid setup() {\n  Serial.begin(9600);\n  kol.attach(9);\n  int aci = 100;",
      son: "}\n\nvoid loop() {\n}",
      baska: "01324",
    },
  ],
  [
    "led-direnci-hesapla",
    "e03-led-ve-direnc",
    "Orta",
    "LED için gereken direnci hesapla ve yaz.",
    `
  float kalan = kaynak - ledGerilimi;
  float amper = miliamper / 1000.0;
  float ohm = kalan / amper;
  Serial.println(ohm, 0);`,
    "700",
    "Dirençte kalan gerilim ve amper cinsinden akım bulunmadan bölme yapılamaz. İlk iki satırın birbirinden önce gelmesi sonucu değiştirmez.",
    {
      bas: "void setup() {\n  Serial.begin(9600);\n  float kaynak = 9;\n  float ledGerilimi = 2;\n  float miliamper = 10;",
      son: "}\n\nvoid loop() {\n}",
      baska: "1023",
    },
  ],
  [
    "karanlikta-parla",
    "e05-pwm",
    "Orta",
    "Işık okumasını 0–255 aralığına çevir, karanlıkta büyüyecek biçimde ters çevir, 200 ile sınırla ve yaz.",
    `
  int p = map(isik, 0, 1023, 0, 255);
  p = 255 - p;
  p = constrain(p, 0, 200);
  Serial.println(p);`,
    "200",
    "Sınırlama en son yapılır. Ters çevirmeden önce sınırlansaydı sonuç yine 200’ün üstüne çıkabilirdi.",
    {
      bas: "void setup() {\n  Serial.begin(9600);\n  int isik = 100;",
      son: "}\n\nvoid loop() {\n}",
    },
  ],
];
