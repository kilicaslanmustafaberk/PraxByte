import { type KeyboardEvent, useId } from "react";
import { cev } from "../dil";
import {
  benzerler,
  DURAKLAR,
  type Durak,
  type DurakDurumu,
  HATLAR,
  type HaritaDurumu,
  komsuDurak,
  TUVAL,
  yer,
  yol,
} from "./metro";
import "./metro.css";

export const DURUM_ADI: Record<DurakDurumu, string> = {
  tamam: cev("tamamlandı"),
  burada: cev("buradasın"),
  tekrar: cev("tekrar edilmeli"),
  basladi: cev("başladın"),
  yok: cev("henüz başlamadın"),
};

export function DurakIsareti(props: { durum: DurakDurumu; aktarma?: boolean }) {
  const { durum } = props;
  const r = durum === "burada" ? 19 : props.aktarma ? 15 : 11;
  return (
    <>
      <circle r={r} className="pb-metro-daire" />
      {durum === "tamam" && <path d="M-5 0L-1.5 3.5L5 -4" />}
      {durum === "basladi" && <circle r="4" className="pb-metro-ic" />}
      {durum === "tekrar" && <path d="M0 -6V1M0 5V5.1" />}
      {durum === "burada" && (
        <path d="M-5 -7L7 0L-5 7Z" className="pb-metro-ok" />
      )}
    </>
  );
}

/**
 * Hatların çizimi (0.9.7). Ana sayfada küçük, harita sayfasında yakınlaştırılabilir kullanılır.
 * Durumlar renkle birlikte işaretle de gösterilir; ok tuşlarıyla gezilir.
 */
export function MetroHarita(props: {
  h: HaritaDurumu;
  /** Ad yalnız bu eğitimin duraklarında ve aktarmalarda yazılır; verilmezse hepsinde. */
  sade?: string;
  suzgec?: ReadonlySet<string>;
  secili?: Durak | null;
  /** Ok tuşlarının izleyeceği hat. */
  egitim: string;
  kutu?: { x: number; y: number; en: number; boy: number };
  /** Fareyle üzerine gelince okunan kısa bilgi. */
  ozet?: (d: Durak) => string;
  /** Verilirse yalnız uyan duraklar parlak kalır; ötekiler de seçilebilir. */
  parlak?: (d: Durak) => boolean;
  onSec: (d: Durak) => void;
}) {
  const { h, secili } = props;
  const baslik = useId();
  const k = props.kutu ?? { x: 0, y: 0, en: TUVAL.en, boy: TUVAL.boy };
  const gorunur = (e: string) => !props.suzgec?.size || props.suzgec.has(e);
  const odak = secili ?? h.burada ?? DURAKLAR[0];
  const tus = (o: KeyboardEvent<SVGGElement>, d: Durak) => {
    if (o.key === "Enter" || o.key === " ") {
      o.preventDefault();
      props.onSec(d);
      return;
    }
    if (o.altKey || o.ctrlKey || o.metaKey) return;
    const n = komsuDurak(d, o.key, props.egitim);
    if (!n) return;
    o.preventDefault();
    const el = o.currentTarget.ownerSVGElement?.querySelector<SVGGElement>(
      `[data-durak="${n.id}"]`,
    );
    el?.focus();
    if (!props.sade) props.onSec(n);
  };
  return (
    // biome-ignore lint/a11y/useSemanticElements: SVG bir form alanı değildir
    <svg
      className="pb-metro"
      viewBox={`${k.x} ${k.y} ${k.en} ${k.boy}`}
      role="group"
      aria-labelledby={baslik}
    >
      <title id={baslik}>
        {cev("Öğrenme haritası: eğitimler ve durakları")}
      </title>
      {HATLAR.map(({ egitim: e, duraklar }) => {
        const d = h.egitim.get(e.id);
        const son =
          d?.durum === "tamam"
            ? duraklar.length
            : d?.durum === "devam"
              ? duraklar.findIndex((x) =>
                  x.icerik.some((i) =>
                    i.moduller.some((m) => m.dersler.includes(d.siradaki)),
                  ),
                )
              : -1;
        return (
          <g
            key={e.id}
            data-egitim={e.id}
            data-soluk={gorunur(e.id) ? undefined : ""}
          >
            {duraklar.slice(1).map((x, i) => (
              <path
                key={x.id}
                className="pb-metro-yol"
                data-gidilen={i < son ? "" : undefined}
                d={yol(duraklar[i] as Durak, x)}
              />
            ))}
          </g>
        );
      })}
      {secili &&
        benzerler(secili).map(({ durak }) => {
          const a = yer(secili);
          const b = yer(durak);
          return (
            <path
              key={durak.id}
              className="pb-metro-benzer"
              d={`M${a.x} ${a.y}Q${(a.x + b.x) / 2 + 40} ${(a.y + b.y) / 2} ${b.x} ${b.y}`}
            />
          );
        })}
      {DURAKLAR.map((d) => {
        const p = yer(d);
        const durum = h.durak.get(d.id) ?? "yok";
        const egitimler = d.icerik.map((i) => i.egitim);
        // Küçük haritada yalnız hat adları, ortak konular ve bulunulan durak yazılır.
        const hatAdi =
          props.sade && !d.aktarma && durum !== "burada"
            ? HATLAR.find((x) => x.duraklar[0] === d)?.egitim.ad
            : undefined;
        const ad =
          !props.sade || d.aktarma || durum === "burada" ? d.ad : hatAdi;
        return (
          // biome-ignore lint/a11y/useSemanticElements: SVG içinde düğme öğesi kullanılamaz
          <g
            key={d.id}
            role="button"
            tabIndex={d === odak ? 0 : -1}
            aria-pressed={d === secili}
            aria-label={cev(
              "{0}, {1}: {2}{3}",
              d.ad,
              egitimler.map((e) => e.ad).join(", "),
              DURUM_ADI[durum],
              d === h.onerilen && durum !== "burada"
                ? cev(", önerilen durak")
                : "",
            )}
            className="pb-metro-durak"
            data-durak={d.id}
            data-egitim={egitimler[0]?.id}
            data-durum={durum}
            data-aktarma={d.aktarma || undefined}
            data-onerilen={d === h.onerilen || undefined}
            data-soluk={
              egitimler.some((e) => gorunur(e.id)) &&
              (props.parlak?.(d) ?? true)
                ? undefined
                : ""
            }
            transform={`translate(${p.x} ${p.y})`}
            onClick={() => props.onSec(d)}
            onKeyDown={(o) => tus(o, d)}
          >
            {props.ozet && <title>{props.ozet(d)}</title>}
            <rect
              x="-50"
              y="-34"
              width="100"
              height="68"
              className="pb-metro-hedef"
            />
            {(d === h.onerilen || d === secili) && (
              <circle
                r={durum === "burada" ? 27 : d.aktarma ? 23 : 19}
                className="pb-metro-halka"
              />
            )}
            <DurakIsareti durum={durum} aktarma={d.aktarma} />
            {ad && (
              <text
                y={d.alt ? 40 : durum === "burada" ? -32 : -23}
                {...(hatAdi ? { x: -11, className: "pb-metro-hatadi" } : {})}
              >
                {ad}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
