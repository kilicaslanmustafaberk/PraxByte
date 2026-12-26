import { useCallback, useId, useMemo, useState } from "react";
import { cev } from "../dil";
import {
  ARACLAR,
  type Arac,
  type Degerler,
  type Denetim,
  hexOku,
  hexYaz,
  hsldenRgb,
  hslYap,
  karsitlik,
  okunurYap,
  type Rgb,
} from "./araclar";
import { sayfaOku } from "./belge";
import { KutuModeli, OgeAgaci } from "./Ogeler";
import {
  type KutuOlcusu,
  Onizleme,
  type OnizlemeTutamaci,
  olc,
} from "./Onizleme";
import { webLabaTasi } from "./tasi";
import { WebKodu } from "./WebKodu";

const SEKMELER: [string, string][] = [
  ...ARACLAR.map((a): [string, string] => [a.id, a.ad]),
  ["renk", cev("Renk")],
  ["ekran", cev("Ekrana uyum")],
  ["agac", cev("Öğe ağacı")],
];

/** HTML ve CSS'yi kaydırıcı ve seçimlerle denemek için araçlar (0.9.6). */
export default function WebAraclari(p: { onLab?: () => void }) {
  const [acik, setAcik] = useState("kutu");
  const arac = ARACLAR.find((a) => a.id === acik);
  return (
    <div className="pb-lesson-page pb-web-araclar">
      <h1>{cev("Etkileşimli araçlar")}</h1>
      <p className="pb-lesson-summary">
        {cev(
          "Değerleri değiştir, sonucu hemen gör. Sayfayı tarayıcının kendisi çizer; üretilen kodu laboratuvarda sürdürebilirsin.",
        )}
      </p>
      <fieldset className="pb-js-sekme">
        <legend className="pb-gizli">{cev("Araç")}</legend>
        {SEKMELER.map(([id, ad]) => (
          <button
            key={id}
            type="button"
            className="pb-button"
            aria-pressed={acik === id}
            onClick={() => setAcik(id)}
          >
            {ad}
          </button>
        ))}
      </fieldset>
      {arac && <GenelArac key={arac.id} a={arac} onLab={p.onLab} />}
      {acik === "renk" && <RenkAraci />}
      {acik === "ekran" && <EkranAraci onLab={p.onLab} />}
      {acik === "agac" && <AgacAraci onLab={p.onLab} />}
    </div>
  );
}

const ilkler = (a: Arac): Degerler =>
  Object.fromEntries(
    a.gruplar.flatMap((g) => g.denetimler).map((d) => [d.k, d.ilk]),
  );

function Alan(p: { d: Denetim; v: Degerler; onDeger: (s: string) => void }) {
  const { d } = p;
  const id = useId();
  const deger = p.v[d.k] ?? d.ilk;
  const kapali = !!d.acik && !d.acik(p.v);
  return (
    <div className="pb-arac-alan">
      <label htmlFor={id}>{d.ad}</label>
      {d.tur === "sec" ? (
        <select
          id={id}
          value={deger}
          disabled={kapali}
          onChange={(e) => p.onDeger(e.target.value)}
        >
          {d.secenekler.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      ) : (
        <span className="pb-arac-kaydirici">
          <input
            id={id}
            type="range"
            min={d.enAz}
            max={d.enCok}
            step={d.adim ?? 1}
            value={deger}
            disabled={kapali}
            aria-valuetext={`${deger}${d.birim ?? ""}`}
            onChange={(e) => p.onDeger(e.target.value)}
          />
          <output htmlFor={id}>{`${deger}${d.birim ?? ""}`}</output>
        </span>
      )}
    </div>
  );
}

function KodAlani(p: {
  ad: string;
  html: string;
  css: string;
  onLab?: () => void;
  onSifirla?: () => void;
}) {
  const { onLab } = p;
  return (
    <>
      <details open>
        <summary>{cev("CSS kodu")}</summary>
        <WebKodu kod={p.css} dil="css" />
      </details>
      <details>
        <summary>{cev("HTML kodu")}</summary>
        <WebKodu kod={p.html} dil="html" />
      </details>
      <div className="pb-arac-isler">
        {onLab && (
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              webLabaTasi({ ad: p.ad, html: p.html, css: p.css, js: "" });
              onLab();
            }}
          >
            {cev("Laboratuvarda aç")}
          </button>
        )}
        {p.onSifirla && (
          <button type="button" className="pb-button" onClick={p.onSifirla}>
            {cev("Başlangıç değerleri")}
          </button>
        )}
      </div>
    </>
  );
}

