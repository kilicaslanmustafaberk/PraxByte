/**
 * Soru bankası (0.9.4): “Hata bul ve düzelt” ile “Sonucu tahmin et”. Sorular sabittir; doğru seçenek veride hep
 * ilk sıradadır, ekranda `karistir` ile yer değiştirir. Kodlar ve bütün seçenekler gerçek C++ derleyicisinde,
 * 8086 eğitim modelinde ve SQLite'ta yürütülerek sınanır (tests/unit/sorular.test.mjs, tools/egitim/soru-dogrula.mjs).
 */
import type { Devre } from "../devre/tip.ts";
import type { Zorluk } from "../lessons/dizin.ts";

export type SoruDili =
  | "cpp"
  | "asm8086"
  | "tsql"
  | "javascript"
  | "web"
  | "git"
  | "python"
  | "c"
  | "elektronik"
  | "donanim";
/** derleme: program hiç çalışmaz. mantik: çalışır, sonuç yanlıştır. calisma: çalışırken bozulur ya da ne yapacağı belirsizdir. */
export type HataTuru = "derleme" | "mantik" | "calisma";

interface Ortak {
  id: string;
  ders: string;
  zorluk: Zorluk;
  kod: string[];
  aciklama: string;
}
export interface HataSorusu extends Ortak {
  tur: HataTuru;
  /** Programdan istenen. */
  amac: string;
  /** Hatalı satır, 1'den başlar. */
  satir: number;
  /** Düzeltilmiş programın sonucu. */
  sonuc: string;
  /** İlki doğrudur. */
  nedenler: string[];
  /** Hatalı satırın yerine konabilecek satırlar; ilki doğrudur. */
  duzeltmeler: string[];
  /** Programa verilen girdi. */
  girdi?: string;
  /** Hatayı yalnız SQL Server bildirir; SQLite bu yazımı kabul eder. */
  yalnizSqlServer?: boolean;
}
export interface TahminSorusu extends Ortak {
  soru: string;
  /** İlki doğrudur. */
  secenekler: string[];
  /** Devre sorusu (0.9.7): kod yerine şema gösterilir, `kod` parçaların listesidir. */
  devre?: Devre;
  /** Doğru yanıtın benzetimdeki karşılığı; yalnız doğrulama aracı kullanır. */
  /** Yanlış seçeneğin hangi düşünceden çıktığı (0.9.7); seçilince gösterilir. */
  yanlisNeden?: Record<string, string>;
  olc?: [parca: string, alan: "akim" | "gerilim", deger: number];
}

type Uclu = [string, string, string];
export const satirlar = (s: string) =>
  s.replace(/^\n|\n[ \t]*$/g, "").split("\n");

export const hataKur =
  (onek: string) =>
  (
    ad: string,
    ders: string,
    zorluk: Zorluk,
    tur: HataTuru,
    amac: string,
    kod: string,
    satir: number,
    sonuc: string,
    duzeltmeler: Uclu,
    nedenler: Uclu,
    aciklama: string,
    ek: Pick<HataSorusu, "girdi" | "yalnizSqlServer"> = {},
  ): HataSorusu => ({
    id: `${onek}.hata.${ad}`,
    ders: `${onek}.${ders}`,
    zorluk,
    tur,
    amac,
    kod: satirlar(kod),
    satir,
    sonuc,
    duzeltmeler,
    nedenler,
    aciklama,
    ...ek,
  });

export const tahminKur =
  (onek: string, varsayilanSoru: string) =>
  (
    ad: string,
    ders: string,
    zorluk: Zorluk,
    kod: string,
    secenekler: [string, string, string, string],
    aciklama: string,
    soru = varsayilanSoru,
    ek: Pick<TahminSorusu, "devre" | "olc" | "yanlisNeden"> = {},
  ): TahminSorusu => ({
    id: `${onek}.tahmin.${ad}`,
    ders: `${onek}.${ders}`,
    zorluk,
    kod: satirlar(kod),
    soru,
    secenekler,
    aciklama,
    ...ek,
  });

/** Aynı anahtarla hep aynı sırayı veren karıştırma; yeniden açılan soruda seçenekler yer değiştirmez. */
export function karistir<T>(l: readonly T[], anahtar: string): T[] {
  let h = 0x811c9dc5;
  const sonraki = (c: number) => {
    h = Math.imul(h ^ c, 0x01000193) >>> 0;
    h = (h ^ (h >>> 13)) >>> 0;
    return h;
  };
  for (const c of anahtar) sonraki(c.codePointAt(0) ?? 0);
  const out = [...l];
  for (let i = out.length - 1; i > 0; i--) {
    const j = sonraki(i) % (i + 1);
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** Hatalı satırın yerine seçilen satırı koyar; girinti korunur. */
export function duzelt(h: HataSorusu, satir: string): string[] {
  return h.kod.map((s, i) =>
    i === h.satir - 1 ? (/^\s*/.exec(s)?.[0] ?? "") + satir.trim() : s,
  );
}
