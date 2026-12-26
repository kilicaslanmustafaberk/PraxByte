/** JavaScript soru bankası, dördüncü bölüm (0.9.5): az sorusu olan dersler. Yanıtlar çalıştırılarak denetlenir. */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const t = tahminKur("javascript", "Konsola ne yazılır?");
export const TAHMINLER_4: TahminSorusu[] = [
  t(
    "yorum-calismaz",
    "j00-javascript-nedir",
    "Kolay",
    `
console.log('bir');
// console.log('iki');
console.log('üç');`,
    ["bir\nüç", "bir\niki\nüç", "bir", "üç"],
    "// ile başlayan satır insanlar içindir; motor onu atlar. Öteki satırlar yukarıdan aşağıya çalışır.",
  ),
  t(
    "sabit-dizi-buyur",
    "j01-let-const-var",
    "Orta",
    `
const liste = [1];
liste.push(2);
console.log(liste.length);`,
    ["2", "1", "0", "3"],
    "const, adı başka değere bağlamayı engeller; dizinin içini dondurmaz. push aynı diziyi büyütür.",
  ),
  t(
    "ortak-case",
    "j03-switch",
    "Kolay",
    `
const gun = 'cumartesi';
switch (gun) {
  case 'cumartesi':
  case 'pazar':
    console.log('tatil');
    break;
  default:
    console.log('okul');
}`,
    ["tatil", "okul", "tatil\nokul", "cumartesi"],
    "Boş case bir alttakine geçer; iki gün aynı satırı paylaşır. break default'a düşmeyi önler.",
  ),
  t(
    "distaki-degisir",
    "j04-kapsam",
    "Orta",
    `
let n = 1;
{
  n = 5;
  let m = n;
}
function artir() { n += 1; }
artir();
console.log(n);`,
    ["6", "2", "1", "5"],
    "Blokta let yazılmadığı için dıştaki n değişir. artir fonksiyonu da aynı n'yi görür: 5 + 1.",
  ),
  t(
    "isi-iki-kez",
    "j04-callback",
    "Orta",
    `
const ikiKez = (is, x) => is(is(x));
console.log(ikiKez((n) => n + 3, 4));`,
    ["10", "7", "14", "11"],
    "Verilen iş önce 4'e, sonra çıkan 7'ye uygulanır. Fonksiyon bir değer gibi taşınmıştır.",
  ),
  t(
    "esitler-yerinde",
    "j05-siralama",
    "Orta",
    `
const l = ['kivi', 'nar', 'elma'];
l.sort((a, b) => a.length - b.length);
console.log(l.join(' '));`,
    ["nar kivi elma", "nar elma kivi", "kivi elma nar", "elma kivi nar"],
    "Uzunluğa göre sıralanır. kivi ile elma eşittir ve ilk sıraları korunur; alfabeye bakılmaz.",
  ),
  t(
    "yay-ve-say",
    "j06-yayma-ve-toplama",
    "Kolay",
    `
const a = [3, 9];
console.log(Math.max(...a, 5), [...a, 1].length);`,
    ["9 3", "5 2", "9 2", "3 3"],
    "Üç nokta dizinin öğelerini tek tek koyar: Math.max(3, 9, 5) ve [3, 9, 1].",
  ),
  t(
    "sayi-ve-metin-anahtar",
    "j06-map-ve-set",
    "Orta",
    `
const m = new Map();
m.set(1, 'a');
m.set('1', 'b');
console.log(m.size, m.get(1));`,
    ["2 a", "1 b", "2 b", "1 a"],
    "Map anahtarın türünü de ayırır; 1 ile '1' iki ayrı anahtardır. Düz nesnede ikisi aynı alana yazılırdı.",
  ),
  t(
    "zincirleme-metot",
    "j06-this",
    "Orta",
    `
const s = {
  n: 0,
  ekle(x) {
    this.n += x;
    return this;
  },
};
console.log(s.ekle(2).ekle(3).n);`,
    ["5", "2", "3", "0"],
    "Metot nesnenin kendisini döndürdüğü için ikinci ekle aynı nesnede çalışır: 2 + 3.",
  ),
  t(
    "basamaklari-topla",
    "j06-ozyineleme",
    "Orta",
    `
const topla = (n) => n < 10 ? n : (n % 10) + topla(Math.floor(n / 10));
console.log(topla(385));`,
    ["16", "385", "13", "8"],
    "Her çağrı son basamağı ayırır, kalan sayıyı yeniden sorar: 5 + 8 + 3. Tek basamak kalınca durur.",
  ),
  t(
    "ikinci-grup",
    "j07-duzenli-ifadeler",
    "Orta",
    `
const e = '2026-12'.match(/(\\d+)-(\\d+)/);
console.log(e[2], e.length);`,
    ["12 3", "2026 2", "12 2", "2026-12 3"],
    "Sonucun ilk öğesi eşleşmenin bütünü, sonrakiler ayraç içindeki gruplardır: üç öğe, ikinci grup 12.",
  ),
  t(
    "uc-sira",
    "j09-asenkron",
    "Orta",
    `
setTimeout(() => console.log('A'), 20);
setTimeout(() => console.log('B'), 0);
console.log('C');`,
    ["C\nB\nA", "A\nB\nC", "B\nC\nA", "C\nA\nB"],
    "Zamanlayıcılar, 0 verilse bile, çalışan kod bitince sıraya girer. Sonra süresi kısa olan önce gelir.",
  ),
  t(
    "yalniz-degisen-yeni",
    "j11-degismez-durum",
    "Zor",
    `
const a = [{ n: 1 }, { n: 2 }];
const b = a.map((x) => (x.n === 2 ? { ...x, n: 9 } : x));
console.log(a[1].n, b[1].n, a[0] === b[0]);`,
    ["2 9 true", "9 9 true", "2 9 false", "2 2 true"],
    "Değişen öğe için yeni nesne yapılır, eskisi 2 kalır. Değişmeyen öğe iki dizide de aynı nesnedir.",
  ),
  t(
    "durumdan-bakiye",
    "j11-bitirme-projesi",
    "Orta",
    `
const kayitlar = [
  { tur: 'gelir', tutar: 50 },
  { tur: 'gider', tutar: 20 },
  { tur: 'gider', tutar: 5 },
];
const bakiye = kayitlar.reduce(
  (t, k) => (k.tur === 'gelir' ? t + k.tutar : t - k.tutar), 0);
console.log(bakiye);`,
    ["25", "75", "50", "-25"],
    "Bakiye ayrıca saklanmaz, kayıtlardan hesaplanır: 50 - 20 - 5. Böylece liste ile bakiye birbirinden ayrılamaz.",
  ),
];
