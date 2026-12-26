/**
 * Elektronik derslerinin ortak yapı taşları (0.9.7). Ders ve soru biçimi öteki kod derslerininkiyle aynıdır. Devreler
 * src/devre/sahneler.ts kaydından gelir; Arduino örnekleri ve soruları tools/egitim/arduino-dogrula.mjs ile gerçek
 * derleyicide, devreye bağlı çalıştırılır.
 */
import type { Sahne } from "../../devre/sahneler.ts";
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

type Deneme = NonNullable<Sahne["dene"]>;
interface Ek extends Partial<Pick<Section, "table" | "compileError">> {
  /** Hazır devrenin kimliği. */
  sahne?: string;
}
/** Anlatım bölümü; `sahne` verilirse altında canlı devre durur. */
export const bolum = (
  heading: string,
  paragraf: string | string[],
  { sahne, ...ek }: Ek = {},
): Section => ({
  heading,
  paragraphs: [paragraf].flat(),
  ...(sahne ? { devre: { sahne } } : {}),
  ...ek,
});
/** Çalışan Arduino örneği. `cikti`, seri monitörün başlangıcıdır. */
export const taslak = (
  heading: string,
  paragraf: string | string[],
  kodu: string,
  cikti: string | undefined,
  {
    sahne = "led-yak",
    sure = 1000,
    olaylar,
    bacak,
    ...ek
  }: Ek & Partial<Pick<Deneme, "sure" | "olaylar" | "bacak">> = {},
): Section => ({
  heading,
  paragraphs: [paragraf].flat(),
  code: kod(kodu),
  ...(cikti ? { output: kod(cikti) } : {}),
  devre: {
    sahne,
    arduino: {
      sure,
      ...(olaylar ? { olaylar } : {}),
      ...(bacak ? { bacak } : {}),
    },
  },
  ...ek,
});

export const ders = dersKurucu({
  id: "elektronik",
  soru: "el",
  ters: false,
  harf: true,
  girdiMetni: () => "Seri monitörde ne görünür?",
  ciktiMetni: "Seri monitörde ne görünür?",
});

/** Türkçe ondalık yazım; gereksiz sıfır bırakmaz. */
export const say = (n: number, k = 2) =>
  String(Number(n.toFixed(k))).replace(".", ",");
/** Sayısal yanıtın istenen biçimi. */
export const YALNIZ = "Yalnız sayıyı yaz.";

export const sparkfun = (yol: string, baslik: string): Source => ({
  title: `SparkFun: ${baslik}`,
  where: yol,
  url: `https://learn.sparkfun.com/tutorials/${yol}`,
});
export const dil = (yol: string, baslik: string): Source => ({
  title: `Arduino dil başvurusu: ${baslik}`,
  where: yol.split("/").at(-1) ?? yol,
  url: `https://docs.arduino.cc/language-reference/en/${yol}/`,
});
export const ornek = (yol: string, baslik: string): Source => ({
  title: `Arduino örnekleri: ${baslik}`,
  where: yol.split("/").at(-1) ?? yol,
  url: `https://docs.arduino.cc/built-in-examples/${yol}/`,
});
export const UNO: Source = {
  title: "Arduino Uno Rev3: teknik özellikler",
  where: "Tech specs",
  url: "https://docs.arduino.cc/hardware/uno-rev3/",
};
