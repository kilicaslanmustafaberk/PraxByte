/**
 * JavaScript etkileşimli konuları (0.9.5): değer, tür, döngü, fonksiyon çağrısı, closure, dizi metotları, başvuru,
 * olay yayılması, Promise ve olay döngüsü. Her değer birleşiminin çıktısı tests/unit/js-etkilesim.test.mjs içinde
 * uygulamanın JavaScript motoruyla karşılaştırılır.
 */
import { bul, cikti, kutu, not } from "./cpp-ek.ts";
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
import type { Parca } from "./parca.ts";
import { type Degerler, sayi } from "./tip.ts";

const NOT =
  "Hazır anlatım: adımları PraxByte hesaplar. Kodu değiştirip çalıştırmak için dersteki örneği ya da laboratuvarı kullan.";
const S = sayi;
const N = ["n0", "n1", "n2", "n3", "n4"];
const beslik = (v: number[], en = -99, ust = 99) =>
  N.map((a, i) => tam(a, `${i + 1}. sayı`, v[i] ?? 0, en, ust));
const besi = (p: Degerler) => N.map((k) => S(p, k));

const jstoplam = konuYap({
  ad: "Döngüde toplam nasıl değişir?",
  not: NOT,
  girdiler: beslik([1, 2, 3, 4, 5]),
  soru: "Konsola hangi sayı yazılır?",
  cevap: (p) => besi(p).reduce((a, b) => a + b, 0),
  neden:
    "Her turda sıradaki sayı toplama eklenir; döngü bitince toplam yazılır.",
  gorev: [
    [
      "Toplam 0 olsun ama bütün sayılar 0 olmasın.",
      "Eksi sayılar artıları götürebilir.",
      (p) => besi(p).reduce((a, b) => a + b, 0) === 0 && besi(p).some(Boolean),
    ],
    [
      "Toplam 100'ü geçsin.",
      "Sayıları büyüt.",
      (p) => besi(p).reduce((a, b) => a + b, 0) > 100,
    ],
  ],
  kod: (p) => [
    `const sayilar = [${besi(p).join(", ")}];`,
    "let toplam = 0;",
    "for (const n of sayilar) {",
    "  toplam += n;",
    "}",
    "console.log(toplam);",
  ],
  anlat(p, ek) {
    const v = besi(p);
    const g = (i: number, t: number | null) => [
      dizi("sayilar", v, i < 0 ? {} : { [i]: "kaynak" }, {}, (k) => k < i),
      kutu({ ad: "toplam", v: t, rol: i < 0 ? null : "hedef" }),
    ];
    ek(
      0,
      "Beş sayı bir dizide duruyor. Sıra numaraları 0'dan başlar.",
      g(-1, null),
    );
    ek(
      1,
      "**toplam** 0 ile başlar. Değeri değişeceği için **let** ile tanımlanır.",
      g(-1, 0),
    );
    let t = 0;
    v.forEach((n, i) => {
      const once = t;
      t += n;
      ek(
        [2, 3],
        `${i + 1}. tur: n = ${n}. ${once} + ${n < 0 ? `(${n})` : n} = **${t}**.`,
        g(i, t),
      );
    });
    ek(5, `Dizi bitti, döngüden çıkıldı. Konsola **${t}** yazılır.`, [
      dizi("sayilar", v, {}, {}, () => true),
      kutu({ ad: "toplam", v: t }),
      cikti(String(t)),
    ]);
    return { cikti: String(t) };
  },
});

const DEGERLER: [string, string][] = [
  ["5", "5 (sayı)"],
  ["'5'", "'5' (metin)"],
  ["0", "0 (sayı)"],
  ["''", "'' (boş metin)"],
  ["true", "true"],
  ["null", "null"],
  ["undefined", "undefined"],
  ["NaN", "NaN"],
];
const HAM: Record<string, unknown> = {
  "5": 5,
  "'5'": "5",
  "0": 0,
  "''": "",
  true: true,
  null: null,
  undefined: undefined,
  NaN: Number.NaN,
};
const turu = (x: unknown) => (x === null ? "null" : typeof x);
const yaz = (x: unknown) => (typeof x === "string" ? `'${x}'` : String(x));

