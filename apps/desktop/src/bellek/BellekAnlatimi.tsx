import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cev } from "../dil";
import { Icon } from "../ui/icons";
import { BellekCizimi } from "./BellekCizimi";
import izler from "./izler.json";
import { BELLEK_GORSELLERI } from "./konular";
import type { BellekGorseli, Goruntu } from "./tip";

const HIZLAR = [
  [2200, "Yavaş"],
  [1300, "Orta"],
  [700, "Hızlı"],
] as const;

/** Gerçek çalışmadan kaydedilmiş adımlar; ileri, geri ve oynatma ile gezilir. */
function Anlatim({ b }: { b: BellekGorseli }) {
  const adimlar = (izler as Record<string, Goruntu[]>)[b.id] ?? [];
  const [no, setNo] = useState(0);
  const [oynuyor, setOynuyor] = useState(false);
  const [hiz, setHiz] = useState<number>(HIZLAR[1][0]);
  const kod = useRef<HTMLPreElement>(null);
  const son = adimlar.length - 1;
  const g = adimlar[no];
  useEffect(() => {
    if (!oynuyor) return;
    if (no >= son) return setOynuyor(false);
    const z = setTimeout(() => setNo((n) => n + 1), hiz);
    return () => clearTimeout(z);
  }, [oynuyor, no, son, hiz]);
  // Uzun programda etkin satır kod kutusunun içinde görünür kalır; sayfa kaymaz.
  // biome-ignore lint/correctness/useExhaustiveDependencies: her adımda çalışır
  useLayoutEffect(() => {
    const k = kod.current;
    const e = k?.querySelector<HTMLElement>("[data-etkin]");
    if (k && e) k.scrollTop = e.offsetTop - k.clientHeight / 2;
  }, [no]);
  if (!g) return null;
  const git = (n: number) => {
    setOynuyor(false);
    setNo(Math.max(0, Math.min(son, n)));
  };
  const once = no > 0 ? (adimlar[no - 1] ?? null) : null;
  return (
    <figure className="pb-bellek-anlatim">
      <figcaption>
        <h3>{b.ad}</h3>
        <details>
          <summary>{cev("Önce tahmin et: {0}", b.soru)}</summary>
          <p>{b.yanit}</p>
        </details>
      </figcaption>
      <div className="pb-bellek-kumanda">
        <button
          type="button"
          className="pb-button"
          disabled={no === 0}
          onClick={() => git(no - 1)}
        >
          <Icon name="back" size={15} />
          {cev("Geri")}
        </button>
        <button
          type="button"
          className="pb-button pb-button-primary"
          disabled={no === son}
          onClick={() => git(no + 1)}
        >
          {cev("İleri")}
          <Icon name="forward" size={15} />
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => {
            if (no === son) setNo(0);
            setOynuyor(!oynuyor);
          }}
        >
          {oynuyor ? cev("Beklet") : cev("Oynat")}
        </button>
        <button
          type="button"
          className="pb-button"
          disabled={no === 0}
          onClick={() => git(0)}
        >
          {cev("Baştan")}
        </button>
        <label>
          {cev("Hız")}{" "}
          <select
            className="pb-input"
            value={hiz}
            onChange={(e) => setHiz(Number(e.target.value))}
          >
            {HIZLAR.map(([ms, ad]) => (
              <option key={ms} value={ms}>
                {cev(ad)}
              </option>
            ))}
          </select>
        </label>
        <span>{cev("Adım {0} / {1}", no + 1, son + 1)}</span>
      </div>
      <p className="pb-bellek-not" role="status">
        {g.s === null
          ? cev("Program bitti.")
          : g.d !== undefined
            ? cev(
                "{0}. satır: fonksiyon {1} değeriyle bitiyor.",
                g.s,
                g.d === "None" ? "None" : g.d,
              )
            : cev("Sıradaki {0}. satır: {1}", g.s, b.notlar[g.s] ?? "")}
      </p>
      <div className="pb-bellek-govde">
        <div>
          <pre className="pb-bellek-kod" ref={kod}>
            {b.kod.split("\n").map((s, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: satır sırası sabittir
                key={i}
                data-etkin={g.s === i + 1 || undefined}
                data-onceki={(once?.s === i + 1 && g.s !== i + 1) || undefined}
              >
                <small>{i + 1}</small>
                {s || " "}
              </span>
            ))}
          </pre>
          <div className="pb-bellek-cikti">
            <span>{cev("Çıktı")}</span>
            <pre>{g.o || " "}</pre>
          </div>
        </div>
        <BellekCizimi g={g} once={once} dil={b.dil} />
      </div>
      {b.dil === "c" && (
        <p className="pb-demo-note">
          {cev(
            "Oklar adresleri temsil eder; gerçek adres sayıları her çalışmada değişir. ? henüz değer verilmemiş yerdir, okunması tanımsız davranıştır.",
          )}
        </p>
      )}
    </figure>
  );
}

export default function BellekAnlatimi({ ders }: { ders: string }) {
  return BELLEK_GORSELLERI.filter((b) => b.ders === ders).map((b) => (
    <Anlatim key={b.id} b={b} />
  ));
}
