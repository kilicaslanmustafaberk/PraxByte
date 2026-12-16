import type { LineExplanation, Term } from "./types.ts";

/**
 * 8086 satır açıklamaları. Satır yorum ve etiketten ayrılır, komut ve işlenenler
 * (operand) çözümlenir. Değer hesaplanmaz; önce/sonra değerleri yalnız doğrulanmış örnek
 * adımlardan gelir (bkz. prototype/step8086.ts).
 */

const REG16 = new Set(["AX", "BX", "CX", "DX", "SI", "DI", "SP", "BP"]);
const REG8 = new Set(["AL", "AH", "BL", "BH", "CL", "CH", "DL", "DH"]);
const SEGMENT = new Set(["CS", "DS", "ES", "SS"]);
/** "AX'e" gibi ek alan yazmaçlar (okunuşu "iks" ile biter). */
const X_REG = new Set(["AX", "BX", "CX", "DX"]);

type Operand =
  | { kind: "register"; text: string; bits: 8 | 16 }
  | { kind: "segment"; text: string }
  | { kind: "number"; text: string }
  | { kind: "memory"; text: string }
  | { kind: "offset"; text: string; target: string }
  | { kind: "name"; text: string };

function parseOperand(raw: string): Operand {
  const text = raw.trim();
  const upper = text.toUpperCase();
  if (REG16.has(upper)) return { kind: "register", text: upper, bits: 16 };
  if (REG8.has(upper)) return { kind: "register", text: upper, bits: 8 };
  if (SEGMENT.has(upper)) return { kind: "segment", text: upper };
  if (/^\[.*\]$/.test(text)) return { kind: "memory", text: upper };
  const offset = /^OFFSET\s+(\S+)$/i.exec(text);
  if (offset) return { kind: "offset", text, target: offset[1] as string };
  if (/^(?:0x[0-9a-f]+|[0-9][0-9a-f]*h|[01]+b|[0-9]+d?|'.')$/i.test(text))
    return { kind: "number", text };
  return { kind: "name", text };
}

const isXReg = (o: Operand) => o.kind === "register" && X_REG.has(o.text);
const isReg = (o: Operand) => o.kind === "register" || o.kind === "segment";

/** "CX değerini" (belirtme hâli). */
function valuePhrase(o: Operand): string {
  switch (o.kind) {
    case "memory":
      return `${o.text} adresindeki değeri`;
    case "offset":
      return `${o.target} adresini`;
    default:
      return `${o.text} değerini`;
  }
}

/** "AX'e" (yönelme hâli). */
function toward(o: Operand): string {
  if (isXReg(o)) return `${o.text}'e`;
  if (isReg(o)) return `${o.text} yazmacına`;
  if (o.kind === "memory") return `${o.text} bellek konumuna`;
  return `${o.text} değişkenine`;
}

/** "AX'ten" (ayrılma hâli). */
function from(o: Operand): string {
  if (isXReg(o)) return `${o.text}'ten`;
  if (isReg(o)) return `${o.text} yazmacından`;
  if (o.kind === "memory") return `${o.text} konumundaki değerden`;
  return `${o.text} değerinden`;
}

/** "AX'i" (belirtme hâli, nesnenin kendisi). */
function itself(o: Operand): string {
  if (isXReg(o)) return `${o.text}'i`;
  if (isReg(o)) return `${o.text} yazmacını`;
  if (o.kind === "memory") return `${o.text} konumundaki değeri`;
  return `${o.text} değerini`;
}

const label = (o: Operand | undefined) => o?.text ?? "?";

const T = {
  register: {
    term: "Yazmaç",
    english: "register",
    meaning: "İşlemcinin içinde veri tutan küçük ve hızlı alan.",
  },
  operand: {
    term: "İşlenen",
    english: "operand",
    meaning: "Komutun üzerinde çalıştığı yazmaç, sayı veya bellek konumu.",
  },
  destination: {
    term: "Hedef",
    english: "destination",
    meaning: "Sonucun yazıldığı ilk işlenen.",
  },
  source: {
    term: "Kaynak",
    english: "source",
    meaning: "Değeri okunan ikinci işlenen; değişmez.",
  },
  flags: {
    term: "Bayrak",
    english: "flag",
    meaning:
      "İşlemin sonucunu özetleyen tek bitlik işaret, örneğin sonuç sıfırsa ZF=1.",
  },
  label: {
    term: "Etiket",
    english: "label",
    meaning: "Bir satıra verilen ad; atlama komutları bu adı hedef alır.",
  },
  stack: {
    term: "Yığın",
    english: "stack",
    meaning: "Son giren değerin ilk çıktığı bellek alanı.",
  },
  interrupt: {
    term: "Kesme",
    english: "interrupt",
    meaning: "İşletim sistemi veya BIOS hizmetini çağırma yolu.",
  },
} satisfies Record<string, Term>;

