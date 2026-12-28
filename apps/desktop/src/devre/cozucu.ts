/**
 * Devre çözücü (0.9.7). Kirchhoff akım yasasını düğüm gerilimleri için çözer. Kaynakların hepsi küçük bir iç
 * dirençle yazıldığından yalnız iletkenlik matrisi gerekir. LED, diyot ve transistör parça parça doğrusaldır;
 * hangi bölgede oldukları değişmeyene kadar yeniden çözülür.
 */
import {
  COKLU_LED,
  LED_RENKLERI,
  ldrDirenci,
  MOTOR_DIRENCI,
  PARCALAR,
  ROLE_BOBINI,
  ROLE_ESIGI,
  yankiSuresi,
} from "./parcalar.ts";
import type { Bacaklar, Cozum, Devre, Parca, ParcaSonucu } from "./tip.ts";

const SIZINTI = 1e-9;
const KAPALI = 0.01;
const POT = 10_000;
const BETA = 100;
export const PIL_IC = 0.5;

/** Birbirine kabloyla bağlı uçları tek düğümde toplar. */
export function dugumler(d: Devre): Map<string, number> {
  const ust = new Map<string, string>();
  const bul = (x: string): string => {
    const y = ust.get(x) ?? x;
    if (y === x) return x;
    const k = bul(y);
    ust.set(x, k);
    return k;
  };
  const uclar = d.parcalar.flatMap((p) =>
    PARCALAR[p.tur].uclar.map((u) => `${p.id}.${u.ad}`),
  );
  for (const u of uclar) ust.set(u, u);
  const bagla = (a: string, b: string) => {
    if (ust.has(a) && ust.has(b)) ust.set(bul(a), bul(b));
  };
  for (const k of d.kablolar) bagla(k.a, k.b);
  for (const p of d.parcalar)
    if (p.tur === "arduino") {
      bagla(`${p.id}.gnd`, `${p.id}.gnd2`);
      bagla(`${p.id}.gnd`, `${p.id}.gnd3`);
    }
  const no = new Map<string, number>();
  const sonuc = new Map<string, number>();
  for (const u of uclar) {
    const k = bul(u);
    if (!no.has(k)) no.set(k, no.size);
    sonuc.set(u, no.get(k) as number);
  }
  return sonuc;
}

function gauss(g: Float64Array[], b: Float64Array): Float64Array {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let j = i + 1; j < n; j++)
      if (Math.abs(g[j]?.[i] ?? 0) > Math.abs(g[p]?.[i] ?? 0)) p = j;
    if (p !== i) {
      [g[i], g[p]] = [g[p] as Float64Array, g[i] as Float64Array];
      [b[i], b[p]] = [b[p] as number, b[i] as number];
    }
    const s = g[i] as Float64Array;
    const d = s[i] as number;
    if (!d) continue;
    for (let j = i + 1; j < n; j++) {
      const t = g[j] as Float64Array;
      const f = (t[i] as number) / d;
      if (!f) continue;
      for (let k = i; k < n; k++)
        t[k] = (t[k] as number) - f * (s[k] as number);
      b[j] = (b[j] as number) - f * (b[i] as number);
    }
  }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    const s = g[i] as Float64Array;
    let t = b[i] as number;
    for (let k = i + 1; k < n; k++) t -= (s[k] as number) * (x[k] as number);
    x[i] = s[i] ? t / (s[i] as number) : 0;
  }
  return x;
}

export interface CozumSecenegi {
  bacaklar?: Bacaklar;
  /** Bu an HIGH olan PWM bacakları; verilmezse oranı yarıdan büyük olanlar HIGH sayılır. */
  acik?: Set<number>;
  /** Kondansatörlerin yük gerilimi ve adımın saniyesi; verilmezse dolmuş (akım geçirmez) sayılır. */
  sure?: { dt: number; yuk: Record<string, number> };
}

