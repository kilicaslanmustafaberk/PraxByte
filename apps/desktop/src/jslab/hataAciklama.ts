import { cev } from "../dil/index.ts";
/**
 * JavaScript hata iletilerinin Türkçe açıklaması (0.9.5). Motorun (QuickJS) ve tarayıcıların (V8) yazımı farklıdır;
 * öğrenci tarayıcıda aldığı iletiyi de yapıştırabildiği için ikisi de tanınır. Sıra önemlidir: ilk uyan kullanılır.
 */
export interface JsAciklama {
  id: string;
  kalip: RegExp;
  ad: string;
  anlam: string;
  neden: string;
  yanlis: string;
  dogru: string;
  ders: string;
}
const d = (
  id: string,
  kalip: RegExp,
  ad: string,
  anlam: string,
  neden: string,
  yanlis: string,
  dogru: string,
  ders: string,
): JsAciklama => ({
  id,
  kalip,
  ad,
  anlam,
  neden,
  yanlis,
  dogru,
  ders: `javascript.${ders}`,
});

export const JS_HATALARI: readonly JsAciklama[] = [
  d(
    "tdz",
    /Cannot access '?([\w$]+)'? before initialization|(?!this\b)\b([\w$]+) is not initialized/,
    cev("Değişken, tanımından önce kullanıldı"),
    cev("let ve const ile kurulan ad, tanım satırına gelinmeden okunamaz."),
    cev(
      "Kullanan satır tanımın üstünde kalmış ya da iç blokta aynı adla yeni bir değişken tanımlanmış olabilir.",
    ),
    "console.log(puan);\nlet puan = 10;",
    "let puan = 10;\nconsole.log(puan);",
    "j04-hoisting",
  ),
  d(
    "tanimsiz",
    /([\w$]+) is not defined/,
    cev("Tanımlanmamış ad"),
    cev("Bu adla bir değişken ya da fonksiyon bulunamadı."),
    cev(
      "Ad farklı harflerle yazılmış, tanım unutulmuş ya da ad başka bir bloğun içinde kalmış olabilir. JavaScript büyük ve küçük harfi ayırır.",
    ),
    "const toplam = 5;\nconsole.log(Toplam);",
    "const toplam = 5;\nconsole.log(toplam);",
    "j04-kapsam",
  ),
  d(
    "bos-ozellik",
    /cannot read propert(?:y|ies) (?:'([^']+)' )?of (undefined|null)(?: \(reading '([^']+)'\))?|cannot set propert(?:y|ies) (?:'([^']+)' )?of (undefined|null)/i,
    cev("Değeri olmayan bir şeyin özelliği istendi"),
    cev(
      "Noktanın solundaki ifade undefined ya da null; bunların özelliği yoktur.",
    ),
    cev(
      "Aranan öğe bulunamamış, dizinin dışındaki bir sıra okunmuş ya da özellik adı yanlış yazılmış olabilir. Noktanın solundaki değeri console.log ile yazdır.",
    ),
    "const kisi = {};\nconsole.log(kisi.adres.sehir);",
    "const kisi = {};\nconsole.log(kisi.adres?.sehir);",
    "j06-nesneler",
  ),
  d(
    "islev-degil",
    /not a function/,
    cev("Fonksiyon olmayan bir şey çağrıldı"),
    cev("Parantez açılan ifadenin değeri fonksiyon değil."),
    cev(
      "Metot adı yanlış yazılmış, dizide olan bir metot başka türde çağrılmış ya da fonksiyon adı bir değişkenle ezilmiş olabilir.",
    ),
    "const ad = 'Ada';\nconsole.log(ad.push('n'));",
    "const ad = 'Ada';\nconsole.log(ad.concat('n'));",
    "j04-fonksiyonlar",
  ),
  d(
    "const",
    /Assignment to constant variable|'?([\w$]+)'? is read-only/,
    cev("const ile kurulan ada yeniden atama yapıldı"),
    cev("const adı bir kez değer alır; sonra başka değere bağlanamaz."),
    cev(
      "Değeri değişecekse let kullan. const bir dizinin içine push ile eklemek ise serbesttir; ad yine aynı diziyi gösterir.",
    ),
    "const adet = 1;\nadet = 2;",
    "let adet = 1;\nadet = 2;",
    "j01-let-const-var",
  ),
  d(
    "yeniden-tanim",
    /has already been declared|redeclaration of|invalid redefinition/,
    cev("Aynı ad iki kez tanımlandı"),
    cev("Aynı kapsamda let ya da const ile aynı ad ikinci kez kurulamaz."),
    cev("Yalnız değeri değiştirmek istiyorsan başındaki let sözcüğünü sil."),
    "let n = 1;\nlet n = 2;",
    "let n = 1;\nn = 2;",
    "j01-let-const-var",
  ),
  d(
    "const-degersiz",
    /Missing initializer in const|missing initializer/,
    cev("const değer almadan tanımlandı"),
    cev("const ile kurulan ada tanım satırında değer verilmelidir."),
    cev("Değeri sonra belli olacaksa let kullan."),
    "const oran;\noran = 2;",
    "const oran = 2;",
    "j01-let-const-var",
  ),
  d(
    "json",
    /in JSON at|is not valid JSON|JSON input|JSON\.parse|unexpected (?:token|character|data|end)[^\n]*JSON/i,
    cev("Metin geçerli bir JSON değil"),
    cev("JSON.parse verilen metni çözemedi."),
    cev(
      "JSON'da özellik adları çift tırnakla yazılır, tek tırnak ve sondaki fazla virgül kabul edilmez. Metin boş da olabilir.",
    ),
    "JSON.parse(\"{'ad': 'Ada'}\");",
    'JSON.parse(\'{"ad": "Ada"}\');',
    "j07-json",
  ),
  d(
    "await",
    /await is only valid|unexpected 'await'|await.*(?:async|module)/,
    cev("await, async olmayan yerde kullanıldı"),
    cev(
      "await yalnız async fonksiyonların içinde ve modüllerin en dışında yazılabilir.",
    ),
    cev("Kullandığın fonksiyonun başına async ekle."),
    "function al() {\n  const y = await veri();\n}",
    "async function al() {\n  const y = await veri();\n}",
    "j09-async-await",
  ),
  d(
    "yigin",
    /Maximum call stack|stack overflow/i,
    cev("Fonksiyon kendini sonsuza kadar çağırdı"),
    cev("İç içe çağrı sayısı sınırı aştı."),
    cev(
      "Özyinelemeli fonksiyonda durma koşulu eksik ya da koşula hiç ulaşılmıyor.",
    ),
    "function say(n) {\n  return say(n - 1);\n}\nsay(3);",
    "function say(n) {\n  if (n === 0) return 0;\n  return say(n - 1);\n}\nsay(3);",
    "j04-fonksiyonlar",
  ),
  d(
    "dizi-boyu",
    /Invalid array length/i,
    cev("Geçersiz dizi uzunluğu"),
    cev("Dizinin uzunluğu eksi ya da tam sayı olmayan bir değer olamaz."),
    cev("Uzunluğu veren hesabın sonucunu yazdırıp denetle."),
    "const l = new Array(-1);",
    "const l = new Array(3).fill(0);",
    "j05-diziler",
  ),
  d(
    "yinelenemez",
    /is not iterable|not iterable/,
    cev("Sırayla gezilemeyen bir değer kullanıldı"),
    cev(
      "for...of, yayma (...) ve dizi parçalama yalnız dizi, metin, Map ve Set gibi değerlerle çalışır.",
    ),
    cev(
      "Bir nesneyi gezmek için Object.entries, Object.keys ya da Object.values kullan.",
    ),
    "const kisi = { ad: 'Ada' };\nfor (const x of kisi) console.log(x);",
    "const kisi = { ad: 'Ada' };\nfor (const [k, v] of Object.entries(kisi)) console.log(k, v);",
    "j06-nesneler",
  ),
  d(
    "new",
    /cannot be invoked without 'new'|class constructors must be invoked with 'new'/i,
    cev("Sınıf, new olmadan çağrıldı"),
    cev("Sınıftan nesne üretmek için new gerekir."),
    cev("Sınıf adının önüne new yaz."),
    "class Kasa {}\nconst k = Kasa();",
    "class Kasa {}\nconst k = new Kasa();",
    "j10-siniflar",
  ),
  d(
    "super",
    /Must call super constructor|'?this'? (?:is not initialized|must be)|super\(\) (?:must|has)/i,
    cev("Türetilen sınıfta super çağrılmadı"),
    cev(
      "Alt sınıfın constructor bölümünde this kullanılmadan önce super(...) çalışmalıdır.",
    ),
    cev("constructor bölümünün ilk satırına super(...) ekle."),
    "class A {}\nclass B extends A {\n  constructor() {\n    this.x = 1;\n  }\n}\nnew B();",
    "class A {}\nclass B extends A {\n  constructor() {\n    super();\n    this.x = 1;\n  }\n}\nnew B();",
    "j10-kalitim",
  ),
  d(
    "bigint",
    /cannot convert (?:a )?BigInt|Cannot mix BigInt|BigInt.*number/i,
    cev("BigInt ile sayı aynı işlemde kullanıldı"),
    cev("10n gibi bir BigInt, sıradan sayıyla doğrudan işleme giremez."),
    cev("İki yanı aynı türe çevir."),
    "console.log(10n + 5);",
    "console.log(10n + 5n);",
    "j01-veri-turleri",
  ),
  d(
    "modul",
    /adlı dosya yok|could not load module|Failed to resolve module/i,
    cev("İçe aktarılan dosya bulunamadı"),
    cev("import satırındaki adla bir dosya yok."),
    cev(
      "Laboratuvarda her dosya “// === ad.js ===” satırıyla başlar; import satırında ./ad.js yazılır.",
    ),
    "import { topla } from './hesap.js';",
    "// === hesap.js ===\nexport const topla = (a, b) => a + b;\n// === ana.js ===\nimport { topla } from './hesap.js';\nconsole.log(topla(1, 2));",
    "j10-moduller",
  ),
  d(
    "disa-aktarim",
    /Could not find export|does not provide an export/i,
    cev("Dosya bu adı dışarı vermiyor"),
    cev("İçe aktarılan ad, öteki dosyada export ile verilmemiş."),
    cev("Adın yazımını denetle; default dışa aktarım süslü ayraçsız alınır."),
    "// === a.js ===\nexport const x = 1;\n// === ana.js ===\nimport { y } from './a.js';",
    "// === a.js ===\nexport const x = 1;\n// === ana.js ===\nimport { x } from './a.js';\nconsole.log(x);",
    "j10-moduller",
  ),
  d(
    "getirme",
    /Failed to fetch|NetworkError/,
    cev("Sunucuya ulaşılamadı"),
    cev("fetch isteği yanıt alamadan bitti."),
    cev(
      "Laboratuvarda gerçek internet yoktur; yalnız https://ornek.praxbyte/ adresindeki örnek veriler kullanılabilir. Gerçek sayfada adres yanlış ya da bağlantı kopuk olabilir.",
    ),
    "async function getir() {\n  await fetch('https://example.com/veri.json');\n}\ngetir();",
    "async function getir() {\n  await fetch('https://ornek.praxbyte/urunler.json');\n}\ngetir();",
    "j09-fetch",
  ),
  d(
    "secici",
    /geçerli bir seçici değil|is not a valid selector/,
    cev("Seçici yazımı hatalı"),
    cev("querySelector verilen metni bir CSS seçicisi olarak okuyamadı."),
    cev("Kimlik için #ad, sınıf için .ad yazılır."),
    "document.querySelector('#');",
    "document.querySelector('#liste');",
    "j08-dom",
  ),
  d(
    "kapanmamis-tirnak",
    /unexpected end of string|Invalid or unexpected token|unterminated (?:string|template)/i,
    cev("Tırnak kapanmamış"),
    cev("Metin başladı ama bitişi bulunamadı; program hiç başlamadı."),
    cev(
      "Metni hangi işaretle açtıysan onunla kapat. Tek ve çift tırnak satır sonunu aşamaz; çok satırlı metin için ters tırnak kullan.",
    ),
    "console.log('Merhaba);",
    "console.log('Merhaba');",
    "j00-ilk-program",
  ),
  d(
    "yarim-kod",
    /Unexpected end of input|unexpected token in expression: ''|missing \) after/i,
    cev("Kod yarım kalmış"),
    cev("Açılan bir ayraç kapanmadan kod bitti; program hiç başlamadı."),
    cev(
      "Her (, [ ve { için bir kapatan olmalı. Eksik olan çoğu zaman son satırda değil, daha yukarıdaki bir bloktadır.",
    ),
    "if (true) {\n  console.log('evet');",
    "if (true) {\n  console.log('evet');\n}",
    "j00-ilk-program",
  ),
  d(
    "fazla-ayrac",
    /unexpected token in expression: '[)\]}]'/i,
    cev("Ayraç fazla ya da önü eksik"),
    cev("Kapatan ayraç beklenmeyen yerde; program hiç başlamadı."),
    cev(
      "Karşılığı olmayan bir ayraç olabilir ya da hemen öncesinde bir değer eksik kalmıştır. Ayraçları içten dışa eşleştir.",
    ),
    "console.log('evet');\n}",
    "console.log('evet');",
    "j00-ilk-program",
  ),
  d(
    "atama-solu",
    /invalid assignment left-hand side|Invalid left-hand side in assignment/i,
    cev("Atamanın solunda değişken yok"),
    cev("Tek = değer atar ve solunda bir değişken ister."),
    cev("Karşılaştırmak istediysen === yaz."),
    "if (1 = 2) console.log('eşit');",
    "if (1 === 2) console.log('eşit');",
    "j02-esitlik",
  ),
  d(
    "sayi-yazimi",
    /invalid number literal|numeric literal/i,
    cev("Sayı ya da ad yanlış yazılmış"),
    cev("Rakamla başlayan bir sözcük sayı sayılır; harfle sürünce okunamaz."),
    cev(
      "Değişken adı rakamla başlayamaz. Sayının metodunu çağırırken önce değişkene koy ya da ayraç kullan.",
    ),
    "let 1puan = 3;",
    "let puan1 = 3;",
    "j01-let-const-var",
  ),
  d(
    "yersiz-return",
    /return not in a function|Illegal return/i,
    cev("return, fonksiyonun dışında"),
    cev("return yalnız bir fonksiyonun içinde değer döndürür."),
    cev(
      "Fonksiyonu kapatan } erken gelmiş olabilir. Yalnız ekrana yazmak istiyorsan console.log kullan.",
    ),
    "return 5;",
    "function bes() {\n  return 5;\n}\nconsole.log(bes());",
    "j04-fonksiyonlar",
  ),
  d(
    "yersiz-break",
    /(?:break|continue) must be inside|Illegal (?:break|continue)/i,
    cev("break ya da continue döngünün dışında"),
    cev("Bu komutlar yalnız bir döngünün, break ayrıca switch'in içindedir."),
    cev(
      "Döngüyü kapatan } erken gelmiş olabilir. forEach bir döngü değil fonksiyondur; içinde break kullanılamaz, for...of kullan.",
    ),
    "[1, 2].forEach((x) => {\n  if (x === 1) break;\n});",
    "for (const x of [1, 2]) {\n  if (x === 1) break;\n}",
    "j03-for",
  ),
  d(
    "virgul-eksik",
    /Unexpected (?:number|string|identifier)/i,
    cev("Arada virgül ya da işaret eksik"),
    cev("İki değer yan yana geldi; aralarında ne yapılacağı yazılmamış."),
    cev(
      "Dizi, nesne ve fonksiyon değerlerinin arasına virgül koy. Metin birleştiriyorsan + işareti eksik olabilir.",
    ),
    "console.log(1 2);",
    "console.log(1, 2);",
    "j00-konsol",
  ),
  d(
    "bos-parcalama",
    /Cannot convert undefined or null to object|Cannot destructure/i,
    cev("Boş bir değer parçalanmak istendi"),
    cev("null ve undefined'ın içinden özellik alınamaz."),
    cev(
      "Değer gelmemiş olabilir. Önce var olup olmadığını denetle ya da ?? {} ile boş bir nesne ver.",
    ),
    "const veri = null;\nconst { ad } = veri;",
    "const veri = null;\nconst { ad } = veri ?? {};",
    "j06-parcalama",
  ),
  d(
    "donmus-nesne",
    /not extensible/i,
    cev("Dondurulmuş nesneye ekleme yapıldı"),
    cev("Object.freeze ile dondurulan nesne ya da dizi değiştirilemez."),
    cev("Değiştirmek yerine yeni bir kopya üret."),
    "const l = Object.freeze([1]);\nl.push(2);",
    "const l = Object.freeze([1]);\nconst yeni = [...l, 2];",
    "j11-degismez-durum",
  ),
  d(
    "yazim",
    /unexpected token|expecting|Unexpected (?:end|string|identifier|number)|Invalid or unexpected|missing \)|unterminated|unexpected end|expected|SyntaxError/i,
    cev("Yazım hatası"),
    cev("Kod okunamadığı için program hiç başlamadı."),
    cev(
      "Gösterilen satırda ya da bir üstünde eksik parantez, süslü ayraç, tırnak, virgül ya da fazladan bir işaret ara. Satır doğruysa yukarıda kapanmamış bir ayraç vardır.",
    ),
    "if (true {\n  console.log('evet');\n}",
    "if (true) {\n  console.log('evet');\n}",
    "j00-ilk-program",
  ),
];

export const jsHatasi = (ileti: string): JsAciklama | undefined =>
  JS_HATALARI.find((h) => h.kalip.test(ileti));

/** İletide geçen adı açıklamaya katar. */
export function jsHataAdi(ileti: string): string | null {
  const m = jsHatasi(ileti)?.kalip.exec(ileti);
  return m?.slice(1).find((x) => x && !/^(undefined|null)$/.test(x)) ?? null;
}
