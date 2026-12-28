import { satirDili, webParcalari } from "../weblab/webRengi.ts";

/** Ders kodlarının hafif renklendirmesi (0.9.0). Kodu yorumlamaz; yalnız sözcük türlerini ayırır. */
export type KodDili = "cpp" | "asm" | "js" | "web" | "git" | "py";
/** Eğitimin kodları hangi kurallarla renklendirilir? SQL kendi bileşenini kullanır. */
export const egitimRengi = (egitim: string): KodDili =>
  egitim === "c" || egitim === "elektronik"
    ? "cpp"
    : egitim === "cpp" || egitim === "web" || egitim === "git"
      ? egitim
      : egitim === "donanim"
        ? "git" // Parça listesi kod değildir; bu kural onu renksiz bırakır.
        : egitim === "javascript"
          ? "js"
          : egitim === "python"
            ? "py"
            : "asm";
/** Ders kimliğinden dil; SQL kendi renklendiricisini kullanır (tsql/Gorunum). */
export const kodDili = (dersId: string): KodDili | undefined =>
  dersId.startsWith("cpp.") ||
  dersId.startsWith("c.") ||
  dersId.startsWith("elektronik.")
    ? "cpp"
    : dersId.startsWith("asm8086.")
      ? "asm"
      : dersId.startsWith("javascript.")
        ? "js"
        : dersId.startsWith("web.")
          ? "web"
          : dersId.startsWith("git.")
            ? "git"
            : dersId.startsWith("python.")
              ? "py"
              : undefined;

export interface KodParcasi {
  t: string;
  tur?: "anahtar" | "metin" | "yorum" | "sayi";
}

const DESEN: Record<Exclude<KodDili, "web">, RegExp> = {
  cpp: /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])+')|(\/\/.*$|\/\*.*?(?:\*\/|$))|(#\w+|\b(?:alignas|auto|bool|break|case|catch|char|class|concept|const|consteval|constexpr|continue|default|delete|do|double|else|enum|explicit|false|float|for|friend|if|inline|int|long|namespace|new|noexcept|nullptr|operator|override|private|protected|public|requires|return|short|signed|sizeof|static|struct|switch|template|this|throw|true|try|typename|union|unsigned|using|virtual|void|while)\b)|\b(\d[\w.]*)\b/g,
  js: /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\/\/.*$|\/\*.*?(?:\*\/|$))|\b(async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|export|extends|false|finally|for|from|function|get|if|import|in|instanceof|let|new|null|of|return|set|static|super|switch|this|throw|true|try|typeof|undefined|var|void|while|yield)\b|\b(\d[\w.]*)\b/g,
  git: /("[^"]*"|'[^']*')|(^\s*#.*$)|(^\s*(?:git(?:\s+[a-z-]+)?|cd|ls|cat|echo|touch|rm)\b)|(?!)()/g,
  py: /([frb]{0,2}(?:"""[\s\S]*?(?:"""|$)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))|(#.*$)|\b(and|as|break|class|continue|def|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|True|try|while|with|yield)\b|\b(\d[\w.]*)\b/g,
  asm: /("[^"]*"|'[^']*')|(;.*$)|(^\s*(?:[A-Za-z_.]\w*:\s*)?(?:(?:REP|REPE|REPNE|REPZ|REPNZ|LOCK)\s+)?[A-Za-z]{2,7}\b)|\b(\d[\dA-Fa-f]*[hHbBdDoO]?)\b/g,
};

export function kodParcalari(satir: string, dil: KodDili): KodParcasi[] {
  if (dil === "web") return webParcalari(satir, satirDili(satir));
  const l: KodParcasi[] = [];
  let son = 0;
  for (const m of satir.matchAll(DESEN[dil])) {
    if (m.index > son) l.push({ t: satir.slice(son, m.index) });
    l.push({
      t: m[0],
      tur: m[1] ? "metin" : m[2] ? "yorum" : m[3] ? "anahtar" : "sayi",
    });
    son = m.index + m[0].length;
  }
  if (son < satir.length) l.push({ t: satir.slice(son) });
  return l;
}