function anlikCoz(
  d: Devre,
  dugum: Map<string, number>,
  s: CozumSecenegi,
): Cozum {
  const n = new Set(dugum.values()).size;
  const N = (p: Parca, u: string) => dugum.get(`${p.id}.${u}`) as number;
  const kaynak =
    d.parcalar.find((p) => p.tur === "arduino") ??
    d.parcalar.find((p) => p.tur === "pil");
  const ref = kaynak ? N(kaynak, kaynak.tur === "arduino" ? "gnd" : "b") : 0;
  /** Yarı iletkenlerin bölgesi: 0 kesimde, 1 iletimde, 2 doymuş transistör. */
  const bolge: Record<string, number> = {};
  let v: Float64Array = new Float64Array(n);
  const akimlar: Record<string, (v: Float64Array) => ParcaSonucu> = {};
  const komsu: [number, number][] = [];

  for (let tur = 0; tur < 60; tur++) {
    const G = Array.from({ length: n }, () => new Float64Array(n));
    const I = new Float64Array(n);
    komsu.length = 0;
    const ekle = (a: number, b: number, g: number) => {
      const ga = G[a] as Float64Array;
      const gb = G[b] as Float64Array;
      ga[a] = (ga[a] as number) + g;
      gb[b] = (gb[b] as number) + g;
      ga[b] = (ga[b] as number) - g;
      gb[a] = (gb[a] as number) - g;
      if (g > 1e-8) komsu.push([a, b]);
    };
    /** a ucu b'den e volt yüksek, iç direnci r olan kaynak. */
    const kaynakEkle = (a: number, b: number, e: number, r: number) => {
      ekle(a, b, 1 / r);
      I[a] = (I[a] as number) + e / r;
      I[b] = (I[b] as number) - e / r;
    };
    const ikiUc = (p: Parca, r: number, e = 0) => {
      const [a, b] = [N(p, "a"), N(p, "b")];
      kaynakEkle(a, b, e, r);
      akimlar[p.id] = (x) => {
        const u = (x[a] as number) - (x[b] as number);
        return { gerilim: u, akim: (u - e) / r };
      };
    };
    const acikUc = (p: Parca) => {
      const [a, b] = [N(p, "a"), N(p, "b")];
      akimlar[p.id] = (x) => ({
        gerilim: (x[a] as number) - (x[b] as number),
        akim: 0,
      });
    };
    for (let i = 0; i < n; i++) {
      const g = G[i] as Float64Array;
      g[i] = (g[i] as number) + (i === ref ? 1e6 : SIZINTI);
    }
    for (const p of d.parcalar) {
      switch (p.tur) {
        case "pil":
          ikiUc(p, PIL_IC, p.deger);
          break;
        case "direnc":
          ikiUc(p, p.deger);
          break;
        case "ldr":
          ikiUc(p, ldrDirenci(p.deger));
          break;
        case "zil":
          ikiUc(p, 1000);
          break;
        case "motor":
          ikiUc(p, MOTOR_DIRENCI);
          break;
        case "role": {
          ikiUc(p, ROLE_BOBINI);
          // Kontak bobinden ayrıdır; ortak uç ya normalde kapalı ya normalde açık uca değer.
          ekle(N(p, "o"), N(p, bolge[p.id] ? "no" : "nk"), 1 / KAPALI);
          break;
        }
        case "pir":
        case "mesafe": {
          const [a, b] = [N(p, "a"), N(p, "b")];
          ekle(a, b, 1 / 1000);
          if (bolge[p.id])
            kaynakEkle(
              N(p, p.tur === "pir" ? "o" : "e"),
              b,
              p.tur === "pir" && p.deger ? 3.3 : 0,
              100,
            );
          if (p.tur === "mesafe") ekle(N(p, "t"), b, 1 / 100_000);
          akimlar[p.id] = (x) => {
            const u = (x[a] as number) - (x[b] as number);
            return { gerilim: u, akim: u / 1000 };
          };
          break;
        }
        case "anahtar":
        case "buton":
          if (p.basili) ikiUc(p, KAPALI);
          else acikUc(p);
          break;
        case "led":
          if (bolge[p.id])
            ikiUc(p, 10, LED_RENKLERI[p.renk ?? "kirmizi"].gerilim);
          else acikUc(p);
          break;
        case "rgb":
        case "gosterge": {
          const l = COKLU_LED[p.tur] ?? [];
          const k = N(p, "k");
          for (const [uc, renk] of l) {
            const kimlik = `${p.id}.${uc}`;
            const a = N(p, uc);
            const e = LED_RENKLERI[renk].gerilim;
            const yanik = !!bolge[kimlik];
            if (yanik) kaynakEkle(a, k, e, 10);
            akimlar[kimlik] = (x) => {
              const u = (x[a] as number) - (x[k] as number);
              return { gerilim: u, akim: yanik ? (u - e) / 10 : 0 };
            };
          }
          akimlar[p.id] = (x) => {
            const s = l.map(([uc]) => akimlar[`${p.id}.${uc}`]?.(x));
            return {
              gerilim: Math.max(...s.map((q) => q?.gerilim ?? 0)),
              akim: s.reduce((t, q) => t + (q?.akim ?? 0), 0),
            };
          };
          break;
        }
        case "diyot":
          if (bolge[p.id]) ikiUc(p, 1, 0.7);
          else acikUc(p);
          break;
        case "kondansator":
          if (s.sure)
            ikiUc(p, s.sure.dt / (p.deger * 1e-6) + 0.1, s.sure.yuk[p.id] ?? 0);
          else acikUc(p);
          break;
        case "pot": {
          const [a, o, b] = [N(p, "a"), N(p, "o"), N(p, "b")];
          const ra = Math.max(1, (POT * p.deger) / 100);
          const rb = Math.max(1, POT - ra);
          ekle(a, o, 1 / ra);
          ekle(o, b, 1 / rb);
          akimlar[p.id] = (x) => ({
            gerilim: (x[a] as number) - (x[b] as number),
            akim: ((x[a] as number) - (x[o] as number)) / ra,
          });
          break;
        }
        case "sicaklik": {
          const [a, o, b] = [N(p, "a"), N(p, "o"), N(p, "b")];
          ekle(a, b, 1 / 100_000);
          if (bolge[p.id]) kaynakEkle(o, b, 0.5 + p.deger / 100, 100);
          akimlar[p.id] = (x) => ({
            gerilim: (x[a] as number) - (x[b] as number),
            akim: ((x[a] as number) - (x[b] as number)) / 100_000,
          });
          break;
        }
        case "servo": {
          const [sn, a, b] = [N(p, "s"), N(p, "a"), N(p, "b")];
          ekle(a, b, 1 / 500);
          ekle(sn, b, 1 / 100_000);
          akimlar[p.id] = (x) => ({
            gerilim: (x[a] as number) - (x[b] as number),
            akim: ((x[a] as number) - (x[b] as number)) / 500,
          });
          break;
        }
        case "transistor": {
          const [b, k, e] = [N(p, "b"), N(p, "k"), N(p, "e")];
          const z = bolge[p.id] ?? 0;
          if (z) kaynakEkle(b, e, 0.7, 10);
          if (z === 2) kaynakEkle(k, e, 0.2, 1);
          if (z === 1) {
            // Kolektör akımı: BETA × beyz akımı.
            const g = BETA / 10;
            const satir = (i: number, isaret: number) => {
              const t = G[i] as Float64Array;
              t[b] = (t[b] as number) + isaret * g;
              t[e] = (t[e] as number) - isaret * g;
              I[i] = (I[i] as number) + isaret * g * 0.7;
            };
            satir(k, 1);
            satir(e, -1);
            komsu.push([k, e]);
          }
          akimlar[p.id] = (x) => {
            const ib = z ? ((x[b] as number) - (x[e] as number) - 0.7) / 10 : 0;
            const u = (x[k] as number) - (x[e] as number);
            return {
              gerilim: u,
              akim: z === 2 ? u - 0.2 : z === 1 ? BETA * ib : 0,
            };
          };
          break;
        }
        case "arduino": {
          const g = N(p, "gnd");
          kaynakEkle(N(p, "5v"), g, 5, 0.2);
          kaynakEkle(N(p, "33"), g, 3.3, 0.5);
          for (const [no, b] of Object.entries(s.bacaklar ?? {})) {
            const i = Number(no);
            const u = N(p, i > 13 ? `A${i - 14}` : no);
            if (b.kip === "cekmeli") kaynakEkle(u, g, 5, 35_000);
            else if (b.kip === "cikis") {
              const yuksek = s.acik ? s.acik.has(i) : b.oran > 0.5;
              kaynakEkle(u, g, yuksek ? 5 : 0, 25);
            }
          }
          akimlar[p.id] = (x) => {
            const u = (x[N(p, "5v")] as number) - (x[g] as number);
            return { gerilim: u, akim: (5 - u) / 0.2 };
          };
          break;
        }
      }
    }
    v = gauss(G, I);
    let degisti = false;
    const ayarla = (id: string, z: number) => {
      if ((bolge[id] ?? 0) !== z) {
        bolge[id] = z;
        degisti = true;
      }
    };
    for (const p of d.parcalar) {
      const z = bolge[p.id] ?? 0;
      if (p.tur === "led" || p.tur === "diyot") {
        const r = akimlar[p.id]?.(v) as ParcaSonucu;
        const esik =
          p.tur === "diyot" ? 0.7 : LED_RENKLERI[p.renk ?? "kirmizi"].gerilim;
        ayarla(p.id, z ? (r.akim > 0 ? 1 : 0) : r.gerilim > esik ? 1 : 0);
      } else if (COKLU_LED[p.tur]) {
        for (const [uc, renk] of COKLU_LED[p.tur] ?? []) {
          const id = `${p.id}.${uc}`;
          const r = akimlar[id]?.(v) as ParcaSonucu;
          ayarla(
            id,
            bolge[id]
              ? r.akim > 0
                ? 1
                : 0
              : r.gerilim > LED_RENKLERI[renk].gerilim
                ? 1
                : 0,
          );
        }
      } else if (p.tur === "transistor") {
        const [b, k, e] = [N(p, "b"), N(p, "k"), N(p, "e")].map(
          (i) => v[i] as number,
        ) as [number, number, number];
        const ib = (b - e - 0.7) / 10;
        if (!z) ayarla(p.id, b - e > 0.7 ? 1 : 0);
        else if (ib <= 0) ayarla(p.id, 0);
        else if (z === 1 && k - e < 0.2) ayarla(p.id, 2);
        else if (z === 2 && k - e - 0.2 > BETA * ib) ayarla(p.id, 1);
      } else if (p.tur === "role") {
        const u = (v[N(p, "a")] as number) - (v[N(p, "b")] as number);
        ayarla(p.id, Math.abs(u) > ROLE_ESIGI ? 1 : 0);
      } else if (p.tur === "pir" || p.tur === "mesafe") {
        const u = (v[N(p, "a")] as number) - (v[N(p, "b")] as number);
        ayarla(p.id, u > 4.4 ? 1 : 0);
      } else if (p.tur === "sicaklik") {
        const u = (v[N(p, "a")] as number) - (v[N(p, "b")] as number);
        ayarla(p.id, u > 2.6 ? 1 : 0);
      }
    }
    if (!degisti) break;
  }
  // Kaynağa (ya da toprağa) iletken bir yolla ulaşmayan düğümler boştadır.
  const kok = new Set<number>([ref]);
  for (const p of d.parcalar)
    if (p.tur === "pil") kok.add(N(p, "a")).add(N(p, "b"));
  for (let buyudu = true; buyudu; ) {
    buyudu = false;
    for (const [a, b] of komsu)
      if (kok.has(a) !== kok.has(b)) {
        kok.add(a).add(b);
        buyudu = true;
      }
  }
  const uclar: Record<string, number> = {};
  const bosta = new Set<string>();
  const sifir = v[ref] as number;
  for (const [u, i] of dugum) {
    uclar[u] = (v[i] as number) - sifir;
    if (!kok.has(i)) bosta.add(u);
  }
  return {
    uclar,
    bosta,
    parcalar: Object.fromEntries(
      Object.entries(akimlar).map(([id, f]) => [id, f(v)]),
    ),
  };
}

