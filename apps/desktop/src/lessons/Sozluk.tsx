import {
  type RefObject,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cev } from "../dil";
import { kayitDeposu } from "../profile/ogrenciKaydi";
import { type SozlukSirasi, terimAra } from "./arama";
import { CATALOG, type LessonMeta } from "./catalog";
import type { Dizin } from "./dizin";
import { DILLER, DilSecimi, Secim } from "./Filtreler";
import KelimeKartlari from "./KelimeKartlari";
import { kartlariOku, kartlariYaz, yeniKart } from "./kelimeler";
import { SAYFA, type SozlukDurumu } from "./sozlukDurumu";
import { sozluk, type Terim, terimAdi } from "./terimler";

const DIL_ADI = new Map(DILLER);
/** Teknik terimler sözlüğü (0.8.8A). Terimler derslerden, örnek ve farklar `terimler.ts`'ten gelir. */
export default function Sozluk(props: {
  profil: string;
  dizin: Dizin;
  durum: SozlukDurumu;
  setDurum: (d: SozlukDurumu) => void;
  /** Kaydırılan alan. */
  kap: RefObject<HTMLDivElement | null>;
  onDers: (m: LessonMeta) => void;
}) {
  const { durum, setDurum, kap } = props;
  const [kelime, setKelime] = useState(false);
  const { sorgu, dil, sira, adet, acik, gecmis } = durum;
  const degistir = (d: Partial<SozlukDurumu>) => setDurum({ ...durum, ...d });
  // Liste yeniden çizildikten sonra uygulanacak kaydırma; açılışta son konum.
  const hedef = useRef<number | null>(durum.y);
  const gecisVar = useRef(false);
  useLayoutEffect(() => {
    if (hedef.current === null || !kap.current) return;
    // Terimden terime geçince basılan düğme kaybolur; odak açılan terime taşınır.
    if (gecisVar.current)
      kap.current
        .querySelector<HTMLElement>(".pb-sozluk-oge details[open] summary")
        ?.focus({ preventScroll: true });
    gecisVar.current = false;
    kap.current.scrollTop = hedef.current;
    hedef.current = null;
  });
  const terimler = useMemo(() => sozluk(props.dizin), [props.dizin]);
  const adlar = useMemo(
    () => new Map(terimler.map((t) => [t.anahtar, t])),
    [terimler],
  );
  const sonuc = useMemo(
    () => terimAra(terimler, sorgu, dil, sira),
    [terimler, sorgu, dil, sira],
  );
  const git = (t: Terim) => {
    const simdi = acik ? adlar.get(acik) : undefined;
    hedef.current = 0;
    gecisVar.current = true;
    degistir({
      sorgu: t.en,
      dil: t.dil,
      acik: t.anahtar,
      adet: SAYFA,
      gecmis: [
        ...gecmis,
        {
          sorgu,
          dil,
          sira,
          adet,
          acik,
          y: kap.current?.scrollTop ?? 0,
          ad: simdi ? terimAdi(simdi) : "liste",
        },
      ],
    });
  };
  const onceki = gecmis.at(-1);
  const geri = () => {
    if (!onceki) return;
    const { ad: _, ...gorunum } = onceki;
    hedef.current = gorunum.y;
    gecisVar.current = true;
    setDurum({ ...gorunum, gecmis: gecmis.slice(0, -1) });
  };
  return (
    <div className="pb-lesson-page">
      <h1>{cev("Sözlük")}</h1>
      <div className="pb-actions">
        {(
          [
            [cev("Terimler"), false],
            [cev("Teknik İngilizce"), true],
          ] as const
        ).map(([ad, x]) => (
          <button
            key={ad}
            type="button"
            className="pb-button"
            aria-pressed={kelime === x}
            onClick={() => setKelime(x)}
          >
            {ad}
          </button>
        ))}
      </div>
      {kelime ? (
        <KelimeKartlari
          profil={props.profil}
          terimler={terimler}
          onTerim={(t) => {
            setKelime(false);
            git(t);
          }}
          onDers={props.onDers}
        />
      ) : (
        <>
          <p className="pb-lesson-summary">
            {cev(
              "Derslerde geçen teknik terimler. Türkçe ya da İngilizce adıyla arayabilirsin.",
            )}
          </p>
          <div className="pb-filtreler">
            <label className="pb-secim pb-arama">
              <span>{cev("Terim ara")}</span>
              <input
                type="search"
                value={sorgu}
                placeholder={cev("Örneğin: işaretçi, join, register")}
                onChange={(e) => {
                  degistir({ sorgu: e.target.value, adet: SAYFA, gecmis: [] });
                }}
              />
            </label>
            <DilSecimi
              deger={dil}
              degistir={(v) => {
                degistir({ dil: v, adet: SAYFA, gecmis: [] });
              }}
            />
            <Secim
              ad={cev("Sıra")}
              deger={sira}
              secenekler={[
                ["tr", cev("Türkçe ada göre")],
                ["en", cev("İngilizce ada göre")],
              ]}
              degistir={(v) => degistir({ sira: v as SozlukSirasi })}
            />
          </div>
          {onceki && (
            <p>
              <button type="button" className="pb-button" onClick={geri}>
                {cev("‹ Geri: {0}", onceki.ad)}
              </button>
            </p>
          )}
          <p className="pb-lesson-summary" role="status">
            {sonuc.length
              ? cev("{0} terim", sonuc.length)
              : cev(
                  "Bu aramaya uyan terim yok. Daha kısa bir sözcük ya da “Tüm diller” seçeneğini dene.",
                )}
          </p>
          <ul className="pb-sozluk">
            {sonuc.slice(0, adet).map((t) => (
              <li key={t.anahtar} className="pb-sozluk-oge">
                <details
                  open={acik === t.anahtar}
                  onToggle={(e) => {
                    const a = e.currentTarget.open;
                    if (a && acik !== t.anahtar) degistir({ acik: t.anahtar });
                    else if (!a && acik === t.anahtar) degistir({ acik: null });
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
                    <Ayrinti
                      t={t}
                      profil={props.profil}
                      adlar={adlar}
                      onDers={(m) => {
                        degistir({ y: kap.current?.scrollTop ?? 0 });
                        props.onDers(m);
                      }}
                      git={git}
                    />
                  )}
                </details>
              </li>
            ))}
          </ul>
          {sonuc.length > adet && (
            <button
              type="button"
              className="pb-button"
              onClick={() => degistir({ adet: adet + SAYFA })}
            >
              {cev("Daha fazla göster")}
            </button>
          )}
        </>
      )}
    </div>
  );
}

