import { sabit, type Tablo } from "../lessons/tsql/tablo.ts";
import type { JsSinama } from "../projects/js/degerlendir.ts";

/**
 * Uygulamalı çalışmalar (0.9.3): derslerle bitirme projeleri arasındaki kısa, gerçek hayattan işler.
 * İpuçları sırayla, çözüm en son ve öğrencinin isteğiyle açılır. Kimlikler değişmez.
 */
export interface Uygulama {
  id: string;
  ad: string;
  sure: string;
  senaryo: string;
  hedefler: string[];
  /** Meslek görevi (0.9.5): öğrenci işi bir şirketteki talep olarak alır ve sonunda teslim notu yazar. */
  is?: IsTalebi;
  /** Kullanılan dersler. */
  dersler: [id: string, ad: string][];
  ornekler: { ad: string; giris: string; cikis: string }[];
  adimlar: { ad: string; gorev: string; ipuclari: string[] }[];
  baslangic: string[];
  hatalar: { hata: string; neden: string }[];
  /** Çözümün ayrıca karşılaması gereken uç durumlar (0.9.4). */
  sinirlar?: string[];
  /** Yalnız Python ve C: uç durum girişleri ve çıktıları; C++'ınkiler `cppSinir.ts` içindedir (0.9.7). */
  uclar?: [girdi: string, cikti: string][];
  /** Yalnız Python ve C: çözümdeki bu değişiklik denemede yakalanmalıdır; testler kullanır. */
  yanlis?: [dogru: string, yanlis: string];
  cozum: string[];
  alternatif: { ad: string; kod: string[]; fark: string };
  oz: string[];
  /** Yalnız Assembly: kod sayfada eğitim modelinde çalıştırılıp denetlenir. */
  denetim?: Denetim[];
  /** Yalnız JavaScript: kod yalıtılmış motorda bu sınamalarla denetlenir (0.9.5). */
  sinamalar?: JsSinama[];
  /** Yalnız SQL: çalışmanın kullandığı örnek tablolar (0.9.4). */
  tablolar?: Tablo[];
  /** Yalnız SQL: çözümün örnek veritabanındaki sonucu. */
  sonuc?: {
    sutunlar: string[];
    /** decimal sütunlar; SQL Server gibi iki basamakla (123.00) gösterilir. */
    ondalik: string[];
    satirlar: (string | number | null)[][];
  };
}

export interface IsTalebi {
  rol: string;
  yer: string;
  kimden: string;
  ileti: string;
  kabul: string[];
  /** Örnek teslim notu; öğrenci isterse kendi notundan sonra açar. */
  teslim: string;
}

/** Çalışmadan önce bitmiş olması gereken son ders: kullanılan derslerin öğretim sırasında en geride olanı. */
export function sonDers<T extends { id: string }>(
  u: Uygulama,
  dersler: T[],
): T | undefined {
  return dersler.filter((l) => u.dersler.some(([id]) => id === l.id)).at(-1);
}

/** Çalışmalar öğretim sırasıyla dizilir; aynı dersten sonra yapılanlar yazıldıkları sırada kalır. */
export function siraliCalismalar<T extends { id: string }>(
  l: Uygulama[],
  dersler: T[],
): Uygulama[] {
  const yer = (u: Uygulama) => {
    const d = sonDers(u, dersler);
    return d ? dersler.indexOf(d) : dersler.length;
  };
  return [...l].sort((a, b) => yer(a) - yer(b));
}

/** Bir dersin konusunu kullanan çalışmalar; en erken yapılabilenler önce gelir. */
export function dersCalismalari<T extends { id: string }>(
  l: Uygulama[],
  dersler: T[],
  ders: string,
  enCok = 3,
): { u: Uygulama; son: T }[] {
  return siraliCalismalar(l, dersler)
    .filter((u) => u.dersler.some(([id]) => id === ders))
    .flatMap((u) => {
      const son = sonDers(u, dersler);
      return son ? [{ u, son }] : [];
    })
    .slice(0, enCok);
}

export interface Denetim {
  ad: string;
  /** Koddaki veri satırının yerine başka veri koyar; program tek örneğe göre yazılmış olmasın. */
  veri?: { etiket: string; satir: string };
  /** sim8086 okuma anahtarı → beklenen değer. */
  yazmac?: Record<string, number>;
  port?: { no: number; degerler: number[] };
  /** Etiketten başlayarak bellekte beklenen baytlar (0.9.4). */
  bellek?: { etiket: string; degerler: number[] };
  /** Sanal porttan sırayla okunacak değerler (0.9.4). */
  giris?: { no: number; degerler: number[] };
}

/** SQL Server için kurulum betiği: tablolar ve satırlar. */
export const kurulum = (tablolar: Tablo[]): string[] =>
  tablolar.flatMap((t) => [
    `CREATE TABLE ${t.ad} (`,
    ...t.sutunlar.map((s, i) => {
      const ek =
        s.anahtar === "PK"
          ? " PRIMARY KEY"
          : s.hedef && tablolar.some((x) => x.ad === s.hedef?.tablo)
            ? ` REFERENCES ${s.hedef.tablo}(${s.hedef.sutun})`
            : "";
      const bos = s.anahtar === "PK" ? "" : s.bos ? " NULL" : " NOT NULL";
      return `  ${s.ad} ${s.tur}${bos}${ek}${i < t.sutunlar.length - 1 ? "," : ""}`;
    }),
    ");",
    `INSERT INTO ${t.ad} VALUES`,
    ...t.satirlar.map(
      (r, i) =>
        `  (${r.map((d, j) => sabit(d, t.sutunlar[j]?.tur ?? "")).join(", ")})${i < t.satirlar.length - 1 ? "," : ";"}`,
    ),
  ]);

/** Çok satırlı kodu satırlara böler; baştaki ve sondaki boş satır yalnız yazım içindir. */
export const kod = (s: string) => s.replace(/^\n|\n[ \t]*$/g, "").split("\n");
