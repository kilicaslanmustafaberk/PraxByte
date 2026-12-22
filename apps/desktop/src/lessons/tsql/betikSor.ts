/** Çok tablolu sorgu ve komutlar için alıştırma aileleri (0.8.1). Cevaplar sorgu tanımından hesaplanır. */
import { type Denetim, type Family, pick, shuffle } from "../types.ts";
import { type Betik, type Genis, genis } from "./genis.ts";
import { choice } from "./ortak.ts";
import type { Deger, Kosul, SonucTablosu, Tablo } from "./tablo.ts";

type R = () => number;
export type Is = Genis | Betik;
const betik = (x: Is): Betik => ("sql" in x ? x : genis(x));

/** Sorgunun okuduğu gerçek tablolar; WITH ile adlandırılanlar tablo değildir. */
export function tablolari(x: Is, ek: Tablo[] = []): Tablo[] {
  const out = new Map<string, Tablo>();
  const kosulda = (k?: Kosul) => {
    if (!k) return;
    if (k.t === "ham") for (const t of k.tablolar ?? []) out.set(t.ad, t);
    if (k.t === "ve" || k.t === "veya") kosulda(k.b);
    if (k.t === "ve" || k.t === "veya" || k.t === "degil") kosulda(k.a);
  };
  const gez = (q: Genis) => {
    const sanal = new Set((q.ile ?? []).map((c) => c.ad));
    for (const c of q.ile ?? []) gez(c.sorgu);
    for (const t of [q.kaynak.tablo, ...(q.birlesim ?? []).map((b) => b.tablo)])
      if (!sanal.has(t.ad)) out.set(t.ad, t);
    kosulda(q.kosul);
  };
  if (!("sql" in x)) gez(x);
  for (const t of ek) out.set(t.ad, t);
  return [...out.values()];
}

const sonucu = (x: Is) => betik(x).sonuc as SonucTablosu;
const siraliMi = (b: Betik) => /ORDER BY [^()]*;$/.test(b.sql.join(" "));
const kimlik = (x: Is) => {
  const b = betik(x);
  const s = b.sonuc as SonucTablosu;
  const r = s.satirlar.map((y) => JSON.stringify(y));
  return JSON.stringify([
    s.sutunlar.map((y) => y.ad),
    siraliMi(b) ? r : r.sort(),
  ]);
};
export const metni = (x: Is) =>
  betik(x)
    .sql.map((s) => s.trim())
    .join(" ");

/** Çözüm için adımların özeti: satır satır inceleme notları atlanır. */
const ozetle = (b: Betik) =>
  b.adimlar
    .filter(
      (a) => !/^(WHERE|HAVING)$/.test(a.asama) || a.not.startsWith("Süzme"),
    )
    .map((a) => `${a.asama}: ${a.not}`);

/** "Bu sonucu hangi sorgu verir?" */
export const bSonuc = (
  ad: string,
  ipucu: string,
  uret: (r: R) => { dogru: Is; yanlis: [Is, string][]; tablolar?: Tablo[] },
): Family => ({
  name: ad,
  make: (r) => {
    let s = uret(r);
    let yanlis: Record<string, string> = {};
    for (let i = 0; i < 40; i++) {
      const h = kimlik(s.dogru);
      yanlis = Object.fromEntries(
        s.yanlis
          .filter(([q]) => kimlik(q) !== h)
          .map(([q, n]) => [metni(q), n]),
      );
      if (Object.keys(yanlis).length > 1 && sonucu(s.dogru).satirlar.length)
        break;
      s = uret(r);
    }
    return {
      kind: "choice",
      title: ad,
      prompt: "Aşağıdaki sonucu hangi sorgu verir?",
      code: [],
      tablolar: tablolari(s.dogru, s.tablolar),
      sonuc: sonucu(s.dogru),
      questions: [choice(r, "Sorgu", metni(s.dogru), yanlis)],
      hints: [ipucu],
      solution: [`Doğru sorgu: ${metni(s.dogru)}`, ...ozetle(betik(s.dogru))],
    };
  },
});

