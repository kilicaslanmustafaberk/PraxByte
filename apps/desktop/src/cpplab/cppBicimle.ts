/**
 * C++ girinti düzeltme (0.9.6). Yalnız satır başındaki boşluklar ile satır sonundaki boşluklar değişir; kodun
 * anlamı değişmez. Süslü ayraç dört boşluk içeridir, public/private satırı sınıfla aynı
 * hizadadır. Yarım kalan ifadenin sonraki satırları, öğrencinin hizasını koruyarak ifadeyle birlikte kayar.
 */
const G = 4;
const genislik = (s: string) => {
  let n = 0;
  for (const c of s) {
    if (c === "\t") n += G - (n % G);
    else if (c === " ") n++;
    else break;
  }
  return n;
};

export function cppBicimle(kod: string): string {
  const cikti: string[] = [];
  /** Açık ayraçlar: türü ve açıldığı ifadenin yeni girintisi. */
  const yigin: Acik = [];
  let durum: "" | "yorum" | "ham" = "";
  let hamSon = "";
  /** Süren ifadenin eski ve yeni girintisi; ifade bitince null olur. */
  let ifade: { eski: number; yeni: number } | null = null;
  /** `if (…)`, `for (…)`, `else` gibi tek satırlık gövde bekleyen satırların sayısı. */
  let govde = 0;
  let direktif = false;
  let yorumKayma = 0;

  for (const satir of kod.replace(/\r\n?/g, "\n").split("\n")) {
    const t = satir.trim();
    const eski = genislik(satir);
    if (durum === "ham") {
      const i = satir.indexOf(hamSon);
      if (i < 0) {
        cikti.push(satir);
        continue;
      }
    } else if (!t) {
      cikti.push("");
      continue;
    }
    const korunur = durum === "ham";
    const yorumda = durum === "yorum";
    // Önişlemci satırı ve ters eğik çizgiyle süren devamı olduğu gibi kalır.
    if (!korunur && !yorumda && (direktif || t.startsWith("#"))) {
      cikti.push(direktif ? satir.trimEnd() : t);
      direktif = t.endsWith("\\");
      continue;
    }

    const blok = susluAyrac(yigin);
    const ic = blok ? blok.bas + G : 0;
    let yeni: number;
    const yorumSatiri = t.startsWith("//") || t.startsWith("/*");
    if (yorumda) yeni = Math.max(0, eski + yorumKayma);
    else if (ifade && !/^[{}]/.test(t)) {
      yeni = Math.max(
        /^[)\]]/.test(t) ? ifade.yeni : ifade.yeni + G,
        eski + ifade.yeni - ifade.eski,
      );
    } else {
      yeni = ic;
      if (t.startsWith("}")) yeni = blok?.bas ?? 0;
      else if (/^(public|private|protected)\s*:/.test(t) && !t.startsWith("::"))
        yeni = blok?.bas ?? 0;
      else if (/^(case\b.*|default\s*):/.test(t)) yeni = ic;
      else if (caseIci(yigin)) yeni = ic + G;
      if (t.startsWith("{")) yeni = ifade ? ifade.yeni : yeni;
      else if (!t.startsWith("}")) yeni += govde * G;
    }
    const satirBas = ifade && !/^[{}]/.test(t) ? ifade.yeni : yeni;
    if (!korunur && !yorumda && /^(case\b.*|default\s*):/.test(t) && blok)
      isaretle(yigin);

    // Ayraçlar, metinler ve yorumlar.
    let kodu = "";
    for (let i = 0; i < satir.length; i++) {
      if (durum === "ham") {
        const j = satir.indexOf(hamSon, i);
        if (j < 0) break;
        i = j + hamSon.length - 1;
        durum = "";
        kodu += '"';
        continue;
      }
      if (durum === "yorum") {
        const j = satir.indexOf("*/", i);
        if (j < 0) break;
        i = j + 1;
        durum = "";
        continue;
      }
      const c = satir[i] as string;
      if (c === "/" && satir[i + 1] === "/") break;
      if (c === "/" && satir[i + 1] === "*") {
        durum = "yorum";
        yorumKayma = yeni - eski;
        i++;
        continue;
      }
      if (c === '"' && /(?:^|\W)(?:u8|[uUL])?R$/.test(satir.slice(0, i))) {
        const ad = /^"([^()\\ ]{0,16})\(/.exec(satir.slice(i));
        if (ad) {
          hamSon = `)${ad[1]}"`;
          durum = "ham";
          i += ad[0].length - 1;
          continue;
        }
      }
      if (c === '"' || (c === "'" && !/[0-9a-fA-F]$/.test(satir.slice(0, i)))) {
        for (i++; i < satir.length && satir[i] !== c; i++)
          if (satir[i] === "\\") i++;
        kodu += c;
        continue;
      }
      if ("([{".includes(c)) yigin.push({ c, bas: satirBas });
      else if (")]}".includes(c)) {
        const a = yigin.pop();
        // Fazladan kapanan ayraç sonraki satırları kaydırmasın.
        if (a && "([{".indexOf(a.c) !== ")]}".indexOf(c)) yigin.push(a);
      }
      kodu += c;
    }
    cikti.push(korunur ? satir : " ".repeat(yeni) + t);
    if (yorumda || (yorumSatiri && !kodu.trim())) continue;

    // İfade bu satırda bitti mi?
    const k = kodu.trim();
    const ust = yigin.at(-1)?.c;
    if (ust === "(" || ust === "[") {
      ifade ??= { eski, yeni };
      continue;
    }
    const kosul =
      /^(?:\}\s*)?(?:else\s+)?(?:if|for|while)\b.*\)$/.test(k) ||
      /^(?:\}\s*)?else$/.test(k) ||
      k === "do";
    if (/[;{}]$/.test(k) || /^(?:case\b.*|default\s*|\w+\s*):$/.test(k)) {
      ifade = null;
      govde = 0;
    } else if (kosul && !ifade) govde++;
    else if (/^template\s*<.*>$/.test(k) || /^\[\[.*\]\]$/.test(k))
      ifade = null;
    else ifade ??= { eski, yeni };
  }
  while (cikti.length && !cikti.at(-1)) cikti.pop();
  return cikti.length ? `${cikti.join("\n")}\n` : "";
}

type Acik = { c: string; bas: number; dal?: boolean }[];
const susluAyrac = (y: Acik) => {
  for (let i = y.length - 1; i >= 0; i--) if (y[i]?.c === "{") return y[i];
  return undefined;
};
/** En içteki süslü ayraçta case etiketi görüldü. */
const isaretle = (y: Acik) => {
  const b = susluAyrac(y);
  if (b) b.dal = true;
};
const caseIci = (y: Acik) => !!susluAyrac(y)?.dal;
