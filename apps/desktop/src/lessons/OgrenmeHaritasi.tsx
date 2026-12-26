import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useGecmisState } from "../app/gecmis";
import { cev, cevAd } from "../dil";
import { PROJECTS } from "../projects/catalog";
import { Icon } from "../ui/icons";
import { YUKLE } from "../uygulamalar/yukle";
import type { LessonMeta } from "./catalog";
import { type DersDurumlari, DersSatiri, DurumSimgesi } from "./DersListesi";
import { modulBiten, modulBitti } from "./egitimDurumu";
import type { Egitim, Modul } from "./egitimler";
import {
  eksikOnDersler,
  haritaYukle,
  komsuModul,
  kullananlar,
  modulBaglari,
  OLCU,
  type OnBilgi,
  oklar,
  yerlestir,
} from "./harita";

export interface Kullanim {
  id: string;
  ad: string;
  tur: "uygulamalar" | "projeler";
  dersler: string[];
}
export async function kullanimYukle(egitim: string): Promise<Kullanim[]> {
  const [calisma, web] = await Promise.all([
    YUKLE[egitim]?.(),
    egitim === "web" ? import("../weblab/projeler") : null,
  ]);
  const proje = "projeler" as const;
  return [
    ...(web?.PROJELER ?? []).map((p) => ({ ...p, tur: proje })),
    ...PROJECTS.filter((p) => p.course.id === egitim).map((p) => ({
      id: p.id,
      ad: p.title,
      tur: proje,
      dersler: p.prerequisites.map((x) => x.lessonId),
    })),
    ...(calisma?.UYGULAMALAR ?? []).map((u) => ({
      id: u.id,
      ad: u.ad,
      tur: "uygulamalar" as const,
      dersler: u.dersler.map(([id]) => id),
    })),
  ];
}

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
    /** Çalışmanın ya da projenin bulunduğu sekmeye gider. */
    onKullanim: (tur: "uygulamalar" | "projeler") => void;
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
  // Çalışmalar ve projeler, haritanın asıl işini bekletmeden sonradan gelir.
  const [isler, setIsler] = useState<Kullanim[]>([]);
  useEffect(() => {
    let canli = true;
    kullanimYukle(e.id).then(
      (l) => canli && setIsler(l),
      () => {},
    );
    return () => {
      canli = false;
    };
  }, [e.id]);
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
  const eksik = on ? eksikOnDersler(e.dersler, sec.dersler, on, d.biten) : [];
  const zor = sec.dersler.filter((l) => props.ozetler.get(l.id)?.tekrar);
  const yerler = kullananlar(isler, sec.dersler);
  const dersListesi = (l: LessonMeta[], ad: string) =>
    l.length > 0 && (
      <>
        <h3>{ad}</h3>
        <ul className="pb-harita-bag">
          {l.map((x) => (
            <li key={x.id}>
              <button type="button" onClick={() => props.onDers(x)}>
                {x.title}
              </button>
            </li>
          ))}
        </ul>
      </>
    );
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
          <h2 id="pb-harita-baslik">{cev("Öğrenme haritası")}</h2>
          <button
            type="button"
            className="pb-metin-dugme"
            onClick={props.onListe}
          >
            {cev("Liste olarak göster")}
          </button>
        </div>
        <p className="pb-lesson-summary" id="pb-harita-yardim">
          {cev(
            "Oklar önerilen sırayı, renkli bölüm kaldığın konuya kadar olan yolu gösterir. Modülün altındaki çubuk, tamamladığın derslerin payıdır. İstediğin modülü açabilirsin; ok tuşlarıyla da gezinirsin.",
          )}
        </p>
        {hata && (
          <p className="pb-notice pb-notice-warn" role="alert">
            {cev(
              "Modüller arası bağlantılar yüklenemedi. Modülleri yine de açabilirsin.",
            )}
          </p>
        )}
        {/* biome-ignore lint/a11y/useSemanticElements: modül düğmeleri form alanı değildir */}
        <div
          ref={alan}
          role="group"
          aria-label={cev("{0} modülleri", e.ad)}
          aria-describedby="pb-harita-yardim"
          className="pb-harita-alan"
          style={{ height: y.yukseklik }}
        >
          {genislik > 0 && (
            <>
              <svg width={genislik} height={y.yukseklik} aria-hidden="true">
                <path className="pb-harita-cizgi" d={cizgi(y.yerler.length)} />
                {basladi && (
                  <path
                    className="pb-harita-cizgi pb-harita-gecilen"
                    d={cizgi(su + 1)}
                  />
                )}
                {oklar(y.yerler, y.en, OLCU.boy).map((o, i) => (
                  <path
                    key={o.kod}
                    className="pb-ok"
                    data-gecilen={basladi && i < su ? "" : undefined}
                    d="M-6 -7L7 0L-6 7Z"
                    transform={`translate(${o.x} ${o.y}) rotate(${o.aci})`}
                  />
                ))}
              </svg>
              {y.seritler.map((s) => (
                <h3 key={s.ad} style={{ top: s.y }}>
                  {cevAd(s.ad)} <small>{cev("{0} modül", s.sayi)}</small>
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
                    data-burada={burada && basladi ? "" : undefined}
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
                            ? cev("{0} / {1} ders", n, m.dersler.length)
                            : cev("{0} ders", m.dersler.length),
                          burada &&
                            (!basladi
                              ? cev("buradan başla")
                              : d.kaldigi
                                ? cev("kaldığın yer")
                                : cev("sıradaki")),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </small>
                    </span>
                    {n > 0 && (
                      <i
                        className="pb-harita-ilerleme"
                        style={{ width: `${(100 * n) / m.dersler.length}%` }}
                        aria-hidden="true"
                      />
                    )}
                    {bag && (
                      <em>{bag === "once" ? cev("Önce") : cev("Sonra")}</em>
                    )}
                  </button>
                );
              })}
            </>
          )}
        </div>
      </section>
      <section className="pb-harita-secili" aria-label={cev("Seçili modül")}>
        <p className="pb-ust-not">{`${cevAd(sec.seviye)} · ${sec.kod}`}</p>
        <h2>{sec.ad}</h2>
        <p className="pb-lesson-summary" role="status">
          {cev(
            "{0} ders{1}",
            sec.dersler.length,
            biten ? cev(", {0} tamamlandı", biten) : "",
          )}
        </p>
        {ilk && (
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={() => props.onDers(ilk)}
          >
            {biten === sec.dersler.length
              ? cev("Modülü yeniden aç")
              : biten || (d.kaldigi && ilk === d.siradaki)
                ? cev("Modüle devam et")
                : cev("Modülün ilk dersini aç")}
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
        {dersListesi(zor, cev("Bu modülde tekrar etmen yararlı olur"))}
        {dersListesi(eksik, cev("Henüz tamamlamadığın hazırlık dersleri"))}
        {yerler.length > 0 && (
          <>
            <h3>{cev("Bu modülü nerede kullanırsın?")}</h3>
            <ul className="pb-harita-bag">
              {yerler.map((x) => (
                <li key={x.id}>
                  <button type="button" onClick={() => props.onKullanim(x.tur)}>
                    {x.tur === "projeler"
                      ? cev("Proje: {0}", x.ad)
                      : cev("Çalışma: {0}", x.ad)}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {bagListesi(once, cev("Önce bilmen yararlı olur"))}
        {bagListesi(sonra, cev("Bu modülün hazırladığı konular"))}
      </section>
    </div>
  );
}
