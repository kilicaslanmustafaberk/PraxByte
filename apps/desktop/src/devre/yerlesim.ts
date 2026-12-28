/**
 * Breadboard görünümünün yerleşimi (0.9.8). Devrenin tek bağlantı verisi `kablolar`dır; bu dosya onu tahtaya
 * yansıtır. Her bacak beşli bir delik grubuna girer. İki ucu aynı grupta olan bağlantıya kablo gerekmez: onu
 * tahtanın içindeki metal şerit kurar. Pil, kart ve servo tahtanın dışında durur.
 */
import { dugumler } from "./cozucu.ts";
import { PARCALAR } from "./parcalar.ts";
import type { Devre, Kablo, Parca, ParcaTuru, TahtaYeri } from "./tip.ts";

/** Uç, sütun kayması ve kanalın karşı yanında mı. */
type Ayak = [uc: string, kayma: number, karsi?: boolean];
export const AYAKLAR: Partial<Record<ParcaTuru, Ayak[]>> = {
  direnc: [
    ["a", 0],
    ["b", 3],
  ],
  led: [
    ["a", 0],
    ["b", 1],
  ],
  rgb: [
    ["r", 0],
    ["k", 1],
    ["g", 2],
    ["b", 3],
  ],
  gosterge: [
    ["g", 0],
    ["f", 1],
    ["k", 2],
    ["a", 3],
    ["b", 4],
    ["e", 0, true],
    ["d", 1, true],
    ["k", 2, true],
    ["c", 3, true],
    ["dp", 4, true],
  ],
  anahtar: [
    ["a", 0],
    ["b", 2],
  ],
  buton: [
    ["a", 0],
    ["b", 2],
  ],
  pot: [
    ["a", 0],
    ["o", 1],
    ["b", 2],
  ],
  ldr: [
    ["a", 0],
    ["b", 1],
  ],
  sicaklik: [
    ["a", 0],
    ["o", 1],
    ["b", 2],
  ],
  kondansator: [
    ["a", 0],
    ["b", 1],
  ],
  diyot: [
    ["a", 0],
    ["b", 3],
  ],
  transistor: [
    ["k", 0],
    ["b", 1],
    ["e", 2],
  ],
  zil: [
    ["a", 0],
    ["b", 2],
  ],
  pir: [
    ["a", 0],
    ["o", 1],
    ["b", 2],
  ],
  mesafe: [
    ["a", 0],
    ["t", 1],
    ["e", 2],
    ["b", 3],
  ],
};
export const genislik = (t: ParcaTuru) =>
  Math.max(...(AYAKLAR[t] ?? []).map((a) => a[1]), 0) + 1;

const ARALIK = 20;
export const SOL = 46;
const UST_RAY = 16;
/** Kanalın üstünde a–e, altında f–j satırları. */
export const SATIRLAR = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
const satirY = (i: number) => 70 + i * ARALIK + (i > 4 ? 22 : 0);
export const TAHTA_BOYU = 70 + 9 * ARALIK + 22 + 70;
const RAY_Y: Record<string, number> = {
  "u+": UST_RAY,
  "u-": UST_RAY + ARALIK,
  "a+": TAHTA_BOYU - UST_RAY - ARALIK,
  "a-": TAHTA_BOYU - UST_RAY,
};
export const RAYLAR = Object.keys(RAY_Y);

export interface Delik {
  /** "ust:4", "alt:4" ya da ray adı ("u+"). */
  grup: string;
  /** Sütun, 0'dan başlar. */
  s: number;
  /** Satır dizini; rayda 0. */
  r: number;
}
export const delikYeri = (d: Delik): [number, number] => [
  SOL + d.s * ARALIK,
  RAY_Y[d.grup] ?? satirY(d.r),
];
/** Tahtadaki yazılı ad: "c12" ya da "+ hattı". */
export const delikAdi = (d: Delik) =>
  d.grup in RAY_Y ? d.grup.slice(1) : `${SATIRLAR[d.r]}${d.s + 1}`;
