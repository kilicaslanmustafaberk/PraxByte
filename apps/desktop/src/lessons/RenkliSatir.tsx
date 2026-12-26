import { type KodDili, kodParcalari } from "./kodRengi";

/** Tek kod satırı; sözcük türleri renklenir, metin değişmez. */
export function RenkliSatir(props: { satir: string; dil: KodDili }) {
  return (
    <code>
      {kodParcalari(props.satir, props.dil).map((p, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
        <span key={i} data-sozcuk={p.tur}>
          {p.t}
        </span>
      ))}
    </code>
  );
}
