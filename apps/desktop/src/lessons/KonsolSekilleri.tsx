import { useState } from "react";
import { metinler } from "../dil";
import { Code } from "./Exercises";
import { SEKILLER, sekilCiz, sekilKodu } from "./sekiller.ts";

/** İç içe döngüyle çizilen şekiller: önce kuralı bul, sonra koda bak (0.9.4). */
export default function KonsolSekilleri() {
  const t = metinler().sekil;
  const [id, setId] = useState("ucgen");
  const [n, setN] = useState(5);
  const [satir, setSatir] = useState(1);
  /** İncelenen satırda iç döngülerin şimdiye kadar yazdığı karakter sayısı. */
  const [j, setJ] = useState<number | null>(null);
  const [acik, setAcik] = useState(false);
  const s = SEKILLER.find((x) => x.id === id) ?? SEKILLER[0];
  if (!s) return null;
  const cizim = sekilCiz(s, n);
  const i = Math.min(satir, cizim.length);
  const yazi = cizim[i - 1] ?? "";
  const ilerle = () => {
    if (j === null) {
      setSatir(1);
      setJ(1);
    } else if (j < yazi.length) setJ(j + 1);
    else if (i < cizim.length) {
      setSatir(i + 1);
      setJ(1);
    } else setJ(null);
  };
  const bosluk = yazi.length - yazi.trimStart().length;
  return (
    <div className="pb-lesson-page">
      <h1>{t.baslik}</h1>
      <p className="pb-lesson-summary">{t.giris}</p>
      <div className="pb-filtreler">
        <label className="pb-secim">
          <span>{t.sekil}</span>
          <select
            value={id}
            onChange={(e) => {
              setId(e.target.value);
              setSatir(1);
              setJ(null);
              setAcik(false);
            }}
          >
            {SEKILLER.map((x) => (
              <option key={x.id} value={x.id}>
                {x.ad}
              </option>
            ))}
          </select>
        </label>
        <label className="pb-secim">
          <span>{t.boy}</span>
          <select
            value={n}
            onChange={(e) => {
              setN(Number(e.target.value));
              setJ(null);
            }}
          >
            {[2, 3, 4, 5, 6, 7, 8, 9].map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label className="pb-secim">
          <span>{t.satir}</span>
          <select
            value={i}
            onChange={(e) => {
              setSatir(Number(e.target.value));
              setJ(null);
            }}
          >
            {cizim.map((_, k) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: satırın kimliği sırasıdır
              <option key={k} value={k + 1}>
                {k + 1}
              </option>
            ))}
          </select>
        </label>
      </div>
      <figure className="pb-sekil-kutu" aria-label={t.cizim(s.ad, n)}>
        <pre className="pb-sekil">
          {cizim.map((x, k) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: satırın kimliği sırasıdır
              key={k}
              className={k + 1 === i ? "secili" : undefined}
            >
              {`${String(k + 1).padStart(2)} | ${j === null || k + 1 < i ? x : k + 1 === i ? x.slice(0, j) : ""}\n`}
            </span>
          ))}
        </pre>
      </figure>
      <p role="status">
        {j === null
          ? t.satirNot(i, bosluk, yazi.length - bosluk)
          : t.adimNot(
              i,
              j,
              yazi[j - 1] ?? "",
              i === cizim.length && j === yazi.length,
            )}
      </p>
      <div className="pb-sekil-dugmeler">
        <button type="button" className="pb-button" onClick={ilerle}>
          {j === null ? t.adimla : t.ileri}
        </button>
        {j !== null && (
          <button
            type="button"
            className="pb-button"
            onClick={() => setJ(null)}
          >
            {t.tumu}
          </button>
        )}
        <button
          type="button"
          className="pb-button"
          aria-expanded={acik}
          onClick={() => setAcik(!acik)}
        >
          {acik ? t.gizle : t.goster}
        </button>
      </div>
      {acik && (
        <>
          <p>{s.kural}</p>
          <Code lines={sekilKodu(s, n).split("\n")} dil="cpp" />
        </>
      )}
    </div>
  );
}