function GenelArac({ a, onLab }: { a: Arac; onLab?: () => void }) {
  const [v, setV] = useState(() => ilkler(a));
  const [olcu, setOlcu] = useState<KutuOlcusu | null>(null);
  const { html, css } = useMemo(() => a.kur(v), [a, v]);
  const cizildi = useCallback(
    (t: OnizlemeTutamaci) => {
      const e = t.belge()?.querySelector(a.olculen);
      setOlcu(e ? olc(e) : null);
    },
    [a],
  );
  return (
    <>
      <p>{a.giris}</p>
      <div className="pb-arac">
        <div className="pb-arac-ayar">
          {a.gruplar.map((g) => (
            <fieldset key={g.ad} className="pb-yuzey">
              <legend>{g.ad}</legend>
              {g.denetimler.map((d) => (
                <Alan
                  key={d.k}
                  d={d}
                  v={v}
                  onDeger={(s) => setV({ ...v, [d.k]: s })}
                />
              ))}
            </fieldset>
          ))}
        </div>
        <div className="pb-arac-sonuc">
          <Onizleme
            html={html}
            css={css}
            ad={cev("Önizleme: {0}", a.ad)}
            yukseklik={a.yukseklik ?? 320}
            onCizildi={cizildi}
          />
          <p role="status">{a.not(v)}</p>
          {a.id === "kutu" && olcu && <KutuModeli o={olcu} />}
          <h2>{cev("Dene")}</h2>
          <ul className="pb-arac-gorev">
            {a.gorevler.map((g) => {
              const tamam = g.tamam(v);
              return (
                <li key={g.metin} data-tamam={tamam || undefined}>
                  <span aria-hidden="true">{tamam ? "✓" : "○"}</span>
                  <span>
                    {g.metin} {tamam && <strong>{cev("Oldu.")}</strong>}
                  </span>
                </li>
              );
            })}
          </ul>
          <KodAlani
            ad={a.ad}
            html={html}
            css={css}
            onLab={onLab}
            onSifirla={() => setV(ilkler(a))}
          />
        </div>
      </div>
    </>
  );
}

const rgbYaz = (r: Rgb) => `rgb(${r.join(" ")})`;
const hslYaz = ([h, s, l]: Rgb) => `hsl(${h} ${s}% ${l}%)`;

function RenkAlani(p: { ad: string; r: Rgb; onRenk: (r: Rgb) => void }) {
  const id = useId();
  const [yazi, setYazi] = useState<string | null>(null);
  const hsl = hslYap(p.r);
  const gecersiz = yazi !== null && !hexOku(yazi);
  return (
    <fieldset className="pb-yuzey">
      <legend>{p.ad}</legend>
      <div className="pb-arac-alan">
        <label htmlFor={`${id}h`}>HEX</label>
        <input
          id={`${id}h`}
          value={yazi ?? hexYaz(p.r)}
          spellCheck={false}
          maxLength={7}
          aria-invalid={gecersiz}
          aria-describedby={gecersiz ? `${id}i` : undefined}
          onChange={(e) => {
            setYazi(e.target.value);
            const r = hexOku(e.target.value);
            if (r) p.onRenk(r);
          }}
          onBlur={() => setYazi(null)}
        />
      </div>
      {gecersiz && (
        <p id={`${id}i`} role="status">
          {cev("# işaretinden sonra 3 ya da 6 hane yaz: 0-9 ve a-f.")}
        </p>
      )}
      {(["R", "G", "B"] as const).map((k, i) => (
        <Alan
          key={k}
          d={{ k, ad: k, tur: "sayi", ilk: "0", enAz: 0, enCok: 255 }}
          v={{ [k]: String(p.r[i]) }}
          onDeger={(s) =>
            p.onRenk(p.r.map((x, j) => (j === i ? Number(s) : x)) as Rgb)
          }
        />
      ))}
      <dl className="pb-web-stil">
        <div>
          <dt>RGB</dt>
          <dd>
            <code>{rgbYaz(p.r)}</code>
          </dd>
        </div>
        <div>
          <dt>HSL</dt>
          <dd>
            <code>{hslYaz(hsl)}</code>
          </dd>
        </div>
      </dl>
      <Alan
        d={{
          k: "l",
          ad: cev("Açıklık (HSL)"),
          tur: "sayi",
          ilk: "0",
          enAz: 0,
          enCok: 100,
          birim: "%",
        }}
        v={{ l: String(hsl[2]) }}
        onDeger={(s) => p.onRenk(hsldenRgb([hsl[0], hsl[1], Number(s)]))}
      />
    </fieldset>
  );
}

