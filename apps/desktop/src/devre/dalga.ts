/** Sanal osiloskobun hesapları (0128). Kaynak, benzetimin kaydettiği bacak düzeyleridir; olmayan fiziksel etki eklenmez. */
import type { Bacak } from "./tip.ts";

export interface Nokta {
  ms: number;
  /** Volt; boştaki uç için null. */
  v: number | null;
}
export interface Olculer {
  enAz: number;
  enCok: number;
  ortalama: number;
  /** Hertz; en az iki yükselen kenar yoksa null. */
  siklik: number | null;
  /** 0–1. */
  gorev: number | null;
}
/** Kartın sabit sıklıkları: PWM 490 Hz, 5 ve 6 numaralı bacaklarda 980 Hz; servo 50 Hz. */
export interface Dalga {
  f: number;
  oran: number;
  tur: "pwm" | "servo" | "ses";
}
export function hizliDalga(no: number, b: Bacak | undefined): Dalga | null {
  if (!b || b.kip !== "cikis") return null;
  if (b.aci !== undefined)
    // Servo kütüphanesinin varsayılanı: 0° için 544 µs, 180° için 2400 µs; 20 ms'de bir.
    return {
      f: 50,
      oran: (544 + (b.aci / 180) * (2400 - 544)) / 20_000,
      tur: "servo",
    };
  if (b.ses) return { f: b.ses, oran: 0.5, tur: "ses" };
  if (b.oran > 0 && b.oran < 1)
    return { f: no === 5 || no === 6 ? 980 : 490, oran: b.oran, tur: "pwm" };
  return null;
}
/** Sıklığı bilinen kare dalganın `sure` ms'lik görüntüsü. */
export function dalgaNoktalari(d: Dalga, sure: number): Nokta[] {
  const T = 1000 / d.f;
  const l: Nokta[] = [];
  for (let t = 0; t < sure; t += T) {
    l.push({ ms: t, v: 5 }, { ms: t + T * d.oran, v: 0 });
    if (l.length > 4000) break;
  }
  return l;
}
/** Yarım gerilimi geçen kenarlardan sıklık ve görev döngüsü; düzey, bir sonraki kayda kadar sürer. */
export function olc(l: readonly Nokta[], son: number): Olculer | null {
  const v = l.flatMap((n) => (n.v === null ? [] : [n.v]));
  if (!v.length) return null;
  let [enAz, enCok] = [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];
  for (const x of v) {
    enAz = Math.min(enAz, x);
    enCok = Math.max(enCok, x);
  }
  let [alan, sure] = [0, 0];
  const cikis: number[] = [];
  const inis: number[] = [];
  const esik = (enAz + enCok) / 2;
  l.forEach((n, i) => {
    const dt = Math.max(0, (l[i + 1]?.ms ?? son) - n.ms);
    if (n.v !== null) {
      alan += n.v * dt;
      sure += dt;
    }
    const o = l[i - 1]?.v;
    // 1 V'tan küçük salınım kenar sayılmaz.
    if (o == null || n.v === null || enCok - enAz < 1) return;
    if (o < esik && n.v >= esik) cikis.push(n.ms);
    if (o >= esik && n.v < esik) inis.push(n.ms);
  });
  const [ilk, sonu] = [cikis[0], cikis.at(-1)];
  let siklik: number | null = null;
  let gorev: number | null = null;
  if (ilk !== undefined && sonu !== undefined && sonu > ilk) {
    siklik = ((cikis.length - 1) * 1000) / (sonu - ilk);
    let yuksek = 0;
    cikis.slice(0, -1).forEach((c) => {
      yuksek += (inis.find((x) => x > c) ?? sonu) - c;
    });
    gorev = yuksek / (sonu - ilk);
  }
  return {
    enAz,
    enCok,
    ortalama: sure ? alan / sure : (v.at(-1) ?? 0),
    siklik,
    gorev,
  };
}
/** Basamaklı çizgi: düzey bir sonraki kayda kadar aynı kalır. Boşta kalan aralık çizilmez. */
export function yol(
  l: readonly Nokta[],
  son: number,
  X: (ms: number) => number,
  Y: (v: number) => number,
): string {
  let y = "";
  let onceki: number | null = null;
  l.forEach((n, i) => {
    if (n.v !== null) {
      const [a, b] = [X(n.ms), X(l[i + 1]?.ms ?? son)];
      y += `${onceki === null ? "M" : "L"}${a.toFixed(1)} ${Y(n.v).toFixed(1)}H${b.toFixed(1)}`;
    }
    onceki = n.v;
  });
  return y;
}
