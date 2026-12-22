import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useGecmisState } from "../app/gecmis";
import { Icon } from "../ui/icons";
import type { LessonMeta } from "./catalog";
import { type DersDurumlari, DersSatiri, DurumSimgesi } from "./DersListesi";
import { modulBiten, modulBitti } from "./egitimDurumu";
import type { Egitim, Modul } from "./egitimler";
import {
  haritaYukle,
  komsuModul,
  modulBaglari,
  OLCU,
  type OnBilgi,
  yerlestir,
} from "./harita";

/**
 * Öğrenme haritası (0.9.0). Modüller önerilen sırayla dizilir; hiçbiri kilitli değildir. Seçilen
 * modülün dayandığı ve hazırladığı modüller hem renk ve çizgi türüyle hem yazıyla belirtilir.
 */
export default function Harita(
  props: DersDurumlari & {
    egitim: Egitim;
    onDers: (l: LessonMeta) => void;
    /** Aynı içeriği liste olarak gösterir. */
    onListe: () => void;
  },
) {
  const { egitim: e, d } = props;
  const [on, setOn] = useState<OnBilgi | null>(null);
  const [hata, setHata] = useState(false);
  useEffect(() => {
    let canli = true;
    haritaYukle().then(
      (x) => canli && setOn(x),
      () => canli && setHata(true),
    );
    return () => {
      canli = false;
    };
  }, []);
  const alan = useRef<HTMLDivElement>(null);
  const [genislik, setGenislik] = useState(0);
  useLayoutEffect(() => {
    const el = alan.current;
    if (!el) return;
    const olc = () => setGenislik(Math.floor(el.clientWidth));
    olc();
    const g = new ResizeObserver(olc);
    g.observe(el);
    return () => g.disconnect();
  }, []);
  const suModul = d.siradaki.module.code;
  // Boşken kaldığın konunun modülü seçilidir; kayıtlar sonradan yüklenince de doğru kalır.
  const [secilen, setKod] = useGecmisState(`harita-${e.id}`, "");
  const kod = secilen || suModul;
  const sec = e.moduller.find((m) => m.kod === kod) ?? e.moduller[0];
  if (!sec) return null;
  const { once, sonra } = on
    ? modulBaglari(e, sec, on)
    : { once: [], sonra: [] };
  const y = yerlestir(e.moduller, genislik);
  const cizgi = (son: number) =>
    y.yerler
      .slice(0, son)
      .map((p, i) => `${i ? "L" : "M"}${p.x + y.en / 2} ${p.y + OLCU.boy / 2}`)
      .join("");
  const su = y.yerler.findIndex((p) => p.modul.kod === suModul);
  const basladi = d.durum !== "yeni";
  const odakla = (m: Modul) => {
    setKod(m.kod);
    alan.current
      ?.querySelector<HTMLElement>(`[data-modul="${m.kod}"]`)
      ?.focus();
  };
  const biten = modulBiten(sec, d.biten);
  const ilk =
    sec.dersler.find((l) => l.id === d.siradaki.id) ??
    sec.dersler.find((l) => !d.biten.has(l.id)) ??
    sec.dersler[0];
  const bagListesi = (l: Modul[], ad: string) =>
    l.length > 0 && (
      <>
        <h3>{ad}</h3>
        <ul className="pb-harita-bag">
          {l.map((m) => (
            <li key={m.kod}>
              <button type="button" onClick={() => odakla(m)}>
                <DurumSimgesi
                  durum={modulBitti(m, d.biten) ? "tamam" : "yok"}
                />
                {m.ad}
              </button>
            </li>
          ))}
        </ul>
      </>
    );
  return (
    <div className="pb-harita-duzen">
      <section aria-labelledby="pb-harita-baslik" className="pb-harita">
        <div className="pb-harita-bas">
          <h2 id="pb-harita-baslik">Öğrenme haritası</h2>
          <button
            type="button"
            className="pb-metin-dugme"
            onClick={props.onListe}
          >
            Liste olarak göster
          </button>
        </div>
        <p className="pb-lesson-summary" id="pb-harita-yardim">
          Çizgi önerilen sırayı, kalın bölümü kaldığın konuya kadar olan yolu
          gösterir. İstediğin modülü açabilirsin; ok tuşlarıyla da gezinirsin.
        </p>
        {hata && (
          <p className="pb-notice pb-notice-warn" role="alert">
            Modüller arası bağlantılar yüklenemedi. Modülleri yine de
            açabilirsin.
          </p>
        )}
        {/* biome-ignore lint/a11y/useSemanticElements: modül düğmeleri form alanı değildir */}
        <div
          ref={alan}
          role="group"
          aria-label={`${e.ad} modülleri`}
          aria-describedby="pb-harita-yardim"
          className="pb-harita-alan"
          style={{ height: y.yukseklik }}
        >
          {genislik > 0 && (
            <>
              <svg width={genislik} height={y.yukseklik} aria-hidden="true">
                <path className="pb-iz" d={cizgi(y.yerler.length)} />
                {basladi && (
                  <path className="pb-iz pb-iz-gecilen" d={cizgi(su + 1)} />
                )}
              </svg>
              {y.seritler.map((s) => (
                <h3 key={s.ad} style={{ top: s.y }}>
                  {s.ad} <small>{`${s.sayi} modül`}</small>
                </h3>
              ))}
              {y.yerler.map(({ modul: m, x, y: ust }) => {
                const secili = m === sec;
                const bag = once.includes(m)
                  ? "once"
                  : sonra.includes(m)
                    ? "sonra"
                    : undefined;
                const n = modulBiten(m, d.biten);
                const burada = m.kod === suModul && d.durum !== "tamam";
                return (
                  <button
                    key={m.kod}
                    type="button"
                    className="pb-harita-modul"
                    data-modul={m.kod}
                    data-bag={bag}
                    aria-pressed={secili}
                    tabIndex={secili ? 0 : -1}
                    style={{ left: x, top: ust, width: y.en, height: OLCU.boy }}
                    onClick={() => setKod(m.kod)}
                    onKeyDown={(o) => {
                      if (o.altKey || o.ctrlKey || o.metaKey) return;
                      const k = komsuModul(y, m.kod, o.key);
                      if (!k) return;
                      o.preventDefault();
                      odakla(k);
                    }}
                  >
                    <DurumSimgesi
                      durum={
                        n === m.dersler.length
                          ? "tamam"
                          : burada && basladi
                            ? "burada"
                            : n
                              ? "acildi"
                              : "yok"
                      }
                    />
                    <span>
                      <b>{m.ad}</b>
                      <small>
                        {[
                          n && n < m.dersler.length
                            ? `${n} / ${m.dersler.length} ders`
                            : `${m.dersler.length} ders`,
                          burada &&
                            (!basladi
                              ? "buradan başla"
                              : d.kaldigi
                                ? "kaldığın yer"
                                : "sıradaki"),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </small>
                    </span>
                    {bag && <em>{bag === "once" ? "Önce" : "Sonra"}</em>}
                  </button>
                );
              })}
            </>
          )}
        </div>
      </section>
      <section className="pb-harita-secili" aria-label="Seçili modül">
        <p className="pb-ust-not">{`${sec.seviye} · ${sec.kod}`}</p>
        <h2>{sec.ad}</h2>
        <p className="pb-lesson-summary" role="status">
          {`${sec.dersler.length} ders${biten ? `, ${biten} tamamlandı` : ""}`}
        </p>
        {ilk && (
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={() => props.onDers(ilk)}
          >
            {biten === sec.dersler.length
              ? "Modülü yeniden aç"
              : biten || (d.kaldigi && ilk === d.siradaki)
                ? "Modüle devam et"
                : "Modülün ilk dersini aç"}
            <Icon name="forward" size={16} />
          </button>
        )}
        <ul className="pb-ders-satirlari">
          {sec.dersler.map((l) => (
            <li key={l.id}>
              <DersSatiri
                d={d}
                ozetler={props.ozetler}
                notlu={props.notlu}
                ders={l}
                onDers={props.onDers}
              />
            </li>
          ))}
        </ul>
        {bagListesi(once, "Önce bilmen yararlı olur")}
        {bagListesi(sonra, "Bu modülün hazırladığı konular")}
      </section>
    </div>
  );
}
