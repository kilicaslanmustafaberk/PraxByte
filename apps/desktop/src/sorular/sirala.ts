/**
 * Satır sıralama soruları (0.9.5). Satırlar veride doğru sırayla durur, ekranda karışık gelir. Aynı sonucu veren
 * başka sıralar `baska` alanındadır; bütün dizilişler tools/egitim/sirala-dogrula.mjs ile gerçekten çalıştırılır.
 */
import type { Zorluk } from "../lessons/dizin.ts";
import { C_SIRA, CPP_EK, ELEKTRONIK_SIRA, PYTHON_SIRA } from "./sirala-2.ts";
import { GIT_SIRA, WEB_SIRA } from "./sirala-3.ts";
import { karistir, type SoruDili } from "./tip.ts";

export interface SiralaSorusu {
  id: string;
  ders: string;
  zorluk: Zorluk;
  amac: string;
  /** Yeri değişmeyen ilk ve son satırlar. */
  bas: string[];
  son: string[];
  /** Sıralanacak satırlar, doğru sırayla. */
  satirlar: string[];
  /** Aynı sonucu veren öteki sıralar; her hane `satirlar` içindeki yerdir. */
  baska: string[];
  sonuc: string;
  aciklama: string;
}

export type SiralaVerisi = Parameters<ReturnType<typeof sirala>>;

const satir = (s: string) => s.replace(/^\n|\n[ \t]*$/g, "").split("\n");
const sirala =
  (dil: SoruDili) =>
  (
    ad: string,
    ders: string,
    zorluk: Zorluk,
    amac: string,
    satirlar: string,
    sonuc: string,
    aciklama: string,
    ek: { bas?: string; son?: string; baska?: string } = {},
  ): SiralaSorusu => ({
    id: `${dil}.sirala.${ad}`,
    ders: `${dil}.${ders}`,
    zorluk,
    amac,
    bas: ek.bas ? satir(ek.bas) : [],
    son: ek.son ? satir(ek.son) : [],
    satirlar: satir(satirlar),
    baska: ek.baska?.split(" ") ?? [],
    sonuc,
    aciklama,
  });

/** Verilen dizilişte (satır yerleri) programın tamamı. */
export const dizilisKodu = (q: SiralaSorusu, d: readonly number[]) => [
  ...q.bas,
  ...d.map((i) => q.satirlar[i] ?? ""),
  ...q.son,
];

const dogrular = (q: SiralaSorusu) => [
  q.satirlar.map((_, i) => i).join(""),
  ...q.baska,
];
export const siraDogru = (q: SiralaSorusu, d: readonly number[]) =>
  dogrular(q).includes(d.join(""));

/** Baştan kaç satırın yerinde olduğu; en yakın doğru sıraya göre. */
export function yerindeSatir(q: SiralaSorusu, d: readonly number[]): number {
  const s = d.join("");
  return Math.max(
    ...dogrular(q).map((x) => {
      let n = 0;
      while (n < s.length && s[n] === x[n]) n++;
      return n;
    }),
  );
}

/** Ekrana ilk gelen karışık sıra; doğru sıralardan biri olamaz. */
export function karisikSira(q: SiralaSorusu): number[] {
  const l = q.satirlar.map((_, i) => i);
  for (let n = 0; n < 50; n++) {
    const d = karistir(l, `${q.id}.${n}`);
    if (!siraDogru(q, d)) return d;
  }
  return l.reverse();
}

const js = sirala("javascript");
const asm = sirala("asm8086");
const sql = sirala("tsql");
const cpp = sirala("cpp");

const coz = (dil: SoruDili, l: SiralaVerisi[]) =>
  l.map((x) => sirala(dil)(...x));

