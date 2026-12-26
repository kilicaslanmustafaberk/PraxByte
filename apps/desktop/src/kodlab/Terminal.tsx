import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { cev } from "../dil";
import { Kopyala } from "./Kopyala";
import "../jslab/jslab.css";
import "./kodlab.css";

export type Parca = [tur: "log" | "hata" | "girdi", metin: string];
const EKRAN_EN_COK = 60_000;

/** Aynı türden art arda gelen parçaları birleştirir; satır, parçalar arasında bölünebilir. */
export function parcaEkle(
  l: readonly Parca[],
  yeni: readonly Parca[],
): Parca[] {
  const s = l.map((x): Parca => [...x]);
  for (const [t, m] of yeni) {
    const son = s.at(-1);
    if (son?.[0] === t) son[1] += m;
    else s.push([t, m]);
  }
  return s;
}

/** Programın çıktısı; program veri isteyince yanıt satırı açılır. */
export function Terminal(p: {
  parcalar: readonly Parca[];
  /** Program klavyeden veri bekliyor. */
  bekliyor: boolean;
  onYanit?: ((s: string | null) => void) | undefined;
  durum: string;
  children?: ReactNode;
}) {
  const [yanit, setYanit] = useState("");
  const kimlik = useId();
  const alan = useRef<HTMLInputElement>(null);
  const kutu = useRef<HTMLDivElement>(null);
  const { bekliyor, parcalar } = p;
  useEffect(() => {
    if (bekliyor) alan.current?.focus();
  }, [bekliyor]);
  useEffect(() => {
    if (parcalar.length)
      kutu.current?.scrollTo({ top: kutu.current.scrollHeight });
  }, [parcalar]);
  let kalan = EKRAN_EN_COK;
  const gorunen = [...parcalar]
    .reverse()
    .flatMap(([t, m]): Parca[] => {
      if (kalan <= 0) return [];
      const x = m.slice(-kalan);
      kalan -= x.length;
      return [[t, x]];
    })
    .reverse();
  return (
    <div className="pb-js-konsol">
      {parcalar.length > 0 && (
        <div className="pb-term-ust">
          <Kopyala metin={() => parcalar.map((x) => x[1]).join("")} />
        </div>
      )}
      {parcalar.length > 0 && (
        <div
          ref={kutu}
          className="pb-term"
          role="log"
          aria-label={cev("Program çıktısı")}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: uzun çıktı klavyeyle kaydırılabilsin
          tabIndex={0}
        >
          {kalan <= 0 && (
            <p>{cev("Çıktının yalnız son bölümü gösteriliyor.")}</p>
          )}
          <pre>
            {gorunen.map(([t, m], i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: parçalar yalnız sona eklenir
              <span key={i} data-tur={t}>
                {m}
              </span>
            ))}
          </pre>
        </div>
      )}
      {bekliyor && p.onYanit && (
        <form
          className="pb-term-yanit"
          onSubmit={(e) => {
            e.preventDefault();
            p.onYanit?.(yanit);
            setYanit("");
          }}
        >
          <label htmlFor={kimlik}>{cev("Program yanıtını bekliyor")}</label>
          <input
            id={kimlik}
            ref={alan}
            className="pb-input"
            autoComplete="off"
            spellCheck={false}
            value={yanit}
            onChange={(e) => setYanit(e.target.value)}
          />
          <button type="submit" className="pb-button pb-button-primary">
            {cev("Gönder")}
          </button>
          <button
            type="button"
            className="pb-metin-dugme"
            title={cev("Program, girdinin sona erdiğini görür.")}
            onClick={() => p.onYanit?.(null)}
          >
            {cev("Girdiyi bitir")}
          </button>
        </form>
      )}
      {p.children}
      <p className="pb-js-durum" role="status">
        {p.durum}
      </p>
    </div>
  );
}
