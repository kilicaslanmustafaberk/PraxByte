/**
 * Karşılaştırmaların JavaScript yanı (0.9.5). Anahtar, karşılaştırmanın kimliğidir. `sonuc`, kodun konsol
 * çıktısıdır ve tools/egitim/js-dogrula.mjs ile çalıştırılarak denetlenir.
 */
import type { Yaklasim } from "./karsilastirmalar.ts";

const y = (
  ders: string,
  aciklama: string,
  kod: string,
  sonuc: string,
): Yaklasim => ({
  aciklama,
  kod: kod.split("\n"),
  sonuc,
  ders: `javascript.${ders}`,
});

export const JS_YAKLASIMLARI: Record<string, Yaklasim> = {
  degiskenler: y(
    "j01-let-const-var",
    "let ile ad verilir; tür yazılmaz ve değer sonradan başka türden olabilir.",
    "let yas = 20;\nyas = yas + 1;\nconsole.log(yas);",
    "21",
  ),
  "veri-turleri": y(
    "j01-veri-turleri",
    "Tür değişkene değil değere aittir. Tam ve ondalıklı sayılar aynı number türündedir.",
    "console.log(typeof 5, typeof 5.5, typeof 'a');",
    "number number string",
  ),
  sabitler: y(
    "j01-let-const-var",
    "const ada yeniden değer verilmesini engeller; nesnenin içi yine değişebilir.",
    "const kdv = 20;\nconsole.log(100 + (100 * kdv) / 100);",
    "120",
  ),
  "sayilarin-bellekte-tutulmasi": y(
    "j02-operatorler",
    "number her zaman 64 bit ondalıklı sayıdır. Tam sayılar 2 üzeri 53'e kadar kesin tutulur, sonrası için BigInt gerekir.",
    "console.log(Number.MAX_SAFE_INTEGER);\nconsole.log(2 ** 53 === 2 ** 53 + 1);",
    "9007199254740991\ntrue",
  ),
  karsilastirma: y(
    "j02-esitlik",
    "=== türü de karşılaştırır. == önce türleri birbirine çevirir ve şaşırtabilir.",
    "console.log(5 === 5, '5' == 5, '5' === 5);",
    "true true false",
  ),
  kosullar: y(
    "j03-if-else",
    "Yazım C++ ile aynıdır; koşulda sayı ve metin de doğru ya da yanlış sayılır.",
    "const not = 65;\nif (not >= 50) console.log('Geçti');\nelse console.log('Kaldı');",
    "Geçti",
  ),
  donguler: y(
    "j03-for",
    "Sayaçlı for C++ ile aynıdır. Diziyi gezmek için for...of vardır.",
    "for (let i = 1; i <= 3; i++) console.log(i);",
    "1\n2\n3",
  ),
  "fonksiyon-ve-yordam": y(
    "j04-fonksiyonlar",
    "Parametre ve dönüş türü yazılmaz. Fonksiyon bir değerdir; değişkende saklanabilir.",
    "function kare(n) {\n  return n * n;\n}\nconsole.log(kare(4));",
    "16",
  ),
  "deger-aktarma": y(
    "j06-basvuru-ve-kopya",
    "Sayı ve metin kopyalanır. Nesne ve dizide başvurunun kopyası gider; içindeki değişiklik dışarıdan görülür.",
    "const artir = (n, l) => {\n  n++;\n  l.push(9);\n};\nlet a = 1;\nconst d = [];\nartir(a, d);\nconsole.log(a, d.length);",
    "1 1",
  ),
  "bellek-yonetimi": y(
    "j10-siniflar",
    "Bellek elle geri verilmez. Hiçbir yerden ulaşılamayan nesneyi çöp toplayıcı temizler; ne zaman yapacağı belli değildir.",
    "let kutu = { ad: 'geçici' };\nkutu = null;\nconsole.log(kutu);",
    "null",
  ),
  "tamsayi-bolmesi": y(
    "j02-operatorler",
    "Bölme her zaman ondalıklı sonuç verir. Tam bölüm için Math.trunc kullanılır.",
    "console.log(7 / 2, Math.trunc(7 / 2), 7 % 2);",
    "3.5 3 1",
  ),
  "metin-karsilastirma": y(
    "j07-metin-islemleri",
    "=== metinleri içerikleriyle karşılaştırır; büyük ve küçük harf ayrıdır. Türkçe sıralama için localeCompare gerekir.",
    "console.log('Elma' === 'elma');\nconsole.log('çay'.localeCompare('dut', 'tr') < 0);",
    "false\ntrue",
  ),
  "veri-saklama": y(
    "j08-yerel-kayit",
    "Değişkenler sayfa kapanınca gider. localStorage metin olarak saklar.",
    "localStorage.setItem('tema', 'koyu');\nconsole.log(localStorage.getItem('tema'));",
    "koyu",
  ),
  "hata-yonetimi": y(
    "j07-hata-yonetimi",
    "throw ile fırlatılır, tek catch bütün türleri yakalar. finally her durumda çalışır.",
    "try {\n  throw new Error('Tutar eksi');\n} catch (e) {\n  console.log(e.message);\n}",
    "Tutar eksi",
  ),
  "mantiksal-islemler": y(
    "j02-mantiksal",
    "&& ve || true ya da false değil, işlenenlerden birini döndürür. Bit işlemleri & ve | ile yapılır.",
    "console.log(12 > 5 && 10 > 5, 12 & 10);\nconsole.log('' || 'boş');",
    "true 8\nboş",
  ),
  "en-buyuk": y(
    "j05-map-filter-reduce",
    "Hazır Math.max ayrı değerler ister; dizi üç noktayla açılır.",
    "const l = [4, 9, 2];\nconsole.log(Math.max(...l));",
    "9",
  ),
  "kosullu-sayma": y(
    "j05-map-filter-reduce",
    "Uyanlar filter ile seçilir, uzunluğu alınır.",
    "const notlar = [40, 70, 90];\nconsole.log(notlar.filter((n) => n >= 50).length);",
    "2",
  ),
  "yer-degistirme": y(
    "j06-parcalama",
    "Parçalama ile ara değişken gerekmez.",
    "let a = 3;\nlet b = 7;\n[a, b] = [b, a];\nconsole.log(a, b);",
    "7 3",
  ),
  "tek-cift": y(
    "j02-operatorler",
    "% kalanı verir; eksi sayıda kalan da eksi olur.",
    "console.log(7 % 2 === 0, 8 % 2 === 0);",
    "false true",
  ),
  "cok-secenek": y(
    "j03-switch",
    "switch metinle de çalışır ve === ile karşılaştırır. break unutulursa sonraki duruma geçilir.",
    "const gun = 'cmt';\nswitch (gun) {\n  case 'cmt':\n  case 'paz':\n    console.log('Hafta sonu');\n    break;\n  default:\n    console.log('Hafta içi');\n}",
    "Hafta sonu",
  ),
  "erken-cikis": y(
    "j05-dizi-metotlari",
    "find ilk uyanı bulunca durur; döngüde break aynı işi yapar.",
    "console.log([3, 8, 12].find((n) => n > 5));",
    "8",
  ),
  "metin-uzunlugu": y(
    "j07-metin-islemleri",
    "length 16 bitlik birimleri sayar. Türkçe harfler 1, emojilerin çoğu 2 sayılır.",
    "console.log('çığ'.length);",
    "3",
  ),
  "metin-birlestirme": y(
    "j00-konsol",
    "+ birleştirir; şablon metin değerleri araya yerleştirir.",
    "const ad = 'Ada';\nconsole.log(`Merhaba ${ad}`);",
    "Merhaba Ada",
  ),
  "buyuk-harf": y(
    "j07-metin-islemleri",
    "toLocaleUpperCase('tr') i harfini İ yapar; düz toUpperCase I verir.",
    "console.log('izmir'.toLocaleUpperCase('tr'));",
    "İZMİR",
  ),
  kopyalama: y(
    "j06-basvuru-ve-kopya",
    "Atama diziyi kopyalamaz; üç nokta yeni dizi oluşturur, iç nesneler yine ortaktır.",
    "const a = [1, 2];\nconst b = [...a];\nb.push(3);\nconsole.log(a.length, b.length);",
    "2 3",
  ),
  "sona-ekleme": y(
    "j05-diziler",
    "Dizi kendiliğinden büyür; push yeni uzunluğu döndürür.",
    "const l = ['a'];\nl.push('b');\nconsole.log(l);",
    "[ 'a', 'b' ]",
  ),
  "bos-deger": y(
    "j01-veri-turleri",
    "İki boş değer vardır: undefined değer verilmediğini, null bilerek boş bırakıldığını anlatır.",
    "let x;\nconsole.log(x, x ?? 'yok');",
    "undefined yok",
  ),
  ortalama: y(
    "j05-map-filter-reduce",
    "Toplam reduce ile bulunur. Boş dizide 0 / 0 NaN verir; önce uzunluğu denetle.",
    "const l = [70, 80, 95];\nconst t = l.reduce((a, b) => a + b, 0);\nconsole.log((t / l.length).toFixed(2));",
    "81.67",
  ),
  "bit-isaretleri": y(
    "j02-operatorler",
    "Bit işlemleri sayıyı 32 bit işaretli tam sayıya çevirerek çalışır.",
    "const OKU = 1;\nconst YAZ = 2;\nconst izin = OKU | YAZ;\nconsole.log(izin, (izin & YAZ) !== 0);",
    "3 true",
  ),
  ozyineleme: y(
    "j04-fonksiyonlar",
    "Yazım C++ ile aynıdır. Çok derin çağrıda RangeError oluşur.",
    "const f = (n) => (n <= 1 ? 1 : n * f(n - 1));\nconsole.log(f(5));",
    "120",
  ),
  "tekrarlari-atma": y(
    "j06-yayma-ve-toplama",
    "Set her değeri bir kez tutar ve eklenme sırasını korur.",
    "console.log([...new Set([3, 1, 3, 2, 1])]);",
    "[ 3, 1, 2 ]",
  ),
  "gruplayip-toplama": y(
    "j06-nesneler",
    "Anahtarı grup olan bir nesnede biriktirilir.",
    "const l = [['A', 5], ['B', 3], ['A', 2]];\nconst t = {};\nfor (const [g, n] of l) t[g] = (t[g] ?? 0) + n;\nconsole.log(t);",
    "{ A: 7, B: 3 }",
  ),
  siralama: y(
    "j05-siralama",
    "Karşılaştırma fonksiyonu verilmezse sayılar bile metin gibi sıralanır.",
    "console.log([10, 9, 2].sort());\nconsole.log([10, 9, 2].sort((a, b) => a - b));",
    "[ 10, 2, 9 ]\n[ 2, 9, 10 ]",
  ),
};
