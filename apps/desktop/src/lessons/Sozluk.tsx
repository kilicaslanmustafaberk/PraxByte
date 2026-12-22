import { useMemo, useState } from "react";
import { type SozlukSirasi, terimAra } from "./arama";
import { CATALOG, type LessonMeta } from "./catalog";
import type { Dizin } from "./dizin";
import { DILLER, DilSecimi, Secim } from "./Filtreler";
import { sozluk, type Terim, terimAdi } from "./terimler";

const DIL_ADI = new Map(DILLER);
const SAYFA = 60;

/** Teknik terimler sözlüğü (0.8.8A). Terimler derslerden, örnek ve farklar `terimler.ts`'ten gelir. */
export default function Sozluk(props: {
  dizin: Dizin;
  /** Açılıştaki arama; ders aramasından gelinirse doludur. */
  sorgu: string;
  setSorgu: (s: string) => void;
  onDers: (m: LessonMeta) => void;
}) {
  const { sorgu, setSorgu } = props;
  const terimler = useMemo(() => sozluk(props.dizin), [props.dizin]);
  const adlar = useMemo(
    () => new Map(terimler.map((t) => [t.anahtar, t])),
    [terimler],
  );
  const [dil, setDil] = useState("");
  const [sira, setSira] = useState<SozlukSirasi>("tr");
  const [adet, setAdet] = useState(SAYFA);
  const [acik, setAcik] = useState<string | null>(null);
  const sonuc = useMemo(
    () => terimAra(terimler, sorgu, dil, sira),
    [terimler, sorgu, dil, sira],
  );
  const git = (t: Terim) => {
    setSorgu(t.en);
    setDil(t.dil);
    setAcik(t.anahtar);
    setAdet(SAYFA);
  };
  return (
    <div className="pb-lesson-page">
      <h1>Sözlük</h1>
      <p className="pb-lesson-summary">
        Derslerde geçen teknik terimler. Türkçe ya da İngilizce adıyla
        arayabilirsin.
      </p>
      <div className="pb-filtreler">
        <label className="pb-secim pb-arama">
          <span>Terim ara</span>
          <input
            type="search"
            value={sorgu}
            placeholder="Örneğin: işaretçi, join, register"
            onChange={(e) => {
              setSorgu(e.target.value);
              setAdet(SAYFA);
            }}
          />
        </label>
        <DilSecimi
          deger={dil}
          degistir={(v) => {
            setDil(v);
            setAdet(SAYFA);
          }}
        />
        <Secim
          ad="Sıra"
          deger={sira}
          secenekler={[
            ["tr", "Türkçe ada göre"],
            ["en", "İngilizce ada göre"],
          ]}
          degistir={(v) => setSira(v as SozlukSirasi)}
        />
      </div>
      <p className="pb-lesson-summary" role="status">
        {sonuc.length
          ? `${sonuc.length} terim`
          : "Bu aramaya uyan terim yok. Daha kısa bir sözcük ya da “Tüm diller” seçeneğini dene."}
      </p>
      <ul className="pb-sozluk">
        {sonuc.slice(0, adet).map((t) => (
          <li key={t.anahtar} className="pb-sozluk-oge">
            <details
              open={acik === t.anahtar}
              onToggle={(e) => {
                const a = e.currentTarget.open;
                setAcik((o) => (a ? t.anahtar : o === t.anahtar ? null : o));
              }}
            >
              <summary className="pb-sozluk-baslik">
                <span className="pb-sozluk-ad">{t[sira]}</span>
                {t.tr !== t.en && (
                  <span lang={sira === "tr" ? "en" : "tr"}>
                    {sira === "tr" ? t.en : t.tr}
                  </span>
                )}
                <span className="pb-badge">{DIL_ADI.get(t.dil)}</span>
                <span className="pb-sozluk-anlam">{t.anlam}</span>
              </summary>
              {acik === t.anahtar && (
                <Ayrinti t={t} adlar={adlar} onDers={props.onDers} git={git} />
              )}
            </details>
          </li>
        ))}
      </ul>
      {sonuc.length > adet && (
        <button
          type="button"
          className="pb-button"
          onClick={() => setAdet(adet + SAYFA)}
        >
          Daha fazla göster
        </button>
      )}
    </div>
  );
}

function Ayrinti(props: {
  t: Terim;
  adlar: Map<string, Terim>;
  onDers: (m: LessonMeta) => void;
  git: (t: Terim) => void;
}) {
  const { t, adlar } = props;
  const dersler = CATALOG.filter((l) => t.dersler.includes(l.id));
  return (
    <div className="pb-sozluk-ayrinti">
      {t.ayrinti && <p>{t.ayrinti}</p>}
      {t.ornek && <pre className="pb-io">{t.ornek}</pre>}
      {t.karisan && (
        <>
          <h3>Karıştırılan terimler</h3>
          <ul>
            {t.karisan.map(([anahtar, fark]) => {
              const k = adlar.get(anahtar);
              if (!k) return null;
              return (
                <li key={anahtar}>
                  <button
                    type="button"
                    className="pb-metin-dugme"
                    onClick={() => props.git(k)}
                  >
                    {k.dil === t.dil
                      ? terimAdi(k)
                      : `${DIL_ADI.get(k.dil)} · ${terimAdi(k)}`}
                  </button>
                  {`: ${fark}`}
                </li>
              );
            })}
          </ul>
        </>
      )}
      <h3>Geçtiği dersler</h3>
      <div className="pb-actions">
        {dersler.map((l) => (
          <button
            key={l.id}
            type="button"
            className="pb-button"
            onClick={() => props.onDers(l)}
          >
            {l.title}
          </button>
        ))}
      </div>
    </div>
  );
}
