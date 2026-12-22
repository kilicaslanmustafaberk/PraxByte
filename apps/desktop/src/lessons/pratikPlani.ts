/**
 * Karışık pratik (0.8.7B): seçime göre soru havuzu, dengeli sıralama ve oturum sonucu.
 * Süre, puan ve seri yoktur (K35, K36). Sorular derslerdeki üreteçlerden gelir.
 */
import type { LessonMeta } from "./catalog.ts";
import { type Dizin, type SoruTuru, ZORLUKLAR, type Zorluk } from "./dizin.ts";
import { guncelSoru, type SoruGecmisi } from "./durum.ts";

export type Kaynak = "tum" | "calisilan" | "yanlis";

export interface PratikSecimi {
  dil: string;
  /** Boşsa bütün konular. */
  moduller: string[];
  /** Boşsa karışık. */
  zorluk: Zorluk | "";
  /** Boşsa bütün türler. */
  turler: SoruTuru[];
  /** 0: serbest; öğrenci bitirene kadar sürer. */
  adet: number;
  kaynak: Kaynak;
}

export interface PratikSorusu {
  ders: string;
  soru: string;
  surum: number;
  seed: number;
  /** Sorunun içerik özeti; ders içeriği değişmişse soru yeniden gösterilmez. */
  ozet?: string;
}

/** Bir oturumdaki en çok soru; serbest pratik de burada biter. */
export const EN_COK_SORU = 1000;

export interface Aday {
  ders: string;
  modul: string;
  soru: string;
  surum: number;
  zorluk: Zorluk;
  aile: number;
  aileSayisi: number;
  /** Yanlışlardan geliyorsa sorunun kendisi. */
  seed?: number;
}

const uygun = (s: PratikSecimi, m: LessonMeta) =>
  m.course.id === s.dil &&
  (!s.moduller.length || s.moduller.includes(m.module.code));

/** Seçime uyan adaylar. Yanlışlar aynı değerlerle, diğerleri yeni değerlerle sorulur. */
export function havuz(
  dizin: Dizin,
  dersler: LessonMeta[],
  secim: PratikSecimi,
  gecmis: SoruGecmisi[],
  calisilan: Set<string>,
): Aday[] {
  const out: Aday[] = [];
  const yanlislar = gecmis.filter((h) => !h.lastOk && guncelSoru(h, dizin));
  for (const m of dersler) {
    if (!uygun(secim, m)) continue;
    if (secim.kaynak === "calisilan" && !calisilan.has(m.id)) continue;
    for (const q of dizin.dersler[m.id]?.sorular ?? []) {
      if (secim.zorluk && q.zorluk !== secim.zorluk) continue;
      const n = q.turler.length;
      const aday = {
        ders: m.id,
        modul: m.module.code,
        soru: q.id,
        surum: q.surum,
        zorluk: q.zorluk,
        aileSayisi: n,
      };
      const turUygun = (aile: number) =>
        !secim.turler.length ||
        secim.turler.includes(q.turler[aile] as SoruTuru);
      if (secim.kaynak === "yanlis") {
        for (const h of yanlislar)
          if (
            h.lessonId === m.id &&
            h.exerciseId === q.id &&
            turUygun(h.seed % n)
          )
            out.push({ ...aday, aile: h.seed % n, seed: h.seed });
      } else
        for (let aile = 0; aile < n; aile++)
          if (turUygun(aile)) out.push({ ...aday, aile });
    }
  }
  return out;
}

const soruAnahtari = (x: { ders: string; soru: string }) =>
  `${x.ders}|${x.soru}`;

/**
 * Sıradaki soru: en az sorulan konu, sonra en az sorulan zorluk, alıştırma ve kurgu ailesi.
 * Aynı alıştırma, başka seçenek varken art arda gelmez. Yanlış sorular oturumda bir kez sorulur;
 * hepsi bitince null döner.
 */
export function siradaki(
  adaylar: Aday[],
  sorulan: PratikSorusu[],
  r: () => number,
): PratikSorusu | null {
  const say = new Map<string, number>();
  const art = (k: string) => say.set(k, (say.get(k) ?? 0) + 1);
  const modul = new Map(adaylar.map((a) => [a.ders, a.modul]));
  const bilgi = new Map(adaylar.map((a) => [soruAnahtari(a), a]));
  for (const s of sorulan) {
    const a = bilgi.get(soruAnahtari(s));
    art(`m:${modul.get(s.ders)}`);
    art(`s:${soruAnahtari(s)}`);
    if (a) {
      art(`z:${a.zorluk}`);
      art(`a:${soruAnahtari(s)}|${s.seed % a.aileSayisi}`);
    }
  }
  const kullanilan = new Set(
    sorulan.map((s) => `${soruAnahtari(s)}|${s.seed}`),
  );
  let kalan = adaylar.filter(
    (a) =>
      a.seed === undefined || !kullanilan.has(`${soruAnahtari(a)}|${a.seed}`),
  );
  const son = sorulan.at(-1);
  if (son) {
    const baska = kalan.filter((a) => soruAnahtari(a) !== soruAnahtari(son));
    if (baska.length) kalan = baska;
  }
  let secilen: Aday | null = null;
  let enIyi: number[] = [];
  for (const a of kalan) {
    const puan = [
      say.get(`m:${a.modul}`) ?? 0,
      say.get(`z:${a.zorluk}`) ?? 0,
      say.get(`s:${soruAnahtari(a)}`) ?? 0,
      say.get(`a:${soruAnahtari(a)}|${a.aile}`) ?? 0,
      r(),
    ];
    const i = puan.findIndex((p, k) => p !== enIyi[k]);
    if (!secilen || (i >= 0 && (puan[i] ?? 0) < (enIyi[i] ?? 0))) {
      secilen = a;
      enIyi = puan;
    }
  }
  if (!secilen) return null;
  const { ders, soru, surum, aile, aileSayisi } = secilen;
  if (secilen.seed !== undefined)
    return { ders, soru, surum, seed: secilen.seed };
  // Tohum 0 dersin sabit örneğidir; pratikte her zaman yeni değer üretilir.
  const kat = 1 + Math.floor(r() * (Math.floor(4294967295 / aileSayisi) - 2));
  return { ders, soru, surum, seed: aile + aileSayisi * kat };
}

