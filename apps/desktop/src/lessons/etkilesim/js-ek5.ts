/**
 * JavaScript etkileşimli konuları, altıncı bölüm (0.9.5): düzenli ifade, tarih, saklama, zamanlama, sınama ve hız
 * dersleri. Çıktılar js.ts ile aynı biçimde, uygulamanın JavaScript motoruyla karşılaştırılır.
 */
import { cikti, kutu } from "./cpp-ek.ts";
import { dizi, type K, konuYap, sec, tam } from "./konuYap.ts";
import { type Degerler, sayi as S } from "./tip.ts";

const NOT =
  "Hazır anlatım: adımları PraxByte hesaplar. Kodu değiştirip çalıştırmak için dersteki örneği ya da laboratuvarı kullan.";

/** seçenek → [koddaki kalıp, aranan, okunuşu] */
const KALIPLAR: Record<string, [string, RegExp, string]> = {
  rakam: ["/\\d/", /\d/, "Metnin herhangi bir yerinde **bir rakam** arar."],
  bes: ["/\\d{5}/", /\d{5}/, "Yan yana **beş rakam** arar; başı sonu serbest."],
  tam: [
    "/^\\d{5}$/",
    /^\d{5}$/,
    "^ baş, $ son demektir: metnin **tamamı** beş rakam olmalı.",
  ],
};
const kalip = (p: Degerler) => KALIPLAR[String(p.k)] ?? ["", /$^/, ""];
const uyan = (p: Degerler) => kalip(p)[1].exec(String(p.m));
const jskalip = konuYap({
  ad: "Kalıp bu metne uyar mı?",
  not: NOT,
  girdiler: [
    sec(
      "k",
      "Kalıp",
      "bes",
      ...Object.entries(KALIPLAR).map(([k, x]): [string, string] => [k, x[0]]),
    ),
    sec(
      "m",
      "Metin",
      "no 06100!",
      ["06100", "06100"],
      ["no 06100!", "no 06100!"],
      ["oda 12", "oda 12"],
      ["Ankara", "Ankara"],
    ),
  ],
  soru: "Konsola ne yazılır?",
  cevap: (p) => String(Boolean(uyan(p))),
  neden: (p) => kalip(p)[2].replaceAll("**", ""),
  gorev: [
    [
      "İçinde beş rakam olduğu hâlde false çıkar.",
      "Baş ve son işaretleri fazladan karakter bırakmaz.",
      (p) => p.k === "tam" && p.m === "no 06100!",
    ],
    [
      "Metnin tamamını denetleyen kalıpla true al.",
      "Metinde beş rakamdan başka bir şey olmamalı.",
      (p) => p.k === "tam" && p.m === "06100",
    ],
  ],
  kod: (p) => [
    `const kalip = ${kalip(p)[0]};`,
    `const metin = "${p.m}";`,
    "console.log(kalip.test(metin));",
  ],
  anlat(p, ek) {
    const harf = [...String(p.m)];
    const e = uyan(p);
    ek(0, kalip(p)[2], [kutu({ ad: "kalip", v: kalip(p)[0], rol: "kaynak" })]);
    ek(1, "Metin karakter karakter incelenir.", [dizi("metin", harf)]);
    const c = String(Boolean(e));
    ek(
      2,
      e
        ? `**${e[0]}** kalıba uyar; test true verir.`
        : "Hiçbir yerde kalıba uyan bir parça yok; test false verir.",
      [
        dizi(
          "metin",
          harf,
          Object.fromEntries(
            [...(e?.[0] ?? "")].map((_, i) => [(e?.index ?? 0) + i, "hedef"]),
          ),
        ),
        cikti(c),
      ],
    );
    return { cikti: c };
  },
});

