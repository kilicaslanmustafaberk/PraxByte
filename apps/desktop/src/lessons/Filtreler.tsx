import { cev } from "../dil";
import { CATALOG } from "./catalog";

export const DILLER = [
  ...new Map(CATALOG.map((l) => [l.course.id, l.course.title])),
];

/** Bir dilin modülleri, öğretim sırasıyla: [kod, "kod · başlık"]. */
export const konular = (dil: string): [string, string][] => [
  ...new Map(
    CATALOG.filter((l) => l.course.id === dil).map((l) => [
      l.module.code,
      `${l.module.code} · ${l.module.title}`,
    ]),
  ),
];

export function Secim(props: {
  ad: string;
  deger: string;
  secenekler: [string, string][];
  degistir: (v: string) => void;
  kapali?: boolean;
}) {
  return (
    <label className="pb-secim">
      <span>{props.ad}</span>
      <select
        value={props.deger}
        disabled={props.kapali}
        onChange={(e) => props.degistir(e.target.value)}
      >
        {props.secenekler.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}

export const DilSecimi = (props: {
  deger: string;
  degistir: (v: string) => void;
}) => (
  <Secim
    ad={cev("Dil")}
    deger={props.deger}
    secenekler={[["", cev("Tüm diller")], ...DILLER]}
    degistir={props.degistir}
  />
);

/** Konu listesi dile bağlıdır; dil seçilmeden kapalıdır. */
export const KonuSecimi = (props: {
  dil: string;
  deger: string;
  degistir: (v: string) => void;
}) => (
  <Secim
    ad={cev("Konu")}
    deger={props.deger}
    kapali={!props.dil}
    secenekler={[
      ["", props.dil ? cev("Tüm konular") : cev("Önce dil seç")],
      ...konular(props.dil),
    ]}
    degistir={props.degistir}
  />
);
