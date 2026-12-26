/**
 * Sınırlı 8086 cevap denetleyicisi (0.6C.8).
 *
 * Ders örneklerinin değerlerini hesaplamak ve öğrencinin yazdığı satırları denetlemek için
 * NASM Intel sözdizimindeki küçük bir 8086 alt kümesini metin olarak okur ve değerlendirir.
 * Emülatör değildir: makine kodu üretmez, bayt adresi tutmaz (kod adresi satır sırasıdır),
 * kesme, giriş/çıkış ve donanım yoktur. Girdi hiçbir zaman JavaScript olarak çalıştırılmaz.
 * Komut kümesi Intel 8086 Family User's Manual (9800722-03) Bölüm 2.7'ye göre sınırlandırılmıştır;
 * sonraki x86 işlemcilerine ait biçimler hata verir.
 */

export type Reg16 =
  | "AX"
  | "BX"
  | "CX"
  | "DX"
  | "SI"
  | "DI"
  | "BP"
  | "SP"
  | "CS"
  | "DS"
  | "SS"
  | "ES";
export type FlagName =
  "CF" | "PF" | "AF" | "ZF" | "SF" | "TF" | "IF" | "DF" | "OF";
/** 0 veya 1; null = komut bu bayrağı tanımsız bıraktı. */
export type FlagValue = 0 | 1 | null;

export interface CpuState {
  r: Record<Reg16, number>;
  f: Record<FlagName, FlagValue>;
  /** Fiziksel adres → bayt. Yazılmamış bayt 0 okunur. */
  mem: Map<number, number>;
  /** 0.6C.10 eğitim modeli: sanal portlar. `inp` okunacak değer kuyruğu, `out` yazılan değerler. */
  io: {
    inp: Map<number, number[]>;
    out: Map<number, number[]>;
    /** 0.6C.11: porttan kaç kez okunduğu (gereksiz okuma denetimi). */
    reads: Map<number, number>;
  };
}

export interface SimError {
  kind: "syntax" | "invalid" | "not8086" | "unsupported" | "runtime";
  line: number;
  message: string;
}

export interface TraceStep {
  line: number;
  state: CpuState;
}

export interface RunResult {
  state: CpuState;
  trace: TraceStep[];
  error: SimError | null;
  /** Veri etiketlerinin DS içindeki ofsetleri. */
  labels: Record<string, number>;
  /** Yürütülen komut sayısı; REP tekrarları her yineleme için bir sayılır. */
  steps?: number;
}

/** 0.6C.11 (K43): proje değerlendirmesi için sınırlar. Dersler varsayılanları kullanır. */
export interface RunOptions {
  /** Komut ve REP tekrarı toplamı için üst sınır (varsayılan 5000). */
  stepLimit?: number;
  /** Adım adım durum kopyası; projelerde bellek için kapatılır (varsayılan açık). */
  trace?: boolean;
  /** Projeler tüm adım durumlarını kopyalamadan yan etkileri izler. */
  onWrite?: (address: number, line: number) => void;
  onReturn?: (target: number, sp: number) => void;
  onPort?: (direction: "IN" | "OUT", port: number, bits: Size) => void;
}

/** Başlangıç durumu: belirtilmeyen yazmaç 0, SP = FFFEh, bayraklar 0. Bellek anahtarı `b:ofset` veya `w:ofset` (DS içinde). */
export type Init = Partial<Record<string, number>>;

const FLAG_BIT: Record<FlagName, number> = {
  CF: 0,
  PF: 2,
  AF: 4,
  ZF: 6,
  SF: 7,
  TF: 8,
  IF: 9,
  DF: 10,
  OF: 11,
};
const R16: Reg16[] = ["AX", "BX", "CX", "DX", "SI", "DI", "BP", "SP"];
const SREG: Reg16[] = ["CS", "DS", "SS", "ES"];
const R8 = ["AL", "BL", "CL", "DL", "AH", "BH", "CH", "DH"];
/** R8[i] yazmacının ait olduğu 16 bitlik yazmaç R16[i % 4]: AX, BX, CX, DX. */
const FLAGS: FlagName[] = [
  "CF",
  "PF",
  "AF",
  "ZF",
  "SF",
  "TF",
  "IF",
  "DF",
  "OF",
];
const DATA_BASE = 0x0200;
const STEP_LIMIT = 5000;

/** 8086'da bulunmayan, sonraki işlemcilere ait komutlar. */
const LATER = new Set([
  "PUSHA",
  "POPA",
  "ENTER",
  "LEAVE",
  "BOUND",
  "INSB",
  "INSW",
  "OUTSB",
  "OUTSW",
  "MOVZX",
  "MOVSX",
  "CWDE",
  "CDQ",
  "JECXZ",
  "PUSHAD",
  "POPAD",
  "BSF",
  "BSR",
  "BT",
  "BTS",
  "BTR",
  "BTC",
  "SHLD",
  "SHRD",
  "CMOVE",
  "SETE",
  "SETZ",
  "LODSD",
  "STOSD",
  "MOVSD",
  "CMPSD",
  "SCASD",
]);
const LATER_REG = /^(E[A-D]X|E[SD]I|E[SB]P|R[A-D]X|R[SD]I|R[SB]P|R\d+|FS|GS)$/;

const JCC: Record<string, (f: CpuState["f"]) => boolean> = {
  JA: (f) => !f.CF && !f.ZF,
  JNBE: (f) => !f.CF && !f.ZF,
  JAE: (f) => !f.CF,
  JNB: (f) => !f.CF,
  JNC: (f) => !f.CF,
  JB: (f) => !!f.CF,
  JNAE: (f) => !!f.CF,
  JC: (f) => !!f.CF,
  JBE: (f) => !!f.CF || !!f.ZF,
  JNA: (f) => !!f.CF || !!f.ZF,
  JE: (f) => !!f.ZF,
  JZ: (f) => !!f.ZF,
  JNE: (f) => !f.ZF,
  JNZ: (f) => !f.ZF,
  JG: (f) => !f.ZF && f.SF === f.OF,
  JNLE: (f) => !f.ZF && f.SF === f.OF,
  JGE: (f) => f.SF === f.OF,
  JNL: (f) => f.SF === f.OF,
  JL: (f) => f.SF !== f.OF,
  JNGE: (f) => f.SF !== f.OF,
  JLE: (f) => !!f.ZF || f.SF !== f.OF,
  JNG: (f) => !!f.ZF || f.SF !== f.OF,
  JO: (f) => !!f.OF,
  JNO: (f) => !f.OF,
  JS: (f) => !!f.SF,
  JNS: (f) => !f.SF,
  JP: (f) => !!f.PF,
  JPE: (f) => !!f.PF,
  JNP: (f) => !f.PF,
  JPO: (f) => !f.PF,
};
const LOOPS = new Set(["LOOP", "LOOPE", "LOOPZ", "LOOPNE", "LOOPNZ", "JCXZ"]);
const STRING = new Set([
  "MOVSB",
  "MOVSW",
  "LODSB",
  "LODSW",
  "STOSB",
  "STOSW",
  "CMPSB",
  "CMPSW",
  "SCASB",
  "SCASW",
]);
const PREFIX = new Set(["REP", "REPE", "REPZ", "REPNE", "REPNZ"]);
const NO_OPERAND = new Set([
  "CLC",
  "STC",
  "CMC",
  "CLD",
  "STD",
  "CLI",
  "STI",
  "NOP",
  "HLT",
  "CBW",
  "CWD",
  "PUSHF",
  "POPF",
  "LAHF",
  "SAHF",
  "XLAT",
  "XLATB",
  "DAA",
  "DAS",
  "AAA",
  "AAS",
  "AAM",
  "AAD",
  "INTO",
  "IRET",
]);
const ALU2 = new Set([
  "ADD",
  "ADC",
  "SUB",
  "SBB",
  "CMP",
  "AND",
  "OR",
  "XOR",
  "TEST",
]);
const ALU1 = new Set([
  "INC",
  "DEC",
  "NEG",
  "NOT",
  "MUL",
  "IMUL",
  "DIV",
  "IDIV",
]);
const SHIFTS = new Set([
  "SHL",
  "SAL",
  "SHR",
  "SAR",
  "ROL",
  "ROR",
  "RCL",
  "RCR",
]);
const KNOWN = new Set([
  "MOV",
  "XCHG",
  "LEA",
  "LDS",
  "LES",
  "PUSH",
  "POP",
  "JMP",
  "CALL",
  "RET",
  "INT",
  "IN",
  "OUT",
  ...ALU2,
  ...ALU1,
  ...SHIFTS,
  ...NO_OPERAND,
  ...STRING,
  ...LOOPS,
  ...Object.keys(JCC),
]);
const LATER_HINT: Record<string, string> = {
  RETF: "RETF, başka kod segmentinden yapılan (far) çağrıdan döner. Bu eğitim modelinde tek kod segmenti var; RET kullan.",
  INT3: "INT3, hata ayıklayıcının durma noktası için kullandığı tek baytlık kesmedir. Bu eğitim modelinde hata ayıklayıcı kesmesi yok; programı adım adım çalıştırarak izle.",
  ALIGN:
    "ALIGN gerçek adreslere göre boşluk ekler. Bu eğitim modelinde komutların adresi olmadığı için yok; satırı silebilirsin.",
  WAIT: "WAIT, işlemciyi TEST ucu etkin olana dek bekletir (A19). Bu denetleyicide dış donanım yok; çalıştırılamaz.",
  LOCK: "LOCK, sonraki komut süresince veri yolunu kilitleyen öneklerdir (A19). Bu denetleyicide çok işlemcili yol yok; çalıştırılamaz.",
  ESC: "ESC, komutu yardımcı işlemciye (ör. 8087) iletir (A19). 8087 bu müfredatın dışında; çalıştırılamaz.",
};

