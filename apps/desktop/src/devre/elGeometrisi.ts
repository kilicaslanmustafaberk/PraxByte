/**
 * Üç boyutlu robot elin geometrisi ve hareketi (0128). Ölçüler santimetredir ve temsilîdir. Her parmak üç eklemli bir
 * zincirdir: bir eklem dönünce ondan sonraki bütün boğumlar birlikte döner. İki servo vardır; biri başparmağın, öteki
 * dört parmağın ipini çeker. Bu yüzden dört parmak ayrı ayrı hareket edemez.
 */
export type V3 = readonly [number, number, number];
/** Dönme satırları ve öteleme. */
interface Donusum {
  r: readonly [V3, V3, V3];
  t: V3;
}
export type Malzeme = "avuc" | "bogum" | "eklem" | "uc" | "servo" | "kol";
export interface Yuz {
  n: V3[];
  m: Malzeme;
}
export interface Ip {
  n: V3[];
  /** 0: başparmak servosu, 1: dört parmak servosu. */
  servo: 0 | 1;
}
export interface Model {
  yuzler: Yuz[];
  ipler: Ip[];
  /** Parmak uçları; sırayla başparmak, işaret, orta, yüzük, serçe. */
  uclar: V3[];
}

const D = Math.PI / 180;
const carp = (m: Donusum["r"], v: V3): V3 => [
  m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
  m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
  m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
];
export const uygula = (d: Donusum, v: V3): V3 => {
  const y = carp(d.r, v);
  return [y[0] + d.t[0], y[1] + d.t[1], y[2] + d.t[2]];
};
const birlestir = (a: Donusum, b: Donusum): Donusum => {
  const s = (i: 0 | 1 | 2): V3 =>
    [0, 1, 2].map(
      (k) =>
        a.r[i][0] * b.r[0][k as 0] +
        a.r[i][1] * b.r[1][k as 0] +
        a.r[i][2] * b.r[2][k as 0],
    ) as unknown as V3;
  return { r: [s(0), s(1), s(2)], t: uygula(a, b.t) };
};
const oteleme = (x: number, y: number, z: number): Donusum => ({
  r: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  t: [x, y, z],
});
const donX = (a: number): Donusum => {
  const [c, s] = [Math.cos(a * D), Math.sin(a * D)];
  return {
    r: [
      [1, 0, 0],
      [0, c, -s],
      [0, s, c],
    ],
    t: [0, 0, 0],
  };
};
const donY = (a: number): Donusum => {
  const [c, s] = [Math.cos(a * D), Math.sin(a * D)];
  return {
    r: [
      [c, 0, s],
      [0, 1, 0],
      [-s, 0, c],
    ],
    t: [0, 0, 0],
  };
};
const donZ = (a: number): Donusum => {
  const [c, s] = [Math.cos(a * D), Math.sin(a * D)];
  return {
    r: [
      [c, -s, 0],
      [s, c, 0],
      [0, 0, 1],
    ],
    t: [0, 0, 0],
  };
};

