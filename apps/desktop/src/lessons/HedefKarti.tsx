import { useState } from "react";
import { metinler } from "../dil";
import type { OgrenmeDurumu } from "./durum.ts";
import {
  HEDEF_TURLERI,
  type HedefTuru,
  hedefIlerlemesi,
  hedefOku,
  hedefYaz,
  tamamlananlar,
} from "./hedef.ts";

/** Öğrenci isterse kendine küçük bir hedef koyar; koymazsa hiçbir şey hatırlatılmaz (0.9.4). */
export function HedefKarti(props: { profil: string; durum: OgrenmeDurumu }) {
  const t = metinler().hedef;
  const [hedef, setHedef] = useState(() => hedefOku(props.profil));
  const [acik, setAcik] = useState(hedef !== null);
  const [tur, setTur] = useState<HedefTuru>("ders");
  const [sayi, setSayi] = useState(3);
  const koy = (h: typeof hedef) => {
    setHedef(h);
    hedefYaz(props.profil, h);
  };
  const yapilan = hedef ? hedefIlerlemesi(hedef, props.durum, props.profil) : 0;
  return (
    <details
      className="pb-lesson-details pb-hedef"
      open={acik}
      onToggle={(e) => setAcik(e.currentTarget.open)}
    >
      <summary>{t.baslik}</summary>
      {hedef ? (
        <>
          <p role="status">
            {yapilan >= hedef.sayi
              ? t.bitti(yapilan, t.turler[hedef.tur])
              : t.durum(yapilan, hedef.sayi, t.turler[hedef.tur])}
          </p>
          <progress
            max={hedef.sayi}
            value={Math.min(yapilan, hedef.sayi)}
            aria-label={t.baslik}
          />
          <p>
            <button
              type="button"
              className="pb-button"
              onClick={() => koy(null)}
            >
              {t.kaldir}
            </button>
          </p>
        </>
      ) : (
        <form
          className="pb-filtreler"
          onSubmit={(e) => {
            e.preventDefault();
            koy({
              tur,
              sayi,
              bas: Date.now(),
              onceki: tamamlananlar(props.durum),
            });
          }}
        >
          <label className="pb-secim">
            <span>{t.tur}</span>
            <select
              value={tur}
              onChange={(e) => setTur(e.target.value as HedefTuru)}
            >
              {HEDEF_TURLERI.map((x) => (
                <option key={x} value={x}>
                  {t.secim[x]}
                </option>
              ))}
            </select>
          </label>
          <label className="pb-secim">
            <span>{t.sayi}</span>
            <select
              value={sayi}
              onChange={(e) => setSayi(Number(e.target.value))}
            >
              {[1, 2, 3, 5, 10, 20].map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="pb-button">
            {t.koy}
          </button>
        </form>
      )}
      <p className="pb-demo-note">{t.not}</p>
    </details>
  );
}
