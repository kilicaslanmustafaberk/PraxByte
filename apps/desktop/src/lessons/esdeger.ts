import { cev } from "../dil/index.ts";
/**
 * Boşluk doldurma sorularında aynı işi yapan yazımları tanır (0.9.2). Öğrencinin kodu çalıştırılmaz:
 * iki yazım da aynı sade biçime çevrilir ve karşılaştırılır. Yalnız anlamı kesin aynı olan dönüşümler
 * vardır; emin olunamayan yazım tanınmaz ve bu, geri bildirimde açıkça söylenir.
 */
import { type FillExercise, normalizeCode, normalizeSql } from "./types.ts";

const AD = String.raw`[A-Za-z_]\w*(?:(?:\.|::|->)[A-Za-z_]\w*)*`;
const ATOM = String.raw`(?:${AD}|\d[\d']*(?:\.\d+)?)`;
const TERS: Record<string, string> = {
  "<": ">",
  ">": "<",
  "<=": ">=",
  ">=": "<=",
  "==": "==",
  "=": "=",
  "!=": "!=",
  "<>": "<>",
};
const sayiMi = (s: string) => /^\d[\d'.]*$/.test(s);
/** Metnin tamamını saran bir çift parantez varsa atar. */
function parantezsiz(s: string): string {
  if (!s.startsWith("(") || !s.endsWith(")") || /^\(SELECT\b/.test(s)) return s;
  let d = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(") d++;
    else if (s[i] === ")" && --d === 0 && i < s.length - 1) return s;
  }
  return d === 0 && !/["']/.test(s) ? parantezsiz(s.slice(1, -1)) : s;
}
/** Parantez ve tırnak dışındaki ayraçlardan böler. */
function bol(s: string, ayrac: RegExp): string[] {
  const out: string[] = [];
  let d = 0;
  let q = "";
  let bas = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i] as string;
    if (q) {
      if (c === q) q = "";
      continue;
    }
    if (c === "'" || c === '"') q = c;
    else if (c === "(") d++;
    else if (c === ")") d--;
    else if (!d) {
      const m = ayrac.exec(s.slice(i));
      if (m?.index === 0) {
        out.push(s.slice(bas, i));
        i += m[0].length - 1;
        bas = i + 1;
      }
    }
  }
  out.push(s.slice(bas));
  return out;
}
/** Tek karşılaştırmayı bir yöne çevirir; tam sayıda `x <= 4` ile `x < 5` aynıdır. */
function karsilastirma(
  s: string,
  tamSayi: (ad: string) => boolean,
  sql = false,
): string {
  const m = /^([^<>=!&|?]+?)(<=|>=|==|!=|<>|<|>|=)([^<>=!&|?]+)$/.exec(s);
  if (!m) return s;
  let [, a, op, b] = m as unknown as [string, string, string, string];
  if (!sql && (op === "=" || op === "<>")) return s;
  const basit = sql
    ? // biome-ignore lint/suspicious/noControlCharactersInRegex: SQL metin yer tutucuları
      /^(?:@{0,2}[\w.]+|COUNT\([\w.*]+\)|N?\u0001\d+\u0002)$/
    : new RegExp("^" + ATOM + "$");
  if (!basit.test(a) || !basit.test(b)) return s;
  // Sabit sağda dursun; iki ad varsa alfabetik sıra yön belirler.
  if ((sayiMi(a) && !sayiMi(b)) || (sayiMi(a) === sayiMi(b) && a > b))
    [a, op, b] = [b, TERS[op] as string, a];
  if (
    /^(0|[1-9]\d*)$/.test(b) &&
    Number.isSafeInteger(Number(b) + 1) &&
    tamSayi(a)
  ) {
    if (op === "<=") return `${a}<${Number(b) + 1}`;
    if (op === ">") return `${a}>=${Number(b) + 1}`;
  }
  return `${a}${op}${b}`;
}
/** `x = x + 2`, `x += 2`; sayı için `x = 2 + x` de aynıdır. */
function atama(s: string): string {
  const m = new RegExp(`^(@?${AD})=(.+)$`).exec(s);
  if (!m || m[2]?.startsWith("=")) return s;
  const [, x, sag] = m as unknown as [string, string, string];
  const d = new RegExp(`^(@?${ATOM})([-+*/%])(@?${ATOM})$`).exec(sag);
  if (!d) return s;
  const [, a, op, b] = d as unknown as [string, string, string, string];
  if (a === x) return `${x}${op}=${b}`;
  if (b === x && (op === "*" || (op === "+" && sayiMi(a))))
    return `${x}${op}=${a}`;
  return s;
}
/** Yer değiştirebilen iki terim: sayı ya da türü bilinen sayısal ad. */
function degisme(s: string, sayisal: (ad: string) => boolean): string {
  const m = new RegExp(`^(${ATOM})([+*])(${ATOM})$`).exec(s);
  if (!m) return s;
  const [, a, op, b] = m as unknown as [string, string, string, string];
  const uygun = (x: string) => sayiMi(x) || sayisal(x);
  return uygun(a) && uygun(b) ? [a, b].sort().join(op) : s;
}

function cppSade(ham: string, once: string, sonra: string, kod: string) {
  let s = normalizeCode(ham.trim());
  // Fazladan ; boş komuttur; tek satırlık if ile else arasına giremez.
  if (/^\s*;\s*$/.test(sonra) && !/\bif\b/.test(once)) s = s.replace(/;$/, "");
  const genel = /\busing\s+namespace\s+std\s*;/.test(kod);
  const acik = (ad: string) =>
    (genel || new RegExp("\\busing\\s+std::" + ad + "\\s*;").test(kod)) &&
    !new RegExp("\\b(?!using\\b|namespace\\b)\\w+\\s+" + ad + "\\b").test(kod);
  s = s.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\bstd::(\w+)/g, (m, ad) =>
    ad && acik(ad) ? ad : m,
  );

  const turler = new Map<string, Set<string>>();
  for (const m of kod.matchAll(
    /\b(int|long|short|double|float|char|bool|auto|std::string|string|unsigned)\s+([A-Za-z_]\w*)\s*(?=[=;,){(])/g,
  ))
    turler.set(
      m[2] as string,
      (turler.get(m[2] as string) ?? new Set()).add(m[1] as string),
    );
  const hepsi = (ad: string, izin: string[]) => {
    const t = turler.get(ad);
    return !!t && [...t].every((x) => izin.includes(x));
  };
  // Boşluğun içinde tanımlanan sayaç da sayılır (for başlığı).
  const ic = /^int ([A-Za-z_]\w*)=/.exec(s)?.[1];
  const tamSayi = (ad: string) =>
    ad === ic || hepsi(ad, ["int", "long", "short"]);
  const sayisal = (ad: string) =>
    hepsi(ad, ["int", "long", "short", "double", "float"]);

  const adim = (x: string) => {
    const ifade = parantezsiz(x);
    const ad = /^(?:\+\+|--)?([A-Za-z_]\w*)/.exec(ifade)?.[1];
    // Özel türler ön ve son artırmayı farklı tanımlayabilir.
    if (!ad || !(tamSayi(ad) || sayisal(ad) || hepsi(ad, ["unsigned"])))
      return x;
    const y = atama(ifade.replace(/^(\+\+|--)([A-Za-z_]\w*)$/, "$2$1"));
    return y.replace(
      new RegExp(`^(${AD})(\\+\\+|--)$`),
      (_, v, o) => `${v}${o[0]}=1`,
    );
  };
  // for (___): üç bölüm ayrı ayrı sadeleşir.
  if (/\bfor\s*\($/.test(once.trimEnd()) && /^\s*\)/.test(sonra)) {
    const p = bol(s, /^;/);
    if (p.length === 3)
      return [
        (p[0] as string).replace(
          /^int (\w+)(?:\{(\w+)\}|\((\w+)\))$/,
          "int $1=$2$3",
        ),
        karsilastirma(parantezsiz(p[1] as string), tamSayi),
        adim(p[2] as string),
      ].join(";");
  }
  // Değeri kullanılmayan komut: satırın tamamı ya da for başlığının son bölümü.
  const komut =
    (/(?:^|[;{}])\s*$/.test(kod) && /^\s*;?\s*$/.test(sonra)) ||
    (/\bfor\s*\([^;]*;[^;]*;\s*$/.test(once) && /^\s*\)/.test(sonra));
  if (komut) return s.endsWith(";") ? `${adim(s.slice(0, -1))};` : adim(s);

  if (/<<\s*$/.test(once) || s.startsWith("<<")) {
    const b = s.replace(/^<</, "");
    if (/^(?:'\\n'|"\\n"|std::endl)$/.test(b) || (b === "endl" && acik("endl")))
      return `${s.startsWith("<<") ? "<<" : ""}"\\n"`;
  }
  const bagimsiz =
    /(?:^|[(,;{]|\breturn|&&|\|\||[^=!<>]=)\s*$/.test(once) &&
    /^\s*(?:[);,?]|&&|\|\||$)/.test(sonra);
  if (bagimsiz) {
    if ((/&&\s*$/.test(kod) || /^\s*&&/.test(sonra)) && s.includes("||"))
      return s;
    // Bildirim (ör. varsayılan parametre) parantez içine alınamaz.
    if (/\w \w|^\(*(?:delete|default)\b/.test(s)) return s;
    s = parantezsiz(s);
    const u = bol(s, /^[?:](?!:)/);
    if (u.length === 3 && !s.includes("::")) {
      let k = karsilastirma(parantezsiz(u[0] as string), tamSayi);
      let [, e, h] = u as [string, string, string];
      const m = /^(.+?)(>=|<=|!=)(.+)$/.exec(k);
      if (m) {
        k = `${m[1]}${{ ">=": "<", "<=": ">", "!=": "==" }[m[2] as ">="]}${m[3]}`;
        [e, h] = [h, e];
      }
      return `${k}?${e}:${h}`;
    }
    s = bol(s, /^\|\|/)
      .map((v) =>
        bol(v, /^&&/)
          .map((x) =>
            /&&|\|\|/.test(x) ? x : karsilastirma(parantezsiz(x), tamSayi),
          )
          .join("&&"),
      )
      .join("||");
    s = degisme(s, sayisal);
  }
  return s;
}

const SQL_SOZ =
  /^\(*(?:SELECT|DISTINCT|TOP|AS|FROM|WHERE|OR|AND|ON|SET|ORDER|GROUP|HAVING|PARTITION|CHECK|DEFAULT|UNIQUE|PRIMARY|FOREIGN|INSERT|INTO|EXEC|DECLARE|CREATE|ADD|COMMIT|ROLLBACK|RETURN|OFFSET|INCLUDE|UNION|THROW)\b/;

function sqlSade(
  ham: string,
  once: string,
  sonra: string,
  ex: FillExercise,
): string {
  // N öneki yalnız ASCII metinde fark yaratmaz; Türkçe harfte önek gerekir.
  let s = normalizeSql(ham).replace(
    /\bN('(?:[^']|'')*')/g,
    // biome-ignore lint/suspicious/noControlCharactersInRegex: ASCII sınırı
    (t, m) => (/^[\x00-\x7f]*$/.test(m) ? m : t),
  );
  const metinler: string[] = [];
  s = s.replace(
    /'(?:[^']|'')*'/g,
    (m) => `\u0001${metinler.push(m) - 1}\u0002`,
  );
  s = s
    .replace(/\)(AND|OR|AS)\b/g, ") $1")
    .replace(/\b(AND|OR)\(/g, "$1 (")
    .replace(/\bDBO\./g, "")
    .replace(/\b(LEFT|RIGHT|FULL) OUTER JOIN\b/g, "$1 JOIN")
    .replace(/\bINNER JOIN\b/g, "JOIN")
    .replace(/\bTOP(?: ?\((\d+)\)| (\d+)\b)\s*/g, "TOP $1$2 ")
    .replace(/\bCOUNT\(1\)/g, "COUNT(*)")
    .replace(/(ORDER BY .*)/, (m) => m.replace(/ ASC(?=$|[,)])/g, ""))
    .replace(/\bEXECUTE\b/g, "EXEC")
    .trim();
  if (!/\bCAST\(|\bCREATE\b|\bWITH\b|\bTABLE\b/.test(s))
    s = s
      .replace(/ AS (?=\w+(?:$|,))/g, " ")
      .replace(/\) (?!AND\b|OR\b)/g, ")");
  const tamSutun = new Set(
    [ex.tablo, ...(ex.tablolar ?? [])]
      .flatMap((t) => t?.sutunlar ?? [])
      .filter((c) => /^(?:int|tinyint|smallint|bigint)$/.test(c.tur))
      .map((c) => c.ad.toUpperCase()),
  );
  const tam = (a: string) =>
    /^COUNT\(/.test(a) || tamSutun.has(a.split(".").at(-1) as string);
  const kosul = (k: string): string => {
    const m = /^(.+?)([A-Z0-9_)] BETWEEN )(.+) AND (.+)$/.exec(k);
    if (m) {
      const x = `${m[1]}${(m[2] as string)[0]}`;
      return [
        karsilastirma(`${x}>=${m[3]}`, tam, true),
        karsilastirma(`${x}<=${m[4]}`, tam, true),
      ]
        .sort()
        .join(" AND ");
    }
    const i = /^(.+? ?IN)\(([^()]+)\)$/.exec(k);
    if (i) return `${i[1]}(${(i[2] as string).split(",").sort().join(",")})`;
    const n = /^NOT ([\w.]+) IS NULL$/.exec(k);
    if (n) return `${n[1]} IS NOT NULL`;
    return karsilastirma(k, tam, true);
  };
  const bas = /^(WHERE|HAVING|ON|SET) /.exec(s)?.[0] ?? "";
  let g = s.slice(bas.length);
  if (bas === "SET ") g = atama(g);
  else if (!/\bSELECT\b|\bOVER\b|^CHECK|^ADD\b|\bJOIN\b/.test(g)) {
    // Parantez yalnız koşul ya da ifade beklenen yerde önemsizdir.
    const ifadeYeri =
      bas !== "" ||
      /(?:\b(?:WHERE|ON|HAVING|IF|WHEN|AND|OR|NOT|SELECT)|[=<>,])\s*$/i.test(
        once,
      );
    const ac = (x: string) =>
      ifadeYeri && !SQL_SOZ.test(x) && bol(x.slice(1, -1), /^,/).length === 1
        ? parantezsiz(x)
        : x;
    // Boşluğun dışında kalan AND, parantezsiz OR grubunun yalnız bir yanını bağlar.
    if (
      !(/\bAND\s*$/i.test(once) || /^\s*AND\b/i.test(sonra)) ||
      !/\bOR\b/.test(g)
    )
      g = ac(g);
    // BETWEEN içindeki AND bölünmez; öyle bir koşul tek parça ele alınır.
    g = g.includes(" BETWEEN ")
      ? kosul(g)
      : bol(g, /^ OR /)
          .map((v) =>
            bol(v, /^ AND /)
              .map((x) => (/ (AND|OR) /.test(x) ? x : kosul(ac(x))))
              .sort()
              .join(" AND "),
          )
          .sort()
          .join(" OR ");
    g = g.replace(new RegExp(`^(${ATOM})\\*(${ATOM})$`), (_, a, b) =>
      [a, b].sort().join("*"),
    );
  }
  // biome-ignore lint/suspicious/noControlCharactersInRegex: yukarıda konan yer tutucu
  return (bas + g).replace(/\u0001(\d+)\u0002/g, (_, i) => metinler[i] ?? "");
}

