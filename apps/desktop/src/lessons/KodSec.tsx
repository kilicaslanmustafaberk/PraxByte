import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { metinler } from "../dil";
import { parcaKodu, type SecSorusu } from "../sorular/sec";
import { karistir, type SoruDili } from "../sorular/tip";
import type { LessonMeta } from "./catalog";
import {
  RenkliKod,
  SonrakiDugmeler,
  SoruKodu,
  SoruTablolari,
} from "./soruParcalari";

/**
 * Doğru kodu seçme sorusu (0.9.5). Yanıttan sonra her seçeneğin kendi sonucu ve nedeni yazılır; öğrenci yalnız
 * doğruyu değil, benzer kodlar arasındaki farkı da görür.
 */
export default function KodSec(props: {
  q: SecSorusu;
  dil: SoruDili;
  sonMu: boolean;
  /** Yalnız bir kez, soru bitince: ilk denemede doğruysa true. */
  onSonuc: (ok: boolean) => void;
  onSonraki: () => void;
  onBenzer?: () => void;
  ders: LessonMeta | undefined;
  onDers: (l: LessonMeta) => void;
}) {
  const { q, dil } = props;
  const m = metinler().soru;
  const l = useMemo(() => karistir(q.parcalar, q.id), [q]);
  const [secili, setSecili] = useState(-1);
  const [ileti, setIleti] = useState("");
  const [yanildi, setYanildi] = useState(false);
  const [bitti, setBitti] = useState<"" | "dogru" | "goster">("");
  const aciklama = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (bitti) aciklama.current?.focus();
  }, [bitti]);
  const bitir = (nasil: "dogru" | "goster", ok: boolean) => {
    setIleti("");
    setBitti(nasil);
    props.onSonuc(ok);
  };
  const kontrol = () => {
    const p = l[secili];
    if (!p) return setIleti(m.secim);
    if (p === q.parcalar[0]) return bitir("dogru", !yanildi);
    setYanildi(true);
    setIleti(m.kodSecDegil);
  };
  const [isaret, son] =
    dil === "asm8086"
      ? [";", ""]
      : dil === "tsql"
        ? ["--", ""]
        : dil === "python" || dil === "git"
          ? ["#", ""]
          : dil === "web"
            ? ["/*", " */"]
            : ["//", ""];
  const [ilk] = q.parcalar;
  return (
    <div>
      <dl className="pb-soru-bilgi">
        <div>
          <dt>{m.amac}</dt>
          <dd>{q.amac}</dd>
        </div>
        <div>
          <dt>{m.beklenen}</dt>
          <dd>
            <pre>{q.sonuc}</pre>
          </dd>
        </div>
      </dl>
      {bitti && ilk ? (
        <SoruKodu kod={parcaKodu(q, ilk)} dil={dil} ad={m.cevap} />
      ) : (
        <>
          {q.bas.length + q.son.length > 0 && (
            <SoruKodu
              kod={[...q.bas, `${isaret} … ${m.kodSecYer}${son}`, ...q.son]}
              dil={dil}
              ad={m.kodSecOrtak}
              isaretli={q.bas.length + 1}
            />
          )}
          <fieldset className="pb-soru-sec pb-kod-sec">
            <legend>{m.kodSecSor}</legend>
            {l.map((p, i) => (
              <label key={p.kod.join("\n")}>
                <input
                  type="radio"
                  name={q.id}
                  checked={secili === i}
                  onChange={() => setSecili(i)}
                />
                <RenkliKod kod={p.kod.join("\n")} dil={dil} />
              </label>
            ))}
          </fieldset>
        </>
      )}
      <p className="pb-soru-ileti" role="status">
        {ileti}
      </p>
      {bitti ? (
        <section
          ref={aciklama}
          className="pb-soru-aciklama"
          tabIndex={-1}
          aria-label={bitti === "goster" ? m.cevap : m.dogru}
        >
          <h2>{bitti === "goster" ? m.cevap : m.dogru}</h2>
          <p>{q.aciklama}</p>
          <h3>{m.kodSecFark}</h3>
          <ul className="pb-kod-fark">
            {l.map((p) => (
              <li
                key={p.kod.join("\n")}
                data-dogru={p === ilk ? true : undefined}
              >
                <RenkliKod kod={p.kod.join("\n")} dil={dil} />
                <p>
                  <strong>{`${m.sonuc}: `}</strong>
                  {p.sonuc === null ? (
                    m.calismaz
                  ) : p.sonuc ? (
                    <code>{p.sonuc}</code>
                  ) : (
                    m.bosSonuc
                  )}
                </p>
                <p>{p.neden}</p>
              </li>
            ))}
          </ul>
          <SonrakiDugmeler
            {...props}
            onBenzer={
              yanildi || bitti === "goster" ? props.onBenzer : undefined
            }
          />
        </section>
      ) : (
        <div className="pb-uyg-dugmeler">
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={kontrol}
          >
            {m.kontrol}
          </button>
          <button
            type="button"
            className="pb-button"
            onClick={() => bitir("goster", false)}
          >
            {m.goster}
          </button>
        </div>
      )}
      {dil === "tsql" && (
        <SoruTablolari kod={[...q.bas, ...(ilk?.kod ?? []), ...q.son]} />
      )}
    </div>
  );
}
