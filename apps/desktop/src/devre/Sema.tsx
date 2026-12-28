import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { cev } from "../dil";
import { parcaAdi } from "./bulgular";
import {
  alandakiler,
  BOY,
  cogalt,
  EN,
  IZGARA,
  topluSil,
  topluTasi,
} from "./duzen";
import {
  disCizgi,
  kabloAdi,
  kabloEni,
  kabloTuru,
  turRengi,
  yeniKablo,
} from "./kablo";
import {
  akimYaz,
  buyukSayi,
  motorHizi,
  PARCALAR,
  ROLE_ESIGI,
  sayiYaz,
} from "./parcalar";
import type { Bacaklar, Cozum, Devre, Kablo, Parca } from "./tip";
import "./devre.css";

/** Ucun devredeki yeri ve kablonun parçadan çıkış yönü. */
function ucYeri(d: Devre, uc: string) {
  const [id = "", ad = ""] = uc.split(".");
  const p = d.parcalar.find((x) => x.id === id);
  const u = p && PARCALAR[p.tur].uclar.find((x) => x.ad === ad);
  if (!p || !u) return null;
  const b = PARCALAR[p.tur];
  const yon =
    u.x === 0 ? [-1, 0] : u.x === b.w ? [1, 0] : u.y === 0 ? [0, -1] : [0, 1];
  return { x: p.x + u.x, y: p.y + u.y, yon: yon as [number, number] };
}
type Nokta = readonly [number, number];
/** Yolun uzunluğu, dönüş sayısı ve üzerinden geçtiği parçalar; küçük olan daha iyidir. */
function yolBedeli(d: Devre, l: Nokta[]): number {
  let bedel = 0;
  for (let i = 1; i < l.length; i++) {
    const [a, b] = [l[i - 1] as Nokta, l[i] as Nokta];
    const uzun = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
    if (!uzun) continue;
    bedel += uzun + 12;
    for (const p of d.parcalar) {
      const k = PARCALAR[p.tur];
      if (
        Math.max(a[0], b[0]) > p.x + 2 &&
        Math.min(a[0], b[0]) < p.x + k.w - 2 &&
        Math.max(a[1], b[1]) > p.y + 2 &&
        Math.min(a[1], b[1]) < p.y + k.h - 2
      )
        bedel += 2000;
    }
  }
  return bedel;
}
/** Kabloyu dik köşelerle, parçaların üzerinden geçmeden çizer. `no` paralel kabloları birbirinden ayırır. */
function kabloYolu(d: Devre, k: Kablo, no: number): string {
  const [p, q] = [ucYeri(d, k.a), ucYeri(d, k.b)];
  if (!p || !q) return "";
  const pay = (n: number) => 10 + ((n * 2) % 5) * 4;
  const [m, n] = [pay(no), pay(no + 1)];
  const p1: Nokta = [p.x + p.yon[0] * m, p.y + p.yon[1] * m];
  const q1: Nokta = [q.x + q.yon[0] * n, q.y + q.yon[1] * n];
  const [bas, son]: Nokta[] = [
    [p.x, p.y],
    [q.x, q.y],
  ] as const;
  if (k.orta) {
    const [x, y] = k.orta;
    const l = [bas, p1, [x, p1[1]], [x, y], [q1[0], y], q1, son] as Nokta[];
    return `M${l.map((n) => n.join(" ")).join("L")}`;
  }
  const xler = [p1[0], q1[0], (p1[0] + q1[0]) / 2];
  const yler = [p1[1], q1[1], (p1[1] + q1[1]) / 2];
  for (const x of d.parcalar) {
    const k = PARCALAR[x.tur];
    xler.push(x.x - m, x.x + k.w + m);
    yler.push(x.y - m - 8, x.y + k.h + m + 14);
  }
  const adaylar: Nokta[][] = [
    ...xler.map((x): Nokta[] => [
      [x, p1[1]],
      [x, q1[1]],
    ]),
    ...yler.map((y): Nokta[] => [
      [p1[0], y],
      [q1[0], y],
    ]),
  ].map((orta) => [bas as Nokta, p1, ...orta, q1, son as Nokta]);
  // Aynı doğru üzerindeki iki uç dümdüz bağlanır.
  if (p.y === q.y || p.x === q.x) adaylar.push([bas as Nokta, son as Nokta]);
  let [iyi, enAz] = [adaylar[0] as Nokta[], Number.POSITIVE_INFINITY];
  for (const l of adaylar) {
    const u = yolBedeli(d, l);
    if (u < enAz) [iyi, enAz] = [l, u];
  }
  return `M${iyi.map((x) => x.join(" ")).join("L")}`;
}
/** Yedi parçanın çizimi; 40 × 70 alan. */
export const PARCA_YOLU: Record<string, string> = {
  a: "M8 4H32L28 10H12Z",
  b: "M34 6V32L30 35L28 31V11Z",
  c: "M34 38V64L28 59V39L30 35Z",
  d: "M8 66H32L28 60H12Z",
  e: "M6 38V64L12 59V39L10 35Z",
  f: "M6 6V32L10 35L12 31V11Z",
  g: "M12 32H28L31 35L28 38H12L9 35Z",
  dp: "M38 62h5v5h-5z",
};
export function Rakam(p: { id: string; cozum: Cozum | null }) {
  return Object.entries(PARCA_YOLU).map(([uc, d]) => {
    const i = p.cozum?.parcalar[`${p.id}.${uc}`]?.akim ?? 0;
    return (
      <path
        key={uc}
        d={d}
        className="pb-dv-parcacik"
        style={{ fillOpacity: 0.12 + 0.88 * Math.min(1, i / 0.012) ** 0.5 }}
      />
    );
  });
}
/** Üç rengin akımından ekrandaki karışım; hiçbiri yanmıyorsa null. */
export function rgbRengi(id: string, c: Cozum | null): string | null {
  const l = ["r", "g", "b"].map((u) =>
    Math.min(1, Math.max(0, (c?.parcalar[`${id}.${u}`]?.akim ?? 0) / 0.013)),
  );
  const enCok = Math.max(...l);
  if (enCok < 0.02) return null;
  return `rgb(${l.map((x) => Math.round(255 * (x / enCok) ** 0.45)).join(" ")} / ${0.35 + 0.65 * enCok ** 0.5})`;
}

