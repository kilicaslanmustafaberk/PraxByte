import { cev } from "../../dil";
import OrnekDene from "../../kodlab/OrnekDene";
import { Code } from "../Exercises";
import type { Section } from "../types";
import { sarmala } from "./sarmala";

/** C örneği: kod, beklenen çıktı ve gerçek derleyicide deneme. */
export default function COrnek(p: {
  s: Section;
  ad: string;
  onLab?: (() => void) | undefined;
  onDers: (id: string) => void;
}) {
  const { s } = p;
  const kod = s.code ?? [];
  const kisa = !kod.some((x) => /\bmain\s*\(/.test(x));
  return (
    <>
      <Code lines={kod} dil="cpp" />
      {s.input && (
        <div className="pb-io-block">
          <span>{cev("Klavyeden girilenler")}</span>
          <pre className="pb-io">{s.input.join("\n")}</pre>
        </div>
      )}
      {s.output && (
        <div className="pb-io-block">
          <span>{cev("Ekran çıktısı")}</span>
          <pre className="pb-io">{s.output.join("\n")}</pre>
        </div>
      )}
      {s.c?.tuzak && (
        <p className="pb-demo-note">
          {cev(
            "Bu program bilerek hatalıdır; {0}. satırda durdurulur.",
            s.c.tuzak[1],
          )}
        </p>
      )}
      {s.c?.uyari && (
        <p className="pb-demo-note">
          {cev("Program derlenir, ama derleyici uyarı verir:")}{" "}
          <code lang="en">{s.c.uyari}</code>
        </p>
      )}
      {s.c?.not && <p className="pb-demo-note">{s.c.not}</p>}
      {kisa && (
        <p className="pb-demo-note">
          {cev(
            "Bu kısa kod main fonksiyonunun içindeki satırlardır. “Kodu değiştir” programın tamamını gösterir.",
          )}
        </p>
      )}
      <OrnekDene
        dil="c"
        ad={p.ad}
        kod={sarmala(kod)}
        girdi={s.input}
        onLab={p.onLab}
        onDers={p.onDers}
      />
    </>
  );
}