type Size = 8 | 16;
type Op =
  | { t: "r16"; n: Reg16 }
  | { t: "sreg"; n: Reg16 }
  | { t: "r8"; n: string }
  | { t: "imm"; v: number; label?: string; size?: Size }
  | {
      t: "mem";
      size: Size | null;
      base: "BX" | "BP" | null;
      index: "SI" | "DI" | null;
      disp: number;
      seg: Reg16 | null;
    };

interface Ins {
  line: number;
  op: string;
  prefix: string | null;
  args: Op[];
  target?: string;
}

interface Program {
  ins: Ins[];
  codeLabels: Record<string, number>;
  dataLabels: Record<string, number>;
  data: { off: number; byte: number }[];
}

class AsmError extends Error {
  kind: SimError["kind"];
  constructor(kind: SimError["kind"], message: string) {
    super(message);
    this.kind = kind;
  }
}

/** Satırı yorumdan ayırır; tırnak içindeki `;` yorum sayılmaz. */
function stripComment(line: string): string {
  let q: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === q) q = null;
    } else if (c === "'" || c === '"' || c === "`") q = c;
    else if (c === ";") return line.slice(0, i);
  }
  return line;
}

function splitArgs(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let q: string | null = null;
  let cur = "";
  for (const c of text) {
    if (q) {
      if (c === q) q = null;
    } else if (c === "'" || c === '"') q = c;
    else if (c === "[") depth++;
    else if (c === "]") depth--;
    else if (c === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
      continue;
    }
    cur += c;
  }
  if (cur.trim() !== "" || out.length) out.push(cur.trim());
  return out;
}

/** NASM sayı biçimleri (NASM belgesi 3.4.1): 0x1F, 1Fh, 0b101, 101b, 17q, 200d, karakter 'A'. */
export function parseNumber(text: string): number | null {
  const ch = /^'(.{1,2})'$|^"(.{1,2})"$/.exec(text);
  if (ch) {
    const s = ch[1] ?? ch[2] ?? "";
    return [...s].reduce((a, c, i) => a + (c.charCodeAt(0) << (8 * i)), 0);
  }
  const t = text.replace(/_/g, "");
  for (const [re, base] of NUMBER_FORMS) {
    const m = re.exec(t);
    if (m) return Number.parseInt(m[1] ?? "", base);
  }
  return null;
}

const NUMBER_FORMS: [RegExp, number][] = [
  [/^0[xh]([0-9a-f]+)$/i, 16],
  [/^([0-9][0-9a-f]*)[hx]$/i, 16],
  [/^0[by]([01]+)$/i, 2],
  [/^([01]+)[by]$/i, 2],
  [/^0[oq]([0-7]+)$/i, 8],
  [/^([0-7]+)[oq]$/i, 8],
  [/^0[dt]([0-9]+)$/i, 10],
  [/^([0-9]+)[dt]?$/i, 10],
];

/** Karakter sabitleri önce sayıya çevrilir: ' ', '+' ve '-' ayırıcı sanılıp kaybolmasın. */
const karaktersiz = (text: string) =>
  text.replace(/'[^']{1,2}'|"[^"]{1,2}"/g, (c) => String(parseNumber(c)));

/** İkili işleçler; büyük sayı önce uygulanır (NASM belgesi 3.5). */
const ONCELIK: Record<string, number> = {
  "|": 1,
  "^": 2,
  "&": 3,
  "<<": 4,
  ">>": 4,
  "+": 5,
  "-": 5,
  "*": 6,
  "/": 6,
  "%": 6,
};

function islem(op: string, a: number, b: number): number {
  switch (op) {
    case "|":
      return a | b;
    case "^":
      return a ^ b;
    case "&":
      return a & b;
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
  }
  // NASM bölmeyi ve sağa kaydırmayı işaretsiz yapar; eksi sayıda sonuç beklenenden başka olur.
  if (a < 0 || b < 0)
    throw new AsmError(
      "unsupported",
      `Eksi sayıyla ${op} işlemi bu eğitim modelinde yok; değeri kendin hesaplayıp yaz.`,
    );
  if ((op === "<<" || op === ">>") && b > 31)
    throw new AsmError("invalid", "Kaydırma sayısı 0–31 arasında olmalı.");
  if (op === "<<") return a * 2 ** b;
  if (op === ">>") return Math.floor(a / 2 ** b);
  if (b === 0) throw new AsmError("invalid", "İfadede sıfıra bölme var.");
  return op === "/" ? Math.floor(a / b) : a % b;
}

