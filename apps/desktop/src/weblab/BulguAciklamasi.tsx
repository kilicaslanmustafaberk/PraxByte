import { cev } from "../dil";
import { webHatasi } from "./hataRehberi";
import { WebKodu } from "./WebKodu";

/** Bulgunun hazır açıklaması: ne olduğu, olası nedeni, doğru yazım örneği ve ilgili ders. */
export function BulguAciklamasi(props: {
  dil: "html" | "css";
  metin: string;
  onDers: (id: string) => void;
}) {
  const m = webHatasi(props.metin);
  if (!m) return null;
  return (
    <details className="pb-web-neden">
      <summary>{cev("Neden ve doğrusu")}</summary>
      <p>{m.anlam}</p>
      <p>
        {cev("Olası neden:")} {m.neden}
      </p>
      <p>{cev("Doğru yazım örneği:")}</p>
      <WebKodu kod={m.dogru} dil={props.dil} />
      <button
        type="button"
        className="pb-metin-dugme"
        onClick={() => props.onDers(m.ders)}
      >
        {cev("Bu konunun dersini aç")}
      </button>
    </details>
  );
}