const jstur = konuYap({
  ad: "İki değer arasında + ve -",
  not: NOT,
  girdiler: [
    sec("a", "Sol değer", "'5'", ...DEGERLER),
    sec("b", "Sağ değer", "5", ...DEGERLER),
    sec("i", "İşlem", "+", ["+", "+"], ["-", "-"]),
  ],
  soru: "Konsola ne yazılır?",
  cevap: (p) => String(islem(p)),
  neden:
    "+ bir yanda metin varsa birleştirir. Öteki durumlarda ve - işleminde iki yan da sayıya çevrilir.",
  gorev: [
    [
      "5 + 5 işleminin sonucu 10 olsun.",
      "İki yan da sayı olmalı.",
      (p) => islem(p) === 10,
    ],
    [
      "undefined kullanmadan sonucu NaN yap.",
      "Sayı türünde olup sayı olmayan bir değer var.",
      (p) =>
        String(islem(p)) === "NaN" &&
        p.a !== "undefined" &&
        p.b !== "undefined",
    ],
  ],
  kod: (p) => [
    `const a = ${p.a};`,
    `const b = ${p.b};`,
    `console.log(a ${p.i} b);`,
  ],
  anlat(p, ek) {
    const a = HAM[String(p.a)];
    const b = HAM[String(p.b)];
    const ilk: Parca = kutu(
      { ad: "a", v: yaz(a), alt: turu(a) },
      { ad: "b", v: yaz(b), alt: turu(b) },
    );
    ek([0, 1], `a'nın türü **${turu(a)}**, b'nin türü **${turu(b)}**.`, [ilk]);
    const birlestir =
      p.i === "+" && (typeof a === "string" || typeof b === "string");
    ek(
      2,
      birlestir
        ? "İşlem **+** ve en az bir yan metin. JavaScript iki yanı da **metne** çevirir."
        : `Birleştirilecek metin ${p.i === "-" ? "aranmaz: - yalnız sayılarla çalışır" : "yok"}. İki yan da **sayıya** çevrilir.`,
      [
        ilk,
        yollar("Karar", [
          [
            "+ ve bir yanda metin",
            birlestir ? "etkin" : "elendi",
            birlestir ? "birleştir" : "değil",
          ],
          ["Sayıya çevir ve hesapla", birlestir ? null : "etkin"],
        ]),
      ],
    );
    const ca = birlestir ? String(a) : Number(a);
    const cb = birlestir ? String(b) : Number(b);
    ek(2, `Çevrilen değerler: **${yaz(ca)}** ve **${yaz(cb)}**.`, [
      ilk,
      kutu(
        { ad: "a çevrildi", v: yaz(ca), rol: "kaynak" },
        { ad: "b çevrildi", v: yaz(cb), rol: "kaynak" },
      ),
    ]);
    const s = String(islem(p));
    ek(2, `Sonuç **${s}** ve türü **${typeof islem(p)}**.`, [
      ilk,
      kutu({
        ad: "sonuç",
        v: s === "" ? "''" : s,
        rol: "hedef",
        alt: typeof islem(p),
      }),
      cikti(s),
    ]);
    return { cikti: s };
  },
});
function islem(p: Degerler): string | number {
  const a = HAM[String(p.a)];
  const b = HAM[String(p.b)];
  if (p.i === "+" && (typeof a === "string" || typeof b === "string"))
    return String(a) + String(b);
  return p.i === "+" ? Number(a) + Number(b) : Number(a) - Number(b);
}

const jsesit = konuYap({
  ad: "== ile === aynı yanıtı verir mi?",
  not: NOT,
  girdiler: [
    sec("a", "Sol değer", "5", ...DEGERLER),
    sec("b", "Sağ değer", "'5'", ...DEGERLER),
  ],
  soru: "Konsola ne yazılır? (iki sözcük, arada boşluk)",
  cevap: (p) => esitler(p).join(" "),
  neden:
    "=== türler farklıysa hemen false verir. == ise türleri birbirine çevirip yeniden karşılaştırır.",
  gorev: [
    [
      "== true, === false olsun ve metin kullanma.",
      "Boş değerlerin ikisi birbirine gevşek eşittir.",
      (p) =>
        esitler(p).join() === "true,false" && !`${p.a}${p.b}`.includes("'"),
    ],
    [
      "İki yana aynı değeri koy ama iki sonuç da false olsun.",
      "Bir değer kendisine bile eşit değildir.",
      (p) => p.a === p.b && esitler(p).join() === "false,false",
    ],
  ],
  kod: (p) => [
    `const a = ${p.a};`,
    `const b = ${p.b};`,
    "console.log(a == b, a === b);",
  ],
  anlat(p, ek) {
    const a = HAM[String(p.a)];
    const b = HAM[String(p.b)];
    const [gevsek, kati] = esitler(p);
    const ilk: Parca = kutu(
      { ad: "a", v: yaz(a), alt: turu(a) },
      { ad: "b", v: yaz(b), alt: turu(b) },
    );
    const ayni = turu(a) === turu(b);
    ek([0, 1], `Türler: **${turu(a)}** ve **${turu(b)}**.`, [ilk]);
    const bosluk = a == null || b == null;
    ek(
      2,
      ayni
        ? "Türler aynı. **==** çevirme yapmadan karşılaştırır."
        : bosluk
          ? "**null** ve **undefined** yalnız birbirine gevşek eşittir; sayıya çevrilmezler."
          : `**==** türler farklı olduğu için sayıya çevirir: ${Number(a)} ve ${Number(b)}.`,
      [ilk, kutu({ ad: "a == b", v: String(gevsek), rol: "hedef" })],
    );
    ek(
      2,
      ayni
        ? `**===** de aynı türdeki değerleri karşılaştırır: **${kati}**.${Number.isNaN(a) ? " NaN hiçbir değere, kendisine bile eşit değildir." : ""}`
        : "**===** türlerin farklı olduğunu görür ve hemen **false** verir.",
      [
        ilk,
        kutu(
          { ad: "a == b", v: String(gevsek) },
          { ad: "a === b", v: String(kati), rol: "hedef" },
        ),
        cikti(`${gevsek} ${kati}`),
      ],
    );
    return { cikti: `${gevsek} ${kati}` };
  },
});
function esitler(p: Degerler): [boolean, boolean] {
  const a = HAM[String(p.a)];
  const b = HAM[String(p.b)];
  // biome-ignore lint/suspicious/noDoubleEquals: konunun kendisi gevşek eşitliktir
  return [a == b, a === b];
}