const gunEkle = (t: string, n: number) => {
  const y = new Date(`${t}T00:00:00Z`);
  y.setUTCDate(y.getUTCDate() + n);
  return y.toISOString().slice(0, 10);
};
const jstarih = konuYap({
  ad: "Gün eklenince ay nasıl değişir?",
  not: NOT,
  girdiler: [
    sec(
      "t",
      "Başlangıç",
      "2026-12-30",
      ["2026-12-30", "30 Aralık 2026"],
      ["2027-02-27", "27 Şubat 2027"],
      ["2028-02-27", "27 Şubat 2028 (artık yıl)"],
    ),
    tam("n", "Eklenecek gün", 3, 0, 10),
  ],
  soru: "Konsola hangi tarih yazılır? (yıl-ay-gün)",
  cevap: (p) => gunEkle(String(p.t), S(p, "n")),
  neden: "Gün sayısı ayı aşınca Date artanı sonraki aya kendisi aktarır.",
  gorev: [
    [
      "29 Şubat tarihini yazdır.",
      "Bu gün yalnız artık yıllarda vardır.",
      (p) => gunEkle(String(p.t), S(p, "n")) === "2028-02-29",
    ],
    [
      "1 Ocak 2027'ye ulaş.",
      "Aralık 31 gündür.",
      (p) => gunEkle(String(p.t), S(p, "n")) === "2027-01-01",
    ],
  ],
  kod: (p) => [
    `const t = new Date("${p.t}T00:00:00Z");`,
    `t.setUTCDate(t.getUTCDate() + ${S(p, "n")});`,
    "console.log(t.toISOString().slice(0, 10));",
  ],
  anlat(p, ek) {
    const [y, a, g] = String(p.t).split("-");
    const n = S(p, "n");
    const top = Number(g) + n;
    const son = new Date(Date.UTC(Number(y), Number(a), 0)).getUTCDate();
    ek(0, `Tarih saklanır. Bu ay **${son}** gün sürer.`, [
      kutu({ ad: "t", v: String(p.t) }, { ad: "ayın günü", v: Number(g) }),
    ]);
    const c = gunEkle(String(p.t), n);
    ek(
      1,
      top > son
        ? `${Number(g)} + ${n} = ${top}; ay ${son} gün olduğu için **${top - son}** gün sonraki aya geçer.`
        : `${Number(g)} + ${n} = **${top}**; aynı ayın içinde kalır.`,
      [
        kutu(
          { ad: "istenen gün", v: top, rol: "kaynak" },
          { ad: "t", v: c, rol: "hedef" },
        ),
      ],
    );
    ek(2, "Yıl-ay-gün bölümü yazılır.", [kutu({ ad: "t", v: c }), cikti(c)]);
    return { cikti: c };
  },
});

const TEMIZLE: [string, string][] = [
  ["yok", "hiçbiri"],
  ["sessionStorage", "sessionStorage"],
  ["localStorage", "localStorage"],
];
const okunan = (p: Degerler) =>
  p.s === p.o ? "null" : p.o === "sessionStorage" ? "koyu" : "mavi";
const jsoturum = konuYap({
  ad: "Aynı ad iki saklama alanında karışır mı?",
  not: `${NOT} Gerçek tarayıcıda sessionStorage sekme kapanınca kendiliğinden boşalır.`,
  girdiler: [
    sec("s", "Temizlenen alan", "sessionStorage", ...TEMIZLE),
    sec(
      "o",
      "Okunan alan",
      "localStorage",
      ["sessionStorage", "sessionStorage"],
      ["localStorage", "localStorage"],
    ),
  ],
  soru: "Konsola ne yazılır?",
  cevap: okunan,
  neden:
    "İki alan ayrıdır: birini temizlemek ötekini etkilemez. Olmayan ad null verir.",
  gorev: [
    [
      "Kaydı silinmiş bir alandan oku.",
      "Temizlenen ile okunan aynı alan olsun.",
      (p) => p.s === p.o,
    ],
    [
      "sessionStorage temizlenmeden koyu yazdır.",
      "koyu değeri sessionStorage içinde.",
      (p) => p.o === "sessionStorage" && p.s !== "sessionStorage",
    ],
  ],
  kod: (p) => [
    'sessionStorage.setItem("tema", "koyu");',
    'localStorage.setItem("tema", "mavi");',
    ...(p.s === "yok" ? [] : [`${p.s}.clear();`]),
    `console.log(${p.o}.getItem("tema"));`,
  ],
  anlat(p, ek, kod) {
    const v: Record<string, string | null> = {
      sessionStorage: null,
      localStorage: null,
    };
    const g = (ad = "", rol: "kaynak" | "hedef" = "hedef") =>
      kutu(
        ...Object.entries(v).map(([k, x]) => ({
          ad: `${k}: tema`,
          v: x,
          rol: k === ad ? rol : null,
        })),
      );
    v.sessionStorage = "koyu";
    ek(0, "Değer yalnız **sessionStorage** içine yazılır.", [
      g("sessionStorage"),
    ]);
    v.localStorage = "mavi";
    ek(1, "Aynı ad **localStorage** içinde ayrı bir kayıttır.", [
      g("localStorage"),
    ]);
    if (p.s !== "yok") {
      v[String(p.s)] = null;
      ek(2, `**${p.s}** boşaltılır; öteki alan olduğu gibi kalır.`, [
        g(String(p.s)),
      ]);
    }
    const c = okunan(p);
    ek(
      kod.length - 1,
      c === "null"
        ? "Alanda bu ad yok; getItem **null** verir."
        : `**${p.o}** içindeki değer okunur.`,
      [g(String(p.o), "kaynak"), cikti(c)],
    );
    return { cikti: c };
  },
});