/** y ekseni boyunca uzanan, uçları daralan sekizgen boğum. */
function bogum(d: Donusum, boy: number, r1: number, r2: number, m: Malzeme) {
  const K = 8;
  const halka = (y: number, r: number) =>
    Array.from({ length: K }, (_, i): V3 => {
      const a = ((i + 0.5) / K) * 2 * Math.PI;
      return uygula(d, [r * Math.cos(a), y, r * Math.sin(a)]);
    });
  const h = [
    halka(0.1, r1 * 0.75),
    halka(0.3, r1),
    halka(boy - 0.3, r2),
    halka(boy - 0.1, r2 * 0.75),
  ];
  const l: Yuz[] = [];
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < K; i++) {
      const j = (i + 1) % K;
      l.push({
        n: [h[k]?.[i], h[k + 1]?.[i], h[k + 1]?.[j], h[k]?.[j]] as V3[],
        m,
      });
    }
  l.push({ n: h[0] as V3[], m }, { n: [...(h[3] as V3[])].reverse(), m });
  return l;
}
function kure(d: Donusum, r: number, m: Malzeme): Yuz[] {
  const [E, B] = [4, 8];
  const n = (i: number, j: number): V3 => {
    const [a, b] = [(i / E) * Math.PI, (j / B) * 2 * Math.PI];
    return uygula(d, [
      r * Math.sin(a) * Math.cos(b),
      r * Math.cos(a),
      r * Math.sin(a) * Math.sin(b),
    ]);
  };
  return Array.from({ length: E * B }, (_, x) => {
    const [i, j] = [Math.floor(x / B), x % B];
    return { n: [n(i, j), n(i, j + 1), n(i + 1, j + 1), n(i + 1, j)], m };
  });
}
/** Yüzleri bölünmüş kutu; derinlik sıralaması büyük yüzlerde de doğru kalsın diye ızgaraya ayrılır. */
function kutu(
  d: Donusum,
  a: V3,
  b: V3,
  m: Malzeme,
  bol: V3 = [1, 1, 1],
): Yuz[] {
  const l: Yuz[] = [];
  for (const e of [0, 1, 2] as const) {
    const [u, v] = [((e + 1) % 3) as 0 | 1 | 2, ((e + 2) % 3) as 0 | 1 | 2];
    for (const on of [false, true])
      for (let i = 0; i < bol[u]; i++)
        for (let j = 0; j < bol[v]; j++) {
          const kose = (x: number, y: number): V3 => {
            const p: [number, number, number] = [0, 0, 0];
            p[e] = on ? b[e] : a[e];
            p[u] = a[u] + ((b[u] - a[u]) * x) / bol[u];
            p[v] = a[v] + ((b[v] - a[v]) * y) / bol[v];
            return uygula(d, p);
          };
          const n = [
            kose(i, j),
            kose(i + 1, j),
            kose(i + 1, j + 1),
            kose(i, j + 1),
          ];
          l.push({ n: on ? n : n.reverse(), m });
        }
  }
  return l;
}

/** Dört parmağın kökü (x, y) ve boğum boyları. */
const PARMAK: readonly (readonly [number, number, V3])[] = [
  [-3.1, 4.4, [3.9, 2.4, 2]],
  [-1.05, 4.8, [4.4, 2.8, 2.1]],
  [1.05, 4.6, [4.1, 2.6, 2.1]],
  [3.1, 4, [3.2, 2, 1.8]],
];
const BASPARMAK: V3 = [3.2, 2.8, 2.2];
/** İp tam çekilince eklemlerin aldığı açı, derece. Üç eklem aynı ipe bağlı olduğu için birlikte kapanır. */
export const PARMAK_ACISI: V3 = [82, 95, 60];
export const BASPARMAK_ACISI: V3 = [70, 30, 40];

function parmak(
  kok: Donusum,
  boy: V3,
  aci: V3,
  k: number,
  r: number,
): { yuz: Yuz[]; ip: V3[]; uc: V3 } {
  const yuz: Yuz[] = [];
  const ip: V3[] = [];
  let d = kok;
  boy.forEach((b, i) => {
    d = birlestir(d, donX((aci[i] ?? 0) * k));
    const [r1, r2] = [r * (1 - i * 0.1), r * (0.92 - i * 0.1)];
    yuz.push(
      ...kure(d, r1 * 0.98, "eklem"),
      ...bogum(d, b, r1, r2, i === 2 ? "uc" : "bogum"),
    );
    // İp, parmağın avuç tarafındaki halkalardan geçer.
    ip.push(
      uygula(d, [0, b * 0.3, r1 + 0.14]),
      uygula(d, [0, b * 0.75, r2 + 0.14]),
    );
    d = birlestir(d, oteleme(0, b, 0));
  });
  return { yuz, ip, uc: d.t };
}

