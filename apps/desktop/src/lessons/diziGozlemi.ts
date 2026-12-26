/**
 * Dizi sınırı hatasını koddan okunabilen gerçek sayılarla anlatır (0.9.7; C, C++ ve JavaScript).
 * C ve C++ programı durduğunda yalnız satır bilinir, değişkenlerin değeri bilinmez. Bu yüzden yalnız koddan kesin
 * çıkarılabilen durumlar anlatılır: boyu yazılı ve sonradan büyümeyen dizi, tek kez sabit sayı alan ya da sabit
 * sınırlı döngüde ilerleyen indis. Emin olunamayan her durumda `null` döner ve genel açıklama kullanılır.
 */
import { cev } from "../dil/index.ts";
import { gecerliIndisler } from "./indisler.ts";

export type DiziDili = "cpp" | "c" | "javascript";
export interface DiziGozlemi {
  kap: string;
  uzunluk: number;
  /** Köşeli ayraç içindeki yazım. */
  indis: string;
  deger: number;
  /** İndis döngüde ilerliyorsa döngü koşulu ve düzeltilmiş hali. */
  dongu?: { kosul: string; dogru: string };
}

/** Metin ve yorumlar aynı uzunlukta boşlukla değişir; satır ve sütun kaymaz. */
const sadelestir = (kod: string) =>
  kod.replace(
    /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
    (x) =>
      x[0] === "/"
        ? x.replace(/[^\n]/g, " ")
        : `${x[0]}${"_".repeat(x.length - 2)}${x[0]}`,
  );
const kac = (s: string) => s.replace(/[$]/g, "\\$&");
const ogeSayisi = (s: string): number | null => {
  const t = s.trim().replace(/,$/, "");
  if (!t) return 0;
  // İç içe ayraç varsa virgül saymak yanıltır.
  if (/[{}()[\]]|\.\.\./.test(t)) return null;
  return t.split(",").length;
};
const BUYUTEN =
  /\.\s*(push_back|emplace_back|pop_back|insert|erase|resize|assign|clear|emplace|swap|push|pop|shift|unshift|splice|length\s*=[^=])/;

function sabit(kod: string, ad: string): number | null {
  if (/^\d+$/.test(ad)) return Number(ad);
  if (!/^[A-Za-z_$][\w$]*$/.test(ad)) return null;
  const a = kac(ad);
  const atama = [
    ...kod.matchAll(
      new RegExp(`(?<![\\w$.])${a}\\s*(?:=(?!=)|\\{)\\s*([^;,)}\\n]*)`, "g"),
    ),
  ];
  const tanim = kod.match(new RegExp(`#define\\s+${a}\\s+(\\d+)`));
  if (!atama.length && tanim) return Number(tanim[1]);
  if (atama.length !== 1 || !/^-?\d+$/.test(atama[0]?.[1]?.trim() ?? ""))
    return null;
  // Artan, adresi alınan ya da okunan değişkenin değeri koddan bilinemez.
  if (
    new RegExp(
      `(\\+\\+|--|&\\s*|>>\\s*)${a}\\b|\\b${a}\\s*(\\+\\+|--|[-+*/%&|^]=|<<=|>>=)`,
    ).test(kod)
  )
    return null;
  return Number(atama[0]?.[1]);
}

function uzunluk(kod: string, ad: string, dil: DiziDili): number | null {
  const a = kac(ad);
  if (new RegExp(`\\b${a}${BUYUTEN.source}`).test(kod)) return null;
  if (dil === "javascript") {
    const l = [
      ...kod.matchAll(new RegExp(`\\b${a}\\s*=(?!=)\\s*(\\[[^\\]]*\\])?`, "g")),
    ];
    return l.length === 1 && l[0]?.[1] ? ogeSayisi(l[0][1].slice(1, -1)) : null;
  }
  // Aynı ad iki kez tanımlandıysa (başka fonksiyonda) hangisinin kullanıldığı kesin değildir.
  const boylu = [
    ...kod.matchAll(
      new RegExp(
        `\\b(?:int|long|short|char|float|double|unsigned|bool|size_t|string|\\w+_t)\\s+${a}\\s*\\[\\s*(\\w*)\\s*\\]\\s*(?:=?\\s*\\{([^}]*)\\})?`,
        "g",
      ),
    ),
  ];
  const kap = [
    ...kod.matchAll(
      new RegExp(
        `\\b(vector|array)\\s*<\\s*([^<>;]+)>\\s*${a}\\s*(?:=?\\s*\\{([^}]*)\\}|\\(\\s*(\\w+)\\s*[,)])`,
        "g",
      ),
    ),
  ];
  if (boylu.length + kap.length !== 1) return null;
  const b = boylu[0];
  if (b) return b[1] ? sabit(kod, b[1]) : b[2] ? ogeSayisi(b[2]) : null;
  if (new RegExp(`\\b${a}\\s*=(?!=)`).test(kod.replace(kap[0]?.[0] ?? "", "")))
    return null;
  const k = kap[0] as RegExpMatchArray;
  if (k[1] === "array") return sabit(kod, k[2]?.split(",")[1]?.trim() ?? "");
  return k[4] ? sabit(kod, k[4]) : ogeSayisi(k[3] ?? "");
}

