import { useMemo, useState } from "react";
import { cev, yerel } from "../dil";
import type { ProjectSummary } from "../projects/api";
import { oku } from "../sorular/kayit";
import { CATALOG } from "./catalog";
import { donemOzeti, haftalar } from "./donem";
import type { OgrenmeDurumu } from "./durum";
import { EGITIMLER } from "./egitimler";
import { saatDakika } from "./sureMetni";
import { useSure } from "./useSure";
import "./dersler.css";

/** Son yedi ya da otuz günde yapılanlar; bütün sayılar kayıtlardan gelir (0.9.8). */
export function DonemKarti(p: {
  profil: string;
  durum: OgrenmeDurumu;
  projeler: Record<string, ProjectSummary>;
}) {
  const [gun, setGun] = useState<7 | 30>(7);
  const sure = useSure();
  const o = useMemo(
    () =>
      donemOzeti({
        durum: p.durum,
        banka: EGITIMLER.map((e) => oku(p.profil, e.id)),
        projeler: Object.values(p.projeler),
        sure,
        simdi: Date.now(),
        gun,
      }),
    [p.durum, p.profil, p.projeler, sure, gun],
  );
  const egitimler = EGITIMLER.filter((e) =>
    CATALOG.some((l) => l.course.id === e.id && o.ders.includes(l.id)),
  ).map((e) => e.ad);
  const satirlar = gun === 7 ? o.gunler : haftalar(o.gunler);
  const enCok = Math.max(1, ...satirlar.map((x) => x.soru + x.ders));
  const sayilar: [string, string | number][] = [
    [cev("Çalışılan ders"), o.ders.length],
    [cev("Bunlardan tamamlanan"), o.tamam],
    [cev("Çözülen soru"), o.soru],
    [
      cev("Son yanıtı doğru"),
      o.soru ? `%${Math.round((o.dogru / o.soru) * 100)}` : "–",
    ],
    [cev("Düzeltilen yanlış"), o.duzelen],
    [cev("Tamamlanan proje"), o.proje],
    [cev("Tahmini süre"), saatDakika(o.dakika)],
  ];
  return (
    <section className="pb-donem" aria-labelledby="pb-donem">
      <h2 id="pb-donem">{cev("Son çalışmaların")}</h2>
      <div className="pb-actions">
        {([7, 30] as const).map((g) => (
          <button
            key={g}
            type="button"
            className="pb-button"
            aria-pressed={gun === g}
            onClick={() => setGun(g)}
          >
            {cev("Son {0} gün", g)}
          </button>
        ))}
      </div>
      {!o.soru && !o.ders.length && !o.proje ? (
        <p>{cev("Bu dönemde kayıtlı çalışma yok.")}</p>
      ) : (
        <>
          <dl className="pb-sayilar">
            {sayilar.map(([ad, d]) => (
              <div key={ad}>
                <dt>{ad}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
          {egitimler.length > 0 && (
            <p>{cev("Çalıştığın eğitimler: {0}", egitimler.join(", "))}</p>
          )}
          <ul className="pb-donem-gunler">
            {satirlar.map((x) => {
              const ad = new Date(x.gun).toLocaleDateString(
                yerel(),
                gun === 7
                  ? { weekday: "long" }
                  : { day: "numeric", month: "long" },
              );
              return (
                <li key={x.gun}>
                  <span>{gun === 7 ? ad : cev("{0} haftası", ad)}</span>
                  <progress
                    max={enCok}
                    value={x.soru + x.ders}
                    aria-label={ad}
                  />
                  <small>{cev("{0} soru, {1} ders", x.soru, x.ders)}</small>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <p className="pb-demo-note">
        {cev(
          "Uygulama çalışma süreni ölçmez. Tahmini süre, açtığın derslerin okuma tahmini ile soru başına 1,5 dakikanın toplamıdır. Bir ders ya da soru yalnız en son çalıştığın güne yazılır.",
        )}
      </p>
    </section>
  );
}
