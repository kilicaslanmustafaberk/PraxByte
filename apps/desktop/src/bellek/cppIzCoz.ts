/** C++ kayıt akışını (cppIzle.ts) çizim adımlarına çevirir (0.9.9). */
import { type CIzi, temelBoy } from "./cIzCoz.ts";
import type { Deger, Goruntu, Kutu } from "./tip.ts";

const ac = (s: string) => {
  // Kaçış bayt düzeyindedir; Türkçe harfler olduğu gibi gelir.
  return s.replace(/%([0-9a-f]{2})/g, (_, h: string) =>
    h === "0a" ? "\\n" : String.fromCharCode(Number.parseInt(h, 16)),
  );
};
/** Temel türün boyu kesindir; sınıf ve kapsayıcı türlerinde boy yazılmaz. */
const boyEki = (tur: string) => {
  const boy = temelBoy(tur);
  return boy ? { boy } : {};
};
interface Oge {
  ad: string;
  yer: string;
  deger: string;
}
const ogeler = (s: string): Oge[] =>
  s
    .slice(1)
    .split("\u001e")
    .filter(Boolean)
    .map((x) => {
      const [ad = "", yer = "", deger = ""] = x.split("\u001f");
      return { ad: ac(ad), yer, deger };
    });

export function cppIzCoz(akis: string, ayrinti = false): CIzi {
  const adimlar: Goruntu[] = [];
  const v: { ad: string; tur: string; yer: string; deger: string }[] = [];
  const cerceve: { ad: string; bas: number }[] = [];
  const kutular = new Map<string, { boy: number; deger: string; no: number }>();
  let gorunen: string[] = [];
  let canli = 0;
  let sinir = false;
  let kutuNo = 0;
  let o = "";

  const cek = (s: number, d?: string): Goruntu => {
    /** Adres → çizimdeki yer. Öğe adresi, içinde durduğu kutunun başıyla aynıysa kutu seçilir. */
    const yerler = new Map<string, string>();
    const kaydet = (yer: string, id: string) => {
      if (yer !== "0" && !yerler.has(yer)) yerler.set(yer, id);
    };
    for (const y of gorunen) {
      const k = kutular.get(y);
      if (!k) continue;
      kaydet(y, `h${k.no}`);
      if (k.deger[0] === "[")
        for (const [i, x] of ogeler(k.deger).entries())
          kaydet(x.yer, `h${k.no}[${i}]`);
    }
    v.slice(0, canli).forEach((x, i) => {
      if (!x.tur.endsWith("&")) kaydet(x.yer, `v${i}`);
    });
    v.slice(0, canli).forEach((x, i) => {
      if (x.deger[0] === "[" && !x.tur.endsWith("&"))
        for (const [k, y] of ogeler(x.deger).entries())
          kaydet(y.yer, `v${i}[${k}]`);
    });
    const deger = (id: string, ad: string, m: string): Deger => {
      if (m[0] === "*") {
        const y = m.slice(1);
        const hedef = yerler.get(y);
        return hedef
          ? { id, ad, deger: "", ok: hedef }
          : { id, ad, deger: `0x${Number(y).toString(16)}` };
      }
      return { id, ad, deger: ac(m.slice(1)) };
    };
    const ic = (id: string, m: string) =>
      ogeler(m).map((x, k) => ({
        ...deger(`${id}[${k}]`, x.ad, x.deger),
        ...(ayrinti && Number(x.yer) ? { adres: Number(x.yer) } : {}),
      }));
    const yatay = (m: string) => ogeler(m).every((x) => /^\d*$/.test(x.ad));
    return {
      s,
      o,
      c: cerceve
        .map((c, i) => ({
          ad: c.ad,
          l: v
            .slice(c.bas, cerceve[i + 1]?.bas ?? canli)
            .map((x, k) => ({ x, no: c.bas + k }))
            .map(({ x, no }) => {
              const id = `v${no}`;
              // Başvuru yeni bir yer değildir; bağlandığı değişkeni gösterir.
              const asil = x.tur.endsWith("&") ? yerler.get(x.yer) : undefined;
              const ek = ayrinti
                ? { adres: Number(x.yer), tip: x.tur, ...boyEki(x.tur) }
                : {};
              if (asil)
                return {
                  id,
                  ad: x.ad,
                  deger: "",
                  ok: asil,
                  tur: x.tur,
                  ...(ayrinti ? { tip: x.tur } : {}),
                };
              return x.deger[0] === "["
                ? {
                    ...ek,
                    id,
                    ad: x.ad,
                    deger: "",
                    tur: x.tur,
                    ic: ic(id, x.deger),
                    yatay: yatay(x.deger),
                  }
                : { ...deger(id, x.ad, x.deger), tur: x.tur, ...ek };
            }),
        }))
        .filter((c, i) => i > 0 || c.l.length),
      k: gorunen.flatMap((y): Kutu[] => {
        const k = kutular.get(y);
        if (!k) return [];
        const id = `h${k.no}`;
        const dizi = k.deger[0] === "[";
        return [
          {
            id,
            ad: `heap, ${k.boy} bayt`,
            yatay: dizi && yatay(k.deger),
            ic: dizi ? ic(id, k.deger) : [deger(`${id}.`, "", k.deger)],
            ...(ayrinti ? { adres: Number(y), boy: k.boy } : {}),
          },
        ];
      }),
      ...(d === undefined ? {} : { d }),
    };
  };

  akis.split("\u0001").forEach((p, sira) => {
    const son = p.indexOf("\u0002");
    if (son < 0) {
      if (!sira) o += p;
      return;
    }
    const [bas = "", ...l] = p.slice(0, son).split("|");
    if (bas === "L") sinir = true;
    if (bas === "P") canli = cerceve.pop()?.bas ?? 0;
    const adet = bas[0] === "S" ? bas.slice(1).split(";").map(Number) : null;
    if (adet) canli = adet[1] ?? 0;
    let d: string | undefined;
    for (const x of l) {
      const m = x.slice(1);
      const i = m.indexOf(";");
      const [ilk, kalan] = i < 0 ? [m, ""] : [m.slice(0, i), m.slice(i + 1)];
      if (x[0] === "C") cerceve.push({ ad: ilk, bas: canli });
      else if (x[0] === "V") {
        const a = kalan.split(";");
        const n = Number(ilk);
        v[n] = {
          ad: a[0] ?? "",
          tur: a[1] ?? "",
          yer: a[2] ?? "",
          deger: "=?",
        };
        canli = n + 1;
      } else if (x[0] === "v") {
        const y = v[Number(ilk)];
        if (y) y.deger = kalan;
      } else if (x[0] === "K") {
        const j = kalan.indexOf(";");
        kutular.set(ilk, {
          boy: Number(kalan.slice(0, j)),
          deger: kalan.slice(j + 1),
          no: kutular.get(ilk)?.no ?? ++kutuNo,
        });
      } else if (x[0] === "k") gorunen = m.split(",").filter(Boolean);
      else if (x[0] === "D") d = ac(m);
    }
    if (adet) adimlar.push(cek(adet[0] ?? 0, d));
    o += p.slice(son + 1);
  });
  return { adimlar, cikti: o, sinir };
}
