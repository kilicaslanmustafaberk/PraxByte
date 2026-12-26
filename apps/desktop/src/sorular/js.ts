/**
 * JavaScript soru bankası (0.9.5). Bütün seçenekler hem uygulamanın motorunda hem Node.js'te çalıştırılarak
 * denetlenir (tools/egitim/js-dogrula.mjs --ders soru).
 */

import { HATALAR_2, TAHMINLER_2 } from "./js-2.ts";
import { HATALAR_3, TAHMINLER_3 } from "./js-3.ts";
import { TAHMINLER_4 } from "./js-4.ts";
import { TAHMINLER_5 } from "./js-5.ts";
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("javascript");
const t = tahminKur("javascript", "Konsola ne yazılır?");

export const HATALAR: HataSorusu[] = [
  h(
    "tirnak-kapanmadi",
    "j00-ilk-program",
    "Kolay",
    "derleme",
    "Konsola Merhaba yaz.",
    `
const ad = 'Ada';
console.log('Merhaba);`,
    2,
    "Merhaba",
    [
      "console.log('Merhaba');",
      "console.log(Merhaba);",
      "console.log(\"Merhaba');",
    ],
    [
      "Metnin kapanış tırnağı eksik; satırın kalanı metin sayılıyor.",
      "console.log yalnız sayı yazabilir.",
      "Merhaba önce değişken olarak tanımlanmalıdır.",
    ],
    "Metin hangi tırnakla açıldıysa onunla kapanır. Tırnaksız Merhaba ise bir değişken adıdır; tanımlı olmadığı için ReferenceError verir.",
  ),
  h(
    "sablon-tirnagi",
    "j00-konsol",
    "Kolay",
    "mantik",
    "Konsola “3 ürün” yaz.",
    `
const adet = 3;
console.log('\${adet} ürün');`,
    2,
    "3 ürün",
    [
      "console.log(`${adet} ürün`);",
      'console.log("${adet} ürün");',
      "console.log(`adet ürün`);",
    ],
    [
      "Araya değer yerleştirme yalnız ters tırnaklı metinde çalışır.",
      "adet const olduğu için metne yazılamaz.",
      "Dolar işareti değişken adının bir parçası olmalıdır.",
    ],
    "Tek ve çift tırnak içinde ${adet} olduğu gibi yazılır. Şablon metin için ters tırnak kullanılır.",
  ),
  h(
    "sabite-atama",
    "j01-let-const-var",
    "Kolay",
    "calisma",
    "Puanı 10 artırıp yaz.",
    `
const puan = 50;
puan = puan + 10;
console.log(puan);`,
    1,
    "60",
    ["let puan = 50;", "const puan = 60;", "puan = const 50;"],
    [
      "const ile tanımlanan ada yeniden değer verilemez.",
      "Bir değişken kendi değerinden hesaplanamaz.",
      "console.log yalnız const değerleri yazabilir.",
    ],
    "Değeri değişecek ad let ile tanımlanır. const satırına 60 yazmak hatayı gidermez, çünkü ikinci satır yine atama yapar.",
  ),
  h(
    "typeof-null",
    "j01-veri-turleri",
    "Orta",
    "mantik",
    "Değer null ise “boş” yaz.",
    `
const secim = null;
const bos = typeof secim === 'null';
console.log(bos ? 'boş' : 'dolu');`,
    2,
    "boş",
    [
      "const bos = secim === null;",
      "const bos = typeof secim === 'undefined';",
      "const bos = secim === undefined;",
    ],
    [
      "typeof null 'object' verir; 'null' hiçbir zaman dönmez.",
      "null değeri const ile saklanamaz.",
      "typeof yalnız sayılarda çalışır.",
    ],
    "typeof null sonucunun 'object' olması dilin eski bir hatasıdır ve uyumluluk için korunur. null doğrudan === ile karşılaştırılır.",
  ),
  h(
    "form-metni-toplama",
    "j01-tur-donusumleri",
    "Kolay",
    "mantik",
    "Formdan gelen iki sayıyı topla.",
    `
const a = '12';
const b = '5';
console.log(a + b);`,
    3,
    "17",
    [
      "console.log(Number(a) + Number(b));",
      "console.log(Number(a + b));",
      "console.log(String(a) + b);",
    ],
    [
      "İki değer de metin; + onları birleştiriyor.",
      "Toplama için parantez yasaktır.",
      "const değerler toplanamaz.",
    ],
    "Form alanları her zaman metin verir. Çevirme toplamadan önce yapılmalıdır; Number(a + b) önce “125” metnini oluşturur.",
  ),
  h(
    "kdv-onceligi",
    "j02-operatorler",
    "Kolay",
    "mantik",
    "İki ürünün toplamına %20 ekle.",
    `
const kalem = 40;
const defter = 60;
console.log(kalem + defter * 1.2);`,
    3,
    "120",
    [
      "console.log((kalem + defter) * 1.2);",
      "console.log(kalem * 1.2 + defter);",
      "console.log(kalem + (defter * 1.2));",
    ],
    [
      "Çarpma önce yapılır; vergi yalnız deftere ekleniyor.",
      "1.2 virgülle yazılmalıdır.",
      "Toplama en çok iki sabitle yapılır.",
    ],
    "Çarpma toplamadan önceliklidir. Vergi toplamın tamamına uygulanacaksa toplam parantez içine alınır.",
  ),
  h(
    "kosulda-atama",
    "j02-esitlik",
    "Kolay",
    "mantik",
    "Kod 5 değilse “farklı” yaz.",
    `
let kod = 3;
if (kod = 5) console.log('aynı');
else console.log('farklı');`,
    2,
    "farklı",
    [
      "if (kod === 5) console.log('aynı');",
      "if (kod !== 5) console.log('aynı');",
      "if (5) console.log('aynı');",
    ],
    [
      "Tek = karşılaştırmaz; kod'a 5 atar ve 5 doğru sayılır.",
      "if içinde sayı kullanılamaz.",
      "else satırı if ile aynı satırda olmalıdır.",
    ],
    "= atama, === karşılaştırmadır. Atamanın sonucu atanan değerdir; 0 dışındaki sayılar koşulda doğru sayılır.",
  ),
  h(
    "varsayilan-sifir",
    "j02-mantiksal",
    "Orta",
    "mantik",
    "Verilen indirim 0 ise 0 kullan; hiç verilmediyse 10 kullan.",
    `
const indirim = 0;
console.log(indirim || 10);`,
    2,
    "0",
    [
      "console.log(indirim ?? 10);",
      "console.log(indirim && 10 || 10);",
      "console.log(10 || indirim);",
    ],
    [
      "|| 0'ı da yanlış sayıp varsayılana geçiyor.",
      "0 sayısı const ile saklanamaz.",
      "Varsayılan değer her zaman solda yazılmalıdır.",
    ],
    "?? yalnız null ve undefined için sağdaki değere geçer. 0 ve boş metin geçerli bir seçimse || yerine ?? kullanılır.",
  ),
  h(
    "zincir-karsilastirma",
    "j03-if-else",
    "Orta",
    "mantik",
    "Yaş 18 ile 65 arasındaysa “uygun” yaz.",
    `
const yas = 80;
if (18 <= yas <= 65) console.log('uygun');
else console.log('uygun değil');`,
    2,
    "uygun değil",
    [
      "if (18 <= yas && yas <= 65) console.log('uygun');",
      "if (18 <= yas || yas <= 65) console.log('uygun');",
      "if ((18 <= yas) <= 65) console.log('uygun');",
    ],
    [
      "İlk karşılaştırma true verir; true da 65'ten küçük sayılır.",
      "80 sayısı if içinde kullanılamaz.",
      "Karşılaştırmada büyük sayı solda olmalıdır.",
    ],
    "Karşılaştırmalar zincirlenmez: true sayıya çevrilince 1 olur ve 1 <= 65 doğrudur. İki koşul && ile bağlanır.",
  ),
  h(
    "break-unutuldu",
    "j03-switch",
    "Kolay",
    "mantik",
    "“a” seçilince yalnız Ekle yaz.",
    `
const secim = 'a';
let is = '';
switch (secim) {
  case 'a': is = 'Ekle';
  case 's': is = 'Sil'; break;
}
console.log(is);`,
    4,
    "Ekle",
    [
      "case 'a': is = 'Ekle'; break;",
      "case 'a': is === 'Ekle'; break;",
      "case 'a': is = 'Ekle'; continue;",
    ],
    [
      "break yok; çalışma sonraki duruma geçip değeri değiştiriyor.",
      "switch metinlerle çalışmaz.",
      "is değişkeni switch içinde değiştirilemez.",
    ],
    "Eşleşen durumdan sonra break görülene kadar bütün satırlar çalışır. continue ise yalnız döngüde kullanılabilir.",
  ),
  h(
    "for-in-toplam",
    "j03-for",
    "Orta",
    "mantik",
    "Listedeki sayıları topla.",
    `
const l = [10, 20, 30];
let toplam = 0;
for (const n in l) toplam += Number(n);
console.log(toplam);`,
    3,
    "60",
    [
      "for (const n of l) toplam += Number(n);",
      "for (const n in l) toplam += n;",
      "for (const n of l) toplam = Number(n);",
    ],
    [
      "for...in değerleri değil sıraları (0, 1, 2) verir.",
      "Dizi const olduğu için gezilemez.",
      "+= döngü içinde kullanılamaz.",
    ],
    "for...of değerleri, for...in anahtarları gezer. Dizilerde for...of ya da sayaçlı for kullanılır.",
  ),
  h(
    "artmayan-sayac",
    "j03-while",
    "Kolay",
    "mantik",
    "10'dan başlayıp ikişer azalarak 4'ten büyük kaç sayı olduğunu say.",
    `
let n = 10;
let adet = 0;
while (n > 4) {
  adet++; n - 2;
  if (adet > 50) break;
}
console.log(adet);`,
    4,
    "3",
    ["adet++; n -= 2;", "adet++; n = 2 - n;", "adet++; n += 2;"],
    [
      "n - 2 hesaplanıyor ama n'ye yazılmıyor; koşul hep doğru kalıyor.",
      "while içinde iki deyim aynı satırda olamaz.",
      "Çıkarma için Math.sub gerekir.",
    ],
    "Bir hesabın sonucu atanmazsa kaybolur. 10, 8 ve 6 sayılır; n 4 olunca koşul yanlış olur.",
  ),
  h(
    "return-yok",
    "j04-fonksiyonlar",
    "Kolay",
    "mantik",
    "Alanı hesaplayıp yaz.",
    `
function alan(a, b) {
  a * b;
}
console.log(alan(3, 4));`,
    2,
    "12",
    ["return a * b;", "alan = a * b;", "console.log(a * b);"],
    [
      "Fonksiyon sonucu geri vermiyor; çağrı undefined oluyor.",
      "Çarpma için parantez zorunludur.",
      "Parametreler let ile tanımlanmalıdır.",
    ],
    "return yazılmayan fonksiyon undefined döndürür. İçeride console.log kullanmak 12 yazar ama ardından undefined de yazılır; sonuç başka hesapta kullanılamaz.",
  ),
  h(
    "ok-suslu-parantez",
    "j04-ok-fonksiyonlari",
    "Orta",
    "mantik",
    "4 sayısının iki katını yaz.",
    `
const iki = (n) => { n * 2 };
console.log(iki(4));`,
    1,
    "8",
    [
      "const iki = (n) => n * 2;",
      "const iki = (n) => { n *= 2 };",
      "const iki = (n) => ({ n });",
    ],
    [
      "Süslü parantezli gövdede return yazılmadığı için sonuç undefined.",
      "Fonksiyon adı sayı olamaz.",
      "Ok fonksiyonu tek parametre alamaz.",
    ],
    "Süslü parantez yazılırsa gövde deyimlerden oluşur ve return gerekir. Kısa yazımda ifadenin değeri kendiliğinden döner.",
  ),
  h(
    "blok-disi",
    "j04-kapsam",
    "Kolay",
    "calisma",
    "Üyeye indirimli fiyatı yaz.",
    `
const uye = true;
let fiyat = 100;
if (uye) { let yeni = fiyat * 0.9; }
console.log(yeni);`,
    4,
    "90",
    [
      "console.log(uye ? fiyat * 0.9 : fiyat);",
      "console.log(fiyat);",
      "console.log(let yeni);",
    ],
    [
      "yeni yalnız if bloğunun içinde yaşar; dışarıda tanımlı değildir.",
      "let sayılarla kullanılamaz.",
      "if bloğu hiç çalışmaz.",
    ],
    "let ve const tanımlandıkları blokta geçerlidir. Değer dışarıda gerekliyse ad dışarıda tanımlanır ya da ifade doğrudan yazılır.",
  ),
  h(
    "erken-kullanim",
    "j04-hoisting",
    "Orta",
    "calisma",
    "Kareyi hesaplayıp yaz.",
    `
console.log(kare(5));
const kare = (n) => n * n;`,
    2,
    "25",
    [
      "function kare(n) { return n * n; }",
      "let kare = (n) => n * n;",
      "var kare = (n) => n * n;",
    ],
    [
      "const satırına gelmeden ad kullanılamaz.",
      "Ok fonksiyonu sayı döndüremez.",
      "console.log dosyanın ilk satırında çalışmaz.",
    ],
    "function bildirimi bütünüyle öne alınır; const, let ve var ile yazılan fonksiyonun değeri ancak kendi satırında oluşur.",
  ),
  h(
    "hemen-cagrilan",
    "j04-callback",
    "Orta",
    "calisma",
    "Her ad için selam yaz.",
    `
const selam = (ad) => console.log('Selam ' + ad);
['Ada'].forEach(selam('Ada'));`,
    2,
    "Selam Ada",
    [
      "['Ada'].forEach((ad) => selam(ad));",
      "['Ada'].forEach('selam');",
      "['Ada'].forEach(selam());",
    ],
    [
      "Fonksiyonun kendisi değil, çağrısının sonucu (undefined) veriliyor.",
      "forEach tek öğeli dizide çalışmaz.",
      "Ok fonksiyonu başka fonksiyona verilemez.",
    ],
    "Parantez fonksiyonu hemen çalıştırır. Callback olarak fonksiyonun adı ya da yeni bir fonksiyon verilir.",
  ),
  h(
    "ortak-sayac",
    "j04-closure",
    "Zor",
    "mantik",
    "İki sayaç birbirinden bağımsız olsun; b ilk çağrıda 1 vermeli.",
    `
let n = 0;
const sayac = () => () => ++n;
const a = sayac();
const b = sayac();
a();
console.log(b());`,
    2,
    "1",
    [
      "const sayac = () => { let n = 0; return () => ++n; };",
      "const sayac = () => () => (n += 2);",
      "const sayac = () => { n = 0; return () => ++n; };",
    ],
    [
      "n dışarıda tek kopya; iki sayaç da onu artırıyor.",
      "İç içe ok fonksiyonu yazılamaz.",
      "++n yerine n + 1 yazılmalıdır.",
    ],
    "Her çağrıda yeni bir n oluşması için değişken dış fonksiyonun içinde tanımlanır. n = 0 yazmak yine ortak değişkeni sıfırlar.",
  ),
  h(
    "son-eleman",
    "j05-diziler",
    "Kolay",
    "mantik",
    "Son öğeyi yaz.",
    `
const l = ['a', 'b', 'c'];
console.log(l[l.length]);`,
    2,
    "c",
    [
      "console.log(l[l.length - 1]);",
      "console.log(l[-1]);",
      "console.log(l[l.length + 1]);",
    ],
    [
      "Sıralar 0'dan başlar; son sıra uzunluktan bir eksiktir.",
      "length yalnız metinlerde vardır.",
      "Dizi const olduğu için okunamaz.",
    ],
    "Olmayan sıra hata vermez, undefined verir. l[-1] de çalışmaz; sondan saymak için l.at(-1) kullanılır.",
  ),
  h(
    "splice-slice",
    "j05-dizi-metotlari",
    "Orta",
    "mantik",
    "İlk iki öğeyi al, asıl diziyi değiştirme.",
    `
const l = [1, 2, 3, 4];
const ilk = l.splice(0, 2);
console.log(ilk.length, l.length);`,
    2,
    "2 4",
    [
      "const ilk = l.slice(0, 2);",
      "const ilk = l.slice(2);  l.pop();",
      "const ilk = l.splice(2, 0);",
    ],
    [
      "splice öğeleri asıl diziden çıkarır.",
      "Dizi const olduğu için kopyalanamaz.",
      "length diziyi değiştirir.",
    ],
    "slice kopya verir, splice asıl diziyi keser. Adları benzer; hangisinin değiştirdiğini belgeden denetle.",
  ),
  h(
    "reduce-baslangic",
    "j05-map-filter-reduce",
    "Orta",
    "calisma",
    "Boş sepetin toplamı 0 olsun.",
    `
const sepet = [];
const toplam = sepet.reduce((t, n) => t + n);
console.log(toplam);`,
    2,
    "0",
    [
      "const toplam = sepet.reduce((t, n) => t + n, 0);",
      "const toplam = sepet.map((n) => n + 0);",
      "const toplam = sepet.reduce(0, (t, n) => t + n);",
    ],
    [
      "Başlangıç değeri verilmemiş; boş dizide reduce hata fırlatır.",
      "Boş dizi const olamaz.",
      "reduce yalnız metinlerle çalışır.",
    ],
    "reduce'un ikinci girdisi başlangıç değeridir ve fonksiyondan sonra yazılır. Boş dizide sonuç doğrudan bu değer olur.",
  ),
  h(
    "metin-siralamasi",
    "j05-siralama",
    "Kolay",
    "mantik",
    "Puanları küçükten büyüğe sırala.",
    `
const l = [100, 25, 3];
l.sort();
console.log(l.join(' '));`,
    2,
    "3 25 100",
    [
      "l.sort((a, b) => a - b);",
      "l.sort((a, b) => b - a);",
      "l.slice().sort((a, b) => a - b);",
    ],
    [
      "Karşılaştırma verilmeyince sayılar metin gibi sıralanır.",
      "sort yalnız üçten uzun dizide çalışır.",
      "sort sonucu bir değişkene atanmalıdır.",
    ],
    "“100” metni “25”ten önce gelir. Sayılar için farkı döndüren bir karşılaştırma verilir.",
  ),
  h(
    "anahtar-degiskende",
    "j06-nesneler",
    "Orta",
    "mantik",
    "Seçilen alanın değerini yaz.",
    `
const kisi = { ad: 'Ada', yas: 20 };
const alan = 'yas';
console.log(kisi.alan);`,
    3,
    "20",
    [
      "console.log(kisi[alan]);",
      "console.log(kisi['alan']);",
      "console.log(kisi.'yas');",
    ],
    [
      "Nokta, adı 'alan' olan özelliği arar; değişkenin değerine bakmaz.",
      "Nesnede sayı saklanamaz.",
      "const nesnenin özellikleri okunamaz.",
    ],
    "Özellik adı bir değişkendeyse köşeli parantez kullanılır ve tırnak yazılmaz.",
  ),
  h(
    "ortak-nesne",
    "j06-basvuru-ve-kopya",
    "Orta",
    "mantik",
    "Kopyayı değiştir, asıl nesne 20 kalsın.",
    `
const asil = { yas: 20 };
const kopya = asil;
kopya.yas = 30;
console.log(asil.yas);`,
    2,
    "20",
    [
      "const kopya = { ...asil };",
      "let kopya = asil;",
      "const kopya = [asil][0];",
    ],
    [
      "Atama yeni nesne oluşturmaz; iki ad aynı nesneyi gösterir.",
      "const nesnenin özelliği değişmez.",
      "yas özelliği yalnız okunabilir.",
    ],
    "Nesne değişkende değil bellekte durur; değişken ona başvurur. Üç nokta ilk düzeyi kopyalar.",
  ),
  h(
    "dizi-parcalama",
    "j06-parcalama",
    "Orta",
    "mantik",
    "Nesnedeki fiyatı al.",
    `
const urun = { ad: 'Kalem', fiyat: 12 };
const { tutar } = urun;
console.log(tutar);`,
    2,
    "12",
    [
      "const { fiyat: tutar } = urun;",
      "const { tutar: fiyat } = urun;",
      "const { tutar = 0 } = urun;",
    ],
    [
      "Nesnede tutar adlı özellik yok; parçalama ada göre çalışır.",
      "Parçalama yalnız dizilerde yapılır.",
      "Süslü parantez yeni nesne oluşturur.",
    ],
    "Başka ad vermek için önce özelliğin adı, iki noktadan sonra yeni ad yazılır.",
  ),
  h(
    "yayma-sirasi",
    "j06-yayma-ve-toplama",
    "Orta",
    "mantik",
    "Kullanıcının seçtiği tema varsayılanı ezsin.",
    `
const varsayilan = { tema: 'açık', dil: 'tr' };
const secim = { tema: 'koyu' };
const ayar = { ...secim, ...varsayilan };
console.log(ayar.tema, ayar.dil);`,
    3,
    "koyu tr",
    [
      "const ayar = { ...varsayilan, ...secim };",
      "const ayar = { varsayilan, secim };",
      "const ayar = { ...secim };",
    ],
    [
      "Sonra yayılan nesne aynı adlı özelliği ezer.",
      "İki nesne aynı anda yayılamaz.",
      "tema özelliği const olarak yazılmalıdır.",
    ],
    "Yayma soldan sağa işler. Önce varsayılanlar, sonra seçimler yazılır.",
  ),
  h(
    "degismeyen-metin",
    "j07-metin-islemleri",
    "Kolay",
    "mantik",
    "Boşlukları silip uzunluğu yaz.",
    `
let ad = '  Ada ';
ad.trim();
console.log(ad.length);`,
    2,
    "3",
    ["ad = ad.trim();", "ad.trim;", "trim(ad);"],
    [
      "Metin yerinde değişmez; trim yeni metin döndürür.",
      "trim yalnız sayılarda çalışır.",
      "length boşlukları saymaz.",
    ],
    "Metinler değiştirilemez. Metotların döndürdüğü yeni metin bir değişkene yazılmalıdır.",
  ),
  h(
    "metin-firlatma",
    "j07-hata-yonetimi",
    "Orta",
    "mantik",
    "Yakalanan hatanın iletisini yaz.",
    `
try {
  throw 'Tutar eksi';
} catch (e) {
  console.log(e.message);
}`,
    2,
    "Tutar eksi",
    [
      "throw new Error('Tutar eksi');",
      "throw { hata: 'Tutar eksi' };",
      "throw Error;",
    ],
    [
      "Metnin message özelliği yoktur; Error nesnesi fırlatılmalı.",
      "catch yalnız sayı yakalar.",
      "throw try bloğunun dışında olmalıdır.",
    ],
    "Her değer fırlatılabilir ama yalnız Error ileti ve çağrı yolunu birlikte taşır.",
  ),
  h(
    "json-tek-tirnak",
    "j07-json",
    "Orta",
    "calisma",
    "JSON metninden adı oku.",
    `
const metin = "{'ad': 'Ada'}";
const kisi = JSON.parse(metin);
console.log(kisi.ad);`,
    1,
    "Ada",
    [
      'const metin = \'{"ad": "Ada"}\';',
      "const metin = '{ad: \"Ada\"}';",
      'const metin = \'{"ad": "Ada",}\';',
    ],
    [
      "JSON'da özellik adları ve metinler çift tırnakla yazılır.",
      "JSON.parse yalnız dizi okur.",
      "JSON metni let ile saklanmalıdır.",
    ],
    "JSON, JavaScript nesnesine benzer ama daha katıdır: tek tırnak, tırnaksız ad ve sondaki virgül kabul edilmez.",
  ),
  h(
    "kayit-nesne",
    "j08-yerel-kayit",
    "Orta",
    "mantik",
    "Ayarı saklayıp temayı geri oku.",
    `
const kutu = new Map();
const sakla = (k, v) => kutu.set(k, String(v));
sakla('ayar', { tema: 'koyu' });
let sonuc = 'okunamadı';
try { sonuc = JSON.parse(kutu.get('ayar')).tema; } catch {}
console.log(sonuc);`,
    3,
    "koyu",
    [
      "sakla('ayar', JSON.stringify({ tema: 'koyu' }));",
      "sakla('ayar', String({ tema: 'koyu' }));",
      "sakla('ayar', JSON.parse('{\"tema\":\"koyu\"}'));",
    ],
    [
      "Nesne metne çevrilince “[object Object]” olur; içeriği kaybolur.",
      "tema özelliği saklanamayan bir addır.",
      "Map içinde metin tutulamaz.",
    ],
    "Buradaki sakla, localStorage gibi her değeri metne çevirir. Nesne önce JSON.stringify ile yazılmalıdır.",
  ),
  h(
    "zaman-sirasi",
    "j09-asenkron",
    "Orta",
    "mantik",
    "Önce hazırlık, sonra bitiş yazılsın.",
    `
const l = [];
setTimeout(() => l.push('hazır'), 10);
setTimeout(() => l.push('bitti'), 5);
setTimeout(() => console.log(l.join(' ')), 50);`,
    3,
    "hazır bitti",
    [
      "setTimeout(() => l.push('bitti'), 20);",
      "l.push('bitti');",
      "setTimeout(() => l.push('bitti'), 0);",
    ],
    [
      "Süresi kısa olan önce çalışır; yazım sırası belirlemez.",
      "İki setTimeout aynı anda kurulamaz.",
      "push zamanlayıcı içinde çalışmaz.",
    ],
    "Zamanlayıcılar bekleme süresine göre çalışır. Gerçek işte süreye güvenmek yerine Promise zinciri kurulur.",
  ),
  h(
    "then-donmuyor",
    "j09-promise",
    "Zor",
    "mantik",
    "Zincirin sonunda 6 yaz.",
    `
Promise.resolve(3)
  .then((n) => { n * 2; })
  .then((n) => console.log(n));`,
    2,
    "6",
    [".then((n) => n * 2)", ".then((n) => { n *= 2; })", ".then(n * 2)"],
    [
      "then içindeki fonksiyon değer döndürmüyor; zincir undefined taşıyor.",
      "Promise yalnız metin taşıyabilir.",
      "İki then arka arkaya yazılamaz.",
    ],
    "Bir sonraki then, öncekinin döndürdüğü değeri alır. Süslü parantez varsa return gerekir.",
  ),
  h(
    "await-unutuldu",
    "j09-async-await",
    "Kolay",
    "mantik",
    "Gelen sayının bir fazlasını yaz.",
    `
const getir = async () => 41;
async function basla() {
  const n = getir();
  console.log(n + 1);
}
basla();`,
    3,
    "42",
    [
      "const n = await getir();",
      "const n = async getir();",
      "const n = getir;",
    ],
    [
      "n sayı değil, henüz açılmamış bir Promise.",
      "async fonksiyon sayı döndüremez.",
      "basla da await ile çağrılmalıdır.",
    ],
    "async fonksiyon her zaman Promise döndürür. İçindeki değeri almak için await yazılır.",
  ),
  h(
    "this-kaybi",
    "j10-siniflar",
    "Zor",
    "calisma",
    "Metodu başka yere verip çalıştır; Ada yazsın.",
    `
class Kisi {
  constructor(ad) { this.ad = ad; }
  yaz() { console.log(this.ad); }
}
const f = new Kisi('Ada').yaz;
f();`,
    3,
    "Ada",
    [
      "yaz = () => { console.log(this.ad); };",
      "yaz() { console.log(ad); }",
      "static yaz() { console.log(this.ad); }",
    ],
    [
      "Metot nesnesinden koparılınca this undefined olur.",
      "Sınıf metodu parametresiz olamaz.",
      "constructor içinde this kullanılamaz.",
    ],
    "this, metodun nasıl çağrıldığına göre belirlenir. Alan olarak yazılan ok fonksiyonu nesnenin this değerini saklar.",
  ),
  h(
    "super-eksik",
    "j10-kalitim",
    "Orta",
    "calisma",
    "Alt sınıfın iki alanını yaz.",
    `
class Hesap { constructor(b) { this.bakiye = b; } }
class Vadeli extends Hesap {
  constructor(b, ay) { this.ay = ay; }
}
const v = new Vadeli(100, 3);
console.log(v.bakiye, v.ay);`,
    3,
    "100 3",
    [
      "constructor(b, ay) { super(b); this.ay = ay; }",
      "constructor(b, ay) { this.ay = ay; super(b); }",
      "constructor(b, ay) { super(); this.ay = ay; }",
    ],
    [
      "Üst sınıfın kurucusu çağrılmadan this kullanılamaz.",
      "extends yalnız fonksiyonlarda yazılır.",
      "Kurucu iki parametre alamaz.",
    ],
    "Alt sınıfta önce super çağrılır; nesneyi üst sınıf hazırlar. Üst sınıfın istediği değer de super'e verilmelidir.",
  ),
  h(
    "isim-yazimi",
    "j11-hata-ayiklama",
    "Kolay",
    "calisma",
    "Ad uzunluğunu yaz.",
    `
const kisi = { ad: 'Ada' };
console.log(kisi.isim.length);`,
    2,
    "3",
    [
      "console.log(kisi.ad.length);",
      "console.log(kisi.isim?.length);",
      "console.log(kisi.ad.lenght);",
    ],
    [
      "isim özelliği yok; undefined içinden length okunamaz.",
      "length yalnız dizilerde vardır.",
      "Nesnedeki metin okunamaz.",
    ],
    "“Cannot read properties of undefined” iletisi noktanın solundaki değerin undefined olduğunu söyler. ?. hatayı susturur ama sonuç yine yanlıştır.",
  ),
  h(
    "nesnede-yabanci-anahtar",
    "j11-guvenli-kod",
    "Zor",
    "mantik",
    "Yalnız listedeki komutlar geçerli olsun.",
    `
const komutlar = { ekle: 1, sil: 2 };
const gelen = 'constructor';
const var_mi = gelen in komutlar;
console.log(var_mi ? 'geçerli' : 'geçersiz');`,
    3,
    "geçersiz",
    [
      "const var_mi = Object.hasOwn(komutlar, gelen);",
      "const var_mi = komutlar[gelen] !== undefined;",
      "const var_mi = Boolean(komutlar[gelen]);",
    ],
    [
      "in, nesnenin prototipinden gelen adları da bulur.",
      "Nesnede en çok bir komut tutulabilir.",
      "constructor bir metin olarak yazılamaz.",
    ],
    "constructor ve toString her nesnede prototipten gelir. Dışarıdan gelen adlar Object.hasOwn ile ya da Map içinde aranır.",
  ),
  ...HATALAR_2,
  ...HATALAR_3,
];