export function diziGozlemi(
  kaynak: string,
  satir: number | null | undefined,
  dil: DiziDili,
): DiziGozlemi | null {
  if (!satir) return null;
  const kod = sadelestir(kaynak);
  const satirlar = kod.split("\n");
  const s = satirlar[satir - 1] ?? "";
  for (const m of s.matchAll(
    /([A-Za-z_$][\w$]*)\s*(?:\[\s*([\w$]+)\s*\]|\.\s*at\(\s*([\w$]+)\s*\))/g,
  )) {
    const kap = m[1] as string;
    const indis = (m[2] ?? m[3]) as string;
    // Tanım satırı erişim değildir: int v[3].
    if (
      /\b(int|long|short|char|float|double|bool|string|\w+_t)\s*$/.test(
        s.slice(0, m.index),
      )
    )
      continue;
    const n = uzunluk(kod, kap, dil);
    if (n === null) continue;
    const v = sabit(kod, indis);
    if (v !== null) {
      if (v < 0 || v >= n) return { kap, uzunluk: n, indis, deger: v };
      continue;
    }
    // Bu satırı saran en yakın for döngüsü; indis yalnız döngü başlığında ilerlemelidir.
    const i = kac(indis);
    const onceki = satirlar.slice(0, satir).join("\n");
    const d = [
      ...onceki.matchAll(
        new RegExp(
          `for\\s*\\(\\s*(?:[\\w:]+\\s+)?${i}\\s*=\\s*(\\d+)\\s*;\\s*(${i}\\s*(<=|<)\\s*([^;]+?))\\s*;\\s*(?:\\+\\+${i}|${i}\\+\\+)\\s*\\)`,
          "g",
        ),
      ),
    ].at(-1);
    if (!d) continue;
    const boy = new RegExp(
      `^(?:\\([\\w ]+\\)\\s*)?(?:std::)?(?:${kac(kap)}\\.(?:size\\(\\)|length)|s?size\\(${kac(kap)}\\))$`,
    );
    const sinir = boy.test(d[4] ?? "") ? n : sabit(kod, d[4] ?? "");
    if (sinir === null) continue;
    const ilkDisari = Math.max(Number(d[1]), n);
    const son = d[3] === "<=" ? sinir : sinir - 1;
    if (son < ilkDisari) continue;
    const sag = boy.test(d[4] ?? "") ? (d[4] as string) : String(n);
    return {
      kap,
      uzunluk: n,
      indis,
      deger: ilkDisari,
      dongu: { kosul: d[2] as string, dogru: `${indis} < ${sag}` },
    };
  }
  return null;
}

const YAZ: Record<DiziDili, (s: string) => string> = {
  cpp: (s) => `std::cout << ${s};`,
  c: (s) => `printf("%d\\n", ${s});`,
  javascript: (s) => `console.log(${s});`,
};
export function diziAnlatimi(
  g: DiziGozlemi,
  dil: DiziDili,
): { neden: string; duzeltme: string } {
  const son = g.uzunluk - 1;
  const bas = `${cev("{0} dizisinde {1} eleman var.", g.kap, g.uzunluk)} ${cev(
    "Kullanabileceğin indisler: {0}.",
    gecerliIndisler(g.uzunluk),
  )}`;
  if (g.dongu)
    return {
      neden: `${bas} ${cev(
        "Döngünün koşulu “{0}” olduğu için {1} değişkeni {2} değerine de ulaşıyor ve bulunmayan bir elemana erişiyorsun.",
        g.dongu.kosul,
        g.indis,
        g.deger,
      )}`,
      duzeltme: `for (${dil === "javascript" ? "let" : "int"} ${g.indis} = 0; ${g.dongu.dogru}; ${g.indis}++)`,
    };
  const sayi = /^\d+$/.test(g.indis);
  return {
    neden: `${bas} ${
      sayi
        ? cev(
            "Sen {0} numaralı elemanı istedin; böyle bir eleman yok.",
            g.deger,
          )
        : cev(
            "{0} değişkeni {1} olduğu için bulunmayan bir elemana erişmeye çalışıyorsun.",
            g.indis,
            g.deger,
          )
    }`,
    duzeltme:
      sayi || son < 0
        ? son < 0
          ? `// ${cev("{0} boş; önce eleman ekle", g.kap)}`
          : `${YAZ[dil](`${g.kap}[${son}]`)}  // ${cev("son eleman")}`
        : `if (${g.indis} >= 0 && ${g.indis} < ${g.uzunluk}) {\n    ${YAZ[dil](`${g.kap}[${g.indis}]`)}\n}`,
  };
}
