/**
 * JavaScript etkileşimli konuları, beşinci bölüm (0.9.5): eğitime sonradan eklenen derslerin anlatımı. Çıktılar
 * js.ts ile aynı biçimde, uygulamanın JavaScript motoruyla karşılaştırılır.
 */
import { bul, cikti, kutu } from "./cpp-ek.ts";
import {
  dizi,
  type K,
  konuYap,
  onay,
  sec,
  tam,
  yigin,
  yollar,
} from "./konuYap.ts";
import { type Degerler, sayi as S } from "./tip.ts";

const NOT =
  "Hazır anlatım: adımları PraxByte hesaplar. Kodu değiştirip çalıştırmak için dersteki örneği ya da laboratuvarı kullan.";

/** seçenek → [koddaki yazım, Boolean sonucu, açıklama] */
const DEGERLER: Record<string, [string, boolean, string]> = {
  sifir: ["0", false, "Sıfır sayısı koşulda yanlış sayılır."],
  sifirMetni: ['"0"', true, "İçinde bir karakter olan her metin doğrudur."],
  bosMetin: ['""', false, "Uzunluğu 0 olan metin yanlış sayılır."],
  bosDizi: ["[]", true, "Dizi bir nesnedir; boş olsa da doğru sayılır."],
  yok: ["null", false, "null, değer yok demektir ve yanlış sayılır."],
  nan: ["NaN", false, "Sayı olmayan sonuç yanlış sayılır."],
  eksi: ["-1", true, "Sıfırdan farklı her sayı doğrudur, eksi olsa da."],
};
const degeri = (p: Degerler) => DEGERLER[String(p.v)] ?? ["", false, ""];
const jsdogruluk = konuYap({
  ad: "Koşul bu değeri doğru sayar mı?",
  not: NOT,
  girdiler: [
    sec(
      "v",
      "Değer",
      "sifirMetni",
      ...Object.entries(DEGERLER).map(([k, x]): [string, string] => [k, x[0]]),
    ),
  ],
  soru: "Konsola ne yazılır?",
  cevap: (p) => (degeri(p)[1] ? "doğru sayıldı" : "yanlış sayıldı"),
  neden: (p) => degeri(p)[2],
  gorev: [
    [
      "Boş olduğu hâlde doğru sayılan bir değer seç.",
      "Metin değil, nesne olmalı.",
      (p) => p.v === "bosDizi",
    ],
    [
      "Sayı türünde olup yanlış sayılan bir değer seç.",
      "0 ya da hesap sonucu sayı çıkmayan değer.",
      (p) => p.v === "sifir" || p.v === "nan",
    ],
  ],
  kod: (p) => [
    `const deger = ${degeri(p)[0]};`,
    "if (deger) {",
    '  console.log("doğru sayıldı");',
    "} else {",
    '  console.log("yanlış sayıldı");',
    "}",
  ],
  anlat(p, ek) {
    const [yazi, d, neden] = degeri(p);
    const k = (v: string | null) =>
      kutu(
        { ad: "deger", v: yazi, rol: v ? null : "kaynak" },
        { ad: "Boolean(deger)", v, rol: v ? "hedef" : null },
      );
    ek(0, `Değişkene \`${yazi}\` konur.`, [k(null)]);
    ek(1, `if, değeri true ya da false'a çevirir. ${neden}`, [k(String(d))]);
    const c = d ? "doğru sayıldı" : "yanlış sayıldı";
    ek(d ? 2 : 4, `**${d ? "if" : "else"}** bölümü çalışır.`, [
      k(String(d)),
      cikti(c),
    ]);
    return { cikti: c };
  },
});