/** "Kaç satır döner?" */
export const bAdet = (
  ad: string,
  ipucu: string,
  uret: (r: R) => { q: Is; tuzak?: [number, string][]; tablolar?: Tablo[] },
): Family => ({
  name: ad,
  make: (r) => {
    const { q, tuzak = [], tablolar } = uret(r);
    const n = sonucu(q).satirlar.length;
    return {
      kind: "predict",
      title: ad,
      prompt: "Bu sorgunun sonucunda kaç satır olur?",
      code: betik(q).sql,
      tablolar: tablolari(q, tablolar),
      fields: [{ key: "satir", label: "Sonuçtaki satır sayısı", answer: n }],
      traps: tuzak
        .filter(([x]) => x !== n)
        .map(([x, message]) => ({ values: { satir: x }, message })),
      hints: [ipucu],
      solution: ozetle(betik(q)),
    };
  },
});

/** Sonuçtaki sayısal hücreleri sordurur: [satır, sütun]. */
export const bHucre = (
  ad: string,
  ipucu: string,
  uret: (r: R) => {
    q: Is;
    yer?: [number, number][];
    tuzak?: [number, string][];
    tablolar?: Tablo[];
    soru?: string;
  },
): Family => ({
  name: ad,
  make: (r) => {
    const { q, yer = [[0, 0]], tuzak = [], tablolar, soru } = uret(r);
    const s = sonucu(q);
    const fields = yer.map(([i, j]) => ({
      key: `h${i}_${j}`,
      label:
        s.satirlar.length > 1
          ? `${i + 1}. satırda ${s.sutunlar[j]?.ad}`
          : (s.sutunlar[j]?.ad ?? ""),
      answer: s.satirlar[i]?.[j] as number,
      format: "real" as const,
    }));
    const ilk = fields[0] as (typeof fields)[0];
    return {
      kind: "predict",
      title: ad,
      prompt:
        soru ??
        "Sorgunun sonucundaki değeri hesapla. Sondaki sıfırları yazmak zorunda değilsin.",
      code: betik(q).sql,
      tablolar: tablolari(q, tablolar),
      fields,
      traps: tuzak
        .filter(([x]) => x !== ilk.answer)
        .map(([x, message]) => ({ values: { [ilk.key]: x }, message })),
      hints: [ipucu],
      solution: [
        ...ozetle(betik(q)),
        `Cevap: ${fields.map((f) => `${f.label} = ${f.answer}`).join(", ")}.`,
      ],
      ...(betik(q).yalnizSunucu ? { denetim: { yalnizSunucu: true } } : {}),
    };
  },
});

const AYNI = {
  ayni: "İki sorgunun sonucu aynıdır.",
  a: "A, B’nin bütün satırlarını ve en az bir satır daha verir.",
  b: "B, A’nın bütün satırlarını ve en az bir satır daha verir.",
  fark: "Her sonuçta, diğerinde olmayan en az bir satır vardır.",
};
/** İki sorgunun sonuç satırlarını (yinelemeler sayılarak) karşılaştırır. */
export const bIki = (
  ad: string,
  ipucu: string,
  uret: (r: R) => { a: Is; b: Is; neden: string; tablolar?: Tablo[] },
): Family => ({
  name: ad,
  make: (r) => {
    const { a, b, neden, tablolar } = uret(r);
    const eksilt = (x: Deger[][], y: Deger[][]) => {
      const k = y.map((s) => JSON.stringify(s));
      return x.filter((s) => {
        const i = k.indexOf(JSON.stringify(s));
        if (i >= 0) k.splice(i, 1);
        return i < 0;
      });
    };
    const sa = sonucu(a);
    const sb = sonucu(b);
    const fa = eksilt(sa.satirlar, sb.satirlar).length;
    const fb = eksilt(sb.satirlar, sa.satirlar).length;
    const d = AYNI[fa && fb ? "fark" : fa ? "a" : fb ? "b" : "ayni"];
    return {
      kind: "choice",
      title: ad,
      prompt:
        "İki sorgunun sonuçları için hangisi doğrudur? Satır sırası önemli değil.",
      code: ["-- A", ...betik(a).sql, "-- B", ...betik(b).sql],
      tablolar: [
        ...new Map(
          [...tablolari(a, tablolar), ...tablolari(b)].map((t) => [t.ad, t]),
        ).values(),
      ],
      questions: [
        choice(
          r,
          "Karşılaştırma",
          d,
          Object.fromEntries(
            Object.values(AYNI)
              .filter((x) => x !== d)
              .map((x) => [
                x,
                "İki sonucu ayrı ayrı yaz ve satır satır karşılaştır.",
              ]),
          ),
        ),
      ],
      hints: [ipucu],
      solution: [
        `A ${sa.satirlar.length} satır, B ${sb.satirlar.length} satır verir.`,
        `Yalnız A’da ${fa}, yalnız B’de ${fb} satır var.`,
        neden,
      ],
    };
  },
});

