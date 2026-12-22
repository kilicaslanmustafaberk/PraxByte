import { useMemo, useState } from "react";
import { useGecmisState } from "../app/gecmis";
import { type Screen, Shell } from "../app/Shell";
import { SorguMetni, TabloGorunumu } from "../lessons/tsql/Gorunum";
import { readSession, writeSession } from "../session";
import { Sema } from "./Sema";
import { VERITABANLARI, type Veritabani } from "./veritabanlari.ts";
import "../lessons/dersler.css";
import "./sqlgorsel.css";

const ANAHTAR = "praxbyte.sqlgorsel";
type Sekme = "adim" | "sema" | "veri";
const SEKMELER: [Sekme, string][] = [
  ["adim", "Adımlar"],
  ["sema", "İlişki şeması"],
  ["veri", "Tablo verisi"],
];
const ilk = VERITABANLARI[0] as Veritabani;

/** Görsel SQL ortamı: hazır örnek sorguları tablolarla birlikte adım adım gösterir (0.8.4). */
export default function SqlEkrani(props: {
  onNavigate: (s: Screen) => void;
  onDers: (id: string) => void;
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

  return (
    <Shell
      screen="sqllab"
      trail={["Görsel SQL ortamı", vt.ad]}
      unsavedFiles={() => []}
      onBack={() => props.onNavigate("home")}
      onNavigate={props.onNavigate}
      status={
        <span>
          Hazır örnekler. Bu ekran SQL Server çalıştırmaz ve serbest sorgu kabul
          etmez.
        </span>
      }
    >
      <div className="pb-sg">
        <aside className="pb-sg-sol" aria-label="Veritabanı">
          <label>
            Örnek veritabanı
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
          <h2>Tablolar</h2>
          {vt.tablolar.map((t) => (
            <details key={t.ad} open={t.ad === tablo || undefined}>
              <summary>
                <strong>{t.ad}</strong> <small>{t.satirlar.length} satır</small>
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
                      {s.bos ? " · NULL olabilir" : ""}
                      {s.hedef ? ` · ${s.hedef.tablo} tablosuna` : ""}
                    </small>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="pb-button"
                onClick={() => tabloAc(t.ad)}
              >
                {t.ad} verisini göster
              </button>
            </details>
          ))}
          <p className="pb-demo-note">
            <strong>Veride dikkat et:</strong> {vt.dikkat}
          </p>
        </aside>

        <section className="pb-sg-orta" aria-labelledby="pb-sg-soru">
          <label>
            Hazır örnek
            <select
              className="pb-select"
              value={ornek?.id}
              onChange={(e) => sec(vt.id, e.target.value)}
            >
              {vt.ornekler.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.ad}
                </option>
              ))}
            </select>
          </label>
          <h1 id="pb-sg-soru">{ornek?.soru}</h1>
          {betik && <SorguMetni satirlar={betik.sql} etkin={a?.satir} />}
          <ol className="pb-sg-asama" aria-label="Mantıksal işlem sırası">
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
            <strong>{`${a?.asama} · adım ${i + 1} / ${son + 1}`}</strong>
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
              Önceki adım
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
              Sonraki adım
            </button>
            <button
              type="button"
              className="pb-button"
              onClick={() => {
                setI(son);
                setSekme("adim");
              }}
            >
              Sonuca git
            </button>
            <button type="button" className="pb-button" onClick={() => setI(0)}>
              Baştan
            </button>
          </div>
          <p className="pb-demo-note">
            Adımlar sorgunun anlamını açıklayan mantıksal sıradır. SQL Server,
            aynı sonucu veren başka bir fiziksel sıra (sorgu planı) seçebilir.
          </p>
          {ornek && (
            <button
              type="button"
              className="pb-button"
              onClick={() => props.onDers(ornek.ders)}
            >
              Bu konunun dersini aç
            </button>
          )}
        </section>

        <section className="pb-sg-sag" aria-label="Tablolar ve şema">
          <div role="tablist" aria-label="Görünüm" className="pb-sg-sekme">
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
                  bosMetin="Bu tabloda henüz satır yok."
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
