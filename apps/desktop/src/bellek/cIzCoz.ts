/** Kayıt akışını (cIzle.ts) çizim adımlarına çevirir (0.9.9). Değerler türlerine göre baytlardan okunur. */
import type { Deger, Goruntu } from "./tip.ts";

/** WebAssembly'deki (wasm32) boylar. */
const BOY: Record<string, number> = {
  char: 1,
  "signed char": 1,
  "unsigned char": 1,
  bool: 1,
  _Bool: 1,
  uint8_t: 1,
  int8_t: 1,
  short: 2,
  "unsigned short": 2,
  int16_t: 2,
  uint16_t: 2,
  int: 4,
  unsigned: 4,
  "unsigned int": 4,
  long: 4,
  "unsigned long": 4,
  size_t: 4,
  int32_t: 4,
  uint32_t: 4,
  float: 4,
  double: 8,
  "long long": 8,
  "unsigned long long": 8,
  int64_t: 8,
  uint64_t: 8,
};
/** Temel türün ya da işaretçinin wasm32 boyu; bilinmiyorsa 0. */
export const temelBoy = (t: string) => {
  const y = t.replace(/^const /, "");
  return y.endsWith("*") ? 4 : (BOY[y] ?? 0);
};
const ISARETSIZ = /unsigned|^size_t|^uint|bool|Bool/;
const HUCRE = 32;

interface Yer {
  ad: string;
  tur: string;
  yer: number;
  boy: number;
  /** İki boyutlu dizide bir satırın boyu. */
  ic: number;
}
interface Var extends Yer {
  b: Uint8Array;
  metin: string | null;
}
interface Blok {
  yer: number;
  boy: number;
  bos: boolean;
  b: Uint8Array;
  tur: string;
}
export interface CIzi {
  adimlar: Goruntu[];
  /** Programın kendi yazdığı. */
  cikti: string;
  /** Adım ya da kayıt sınırına gelindi; program orada durduruldu. */
  sinir: boolean;
}
const oku = (h: string) =>
  new Uint8Array((h.match(/../g) ?? []).map((v) => Number.parseInt(v, 16)));
const onalti = (n: number) => `0x${n.toString(16)}`;
const yazi = (b: Uint8Array) => new TextDecoder().decode(b);