export function Govde(p: {
  p: Parca;
  cozum: Cozum | null;
  bacaklar: Bacaklar;
  devre: Devre;
}) {
  const { p: x, cozum } = p;
  const s = cozum?.parcalar[x.id];
  const { w, h } = PARCALAR[x.tur];
  switch (x.tur) {
    case "pil":
      return (
        <>
          <rect
            className="pb-dv-pil"
            x={6}
            y={6}
            width={w - 12}
            height={28}
            rx={4}
          />
          <rect
            className="pb-dv-pil-uc"
            x={6}
            y={6}
            width={18}
            height={28}
            rx={4}
          />
          <text x={15} y={25} className="pb-dv-kutup">
            +
          </text>
          <text x={w - 16} y={25} className="pb-dv-kutup">
            −
          </text>
          <text
            x={w / 2 + 4}
            y={24}
            className="pb-dv-govde-yazi"
          >{`${sayiYaz(x.deger)} V`}</text>
        </>
      );
    case "direnc":
      return (
        <>
          <path className="pb-dv-tel" d={`M0 20H16M${w - 16} 20H${w}`} />
          <rect
            className="pb-dv-direnc"
            x={16}
            y={11}
            width={w - 32}
            height={18}
            rx={7}
          />
          <path className="pb-dv-bant" d="M28 11V29M38 11V29M48 11V29" />
        </>
      );
    case "led": {
      const parlak = Math.min(1, Math.max(0, (s?.akim ?? 0) / 0.02));
      const yandi = (s?.akim ?? 0) > 0.03;
      return (
        <g data-renk={x.renk ?? "kirmizi"} className="pb-dv-led">
          <path className="pb-dv-tel" d={`M0 20H16M44 20H${w}`} />
          {parlak > 0.01 && (
            <circle
              className="pb-dv-isik"
              cx={30}
              cy={18}
              r={14 + 16 * parlak ** 0.5}
              opacity={0.15 + 0.45 * parlak ** 0.5}
            />
          )}
          <path
            className="pb-dv-led-govde"
            d="M18 28V16a12 12 0 0 1 24 0V28z"
            style={{ fillOpacity: 0.35 + 0.65 * parlak ** 0.5 }}
          />
          <path className="pb-dv-led-taban" d="M16 28H44" />
          {yandi && (
            <path className="pb-dv-yanik" d="M21 10L39 28M39 10L21 28" />
          )}
        </g>
      );
    }
    case "anahtar":
      return (
        <>
          <path className="pb-dv-tel" d={`M0 20H20M${w - 20} 20H${w}`} />
          <circle className="pb-dv-nokta" cx={20} cy={20} r={3} />
          <circle className="pb-dv-nokta" cx={w - 20} cy={20} r={3} />
          <path
            className="pb-dv-kol"
            d={x.basili ? `M20 20H${w - 20}` : `M20 20L${w - 24} 4`}
          />
        </>
      );
    case "buton":
      return (
        <>
          <path className="pb-dv-tel" d={`M0 20H20M${w - 20} 20H${w}`} />
          <rect
            className="pb-dv-kutu"
            x={18}
            y={2}
            width={w - 36}
            height={36}
            rx={4}
          />
          <circle
            className="pb-dv-dugme"
            cx={w / 2}
            cy={20}
            r={x.basili ? 9 : 12}
            data-basili={x.basili || undefined}
          />
        </>
      );
    case "pot": {
      const a = (-135 + (270 * x.deger) / 100) * (Math.PI / 180);
      return (
        <>
          <path
            className="pb-dv-tel"
            d={`M0 40H20M${w - 20} 40H${w}M40 48V60`}
          />
          <circle className="pb-dv-kutu" cx={40} cy={26} r={24} />
          <circle className="pb-dv-dugme" cx={40} cy={26} r={14} />
          <path
            className="pb-dv-kol"
            d={`M40 26L${40 + 18 * Math.sin(a)} ${26 - 18 * Math.cos(a)}`}
          />
        </>
      );
    }
    case "ldr":
      return (
        <>
          <path className="pb-dv-tel" d={`M0 20H22M${w - 22} 20H${w}`} />
          <circle className="pb-dv-kutu" cx={40} cy={20} r={18} />
          <path className="pb-dv-bant" d="M30 12H50V17H30V22H50V27H30" />
        </>
      );
    case "sicaklik":
      return (
        <>
          <path className="pb-dv-tel" d="M20 40V60M40 40V60M60 40V60" />
          <path className="pb-dv-siyah" d="M12 42V18a28 18 0 0 1 56 0V42z" />
          <text
            x={40}
            y={32}
            className="pb-dv-acik-yazi"
          >{`${sayiYaz(x.deger)}°`}</text>
        </>
      );
    case "kondansator": {
      const dolu = Math.min(1, Math.max(0, (s?.gerilim ?? 0) / 9));
      return (
        <>
          <path className="pb-dv-tel" d={`M0 20H16M44 20H${w}`} />
          <rect
            className="pb-dv-siyah"
            x={16}
            y={2}
            width={28}
            height={36}
            rx={4}
          />
          <rect
            className="pb-dv-doluluk"
            x={19}
            y={35 - 30 * dolu}
            width={18}
            height={30 * dolu}
          />
          <text x={41} y={24} className="pb-dv-acik-yazi">
            −
          </text>
        </>
      );
    }
    case "diyot":
      return (
        <>
          <path className="pb-dv-tel" d={`M0 20H${w}`} />
          <path className="pb-dv-kol" d="M30 8V32L50 20zM50 8V32" />
        </>
      );
    case "transistor":
      return (
        <>
          <path className="pb-dv-tel" d="M0 40H18M40 0V20M40 60V48" />
          <circle className="pb-dv-kutu" cx={34} cy={34} r={20} />
          <path
            className="pb-dv-kol"
            d="M24 22V46M24 30L40 20M24 38L40 48M33 48L40 48L37 41"
          />
        </>
      );
    case "zil": {
      const bag = p.devre.parcalar.find((y) => y.tur === "arduino");
      const no = bag && bagliBacak(p.devre, `${x.id}.a`, bag.id);
      const ses = no != null ? p.bacaklar[no]?.ses : undefined;
      return (
        <>
          <path className="pb-dv-tel" d="M20 46V60M40 46V60" />
          <circle className="pb-dv-siyah" cx={30} cy={26} r={24} />
          <circle className="pb-dv-nokta" cx={30} cy={26} r={4} />
          {ses && (
            <text x={30} y={-8} className="pb-dv-etiket">{`${ses} Hz`}</text>
          )}
        </>
      );
    }
    case "servo": {
      const kart = p.devre.parcalar.find((y) => y.tur === "arduino");
      const no = kart && bagliBacak(p.devre, `${x.id}.s`, kart.id);
      const besli = !cozum || (s?.gerilim ?? 0) > 4.5;
      const aci =
        (besli && no != null ? p.bacaklar[no]?.aci : undefined) ?? null;
      return (
        <>
          <path className="pb-dv-tel" d="M20 88V100M40 88V100M60 88V100" />
          <rect
            className="pb-dv-servo"
            x={8}
            y={34}
            width={84}
            height={56}
            rx={5}
          />
          <g
            className="pb-dv-servo-kol"
            style={{ transform: `rotate(${90 - (aci ?? 90)}deg)` }}
          >
            <rect x={44} y={0} width={12} height={62} rx={6} />
          </g>
          <circle className="pb-dv-nokta" cx={50} cy={56} r={4} />
          <text x={78} y={82} className="pb-dv-acik-yazi">
            {aci === null ? "–" : `${aci}°`}
          </text>
        </>
      );
    }
    case "motor": {
      const hiz = motorHizi(s?.gerilim ?? 0);
      return (
        <>
          <path className="pb-dv-tel" d={`M0 30H14M66 30H${w}`} />
          <circle className="pb-dv-kutu" cx={40} cy={30} r={26} />
          <g
            className="pb-dv-pervane"
            data-doner={hiz !== 0 || undefined}
            style={
              hiz
                ? {
                    animationDuration: `${Math.min(4, 60 / Math.abs(hiz))}s`,
                    animationDirection: hiz < 0 ? "reverse" : "normal",
                  }
                : undefined
            }
          >
            <path className="pb-dv-kol" d="M40 12V48M22 30H58" />
          </g>
          <text x={40} y={35} className="pb-dv-etiket">
            M
          </text>
        </>
      );
    }
    case "role": {
      const cekti = Math.abs(s?.gerilim ?? 0) > ROLE_ESIGI;
      return (
        <>
          <rect
            className="pb-dv-kutu"
            x={4}
            y={8}
            width={w - 8}
            height={64}
            rx={5}
          />
          <path
            className="pb-dv-tel"
            d="M20 0V22M60 0V40M100 0V22M20 80V60M100 80V60"
          />
          <path
            className="pb-dv-bant"
            d="M20 60h12a6 6 0 0 1 14 0a6 6 0 0 1 14 0a6 6 0 0 1 14 0a6 6 0 0 1 14 0H100"
          />
          <circle className="pb-dv-nokta" cx={20} cy={24} r={3} />
          <circle className="pb-dv-nokta" cx={100} cy={24} r={3} />
          <circle className="pb-dv-nokta" cx={60} cy={42} r={3} />
          <path
            className="pb-dv-kol"
            d={cekti ? "M60 42L98 25" : "M60 42L22 25"}
          />
        </>
      );
    }
    case "pir":
      return (
        <>
          <path className="pb-dv-tel" d="M20 44V60M40 44V60M60 44V60" />
          <rect
            className="pb-dv-kutu"
            x={6}
            y={24}
            width={68}
            height={22}
            rx={3}
          />
          <path className="pb-dv-pir" d="M16 25a24 22 0 0 1 48 0z" />
          {x.deger > 0 && (
            <path
              className="pb-dv-kol"
              d="M4 14Q-4 22 4 30M76 14Q84 22 76 30"
            />
          )}
        </>
      );
    case "mesafe":
      return (
        <>
          <path
            className="pb-dv-tel"
            d="M20 46V60M40 46V60M60 46V60M80 46V60"
          />
          <rect
            className="pb-dv-servo"
            x={2}
            y={4}
            width={w - 4}
            height={44}
            rx={4}
          />
          <circle className="pb-dv-siyah" cx={26} cy={24} r={15} />
          <circle className="pb-dv-siyah" cx={74} cy={24} r={15} />
          <text x={50} y={42} className="pb-dv-acik-yazi">
            T E
          </text>
        </>
      );
    case "rgb": {
      const renk = rgbRengi(x.id, cozum);
      return (
        <>
          <path
            className="pb-dv-tel"
            d="M10 36V60M30 36V60M50 36V60M70 36V60"
          />
          {renk && <circle cx={40} cy={20} r={30} fill={renk} opacity={0.5} />}
          <path
            className="pb-dv-rgb"
            d="M8 38V22a32 20 0 0 1 64 0V38z"
            style={renk ? { fill: renk } : undefined}
          />
        </>
      );
    }
    case "gosterge":
      return (
        <>
          <path
            className="pb-dv-tel"
            d={PARCALAR.gosterge.uclar.map((u) => `M${u.x} 98V${h}`).join("")}
          />
          <rect
            className="pb-dv-siyah"
            x={0}
            y={0}
            width={w}
            height={98}
            rx={6}
          />
          <g transform="translate(66 8)">
            <Rakam id={x.id} cozum={cozum} />
          </g>
          {PARCALAR.gosterge.uclar.map((u) => (
            <text key={u.ad} x={u.x} y={94} className="pb-dv-acik-yazi">
              {u.ad}
            </text>
          ))}
        </>
      );
    case "arduino":
      return (
        <>
          <rect
            className="pb-dv-kart"
            x={0}
            y={0}
            width={w}
            height={h}
            rx={10}
          />
          <rect
            className="pb-dv-siyah"
            x={200}
            y={78}
            width={110}
            height={26}
            rx={3}
          />
          <text x={255} y={95} className="pb-dv-acik-yazi">
            ATmega328P
          </text>
          <rect
            className="pb-dv-usb"
            x={-10}
            y={40}
            width={44}
            height={36}
            rx={3}
          />
          <text x={70} y={100} className="pb-dv-kart-ad">
            Arduino Uno
          </text>
          <circle
            className="pb-dv-l13"
            cx={92}
            cy={52}
            r={5}
            data-acik={
              (cozum &&
                p.bacaklar[13]?.kip === "cikis" &&
                p.bacaklar[13].oran > 0) ||
              undefined
            }
          />
          <text x={104} y={56} className="pb-dv-kart-no" textAnchor="start">
            L
          </text>
          {PARCALAR.arduino.uclar.map((u) => (
            <text
              key={u.ad}
              x={u.x}
              y={u.y ? h - 12 : 22}
              className="pb-dv-kart-no"
            >
              {u.ad.startsWith("gnd")
                ? "G"
                : u.ad === "5v"
                  ? "5V"
                  : u.ad === "33"
                    ? "3V"
                    : u.ad}
            </text>
          ))}
        </>
      );
  }
}
/** Ucun kablolarla ulaştığı kart bacağının numarası. */
export function bagliBacak(d: Devre, uc: string, kart: string): number | null {
  const gorulen = new Set([uc]);
  for (const u of gorulen) {
    const m = new RegExp(`^${kart}\\.(A?)(\\d{1,2})$`).exec(u);
    if (m && u !== `${kart}.33`) return Number(m[2]) + (m[1] ? 14 : 0);
    for (const k of d.kablolar) {
      if (k.a === u) gorulen.add(k.b);
      if (k.b === u) gorulen.add(k.a);
    }
  }
  return null;
}

