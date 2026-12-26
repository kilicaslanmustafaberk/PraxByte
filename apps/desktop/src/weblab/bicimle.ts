/**
 * HTML, CSS ve JavaScript biçimlendirme (0.9.6). Kodun anlamı değişmez: HTML ve JavaScript'te yalnız satır başı
 * boşlukları ve satır sonundaki boşluklar düzeltilir, CSS'de her bildirim kendi satırına alınır.
 */
const GIRINTI = "  ";
const BOS_OGE =
  /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
/** İçindeki boşluk anlamlı olan ya da başka dilde yazılan öğeler. */
const HAM = /^(pre|textarea|script|style)$/i;

export function htmlBicimle(kod: string): string {
  const cikti: string[] = [];
  let derin = 0;
  let ham: string | null = null;
  let yorum = false;
  for (const satir of kod.replace(/\r\n?/g, "\n").split("\n")) {
    const hamda = ham !== null || yorum;
    let ac = 0;
    // Satırın girintisi, ilk içeriğe kadar kapanan etiketler düşüldükten sonraki derinliktir.
    let bas = -1;
    const icerik = () => {
      if (bas < 0) bas = derin;
    };
    let i = 0;
    while (i < satir.length) {
      if (yorum) {
        const s = satir.indexOf("-->", i);
        if (s < 0) break;
        yorum = false;
        i = s + 3;
        continue;
      }
      if (ham !== null) {
        const s = satir.toLowerCase().indexOf(`</${ham}`, i);
        if (s < 0) break;
        ham = null;
        i = s;
      }
      const kalan = satir.slice(i);
      if (kalan.startsWith("<!--")) {
        yorum = true;
        i += 4;
        continue;
      }
      const m = /^<(\/?)([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>?/i.exec(
        kalan,
      );
      if (!m) {
        if (!/^\s/.test(kalan)) icerik();
        i++;
        continue;
      }
      i += m[0].length;
      const ad = m[2] ?? "";
      if (m[1]) {
        if (ac > 0) ac--;
        else derin = Math.max(0, derin - 1);
      } else {
        icerik();
        if (!BOS_OGE.test(ad) && !/\/$/.test(m[3] ?? "")) {
          ac++;
          if (HAM.test(ad)) ham = ad.toLowerCase();
        }
      }
    }
    cikti.push(
      hamda
        ? satir
        : satir.trim()
          ? GIRINTI.repeat(bas < 0 ? derin : bas) + satir.trim()
          : "",
    );
    derin += ac;
  }
  return bitir(cikti);
}

export function cssBicimle(kod: string): string {
  const cikti: string[] = [];
  let derin = 0;
  let parca = "";
  let ayrac = 0;
  const yaz = (s: string) =>
    cikti.push(s ? GIRINTI.repeat(Math.max(0, derin)) + s : "");
  const bosalt = (son: string) => {
    const t = parca.replace(/\s+/g, " ").trim();
    parca = "";
    if (t || son.trim()) yaz(t + son);
  };
  const bildirim = () => {
    const x = /^\s*(--[\w-]+|[\w-]+)\s*:\s*([\s\S]*)$/.exec(parca);
    if (x && derin > 0) parca = `${x[1]}: ${x[2]}`;
  };
  const k = kod.replace(/\r\n?/g, "\n");
  for (let i = 0; i < k.length; i++) {
    const c = k[i] as string;
    if (c === "/" && k[i + 1] === "*") {
      const s = k.indexOf("*/", i + 2);
      const yorum = k.slice(i, s < 0 ? k.length : s + 2);
      const satirda = k.slice(k.lastIndexOf("\n", i) + 1, i).trim() !== "";
      if (parca.trim()) parca += yorum;
      else if (satirda && cikti.length) cikti[cikti.length - 1] += ` ${yorum}`;
      else yaz(yorum);
      i += yorum.length - 1;
      continue;
    }
    if (c === '"' || c === "'") {
      let s = i + 1;
      while (s < k.length && k[s] !== c && k[s] !== "\n")
        s += k[s] === "\\" ? 2 : 1;
      // Tırnak içindeki boşluklar korunur: metin parça birleştirilirken değişmez.
      parca += k.slice(i, s + 1).replaceAll(" ", "\u0000");
      i = s;
      continue;
    }
    if (c === "(") ayrac++;
    else if (c === ")") ayrac = Math.max(0, ayrac - 1);
    if (!ayrac && c === "{") {
      if (derin === 0 && cikti.length && cikti.at(-1) === "}") cikti.push("");
      parca = parca.replace(/\s*,\s*(?![^()]*\))/g, ", ");
      bosalt(" {");
      derin++;
    } else if (!ayrac && c === "}") {
      bildirim();
      if (parca.trim()) bosalt(";");
      derin = Math.max(0, derin - 1);
      yaz("}");
    } else if (!ayrac && c === ";") {
      bildirim();
      bosalt(";");
    } else if (c === "\n" && !parca.trim()) {
      // Öğrencinin bıraktığı tek boş satır korunur.
      if (/^\n[ \t]*\n/.test(k.slice(i)) && cikti.length && cikti.at(-1))
        cikti.push("");
      parca = "";
    } else parca += c;
  }
  if (parca.trim()) bosalt("");
  return bitir(cikti).replaceAll("\u0000", " ");
}

/** Ayraç derinliğine göre girinti. Çok satırlı şablon metni ve yorumların içine dokunulmaz. */
export function jsBicimle(kod: string): string {
  const cikti: string[] = [];
  /** Açık ayraçlar ve açıldıkları satır; aynı satırda açılanlar tek basamak sayılır. */
  const yigin: [string, number][] = [];
  const basamak = (l: typeof yigin) => new Set(l.map((x) => x[1])).size;
  let durum: "" | "yorum" | "`" = "";
  for (const [no, satir] of kod.replace(/\r\n?/g, "\n").split("\n").entries()) {
    const korunur = durum !== "";
    const t = satir.trim();
    let bas = basamak(yigin);
    if (!korunur) {
      // Satır kapanan ayraçla başlıyorsa o kadar geri çekilir.
      const kapanan = /^[)\]}]+/.exec(t)?.[0].length ?? 0;
      bas = basamak(yigin.slice(0, Math.max(0, yigin.length - kapanan)));
      // Zincirin devamı (.then) bir basamak içeridedir.
      if (/^\.\w/.test(t)) bas++;
    }
    for (let i = 0; i < satir.length; i++) {
      const c = satir[i] as string;
      if (durum === "yorum") {
        if (c === "*" && satir[i + 1] === "/") {
          durum = "";
          i++;
        }
        continue;
      }
      if (durum === "`") {
        if (c === "\\") i++;
        else if (c === "`") durum = "";
        else if (c === "$" && satir[i + 1] === "{") {
          yigin.push(["${", no]);
          durum = "";
          i++;
        }
        continue;
      }
      if (c === "/" && satir[i + 1] === "/") break;
      if (c === "/" && satir[i + 1] === "*") {
        durum = "yorum";
        i++;
        continue;
      }
      if (c === '"' || c === "'") {
        for (i++; i < satir.length && satir[i] !== c; i++)
          if (satir[i] === "\\") i++;
      } else if (
        c === "/" &&
        /(?:^|[=(,:;!&|?{}[+\-*%~^<>]|\b(?:return|typeof|case))$/.test(
          satir.slice(0, i).trimEnd(),
        )
      ) {
        // Düzenli ifade: içindeki ayraçlar sayılmaz.
        let kume = false;
        for (i++; i < satir.length && (kume || satir[i] !== "/"); i++) {
          if (satir[i] === "\\") i++;
          else if (satir[i] === "[") kume = true;
          else if (satir[i] === "]") kume = false;
        }
      } else if (c === "`") durum = "`";
      else if ("([{".includes(c)) yigin.push([c, no]);
      else if (")]}".includes(c)) {
        const a = yigin.pop()?.[0];
        if (c === "}" && a === "${") durum = "`";
      }
    }
    cikti.push(korunur ? satir : t ? GIRINTI.repeat(bas) + t : "");
  }
  return bitir(cikti);
}

/** Sondaki boş satırlar tek satır sonuna iner; art arda iki boş satırdan fazlası kalmaz. */
function bitir(l: string[]): string {
  while (l.length && !l.at(-1)?.trim()) l.pop();
  return l.length ? `${l.join("\n")}\n` : "";
}

export const bicimle = (dil: "html" | "css" | "js", kod: string) =>
  dil === "html"
    ? htmlBicimle(kod)
    : dil === "css"
      ? cssBicimle(kod)
      : jsBicimle(kod);