const yetisti = (p: Degerler) => S(p, "a") < S(p, "b");
const jssinir = konuYap({
  ad: "Yanıt mı önce gelir, süre mi dolar?",
  not: NOT,
  girdiler: [
    tam("a", "Yanıtın süresi (ms)", 200, 10, 500),
    tam("b", "Süre sınırı (ms)", 100, 10, 500),
  ],
  denetle: (p) =>
    S(p, "a") === S(p, "b")
      ? "İki süre farklı olsun; eşitken hangisinin önce biteceğine güvenilmez."
      : null,
  soru: "Konsola ne yazılır?",
  cevap: (p) => (yetisti(p) ? "veri" : "zaman aşımı"),
  neden: "Promise.race ilk biten işin sonucunu alır, ötekini beklemez.",
  gorev: [
    ["Yanıt sınırdan önce gelsin.", "Sınırı yanıttan uzun yap.", yetisti],
    [
      "Yanıt 300 ms sürsün, yine de zaman aşımı olsun.",
      "Sınır 300'den kısa olmalı.",
      (p) => S(p, "a") === 300 && !yetisti(p),
    ],
  ],
  kod: (p) => [
    "const bekle = (ms, v) =>",
    "  new Promise((r) => setTimeout(r, ms, v));",
    "Promise.race([",
    `  bekle(${S(p, "a")}, "veri"),`,
    `  bekle(${S(p, "b")}, "zaman aşımı"),`,
    "]).then((v) => console.log(v));",
  ],
  anlat(p, ek) {
    const [a, b] = [S(p, "a"), S(p, "b")];
    const g = (t: number) =>
      kutu(
        { ad: "geçen süre", v: `${t} ms` },
        {
          ad: "yanıt",
          v: t >= a ? "veri" : null,
          rol: t >= a ? "hedef" : null,
        },
        {
          ad: "sınır",
          v: t >= b ? "zaman aşımı" : null,
          rol: t >= b ? "hedef" : null,
        },
      );
    ek([3, 4], "İki bekleyiş **aynı anda** başlar.", [g(0)]);
    const ilk = Math.min(a, b);
    const c = yetisti(p) ? "veri" : "zaman aşımı";
    ek(yetisti(p) ? 3 : 4, `**${ilk} ms** sonra ilk biten budur.`, [g(ilk)]);
    ek(5, "race ilk sonucu alır. Öteki iş sürer ama sonucu kullanılmaz.", [
      g(ilk),
      cikti(c),
    ]);
    return { cikti: c };
  },
});