const jscagri = konuYap({
  ad: "Çağrı yığını",
  not: NOT,
  girdiler: [tam("n", "faktoriyel(n)", 4, 0, 6)],
  soru: "Konsola hangi sayı yazılır?",
  cevap: (p) => fak(S(p, "n")),
  neden:
    "Her çağrı bir öncekini bekletir. En son açılan çağrı önce biter ve değerini altındakine verir.",
  gorev: [
    [
      "Yığında yalnız bir çağrı olsun.",
      "Durma koşulu ilk çağrıda sağlansın.",
      (p) => S(p, "n") <= 1,
    ],
    [
      "Sonuç 100'ü geçsin.",
      "Daha derin bir çağrı dene.",
      (p) => fak(S(p, "n")) > 100,
    ],
  ],
  kod: (p) => [
    "function faktoriyel(n) {",
    "  if (n <= 1) return 1;",
    "  return n * faktoriyel(n - 1);",
    "}",
    `console.log(faktoriyel(${S(p, "n")}));`,
  ],
  anlat(p, ek) {
    const n = S(p, "n");
    const acik: number[] = [];
    const g = (biten: number | null = null, deger = "") =>
      yigin("Çağrı yığını (en üstteki çalışıyor)", [
        ...acik
          .map((k, i): [string, string, ("etkin" | "bitti" | null)?] => [
            `faktoriyel(${k})`,
            i === acik.length - 1
              ? biten === k
                ? `döndürür: ${deger}`
                : "çalışıyor"
              : `${k} × ? bekliyor`,
            i === acik.length - 1 ? (biten === k ? "bitti" : "etkin") : null,
          ])
          .reverse(),
        ["ana program", acik.length ? "bekliyor" : "çalışıyor"],
      ]);
    ek(4, "Ana program **faktoriyel** fonksiyonunu çağırıyor.", [g()]);
    for (let k = n; ; k--) {
      acik.push(k);
      if (k <= 1) break;
      ek(
        [0, 2],
        `n = ${k}. Sonuç için önce **faktoriyel(${k - 1})** gerekir; bu çağrı bekler.`,
        [g()],
      );
    }
    let s = 1;
    ek(1, `n = ${acik.at(-1)}: durma koşulu sağlandı, **1** döner.`, [
      g(acik.at(-1) ?? 0, "1"),
    ]);
    acik.pop();
    while (acik.length) {
      const k = acik.at(-1) ?? 0;
      s *= k;
      ek(2, `Üstteki çağrı bitti. ${k} × ${s / k} = **${s}**.`, [
        g(k, String(s)),
      ]);
      acik.pop();
    }
    ek(4, `Yığın boşaldı. Konsola **${s}** yazılır.`, [g(), cikti(String(s))]);
    return { cikti: String(s) };
  },
});
const fak = (n: number): number => (n <= 1 ? 1 : n * fak(n - 1));

const jsclosure = konuYap({
  ad: "Closure: her sayacın kendi n'si",
  not: NOT,
  girdiler: [
    tam("a", "a kaç kez çağrılsın?", 3, 0, 4),
    tam("b", "b kaç kez çağrılsın?", 1, 0, 4),
    onay("dis", "n fonksiyonun dışında tanımlansın", false),
  ],
  soru: "Son satır ne yazar? (iki sayı, arada boşluk)",
  cevap: (p) => sayaclar(p).join(" "),
  neden:
    "sayacYap her çağrıldığında yeni bir n oluşur ve dönen fonksiyon onu hatırlar. n dışarıdaysa tek kopya vardır.",
  gorev: [
    [
      "İki sayaç ortak n kullansın ve ikisi de sıfırdan çok çağrılsın.",
      "Kutuyu işaretle.",
      (p) => p.dis === true && S(p, "a") > 0 && S(p, "b") > 0,
    ],
    [
      "Ayrı sayaçlar aynı sayıyı göstersin.",
      "Çağrı sayılarını eşitle.",
      (p) => p.dis === false && S(p, "a") === S(p, "b"),
    ],
  ],
  kod: (p) => [
    ...(p.dis ? ["let n = 0;"] : []),
    "function sayacYap() {",
    ...(p.dis ? [] : ["  let n = 0;"]),
    "  return { artir: () => n++, oku: () => n };",
    "}",
    "const a = sayacYap();",
    "const b = sayacYap();",
    `for (let i = 0; i < ${S(p, "a")}; i++) a.artir();`,
    `for (let i = 0; i < ${S(p, "b")}; i++) b.artir();`,
    "console.log(a.oku(), b.oku());",
  ],
  anlat(p, ek, kod) {
    const dis = p.dis === true;
    const [an, bn] = [S(p, "a"), S(p, "b")];
    const g = (a: number | null, b: number | null, rol?: "a" | "b") =>
      dis
        ? kutu({ ad: "ortak n", v: b ?? a, rol: rol ? "hedef" : null })
        : kutu(
            { ad: "a'nın n'si", v: a, rol: rol === "a" ? "hedef" : null },
            { ad: "b'nin n'si", v: b, rol: rol === "b" ? "hedef" : null },
          );
    const y = (s: string) => bul(kod, s);
    ek(
      y("const a"),
      dis
        ? "**a** oluşturuldu. n fonksiyonun dışında; a da onu kullanır."
        : "İlk çağrı kendi **n** değişkenini oluşturdu. Fonksiyon bitti ama a onu hatırladığı için n yaşamaya devam eder.",
      [g(0, dis ? 0 : null)],
    );
    ek(
      y("const b"),
      dis
        ? "**b** de aynı n'yi kullanır; yeni değişken oluşmadı."
        : "İkinci çağrı **ayrı** bir n oluşturdu.",
      [g(0, 0)],
    );
    ek(y("a.artir"), `a ${an} kez çağrıldı.`, [g(an, dis ? an : 0, "a")]);
    ek(
      y("b.artir"),
      dis
        ? `b ${bn} kez çağrıldı ve aynı n'yi artırdı.`
        : `b ${bn} kez çağrıldı. a'nın n'si değişmedi.`,
      [g(dis ? an + bn : an, dis ? an + bn : bn, "b")],
    );
    const s = sayaclar(p).join(" ");
    ek(y("console.log"), `Konsola **${s}** yazılır.`, [
      g(sayaclar(p)[0], sayaclar(p)[1]),
      cikti(s),
    ]);
    return { cikti: s };
  },
});
function sayaclar(p: Degerler): [number, number] {
  const [a, b] = [S(p, "a"), S(p, "b")];
  return p.dis === true ? [a + b, a + b] : [a, b];
}

