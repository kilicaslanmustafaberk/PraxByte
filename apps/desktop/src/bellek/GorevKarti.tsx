import { useEffect, useState } from "react";
import { cev } from "../dil";
import { BELLEK_GOREVLERI, koddakiGorev } from "./gorevler";

/** Önce tahmin, sonra izleme, en son değiştirme: kodun ilk satırındaki göreve göre çıkar. */
export function GorevKarti(p: {
  /** Editördeki kodu okur; dosya değişince editör sonradan dolduğu için aralıkla yeniden bakılır. */
  oku: () => string;
  izlendi: boolean;
  onDers: (id: string) => void;
}) {
  const [, yenile] = useState(0);
  useEffect(() => {
    const z = window.setInterval(() => yenile((n) => n + 1), 700);
    return () => window.clearInterval(z);
  }, []);
  const g = koddakiGorev(p.oku());
  const [secim, setSecim] = useState<Record<number, number>>({});
  if (!g) return null;
  const s = secim[g.no];
  return (
    <section
      className="pb-bellek-gorev"
      aria-label={cev("Bellek görevi {0}", g.no)}
    >
      <h3>
        {g.no}. {g.ad}
      </h3>
      <fieldset>
        <legend>
          <b>{cev("1. Tahmin et:")}</b> {g.soru}
        </legend>
        {g.secenekler.map((x, i) => (
          <label key={x}>
            <input
              type="radio"
              name={`bellek-${g.no}`}
              checked={s === i}
              onChange={() => setSecim({ ...secim, [g.no]: i })}
            />
            {x}
          </label>
        ))}
      </fieldset>
      <p>
        <b>{cev("2. İzle:")}</b> {g.bak}
      </p>
      {s !== undefined && p.izlendi && (
        <p role="status">
          <b>
            {s === g.dogru
              ? cev("Tahminin doğru.")
              : cev(
                  "Tahminin tutmadı; doğrusu: {0}.",
                  g.secenekler[g.dogru] ?? "",
                )}
          </b>{" "}
          {g.neden}
        </p>
      )}
      {s !== undefined && !p.izlendi && (
        <p role="status">
          {cev(
            "Tahminini aldım. Şimdi programı adım adım izle ve karşılaştır.",
          )}
        </p>
      )}
      {p.izlendi && (
        <p>
          <b>{cev("3. Değiştir:")}</b> {g.dene}{" "}
          <button
            type="button"
            className="pb-metin-dugme"
            onClick={() => p.onDers(g.ders)}
          >
            {cev("Bu konunun dersini aç")}
          </button>
        </p>
      )}
    </section>
  );
}

/** C++ laboratuvarında görevler ayrı dosya olarak açılır; açık dosyaya dokunulmaz. */
export function GorevListesi(p: {
  dil: "c" | "cpp";
  onAc: (kod: string, ad: string) => void;
}) {
  return (
    <details className="pb-bellek-gorevler">
      <summary>{cev("Bellek görevleri")}</summary>
      <ul>
        {BELLEK_GOREVLERI.filter((g) => g.dil === p.dil).map((g) => (
          <li key={g.no}>
            <button
              type="button"
              className="pb-metin-dugme"
              onClick={() => p.onAc(g.kod, `bellek-gorevi-${g.no}`)}
            >
              {g.ad}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
