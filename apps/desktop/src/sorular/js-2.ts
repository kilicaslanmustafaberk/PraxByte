/**
 * JavaScript soru bankası, ikinci bölüm (0.9.5). Bütün seçenekler js.ts ile aynı biçimde çalıştırılarak denetlenir.
 */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("javascript");
const t = tahminKur("javascript", "Konsola ne yazılır?");

export const HATALAR_2: HataSorusu[] = [
  h(
    "eklenmeyen-oge",
    "j08-dom",
    "Kolay",
    "mantik",
    "Listede bir madde olsun ve madde sayısını yaz.",
    `
document.body.innerHTML = '<ul></ul>';
const li = document.createElement('li');
li.textContent = 'Süt';
document.querySelector('ul');
console.log(document.querySelectorAll('li').length);`,
    4,
    "1",
    [
      "document.querySelector('ul').append(li);",
      "document.querySelector('ul').append();",
      "document.querySelector('ul').textContent = li.textContent;",
    ],
    [
      "Madde oluşturuldu ama sayfaya eklenmedi.",
      "createElement li etiketini oluşturamaz.",
      "textContent yalnız p öğesinde kullanılır.",
    ],
    "createElement öğeyi yalnız bellekte kurar. Yazıyı ul içine koymak da madde oluşturmaz; öğenin kendisi eklenmelidir.",
  ),
  h(
    "olaya-cagri-sonucu",
    "j08-olaylar",
    "Orta",
    "mantik",
    "Düğmeye bir kez basılınca sayaç 1 olsun.",
    `
document.body.innerHTML = '<button>Artır</button>';
let n = 0;
const artir = () => { n += 1; };
const b = document.querySelector('button');
b.addEventListener('click', artir());
n = 0;
b.click();
console.log(n);`,
    5,
    "1",
    [
      "b.addEventListener('click', artir);",
      "b.addEventListener('onclick', artir);",
      "b.addEventListener(artir, 'click');",
    ],
    [
      "Ayraç fonksiyonu hemen çalıştırıyor; dinleyici olarak undefined veriliyor.",
      "click olayı yalnız fareyle oluşur.",
      "Ok fonksiyonu olay dinleyicisi olamaz.",
    ],
    "Dinleyiciye fonksiyonun kendisi verilir. Olay adı da 'click' olur; 'onclick' bir özellik adıdır, olay adı değildir.",
  ),
  h(
    "alan-degeri",
    "j08-formlar",
    "Kolay",
    "mantik",
    "Kutuya yazılan adı yaz.",
    `
document.body.innerHTML = '<input id="ad">';
const kutu = document.querySelector('#ad');
kutu.value = 'Ada';
const ad = kutu.textContent;
console.log('Ad: ' + ad);`,
    4,
    "Ad: Ada",
    [
      "const ad = kutu.value;",
      "const ad = kutu.innerHTML;",
      "const ad = kutu.id;",
    ],
    [
      "Giriş kutusunun içeriği textContent'te değil, value özelliğindedir.",
      "querySelector kimlikle öğe bulamaz.",
      "Kutunun değeri kodla değiştirilemez.",
    ],
    "input öğesinin iç metni yoktur. Kullanıcının yazdığı metin value özelliğinden okunur.",
  ),
  h(
    "json-beklenmedi",
    "j09-fetch",
    "Orta",
    "mantik",
    "Yanıttaki adı yaz.",
    `
const getir = async () => ({ ok: true, json: async () => ({ ad: 'Ada' }) });
async function goster() {
  const yanit = await getir();
  const kisi = yanit.json();
  console.log(kisi.ad);
}
goster();`,
    4,
    "Ada",
    [
      "const kisi = await yanit.json();",
      "const kisi = JSON.parse(yanit);",
      "const kisi = await yanit;",
    ],
    [
      "json() bir Promise döndürür; sonucu beklenmeden okunuyor.",
      "ok true iken gövde okunamaz.",
      "async fonksiyon nesne döndüremez.",
    ],
    "fetch'te iki bekleme vardır: önce yanıt, sonra gövdenin okunması. Beklenmeyen Promise'in ad özelliği olmadığı için undefined yazılır.",
  ),
  h(
    "mikro-siralama",
    "j09-olay-dongusu",
    "Zor",
    "mantik",
    "Önce “veri”, sonra “çizim” yazılsın.",
    `
const yaz = (s) => console.log(s);
Promise.resolve().then(() => yaz('çizim'));
setTimeout(() => yaz('veri'), 0);`,
    2,
    "veri\nçizim",
    [
      "setTimeout(() => yaz('çizim'), 10);",
      "queueMicrotask(() => yaz('çizim'));",
      "yaz('çizim');",
    ],
    [
      "then görevi, 0 ms'lik zamanlayıcıdan bile önce çalışır.",
      "setTimeout 0 ms ile hiç çalışmaz.",
      "Promise.resolve her zaman hata verir.",
    ],
    "Mikro görevler zamanlayıcılardan önce biter. queueMicrotask da aynı kuyruğu kullanır. Gerçek programda süreye güvenmek yerine çizim veri gelince çağrılmalıdır.",
  ),
  h(
    "gorunum-yenilenmedi",
    "j11-uygulama-kurmak",
    "Orta",
    "mantik",
    "Görev silinince ekranda 1 görev görünsün.",
    `
document.body.innerHTML = '<p></p>';
let gorevler = ['Oku', 'Yaz'];
const ciz = () => {
  document.querySelector('p').textContent = gorevler.length + ' görev';
};
ciz();
gorevler = gorevler.filter((g) => g !== 'Oku');
ciz;
console.log(document.querySelector('p').textContent);`,
    8,
    "1 görev",
    ["ciz();", "ciz = 1;", "gorevler.length;"],
    [
      "ciz çağrılmıyor; adını yazmak fonksiyonu çalıştırmaz.",
      "filter diziden öğe çıkaramaz.",
      "textContent ikinci kez değiştirilemez.",
    ],
    "Veri değişince ekran kendiliğinden yenilenmez. Değişikliğin ardından ciz() çağrılmalıdır.",
  ),
  h(
    "ortalama-ayraci",
    "j02-operatorler",
    "Kolay",
    "mantik",
    "İki notun ortalamasını yaz.",
    `
const a = 60;
const b = 80;
console.log(a + b / 2);`,
    3,
    "70",
    [
      "console.log((a + b) / 2);",
      "console.log(a / 2 + b);",
      "console.log(a + (b / 2));",
    ],
    [
      "Bölme toplamadan önce yapılıyor.",
      "İki tam sayı bölünemez.",
      "console.log işlem sonucu yazamaz.",
    ],
    "b / 2 önce hesaplanır: 60 + 40 = 100. Toplamı ayraç içine almak gerekir.",
  ),
  h(
    "ya-da-sabit",
    "j02-mantiksal",
    "Orta",
    "mantik",
    "Yalnız “evet” ya da “tamam” yanıtında Onay, ötekilerde Ret yaz.",
    `
const yanit = 'hayır';
const onay = yanit === 'evet' || 'tamam';
console.log(onay ? 'Onay' : 'Ret');`,
    2,
    "Ret",
    [
      "const onay = yanit === 'evet' || yanit === 'tamam';",
      "const onay = yanit === ('evet' || 'tamam') || 'tamam';",
      "const onay = yanit !== 'evet' || yanit !== 'tamam';",
    ],
    [
      "Sağ yanda tek başına duran 'tamam' metni her zaman doğru sayılır.",
      "|| yalnız sayılarla kullanılır.",
      "=== metinleri karşılaştıramaz.",
    ],
    "Her karşılaştırma ayrı yazılır. Boş olmayan metin doğru sayıldığı için ilk yazım hiçbir zaman Ret vermez.",
  ),
  h(
    "noktali-virgullu-if",
    "j03-if-else",
    "Orta",
    "mantik",
    "Stok 0 değilse hiçbir uyarı yazma; sonunda “bitti” yaz.",
    `
const stok = 5;
if (stok === 0); { console.log('Stok yok'); }
console.log('bitti');`,
    2,
    "bitti",
    [
      "if (stok === 0) { console.log('Stok yok'); }",
      "if (stok !== 0) { console.log('Stok yok'); }",
      "if (stok === 0) {} { console.log('Stok yok'); }",
    ],
    [
      "Koşuldan sonraki noktalı virgül if'i bitiriyor; blok her zaman çalışıyor.",
      "Süslü ayraçlı blok tek satıra yazılamaz.",
      "stok const olduğu için karşılaştırılamaz.",
    ],
    "if (…); boş bir iş yapar. Ardından gelen blok koşula bağlı değildir.",
  ),
  h(
    "geriye-sayim-yonu",
    "j03-for",
    "Kolay",
    "mantik",
    "3 2 1 yaz.",
    `
let s = '';
for (let i = 3; i > 1; i--) s += i + ' ';
console.log(s.trim());`,
    2,
    "3 2 1",
    [
      "for (let i = 3; i >= 1; i--) s += i + ' ';",
      "for (let i = 3; i >= 0; i--) s += i + ' ';",
      "for (let i = 1; i <= 3; i++) s += i + ' ';",
    ],
    [
      "Koşul 1 için yanlış oluyor; son tur çalışmıyor.",
      "for yalnız yukarı doğru sayar.",
      "i-- değeri iki azaltır.",
    ],
    "i > 1 koşulu 1'e gelince biter. Son sayının da yazılması için >= gerekir.",
  ),
  h(
    "callback-parseint",
    "j05-map-filter-reduce",
    "Zor",
    "mantik",
    "Metinleri sayıya çevirip boşlukla yaz: 10 20 30",
    `
const metinler = ['10', '20', '30'];
const sayilar = metinler.map(parseInt);
console.log(sayilar.join(' '));`,
    2,
    "10 20 30",
    [
      "const sayilar = metinler.map((m) => Number(m));",
      "const sayilar = metinler.map(parseInt());",
      "const sayilar = metinler.map((m) => m.length);",
    ],
    [
      "map ikinci olarak sıra numarasını verir; parseInt onu sayı tabanı sanır.",
      "parseInt iki basamaklı sayı okuyamaz.",
      "map yalnız sayı dizilerinde çalışır.",
    ],
    "parseInt('20', 1) NaN verir, çünkü 1 geçerli bir taban değildir. Ok fonksiyonu yalnız istenen değeri geçirir.",
  ),
  h(
    "includes-nesne",
    "j05-dizi-metotlari",
    "Orta",
    "mantik",
    "Listede Ada varsa “var” yaz.",
    `
const kisiler = [{ ad: 'Ada' }, { ad: 'Can' }];
const var_ = kisiler.includes({ ad: 'Ada' });
console.log(var_ ? 'var' : 'yok');`,
    2,
    "var",
    [
      "const var_ = kisiler.some((k) => k.ad === 'Ada');",
      "const var_ = kisiler.includes('Ada');",
      "const var_ = kisiler.indexOf({ ad: 'Ada' }) >= 0;",
    ],
    [
      "includes yeni yazılan nesneyi arar; içeriği aynı olsa da başka nesnedir.",
      "includes yalnız ilk öğeye bakar.",
      "Nesneler dizide saklanamaz.",
    ],
    "Nesneler içeriğe göre değil, aynı nesne olup olmadığına göre karşılaştırılır. some ile alan karşılaştırılır.",
  ),
  h(
    "yuzeysel-kopya",
    "j06-basvuru-ve-kopya",
    "Zor",
    "mantik",
    "Kopyaya not ekle; ilk öğrencinin not sayısı 1 kalsın.",
    `
const ilk = { ad: 'Ada', notlar: [90] };
const kopya = { ...ilk };
kopya.notlar.push(70);
console.log(ilk.notlar.length);`,
    2,
    "1",
    [
      "const kopya = structuredClone(ilk);",
      "const kopya = Object.assign({}, ilk);",
      "const kopya = ilk;",
    ],
    [
      "Yayma yalnız ilk düzeyi kopyalar; notlar dizisi ortaktır.",
      "push yeni bir dizi oluşturur.",
      "const nesnenin alanları değiştirilemez.",
    ],
    "Object.assign da yüzeyseldir. İç içe veride structuredClone ya da iç dizinin ayrıca kopyalanması gerekir.",
  ),
  h(
    "undefined-parcalama",
    "j06-parcalama",
    "Orta",
    "calisma",
    "Adresi olmayan kişide “yok” yaz.",
    `
const kisi = { ad: 'Ada' };
const { adres: { il } } = kisi;
console.log(il ?? 'yok');`,
    2,
    "yok",
    [
      "const { adres: { il } = {} } = kisi;",
      "const { adres: { il = 'yok' } } = kisi;",
      "const { il } = kisi.adres;",
    ],
    [
      "adres undefined olduğu için içi parçalanamaz.",
      "ad alanı okunmadan adres okunamaz.",
      "Parçalama yalnız dizilerde çalışır.",
    ],
    "İç nesnenin kendisine {} varsayılanı verilir. Varsayılanı il için yazmak yetmez; hata daha önce, adres açılırken oluşur.",
  ),
  h(
    "kirpma-unutuldu",
    "j07-metin-islemleri",
    "Kolay",
    "mantik",
    "Boşluklu yazılan yanıt da doğru sayılsın.",
    `
const yanit = ' Ankara ';
const dogru = yanit === 'Ankara';
console.log(dogru ? 'Doğru' : 'Yanlış');`,
    2,
    "Doğru",
    [
      "const dogru = yanit.trim() === 'Ankara';",
      "const dogru = yanit.length === 'Ankara';",
      "const dogru = yanit.slice(1) === 'Ankara';",
    ],
    [
      "Baştaki ve sondaki boşluk da metnin parçasıdır.",
      "=== yalnız sayıları karşılaştırır.",
      "Büyük A harfi karşılaştırmayı bozar.",
    ],
    "trim iki yandaki boşluğu atar. slice(1) yalnız baştakini atar, sondaki kalır.",
  ),
  h(
    "json-tarihi",
    "j07-json",
    "Zor",
    "calisma",
    "JSON'dan okunan tarihin yılını yaz.",
    `
const metin = JSON.stringify({ gun: new Date(2026, 5, 15) });
const kayit = JSON.parse(metin);
const yil = kayit.gun.getFullYear();
console.log(yil);`,
    3,
    "2026",
    [
      "const yil = new Date(kayit.gun).getFullYear();",
      "const yil = kayit.gun.year;",
      "const yil = Date(kayit.gun).getFullYear();",
    ],
    [
      "JSON'da tarih türü yoktur; gun metin olarak geri gelir.",
      "Ay numarası 5 olduğu için tarih geçersizdir.",
      "JSON.parse yalnız dizileri okur.",
    ],
    "Metni yeniden tarihe çevirmek gerekir. new yazılmadan çağrılan Date yalnız bir metin döndürür.",
  ),
  h(
    "statik-cagri",
    "j10-siniflar",
    "Orta",
    "calisma",
    "Sınıfın ortak fonksiyonuyla 5'in karesini yaz.",
    `
class Hesap {
  static kare(n) { return n * n; }
}
const h = new Hesap();
console.log(h.kare(5));`,
    5,
    "25",
    [
      "console.log(Hesap.kare(5));",
      "console.log(new Hesap.kare(5));",
      "console.log(h.static.kare(5));",
    ],
    [
      "static metot nesnede değil, sınıfın kendisindedir.",
      "Sınıfta return kullanılamaz.",
      "Kurucu yazılmayan sınıftan nesne üretilemez.",
    ],
    "static ile yazılan metot sınıf adıyla çağrılır; nesnede bulunmaz.",
  ),
  h(
    "sessiz-catch",
    "j07-hata-yonetimi",
    "Orta",
    "mantik",
    "Okunamayan ayar için uyarı yaz.",
    `
let ayar;
try { ayar = null.tema; }
catch { }
console.log(ayar ?? 'bitti');`,
    3,
    "Ayar okunamadı\nbitti",
    [
      "catch { console.log('Ayar okunamadı'); }",
      "finally { }",
      "catch (e) { e.message; }",
    ],
    [
      "Boş catch hatayı yutuyor; kimse ne olduğunu öğrenemiyor.",
      "null.tema hata vermez, undefined döndürür.",
      "try bloğu tek satırda yazılamaz.",
    ],
    "Hatayı yakaladıysan bir şey yap: bildir, varsayılan kullan ya da yeniden fırlat. e.message yazmak tek başına hiçbir yere bir şey yazmaz.",
  ),
];