/**
 * Eksik sorguyu tamamlama. Boşluk, tanımdan üretilen metnin bir parçasıdır; bu yüzden doğru cevap
 * her zaman gösterilen sorgunun kendisidir.
 */
export const bBosluk = (
  ad: string,
  ipucu: string,
  uret: (r: R) => {
    q: Is;
    /** Metinden çıkarılacak parça ve kabul edilen başka yazımları. */
    bosluk: [string, ...string[]][];
    istek: string;
    neden: string;
    tuzak?: [number, string[], string][];
    tablolar?: Tablo[];
  },
): Family => ({
  name: ad,
  make: (r) => {
    let u = uret(r);
    let b = betik(u.q);
    // Boş sonuç, tamamlama sorusunda yanıltıcıdır.
    for (let i = 0; i < 40 && b.sonuc && !b.sonuc.satirlar.length; i++) {
      u = uret(r);
      b = betik(u.q);
    }
    let metin = b.sql.join("\n");
    for (const [p] of u.bosluk) {
      if (!metin.includes(p)) throw new Error(`Boşluk metinde yok: ${p}`);
      metin = metin.replace(p, () => "___");
    }
    return {
      kind: "fill",
      sql: true,
      title: ad,
      prompt: `${u.istek} Eksik yeri tamamla.`,
      code: metin.split("\n"),
      tablolar: tablolari(u.q, u.tablolar),
      accept: u.bosluk.map((x) => [...x]),
      answer: u.bosluk.map((x) => x[0]),
      traps: (u.tuzak ?? []).map(([blank, values, message]) => ({
        blank,
        values,
        message,
      })),
      hints: [ipucu],
      solution: [
        `Örnek cevap: ${u.bosluk.map((x) => x[0]).join(" ve ")}`,
        u.neden,
      ],
      ...(b.degisen || b.yalnizSunucu
        ? {
            denetim: {
              yalnizSunucu: b.yalnizSunucu,
              ...(b.degisen
                ? { tablolar: { [b.degisen.ad]: b.degisen.satirlar } }
                : {}),
            },
          }
        : {}),
    };
  },
});

/** Tabloda satır işaretletir (ör. "hangi satırlar silinir?"). */
export const bSatirlar = (
  ad: string,
  ipucu: string,
  uret: (r: R) => {
    soru: string;
    kod: string[];
    tablo: Tablo;
    cevap: number[];
    neden: string[];
    /** Sorgudaki anahtar; bağımsız denetim için. */
    pk?: string;
    degisen?: Tablo;
  },
): Family => ({
  name: ad,
  make: (r) => {
    let u = uret(r);
    for (
      let i = 0;
      i < 40 && (!u.cevap.length || u.cevap.length === u.tablo.satirlar.length);
      i++
    )
      u = uret(r);
    return {
      kind: "rows",
      title: ad,
      prompt: u.soru,
      code: u.kod,
      tablo: u.tablo,
      answer: u.cevap,
      unknown: [],
      hints: [ipucu],
      solution: u.neden,
      ...(u.degisen
        ? { denetim: { tablolar: { [u.degisen.ad]: u.degisen.satirlar } } }
        : u.pk
          ? { denetim: { satirPk: u.pk } }
          : {}),
    };
  },
});