const IZGARA = [
  [4, 7, 2],
  [9, 1, 5],
];
const hucre = (p: Degerler) => IZGARA[S(p, "s")]?.[S(p, "k")];
const jsizgara = konuYap({
  ad: "İki köşeli ayraç hangi değeri bulur?",
  not: NOT,
  girdiler: [tam("s", "Satır", 1, 0, 1), tam("k", "Sütun", 0, 0, 3)],
  soru: "Konsola ne yazılır?",
  cevap: (p) => String(hucre(p)),
  neden: (p) =>
    `izgara[${S(p, "s")}] bir satırdır; ikinci ayraç o satırın içinden seçer.`,
  gorev: [
    ["Ekrana 5 yazdır.", "İkinci satırın sonuna bak.", (p) => hucre(p) === 5],
    [
      "Satırda bulunmayan bir sütun iste.",
      "Satırların 3 öğesi var; sıralar 0, 1 ve 2.",
      (p) => S(p, "k") === 3,
    ],
  ],
  kod: (p) => [
    "const izgara = [",
    ...IZGARA.map((r) => `  [${r.join(", ")}],`),
    "];",
    `const satir = izgara[${S(p, "s")}];`,
    `console.log(satir[${S(p, "k")}]);`,
  ],
  anlat(p, ek) {
    const [s, k] = [S(p, "s"), S(p, "k")];
    const g = (satir: boolean, sutun: boolean) =>
      IZGARA.map((r, i) =>
        dizi(
          `izgara[${i}]`,
          r,
          sutun && i === s ? { [k]: "hedef" } : {},
          {},
          () => satir && i !== s,
        ),
      );
    ek(0, "Dış dizinin iki öğesi vardır; ikisi de dizidir.", g(false, false));
    ek(4, `İlk ayraç **${s}** sıralı satırı verir.`, g(true, false));
    const c = String(hucre(p));
    ek(
      5,
      k < 3
        ? `İkinci ayraç satırın **${k}** sıralı öğesini verir.`
        : "Satırda 3 sıralı öğe yok. JavaScript hata vermez, **undefined** verir.",
      [...g(true, true), cikti(c)],
    );
    return { cikti: c };
  },
});

const kumele = (p: Degerler) => ["elma", "armut", String(p.a), String(p.b)];
const MEYVE: [string, string][] = [
  ["elma", "elma"],
  ["armut", "armut"],
  ["kiraz", "kiraz"],
];
const jskume = konuYap({
  ad: "Set yinelenen değeri ne yapar?",
  not: NOT,
  girdiler: [
    sec("a", "3. ekleme", "elma", ...MEYVE),
    sec("b", "4. ekleme", "kiraz", ...MEYVE),
  ],
  soru: "Kümede kaç değer kalır?",
  cevap: (p) => new Set(kumele(p)).size,
  neden: "Set her değeri bir kez tutar; var olanı eklemek kümeyi değiştirmez.",
  gorev: [
    [
      "Kümede 2 değer kalsın.",
      "Son iki ekleme de zaten kümede olan değerler olmalı.",
      (p) => new Set(kumele(p)).size === 2,
    ],
    [
      "Aynı yeni değeri iki kez ekle; sonuç 3 olsun.",
      "İki kutuda da kiraz seç.",
      (p) => p.a === "kiraz" && p.b === "kiraz",
    ],
  ],
  kod: (p) => [
    "const kume = new Set();",
    ...kumele(p).map((x) => `kume.add("${x}");`),
    "console.log(kume.size);",
  ],
  anlat(p, ek) {
    const kume: string[] = [];
    ek(0, "Küme boş başlar.", [kutu({ ad: "kume.size", v: 0 })]);
    kumele(p).forEach((x, i) => {
      const yer = kume.indexOf(x);
      if (yer < 0) kume.push(x);
      ek(
        i + 1,
        yer < 0
          ? `**${x}** kümede yok, eklenir.`
          : `**${x}** zaten var; küme aynı kalır.`,
        [
          dizi("kume", [...kume], {
            [yer < 0 ? kume.length - 1 : yer]: yer < 0 ? "hedef" : "kaynak",
          }),
          kutu({ ad: "kume.size", v: kume.length }),
        ],
      );
    });
    const c = String(kume.length);
    ek(5, "size, kümedeki farklı değerlerin sayısıdır.", [
      dizi("kume", kume),
      cikti(c),
    ]);
    return { cikti: c };
  },
});