const kezler = (p: Degerler) => (S(p, "a") < S(p, "g") ? 1 : 2);
const jsgecikme = konuYap({
  ad: "Geciktirilen iş kaç kez çalışır?",
  not: NOT,
  girdiler: [
    tam("g", "Gecikme (ms)", 300, 50, 500),
    tam("a", "İki tuş arası (ms)", 100, 50, 500),
  ],
  denetle: (p) =>
    S(p, "a") === S(p, "g") ? "İki süre birbirinden farklı olsun." : null,
  soru: "Arama kaç kez yapılır?",
  cevap: kezler,
  neden: (p) =>
    kezler(p) === 1
      ? "İkinci tuş, ilk bekleyişi bitmeden iptal eder."
      : "İlk bekleyiş ikinci tuştan önce doldu; arama iki kez yapıldı.",
  gorev: [
    [
      "Arama iki kez yapılsın.",
      "İkinci tuş gecikmeden sonra gelsin.",
      (p) => kezler(p) === 2,
    ],
    [
      "Tuşlar arasında 400 ms varken tek arama yapılsın.",
      "Gecikme bu aralıktan uzun olmalı.",
      (p) => S(p, "a") === 400 && kezler(p) === 1,
    ],
  ],
  kod: (p) => [
    "let arama = 0;",
    "let z;",
    "function tus() {",
    "  clearTimeout(z);",
    `  z = setTimeout(() => arama++, ${S(p, "g")});`,
    "}",
    "tus();",
    `setTimeout(tus, ${S(p, "a")});`,
    "setTimeout(() => console.log(arama), 1500);",
  ],
  anlat(p, ek) {
    const [g, a] = [S(p, "g"), S(p, "a")];
    const k = (t: number, bekleyen: string | null, n: number) =>
      kutu(
        { ad: "geçen süre", v: `${t} ms` },
        { ad: "bekleyen arama", v: bekleyen, rol: bekleyen ? "kaynak" : null },
        { ad: "arama", v: n, rol: bekleyen ? null : "hedef" },
      );
    ek([6, 4], `İlk tuş: arama **${g}. ms** için kurulur.`, [
      k(0, `${g}. ms`, 0),
    ]);
    const iki = kezler(p) === 2;
    if (iki) ek(4, "Süre doldu; **ilk arama** yapılır.", [k(g, null, 1)]);
    ek(
      [7, 3, 4],
      iki
        ? "İkinci tuş gelince iptal edilecek bir bekleyiş kalmamıştır; yenisi kurulur."
        : `**${a}. ms**: ikinci tuş eski bekleyişi iptal eder, süre baştan başlar.`,
      [k(a, `${a + g}. ms`, iki ? 1 : 0)],
    );
    const c = String(kezler(p));
    ek(4, "Başka tuş gelmedi; bekleyen arama yapılır.", [
      k(a + g, null, kezler(p)),
    ]);
    ek(8, "Toplam arama sayısı yazılır.", [cikti(c)]);
    return { cikti: c };
  },
});

const gecti = (p: Degerler) =>
  (p.i === ">=" ? S(p, "y") >= 18 : S(p, "y") > 18) === S(p, "y") >= 18;
const jssinama = konuYap({
  ad: "Sınama hatayı yakalar mı?",
  not: `${NOT} Kural: 18 yaş ve üstü reşittir.`,
  girdiler: [
    sec("i", "Koddaki işleç", ">", [">=", ">= (doğru)"], [">", "> (hatalı)"]),
    tam("y", "Sınanan yaş", 25, 16, 30),
  ],
  soru: "Sınama ne yazar?",
  cevap: (p) => (gecti(p) ? "geçti" : "KALDI"),
  neden: (p) =>
    gecti(p)
      ? "Kodun yanıtı bu yaş için beklenenle aynı."
      : "18 tam sınırdadır; > onu dışarıda bırakır.",
  gorev: [
    [
      "Hatalı kodu yakalayan yaşı bul.",
      "Hatalar en çok sınır değerinde saklanır.",
      (p) => !gecti(p),
    ],
    [
      "Doğru kodu sınır değeriyle sına.",
      "Kural 18 yaşından söz ediyor.",
      (p) => p.i === ">=" && S(p, "y") === 18,
    ],
  ],
  kod: (p) => [
    `const resit = (yas) => yas ${p.i} 18;`,
    `const gelen = resit(${S(p, "y")});`,
    `const beklenen = ${S(p, "y") >= 18};`,
    'console.log(gelen === beklenen ? "geçti" : "KALDI");',
  ],
  anlat(p, ek) {
    const y = S(p, "y");
    const gelen = String(p.i === ">=" ? y >= 18 : y > 18);
    ek(1, `Kod çalışır: \`${y} ${p.i} 18\` sonucu **${gelen}**.`, [
      kutu({ ad: "yas", v: y }, { ad: "gelen", v: gelen, rol: "hedef" }),
    ]);
    const b = String(y >= 18);
    ek(2, "Beklenen yanıt koddan değil, **kuraldan** yazılır.", [
      kutu({ ad: "gelen", v: gelen }, { ad: "beklenen", v: b, rol: "hedef" }),
    ]);
    const c = gecti(p) ? "geçti" : "KALDI";
    ek(
      3,
      gecti(p)
        ? p.i === ">"
          ? "İkisi aynı: sınama geçti ama kod **hâlâ hatalı**. Bu yaş hatayı göstermez."
          : "İkisi aynı: sınama geçti."
        : "İkisi farklı: sınama hatayı **yakaladı**.",
      [
        kutu(
          { ad: "gelen", v: gelen, rol: "kaynak" },
          { ad: "beklenen", v: b, rol: "kaynak" },
        ),
        cikti(c),
      ],
    );
    return { cikti: c };
  },
});

