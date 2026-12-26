import { lazy, Suspense, useMemo, useState } from "react";
import { useGecmisState } from "../app/gecmis";
import { type Screen, Shell } from "../app/Shell";
import { cev } from "../dil";
import { SorguMetni, TabloGorunumu } from "../lessons/tsql/Gorunum";
import { readSession, writeSession } from "../session";
import { Iskelet } from "../ui/Iskelet";
import { Sema } from "./Sema";
import { SQL_SORULARI } from "./sorular.ts";
import { konulara, VERITABANLARI, type Veritabani } from "./veritabanlari.ts";
import "../lessons/dersler.css";
import "./sqlgorsel.css";

const ANAHTAR = "praxbyte.sqlgorsel";
/** Açık olan bölüm: görsel anlatım ya da kendi sorgusu. */
export const KIP = "praxbyte.sqlkip";
type Sekme = "adim" | "sema" | "veri";
const SEKMELER: [Sekme, string][] = [
  ["adim", cev("Adımlar")],
  ["sema", cev("İlişki şeması")],
  ["veri", cev("Tablo verisi")],
];
const ilk = VERITABANLARI[0] as Veritabani;

const SqlCalisma = lazy(() => import("../sqlortam/SqlCalisma"));

/** SQL laboratuvarı: hazır örneklerin görsel anlatımı ve öğrencinin kendi sorgusu (0.9.5). */
export default function SqlEkrani(props: {
  onNavigate: (s: Screen) => void;
  onDers: (id: string) => void;
}) {
  const [kip, setKip] = useState<"gorsel" | "kendi">(
    readSession<{ kip?: string }>(KIP)?.kip === "kendi" ? "kendi" : "gorsel",
  );
  const gec = (k: "gorsel" | "kendi") => {
    writeSession(KIP, { kip: k });
    setKip(k);
  };
  return kip === "kendi" ? (
    <Suspense fallback={<Iskelet ad={cev("SQLite çalışma ortamı")} />}>
      <SqlCalisma
        {...props}
        onGorsel={(vt, ornek) => {
          if (vt) writeSession(ANAHTAR, { vt, ornek });
          gec("gorsel");
        }}
      />
    </Suspense>
  ) : (
    <GorselSql {...props} onKendi={() => gec("kendi")} />
  );
}