/** Boşluğun satırda önündeki ve ardındaki kod. */
function cevre(ex: FillExercise, bosluk: number): [string, string] {
  let n = -1;
  for (const satir of ex.code) {
    let i = satir.indexOf("___");
    while (i >= 0) {
      if (++n === bosluk) return [satir.slice(0, i), satir.slice(i + 3)];
      i = satir.indexOf("___", i + 3);
    }
  }
  return ["", ""];
}

/** Yazım, kabul edilenlerden biriyle kesin aynı işi yapıyor mu? */
export function esdegerMi(
  ex: FillExercise,
  bosluk: number,
  yanit: string,
): boolean {
  const [once, sonra] = cevre(ex, bosluk);
  let kod = ex.code
    .join("\n")
    .split("___")
    .slice(0, bosluk + 1)
    .join("___")
    .replace(
      /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,
      " ",
    );
  // Kapanmış bloktaki using ve bildirimler artık görünmez.
  while (/\{[^{}]*\}/.test(kod)) kod = kod.replace(/\{[^{}]*\}/g, ";");
  const sade = (s: string) =>
    ex.sql ? sqlSade(s, once, sonra, ex) : cppSade(s, once, sonra, kod);
  const y = sade(yanit);
  return (ex.accept[bosluk] ?? []).some((a) => sade(a) === y);
}