const ARITH_FLAGS =
  "Sonuca göre bayraklar (flags) da güncellenir: sonuç sıfırsa ZF=1, işaret biti 1 ise SF=1, taşma olursa CF veya OF=1.";

interface Parsed {
  mnemonic: string;
  operands: Operand[];
  title: string;
}

type Builder = (p: Parsed) => Omit<LineExplanation, "title" | "name"> | null;

const twoOperands = (p: Parsed) =>
  p.operands.length === 2 ? (p.operands as [Operand, Operand]) : null;

const changed = (o: Operand) =>
  isReg(o) ? [`${o.text} (hedef)`] : [`${o.text} (bellek, hedef)`];
const kept = (o: Operand) =>
  isReg(o) || o.kind === "memory" ? [`${o.text} (kaynak)`] : [];

const JUMPS: Record<string, [string, string]> = {
  JE: ["jump if equal", "karşılaştırılan değerler eşitse (ZF=1)"],
  JZ: ["jump if zero", "son sonuç sıfırsa (ZF=1)"],
  JNE: ["jump if not equal", "değerler eşit değilse (ZF=0)"],
  JNZ: ["jump if not zero", "son sonuç sıfır değilse (ZF=0)"],
  JC: ["jump if carry", "elde bayrağı (CF) 1 ise"],
  JNC: ["jump if no carry", "elde bayrağı (CF) 0 ise"],
  JA: ["jump if above", "işaretsiz karşılaştırmada büyükse"],
  JB: ["jump if below", "işaretsiz karşılaştırmada küçükse"],
  JG: ["jump if greater", "işaretli karşılaştırmada büyükse"],
  JL: ["jump if less", "işaretli karşılaştırmada küçükse"],
};

