/** T-SQL ders dosyalarının ortak yardımcıları: kaynaklar, kısa yazım ve alıştırma aileleri. */
import { choice } from "../cpp/common.ts";
import {
  type Family,
  type LessonContent,
  pick,
  pickDistinct,
  type Source,
} from "../types.ts";
import {
  type Deger,
  hucre,
  type Islec,
  type Kosul,
  kosulMetni,
  kosulSonucu,
  mantikAdi,
  type Sorgu,
  sabit,
  sorguAdimlari,
  sorguMetni,
  sorguSonucu,
  type Tablo,
} from "./tablo.ts";
import { Calisan, Kitap, Ogrenci, Urun } from "./veri.ts";

export { choice };

export const ms = (yol: string, baslik: string, bolum: string): Source => ({
  title: `Microsoft Learn: ${baslik}`,
  where: bolum,
  url: `https://learn.microsoft.com/en-us/sql/${yol}`,
});

// Koşullar için kısa yazım
export const kk = (s: string, op: Islec, d: Deger): Kosul => ({
  t: "karsi",
  s,
  op,
  d,
});
export const ve = (a: Kosul, b: Kosul): Kosul => ({ t: "ve", a, b });
export const veya = (a: Kosul, b: Kosul): Kosul => ({ t: "veya", a, b });
export const bos = (s: string, degil = false): Kosul => ({
  t: "bos",
  s,
  degil,
});

type R = () => number;

/** Sütun adı ve anahtarı ile bir satırın tanıtıcı değeri (çözüm metinlerinde). */
const tanit = (t: Tablo, i: number) => {
  const n = t.sutunlar.findIndex((s) => /^Ad/.test(s.ad));
  return `${i + 1}. satır (${t.satirlar[i]?.[Math.max(0, n)]})`;
};

export const satirCozumu = (q: Sorgu): string[] =>
  q.kosul
    ? q.tablo.satirlar.map((s, i) => {
        const r = kosulSonucu(q.tablo, q.kosul as Kosul, s);
        return `${tanit(q.tablo, i)}: ${r.adimlar.join("; ")}. ${r.sonuc === true ? "Döner." : "Dönmez."}`;
      })
    : [
        `WHERE olmadığı için ${q.tablo.satirlar.length} satırın hepsi ele alınır.`,
      ];

/** Üreteci, sonuç bazı satırları içerip bazılarını dışarıda bırakana kadar dener. */
function ayiran(r: R, uret: (r: R) => Sorgu): Sorgu {
  let q = uret(r);
  for (let i = 0; i < 40; i++) {
    const n = sorguSonucu({ ...q, farkli: false, ust: undefined }).kaynak
      .length;
    if (n > 0 && n < q.tablo.satirlar.length) return q;
    q = uret(r);
  }
  return q;
}

/** "Hangi satırlar döner?" */
export const satirSor = (
  ad: string,
  ipucu: string,
  uret: (r: R) => Sorgu,
): Family => ({
  name: ad,
  make: (r) => {
    const q = ayiran(r, uret);
    const unknown = q.tablo.satirlar.flatMap((s, i) =>
      q.kosul && kosulSonucu(q.tablo, q.kosul, s).sonuc === null ? [i] : [],
    );
    return {
      kind: "rows",
      title: ad,
      prompt: "Bu sorgu hangi satırları döndürür? Tabloda işaretle.",
      code: sorguMetni(q),
      tablo: q.tablo,
      answer: [...sorguSonucu(q).kaynak].sort((a, b) => a - b),
      unknown,
      hints: [
        ipucu,
        "Koşulu her satır için tek tek yaz; yalnız “doğru” olan satır döner.",
      ],
      solution: satirCozumu(q),
    };
  },
});