/**
 * Devreyi çözer. PWM veren bacaklar varsa bir periyot, bacakların tek tek kapandığı aralıklara bölünür ve
 * sonuçların zamana göre ortalaması alınır.
 */
export function coz(d: Devre, s: CozumSecenegi = {}): Cozum {
  const dugum = dugumler(d);
  if (!dugum.size) return { uclar: {}, parcalar: {}, bosta: new Set() };
  const cikis = Object.entries(s.bacaklar ?? {}).filter(
    ([, b]) => b.kip === "cikis",
  );
  const sinirlar = [
    ...new Set([
      0,
      1,
      ...cikis.map(([, b]) => Math.min(1, Math.max(0, b.oran))),
    ]),
  ].sort((a, b) => a - b);
  let top: Cozum | null = null;
  for (let i = 1; i < sinirlar.length; i++) {
    const [a, b] = [sinirlar[i - 1] as number, sinirlar[i] as number];
    const acik = new Set(
      cikis.filter(([, x]) => x.oran >= b).map(([no]) => Number(no)),
    );
    const c = anlikCoz(d, dugum, { ...s, acik });
    if (sinirlar.length === 2) return c;
    const w = b - a;
    top ??= { uclar: {}, parcalar: {}, bosta: c.bosta };
    for (const [u, x] of Object.entries(c.uclar))
      top.uclar[u] = (top.uclar[u] ?? 0) + x * w;
    for (const [id, x] of Object.entries(c.parcalar)) {
      const e = top.parcalar[id] ?? { akim: 0, gerilim: 0 };
      top.parcalar[id] = {
        akim: e.akim + x.akim * w,
        gerilim: e.gerilim + x.gerilim * w,
      };
    }
  }
  return top as Cozum;
}