export function delikBul(x: number, y: number, sutun: number): Delik | null {
  const s = Math.round((x - SOL) / ARALIK);
  if (s < 0 || s >= sutun) return null;
  for (const g of RAYLAR)
    if (Math.abs((RAY_Y[g] as number) - y) <= ARALIK / 2)
      return { grup: g, s, r: 0 };
  for (let r = 0; r < 10; r++)
    if (Math.abs(satirY(r) - y) <= ARALIK / 2)
      return { grup: `${r < 5 ? "ust" : "alt"}:${s}`, s, r };
  return null;
}

export interface Bacakli {
  uc: string;
  delik: Delik;
}
export interface Yerlesim {
  sutun: number;
  en: number;
  boy: number;
  /** Tahtaya takılan parçalar. */
  takili: Map<string, { yer: TahtaYeri; bacaklar: Bacakli[] }>;
  /** Tahtanın dışındakiler: sol üst köşe. */
  dista: Map<string, { x: number; y: number }>;
  /** Gruptaki uçlar. */
  gruplar: Map<string, string[]>;
  /** Raya beslemesini veren uç: { "+": "u1.5v" }. */
  ray: { "+"?: string; "-"?: string };
  sigmayan: string[];
}

const KISA = 30;
const UZUN = 60;
export const disParca = (t: ParcaTuru) => !AYAKLAR[t];
const ayakGruplari = (p: Parca, y: TahtaYeri) => {
  const l = AYAKLAR[p.tur] ?? [];
  const en = genislik(p.tur);
  return l.map(([ad, k, karsi]) => {
    // Çevrilen parça yarım tur döner: bacak sırası ve kanalın yanı ters olur.
    const s = y.s + (y.ters ? en - 1 - k : k);
    const alt = l.some((a) => a[2]) ? !!karsi !== !!y.ters : y.yari === "alt";
    return { uc: `${p.id}.${ad}`, s, grup: `${alt ? "alt" : "ust"}:${s}` };
  });
};

