import { lazy, Suspense, useMemo, useState } from "react";
import { cev, cevAd } from "../dil";
import { useProfileState } from "../profile/store";
import { AkisSemasi } from "./AkisSemasi";
import { akisAdimi, akisCikar, degiskenDurumu } from "./akis";
import { CATALOG } from "./catalog";
import { Code, formatValue } from "./Exercises";
import { type AdimBilgisi, izBilgisi } from "./izBilgisi.ts";
import { labSource } from "./labSource";
import type { Ornek } from "./ornekler";
import { BetikSahnesi, SorguSahnesi } from "./tsql/Gorunum";
import type { LessonContent, Trace } from "./types";
import { demoSteps, keyLabel } from "./types";

const LessonLab = lazy(() => import("./LessonLab"));

/**
 * Dersin örneğini adım adım gösterir. Örneğin adı her zaman yazar; ders metninden farklı bir örnek
 * ancak öğrenci listeden seçerse açılır.
 */
export function OrnekPaneli(props: {
  lesson: LessonContent;
  ornekler: Ornek[];
  secili: string;
  onSec: (id: string) => void;
}) {
  const { ornekler } = props;
  const o = ornekler.find((x) => x.id === props.secili) ?? ornekler[0];
  if (!o) return null;
  const adimli = o.iz || o.demo || o.sorgu || o.betik;
  return (
    <section className="pb-demo pb-ornek" aria-labelledby="pb-ornek-baslik">
      <h2 id="pb-ornek-baslik">{cev("Adım adım izle")}</h2>
      {ornekler.length > 1 ? (
        <label className="pb-secim pb-ornek-secim">
          <span>{cev("Gösterilen örnek")}</span>
          <select value={o.id} onChange={(e) => props.onSec(e.target.value)}>
            {ornekler.map((x) => (
              <option key={x.id} value={x.id}>
                {`${x.ad}${x.iz || x.demo || x.sorgu || x.betik ? "" : cev(" (yalnız kod ve çıktı)")}`}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="pb-ornek-ad">
          {cev("Gösterilen örnek:")} <strong>{o.ad}</strong>
        </p>
      )}
      {o.demo && <Demo key={o.id} lesson={props.lesson} />}
      {o.iz && <TraceView key={o.id} trace={o.iz} />}
      {o.sorgu && <SorguSahnesi key={o.id} sorgu={o.sorgu} />}
      {o.betik && <BetikSahnesi key={o.id} betik={o.betik} />}
      {!adimli && o.bolum && (
        <>
          <Code lines={o.bolum.code ?? []} dil="cpp" />
          {o.bolum.input && (
            <div className="pb-io-block">
              <span>{cev("Klavyeden girilenler")}</span>
              <pre className="pb-io">{o.bolum.input.join("\n")}</pre>
            </div>
          )}
          {o.bolum.output && (
            <div className="pb-io-block">
              <span>{cev("Beklenen çıktı")}</span>
              <pre className="pb-io">{o.bolum.output.join("\n")}</pre>
            </div>
          )}
          <p className="pb-demo-note">
            {cev(
              "Bu örneğin adım adım izlemesi yok; kodu ve beklenen çıktısı gösteriliyor.",
            )}
          </p>
        </>
      )}
    </section>
  );
}

/** Assembly örneği: yazmaç, bellek ve bayrakların her komuttan önceki ve sonraki değeri. */
function Demo({ lesson }: { lesson: LessonContent }) {
  const [trying, openLab] = useState(false);
  const { session } = useProfileState();
  const source = labSource(lesson);
  const d = lesson.demo;
  const [i, setI] = useState(0);
  if (!d) return null;
  const { steps } = demoSteps(d);
  const step = steps[i];
  if (!step) return null;
  const before = steps[Math.max(0, i - 1)]?.values ?? step.values;
  return (
    <>
      {trying && source && session && (
        <Suspense fallback={<p>{cev("Laboratuvar açılıyor…")}</p>}>
          <LessonLab
            source={source}
            session={session}
            title={CATALOG.find((m) => m.id === lesson.id)?.title ?? lesson.id}
            close={() => openLab(false)}
          />
        </Suspense>
      )}
      <div className="pb-demo-grid">
        <div>
          <Code lines={d.code} active={step.line} dil="asm" />
          <p role="status" className="pb-demo-text">
            {d.notes[i] ?? ""}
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
              disabled={i === steps.length - 1}
              onClick={() => setI(i + 1)}
            >
              {cev("Sonraki adım")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={i === 0}
              onClick={() => setI(0)}
            >
              {cev("Baştan")}
            </button>
            {source && session && (
              <button
                type="button"
                className="pb-button"
                onClick={() => openLab(true)}
              >
                {cev("Laboratuvarda dene")}
              </button>
            )}
          </div>
        </div>
        <table className="pb-demo-regs">
          <caption>{cev("Adım {0} / {1}", i, steps.length - 1)}</caption>
          <thead>
            <tr>
              <th scope="col">{cev("Ad")}</th>
              <th scope="col">{cev("Önce")}</th>
              <th scope="col">{cev("Sonra")}</th>
            </tr>
          </thead>
          <tbody>
            {d.show.map((k, n) => {
              const a = before[n] ?? null;
              const b = step.values[n] ?? null;
              const changed = i > 0 && a !== b;
              return (
                <tr key={k} data-changed={changed || undefined}>
                  <th scope="row">{keyLabel(k)}</th>
                  <td>{i === 0 ? "–" : formatValue(k, a, d.format)}</td>
                  <td>{`${formatValue(k, b, d.format)}${changed ? cev(" · değişti") : ""}`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="pb-demo-note">
        {cev(
          "Hazır örnek: kod ve değerler ders için önceden belirlendi. Bu ekran kod çalıştırmaz; satırları senin yerine izler.",
        )}
      </p>
      <p className="pb-demo-note">{cevAd(d.assumption)}</p>
    </>
  );
}

/** Kaçıncı turda olunduğu ve koşulun neden doğru ya da yanlış olduğu. */
function IzBilgisi({ b, satir }: { b: AdimBilgisi; satir: number }) {
  const cok = b.turlar.length > 1;
  return (
    <dl className="pb-iz-bilgi">
      <div>
        <dt>{cev("Çalışan satır")}</dt>
        <dd>{satir + 1}</dd>
      </div>
      {b.turlar.map((t, n) => (
        <div key={t.satir}>
          <dt>
            {!cok
              ? cev("Döngü turu")
              : n === 0
                ? cev("Dış döngü turu")
                : n === b.turlar.length - 1
                  ? cev("İç döngü turu")
                  : cev("Ara döngü turu")}
          </dt>
          <dd>{t.tur}</dd>
        </div>
      ))}
      {b.kosul && (
        <div data-sonuc={b.kosul.sonuc}>
          <dt>{cev("Koşul")}</dt>
          <dd>
            <code>{b.kosul.kosul}</code>
            {b.kosul.degerli && (
              <>
                {" → "}
                <code>{b.kosul.degerli}</code>
              </>
            )}
            {" → "}
            <strong>{b.kosul.sonuc ? cev("doğru") : cev("yanlış")}</strong>
          </dd>
        </div>
      )}
    </dl>
  );
}

/** C++ satır izleme: hazır değerler adım adım gösterilir; kod çalıştırılmaz. */
function TraceView({ trace }: { trace: Trace }) {
  const [i, setI] = useState(0);
  const bilgi = useMemo(() => izBilgisi(trace), [trace]);
  const akis = useMemo(() => akisCikar(trace), [trace]);
  const step = trace.steps[i];
  if (!step) return null;
  const b = bilgi[i];
  return (
    <>
      <div className="pb-demo-grid">
        <div>
          <Code lines={trace.code} active={step.line} dil="cpp" />
          <p role="status" className="pb-demo-text">
            {cevAd(step.note)}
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
              disabled={i === trace.steps.length - 1}
              onClick={() => setI(i + 1)}
            >
              {cev("Sonraki adım")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={i === 0}
              onClick={() => setI(0)}
            >
              {cev("Baştan")}
            </button>
          </div>
        </div>
        <div>
          {b && step.line !== null && <IzBilgisi b={b} satir={step.line} />}
          {trace.vars.length > 0 && (
            <table className="pb-demo-regs">
              <caption>
                {cev("Adım {0} / {1}", i, trace.steps.length - 1)}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{cev("Değişken")}</th>
                  <th scope="col">{cev("Önce")}</th>
                  <th scope="col">{cev("Sonra")}</th>
                </tr>
              </thead>
              <tbody>
                {trace.vars.map((k) => {
                  const v = degiskenDurumu(trace.steps, i, k);
                  return (
                    <tr key={k} data-changed={v.degisti || undefined}>
                      <th scope="row">{k}</th>
                      <td>{v.once}</td>
                      <td>{`${v.sonra}${v.degisti ? cev(" · değişti") : ""}`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {trace.vars.length === 0 && (
            <p className="pb-demo-note">
              {cev("Adım {0} / {1}", i, trace.steps.length - 1)}
            </p>
          )}
          {trace.input && (
            <div className="pb-io-block">
              <span>{cev("Klavyeden girilenler")}</span>
              <pre className="pb-io">{trace.input.join("\n")}</pre>
            </div>
          )}
          <div className="pb-io-block">
            <span>{cev("Ekran çıktısı (bu adıma kadar)")}</span>
            <pre className="pb-io">
              {step.out.length ? step.out.join("\n") : " "}
            </pre>
          </div>
          {akis && (
            <AkisSemasi akis={akis} etkin={akisAdimi(akis, trace, bilgi, i)} />
          )}
        </div>
      </div>
      <p className="pb-demo-note">
        {cev(
          "Hazır örnek: değerler ders için önceden hazırlandı ve derleyiciyle sınandı. Bu ekran kod çalıştırmaz; satırları senin yerine izler.",
        )}
      </p>
      {trace.assumption && (
        <p className="pb-demo-note">{cevAd(trace.assumption)}</p>
      )}
    </>
  );
}