function Ayrinti(props: {
  t: Terim;
  profil: string;
  adlar: Map<string, Terim>;
  onDers: (m: LessonMeta) => void;
  git: (t: Terim) => void;
}) {
  const { t, adlar } = props;
  const dersler = CATALOG.filter((l) => t.dersler.includes(l.id));
  const [listede, setListede] = useState(
    () => !!kartlariOku(props.profil, kayitDeposu)?.[t.anahtar],
  );
  const [olmadi, setOlmadi] = useState(false);
  const listeye = () => {
    const l = kartlariOku(props.profil, kayitDeposu);
    const { [t.anahtar]: eski, ...kalan } = l ?? {};
    const yeni = eski ? kalan : { ...kalan, [t.anahtar]: yeniKart(Date.now()) };
    // Okunamayan kaydın üzerine yazılmaz.
    if (l && kartlariYaz(props.profil, yeni, kayitDeposu)) setListede(!eski);
    else setOlmadi(true);
  };
  return (
    <div className="pb-sozluk-ayrinti">
      <p>
        <button type="button" className="pb-button" onClick={listeye}>
          {listede ? cev("Kelime listemden çıkar") : cev("Kelime listeme ekle")}
        </button>
      </p>
      {olmadi && <p role="alert">{cev("Kelime listen kaydedilemedi.")}</p>}
      {t.ayrinti && (
        <>
          <h3>{cev("Teknik açıklama")}</h3>
          <p>{t.ayrinti}</p>
        </>
      )}
      {t.neden && (
        <>
          <h3>{cev("Neden kullanılır?")}</h3>
          <p>{t.neden}</p>
        </>
      )}
      {t.ornek && (
        <>
          <h3>{cev("Örnek")}</h3>
          <pre className="pb-io">{t.ornek}</pre>
        </>
      )}
      {t.hata && (
        <>
          <h3>{cev("Sık yapılan hata")}</h3>
          <p>{t.hata}</p>
        </>
      )}
      {t.karisan && (
        <>
          <h3>{cev("Karıştırılan terimler")}</h3>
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
      <h3>{cev("Geçtiği dersler")}</h3>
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