const CAGRI: Record<string, [string, string, string]> = {
  masa: ["masa.oku()", "masa", "Noktanın solundaki nesne **masa**."],
  lamba: [
    "lamba.oku()",
    "lamba",
    "İşlev aynıdır ama noktanın solunda bu kez **lamba** var.",
  ],
  bagli: [
    "masa.oku.call(lamba)",
    "lamba",
    "**call**, this değerini kendisi verir; noktanın solu önemini yitirir.",
  ],
};
const cagri = (p: Degerler) => CAGRI[String(p.c)] ?? ["", "", ""];
const jsbukim = konuYap({
  ad: "this hangi nesneyi gösterir?",
  not: NOT,
  girdiler: [
    sec(
      "c",
      "Çağrı",
      "lamba",
      ...Object.entries(CAGRI).map(([k, x]): [string, string] => [k, x[0]]),
    ),
  ],
  soru: "Konsola ne yazılır?",
  cevap: (p) => cagri(p)[1],
  neden: (p) => cagri(p)[2].replaceAll("**", ""),
  gorev: [
    [
      "masa yazdır.",
      "Noktanın solunda masa olsun ve this değiştirilmesin.",
      (p) => p.c === "masa",
    ],
    [
      "masa.oku işlevini lamba nesnesiyle çalıştır.",
      "call ilk değerini this yapar.",
      (p) => p.c === "bagli",
    ],
  ],
  kod: (p) => [
    "function oku() {",
    "  return this.ad;",
    "}",
    'const masa = { ad: "masa", oku };',
    'const lamba = { ad: "lamba", oku };',
    `console.log(${cagri(p)[0]});`,
  ],
  anlat(p, ek, kod) {
    const [yazi, kim, neden] = cagri(p);
    const g = (n: string | null) =>
      kutu(
        { ad: "masa.ad", v: "masa", rol: n === "masa" ? "kaynak" : null },
        { ad: "lamba.ad", v: "lamba", rol: n === "lamba" ? "kaynak" : null },
        { ad: "this", v: n, rol: n ? "hedef" : null },
      );
    ek([3, 4], "İki nesne de **aynı** işlevi taşır.", [g(null)]);
    const son = bul(kod, "console.log");
    ek(son, `Çağrı: \`${yazi}\`. ${neden}`, [g(kim)]);
    ek(1, `this.ad, **${kim}** nesnesinin adını okur.`, [g(kim)]);
    ek(son, "Sonuç konsola yazılır.", [g(kim), cikti(kim)]);
    return { cikti: kim };
  },
});

const carpim = (n: number): number => (n <= 1 ? 1 : n * carpim(n - 1));
const jsozyine = konuYap({
  ad: "İşlev kendini çağırınca ne birikir?",
  not: NOT,
  girdiler: [tam("n", "n", 4, 1, 6)],
  soru: "Konsola ne yazılır?",
  cevap: (p) => carpim(S(p, "n")),
  neden: "Çağrılar 1'e kadar birikir, sonra sonuçlar çarpılarak geri döner.",
  gorev: [
    [
      "İşlev kendini hiç çağırmasın.",
      "Durma koşulu ilk çağrıda sağlanmalı.",
      (p) => S(p, "n") === 1,
    ],
    [
      "Yığında aynı anda 5 çağrı bulunsun.",
      "n değerinden 1'e kadar her sayı için bir çağrı vardır.",
      (p) => S(p, "n") === 5,
    ],
  ],
  kod: (p) => [
    "function carp(n) {",
    "  if (n <= 1) return 1;",
    "  return n * carp(n - 1);",
    "}",
    `console.log(carp(${S(p, "n")}));`,
  ],
  anlat(p, ek) {
    const n = S(p, "n");
    const acik = (son: number) =>
      Array.from(
        { length: n - son + 1 },
        (_, i): [string, string, "etkin" | null] => [
          `carp(${n - i})`,
          n - i === son ? "çalışıyor" : `${n - i} × bekliyor`,
          n - i === son ? "etkin" : null,
        ],
      );
    for (let i = n; i >= 1; i--)
      ek(
        i === 1 ? 1 : 2,
        i === 1
          ? "**Durma koşulu** sağlandı; yeni çağrı yapılmaz, 1 döner."
          : `carp(${i}), carp(${i - 1}) sonucunu bekler.`,
        [yigin("Bekleyen çağrılar", acik(i))],
      );
    for (let i = 2; i <= n; i++)
      ek(2, `${i} × ${carpim(i - 1)} = **${carpim(i)}** döner.`, [
        yigin("Bekleyen çağrılar", acik(i)),
        kutu({ ad: `carp(${i})`, v: carpim(i), rol: "hedef" }),
      ]);
    const c = String(carpim(n));
    ek(4, "Bütün çağrılar bitti; sonuç yazılır.", [cikti(c)]);
    return { cikti: c };
  },
});

