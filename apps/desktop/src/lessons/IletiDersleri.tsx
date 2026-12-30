import { useState } from "react";
import { cev } from "../dil";
import { CATALOG, type LessonMeta } from "./catalog";
import { type IletiDersi, INGILIZCE_MODULLERI } from "./ingilizce";

const DIL_ADI = { cpp: "C++", python: "Python", javascript: "JavaScript" };

/** Teknik İngilizce modülleri (0137): gerçek bir hata iletisini bütün olarak okuma. Yanıtlar kaydedilmez. */
export function IletiDersleri(p: { onDers: (m: LessonMeta) => void }) {
  const [modulNo, setModulNo] = useState(0);
  const [no, setNo] = useState(0);
  const [secilen, setSecilen] = useState<number | null>(null);
  const modul = INGILIZCE_MODULLERI[modulNo];
  const d = modul?.iletiler[no];
  if (!modul || !d) return null;
  const git = (m: number, n: number) => {
    setModulNo(m);
    setNo(n);
    setSecilen(null);
  };
  return (
    <section className="pb-kelime-ileti" aria-labelledby="pb-ileti-dersleri">
      <h2 id="pb-ileti-dersleri">{cev("Hata iletisini anla")}</h2>
      <label>
        {cev("Modül")}
        <select
          className="pb-input"
          value={modulNo}
          onChange={(e) => git(Number(e.target.value), 0)}
        >
          {INGILIZCE_MODULLERI.map((m, i) => (
            <option key={m.id} value={i}>
              {m.ad}
            </option>
          ))}
        </select>
      </label>
      <p>{modul.amac}</p>
      <p className="pb-kelime-sayi" role="status">
        {cev("İleti {0} / {1}", no + 1, modul.iletiler.length)} ·{" "}
        {DIL_ADI[d.dil]}
      </p>
      <pre className="pb-io">{d.kod}</pre>
      <p className="pb-kelime-ozgun" lang="en">
        {d.ileti}
      </p>
      <Ayrinti key={d.id} d={d} secilen={secilen} sec={setSecilen} />
      <div className="pb-actions">
        <button
          type="button"
          className="pb-button"
          disabled={no === 0}
          onClick={() => git(modulNo, no - 1)}
        >
          {cev("Önceki ileti")}
        </button>
        <button
          type="button"
          className="pb-button"
          disabled={no === modul.iletiler.length - 1}
          onClick={() => git(modulNo, no + 1)}
        >
          {cev("Sonraki ileti")}
        </button>
        {CATALOG.filter((l) => l.id === d.ders).map((l) => (
          <button
            key={l.id}
            type="button"
            className="pb-metin-dugme"
            onClick={() => p.onDers(l)}
          >
            {cev("Ders: {0}", l.title)}
          </button>
        ))}
      </div>
    </section>
  );
}

/** Önce soru, sonra açıklama: öğrenci iletiyi kendisi okumayı denesin diye çeviri yanıttan sonra açılır. */
function Ayrinti(p: {
  d: IletiDersi;
  secilen: number | null;
  sec: (n: number) => void;
}) {
  const { d, secilen } = p;
  return (
    <>
      <fieldset className="pb-ileti-soru">
        <legend>{d.soru}</legend>
        {d.secenekler.map((s, i) => (
          <label key={s}>
            <input
              type="radio"
              name={d.id}
              checked={secilen === i}
              onChange={() => p.sec(i)}
            />
            <span>{s}</span>
          </label>
        ))}
      </fieldset>
      <p role="status">
        {secilen !== null &&
          `${secilen === d.dogru ? cev("Doğru.") : cev("Bu değil. Doğrusu: {0}", d.secenekler[d.dogru])} ${d.neden}`}
      </p>
      {secilen !== null && (
        <dl>
          <div>
            <dt>{cev("Türkçesi")}</dt>
            <dd>{d.turkce}</dd>
          </div>
          <div>
            <dt>{cev("Ne söylüyor?")}</dt>
            <dd>{d.aciklama}</dd>
          </div>
          <div>
            <dt>{cev("Belgede nasıl geçer?")}</dt>
            <dd>
              <span lang="en">{d.cumle[0]}</span>
              <br />
              {d.cumle[1]}
            </dd>
          </div>
          <div>
            <dt lang="en">{d.karisan[0]}</dt>
            <dd>{d.karisan[1]}</dd>
          </div>
        </dl>
      )}
    </>
  );
}