export function yerles(d: Devre): Yerlesim {
  const dugum = dugumler(d);
  const kart = d.parcalar.find((p) => p.tur === "arduino");
  const pil = d.parcalar.find((p) => p.tur === "pil");
  const bagli = new Set(d.kablolar.flatMap((k) => [k.a, k.b]));
  const gnd =
    kart &&
    (["gnd", "gnd2", "gnd3"].find((g) => bagli.has(`${kart.id}.${g}`)) ??
      "gnd");
  const ray = kart
    ? { "+": `${kart.id}.5v`, "-": `${kart.id}.${gnd}` }
    : pil
      ? { "+": `${pil.id}.a`, "-": `${pil.id}.b` }
      : {};
  const tahtalik = sirala(d).filter((p) => !disParca(p.tur));
  const dene = (sutun: number) => {
    const gruplar = new Map<string, string[]>();
    const takili: Yerlesim["takili"] = new Map();
    const tak = (p: Parca, yer: TahtaYeri, bosluk: boolean): boolean => {
      const g = ayakGruplari(p, yer);
      if (g.some((x) => x.s < 0 || x.s >= sutun)) return false;
      for (const x of g) {
        const l = gruplar.get(x.grup) ?? [];
        // Aynı şeride ancak zaten bağlı uçlar girebilir; yoksa tahta, verideki devreyi değiştirirdi.
        if (l.length >= 4 || l.some((y) => dugum.get(y) !== dugum.get(x.uc)))
          return false;
        if (bosluk && l.length) return false;
      }
      if (bosluk) {
        const [ilk, son] = [
          Math.min(...g.map((x) => x.s)),
          Math.max(...g.map((x) => x.s)),
        ];
        for (const yari of new Set(g.map((x) => x.grup.split(":")[0])))
          for (let s = ilk - 1; s <= son + 1; s++)
            if (gruplar.get(`${yari}:${s}`)?.length) return false;
      }
      const bacaklar = g.map((x) => {
        const l = gruplar.get(x.grup) ?? [];
        const alt = x.grup.startsWith("alt");
        // Bacaklar kanala yakın orta satırdan başlar; kabloya kenarda yer kalır.
        const r = (alt ? [7, 6, 5, 8, 9] : [2, 3, 4, 1, 0])[l.length] as number;
        gruplar.set(x.grup, [...l, x.uc]);
        return { uc: x.uc, delik: { grup: x.grup, s: x.s, r } };
      });
      takili.set(p.id, { yer, bacaklar });
      return true;
    };
    const kalan = tahtalik.filter((p) => !(p.tahta && tak(p, p.tahta, false)));
    const sigmayan: string[] = [];
    for (const p of kalan) {
      let oldu = false;
      for (const yari of ["ust", "alt"] as const)
        for (let s = 1; !oldu && s < sutun; s++)
          oldu = tak(p, { s, yari }, true);
      if (!oldu) sigmayan.push(p.id);
    }
    return { gruplar, takili, sigmayan };
  };
  let sutun = KISA;
  let y = dene(sutun);
  if (y.sigmayan.length || d.parcalar.some((p) => (p.tahta?.s ?? 0) >= KISA)) {
    sutun = UZUN;
    y = dene(sutun);
  }
  const dista: Yerlesim["dista"] = new Map();
  let [x, enBoy] = [40, 0];
  const dis = d.parcalar
    .filter((p) => disParca(p.tur))
    .sort((a, b) => disSira(a.tur) - disSira(b.tur));
  for (const p of dis) {
    const b = PARCALAR[p.tur];
    dista.set(p.id, { x, y: TAHTA_BOYU + 64 });
    x += b.w + 50;
    enBoy = Math.max(enBoy, b.h);
  }
  const en = Math.max(SOL * 2 + (sutun - 1) * ARALIK, x);
  return {
    ...y,
    sutun,
    en,
    boy: TAHTA_BOYU + (enBoy ? 64 + enBoy + 56 : 10),
    dista,
    ray,
  };
}
const disSira = (t: ParcaTuru) => (t === "pil" ? 0 : t === "arduino" ? 1 : 2);

/** Kaynaktan başlayarak birbirine bağlı parçaları art arda dizer; kablolar kısa kalır. */
function sirala(d: Devre): Parca[] {
  const komsu = (id: string) =>
    d.kablolar.flatMap((k) => {
      const [a, b] = [k.a.split(".")[0], k.b.split(".")[0]];
      return a === id ? [b] : b === id ? [a] : [];
    });
  const sira = new Set<string>();
  const kaynakMi = (t: ParcaTuru) => t === "pil" || t === "arduino";
  for (const kok of [
    ...d.parcalar.filter((p) => kaynakMi(p.tur)),
    ...d.parcalar,
  ]) {
    const git = (id: string) => {
      if (sira.has(id)) return;
      sira.add(id);
      for (const k of komsu(id)) if (k) git(k);
    };
    git(kok.id);
  }
  return [...sira].flatMap((id) => d.parcalar.find((p) => p.id === id) ?? []);
}

/** Rayın temsil ettiği besleme ucu. */
export const grupUcu = (y: Yerlesim, grup: string): string | null =>
  grup.endsWith("+")
    ? (y.ray["+"] ?? null)
    : grup.endsWith("-")
      ? (y.ray["-"] ?? null)
      : (y.gruplar.get(grup)?.[0] ?? null);

const topluGnd = (u: string) => u.replace(/\.gnd[23]$/, ".gnd");
/** Ucun tahtadaki grubu; dıştaki parçada boştur. Beslemeye bağlı uç raydadır. */
function grubu(y: Yerlesim, uc: string): string | null {
  const [id = ""] = uc.split(".");
  for (const s of ["+", "-"] as const) {
    const r = y.ray[s];
    if (r && topluGnd(r) === topluGnd(uc)) return s;
  }
  return (
    y.takili.get(id)?.bacaklar.find((b) => b.uc === uc)?.delik.grup ?? null
  );
}
/** Kablonun iki ucu aynı şeritte: tahtada tel çekmeye gerek yok. */
export function icBaglanti(y: Yerlesim, k: Kablo): boolean {
  const g = grubu(y, k.a);
  return g !== null && g === grubu(y, k.b);
}

