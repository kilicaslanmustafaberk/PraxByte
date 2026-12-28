import { useState } from "react";
import { cev } from "../dil";
import { Icon } from "../ui/icons";
import { surecBul } from "./surecler";
import "../kodlab/kodlab.css";
import "./dersler.css";

/** Bir işin aşamaları: kutular sabit durur, her adımda değişen kutu vurgulanır (0.9.9). */
export default function SurecGorseli(p: { ders: string }) {
  const s = surecBul(p.ders);
  const [no, setNo] = useState(0);
  const adim = s?.adimlar[no];
  if (!s || !adim) return null;
  const icerik: Record<string, string> = Object.assign(
    {},
    ...s.adimlar.slice(0, no + 1).map(([, d]) => d),
  );
  return (
    <section className="pb-surec" aria-label={s.baslik}>
      <h3>{s.baslik}</h3>
      <ol>
        {s.kutular.map(([id, ad]) => (
          <li key={id} data-etkin={id in adim[1] || undefined}>
            <strong>{ad}</strong>
            <pre>{icerik[id] || " "}</pre>
          </li>
        ))}
      </ol>
      <p role="status">{adim[0]}</p>
      <div className="pb-izle-kumanda">
        <button
          type="button"
          className="pb-button"
          disabled={no === 0}
          onClick={() => setNo(no - 1)}
        >
          <Icon name="back" size={15} />
          {cev("Geri")}
        </button>
        <button
          type="button"
          className="pb-button pb-button-primary"
          disabled={no === s.adimlar.length - 1}
          onClick={() => setNo(no + 1)}
        >
          {cev("İleri")}
          <Icon name="forward" size={15} />
        </button>
        <span>
          {no + 1} {cev("/ {0}", s.adimlar.length)}
        </span>
      </div>
    </section>
  );
}
