import { useMemo, useState } from "react";
import { cev, yerel } from "../dil";
import { kayitDeposu } from "../profile/ogrenciKaydi";
import type { ProjectSummary } from "../projects/api";
import { oku } from "../sorular/kayit";
import { CATALOG } from "./catalog";
import { donemOzeti, haftalar } from "./donem";
import type { OgrenmeDurumu } from "./durum";
import { EGITIMLER } from "./egitimler";
import { bekleyenler, kartlariOku } from "./kelimeler";
import { saatDakika } from "./sureMetni";
import { useSure } from "./useSure";
import { zayifKonular } from "./zayif";
import "./dersler.css";

/** Bugün, son yedi ya da otuz günde yapılanlar; bütün sayılar kayıtlardan gelir (0.9.8). */
export function DonemKarti(p: {
  profil: string;
  durum: OgrenmeDurumu;
  projeler: Record<string, ProjectSummary>;
  onDers: (id: string) => void;
}) {
  const [gun, setGun] = useState<1 | 7 | 30>(7);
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
  const zayif = useMemo(
    () =>
      zayifKonular(
        CATALOG,
        p.durum,
        EGITIMLER.map((e) => oku(p.profil, e.id)),
      ).slice(0, 5),
    [p.durum, p.profil],
  );
  const kelime = useMemo(() => {
    const l = kartlariOku(p.profil, kayitDeposu) ?? {};
    const k = Object.values(l);
    return {
      toplam: k.length,
      bekleyen: bekleyenler(l, Date.now()).length,
      // En az dört kez üst üste bilinen kart; bir kez bilmek öğrenmek sayılmaz.
      yerlesen: k.filter((x) => x.kutu >= 4).length,
    };
  }, [p.profil]);
  const satirlar = gun !== 30 ? o.gunler : haftalar(o.gunler);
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
        {([1, 7, 30] as const).map((g) => (
          <button
            key={g}
            type="button"
            className="pb-button"
            aria-pressed={gun === g}
            onClick={() => setGun(g)}
          >
            {g === 1 ? cev("Bugün") : cev("Son {0} gün", g)}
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
                gun !== 30
                  ? { weekday: "long" }
                  : { day: "numeric", month: "long" },
              );
              return (
                <li key={x.gun}>
                  <span>{gun !== 30 ? ad : cev("{0} haftası", ad)}</span>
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
      {kelime.toplam > 0 && (
        <p>
          {cev(
            "Teknik İngilizce: listende {0} sözcük var, {1} tanesinin tekrar zamanı geldi, {2} tanesini en az dört kez üst üste bildin.",
            kelime.toplam,
            kelime.bekleyen,
            kelime.yerlesen,
          )}
        </p>
      )}
      {zayif.length > 0 && (
        <>
          <h3>{cev("Zorlandığın konular")}</h3>
          <ul className="pb-zayif">
            {zayif.map((z) => (
              <li key={z.ders.id}>
                <button
                  type="button"
                  className="pb-metin-dugme"
                  onClick={() => p.onDers(z.ders.id)}
                >
                  {z.ders.title}
                </button>{" "}
                <small>
                  {cev(
                    "{0} soruda {1} yanlış, {2} tanesi açık",
                    z.soru,
                    z.yanlis,
                    z.acik,
                  )}
                </small>
              </li>
            ))}
          </ul>
          <p className="pb-demo-note">
            {cev(
              "En az üç soru yanıtladığın ve bunların en az üçte birini bir kez olsun yanlış yaptığın dersler. Süre sınırı yoktur; bütün kaydına bakılır.",
            )}
          </p>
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
