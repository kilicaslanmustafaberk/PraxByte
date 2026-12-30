/** Assembly 8086 dersleri için ortak kaynaklar ve soru yardımcıları. */
import { hex2, hex4, type Init, read, run } from "../sim8086.ts";
import {
  type ChoiceQuestion,
  type FieldFormat,
  type PredictField,
  pick,
  type Source,
  shuffle,
} from "../types.ts";

export const MANUAL =
  "Intel, The 8086 Family User's Manual (Ekim 1979, belge no. 9800722-03)";
export const MANUAL_URL =
  "https://bitsavers.trailing-edge.com/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf";
export const NASM = "NASM - The Netwide Assembler, resmî belge (sürüm 3.02)";
export const NASM_URL = "https://www.nasm.us/doc/";

export const intel = (where: string): Source => ({
  title: MANUAL,
  where,
  url: MANUAL_URL,
});
export const nasm = (where: string): Source => ({
  title: NASM,
  where,
  url: NASM_URL,
});

export const ARITH_TABLE = intel(
  'Bölüm 2.7 "Arithmetic Instructions", Tablo 2-9, s. 2-33 (PDF s. 56): toplama, çıkarma, çarpma ve bölme komutlarının listesi.',
);
export const FLAG_RULES = intel(
  'Bölüm 2.7 "Arithmetic Instructions and Flags", s. 2-34–2-35 (PDF s. 57–58): CF, AF, SF, ZF, PF ve OF için genel kurallar; işaretli sayılar da işaretsiz toplama komutuyla toplanır.',
);
export const GENERAL = ["AX", "BX", "CX", "DX"] as const;
export const BYTES = ["AL", "AH", "BL", "BH", "CL", "CH", "DL", "DH"] as const;

/** Seçenekleri karıştırılmış bir seçmeli soru; her yanlış seçenek kendi açıklamasını taşır. */
export function mcq(
  r: () => number,
  id: string,
  label: string,
  answer: string,
  wrong: { text: string; why: string }[],
): ChoiceQuestion {
  return {
    id,
    label,
    answer,
    options: shuffle(r, [answer, ...wrong.map((w) => w.text)]),
    why: Object.fromEntries(wrong.map((w) => [w.text, w.why])),
  };
}

/** Bir banka listesinden soru seçer; tohum 0 için ilk öğe. */
export const choose = <T>(
  r: () => number,
  first: boolean,
  bank: readonly T[],
): T => (first ? (bank[0] as T) : pick(r, bank));

/** Kodun sonundaki değerleri cevap denetleyicisiyle hesaplar. */
export function finalValues(code: string[], init: Init, keys: string[]) {
  const res = run(code, init);
  if (res.error) throw new Error(`Örnek kod hatalı: ${res.error.message}`);
  return Object.fromEntries(keys.map((k) => [k, read(res.state, k) ?? 0]));
}

/** Tahmin alanları: değerler denetleyiciden gelir. */
export function fields(
  code: string[],
  init: Init,
  keys: string[],
  format: (k: string) => FieldFormat = (k) => (/F$/.test(k) ? "flag" : "dec"),
): PredictField[] {
  const v = finalValues(code, init, keys);
  return keys.map((k) => ({
    key: k,
    label: k,
    answer: v[k] ?? 0,
    format: format(k),
  }));
}

/** Bellek alanları: anahtar `b:0x200`, etiket "bayt [0200h]" (veriler DS:0200h'den başlar). */
export function memFields(
  code: string[],
  init: Init,
  keys: string[],
  format: (k: string) => FieldFormat = () => "hex",
): PredictField[] {
  return fields(code, init, keys, format).map((f) => {
    const m = /^([bw]):0x([0-9a-f]+)$/i.exec(f.key);
    if (!m) return f;
    const off = Number.parseInt(m[2] ?? "0", 16);
    return {
      ...f,
      label: `${m[1] === "b" ? "bayt" : "sözcük"} [${hex4(off)}]`,
    };
  });
}

/** Ofsetin bellek anahtarı: mk("w", 0x204) → "w:0x204". */
export const mk = (k: "b" | "w", off: number) => `${k}:0x${off.toString(16)}`;

