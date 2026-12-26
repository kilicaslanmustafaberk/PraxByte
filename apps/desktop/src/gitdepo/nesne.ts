/**
 * Sanal Git deposunun nesneleri (0.9.6): kimlik (SHA-1), satır farkı ve üç yönlü birleştirme.
 * Kimlikler gerçek Git'in kuralıyla hesaplanır; aynı içerik ve tarih aynı kimliği verir. Böylece çıktı
 * gerçek Git ile birebir karşılaştırılabilir (tools/egitim/git-dogrula.mjs). Diske hiç dokunulmaz.
 */
const kodla = new TextEncoder();

/** Metnin SHA-1 özeti. Yalnız Git kimliği içindir; güvenlik amacıyla kullanılmaz. */
export function sha1(veri: Uint8Array): string {
  const n = veri.length;
  const b = new Uint8Array((((n + 8) >> 6) + 1) * 64);
  b.set(veri);
  b[n] = 0x80;
  const d = new DataView(b.buffer);
  d.setUint32(b.length - 4, n * 8);
  const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
  const w = new Int32Array(80);
  const don = (x: number, k: number) => (x << k) | (x >>> (32 - k));
  for (let i = 0; i < b.length; i += 64) {
    for (let j = 0; j < 80; j++)
      w[j] =
        j < 16
          ? d.getInt32(i + j * 4)
          : don(
              (w[j - 3] ?? 0) ^
                (w[j - 8] ?? 0) ^
                (w[j - 14] ?? 0) ^
                (w[j - 16] ?? 0),
              1,
            );
    let [a = 0, x = 0, c = 0, e = 0, f = 0] = h;
    for (let j = 0; j < 80; j++) {
      const [g, k] =
        j < 20
          ? [(x & c) | (~x & e), 0x5a827999]
          : j < 40
            ? [x ^ c ^ e, 0x6ed9eba1]
            : j < 60
              ? [(x & c) | (x & e) | (c & e), 0x8f1bbcdc]
              : [x ^ c ^ e, 0xca62c1d6];
      const t = (don(a, 5) + g + f + k + (w[j] ?? 0)) | 0;
      f = e;
      e = c;
      c = don(x, 30);
      x = a;
      a = t;
    }
    [a, x, c, e, f].forEach((v, j) => {
      h[j] = ((h[j] ?? 0) + v) | 0;
    });
  }
  return h.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}

const nesne = (tur: string, govde: Uint8Array) => {
  const bas = kodla.encode(`${tur} ${govde.length}\0`);
  const v = new Uint8Array(bas.length + govde.length);
  v.set(bas);
  v.set(govde, bas.length);
  return sha1(v);
};
export const metinKimligi = (s: string) => nesne("blob", kodla.encode(s));
export const commitKimligi = (s: string) => nesne("commit", kodla.encode(s));
export const etiketKimligi = (s: string) => nesne("tag", kodla.encode(s));

/** Dosya yolu → içerik. Klasörler yolun içindeki `/` ile gösterilir. */
export type Agac = Readonly<Record<string, string>>;

export function agacKimligi(a: Agac): string {
  const l = new Map<string, { kip: string; kimlik: string }>();
  const alt = new Map<string, Record<string, string>>();
  for (const [yol, icerik] of Object.entries(a)) {
    const i = yol.indexOf("/");
    if (i < 0) l.set(yol, { kip: "100644", kimlik: metinKimligi(icerik) });
    else {
      const k = yol.slice(0, i);
      alt.set(k, { ...alt.get(k), [yol.slice(i + 1)]: icerik });
    }
  }
  for (const [k, v] of alt) l.set(k, { kip: "40000", kimlik: agacKimligi(v) });
  const sira = (x: string) => (alt.has(x) ? `${x}/` : x);
  const parca = [...l]
    .sort(([x], [y]) => (sira(x) < sira(y) ? -1 : 1))
    .map(([ad, x]) => {
      const bas = kodla.encode(`${x.kip} ${ad}\0`);
      const v = new Uint8Array(bas.length + 20);
      v.set(bas);
      for (let i = 0; i < 20; i++)
        v[bas.length + i] = Number.parseInt(
          x.kimlik.slice(i * 2, i * 2 + 2),
          16,
        );
      return v;
    });
  const hepsi = new Uint8Array(parca.reduce((t, x) => t + x.length, 0));
  let yer = 0;
  for (const p of parca) {
    hepsi.set(p, yer);
    yer += p.length;
  }
  return nesne("tree", hepsi);
}

export const satirlar = (s: string) =>
  s === "" ? [] : s.replace(/\n$/, "").split("\n");

/** `a`nın [b, s) satırları yerine `yeni` gelir. */
export interface Degisim {
  bas: number;
  son: number;
  yeni: string[];
}
export function fark(a: string[], b: string[]): Degisim[] {
  const t = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  const al = (i: number, j: number) => t[i]?.[j] ?? 0;
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      (t[i] as number[])[j] =
        a[i] === b[j]
          ? al(i + 1, j + 1) + 1
          : Math.max(al(i + 1, j), al(i, j + 1));
  const l: Degisim[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    const d: Degisim = { bas: i, son: i, yeni: [] };
    while (i < a.length || j < b.length) {
      if (i < a.length && j < b.length && a[i] === b[j]) break;
      if (i < a.length && (j >= b.length || al(i + 1, j) >= al(i, j + 1))) i++;
      else d.yeni.push(b[j++] as string);
    }
    d.son = i;
    l.push(d);
  }
  return l;
}