/** "Kaç satır döner?" DISTINCT ve TOP içeren sorgularda da kullanılır. */
export const adetSor = (
  ad: string,
  ipucu: string,
  uret: (r: R) => Sorgu,
  tuzak?: (q: Sorgu) => { n: number; ileti: string } | null,
): Family => ({
  name: ad,
  make: (r) => {
    const q = uret(r);
    const n = sorguSonucu(q).satirlar.length;
    const t = tuzak?.(q);
    return {
      kind: "predict",
      title: ad,
      prompt: "Bu sorgunun sonucunda kaç satır olur?",
      code: sorguMetni(q),
      tablo: q.tablo,
      fields: [{ key: "satir", label: "Sonuçtaki satır sayısı", answer: n }],
      traps:
        t && t.n !== n ? [{ values: { satir: t.n }, message: t.ileti }] : [],
      hints: [ipucu],
      solution: [
        ...(q.kosul ? satirCozumu(q) : []),
        ...sorguAdimlari(q)
          .filter((a) => a.asama !== "WHERE" || a.not.startsWith("Süzme"))
          .map((a) => `${a.asama}: ${a.not}`),
      ],
    };
  },
});

/** "Sonucun ilk satırı hangisidir?" Sıralama ve TOP için. */
export const ilkSatirSor = (
  ad: string,
  ipucu: string,
  uret: (r: R) => Sorgu,
  sira: "ilk" | "son" = "ilk",
): Family => ({
  name: ad,
  make: (r) => {
    const q = uret(r);
    const s = sorguSonucu(q);
    const yaz = (x: Deger[]) =>
      x.map((d, i) => hucre(d, s.sutunlar[i]?.tur ?? "")).join(" | ");
    const hepsi = s.satirlar.map(yaz);
    const cevap = (sira === "ilk" ? hepsi[0] : hepsi.at(-1)) as string;
    const diger = [...new Set(hepsi)].filter((x) => x !== cevap);
    const yanlis: Record<string, string> = {};
    for (const x of [diger.at(sira === "ilk" ? -1 : 0), ...diger])
      if (x && Object.keys(yanlis).length < 3)
        yanlis[x] =
          x === diger.at(sira === "ilk" ? -1 : 0)
            ? "Sıralama yönünü ters okudun."
            : "Bu satır sonuçta var, ama sorulan yerde değil.";
    return {
      kind: "choice",
      title: ad,
      prompt: `Sonucun ${sira} satırı hangisidir?`,
      code: sorguMetni(q),
      tablo: q.tablo,
      questions: [
        choice(r, `${sira === "ilk" ? "İlk" : "Son"} satır`, cevap, yanlis),
      ],
      hints: [ipucu],
      solution: [
        `Sonuç sırayla: ${hepsi.join("; ")}.`,
        `${sira === "ilk" ? "İlk" : "Son"} satır: ${cevap}.`,
      ],
    };
  },
});

/** Seçmeli soru: her tohumda verilen sorulardan biri gelir. */
export interface Secmeli {
  soru: string;
  dogru: string;
  /** Yanlış seçenek ve neden yanlış olduğu. */
  yanlis: Record<string, string>;
  neden: string;
  tablo?: Tablo;
  sorgu?: Sorgu;
  kod?: string[];
}
export const secSor = (
  ad: string,
  ipucu: string,
  sorular: Secmeli[],
): Family => ({
  name: ad,
  make: (r, first) => {
    const s = first ? (sorular[0] as Secmeli) : pick(r, sorular);
    return {
      kind: "choice",
      title: ad,
      prompt: s.soru,
      code: s.sorgu ? sorguMetni(s.sorgu) : (s.kod ?? []),
      tablo: s.tablo ?? s.sorgu?.tablo,
      questions: [choice(r, "Cevabın", s.dogru, s.yanlis)],
      hints: [ipucu],
      solution: [`Doğru cevap: ${s.dogru}`, s.neden],
    };
  },
});

/** Metin sabitinin kabul edilen yazımları; Türkçe harf varsa N öneki zorunludur. */
export const metinYazimlari = (m: string): string[] =>
  // biome-ignore lint/suspicious/noControlCharactersInRegex: yalnız ASCII metin aranıyor
  /^[\x00-\x7f]*$/.test(m) ? [`N'${m}'`, `'${m}'`] : [`N'${m}'`];