/** Parçanın yanında duran değer: ölçü yalnız benzetim sürerken yazılır. */
function etiket(x: Parca, c: Cozum | null): string {
  const s = c?.parcalar[x.id];
  const kendi =
    x.tur === "direnc"
      ? `${buyukSayi(x.deger)}Ω`
      : x.tur === "kondansator"
        ? `${x.deger} µF`
        : x.tur === "pot" || x.tur === "ldr"
          ? `%${x.deger}`
          : x.tur === "mesafe"
            ? `${x.deger} cm`
            : "";
  if (!s || x.tur === "arduino") return kendi;
  if (x.tur === "led" || x.tur === "direnc" || x.tur === "transistor")
    return [kendi, akimYaz(s.akim)].filter(Boolean).join(", ");
  if (x.tur === "motor") {
    const hiz = motorHizi(s.gerilim);
    return hiz
      ? cev("hız %{0}, {1}", Math.abs(hiz), hiz > 0 ? "↻" : "↺")
      : cev("duruyor");
  }
  if (x.tur === "role")
    return Math.abs(s.gerilim) > ROLE_ESIGI ? cev("çekti") : cev("bıraktı");
  if (x.tur === "kondansator") return `${kendi}, ${sayiYaz(s.gerilim)} V`;
  return kendi;
}
/** Ekran okuyucunun duyduğu durum. */
export function parcaDurumu(x: Parca, c: Cozum | null): string {
  const s = c?.parcalar[x.id];
  if (x.tur === "anahtar")
    return x.basili ? cev("kapalı, akım geçirir") : cev("açık, akım geçirmez");
  if (x.tur === "buton") return x.basili ? cev("basılı") : cev("basılı değil");
  if (x.tur === "pir") return x.deger ? cev("hareket var") : cev("hareket yok");
  if (s && x.tur === "role")
    return Math.abs(s.gerilim) > ROLE_ESIGI
      ? cev("çekti: ortak uç normalde açık uca bağlı")
      : cev("bıraktı: ortak uç normalde kapalı uca bağlı");
  if (!s) return etiket(x, null);
  if (x.tur === "led")
    return s.akim > 0.03
      ? cev("fazla akım geçiyor: {0}", akimYaz(s.akim))
      : s.akim > 0.0005
        ? cev("yanıyor, {0}", akimYaz(s.akim))
        : cev("sönük");
  return etiket(x, c);
}

