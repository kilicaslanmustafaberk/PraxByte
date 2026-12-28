import { useCallback, useEffect, useMemo, useState } from "react";
import { CppServisi } from "../cpplab/api";
import { cev, yerel } from "../dil";
import { yzYenile } from "../ogretmen/yapayZeka";
import { motorDurumu } from "../sqlmotor/api";
import { type Bilesen, bilesenler, DURUM_YAZISI, type Olculen } from "./liste";
import "./bilesen.css";

const boyut = (b: number) =>
  b >= 1024 ** 3
    ? `${(b / 1024 ** 3).toLocaleString(yerel(), { maximumFractionDigits: 1 })} GB`
    : `${Math.round(b / 1024 ** 2).toLocaleString(yerel())} MB`;

/**
 * Ayarlar → Bileşenler (0134). Bütün araçların durumunu tek listede gösterir. Kurma ve kaldırma, bunu yapabilen
 * ekranda kalır; yapılamayan işlem için düğme gösterilmez.
 */
export function Bilesenler(p: { yapayZekaAc: () => void }) {
  const cpp = useMemo(() => new CppServisi(), []);
  const [o, setO] = useState<Olculen | null>(null);
  const oku = useCallback(() => {
    setO(null);
    Promise.all([
      cpp.durum().catch(() => null),
      motorDurumu().catch(() => null),
      yzYenile(),
    ]).then(([c, motor, yz]) => setO({ cpp: c, motor, yz }));
  }, [cpp]);
  useEffect(oku, [oku]);

  const satir = (b: Bilesen) => (
    <li key={b.id} data-bilesen={b.id} data-durum={b.durum}>
      <div className="pb-yz-ad">
        <strong>{b.ad}</strong>
        <span className="pb-yz-etiket">{DURUM_YAZISI[b.durum]}</span>
      </div>
      <p>{b.amac}</p>
      <p className="pb-field-note">
        {[
          b.surum && cev("Sürüm: {0}", b.surum),
          b.disk && cev("Diskte: {0}", boyut(b.disk)),
          cev("Lisans: {0}", b.lisans),
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {b.kosul && <p className="pb-field-note">{b.kosul}</p>}
      {b.yer === null && (b.durum === "eksik" || b.durum === "bozuk") && (
        <p>
          {cev("Bu paket uygulama içinden henüz kurulamaz ya da onarılamaz.")}
        </p>
      )}
      {b.id === "mysql" && (
        <p className="pb-field-note">
          {cev(
            "İndirme, durdurma ve kaldırma: Laboratuvarlar → SQL → veritabanı motoru.",
          )}
        </p>
      )}
      {b.yer === "yapayzeka" && (
        <button type="button" className="pb-button" onClick={p.yapayZekaAc}>
          {cev("Yapay zekâ ayarlarını aç")}
        </button>
      )}
    </li>
  );
  const l = o ? bilesenler(o) : [];
  return (
    <section className="pb-bilesenler" aria-busy={o === null}>
      <p aria-live="polite">
        {o === null
          ? cev("Bileşenler denetleniyor…")
          : cev(
              "Dersler ve sorular ek bileşen olmadan çalışır. Her ek bileşen yalnız altında yazan işi açar.",
            )}
      </p>
      {o && (
        <>
          <h3>{cev("Ek bileşenler")}</h3>
          <ul className="pb-bilesen-liste">
            {l.filter((b) => b.durum !== "yerlesik").map(satir)}
          </ul>
          <h3>{cev("PraxByte ile gelenler")}</h3>
          <ul className="pb-bilesen-liste">
            {l.filter((b) => b.durum === "yerlesik").map(satir)}
          </ul>
        </>
      )}
      <button
        type="button"
        className="pb-button"
        disabled={o === null}
        onClick={oku}
      >
        {cev("Yeniden denetle")}
      </button>
    </section>
  );
}