export interface Bosluk {
  soru: string;
  tablo: Tablo;
  /** Boşluklu sorgu (`___`). */
  kod: string[];
  kabul: string[][];
  neden: string;
  tuzak?: { blank: number; values: string[]; message: string }[];
}
export const boslukSor = (
  ad: string,
  ipucu: string,
  uret: (r: R) => Bosluk,
): Family => ({
  name: ad,
  make: (r) => {
    const b = uret(r);
    return {
      kind: "fill",
      sql: true,
      title: ad,
      prompt: b.soru,
      code: b.kod,
      tablo: b.tablo,
      accept: b.kabul,
      answer: b.kabul.map((k) => k[0] as string),
      traps: b.tuzak ?? [],
      hints: [ipucu],
      solution: [
        `Örnek cevap: ${b.kabul.map((k) => k[0]).join(" ve ")}`,
        b.neden,
      ],
    };
  },
});

/** Sonuçların karşılaştırılacak metni; sıra yalnız sorguda ORDER BY varsa önemlidir. */
const sonucKimligi = (q: Sorgu): string => {
  const s = sorguSonucu(q);
  const satir = s.satirlar.map((x) => JSON.stringify(x));
  return JSON.stringify([
    s.sutunlar.map((x) => x.ad),
    q.sirala?.length ? satir : satir.sort(),
  ]);
};
export const tekSatir = (q: Sorgu) => sorguMetni(q).join(" ");

/** "Bu sonucu hangi sorgu verir?" Sonucu doğru sorguyla aynı olan çeldirici elenir. */
export const sonucaSorgu = (
  ad: string,
  ipucu: string,
  uret: (r: R) => { dogru: Sorgu; yanlis: [Sorgu, string][] },
): Family => ({
  name: ad,
  make: (r) => {
    let s = uret(r);
    let yanlis: Record<string, string> = {};
    for (let i = 0; i < 60; i++) {
      const hedef = sonucKimligi(s.dogru);
      yanlis = Object.fromEntries(
        s.yanlis
          .filter(([q]) => sonucKimligi(q) !== hedef)
          .map(([q, neden]) => [tekSatir(q), neden]),
      );
      if (
        Object.keys(yanlis).length > 1 &&
        sorguSonucu(s.dogru).satirlar.length
      )
        break;
      s = uret(r);
    }
    return {
      kind: "choice",
      title: ad,
      prompt: "Aşağıdaki sonucu hangi sorgu verir?",
      code: [],
      tablo: s.dogru.tablo,
      sonuc: sorguSonucu(s.dogru),
      questions: [choice(r, "Sorgu", tekSatir(s.dogru), yanlis)],
      hints: [ipucu],
      solution: [
        `Doğru sorgu: ${tekSatir(s.dogru)}`,
        ...sorguAdimlari(s.dogru)
          .filter((a) => a.asama !== "WHERE" || a.not.startsWith("Süzme"))
          .map((a) => `${a.asama}: ${a.not}`),
      ],
    };
  },
});

/** İki sorgunun döndürdüğü satırları karşılaştırır. */
export const ikiSorgu = (
  ad: string,
  ipucu: string,
  uret: (r: R) => { a: Sorgu; b: Sorgu; neden: string },
): Family => ({
  name: ad,
  make: (r) => {
    const { a, b, neden } = uret(r);
    const ka = [...sorguSonucu(a).kaynak].sort((x, y) => x - y);
    const kb = [...sorguSonucu(b).kaynak].sort((x, y) => x - y);
    const fazlaA = ka.filter((i) => !kb.includes(i));
    const fazlaB = kb.filter((i) => !ka.includes(i));
    const SEC = {
      ayni: "İki sorgu aynı satırları döndürür.",
      a: "A, B’nin bütün satırlarını ve en az bir satır daha döndürür.",
      b: "B, A’nın bütün satırlarını ve en az bir satır daha döndürür.",
      fark: "Her sorguda, diğerinde olmayan en az bir satır vardır.",
    };
    const dogru =
      fazlaA.length && fazlaB.length
        ? "fark"
        : fazlaA.length
          ? "a"
          : fazlaB.length
            ? "b"
            : "ayni";
    const adlar = (l: number[]) =>
      l.map((i) => tanit(a.tablo, i)).join(", ") || "yok";
    return {
      kind: "choice",
      title: ad,
      prompt: "İki sorgunun döndürdüğü satırlar için hangisi doğrudur?",
      code: ["-- A", ...sorguMetni(a), "-- B", ...sorguMetni(b)],
      tablo: a.tablo,
      questions: [
        choice(
          r,
          "Karşılaştırma",
          SEC[dogru],
          Object.fromEntries(
            Object.values(SEC)
              .filter((x) => x !== SEC[dogru])
              .map((x) => [
                x,
                "Her satırı iki koşulda ayrı ayrı dene ve iki listeyi yan yana yaz.",
              ]),
          ),
        ),
      ],
      hints: [ipucu],
      solution: [
        `A sorgusunun satırları: ${adlar(ka)}.`,
        `B sorgusunun satırları: ${adlar(kb)}.`,
        neden,
      ],
    };
  },
});

