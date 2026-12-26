import { useEffect, useMemo, useRef, useState } from "react";
import { cev, cevAd } from "../dil";
import { hex } from "./bicim";
import {
  BIRLER_PORTU,
  DEVRELER,
  type Devre,
  devreCalistir,
  GIRIS_PORTU,
  KAVRAMLAR,
  LED_PORTU,
  ONLAR_PORTU,
  portDegeri,
  type Yazis,
} from "./devreler";
import { bitAcik } from "./pano";
import { Gosterge } from "./SanalPano";
import "../weblab/weblab.css";
import "./lab.css";
import "./elektronik.css";

const SATIR = 34;
const TRAFIK_RENGI = ["kirmizi", "sari", "yesil"];

/** Porttan dirence, LED'e ve toprağa giden yollar. Akım geçen yol parlak çizilir. */
function LedSemasi(p: { devre: Devre; deger: number }) {
  const { cikislar } = p.devre;
  const boy = cikislar.length * SATIR + 44;
  const yanan = cikislar.filter(([b]) => bitAcik(p.deger, b));
  return (
    <svg
      className="lab-sema"
      viewBox={`0 0 420 ${boy}`}
      role="img"
      aria-label={
        yanan.length
          ? cev("Yanan: {0}", yanan.map(([, ad]) => ad).join(", "))
          : cev("Hiçbiri yanmıyor")
      }
    >
      <rect x="4" y="4" width="92" height={boy - 30} rx="6" />
      <text x="14" y="20" className="lab-sema-kucuk">
        {cev("{0}h portu", hex(LED_PORTU, 2))}
      </text>
      {cikislar.map(([bit, ad], i) => {
        const y = 42 + i * SATIR;
        return (
          <g key={bit} data-yanik={bitAcik(p.deger, bit)}>
            <text x="88" y={y + 5} textAnchor="end">
              {`bit ${bit} = ${bitAcik(p.deger, bit) ? 1 : 0}`}
            </text>
            <path
              className="lab-tel"
              d={`M96 ${y}H128l4 -7 8 14 8 -14 8 14 8 -14 8 14 4 -7H214M238 ${y}H396`}
            />
            <path
              className="lab-led"
              data-renk={
                p.devre.gorunum === "trafik" ? TRAFIK_RENGI[i] : undefined
              }
              d={`M214 ${y - 11}V${y + 11}L236 ${y}Z`}
            />
            <path className="lab-tel" d={`M238 ${y - 11}V${y + 11}`} />
            <text x="250" y={y - 5} className="lab-sema-kucuk">
              {ad}
            </text>
          </g>
        );
      })}
      <path
        className="lab-toprak"
        d={`M396 42V${boy - 14}M384 ${boy - 14}H408M388 ${boy - 9}H404M392 ${boy - 4}H400`}
      />
      <text x="378" y={boy - 6} textAnchor="end" className="lab-sema-kucuk">
        {cev("toprak (GND)")}
      </text>
    </svg>
  );
}

function Trafik({ deger }: { deger: number }) {
  return (
    <span className="lab-trafik" aria-hidden="true">
      {TRAFIK_RENGI.map((r, i) => (
        <i key={r} data-renk={r} data-yanik={bitAcik(deger, i)} />
      ))}
    </span>
  );
}

function Cikis({
  devre,
  yazilan,
  an,
}: {
  devre: Devre;
  yazilan: Yazis[];
  an: number;
}) {
  if (devre.gorunum === "gosterge" || devre.gorunum === "iki-gosterge")
    return (
      <div className="lab-gostergeler">
        {(devre.gorunum === "gosterge"
          ? [BIRLER_PORTU]
          : [ONLAR_PORTU, BIRLER_PORTU]
        ).map((port) => {
          const v = portDegeri(yazilan, port, an);
          return (
            <figure key={port}>
              <Gosterge deger={v} />
              <figcaption>{`${hex(port, 2)}h: ${hex(v, 2)}h`}</figcaption>
            </figure>
          );
        })}
      </div>
    );
  const v = portDegeri(yazilan, LED_PORTU, an);
  return (
    <div className="lab-devre-cikis">
      {devre.gorunum === "trafik" && <Trafik deger={v} />}
      <LedSemasi devre={devre} deger={v} />
    </div>
  );
}