const suz = (p: Degerler) => besi(p).filter((n) => n >= S(p, "sinir"));
const jszincir = konuYap({
  ad: "filter, map ve reduce zinciri",
  not: NOT,
  girdiler: [
    ...beslik([40, 75, 90, 30, 60], 0, 99),
    tam("sinir", "En az", 50, 0, 99),
    tam("ek", "Eklenecek puan", 5, 0, 20),
  ],
  soru: "Konsola hangi sayı yazılır?",
  cevap: (p) => suz(p).reduce((t, n) => t + n + S(p, "ek"), 0),
  neden:
    "Önce uymayanlar elenir, kalanlara puan eklenir, sonra hepsi toplanır.",
  gorev: [
    [
      "Hiçbir sayı kalmasın; sonuç 0 olsun.",
      "Sınırı bütün sayılardan büyük yap.",
      (p) => suz(p).length === 0,
    ],
    [
      "Hiçbir sayı elenmesin.",
      "Sınırı en küçük sayıya indir.",
      (p) => suz(p).length === 5,
    ],
  ],
  kod: (p) => [
    `const l = [${besi(p).join(", ")}];`,
    "const s = l",
    `  .filter((n) => n >= ${S(p, "sinir")})`,
    `  .map((n) => n + ${S(p, "ek")})`,
    "  .reduce((t, n) => t + n, 0);",
    "console.log(s);",
  ],
  anlat(p, ek) {
    const v = besi(p);
    const k = suz(p);
    const m = k.map((n) => n + S(p, "ek"));
    const s = m.reduce((a, b) => a + b, 0);
    const asil = dizi(
      "l (hiç değişmez)",
      v,
      {},
      {},
      (i) => (v[i] ?? 0) < S(p, "sinir"),
    );
    ek(0, "Asıl dizi. Zincirdeki üç metot da onu değiştirmez.", [
      dizi("l (hiç değişmez)", v),
    ]);
    ek(
      2,
      `**filter** ${S(p, "sinir")} ve üstünü seçip **yeni** dizi verir: ${k.length} öğe kaldı.`,
      [asil, dizi("filter sonucu", k)],
    );
    ek(3, `**map** her öğeye ${S(p, "ek")} ekler; öğe sayısı değişmez.`, [
      asil,
      dizi("filter sonucu", k),
      dizi("map sonucu", m),
    ]);
    let t = 0;
    m.forEach((n, i) => {
      t += n;
      ek(4, `**reduce**: ${t - n} + ${n} = **${t}**.`, [
        asil,
        dizi("map sonucu", m, { [i]: "kaynak" }, {}, (j) => j < i),
        kutu({ ad: "t", v: t, rol: "hedef" }),
      ]);
    });
    ek(
      5,
      m.length
        ? `Tek bir sayı kaldı: **${s}**.`
        : "Toplanacak öğe yok; reduce başlangıç değeri **0**'ı verir.",
      [asil, dizi("map sonucu", m), cikti(String(s))],
    );
    return { cikti: String(s) };
  },
});