export const SIRALAMALAR: Record<SoruDili, SiralaSorusu[]> = {
  javascript: [
    js(
      "harf-say",
      "j06-nesneler",
      "Orta",
      "Metinde a harfinin kaç kez geçtiğini bir nesneyle say ve yaz.",
      `
const sayac = {};
for (const h of 'abca') {
  sayac[h] = (sayac[h] || 0) + 1;
}
console.log(sayac.a);`,
      "2",
      "Boş nesne döngüden önce bir kez kurulur. Her harf kendi alanını bir artırır; yazma satırı döngü bittikten sonra gelir.",
    ),
    js(
      "yer-degistir",
      "j01-let-const-var",
      "Kolay",
      "İki değişkenin değerlerini yer değiştir ve yaz.",
      `
const gecici = a;
a = b;
b = gecici;
console.log(a, b);`,
      "9 4",
      "a'nın eski değeri önce saklanır. Saklanmadan a = b yazılsaydı 4 kaybolur, iki değişken de 9 olurdu.",
      { bas: "let a = 4;\nlet b = 9;" },
    ),
    js(
      "dongu-toplami",
      "j03-for",
      "Kolay",
      "1'den 4'e kadar olan sayıları topla, sonucu bir kez yaz.",
      `
let toplam = 0;
for (let i = 1; i <= 4; i++) {
  toplam += i;
}
console.log(toplam);`,
      "10",
      "Toplam döngüden önce bir kez sıfırlanır. Yazma satırı döngünün dışında olduğu için sonuç yalnız bir kez görünür.",
    ),
    js(
      "erken-donus",
      "j04-fonksiyonlar",
      "Orta",
      "100 ve üzerindeki fiyata yüzde 10 indirim uygula; 200 için sonucu yaz.",
      `
function indirimli(fiyat) {
  if (fiyat < 100) return fiyat;
  return fiyat * 0.9;
}
console.log(indirimli(50), indirimli(200));`,
      "50 180",
      "return fonksiyonu bitirir. Koşullu dönüş önce gelir; öbür return öne alınsaydı 50 için de indirim yapılırdı.",
      { baska: "40123" },
    ),
    js(
      "bozuk-json",
      "j07-json",
      "Orta",
      "Her veri için: okunabiliyorsa 'okundu', okunamıyorsa yalnız 'veri bozuk' yaz.",
      `
try {
  JSON.parse(v);
  console.log('okundu');
} catch {
  console.log('veri bozuk');
}`,
      "okundu\nveri bozuk\nokundu",
      "JSON.parse hata verince try bölümünün kalan satırları atlanır ve catch çalışır. Yazma satırı önce olsaydı 'okundu' da görünürdü.",
      { bas: "for (const v of ['5', '{ad: ', '7']) {", son: "}" },
    ),
    js(
      "once-ekran",
      "j09-async-await",
      "Zor",
      "Önce 'bekleniyor', veri gelince 'hazır' yaz.",
      `
async function yukle() {
  const veri = await Promise.resolve('hazır');
  console.log(veri);
}
yukle();`,
      "bekleniyor\nhazır",
      "await, fonksiyonun kalanını sıraya koyar; çağıran kod beklemeden sürer. Bu yüzden 'bekleniyor' önce yazılır. Fonksiyon bildirimi yukarı taşındığı için çağrı ondan önce de durabilir.",
      { baska: "40123", son: "console.log('bekleniyor');" },
    ),
    js(
      "metin-kur",
      "j07-metin-islemleri",
      "Orta",
      "Ad ve soyadın baş harflerini büyük yaz.",
      `
const parcalar = ad.split(' ');
const harfler = parcalar.map((p) => p[0]);
const kisa = harfler.join('');
console.log(kisa.toUpperCase());`,
      "EK",
      "Her satır bir öncekinin sonucunu kullanır: metin parçalara bölünür, ilk harfler alınır, birleştirilir ve büyütülür.",
      { bas: "const ad = 'ece kaya';" },
    ),
    js(
      "sayac-kapanis",
      "j04-closure",
      "Orta",
      "Her sayaç kendi n'sini tutsun: a iki kez, b bir kez artırılınca 2 ve 1 yazılsın.",
      `
function sayacKur() {
  let n = 0;
  return () => ++n;
}`,
      "2 1",
      "n fonksiyonun içinde durduğu için her çağrı yeni bir n kurar. Dışarıda olsaydı iki sayaç aynı n'yi artırırdı.",
      {
        son: "const a = sayacKur();\nconst b = sayacKur();\na();\nconsole.log(a(), b());",
      },
    ),
    js(
      "while-bolme",
      "j03-while",
      "Orta",
      "Sayıyı 1'e inene kadar ikiye böl; kaç adım sürdüğünü yaz.",
      `
let adim = 0;
while (n > 1) {
  n /= 2;
  adim++;
}`,
      "4",
      "Sayaç döngüden önce kurulur, koşul her turda yeniden denetlenir. Bölme ile sayma kendi arasında yer değiştirebilir.",
      { bas: "let n = 16;", son: "console.log(adim);", baska: "01324" },
    ),
    js(
      "nesne-kopyasi",
      "j06-yayma-ve-toplama",
      "Orta",
      "Asıl nesneyi bozmadan adedi 5 olan bir kopya oluştur.",
      `
const urun = { ad: 'kalem', adet: 1 };
const yeni = { ...urun };
yeni.adet = 5;
console.log(urun.adet, yeni.adet);`,
      "1 5",
      "Kopya, değişiklikten önce alınır. Üç nokta yeni bir nesne kurduğu için asıl nesnenin adedi 1 kalır.",
    ),
  ],
  asm8086: [
    asm(
      "dizi-topla",
      "a11-dizi-erisimi",
      "Orta",
      "Üç sözcüklük dizinin toplamını AX'te bul.",
      `
don:    add ax, [bx]
        add bx, 2
        loop don
        hlt`,
      "AX = 20, CX = 0",
      "Önce BX'in gösterdiği eleman eklenir, sonra BX bir sözcük ilerler. LOOP sayaç bitene kadar başa döner.",
      {
        bas: "        mov ax, 0\n        mov bx, sayi\n        mov cx, 3",
        son: "sayi:   dw 5, 6, 9",
      },
    ),
    asm(
      "yiginla-degistir",
      "a14-yigin",
      "Kolay",
      "AX ile BX'in değerlerini yığın kullanarak yer değiştir.",
      `
        push ax
        push bx
        pop ax
        pop bx`,
      "AX = 2, BX = 1",
      "Yığından son konan önce çıkar. BX en son konduğu için ilk POP onun değerini AX'e verir.",
      {
        baska: "1032",
        bas: "        mov ax, 1\n        mov bx, 2",
        son: "        hlt",
      },
    ),
    asm(
      "loop-toplami",
      "a09-loop",
      "Orta",
      "4 + 3 + 2 + 1 toplamını AX'te bul.",
      `
        mov cx, 4
don:    add ax, cx
        loop don
        hlt`,
      "AX = 10, CX = 0",
      "Sayaç döngüden önce bir kez yüklenir. LOOP, CX'i bir azaltır ve 0 olana kadar etikete döner.",
      { bas: "        mov ax, 0" },
    ),
    asm(
      "bolme-hazirligi",
      "a13-bolme",
      "Orta",
      "17'yi 5'e böl; bölüm AX'te, kalan DX'te olsun.",
      `
        mov ax, 17
        mov dx, 0
        mov bx, 5
        div bx`,
      "AX = 3, DX = 2",
      "16 bit bölende bölünen DX:AX çiftidir. DX, DIV'den önce sıfırlanmazsa bölünen başka bir sayı olur. İlk üç satırın kendi arasındaki sırası önemli değildir.",
      {
        baska: "0213 1023 1203 2013 2103",
        bas: "        mov dx, 3",
        son: "        hlt",
      },
    ),
    asm(
      "yordam-yeri",
      "a14-call-ret",
      "Orta",
      "3'ü yordamla iki katına çıkar, dönünce 1 ekle ve dur.",
      `
        mov ax, 3
        call ikikat
        add ax, 1
        hlt`,
      "AX = 7, SP = 1000h",
      "Ekleme, CALL dönünce yapılır. HLT yordamdan önce durur; yoksa program dönüşten sonra yordamın içine düşer ve RET yığında olmayan bir adrese gider.",
      {
        bas: "        mov sp, 1000h",
        son: "ikikat: add ax, ax\n        ret",
      },
    ),
    asm(
      "carp-ekle",
      "a13-carpma",
      "Kolay",
      "6 × 7 + 1 sonucunu AX'te bul.",
      `
        mov al, 6
        mov bl, 7
        mul bl
        add ax, 1`,
      "AX = 43",
      "MUL BL, AL ile BL'yi çarpıp sonucu AX'e yazar. Ekleme çarpmadan sonra olmalıdır; değerlerin yüklenme sırası önemli değildir.",
      { baska: "1023", son: "        hlt" },
    ),
    asm(
      "geri-sayim",
      "a08-karar-kaliplari",
      "Orta",
      "AX'i 5'ten 0'a indir; kaç adım sürdüğünü BX'te say.",
      `
        mov bx, 0
tekrar: inc bx
        dec ax
        jnz tekrar
        hlt`,
      "AX = 0, BX = 5",
      "JNZ kendisinden önceki komutun bayrağına bakar. DEC hemen önce gelmezse atlama kararı AX'e göre verilmez.",
      { bas: "        mov ax, 5\n        mov bx, 9" },
    ),
    asm(
      "iki-kat-kaydir",
      "a12-kaydirma",
      "Kolay",
      "5'i kaydırarak 4 ile çarp, sonra 3 ekle.",
      `
        mov ax, 5
        shl ax, 1
        add ax, ax
        add ax, 3`,
      "AX = 23",
      "Her sola kaydırma sayıyı iki katına çıkarır; kendisiyle toplamak da aynı işi yapar. 3, çarpmadan sonra eklenmelidir.",
      { son: "        hlt", baska: "0213" },
    ),
  ],
  tsql: [
    sql(
      "eslesmeyen",
      "t06-left-join",
      "Orta",
      "Öğretim görevlisi atanmamış dersi bul.",
      `
SELECT d.Ad
FROM Ders AS d
LEFT JOIN OgretimGorevlisi AS g
ON g.GorevliId = d.GorevliId
WHERE g.GorevliId IS NULL;`,
      "Sanat Tarihi",
      "LEFT JOIN eşi olmayan dersi de tutar ve görevli sütunlarını NULL yapar. WHERE en sonda bu satırları seçer.",
    ),
    sql(
      "temel-sira",
      "t03-order-by",
      "Kolay",
      "Fiyatı 25'ten küçük ürünlerin adlarını, ucuzdan pahalıya listele.",
      `
SELECT Ad
FROM Urun
WHERE Fiyat < 25
ORDER BY Fiyat;`,
      "Maden suyu | Ayran | Makarna",
      "Yazım sırası SELECT, FROM, WHERE, ORDER BY biçimindedir. SQL Server önce tabloyu okur ve süzer; sıralama en sonda yapılır.",
    ),
    sql(
      "grup-suzgeci",
      "t05-having",
      "Orta",
      "Birden çok siparişi olan müşterileri ve sipariş sayılarını listele.",
      `
SELECT MusteriId, COUNT(*) AS Adet
FROM Siparis
GROUP BY MusteriId
HAVING COUNT(*) > 1
ORDER BY MusteriId;`,
      "1, 2",
      "HAVING grupları süzer, bu yüzden GROUP BY'dan sonra yazılır. WHERE olsaydı grup kurulmadan önce, satırlara uygulanırdı.",
    ),
    sql(
      "birlestirme",
      "t06-inner-join",
      "Orta",
      "3 numaralı kategorideki ürünlerin adlarını sırala.",
      `
SELECT u.Ad
FROM Kategori AS k
JOIN Urun AS u
  ON u.KategoriId = k.KategoriId
WHERE k.KategoriId = 3
ORDER BY u.Ad;`,
      "Sıvı sabun | Çamaşır suyu",
      "JOIN, FROM bölümünün parçasıdır; ON koşulu hemen arkasından gelir. Satırlar birleştikten sonra WHERE süzer.",
    ),
    sql(
      "case-sirasi",
      "t04-coalesce-ve-case",
      "Zor",
      "Stoku 0 olana 'yok', 20'den az olana 'az', kalanına 'var' yaz.",
      `
  WHEN Stok = 0 THEN N'yok'
  WHEN Stok < 20 THEN N'az'
  ELSE N'var'
END AS Durum
FROM Urun
ORDER BY UrunId;`,
      "1, var | 2, yok | 3, var | 4, var | 5, az | 6, yok | 7, az | 8, var",
      "CASE ilk doğru koşulda durur. 0 aynı zamanda 20'den küçüktür; dar koşul önce yazılmazsa 'yok' hiç görünmez.",
      { bas: "SELECT UrunId, CASE" },
    ),
    sql(
      "cte-kur",
      "t07-with-ile-cte",
      "Zor",
      "Stoku olan ürünleri adlandırılmış bir sorguda topla, sonra say.",
      `
WITH Eldeki AS (
  SELECT UrunId
  FROM Urun
  WHERE Stok > 0
)
SELECT COUNT(*) FROM Eldeki;`,
      "6",
      "WITH geçici sorguya bir ad verir. Asıl SELECT, parantez kapandıktan sonra o adı bir tablo gibi kullanır.",
    ),
    sql(
      "gruptan-once-suz",
      "t05-group-by",
      "Orta",
      "Stoku olan ürünleri kategoriye göre say; kategorisizleri dışarıda bırak.",
      `
SELECT KategoriId, COUNT(*) AS Adet
FROM Urun
WHERE Stok > 0 AND KategoriId IS NOT NULL
GROUP BY KategoriId
ORDER BY KategoriId;`,
      "1, 2 | 2, 2 | 3, 1",
      "WHERE satırları gruplanmadan önce süzer, bu yüzden GROUP BY'dan önce yazılır. Koşula uymayan satır hiçbir gruba girmez.",
    ),
    sql(
      "alt-sorgu",
      "t07-alt-sorgular",
      "Zor",
      "Ortalama fiyattan pahalı ürünlerin adlarını listele.",
      `
SELECT Ad
FROM Urun
WHERE Fiyat > (
  SELECT AVG(Fiyat) FROM Urun
)
ORDER BY UrunId;`,
      "Pirinç | Sıvı sabun | Çamaşır suyu",
      "Parantezdeki sorgu tek bir değer verir ve dıştaki koşulda kullanılır. Sıralama, dış sorgunun en sonunda durur.",
    ),
  ],
  cpp: [
    ...coz("cpp", CPP_EK),
    cpp(
      "ciftleri-say",
      "c06-diziler",
      "Orta",
      "Dizideki çift sayıların adedini bul ve bir kez yaz.",
      `
int adet = 0;
for (int i = 0; i < 4; i++) {
    if (d[i] % 2 == 0)
        adet++;
}
std::cout << adet;`,
      "2",
      "Sayaç döngüden önce sıfırlanır. if yalnız hemen altındaki satırı yönetir; bu yüzden artırma onun ardından gelir.",
      { bas: "int d[4]{3, 8, 5, 6};" },
    ),
    cpp(
      "yer-degistir",
      "c02-degiskenler",
      "Kolay",
      "İki değişkenin değerlerini yer değiştir ve yaz.",
      `
int gecici = a;
a = b;
b = gecici;
std::cout << a << ' ' << b;`,
      "9 4",
      "a'nın eski değeri önce saklanır. Saklanmadan a = b yazılsaydı 4 kaybolur, iki değişken de 9 olurdu.",
      { bas: "int a = 4;\nint b = 9;" },
    ),
    cpp(
      "dongu-toplami",
      "c05-for-dongusu",
      "Kolay",
      "1'den 4'e kadar olan sayıları topla, sonucu bir kez yaz.",
      `
int toplam = 0;
for (int i = 1; i <= 4; ++i) {
    toplam += i;
}
std::cout << toplam;`,
      "10",
      "Toplam döngüden önce bir kez sıfırlanır. Yazma satırı döngünün dışında olduğu için sonuç yalnız bir kez görünür.",
    ),
    cpp(
      "basamak-ayir",
      "c05-while-dowhile",
      "Orta",
      "Sayının basamaklarını sondan başa doğru yaz.",
      `
while (sayi > 0) {
    std::cout << sayi % 10;
    sayi /= 10;
}`,
      "274",
      "Son basamak önce yazılır, sonra sayı 10'a bölünerek kısaltılır. Bölme önce yapılsaydı son basamak hiç görünmezdi.",
      { bas: "int sayi = 472;" },
    ),
    cpp(
      "en-buyuk",
      "c06-diziler",
      "Orta",
      "Dizideki en büyük değeri bul ve yaz.",
      `
int enBuyuk = d[0];
for (int x : d) {
    if (x > enBuyuk) enBuyuk = x;
}
std::cout << enBuyuk;`,
      "-2",
      "Arama dizinin ilk öğesiyle başlar. 0 ile başlasaydı, bütün değerler eksi olduğu için sonuç yanlış çıkardı.",
      { bas: "int d[] = {-7, -2, -9};" },
    ),
    cpp(
      "pointer-yaz",
      "c09-pointer-mantigi",
      "Orta",
      "Değişkeni pointer üzerinden değiştir ve yaz.",
      `
int adet = 5;
int* p = &adet;
*p = 8;
std::cout << adet;`,
      "8",
      "Pointer önce bir adres almalıdır. *p = 8, p'nin gösterdiği değişkeni, yani adet'i değiştirir.",
    ),
    cpp(
      "varsayilan-dal",
      "c05-break-continue",
      "Zor",
      "6. gün için yalnız 'sonu', öteki günler için 'içi' yaz.",
      `
case 6:
    std::cout << "sonu ";
    break;
default:
    std::cout << "içi ";`,
      "içi sonu içi",
      "break, switch'ten çıkarır. Yazmadan önce gelirse 6. gün için bir şey yazılmaz; hiç olmazsa program default bölümüne de düşer.",
      {
        baska: "34201",
        bas: "for (int gun = 5; gun <= 7; ++gun) {\nswitch (gun) {",
        son: "}\n}",
      },
    ),
    cpp(
      "vektor-doldur",
      "c16-vector",
      "Orta",
      "Listeye iki sayı ekle, sonuncuyu ilk öğeye topla; öğe sayısını ve ilk öğeyi yaz.",
      `
std::vector<int> v;
v.push_back(4);
v.push_back(8);
v[0] += v.back();
std::cout << v.size() << ' ' << v[0];`,
      "2 12",
      "Boş listede v[0] ve back() kullanmak tanımsız davranıştır; öğeler önce eklenir. İki sayının ekleniş sırası toplamı değiştirmez.",
      { baska: "02134" },
    ),
    cpp(
      "do-while-sayac",
      "c05-while-dowhile",
      "Orta",
      "1'den 3'e kadar say; döngü bitince n'nin son değerini de yaz.",
      `
do {
    std::cout << n << ' ';
} while (++n < 4);
std::cout << n;`,
      "1 2 3 4",
      "do-while gövdeyi çalıştırır, koşula sonra bakar. 3 yazıldıktan sonra n 4 olur, koşul yanlış çıkar ve döngü biter.",
      { bas: "int n = 1;" },
    ),
  ],
  web: coz("web", WEB_SIRA),
  git: coz("git", GIT_SIRA),
  python: coz("python", PYTHON_SIRA),
  c: coz("c", C_SIRA),
  elektronik: coz("elektronik", ELEKTRONIK_SIRA),
  donanim: [],
};
