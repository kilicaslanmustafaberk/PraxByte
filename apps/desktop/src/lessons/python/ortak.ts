/**
 * Python derslerinin ortak yapı taşları (0.9.6). Ders ve soru biçimi JavaScript dersleriyle aynıdır. Örneklerin
 * adımları gerçek Python ile kaydedilir (tools/egitim/python-dogrula.mjs → iz.json); ders sayfası Python yüklemeden
 * kaydı gösterir. Bütün sorular da aynı araçla gerçek Python'da sınanır.
 */
import { dersKurucu, type JsDersi, kod } from "../javascript/ortak.ts";
import type { LessonContent, Section, Source } from "../types.ts";

export {
  BILGI,
  dersler,
  int,
  kod,
  mdn,
  pick,
  tablo,
} from "../javascript/ortak.ts";

type BolumEki = Partial<Pick<Section, "table" | "input">> & {
  /** Beklenen hata; son satırdır, örneğin “NameError: name 'x' is not defined”. */
  hata?: string;
  not?: string;
};
/** Bir anlatım bölümü. Kodu olan her bölüm adım adım izlenebilir. */
export function bolum(
  heading: string,
  paragraf: string | string[],
  kodu?: string,
  cikti?: string,
  { table, input, hata, not }: BolumEki = {},
): Section {
  return {
    heading,
    paragraphs: [paragraf].flat(),
    ...(kodu !== undefined
      ? {
          code: kod(kodu),
          py: { iz: "", ...(hata ? { hata } : {}), ...(not ? { not } : {}) },
        }
      : {}),
    ...(cikti ? { output: kod(cikti) } : {}),
    ...(table ? { table } : {}),
    ...(input ? { input } : {}),
  };
}

const kur = dersKurucu({
  id: "python",
  soru: "py",
  ters: false,
  girdiMetni: (g) =>
    `Kullanıcı ${g.length > 1 ? "sırayla " : ""}${g.join(", ")} yazıyor. Program ekrana ne yazar? Kullanıcının yazdıkları çıktıya dahil değildir.`,
  ciktiMetni: "Program ekrana ne yazar?",
});
export function ders(kimlik: string, d: JsDersi): LessonContent {
  const c = kur(kimlik, d);
  let n = 0;
  for (const s of [...c.intro, ...c.details])
    if (s.py) s.py.iz = `${kimlik}/${++n}`;
  return c;
}

const SURUM = "3.13";
/** Python'un resmî Türkçe olmayan başvuru belgesi; sürüm sabittir. */
export const belge = (yol: string, baslik: string): Source => ({
  title: `Python belgeleri: ${baslik}`,
  where: yol,
  url: `https://docs.python.org/${SURUM}/${yol}`,
});
export const egitmen = (yol: string, baslik: string) =>
  belge(`tutorial/${yol}`, baslik);
export const kitaplik = (yol: string, baslik: string) =>
  belge(`library/${yol}`, baslik);
