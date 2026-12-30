import { useMemo, useState } from "react";
import { cev } from "../dil";
import { kayitDeposu } from "../profile/ogrenciKaydi";
import { CATALOG, type LessonMeta } from "./catalog";
import { IletiDersleri } from "./IletiDersleri";
import {
  ARALIK,
  ayniKelime,
  bekleyenler,
  iletiyiParcala,
  type Kartlar,
  kartlariOku,
  kartlariYaz,
  ORNEK_ILETILER,
  TEMEL_KELIMELER,
  temelKimlik,
  yanitla,
  yeniKart,
} from "./kelimeler";
import type { Terim } from "./terimler";

interface Yuz {
  id: string;
  en: string;
  tr: string;
  gunluk?: string | undefined;
  anlam: string;
  ornek?: string | undefined;
  terim?: Terim | undefined;
}
const YON: ["en" | "tr", string][] = [
  ["en", cev("İngilizceden Türkçeye")],
  ["tr", cev("Türkçeden İngilizceye")],
];

/** Teknik İngilizce: kelime kartları, aralıklı tekrar ve hata iletisi okuma. Yapay zekâ kullanmaz. */
export default function KelimeKartlari(p: {
  profil: string;
  terimler: Terim[];
  onTerim: (t: Terim) => void;
  onDers: (m: LessonMeta) => void;
}) {
  const adlar = useMemo(
    () => new Map(p.terimler.map((t) => [t.anahtar, t])),
    [p.terimler],
  );
  const [ilk] = useState(() => kartlariOku(p.profil, kayitDeposu));
  const [kartlar, setKartlar] = useState<Kartlar>(ilk ?? {});
  const [yazildi, setYazildi] = useState(true);
  const [yon, setYon] = useState<"en" | "tr">("en");
  const [acik, setAcik] = useState(false);
  const [yazilan, setYazilan] = useState("");
  const [oturum, setOturum] = useState({ bakis: 0, bilinen: 0 });
  const [an, setAn] = useState(() => Date.now());

  const yuz = (id: string): Yuz | null => {
    const temel = TEMEL_KELIMELER.find((x) => temelKimlik(x) === id);
    const terim = adlar.get(temel ? (temel.terim ?? "") : id);
    if (!temel && !terim) return null;
    return {
      id,
      en: temel?.en ?? terim?.en ?? "",
      tr: temel?.tr ?? terim?.tr ?? "",
      gunluk: temel?.gunluk,
      anlam: terim?.anlam ?? temel?.anlam ?? "",
      ornek: terim?.ornek ?? temel?.ornek,
      terim,
    };
  };
  const yaz = (l: Kartlar) => {
    setKartlar(l);
    // Okunamayan kaydın üzerine yazılmaz.
    setYazildi(ilk !== null && kartlariYaz(p.profil, l, kayitDeposu));
  };
  const sira = bekleyenler(kartlar, an).filter((id) => yuz(id));
  const simdi = sira[0] ? yuz(sira[0]) : null;
  const eklenmemis = TEMEL_KELIMELER.filter((x) => !kartlar[temelKimlik(x)]);
  const ekle = () => {
    const t = Date.now();
    const l = { ...kartlar };
    eklenmemis.slice(0, 5).forEach((x, i) => {
      l[temelKimlik(x)] = yeniKart(t + i - 5);
    });
    setAn(t);
    yaz(l);
  };
  const sonuc = (bildi: boolean) => {
    const e = simdi && kartlar[simdi.id];
    if (!simdi || !e) return;
    const t = Date.now();
    yaz({ ...kartlar, [simdi.id]: yanitla(e, bildi, t) });
    setOturum((o) => ({
      bakis: o.bakis + 1,
      bilinen: o.bilinen + (bildi ? 1 : 0),
    }));
    setAn(t);
    setAcik(false);
    setYazilan("");
  };
  const hepsi = Object.entries(kartlar);
  const sonraki = Math.min(
    ...hepsi.map(([, x]) => x.sira).filter((x) => x > an),
  );
  const dersler = simdi?.terim
    ? CATALOG.filter((l) => simdi.terim?.dersler.includes(l.id)).slice(0, 2)
    : [];
  return (
    <div className="pb-kelime">
      <p className="pb-lesson-summary">
        {cev(
          "İngilizce hata iletilerini ve belgeleri okumak için sık geçen sözcükler. Bildiğin kart giderek daha seyrek, bilmediğin kart hemen yeniden sorulur.",
        )}
      </p>
      {!yazildi && (
        <p className="pb-notice" role="alert">
          {cev(
            "Kelime listen kaydedilemedi. Bu ekran kapanınca son yanıtların kaybolur.",
          )}
        </p>
      )}
      <fieldset className="pb-kelime-yon">
        <legend>{cev("Yön")}</legend>
        {YON.map(([y, ad]) => (
          <label key={y}>
            <input
              type="radio"
              name="kelime-yon"
              checked={yon === y}
              onChange={() => {
                setYon(y);
                setAcik(false);
                setYazilan("");
              }}
            />
            {ad}
          </label>
        ))}
      </fieldset>
      {simdi ? (
        <section className="pb-kelime-kart" aria-label={cev("Kelime kartı")}>
          <p className="pb-kelime-sayi">
            {cev("Sırada {0} kart var", sira.length)}
          </p>
          <h2 lang={yon}>{yon === "en" ? simdi.en : simdi.tr}</h2>
          {yon === "tr" && !acik && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAcik(true);
              }}
            >
              <label>
                {cev("İngilizcesini yaz")}
                <input
                  className="pb-input"
                  lang="en"
                  autoComplete="off"
                  spellCheck={false}
                  value={yazilan}
                  onChange={(e) => setYazilan(e.target.value)}
                />
              </label>
            </form>
          )}
          {!acik ? (
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={() => setAcik(true)}
            >
              {cev("Yanıtı göster")}
            </button>
          ) : (
            <>
              {yon === "tr" && yazilan.trim() && (
                <p role="status">
                  {ayniKelime(yazilan, simdi.en)
                    ? cev("Doğru yazdın.")
                    : cev("Sen “{0}” yazdın.", yazilan.trim())}
                </p>
              )}
              <p className="pb-kelime-yanit" lang={yon === "en" ? "tr" : "en"}>
                {yon === "en" ? simdi.tr : simdi.en}
              </p>
              <dl>
                {simdi.gunluk && (
                  <div>
                    <dt>{cev("Günlük anlamı")}</dt>
                    <dd>{simdi.gunluk}</dd>
                  </div>
                )}
                <div>
                  <dt>{cev("Programlamadaki anlamı")}</dt>
                  <dd>{simdi.anlam}</dd>
                </div>
              </dl>
              {simdi.ornek && <pre className="pb-io">{simdi.ornek}</pre>}
              <div className="pb-actions">
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => sonuc(false)}
                >
                  {cev("Öğreniyorum")}
                </button>
                <button
                  type="button"
                  className="pb-button pb-button-primary"
                  onClick={() => sonuc(true)}
                >
                  {cev("Biliyorum")}
                </button>
              </div>
              <p>
                {simdi.terim && (
                  <button
                    type="button"
                    className="pb-metin-dugme"
                    onClick={() => simdi.terim && p.onTerim(simdi.terim)}
                  >
                    {cev("Sözlükte aç")}
                  </button>
                )}{" "}
                {dersler.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className="pb-metin-dugme"
                    onClick={() => p.onDers(l)}
                  >
                    {cev("Ders: {0}", l.title)}
                  </button>
                ))}
              </p>
            </>
          )}
        </section>
      ) : (
        <p>
          {hepsi.length === 0
            ? cev(
                "Listen boş. Temel sözcüklerle başla ya da sözlükte bir terimi açıp listene ekle.",
              )
            : Number.isFinite(sonraki)
              ? cev(
                  "Şimdilik tekrar edilecek kart yok. Sıradaki tekrar: {0}.",
                  new Date(sonraki).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "long",
                  }),
                )
              : cev("Şimdilik tekrar edilecek kart yok.")}
        </p>
      )}
      <p>
        {eklenmemis.length > 0 && (
          <button type="button" className="pb-button" onClick={ekle}>
            {cev("Beş temel sözcük ekle ({0} sözcük kaldı)", eklenmemis.length)}
          </button>
        )}
      </p>
      {oturum.bakis > 0 && (
        <p role="status">
          {cev(
            "Bu oturumda {0} karta baktın, {1} tanesini bildin.",
            oturum.bakis,
            oturum.bilinen,
          )}
        </p>
      )}
      {hepsi.length > 0 && (
        <details>
          <summary>{cev("Kelime listem ({0})", hepsi.length)}</summary>
          <ul className="pb-kelime-liste">
            {hepsi.map(([id, x]) => {
              const y = yuz(id);
              return (
                y && (
                  <li key={id}>
                    <b lang="en">{y.en}</b> <span>{y.tr}</span>{" "}
                    <small>
                      {x.bakis === 0
                        ? cev("yeni")
                        : x.kutu === 0
                          ? cev("öğreniyorsun")
                          : cev("{0} günde bir", ARALIK[x.kutu] ?? 0)}
                    </small>{" "}
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      aria-label={cev("{0}: listeden çıkar", y.en)}
                      onClick={() => {
                        const { [id]: _, ...l } = kartlar;
                        yaz(l);
                      }}
                    >
                      {cev("Çıkar")}
                    </button>
                  </li>
                )
              );
            })}
          </ul>
        </details>
      )}
      <IletiDersleri onDers={p.onDers} />
      <Ileti terimler={p.terimler} onTerim={p.onTerim} />
    </div>
  );
}