/** Sabit ifade: sayı, ad, parantez ve + - * / % << >> & ^ | ~ işleçleri; adlar `names` ile çözülür. */
function evalExpr(text: string, names: Record<string, number>): number {
  const l = karaktersiz(text).match(/<<|>>|[\w.$?@#]+|\S/g) ?? [];
  if (!l.length) throw new AsmError("syntax", `Değer okunamadı: ${text}`);
  if (/%[\w(]/.test(text))
    throw new AsmError(
      "syntax",
      "NASM'de % ile sayı bitişik yazılmaz; kalan için boşluk bırak: 17 % 5.",
    );
  let i = 0;
  const deger = (): number => {
    const t = l[i++];
    if (t === "-") return -deger();
    if (t === "+") return deger();
    if (t === "~") return ~deger();
    if (t === "(") {
      const v = ifade(0);
      if (l[i++] !== ")") throw new AsmError("syntax", "Parantez kapanmadı.");
      return v;
    }
    if (t === undefined)
      throw new AsmError("syntax", `İfade yarım kaldı: ${text}`);
    const v = /^\$\d/.test(t) ? parseNumber(`0x${t.slice(1)}`) : parseNumber(t);
    if (v !== null) return v;
    if (t in names) return names[t] ?? 0;
    if (/^(IP|FLAGS)$/i.test(t))
      throw new AsmError(
        "invalid",
        `${t.toUpperCase()} komutlarda işlenen olarak yazılamaz; ${/^IP$/i.test(t) ? "IP atlama, çağrı ve dönüş komutlarıyla değişir" : "bayraklar işlemlerin sonucuyla ve bayrak komutlarıyla değişir"}.`,
      );
    if (t === "$" || t === "$$")
      throw new AsmError(
        "unsupported",
        `Bu eğitim modelinde ${t} yalnız veri satırının hemen ardında kullanılır: boy equ $ - metin.`,
      );
    throw new AsmError("syntax", `Tanınmayan ad veya sayı: ${t}`);
  };
  const ifade = (enAz: number): number => {
    let sol = deger();
    for (;;) {
      const op = l[i] ?? "";
      const guc = ONCELIK[op];
      if (guc === undefined || guc <= enAz) return sol;
      i++;
      sol = islem(op, sol, ifade(guc));
    }
  };
  const v = ifade(0);
  if (i < l.length)
    throw new AsmError("syntax", `Tanınmayan ad veya sayı: ${text.trim()}`);
  return v;
}

/** Adresi en dıştaki + ve - işaretlerinden böler; parantez içi bütün kalır. */
function adresParcalari(text: string): string[] {
  const out: string[] = [];
  let derin = 0;
  let cur = "";
  for (const c of karaktersiz(text)) {
    if (c === "(") derin++;
    else if (c === ")") derin--;
    else if (
      (c === "+" || c === "-") &&
      derin === 0 &&
      /[^\s+\-*/%&|^~<>]\s*$/.test(cur)
    ) {
      out.push(cur.trim());
      cur = "";
    }
    cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function parseOperand(raw: string, names: Record<string, number>): Op {
  let text = raw.trim();
  const up = text.toUpperCase();
  if (LATER_REG.test(up))
    throw new AsmError(
      "not8086",
      `${up} 8086'da yok; 8086'nın yazmaçları 16 bitliktir (AX, BX, ...).`,
    );
  if ((R16 as string[]).includes(up)) return { t: "r16", n: up as Reg16 };
  if ((SREG as string[]).includes(up)) return { t: "sreg", n: up as Reg16 };
  if (R8.includes(up)) return { t: "r8", n: up };
  let size: Size | null = null;
  const sm = /^(byte|word)(?:\s+|(?=\[))(.*)$/i.exec(text);
  if (sm) {
    size = sm[1]?.toLowerCase() === "byte" ? 8 : 16;
    text = (sm[2] ?? "").trim();
  }
  if (/\bptr\b/i.test(text))
    throw new AsmError(
      "syntax",
      "NASM'de PTR yazılmaz: MASM'deki WORD PTR [BX] yerine word [BX] yaz.",
    );
  if (text.startsWith("[")) {
    if (!text.endsWith("]"))
      throw new AsmError("syntax", "Köşeli parantez kapanmadı.");
    let inner = text.slice(1, -1).trim();
    let seg: Reg16 | null = null;
    const segm = /^(cs|ds|es|ss)\s*:(.*)$/i.exec(inner);
    if (segm) {
      seg = (segm[1] ?? "").toUpperCase() as Reg16;
      inner = segm[2] ?? "";
    }
    let base: "BX" | "BP" | null = null;
    let index: "SI" | "DI" | null = null;
    let disp = 0;
    for (const p of adresParcalari(inner)) {
      const neg = p.startsWith("-");
      const body = p.replace(/^[+-]/, "").trim().toUpperCase();
      if (LATER_REG.test(body))
        throw new AsmError("not8086", `${body} 8086'da yok.`);
      if (body === "BX" || body === "BP") {
        if (neg || base)
          throw new AsmError(
            "invalid",
            "8086 adresinde en çok bir taban yazmacı (BX veya BP) olabilir.",
          );
        base = body;
      } else if (body === "SI" || body === "DI") {
        if (neg || index)
          throw new AsmError(
            "invalid",
            "8086 adresinde en çok bir indis yazmacı (SI veya DI) olabilir.",
          );
        index = body;
      } else if ([...R16, ...SREG, ...R8].includes(body as Reg16)) {
        throw new AsmError(
          "invalid",
          `${body} adres içinde kullanılamaz. 8086'da adres yalnız BX, BP, SI, DI ve sabit uzaklıkla kurulur.`,
        );
      } else disp += evalExpr(p, names);
    }
    return { t: "mem", size, base, index, disp: disp & 0xffff, seg };
  }
  if (/^(cs|ds|es|ss)\s*:\s*\[/i.test(text))
    throw new AsmError(
      "syntax",
      "Bu eğitimde segment adı parantezin içine yazılır: [es:200h].",
    );
  if (/^[\w.]+\s*\[/.test(text))
    throw new AsmError(
      "syntax",
      `Bu eğitimde adresin bütünü köşeli parantez içinde yazılır: ${text.replace(/^([\w.]+)\s*\[(.*)\]$/, "[$1+$2]")}.`,
    );
  if (size !== null) return { t: "imm", v: evalExpr(text, names), size };
  const v = evalExpr(text, names);
  return { t: "imm", v, label: /^[A-Za-z_.]/.test(text) ? text : undefined };
}

/** NASM 3.02'nin etiket olarak kabul etmediği adlar; NASM ile tek tek denenerek çıkarıldı (0.9.4). */
const AYRILMIS = new Set(
  (
    "abs absolute align at bits bpl byte common cpu default dil extern far float global lock long near org dword qword incbin nosplit wrt asp osp " +
    "rel rep repe repne repnz repz required seg short sil spl static strict times to wait word " +
    "ah al ax bh bl bp bx ch cl cs cx dh di dl ds dx es si sp ss fs gs " +
    "eax ebp ebx ecx edi edx esi esp rax rbp rbx rcx rdi rdx rsi rsp"
  ).split(" "),
);

/** k1, st0, r8, tr3 gibi sayıyla biten adlar da sonraki işlemcilerin yazmaçlarıdır. */
const ayrilmis = (ad: string) =>
  AYRILMIS.has(ad) ||
  /^(?:(?:k|st|t?mm|tr)[0-7]|bnd[0-3]|[xy]mm\d+|[cd]r\d|r(?:[89]|[12]\d|3[01])|[ao](?:16|32|64))$/.test(
    ad,
  );

/** Programı satırlara ayırır, etiketleri ve veriyi yerleştirir. */
function assemble(lines: string[]): Program {
  const ins: Ins[] = [];
  const codeLabels: Record<string, number> = {};
  const dataLabels: Record<string, number> = {};
  const equ: Record<string, number> = {};
  const data: Program["data"] = [];
  const pending: {
    line: number;
    op: string;
    prefix: string | null;
    rest: string;
    scope: string;
  }[] = [];
  let off = DATA_BASE;
  // $ (buranın adresi) yalnız son yazılan satır veriyse bilinir; komutların boyu bu modelde yoktur.
  let veriArdi = true;
  const buraya = (): Record<string, number> => ({
    ...equ,
    ...dataLabels,
    ...(veriArdi ? { $: off } : {}),
  });
  // NASM yerel etiketi (.dongu) en yakın üstteki normal etikete bağlıdır: ikinci.dongu.
  let scope = "";
  // Birinci geçiş: etiketler, EQU ve veri.
  lines.forEach((raw, line) => {
    let text = stripComment(raw).trim();
    if (!text) return;
    const lm = /^([A-Za-z_.?][\w.?@$#~]*):\s*(.*)$/.exec(text);
    let label: string | null = null;
    if (lm) {
      label = lm[1] ?? null;
      text = (lm[2] ?? "").trim();
    } else {
      // NASM'de iki nokta isteğe bağlıdır: "sayi dw 5" ve "BOY equ 4".
      const dm =
        /^([A-Za-z_.?][\w.?@$#~]*)\s+(db|dw|resb|resw|equ|times)\b(.*)$/i.exec(
          text,
        );
      if (dm) {
        label = dm[1] ?? null;
        text = `${dm[2]}${dm[3]}`.trim();
      }
    }
    const word = (text.split(/\s+/)[0] ?? "").toUpperCase();
    const rest = text.slice(word.length).trim();
    try {
      if (label && ayrilmis(label.toLowerCase()))
        throw new AsmError(
          "invalid",
          /^[sd]il$/i.test(label)
            ? `${label} etiket olamaz: NASM'de 64 bitlik işlemcilerin yazmaç adıdır. ${label}_no gibi bir ad seç.`
            : `${label} etiket olamaz: NASM bu adı kendine ayırır. Başka bir ad seç.`,
        );
      if (word === "EQU") {
        if (!label)
          throw new AsmError("syntax", "EQU için bir ad gerekir: BOY equ 4");
        equ[label] = evalExpr(rest, buraya());
        return;
      }
      if (["DB", "DW", "RESB", "RESW", "TIMES"].includes(word)) {
        veriArdi = true;
        if (label) dataLabels[label] = off;
        let kind = word;
        let items = rest;
        let times = 1;
        if (word === "TIMES") {
          const tm = /^(.+?)\s+(db|dw)\s+(.*)$/i.exec(rest);
          if (!tm)
            throw new AsmError(
              "syntax",
              "TIMES bu eğitim modelinde yalnız veriyle kullanılır: times 4 db 0",
            );
          times = evalExpr(tm[1] ?? "", buraya());
          need(times >= 0, "invalid", "TIMES sayısı eksi olamaz.");
          kind = (tm[2] ?? "").toUpperCase();
          items = tm[3] ?? "";
        }
        const reserve = (bytes: number) => {
          need(
            Number.isSafeInteger(bytes) && bytes >= 0 && off + bytes <= 0x10000,
            "invalid",
            "Veri boyutu negatif olamaz ve 0200h adresinden başlayan veri segment sonunu aşamaz.",
          );
        };
        if (kind === "RESB" || kind === "RESW") {
          const size = evalExpr(items, buraya()) * (kind === "RESW" ? 2 : 1);
          reserve(size);
          off += size;
          return;
        }
        const args = splitArgs(items);
        need(args.length > 0, "syntax", "Veri değeri eksik.");
        const size = args.reduce((n, it) => {
          const str = /^'(.*)'$|^"(.*)"$/.exec(it);
          return (
            n +
            (kind === "DW"
              ? 2
              : Math.max(1, (str?.[1] ?? str?.[2] ?? "").length))
          );
        }, 0);
        reserve(size * times);
        const symbols = buraya();
        for (let k = 0; k < times; k++)
          for (const it of args) {
            const sm = /^'(.*)'$|^"(.*)"$/.exec(it);
            if (sm && kind === "DB" && (sm[1] ?? sm[2] ?? "").length > 1) {
              for (const ch of sm[1] ?? sm[2] ?? "")
                data.push({ off: off++, byte: ch.charCodeAt(0) & 0xff });
              continue;
            }
            const v = evalExpr(it, symbols);
            data.push({ off: off++, byte: v & 0xff });
            if (kind === "DW") data.push({ off: off++, byte: (v >> 8) & 0xff });
          }
        return;
      }
    } catch (e) {
      throw Object.assign(e as Error, { line });
    }
    if (label?.startsWith(".")) label = scope + label;
    else if (label) scope = label;
    if (label) codeLabels[label] = pending.length;
    if (!text) return;
    if (["CPU", "BITS", "ORG", "USE16", "SECTION", "SEGMENT"].includes(word)) {
      if (word === "CPU" && rest.toUpperCase() !== "8086")
        throw Object.assign(
          new AsmError("not8086", "Bu eğitimde CPU 8086 kullanılır."),
          { line },
        );
      if (word === "BITS" && rest !== "16")
        throw Object.assign(
          new AsmError("not8086", "8086 16 bitliktir: BITS 16."),
          { line },
        );
      return;
    }
    if (word.startsWith("%"))
      throw Object.assign(
        new AsmError(
          "unsupported",
          `${text.split(/\s+/)[0]} önişlemci satırıdır ve bu eğitim modelinde yok. Sabit için EQU kullan: BOY equ 4.`,
        ),
        { line },
      );
    veriArdi = false;
    let op = word === "RETN" ? "RET" : word;
    let prefix: string | null = null;
    let body = rest;
    if (PREFIX.has(op)) {
      prefix = op;
      op = (rest.split(/\s+/)[0] ?? "").toUpperCase();
      body = rest.slice(op.length).trim();
    }
    pending.push({ line, op, prefix, rest: body, scope });
  });
  // Eğitim modeli: kod etiketinin değeri gerçek ofset değil, komut sırasıdır (K37). Kesme
  // vektörü yazmak için gerekir (MOV word [4*n], yordam); bu değeri soran soru yoktur.
  const names = { ...codeLabels, ...equ, ...dataLabels };
  for (const p of pending) {
    try {
      if (LATER.has(p.op) || LATER_REG.test(p.op))
        throw new AsmError(
          "not8086",
          `${p.op} 8086'da yok; sonraki x86 işlemcilerinde eklendi.`,
        );
      if (LATER_HINT[p.op])
        throw new AsmError("unsupported", LATER_HINT[p.op] ?? "");
      if (!KNOWN.has(p.op))
        throw new AsmError("syntax", `Tanınmayan komut: ${p.op}`);
      if (p.prefix && !STRING.has(p.op))
        throw new AsmError(
          "invalid",
          `${p.prefix} öneki yalnız dizi komutlarıyla (MOVSB, CMPSB, ...) kullanılır.`,
        );
      if (JCC[p.op] || LOOPS.has(p.op) || p.op === "JMP" || p.op === "CALL") {
        const written = p.rest
          .replace(/^short\s+/i, "")
          .replace(/^near\s+/i, "");
        if (/^(far|word)?\s*\[|^(ax|bx|cx|dx|si|di|bp|sp)$/i.test(written))
          throw new AsmError(
            "unsupported",
            `Hedefi yazmaçtan ya da bellekten alan ${p.op} NASM'de geçerlidir, ama bu eğitim modelinde yok; etiket kullan.`,
          );
        const target = written.startsWith(".") ? p.scope + written : written;
        if (!(target in codeLabels))
          throw new AsmError(
            "syntax",
            target
              ? `Etiket bulunamadı: ${written}`
              : `${p.op} bir etiket ister.`,
          );
        ins.push({ line: p.line, op: p.op, prefix: null, args: [], target });
        continue;
      }
      const args = p.rest
        ? splitArgs(p.rest).map((a) => parseOperand(a, names))
        : [];
      // MOV [200h], word 5: boyut sabitin yanına da yazılabilir.
      const [d, k] = args;
      if (p.op === "MOV" && d?.t === "mem" && !d.size && k?.t === "imm")
        d.size = k.size ?? null;
      validate(p.op, args);
      ins.push({ line: p.line, op: p.op, prefix: p.prefix, args });
    } catch (e) {
      throw Object.assign(e as Error, { line: p.line });
    }
  }
  return { ins, codeLabels, dataLabels, data };
}

const sizeOf = (o: Op): Size | null =>
  o.t === "r16" || o.t === "sreg"
    ? 16
    : o.t === "r8"
      ? 8
      : o.t === "mem"
        ? o.size
        : null;

function need(cond: boolean, kind: SimError["kind"], msg: string) {
  if (!cond) throw new AsmError(kind, msg);
}

/** İşlenen sayısı, türü ve boyut kuralları (Intel 9800722-03, Bölüm 2.7). */
function validate(op: string, a: Op[]) {
  const n = a.length;
  const [d, s] = a;
  if (NO_OPERAND.has(op) || STRING.has(op)) {
    need(n === 0, "syntax", `${op} işlenen almaz.`);
    return;
  }
  if (op === "RET") {
    if (d?.t === "imm")
      need(
        d.v >= -32768 && d.v <= 65535,
        "invalid",
        "RET işleneni 16 bite sığmalı.",
      );
    need(
      n === 0 || (n === 1 && d?.t === "imm"),
      "syntax",
      "RET işlenensiz ya da tek sayıyla (RET 4) yazılır.",
    );
    return;
  }
  if (op === "INT") {
    need(n === 1 && d?.t === "imm", "syntax", "INT tek sayı alır: INT 1Ch.");
    need(
      (d as Extract<Op, { t: "imm" }>).v >= 0 &&
        (d as Extract<Op, { t: "imm" }>).v <= 255,
      "invalid",
      "Kesme tipi 0–255 arasında olmalı.",
    );
    return;
  }
  if (op === "IN" || op === "OUT") {
    need(
      n === 2,
      "syntax",
      op === "IN"
        ? "IN iki işlenen alır: IN AL, 60h ya da IN AL, DX."
        : "OUT iki işlenen alır: OUT 61h, AL ya da OUT DX, AL.",
    );
    const [acc, port] = op === "IN" ? [d, s] : [s, d];
    const isAcc = (o: typeof d) =>
      (o?.t === "r8" && o.n === "AL") || (o?.t === "r16" && o.n === "AX");
    need(
      !(
        isAcc(port) &&
        (acc?.t === "imm" || (acc?.t === "r16" && acc.n === "DX"))
      ),
      "invalid",
      op === "IN"
        ? "IN komutunda önce hedef (AL ya da AX), sonra port yazılır: IN AL, 60h."
        : "OUT komutunda önce port, sonra veri yazılır: OUT 61h, AL.",
    );
    need(
      (acc?.t === "r8" && acc.n === "AL") ||
        (acc?.t === "r16" && acc.n === "AX"),
      "invalid",
      `${op} yalnız AL (bayt) ya da AX (sözcük) ile çalışır.`,
    );
    need(
      (port?.t === "imm" && port.v >= 0 && port.v <= 255) ||
        (port?.t === "r16" && port.n === "DX"),
      "invalid",
      "Port numarası 0–255 arası sabit sayı ya da DX olmalı; 255'ten büyük portlar için önce DX'e yükle.",
    );
    return;
  }
  if (op === "PUSH" || op === "POP") {
    need(n === 1, "syntax", `${op} tek işlenen alır.`);
    need(
      d?.t !== "imm",
      "not8086",
      "PUSH ile sabit sayı itmek 8086'da yok (80186 ile geldi). Önce bir yazmaca yükle.",
    );
    need(
      d?.t !== "r8",
      "invalid",
      `${op} 8 bitlik yazmaçla çalışmaz; yığın 16 bitliktir.`,
    );
    need(
      !(op === "POP" && d?.t === "sreg" && d.n === "CS"),
      "invalid",
      "POP CS geçerli değildir.",
    );
    need(
      !(d?.t === "mem" && d.size === 8),
      "invalid",
      "Yığına bayt itilemez; word kullan.",
    );
    return;
  }
  if (ALU1.has(op)) {
    if (op === "IMUL" && n > 1)
      throw new AsmError(
        "not8086",
        "İki veya üç işlenenli IMUL 8086'da yok; 8086'da IMUL tek işlenenlidir.",
      );
    need(n === 1, "syntax", `${op} tek işlenen alır.`);
    need(d?.t !== "imm", "invalid", `${op} sabit sayıyla kullanılamaz.`);
    need(d?.t !== "sreg", "invalid", `${op} segment yazmacıyla kullanılamaz.`);
    need(
      sizeOf(d as Op) !== null,
      "invalid",
      "Bellek işleneninde boyut belirt: byte [..] veya word [..].",
    );
    return;
  }
  if (SHIFTS.has(op)) {
    need(
      n === 2,
      "syntax",
      `${op} iki işlenen alır: ${op} hedef, 1 ya da ${op} hedef, CL.`,
    );
    need(
      d?.t === "r16" || d?.t === "r8" || d?.t === "mem",
      "invalid",
      "Kaydırılan işlenen yazmaç ya da bellek olmalı.",
    );
    need(
      sizeOf(d as Op) !== null,
      "invalid",
      "Bellek işleneninde boyut belirt: byte [..] veya word [..].",
    );
    if (s?.t === "imm")
      need(
        s.v === 1,
        "not8086",
        "8086'da kaydırma sayısı yalnız 1 ya da CL olabilir. Sabit 1'den büyük sayı 80186 ile geldi.",
      );
    else
      need(
        s?.t === "r8" && s.n === "CL",
        "invalid",
        "Kaydırma sayısı 1 ya da CL olmalı.",
      );
    return;
  }
  need(n === 2, "syntax", `${op} iki işlenen alır: ${op} hedef, kaynak.`);
  if (!d || !s) return;
  if (op === "LEA" || op === "LDS" || op === "LES") {
    need(
      d.t === "r16",
      "invalid",
      `${op} hedefi 16 bitlik genel yazmaç olmalı.`,
    );
    need(
      s.t === "mem",
      "invalid",
      `${op} kaynağı bellek işleneni olmalı (köşeli parantez).`,
    );
    return;
  }
  need(
    d.t !== "imm",
    "invalid",
    "Sabit sayı hedef olamaz; hedef bir yazmaç ya da bellek olmalı.",
  );
  need(
    !(d.t === "mem" && s.t === "mem"),
    "invalid",
    "8086'da iki bellek işleneni aynı komutta kullanılamaz. Önce bir yazmaca al.",
  );
  if (op === "XCHG") {
    need(
      s.t !== "imm" && d.t !== "sreg" && s.t !== "sreg",
      "invalid",
      "XCHG yazmaç ya da bellekle çalışır; sabit ve segment yazmacı olmaz.",
    );
  } else if (op === "MOV") {
    if (d.t === "sreg") {
      need(
        d.n !== "CS",
        "invalid",
        "CS hedef olarak kullanılmaz: CS değişirse sonraki komut başka bir segmentten getirilir. CS, segmentler arası (uzak) atlama, çağrı ve dönüş komutlarıyla değişir.",
      );
      need(
        s.t !== "imm",
        "invalid",
        "Segment yazmacına doğrudan sayı yüklenemez. Önce AX gibi bir yazmaca yükle.",
      );
      need(
        s.t !== "sreg",
        "invalid",
        "Segment yazmacından segment yazmacına doğrudan MOV yoktur.",
      );
    }
  } else
    need(
      d.t !== "sreg" && s.t !== "sreg",
      "invalid",
      `${op} segment yazmacıyla kullanılamaz.`,
    );
  const ds = sizeOf(d);
  const ss = sizeOf(s);
  if (ds && ss)
    need(
      ds === ss,
      "invalid",
      `Boyut uyuşmuyor: ${ds} bitlik hedef, ${ss} bitlik kaynak.`,
    );
  if (!ds && !ss)
    throw new AsmError(
      "invalid",
      "İşlem boyutu belli değil. Belleğe sabit yazarken byte veya word belirt: mov word [bx], 5",
    );
  const size = ds ?? ss;
  if (s.t === "imm" && size === 8)
    need(
      s.v >= -128 && s.v <= 255,
      "invalid",
      `${s.v} sayısı 8 bite sığmaz (en çok 255).`,
    );
  if (s.t === "imm" && size === 16)
    need(
      s.v >= -32768 && s.v <= 65535,
      "invalid",
      `${s.v} sayısı 16 bite sığmaz (en çok 65535).`,
    );
}

export function emptyState(): CpuState {
  return {
    r: Object.fromEntries(
      [...R16, ...SREG].map((n) => [n, 0]),
    ) as CpuState["r"],
    f: Object.fromEntries(FLAGS.map((n) => [n, 0])) as CpuState["f"],
    mem: new Map(),
    io: { inp: new Map(), out: new Map(), reads: new Map() },
  };
}

const clone = (s: CpuState): CpuState => ({
  r: { ...s.r },
  f: { ...s.f },
  mem: new Map(s.mem),
  io: {
    inp: new Map([...s.io.inp].map(([k, v]) => [k, [...v]])),
    out: new Map([...s.io.out].map(([k, v]) => [k, [...v]])),
    reads: new Map(s.io.reads),
  },
});
const phys = (seg: number, off: number) =>
  ((seg << 4) + (off & 0xffff)) & 0xfffff;

/** Durumdan bir değer okur: yazmaç (AX, AL), bayrak (CF) veya bellek (`b:0x200`, `w:0x200`, DS içinde). */
export function read(s: CpuState, key: string): number | null {
  const k = key.toUpperCase();
  if (k in s.r) return s.r[k as Reg16];
  if (k in s.f) return s.f[k as FlagName];
  const i = R8.indexOf(k);
  if (i >= 0) {
    const v = s.r[R16[i % 4] as Reg16];
    return i < 4 ? v & 0xff : v >> 8;
  }
  const rd = /^IN:(.+)$/.exec(k);
  if (rd)
    return s.io.reads.get(parseNumber((rd[1] ?? "").toLowerCase()) ?? 0) ?? 0;
  const io = /^(O|ON):(.+?)(?:#(\d+))?$/.exec(k);
  if (io) {
    const port = parseNumber((io[2] ?? "").toLowerCase()) ?? 0;
    const list = s.io.out.get(port) ?? [];
    if (io[1] === "ON") return list.length;
    const at = io[3] === undefined ? list.length - 1 : Number(io[3]);
    return list[at] ?? null;
  }
  const m = /^([BW]):(.+)$/.exec(k);
  if (m) {
    const off = parseNumber((m[2] ?? "").toLowerCase()) ?? 0;
    const lo = s.mem.get(phys(s.r.DS, off)) ?? 0;
    if (m[1] === "B") return lo;
    return lo | ((s.mem.get(phys(s.r.DS, off + 1)) ?? 0) << 8);
  }
  throw new Error(`Bilinmeyen durum anahtarı: ${key}`);
}

function write(s: CpuState, key: string, v: number) {
  const k = key.toUpperCase();
  if (k in s.r) s.r[k as Reg16] = v & 0xffff;
  else if (k in s.f) s.f[k as FlagName] = (v ? 1 : 0) as FlagValue;
  else if (R8.includes(k)) setR8(s, k, v);
  else if (/^P:/.test(k)) {
    // p:60h = 7 → 60h portundan okunacak değer; p:60h#2 = 7 → üçüncü okuma.
    const m = /^P:(.+?)(?:#(\d+))?$/.exec(k);
    const port = parseNumber((m?.[1] ?? "").toLowerCase()) ?? 0;
    const q = s.io.inp.get(port) ?? [];
    q[m?.[2] === undefined ? 0 : Number(m[2])] = v & 0xffff;
    s.io.inp.set(port, q);
  } else {
    const m = /^([BW]):(.+)$/.exec(k);
    if (!m) throw new Error(`Bilinmeyen durum anahtarı: ${key}`);
    const off = parseNumber((m[2] ?? "").toLowerCase()) ?? 0;
    s.mem.set(phys(s.r.DS, off), v & 0xff);
    if (m[1] === "W") s.mem.set(phys(s.r.DS, off + 1), (v >> 8) & 0xff);
  }
}

function setR8(s: CpuState, name: string, v: number) {
  const i = R8.indexOf(name);
  const r = R16[i % 4] as Reg16;
  s.r[r] =
    i < 4
      ? (s.r[r] & 0xff00) | (v & 0xff)
      : (s.r[r] & 0x00ff) | ((v & 0xff) << 8);
}

const parity = (v: number) => {
  let b = v & 0xff;
  let c = 0;
  while (b) {
    c += b & 1;
    b >>= 1;
  }
  return c % 2 === 0 ? 1 : 0;
};
const msb = (size: Size) => (size === 8 ? 0x80 : 0x8000);
const mask = (size: Size) => (size === 8 ? 0xff : 0xffff);
const signed = (v: number, size: Size) =>
  v & msb(size) ? v - (mask(size) + 1) : v;

function szp(s: CpuState, res: number, size: Size) {
  s.f.ZF = (res & mask(size)) === 0 ? 1 : 0;
  s.f.SF = res & msb(size) ? 1 : 0;
  s.f.PF = parity(res) as FlagValue;
}

function addFlags(
  s: CpuState,
  a: number,
  b: number,
  c: number,
  size: Size,
  keepCF = false,
) {
  const raw = a + b + c;
  const res = raw & mask(size);
  if (!keepCF) s.f.CF = raw > mask(size) ? 1 : 0;
  s.f.AF = (a ^ b ^ res) & 0x10 ? 1 : 0;
  s.f.OF = (a ^ res) & (b ^ res) & msb(size) ? 1 : 0;
  szp(s, res, size);
  return res;
}

function subFlags(
  s: CpuState,
  a: number,
  b: number,
  c: number,
  size: Size,
  keepCF = false,
) {
  const res = (a - b - c) & mask(size);
  if (!keepCF) s.f.CF = a < b + c ? 1 : 0;
  s.f.AF = (a ^ b ^ res) & 0x10 ? 1 : 0;
  s.f.OF = (a ^ b) & (a ^ res) & msb(size) ? 1 : 0;
  szp(s, res, size);
  return res;
}

class Machine {
  s: CpuState;
  p: Program;
  /** REP tekrarları; ana döngüdeki adım sınırına eklenir (K43). */
  extra = 0;
  /** Ana döngünün saydığı komut sayısı; REP içinde toplam sınır için okunur. */
  counted = 0;
  line = 0;
  observers: RunOptions = {};
  limit: number;
  constructor(s: CpuState, p: Program, limit = STEP_LIMIT) {
    this.s = s;
    this.p = p;
    this.limit = limit;
  }

  ea(o: Extract<Op, { t: "mem" }>) {
    let off = o.disp;
    if (o.base) off += this.s.r[o.base];
    if (o.index) off += this.s.r[o.index];
    return off & 0xffff;
  }
  segOf(o: Extract<Op, { t: "mem" }>) {
    return this.s.r[o.seg ?? (o.base === "BP" ? "SS" : "DS")];
  }
  rd(addr: number, size: Size) {
    const lo = this.s.mem.get(addr) ?? 0;
    return size === 8
      ? lo
      : lo | ((this.s.mem.get((addr + 1) & 0xfffff) ?? 0) << 8);
  }
  wr(addr: number, v: number, size: Size) {
    this.observers.onWrite?.(addr, this.line);
    if (size === 16) this.observers.onWrite?.((addr + 1) & 0xfffff, this.line);
    this.s.mem.set(addr, v & 0xff);
    if (size === 16) this.s.mem.set((addr + 1) & 0xfffff, (v >> 8) & 0xff);
  }
  get(o: Op, size: Size): number {
    switch (o.t) {
      case "r16":
      case "sreg":
        return this.s.r[o.n];
      case "r8":
        return read(this.s, o.n) ?? 0;
      case "imm":
        return o.v & mask(size);
      case "mem":
        return this.rd(phys(this.segOf(o), this.ea(o)), size);
    }
  }
  set(o: Op, v: number, size: Size) {
    if (o.t === "r16" || o.t === "sreg") this.s.r[o.n] = v & 0xffff;
    else if (o.t === "r8") setR8(this.s, o.n, v);
    else if (o.t === "mem") this.wr(phys(this.segOf(o), this.ea(o)), v, size);
  }
  push(v: number) {
    this.s.r.SP = (this.s.r.SP - 2) & 0xffff;
    this.wr(phys(this.s.r.SS, this.s.r.SP), v, 16);
  }
  pop() {
    const v = this.rd(phys(this.s.r.SS, this.s.r.SP), 16);
    this.s.r.SP = (this.s.r.SP + 2) & 0xffff;
    return v;
  }
  /** Bayrak sözcüğü (Intel Şekil 2-32 bit yerleri; kullanılmayan bitler 8086'da 1 okunur). */
  pushFlags() {
    let w = 0xf002;
    for (const f of FLAGS) if (this.s.f[f]) w |= 1 << FLAG_BIT[f];
    this.push(w);
  }
  popFlags() {
    const w = this.pop();
    for (const f of FLAGS) this.s.f[f] = ((w >> FLAG_BIT[f]) & 1) as FlagValue;
  }

  /** Bir komutu yürütür; sonraki komutun sırasını döndürür (-1 = dur). */
  exec(i: number): number {
    const ins = this.p.ins[i] as Ins;
    const s = this.s;
    const [d, src] = ins.args;
    const size: Size = (d && sizeOf(d)) ?? (src && sizeOf(src)) ?? 16;
    const op = ins.op;
    if (ins.target !== undefined) {
      const to = this.p.codeLabels[ins.target] ?? i + 1;
      if (op === "JMP") return to;
      if (op === "CALL") {
        this.push(i + 1);
        return to;
      }
      if (JCC[op]) return JCC[op](s.f) ? to : i + 1;
      if (op === "JCXZ") return s.r.CX === 0 ? to : i + 1;
      s.r.CX = (s.r.CX - 1) & 0xffff;
      const go =
        s.r.CX !== 0 &&
        (op === "LOOP" ||
          ((op === "LOOPE" || op === "LOOPZ") && s.f.ZF === 1) ||
          ((op === "LOOPNE" || op === "LOOPNZ") && s.f.ZF === 0));
      return go ? to : i + 1;
    }
    switch (op) {
      case "MOV":
        this.set(d as Op, this.get(src as Op, size), size);
        break;
      case "XCHG": {
        const a = this.get(d as Op, size);
        const b = this.get(src as Op, size);
        // Adresi belirleyen yazmaç değişmeden önce belleğe yaz.
        if (src?.t === "mem") this.set(src, a, size);
        this.set(d as Op, b, size);
        if (src?.t !== "mem") this.set(src as Op, a, size);
        break;
      }
      case "LEA":
        this.set(d as Op, this.ea(src as Extract<Op, { t: "mem" }>), 16);
        break;
      case "LDS":
      case "LES": {
        const m = src as Extract<Op, { t: "mem" }>;
        const a = phys(this.segOf(m), this.ea(m));
        this.set(d as Op, this.rd(a, 16), 16);
        s.r[op === "LDS" ? "DS" : "ES"] = this.rd((a + 2) & 0xfffff, 16);
        break;
      }
      case "XLAT":
      case "XLATB":
        setR8(s, "AL", this.rd(phys(s.r.DS, s.r.BX + (s.r.AX & 0xff)), 8));
        break;
      case "PUSH":
        // Özgün 8086 PUSH SP için azaltılmış değeri yazar.
        this.push(
          d?.t === "r16" && d.n === "SP" ? s.r.SP - 2 : this.get(d as Op, 16),
        );
        break;
      case "POP":
        this.set(d as Op, this.pop(), 16);
        break;
      case "PUSHF":
        this.pushFlags();
        break;
      case "POPF":
        this.popFlags();
        break;
      case "LAHF": {
        const pos = { CF: 0, PF: 2, AF: 4, ZF: 6, SF: 7 } as const;
        let b = 0x02;
        for (const [f, p] of Object.entries(pos))
          if (s.f[f as FlagName]) b |= 1 << p;
        setR8(s, "AH", b);
        break;
      }
      case "SAHF": {
        const ah = s.r.AX >> 8;
        s.f.CF = (ah & 1) as FlagValue;
        s.f.PF = ((ah >> 2) & 1) as FlagValue;
        s.f.AF = ((ah >> 4) & 1) as FlagValue;
        s.f.ZF = ((ah >> 6) & 1) as FlagValue;
        s.f.SF = ((ah >> 7) & 1) as FlagValue;
        break;
      }
      case "ADD":
      case "ADC":
        this.set(
          d as Op,
          addFlags(
            s,
            this.get(d as Op, size),
            this.get(src as Op, size),
            op === "ADC" ? (s.f.CF ?? 0) : 0,
            size,
          ),
          size,
        );
        break;
      case "SUB":
      case "SBB":
      case "CMP": {
        const r = subFlags(
          s,
          this.get(d as Op, size),
          this.get(src as Op, size),
          op === "SBB" ? (s.f.CF ?? 0) : 0,
          size,
        );
        if (op !== "CMP") this.set(d as Op, r, size);
        break;
      }
      case "AND":
      case "OR":
      case "XOR":
      case "TEST": {
        const a = this.get(d as Op, size);
        const b = this.get(src as Op, size);
        const r = op === "OR" ? a | b : op === "XOR" ? a ^ b : a & b;
        s.f.CF = 0;
        s.f.OF = 0;
        s.f.AF = null;
        szp(s, r, size);
        if (op !== "TEST") this.set(d as Op, r, size);
        break;
      }
      case "NOT":
        this.set(d as Op, ~this.get(d as Op, size), size);
        break;
      case "INC":
        this.set(
          d as Op,
          addFlags(s, this.get(d as Op, size), 1, 0, size, true),
          size,
        );
        break;
      case "DEC":
        this.set(
          d as Op,
          subFlags(s, this.get(d as Op, size), 1, 0, size, true),
          size,
        );
        break;
      case "NEG":
        this.set(
          d as Op,
          subFlags(s, 0, this.get(d as Op, size), 0, size),
          size,
        );
        break;
      case "MUL":
      case "IMUL":
        this.mul(op === "IMUL", this.get(d as Op, size), size);
        break;
      case "DIV":
      case "IDIV":
        this.div(op === "IDIV", this.get(d as Op, size), size);
        break;
      case "CBW":
        setR8(s, "AH", s.r.AX & 0x80 ? 0xff : 0);
        break;
      case "CWD":
        s.r.DX = s.r.AX & 0x8000 ? 0xffff : 0;
        break;
      case "CLC":
      case "STC":
        s.f.CF = op === "STC" ? 1 : 0;
        break;
      case "CMC":
        s.f.CF = s.f.CF ? 0 : 1;
        break;
      case "CLD":
      case "STD":
        s.f.DF = op === "STD" ? 1 : 0;
        break;
      case "CLI":
      case "STI":
        s.f.IF = op === "STI" ? 1 : 0;
        break;
      case "NOP":
        break;
      case "DAA":
      case "DAS": {
        // Intel işlem tanımı: önce düşük dörtlü (±6), sonra yüksek dörtlü (±60h).
        // Son CF = (eski AL > 99h) ya da eski CF. Geçerli paketli BCD girişlerinde 8086 ile aynı.
        const add = op === "DAA";
        const al0 = s.r.AX & 0xff;
        const cf0 = s.f.CF ?? 0;
        let al = al0;
        if ((al0 & 0x0f) > 9 || s.f.AF) {
          al = (add ? al + 6 : al - 6) & 0xff;
          s.f.AF = 1;
        } else s.f.AF = 0;
        const high = al0 > 0x99 || cf0 === 1;
        if (high) al = (add ? al + 0x60 : al - 0x60) & 0xff;
        s.f.CF = high ? 1 : 0;
        setR8(s, "AL", al);
        szp(s, al, 8);
        s.f.OF = null;
        break;
      }
      case "AAA":
      case "AAS": {
        const add = op === "AAA";
        if ((s.r.AX & 0x0f) > 9 || s.f.AF) {
          const al = (s.r.AX + (add ? 6 : -6)) & 0xff;
          const ah = ((s.r.AX >> 8) + (add ? 1 : -1)) & 0xff;
          s.r.AX = (ah << 8) | (al & 0x0f);
          s.f.AF = s.f.CF = 1;
        } else {
          s.r.AX &= 0xff0f;
          s.f.AF = s.f.CF = 0;
        }
        s.f.OF = s.f.PF = s.f.SF = s.f.ZF = null;
        break;
      }
      case "AAM":
      case "AAD": {
        const al = s.r.AX & 0xff;
        const ah = s.r.AX >> 8;
        const r =
          op === "AAM"
            ? (Math.floor(al / 10) << 8) | (al % 10)
            : (ah * 10 + al) & 0xff;
        s.r.AX = r;
        szp(s, r & 0xff, 8);
        s.f.OF = s.f.AF = s.f.CF = null;
        break;
      }
      case "IN": {
        const port = src?.t === "imm" ? src.v : s.r.DX;
        this.observers.onPort?.("IN", port, d?.t === "r8" ? 8 : 16);
        const q = s.io.inp.get(port);
        if (!q?.length)
          throw new AsmError(
            "runtime",
            `Sanal port ${hex4(port)} için okunacak değer verilmedi. Bu eğitim modelinde portlar gerçek donanıma bağlı değildir; değerler sorunun başlangıç verisidir.`,
          );
        const v = q.length > 1 ? (q.shift() as number) : (q[0] as number);
        s.io.reads.set(port, (s.io.reads.get(port) ?? 0) + 1);
        if (d?.t === "r8") setR8(s, "AL", v);
        else s.r.AX = v & 0xffff;
        break;
      }
      case "OUT": {
        const port = d?.t === "imm" ? d.v : s.r.DX;
        const v = src?.t === "r8" ? s.r.AX & 0xff : s.r.AX;
        this.observers.onPort?.("OUT", port, src?.t === "r8" ? 8 : 16);
        const values = s.io.out.get(port) ?? [];
        values.push(v);
        s.io.out.set(port, values);
        break;
      }
      case "INT":
      case "INTO": {
        if (op === "INTO" && !s.f.OF) break;
        const type = op === "INTO" ? 4 : (d as Extract<Op, { t: "imm" }>).v;
        const off = this.rd(type * 4, 16);
        if (!this.s.mem.has(type * 4) && !this.s.mem.has(type * 4 + 1))
          throw new AsmError(
            "runtime",
            `Kesme tipi ${type} için kesme işaretçi tablosunda (${hex4(type * 4)}) yordam adresi yok. Bu eğitim modelinde DOS veya BIOS hizmeti bulunmaz; yordamı kendin tanımlayıp tabloya yazmalısın.`,
          );
        const seg = this.rd(type * 4 + 2, 16);
        if (seg !== s.r.CS)
          throw new AsmError(
            "runtime",
            `Kesme tipi ${type} girdisindeki CS sözcüğü ${hex4(seg)}, kodun kesimi ise ${hex4(s.r.CS)}. İşlemci yordamı ${hex4(seg)}:${hex4(off)} adresinde arar; bu eğitim modelinde bütün kod tek kesimde olduğu için orada yordam yoktur.`,
          );
        this.pushFlags();
        s.f.IF = 0;
        s.f.TF = 0;
        this.push(s.r.CS);
        this.push(i + 1);
        return off;
      }
      case "IRET": {
        const to = this.pop();
        s.r.CS = this.pop();
        this.popFlags();
        return to;
      }
      case "HLT":
        return -1;
      case "RET": {
        if (s.r.SP === START_SP) return -1;
        const to = this.pop();
        if (d?.t === "imm") s.r.SP = (s.r.SP + d.v) & 0xffff;
        this.observers.onReturn?.(to, s.r.SP);
        return to;
      }
      default:
        if (SHIFTS.has(op))
          this.shift(op, d as Op, src?.t === "imm" ? 1 : s.r.CX & 0xff, size);
        else if (STRING.has(op)) this.string(op, ins.prefix);
    }
    return i + 1;
  }

  mul(sign: boolean, v: number, size: Size) {
    const s = this.s;
    const a = size === 8 ? s.r.AX & 0xff : s.r.AX;
    const res = sign ? signed(a, size) * signed(v, size) : a * v;
    const lo = res & mask(size);
    const hi = Math.floor(res / (mask(size) + 1)) & mask(size);
    if (size === 8) s.r.AX = (hi << 8) | lo;
    else {
      s.r.AX = lo;
      s.r.DX = hi;
    }
    const sig = sign ? hi !== (lo & msb(size) ? mask(size) : 0) : hi !== 0;
    s.f.CF = sig ? 1 : 0;
    s.f.OF = s.f.CF;
    s.f.SF = s.f.ZF = s.f.AF = s.f.PF = null;
  }

  div(sign: boolean, v: number, size: Size) {
    const s = this.s;
    if (v === 0)
      throw new AsmError(
        "runtime",
        "Bölme hatası: bölen sıfır. 8086 burada tip 0 kesmesi oluşturur.",
      );
    let q: number;
    let r: number;
    if (size === 8) {
      const a = sign ? signed(s.r.AX, 16) : s.r.AX;
      const b = sign ? signed(v, 8) : v;
      q = Math.trunc(a / b);
      r = a - q * b;
    } else {
      const raw = s.r.DX * 0x10000 + s.r.AX;
      const a = sign && s.r.DX & 0x8000 ? raw - 0x100000000 : raw;
      const b = sign ? signed(v, 16) : v;
      q = Math.trunc(a / b);
      r = a - q * b;
    }
    const max = sign ? (size === 8 ? 127 : 32767) : mask(size);
    const min = sign ? -max : 0;
    if (q > max || q < min)
      throw new AsmError(
        "runtime",
        "Bölme hatası: bölüm hedefe sığmıyor. 8086 burada tip 0 kesmesi oluşturur.",
      );
    if (size === 8) s.r.AX = ((r & 0xff) << 8) | (q & 0xff);
    else {
      s.r.AX = q & 0xffff;
      s.r.DX = r & 0xffff;
    }
    for (const f of ["CF", "OF", "SF", "ZF", "AF", "PF"] as FlagName[])
      s.f[f] = null;
  }

  shift(op: string, d: Op, count: number, size: Size) {
    if (count === 0) return;
    const s = this.s;
    let v = this.get(d, size);
    const orig = v;
    const top = msb(size);
    for (let k = 0; k < count; k++) {
      const cf = s.f.CF ?? 0;
      switch (op) {
        case "SHL":
        case "SAL":
          s.f.CF = v & top ? 1 : 0;
          v = (v << 1) & mask(size);
          break;
        case "SHR":
          s.f.CF = (v & 1) as FlagValue;
          v >>= 1;
          break;
        case "SAR":
          s.f.CF = (v & 1) as FlagValue;
          v = (v >> 1) | (v & top);
          break;
        case "ROL":
          s.f.CF = v & top ? 1 : 0;
          v = ((v << 1) | (s.f.CF ?? 0)) & mask(size);
          break;
        case "ROR":
          s.f.CF = (v & 1) as FlagValue;
          v = (v >> 1) | ((s.f.CF ?? 0) ? top : 0);
          break;
        case "RCL":
          s.f.CF = v & top ? 1 : 0;
          v = ((v << 1) | cf) & mask(size);
          break;
        case "RCR":
          s.f.CF = (v & 1) as FlagValue;
          v = (v >> 1) | (cf ? top : 0);
          break;
      }
    }
    this.set(d, v, size);
    const hi = v & top ? 1 : 0;
    const hi2 = v & (top >> 1) ? 1 : 0;
    if (count !== 1) s.f.OF = null;
    else if (op === "SHL" || op === "SAL" || op === "ROL" || op === "RCL")
      s.f.OF = (hi ^ (s.f.CF ?? 0)) as FlagValue;
    else if (op === "SHR") s.f.OF = orig & top ? 1 : 0;
    else if (op === "SAR") s.f.OF = 0;
    else s.f.OF = (hi ^ hi2) as FlagValue;
    if (op[0] === "S") {
      szp(s, v, size);
      s.f.AF = null;
    }
  }

  string(op: string, prefix: string | null) {
    const s = this.s;
    const size: Size = op.endsWith("B") ? 8 : 16;
    const step = (s.f.DF ? -1 : 1) * (size / 8);
    const once = () => {
      const src = phys(s.r.DS, s.r.SI);
      const dst = phys(s.r.ES, s.r.DI);
      const base = op.slice(0, 4);
      if (base === "MOVS") this.wr(dst, this.rd(src, size), size);
      if (base === "LODS")
        this.set(
          { t: size === 8 ? "r8" : "r16", n: size === 8 ? "AL" : "AX" } as Op,
          this.rd(src, size),
          size,
        );
      if (base === "STOS")
        this.wr(
          dst,
          this.get(
            { t: size === 8 ? "r8" : "r16", n: size === 8 ? "AL" : "AX" } as Op,
            size,
          ),
          size,
        );
      if (base === "CMPS")
        subFlags(s, this.rd(src, size), this.rd(dst, size), 0, size);
      if (base === "SCAS")
        subFlags(
          s,
          size === 8 ? s.r.AX & 0xff : s.r.AX,
          this.rd(dst, size),
          0,
          size,
        );
      if (base === "MOVS" || base === "LODS" || base === "CMPS")
        s.r.SI = (s.r.SI + step) & 0xffff;
      if (base !== "LODS") s.r.DI = (s.r.DI + step) & 0xffff;
    };
    if (!prefix) return once();
    const compare = op.startsWith("CMPS") || op.startsWith("SCAS");
    let guard = 0;
    while (s.r.CX !== 0) {
      once();
      s.r.CX = (s.r.CX - 1) & 0xffff;
      this.extra++;
      if (++guard > this.limit || this.counted + this.extra > this.limit)
        throw new AsmError(
          "runtime",
          "Tekrar sınırı aşıldı: REP çok fazla yinelendi. CX değeri beklenenden büyük olabilir.",
        );
      if (compare && (prefix === "REPNE" || prefix === "REPNZ") && s.f.ZF === 1)
        break;
      if (compare && prefix !== "REPNE" && prefix !== "REPNZ" && s.f.ZF === 0)
        break;
    }
  }
}

const START_SP = 0xfffe;

/** Başlangıç durumunu kurar. */
export function makeState(init: Init = {}): CpuState {
  const s = emptyState();
  s.r.SP = START_SP;
  for (const [k, v] of Object.entries(init))
    if (v !== undefined && !/^[BW]:/i.test(k)) write(s, k, v);
  for (const [k, v] of Object.entries(init))
    if (v !== undefined && /^[BW]:/i.test(k)) write(s, k, v);
  return s;
}

/** Programı başlangıç durumundan sona kadar değerlendirir. Hata olursa o ana kadarki durum döner. */
export function run(
  lines: string[],
  init: Init = {},
  opts: RunOptions = {},
): RunResult {
  const limit = opts.stepLimit ?? STEP_LIMIT;
  const keepTrace = opts.trace ?? true;
  let p: Program;
  try {
    p = assemble(lines);
  } catch (e) {
    const err = e as AsmError & { line?: number };
    return {
      state: makeState(init),
      trace: [],
      error: {
        kind: err.kind ?? "syntax",
        line: err.line ?? 0,
        message: err.message,
      },
      labels: {},
    };
  }
  const s = makeState(init);
  for (const d of p.data)
    if (!init[`b:${d.off}`]) s.mem.set(phys(s.r.DS, d.off), d.byte);
  const m = new Machine(s, p, limit);
  m.observers = opts;
  for (const d of p.data) opts.onWrite?.(phys(s.r.DS, d.off), lines.length);
  const trace: TraceStep[] = [];
  let i = 0;
  let steps = 0;
  try {
    while (i >= 0 && i < p.ins.length) {
      if (++steps + m.extra > limit)
        throw Object.assign(
          new AsmError(
            "runtime",
            "Program bitmedi: adım sınırı aşıldı. Sonsuz döngü olabilir.",
          ),
          {
            line: p.ins[i]?.line ?? 0,
          },
        );
      const line = (p.ins[i] as Ins).line;
      m.counted = steps;
      m.line = line;
      try {
        i = m.exec(i);
      } catch (e) {
        throw Object.assign(e as Error, { line });
      }
      if (keepTrace) trace.push({ line, state: clone(s) });
      if (s.f.TF === 1)
        throw Object.assign(
          new AsmError(
            "unsupported",
            "TF = 1: işlemci her komuttan sonra tip 1 (tek adım) kesmesi oluşturur. Bu denetleyici tek adım kesmesini çalıştırmaz; TF'nin etkisi derste anlatılır.",
          ),
          { line },
        );
    }
  } catch (e) {
    const err = e as AsmError & { line?: number };
    return {
      state: s,
      trace,
      error: {
        kind: err.kind ?? "runtime",
        line: err.line ?? 0,
        message: err.message,
      },
      labels: p.dataLabels,
      steps: steps + m.extra,
    };
  }
  return {
    state: s,
    trace,
    error: null,
    labels: p.dataLabels,
    steps: steps + m.extra,
  };
}

/** Programdaki ilk hatayı (sözdizimi, 8086 uyumu) döndürür; çalıştırmaz. */
export function check(lines: string[]): SimError | null {
  try {
    assemble(lines);
    return null;
  } catch (e) {
    const err = e as AsmError & { line?: number };
    return {
      kind: err.kind ?? "syntax",
      line: err.line ?? 0,
      message: err.message,
    };
  }
}

/** Satırdaki komut adı (önek atlanır). */
export function mnemonic(line: string): string {
  const w = stripComment(line)
    .trim()
    .replace(/^[A-Za-z_.][\w.]*:\s*/, "")
    .split(/\s+/);
  const a = (w[0] ?? "").toUpperCase();
  const b = (w[1] ?? "").toUpperCase();
  // NASM'de veri etiketi iki noktasız da yazılır: "sayi dw 5" satırının komutu DW'dir.
  if (/^(DB|DW|RESB|RESW|EQU|TIMES)$/.test(b) && !KNOWN.has(a)) return b;
  return PREFIX.has(a) ? b : a;
}

/** NASM'in kabul ettiği onaltılık yazım: harfle başlıyorsa başa 0 eklenir (0FFh). */
const nasmHex = (digits: string) =>
  `${/^[A-F]/.test(digits) ? "0" : ""}${digits}h`;
export const hex4 = (n: number) =>
  nasmHex((n & 0xffff).toString(16).toUpperCase().padStart(4, "0"));
export const hex2 = (n: number) =>
  nasmHex((n & 0xff).toString(16).toUpperCase().padStart(2, "0"));
export const bin = (n: number, bits: 8 | 16) =>
  (n & (bits === 8 ? 0xff : 0xffff))
    .toString(2)
    .padStart(bits, "0")
    .replace(/(\d{4})(?=\d)/g, "$1 ");
export const toSigned = (v: number, bits: 8 | 16) => signed(v, bits);