function DevreEkrani({ devre }: { devre: Devre }) {
  const [kod, setKod] = useState(devre.kod);
  const ilk = devre.giris.tur === "yok" ? 0 : devre.giris.ilk;
  const [okumalar, setOkumalar] = useState<number[]>(
    typeof ilk === "number" ? [ilk] : ilk,
  );
  const [an, setAn] = useState<number | null>(null);
  const [oynuyor, setOynuyor] = useState(false);
  const [cozum, setCozum] = useState<number | null>(null);
  const sonuc = useMemo(() => devreCalistir(kod, okumalar), [kod, okumalar]);
  const n = sonuc.yazilan.length;
  const simdi = Math.min(an ?? n, n);
  const anRef = useRef(simdi);
  anRef.current = simdi;
  useEffect(() => {
    if (!oynuyor) return;
    const z = window.setInterval(() => {
      if (anRef.current >= n) setOynuyor(false);
      else setAn(anRef.current + 1);
    }, 700);
    return () => window.clearInterval(z);
  }, [oynuyor, n]);
  const gorevler = useMemo(
    () =>
      devre.gorevler.map((g) => {
        try {
          return g.sart((giris = [0]) => {
            const r = devreCalistir(kod, giris);
            if (r.hata) throw new Error(r.hata.metin);
            return r.yazilan;
          });
        } catch {
          return false;
        }
      }),
    [devre, kod],
  );
  const kodla = (k: string) => {
    setKod(k);
    setAn(null);
    setOynuyor(false);
  };
  const giris = devre.giris;
  const son = simdi > 0 ? sonuc.yazilan[simdi - 1] : undefined;
  return (
    <section aria-label={cevAd(devre.ad)}>
      <p>{devre.amac}</p>
      <div className="lab-devre">
        <div className="lab-devre-kod">
          {giris.tur === "anahtar" && (
            <fieldset className="lab-devre-giris">
              <legend>
                {cev("Anahtarlar ({0}h portu)", hex(GIRIS_PORTU, 2))}
              </legend>
              {giris.adlar.map(([bit, ad]) => (
                <button
                  key={bit}
                  type="button"
                  role="switch"
                  className="pb-button"
                  aria-checked={bitAcik(okumalar[0] ?? 0, bit)}
                  onClick={() => {
                    setOkumalar([(okumalar[0] ?? 0) ^ (1 << bit)]);
                    setAn(null);
                  }}
                >
                  <span>{ad}</span>
                  <b>{bitAcik(okumalar[0] ?? 0, bit) ? 1 : 0}</b>
                </button>
              ))}
            </fieldset>
          )}
          {giris.tur === "okumalar" && (
            <fieldset className="lab-devre-giris">
              <legend>{cev("Düğmenin sekiz okunuşu, soldan sağa")}</legend>
              {okumalar.map((v, i) => (
                <button
                  // biome-ignore lint/suspicious/noArrayIndexKey: okumanın kimliği sırasıdır
                  key={i}
                  type="button"
                  role="switch"
                  className="pb-button"
                  aria-checked={v === 1}
                  aria-label={cev("{0}. okuma", i + 1)}
                  onClick={() =>
                    setOkumalar(okumalar.map((x, j) => (j === i ? 1 - x : x)))
                  }
                >
                  <b>{v}</b>
                </button>
              ))}
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={() => setOkumalar([0, 1, 0, 1, 1, 1, 0, 0])}
              >
                {cev("Titreyen düğmeyi dene")}
              </button>
            </fieldset>
          )}
          <label className="lab-devre-editor">
            <span>{cev("Program (8086, NASM yazımı)")}</span>
            <textarea
              value={kod}
              spellCheck={false}
              rows={Math.min(26, Math.max(8, kod.split("\n").length))}
              onChange={(e) => kodla(e.target.value)}
            />
          </label>
          {sonuc.hata && (
            <p className="pb-notice pb-notice-warn" role="alert">
              {cev("{0}. satır:", sonuc.hata.satir)} {sonuc.hata.metin}
            </p>
          )}
          <button
            type="button"
            className="pb-button"
            disabled={kod === devre.kod}
            onClick={() => kodla(devre.kod)}
          >
            {cev("Başlangıç kodu")}
          </button>
        </div>
        <div className="lab-devre-sonuc">
          <Cikis devre={devre} yazilan={sonuc.yazilan} an={simdi} />
          <div className="lab-devre-an">
            <button
              type="button"
              className="pb-button"
              disabled={n < 2}
              onClick={() => {
                if (oynuyor) return setOynuyor(false);
                if (simdi >= n) setAn(0);
                setOynuyor(true);
              }}
            >
              {oynuyor ? cev("Duraklat") : cev("Oynat")}
            </button>
            <label>
              <span>{cev("OUT {0} / {1}", simdi, n)}</span>
              <input
                type="range"
                min={0}
                max={n}
                value={simdi}
                disabled={!n}
                onChange={(e) => {
                  setOynuyor(false);
                  setAn(Number(e.target.value));
                }}
              />
            </label>
          </div>
          <p className="pb-js-durum">
            {!n
              ? cev("Program hiçbir porta yazmadı.")
              : son
                ? cev(
                    "Son yazılan: {0}h portuna {1}b",
                    hex(son.port, 2),
                    son.deger.toString(2).padStart(8, "0"),
                  )
                : cev("Program daha hiçbir şey yazmadı; bütün çıkışlar 0.")}
          </p>
          <h3>{cev("Dene")}</h3>
          <ul className="pb-arac-gorev">
            {devre.gorevler.map((g, i) => (
              <li key={g.metin} data-tamam={gorevler[i] || undefined}>
                <span aria-hidden="true">{gorevler[i] ? "✓" : "○"}</span>
                <span>
                  {g.metin} {gorevler[i] && <b>{cev("Oldu.")}</b>}
                  <details>
                    <summary>{cev("İpucu")}</summary>
                    <p>{g.ipucu}</p>
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() => setCozum(cozum === i ? null : i)}
                    >
                      {cozum === i ? cev("Çözümü gizle") : cev("Çözümü göster")}
                    </button>
                    {cozum === i && (
                      <pre className="pb-code">
                        <code>{g.cozum}</code>
                      </pre>
                    )}
                  </details>
                </span>
              </li>
            ))}
          </ul>
          <h3>{cev("Nasıl çalışır?")}</h3>
          <ul>
            {devre.aciklama.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p>
            <b>{cev("Gerçek devrede:")}</b> {devre.gercekte}
          </p>
        </div>
      </div>
    </section>
  );
}