/** Birkaç durumu aynı sınıflara ayırtır: [durum, sınıf, neden]. */
export const siniflaSor = (
  ad: string,
  soru: string,
  ipucu: string,
  uret: (r: R) => {
    durumlar: [string, string, string][];
    siniflar: string[];
    tablo?: Tablo;
    kod?: string[];
    soru?: string;
  },
  adet = 3,
): Family => ({
  name: ad,
  make: (r) => {
    const u = uret(r);
    const secilen = pickDistinct(r, u.durumlar, adet);
    return {
      kind: "choice",
      title: ad,
      prompt: u.soru ?? soru,
      code: u.kod ?? [],
      tablo: u.tablo,
      questions: secilen.map(([durum, sinif, neden], i) => ({
        id: `d${i}`,
        label: durum,
        options: u.siniflar,
        answer: sinif,
        why: Object.fromEntries(
          u.siniflar.filter((x) => x !== sinif).map((x) => [x, neden]),
        ),
      })),
      hints: [ipucu],
      solution: secilen.map(([d, s, n]) => `${d} → ${s}. ${n}`),
    };
  },
});

/** Koşulu satırlar için "doğru / yanlış / bilinmiyor" olarak değerlendirtir. */
export const satirMantigi = (
  ad: string,
  ipucu: string,
  uret: (r: R) => { tablo: Tablo; kosul: Kosul },
): Family =>
  siniflaSor(ad, "WHERE koşulunun her satırdaki sonucunu seç.", ipucu, (r) => {
    const { tablo, kosul } = uret(r);
    return {
      tablo,
      kod: [`WHERE ${kosulMetni(tablo, kosul)}`],
      siniflar: ["doğru", "yanlış", "bilinmiyor"],
      durumlar: tablo.satirlar.map((s, i) => {
        const k = kosulSonucu(tablo, kosul, s);
        return [
          tanit(tablo, i),
          mantikAdi(k.sonuc),
          `${k.adimlar.join("; ")}. ${k.sonuc === true ? "Satır döner." : "Satır dönmez."}`,
        ];
      }),
    };
  });

/** Tek karşılaştırmalı koşul üretir; sayı ve tarih sütunlarından seçer. */
export function rastgeleKarsi(
  r: R,
  islecler: Islec[] = [">", "<", ">=", "<=", "=", "<>"],
): { tablo: Tablo; kosul: Kosul & { t: "karsi" } } {
  const [tablo, s] = pick(r, [
    [Urun, "Fiyat"],
    [Urun, "Stok"],
    [Ogrenci, "Sinif"],
    [Ogrenci, "BolumId"],
    [Kitap, "Yil"],
    [Kitap, "Sayfa"],
    [Calisan, "Maas"],
    [Calisan, "IseGiris"],
  ] as [Tablo, string][]);
  const n = tablo.sutunlar.findIndex((x) => x.ad === s);
  const d = pick(r, tablo.satirlar)[n] as Deger;
  return {
    tablo,
    kosul: { t: "karsi", s, op: pick(r, islecler), d },
  };
}

/** Tablonun kimlik ve ad sütunları; sonuç tablosu kısa kalsın diye. */
export const adSutunlari = (t: Tablo): string[] =>
  t === Ogrenci
    ? ["OgrenciNo", "Ad"]
    : [t.sutunlar.some((s) => s.ad === "AdSoyad") ? "AdSoyad" : "Ad"];

export { sabit };

export const dersler = (l: LessonContent[]) =>
  Object.fromEntries(l.map((x) => [x.id, x]));
