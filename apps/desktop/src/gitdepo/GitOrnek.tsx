import { useMemo, useState } from "react";
import { cev } from "../dil";
import type { Section } from "../lessons/types";
import { Icon } from "../ui/icons";
import { type Adim, adimIsle, bosDepo, type Depo, isle } from "./depo.ts";
import { GitAlanlari, GitCizgesi } from "./GitGorunum";
import { depoTasi } from "./tasi.ts";

export interface TerminalAdimi {
  adim: Adim;
  cikti: string[];
  hata: boolean;
  depo: Depo;
}
export function adimlariCalistir(
  once: readonly Adim[],
  komutlar: readonly Adim[],
): { bas: Depo; adimlar: TerminalAdimi[] } {
  const bas = isle(once, bosDepo());
  let depo = bas;
  const adimlar = komutlar.map((adim) => {
    const s = adimIsle(depo, adim);
    depo = s.depo;
    return { adim, cikti: s.cikti, hata: s.hata, depo };
  });
  return { bas, adimlar };
}

/** Komut penceresindeki tek adım: yazılan komut ve çıktısı. */
export function TerminalSatiri(props: {
  adim: Adim;
  cikti: readonly string[];
  hata?: boolean;
  bilgi?: boolean;
}) {
  const { adim } = props;
  return (
    <>
      {typeof adim === "string" ? (
        <code className="pb-git-komut">{adim}</code>
      ) : (
        <span className="pb-git-arkadas">
          {cev("Deniz uzak depoya gönderdi: “{0}”", adim.arkadas[2])}
        </span>
      )}
      {props.cikti.length > 0 && (
        <pre
          className="pb-git-cikti"
          data-hata={props.hata || undefined}
          data-bilgi={props.bilgi || undefined}
        >
          {props.cikti.join("\n")}
        </pre>
      )}
    </>
  );
}

/** Ders örneği: sanal depoda çalışan komutlar. Bir komut seçilince çizgi o andaki hâli gösterir. */
export default function GitOrnek(p: { s: Section; onLab?: () => void }) {
  const g = p.s.git;
  const { bas, adimlar } = useMemo(
    () => adimlariCalistir(g?.once ?? [], g?.komutlar ?? []),
    [g],
  );
  const [i, setI] = useState(adimlar.length - 1);
  const depo = adimlar[i]?.depo ?? bas;
  return (
    <div className="pb-git-ornek">
      <ol className="pb-git-terminal">
        {adimlar.map((a, n) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: adımların sırası sabittir
            key={n}
            data-secili={n === i || undefined}
            data-sonra={n > i || undefined}
          >
            <TerminalSatiri {...a} />
          </li>
        ))}
      </ol>
      <div className="pb-git-adim">
        <button
          type="button"
          className="pb-button"
          aria-disabled={i < 0}
          onClick={() => setI(Math.max(-1, i - 1))}
        >
          <Icon name="back" size={15} />
          {cev("Önceki adım")}
        </button>
        <button
          type="button"
          className="pb-button"
          aria-disabled={i >= adimlar.length - 1}
          onClick={() => setI(Math.min(adimlar.length - 1, i + 1))}
        >
          {cev("Sonraki adım")}
          <Icon name="forward" size={15} />
        </button>
        <span role="status">
          {i < 0
            ? cev("Komutlardan önceki hâl")
            : cev("Adım {0} / {1}", i + 1, adimlar.length)}
        </span>
        {p.onLab && (
          <button
            type="button"
            className="pb-metin-dugme"
            onClick={() => {
              depoTasi(depo);
              p.onLab?.();
            }}
          >
            {cev("Buradan kendin devam et")}
          </button>
        )}
      </div>
      {depo.kurulu && (
        <>
          <GitCizgesi depo={depo} />
          <GitAlanlari depo={depo} />
        </>
      )}
      {g?.not && <p className="pb-demo-note">{g.not}</p>}
    </div>
  );
}