/** Assembly ile elektronik (0.9.6). Program her değişiklikte baştan çalıştırılır. */
export default function Elektronik({ onLab }: { onLab?: () => void }) {
  const [id, setId] = useState(DEVRELER[0]?.id);
  const devre = DEVRELER.find((d) => d.id === id);
  return (
    <article className="pb-lesson-page pb-web-araclar">
      <h1>{cev("Elektronik devreler")}</h1>
      <p className="pb-lesson-summary">
        {cev(
          "Bir bayt yaz, ışık yansın. Devreler ve port numaraları PraxByte’ın modelidir; bilgisayarının gerçek portlarına ulaşılmaz.",
        )}
      </p>
      <div className="pb-js-sekme">
        {DEVRELER.map((d) => (
          <button
            key={d.id}
            type="button"
            className="pb-button"
            aria-pressed={d.id === id}
            onClick={() => setId(d.id)}
          >
            {cevAd(d.ad)}
          </button>
        ))}
      </div>
      {devre && <DevreEkrani key={devre.id} devre={devre} />}
      <details>
        <summary>{cev("Elektronik kavramları")}</summary>
        <dl className="lab-kavramlar">
          {KAVRAMLAR.map(([ad, metin]) => (
            <div key={ad}>
              <dt>{ad}</dt>
              <dd>{metin}</dd>
            </div>
          ))}
        </dl>
      </details>
      {onLab && (
        <p>
          {cev(
            "Yazmaçları, bayrakları ve belleği adım adım izlemek için programı Assembly laboratuvarına yapıştır.",
          )}{" "}
          <button type="button" className="pb-metin-dugme" onClick={onLab}>
            {cev("Laboratuvarı aç")}
          </button>
        </p>
      )}
    </article>
  );
}
