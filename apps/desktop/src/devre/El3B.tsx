import { useEffect, useRef, useState } from "react";
import { hareketAz } from "../app/gorunum";
import { cev } from "../dil";
import {
  elModeli,
  izdusum,
  KAMERA,
  type Kamera,
  kameradan,
  type Malzeme,
  normal,
  type V3,
} from "./elGeometrisi";

const [EN, BOY] = [520, 560];
/** Küçük bir servonun hızı: 60 dereceyi yaklaşık 0,1 saniyede döner. */
const HIZ = 600;
const RENK: Record<Malzeme, V3> = {
  avuc: [92, 112, 148],
  bogum: [176, 194, 222],
  eklem: [70, 84, 112],
  uc: [208, 220, 240],
  servo: [44, 92, 168],
  kol: [240, 240, 236],
};
const IP_RENGI = ["#e8a33d", "#5fd08a"];

function ciz(
  c: CanvasRenderingContext2D,
  aci: readonly [number, number],
  kapanma: readonly [number, number],
  k: Kamera,
) {
  const { yuzler, ipler } = elModeli(kapanma[0], kapanma[1], aci);
  const bak = kameradan(k);
  c.clearRect(0, 0, EN, BOY);
  const isler: { z: number; f: () => void }[] = [];
  for (const y of yuzler) {
    const n = y.n.map(bak);
    const nr = normal(n);
    const o = n.reduce((t, v): V3 => [t[0] + v[0], t[1] + v[1], t[2] + v[2]], [
      0, 0, 0,
    ] as V3);
    const m = n.length;
    // Kameraya arkasını dönen yüz çizilmez (perspektife göre).
    if ((nr[0] * -o[0]) / m + (nr[1] * -o[1]) / m + nr[2] * (42 - o[2] / m) < 0)
      continue;
    const isik =
      0.42 + 0.58 * Math.max(0, nr[0] * -0.35 + nr[1] * 0.45 + nr[2] * 0.82);
    const [r, g, b] = RENK[y.m].map((x) => Math.round(x * isik));
    isler.push({
      z: o[2] / m,
      f: () => {
        c.beginPath();
        for (const v of n) c.lineTo(...izdusum(v, EN, BOY, k.yakin));
        c.closePath();
        c.fillStyle = `rgb(${r} ${g} ${b})`;
        c.strokeStyle = c.fillStyle;
        c.fill();
        c.stroke();
      },
    });
  }
  for (const ip of ipler)
    ip.n.slice(1).forEach((v, i) => {
      const [a, b] = [bak(ip.n[i] as V3), bak(v)];
      isler.push({
        z: (a[2] + b[2]) / 2 + 1.1,
        f: () => {
          c.beginPath();
          c.moveTo(...izdusum(a, EN, BOY, k.yakin));
          c.lineTo(...izdusum(b, EN, BOY, k.yakin));
          c.strokeStyle = IP_RENGI[ip.servo] as string;
          c.lineWidth = 2;
          c.stroke();
          c.lineWidth = 0.7;
        },
      });
    });
  c.lineWidth = 0.7;
  c.lineJoin = "round";
  // Uzaktan yakına çizilir; yakındaki yüz uzaktakini örter.
  for (const x of isler.sort((a, b) => a.z - b.z)) x.f();
}