const jsbasvuru = konuYap({
  ad: "Kopya mı, aynı nesne mi?",
  not: NOT,
  girdiler: [
    sec(
      "y",
      "b nasıl oluşsun?",
      "ata",
      ["ata", "b = a"],
      ["yay", "b = { ...a }"],
      ["derin", "b = structuredClone(a)"],
    ),
    tam("yas", "b.yas", 30, 0, 99),
    tam("not", "b.notlar[0]", 100, 0, 100),
  ],
  soru: "a.yas ve a.notlar[0] ne olur? (iki sayı, arada boşluk)",
  cevap: (p) => aSon(p).join(" "),
  neden:
    "Atama yalnız başvuruyu kopyalar. Üç nokta ilk düzeyi, structuredClone bütün düzeyleri kopyalar.",
  gorev: [
    [
      "a hiç değişmesin.",
      "Bütün düzeyleri kopyalayan yolu seç.",
      (p) => p.y === "derin",
    ],
    [
      "a.yas değişmesin ama a.notlar[0] değişsin.",
      "Yalnız ilk düzeyi kopyala.",
      (p) => p.y === "yay" && S(p, "not") !== 70,
    ],
  ],
  kod: (p) => [
    "const a = { yas: 20, notlar: [70] };",
    p.y === "ata"
      ? "const b = a;"
      : p.y === "yay"
        ? "const b = { ...a };"
        : "const b = structuredClone(a);",
    `b.yas = ${S(p, "yas")};`,
    `b.notlar[0] = ${S(p, "not")};`,
    "console.log(a.yas, a.notlar[0]);",
  ],
  anlat(p, ek) {
    const y = String(p.y);
    const g = (ay: number, by: number, an: number, bn: number): Parca[] => [
      ...(y === "ata"
        ? [
            {
              t: "bag",
              ad: "a",
              o: [
                { ad: "a", v: "başvuru", ok: "aynı nesne" },
                { ad: "Nesne 1", v: `yas: ${ay}`, ok: "notlar" },
                { ad: "Dizi 1", v: `[${an}]` },
              ],
            } as Parca,
            {
              t: "bag",
              ad: "b",
              o: [
                { ad: "b", v: "başvuru", ok: "aynı nesne" },
                { ad: "Nesne 1", v: `yas: ${by}`, ok: "notlar" },
                { ad: "Dizi 1", v: `[${bn}]` },
              ],
            } as Parca,
          ]
        : [
            {
              t: "bag",
              ad: "a",
              o: [
                { ad: "a", v: "başvuru", ok: "" },
                { ad: "Nesne 1", v: `yas: ${ay}`, ok: "notlar" },
                { ad: "Dizi 1", v: `[${an}]` },
              ],
            } as Parca,
            {
              t: "bag",
              ad: "b",
              o: [
                { ad: "b", v: "başvuru", ok: "" },
                { ad: "Nesne 2", v: `yas: ${by}`, ok: "notlar" },
                { ad: y === "yay" ? "Dizi 1" : "Dizi 2", v: `[${bn}]` },
              ],
            } as Parca,
          ]),
    ];
    ek(0, "**a** nesnenin kendisini değil, yerini tutar.", [
      {
        t: "bag",
        ad: "a",
        o: [
          { ad: "a", v: "başvuru", ok: "" },
          { ad: "Nesne 1", v: "yas: 20", ok: "notlar" },
          { ad: "Dizi 1", v: "[70]" },
        ],
      },
    ]);
    ek(
      1,
      y === "ata"
        ? "Atama yeni nesne oluşturmaz. **a** ve **b** aynı nesneye gider."
        : y === "yay"
          ? "Üç nokta **yeni bir nesne** oluşturdu ama içindeki notlar dizisi hâlâ **ortak**."
          : "structuredClone hem nesneyi hem içindeki diziyi **yeniden** oluşturdu.",
      g(20, 20, 70, 70),
    );
    const yas = S(p, "yas");
    const n = S(p, "not");
    const [ay, an] = aSon(p);
    ek(
      2,
      y === "ata"
        ? "b.yas değişti; tek nesne olduğu için a.yas da değişti."
        : "Yalnız b'nin nesnesi değişti.",
      g(ay, yas, 70, 70),
    );
    ek(
      3,
      y === "derin"
        ? "b'nin kendi dizisi değişti; a'nınki aynı kaldı."
        : "Dizi ortak olduğu için değişiklik a'dan da görünür.",
      g(ay, yas, an, n),
    );
    const s = `${ay} ${an}`;
    ek(4, `Konsola **${s}** yazılır.`, [...g(ay, yas, an, n), cikti(s)]);
    return { cikti: s };
  },
});
const aSon = (p: Degerler): [number, number] => [
  p.y === "ata" ? S(p, "yas") : 20,
  p.y === "derin" ? 70 : S(p, "not"),
];

