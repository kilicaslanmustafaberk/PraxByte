/**
 * JavaScript soru bankası, üçüncü bölüm (0.9.5): derinleştirme dersleri. Bütün seçenekler js.ts ile aynı biçimde
 * çalıştırılarak denetlenir.
 */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("javascript");
const t = tahminKur("javascript", "Konsola ne yazılır?");

export const HATALAR_3: HataSorusu[] = [
  h(
    "sifir-stok",
    "j02-dogru-ve-yanlis-sayilanlar",
    "Kolay",
    "mantik",
    "Stok hiç girilmediyse 'bilinmiyor', girildiyse sayıyı yaz.",
    `
const urun = { ad: 'Kalem', stok: 0 };
const stok = urun.stok || 'bilinmiyor';
console.log(stok);`,
    2,
    "0",
    [
      "const stok = urun.stok ?? 'bilinmiyor';",
      "const stok = urun.stok && 'bilinmiyor' || 'bilinmiyor';",
      "const stok = !urun.stok ? 'bilinmiyor' : urun.stok;",
    ],
    [
      "0 yanlış sayılır; || işleci onu da yok sayıp sağdaki değeri verir.",
      "Nesnedeki sayılar || ile kullanılamaz.",
      "stok özelliği 0 olunca nesneden silinir.",
    ],
    "|| soldaki değer yanlış sayılıyorsa sağa geçer; 0 ve boş metin de yanlış sayılır. ?? yalnız null ve undefined için sağa geçer.",
  ),
  h(
    "ayni-satir",
    "j05-ic-ice-diziler",
    "Zor",
    "mantik",
    "Yalnız ilk satırın ilk gözünü X yap ve tahtayı yaz.",
    `
const tahta = Array(2).fill(['.', '.']);
tahta[0][0] = 'X';
console.log(tahta.map((s) => s.join('')).join('/'));`,
    1,
    "X./..",
    [
      "const tahta = Array.from({ length: 2 }, () => ['.', '.']);",
      "const tahta = Array(2).fill(['.', '.']).slice();",
      "const tahta = [...Array(2).fill(['.', '.'])];",
    ],
    [
      "fill iki yere de aynı iç diziyi koyar; biri değişince ikisi de değişir.",
      "tahta[0][0] bütün sütunu değiştirir.",
      "join, X harfini her satıra kopyalar.",
    ],
    "fill bir tek dizi üretip ona iki kez başvurur. slice ve [...] yalnız dış diziyi kopyalar; iç diziler yine ortaktır. Array.from her satır için fonksiyonu yeniden çalıştırır.",
  ),
  h(
    "map-nesne-gibi",
    "j06-map-ve-set",
    "Kolay",
    "mantik",
    "Sözlükteki kayıt sayısını yaz.",
    `
const yaslar = new Map();
yaslar['Ece'] = 12;
yaslar.set('Can', 13);
console.log(yaslar.size);`,
    2,
    "2",
    ["yaslar.set('Ece', 12);", "yaslar.Ece = 12;", "yaslar.get('Ece', 12);"],
    [
      "Köşeli ayraç Map kaydı değil, sıradan bir özellik ekler.",
      "size yalnız son eklenen kaydı sayar.",
      "Map anahtarı metin olamaz.",
    ],
    "Map kayıtları set ile eklenir, get ile okunur. Köşeli ayraç ve nokta, nesnenin kendisine özellik koyar; Map bunları saymaz.",
  ),
  h(
    "kopan-metot",
    "j06-this",
    "Orta",
    "mantik",
    "Sayacı bir artır ve değerini yaz.",
    `
const sayac = { n: 0, artir() { this.n += 1; } };
const f = sayac.artir;
f();
console.log(sayac.n);`,
    2,
    "1",
    [
      "const f = () => sayac.artir();",
      "const f = (sayac.artir);",
      "const f = { artir: sayac.artir }.artir;",
    ],
    [
      "Metot nesneden koparılınca this artık sayac değildir.",
      "Nesnenin içindeki metot değişkene konamaz.",
      "n özelliği const nesnede değiştirilemez.",
    ],
    "this, fonksiyonun yazıldığı yere değil çağrıldığı biçime bakar. sayac.artir() biçiminde çağrı korunursa this sayac olur.",
  ),
  h(
    "kucultmeyen-ozyineleme",
    "j06-ozyineleme",
    "Orta",
    "calisma",
    "1'den 4'e kadar olan sayıların toplamını yaz.",
    `
function topla(n) {
  if (n === 0) return 0;
  return n + topla(n);
}
console.log(topla(4));`,
    3,
    "10",
    [
      "  return n + topla(n - 1);",
      "  return n + topla(n + 1);",
      "  return topla(n) + n;",
    ],
    [
      "Her çağrı aynı sayıyla yapılıyor; durma koşuluna hiç ulaşılmıyor.",
      "Fonksiyon kendi adını içeriden göremez.",
      "return iki kez yazılamaz.",
    ],
    "Özyinelemede her adım durma koşuluna yaklaşmalıdır. n azalmazsa çağrılar birikir ve yığın taşar.",
  ),
  h(
    "ilk-eslesme",
    "j07-duzenli-ifadeler",
    "Kolay",
    "mantik",
    "Metindeki bütün rakamları * yap.",
    `
const metin = 'Oda 12, kat 3';
const gizli = metin.replace(/\\d/, '*');
console.log(gizli);`,
    2,
    "Oda **, kat *",
    [
      "const gizli = metin.replace(/\\d/g, '*');",
      "const gizli = metin.replace(/\\d+/, '*');",
      "const gizli = metin.replace('\\d', '*');",
    ],
    [
      "g bayrağı olmadığı için yalnız ilk eşleşme değişir.",
      "\\d yalnız tek basamaklı sayıları bulur; 12 eşleşmez.",
      "replace metni yerinde değiştirir, sonuç dönmez.",
    ],
    "replace, g bayrağı yoksa ilk eşleşmede durur. \\d+ de yalnız ilk sayı öbeğini tek yıldıza çevirir.",
  ),
  h(
    "ay-sifirdan",
    "j07-tarih-ve-saat",
    "Kolay",
    "mantik",
    "5 Mart 2026 tarihini YYYY-AA-GG biçiminde yaz.",
    `
const t = new Date(Date.UTC(2026, 3, 5));
console.log(t.toISOString().slice(0, 10));`,
    1,
    "2026-03-05",
    [
      "const t = new Date(Date.UTC(2026, 2, 5));",
      "const t = new Date(Date.UTC(2026, 4, 5));",
      "const t = new Date(Date.UTC(2026, 5, 3));",
    ],
    [
      "Aylar 0'dan başlar; 3 nisan demektir.",
      "toISOString ayı bir artırarak yazar.",
      "Date.UTC önce günü, sonra ayı ister.",
    ],
    "Date.UTC ve new Date(yıl, ay, gün) ayı 0'dan sayar: ocak 0, mart 2. Gün ise 1'den başlar.",
  ),
  h(
    "oturumda-nesne",
    "j08-oturum-kaydi",
    "Kolay",
    "mantik",
    "Nesneyi oturum boyunca sakla ve adı geri oku.",
    `
const kisi = { ad: 'Ece' };
sessionStorage.setItem('kisi', kisi);
const okunan = sessionStorage.getItem('kisi');
console.log(okunan.includes('Ece') ? 'Ece' : okunan);`,
    2,
    "Ece",
    [
      "sessionStorage.setItem('kisi', JSON.stringify(kisi));",
      "sessionStorage.setItem('kisi', String(kisi));",
      "sessionStorage.setItem('kisi', { ...kisi });",
    ],
    [
      "Depo yalnız metin saklar; nesne [object Object] metnine dönüşür.",
      "sessionStorage yazılan değeri okuyunca siler.",
      "getItem yalnız sayı döndürür.",
    ],
    "localStorage gibi sessionStorage de metin saklar. Nesne JSON.stringify ile metne çevrilir, okurken JSON.parse ile geri kurulur.",
  ),
  h(
    "sinirsiz-deneme",
    "j09-zaman-asimi-ve-yeniden-deneme",
    "Orta",
    "mantik",
    "En çok üç kez dene; üçüncüde olursa 'oldu 3' yaz.",
    `
let n = 0;
async function iste() {
  n += 1;
  if (n < 3) throw new Error('ağ');
  return 'oldu';
}
async function dene(kalan) {
  try { return await iste(); }
  catch (e) { return 'vazgeçildi'; }
}
dene(3).then((s) => console.log(s, n));`,
    9,
    "oldu 3",
    [
      "  catch (e) { if (kalan <= 1) throw e; return dene(kalan - 1); }",
      "  catch (e) { return dene; }",
      "  catch (e) { kalan -= 1; }",
    ],
    [
      "catch ilk hatada vazgeçiyor; yeniden deneme yok.",
      "await, try içinde hatayı yakalayamaz.",
      "async fonksiyon kendini çağıramaz.",
    ],
    "Yeniden deneme, hata yakalanınca kalan hak azaltılarak yapılır. Hak bitince hata yukarı verilir; yoksa istek sonsuza kadar yinelenir.",
  ),
  h(
    "silinmeyen-zamanlayici",
    "j09-geciktirme-ve-seyreltme",
    "Orta",
    "mantik",
    "Üç hızlı çağrıdan yalnız sonuncusu yazılsın.",
    `
let zaman;
const l = [];
function geciktir(x) {
  zaman = setTimeout(() => l.push(x), 10);
}
['a', 'b', 'c'].forEach(geciktir);
setTimeout(() => console.log(l.join(',')), 60);`,
    4,
    "c",
    [
      "  clearTimeout(zaman); zaman = setTimeout(() => l.push(x), 10);",
      "  zaman = setTimeout(() => l.push(x), 10); clearTimeout(zaman);",
      "  zaman = setTimeout(() => l.push(x), 0);",
    ],
    [
      "Önceki zamanlayıcı silinmiyor; üçü de çalışıyor.",
      "setTimeout aynı anda yalnız bir kez kurulabilir.",
      "forEach zamanlayıcıların bitmesini bekler.",
    ],
    "Geciktirmede (debounce) her yeni olay, bekleyen eski işi iptal eder. Kurduktan sonra silmek ise hiçbirini çalıştırmaz.",
  ),
  h(
    "tukenen-uretec",
    "j10-uretecler",
    "Orta",
    "mantik",
    "Sayıların önce toplamını, sonra adedini yaz.",
    `
function* say() { yield 1; yield 2; yield 3; }
const s = say();
const toplam = [...s].reduce((a, b) => a + b, 0);
const adet = [...s].length;
console.log(toplam, adet);`,
    4,
    "6 3",
    [
      "const adet = [...say()].length;",
      "const adet = [s].length;",
      "const adet = [...s, ...s].length;",
    ],
    [
      "Üreteç bir kez gezilir; ilk yayma onu tüketti.",
      "reduce diziyi boşaltır.",
      "yield edilen değerler sayılamaz.",
    ],
    "Üreteç nesnesi başa dönmez. İkinci kez gezmek için üreteç fonksiyonu yeniden çağrılır ya da değerler bir diziye alınıp o dizi kullanılır.",
  ),
  h(
    "dizi-esitligi",
    "j11-birim-sinama",
    "Orta",
    "mantik",
    "Fonksiyon doğru çalışıyor; sınama 'geçti' yazsın.",
    `
const ciftler = (l) => l.filter((x) => x % 2 === 0);
const gelen = ciftler([1, 2, 4]);
const ayni = gelen === [2, 4];
console.log(ayni ? 'geçti' : 'kaldı');`,
    3,
    "geçti",
    [
      "const ayni = JSON.stringify(gelen) === JSON.stringify([2, 4]);",
      "const ayni = gelen == [2, 4];",
      "const ayni = Object.is(gelen, [2, 4]);",
    ],
    [
      "=== içeriği değil, aynı dizi olup olmadığını karşılaştırır.",
      "filter sırayı değiştirir.",
      "Koşul ifadesi dizilerle kullanılamaz.",
    ],
    "İki ayrı dizi, içerikleri aynı olsa da eşit değildir. Sınamada içerik karşılaştırılır; basit verilerde JSON metni yeterlidir.",
  ),
  h(
    "yerinde-siralama",
    "j11-degismez-durum",
    "Orta",
    "mantik",
    "Sıralı listeyi üret; eski durum değişmeden kalsın. Eskiyi, sonra yeniyi yaz.",
    `
const eski = [3, 1, 2];
const yeni = eski.sort((a, b) => a - b);
console.log(eski.join(''), yeni.join(''));`,
    2,
    "312 123",
    [
      "const yeni = [...eski].sort((a, b) => a - b);",
      "const yeni = [...eski.sort((a, b) => a - b)];",
      "const yeni = eski; yeni.sort((a, b) => a - b);",
    ],
    [
      "sort diziyi yerinde sıralar ve aynı diziyi döndürür.",
      "const dizinin sırası değiştirilemez.",
      "join eski diziyi yeniden sıralar.",
    ],
    "Önce kopya alınır, sonra kopya sıralanır. Kopyayı sıralamadan sonra almak geç kalır; asıl dizi çoktan değişmiştir.",
  ),
  h(
    "gizli-dongu",
    "j11-yavas-kodu-bulmak",
    "Zor",
    "mantik",
    "Yinelenen değeri olmayan listeyi üret. Karşılaştırma sayısı 0 olmalı.",
    `
let adim = 0;
const l = [4, 7, 4, 9, 7];
const ayni = (x) => (y) => { adim += 1; return y === x; };
const tek = l.filter((x, i) => l.findIndex(ayni(x)) === i);
console.log(tek.join(','), adim);`,
    4,
    "4,7,9 0",
    [
      "const tek = [...new Set(l)];",
      "const tek = l.filter((x, i) => l.lastIndexOf(x) === i);",
      "const tek = [new Set(l)];",
    ],
    [
      "filter içindeki findIndex her öğe için listeyi yeniden gezer.",
      "filter boş listede de çalışır.",
      "Dizideki öğeler artan sırada değildir.",
    ],
    "İç içe gezme, liste büyüdükçe iş sayısını karesiyle artırır. Set daha önce görülen değeri listeyi gezmeden bilir ve ilk görülme sırasını korur.",
  ),
];

