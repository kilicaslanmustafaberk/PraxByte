import { useState } from "react";
import { cev, cevAd } from "../dil";
import { CATALOG } from "../lessons/catalog";
import { Onizleme } from "./Onizleme";
import { PROJE_ACIKLAMA } from "./projeAciklama";
import type { WebProjesi } from "./projeKurucu";
import { type Kaynak, sina } from "./sina";
import { WebKodu } from "./WebKodu";

type Sonuc = { tamam: boolean; hata: string | null };

/** Projenin senaryosu, görevleri ve denetimi. Denetim öğrencinin sayfasını gerçekten çizip ölçer. */
export function ProjePaneli(p: {
  proje: WebProjesi;
  kaynak: () => Kaynak;
  onDers: (id: string) => void;
}) {
  const { proje } = p;
  const [sonuc, setSonuc] = useState<Sonuc[] | null>(null);
  const [surer, setSurer] = useState(false);
  const [ipucu, setIpucu] = useState<Set<number>>(new Set());
  const [beklenen, setBeklenen] = useState(false);
  const [cozum, setCozum] = useState(false);
  const denetle = async () => {
    setSurer(true);
    const k = p.kaynak();
    const l: Sonuc[] = [];
    for (const g of proje.gorevler) {
      const r = await sina(k, g, g.sart);
      l.push({ tamam: r.sonuc === true, hata: r.hata });
    }
    setSonuc(l);
    setSurer(false);
  };
  const biten = sonuc?.filter((s) => s.tamam).length ?? 0;
  const aciklama = PROJE_ACIKLAMA[proje.id];
  const dersler = CATALOG.filter((l) => proje.dersler.includes(l.id));
  return (
    <section className="pb-web-proje" aria-labelledby="pb-web-proje-baslik">
      <h2 id="pb-web-proje-baslik">{cevAd(proje.ad)}</h2>
      <p>{proje.senaryo}</p>
      {!!dersler.length && (
        <p className="pb-js-durum">
          {cev("Yararlı dersler:")}{" "}
          {dersler.map((l, i) => (
            <span key={l.id}>
              {i > 0 && ", "}
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={() => p.onDers(l.id)}
              >
                {cevAd(l.title)}
              </button>
            </span>
          ))}
        </p>
      )}
      <ol>
        {proje.gorevler.map((g, i) => {
          const s = sonuc?.[i];
          return (
            <li
              key={g.metin}
              data-durum={s ? (s.tamam ? "tamam" : "eksik") : undefined}
            >
              {s && (
                <strong>
                  {s.tamam ? cev("Tamam:") : cev("Henüz değil:")}{" "}
                </strong>
              )}
              {g.metin}{" "}
              {ipucu.has(i) ? (
                <span className="pb-web-ipucu">{`${cev("İpucu:")} ${g.ipucu}`}</span>
              ) : (
                <button
                  type="button"
                  className="pb-metin-dugme"
                  onClick={() => setIpucu(new Set([...ipucu, i]))}
                >
                  {cev("İpucu")}
                </button>
              )}
              {s && !s.tamam && s.hata && (
                <span className="pb-web-ipucu">{s.hata}</span>
              )}
            </li>
          );
        })}
      </ol>
      <div className="pb-js-dugmeler">
        <button
          type="button"
          className="pb-button pb-button-primary"
          disabled={surer}
          onClick={() => void denetle()}
        >
          {surer ? cev("Denetleniyor…") : cev("Görevleri denetle")}
        </button>
        <button
          type="button"
          className="pb-button"
          aria-expanded={beklenen}
          onClick={() => setBeklenen(!beklenen)}
        >
          {cev("Beklenen görünüm")}
        </button>
        {sonuc && (
          <button
            type="button"
            className="pb-button"
            aria-expanded={cozum}
            onClick={() => setCozum(!cozum)}
          >
            {cozum ? cev("Örnek çözümü gizle") : cev("Örnek çözümü göster")}
          </button>
        )}
      </div>
      <p role="status">
        {sonuc && !surer
          ? biten === sonuc.length
            ? cev("Bütün görevler tamam. Sayfan istenenleri karşılıyor.")
            : cev("{0} görevden {1} tanesi tamam.", sonuc.length, biten)
          : ""}
      </p>
      {beklenen && (
        <>
          <p className="pb-js-durum">
            {cev(
              "Örnek bir sonuç. Seninki farklı görünebilir; görevleri karşılaması yeterli.",
            )}
          </p>
          <Onizleme
            html={proje.cozum.html}
            css={proje.cozum.css}
            ad={cev("Beklenen görünüm")}
          />
        </>
      )}
      {cozum && (
        <>
          {(["html", "css", "js"] as const).map(
            (d) =>
              proje.cozum[d] && (
                <div key={d}>
                  <h3>{d === "js" ? "JavaScript" : d.toUpperCase()}</h3>
                  <WebKodu kod={proje.cozum[d]} dil={d} />
                </div>
              ),
          )}
          {aciklama && (
            <>
              <h3>{cev("Neden böyle yazıldı?")}</h3>
              <ul>
                {aciklama.neden.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <h3>{cev("Başka bir yol")}</h3>
              <p>{aciklama.baskaYol}</p>
            </>
          )}
        </>
      )}
    </section>
  );
}