export const TAHMINLER_2: TahminSorusu[] = [
  t(
    "atama-sirasi",
    "j00-ilk-program",
    "Kolay",
    `
let a = 1;
let b = a;
a = 5;
console.log(a, b);`,
    ["5 1", "5 5", "1 1", "1 5"],
    "b, atandığı andaki değeri alır. a sonradan değişince b değişmez.",
  ),
  t(
    "bosluksuz-birlesme",
    "j00-konsol",
    "Kolay",
    `
const ad = 'Ada';
console.log('Merhaba' + ad + '!');`,
    ["MerhabaAda!", "Merhaba Ada!", "Merhaba Ada !", "Merhabaad!"],
    "+ araya boşluk koymaz. Boşluk istiyorsan metnin içine yazmalısın.",
  ),
  t(
    "sayi-mi",
    "j01-veri-turleri",
    "Orta",
    `
const a = '7';
const b = 7;
console.log(typeof a, typeof b, typeof (a * b));`,
    [
      "string number number",
      "string number string",
      "number number number",
      "string number NaN",
    ],
    "Çarpma metni sayıya çevirir ve sonuç sayıdır. a'nın kendisi metin kalır.",
  ),
  t(
    "bos-metin-sayi",
    "j01-tur-donusumleri",
    "Orta",
    `
console.log(Number(''), Number('5 TL'), parseInt('5 TL'));`,
    ["0 NaN 5", "NaN NaN 5", "0 5 5", "NaN 5 NaN"],
    "Number metnin tamamının sayı olmasını ister; boş metin ise 0 olur. parseInt baştaki rakamları okur, harfe gelince durur.",
  ),
  t(
    "nan-esitlik",
    "j02-esitlik",
    "Orta",
    `
const n = Number('abc');
console.log(n === NaN, Number.isNaN(n));`,
    ["false true", "true true", "true false", "false false"],
    "NaN kendisine bile eşit değildir. Geçersiz sayı Number.isNaN ile sorulur.",
  ),
  t(
    "us-ve-kalan",
    "j02-operatorler",
    "Orta",
    `
console.log(2 ** 3, 17 % 5, -7 % 3);`,
    ["8 2 -1", "6 2 -1", "8 3 2", "8 2 2"],
    "** üs alır. % kalanı verir ve kalanın işareti soldaki sayıya uyar.",
  ),
  t(
    "bos-dizi-kosulda",
    "j03-if-else",
    "Zor",
    `
const l = [];
const a = l ? 'dolu' : 'boş';
const b = l.length ? 'dolu' : 'boş';
console.log(a, b);`,
    ["dolu boş", "boş boş", "dolu dolu", "boş dolu"],
    "Boş dizi de bir nesnedir ve doğru sayılır. İçinin boş olup olmadığı length ile sorulur.",
  ),
  t(
    "ic-ice-break",
    "j03-for",
    "Zor",
    `
let s = '';
for (let i = 1; i <= 3; i++) {
  for (let j = 1; j <= 3; j++) {
    if (j === i) break;
    s += j;
  }
}
console.log(s);`,
    ["112", "123", "121", "1"],
    "break yalnız içteki döngüyü bitirir. i 1 iken hiç, i 2 iken 1, i 3 iken 1 ve 2 yazılır.",
  ),
  t(
    "basamak-toplami",
    "j03-while",
    "Orta",
    `
let n = 472;
let t = 0;
while (n > 0) {
  t += n % 10;
  n = Math.floor(n / 10);
}
console.log(t);`,
    ["13", "472", "9", "0"],
    "Her turda son basamak eklenir ve atılır: 2 + 7 + 4 = 13.",
  ),
  t(
    "varsayilan-parametre",
    "j04-fonksiyonlar",
    "Orta",
    `
function f(a, b = 10) { return a + b; }
console.log(f(1), f(1, undefined), f(1, null));`,
    ["11 11 1", "11 11 11", "11 NaN 1", "NaN NaN 1"],
    "Varsayılan değer yalnız undefined gelince kullanılır. null verilirse toplamada 0 sayılır.",
  ),
  t(
    "ayri-sayaclar",
    "j04-closure",
    "Orta",
    `
const kur = () => {
  let n = 0;
  return () => ++n;
};
const a = kur();
const b = kur();
a();
a();
console.log(a(), b());`,
    ["3 1", "3 4", "3 3", "1 1"],
    "Her kur çağrısı ayrı bir n oluşturur. a üç kez, b bir kez artırır.",
  ),
  t(
    "uzunlugu-kisaltma",
    "j05-diziler",
    "Zor",
    `
const l = [1, 2, 3, 4];
l.length = 2;
l[3] = 9;
console.log(l.length, l[2]);`,
    ["4 undefined", "3 9", "4 3", "3 undefined"],
    "length küçülünce sondaki öğeler silinir. l[3] yazılınca uzunluk 4 olur ama 2. sıra boş kalır.",
  ),
  t(
    "find-sonucu",
    "j05-dizi-metotlari",
    "Kolay",
    `
const l = [4, 9, 12];
console.log(l.find((x) => x > 5), l.indexOf(12), l.indexOf(7));`,
    ["9 2 -1", "9 3 0", "12 2 -1", "true 2 undefined"],
    "find uyan ilk öğeyi verir. indexOf sıra numarası verir; bulamazsa -1.",
  ),
  t(
    "reduce-en-uzun",
    "j05-map-filter-reduce",
    "Orta",
    `
const l = ['at', 'kartal', 'kedi'];
console.log(l.reduce((a, b) => (b.length > a.length ? b : a)));`,
    ["kartal", "at", "kedi", "6"],
    "Başlangıç verilmezse ilk öğe başlangıç olur. Her adımda uzun olan elde tutulur.",
  ),
  t(
    "anahtar-sirasi",
    "j06-nesneler",
    "Zor",
    `
const o = { b: 1, 2: 'x', a: 3, 1: 'y' };
console.log(Object.keys(o).join(' '));`,
    ["1 2 b a", "b 2 a 1", "1 2 a b", "a b 1 2"],
    "Tam sayı görünümlü anahtarlar küçükten büyüğe öne geçer; ötekiler yazıldıkları sırada kalır.",
  ),
  t(
    "dizi-esitligi",
    "j06-basvuru-ve-kopya",
    "Kolay",
    `
const a = [1, 2];
const b = [1, 2];
const c = a;
console.log(a === b, a === c);`,
    ["false true", "true true", "false false", "true false"],
    "a ile b ayrı dizilerdir. c ise a ile aynı diziyi gösterir.",
  ),
  t(
    "bol-birlestir",
    "j07-metin-islemleri",
    "Kolay",
    `
const s = 'a-b-c';
console.log(s.split('-').length, s.split('-').join(''));`,
    ["3 abc", "2 abc", "5 a-b-c", "3 a b c"],
    "İki ayraç üç parça oluşturur. Boş metinle birleştirince parçalar yan yana gelir.",
  ),
  t(
    "donus-ve-finally",
    "j07-hata-yonetimi",
    "Zor",
    `
const f = () => {
  try { return 'dönüş'; }
  finally { console.log('temizlik'); }
};
console.log(f());`,
    ["temizlik\ndönüş", "dönüş\ntemizlik", "dönüş", "temizlik"],
    "Dönüş değeri hazırlanır, finally çalışır, sonra değer çağırana gider.",
  ),
  t(
    "sinif-degistirme",
    "j08-dom",
    "Kolay",
    `
const p = document.createElement('p');
p.className = 'acik';
p.classList.toggle('acik');
p.classList.add('secili');
console.log(p.className);`,
    ["secili", "acik secili", "acik", "secili acik"],
    "toggle sınıf varsa kaldırır, yoksa ekler. Burada acik kalkar, secili eklenir.",
  ),
  t(
    "tek-dinleyici",
    "j08-olaylar",
    "Zor",
    `
document.body.innerHTML = '<ul><li>A</li><li>B</li></ul>';
const ul = document.querySelector('ul');
ul.addEventListener('click', (e) => {
  console.log(e.target.textContent, e.currentTarget === ul);
});
ul.lastElementChild.click();`,
    ["B true", "AB true", "B false", "A true"],
    "target tıklanan maddedir, currentTarget ise dinleyicinin bağlı olduğu listedir.",
  ),
  t(
    "all-sonuc-sirasi",
    "j09-promise",
    "Orta",
    `
const bekle = (ms, v) => new Promise((b) => setTimeout(() => b(v), ms));
Promise.all([bekle(30, 'A'), bekle(10, 'B')])
  .then((l) => console.log(l.join('')));`,
    ["AB", "BA", "A", "B"],
    "B önce biter ama Promise.all sonuçları verildikleri sırada döndürür.",
  ),
  t(
    "async-donusu",
    "j09-async-await",
    "Orta",
    `
const f = async () => 5;
const dene = async () => {
  const a = f();
  const b = await a;
  console.log(a instanceof Promise, b);
};
dene();`,
    ["true 5", "false 5", "true undefined", "5 5"],
    "async fonksiyon her zaman Promise döndürür. Değere await ile ulaşılır.",
  ),
  t(
    "ust-metodu-cagirma",
    "j10-kalitim",
    "Orta",
    `
class A { yaz() { return 'A'; } }
class B extends A { yaz() { return super.yaz() + 'B'; } }
console.log(new B().yaz(), new B() instanceof A);`,
    ["AB true", "B true", "AB false", "BA true"],
    "super.yaz üst sınıftaki metodu çalıştırır. B'den üretilen nesne aynı zamanda bir A'dır.",
  ),
  t(
    "alici-ve-verici",
    "j10-siniflar",
    "Zor",
    `
class Isi {
  #c = 0;
  get f() { return this.#c * 2 + 30; }
  set c(v) { if (v > -273) this.#c = v; }
}
const i = new Isi();
i.c = 10;
i.c = -500;
console.log(i.f);`,
    ["50", "30", "-970", "undefined"],
    "Verici geçersiz değeri almaz; #c 10 kalır. Alıcı 10 * 2 + 30 = 50 hesaplar.",
  ),
  t(
    "adim-adim-iz",
    "j11-hata-ayiklama",
    "Kolay",
    `
const l = [3, 5];
let t = 1;
for (const x of l) {
  t = t * x;
  console.log(t);
}`,
    ["3\n15", "15", "3\n5", "1\n3"],
    "Döngünün içindeki console.log her turdaki ara değeri gösterir: 1 × 3 = 3, 3 × 5 = 15.",
  ),
];
