/**
 * 0.7.11C: adım izleme tablosundan tur sayısını ve koşul sonucunu çıkarır. Kod çalıştırmaz;
 * yalnız derste hazır duran adımların sırasını okur (sıra `cpp-izleme.mjs` ile gerçek programla
 * karşılaştırılmıştır). Emin olunamayan yerde bilgi verilmez.
 */
import type { Trace } from "./types.ts";

export interface KosulBilgisi {
  kosul: string;
  /** Değişkenlerin yerine değerleri konmuş hâli; güvenle yazılamıyorsa yok. */
  degerli?: string;
  sonuc: boolean;
}

export interface TurBilgisi {
  /** Döngü başlığının satırı (0 tabanlı). */
  satir: number;
  tur: number;
}

export interface AdimBilgisi {
  kosul?: KosulBilgisi;
  /** Dıştan içe, bu adımın içinde olduğu döngüler. */
  turlar: TurBilgisi[];
}

const girinti = (s: string) => s.length - s.trimStart().length;

/** `for`, `while` ya da `if` başlığındaki koşul metni; yoksa `null`. */
export function kosulMetni(
  satir: string,
): { tur: string; kosul: string } | null {
  const m = /^\s*(?:\}\s*)?(?:else\s+)?(for|while|if)\s*\((.*)\)\s*\{\s*$/.exec(
    satir,
  );
  if (!m?.[1] || m[2] === undefined) return null;
  if (m[1] !== "for") return { tur: m[1], kosul: m[2].trim() };
  const p = m[2].split(";");
  // Aralık tabanlı for (a : v) koşul taşımaz.
  return p.length === 3
    ? { tur: "for", kosul: (p[1] ?? "").trim() }
    : { tur: "for", kosul: "" };
}

/** Bloğun kapandığı satır; başlıkla aynı girintideki ilk `}`. */
function blokSonu(kod: string[], bas: number): number {
  const g = girinti(kod[bas] ?? "");
  for (let i = bas + 1; i < kod.length; i++) {
    const s = kod[i] ?? "";
    if (s.trim().startsWith("}") && girinti(s) === g) return i;
  }
  return bas;
}

const DEGER = /^(?:-?\d+(?:\.\d+)?|true|false|'(?:\\.|[^'\\])')$/;

/** Koşuldaki adların yerine değerlerini koyar; bir ad bilinmiyorsa `undefined`. */
export function degerliKosul(
  kosul: string,
  vars: Record<string, string>,
): string | undefined {
  // Çağrı, üye, indis, atama ve değer değiştiren işlemler metin değiştirerek gösterilemez.
  if (
    /[A-Za-z_]\w*\s*\(|[.[\]"&](?!&)|\+\+|--|<<|>>|::|->|(?<![=!<>])=(?!=)/.test(
      kosul.replaceAll("&&", " "),
    )
  )
    return undefined;
  let tamam = true;
  let degisti = false;
  const s = kosul.replace(/'(?:\\.|[^'\\])'|\b[A-Za-z_]\w*\b/g, (ad) => {
    if (ad.startsWith("'") || ad === "true" || ad === "false") return ad;
    const v = vars[ad];
    if (v === undefined || !DEGER.test(v)) {
      tamam = false;
      return ad;
    }
    degisti = true;
    return v;
  });
  return tamam && degisti ? s : undefined;
}

export function izBilgisi(t: Trace): AdimBilgisi[] {
  const { code, steps } = t;
  const donguler = code.flatMap((s, i) => {
    const k = kosulMetni(s);
    return k && k.tur !== "if" ? [{ bas: i, son: blokSonu(code, i) }] : [];
  });
  const tur = new Map<number, number>();
  return steps.map((st, i) => {
    const satir = st.line;
    if (satir === null) return { turlar: [] };
    const sonraki = steps[i + 1]?.line ?? null;
    const onceki = steps[i - 1]?.line ?? null;
    const baslik = kosulMetni(code[satir] ?? "");
    // Bloğa girildiyse bir sonraki adım hemen alttaki satırdadır.
    const girildi = sonraki === satir + 1;
    const dongu = donguler.find((d) => d.bas === satir);
    if (dongu) {
      const devam =
        onceki !== null && onceki >= dongu.bas && onceki <= dongu.son;
      const n = devam ? (tur.get(satir) ?? 0) : 0;
      tur.set(satir, girildi ? n + 1 : n);
    }
    const turlar = donguler
      .filter(
        (d) =>
          (satir > d.bas && satir < d.son && (tur.get(d.bas) ?? 0) > 0) ||
          (d.bas === satir && girildi),
      )
      .map((d) => ({ satir: d.bas, tur: tur.get(d.bas) ?? 0 }));
    // Son adımdaki döngü başlığı koşul yanlış olduğu için son adımdır; if için bu bilinemez.
    if (!baslik?.kosul || (sonraki === null && !dongu)) return { turlar };
    const degerli = degerliKosul(baslik.kosul, st.vars);
    return {
      turlar,
      kosul: {
        kosul: baslik.kosul,
        ...(degerli ? { degerli } : {}),
        sonuc: girildi,
      },
    };
  });
}
