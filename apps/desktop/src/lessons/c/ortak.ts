/**
 * C derslerinin ortak yapı taşları (0.9.7). Ders ve soru biçimi JavaScript ve Python dersleriyle aynıdır. Bütün
 * örnekler ve sorular gerçek C derleyicisinde (Clang, C17) sınanır: tools/egitim/c-dogrula.mjs.
 */
import { dersKurucu, kod } from "../javascript/ortak.ts";
import type { Section, Source } from "../types.ts";

export {
  BILGI,
  dersler,
  int,
  kod,
  pick,
  tablo,
} from "../javascript/ortak.ts";
export { sarmala } from "./sarmala.ts";

/** Ters bölü işaretini olduğu gibi yazar: r`printf("%d\n", x);` */
export const r = String.raw;

type BolumEki = Partial<Pick<Section, "table" | "input" | "compileError">> &
  NonNullable<Section["c"]>;
/** Bir anlatım bölümü. main yazılmayan kısa kod, çalıştırılırken tam programa çevrilir. */
export function bolum(
  heading: string,
  paragraf: string | string[],
  kodu?: string,
  cikti?: string,
  { table, input, compileError, ...c }: BolumEki = {},
): Section {
  return {
    heading,
    paragraphs: [paragraf].flat(),
    ...(kodu !== undefined ? { code: kod(kodu), c } : {}),
    ...(cikti ? { output: kod(cikti) } : {}),
    ...(table ? { table } : {}),
    ...(input ? { input } : {}),
    ...(compileError ? { compileError } : {}),
  };
}

export const ders = dersKurucu({
  id: "c",
  soru: "c",
  ters: false,
  harf: true,
  girdiMetni: (g) =>
    `Kullanıcı ${g.length > 1 ? "sırayla " : ""}${g.join(", ")} yazıyor. Program ekrana ne yazar? Kullanıcının yazdıkları çıktıya dahil değildir.`,
  ciktiMetni: "Program ekrana ne yazar?",
});

/** cppreference'ın C bölümü. */
export const basvuru = (yol: string, baslik: string): Source => ({
  title: `cppreference (C): ${baslik}`,
  where: yol,
  url: `https://en.cppreference.com/w/c/${yol}`,
});
/** SEI CERT C kodlama standardı; güvenli C dersleri için. */
export const cert = (kural: string, baslik: string): Source => ({
  title: `SEI CERT C: ${baslik}`,
  where: kural,
  url: "https://wiki.sei.cmu.edu/confluence/display/c/SEI+CERT+C+Coding+Standard",
});