/** Mesafe sensörlerinin yankı bacağı → "tetik bacağı ve süre"; beslenmeyen ya da eksik bağlı sensör yazılmaz. */
export function yankilar(
  d: Devre,
  kart: string,
  c: Cozum,
): Record<number, number> {
  const l: Record<number, number> = {};
  const sensorler = d.parcalar.filter((p) => p.tur === "mesafe");
  if (!sensorler.length) return l;
  const dugum = dugumler(d);
  const bacak = (uc: string) => {
    const n = dugum.get(uc);
    for (let i = 0; i < 20; i++)
      if (dugum.get(`${kart}.${i > 13 ? `A${i - 14}` : i}`) === n) return i;
    return -1;
  };
  for (const p of sensorler) {
    const [t, e] = [bacak(`${p.id}.t`), bacak(`${p.id}.e`)];
    if (t < 0 || e < 0 || (c.parcalar[p.id]?.gerilim ?? 0) < 4.4) continue;
    l[e] = t * 100_000 + yankiSuresi(p.deger);
  }
  return l;
}

/**
 * Ampermetre: iki uç arasındaki kablonun yerine 0,01 Ω’luk aleti koyar ve geçen akımı verir. Uçlar doğrudan kabloyla
 * bağlı değilse null döner; ampermetre yolu keserek araya girer, iki noktaya dışarıdan değdirilmez.
 */