export const sayim = (eski: string, yeni: string) =>
  fark(satirlar(eski), satirlar(yeni)).reduce(
    (t, d) => ({ arti: t.arti + d.yeni.length, eksi: t.eksi + d.son - d.bas }),
    { arti: 0, eksi: 0 },
  );

/** `git diff` biçimi: her değişimin çevresinde üç satır. */
export function birlesikFark(
  yol: string,
  eski: string | undefined,
  yeni: string | undefined,
): string[] {
  const kisa = (s: string | undefined) =>
    s === undefined ? "0000000" : metinKimligi(s).slice(0, 7);
  const a = satirlar(eski ?? "");
  const b = satirlar(yeni ?? "");
  const l = [
    `diff --git a/${yol} b/${yol}`,
    ...(eski === undefined ? ["new file mode 100644"] : []),
    ...(yeni === undefined ? ["deleted file mode 100644"] : []),
    `index ${kisa(eski)}..${kisa(yeni)}${eski === undefined || yeni === undefined ? "" : " 100644"}`,
  ];
  const d = fark(a, b);
  if (!d.length) return l;
  l.push(eski === undefined ? "--- /dev/null" : `--- a/${yol}`);
  l.push(yeni === undefined ? "+++ /dev/null" : `+++ b/${yol}`);
  const kume: Degisim[][] = [];
  for (const x of d) {
    const son = kume.at(-1);
    if (son && x.bas - (son.at(-1)?.son ?? 0) <= 6) son.push(x);
    else kume.push([x]);
  }
  let kayma = 0;
  for (const k of kume) {
    const ilk = k[0] as Degisim;
    const son = k.at(-1) as Degisim;
    const bas = Math.max(0, ilk.bas - 3);
    const bit = Math.min(a.length, son.son + 3);
    const artan = k.reduce((t, x) => t + x.yeni.length - (x.son - x.bas), 0);
    const aralik = (b0: number, n: number) =>
      `${n ? b0 + 1 : b0}${n === 1 ? "" : `,${n}`}`;
    l.push(
      `@@ -${aralik(bas, bit - bas)} +${aralik(bas + kayma, bit - bas + artan)} @@`,
    );
    let i = bas;
    for (const x of k) {
      for (; i < x.bas; i++) l.push(` ${a[i]}`);
      for (; i < x.son; i++) l.push(`-${a[i]}`);
      l.push(...x.yeni.map((y) => `+${y}`));
    }
    for (; i < bit; i++) l.push(` ${a[i]}`);
    kayma += artan;
  }
  return l;
}

/** İki tarafın ortak atadan farkını birleştirir; aynı ya da bitişik satırlar farklı değiştiyse çakışma işaretlenir. */
export function ucluBirlestir(
  taban: string,
  biz: string,
  onlar: string,
  adlar: [biz: string, onlar: string],
): { metin: string; cakisma: boolean } {
  const t = satirlar(taban);
  const kuyruk = [
    ...fark(t, satirlar(biz)).map((d) => ({ ...d, kim: 0 })),
    ...fark(t, satirlar(onlar)).map((d) => ({ ...d, kim: 1 })),
  ].sort((x, y) => x.bas - y.bas || x.son - y.son || x.kim - y.kim);
  const l: string[] = [];
  let i = 0;
  let cakisma = false;
  while (kuyruk.length) {
    const k = [kuyruk.shift() as (typeof kuyruk)[number]];
    let son = k[0]?.son ?? 0;
    while (kuyruk[0] && kuyruk[0].bas <= son) {
      const x = kuyruk.shift() as (typeof kuyruk)[number];
      son = Math.max(son, x.son);
      k.push(x);
    }
    const bas = k[0]?.bas ?? 0;
    for (; i < bas; i++) l.push(t[i] as string);
    const taraf = (kim: number) => {
      const s: string[] = [];
      let j = bas;
      for (const x of k.filter((y) => y.kim === kim)) {
        for (; j < x.bas; j++) s.push(t[j] as string);
        s.push(...x.yeni);
        j = x.son;
      }
      for (; j < son; j++) s.push(t[j] as string);
      return s;
    };
    i = son;
    const a = taraf(0);
    const b = taraf(1);
    if (k.every((x) => x.kim === 0)) l.push(...a);
    else if (k.every((x) => x.kim === 1) || a.join("\n") === b.join("\n"))
      l.push(...b);
    else {
      // Başta ve sonda aynı olan satırlar çakışmanın dışına alınır.
      const on: string[] = [];
      while (a.length && b.length && a[0] === b[0]) {
        on.push(a.shift() as string);
        b.shift();
      }
      const arka: string[] = [];
      while (a.length && b.length && a.at(-1) === b.at(-1)) {
        arka.unshift(a.pop() as string);
        b.pop();
      }
      cakisma = true;
      l.push(
        ...on,
        `<<<<<<< ${adlar[0]}`,
        ...a,
        "=======",
        ...b,
        `>>>>>>> ${adlar[1]}`,
        ...arka,
      );
    }
  }
  for (; i < t.length; i++) l.push(t[i] as string);
  return { metin: l.length ? `${l.join("\n")}\n` : "", cakisma };
}
