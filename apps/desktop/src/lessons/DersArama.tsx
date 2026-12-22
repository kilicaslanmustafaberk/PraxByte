import { useMemo } from "react";
import { aramaDizini, dersAra, terimAra } from "./arama";
import { CATALOG, type LessonMeta } from "./catalog";
import { DersRozetleri } from "./DersRozetleri";
import type { Dizin } from "./dizin";
import { type DersOzeti, type OgrenmeDurumu, sonDersler } from "./durum";
import { DilSecimi, Secim } from "./Filtreler";
import { sozluk, terimAdi } from "./terimler";

export interface AramaSecimi {
  sorgu: string;
  dil: string;
  durum: string;
}
export const BOS_ARAMA: AramaSecimi = { sorgu: "", dil: "", durum: "" };
export const aramaVar = (a: AramaSecimi) =>
  !!(a.sorgu.trim() || a.dil || a.durum);

const DURUMLAR: [string, string][] = [
  ["", "Tüm dersler"],
  ["tamam", "Tamamlananlar"],
  ["eksik", "Tamamlanmayanlar"],
  ["tekrar", "Tekrar gerekenler"],
  ["yerimi", "Yer imlerim"],
  ["notlu", "Notu olanlar"],
];

/**
 * Arama ve filtreler (0.8.8B). Seçim varken sonuç listesi de burada. `egitim` verilirse yalnız o
 * eğitimin derslerinde arar; verilmezse Eğitimler ana sayfasındadır ve filtreler arama başlayınca açılır.
 */
export function DersArama(props: {
  dizin: Dizin;
  durum: OgrenmeDurumu | null;
  ozetler: Map<string, DersOzeti>;
  /** Notu olan dersler. */
  notlu: Set<string>;
  egitim?: string;
  secim: AramaSecimi;
  setSecim: (s: AramaSecimi) => void;
  onDers: (l: LessonMeta) => void;
  onTerim: (sorgu: string) => void;
}) {
  const { dizin, setSecim, ozetler, egitim } = props;
  const secim = egitim ? { ...props.secim, dil: egitim } : props.secim;
  const terimler = useMemo(() => sozluk(dizin), [dizin]);
  const kayitlar = useMemo(
    () => aramaDizini(CATALOG, dizin, terimler),
    [dizin, terimler],
  );
  const etkin = aramaVar(props.secim);
  const sonuc = useMemo(
    () => (etkin ? dersAra(kayitlar, secim.sorgu) : []),
    [etkin, kayitlar, secim.sorgu],
  ).filter((l) => {
    const o = ozetler.get(l.id);
    if (secim.dil && l.course.id !== secim.dil) return false;
    if (secim.durum === "tamam") return o?.durum === "Tamamlandı";
    if (secim.durum === "eksik") return o?.durum !== "Tamamlandı";
    if (secim.durum === "tekrar") return !!o?.tekrar;
    if (secim.durum === "notlu") return props.notlu.has(l.id);
    if (secim.durum === "yerimi") return !!o?.yerImi;
    return true;
  });
  const terim = secim.sorgu.trim()
    ? terimAra(terimler, secim.sorgu, secim.dil, "tr").slice(0, 3)
    : [];
  const son = props.durum
    ? sonDersler(props.durum)
        .flatMap((a) => CATALOG.find((l) => l.id === a.lessonId) ?? [])
        .filter((l) => l.course.id === egitim)
        .slice(0, 5)
    : [];
  return (
    <>
      <search className="pb-filtreler">
        <label className="pb-secim pb-arama">
          <span>{egitim ? "Ders ara" : "Eğitim veya ders ara"}</span>
          <input
            type="search"
            value={secim.sorgu}
            placeholder="Konu, terim ya da ders adı"
            onChange={(e) =>
              setSecim({ ...props.secim, sorgu: e.target.value })
            }
          />
        </label>
        {!egitim && etkin && (
          <DilSecimi
            deger={secim.dil}
            degistir={(dil) => setSecim({ ...props.secim, dil })}
          />
        )}
        {(egitim || etkin) && (
          <Secim
            ad="Durum"
            deger={secim.durum}
            secenekler={DURUMLAR}
            degistir={(durum) => setSecim({ ...props.secim, durum })}
          />
        )}
      </search>
      {!etkin && son.length > 0 && (
        <section aria-label="Son açtığın dersler">
          <h2>Son açtığın dersler</h2>
          <div className="pb-actions">
            {son.map((l) => (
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
        </section>
      )}
      {etkin && (
        <section aria-label="Arama sonuçları">
          <p className="pb-lesson-summary pb-kalinan">
            <span role="status">
              {sonuc.length
                ? `${sonuc.length} ders bulundu`
                : "Bu seçime uyan ders yok."}
            </span>
            <button
              type="button"
              className="pb-button"
              onClick={() => setSecim(BOS_ARAMA)}
            >
              Aramayı temizle
            </button>
          </p>
          {terim.length > 0 && (
            <dl className="pb-lesson-terms">
              {terim.map((t) => (
                <div key={t.anahtar}>
                  <dt>
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() => props.onTerim(t.en)}
                    >
                      {`Sözlükte: ${terimAdi(t)}`}
                    </button>
                  </dt>
                  <dd>{t.anlam}</dd>
                </div>
              ))}
            </dl>
          )}
          <ul className="pb-lesson-list">
            {sonuc.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  className="pb-lesson-card"
                  onClick={() => props.onDers(l)}
                >
                  <span className="pb-lesson-num">{`${l.course.title} · ${l.module.title} · ${l.level}`}</span>
                  <strong>{l.title}</strong>
                  <span className="pb-lesson-summary">{l.summary}</span>
                  <DersRozetleri
                    o={ozetler.get(l.id)}
                    not={props.notlu.has(l.id)}
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
