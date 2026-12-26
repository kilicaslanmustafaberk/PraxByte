/**
 * SQL biçimlendirme, tehlikeli komut denetimi ve sorgunun adım adım okunuşu (0.9.6). Hepsi metin üzerinde
 * çalışır; sorgu çalıştırılmaz. Tırnak ve yorum içleri hiçbir zaman değiştirilmez.
 */
import { cev } from "../dil/index.ts";
import { maskele, satirNo } from "./metin.ts";

interface Parca {
  tur: "bosluk" | "yorum" | "metin" | "ad" | "sozcuk" | "isaret";
  s: string;
}
const PARCA =
  /(\s+)|(--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:[^']|'')*(?:'|$))|("(?:[^"]|"")*(?:"|$)|\[[^\]\n]*\]|`[^`\n]*`)|([\p{L}_@#$][\p{L}\p{N}_@#$]*)|(\d+(?:\.\d+)?|<>|<=|>=|!=|\|\||::|[\s\S])/gu;
function parcala(sql: string): Parca[] {
  const turler = [
    "bosluk",
    "yorum",
    "metin",
    "ad",
    "sozcuk",
    "isaret",
  ] as const;
  return [...sql.matchAll(PARCA)].map((m) => {
    const n = m.slice(1).findIndex((x) => x !== undefined);
    return { tur: turler[n] ?? "isaret", s: m[0] };
  });
}

const ANAHTAR = new Set(
  "SELECT DISTINCT FROM WHERE GROUP BY HAVING ORDER LIMIT OFFSET TOP AS ON USING JOIN INNER LEFT RIGHT FULL CROSS OUTER NATURAL UNION ALL INTERSECT EXCEPT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE VIEW INDEX UNIQUE DROP ALTER ADD COLUMN PRIMARY KEY FOREIGN REFERENCES CHECK DEFAULT CONSTRAINT NOT NULL AND OR IN EXISTS BETWEEN LIKE IS CASE WHEN THEN ELSE END ASC DESC WITH RECURSIVE OVER PARTITION ROWS PRECEDING FOLLOWING UNBOUNDED CURRENT ROW BEGIN COMMIT ROLLBACK TRANSACTION IF CASCADE COUNT SUM AVG MIN MAX COALESCE CAST ROUND TRIGGER BEFORE AFTER FOR EACH".split(
    " ",
  ),
);
/** Yeni satırda başlayan yapılar; uzun olan önce denenir. */
const SATIR_BASI = [
  "LEFT OUTER JOIN",
  "RIGHT OUTER JOIN",
  "FULL OUTER JOIN",
  "INSERT INTO",
  "DELETE FROM",
  "GROUP BY",
  "ORDER BY",
  "UNION ALL",
  "INNER JOIN",
  "LEFT JOIN",
  "RIGHT JOIN",
  "FULL JOIN",
  "CROSS JOIN",
  "SELECT",
  "FROM",
  "WHERE",
  "HAVING",
  "LIMIT",
  "JOIN",
  "UNION",
  "INTERSECT",
  "EXCEPT",
  "VALUES",
  "UPDATE",
  "SET",
];
const GIRINTILI = new Set(["AND", "OR"]);

/**
 * Sorguyu okunur satırlara böler ve anahtar sözcükleri büyük yazar. Yalnız boşluk ve büyük küçük harf
 * değişir; `ayniMi` bunu her biçimlendirmede denetler, uymazsa metin olduğu gibi kalır.
 */
export function sqlBicimle(sql: string): string {
  const l = parcala(sql);
  let y = "";
  let satirBasi = true;
  /** Açık ayraçlar: alt sorgu açan ayraç girintiyi artırır, ötekiler satır bölmez. */
  const ayraclar: ("alt" | "duz")[] = [];
  const girinti = () => "  ".repeat(ayraclar.filter((a) => a === "alt").length);
  const duzde = () => ayraclar.at(-1) === "duz";
  const yeniSatir = (ek = "") => {
    y = y.replace(/[ \t]+$/, "");
    if (y && !y.endsWith("\n")) y += "\n";
    y += girinti() + ek;
    satirBasi = true;
  };
  const siradaki = (i: number) => {
    let n = i + 1;
    while (l[n] && (l[n]?.tur === "bosluk" || l[n]?.tur === "yorum")) n++;
    return l[n];
  };
  let arada = false;
  for (let i = 0; i < l.length; i++) {
    const p = l[i] as Parca;
    if (p.tur === "bosluk") {
      // Öğrencinin komutlar arasında bıraktığı boş satır korunur.
      if (/;\s*$/.test(y) && (p.s.match(/\n/g)?.length ?? 0) > 1) y += "\n";
      arada = true;
      continue;
    }
    const bosluk = () => {
      if (!satirBasi && arada && !/[\s(]$/.test(y)) y += " ";
      arada = false;
      satirBasi = false;
    };
    if (p.tur === "yorum") {
      const kendi = !i || /\n\s*$/.test(l[i - 1]?.s ?? "");
      if (kendi && y) yeniSatir();
      bosluk();
      y += p.s;
      yeniSatir();
      continue;
    }
    if (p.tur === "sozcuk") {
      const b = p.s.toUpperCase();
      if (l[i - 1]?.s !== "." && ANAHTAR.has(b)) {
        if (!duzde()) {
          const kalan: string[] = [];
          const yer: number[] = [];
          for (let n = i; n < l.length && kalan.length < 3; n++) {
            if (l[n]?.tur === "bosluk") continue;
            if (l[n]?.tur !== "sozcuk") break;
            kalan.push((l[n] as Parca).s.toUpperCase());
            yer.push(n);
          }
          const yapi = SATIR_BASI.find((x) => {
            const w = x.split(" ");
            return w.every((s, n) => kalan[n] === s);
          });
          if (yapi) {
            if (y && !y.endsWith("(")) yeniSatir();
            bosluk();
            y += yapi;
            i = yer[yapi.split(" ").length - 1] ?? i;
            continue;
          }
          if (GIRINTILI.has(b) && !/\bBETWEEN\s+\S+\s*$/i.test(y)) {
            yeniSatir("  ");
          }
        }
        bosluk();
        y += b;
        continue;
      }
    }
    if (p.s === "(") {
      const alt = /^(SELECT|WITH)$/i.test(siradaki(i)?.s ?? "");
      bosluk();
      y += "(";
      ayraclar.push(alt ? "alt" : "duz");
      if (alt) yeniSatir();
      arada = false;
      continue;
    }
    if (p.s === ")") {
      const tur = ayraclar.pop();
      if (tur === "alt") yeniSatir();
      y = y.replace(/[ \t]+$/, tur === "alt" ? girinti() : "");
      if (tur === "alt" && !y.endsWith(girinti())) y += girinti();
      y += ")";
      satirBasi = false;
      arada = false;
      continue;
    }
    if (p.s === "," || p.s === ";") {
      y = `${y.replace(/\s+$/, "")}${p.s}`;
      satirBasi = false;
      arada = true;
      if (p.s === ";" && siradaki(i)) {
        ayraclar.length = 0;
        yeniSatir();
      }
      continue;
    }
    bosluk();
    y += p.s;
  }
  const sonuc = `${y.replace(/[ \t]+$/gm, "").trimEnd()}\n`;
  return ayniMi(sql, sonuc) ? sonuc : sql;
}
const oz = (s: string) =>
  parcala(s)
    .filter((p) => p.tur !== "bosluk")
    .map((p) => (p.tur === "sozcuk" ? p.s.toUpperCase() : p.s.trimEnd()))
    .join("\u0001");
export const ayniMi = (a: string, b: string) => oz(a) === oz(b);

/** Betiği komutlara böler; ayraç içindeki ve tırnaktaki `;` bölmez. */
export function komutlar(sql: string): { sql: string; satir: number }[] {
  const m = maskele(sql);
  const l: { sql: string; satir: number }[] = [];
  let bas = 0;
  let derin = 0;
  for (let i = 0; i <= m.length; i++) {
    if (m[i] === "(") derin++;
    if (m[i] === ")") derin--;
    if (i < m.length && (m[i] !== ";" || derin > 0)) continue;
    const s = sql.slice(bas, i);
    if (maskele(s).trim()) {
      const on = m.slice(bas, i).search(/\S/);
      l.push({ sql: s.slice(on).trim(), satir: satirNo(sql, bas + on) });
    }
    bas = i + 1;
  }
  return l;
}

export interface Degisiklik {
  tur: "UPDATE" | "DELETE";
  tablo: string;
  satir: number;
  /** WHERE yoksa bütün satırlar değişir. */
  kosulsuz: boolean;
  /** Etkilenecek satırları yalnız okuyan sorgu. */
  onizleme: string;
}
const AD = String.raw`("[^"]+"|\[[^\]]+\]|[\p{L}_][\p{L}\p{N}_]*)`;
/** UPDATE ve DELETE komutlarının hangi satırlara dokunacağını okuma sorgusuyla gösterir. */
export function degisiklikler(sql: string): Degisiklik[] {
  return komutlar(sql).flatMap((k): Degisiklik[] => {
    const s = k.sql;
    const u = new RegExp(`^UPDATE\\s+${AD}\\s+SET\\b`, "iu").exec(s);
    const d = new RegExp(`^DELETE\\s+FROM\\s+${AD}`, "iu").exec(s);
    const tablo = u?.[1] ?? d?.[1];
    if (!tablo) return [];
    // Alt sorgudaki WHERE komutun kendi koşulu değildir.
    const m = maskele(s);
    let derin = 0;
    let yer = -1;
    for (let i = 0; i < m.length; i++) {
      if (m[i] === "(") derin++;
      else if (m[i] === ")") derin--;
      else if (
        !derin &&
        /^\bWHERE\b/i.test(m.slice(i)) &&
        !/\w/.test(m[i - 1] ?? "")
      ) {
        yer = i;
        break;
      }
    }
    const kosul = yer < 0 ? "" : ` ${s.slice(yer)}`;
    return [
      {
        tur: u ? "UPDATE" : "DELETE",
        tablo: tablo.replace(/^["[]|["\]]$/g, ""),
        satir: k.satir,
        kosulsuz: yer < 0,
        onizleme: `SELECT * FROM ${tablo}${kosul};`,
      },
    ];
  });
}

export interface Adim {
  ad: string;
  metin: string;
  aciklama: string;
}
const ADIMLAR: [string, RegExp, string][] = [
  [
    "FROM",
    /\bFROM\b/i,
    cev(
      "Önce satırların geldiği tablo belirlenir; birleştirme varsa tablolar eşleştirilir.",
    ),
  ],
  [
    "WHERE",
    /\bWHERE\b/i,
    cev(
      "Satırlar tek tek denetlenir; koşulu doğru olmayanlar elenir. NULL ile karşılaştırma doğru sayılmaz.",
    ),
  ],
  [
    "GROUP BY",
    /\bGROUP\s+BY\b/i,
    cev(
      "Kalan satırlar, yazılan sütunlarda aynı değeri taşıyanlar bir araya gelecek biçimde gruplanır.",
    ),
  ],
  [
    "HAVING",
    /\bHAVING\b/i,
    cev("Koşul bu kez gruplara uygulanır; uymayan grup sonuca girmez."),
  ],
  [
    "SELECT",
    /\bSELECT\b/i,
    cev(
      "Gösterilecek sütunlar ve hesaplar şimdi hazırlanır. Takma adlar bu adımda oluşur.",
    ),
  ],
  [
    "ORDER BY",
    /\bORDER\s+BY\b/i,
    cev(
      "Sonuç sıralanır. Bu bölüm yoksa satırların sırası güvenceli değildir.",
    ),
  ],
  [
    "LIMIT",
    /\bLIMIT\b/i,
    cev("Sıralanmış sonuçtan yalnız istenen sayıda satır alınır."),
  ],
];
/**
 * Tek bir SELECT komutunu yazıldığı sırayla değil, anlamının oluştuğu sırayla açıklar. Alt sorgular
 * bulundukları bölümün içinde gösterilir. SELECT değilse boş döner.
 */
export function sorguAdimlari(sql: string): Adim[] {
  const s = komutlar(sql).at(-1)?.sql ?? "";
  if (!/^SELECT\b/i.test(s)) return [];
  const m = maskele(s);
  let derin = 0;
  const ust = [...m]
    .map((c) => {
      if (c === "(") return derin++ ? " " : "(";
      if (c === ")") return --derin ? " " : ")";
      return derin ? " " : c;
    })
    .join("");
  if (/\b(UNION|INTERSECT|EXCEPT)\b/i.test(ust)) return [];
  const yerler = ADIMLAR.flatMap(([ad, r, aciklama]) => {
    const n = ust.search(r);
    return n < 0 ? [] : [{ ad, n, aciklama }];
  });
  return yerler.map(({ ad, n, aciklama }) => {
    const son = Math.min(
      s.length,
      ...yerler.filter((x) => x.n > n).map((x) => x.n),
    );
    return { ad, metin: s.slice(n, son).trim(), aciklama };
  });
}