/** `basparmak` ve `dort`: 0 açık, 1 kapalı. `acilar`: servo kollarının gösterilecek açısı, derece. */
export function elModeli(
  basparmak: number,
  dort: number,
  acilar: readonly [number, number],
): Model {
  const sinir = (n: number) => Math.min(1, Math.max(0, n));
  const [b, d] = [sinir(basparmak), sinir(dort)];
  const yuzler: Yuz[] = [
    ...kutu(
      oteleme(0, 0, 0),
      [-4.2, -4.4, -0.95],
      [4.2, 4.2, 0.95],
      "avuc",
      [5, 5, 1],
    ),
    // Bilek ve servoların takıldığı ön kol.
    ...kutu(
      oteleme(0, 0, 0),
      [-3.4, -12.6, -1],
      [3.4, -4.4, 0.1],
      "avuc",
      [3, 4, 1],
    ),
  ];
  const ipler: Ip[] = [];
  const uclar: V3[] = [];
  // Servo gövdeleri ve kolları; kol açıyla birlikte döner, ipin ucu kolun ucundadır.
  const kolUcu = ([-1.75, 1.75] as const).map((x, i): V3 => {
    const g = oteleme(x, -9.6, 0.1);
    yuzler.push(...kutu(g, [-1.3, -2, 0], [1.3, 2, 1.5], "servo", [2, 3, 1]));
    // 0°'de kol yukarı, 180°'de aşağı bakar: ip aşağı çekilir.
    const k = birlestir(
      birlestir(g, oteleme(0, 0.6, 1.5)),
      donZ((acilar[i] ?? 0) * (i ? -1 : 1)),
    );
    yuzler.push(...kutu(k, [-0.28, -0.3, 0], [0.28, 1.5, 0.3], "kol"));
    return uygula(k, [0, 1.3, 0.45]);
  });
  const bas = parmak(
    birlestir(birlestir(oteleme(-4, 0, 1.4), donZ(40)), donY(50)),
    BASPARMAK,
    BASPARMAK_ACISI,
    b,
    0.98,
  );
  yuzler.push(...bas.yuz);
  uclar.push(bas.uc);
  ipler.push({
    servo: 0,
    n: [kolUcu[0] as V3, [-2.6, -4.2, 1.15], [-3.6, -1.4, 1.5], ...bas.ip],
  });
  for (const [x, y, boy] of PARMAK) {
    const p = parmak(oteleme(x, y, 0), boy, PARMAK_ACISI, d, 0.88);
    yuzler.push(...p.yuz);
    uclar.push(p.uc);
    ipler.push({
      servo: 1,
      n: [kolUcu[1] as V3, [1.4, -4.2, 1.15], [x, y - 1.2, 1.15], ...p.ip],
    });
  }
  return { yuzler, ipler, uclar };
}

export interface Kamera {
  /** Dikey eksen ve yatay eksen çevresinde dönüş, derece. */
  yatay: number;
  dikey: number;
  yakin: number;
}
export const KAMERA: Kamera = { yatay: -28, dikey: 12, yakin: 1 };
/** Noktayı kamera önündeki yere çevirir; z büyüdükçe kameraya yaklaşır. */
export function kameradan(k: Kamera): (v: V3) => V3 {
  const d = birlestir(
    birlestir(donX(k.dikey), donY(k.yatay)),
    oteleme(0, 0.5, 0),
  );
  return (v) => uygula(d, v);
}
const UZAKLIK = 42;
/** Kamera uzayından ekrana; perspektif vardır. */
export const izdusum = (
  v: V3,
  en: number,
  boy: number,
  yakin: number,
): [number, number] => {
  const o = ((Math.min(en, boy) / 27) * yakin * UZAKLIK) / (UZAKLIK - v[2]);
  return [en / 2 + v[0] * o, boy / 2 - v[1] * o];
};
export const normal = (n: readonly V3[]): V3 => {
  const [a, b, c] = [n[0] as V3, n[1] as V3, n[2] as V3];
  const [p, q] = [
    [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as V3,
    [c[0] - a[0], c[1] - a[1], c[2] - a[2]] as V3,
  ];
  const v: V3 = [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0],
  ];
  const u = Math.hypot(...v) || 1;
  return [v[0] / u, v[1] / u, v[2] / u];
};
