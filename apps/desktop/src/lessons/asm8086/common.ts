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

/** Kodu satır satır izleyip çözüm açıklaması üretir. */
export function traceText(
  code: string[],
  init: Init,
  keys: string[],
): string[] {
  const res = run(code, init);
  return res.trace.map((t, i) => {
    const vals = keys.map((k) => `${k} = ${read(t.state, k)}`).join(", ");
    return `${i + 1}. ${(code[t.line] ?? "").split(";")[0]?.trim()} → ${vals}`;
  });
}

export const h4 = hex4;
export const h2 = hex2;
