import type { SozlukSirasi } from "./arama.ts";

/** Listede bir seferde gösterilen terim sayısı. */
export const SAYFA = 60;

interface Gorunum {
  sorgu: string;
  dil: string;
  sira: SozlukSirasi;
  adet: number;
  acik: string | null;
  /** Kaydırma konumu. */
  y: number;
}

/** Sözlüğün görünümü; ders açılıp dönülünce korunur. `gecmis` ilişkili terimlerden geri dönmek içindir. */
export interface SozlukDurumu extends Gorunum {
  gecmis: (Gorunum & { ad: string })[];
}

export const sozlukBaslangici = (sorgu = ""): SozlukDurumu => ({
  sorgu,
  dil: "",
  sira: "tr",
  adet: SAYFA,
  acik: null,
  y: 0,
  gecmis: [],
});