export function akimOlc(
  d: Devre,
  a: string,
  b: string,
  bacaklar?: Bacaklar,
): number | null {
  const kalan = d.kablolar.filter(
    (k) => !((k.a === a && k.b === b) || (k.a === b && k.b === a)),
  );
  if (kalan.length === d.kablolar.length) return null;
  const c = coz(
    {
      parcalar: [
        ...d.parcalar,
        { id: "olcum", tur: "direnc", x: 0, y: 0, deger: KAPALI },
      ],
      kablolar: [...kalan, { a: "olcum.a", b: a }, { a: "olcum.b", b }],
    },
    { bacaklar },
  );
  return c.parcalar.olcum?.akim ?? 0;
}

/** Kondansatörlü devrede zamanı ilerletir; yeni yükleri döndürür. */
export function ilerlet(
  d: Devre,
  yuk: Record<string, number>,
  dt: number,
  bacaklar?: Bacaklar,
): { cozum: Cozum; yuk: Record<string, number> } {
  const cozum = coz(d, { sure: { dt, yuk }, bacaklar });
  const yeni: Record<string, number> = {};
  for (const p of d.parcalar)
    if (p.tur === "kondansator")
      yeni[p.id] =
        (yuk[p.id] ?? 0) +
        ((cozum.parcalar[p.id]?.akim ?? 0) * dt) / (p.deger * 1e-6);
  return { cozum, yuk: yeni };
}

/**
 * İki uç arasındaki direnç (ohm). Gerçek ölçü aleti gibi devre kapalıyken ölçülür: kaynaklar çıkarılır, iki uca
 * küçük bir gerilim verilip akıma bakılır. Yol yoksa sonsuz döner.
 */
export function direncOlc(d: Devre, a: string, b: string): number {
  const pasif = d.parcalar.filter(
    (p) => !["pil", "arduino", "servo", "pir", "mesafe"].includes(p.tur),
  );
  const dugum = dugumler(d);
  if (dugum.get(a) === dugum.get(b)) return 0;
  // Çıkarılan kaynağın uçlarından geçen kablolar kopmasın diye düğümler doğrudan birleştirilir.
  const kalan = new Set(
    pasif.flatMap((p) => PARCALAR[p.tur].uclar.map((u) => `${p.id}.${u.ad}`)),
  );
  const temsil = new Map<number, string>();
  const kablolar: Devre["kablolar"] = [];
  for (const [u, n] of dugum) {
    if (!kalan.has(u)) continue;
    const t = temsil.get(n);
    if (t) kablolar.push({ a: t, b: u });
    else temsil.set(n, u);
  }
  const [x, y] = [a, b].map((u) => temsil.get(dugum.get(u) ?? -1));
  if (!x || !y) return Number.POSITIVE_INFINITY;
  const V = 0.2;
  const c = anlikCoz(
    {
      parcalar: [...pasif, { id: "olcum", tur: "pil", x: 0, y: 0, deger: V }],
      kablolar: [...kablolar, { a: "olcum.a", b: x }, { a: "olcum.b", b: y }],
    },
    dugumler({
      parcalar: [...pasif, { id: "olcum", tur: "pil", x: 0, y: 0, deger: V }],
      kablolar: [...kablolar, { a: "olcum.a", b: x }, { a: "olcum.b", b: y }],
    }),
    {},
  );
  const i = Math.abs(c.parcalar.olcum?.akim ?? 0);
  const r = i > 0 ? V / i - PIL_IC : Number.POSITIVE_INFINITY;
  return r > 5e6 ? Number.POSITIVE_INFINITY : Math.max(0, r);
}