/** İlk yanıtın sonucu; `duzeldi` aynı soruda sonradan verilen doğru yanıttır. */
export interface PratikYaniti {
  ilk: "dogru" | "yanlis" | "cozumle";
  duzeldi: boolean;
}

export interface PratikOturumu {
  secim: PratikSecimi;
  /** Yanlışları yeniden çözerken sorular hazırdır. */
  liste?: PratikSorusu[];
  sorular: PratikSorusu[];
  yanitlar: (PratikYaniti | null)[];
  bitti: boolean;
}

export function yanitIsle(
  onceki: PratikYaniti | null,
  ok: boolean,
  yardimli: boolean,
): PratikYaniti {
  if (!onceki)
    return {
      ilk: ok ? (yardimli ? "cozumle" : "dogru") : "yanlis",
      duzeldi: false,
    };
  return {
    ...onceki,
    duzeldi: onceki.duzeldi || (ok && onceki.ilk === "yanlis"),
  };
}

export interface Dokum {
  dogru: number;
  yanlis: number;
  cozumle: number;
  bos: number;
  duzelen: number;
  toplam: number;
}

const bosDokum = (): Dokum => ({
  dogru: 0,
  yanlis: 0,
  cozumle: 0,
  bos: 0,
  duzelen: 0,
  toplam: 0,
});

/** Oturum sonucu: toplam, konu bazında döküm ve tekrar önerilen konular. */
export function oturumSonucu(o: PratikOturumu, dersler: LessonMeta[]) {
  const toplam = bosDokum();
  const konular = new Map<
    string,
    Dokum & { baslik: string; dersler: Set<string> }
  >();
  o.sorular.forEach((s, i) => {
    const m = dersler.find((x) => x.id === s.ders);
    const kod = m?.module.code ?? "";
    const k = konular.get(kod) ?? {
      ...bosDokum(),
      baslik: m ? `${kod} · ${m.module.title}` : kod,
      dersler: new Set<string>(),
    };
    konular.set(kod, k);
    const y = o.yanitlar[i];
    for (const d of [toplam, k]) {
      d.toplam++;
      d[y ? y.ilk : "bos"]++;
      if (y?.duzeldi) d.duzelen++;
    }
    if (y?.ilk !== "dogru") k.dersler.add(s.ders);
  });
  const liste = [...konular.values()];
  return {
    toplam,
    konular: liste,
    /** Doğru olmayan sorusu bulunan konular; oranı en düşük olan önce. */
    oneri: liste
      .filter((k) => k.dogru < k.toplam)
      .sort((a, b) => a.dogru / a.toplam - b.dogru / b.toplam),
    yanlislar: o.sorular.filter((_, i) => {
      const y = o.yanitlar[i];
      return y && y.ilk !== "dogru";
    }),
  };
}

/** Yanıtlanmamış, içeriği değişmiş son soruyu çıkarır; yerine yenisi hazırlanır. */
export function sonSoruyuCikar(o: PratikOturumu): PratikOturumu {
  const i = o.sorular.length - 1;
  return {
    ...o,
    sorular: o.sorular.slice(0, i),
    yanitlar: o.yanitlar.slice(0, i),
    ...(o.liste ? { liste: o.liste.filter((_, k) => k !== i) } : {}),
  };
}

const KEY_ZORLUK = new Set<string>(["", ...ZORLUKLAR]);

/** Oturum deposundan okunan kayıt beklenen biçimde mi? Değilse yok sayılır. */
export function gecerliOturum(v: unknown): v is PratikOturumu {
  const o = v as PratikOturumu | null;
  return (
    !!o &&
    typeof o === "object" &&
    Array.isArray(o.sorular) &&
    Array.isArray(o.yanitlar) &&
    o.sorular.length > 0 &&
    o.sorular.length === o.yanitlar.length &&
    typeof o.secim?.dil === "string" &&
    Array.isArray(o.secim.moduller) &&
    Array.isArray(o.secim.turler) &&
    KEY_ZORLUK.has(o.secim.zorluk) &&
    o.sorular.every(
      (s) => typeof s.ders === "string" && Number.isInteger(s.seed),
    )
  );
}