/** İngilizce hata iletisini sözcük sözcük açıklar; ileti olduğu gibi kalır. */
function Ileti(p: { terimler: Terim[]; onTerim: (t: Terim) => void }) {
  const [ileti, setIleti] = useState(ORNEK_ILETILER[0] ?? "");
  const sozcukler = useMemo(() => {
    const m = new Map<string, string>();
    for (const t of p.terimler) {
      const en = t.en.toLowerCase();
      if (!m.has(en)) m.set(en, t.tr);
    }
    for (const x of TEMEL_KELIMELER) m.set(x.en, x.tr);
    return m;
  }, [p.terimler]);
  const parcalar = useMemo(
    () => iletiyiParcala(ileti.slice(0, 600), (x) => sozcukler.get(x)),
    [ileti, sozcukler],
  );
  const bilinen = [
    ...new Map(
      parcalar.flatMap((x) =>
        x.anlam ? [[x.metin.toLowerCase(), x] as const] : [],
      ),
    ).values(),
  ];
  const kendi = [
    ...new Set(parcalar.flatMap((x) => (x.tur === "ad" ? [x.metin] : []))),
  ];
  return (
    <section className="pb-kelime-ileti">
      <h2>{cev("Hata iletisini parçala")}</h2>
      <label>
        {cev("Örnek ileti")}
        <select
          className="pb-input"
          value={ORNEK_ILETILER.includes(ileti) ? ileti : ""}
          onChange={(e) => e.target.value && setIleti(e.target.value)}
        >
          <option value="">{cev("Kendi iletim")}</option>
          {ORNEK_ILETILER.map((x) => (
            <option key={x} lang="en">
              {x}
            </option>
          ))}
        </select>
      </label>
      <label>
        {cev("İngilizce ileti")}
        <textarea
          className="pb-input"
          lang="en"
          rows={3}
          maxLength={600}
          spellCheck={false}
          value={ileti}
          onChange={(e) => setIleti(e.target.value)}
        />
      </label>
      <p className="pb-kelime-ozgun" lang="en">
        {parcalar.map((x, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sıralı ve durumsuzdur
          <span key={i} data-tur={x.tur}>
            {x.metin}
          </span>
        ))}
      </p>
      <dl>
        {bilinen.map((x) => {
          const t = p.terimler.find(
            (y) => y.en.toLowerCase() === x.metin.toLowerCase(),
          );
          return (
            <div key={x.metin}>
              <dt lang="en">
                {t ? (
                  <button
                    type="button"
                    className="pb-metin-dugme"
                    onClick={() => p.onTerim(t)}
                  >
                    {x.metin}
                  </button>
                ) : (
                  x.metin
                )}
              </dt>
              <dd>{x.anlam}</dd>
            </div>
          );
        })}
        {kendi.map((x) => (
          <div key={x}>
            <dt>{x}</dt>
            <dd>{cev("Senin kodundaki ad ya da işaret; çevrilmez.")}</dd>
          </div>
        ))}
      </dl>
      <p className="pb-demo-note">
        {cev(
          "Bu bölüm sözcükleri tek tek açıklar, cümleyi çevirmez. Hatanın nedenini hata rehberinde ararsın.",
        )}
      </p>
    </section>
  );
}
