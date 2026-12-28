import { Fragment, lazy, type ReactNode, Suspense, useMemo } from "react";
import type { Devre } from "../devre/tip";
import { metinler } from "../dil";
import type { SoruDili } from "../sorular/tip";
import type { LessonMeta } from "./catalog";
import { egitimRengi, kodParcalari } from "./kodRengi";
import { Renkli, TabloGorunumu } from "./tsql/Gorunum";
import { TABLOLAR } from "./tsql/veri";

const SoruDevresi = lazy(() => import("../devre/SoruDevresi"));

export const SORULAR = {
  cpp: () => import("../sorular/cpp"),
  asm8086: () => import("../sorular/asm"),
  tsql: () => import("../sorular/sql"),
  javascript: () => import("../sorular/js"),
  web: () => import("../sorular/web"),
  git: () => import("../sorular/git"),
  python: () => import("../sorular/python"),
  c: () => import("../sorular/c"),
  elektronik: () => import("../sorular/elektronik"),
  donanim: () => import("../sorular/donanim"),
} satisfies Record<SoruDili, unknown>;
export const soruDili = (d: string): SoruDili =>
  d in SORULAR ? (d as SoruDili) : "cpp";

export function Satir(props: { s: string; dil: SoruDili }) {
  if (props.dil === "tsql") return <Renkli metin={props.s} />;
  const dil = egitimRengi(props.dil);
  return (
    <code>
      {kodParcalari(props.s, dil).map((p, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
        <span key={i} data-sozcuk={p.tur}>
          {p.t}
        </span>
      ))}
    </code>
  );
}

/** Numarasız kısa kod; satır satır renklenir, metnin kendisi değişmez. */
export function RenkliKod(props: { kod: string; dil: SoruDili }) {
  return (
    <pre className="pb-io pb-renkli">
      {props.kod.split("\n").map((s, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
        <Fragment key={i}>
          {i > 0 && "\n"}
          <Satir s={s} dil={props.dil} />
        </Fragment>
      ))}
    </pre>
  );
}

/** Numaralı kod. `sec` verilirse her satır bir seçenektir ve klavyeyle de seçilir. */
export function SoruKodu(props: {
  kod: string[];
  dil: SoruDili;
  ad: string;
  devre?: Devre | undefined;
  isaretli?: number;
  sec?: {
    grup: string;
    secili: string;
    degistir: (satir: string) => void;
    kapali?: boolean;
  };
}) {
  const { sec } = props;
  const icerik = (s: string, i: number): ReactNode => (
    <>
      <span className="pb-soru-no" aria-hidden="true">
        {i + 1}
      </span>
      <Satir s={s} dil={props.dil} />
    </>
  );
  if (sec)
    return (
      <fieldset className="pb-soru-kod">
        <legend>{props.ad}</legend>
        <div>
          {props.kod.map((s, i) =>
            s.trim() ? (
              // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
              <label key={i}>
                <input
                  type="radio"
                  name={sec.grup}
                  value={i + 1}
                  aria-label={`${metinler().soru.satir(i + 1)}: ${s.trim()}`}
                  checked={sec.secili === String(i + 1)}
                  disabled={sec.kapali}
                  onChange={() => sec.degistir(String(i + 1))}
                />
                {icerik(s, i)}
              </label>
            ) : (
              // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
              <p key={i}>{icerik(s, i)}</p>
            ),
          )}
        </div>
      </fieldset>
    );
  if (props.devre)
    return (
      <Suspense>
        <SoruDevresi devre={props.devre} kod={props.kod} ad={props.ad} />
      </Suspense>
    );
  return (
    <section
      className="pb-soru-kod"
      aria-label={props.ad}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: uzun satırlar klavyeyle kaydırılabilsin
      tabIndex={0}
    >
      <div>
        {props.kod.map((s, i) => (
          <p
            // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
            key={i}
            data-isaret={props.isaretli === i + 1 || undefined}
          >
            {icerik(s, i)}
          </p>
        ))}
      </div>
    </section>
  );
}

/** Tek seçimli yanıt listesi. */
export function Secenekler(props: {
  grup: string;
  ad: string;
  secenekler: string[];
  secili: string;
  degistir: (s: string) => void;
  kapali?: boolean;
  kod?: boolean;
}) {
  return (
    <fieldset className="pb-soru-sec" data-kod={props.kod || undefined}>
      <legend>{props.ad}</legend>
      {props.secenekler.map((s) => (
        <label key={s}>
          <input
            type="radio"
            name={props.grup}
            checked={props.secili === s}
            disabled={props.kapali}
            onChange={() => props.degistir(s)}
          />
          <span>{s}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Sorguda adı geçen örnek tablolar; sonuç ancak verilerle bulunabilir. */
export function SoruTablolari({ kod }: { kod: string[] }) {
  const l = useMemo(() => {
    const s = new Set(kod.join(" ").match(/\w+/g));
    return TABLOLAR.filter((t) => s.has(t.ad));
  }, [kod]);
  if (!l.length) return null;
  return (
    <section aria-label={metinler().soru.tablolar} className="pb-soru-tablolar">
      {l.map((t) => (
        <TabloGorunumu
          key={t.ad}
          ad={t.ad}
          sutunlar={t.sutunlar}
          satirlar={t.satirlar}
        />
      ))}
    </section>
  );
}

/** Çözülen sorunun altındaki düğmeler. `onBenzer` yalnız takılınan soruda verilir. */
export function SonrakiDugmeler(props: {
  sonMu: boolean;
  onSonraki: () => void;
  onBenzer?: () => void;
  ders: LessonMeta | undefined;
  onDers: (l: LessonMeta) => void;
}) {
  const m = metinler().soru;
  const { ders } = props;
  return (
    <div className="pb-uyg-dugmeler">
      <button
        type="button"
        className="pb-button pb-button-primary"
        onClick={props.onSonraki}
      >
        {props.sonMu ? m.bitir : m.sonraki}
      </button>
      {props.onBenzer && (
        <button type="button" className="pb-button" onClick={props.onBenzer}>
          {m.benzer}
        </button>
      )}
      {ders && (
        <button
          type="button"
          className="pb-metin-dugme"
          onClick={() => props.onDers(ders)}
        >
          {m.ders(ders.title)}
        </button>
      )}
    </div>
  );
}