const HARF = { K: "eldeki kod", P: "Promise", Z: "zamanlayıcı" };
const jsolay = konuYap({
  ad: "Olay döngüsü: hangisi önce çalışır?",
  not: NOT,
  girdiler: [
    tam("z1", "Z1 beklemesi (ms)", 0, 0, 100),
    tam("z2", "Z2 beklemesi (ms)", 10, 0, 100),
    onay("p", "Promise işi de olsun", true),
  ],
  soru: "Harfler hangi sırayla yazılır? (boşluksuz yaz)",
  cevap: (p) => siraliHarf(p),
  neden:
    "Önce eldeki kod biter. Sonra bekleyen bütün Promise işleri, en son süresi dolan zamanlayıcılar çalışır.",
  gorev: [
    [
      "Z2, Z1'den önce çalışsın.",
      "Z1'in beklemesini Z2'ninkinden uzun yap.",
      (p) => sureler(p)[0] > sureler(p)[1],
    ],
    [
      "İki zamanlayıcıya aynı süreyi ver ve sırayı gözle.",
      "Eşit sürede önce kurulan önce çalışır.",
      (p) => S(p, "z1") === S(p, "z2"),
    ],
  ],
  kod: (p) => [
    "let s = 'A';",
    `setTimeout(() => { s += 'Y'; }, ${S(p, "z1")}); // Z1`,
    `setTimeout(() => { s += 'Z'; }, ${S(p, "z2")}); // Z2`,
    ...(p.p ? ["Promise.resolve().then(() => { s += 'P'; });"] : []),
    "s += 'B';",
    "setTimeout(() => console.log(s), 200);",
  ],
  anlat(p, ek, kod) {
    const bek: [string, string][] = [];
    const mikro: string[] = [];
    let s = "A";
    const g = (su: string): Parca[] => [
      kutu({ ad: "Çalışan", v: su }, { ad: "s", v: s, rol: "hedef" }),
      yollar(
        "Promise işleri (önce bunlar)",
        mikro.length ? mikro.map((x) => [x, "etkin"]) : [["boş", null]],
      ),
      yollar(
        "Bekleyen zamanlayıcılar",
        bek.length ? bek.map(([a, b]) => [a, null, b]) : [["boş", null]],
      ),
    ];
    ek(
      0,
      `Eldeki kod çalışmaya başladı. Renkli kutu, **${HARF.K}** ile kuyrukların durumunu gösterir.`,
      g(HARF.K),
    );
    bek.push(["Y ekle", `${S(p, "z1")} ms`]);
    ek(
      bul(kod, "// Z1"),
      "Zamanlayıcı kuruldu. İçindeki kod **şimdi** çalışmaz.",
      g(HARF.K),
    );
    bek.push(["Z ekle", `${S(p, "z2")} ms`]);
    ek(bul(kod, "// Z2"), "İkinci zamanlayıcı da sıraya girdi.", g(HARF.K));
    if (p.p) {
      mikro.push("P ekle");
      ek(
        bul(kod, "Promise"),
        "Promise hazır ama **then** içindeki iş yine bekler; eldeki kod bitmedi.",
        g(HARF.K),
      );
    }
    s += "B";
    ek(bul(kod, "'B'"), "Eldeki kod sürüyor: **B** eklendi.", g(HARF.K));
    if (p.p) {
      mikro.pop();
      s += "P";
      ek(
        bul(kod, "Promise"),
        "Eldeki kod bitti. Zamanlayıcılardan önce **bütün** Promise işleri çalışır.",
        g(HARF.P),
      );
    }
    const once = sureler(p)[0] > sureler(p)[1] ? ["Z", "Y"] : ["Y", "Z"];
    for (const h of once) {
      const i = bek.findIndex(([a]) => a.startsWith(h));
      const [, ms] = bek.splice(i, 1)[0] ?? ["", ""];
      s += h;
      ek(
        bul(kod, h === "Y" ? "// Z1" : "// Z2"),
        `${ms} doldu: **${h}** eklendi.`,
        g(HARF.Z),
      );
    }
    ek(kod.length - 1, `En son yazma işi çalışır: **${s}**.`, [
      ...g(HARF.Z),
      cikti(s),
    ]);
    return { cikti: s };
  },
});
/** Tarayıcı 0 ms'yi de en az 1 ms sayar; eşitlikte önce kurulan önce çalışır. */
const sureler = (p: Degerler): [number, number] => [
  Math.max(1, S(p, "z1")),
  Math.max(1, S(p, "z2")),
];
const siraliHarf = (p: Degerler) =>
  `AB${p.p ? "P" : ""}${sureler(p)[0] > sureler(p)[1] ? "ZY" : "YZ"}`;

const jspromise = konuYap({
  ad: "Promise zinciri: başarı ve hata yolu",
  not: NOT,
  girdiler: [
    onay("ag", "İlk iş başarılı olsun", true),
    onay("bozuk", "then içinde hata oluşsun", false),
  ],
  soru: "Konsola hangi harfler yazılır? (boşluksuz)",
  cevap: (p) => zincir(p),
  neden:
    "Hata oluşunca zincir ilk catch'e kadar then'leri atlar. catch bittikten sonra zincir yeniden başarılı sayılır. finally her durumda çalışır.",
  gorev: [
    ["then hiç çalışmasın.", "İlk iş başarısız olmalı.", (p) => p.ag === false],
    [
      "Hem then hem catch çalışsın.",
      "Hata then'in içinde oluşmalı.",
      (p) => p.ag === true && p.bozuk === true,
    ],
  ],
  kod: (p) => [
    "let s = '';",
    `const is = ${p.ag ? "Promise.resolve(1)" : "Promise.reject(new Error('ağ'))"};`,
    "is",
    `  .then(() => { s += 'T'; ${p.bozuk ? "throw new Error('bozuk'); " : ""}})`,
    "  .catch(() => { s += 'C'; })",
    "  .finally(() => { s += 'F'; })",
    "  .then(() => console.log(s));",
  ],
  anlat(p, ek) {
    let s = "";
    const ag = p.ag === true;
    const boz = p.bozuk === true;
    const g = (
      l: ("etkin" | "gecti" | "elendi" | null)[],
      durum: string,
    ): Parca[] => [
      kutu({ ad: "Zincirin durumu", v: durum }, { ad: "s", v: s || "(boş)" }),
      yollar("Halkalar", [
        ["then", l[0], l[0] === "elendi" ? "atlandı" : ""],
        ["catch", l[1], l[1] === "elendi" ? "atlandı" : ""],
        ["finally", l[2]],
        ["yazdır", l[3]],
      ]),
    ];
    const iyi = "başarılı (fulfilled)";
    const kotu = "reddedildi (rejected)";
    ek(
      1,
      `İş ${ag ? "başarıyla" : "hatayla"} sonuçlandı.`,
      g([null, null, null, null], ag ? iyi : kotu),
    );
    if (ag) s += "T";
    ek(
      3,
      ag
        ? boz
          ? "**then** çalıştı ama içinde hata fırladı; zincir reddedildi."
          : "**then** çalıştı."
        : "Zincir reddedildiği için **then** atlandı.",
      g([ag ? "etkin" : "elendi", null, null, null], ag && !boz ? iyi : kotu),
    );
    const hata = !ag || boz;
    if (hata) s += "C";
    const t = ag ? "gecti" : "elendi";
    ek(
      4,
      hata
        ? "**catch** hatayı yakaladı; zincir yeniden başarılı."
        : "Hata yok; **catch** atlandı.",
      g([t, hata ? "etkin" : "elendi", null, null], iyi),
    );
    s += "F";
    const c = hata ? "gecti" : "elendi";
    ek(5, "**finally** iki yolda da çalışır.", g([t, c, "etkin", null], iyi));
    ek(6, `Son halka **${s}** yazar.`, [
      ...g([t, c, "gecti", "etkin"], iyi),
      cikti(s),
    ]);
    return { cikti: s };
  },
});
const zincir = (p: Degerler) =>
  `${p.ag ? "T" : ""}${!p.ag || p.bozuk ? "C" : ""}F`;