/** Kodu satır satır izleyip çözüm açıklaması üretir. */
export function traceText(
  code: string[],
  init: Init,
  keys: string[],
): string[] {
  const res = run(code, init);
  return res.trace.map((t, i) => {
    const vals = keys
      .map((k) => `${k} = ${read(t.state, k) ?? "tanımsız"}`)
      .join(", ");
    return `${i + 1}. ${(code[t.line] ?? "").split(";")[0]?.trim()} → ${vals}`;
  });
}

export const h4 = hex4;
export const h2 = hex2;

// ---------------------------------------------------------------------------
// Türkçe ekler: sayı ve kısaltmadan sonra gelen ek okunuşa göre seçilir
// (6'yı, 0'ı, 4'ü; AX'in, SI'nın, CS'nin). Kısaltmalar harf adlarıyla okunur.
// ---------------------------------------------------------------------------

const VOWELS = "aeıioöuü";
const LETTER: Record<string, string> = {
  A: "a",
  B: "be",
  C: "ce",
  D: "de",
  E: "e",
  F: "fe",
  G: "ge",
  H: "he",
  I: "ı",
  J: "je",
  K: "ke",
  L: "le",
  M: "me",
  N: "ne",
  O: "o",
  P: "pe",
  Q: "kü",
  R: "re",
  S: "se",
  T: "te",
  U: "u",
  V: "ve",
  W: "ve",
  X: "iks",
  Y: "ye",
  Z: "ze",
};
const SPOKEN = new Set(["OR", "IN"]);
/** Okunuşu kuraldan ayrılan adlar: çeviriciler "en-esem" gibi okunur (NASM'de, MASM'e). */
const READ_AS: Record<string, string> = { NASM: "em", MASM: "em", TASM: "em" };
const ONES = [
  "",
  "bir",
  "iki",
  "üç",
  "dört",
  "beş",
  "altı",
  "yedi",
  "sekiz",
  "dokuz",
];
const TENS = [
  "",
  "on",
  "yirmi",
  "otuz",
  "kırk",
  "elli",
  "altmış",
  "yetmiş",
  "seksen",
  "doksan",
];

/** Bir tam sayının okunuşundaki son sözcük (ek bu sözcüğe göre seçilir). */
function lastNumberWord(n: number): string {
  const v = Math.abs(n);
  if (v === 0) return "sıfır";
  if (v % 10) return ONES[v % 10] as string;
  if (v % 100) return TENS[Math.floor(v / 10) % 10] as string;
  if (v % 1000) return "yüz";
  if (v % 1_000_000) return "bin";
  return "milyon";
}

function reading(word: string): string {
  const num = word.replace(/^[+−-]/, "");
  if (/^\d+$/.test(num)) return lastNumberWord(Number(num));
  // Sesli harf içeren 3+ harfli kısaltmalar sözcük gibi okunur (NASM, XOR, MOV, PUSH);
  // yazmaç adları ve sessiz kısaltmalar harf harf (AX, SI, CMP).
  if (READ_AS[word]) return READ_AS[word] as string;
  if (/^[A-Z]+$/.test(word)) {
    if ((word.length >= 3 && /[AEIOU]/.test(word)) || SPOKEN.has(word))
      return word.toLowerCase();
    return LETTER[word.at(-1) as string] ?? "e";
  }
  return word.toLocaleLowerCase("tr");
}

export type Suffix = "i" | "in" | "e" | "de" | "den" | "dir";

/** `ek(6, "i")` → "6'yı"; `ek("AX", "in")` → "AX'in"; `ek(3, "de")` → "3'te". */
export function ek(word: string | number, kind: Suffix): string {
  const w = String(word);
  const r = reading(w);
  const lastVowel = [...r].reverse().find((c) => VOWELS.includes(c)) ?? "e";
  const back = "aıou".includes(lastVowel);
  const i4 = "aı".includes(lastVowel)
    ? "ı"
    : "ei".includes(lastVowel)
      ? "i"
      : "ou".includes(lastVowel)
        ? "u"
        : "ü";
  const e2 = back ? "a" : "e";
  const end = r.at(-1) ?? "";
  const vowelEnd = VOWELS.includes(end);
  const d = "çfhkpsşt".includes(end) ? "t" : "d";
  const tail = {
    i: `${vowelEnd ? "y" : ""}${i4}`,
    in: `${vowelEnd ? "n" : ""}${i4}n`,
    e: `${vowelEnd ? "y" : ""}${e2}`,
    de: `${d}${e2}`,
    den: `${d}${e2}n`,
    dir: `${d}${i4}r`,
  }[kind];
  return `${w}'${tail}`;
}