function RenkAraci() {
  const [yazi, setYazi] = useState<Rgb>([118, 127, 118]);
  const [zemin, setZemin] = useState<Rgb>([255, 255, 255]);
  const oran = karsitlik(yazi, zemin);
  const oneri = oran < 4.5 ? okunurYap(yazi, zemin, 4.5) : null;
  const css = `.kart {\n  padding: 16px;\n  background-color: ${hexYaz(zemin)};\n  color: ${hexYaz(yazi)};\n}`;
  const goster = Math.floor(oran * 100) / 100;
  const olcutler: [string, number][] = [
    [cev("Olağan yazı"), 4.5],
    [cev("Büyük yazı (24 piksel ya da 18,66 piksel kalın)"), 3],
    [cev("Simge ve alan kenarlığı"), 3],
    [cev("Artırılmış karşıtlık (AAA), olağan yazı"), 7],
  ];
  return (
    <>
      <p>
        {cev(
          "Yazı ve zemin rengini seç. Karşıtlık oranı 1 ile 21 arasındadır; büyüdükçe yazı daha kolay okunur.",
        )}
      </p>
      <div className="pb-arac">
        <div className="pb-arac-ayar">
          <RenkAlani ad={cev("Yazı rengi")} r={yazi} onRenk={setYazi} />
          <RenkAlani ad={cev("Zemin rengi")} r={zemin} onRenk={setZemin} />
        </div>
        <div className="pb-arac-sonuc">
          <Onizleme
            html={
              '<div class="kart">\n  <h2>Çalışma saatleri</h2>\n  <p>Hafta içi 9.00 ile 20.00 arasında açığız.</p>\n</div>'
            }
            css={css}
            ad={cev("Önizleme: {0}", cev("Renk"))}
            yukseklik={170}
          />
          <p role="status">
            <strong>
              {cev(
                "Karşıtlık {0} : 1",
                goster.toLocaleString("tr", { maximumFractionDigits: 2 }),
              )}
            </strong>
          </p>
          <table className="pb-lesson-table">
            <thead>
              <tr>
                <th scope="col">{cev("Nerede")}</th>
                <th scope="col">{cev("En az")}</th>
                <th scope="col">{cev("Sonuç")}</th>
              </tr>
            </thead>
            <tbody>
              {olcutler.map(([ad, x]) => (
                <tr key={ad}>
                  <th scope="row">{ad}</th>
                  <td>{`${x.toLocaleString("tr")} : 1`}</td>
                  <td>{oran >= x ? cev("Yeterli") : cev("Yetersiz")}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {oneri && (
            <p>
              {cev("Aynı tonda okunur en yakın yazı rengi: {0}", hexYaz(oneri))}{" "}
              <button
                type="button"
                className="pb-button"
                onClick={() => setYazi(oneri)}
              >
                {cev("Bu rengi kullan")}
              </button>
            </p>
          )}
          <WebKodu kod={css} dil="css" />
        </div>
      </div>
    </>
  );
}

const EKRAN = {
  html: '<header>Çınar Kütüphanesi</header>\n<main class="kartlar">\n  <article>Masal saati</article>\n  <article>Söyleşi</article>\n  <article>Satranç</article>\n  <article>Atölye</article>\n</main>',
  css: "body {\n  margin: 0;\n  font-family: sans-serif;\n}\nheader {\n  padding: 16px;\n  background-color: #17531b;\n  color: white;\n}\n.kartlar {\n  display: grid;\n  gap: 16px;\n  padding: 16px;\n}\narticle {\n  padding: 24px;\n  border: 1px solid #767f76;\n}\n@media (min-width: 600px) {\n  .kartlar {\n    grid-template-columns: 1fr 1fr;\n  }\n}\n@media (min-width: 1000px) {\n  .kartlar {\n    grid-template-columns: repeat(4, 1fr);\n  }\n}",
};
const KIRILMALAR: [number, string][] = [
  [0, cev("Temel kurallar: tek sütun")],
  [600, cev("min-width: 600px: iki sütun")],
  [1000, cev("min-width: 1000px: dört sütun")],
];

function EkranAraci({ onLab }: { onLab?: () => void }) {
  const [g, setG] = useState("375");
  return (
    <>
      <p>
        {cev(
          "Ekran genişliğini değiştir. Medya sorguları seçtiğin genişliğe göre açılıp kapanır; geniş ekranlar sığsın diye küçültülerek gösterilir.",
        )}
      </p>
      <Alan
        d={{
          k: "g",
          ad: cev("Ekran genişliği"),
          tur: "sayi",
          ilk: "375",
          enAz: 280,
          enCok: 1400,
          birim: "px",
        }}
        v={{ g }}
        onDeger={setG}
      />
      <div className="pb-arac-isler">
        {[320, 375, 768, 1280].map((x) => (
          <button
            key={x}
            type="button"
            className="pb-button"
            aria-pressed={g === String(x)}
            onClick={() => setG(String(x))}
          >
            {`${x}px`}
          </button>
        ))}
      </div>
      <Onizleme
        {...EKRAN}
        ad={cev("Önizleme: {0}", cev("Ekrana uyum"))}
        genislik={Number(g)}
        yukseklik={380}
      />
      <ul className="pb-arac-gorev">
        {KIRILMALAR.map(([en, ad]) => {
          const acik = Number(g) >= en;
          return (
            <li key={en} data-tamam={acik || undefined}>
              <span aria-hidden="true">{acik ? "✓" : "○"}</span>
              <span>
                {ad} <strong>{acik ? cev("Geçerli") : cev("Kapalı")}</strong>
              </span>
            </li>
          );
        })}
      </ul>
      <KodAlani ad={cev("Ekrana uyum")} {...EKRAN} onLab={onLab} />
    </>
  );
}

const AGAC_HTML =
  '<header>\n  <h1>Çınar</h1>\n  <nav>\n    <a href="#saat">Saatler</a>\n    <a href="#ay">Etkinlikler</a>\n  </nav>\n</header>\n<main>\n  <h2 id="saat">Çalışma saatleri</h2>\n  <p class="not">Pazartesi <strong>kapalı</strong>.</p>\n  <ul>\n    <li>Salı 9.00</li>\n    <li>Cumartesi 11.00</li>\n  </ul>\n</main>';

function AgacAraci({ onLab }: { onLab?: () => void }) {
  const id = useId();
  const [html, setHtml] = useState(AGAC_HTML);
  const [secili, setSecili] = useState<number | null>(null);
  const [ustunde, setUstunde] = useState<number | null>(null);
  const [olcu, setOlcu] = useState<KutuOlcusu | null>(null);
  const [tutamac, setTutamac] = useState<OnizlemeTutamaci | null>(null);
  const agac = useMemo(() => sayfaOku(html).agac, [html]);
  const sec = (no: number) => {
    setSecili(no);
    const e = tutamac?.oge(no);
    setOlcu(e ? olc(e) : null);
  };
  return (
    <>
      <p>
        {cev(
          "Tarayıcı HTML'yi iç içe öğelerden oluşan bir ağaca (DOM) çevirir. Ağaçta bir satırın üstüne gel: önizlemedeki yeri çizilir. Önizlemede bir öğeye tıkla: ağaçtaki satırı seçilir.",
        )}
      </p>
      <div className="pb-arac">
        <div className="pb-arac-ayar">
          <label htmlFor={id}>{cev("HTML kodu")}</label>
          <textarea
            id={id}
            className="pb-js-duzenle"
            rows={16}
            spellCheck={false}
            value={html}
            onChange={(e) => {
              setHtml(e.target.value);
              setSecili(null);
              setUstunde(null);
              setOlcu(null);
            }}
          />
          <div className="pb-arac-isler">
            <button
              type="button"
              className="pb-button"
              onClick={() => {
                setHtml(AGAC_HTML);
                setSecili(null);
                setOlcu(null);
              }}
            >
              {cev("Başlangıç değerleri")}
            </button>
            {onLab && (
              <button
                type="button"
                className="pb-button"
                onClick={() => {
                  webLabaTasi({ ad: cev("Öğe ağacı"), html, css: "", js: "" });
                  onLab();
                }}
              >
                {cev("Laboratuvarda aç")}
              </button>
            )}
          </div>
        </div>
        <div className="pb-arac-sonuc">
          <Onizleme
            html={html}
            css=""
            ad={cev("Önizleme: {0}", cev("Öğe ağacı"))}
            yukseklik={300}
            isaret={ustunde ?? secili}
            onSec={sec}
            onCizildi={setTutamac}
          />
          <OgeAgaci
            agac={agac}
            secili={secili}
            onSec={sec}
            onUstunde={setUstunde}
          />
          {olcu && <KutuModeli o={olcu} />}
        </div>
      </div>
    </>
  );
}