const BUILDERS: Record<string, Builder> = {
  MOV(p) {
    const ops = twoOperands(p);
    if (!ops) return null;
    const [d, s] = ops;
    return {
      short: `${valuePhrase(s)} ${toward(d)} kopyalar.`,
      english: "move",
      meaning: "kopyala, taşı",
      purpose:
        "Kaynaktaki değeri hedefe kopyalar. Hedefin önceki değeri kullanılmaz ve kaybolur.",
      changes: changed(d),
      preserves: kept(s),
      mistake:
        "İşlenenlerin sırası karıştırılır: MOV hedef, kaynak. İki bellek konumu arasında doğrudan MOV yapılamaz.",
      more: "MOV bayrakları (flags) değiştirmez.",
      terms: [T.operand, T.destination, T.source],
    };
  },
  ADD(p) {
    const ops = twoOperands(p);
    if (!ops) return null;
    const [d, s] = ops;
    return {
      short: `${valuePhrase(s)} ${toward(d)} ekler ve sonucu ${toward(d)} yazar.`,
      english: "add (addition)",
      meaning: "toplama",
      purpose: "İki değeri toplar; sonuç hedefte (ilk işlenen) tutulur.",
      changes: [...changed(d), "Bayraklar (flags)"],
      preserves: kept(s),
      mistake:
        "Sonucun kaynağa yazıldığını sanmak. İki işlenen aynı boyutta olmalıdır: 16 bitlik AX ile 8 bitlik BL toplanamaz.",
      more: ARITH_FLAGS,
      terms: [T.register, T.destination, T.source, T.flags],
    };
  },
  SUB(p) {
    const ops = twoOperands(p);
    if (!ops) return null;
    const [d, s] = ops;
    return {
      short: `${valuePhrase(s)} ${from(d)} çıkarır ve sonucu ${toward(d)} yazar.`,
      english: "subtract",
      meaning: "çıkarma",
      purpose: "Hedeften kaynağı çıkarır; sonuç hedefte tutulur.",
      changes: [...changed(d), "Bayraklar (flags)"],
      preserves: kept(s),
      mistake: "Çıkarma sırasını ters düşünmek: SUB AX, CX işlemi AX - CX'tir.",
      more: ARITH_FLAGS,
      terms: [T.destination, T.source, T.flags],
    };
  },
  INC(p) {
    const d = p.operands[0];
    if (!d || p.operands.length !== 1) return null;
    return {
      short: `${itself(d)} 1 artırır.`,
      english: "increment",
      meaning: "bir artır",
      purpose: "İşlenene 1 ekler. Sayaç ve adres ilerletmede kullanılır.",
      changes: [...changed(d), "Bayraklar (CF hariç)"],
      preserves: [],
      mistake:
        "INC elde bayrağını (CF) değiştirmez; taşmayı CF ile denetlemek yanlış olur.",
      terms: [T.operand, T.flags],
    };
  },
  DEC(p) {
    const d = p.operands[0];
    if (!d || p.operands.length !== 1) return null;
    return {
      short: `${itself(d)} 1 azaltır.`,
      english: "decrement",
      meaning: "bir azalt",
      purpose: "İşlenenden 1 çıkarır. Geri sayan döngülerde kullanılır.",
      changes: [...changed(d), "Bayraklar (CF hariç)"],
      preserves: [],
      mistake: "DEC elde bayrağını (CF) değiştirmez.",
      terms: [T.operand, T.flags],
    };
  },
  CMP(p) {
    const ops = twoOperands(p);
    if (!ops) return null;
    const [a, b] = ops;
    return {
      short: `${a.text} ile ${b.text} karşılaştırılır; sonuç yazılmaz, yalnız bayraklar değişir.`,
      english: "compare",
      meaning: "karşılaştır",
      purpose:
        "Hedeften kaynağı çıkarmış gibi bayrakları ayarlar ama hiçbir işleneni değiştirmez. Ardından genellikle koşullu atlama gelir.",
      changes: ["Bayraklar (flags)"],
      preserves: [a.text, b.text].filter(Boolean),
      mistake: "CMP'nin bir değeri değiştirdiğini sanmak.",
      terms: [T.flags],
    };
  },
  XOR(p) {
    const ops = twoOperands(p);
    if (!ops) return null;
    const [d, s] = ops;
    if (d.text === s.text && isReg(d))
      return {
        short: `${itself(d)} sıfırlar.`,
        english: "exclusive or",
        meaning: "özel veya",
        purpose:
          "Bir değerin kendisiyle XOR sonucu her zaman 0'dır. Yazmacı sıfırlamanın kısa ve yaygın yoludur.",
        changes: [...changed(d), "Bayraklar (flags)"],
        preserves: [],
        more: "Aynı işi MOV hedef, 0 da yapar; ancak MOV bayrakları değiştirmez.",
        terms: [T.register, T.flags],
      };
    return {
      short: `${d.text} ile ${s.text} bit bit özel veya (XOR) işlemine girer, sonuç ${toward(d)} yazılır.`,
      english: "exclusive or",
      meaning: "özel veya",
      purpose: "Bitler farklıysa 1, aynıysa 0 üretir.",
      changes: [...changed(d), "Bayraklar (flags)"],
      preserves: kept(s),
      terms: [T.flags],
    };
  },
  LOOP(p) {
    const target = label(p.operands[0]);
    return {
      short: `CX'i 1 azaltır; CX sıfır değilse ${target} etiketine atlar.`,
      english: "loop",
      meaning: "döngü",
      purpose: "Sayaçlı döngü kurar. CX döngünün kaç kez döneceğini tutar.",
      changes: ["CX"],
      preserves: ["Bayraklar (flags)"],
      mistake:
        "Döngüden önce CX'e değer vermeyi unutmak. CX 0 ile başlarsa döngü 65536 kez döner.",
      terms: [T.label, T.register],
    };
  },
  JMP(p) {
    const target = label(p.operands[0]);
    return {
      short: `Koşulsuz olarak ${target} etiketine atlar.`,
      english: "jump",
      meaning: "atla",
      purpose: "Program akışını verilen etikete taşır.",
      changes: ["IP (komut işaretçisi)"],
      preserves: [],
      terms: [T.label],
    };
  },
  INT(p) {
    const n = label(p.operands[0]);
    return {
      short: `${n} numaralı kesmeyi (interrupt) çağırır.`,
      english: "interrupt",
      meaning: "kesme çağır",
      purpose:
        "İşletim sistemi veya BIOS hizmetini çağırır. DOS'ta INT 21h hizmetini AH yazmacındaki sayı seçer.",
      changes: ["Hizmete göre değişir"],
      preserves: [],
      more: "Örneğin AH=4Ch ile INT 21h programı sonlandırır.",
      terms: [T.interrupt],
    };
  },
  PUSH(p) {
    const s = p.operands[0];
    if (!s) return null;
    return {
      short: `${valuePhrase(s)} yığına (stack) koyar.`,
      english: "push",
      meaning: "yığına koy",
      purpose: "16 bitlik değeri yığının üstüne koyar; SP 2 azalır.",
      changes: ["SP", "Yığın belleği"],
      preserves: [s.text],
      mistake: "Her PUSH için bir POP yapılmazsa yığın dengesi bozulur.",
      terms: [T.stack],
    };
  },
  POP(p) {
    const d = p.operands[0];
    if (!d) return null;
    return {
      short: `Yığının üstündeki değeri ${toward(d)} alır.`,
      english: "pop",
      meaning: "yığından al",
      purpose: "Yığının üstündeki değeri işlenene alır; SP 2 artar.",
      changes: [...changed(d), "SP"],
      preserves: [],
      mistake: "POP sırası PUSH sırasının tersi olmalıdır.",
      terms: [T.stack],
    };
  },
};

