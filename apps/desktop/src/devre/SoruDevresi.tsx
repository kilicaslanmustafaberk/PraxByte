import { cev } from "../dil";
import { Sema } from "./Sema";
import type { Devre } from "./tip";

/** Soruda gösterilen devre (0.9.7). Değerler ölçülmez; yanıtı öğrenci bulur. */
export default function SoruDevresi(p: {
  devre: Devre;
  kod: string[];
  ad: string;
}) {
  return (
    <figure className="pb-dv-soru" aria-label={p.ad}>
      <Sema
        ad={cev("Devre: {0}", p.kod.join(", "))}
        devre={p.devre}
        cozum={null}
        onBasili={() => {}}
      />
      <figcaption>
        <ul>
          {p.kod.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
