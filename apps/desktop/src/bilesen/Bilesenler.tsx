import { useCallback, useEffect, useMemo, useState } from "react";
import { IN_TAURI } from "../app/platform";
import { CppServisi } from "../cpplab/api";
import { cev, yerel } from "../dil";
import { yzYenile } from "../ogretmen/yapayZeka";
import { motorDurumu } from "../sqlmotor/api";
import { DerleyiciPaketi } from "./DerleyiciPaketi";
import { type Bilesen, bilesenler, DURUM_YAZISI, type Olculen } from "./liste";
import "./bilesen.css";

const boyut = (b: number) =>
  b >= 1024 ** 3
    ? `${(b / 1024 ** 3).toLocaleString(yerel(), { maximumFractionDigits: 1 })} GB`
    : `${Math.round(b / 1024 ** 2).toLocaleString(yerel())} MB`;

/**
 * Ayarlar → Bileşenler (0134). Bütün araçların durumunu tek listede gösterir. Derleyici paketi burada yönetilir
 * (0135); ötekiler kendi ekranında kalır. Yapılamayan işlem için düğme gösterilmez.
 */
export function Bilesenler(p: { yapayZekaAc: () => void }) {
  const cpp = useMemo(() => new CppServisi(), []);
  const [o, setO] = useState<Olculen | null>(null);
  /** Tam doğrulama kaldı. Hızlı denetim yalnız boyuta baktığı için bunu göremez. */
  const [kaldi, setKaldi] = useState(false);
  // Kurulumdan sonraki okumada liste ekranda kalır; işlem sonucu ve odak kaybolmaz.
  const tazele = useCallback(() => {
    Promise.all([
      cpp.durum().catch(() => null),
      motorDurumu().catch(() => null),
      yzYenile(),
    ]).then(([c, motor, yz]) => setO({ cpp: c, motor, yz }));
  }, [cpp]);
  const oku = useCallback(() => {
    setO(null);
    tazele();
  }, [tazele]);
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
      {b.yer === "burada" && b.durum !== "bilinmiyor" && IN_TAURI && (
        <DerleyiciPaketi
          durum={b.durum}
          boyut={boyut}
          degisti={tazele}
          dogrulandi={(d) => setKaldi(!d)}
        />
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
  const l = (o ? bilesenler(o) : []).map((b) =>
    b.yer === "burada" && b.durum === "kurulu" && kaldi
      ? { ...b, durum: "bozuk" as const }
      : b,
  );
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
