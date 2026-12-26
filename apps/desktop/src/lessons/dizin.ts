import { cev } from "../dil/index.ts";
/**
 * Eğitim dizini (0.8.7). `dizin.json`, derslerden `node tools/egitim/dizin.mjs` ile üretilir; elle
 * düzenlenmez. Pratik, yanlışlar, sözlük ve arama bütün ders içeriğini belleğe almadan çalışsın
 * diye soru listesini, başlıkları ve terimleri bir arada tutar. Güncelliğini kalite aracı denetler.
 */
import type { Exercise } from "./types.ts";

export type SoruTuru = Exercise["kind"];
export type Zorluk = Exercise["level"];

export const ZORLUKLAR: Zorluk[] = ["Kolay", "Orta", "Zor"];
export const TUR_ADLARI: Record<SoruTuru, string> = {
  choice: cev("Seçmeli"),
  predict: cev("Değer hesaplama"),
  output: cev("Çıktı tahmini"),
  fill: cev("Eksik kodu tamamlama"),
  write: cev("Komut yazma"),
  rows: cev("Satır seçme"),
};

export interface DizinSorusu {
  id: string;
  surum: number;
  zorluk: Zorluk;
  /** Sıfırıncı örneğin başlığı; listelerde gösterilir. */
  baslik: string;
  /** Her kurgu ailesinin soru türü. Tohumun aile sayısına bölümünden kalan aileyi seçer. */
  turler: SoruTuru[];
}

export interface DizinTerimi {
  /** `dil|ingilizce` biçiminde değişmeyen anahtar. */
  anahtar: string;
  dil: string;
  en: string;
  tr: string;
  anlam: string;
  /** Terimi açıklayan dersler, öğretim sırasıyla. */
  dersler: string[];
}

export interface Dizin {
  dersler: Record<string, { basliklar: string[]; sorular: DizinSorusu[] }>;
  terimler: DizinTerimi[];
}

let yuklenen: Promise<Dizin> | null = null;

/** Dizin ayrı bir parçadır; ilk gerektiğinde bir kez yüklenir. */
export function dizinYukle(): Promise<Dizin> {
  yuklenen ??= import("./dizin.json").then((m) => m.default as Dizin);
  yuklenen.catch(() => {
    yuklenen = null;
  });
  return yuklenen;
}