/** Üç boyutlu el: sürükleyince döner, artı ve eksiyle yaklaşır. Hareket servo hızıyla sınırlıdır. */
export function El3B(p: {
  /** Servolara yazılan açılar. */
  acilar: readonly [number, number];
  /** Açıdan kapanma oranı, 0–1. */
  kapanma: (aci: readonly [number, number]) => [number, number];
  ad: string;
}) {
  const tuval = useRef<HTMLCanvasElement>(null);
  const [kamera, setKamera] = useState(KAMERA);
  const simdi = useRef<[number, number]>([p.acilar[0], p.acilar[1]]);
  const cek = useRef<{ x: number; y: number; k: Kamera } | null>(null);
  const kapanma = useRef(p.kapanma);
  kapanma.current = p.kapanma;
  const [h0, h1] = p.acilar;
  useEffect(() => {
    const c = tuval.current?.getContext("2d");
    if (!c) return;
    const hedef = [h0, h1] as const;
    const durgun = hareketAz();
    let once = performance.now();
    let kare = 0;
    const adim = (t: number) => {
      const pay = durgun
        ? 360
        : (Math.min(60, Math.max(0, t - once)) / 1000) * HIZ;
      once = t;
      simdi.current = simdi.current.map((x, i) => {
        const f = (hedef[i] as number) - x;
        return Math.abs(f) <= pay
          ? (hedef[i] as number)
          : x + Math.sign(f) * pay;
      }) as [number, number];
      ciz(c, simdi.current, kapanma.current(simdi.current), kamera);
      if (simdi.current.some((x, i) => x !== hedef[i]))
        kare = requestAnimationFrame(adim);
    };
    adim(once);
    return () => cancelAnimationFrame(kare);
  }, [h0, h1, kamera]);
  // Yön değişince (servo ters takılı) açı aynı kalsa da el yeniden çizilir.
  const oran = p.kapanma([h0, h1]).join();
  // biome-ignore lint/correctness/useExhaustiveDependencies: yalnız oran değişince
  useEffect(() => {
    const c = tuval.current?.getContext("2d");
    if (c) ciz(c, simdi.current, kapanma.current(simdi.current), kamera);
  }, [oran]);
  const dondur = (yatay: number, dikey: number) =>
    setKamera((k) => ({
      ...k,
      yatay: k.yatay + yatay,
      dikey: Math.max(-80, Math.min(80, k.dikey + dikey)),
    }));
  const yaklas = (n: number) =>
    setKamera((k) => ({
      ...k,
      yakin: Math.max(0.6, Math.min(2.5, k.yakin * n)),
    }));
  return (
    <div className="pb-el3b">
      {/* biome-ignore lint/a11y/noInteractiveElementToNoninteractiveRole: tuval ok tuşlarıyla döner; adı ve durumu metinle verilir */}
      <canvas
        ref={tuval}
        width={EN}
        height={BOY}
        role="application"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: klavyeyle döndürülebilsin
        tabIndex={0}
        aria-label={p.ad}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          cek.current = { x: e.clientX, y: e.clientY, k: kamera };
        }}
        onPointerMove={(e) => {
          const s = cek.current;
          if (!s) return;
          setKamera({
            ...s.k,
            yatay: s.k.yatay + (e.clientX - s.x) * 0.5,
            dikey: Math.max(
              -80,
              Math.min(80, s.k.dikey + (e.clientY - s.y) * 0.5),
            ),
          });
        }}
        onPointerUp={() => {
          cek.current = null;
        }}
        onPointerCancel={() => {
          cek.current = null;
        }}
        onKeyDown={(e) => {
          const y = {
            ArrowLeft: [-10, 0],
            ArrowRight: [10, 0],
            ArrowUp: [0, -10],
            ArrowDown: [0, 10],
          }[e.key];
          if (y) {
            e.preventDefault();
            dondur(y[0] as number, y[1] as number);
          } else if (e.key === "+") yaklas(1.15);
          else if (e.key === "-") yaklas(1 / 1.15);
        }}
      />
      <div className="pb-el3b-kamera">
        {(
          [
            [cev("Avuç"), 0, 6],
            [cev("Yan"), -78, 6],
            [cev("Arka"), 180, 6],
          ] as const
        ).map(([ad, yatay, dikey]) => (
          <button
            key={ad}
            type="button"
            className="pb-button"
            onClick={() => setKamera((k) => ({ ...k, yatay, dikey }))}
          >
            {ad}
          </button>
        ))}
        <button
          type="button"
          className="pb-button"
          aria-label={cev("Yaklaştır")}
          onClick={() => yaklas(1.2)}
        >
          +
        </button>
        <button
          type="button"
          className="pb-button"
          aria-label={cev("Uzaklaştır")}
          onClick={() => yaklas(1 / 1.2)}
        >
          −
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => setKamera(KAMERA)}
        >
          {cev("İlk görünüm")}
        </button>
      </div>
    </div>
  );
}
