import type { StreamParser } from "@codemirror/language";

/**
 * HTML ve CSS renklendirmesi (0.9.5). Ek paket kurmamak için hafif satır çözümleyicisi kullanılır;
 * yazımı denetleme işi laboratuvarın kendi denetimindedir (weblab/denetle.ts).
 */
interface HtmlDurumu {
  ic: "metin" | "etiket" | "aciklama";
  tirnak: string | null;
}
export const htmlParser: StreamParser<HtmlDurumu> = {
  name: "html",
  startState: () => ({ ic: "metin", tirnak: null }),
  copyState: (s) => ({ ...s }),
  token(st, s) {
    if (s.ic === "aciklama") {
      if (st.skipTo("-->")) {
        st.match("-->");
        s.ic = "metin";
      } else st.skipToEnd();
      return "comment";
    }
    if (s.ic === "etiket") {
      if (s.tirnak) {
        if (st.skipTo(s.tirnak)) {
          st.next();
          s.tirnak = null;
        } else st.skipToEnd();
        return "attributeValue";
      }
      if (st.eatSpace()) return null;
      if (st.match(/^\/?>/)) {
        s.ic = "metin";
        return "bracket";
      }
      const t = st.match(/^["']/);
      if (t && typeof t !== "boolean") {
        s.tirnak = t[0];
        return "attributeValue";
      }
      if (st.match(/^[^\s=>"'/]+/)) return "attributeName";
      st.next();
      return "operator";
    }
    if (st.match("<!--")) {
      s.ic = "aciklama";
      return "comment";
    }
    if (st.match(/^<!doctype[^>]*>/i)) return "meta";
    if (st.match(/^<\/?[a-zA-Z][\w-]*/)) {
      s.ic = "etiket";
      return "tagName";
    }
    if (st.match(/^&[#\w]+;/)) return "character";
    st.next();
    st.eatWhile(/[^<&]/);
    return null;
  },
  languageData: {
    commentTokens: { block: { open: "<!--", close: "-->" } },
    closeBrackets: { brackets: ["(", "[", "{", '"'] },
  },
};

interface CssDurumu {
  aciklama: boolean;
  /** Açık { sayısı; tek sayıdaki en içteki blok bildirim taşır. */
  bloklar: ("kural" | "at")[];
  at: boolean;
  deger: boolean;
}
export const cssParser: StreamParser<CssDurumu> = {
  name: "css",
  startState: () => ({ aciklama: false, bloklar: [], at: false, deger: false }),
  copyState: (s) => ({ ...s, bloklar: [...s.bloklar] }),
  token(st, s) {
    if (s.aciklama || st.match("/*")) {
      s.aciklama = !st.skipTo("*/");
      if (s.aciklama) st.skipToEnd();
      else st.match("*/");
      return "comment";
    }
    if (st.eatSpace()) return null;
    if (st.match(/^"[^"]*"?/) || st.match(/^'[^']*'?/)) return "string";
    if (st.match(/^@[\w-]+/)) {
      s.at = true;
      return "keyword";
    }
    if (st.match("{")) {
      s.bloklar.push(s.at ? "at" : "kural");
      s.at = false;
      s.deger = false;
      return "bracket";
    }
    if (st.match("}")) {
      s.bloklar.pop();
      s.deger = false;
      return "bracket";
    }
    if (st.match(";")) {
      s.deger = false;
      s.at = false;
      return "punctuation";
    }
    const kural = s.bloklar.at(-1) === "kural";
    if (kural && !s.deger) {
      if (st.match(/^--[\w-]+/)) return "variableName";
      if (st.match(/^[a-zA-Z-]+/)) return "propertyName";
      if (st.match(":")) {
        s.deger = true;
        return "operator";
      }
    } else if (kural || s.at) {
      if (st.match(/^#[\da-fA-F]{3,8}\b/)) return "number";
      if (st.match(/^-?(?:\d+\.?\d*|\.\d+)(?:[a-zA-Z]+|%)?/)) return "number";
      if (st.match(/^--[\w-]+/)) return "variableName";
      if (st.match(/^[a-zA-Z-]+(?=\()/)) return "labelName";
      if (st.match(/^!\s*important/)) return "keyword";
      if (st.match(/^[a-zA-Z-]+/)) return "atom";
    } else {
      if (st.match(/^[.#][\w-]+/)) return "className";
      if (st.match(/^::?[\w-]+/)) return "keyword";
      if (st.match(/^[a-zA-Z][\w-]*/)) return "tagName";
    }
    st.next();
    return "operator";
  },
  languageData: {
    commentTokens: { block: { open: "/*", close: "*/" } },
    indentOnInput: /^\s*\}$/,
  },
};