const jskabarma = konuYap({
  ad: "Tıklama sayfada nasıl yayılır?",
  not: "Hazır anlatım: sayfa ağacı ve olay bu ekranda çizilir. Derste ve laboratuvarda gerçekten tıklayabilirsin.",
  girdiler: [
    onay("dur", "Düğme stopPropagation çağırsın", false),
    onay("li", "li öğesinin de dinleyicisi olsun", true),
  ],
  soru: "Düğmeye tıklanınca hangi harfler yazılır? (boşluksuz)",
  cevap: (p) => kabar(p),
  neden:
    "Olay önce tıklanan öğede, sonra üstündeki öğelerde sırayla duyulur. stopPropagation yukarı çıkışı keser.",
  gorev: [
    [
      "Yalnız düğmenin dinleyicisi çalışsın.",
      "Yayılmayı durdur.",
      (p) => p.dur === true,
    ],
    [
      "ul'nin dinleyicisi li'yi atlayarak çalışsın.",
      "li dinleyicisini kaldır, yayılmayı durdurma.",
      (p) => !p.dur && !p.li,
    ],
  ],
  kod: (p) => [
    "document.body.innerHTML = '<ul><li><button>Sil</button></li></ul>';",
    "let s = '';",
    "const [ul, li, b] = document.querySelectorAll('ul, li, button');",
    "ul.addEventListener('click', () => { s += 'U'; });",
    ...(p.li ? ["li.addEventListener('click', () => { s += 'L'; });"] : []),
    `b.addEventListener('click', (e) => { s += 'B'; ${p.dur ? "e.stopPropagation(); " : ""}});`,
    "b.click();",
    "console.log(s);",
  ],
  anlat(p, ek, kod) {
    let s = "";
    const g = (e: number, son = 0): Parca[] => [
      {
        t: "bag",
        ad: "Olayın yolu: tıklanan öğeden yukarı",
        o: ["button", "li", "ul"].map((ad, i) => ({
          ad,
          v: i === 1 && !p.li ? "dinleyici yok" : "dinliyor",
          rol: i === e ? ("hedef" as const) : null,
          ...(i < 2
            ? { ok: p.dur && i === 0 && son ? "durdu" : "yukarı" }
            : {}),
        })),
      },
      kutu({ ad: "s", v: s || "(boş)" }),
    ];
    ek([3, 4], "Dinleyiciler kuruldu. ul en dışta, düğme en içte.", g(-1));
    s += "B";
    ek(
      bul(kod, "b.addEvent"),
      `Tıklanan öğe **button**; önce onun dinleyicisi çalışır.${p.dur ? " stopPropagation olayın yukarı çıkmasını durdurur." : ""}`,
      g(0, 1),
    );
    if (!p.dur) {
      if (p.li) s += "L";
      ek(
        p.li ? bul(kod, "li.addEvent") : 6,
        p.li
          ? "Olay bir üstteki **li** öğesine çıktı."
          : "Olay **li** öğesinden geçti; dinleyicisi olmadığı için bir şey çalışmadı.",
        g(1, 1),
      );
      s += "U";
      ek(
        3,
        "Olay **ul** öğesine ulaştı. Listeye tek dinleyici koymak bu yüzden işe yarar (event delegation).",
        g(2, 1),
      );
    }
    ek(kod.length - 1, `Konsola **${s}** yazılır.`, [...g(-1, 1), cikti(s)]);
    return { cikti: s };
  },
});
const kabar = (p: Degerler) => `B${p.dur ? "" : `${p.li ? "L" : ""}U`}`;

const metinSirasi = (v: number[]) =>
  [...v].sort((a, b) =>
    String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0,
  );
