import { useState } from "react";
import { cev } from "../dil";
import { type EkranSirasi, gorunenSatirlar } from "./duzen.ts";
import type { Hucre, Sonuc } from "./motor.ts";
import "./sonuc.css";

const yazi = (h: Hucre) =>
  h.tur === "bos"
    ? "NULL"
    : h.tur === "ondalik"
      ? h.deger.replace(/\.0$/, "")
      : h.deger;

/** Motordan gelen sonuç tablosu. Sayılar sağa yaslanır, NULL ayrıca işaretlenir. */
export function SonucTablosu(props: {
  ad: string;
  sonuc: Sonuc;
  /** Vurgulanacak satırlar (karşılaştırmada farklı olanlar). */
  farkli?: ReadonlySet<number> | undefined;
  /** Başlıkla sıralama ve satır arama açılır. */
  duzenlenebilir?: boolean;
}) {
  const { sonuc: s } = props;
  const [sira, setSira] = useState<EkranSirasi | null>(null);
  const [ara, setAra] = useState("");
  // Yeni sonuç gelince eski sıralama ve arama kalmaz.
  const [onceki, setOnceki] = useState(s);
  if (onceki !== s) {
    setOnceki(s);
    setSira(null);
    setAra("");
  }
  const arac = props.duzenlenebilir && s.satirlar.length > 1;
  const satirlar = arac
    ? gorunenSatirlar(s, sira, ara)
    : s.satirlar.map((_, i) => i);
  const sirala = (n: number) =>
    setSira((e) =>
      e?.sutun !== n
        ? { sutun: n, azalan: false }
        : e.azalan
          ? null
          : { sutun: n, azalan: true },
    );
  const tablo = (
    <section
      className="pb-sql-kaydir"
      aria-label={props.ad}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: geniş tablo klavyeyle de kaydırılabilsin
      tabIndex={0}
    >
      <table className="pb-sql-tablo">
        <caption>
          {props.ad} · {s.toplam} {cev("satır")}
          {s.toplam > s.satirlar.length &&
            cev(" (ilk {0} satır gösteriliyor)", s.satirlar.length)}
        </caption>
        <thead>
          <tr>
            {s.sutunlar.map((x, n) => (
              <th
                // biome-ignore lint/suspicious/noArrayIndexKey: aynı ad iki kez geçebilir
                key={n}
                scope="col"
                aria-sort={
                  sira?.sutun === n
                    ? sira.azalan
                      ? "descending"
                      : "ascending"
                    : undefined
                }
              >
                {arac ? (
                  <button
                    type="button"
                    className="pb-so-sirala"
                    onClick={() => sirala(n)}
                  >
                    {x}
                  </button>
                ) : (
                  x
                )}
              </th>
            ))}
            {props.farkli && <th scope="col">{cev("Durum")}</th>}
          </tr>
        </thead>
        <tbody>
          {satirlar.map((i) => (
            <tr
              key={i}
              data-durum={props.farkli?.has(i) ? "silindi" : undefined}
            >
              {s.satirlar[i]?.map((h, n) => (
                <td
                  // biome-ignore lint/suspicious/noArrayIndexKey: hücreler sütun sırasında
                  key={n}
                  data-null={h.tur === "bos" || undefined}
                  data-sayi={
                    h.tur === "tam" || h.tur === "ondalik" || undefined
                  }
                >
                  {yazi(h)}
                </td>
              ))}
              {props.farkli && (
                <td>{props.farkli.has(i) ? cev("eşi yok") : cev("aynı")}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!s.satirlar.length && (
        <p>{cev("Sorgu çalıştı, koşula uyan satır yok.")}</p>
      )}
    </section>
  );
  if (!arac) return tablo;
  return (
    <>
      <div className="pb-so-arac">
        <label>
          {cev("Sonuçta ara")}
          <input
            type="search"
            className="pb-input"
            value={ara}
            onChange={(e) => setAra(e.target.value)}
          />
        </label>
        <output>
          {ara.trim() ? cev("{0} satır eşleşti.", satirlar.length) : ""}
          {sira
            ? ` ${cev("Bu sıra yalnız ekrandadır; sorgunun sırasını ORDER BY belirler.")}`
            : ""}
        </output>
      </div>
      {tablo}
    </>
  );
}

const anahtar = (r: Hucre[]) =>
  JSON.stringify(
    r.map((h) =>
      h.tur === "tam" || h.tur === "ondalik"
        ? Math.round(Number(h.deger) * 1e6) / 1e6
        : h.tur === "bos"
          ? null
          : h.deger,
    ),
  );
/** `a` içinde olup `b` içinde eşi bulunmayan satırların yerleri (yinelenen satırlar sayılır). */
export function esiOlmayan(a: Sonuc, b: Sonuc): Set<number> {
  const kalan = new Map<string, number>();
  for (const r of b.satirlar)
    kalan.set(anahtar(r), (kalan.get(anahtar(r)) ?? 0) + 1);
  const l = new Set<number>();
  a.satirlar.forEach((r, i) => {
    const n = kalan.get(anahtar(r)) ?? 0;
    if (n) kalan.set(anahtar(r), n - 1);
    else l.add(i);
  });
  return l;
}