export type UcYeri = { x: number; y: number; delik: boolean; asagi: boolean };
/** Dıştaki parçanın uç konumu. */
export function disUc(d: Devre, y: Yerlesim, uc: string): UcYeri | null {
  const [id = "", ad] = uc.split(".");
  const p = d.parcalar.find((x) => x.id === id);
  const k = y.dista.get(id);
  const u = p && PARCALAR[p.tur].uclar.find((x) => x.ad === ad);
  if (!p || !k || !u) return null;
  return {
    x: k.x + u.x,
    y: k.y + u.y,
    delik: false,
    asagi: u.y > PARCALAR[p.tur].h / 2,
  };
}
export interface TahtaKablosu {
  /** `kablolar` içindeki yeri; besleme köprülerinde −1. */
  i: number;
  a: UcYeri;
  b: UcYeri;
  tur: "arti" | "eksi" | "";
}

/** Tahtada görünen kablolar: verideki bağlantılar ile kaynağı raylara taşıyan besleme telleri. */
export function tahtaKablolari(d: Devre, y: Yerlesim): TahtaKablosu[] {
  const dolu = new Set(
    [...y.takili.values()].flatMap((t) =>
      t.bacaklar.map((b) => `${b.delik.s}:${b.delik.r}`),
    ),
  );
  const rayDolu = new Set<string>();
  let [ustRay, altRay] = [false, false];
  const delikte = (dl: Delik): UcYeri => {
    const [x, yy] = delikYeri(dl);
    return { x, y: yy, delik: true, asagi: false };
  };
  const bosDelik = (grup: string, asagidan: boolean): UcYeri => {
    const [yari, s] = grup.split(":");
    const l = yari === "ust" ? [0, 1, 4, 3, 2] : [9, 8, 5, 6, 7];
    if (asagidan && yari === "ust") l.reverse();
    const r = l.find((n) => !dolu.has(`${s}:${n}`)) ?? (l[0] as number);
    dolu.add(`${s}:${r}`);
    return delikte({ grup, s: Number(s), r });
  };
  const rayDelik = (isaret: string, x: number, ust: boolean): UcYeri => {
    if (ust) ustRay = true;
    else altRay = true;
    const g = `${ust ? "u" : "a"}${isaret}`;
    let s = Math.min(y.sutun - 2, Math.max(1, Math.round((x - SOL) / ARALIK)));
    while (rayDolu.has(`${g}${s}`) && s < y.sutun - 2) s++;
    rayDolu.add(`${g}${s}`);
    return delikte({ grup: g, s, r: 0 });
  };
  const turu = (g: string | null) =>
    g === "+" ? "arti" : g === "-" ? "eksi" : "";
  const l = d.kablolar.flatMap((k, i): TahtaKablosu[] => {
    if (icBaglanti(y, k)) return [];
    const uc = [k.a, k.b].map((u) => ({ u, g: grubu(y, u) }));
    const tur = turu(uc[0]?.g ?? null) || turu(uc[1]?.g ?? null);
    const son: (UcYeri | null)[] = uc.map(({ u, g }) => {
      if (g === "+" || g === "-") return null;
      return g ? bosDelik(g, false) : disUc(d, y, u);
    });
    const uclar = son.map((x, j): UcYeri | null => {
      if (x) return x;
      const g = uc[j]?.g;
      if (g !== "+" && g !== "-") return null;
      const o = son[1 - j];
      const og = uc[1 - j]?.g ?? "";
      return rayDelik(g, o?.x ?? SOL, og.startsWith("ust"));
    });
    const [a, b] = uclar;
    return a && b ? [{ i, a, b, tur }] : [];
  });
  // Kullanılan rayın beslemesi: kaynaktan alt raya, oradan gerekirse üst raya.
  const besle: TahtaKablosu[] = [];
  for (const s of ["+", "-"] as const) {
    const u = y.ray[s];
    const yer = u && disUc(d, y, u);
    if (!yer || !(ustRay || altRay)) continue;
    const kolon = s === "+" ? 0 : 1;
    const tur = turu(s) as "arti" | "eksi";
    besle.push({
      i: -1,
      a: yer,
      b: delikte({ grup: `a${s}`, s: kolon, r: 0 }),
      tur,
    });
    if (ustRay)
      besle.push({
        i: -1,
        a: delikte({ grup: `a${s}`, s: y.sutun - 1 - kolon, r: 0 }),
        b: delikte({ grup: `u${s}`, s: y.sutun - 1 - kolon, r: 0 }),
        tur,
      });
  }
  return [...besle, ...l];
}