/** Sonucu doğru ama sorunun istediği yöntem olmayan ya da küçük bir eksiği olan yazım için açıklama. */
export function yakinYanit(
  ex: FillExercise,
  bosluk: number,
  yanit: string,
): { durum: "notice" | "wrong"; ileti: string } | null {
  const kabul = ex.accept[bosluk] ?? [];
  if (ex.sql) {
    if (
      kabul.some((a) => /N'/.test(a)) &&
      esdegerMi(
        ex,
        bosluk,
        yanit.replace(/(^|[^\w'])'(?=[^']*[^\x20-\x7f'][^']*')/g, "$1N'"),
      )
    )
      return {
        durum: "wrong",
        ileti: cev(
          "Koşul doğru, ama metinde Türkçe harf var. Harflerin bozulmaması için metnin önüne N yaz: N'…'.",
        ),
      };
    return null;
  }
  const eski = yanit
    .replace(
      /\((int|double|float|long)\)\s*([A-Za-z_]\w*)/g,
      "static_cast<$1>($2)",
    )
    .replace(
      /(^|[^<\w])(int|double|float|long)\(([^()]*)\)/g,
      "$1static_cast<$2>($3)",
    );
  if (eski !== yanit && esdegerMi(ex, bosluk, eski))
    return {
      durum: "notice",
      ileti: cev(
        "Sonucun doğru. Bu soruda özellikle static_cast kullanmanı bekliyoruz; dönüşümü kodda açıkça gösterir.",
      ),
    };
  const ad = kabul.find(
    (a) =>
      a.includes("std::") &&
      normalizeCode(a.replaceAll("std::", "")) === normalizeCode(yanit),
  );
  if (ad)
    return {
      durum: "wrong",
      ileti: `Ad doğru, ama bu kodda “using namespace std;” yok. Bu yüzden başına std:: yaz.`,
    };
  return null;
}