/** `ayrinti` verilirse her yere gerçek adresi, boyu ve baytları da eklenir; ders kayıtları bunları taşımaz. */
export function cIzCoz(akis: string, ayrinti = false): CIzi {
  const adimlar: Goruntu[] = [];
  const yapilar = new Map<string, { boy: number; alan: Yer[] }>();
  const v: Var[] = [];
  const cerceve: { ad: string; bas: number }[] = [];
  const h: Blok[] = [];
  let canli = 0;
  let sinir = false;
  let o = "";

  const boyu = (t: string): number =>
    t.endsWith("*")
      ? 4
      : (BOY[t] ?? yapilar.get(t)?.boy ?? (t.startsWith("enum ") ? 4 : 0));
  const blokTuru = (b: Blok) => {
    for (const x of v.slice(0, canli)) {
      if (!/ \*$/.test(x.tur) || x.b.length < 4 || x.tur === "void *") continue;
      if (new DataView(x.b.buffer).getUint32(0, true) === b.yer)
        return x.tur.slice(0, -2);
    }
    for (const x of h) {
      const y = yapilar.get(x.tur);
      for (const a of y?.alan ?? [])
        if (
          / \*$/.test(a.tur) &&
          x.b.length >= a.yer + 4 &&
          new DataView(x.b.buffer).getUint32(a.yer, true) === b.yer
        )
          return a.tur.slice(0, -2);
    }
    return null;
  };
  const cek = (satir: number, ek: Partial<Goruntu>): Goruntu => {
    for (const b of h) b.tur = blokTuru(b) ?? b.tur;
    const yerler: { id: string; yer: number; boy: number }[] = [];
    /** Dizi ve struct içini hücrelere ayırır; tek değer için null. */
    const parcala = (
      id: string,
      tur: string,
      yer: number,
      boy: number,
      ic: number,
      b: Uint8Array,
      onAd = "",
      derin = 0,
    ): (Yer & { id: string; b: Uint8Array })[] | null => {
      if (tur.endsWith("[]")) {
        const e = tur.slice(0, -2);
        const eb = boyu(e);
        if (!eb) return [];
        const sut = ic ? ic / eb : 0;
        return Array.from(
          { length: Math.min(HUCRE, Math.floor(boy / eb)) },
          (_, i) => {
            const ad = sut ? `${Math.floor(i / sut)}][${i % sut}` : String(i);
            const p = i * eb;
            return {
              id: `${id}[${ad}]`,
              ad: onAd + ad,
              tur: e,
              yer: yer + p,
              boy: eb,
              ic: 0,
              b: b.slice(p, p + eb),
            };
          },
        ).flatMap((x) =>
          yapilar.has(e) && derin < 2
            ? (parcala(x.id, e, x.yer, eb, 0, x.b, `${x.ad}.`, derin + 1) ?? [])
            : [x],
        );
      }
      return (
        yapilar.get(tur)?.alan.flatMap((a) => {
          const x = {
            ...a,
            id: `${id}.${a.ad}`,
            ad: onAd + a.ad,
            yer: yer + a.yer,
            b: b.slice(a.yer, a.yer + a.boy),
          };
          // İçteki char dizisi tek yazı olarak okunur; öteki içler açılır.
          if (a.tur === "char[]" || derin > 1) return [x];
          return (
            parcala(
              x.id,
              a.tur,
              x.yer,
              a.boy,
              a.ic,
              x.b,
              `${x.ad}${a.tur.endsWith("[]") ? " " : "."}`,
              derin + 1,
            ) ?? [x]
          );
        }) ?? null
      );
    };
    const cizim = cerceve.map((c, i) => {
      const son = cerceve[i + 1]?.bas ?? canli;
      return {
        ad: c.ad,
        l: v.slice(c.bas, son).map((x, k) => {
          const id = `v${c.bas + k}`;
          const ic = parcala(id, x.tur, x.yer, x.boy, x.ic, x.b);
          yerler.push({ id, yer: x.yer, boy: x.boy });
          for (const y of ic ?? [])
            yerler.push({ id: y.id, yer: y.yer, boy: y.boy });
          return { x, id, ic };
        }),
      };
    });
    const kutular = h
      .map((b, i) => ({ b, id: `h${i + 1}` }))
      // Bırakılan yerin üstüne yenisi ayrıldıysa eskisi gösterilmez.
      .filter(
        ({ b }, i) =>
          !b.bos || !h.some((y, j) => j > i && !y.bos && y.yer === b.yer),
      )
      .map(({ b, id }) => {
        const tek = yapilar.has(b.tur) && yapilar.get(b.tur)?.boy === b.boy;
        const ic = b.bos
          ? []
          : (parcala(
              id,
              tek ? b.tur : `${b.tur || "unsigned char"}[]`,
              b.yer,
              b.boy,
              0,
              b.b,
            ) ?? []);
        yerler.push({ id, yer: b.yer, boy: b.boy });
        for (const x of ic.slice(tek ? 0 : 1))
          yerler.push({ id: x.id, yer: x.yer, boy: x.boy });
        const eb = boyu(b.tur) || 1;
        return {
          b,
          id,
          ic,
          tek,
          kalan: tek ? 0 : Math.max(0, Math.floor(b.boy / eb) - HUCRE),
        };
      });
    const deger = (
      x: Yer & { b: Uint8Array; id: string; metin?: string | null },
    ): Deger => ({ ...degerOku(x), ...ek_(x) });
    const ek_ = (x: Yer & { b: Uint8Array }): Partial<Deger> =>
      ayrinti
        ? {
            adres: x.yer,
            boy: x.boy,
            tip: x.tur,
            ham: Array.from(x.b.slice(0, 64), (n) =>
              n.toString(16).padStart(2, "0"),
            ).join(""),
          }
        : {};
    const degerOku = (
      x: Yer & { b: Uint8Array; id: string; metin?: string | null },
    ): Deger => {
      const { id, ad, tur, b } = x;
      if (!b.length || b.length < Math.min(x.boy, boyu(tur) || 1))
        return { id, ad, deger: "…" };
      if (b.every((n) => n === 0xa5)) return { id, ad, deger: "?" };
      const g = new DataView(b.buffer, b.byteOffset, b.length);
      if (tur.endsWith("*")) {
        const y = g.getUint32(0, true);
        if (!y) return { id, ad, deger: "NULL" };
        const uygun = yerler.filter((r) => r.yer === y);
        const e = boyu(tur.slice(0, tur.endsWith("**") ? -1 : -2));
        const hedef = uygun.find((r) => r.boy === e) ?? uygun[0];
        if (hedef) return { id, ad, deger: "", ok: hedef.id };
        return {
          id,
          ad,
          deger: x.metin != null ? `"${x.metin}"` : onalti(y),
        };
      }
      if (tur === "char[]") {
        const son = b.indexOf(0);
        return { id, ad, deger: `"${yazi(son < 0 ? b : b.slice(0, son))}"` };
      }
      if (tur === "char" || tur === "signed char") {
        const n = b[0] as number;
        return {
          id,
          ad,
          deger:
            n === 0
              ? "'\\0'"
              : n === 10
                ? "'\\n'"
                : n > 31 && n < 127
                  ? `'${String.fromCharCode(n)}'`
                  : String(g.getInt8(0)),
        };
      }
      if (tur === "float")
        return {
          id,
          ad,
          deger: String(Number(g.getFloat32(0, true).toPrecision(7))),
        };
      if (tur === "double")
        return { id, ad, deger: String(g.getFloat64(0, true)) };
      if (!boyu(tur)) return { id, ad, deger: "…" };
      const u = ISARETSIZ.test(tur);
      const n =
        b.length === 1
          ? u
            ? g.getUint8(0)
            : g.getInt8(0)
          : b.length === 2
            ? u
              ? g.getUint16(0, true)
              : g.getInt16(0, true)
            : b.length === 4
              ? u
                ? g.getUint32(0, true)
                : g.getInt32(0, true)
              : u
                ? g.getBigUint64(0, true)
                : g.getBigInt64(0, true);
      return { id, ad, deger: String(n) };
    };
    return {
      s: satir,
      o,
      c: cizim
        .filter((c, i) => i > 0 || c.l.length)
        .map((c) => ({
          ad: c.ad,
          l: c.l.map(({ x, id, ic }) =>
            ic
              ? {
                  id,
                  ad: x.ad,
                  deger: "",
                  tur: x.tur,
                  ic: ic.map(deger),
                  yatay: x.tur.endsWith("[]"),
                  ...ek_(x),
                }
              : { ...deger({ ...x, id }), tur: x.tur },
          ),
        })),
      k: kutular.map((k) => ({
        id: k.id,
        ad: `heap, ${k.b.boy} bayt`,
        yatay: !k.tek,
        ic: k.ic.map(deger),
        ...(k.kalan ? { kalan: k.kalan } : {}),
        ...(k.b.bos ? { bos: true } : {}),
        ...(ayrinti ? { adres: k.b.yer, boy: k.b.boy } : {}),
      })),
      ...ek,
    };
  };
  /** Dönüş değeri tek başına okunur; hedefi çizilen işaretçi adres olarak yazılır. */
  const donus = (tur: string, hex: string) => {
    const b = oku(hex);
    const t = tur.replace(/^const /, "");
    const g = new DataView(b.buffer);
    if (t.endsWith("*")) {
      const n = b.length === 4 ? g.getUint32(0, true) : 0;
      return n ? onalti(n) : "NULL";
    }
    if (t === "double" && b.length === 8) return String(g.getFloat64(0, true));
    if (t === "float" && b.length === 4)
      return String(Number(g.getFloat32(0, true).toPrecision(7)));
    if (t === "char" && (b[0] ?? 0) > 31 && (b[0] ?? 0) < 127)
      return `'${String.fromCharCode(b[0] as number)}'`;
    if (b.length === 4)
      return String(
        ISARETSIZ.test(t) ? g.getUint32(0, true) : g.getInt32(0, true),
      );
    if (b.length === 8 && BOY[t]) return String(g.getBigInt64(0, true));
    if (b.length === 1) return String(b[0]);
    return t;
  };
  const yama = (b: Uint8Array, off: number, y: Uint8Array) => {
    const c = new Uint8Array(Math.max(b.length, off + y.length));
    c.set(b);
    c.set(y, off);
    return c;
  };

  for (const p of akis.split("\u0001")) {
    const son = p.indexOf("\u0002");
    if (son < 0) {
      // İlk parça programın yazısıdır; sonu gelmemiş kayıt atılır.
      if (p === akis.split("\u0001", 1)[0]) o += p;
      continue;
    }
    const [bas = "", ...l] = p.slice(0, son).split("|");
    if (bas === "L") sinir = true;
    const adet = bas[0] === "S" ? bas.slice(1).split(";").map(Number) : null;
    if (adet) canli = adet[1] ?? 0;
    const ek: Partial<Goruntu> = {};
    let cik = false;
    for (const x of l) {
      const a = x.slice(1).split(";");
      const n = Number(a[0]);
      if (x[0] === "C") cerceve.push({ ad: a[0] ?? "", bas: canli });
      else if (x[0] === "V") {
        v[n] = {
          ad: a[1] ?? "",
          tur: a[2] ?? "",
          yer: Number(a[3]),
          boy: Number(a[4]),
          ic: Number(a[5]),
          b: new Uint8Array(),
          metin: null,
        };
        canli = n + 1;
      } else if (x[0] === "T")
        yapilar.set(a[0] ?? "", { boy: Number(a[1]), alan: [] });
      else if (x[0] === "A")
        [...yapilar.values()].at(-1)?.alan.push({
          ad: a[0] ?? "",
          tur: a[1] ?? "",
          yer: Number(a[2]),
          boy: Number(a[3]),
          ic: Number(a[4]),
        });
      else if (x[0] === "v") {
        const y = v[n];
        if (y) {
          y.b = yama(y.b, Number(a[1]), oku(a[2] ?? ""));
          y.metin = null;
        }
      } else if (x[0] === "s") {
        const y = v[n];
        if (y) y.metin = yazi(oku(a[1] ?? ""));
      } else if (x[0] === "H")
        h[n] = {
          yer: Number(a[1]),
          boy: Number(a[2]),
          bos: false,
          b: new Uint8Array(),
          tur: "",
        };
      else if (x[0] === "h") {
        const y = h[n];
        if (y) y.b = yama(y.b, Number(a[1]), oku(a[2] ?? ""));
      } else if (x[0] === "F") {
        const y = h[n];
        if (y) y.bos = true;
      } else if (x[0] === "X") ek.uyari = ["ciftFree", n + 1];
      else if (x[0] === "W") ek.uyari = ["bosaYazma", n + 1];
      else if (x[0] === "D") {
        ek.d = donus(a[0] ?? "", a[1] ?? "");
        cik = true;
      } else if (x[0] === "P") cik = true;
    }
    if (adet) adimlar.push(cek(adet[0] ?? 0, ek));
    if (cik) canli = cerceve.pop()?.bas ?? 0;
    o += p.slice(son + 1);
  }
  return { adimlar, cikti: o, sinir };
}
