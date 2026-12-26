import { useState } from "react";
import { metinler } from "../dil";
import { adresHesapla, onalti, sozcukBaytlari } from "./adresHesabi.ts";
import { sayiOku } from "./sayiDonustur.ts";

/** Segment ve ofsetten fiziksel adresi, sözcüğün bellekteki baytlarını gösterir (0.9.4). */
export default function BellekAdresi() {
  const t = metinler().adres;
  const [yazi, setYazi] = useState(["1000h", "0200h", "1234h"]);
  const [s, o, d] = yazi.map((x) => {
    const n = sayiOku(x);
    return n !== null && n >= 0 && n <= 0xffff ? n : null;
  });
  const a = s != null && o != null ? adresHesapla(s, o) : null;
  return (
    <div className="pb-lesson-page">
      <h1>{t.baslik}</h1>
      <p className="pb-lesson-summary">{t.giris}</p>
      <div className="pb-filtreler">
        {[t.segment, t.ofset, t.deger].map((ad, i) => (
          <label className="pb-secim" key={ad}>
            <span>{ad}</span>
            <input
              value={yazi[i]}
              maxLength={20}
              spellCheck={false}
              aria-invalid={[s, o, d][i] == null}
              aria-describedby="pb-adres-ileti"
              onChange={(e) =>
                setYazi(yazi.map((x, k) => (k === i ? e.target.value : x)))
              }
            />
          </label>
        ))}
      </div>
      <p id="pb-adres-ileti" role="status">
        {!a || d == null
          ? t.gecersiz
          : a.tasti
            ? t.tasti(onalti(a.toplam, 6), onalti(a.fiziksel, 5))
            : t.sonuc(onalti(a.fiziksel, 5))}
      </p>
      {a && s != null && o != null && d != null && (
        <>
          <h2>{t.hesap}</h2>
          <pre className="pb-sekil">
            {`${onalti(s * 16, 5).padStart(9)}   ${t.kaydir}\n+ ${onalti(o).padStart(7)}   ${t.ofset}\n= ${onalti(a.toplam, 5).padStart(7)}`}
          </pre>
          <h2>{t.bellek(onalti(d))}</h2>
          <table className="pb-lesson-table">
            <thead>
              <tr>
                <th scope="col">{t.yer}</th>
                <th scope="col">{t.fiziksel}</th>
                <th scope="col">{t.bayt}</th>
              </tr>
            </thead>
            <tbody>
              {sozcukBaytlari(s, o, d).map((x, i) => (
                <tr key={x.ofset}>
                  <th scope="row">{`${onalti(s)}:${onalti(x.ofset)}`}</th>
                  <td>{onalti(x.fiziksel, 5)}</td>
                  <td>{`${onalti(x.bayt, 2)} (${i ? t.yuksek : t.dusuk})`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            {t.ayni(`${onalti(a.sade[0])}:${onalti(a.sade[1])}`, a.ciftSayisi)}
          </p>
        </>
      )}
    </div>
  );
}