/** Görsel SQL ortamı: hazır örnek sorguları tablolarla birlikte adım adım gösterir (0.8.4). */
function GorselSql(props: {
  onNavigate: (s: Screen) => void;
  onDers: (id: string) => void;
  onKendi: () => void;
}) {
  const kayit = readSession<{ vt?: string; ornek?: string }>(ANAHTAR);
  const [vtId, setVt] = useState(
    VERITABANLARI.some((v) => v.id === kayit?.vt)
      ? (kayit?.vt as string)
      : ilk.id,
  );
  const vt = VERITABANLARI.find((v) => v.id === vtId) ?? ilk;
  const [ornekId, setOrnek] = useState(kayit?.ornek ?? "");
  const ornek = vt.ornekler.find((x) => x.id === ornekId) ?? vt.ornekler[0];
  const betik = useMemo(() => ornek?.betik(), [ornek]);
  const [i, setI] = useGecmisState("sql-adim", 0);
  const [sekme, setSekme] = useGecmisState<Sekme>("sql-sekme", "adim");
  const [tablo, setTablo] = useGecmisState<string | null>("sql-tablo", null);
  const gorunen = vt.tablolar.find((t) => t.ad === tablo) ?? vt.tablolar[0];

  const sec = (v: string, x: string) => {
    setVt(v);
    setOrnek(x);
    setI(0);
    setSekme("adim");
    writeSession(ANAHTAR, { vt: v, ornek: x });
  };
  const tabloAc = (ad: string) => {
    setTablo(ad);
    if (sekme === "adim") setSekme("veri");
  };

  const adimlar = betik?.adimlar ?? [];
  const a = adimlar[i];
  const son = adimlar.length - 1;
  // Art arda gelen aynı aşamalar tek düğmede toplanır.
  const asamalar = adimlar.reduce<{ ad: string; bas: number; bit: number }[]>(
    (l, x, n) => {
      const o = l.at(-1);
      if (o?.ad === x.asama) o.bit = n;
      else l.push({ ad: x.asama, bas: n, bit: n });
      return l;
    },
    [],
  );

  const soru = ornek && SQL_SORULARI[ornek.id];

  return (
    <Shell
      screen="sqllab"
      trail={[cev("SQL çalışma alanı"), vt.ad]}
      unsavedFiles={() => []}
      onBack={() => props.onNavigate("home")}
      onNavigate={props.onNavigate}
      status={
        <span>
          {cev(
            "Hazır örneklerin adım adım anlatımı. Kendi sorgun SQLite çalışma ortamında çalışır.",
          )}
        </span>
      }
    >
      <div className="pb-sg">
        <aside className="pb-sg-sol" aria-label={cev("Veritabanı")}>
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={props.onKendi}
          >
            {cev("Kendi sorgunu yaz")}
          </button>
          <label>
            {cev("Örnek veritabanı")}
            <select
              className="pb-select"
              value={vt.id}
              onChange={(e) => sec(e.target.value, "")}
            >
              {VERITABANLARI.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.ad}
                </option>
              ))}
            </select>
          </label>
          <p>{vt.aciklama}</p>
          <h2>{cev("Tablolar")}</h2>
          {vt.tablolar.map((t) => (
            <details key={t.ad} open={t.ad === tablo || undefined}>
              <summary>
                <strong>{t.ad}</strong>{" "}
                <small>
                  {t.satirlar.length} {cev("satır")}
                </small>
              </summary>
              <ul>
                {t.sutunlar.map((s) => (
                  <li key={s.ad}>
                    {s.anahtar && (
                      <span className="pb-sql-anahtar" data-tur={s.anahtar}>
                        {s.anahtar}
                      </span>
                    )}
                    {s.ad}
                    <small>
                      {s.tur}
                      {s.bos ? cev(" · NULL olabilir") : ""}
                      {s.hedef ? cev(" · {0} tablosuna", s.hedef.tablo) : ""}
                    </small>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="pb-button"
                onClick={() => tabloAc(t.ad)}
              >
                {t.ad} {cev("verisini göster")}
              </button>
            </details>
          ))}
          <p className="pb-demo-note">
            <strong>{cev("Veride dikkat et:")}</strong> {vt.dikkat}
          </p>
        </aside>

        <section className="pb-sg-orta" aria-labelledby="pb-sg-soru">
          <label>
            {cev("Hazır örnek")}
            <select
              className="pb-select"
              value={ornek?.id}
              onChange={(e) => sec(vt.id, e.target.value)}
            >
              {konulara(vt.ornekler).map(([konu, l]) => (
                <optgroup key={konu} label={konu}>
                  {l.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.ad}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <h1 id="pb-sg-soru">{ornek?.soru}</h1>
          {betik && <SorguMetni satirlar={betik.sql} etkin={a?.satir} />}
          <ol
            className="pb-sg-asama"
            aria-label={cev("Mantıksal işlem sırası")}
          >
            {asamalar.map((x) => (
              <li key={x.bas}>
                <button
                  type="button"
                  aria-current={i >= x.bas && i <= x.bit ? "step" : undefined}
                  onClick={() => {
                    setI(x.bas);
                    setSekme("adim");
                  }}
                >
                  {x.ad}
                </button>
              </li>
            ))}
          </ol>
          <p role="status" className="pb-demo-text">
            <strong>
              {cev("{0} · adım {1} / {2}", a?.asama, i + 1, son + 1)}
            </strong>
            <br />
            {a?.not}
          </p>
          <div className="pb-ex-actions">
            <button
              type="button"
              className="pb-button"
              disabled={i === 0}
              onClick={() => setI(i - 1)}
            >
              {cev("Önceki adım")}
            </button>
            <button
              type="button"
              className="pb-button pb-button-primary"
              disabled={i >= son}
              onClick={() => {
                setI(i + 1);
                setSekme("adim");
              }}
            >
              {cev("Sonraki adım")}
            </button>
            <button
              type="button"
              className="pb-button"
              onClick={() => {
                setI(son);
                setSekme("adim");
              }}
            >
              {cev("Sonuca git")}
            </button>
            <button type="button" className="pb-button" onClick={() => setI(0)}>
              {cev("Baştan")}
            </button>
          </div>
          {soru && (
            <div className="pb-sg-soru">
              <p>
                <strong>{cev("Önce tahmin et:")}</strong> {soru.soru}
              </p>
              <details key={ornek?.id}>
                <summary>{cev("Yanıtı göster")}</summary>
                <p>{soru.yanit}</p>
              </details>
            </div>
          )}
          <p className="pb-demo-note">
            {cev(
              "Adımlar sorgunun anlamını açıklayan mantıksal sıradır. SQL Server, aynı sonucu veren başka bir fiziksel sıra (sorgu planı) seçebilir.",
            )}
          </p>
          {ornek && (
            <button
              type="button"
              className="pb-button"
              onClick={() => props.onDers(ornek.ders)}
            >
              {cev("Bu konunun dersini aç")}
            </button>
          )}
        </section>

        <section className="pb-sg-sag" aria-label={cev("Tablolar ve şema")}>
          <div
            role="tablist"
            aria-label={cev("Görünüm")}
            className="pb-sg-sekme"
          >
            {SEKMELER.map(([id, ad]) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`pb-sg-${id}`}
                aria-selected={sekme === id}
                aria-controls="pb-sg-panel"
                onClick={() => setSekme(id)}
              >
                {ad}
              </button>
            ))}
          </div>
          <div
            role="tabpanel"
            id="pb-sg-panel"
            aria-labelledby={`pb-sg-${sekme}`}
          >
            {sekme === "adim" &&
              a?.tablolar.map((t, n) => (
                <TabloGorunumu
                  // biome-ignore lint/suspicious/noArrayIndexKey: tablolar sabit sırada
                  key={n}
                  {...t}
                  bosMetin={cev("Bu tabloda henüz satır yok.")}
                />
              ))}
            {sekme === "sema" && (
              <Sema vt={vt} secili={tablo} onSec={setTablo} />
            )}
            {sekme === "veri" && gorunen && (
              <>
                <div className="pb-ex-actions">
                  {vt.tablolar.map((t) => (
                    <button
                      key={t.ad}
                      type="button"
                      className="pb-button"
                      aria-pressed={t === gorunen}
                      onClick={() => setTablo(t.ad)}
                    >
                      {t.ad}
                    </button>
                  ))}
                </div>
                <TabloGorunumu {...gorunen} turler />
              </>
            )}
          </div>
        </section>
      </div>
    </Shell>
  );
}