export const TAHMINLER_3: TahminSorusu[] = [
  t(
    "bos-dizi-dogru",
    "j02-dogru-ve-yanlis-sayilanlar",
    "Orta",
    `
const n = Number(!!'') + Number(!!'0') + Number(!![]) + Number(!!null);
console.log(n);`,
    ["2", "1", "3", "0"],
    "Boş metin ve null yanlış sayılır. '0' boş olmayan bir metindir, [] ise bir nesnedir; ikisi de doğru sayılır.",
  ),
  t(
    "sutun-toplami",
    "j05-ic-ice-diziler",
    "Orta",
    `
const t = [[1, 2, 3], [4, 5, 6]];
console.log(t.map((s) => s[1]).join('+'), t.flat().length);`,
    ["2+5 6", "4+5+6 6", "2+5 2", "1+4 6"],
    "Her satırdan 1 numaralı göz alınır: 2 ve 5. flat iki satırı tek diziye indirir; 6 öğe olur.",
  ),
  t(
    "set-boyutu",
    "j06-map-ve-set",
    "Orta",
    `
const s = new Set([1, '1', 1, [1], [1]]);
console.log(s.size);`,
    ["4", "2", "5", "3"],
    "Yinelenen yalnız 1 sayısıdır. '1' farklı türdedir; iki [1] ise içerikleri aynı olsa da ayrı dizilerdir.",
  ),
  t(
    "ok-fonksiyonunda-this",
    "j06-this",
    "Zor",
    `
const kutu = {
  ad: 'K',
  yaz() { return [1, 2].map((x) => this.ad + x).join(' '); },
};
const baska = { ad: 'B', yaz: kutu.yaz };
console.log(kutu.yaz(), baska.yaz());`,
    [
      "K1 K2 B1 B2",
      "K1 K2 K1 K2",
      "B1 B2 B1 B2",
      "K1 K2 undefined1 undefined2",
    ],
    "Ok fonksiyonu this değerini içinde bulunduğu yaz çağrısından alır. yaz ikinci kez baska üzerinden çağrıldığı için this baska olur.",
  ),
  t(
    "donus-sirasi",
    "j06-ozyineleme",
    "Orta",
    `
const l = [];
function in_(n) {
  if (n === 0) return;
  l.push(n);
  in_(n - 1);
  l.push(n);
}
in_(2);
console.log(l.join(''));`,
    ["2112", "2121", "2211", "21"],
    "Önce 2 ve 1 eklenir. İçteki çağrı bitince 1'in ikinci satırı, en son dıştaki 2'nin ikinci satırı çalışır.",
  ),
  t(
    "ac-gozlu",
    "j07-duzenli-ifadeler",
    "Zor",
    `
const m = '<b>a</b><b>c</b>';
console.log(m.match(/<b>(.*)<\\/b>/)[1], m.match(/<b>(.*?)<\\/b>/)[1]);`,
    ["a</b><b>c a", "a a", "a c", "a a</b><b>c"],
    ".* olabildiğince çok karakter alır ve son </b> etiketine kadar gider. .*? en kısa eşleşmede durur.",
  ),
  t(
    "tasan-gun",
    "j07-tarih-ve-saat",
    "Orta",
    `
const t = new Date(Date.UTC(2026, 0, 31));
t.setUTCMonth(1);
console.log(t.toISOString().slice(0, 10));`,
    ["2026-03-03", "2026-02-28", "2026-02-31", "2026-01-31"],
    "2026 şubatı 28 gündür. 31 şubat olmadığı için fazla üç gün marta taşar.",
  ),
  t(
    "iki-depo",
    "j08-oturum-kaydi",
    "Kolay",
    `
localStorage.setItem('tema', 'koyu');
sessionStorage.setItem('tema', 'açık');
sessionStorage.removeItem('tema');
console.log(localStorage.getItem('tema'), sessionStorage.getItem('tema'));`,
    ["koyu null", "null null", "koyu açık", "koyu undefined"],
    "İki depo birbirinden ayrıdır; aynı ad çakışmaz. Bulunmayan kayıt için getItem null döndürür.",
  ),
  t(
    "yaris",
    "j09-zaman-asimi-ve-yeniden-deneme",
    "Orta",
    `
const bekle = (ms, x) => new Promise((r) => setTimeout(r, ms, x));
Promise.race([bekle(60, 'yanıt'), bekle(10, 'süre doldu')])
  .then((y) => console.log(y));`,
    ["süre doldu", "yanıt", "yanıt,süre doldu", "undefined"],
    "race ilk sonuçlanan sözü verir. Zaman aşımı bu yolla kurulur; yavaş olan iş kendiliğinden durmaz, yalnız sonucu kullanılmaz.",
  ),
  t(
    "seyreltme",
    "j09-geciktirme-ve-seyreltme",
    "Orta",
    `
let son = -Infinity;
const l = [];
const seyrelt = (an) => { if (an - son >= 100) { son = an; l.push(an); } };
[0, 40, 90, 110, 180, 215].forEach(seyrelt);
console.log(l.join(','));`,
    ["0,110,215", "0,90,180", "0,110,180", "215"],
    "Süre son çalışan andan sayılır. 0 çalışır, 110 çalışır; 180 yalnız 70 sonra gelir, 215 ise 105 sonra gelir.",
  ),
  t(
    "tembel-uretec",
    "j10-uretecler",
    "Zor",
    `
const l = [];
function* uret() { for (let i = 1; ; i++) { l.push(i); yield i * 10; } }
for (const x of uret()) if (x >= 30) break;
console.log(l.join(''));`,
    ["123", "1234", "3", "12"],
    "Döngü sonsuzdur ama üreteç yalnız istendikçe ilerler. Üçüncü değer 30 olunca döngü bırakılır; dördüncü hiç üretilmez.",
  ),
  t(
    "sinama-sayaci",
    "j11-birim-sinama",
    "Kolay",
    `
const kare = (x) => x * 2;
const sinamalar = [[2, 4], [0, 0], [3, 9]];
const kalan = sinamalar.filter(([g, b]) => kare(g) !== b);
console.log(kalan.length, kalan[0][0]);`,
    ["1 3", "0 2", "3 2", "2 0"],
    "Yanlış fonksiyon 2 ve 0 için rastlantıyla doğru sonuç verir; hatayı yalnız 3 yakalar. İyi sınama, yanlış çözümü ayıran değerleri seçer.",
  ),
  t(
    "sig-kopya",
    "j11-degismez-durum",
    "Zor",
    `
const a = { n: 1, ic: { n: 1 } };
const b = { ...a, n: 2 };
b.ic.n = 2;
console.log(a.n, a.ic.n);`,
    ["1 2", "1 1", "2 2", "2 1"],
    "... yalnız dış nesneyi kopyalar. İçteki nesne ortaktır; b üzerinden değişince a da değişmiş görünür.",
  ),
  t(
    "ic-dongu-sayisi",
    "j11-yavas-kodu-bulmak",
    "Kolay",
    `
let adim = 0;
const n = 5;
for (let i = 0; i < n; i++)
  for (let j = i + 1; j < n; j++) adim++;
console.log(adim);`,
    ["10", "25", "20", "15"],
    "Her çift bir kez karşılaştırılır: 4 + 3 + 2 + 1 = 10. n büyüdükçe bu sayı yaklaşık n karenin yarısı kadar artar.",
  ),
];