const bakis = (p: Degerler) => (p.y === "dizi" ? S(p, "n") ** 2 : S(p, "n"));
const jsyavas = konuYap({
  ad: "Liste büyüyünce iş kaç katına çıkar?",
  not: `${NOT} Sayılan, süre değil karşılaştırma ve soru sayısıdır.`,
  girdiler: [
    sec(
      "y",
      "Arama yolu",
      "dizi",
      ["dizi", "iki döngü"],
      ["kume", "Set ile sormak"],
    ),
    tam("n", "Liste uzunluğu", 4, 2, 50),
  ],
  soru: "Kaç kez bakılır?",
  cevap: bakis,
  neden: (p) =>
    p.y === "dizi"
      ? "Her öğe için liste baştan sona gezilir: n × n."
      : "Set'e her öğe için bir kez sorulur: n.",
  gorev: [
    [
      "100 kez bakılsın.",
      "10 × 10 = 100.",
      (p) => p.y === "dizi" && S(p, "n") === 10,
    ],
    [
      "50 öğe için yalnız 50 kez bakılsın.",
      "İkinci listeyi gezmeyen yolu seç.",
      (p) => p.y === "kume" && S(p, "n") === 50,
    ],
  ],
  kod: (p) => [
    `const l = Array.from({ length: ${S(p, "n")} }, (_, i) => i);`,
    "let bakis = 0;",
    ...(p.y === "dizi"
      ? ["for (const x of l)", "  for (const y of l) bakis++;"]
      : [
          "const kume = new Set(l);",
          "for (const x of l) { bakis++; kume.has(x); }",
        ]),
    "console.log(bakis);",
  ],
  anlat(p, ek) {
    const n = S(p, "n");
    const d = p.y === "dizi";
    const k = (oge: number, b: number) =>
      kutu(
        { ad: "incelenen öğe", v: `${oge} / ${n}` },
        { ad: "bakis", v: b, rol: b ? "hedef" : null },
      );
    ek([0, 1], `Listede **${n}** öğe var; sayaç 0.`, [k(0, 0)]);
    if (!d) ek(2, "Set öğeleri aramaya hazır tutar.", [k(0, 0)]);
    const bir = d ? n : 1;
    ek(
      3,
      d
        ? `İlk öğe için bütün liste gezilir: **${n}** bakış.`
        : "İlk öğe için Set'e **bir** soru sorulur.",
      [k(1, bir)],
    );
    ek(3, `İkinci öğe aynı işi yineler: **${2 * bir}**.`, [k(2, 2 * bir)]);
    const c = String(bakis(p));
    ek(3, `Son öğeden sonra ${n} × ${bir} = **${c}**.`, [k(n, bakis(p))]);
    ek(
      4,
      `Liste iki katına çıksaydı bu sayı **${d ? "dört" : "iki"}** katına çıkardı.`,
      [
        {
          t: "cubuk",
          ad: `${n} öğe için bakış sayısı`,
          o: [
            { ad: "iki döngü", v: n * n, e: d },
            { ad: "Set ile sormak", v: n, e: !d },
          ],
        },
        cikti(c),
      ],
    );
    return { cikti: c };
  },
});

export const JS_EK5 = {
  jskalip,
  jstarih,
  jsoturum,
  jssinir,
  jsgecikme,
  jssinama,
  jsyavas,
} satisfies Record<string, K>;