/**
 * Parçayı tahtada taşır. Bacak dolu bir şeride girerse oradaki uçla bağlanır; ortak şeritten çıkan bağlantı
 * kopar. Yer uygun değilse null döner ve devre değişmez.
 */
export function tahtadaTasi(
  d: Devre,
  id: string,
  yer: TahtaYeri,
): { devre: Devre; baglanan: string[]; kopan: Kablo[] } | null {
  const p = d.parcalar.find((x) => x.id === id);
  if (!p || disParca(p.tur)) return null;
  const y = yerles(d);
  const eski = y.takili.get(id)?.yer;
  if (
    eski &&
    eski.s === yer.s &&
    eski.yari === yer.yari &&
    !!eski.ters === !!yer.ters
  )
    return null;
  const g = ayakGruplari(p, yer);
  if (g.some((x) => x.s < 0 || x.s >= y.sutun)) return null;
  const baskalari = (grup: string) =>
    (y.gruplar.get(grup) ?? []).filter((u) => u.split(".")[0] !== id);
  if (g.some((x) => baskalari(x.grup).length >= 4)) return null;
  const kopan = d.kablolar.filter(
    (k) => [k.a, k.b].some((u) => u.split(".")[0] === id) && icBaglanti(y, k),
  );
  const kablolar = d.kablolar.filter((k) => !kopan.includes(k));
  const baglanan: string[] = [];
  for (const x of g) {
    const o = baskalari(x.grup)[0];
    if (!o) continue;
    if (
      !kablolar.some(
        (k) => (k.a === x.uc && k.b === o) || (k.b === x.uc && k.a === o),
      )
    ) {
      kablolar.push({ a: o, b: x.uc });
      baglanan.push(o);
    }
  }
  // Öteki parçaların görünen yeri de yazılır; taşıma onları kaydırmasın.
  const parcalar = d.parcalar.map((q) => {
    const t = q.id === id ? yer : y.takili.get(q.id)?.yer;
    return t ? { ...q, tahta: t } : q;
  });
  const kalici = kopan.filter(
    (k) =>
      !kablolar.some(
        (q) => (q.a === k.a && q.b === k.b) || (q.a === k.b && q.b === k.a),
      ),
  );
  return { devre: { parcalar, kablolar }, baglanan, kopan: kalici };
}

/** Bir uçla elektrik olarak aynı noktada olan bütün delik grupları (kablolar dahil). */
export function ayniNokta(d: Devre, y: Yerlesim, grup: string): Set<string> {
  const u = grupUcu(y, grup);
  const l = new Set([grup]);
  if (!u) return l;
  const dugum = dugumler(d);
  const n = dugum.get(u);
  for (const [g, uclar] of y.gruplar)
    if (uclar.some((x) => dugum.get(x) === n)) l.add(g);
  for (const s of ["+", "-"] as const) {
    const r = y.ray[s];
    if (r && dugum.get(r) === n) l.add(`u${s}`).add(`a${s}`);
  }
  return l;
}
