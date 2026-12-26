/**
 * JavaScript etkileşimli konuları, dördüncü bölüm (0.9.5): önce anlatımı olmayan üç ders. Çıktılar js.ts ile
 * aynı biçimde, uygulamanın JavaScript motoruyla karşılaştırılır.
 */
import { bul, cikti, kutu } from "./cpp-ek.ts";
import { type K, konuYap, sec, tam, yollar } from "./konuYap.ts";
import { type Degerler, sayi as S } from "./tip.ts";

const NOT =
  "Hazır anlatım: adımları PraxByte hesaplar. Kodu değiştirip çalıştırmak için dersteki örneği ya da laboratuvarı kullan.";

/** ad → [kimden gelir, typeof sonucu, açıklama]. Sonuçlar bu uygulamanın sayfalı laboratuvarı içindir. */
const ADLAR: Record<string, ["dil" | "ortam" | "yok", string, string]> = {
  Math: ["dil", "object", "Hesap işlevleri **dilin** parçasıdır."],
  parseInt: ["dil", "function", "Metni sayıya çevirmek **dilin** işidir."],
  document: [
    "ortam",
    "object",
    "Sayfaya ulaşan nesneyi **tarayıcı** verir. Sunucuda çalışan Node.js'te yoktur.",
  ],
  setTimeout: [
    "ortam",
    "function",
    "Süre beklemek dilin değil **ortamın** işidir. Tarayıcıda da Node.js'te de vardır.",
  ],
  process: [
    "yok",
    "undefined",
    "**Node.js** ortamının nesnesidir; sayfada tanımlı değildir.",
  ],
};
const adi = (p: Degerler) => ADLAR[String(p.ad)] ?? ["yok", "", ""];
const jsortam = konuYap({
  ad: "Bu ad dilden mi, ortamdan mı?",
  not: NOT,
  girdiler: [
    sec(
      "ad",
      "Ad",
      "document",
      ...Object.keys(ADLAR).map((k): [string, string] => [k, k]),
    ),
  ],
  soru: "Bir web sayfasında konsola ne yazılır?",
  cevap: (p) => adi(p)[1],
  neden: (p) => adi(p)[2].replaceAll("**", ""),
  gorev: [
    [
      "Sayfada bulunmayan, yalnız Node.js'te olan adı seç.",
      "typeof, tanımsız ad için undefined verir.",
      (p) => p.ad === "process",
    ],
    [
      "Dilin kendisinden gelen bir işlevi seç.",
      "typeof sonucu function olmalı ve sayfa ya da süreyle ilgisi olmamalı.",
      (p) => p.ad === "parseInt",
    ],
  ],
  kod: (p) => [`const tur = typeof ${p.ad};`, "console.log(tur);"],
  anlat(p, ek) {
    const [yer, s, neden] = adi(p);
    const g = (son: boolean) =>
      yollar("Motor adı nerede bulur?", [
        ["Dil (ECMAScript)", son && yer === "dil" ? "etkin" : "gecti"],
        [
          "Ortam: tarayıcı",
          !son || yer === "dil" ? null : yer === "ortam" ? "etkin" : "elendi",
        ],
        ["Hiçbiri: undefined", son && yer === "yok" ? "etkin" : null],
      ]);
    ek(0, `Motor \`${p.ad}\` adını önce dilin hazır adlarında arar.`, [
      g(false),
    ]);
    ek(0, neden, [g(true), kutu({ ad: "tur", v: s, rol: "hedef" })]);
    ek(1, `Konsola **${s}** yazılır. typeof, olmayan ad için de hata vermez.`, [
      g(true),
      cikti(s),
    ]);
    return { cikti: s };
  },
});