const jssirala = konuYap({
  ad: "sort sayıları neden karıştırıyor?",
  not: NOT,
  girdiler: [
    ...beslik(
      [100, 25, 9, 3, 40].map((x) => Math.min(x, 999)),
      0,
      999,
    ),
    onay("f", "(a, b) => a - b verilsin", false),
  ],
  soru: "Konsola ne yazılır? (sayıları boşlukla ayır)",
  cevap: (p) => sirala(p).join(" "),
  neden:
    "Karşılaştırma verilmezse sayılar metne çevrilir ve ilk farklı karaktere bakılır: '100', '25'ten önce gelir.",
  gorev: [
    [
      "Sayılar gerçekten küçükten büyüğe dizilsin.",
      "Karşılaştırma fonksiyonunu ver.",
      (p) => p.f === true,
    ],
    [
      "Fonksiyon vermeden de doğru sıra çıksın.",
      "Bütün sayıların basamak sayısını eşitle.",
      (p) =>
        !p.f && sirala(p).join() === [...besi(p)].sort((a, b) => a - b).join(),
    ],
  ],
  kod: (p) => [
    `const l = [${besi(p).join(", ")}];`,
    p.f ? "l.sort((a, b) => a - b);" : "l.sort();",
    "console.log(l.join(' '));",
  ],
  anlat(p, ek) {
    const v = besi(p);
    const s = sirala(p);
    ek(0, "Sıralanacak sayılar.", [dizi("l", v)]);
    ek(
      1,
      p.f
        ? "Fonksiyon iki sayının **farkını** verir. Fark eksiyse a, artıysa b öne geçer."
        : "Karşılaştırma verilmedi: her sayı **metin** gibi okunur.",
      [
        dizi(
          p.f ? "Sayı olarak" : "Metin olarak",
          p.f ? v : v.map((x) => `'${x}'`),
        ),
        not(
          p.f
            ? `Örnek: ${v[0]} - ${v[1]} = ${(v[0] ?? 0) - (v[1] ?? 0)}`
            : `Örnek: '${v[0]}' ile '${v[1]}' soldan sağa karakter karakter karşılaştırılır.`,
        ),
      ],
    );
    ek(1, "**sort** diziyi yerinde sıralar; eski sıra kaybolur.", [
      dizi("l", s),
    ]);
    ek(2, `Konsola **${s.join(" ")}** yazılır.`, [
      dizi("l", s),
      cikti(s.join(" ")),
    ]);
    return { cikti: s.join(" ") };
  },
});
const sirala = (p: Degerler) =>
  p.f ? [...besi(p)].sort((a, b) => a - b) : metinSirasi(besi(p));

const jshata = konuYap({
  ad: "Hata oluşunca hangi satırlar çalışır?",
  not: NOT,
  girdiler: [
    sec(
      "m",
      "Okunacak metin",
      "bozuk",
      ["iyi", '{"n":7}'],
      ["bozuk", "{n:7"],
      ["bos", "null"],
    ),
    onay("son", "finally de olsun", true),
  ],
  soru: "Konsola ne yazılır? (parçaları boşlukla ayır)",
  cevap: (p) => akis(p).join(" "),
  neden:
    "Hata oluşan satırdan sonra try'ın kalanı atlanır ve catch çalışır. finally iki durumda da çalışır.",
  gorev: [
    ["catch hiç çalışmasın.", "Geçerli bir JSON seç.", (p) => p.m === "iyi"],
    [
      "JSON geçerli olsun ama yine de hata oluşsun.",
      "null'ın özelliği okunamaz.",
      (p) => p.m === "bos",
    ],
  ],
  kod: (p) => [
    "const l = [];",
    "try {",
    "  l.push('başla');",
    `  const v = JSON.parse('${METIN[String(p.m)]}');`,
    "  l.push(v.n);",
    "} catch (e) {",
    "  l.push(e.name);",
    ...(p.son ? ["} finally {", "  l.push('son');"] : []),
    "}",
    "console.log(l.join(' '));",
  ],
  anlat(p, ek, kod) {
    const l: (string | number)[] = [];
    const g = () => [dizi("l", l)];
    l.push("başla");
    ek(2, "try içine girildi.", g());
    if (p.m === "bozuk") {
      l.push("SyntaxError");
      ek(
        [3, 6],
        "Metin geçerli JSON değil; **JSON.parse** hata fırlattı. try'ın kalanı atlandı, **catch** çalıştı.",
        g(),
      );
    } else {
      ek(
        3,
        p.m === "bos"
          ? "Metin geçerli JSON: değer **null**."
          : "Metin nesneye çevrildi.",
        [...g(), kutu({ ad: "v", v: p.m === "bos" ? "null" : "{ n: 7 }" })],
      );
      l.push(p.m === "bos" ? "TypeError" : 7);
      ek(
        p.m === "bos" ? [4, 6] : 4,
        p.m === "bos"
          ? "null'ın **n** özelliği okunamaz; TypeError oluştu ve **catch** çalıştı."
          : "Değer eklendi. Hata olmadığı için **catch** atlanır.",
        g(),
      );
    }
    if (p.son) {
      l.push("son");
      ek(bul(kod, "'son'"), "**finally** her durumda çalışır.", g());
    }
    ek(
      kod.length - 1,
      `Konsola **${l.join(" ")}** yazılır. Program hatayla kapanmadı.`,
      [...g(), cikti(l.join(" "))],
    );
    return { cikti: l.join(" ") };
  },
});
const METIN: Record<string, string> = {
  iyi: '{"n":7}',
  bozuk: "{n:7",
  bos: "null",
};
const akis = (p: Degerler) => [
  "başla",
  p.m === "iyi" ? 7 : p.m === "bozuk" ? "SyntaxError" : "TypeError",
  ...(p.son ? ["son"] : []),
];

export const JS_KONULARI = {
  jstoplam,
  jstur,
  jsesit,
  jscagri,
  jsclosure,
  jszincir,
  jsbasvuru,
  jsolay,
  jspromise,
  jskabarma,
  jssirala,
  jshata,
} satisfies Record<string, K>;