/** Elle yazılmış komutlar üzerine seçmeli soru; veriyi tohum değiştirir. */
export const bSec = (
  ad: string,
  ipucu: string,
  uret: (r: R) => {
    soru: string;
    dogru: string;
    yanlis: Record<string, string>;
    neden: string;
    kod?: string[];
    tablolar?: Tablo[];
    denetim?: Denetim;
  },
): Family => ({
  name: ad,
  make: (r) => {
    const u = uret(r);
    return {
      kind: "choice",
      title: ad,
      prompt: u.soru,
      code: u.kod ?? [],
      tablolar: u.tablolar ?? (u.kod ? [] : undefined),
      questions: [choice(r, "Cevabın", u.dogru, u.yanlis)],
      hints: [ipucu],
      solution: [`Doğru cevap: ${u.dogru}`, u.neden],
      ...(u.denetim ? { denetim: u.denetim } : {}),
    };
  },
});

/** Karışık verilen adımların sırasını sordurur: her adım için sıra numarası seçilir. */
export const bSirala = (
  ad: string,
  soru: string,
  ipucu: string,
  uret: (r: R) => string[],
): Family => ({
  name: ad,
  make: (r) => {
    const dogru = uret(r);
    const no = dogru.map((_, i) => `${i + 1}`);
    return {
      kind: "choice",
      title: ad,
      prompt: soru,
      code: [],
      questions: shuffle(r, dogru).map((d) => {
        const i = dogru.indexOf(d);
        return {
          id: `s${i}`,
          label: d,
          options: no,
          answer: `${i + 1}`,
          why: Object.fromEntries(
            no
              .filter((x) => x !== `${i + 1}`)
              .map((x) => [x, `“${d}” adımının önünde ne tamamlanmış olmalı?`]),
          ),
        };
      }),
      hints: [ipucu],
      solution: dogru.map((d, i) => `${i + 1}. ${d}`),
    };
  },
});

/** Hazır soru havuzundan seçmeli soru; tohum 0 ilk soruyu verir. */
export const bHavuz = (
  ad: string,
  ipucu: string,
  sorular: {
    soru: string;
    dogru: string;
    yanlis: Record<string, string>;
    neden: string;
    kod?: string[];
    tablolar?: Tablo[];
    denetim?: Denetim;
  }[],
): Family => {
  const f = bSec(ad, ipucu, (r) => pick(r, sorular));
  const ilk = bSec(ad, ipucu, () => sorular[0] as (typeof sorular)[0]);
  return {
    name: ad,
    make: (r, first) => (first ? ilk : f).make(r, first),
  };
};

/** Betiğin PRINT iletilerini yazdırır (metin birebir karşılaştırılır). */
export const bIleti = (
  ad: string,
  ipucu: string,
  uret: (r: R) => {
    b: Betik;
    tablolar?: Tablo[];
    tuzak?: [string[], string][];
  },
): Family => ({
  name: ad,
  make: (r) => {
    let u = uret(r);
    // Betiği durduran hatanın iletisi PRINT çıktısı değildir.
    const cikti = () =>
      (u.b.iletiler ?? []).filter((x) => !/^Hata \d+:/.test(x));
    for (let i = 0; i < 40 && !cikti().length; i++) u = uret(r);
    const beklenen = cikti();
    return {
      kind: "output",
      title: ad,
      prompt:
        "PRINT hangi satırları yazar? İletileri sırayla, her birini ayrı satıra yaz.",
      code: u.b.sql,
      tablolar: u.tablolar ?? [],
      expected: beklenen,
      traps: (u.tuzak ?? [])
        .filter(([x]) => x.join("\n") !== beklenen.join("\n"))
        .map(([output, message]) => ({ output, message })),
      hints: [ipucu],
      solution: u.b.adimlar.map((a) => `${a.asama}: ${a.not}`),
      denetim: { iletiler: beklenen, yalnizSunucu: u.b.yalnizSunucu },
    };
  },
});