for (const [mnemonic, [english, condition]] of Object.entries(JUMPS)) {
  BUILDERS[mnemonic] = (p) => {
    const target = label(p.operands[0]);
    return {
      short: `${condition.charAt(0).toLocaleUpperCase("tr")}${condition.slice(1)} ${target} etiketine atlar.`,
      english,
      meaning: "koşullu atla",
      purpose: `Koşul sağlanırsa ${target} etiketine atlar, sağlanmazsa sonraki satırla devam eder.`,
      changes: ["IP (yalnız atlanırsa)"],
      preserves: ["Bayraklar (flags)"],
      mistake:
        "Önce CMP veya bir aritmetik komutla bayrakları ayarlamayı unutmak.",
      terms: [T.flags, T.label],
    };
  };
}

function splitOperands(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of text) {
    if (ch === "[") depth += 1;
    if (ch === "]") depth -= 1;
    if (ch === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

export function explainAsmLine(lineText: string): LineExplanation | null {
  const code = lineText.replace(/;.*$/, "").trim();
  if (!code) return null;
  const labelMatch = /^([A-Za-z_?@$][\w?@$]*):\s*(.*)$/.exec(code);
  if (labelMatch) {
    const [, name, rest] = labelMatch as unknown as [string, string, string];
    if (rest) return explainAsmLine(rest);
    return {
      short: `${name} etiketi: atlama ve döngü komutlarının hedefi olabilir.`,
      title: code,
      name,
      english: "label",
      meaning: "etiket",
      purpose: "Bu satıra bir ad verir. Kendisi çalışan bir komut değildir.",
      changes: [],
      preserves: [],
      terms: [T.label],
    };
  }
  const data = /^([A-Za-z_?@$][\w?@$]*)\s+(DB|DW)\s+(.+)$/i.exec(code);
  if (data) {
    const [, name, kind, values] = data as unknown as [
      string,
      string,
      string,
      string,
    ];
    const word = kind.toUpperCase() === "DW";
    return {
      short: `${name} adında ${word ? "16 bitlik sözcük (word)" : "bayt (byte)"} verisi tanımlar: ${values.trim()}.`,
      title: code,
      name: kind.toUpperCase(),
      english: word ? "define word" : "define byte",
      meaning: word ? "sözcük tanımla" : "bayt tanımla",
      purpose:
        "Bellekte veri için yer ayırır ve başlangıç değerlerini yazar. Çalışan bir komut değildir.",
      changes: [],
      preserves: [],
      terms: [],
    };
  }
  const org = /^ORG\s+(\S+)$/i.exec(code);
  if (org)
    return {
      short: `Program ${org[1]} adresinden başlayacak şekilde yerleştirilir.`,
      title: code,
      name: "ORG",
      english: "origin",
      meaning: "başlangıç adresi",
      purpose:
        "Çeviriciye (assembler) adreslerin nereden sayılacağını söyler. .COM programları 100h'den başlar.",
      changes: [],
      preserves: [],
      terms: [],
    };
  const m = /^([A-Za-z]+)\b\s*(.*)$/.exec(code);
  if (!m) return null;
  const mnemonic = (m[1] as string).toUpperCase();
  const builder = BUILDERS[mnemonic];
  if (!builder) return null;
  const operands = splitOperands(m[2] as string).map(parseOperand);
  const built = builder({ mnemonic, operands, title: code });
  if (!built) return null;
  return { ...built, title: code.replace(/\s+/g, " "), name: mnemonic };
}