export const TAHMINLER: TahminSorusu[] = [
  t(
    "sirayla",
    "j00-javascript-nedir",
    "Kolay",
    `
console.log('A');
console.log('B');
console.log('A' + 'B');`,
    ["A, B ve AB", "Yalnız AB", "AB, A ve B", "A + B"],
    "Satırlar yukarıdan aşağıya çalışır. Tırnak dışındaki + iki metni birleştirir.",
    "Konsola sırayla hangi satırlar yazılır?",
  ),
  t(
    "yorum-satiri",
    "j00-ilk-program",
    "Kolay",
    `
let n = 1;
// n = 5;
n = n + 1;
console.log(n);`,
    ["2", "6", "5", "1"],
    "// ile başlayan satır çalışmaz; n 1'den 2'ye çıkar.",
  ),
  t(
    "virgul-ve-arti",
    "j00-konsol",
    "Kolay",
    `
const a = 2;
console.log(a, a + 1, 'a');`,
    ["2 3 a", "2 21 a", "2, 3, a", "a a1 a"],
    "Virgülle ayrılan değerler aralarına boşluk konarak yazılır. Tırnak içindeki a değişken değildir.",
  ),
  t(
    "ic-blok-adi",
    "j01-let-const-var",
    "Orta",
    `
let x = 1;
{
  let x = 2;
  x++;
}
console.log(x);`,
    ["1", "3", "2", "Hata verir"],
    "Blok içindeki let ayrı bir x oluşturur; dıştaki x hiç değişmez.",
  ),
  t(
    "typeof-dizi",
    "j01-veri-turleri",
    "Orta",
    `
console.log(typeof [1, 2], typeof null, typeof NaN);`,
    [
      "object object number",
      "array null number",
      "object null NaN",
      "array object number",
    ],
    "Dizi de nesnedir. typeof null tarihsel olarak 'object' verir; NaN ise number türündedir.",
  ),
  t(
    "arti-eksi-metin",
    "j01-tur-donusumleri",
    "Orta",
    `
console.log('5' + 2, '5' - 2, Number(''));`,
    ["52 3 0", "7 3 0", "52 52 NaN", "52 3 NaN"],
    "+ bir yanı metinse birleştirir; - her zaman sayıya çevirir. Boş metnin sayı karşılığı 0'dır.",
  ),
  t(
    "sonra-artir",
    "j02-operatorler",
    "Orta",
    `
let n = 5;
const a = n++;
const b = ++n;
console.log(a, b, n);`,
    ["5 7 7", "6 7 7", "5 6 7", "6 6 6"],
    "n++ önce eski değeri verir, sonra artırır. ++n önce artırır, sonra yeni değeri verir.",
  ),
  t(
    "gevsek-esitlik",
    "j02-esitlik",
    "Orta",
    `
console.log(0 == '', 0 === '', NaN === NaN);`,
    [
      "true false false",
      "false false true",
      "true true true",
      "true false true",
    ],
    "== boş metni 0'a çevirir. === türe de bakar. NaN kendisine bile eşit değildir; Number.isNaN ile sorulur.",
  ),
  t(
    "kisa-devre",
    "j02-mantiksal",
    "Orta",
    `
let n = 0;
const a = false && ++n;
const b = 'x' || ++n;
console.log(a, b, n);`,
    ["false x 0", "false true 0", "false x 1", "0 x 2"],
    "&& sol yan yanlışsa, || sol yan doğruysa sağa hiç bakmaz. Sonuç true ya da false değil, bakılan değerin kendisidir.",
  ),
  t(
    "ilk-uyan-dal",
    "j03-if-else",
    "Kolay",
    `
const not = 95;
if (not >= 50) console.log('Geçti');
else if (not >= 90) console.log('Pekiyi');
else console.log('Kaldı');`,
    ["Geçti", "Pekiyi", "Geçti ve Pekiyi", "Kaldı"],
    "İlk uyan dal çalışır, diğerlerine bakılmaz. Dar koşul öne yazılmalıdır.",
  ),
  t(
    "switch-turu",
    "j03-switch",
    "Orta",
    `
const n = '1';
switch (n) {
  case 1: console.log('sayı'); break;
  case '1': console.log('metin'); break;
  default: console.log('yok');
}`,
    ["metin", "sayı", "yok", "sayı ve metin"],
    "switch === gibi karşılaştırır; '1' metni 1 sayısına eşit değildir.",
  ),
  t(
    "continue-toplam",
    "j03-for",
    "Orta",
    `
let t = 0;
for (let i = 1; i <= 5; i++) {
  if (i % 2 === 0) continue;
  t += i;
}
console.log(t);`,
    ["9", "15", "6", "1"],
    "Çift sayılar atlanır: 1 + 3 + 5 = 9.",
  ),
  t(
    "en-az-bir",
    "j03-while",
    "Kolay",
    `
let n = 10;
do {
  n++;
} while (n < 5);
console.log(n);`,
    ["11", "10", "5", "Sonsuza kadar çalışır"],
    "do...while gövdeyi önce bir kez çalıştırır, koşula sonra bakar; n 11 olduğu için döngü biter.",
  ),
  t(
    "eksik-arguman",
    "j04-fonksiyonlar",
    "Orta",
    `
function topla(a, b = 10) {
  return a + b;
}
console.log(topla(1), topla(1, null), topla(1, undefined));`,
    ["11 1 11", "11 11 11", "NaN 1 NaN", "11 NaN 11"],
    "Varsayılan değer yalnız undefined için kullanılır. null toplamada 0 sayılır.",
  ),
  t(
    "nesne-donduren-ok",
    "j04-ok-fonksiyonlari",
    "Orta",
    `
const f = (n) => { ad: n };
const g = (n) => ({ ad: n });
console.log(f(1), g(1).ad);`,
    ["undefined 1", "1 1", "{ ad: 1 } 1", "undefined undefined"],
    "Parantezsiz süslü parantez gövde sayılır ve hiçbir şey döndürmez. Nesne döndürmek için normal parantezle sarılır.",
  ),
  t(
    "golge-ad",
    "j04-kapsam",
    "Orta",
    `
let n = 1;
function f() {
  n = 2;
  let m = n;
  { let n = 3; m += n; }
  return m;
}
console.log(f(), n);`,
    ["5 2", "5 1", "6 3", "4 2"],
    "f dıştaki n'yi 2 yapar. İç bloktaki n ayrı bir değişkendir ve yalnız orada 3'tür.",
  ),
  t(
    "var-one-alma",
    "j04-hoisting",
    "Zor",
    `
console.log(typeof f, typeof v);
function f() {}
var v = 1;`,
    [
      "function undefined",
      "function number",
      "undefined undefined",
      "Hata verir",
    ],
    "function bütünüyle öne alınır. var ile tanımlanan adın yalnız kendisi öne alınır; değeri satırına gelince verilir.",
  ),
  t(
    "callback-sirasi",
    "j04-callback",
    "Kolay",
    `
const l = [];
const yap = (is) => { l.push('a'); is(); l.push('c'); };
yap(() => l.push('b'));
console.log(l.join(''));`,
    ["abc", "bac", "ac", "acb"],
    "Callback, verildiği anda değil çağrıldığı satırda çalışır; is() satırı iki push'un arasındadır.",
  ),
  t(
    "var-dongu",
    "j04-closure",
    "Zor",
    `
const l = [];
for (var i = 0; i < 3; i++) l.push(() => i);
console.log(l[0](), l[1](), l[2]());`,
    ["3 3 3", "0 1 2", "2 2 2", "1 2 3"],
    "var tek bir i oluşturur; fonksiyonlar çalıştığında değeri 3'tür. let her tur için ayrı i oluşturur ve 0 1 2 verir.",
  ),
  t(
    "delikli-dizi",
    "j05-diziler",
    "Orta",
    `
const l = [1, 2];
l[4] = 5;
console.log(l.length, l[3]);`,
    ["5 undefined", "3 undefined", "5 0", "Hata verir"],
    "Uzunluk en büyük sıranın bir fazlasıdır. Aradaki boş yerler okununca undefined gelir.",
  ),
  t(
    "push-sonucu",
    "j05-dizi-metotlari",
    "Orta",
    `
const l = ['a'];
const s = l.push('b', 'c');
console.log(s, l.indexOf('x'));`,
    ["3 -1", "c -1", "a,b,c -1", "3 undefined"],
    "push eklenen değeri değil, dizinin yeni uzunluğunu döndürür. indexOf aradığını bulamayınca -1 verir.",
  ),
  t(
    "filter-map",
    "j05-map-filter-reduce",
    "Kolay",
    `
const s = [1, 2, 3, 4]
  .filter((n) => n > 2)
  .map((n) => n * 10)
  .reduce((a, b) => a + b, 1);
console.log(s);`,
    ["71", "70", "101", "3040"],
    "Kalan 3 ve 4, 30 ve 40 olur. Toplama 1'den başlanır: 71.",
  ),
  t(
    "sort-yerinde",
    "j05-siralama",
    "Orta",
    `
const a = [3, 1, 2];
const b = a.sort((x, y) => x - y);
b.push(9);
console.log(a.length, a === b);`,
    ["4 true", "3 false", "4 false", "3 true"],
    "sort asıl diziyi sıralayıp aynı diziyi döndürür; a ve b tek dizidir.",
  ),
  t(
    "eksik-ozellik",
    "j06-nesneler",
    "Kolay",
    `
const k = { ad: 'Ada', adres: null };
console.log(k.yas, k.adres?.sehir, 'yas' in k);`,
    [
      "undefined undefined false",
      "null null false",
      "undefined null true",
      "Hata verir",
    ],
    "Olmayan özellik undefined verir. ?. soldaki null ise durur ve undefined döndürür.",
  ),
  t(
    "parametre-basvurusu",
    "j06-basvuru-ve-kopya",
    "Zor",
    `
function f(o) {
  o.n = 2;
  o = { n: 3 };
}
const x = { n: 1 };
f(x);
console.log(x.n);`,
    ["2", "3", "1", "undefined"],
    "İlk satır ortak nesneyi değiştirir. İkinci satır yalnız parametrenin gösterdiği yeri değiştirir; x etkilenmez.",
  ),
  t(
    "atlayan-parcalama",
    "j06-parcalama",
    "Orta",
    `
const [a, , b = 7, c = 8] = [1, 2, 3];
console.log(a, b, c);`,
    ["1 3 8", "1 2 3", "1 7 8", "1 3 undefined"],
    "Boş virgül ikinci öğeyi atlar. Varsayılan yalnız değer yoksa kullanılır.",
  ),
  t(
    "kalanlar",
    "j06-yayma-ve-toplama",
    "Orta",
    `
const f = (ilk, ...kalan) => kalan.length;
console.log(f(1, 2, 3), f(...'abcd'), f());`,
    ["2 3 0", "3 4 0", "2 1 0", "2 3 undefined"],
    "...kalan ilkinden sonrakileri dizide toplar. Metin yayılınca harflerine ayrılır.",
  ),
  t(
    "replace-ilk",
    "j07-metin-islemleri",
    "Orta",
    `
const s = 'a-b-c';
console.log(s.replace('-', '+'), s.replaceAll('-', ''), s);`,
    ["a+b-c abc a-b-c", "a+b+c abc abc", "a+b-c abc abc", "a+b+c a-b-c a-b-c"],
    "Metinle verilen replace yalnız ilkini değiştirir. Asıl metin hiçbir zaman değişmez.",
  ),
  t(
    "finally-sirasi",
    "j07-hata-yonetimi",
    "Orta",
    `
const l = [];
try {
  l.push(1);
  null.x;
  l.push(2);
} catch {
  l.push(3);
} finally {
  l.push(4);
}
console.log(l.join(' '));`,
    ["1 3 4", "1 2 3 4", "1 3", "3 4"],
    "Hata oluşan satırdan sonrası atlanır. finally her durumda çalışır.",
  ),
  t(
    "jsonda-kaybolan",
    "j07-json",
    "Orta",
    `
console.log(JSON.stringify({ a: 1, b: undefined, c: null }));`,
    [
      '{"a":1,"c":null}',
      '{"a":1,"b":undefined,"c":null}',
      '{"a":1}',
      "{a:1,c:null}",
    ],
    "JSON'da undefined yoktur; öyle özellikler yazılmaz. null ise korunur.",
  ),
  t(
    "agac-yolu",
    "j08-dom",
    "Orta",
    `
const sayfa = { ad: 'ul', cocuk: [{ ad: 'li' }, { ad: 'li' }] };
const say = (d) => 1 + (d.cocuk ?? []).reduce((t, c) => t + say(c), 0);
console.log(say(sayfa));`,
    ["3", "2", "1", "4"],
    "Sayfa bir ağaçtır. Kendisi ve iki çocuğu sayılır; çocuğu olmayan öğe 1 verir.",
  ),
  t(
    "kabarma",
    "j08-olaylar",
    "Orta",
    `
const ust = { ad: 'form', ust: null };
const dugme = { ad: 'button', ust };
const l = [];
for (let o = dugme; o; o = o.ust) l.push(o.ad);
console.log(l.join(' > '));`,
    ["button > form", "form > button", "button", "form"],
    "Bu döngü olayın yukarı yayılmasını (bubbling) taklit eder: önce tıklanan öğe, sonra üstündekiler.",
  ),
  t(
    "bos-alan",
    "j08-formlar",
    "Orta",
    `
const deger = '   ';
console.log(Boolean(deger), Boolean(deger.trim()), Number(deger));`,
    ["true false 0", "false false 0", "true false NaN", "true true 0"],
    "Boşluktan oluşan metin boş değildir. Önce kırpılır, sonra denetlenir; yoksa 0 gibi görünür.",
  ),
  t(
    "kayit-metin",
    "j08-yerel-kayit",
    "Orta",
    `
const okunan = String(false);
console.log(okunan ? 'açık' : 'kapalı', okunan === 'true');`,
    ["açık false", "kapalı false", "açık true", "kapalı true"],
    "localStorage her değeri metne çevirir ve 'false' boş olmadığı için doğru sayılır. Metin 'true' ile karşılaştırılır.",
  ),
  t(
    "sifir-ms",
    "j09-asenkron",
    "Kolay",
    `
const l = ['a'];
setTimeout(() => { l.push('b'); console.log(l.join('')); }, 0);
l.push('c');`,
    ["acb", "abc", "ab", "ac"],
    "0 ms bile beklemektir: eldeki kod bitmeden zamanlayıcı çalışmaz.",
  ),
  t(
    "catch-sonrasi",
    "j09-promise",
    "Zor",
    `
Promise.reject(new Error('x'))
  .then(() => 'a')
  .catch(() => 'b')
  .then((s) => console.log(s + 'c'));`,
    ["bc", "ac", "xc", "Hiçbir şey"],
    "Ret, ilk then'i atlatır. catch değer döndürünce zincir normal sürer.",
  ),
  t(
    "await-sirasi",
    "j09-async-await",
    "Zor",
    `
const l = [];
async function f() { l.push(1); await null; l.push(3); }
f().then(() => console.log(l.join(' ')));
l.push(2);`,
    ["1 2 3", "1 3 2", "2 1 3", "1 2"],
    "f, await'e kadar hemen çalışır; kalanı eldeki kod bitince sürer.",
  ),
  t(
    "yanit-durumu",
    "j09-fetch",
    "Orta",
    `
const yanit = { ok: false, status: 404 };
const oku = (y) => {
  if (!y.ok) throw new Error('Durum ' + y.status);
  return 'veri';
};
try { console.log(oku(yanit)); } catch (e) { console.log(e.message); }`,
    ["Durum 404", "veri", "404", "Error"],
    "fetch 404 gelince hata fırlatmaz; ok özelliğine bakıp hatayı sen fırlatırsın.",
  ),
  t(
    "mikro-once",
    "j09-olay-dongusu",
    "Zor",
    `
const l = [];
setTimeout(() => { l.push('Z'); console.log(l.join('')); }, 0);
Promise.resolve().then(() => l.push('P'));
l.push('K');`,
    ["KPZ", "ZPK", "KZP", "PKZ"],
    "Önce eldeki kod, sonra Promise işleri (mikro görev), en son zamanlayıcı çalışır.",
  ),
  t(
    "tek-ornek",
    "j10-moduller",
    "Orta",
    `
const modul = (() => { let n = 0; return { artir: () => ++n }; })();
const a = modul;
const b = modul;
a.artir();
console.log(b.artir());`,
    ["2", "1", "0", "undefined"],
    "Bir modül bir kez çalışır ve bütün kullananlar aynı durumu paylaşır. Buradaki tek nesne bunu taklit eder.",
  ),
  t(
    "gizli-alan",
    "j10-siniflar",
    "Orta",
    `
class Sayac {
  #n = 0;
  artir() { return ++this.#n; }
}
const s = new Sayac();
s.artir();
console.log(s.n, s.artir());`,
    ["undefined 2", "1 2", "0 1", "Hata verir"],
    "#n yalnız sınıfın içinden okunur; s.n başka bir addır ve yoktur.",
  ),
  t(
    "prototip-zinciri",
    "j10-kalitim",
    "Zor",
    `
class A { ad() { return 'A'; } yaz() { return this.ad(); } }
class B extends A { ad() { return 'B'; } }
console.log(new B().yaz(), new A().yaz());`,
    ["B A", "A A", "B B", "A B"],
    "yaz üst sınıftadır ama this gerçek nesnedir; önce B'nin ad metodu bulunur.",
  ),
  t(
    "ondalik-hata",
    "j11-hata-ayiklama",
    "Orta",
    `
const t = 0.1 + 0.2;
console.log(t === 0.3, Math.abs(t - 0.3) < 1e-9);`,
    ["false true", "true true", "false false", "true false"],
    "Ondalıklı sayılar yaklaşık tutulur. Eşitlik yerine farkın çok küçük olup olmadığına bakılır.",
  ),
  t(
    "metni-kacirma",
    "j11-guvenli-kod",
    "Orta",
    `
const kacir = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
console.log(kacir('<b> & <i>'));`,
    [
      "&lt;b> &amp; &lt;i>",
      "<b> &amp; <i>",
      "&amp;lt;b> &amp; &amp;lt;i>",
      "&lt;b> & <i>",
    ],
    "& önce değiştirilir; ters sırada olsaydı &lt; yeniden bozulurdu. Sayfaya yazarken çoğu zaman textContent yeterlidir.",
  ),
  t(
    "durum-ve-gorunum",
    "j11-uygulama-kurmak",
    "Orta",
    `
let durum = { n: 1 };
const ciz = () => 'n=' + durum.n;
const ekran = ciz();
durum = { ...durum, n: 2 };
console.log(ekran, ciz());`,
    ["n=1 n=2", "n=2 n=2", "n=1 n=1", "n=2 n=1"],
    "Çizim o anki durumun fotoğrafıdır. Durum değişince yeniden çizilmezse ekran eski kalır.",
  ),
  t(
    "ozet-nesnesi",
    "j11-bitirme-projesi",
    "Zor",
    `
const l = [{ k: 'a', t: 5 }, { k: 'b', t: 1 }, { k: 'a', t: 2 }];
const o = {};
for (const { k, t } of l) o[k] = (o[k] ?? 0) + t;
const [en] = Object.entries(o).sort((x, y) => y[1] - x[1]);
console.log(en.join(':'));`,
    ["a:7", "a:5", "b:1", "a:2"],
    "Aynı anahtarın tutarları toplanır: a 7, b 1. Büyükten küçüğe sıralanınca ilk çift a'dır.",
  ),
  ...TAHMINLER_2,
  ...TAHMINLER_3,
  ...TAHMINLER_4,
  ...TAHMINLER_5,
];