const jsuretec = konuYap({
  ad: "Üreteç nerede durur, nereden sürer?",
  not: NOT,
  girdiler: [tam("k", "next() sayısı", 2, 1, 4)],
  soru: "Son next() çağrısının value değeri nedir?",
  cevap: (p) => (S(p, "k") > 3 ? "undefined" : S(p, "k") * 10),
  neden:
    "Her next() bir sonraki yield'e kadar çalıştırır. Üç yield bitince değer kalmaz.",
  gorev: [
    ["30 değerini al.", "Üçüncü yield'e ulaş.", (p) => S(p, "k") === 3],
    [
      "Üreteci tüket; value undefined olsun.",
      "yield sayısından bir fazla çağır.",
      (p) => S(p, "k") === 4,
    ],
  ],
  kod: (p) => [
    "function* uret() {",
    "  yield 10;",
    "  yield 20;",
    "  yield 30;",
    "}",
    "const u = uret();",
    ...Array.from({ length: S(p, "k") - 1 }, () => "u.next();"),
    "console.log(u.next().value);",
  ],
  anlat(p, ek) {
    const k = S(p, "k");
    const g = (n: number) =>
      yollar(
        "Üretecin durduğu yer",
        [1, 2, 3].map((i) => [
          `yield ${i * 10}`,
          i < n ? "gecti" : i === n ? "etkin" : null,
          i === n ? "burada bekliyor" : "",
        ]),
      );
    ek(5, "uret() çağrısı gövdeyi **çalıştırmaz**, yalnız üreteci hazırlar.", [
      g(0),
    ]);
    const c = k > 3 ? "undefined" : String(k * 10);
    for (let i = 1; i <= k; i++)
      ek(
        i > 3 ? [5 + i, 4] : [5 + i, i],
        i > 3
          ? "Başka yield yok. Üreteç **biter**; done artık true, value undefined."
          : `${i}. next() kaldığı yerden sürer ve **${i * 10}** ile durur.`,
        [
          g(i),
          kutu({
            ad: "value",
            v: i > 3 ? "undefined" : i * 10,
            rol: "hedef",
          }),
          ...(i === k ? [cikti(c)] : []),
        ],
      );
    return { cikti: c };
  },
});

const jskopya = konuYap({
  ad: "Kopya eski nesneyi korur mu?",
  not: NOT,
  girdiler: [
    onay("kopya", "Önce kopyasını al: { ...eski }", true),
    tam("n", "Yeni adet", 5, 2, 9),
  ],
  soru: "eski.adet için ne yazılır?",
  cevap: (p) => (p.kopya ? 1 : S(p, "n")),
  neden: (p) =>
    p.kopya
      ? "Üç nokta yeni bir nesne kurar; değişiklik yalnız onda olur."
      : "İki ad aynı nesneyi gösterir; birinden yapılan değişiklik ötekinden de görünür.",
  gorev: [
    [
      "eski nesne de değişsin.",
      "Kopya alınmazsa iki ad tek nesneyi gösterir.",
      (p) => !p.kopya,
    ],
    [
      "eski korunurken yeni nesnenin adedi 9 olsun.",
      "Kopya açık kalsın, adedi değiştir.",
      (p) => Boolean(p.kopya) && S(p, "n") === 9,
    ],
  ],
  kod: (p) => [
    "const eski = { adet: 1 };",
    `const yeni = ${p.kopya ? "{ ...eski }" : "eski"};`,
    `yeni.adet = ${S(p, "n")};`,
    "console.log(eski.adet);",
  ],
  anlat(p, ek) {
    const n = S(p, "n");
    const g = (a: number, b: number | null, hedef = false) =>
      p.kopya
        ? kutu(
            { ad: "1. nesne (eski)", v: a },
            {
              ad: "2. nesne (yeni)",
              v: b,
              rol: hedef ? "hedef" : null,
            },
          )
        : kutu({
            ad: b === null ? "1. nesne (eski)" : "1. nesne (eski ve yeni)",
            v: a,
            rol: hedef ? "hedef" : null,
          });
    ek(0, "eski adı, adet değeri 1 olan nesneyi gösterir.", [g(1, null)]);
    ek(
      1,
      p.kopya
        ? "Özellikler **yeni bir nesneye** kopyalanır."
        : "Nesne kopyalanmaz; yeni adı da **aynı nesneyi** gösterir.",
      [g(1, 1)],
    );
    const e = p.kopya ? 1 : n;
    ek(2, `yeni üzerinden adet **${n}** yapılır.`, [g(e, n, true)]);
    const c = String(e);
    ek(3, p.kopya ? "eski değişmedi." : "eski de değişmiş görünür.", [
      g(e, n),
      cikti(c),
    ]);
    return { cikti: c };
  },
});

export const JS_EK4 = {
  jsdogruluk,
  jsizgara,
  jskume,
  jsbukim,
  jsozyine,
  jsuretec,
  jskopya,
} satisfies Record<string, K>;
