import { useState } from "react";
import { metinler } from "../dil";
import {
  BOYLAR,
  DUZENLER,
  type Duzen,
  diziYap,
  dogrusalArama,
  ikiliArama,
  SIRALAMALAR,
} from "./algoritma.ts";
import { Code } from "./Exercises";

/** Dört sıralama ve iki aramanın yaptığı işi aynı dizi üzerinde sayar (0.9.4). */
export default function AlgoritmaKarsilastirma() {
  const t = metinler().algoritma;
  const [n, setN] = useState(32);
  const [duzen, setDuzen] = useState<Duzen>("karisik");
  const [kod, setKod] = useState(0);
  const dizi = diziYap(duzen, n);
  const sonuc = SIRALAMALAR.map((s) => s.sirala([...dizi]));
  const enCok = Math.max(...sonuc.map((x) => x.karsilastirma + x.yazma), 1);
  const secili = SIRALAMALAR[kod] ?? SIRALAMALAR[0];
  return (
    <div className="pb-lesson-page">
      <h1>{t.baslik}</h1>
      <p className="pb-lesson-summary">{t.giris}</p>
      <div className="pb-filtreler">
        <label className="pb-secim">
          <span>{t.boy}</span>
          <select value={n} onChange={(e) => setN(Number(e.target.value))}>
            {BOYLAR.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label className="pb-secim">
          <span>{t.duzen}</span>
          <select
            value={duzen}
            onChange={(e) => setDuzen(e.target.value as Duzen)}
          >
            {DUZENLER.map((x) => (
              <option key={x} value={x}>
                {t.duzenler[x]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="pb-dizi-onizleme">
        {t.dizi}{" "}
        <code>
          {dizi.slice(0, 16).join(" ")}
          {n > 16 ? " …" : ""}
        </code>
      </p>
      <h2>{t.siralama}</h2>
      <table className="pb-lesson-table pb-sayim">
        <thead>
          <tr>
            <th scope="col">{t.yontem}</th>
            <th scope="col">{t.karsilastirma}</th>
            <th scope="col">{t.yazma}</th>
            <th scope="col">{t.toplam}</th>
          </tr>
        </thead>
        <tbody>
          {SIRALAMALAR.map((s, i) => {
            const x = sonuc[i] ?? { karsilastirma: 0, yazma: 0 };
            const toplam = x.karsilastirma + x.yazma;
            return (
              <tr key={s.id}>
                <th scope="row">{t.adlar[s.id]}</th>
                <td>{x.karsilastirma}</td>
                <td>{x.yazma}</td>
                <td>
                  {toplam}
                  <span
                    className="pb-sayim-cubuk"
                    aria-hidden="true"
                    style={{ width: `${(100 * toplam) / enCok}%` }}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p>{t.yorum[duzen]}</p>
      <h2>{t.arama}</h2>
      <p>{t.aramaNot(n)}</p>
      <table className="pb-lesson-table pb-sayim">
        <thead>
          <tr>
            <th scope="col">{t.aranan}</th>
            <th scope="col">{t.dogrusal}</th>
            <th scope="col">{t.ikili}</th>
          </tr>
        </thead>
        <tbody>
          {(
            [
              [t.ilk, 1],
              [t.orta, n / 2],
              [t.son, n],
              [t.yok, n + 1],
            ] as [string, number][]
          ).map(([ad, a]) => (
            <tr key={ad}>
              <th scope="row">{`${ad} (${a})`}</th>
              <td>{dogrusalArama(n, a)}</td>
              <td>{ikiliArama(n, a)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>{t.kod}</h2>
      <label className="pb-secim">
        <span>{t.yontem}</span>
        <select value={kod} onChange={(e) => setKod(Number(e.target.value))}>
          {SIRALAMALAR.map((s, i) => (
            <option key={s.id} value={i}>
              {t.adlar[s.id]}
            </option>
          ))}
        </select>
      </label>
      <p className="pb-demo-note">{t.kodNot}</p>
      <Code lines={secili?.kod.split("\n") ?? []} dil="cpp" />
    </div>
  );
}
