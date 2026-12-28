import {
  type KeyboardEvent,
  type PointerEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { cev } from "../dil";
import { parcaAdi } from "./bulgular";
import {
  disCizgi,
  kabloAdi,
  kabloEni,
  kabloTuru,
  turRengi,
  yeniKablo,
} from "./kablo";
import { PARCALAR, sayiYaz } from "./parcalar";
import { Govde, parcaDurumu, Rakam, rgbRengi } from "./Sema";
import type { Bacaklar, Cozum, Devre, Parca } from "./tip";
import {
  ayniNokta,
  type Bacakli,
  type Delik,
  delikAdi,
  delikBul,
  delikYeri,
  disParca,
  disUc,
  genislik,
  grupUcu,
  RAYLAR,
  SATIRLAR,
  SOL,
  TAHTA_BOYU,
  type TahtaKablosu,
  tahtadaTasi,
  tahtaKablolari,
  yerles,
} from "./yerlesim";

const ARALIK = 20;
/** Kablonun tahta üstündeki yolu; dıştaki parçanın alt uçları gövdenin çevresinden dolanır. */
function yol(k: TahtaKablosu, no: number, kenarlar: Kenar[]): string {
  const sarkma = 26 + (no % 5) * 9;
  const [a, b] = k.a.delik && !k.b.delik ? [k.b, k.a] : [k.a, k.b];
  if (a.delik && b.delik) {
    const [mx, my] = [(a.x + b.x) / 2, (a.y + b.y) / 2];
    const yatay = Math.abs(a.x - b.x) > Math.abs(a.y - b.y);
    return yatay
      ? `M${a.x} ${a.y}Q${mx} ${my + sarkma} ${b.x} ${b.y}`
      : `M${a.x} ${a.y}Q${mx + sarkma} ${my} ${b.x} ${b.y}`;
  }
  const kapi = TAHTA_BOYU + 18 + (no % 7) * 6;
  if (!a.asagi)
    return `M${a.x} ${a.y}V${kapi + 8}C${a.x} ${kapi - 30} ${b.x} ${kapi + 10} ${b.x} ${b.y}`;
  const alt = a.y + 10 + (no % 8) * 5;
  return `M${a.x} ${a.y}V${alt}H${kenar(a.x, no, kenarlar)}V${kapi}C${kenar(a.x, no, kenarlar)} ${kapi - 30} ${b.x} ${kapi + 6} ${b.x} ${b.y}`;
}
/** Kablonun döndüğü boşluk; parça kenarlarının solunda kalır. */
type Kenar = [sol: number, sag: number];
function kenar(x: number, no: number, kenarlar: Kenar[]): number {
  const k = kenarlar.find(([a, b]) => x >= a && x <= b);
  if (!k) return x;
  const pay = 8 + (no % 6) * 5;
  return x - k[0] < k[1] - x ? k[0] - pay : k[1] + pay;
}

/** Tahtaya takılan parçanın çizimi; koordinatlar ilk ve son bacağın deliğine göredir. */
function Takili(p: {
  p: Parca;
  bacaklar: Bacakli[];
  cozum: Cozum | null;
  bacak: Bacaklar;
  devre: Devre;
}) {
  const { p: x, bacaklar, cozum } = p;
  const nokta = bacaklar.map((b) => ({ uc: b.uc, y: delikYeri(b.delik) }));
  const xs = nokta.map((n) => n.y[0]);
  const [sol, sag] = [Math.min(...xs), Math.max(...xs)];
  const yy = Math.min(...nokta.map((n) => n.y[1]));
  const orta = (sol + sag) / 2;
  const s = cozum?.parcalar[x.id];
  const ucX = (ad: string) =>
    nokta.find((n) => n.uc === `${x.id}.${ad}`)?.y[0] ?? orta;
  const teller = (tepe: number) => (
    <path
      className="pb-tb-bacak"
      d={nokta.map((n) => `M${n.y[0]} ${n.y[1]}V${tepe}`).join("")}
    />
  );
  switch (x.tur) {
    case "led": {
      const parlak = Math.min(1, Math.max(0, (s?.akim ?? 0) / 0.02)) ** 0.5;
      return (
        <g className="pb-dv-led" data-renk={x.renk ?? "kirmizi"}>
          {teller(yy - 14)}
          {parlak > 0.1 && (
            <circle
              className="pb-dv-isik"
              cx={orta}
              cy={yy - 22}
              r={16 + 14 * parlak}
              opacity={0.15 + 0.4 * parlak}
            />
          )}
          <circle
            className="pb-dv-led-govde"
            cx={orta}
            cy={yy - 22}
            r={13}
            style={{ fillOpacity: 0.4 + 0.6 * parlak }}
          />
          {/* Düz kenar eksi bacağın yanındadır. */}
          <path
            className="pb-dv-led-taban"
            d={`M${orta + (ucX("b") > orta ? 12 : -12)} ${yy - 30}v16`}
          />
          {(s?.akim ?? 0) > 0.03 && (
            <path
              className="pb-dv-yanik"
              d={`M${orta - 9} ${yy - 31}l18 18m0 -18l-18 18`}
            />
          )}
        </g>
      );
    }
    case "rgb": {
      const renk = rgbRengi(x.id, cozum);
      return (
        <>
          {teller(yy - 14)}
          {renk && (
            <circle cx={orta} cy={yy - 24} r={30} fill={renk} opacity={0.5} />
          )}
          <circle
            className="pb-dv-rgb"
            cx={orta}
            cy={yy - 24}
            r={17}
            style={renk ? { fill: renk } : undefined}
          />
        </>
      );
    }
    case "gosterge":
      return (
        <>
          <rect
            className="pb-dv-siyah"
            x={sol - 10}
            y={yy - 12}
            width={sag - sol + 20}
            height={Math.max(...nokta.map((n) => n.y[1])) - yy + 24}
            rx={5}
          />
          <g transform={`translate(${orta - 24} ${yy - 2}) scale(1.05 1.1)`}>
            <Rakam id={x.id} cozum={cozum} />
          </g>
        </>
      );
    case "direnc":
    case "diyot": {
      const ters = ucX("a") > ucX("b");
      return (
        <g
          transform={`translate(${ters ? sag : sol} ${yy - 15}) scale(${ters ? -0.75 : 0.75} .75)`}
        >
          <Govde p={x} cozum={cozum} bacaklar={p.bacak} devre={p.devre} />
        </g>
      );
    }
    case "anahtar":
      return (
        <>
          <rect
            className="pb-dv-siyah"
            x={sol - 8}
            y={yy - 26}
            width={sag - sol + 16}
            height={22}
            rx={3}
          />
          <rect
            className="pb-dv-dugme"
            data-basili={x.basili || undefined}
            x={x.basili ? orta : orta - 16}
            y={yy - 22}
            width={16}
            height={14}
            rx={2}
          />
          {teller(yy - 4)}
        </>
      );
    case "buton":
      return (
        <>
          {teller(yy - 6)}
          <rect
            className="pb-dv-kutu"
            x={sol - 2}
            y={yy - 38}
            width={sag - sol + 4}
            height={34}
            rx={4}
          />
          <circle
            className="pb-dv-dugme"
            data-basili={x.basili || undefined}
            cx={orta}
            cy={yy - 21}
            r={x.basili ? 9 : 12}
          />
        </>
      );
    case "pot": {
      const a = (-135 + (270 * x.deger) / 100) * (Math.PI / 180);
      return (
        <>
          {teller(yy - 8)}
          <circle className="pb-dv-kutu" cx={orta} cy={yy - 26} r={22} />
          <circle className="pb-dv-dugme" cx={orta} cy={yy - 26} r={12} />
          <path
            className="pb-dv-kol"
            d={`M${orta} ${yy - 26}l${16 * Math.sin(a)} ${-16 * Math.cos(a)}`}
          />
        </>
      );
    }
    case "ldr":
      return (
        <>
          {teller(yy - 10)}
          <circle className="pb-dv-kutu" cx={orta} cy={yy - 22} r={14} />
          <path
            className="pb-tb-ldr"
            d={`M${orta - 8} ${yy - 28}h16v4h-16v4h16v4h-16`}
          />
        </>
      );
    case "kondansator":
      return (
        <>
          {teller(yy - 10)}
          <rect
            className="pb-dv-siyah"
            x={orta - 14}
            y={yy - 44}
            width={28}
            height={36}
            rx={4}
          />
          <rect
            className="pb-dv-doluluk"
            x={orta - 10}
            y={yy - 12 - 28 * Math.min(1, Math.max(0, (s?.gerilim ?? 0) / 9))}
            width={12}
            height={28 * Math.min(1, Math.max(0, (s?.gerilim ?? 0) / 9))}
          />
          <text
            x={ucX("b") > orta ? orta + 9 : orta - 9}
            y={yy - 22}
            className="pb-dv-acik-yazi"
          >
            −
          </text>
        </>
      );
    default:
      // TMP36, transistör ve buzzer: üstten görünen siyah gövde.
      return (
        <>
          {teller(yy - 8)}
          {x.tur === "zil" ? (
            <circle className="pb-dv-siyah" cx={orta} cy={yy - 26} r={22} />
          ) : (
            <path
              className="pb-dv-siyah"
              d={`M${orta - 22} ${yy - 8}v-14a22 16 0 0 1 44 0v14z`}
            />
          )}
          <text x={orta} y={yy - 18} className="pb-dv-acik-yazi">
            {x.tur === "sicaklik"
              ? `${sayiYaz(x.deger)}°`
              : x.tur === "transistor"
                ? "NPN"
                : x.tur === "pir"
                  ? x.deger
                    ? "PIR ●"
                    : "PIR"
                  : x.tur === "mesafe"
                    ? `${x.deger} cm`
                    : "+"}
          </text>
        </>
      );
  }
}

/**
 * Breadboard görünümü (0.9.8). Şemayla aynı `kablolar` verisini gösterir; görünüm değişince devre değişmez.
 * Deliğin üzerine gelince aynı metal şeritteki ve kabloyla bağlı delikler renklenir.
 */
export function Tahta(p: {
  devre: Devre;
  cozum: Cozum | null;
  bacaklar: Bacaklar;
  secili: string | null;
  onSec: (id: string | null) => void;
  onDegis: (d: Devre) => void;
  onBasili: (id: string, basili: boolean) => void;
  olcu: string[] | null;
  onOlcu?: ((uc: string) => void) | undefined;
  seciliKablolar: readonly number[];
  onKablo: (i: number | null, ekle?: boolean) => void;
  yeniRenk?: string;
  ad: string;
}) {
  const { devre, cozum } = p;
  const y = useMemo(() => yerles(devre), [devre]);
  const kablolar = useMemo(() => tahtaKablolari(devre, y), [devre, y]);
  const kenarlar = [...y.dista].map(([id, k]): Kenar => {
    const t = devre.parcalar.find((x) => x.id === id)?.tur;
    return [k.x, k.x + (t ? PARCALAR[t].w : 0)];
  });
  const svg = useRef<SVGSVGElement>(null);
  const [ustunde, setUstunde] = useState<Delik | null>(null);
  const [klavye, setKlavye] = useState<Delik | null>(null);
  const [bas, setBas] = useState<{ uc: string; x: number; y: number } | null>(
    null,
  );
  const [imlec, setImlec] = useState<[number, number] | null>(null);
  const [not, setNot] = useState("");
  const tasi = useRef<{ id: string; dx: number; oynadi: boolean } | null>(null);
  const [hedef, setHedef] = useState<{
    id: string;
    s: number;
    yari: "ust" | "alt";
  } | null>(null);
  const bakilan = ustunde ?? klavye;
  const ayni = useMemo(
    () => (bakilan ? ayniNokta(devre, y, bakilan.grup) : null),
    [bakilan, devre, y],
  );
  const konum = (e: PointerEvent): [number, number] => {
    const m = svg.current?.getScreenCTM()?.inverse();
    if (!m) return [0, 0];
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return [q.x, q.y];
  };
  const ad = (id: string) => {
    const x = devre.parcalar.find((q) => q.id === id.split(".")[0]);
    const u = x && PARCALAR[x.tur].uclar.find((q) => q.ad === id.split(".")[1]);
    return x && u ? `${parcaAdi(x)}: ${u.uzun}` : id;
  };
  const ucSec = (uc: string, yer: [number, number]) => {
    if (p.onOlcu) return p.onOlcu(uc);
    if (!bas) {
      setBas({ uc, x: yer[0], y: yer[1] });
      setNot(cev("Kablo {0} ucundan başladı. İkinci deliğe bas.", ad(uc)));
      return;
    }
    setBas(null);
    if (bas.uc === uc)
      return setNot(cev("İki uç da aynı noktada; kablo eklenmedi."));
    if (
      devre.kablolar.some(
        (k) => (k.a === bas.uc && k.b === uc) || (k.b === bas.uc && k.a === uc),
      )
    )
      return setNot(cev("Bu iki uç zaten bağlı."));
    p.onDegis({
      ...devre,
      kablolar: [...devre.kablolar, yeniKablo(bas.uc, uc, p.yeniRenk)],
    });
    setNot(cev("{0} ile {1} bağlandı.", ad(bas.uc), ad(uc)));
  };
  const delikSec = (d: Delik) => {
    const uc = grupUcu(y, d.grup);
    if (uc) return ucSec(uc, delikYeri(d));
    setNot(
      RAYLAR.includes(d.grup)
        ? cev(
            "Güç hattı boş: devrede pil ya da kart yok. Hat kendiliğinden gerilim vermez.",
          )
        : cev(
            "{0} deliğinin sütununda parça bacağı yok. Buraya takılan kablo hiçbir yere bağlanmaz.",
            delikAdi(d),
          ),
    );
  };
  const yerlestir = (
    id: string,
    yer: { s: number; yari: "ust" | "alt"; ters?: boolean },
  ) => {
    const r = tahtadaTasi(devre, id, yer);
    if (!r) return;
    p.onDegis(r.devre);
    const x = devre.parcalar.find((q) => q.id === id);
    const l = [
      ...r.baglanan.map((u) =>
        cev(
          "{0} aynı sütuna girdi ve {1} ile bağlandı.",
          x ? parcaAdi(x) : id,
          ad(u),
        ),
      ),
      ...r.kopan.map((k) =>
        cev(
          "{0} ile {1} artık aynı sütunda değil; bağlantı koptu.",
          ad(k.a),
          ad(k.b),
        ),
      ),
    ];
    setNot(l.join(" "));
  };
  const cevir = (x: Parca) => {
    const yer = y.takili.get(x.id)?.yer;
    if (yer) yerlestir(x.id, { ...yer, ters: !yer.ters });
  };
  const sil = (id: string) => {
    p.onDegis({
      parcalar: devre.parcalar.filter((q) => q.id !== id),
      kablolar: devre.kablolar.filter(
        (k) => k.a.split(".")[0] !== id && k.b.split(".")[0] !== id,
      ),
    });
    p.onSec(null);
  };
  const parcaTusu = (x: Parca) => (e: KeyboardEvent) => {
    const yer = y.takili.get(x.id)?.yer;
    const k = e.key;
    if (k === "Enter" || k === " ") {
      e.preventDefault();
      e.stopPropagation();
      p.onSec(x.id);
      if (x.tur === "anahtar" && !e.repeat) p.onBasili(x.id, !x.basili);
      if (x.tur === "buton" && !x.basili) p.onBasili(x.id, true);
      return;
    }
    const adim = { ArrowLeft: -1, ArrowRight: 1 }[k];
    if (yer && adim) yerlestir(x.id, { ...yer, s: yer.s + adim });
    else if (yer && (k === "ArrowUp" || k === "ArrowDown"))
      yerlestir(x.id, { ...yer, yari: k === "ArrowUp" ? "ust" : "alt" });
    else if (k === "r" || k === "R") cevir(x);
    else if (k === "Delete") sil(x.id);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  /** Tahta odaktayken oklar deliklerde gezer, Enter deliği seçer. */
  const tahtaTusu = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const y0 = RAYLAR.map((g) => ({ grup: g, r: 0 }));
    const satirlar = [
      ...y0.slice(0, 2),
      ...SATIRLAR.map((_, r) => ({ grup: "", r })),
      ...y0.slice(2),
    ];
    const s = klavye?.s ?? 0;
    const i = klavye
      ? satirlar.findIndex((q) =>
          q.grup
            ? q.grup === klavye.grup
            : q.r === klavye.r && !RAYLAR.includes(klavye.grup),
        )
      : 2;
    const git = (ns: number, ni: number) => {
      const q = satirlar[Math.max(0, Math.min(satirlar.length - 1, ni))];
      const c = Math.max(0, Math.min(y.sutun - 1, ns));
      if (q)
        setKlavye({
          grup: q.grup || `${q.r < 5 ? "ust" : "alt"}:${c}`,
          s: c,
          r: q.r,
        });
    };
    if (e.key === "ArrowLeft") git(s - 1, i);
    else if (e.key === "ArrowRight") git(s + 1, i);
    else if (e.key === "ArrowUp") git(s, i - 1);
    else if (e.key === "ArrowDown") git(s, i + 1);
    else if (e.key === "Enter" && klavye) delikSec(klavye);
    else if (e.key === "Escape" && bas) {
      setBas(null);
      setNot("");
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };
  const birak = () => {
    const t = tasi.current;
    tasi.current = null;
    const x = t && devre.parcalar.find((q) => q.id === t.id);
    if (!t || !x) return;
    if (x.tur === "buton" && x.basili) p.onBasili(x.id, false);
    if (t.oynadi) {
      const yer = y.takili.get(x.id)?.yer;
      if (hedef && yer)
        yerlestir(x.id, { ...yer, s: hedef.s, yari: hedef.yari });
      setHedef(null);
    } else if (x.tur === "anahtar") p.onBasili(x.id, !x.basili);
  };
  const aciklama = () => {
    if (!bakilan) return not;
    const uc = grupUcu(y, bakilan.grup);
    const uclar = y.gruplar.get(bakilan.grup) ?? [];
    const v = uc && cozum ? cozum.uclar[uc] : undefined;
    const nerede = RAYLAR.includes(bakilan.grup)
      ? cev(
          "{0} hattı: sıradaki bütün delikler birbirine bağlı",
          bakilan.grup[1] as string,
        )
      : cev(
          "{0}: {1}{2}–{3}{2} delikleri birbirine bağlı",
          delikAdi(bakilan),
          bakilan.r < 5 ? "a" : "f",
          bakilan.s + 1,
          bakilan.r < 5 ? "e" : "j",
        );
    const kim = uclar.length
      ? uclar.map(ad).join(", ")
      : uc
        ? ad(uc)
        : cev("bu şerit boş");
    return `${nerede}. ${kim}${v === undefined ? "" : `, ${sayiYaz(v)} V`}.`;
  };
  // Şemayla aynı kural; besleme köprüsü verideki bir kablo değildir, rengini hattından alır.
  const kabloRengi = (k: TahtaKablosu) => {
    const v = devre.kablolar[k.i];
    return v ? kabloTuru(devre, v, k.i) : k.tur;
  };

  return (
    <div className="pb-tb">
      {/* biome-ignore lint/a11y/useSemanticElements: SVG içinde fieldset kullanılamaz */}
      <svg
        ref={svg}
        className="pb-dv-sema pb-tb-svg"
        data-kablo-secili={p.seciliKablolar.length > 0 || undefined}
        viewBox={`0 -14 ${y.en} ${y.boy + 14}`}
        role="group"
        aria-label={cev(
          "{0}, breadboard görünümü. Oklarla deliklerde gez, Enter ile kablo çek.",
          p.ad,
        )}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: delikler tek sekme durağında oklarla gezilir
        tabIndex={0}
        onKeyDown={tahtaTusu}
        onFocus={(e) => {
          if (e.target === e.currentTarget && !klavye)
            setKlavye({ grup: "ust:0", s: 0, r: 0 });
        }}
        onBlur={(e) => {
          if (e.target === e.currentTarget) setKlavye(null);
        }}
        onPointerMove={(e) => {
          const [x0, y0] = konum(e);
          if (bas) setImlec([x0, y0]);
          const t = tasi.current;
          if (t) {
            const x = devre.parcalar.find((q) => q.id === t.id);
            const yer = x && y.takili.get(x.id)?.yer;
            if (!x || !yer) return;
            const s = Math.round((x0 - t.dx - SOL) / ARALIK);
            const yari = y0 < TAHTA_BOYU / 2 ? "ust" : "alt";
            if (!t.oynadi && s === yer.s && yari === yer.yari) return;
            if (!t.oynadi && x.tur === "buton" && x.basili)
              p.onBasili(x.id, false);
            t.oynadi = true;
            setHedef({
              id: x.id,
              s: Math.max(0, Math.min(y.sutun - genislik(x.tur), s)),
              yari,
            });
            return;
          }
          setUstunde(delikBul(x0, y0, y.sutun));
        }}
        onPointerUp={birak}
        onPointerLeave={() => {
          setUstunde(null);
          if (tasi.current) birak();
        }}
        onPointerDown={(e) => {
          if (e.button) return;
          const d = delikBul(...konum(e), y.sutun);
          p.onKablo(null);
          if (d) delikSec(d);
          else {
            p.onSec(null);
            setBas(null);
          }
        }}
      >
        <title>{p.ad}</title>
        <rect
          className="pb-tb-govde"
          x={16}
          y={0}
          width={SOL * 2 + (y.sutun - 1) * ARALIK - 32}
          height={TAHTA_BOYU}
          rx={8}
        />
        <rect
          className="pb-tb-kanal"
          x={16}
          y={TAHTA_BOYU / 2 - 9}
          width={SOL * 2 + (y.sutun - 1) * ARALIK - 32}
          height={18}
        />
        {RAYLAR.map((g) => {
          const [, yy] = delikYeri({ grup: g, s: 0, r: 0 });
          return (
            <g key={g}>
              <path
                className="pb-tb-ray"
                data-tur={g[1] === "+" ? "arti" : "eksi"}
                d={`M${SOL - 8} ${yy + (g[1] === "+" ? -10 : 10)}H${SOL + (y.sutun - 1) * ARALIK + 8}`}
              />
              <text x={SOL - 20} y={yy + 5} className="pb-tb-isaret">
                {g[1] === "+" ? "+" : "−"}
              </text>
            </g>
          );
        })}
        {SATIRLAR.map((h, r) => (
          <text
            key={h}
            x={SOL - 20}
            y={delikYeri({ grup: "", s: 0, r })[1] + 4}
            className="pb-tb-isaret"
          >
            {h}
          </text>
        ))}
        {Array.from({ length: y.sutun }, (_, s) =>
          s === 0 || s % 5 === 4 ? (
            <text
              // biome-ignore lint/suspicious/noArrayIndexKey: sütun numarası sabittir
              key={s}
              x={SOL + s * ARALIK}
              y={TAHTA_BOYU / 2 + 4}
              className="pb-tb-isaret"
            >
              {s + 1}
            </text>
          ) : null,
        )}
        {/* Aynı noktadaki şeritler deliklerin altında renklenir. */}
        {ayni &&
          [...ayni].map((g) => {
            const ray = RAYLAR.includes(g);
            const [yari, s] = g.split(":");
            const [x1, y1] = delikYeri(
              ray
                ? { grup: g, s: 0, r: 0 }
                : { grup: g, s: Number(s), r: yari === "ust" ? 0 : 5 },
            );
            return (
              <rect
                key={g}
                className="pb-tb-serit"
                data-asil={g === bakilan?.grup || undefined}
                x={x1 - 8}
                y={y1 - 8}
                width={ray ? (y.sutun - 1) * ARALIK + 16 : 16}
                height={ray ? 16 : 4 * ARALIK + 16}
                rx={8}
              />
            );
          })}
        <path
          className="pb-tb-delik"
          d={[
            ...RAYLAR.map((g) => delikYeri({ grup: g, s: 0, r: 0 })[1]),
            ...SATIRLAR.map((_, r) => delikYeri({ grup: "", s: 0, r })[1]),
          ]
            .map((yy) =>
              Array.from(
                { length: y.sutun },
                (_, s) => `M${SOL + s * ARALIK - 3} ${yy - 3}h6v6h-6z`,
              ).join(""),
            )
            .join("")}
        />
        {klavye && (
          <circle
            className="pb-tb-imlec"
            cx={delikYeri(klavye)[0]}
            cy={delikYeri(klavye)[1]}
            r={9}
          />
        )}
        {devre.parcalar.map((x) => {
          const t = y.takili.get(x.id);
          const dis = y.dista.get(x.id);
          if (!t && !dis) return null;
          const xs = t ? t.bacaklar.map((b) => delikYeri(b.delik)) : [];
          const kutu = dis
            ? [-6, -6, PARCALAR[x.tur].w + 12, PARCALAR[x.tur].h + 12]
            : (() => {
                const [a, b] = [
                  Math.min(...xs.map((q) => q[0])),
                  Math.max(...xs.map((q) => q[0])),
                ];
                const [u, v] = [
                  Math.min(...xs.map((q) => q[1])),
                  Math.max(...xs.map((q) => q[1])),
                ];
                return [
                  a - 12,
                  u - (x.tur === "gosterge" ? 14 : 50),
                  b - a + 24,
                  v - u + (x.tur === "gosterge" ? 28 : 45),
                ];
              })();
          const [kx, ky, kw, kh] = kutu as [number, number, number, number];
          return (
            // biome-ignore lint/a11y/useSemanticElements: SVG içinde button öğesi yoktur
            <g
              key={x.id}
              className="pb-dv-parca"
              role="button"
              tabIndex={0}
              transform={dis ? `translate(${dis.x} ${dis.y})` : undefined}
              data-secili={p.secili === x.id || undefined}
              data-tasinan={hedef?.id === x.id || undefined}
              aria-pressed={
                x.tur === "anahtar" || x.tur === "buton"
                  ? !!x.basili
                  : p.secili === x.id
              }
              aria-label={[
                parcaAdi(x),
                parcaDurumu(x, cozum),
                t?.bacaklar
                  .map((b) => `${b.uc.split(".")[1]} ${delikAdi(b.delik)}`)
                  .join(", "),
              ]
                .filter(Boolean)
                .join(", ")}
              onPointerDown={(e) => {
                if (e.button) return;
                e.stopPropagation();
                p.onSec(x.id);
                p.onKablo(null);
                if (t)
                  tasi.current = {
                    id: x.id,
                    dx: konum(e)[0] - (SOL + t.yer.s * ARALIK),
                    oynadi: false,
                  };
                if (x.tur === "buton") p.onBasili(x.id, true);
              }}
              onKeyDown={parcaTusu(x)}
              onKeyUp={(e) => {
                if ((e.key === "Enter" || e.key === " ") && x.tur === "buton")
                  p.onBasili(x.id, false);
              }}
              onBlur={() => {
                if (x.tur === "buton" && x.basili) p.onBasili(x.id, false);
              }}
            >
              <rect
                className="pb-dv-alan"
                x={kx}
                y={ky}
                width={kw}
                height={kh}
                rx={8}
              />
              {t ? (
                <Takili
                  p={x}
                  bacaklar={t.bacaklar}
                  cozum={cozum}
                  bacak={p.bacaklar}
                  devre={devre}
                />
              ) : (
                <Govde
                  p={x}
                  cozum={cozum}
                  bacaklar={p.bacaklar}
                  devre={devre}
                />
              )}
              {x.tur !== "arduino" && (
                <text
                  className="pb-dv-etiket"
                  x={kx + kw / 2}
                  y={x.tur === "gosterge" || dis ? ky - 2 : ky + 2}
                >
                  {x.id}
                </text>
              )}
            </g>
          );
        })}
        {hedef && (
          <rect
            className="pb-tb-hedef"
            x={SOL + hedef.s * ARALIK - 9}
            y={
              delikYeri({
                grup: "",
                s: 0,
                r: hedef.yari === "ust" ? 0 : 5,
              })[1] - 9
            }
            width={
              (genislik(
                devre.parcalar.find((q) => q.id === hedef.id)?.tur ?? "led",
              ) -
                1) *
                ARALIK +
              18
            }
            height={4 * ARALIK + 18}
            rx={6}
          />
        )}
        {kablolar.map((k, i) => {
          const v = devre.kablolar[k.i];
          const d = yol(k, i, kenarlar);
          const tur = kabloRengi(k);
          const renk = turRengi(tur);
          const secili = p.seciliKablolar.includes(k.i) || undefined;
          const en = (v ? kabloEni(v) : 3) + (secili ? 2 : 0);
          return (
            <g
              key={v ? `${v.a}-${v.b}` : `besleme-${i}`}
              className="pb-tb-kablo pb-dv-hat"
              data-secili={secili}
            >
              <path
                className="pb-dv-kablo-dis"
                style={{ stroke: disCizgi(renk), strokeWidth: en + 3 }}
                d={d}
              />
              <path
                className="pb-dv-kablo"
                data-tur={tur}
                style={{ stroke: renk, strokeWidth: en }}
                d={d}
              />
              {secili &&
                [k.a, k.b].map((n) => (
                  <circle
                    key={`${n.x}-${n.y}`}
                    className="pb-dv-uc-halka"
                    cx={n.x}
                    cy={n.y}
                    r={9}
                  />
                ))}
              {v && kabloAdi(v) && (
                <text
                  className="pb-dv-kablo-ad"
                  data-secili={secili}
                  x={(k.a.x + k.b.x) / 2}
                  y={(k.a.y + k.b.y) / 2 - 8}
                >
                  {kabloAdi(v)}
                </text>
              )}
              {/* Klavyeyle kablo seçimi ve silme soldaki Kablolar listesindedir. */}
              {v && !p.onOlcu && !bas && (
                // biome-ignore lint/a11y/noStaticElementInteractions: klavye karşılığı Kablolar listesidir
                <path
                  className="pb-tb-kablo-alan"
                  d={d}
                  onPointerDown={(e) => {
                    // Kablonun ucundaki delik yine yeni kabloya başlangıç olabilir.
                    const [x0, y0] = konum(e);
                    const u = [k.a, k.b].some(
                      (n) => Math.hypot(n.x - x0, n.y - y0) < 11,
                    );
                    if (u) return;
                    e.stopPropagation();
                    p.onSec(null);
                    p.onKablo(k.i, e.shiftKey || e.ctrlKey);
                  }}
                >
                  <title>{`${kabloAdi(v) ? `${kabloAdi(v)}: ` : ""}${ad(v.a)} – ${ad(v.b)}`}</title>
                </path>
              )}
            </g>
          );
        })}
        {bas && imlec && (
          <path
            className="pb-dv-kablo"
            data-tur="yeni"
            d={`M${bas.x} ${bas.y}L${imlec[0]} ${imlec[1]}`}
          />
        )}
        {devre.parcalar
          .filter((x) => disParca(x.tur))
          .flatMap((x) =>
            PARCALAR[x.tur].uclar.map((u) => {
              const uc = `${x.id}.${u.ad}`;
              const n = disUc(devre, y, uc);
              return (
                n && (
                  // biome-ignore lint/a11y/noStaticElementInteractions: klavye karşılığı Kablolar listesidir
                  <g
                    key={uc}
                    className="pb-dv-uc"
                    transform={`translate(${n.x} ${n.y})`}
                    data-secili={
                      bas?.uc === uc || p.olcu?.includes(uc) || undefined
                    }
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      ucSec(uc, [n.x, n.y]);
                    }}
                  >
                    <title>{ad(uc)}</title>
                    <circle r={9} className="pb-dv-uc-alan" />
                    <circle r={4.5} />
                  </g>
                )
              );
            }),
          )}
      </svg>
      <p className="pb-tb-not" aria-live="polite">
        {aciklama() ||
          cev(
            "Deliğin üzerine gel: birbirine bağlı delikler renklenir. Bir deliğe, sonra başka bir deliğe bas: kablo çekilir. Parçayı sürükle, R ile çevir.",
          )}
      </p>
      {y.sigmayan.length > 0 && (
        <p className="pb-tb-not">
          {cev(
            "Tahtaya sığmayan parçalar: {0}. Şema görünümünde duruyorlar.",
            y.sigmayan.join(", "),
          )}
        </p>
      )}
    </div>
  );
}
