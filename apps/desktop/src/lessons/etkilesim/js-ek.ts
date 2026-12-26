/**
 * JavaScript etkileşimli konuları, ikinci bölüm (0.9.5): J00–J05'te kalan dersler. Çıktılar js.ts ile aynı
 * biçimde, uygulamanın JavaScript motoruyla karşılaştırılır.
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
import { type Degerler, sayi as S } from "./tip.ts";

const NOT =
  "Hazır anlatım: adımları PraxByte hesaplar. Kodu değiştirip çalıştırmak için dersteki örneği ya da laboratuvarı kullan.";

const siraliHesap = (p: Degerler) => {
  const f = S(p, "f");
  const i = S(p, "i");
  return p.sira === "once" ? (f - i) * 2 : f * 2 - i;
};
const jssatir = konuYap({
  ad: "İki satır yer değiştirirse ne olur?",
  not: NOT,
  girdiler: [
    tam("f", "Fiyat", 50, 1, 500),
    tam("i", "İndirim", 10, 0, 100),
    sec(
      "sira",
      "Hangisi önce?",
      "once",
      ["once", "önce indirim, sonra 2 ile çarpma"],
      ["sonra", "önce 2 ile çarpma, sonra indirim"],
    ),
  ],
  soru: "Konsola hangi sayı yazılır?",
  cevap: siraliHesap,
  neden:
    "Satırlar yazıldıkları sırada çalışır. İndirim önce yapılırsa iki üründen de düşer, sonra yapılırsa bir kez düşer.",
  gorev: [
    [
      "İki sırada da aynı sonuç çıksın.",
      "İndirim yoksa sıra önemsizdir.",
      (p) => S(p, "i") === 0,
    ],
    [
      "50 liralık iki üründen toplam 10 lira düşsün.",
      "İndirim çarpmadan sonra gelsin ya da ürün başına 5 olsun.",
      (p) => S(p, "f") === 50 && siraliHesap(p) === 90,
    ],
  ],
  kod: (p) => {
    const a = `tutar = tutar - ${S(p, "i")};`;
    const b = "tutar = tutar * 2;";
    return [
      `let tutar = ${S(p, "f")};`,
      ...(p.sira === "once" ? [a, b] : [b, a]),
      "console.log(tutar);",
    ];
  },
  anlat(p, ek) {
    let t = S(p, "f");
    const g = (yeni = true) =>
      kutu({ ad: "tutar", v: t, rol: yeni ? "hedef" : null });
    ek(0, `**tutar** ${t} ile başlar.`, [g()]);
    for (const [n, is] of (p.sira === "once"
      ? ["eksi", "iki"]
      : ["iki", "eksi"]
    ).entries()) {
      const once = t;
      t = is === "iki" ? t * 2 : t - S(p, "i");
      ek(
        n + 1,
        `Sağ taraf eski değerle hesaplanır: ${once} ${is === "iki" ? "× 2" : `- ${S(p, "i")}`} = **${t}**. Sonuç aynı ada yazılır.`,
        [g()],
      );
    }
    ek(3, `Konsola **${t}** yazılır.`, [g(false), cikti(String(t))]);
    return { cikti: String(t) };
  },
});

const YAZIM: Record<string, [string, (a: number, b: number) => string]> = {
  virgul: ["a, b", (a, b) => `${a} ${b}`],
  arti: ["a + b", (a, b) => String(a + b)],
  metin: ["a + ' ' + b", (a, b) => `${a} ${b}`],
  bas: ["'Toplam: ' + a + b", (a, b) => `Toplam: ${a}${b}`],
  ayrac: ["'Toplam: ' + (a + b)", (a, b) => `Toplam: ${a + b}`],
  // biome-ignore lint/suspicious/noTemplateCurlyInString: gösterilen kodun kendisi
  sablon: ["`${a} + ${b} = ${a + b}`", (a, b) => `${a} + ${b} = ${a + b}`],
};
const yazim = (p: Degerler) => YAZIM[String(p.y)] ?? ["", () => ""];
const yazilan = (p: Degerler) => yazim(p)[1](S(p, "a"), S(p, "b"));
const jskonsol = konuYap({
  ad: "Aynı iki sayı kaç farklı biçimde yazılır?",
  not: NOT,
  girdiler: [
    tam("a", "a", 2, 0, 99),
    tam("b", "b", 3, 0, 99),
    sec(
      "y",
      "console.log içine",
      "bas",
      ...Object.entries(YAZIM).map(([k, [m]]): [string, string] => [k, m]),
    ),
  ],
  soru: "Konsola ne yazılır?",
  cevap: yazilan,
  neden:
    "Virgül değerleri ayrı ayrı yazar. + ise soldan sağa ilerler: bir yan metinse birleştirir, iki yan da sayıysa toplar.",
  gorev: [
    [
      "“Toplam: 5” yazdır.",
      "Toplamayı ayraç içine al.",
      (p) => yazilan(p) === "Toplam: 5",
    ],
    [
      "Sayılar 2 ve 3 iken “2 + 3 = 5” yazdır.",
      "Şablon metni işlemi süslü ayraç içinde hesaplar.",
      (p) => yazilan(p) === "2 + 3 = 5",
    ],
  ],
  kod: (p) => [
    `const a = ${S(p, "a")};`,
    `const b = ${S(p, "b")};`,
    `console.log(${yazim(p)[0]});`,
  ],
  anlat(p, ek) {
    const [a, b] = [S(p, "a"), S(p, "b")];
    const ilk = kutu({ ad: "a", v: a }, { ad: "b", v: b });
    ek([0, 1], "İki sayı tanımlandı.", [ilk]);
    const adim = (m: string, ad: string, v: string) =>
      ek(2, m, [ilk, kutu({ ad, v, rol: "hedef" })]);
    if (p.y === "virgul")
      adim(
        "**Virgül** iki ayrı değer verir. Konsol aralarına boşluk koyar; işlem yapılmaz.",
        "iki değer",
        `${a} ve ${b}`,
      );
    if (p.y === "arti")
      adim("İki yan da sayı; **+** toplar.", "a + b", String(a + b));
    if (p.y === "metin") {
      adim(
        "Önce `a + ' '` hesaplanır. Bir yan metin olduğu için birleşir.",
        "a + ' '",
        `'${a} '`,
      );
      adim("Metne **b** eklenir.", "sonuç", `'${a} ${b}'`);
    }
    if (p.y === "bas") {
      adim(
        "Soldan başlanır: metin ile **a** birleşir ve sonuç artık **metindir**.",
        "'Toplam: ' + a",
        `'Toplam: ${a}'`,
      );
      adim(
        `Sol yan metin olduğu için **b** de yanına yazılır; ${a} ile ${b} toplanmaz.`,
        "sonuç",
        `'Toplam: ${a}${b}'`,
      );
    }
    if (p.y === "ayrac") {
      adim(
        "**Ayraç** önce hesaplanır: iki yan da sayı.",
        "(a + b)",
        String(a + b),
      );
      adim("Sonra metinle birleşir.", "sonuç", `'Toplam: ${a + b}'`);
    }
    if (p.y === "sablon")
      adim(
        // biome-ignore lint/suspicious/noTemplateCurlyInString: gösterilen kodun kendisi
        "Her `${ }` önce kendi içinde hesaplanır, sonucu metnin o yerine konur.",
        "yerleşen değerler",
        `${a}, ${b}, ${a + b}`,
      );
    const s = yazilan(p);
    ek(2, `Konsola **${s}** yazılır.`, [ilk, cikti(s)]);
    return { cikti: s };
  },
});

const ATAMA: Record<string, [string, number]> = {
  ata: ["l = [1, 2];", 2],
  ekle: ["l.push(2);", 2],
  oku: ["l.length;", 1],
};
const atamaSonucu = (p: Degerler): [string, number] =>
  p.t === "const" && p.i === "ata"
    ? ["TypeError", 1]
    : ["sorunsuz", ATAMA[String(p.i)]?.[1] ?? 1];
const jsata = konuYap({
  ad: "const neyi korur, neyi korumaz?",
  not: NOT,
  girdiler: [
    sec("t", "Tanım", "const", ["const", "const"], ["let", "let"]),
    sec(
      "i",
      "Sonraki satır",
      "ata",
      ["ata", "ada yeni dizi ver"],
      ["ekle", "dizinin içine öğe ekle"],
      ["oku", "yalnız uzunluğunu oku"],
    ),
  ],
  soru: "Konsola ne yazılır? (sözcük, boşluk, sayı)",
  cevap: (p) => atamaSonucu(p).join(" "),
  neden:
    "const yalnız adın başka bir değere bağlanmasını engeller. Dizinin içi değişebilir.",
  gorev: [
    [
      "const kullan ama dizinin iki öğesi olsun.",
      "Adı değil, dizinin içini değiştir.",
      (p) => p.t === "const" && p.i === "ekle",
    ],
    [
      "Ada yeni dizi ver ama hata oluşmasın.",
      "Değişecek ad let ile tanımlanır.",
      (p) => p.t === "let" && p.i === "ata",
    ],
  ],
  kod: (p) => [
    `${p.t} l = [1];`,
    "let s = 'sorunsuz';",
    "try {",
    `  ${ATAMA[String(p.i)]?.[0]}`,
    "} catch (e) {",
    "  s = e.name;",
    "}",
    "console.log(s, l.length);",
  ],
  anlat(p, ek) {
    const [s, n] = atamaSonucu(p);
    const bag = (ad: string, icerik: string): Parca => ({
      t: "bag",
      ad: "Ad ve bağlı olduğu değer",
      o: [
        { ad: "ad", v: `${p.t} l`, ok: ad },
        { ad: "dizi", v: icerik },
      ],
    });
    ek(0, `**l** adı bir öğeli diziye bağlandı.`, [bag("bağlı", "[1]")]);
    if (p.i === "ata")
      ek(
        p.t === "const" ? [3, 5] : 3,
        p.t === "const"
          ? "Ad başka bir diziye bağlanmak isteniyor. **const** buna izin vermez; TypeError oluşur ve catch çalışır."
          : "**let** adı yeni diziye bağlar. Eski dizi artık bu addan görünmez.",
        [
          bag(
            p.t === "const" ? "değişmez" : "yeni",
            n === 2 ? "[1, 2]" : "[1]",
          ),
        ],
      );
    else
      ek(
        3,
        p.i === "ekle"
          ? "**push** adı değiştirmez; bağlı olduğu dizinin **içine** öğe koyar."
          : "Okumak hiçbir şeyi değiştirmez.",
        [bag("bağlı", n === 2 ? "[1, 2]" : "[1]")],
      );
    const c = `${s} ${n}`;
    ek(7, `Konsola **${c}** yazılır.`, [
      bag("bağlı", n === 2 ? "[1, 2]" : "[1]"),
      cikti(c),
    ]);
    return { cikti: c };
  },
});

const TIPLER: Record<string, [string, string, string]> = {
  "42": ["42", "number", "Tam sayı da number türündendir."],
  "3.5": ["3.5", "number", "Ondalık sayı için ayrı bir tür yoktur."],
  "'42'": [
    "'42' (metin)",
    "string",
    "Tırnak içindeki her şey metindir; rakam olsa bile.",
  ],
  true: ["true", "boolean", "Yalnız true ve false bu türdendir."],
  undefined: ["undefined", "undefined", "Henüz değer konmamış demektir."],
  null: [
    "null",
    "object",
    "Dilin ilk sürümünden kalan bir yanlıştır ve eski siteler bozulmasın diye düzeltilmez. null'ı === null ile sına.",
  ],
  "[1, 2]": [
    "[1, 2] (dizi)",
    "object",
    "Dizi de bir nesnedir. Dizi mi diye Array.isArray ile sor.",
  ],
  "{ ad: 'Ada' }": ["{ ad: 'Ada' }", "object", "Nesne."],
  NaN: ["NaN", "number", "Adı “sayı değil” ama türü sayıdır: geçersiz sayı."],
  "() => 1": ["() => 1", "function", "Fonksiyonlar için ayrı yanıt verilir."],
  "7n": ["7n", "bigint", "Sondaki n çok büyük tam sayı türünü seçer."],
};
const jstip = konuYap({
  ad: "typeof hangi türü söyler?",
  not: NOT,
  girdiler: [
    sec(
      "x",
      "Değer",
      "[1, 2]",
      ...Object.entries(TIPLER).map(([k, [m]]): [string, string] => [k, m]),
    ),
  ],
  soru: "Konsola ne yazılır?",
  cevap: (p) => TIPLER[String(p.x)]?.[1] ?? "",
  neden: (p) => TIPLER[String(p.x)]?.[2] ?? "",
  gorev: [
    [
      "Dizi ya da nesne seçmeden “object” yazdır.",
      "“Bilerek boş” anlamına gelen değeri dene.",
      (p) => p.x === "null",
    ],
    [
      "Sayı gibi görünen ama number olmayan bir değer seç.",
      "Tırnağa ya da sondaki harfe bak.",
      (p) => p.x === "'42'" || p.x === "7n",
    ],
  ],
  kod: (p) => [`const x = ${p.x};`, "console.log(typeof x);"],
  anlat(p, ek) {
    const [m, tur, neden] = TIPLER[String(p.x)] ?? ["", "", ""];
    const x = kutu({ ad: "x", v: m });
    ek(0, "Değer bir ada kondu. Tür ada değil, **değere** aittir.", [x]);
    const turler = [
      "number",
      "string",
      "boolean",
      "undefined",
      "bigint",
      "symbol",
      "function",
      "object",
    ];
    ek(1, `**typeof** sekiz yanıttan birini verir: **${tur}**. ${neden}`, [
      x,
      yollar(
        "Olası yanıtlar",
        turler.map((t) => [t, t === tur ? "etkin" : null]),
      ),
    ]);
    ek(1, `Konsola **${tur}** yazılır.`, [x, cikti(tur)]);
    return { cikti: tur };
  },
});

const jskalan = konuYap({
  ad: "Dakikayı saate çevirmek: bölme ve kalan",
  not: NOT,
  girdiler: [
    tam("d", "Toplam dakika", 135, 0, 999),
    onay("y", "Math.floor kullan", true),
  ],
  soru: "Konsola ne yazılır? (saat, boşluk, dakika)",
  cevap: (p) => saat(p).join(" "),
  neden:
    "/ ondalıklı sonuç verir; Math.floor tam saati bırakır. % ise saatlere sığmayan dakikayı verir.",
  gorev: [
    [
      "Kalan 0 olsun.",
      "60'ın katı bir dakika yaz.",
      (p) => S(p, "d") > 0 && S(p, "d") % 60 === 0,
    ],
    [
      "Math.floor olmadan ondalıklı bir saat gör.",
      "Kutuyu kapat ve 60'ın katı olmayan bir sayı yaz.",
      (p) => !p.y && S(p, "d") % 60 !== 0,
    ],
  ],
  kod: (p) => [
    `const d = ${S(p, "d")};`,
    `const saat = ${p.y ? "Math.floor(d / 60)" : "d / 60"};`,
    "const dakika = d % 60;",
    "console.log(saat, dakika);",
  ],
  anlat(p, ek) {
    const d = S(p, "d");
    const [s, k] = saat(p);
    const tamSaat = Math.floor(d / 60);
    const sure = kutu({ ad: "d", v: d });
    const blok = dizi(
      "60 dakikalık bölümler ve artan",
      [...Array.from({ length: Math.min(tamSaat, 8) }, () => 60), d % 60],
      { [Math.min(tamSaat, 8)]: "hedef" },
      { [Math.min(tamSaat, 8)]: "artan" },
    );
    ek(0, `Toplam **${d}** dakika var.`, [sure]);
    ek(
      1,
      p.y
        ? `${d} / 60 = ${Number((d / 60).toFixed(3))}. **Math.floor** aşağı yuvarlar: **${tamSaat}** tam saat.`
        : `Tam sayıya yuvarlanmadı: / her zaman ondalıklı sonuç verebilir: **${s}**.`,
      [
        sure,
        ...(tamSaat <= 8 ? [blok] : []),
        kutu({ ad: "saat", v: String(s), rol: "hedef" }),
      ],
    );
    ek(
      2,
      `**%** bölmeden artanı verir: ${tamSaat} × 60 = ${tamSaat * 60}; ${d} - ${tamSaat * 60} = **${k}**.`,
      [
        sure,
        ...(tamSaat <= 8 ? [blok] : []),
        kutu(
          { ad: "saat", v: String(s) },
          { ad: "dakika", v: k ?? 0, rol: "hedef" },
        ),
      ],
    );
    const c = `${s} ${k}`;
    ek(3, `Konsola **${c}** yazılır.`, [cikti(c)]);
    return { cikti: c };
  },
});
const saat = (p: Degerler) => [
  p.y ? Math.floor(S(p, "d") / 60) : S(p, "d") / 60,
  S(p, "d") % 60,
];

const SOLLAR: [string, string][] = [
  ["0", "0"],
  ["5", "5"],
  ["'Ada'", "'Ada'"],
  ["null", "null"],
  ["undefined", "undefined"],
  ["false", "false"],
];
const SOL: Record<string, unknown> = {
  "0": 0,
  "5": 5,
  "'Ada'": "Ada",
  null: null,
  undefined: undefined,
  false: false,
};
const kisa = (p: Degerler): { solda: boolean; s: string } => {
  const a = SOL[String(p.a)];
  const solda =
    p.i === "||"
      ? Boolean(a)
      : p.i === "&&"
        ? !a
        : a !== null && a !== undefined;
  return { solda, s: String(solda ? a : 10) };
};
const jskisa = konuYap({
  ad: "||, && ve ?? hangi yanı verir?",
  not: NOT,
  girdiler: [
    sec("a", "Sol değer", "0", ...SOLLAR),
    sec("i", "İşleç", "||", ["||", "||"], ["&&", "&&"], ["??", "??"]),
  ],
  soru: "Konsola ne yazılır?",
  cevap: (p) => kisa(p).s,
  neden:
    "Bu işleçler true ya da false değil, iki yandan birini verir. ?? yalnız null ve undefined'da sağa geçer.",
  gorev: [
    [
      "Sol değer 0 iken sonuç da 0 olsun; && kullanma.",
      "0 geçerli bir sayı; yalnız boş değerde sağa geçen işleci seç.",
      (p) => p.a === "0" && p.i === "??",
    ],
    [
      "Sol değer doğru sayılsın ama sonuç 10 olsun.",
      "&& sol yan doğruysa sağ yanı verir.",
      (p) => p.i === "&&" && kisa(p).s === "10",
    ],
  ],
  kod: (p) => [
    `const adet = ${p.a};`,
    `const sonuc = adet ${p.i} 10;`,
    "console.log(sonuc);",
  ],
  anlat(p, ek) {
    const a = SOL[String(p.a)];
    const { solda, s } = kisa(p);
    const kutular = kutu(
      { ad: "adet", v: String(p.a) },
      { ad: "sağ yan", v: 10 },
    );
    ek(0, "Sol yandaki değer.", [kutular]);
    const bos = a === null || a === undefined;
    ek(
      1,
      p.i === "??"
        ? `**??** yalnız “değer var mı?” diye bakar. ${p.a} ${bos ? "boş sayılır" : "bir değerdir"}.`
        : `**${p.i}** sol yanı mantıksal değere çevirir: ${p.a} → **${Boolean(a)}**.`,
      [
        kutular,
        yollar("Karar", [
          ["Sol yan verilir", solda ? "etkin" : "elendi"],
          [
            "Sağ yan verilir",
            solda ? "elendi" : "etkin",
            solda ? "hiç hesaplanmaz" : undefined,
          ],
        ]),
      ],
    );
    ek(2, `Sonuç **${s}**.`, [
      kutu({ ad: "sonuc", v: s, rol: "hedef" }),
      cikti(s),
    ]);
    return { cikti: s };
  },
});

const BASAMAK: [number, string][] = [
  [85, "A"],
  [70, "B"],
  [50, "C"],
];
const harfSirasi = (p: Degerler) => (p.ters ? [...BASAMAK].reverse() : BASAMAK);
const harf = (p: Degerler) =>
  harfSirasi(p).find(([n]) => S(p, "n") >= n)?.[1] ?? "F";
const jskosul = konuYap({
  ad: "else if zincirinde ilk doğru koşul kazanır",
  not: NOT,
  girdiler: [
    tam("n", "Puan", 92, 0, 100),
    onay("ters", "Koşulları küçükten büyüğe diz", false),
  ],
  soru: "Konsola hangi harf yazılır?",
  cevap: harf,
  neden:
    "Koşullar yukarıdan aşağıya sınanır. İlk doğru koşulun bloğu çalışır, kalanlara bakılmaz.",
  gorev: [
    [
      "85 ve üstü bir puan C alsın.",
      "Küçük sınır önce sınanırsa büyük puan da ona takılır.",
      (p) => S(p, "n") >= 85 && harf(p) === "C",
    ],
    [
      "Hiçbir koşul doğru olmasın.",
      "En küçük sınırın altına in.",
      (p) => harf(p) === "F",
    ],
  ],
  kod: (p) => {
    const l = harfSirasi(p);
    return [
      `const puan = ${S(p, "n")};`,
      "let harf;",
      ...l.map(
        ([n, h], i) =>
          `${i ? "} else " : ""}if (puan >= ${n}) {\n  harf = '${h}';`,
      ),
      "} else {\n  harf = 'F';",
      "}",
      "console.log(harf);",
    ].flatMap((s) => s.split("\n"));
  },
  anlat(p, ek, kod) {
    const n = S(p, "n");
    const l = harfSirasi(p);
    const h = harf(p);
    const g = (i: number, bitti = false): Parca[] => [
      kutu({ ad: "puan", v: n }),
      yollar("Koşullar", [
        ...l.map(
          (
            [x, y],
            k,
          ): [string, "etkin" | "gecti" | "elendi" | null, string] => [
            `puan >= ${x} → ${y}`,
            k < i ? "elendi" : k === i ? "etkin" : null,
            k < i
              ? "yanlış"
              : k === i
                ? n >= x
                  ? "doğru"
                  : "yanlış"
                : bitti
                  ? "bakılmadı"
                  : "",
          ],
        ),
        ["else → F", i === l.length ? "etkin" : null],
      ]),
    ];
    ek(0, "Puan alındı.", g(-1));
    for (const [i, [x, y]] of l.entries()) {
      const dogru = n >= x;
      ek(
        bul(kod, `puan >= ${x}`),
        dogru
          ? `${n} >= ${x} **doğru**. harf = **${y}**; kalan koşullara bakılmaz.`
          : `${n} >= ${x} **yanlış**. Sonraki koşula geçilir.`,
        g(i, dogru),
      );
      if (dogru) break;
    }
    if (h === "F")
      ek(
        bul(kod, "'F'"),
        "Hiçbiri doğru değil; **else** çalışır.",
        g(l.length),
      );
    ek(kod.length - 1, `Konsola **${h}** yazılır.`, [
      kutu({ ad: "harf", v: h }),
      cikti(h),
    ]);
    return { cikti: h };
  },
});

const ICECEK: [string, string][] = [
  ["cay", "15"],
  ["kahve", "60"],
  ["su", "10"],
];
const secilen = (p: Degerler) => {
  const i = ICECEK.findIndex(([k]) => k === p.x);
  if (i < 0) return ["yok"];
  return p.b
    ? [ICECEK[i]?.[1] ?? ""]
    : [...ICECEK.slice(i).map(([, f]) => f), "yok"];
};
const jssec = konuYap({
  ad: "switch: break unutulursa",
  not: NOT,
  girdiler: [
    sec(
      "x",
      "Seçim",
      "kahve",
      ["cay", "çay"],
      ["kahve", "kahve"],
      ["su", "su"],
      ["ayran", "ayran (listede yok)"],
    ),
    onay("b", "Her case'in sonunda break olsun", false),
  ],
  soru: "Konsola ne yazılır? (parçaları boşlukla ayır)",
  cevap: (p) => secilen(p).join(" "),
  neden:
    "Eşleşen case'e atlanır. break yoksa program sonraki case'lerin içine düşer ve onları da çalıştırır.",
  gorev: [
    [
      "Kahve seçiliyken yalnız 60 yazılsın.",
      "Her bölümü kapat.",
      (p) => p.x === "kahve" && p.b === true,
    ],
    [
      "break olmadan dört parça birden yazılsın.",
      "En üstteki case'den başla.",
      (p) => secilen(p).length === 4,
    ],
  ],
  kod: (p) => [
    `const secim = '${p.x}';`,
    "const s = [];",
    "switch (secim) {",
    ...ICECEK.flatMap(([k, f]) => [
      `  case '${k}':`,
      `    s.push(${f});${p.b ? " break;" : ""}`,
    ]),
    "  default:",
    "    s.push('yok');",
    "}",
    "console.log(s.join(' '));",
  ],
  anlat(p, ek, kod) {
    const i = ICECEK.findIndex(([k]) => k === p.x);
    const bas = i < 0 ? 3 : i;
    const calisan = secilen(p);
    const g = (n: number): Parca[] => [
      yollar(
        "Bölümler",
        [...ICECEK.map(([k]) => `case '${k}'`), "default"].map((ad, k) => [
          ad,
          k < bas
            ? "elendi"
            : k === bas + n
              ? "etkin"
              : k < bas + n
                ? "gecti"
                : null,
        ]),
      ),
      dizi("s", calisan.slice(0, n + 1)),
    ];
    ek(
      2,
      `**switch** değeri case'lerle **===** gibi karşılaştırır: '${p.x}'.`,
      [kutu({ ad: "secim", v: String(p.x) })],
    );
    calisan.forEach((v, n) => {
      ek(
        bul(kod, v === "yok" ? "'yok'" : `s.push(${v})`),
        n === 0
          ? `${i < 0 ? "Eşleşen case yok; **default** çalışır" : "Eşleşen case bulundu"}: **${v}** eklendi.${p.b && i >= 0 ? " **break** switch'ten çıkarır." : ""}`
          : `**break** yok; program karşılaştırma yapmadan sonraki bölüme düştü: **${v}** eklendi.`,
        g(n),
      );
    });
    const c = calisan.join(" ");
    ek(kod.length - 1, `Konsola **${c}** yazılır.`, [cikti(c)]);
    return { cikti: c };
  },
});

const haftalar = (p: Degerler) => {
  const l: number[] = [];
  let t = S(p, "b");
  if (p.d === "do") {
    do {
      t += S(p, "h");
      l.push(t);
    } while (t < S(p, "hedef"));
  } else
    while (t < S(p, "hedef")) {
      t += S(p, "h");
      l.push(t);
    }
  return l;
};
const jssurec = konuYap({
  ad: "while kaç tur döner?",
  not: NOT,
  girdiler: [
    tam("b", "Kumbaradaki para", 20, 0, 200),
    tam("h", "Her hafta eklenen", 25, 20, 100),
    tam("hedef", "Hedef", 90, 0, 200),
    sec("d", "Döngü", "while", ["while", "while"], ["do", "do...while"]),
  ],
  soru: "Konsola ne yazılır? (hafta sayısı, boşluk, para)",
  cevap: (p) => `${haftalar(p).length} ${haftalar(p).at(-1) ?? S(p, "b")}`,
  neden:
    "while koşula turdan önce bakar; hedefe baştan ulaşılmışsa hiç dönmez. do...while en az bir tur döner.",
  gorev: [
    [
      "Döngü hiç dönmesin.",
      "Para baştan hedefe ulaşmış olmalı ve koşul önce sınanmalı.",
      (p) => haftalar(p).length === 0,
    ],
    [
      "Hedef baştan aşılmış olsun ama yine bir tur dönsün.",
      "do...while'ı seç.",
      (p) => p.d === "do" && S(p, "b") >= S(p, "hedef"),
    ],
  ],
  kod: (p) => {
    const govde = [`  para += ${S(p, "h")};`, "  hafta++;"];
    const kosul = `(para < ${S(p, "hedef")})`;
    return [
      `let para = ${S(p, "b")};`,
      "let hafta = 0;",
      ...(p.d === "do"
        ? ["do {", ...govde, `} while ${kosul};`]
        : [`while ${kosul} {`, ...govde, "}"]),
      "console.log(hafta, para);",
    ];
  },
  anlat(p, ek, kod) {
    const l = haftalar(p);
    const hedef = S(p, "hedef");
    const g = (n: number) => [
      dizi("Haftalık durum", [S(p, "b"), ...l.slice(0, n)], { [n]: "hedef" }),
      kutu({ ad: "hafta", v: n }, { ad: "hedef", v: hedef }),
    ];
    const kosul = bul(kod, "while");
    ek([0, 1], "Başlangıç: henüz hafta geçmedi.", g(0));
    if (p.d !== "do")
      ek(
        kosul,
        `Önce koşul: ${S(p, "b")} < ${hedef} **${S(p, "b") < hedef ? "doğru; tura girilir" : "yanlış; gövde hiç çalışmaz"}**.`,
        g(0),
      );
    l.forEach((t, i) => {
      ek(
        [3, 4],
        `${i + 1}. tur: para **${t}** oldu.${p.d === "do" && i === 0 ? " do...while koşula bakmadan ilk tura girdi." : ""}`,
        g(i + 1),
      );
      ek(
        kosul,
        `${t} < ${hedef} **${t < hedef ? "doğru; bir tur daha" : "yanlış; döngü biter"}**.`,
        g(i + 1),
      );
    });
    const c = `${l.length} ${l.at(-1) ?? S(p, "b")}`;
    ek(kod.length - 1, `Konsola **${c}** yazılır.`, [...g(l.length), cikti(c)]);
    return { cikti: c };
  },
});

const OK: Record<string, [string, (n: number) => string, string]> = {
  kisa: [
    "(n) => n * 2",
    (n) => String(n * 2),
    "Süslü ayraç yok: ifadenin sonucu **kendiliğinden** döner.",
  ],
  unut: [
    "(n) => { n * 2; }",
    () => "undefined",
    "Süslü ayraç bir **gövde** açtı. İşlem yapıldı ama return yok; sonuç atıldı.",
  ],
  don: [
    "(n) => { return n * 2; }",
    (n) => String(n * 2),
    "Gövdede **return** var; değer geri verildi.",
  ],
  nesne: [
    "(n) => ({ kat: n * 2 })",
    (n) => `{ kat: ${n * 2} }`,
    "Nesne **ayraç** içinde olduğu için gövde değil değer sayıldı ve döndü.",
  ],
  tuzak: [
    "(n) => { kat: n * 2 }",
    () => "undefined",
    "Süslü ayraç nesne değil **gövde** sayıldı; `kat:` bir satır etiketi oldu, dönen değer yok.",
  ],
};
const oku = (p: Degerler) => OK[String(p.y)] ?? ["", () => "", ""];
const jsok = konuYap({
  ad: "Ok fonksiyonu ne döndürür?",
  not: NOT,
  girdiler: [
    tam("n", "n", 4, 0, 50),
    sec(
      "y",
      "Yazım",
      "unut",
      ...Object.entries(OK).map(([k, [m]]): [string, string] => [k, m]),
    ),
  ],
  soru: "Konsola ne yazılır?",
  cevap: (p) => oku(p)[1](S(p, "n")),
  neden: (p) => oku(p)[2].replaceAll("**", ""),
  gorev: [
    [
      "Süslü ayraçlı yazımla 20 döndür.",
      "Gövde açıldıysa return gerekir.",
      (p) => p.y === "don" && S(p, "n") === 10,
    ],
    [
      "Fonksiyon bir nesne döndürsün.",
      "Nesnenin süslü ayraçlarını yuvarlak ayraçla sar.",
      (p) => p.y === "nesne",
    ],
  ],
  kod: (p) => [`const f = ${oku(p)[0]};`, `console.log(f(${S(p, "n")}));`],
  anlat(p, ek) {
    const n = S(p, "n");
    const [, hesap, neden] = oku(p);
    const s = hesap(n);
    ek(0, "Fonksiyon tanımlandı ama henüz çalışmadı.", [
      kutu({ ad: "f", v: "fonksiyon" }),
    ]);
    ek(1, `**f(${n})** çağrıldı: n = ${n}, n × 2 = ${n * 2}.`, [
      yigin("Çağrı", [["f", `n = ${n}`, "etkin"]]),
    ]);
    ek([0, 1], neden, [
      kutu({ ad: "hesaplanan", v: n * 2 }, { ad: "dönen", v: s, rol: "hedef" }),
    ]);
    ek(1, `Konsola **${s}** yazılır.`, [cikti(s)]);
    return { cikti: s };
  },
});

const IC: Record<string, [string[], string]> = {
  yeni: [["  let x = 2;"], "2 1"],
  ata: [["  x = 2;"], "2 2"],
  yok: [[], "1 1"],
};
const jskapsam = konuYap({
  ad: "İçerideki x ile dışarıdaki x aynı mı?",
  not: NOT,
  girdiler: [
    sec(
      "i",
      "Fonksiyonun ilk satırı",
      "yeni",
      ["yeni", "let x = 2;"],
      ["ata", "x = 2;"],
      ["yok", "(boş)"],
    ),
  ],
  soru: "Konsola ne yazılır? (içerideki x, boşluk, dışarıdaki x)",
  cevap: (p) => IC[String(p.i)]?.[1] ?? "",
  neden:
    "Bir ad önce en içteki kapsamda aranır, yoksa dışa çıkılır. let yeni bir ad açar; tek başına = var olanı değiştirir.",
  gorev: [
    [
      "Fonksiyon dışarıdaki x'i değiştirsin.",
      "let yazmadan ata.",
      (p) => p.i === "ata",
    ],
    [
      "Fonksiyon x'i yalnız okusun.",
      "İçeride tanım ya da atama olmasın.",
      (p) => p.i === "yok",
    ],
  ],
  kod: (p) => [
    "let x = 1;",
    "function f() {",
    ...(IC[String(p.i)]?.[0] ?? []),
    "  return x;",
    "}",
    "const ic = f();",
    "console.log(ic, x);",
  ],
  anlat(p, ek, kod) {
    const dis = p.i === "ata" ? 2 : 1;
    const g = (ic: string | null, d: number, e: "ic" | "dis" | null) =>
      yigin("Kapsamlar (içten dışa)", [
        ...(ic === null
          ? []
          : [
              ["f'nin içi", ic, e === "ic" ? "etkin" : null] as [
                string,
                string,
                "etkin" | null,
              ],
            ]),
        ["dosya", `x = ${d}`, e === "dis" ? "etkin" : null],
      ]);
    ek(0, "Dosya kapsamında **x** var.", [g(null, 1, "dis")]);
    ek(bul(kod, "const ic"), "**f** çağrıldı; kendi kapsamı açıldı.", [
      g("(boş)", 1, null),
    ]);
    if (p.i !== "yok")
      ek(
        2,
        p.i === "yeni"
          ? "**let** bu kapsamda **yeni** bir x açtı. Dışarıdaki x gizlendi ama değişmedi."
          : "let yok: içeride x bulunmadı, dışarıdaki x bulundu ve **o** değişti.",
        [
          g(
            p.i === "yeni" ? "x = 2" : "(boş)",
            dis,
            p.i === "yeni" ? "ic" : "dis",
          ),
        ],
      );
    ek(
      bul(kod, "return x"),
      p.i === "yeni"
        ? "x önce içeride aranır ve bulunur."
        : "x içeride yok; bir dış kapsamda bulunur.",
      [
        g(
          p.i === "yeni" ? "x = 2" : "(boş)",
          dis,
          p.i === "yeni" ? "ic" : "dis",
        ),
      ],
    );
    const c = IC[String(p.i)]?.[1] ?? "";
    ek(
      kod.length - 1,
      `f bitti, iç kapsam kapandı. Konsola **${c}** yazılır.`,
      [g(null, dis, "dis"), cikti(c)],
    );
    return { cikti: c };
  },
});

const ONE: Record<string, [string, string, string]> = {
  fonk: [
    "function is() { return 'çalıştı'; }",
    "çalıştı",
    "**function** tanımı gövdesiyle birlikte öne alınır; tanımdan önce çağrılabilir.",
  ],
  let: [
    "const is = () => 'çalıştı';",
    "ReferenceError",
    "Ad biliniyor ama satırına gelinmeden **kullanılamaz**. Bu aralığa geçici ölü bölge denir.",
  ],
  var: [
    "var is = () => 'çalıştı';",
    "TypeError",
    "**var** adı öne alınır ama değeri henüz **undefined**. undefined bir fonksiyon gibi çağrılamaz.",
  ],
};
const jsone = konuYap({
  ad: "Tanımdan önce çağırmak",
  not: NOT,
  girdiler: [
    sec(
      "t",
      "Alttaki tanım",
      "fonk",
      ["fonk", "function is() { … }"],
      ["let", "const is = () => …"],
      ["var", "var is = () => …"],
    ),
    onay("once", "Çağrı tanımdan önce olsun", true),
  ],
  soru: "Konsola ne yazılır?",
  cevap: (p) => oneCik(p),
  neden: (p) =>
    p.once
      ? (ONE[String(p.t)]?.[2] ?? "").replaceAll("**", "")
      : "Çağrı tanımdan sonra; üç yazım da çalışır.",
  gorev: [
    [
      "Çağrı önce olsun ve TypeError oluşsun.",
      "Adı öne alınan ama değeri alınmayan tanımı seç.",
      (p) => oneCik(p) === "TypeError",
    ],
    [
      "const ile yazılan fonksiyon çalışsın.",
      "Çağrıyı tanımın altına taşı.",
      (p) => p.t === "let" && !p.once,
    ],
  ],
  kod: (p) => {
    const t = ONE[String(p.t)]?.[0] ?? "";
    const c = ["try {", "  s = is();", "} catch (e) {", "  s = e.name;", "}"];
    return ["let s;", ...(p.once ? [...c, t] : [t, ...c]), "console.log(s);"];
  },
  anlat(p, ek, kod) {
    const s = oneCik(p);
    const t = bul(kod, ONE[String(p.t)]?.[0] ?? "");
    const v = (hazir: boolean) =>
      hazir || p.t === "fonk"
        ? "fonksiyon"
        : p.t === "var"
          ? "undefined"
          : "henüz kullanılamaz";
    ek(
      t,
      "Motor çalışmaya başlamadan önce tanımları tarar ve adları not eder.",
      [kutu({ ad: "is", v: v(false), rol: "hedef" })],
    );
    if (!p.once)
      ek(t, "Çalışma tanım satırına geldi; ad artık hazır.", [
        kutu({ ad: "is", v: v(true), rol: "hedef" }),
      ]);
    ek(
      s === "çalıştı"
        ? bul(kod, "s = is()")
        : [bul(kod, "s = is()"), bul(kod, "e.name")],
      p.once
        ? (ONE[String(p.t)]?.[2] ?? "")
        : "Çağrı tanımdan **sonra** olduğu için sorun yok.",
      [kutu({ ad: "is", v: v(!p.once) }, { ad: "s", v: s, rol: "hedef" })],
    );
    ek(kod.length - 1, `Konsola **${s}** yazılır.`, [cikti(s)]);
    return { cikti: s };
  },
});
const oneCik = (p: Degerler) =>
  p.once ? (ONE[String(p.t)]?.[1] ?? "") : "çalıştı";

const geri = (p: Degerler) =>
  p.v === "ad"
    ? Array.from({ length: S(p, "n") }, (_, i) => String(i + 1))
    : ["undefined", "TypeError"];
const jsgeri = konuYap({
  ad: "Fonksiyonu vermek mi, çağırmak mı?",
  not: NOT,
  girdiler: [
    tam("n", "Kaç kez", 3, 1, 5),
    sec(
      "v",
      "İkinci değer",
      "ad",
      ["ad", "yaz (fonksiyonun kendisi)"],
      ["cagri", "yaz() (çağrının sonucu)"],
    ),
  ],
  soru: "Konsola ne yazılır? (parçaları boşlukla ayır)",
  cevap: (p) => geri(p).join(" "),
  neden:
    "yaz fonksiyonun kendisidir; tekrarla onu istediği zaman çağırır. yaz() ise hemen çalışır ve geriye undefined kalır.",
  gorev: [
    [
      "Fonksiyon tam beş kez çağrılsın.",
      "Adı ayraçsız ver, sayıyı artır.",
      (p) => p.v === "ad" && S(p, "n") === 5,
    ],
    [
      "“is is not a function” hatasına yol açan yazımı bul.",
      "Ayraç fonksiyonu hemen çalıştırır.",
      (p) => p.v === "cagri",
    ],
  ],
  kod: (p) => [
    "const s = [];",
    "const yaz = (i) => { s.push(String(i)); };",
    "function tekrarla(n, is) {",
    "  for (let i = 1; i <= n; i++) is(i);",
    "}",
    "try {",
    `  tekrarla(${S(p, "n")}, ${p.v === "ad" ? "yaz" : "yaz()"});`,
    "} catch (e) {",
    "  s.push(e.name);",
    "}",
    "console.log(s.join(' '));",
  ],
  anlat(p, ek) {
    const l = geri(p);
    const n = S(p, "n");
    if (p.v === "ad") {
      ek(
        6,
        "**yaz** ayraçsız verildi: çalışmadı, fonksiyonun kendisi iletildi.",
        [
          yigin("Çağrı", [["tekrarla", `n = ${n}, is = yaz`, "etkin"]]),
          dizi("s", []),
        ],
      );
      l.forEach((_, i) => {
        ek(
          3,
          `${i + 1}. tur: tekrarla **is(${i + 1})** diyerek yaz'ı çağırır.`,
          [
            yigin("Çağrı", [
              ["yaz", `i = ${i + 1}`, "etkin"],
              ["tekrarla", `n = ${n}, is = yaz`],
            ]),
            dizi("s", l.slice(0, i + 1), { [i]: "hedef" }),
          ],
        );
      });
    } else {
      ek(
        [6, 1],
        "**yaz()** önce kendisi çalışır; i verilmediği için **undefined** eklenir. Geriye değer döndürmez.",
        [dizi("s", ["undefined"], { 0: "hedef" })],
      );
      ek(
        [3, 8],
        "tekrarla'ya fonksiyon yerine **undefined** gitti. is(1) çağrılamaz: TypeError.",
        [
          yigin("Çağrı", [["tekrarla", `n = ${n}, is = undefined`, "etkin"]]),
          dizi("s", l, { 1: "hedef" }),
        ],
      );
    }
    const c = l.join(" ");
    ek(10, `Konsola **${c}** yazılır.`, [cikti(c)]);
    return { cikti: c };
  },
});

const DIZI_IS: Record<string, [string, string, (l: number[]) => void, string]> =
  {
    push: [
      "push(9)",
      "sona ekle: push(9)",
      (l) => l.push(9),
      "Sona eklendi; öbür öğelerin sırası değişmedi.",
    ],
    pop: [
      "pop()",
      "sondan çıkar: pop()",
      (l) => l.pop(),
      "Son öğe çıktı; öbür öğelerin sırası değişmedi.",
    ],
    unshift: [
      "unshift(9)",
      "başa ekle: unshift(9)",
      (l) => l.unshift(9),
      "Başa eklendi; bütün öğeler **bir sağa** kaydı.",
    ],
    shift: [
      "shift()",
      "baştan çıkar: shift()",
      (l) => l.shift(),
      "İlk öğe çıktı; bütün öğeler **bir sola** kaydı.",
    ],
  };
const diziSonra = (p: Degerler) => {
  const l = [1, 2, 3];
  const ara: number[][] = [];
  for (const k of ["b", "c"]) {
    DIZI_IS[String(p[k])]?.[2](l);
    ara.push([...l]);
  }
  return ara;
};
const diziSecenek = Object.entries(DIZI_IS).map(
  ([k, [, m]]): [string, string] => [k, m],
);
const jsdizi = konuYap({
  ad: "Diziye baştan ve sondan ekle, çıkar",
  not: NOT,
  girdiler: [
    sec("b", "İlk işlem", "push", ...diziSecenek),
    sec("c", "İkinci işlem", "shift", ...diziSecenek),
  ],
  soru: "Konsola ne yazılır? (öğeler boşlukla, sonra | ve l[0])",
  cevap: (p) => diziCikti(p),
  neden:
    "push ve pop sonda, unshift ve shift başta çalışır. Baştaki işlem bütün sıra numaralarını kaydırır.",
  gorev: [
    [
      "İki işlemden sonra dizi yine 1 2 3 olsun.",
      "Eklediğini aynı uçtan çıkar.",
      (p) => diziSonra(p)[1]?.join() === "1,2,3",
    ],
    [
      "l[0] 3 olsun.",
      "Baştan iki kez çıkar.",
      (p) => diziSonra(p)[1]?.[0] === 3,
    ],
  ],
  kod: (p) => [
    "const l = [1, 2, 3];",
    `l.${DIZI_IS[String(p.b)]?.[0]};`,
    `l.${DIZI_IS[String(p.c)]?.[0]};`,
    "console.log(l.join(' ') + ' | ' + l[0]);",
  ],
  anlat(p, ek) {
    ek(0, "Sıra numaraları **0**'dan başlar: ilk öğe l[0].", [
      dizi("l", [1, 2, 3], { 0: "kaynak" }),
    ]);
    diziSonra(p).forEach((l, i) => {
      const tur = String(p[i ? "c" : "b"]);
      ek(i + 1, DIZI_IS[tur]?.[3] ?? "", [
        dizi(
          "l",
          l,
          tur === "push"
            ? { [l.length - 1]: "hedef" }
            : tur === "unshift"
              ? { 0: "hedef" }
              : {},
        ),
        kutu({ ad: "l.length", v: l.length }),
      ]);
    });
    const c = diziCikti(p);
    ek(3, `Konsola **${c}** yazılır.`, [
      dizi("l", diziSonra(p)[1] ?? [], { 0: "kaynak" }),
      cikti(c),
    ]);
    return { cikti: c };
  },
});
const diziCikti = (p: Degerler) => {
  const l = diziSonra(p)[1] ?? [];
  return `${l.join(" ")} | ${l[0]}`;
};

const HARFLER = ["a", "b", "c", "d", "e"];
const dilim = (p: Degerler) => {
  const l = [...HARFLER];
  const r =
    p.i === "slice"
      ? l.slice(S(p, "x"), S(p, "y"))
      : l.splice(S(p, "x"), S(p, "y"));
  return { l, r };
};
const dilimCikti = (p: Degerler) => {
  const { l, r } = dilim(p);
  return `${r.join("") || "yok"} / ${l.join("") || "yok"}`;
};
const jsdilim = konuYap({
  ad: "slice ile splice arasındaki fark",
  not: NOT,
  girdiler: [
    sec(
      "i",
      "Metot",
      "slice",
      ["slice", "slice(x, y): x'ten y'ye kadar"],
      ["splice", "splice(x, y): x'ten başla, y öğe çıkar"],
    ),
    tam("x", "x", 1, -5, 5),
    tam("y", "y", 3, 0, 5),
  ],
  soru: "Konsola ne yazılır? (dönen / kalan, boşluklarla)",
  cevap: dilimCikti,
  neden:
    "slice kopya verir ve ikinci değer bitiş sırasıdır (o öğe girmez). splice diziyi değiştirir ve ikinci değer kaç öğe çıkacağıdır.",
  gorev: [
    [
      "Dizi değişmeden “de” dönsün.",
      "Eksi değer sondan sayar; y dizinin uzunluğu olsun.",
      (p) => dilimCikti(p) === "de / abcde",
    ],
    [
      "Dizide yalnız a ve e kalsın.",
      "splice 1. sıradan başlayıp üç öğe çıkarsın.",
      (p) => dilim(p).l.join("") === "ae",
    ],
  ],
  kod: (p) => [
    "const l = ['a', 'b', 'c', 'd', 'e'];",
    `const r = l.${p.i}(${S(p, "x")}, ${S(p, "y")});`,
    "console.log(`${r.join('') || 'yok'} / ${l.join('') || 'yok'}`);",
  ],
  anlat(p, ek) {
    const { l, r } = dilim(p);
    const x = S(p, "x");
    const bas = Math.min(x < 0 ? 5 + x : x, 5);
    ek(0, "Beş öğeli dizi.", [dizi("l", HARFLER)]);
    if (x < 0)
      ek(1, `Eksi sıra sondan sayılır: ${x} → 5 ${x} = **${bas}**.`, [
        dizi("l", HARFLER, { [bas]: "kaynak" }, { [bas]: "başlangıç" }),
      ]);
    const son = bas + r.length;
    ek(
      1,
      p.i === "slice"
        ? `**slice**: ${bas}. sıradan başlar, **${S(p, "y")}. sıradan önce** biter.${r.length ? "" : " Bitiş başlangıçtan sonra gelmediği için boş dizi verir."}`
        : `**splice**: ${bas}. sıradan başlayıp en çok **${S(p, "y")} öğe** çıkarır.`,
      [
        dizi(
          "l (önce)",
          HARFLER,
          Object.fromEntries(
            HARFLER.map((_, i) => [i, i >= bas && i < son ? "kaynak" : null]),
          ) as Record<number, "kaynak">,
        ),
        dizi("r (dönen)", r),
      ],
    );
    ek(
      1,
      p.i === "slice"
        ? "Asıl dizi **olduğu gibi** kaldı."
        : "Çıkan öğeler asıl diziden **silindi**; kalanlar kaydı.",
      [dizi("l (sonra)", l), dizi("r (dönen)", r)],
    );
    const c = dilimCikti(p);
    ek(2, `Konsola **${c}** yazılır.`, [
      not("Önce dönen dizi, sonra asıl dizi."),
      cikti(c),
    ]);
    return { cikti: c };
  },
});

export const JS_EK = {
  jssatir,
  jskonsol,
  jsata,
  jstip,
  jskalan,
  jskisa,
  jskosul,
  jssec,
  jssurec,
  jsok,
  jskapsam,
  jsone,
  jsgeri,
  jsdizi,
  jsdilim,
} satisfies Record<string, K>;
