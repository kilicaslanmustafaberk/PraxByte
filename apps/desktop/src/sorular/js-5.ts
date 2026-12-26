/** JavaScript soru bankası, beşinci bölüm (0.9.6): az sorusu olan dersler. Yanıtlar çalıştırılarak denetlenir. */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const t = tahminKur("javascript", "Konsola ne yazılır?");
export const TAHMINLER_5: TahminSorusu[] = [
  t(
    "ok-tek-ifade",
    "j04-ok-fonksiyonlari",
    "Kolay",
    `
const kare = (n) => n * n;
const kup = (n) => { n * n * n; };
console.log(kare(2), kup(2));`,
    ["4 undefined", "4 8", "undefined 8", "4 0"],
    "Süslü parantezli gövdede return yazılmazsa fonksiyon undefined döndürür. Tek ifadeli ok fonksiyonu sonucu kendiliğinden döndürür.",
  ),
  t(
    "bildirim-one-alinir",
    "j04-hoisting",
    "Orta",
    `
console.log(topla(2, 3));
function topla(a, b) {
  return a + b;
}`,
    ["5", "undefined", "ReferenceError", "23"],
    "function bildirimi gövdesiyle birlikte öne alınır; bu yüzden yazıldığı satırdan önce çağrılabilir. const ile tanımlansaydı hata olurdu.",
  ),
  t(
    "bos-metin-yanlis",
    "j05-map-filter-reduce",
    "Orta",
    `
const l = ['', '0', ' ', 0, null];
console.log(l.filter(Boolean).length);`,
    ["2", "3", "1", "4"],
    "Boş metin, 0 ve null yanlış sayılır. '0' ile tek boşluk ise dolu metindir; ikisi listede kalır.",
  ),
  t(
    "ic-dizi-boyu",
    "j05-ic-ice-diziler",
    "Kolay",
    `
const salon = [[1, 2, 3], [4], []];
console.log(salon.length, salon[1].length);`,
    ["3 1", "4 1", "3 4", "2 3"],
    "Dış dizide üç eleman vardır; boş dizi de elemandır. İkinci elemanın kendi uzunluğu 1'dir.",
  ),
  t(
    "gun-farki",
    "j07-tarih-ve-saat",
    "Orta",
    `
const a = Date.UTC(2026, 1, 27);
const b = Date.UTC(2026, 2, 2);
console.log((b - a) / 86400000);`,
    ["3", "2", "4", "5"],
    "Aylar 0'dan sayılır: 1 şubat, 2 marttır. 2026 şubatı 28 gündür; 27 şubattan 2 marta üç gün vardır.",
  ),
  t(
    "kayit-anahtar-silme",
    "j08-yerel-kayit",
    "Orta",
    `
localStorage.setItem('ad', 'Ece');
localStorage.removeItem('ad');
console.log(localStorage.getItem('ad'));`,
    ["null", "undefined", "''", "Ece"],
    "getItem, bulunmayan anahtar için undefined değil null döndürür. Kodda ?? ile yedek değer verilebilir.",
  ),
  t(
    "json-tarih-metin",
    "j08-oturum-kaydi",
    "Zor",
    `
const s = JSON.stringify({ x: undefined, y: null });
sessionStorage.setItem('k', s);
console.log(sessionStorage.getItem('k'));`,
    ['{"y":null}', '{"x":null,"y":null}', "{}", "[object Object]"],
    "JSON'da undefined yoktur; o alan yazılmaz. null ise geçerli bir JSON değeridir ve korunur.",
  ),
  t(
    "zamanlayici-son",
    "j09-olay-dongusu",
    "Orta",
    `
setTimeout(() => console.log('zaman'), 0);
for (let i = 0; i < 2; i++) console.log(i);
console.log('son');`,
    [
      "0\n1\nson\nzaman",
      "zaman\n0\n1\nson",
      "0\n1\nzaman\nson",
      "0\nzaman\n1\nson",
    ],
    "0 milisaniye hemen demek değildir. Zamanlayıcının işi ancak çalışan kodun tamamı bitince sıraya girer.",
  ),
  t(
    "yeniden-deneme-sayisi",
    "j09-zaman-asimi-ve-yeniden-deneme",
    "Orta",
    `
let sayi = 0;
async function is() {
  sayi++;
  if (sayi < 3) throw new Error('olmadı');
  return 'oldu';
}
async function dene(kez) {
  for (let i = 0; i < kez; i++) {
    try { return await is(); } catch {}
  }
  return 'vazgeçti';
}
dene(5).then((s) => console.log(s, sayi));`,
    ["oldu 3", "oldu 5", "vazgeçti 5", "olmadı 3"],
    "İlk iki deneme hata verir, üçüncüsü başarır. return döngüyü bitirdiği için kalan iki deneme yapılmaz.",
  ),
  t(
    "geciktirme-son-deger",
    "j09-geciktirme-ve-seyreltme",
    "Zor",
    `
let z;
function ara(metin) {
  clearTimeout(z);
  z = setTimeout(() => console.log(metin), 20);
}
ara('k');
ara('ki');
ara('kitap');`,
    ["kitap", "k\nki\nkitap", "k", "ki"],
    "Her çağrı bekleyen işi iptal edip yenisini kurar. Yalnız son çağrının zamanlayıcısı çalışmaya kalır.",
  ),
  t(
    "uretec-yayma",
    "j10-uretecler",
    "Orta",
    `
function* cift(son) {
  for (let i = 2; i <= son; i += 2) yield i;
}
console.log([...cift(7)].join('-'));`,
    ["2-4-6", "2-4-6-8", "1-2-3", "7"],
    "Üç nokta, üreteç bitene kadar değer ister. 8, 7'den büyük olduğu için döngü 6'da biter.",
  ),
  t(
    "beklenen-hata",
    "j11-birim-sinama",
    "Zor",
    `
function firlatirMi(f) {
  try { f(); return false; } catch { return true; }
}
console.log(firlatirMi(() => null.x), firlatirMi(() => ({}).x));`,
    ["true false", "true true", "false false", "false true"],
    "null üzerinde özellik okumak TypeError verir. Boş nesnede olmayan özellik ise hata değil undefined döndürür.",
  ),
  t(
    "kume-ile-arama",
    "j11-yavas-kodu-bulmak",
    "Orta",
    `
let bakilan = 0;
const l = [5, 8, 2, 9];
l.some((x) => { bakilan++; return x === 8; });
console.log(bakilan);`,
    ["2", "4", "1", "8"],
    "some, koşul ilk kez doğru olunca durur. 5 ve 8'e bakılır; geri kalanlar gezilmez.",
  ),
  t(
    "kacirma-sirasi",
    "j11-guvenli-kod",
    "Zor",
    `
const k = (s) => s.replaceAll('<', '&lt;').replaceAll('&', '&amp;');
console.log(k('<b>'));`,
    ["&amp;lt;b>", "&lt;b>", "<b>", "&lt;b&gt;"],
    "Sıra yanlış: önce < kaçırılmış, sonra eklenen & yeniden kaçırılmış. & işareti her zaman ilk değiştirilmelidir.",
  ),
  t(
    "form-sayi-toplama",
    "j08-formlar",
    "Orta",
    `
const adet = '2';
const ek = '3';
console.log(adet + ek, Number(adet) + Number(ek));`,
    ["23 5", "5 5", "23 23", "5 23"],
    "Form alanının değeri her zaman metindir. + iki metni birleştirir; toplamak için önce sayıya çevrilir.",
  ),
  t(
    "durum-degismez",
    "j11-uygulama-kurmak",
    "Zor",
    `
const eski = { filtre: 'hepsi', isler: ['a'] };
const yeni = { ...eski, isler: [...eski.isler, 'b'] };
console.log(eski.isler.length, yeni.isler.length, yeni.filtre);`,
    ["1 2 hepsi", "2 2 hepsi", "1 2 undefined", "1 1 hepsi"],
    "Yeni durum eskisini değiştirmeden kurulur. Yayılan alanlar kopyalanır; isler için ayrıca yeni dizi oluşturulur.",
  ),
  t(
    "tur-typeof",
    "j00-javascript-nedir",
    "Kolay",
    `
console.log('2' * 3);
console.log('2' + 3);`,
    ["6\n23", "6\n5", "23\n23", "NaN\n23"],
    "Çarpma metni sayıya çevirir. + işleminde taraflardan biri metinse sonuç birleştirilmiş metin olur.",
  ),
];