const ALIM: Record<string, [string, string, string]> = {
  adli: [
    "import { artir } from './sayac.js';",
    "artir()",
    "Süslü ayraç, **export** yazılmış adı aynı adla alır.",
  ],
  takma: [
    "import { artir as ileri } from './sayac.js';",
    "ileri()",
    "**as** yalnız bu dosyadaki adı değiştirir; fonksiyon aynıdır.",
  ],
  toplu: [
    "import * as sayac from './sayac.js';",
    "sayac.artir()",
    "Yıldızlı biçim bütün dışa aktarmaları tek nesnede toplar.",
  ],
};
const alim = (p: Degerler) => ALIM[String(p.y)] ?? ["", "", ""];
const jsmodul = konuYap({
  ad: "Modül kaç kez çalışır?",
  not: NOT,
  girdiler: [
    sec(
      "y",
      "Alma biçimi",
      "adli",
      ["adli", "{ artir }"],
      ["takma", "{ artir as ileri }"],
      ["toplu", "* as sayac"],
    ),
    tam("b", "Başlangıç değeri", 0, 0, 20),
    tam("k", "ana.js'teki çağrı sayısı", 2, 1, 4),
  ],
  soru: "Konsola sırayla neler yazılır?",
  cevap: (p) =>
    [
      "yüklendi",
      ...Array.from({ length: S(p, "k") }, (_, i) => S(p, "b") + 1 + i),
    ].join("\n"),
  neden:
    "Modülün gövdesi kaç dosyadan alınırsa alınsın bir kez çalışır. n değişkeni sayac.js'in içinde kalır ve çağrılar arasında değerini korur.",
  gorev: [
    [
      "Son yazılan sayı 10 olsun.",
      "Son sayı = başlangıç + çağrı sayısı.",
      (p) => S(p, "b") + S(p, "k") === 10,
    ],
    [
      "Fonksiyonu bu dosyada başka adla kullan.",
      "as sözcüğü olan biçimi seç.",
      (p) => p.y === "takma",
    ],
  ],
  kod: (p) => {
    const [al, cagri] = alim(p);
    return [
      "// === sayac.js ===",
      "console.log('yüklendi');",
      `let n = ${p.b};`,
      "export const artir = () => ++n;",
      "// === ana.js ===",
      al,
      ...Array.from({ length: S(p, "k") }, () => `console.log(${cagri});`),
    ];
  },
  anlat(p, ek) {
    const [, cagri, neden] = alim(p);
    const yaz = ["yüklendi"];
    let n = S(p, "b");
    const dosyalar = (etkin: number) =>
      yollar("Dosyalar", [
        ["ana.js", etkin === 0 ? "etkin" : "gecti"],
        ["sayac.js", etkin === 1 ? "etkin" : etkin === 0 ? null : "gecti"],
      ]);
    ek(
      5,
      "Program ana.js'ten başlar. import satırı önce sayac.js'i yükletir.",
      [dosyalar(0)],
    );
    const kap = () => kutu({ ad: "sayac.js içinde n", v: n, rol: "hedef" });
    ek([1, 2], `sayac.js'in gövdesi **bir kez** çalışır; n = ${n} olur.`, [
      dosyalar(1),
      kap(),
      cikti(yaz.join("\n")),
    ]);
    ek(5, neden, [dosyalar(2), kap(), cikti(yaz.join("\n"))]);
    for (let i = 0; i < S(p, "k"); i++) {
      n++;
      yaz.push(String(n));
      ek(
        [3, 6 + i],
        `\`${cagri}\` sayac.js'teki n'yi **${n}** yapar. ana.js bu değişkeni doğrudan göremez.`,
        [dosyalar(2), kap(), cikti(yaz.join("\n"))],
      );
    }
    return { cikti: yaz.join("\n") };
  },
});

const ASAMA = ["Veri ve hesap", "Çizim", "Olaylar", "Kayıt"];
const jsasama = konuYap({
  ad: "Projede sıradaki iş nasıl bulunur?",
  not: NOT,
  girdiler: [
    sec(
      "kalan",
      "Sınaması kalan ilk aşama",
      "2",
      ["0", "Veri ve hesap"],
      ["1", "Çizim"],
      ["2", "Olaylar"],
      ["3", "Kayıt"],
      ["yok", "Hepsi geçiyor"],
    ),
  ],
  soru: "Program hangi satırı yazar?",
  cevap: (p) =>
    p.kalan === "yok"
      ? "Bitti: gözden geçir"
      : `Sıradaki: ${ASAMA[Number(p.kalan)]} (${p.kalan}/4 tamam)`,
  neden:
    "find ilk geçmeyen aşamada durur. Önceki aşamaların hepsi geçtiği için o sıra numarası aynı zamanda biten aşama sayısıdır.",
  gorev: [
    [
      "Hiç aşama bitmemiş bir proje göster.",
      "İlk aşamanın sınaması kalsın.",
      (p) => p.kalan === "0",
    ],
    [
      "Projeyi bitmiş duruma getir.",
      "Bütün sınamalar geçmeli.",
      (p) => p.kalan === "yok",
    ],
  ],
  kod: (p) => [
    "const asamalar = [",
    ...ASAMA.map(
      (ad, i) =>
        `  { ad: '${ad}', gecti: ${p.kalan === "yok" || i < Number(p.kalan)} },`,
    ),
    "];",
    "const sira = asamalar.findIndex((a) => !a.gecti);",
    "if (sira < 0) console.log('Bitti: gözden geçir');",
    "else console.log(`Sıradaki: ${asamalar[sira].ad} (${sira}/4 tamam)`);",
  ],
  anlat(p, ek, kod) {
    const bitti = p.kalan === "yok";
    const son = bitti ? 4 : Number(p.kalan);
    const g = (i: number) =>
      yollar(
        "Aşamalar",
        ASAMA.map((ad, n) => [
          ad,
          n < i ? "gecti" : n === i ? "etkin" : null,
          n < son && n <= i ? "sınama geçti" : n === i ? "sınama kaldı" : "",
        ]),
      );
    ek([0, 5], "Her aşamanın yanında **sınanmış bir sonuç** duruyor.", [g(-1)]);
    const ara = bul(kod, "findIndex");
    for (let i = 0; i < Math.min(son + 1, 4); i++)
      ek(
        [ara, i + 1],
        i < son
          ? `**${ASAMA[i]}** geçti, aramaya devam edilir.`
          : `**${ASAMA[i]}** geçmedi. findIndex burada durur ve ${i} verir.`,
        [g(i), kutu({ ad: "sira", v: i < son ? "…" : i })],
      );
    const c = bitti
      ? "Bitti: gözden geçir"
      : `Sıradaki: ${ASAMA[son]} (${son}/4 tamam)`;
    ek(
      bul(kod, bitti ? "Bitti" : "Sıradaki"),
      bitti
        ? "Geçmeyen aşama yok; findIndex **-1** verir."
        : "Sonraki aşamaya geçmeden önce bu bitirilir.",
      [g(son), kutu({ ad: "sira", v: bitti ? -1 : son }), cikti(c)],
    );
    return { cikti: c };
  },
});

export const JS_EK3 = { jsortam, jsmodul, jsasama } satisfies Record<string, K>;