export function Sema(p: {
  devre: Devre;
  cozum: Cozum | null;
  bacaklar?: Bacaklar;
  secili?: string | null;
  onSec?: (id: string | null) => void;
  /** Verilirse parçalar taşınır, silinir ve kablo çekilir. */
  onDegis?: (d: Devre, geri?: boolean) => void;
  onBasili: (id: string, basili: boolean) => void;
  /** Birlikte seçilen parçalar; ilk seçilen `secili` ile aynıdır. */
  grup?: readonly string[];
  onGrup?: (ids: string[]) => void;
  /** Seçili kablolar; sonuncusunun güzergâhı düzenlenir. */
  seciliKablolar?: readonly number[];
  onKablo?: (i: number | null, ekle?: boolean) => void;
  /** Çekilecek kablonun rengi; boşsa kendiliğinden. */
  yeniRenk?: string;
  /** Görünüm devrenin kapladığı alana yaklaşır. */
  sigdir?: boolean;
  /** Ölçü aracının iki ucu. */
  olcu?: string[] | null;
  onOlcu?: (uc: string) => void;
  ad: string;
}) {
  const { devre, cozum, onDegis } = p;
  const bacaklar = p.bacaklar ?? {};
  const svg = useRef<SVGSVGElement>(null);
  const [baslangic, setBaslangic] = useState<string | null>(null);
  const [imlec, setImlec] = useState<[number, number] | null>(null);
  const grup = p.grup ?? (p.secili ? [p.secili] : []);
  const [alan, setAlan] = useState<{
    a: [number, number];
    b: [number, number];
  } | null>(null);
  /** Sürükleme başındaki devre; her harekette buradan hesaplanır, böylece yuvarlama birikmez. */
  const tasi = useRef<{
    id: string;
    ids: readonly string[];
    ilk: Devre;
    bas: [number, number];
    oynadi: boolean;
    kaydi: boolean;
  } | null>(null);
  const cek = useRef<{ i: number; kaydi: boolean } | null>(null);
  useEffect(() => {
    if (!baslangic) return;
    const f = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setBaslangic(null);
    };
    window.addEventListener("keydown", f, true);
    return () => window.removeEventListener("keydown", f, true);
  }, [baslangic]);
  const nokta = (e: PointerEvent): [number, number] => {
    const m = svg.current?.getScreenCTM()?.inverse();
    if (!m) return [0, 0];
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return [q.x, q.y];
  };
  const sil = (ids: readonly string[]) => {
    onDegis?.(topluSil(devre, ids));
    p.onSec?.(null);
    p.onGrup?.([]);
  };
  const kabloOrta = (i: number, n: [number, number], geri: boolean) => {
    const yuvarla = (x: number, en: number) =>
      Math.max(10, Math.min(en - 10, Math.round(x / 10) * 10));
    onDegis?.(
      {
        ...devre,
        kablolar: devre.kablolar.map((k, y) =>
          y === i ? { ...k, orta: [yuvarla(n[0], EN), yuvarla(n[1], BOY)] } : k,
        ),
      },
      geri,
    );
    // Devre değişince kablo seçimi düşer; güzergâh sürerken seçim korunur.
    p.onKablo?.(i);
  };
  /** Güzergâh tutamağının yeri: elle verilen nokta ya da iki ucun ortası. */
  const seciliKablolar = p.seciliKablolar ?? [];
  const tutamak = (k: Kablo): [number, number] | null => {
    if (k.orta) return k.orta;
    const [a, b] = [ucYeri(devre, k.a), ucYeri(devre, k.b)];
    return a && b ? [(a.x + b.x) / 2, (a.y + b.y) / 2] : null;
  };
  const ucaBas = (uc: string) => {
    if (p.onOlcu) return p.onOlcu(uc);
    if (!onDegis) return;
    if (!baslangic) return setBaslangic(uc);
    if (
      baslangic !== uc &&
      !devre.kablolar.some(
        (k) =>
          (k.a === baslangic && k.b === uc) ||
          (k.b === baslangic && k.a === uc),
      )
    )
      onDegis({
        ...devre,
        kablolar: [...devre.kablolar, yeniKablo(baslangic, uc, p.yeniRenk)],
      });
    setBaslangic(null);
  };
  const tus = (x: Parca) => (e: KeyboardEvent) => {
    const bas = e.key === "Enter" || e.key === " ";
    if (bas) {
      e.preventDefault();
      p.onSec?.(x.id);
      if (x.tur === "anahtar" && !e.repeat) p.onBasili(x.id, !x.basili);
      if (x.tur === "buton" && !x.basili) p.onBasili(x.id, true);
      return;
    }
    if (!onDegis) return;
    const y = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    const ids = grup.includes(x.id) ? grup : [x.id];
    if (y) {
      e.preventDefault();
      onDegis(
        topluTasi(
          devre,
          ids,
          (y[0] as number) * IZGARA,
          (y[1] as number) * IZGARA,
        ),
      );
    } else if (e.key === "Delete") {
      e.preventDefault();
      sil(ids);
    } else if (e.key.toLowerCase() === "d" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      const c = cogalt(devre, ids);
      if (!c.yeni.length) return;
      onDegis(c.devre);
      p.onGrup?.(c.yeni);
      p.onSec?.(c.yeni[0] ?? null);
    } else if (e.key.toLowerCase() === "a" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      p.onGrup?.(devre.parcalar.map((q) => q.id));
    }
  };
  // Yalnız gösterilen devre içeriğine kadar kırpılır.
  const kutu =
    onDegis && !(p.sigdir && devre.parcalar.length)
      ? `0 0 ${EN} ${BOY}`
      : (() => {
          const xs = devre.parcalar.flatMap((q) => [
            q.x,
            q.x + PARCALAR[q.tur].w,
          ]);
          const ys = devre.parcalar.flatMap((q) => [
            q.y,
            q.y + PARCALAR[q.tur].h,
          ]);
          const [a, b] = [Math.min(...xs) - 50, Math.min(...ys) - 40];
          return `${a} ${b} ${Math.max(...xs) + 50 - a} ${Math.max(...ys) + 44 - b}`;
        })();
  // Sürükleme sürerken görünüm sabit kalır; yoksa çizim imlecin altından kayar.
  const sonKutu = useRef(kutu);
  if (!tasi.current && !cek.current && !alan) sonKutu.current = kutu;
  const bas = baslangic ? ucYeri(devre, baslangic) : null;
  return (
    // biome-ignore lint/a11y/useSemanticElements: SVG içinde fieldset kullanılamaz
    <svg
      ref={svg}
      className="pb-dv-sema"
      viewBox={sonKutu.current}
      role="group"
      aria-label={p.ad}
      data-duzen={onDegis ? "" : undefined}
      data-kablo-secili={seciliKablolar.length > 0 || undefined}
      onPointerMove={(e) => {
        const n = nokta(e);
        if (baslangic) setImlec(n);
        if (alan) return setAlan({ a: alan.a, b: n });
        if (cek.current) {
          kabloOrta(cek.current.i, n, !cek.current.kaydi);
          cek.current.kaydi = true;
          return;
        }
        const t = tasi.current;
        if (!t || !onDegis) return;
        const x = devre.parcalar.find((q) => q.id === t.id);
        if (!x) return;
        const [dx, dy] = [n[0] - t.bas[0], n[1] - t.bas[1]];
        if (!t.oynadi && Math.hypot(dx, dy) < 12) return;
        if (!t.oynadi && x.tur === "buton" && x.basili) p.onBasili(x.id, false);
        t.oynadi = true;
        const y = topluTasi(t.ilk, t.ids, dx, dy);
        const yeni = y.parcalar.find((q) => q.id === t.id);
        if (!yeni || (yeni.x === x.x && yeni.y === x.y)) return;
        // Bütün sürükleme tek geri alma adımıdır.
        onDegis(
          {
            parcalar: devre.parcalar.map((q) => {
              const k = y.parcalar.find((w) => w.id === q.id);
              return k ? { ...q, x: k.x, y: k.y } : q;
            }),
            kablolar: y.kablolar,
          },
          !t.kaydi,
        );
        t.kaydi = true;
      }}
      onPointerUp={() => {
        cek.current = null;
        if (alan) {
          const l = alandakiler(devre, alan.a, alan.b);
          setAlan(null);
          p.onGrup?.(l);
          p.onSec?.(l[0] ?? null);
          return;
        }
        const t = tasi.current;
        tasi.current = null;
        const x = t && devre.parcalar.find((q) => q.id === t.id);
        if (!x || !t) return;
        if (x.tur === "buton" && x.basili) p.onBasili(x.id, false);
        if (x.tur === "anahtar" && !t.oynadi) p.onBasili(x.id, !x.basili);
      }}
      onPointerLeave={() => {
        cek.current = null;
        setAlan(null);
        const t = tasi.current;
        tasi.current = null;
        const x = t && devre.parcalar.find((q) => q.id === t.id);
        if (x?.tur === "buton" && x.basili) p.onBasili(x.id, false);
      }}
      onPointerDown={(e) => {
        if (e.target === svg.current) {
          p.onSec?.(null);
          p.onGrup?.([]);
          p.onKablo?.(null);
          if (!baslangic && p.onGrup && !e.button) {
            const n = nokta(e);
            setAlan({ a: n, b: n });
          }
          setBaslangic(null);
        }
      }}
    >
      <title>{p.ad}</title>
      {devre.parcalar.map((x) => {
        const b = PARCALAR[x.tur];
        const e = etiket(x, cozum);
        const etkilesir = !!p.onSec || x.tur === "anahtar" || x.tur === "buton";
        const govde = (
          <Govde
            key="g"
            p={x}
            cozum={cozum}
            bacaklar={bacaklar}
            devre={devre}
          />
        );
        const ortak = {
          transform: `translate(${x.x} ${x.y})`,
          "aria-label": [parcaAdi(x), parcaDurumu(x, cozum)]
            .filter(Boolean)
            .join(", "),
        };
        const yazi = x.tur !== "arduino" && (
          <text
            x={b.w / 2}
            y={b.uclar.some((u) => u.y === b.h) ? -8 : b.h + 14}
            className="pb-dv-etiket"
          >
            {[x.id, e].filter(Boolean).join("  ")}
          </text>
        );
        return etkilesir ? (
          // biome-ignore lint/a11y/useSemanticElements: SVG içinde button öğesi yoktur
          <g
            key={x.id}
            {...ortak}
            className="pb-dv-parca"
            role="button"
            tabIndex={0}
            data-secili={p.secili === x.id || grup.includes(x.id) || undefined}
            aria-pressed={
              x.tur === "anahtar" || x.tur === "buton"
                ? !!x.basili
                : p.secili === x.id
            }
            onPointerDown={(ev) => {
              if (ev.button) return;
              if (p.onGrup && (ev.shiftKey || ev.ctrlKey)) {
                const l = grup.includes(x.id)
                  ? grup.filter((y) => y !== x.id)
                  : [...grup, x.id];
                p.onGrup(l);
                p.onSec?.(l[0] ?? null);
                return;
              }
              const ids = grup.includes(x.id) ? grup : [x.id];
              if (!grup.includes(x.id)) p.onGrup?.([x.id]);
              p.onSec?.(x.id);
              tasi.current = {
                id: x.id,
                ids,
                ilk: devre,
                bas: nokta(ev),
                oynadi: false,
                kaydi: false,
              };
              if (x.tur === "buton") p.onBasili(x.id, true);
            }}
            onKeyDown={tus(x)}
            onKeyUp={(ev) => {
              if ((ev.key === "Enter" || ev.key === " ") && x.tur === "buton")
                p.onBasili(x.id, false);
            }}
            onBlur={() => {
              if (x.tur === "buton" && x.basili) p.onBasili(x.id, false);
            }}
          >
            <rect
              className="pb-dv-alan"
              x={-6}
              y={-6}
              width={b.w + 12}
              height={b.h + 12}
              rx={8}
            />
            {govde}
            {yazi}
          </g>
        ) : (
          // biome-ignore lint/a11y/noInteractiveElementToNoninteractiveRole: SVG grubu etkileşimli değildir, tek resim olarak okunur
          <g key={x.id} {...ortak} role="img">
            {govde}
            {yazi}
          </g>
        );
      })}
      {devre.kablolar.map((k, i) => {
        const d = kabloYolu(devre, k, i);
        const tur = kabloTuru(devre, k, i);
        const renk = turRengi(tur);
        const secili = seciliKablolar.includes(i) || undefined;
        const en = kabloEni(k) + (secili ? 2 : 0);
        return (
          <g key={`${k.a}-${k.b}`} className="pb-dv-hat" data-secili={secili}>
            <path
              className="pb-dv-kablo-dis"
              style={{ stroke: disCizgi(renk), strokeWidth: en + 2 }}
              d={d}
            />
            <path
              className="pb-dv-kablo"
              data-tur={tur}
              data-secili={secili}
              style={{ stroke: renk, strokeWidth: en }}
              d={d}
            />
            {p.onKablo && onDegis && (
              // Klavyeyle kablo yandaki listeden seçilir.
              // biome-ignore lint/a11y/noStaticElementInteractions: klavye karşılığı kablo listesindedir
              <path
                className="pb-dv-kablo-alan"
                d={d}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  p.onSec?.(null);
                  p.onGrup?.([]);
                  p.onKablo?.(i, e.shiftKey || e.ctrlKey);
                }}
              >
                <title>{`${kabloAdi(k) ? `${kabloAdi(k)}: ` : ""}${k.a} – ${k.b}`}</title>
              </path>
            )}
          </g>
        );
      })}
      {devre.kablolar.map((k, i) => {
        const n = kabloAdi(k) && tutamak(k);
        return (
          n && (
            <text
              key={`ad-${k.a}-${k.b}`}
              className="pb-dv-kablo-ad"
              data-secili={seciliKablolar.includes(i) || undefined}
              x={n[0]}
              y={n[1] - 12}
            >
              {kabloAdi(k)}
            </text>
          )
        );
      })}
      {seciliKablolar.flatMap((i) => {
        const k = devre.kablolar[i];
        return [k?.a, k?.b].flatMap((u) => {
          const n = u && ucYeri(devre, u);
          return n
            ? [
                <circle
                  key={`halka-${i}-${u}`}
                  className="pb-dv-uc-halka"
                  cx={n.x}
                  cy={n.y}
                  r={11}
                />,
              ]
            : [];
        });
      })}
      {alan && (
        <rect
          className="pb-dv-secim"
          x={Math.min(alan.a[0], alan.b[0])}
          y={Math.min(alan.a[1], alan.b[1])}
          width={Math.abs(alan.a[0] - alan.b[0])}
          height={Math.abs(alan.a[1] - alan.b[1])}
        />
      )}
      {bas && imlec && (
        <path
          className="pb-dv-kablo"
          data-tur="yeni"
          d={`M${bas.x} ${bas.y}L${imlec[0]} ${imlec[1]}`}
        />
      )}
      {(onDegis || p.onOlcu) &&
        devre.parcalar.flatMap((x) =>
          PARCALAR[x.tur].uclar.map((u) => {
            const uc = `${x.id}.${u.ad}`;
            return (
              // Klavyeyle kablo, yandaki "Kablo ekle" alanından çekilir; onlarca uç sekme sırasına girmez.
              // biome-ignore lint/a11y/noStaticElementInteractions: klavye karşılığı yandaki alandadır
              <g
                key={uc}
                className="pb-dv-uc"
                transform={`translate(${x.x + u.x} ${x.y + u.y})`}
                data-secili={
                  baslangic === uc || p.olcu?.includes(uc) || undefined
                }
                onPointerDown={(e) => {
                  e.stopPropagation();
                  ucaBas(uc);
                }}
              >
                <title>{`${parcaAdi(x)}: ${u.uzun}${cozum ? `, ${sayiYaz(cozum.uclar[uc] ?? 0)} V` : ""}`}</title>
                <circle r={9} className="pb-dv-uc-alan" />
                <circle r={4.5} />
              </g>
            );
          }),
        )}
      {(() => {
        const i = seciliKablolar.at(-1) ?? -1;
        const k = devre.kablolar[i];
        const n = onDegis && k && tutamak(k);
        if (!n) return null;
        return (
          // biome-ignore lint/a11y/useSemanticElements: SVG içinde button öğesi yoktur
          <g
            className="pb-dv-tutamak"
            role="button"
            tabIndex={0}
            aria-label={cev("Kablo güzergâhı; ok tuşlarıyla taşı")}
            transform={`translate(${n[0]} ${n[1]})`}
            onPointerDown={(e) => {
              e.stopPropagation();
              cek.current = { i, kaydi: false };
            }}
            onKeyDown={(e) => {
              const y = {
                ArrowLeft: [-10, 0],
                ArrowRight: [10, 0],
                ArrowUp: [0, -10],
                ArrowDown: [0, 10],
              }[e.key];
              if (!y) return;
              e.preventDefault();
              kabloOrta(
                i,
                [n[0] + (y[0] as number), n[1] + (y[1] as number)],
                true,
              );
            }}
          >
            <circle r={9} />
          </g>
        );
      })()}
    </svg>
  );
}
