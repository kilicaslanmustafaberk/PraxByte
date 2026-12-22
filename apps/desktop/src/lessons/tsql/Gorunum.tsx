import { useState } from "react";
import type { Section } from "../types";
import {
  type Deger,
  hedefSatir,
  hucre,
  type Sorgu,
  type SorguAdimi,
  type Sutun,
  sorguAdimlari,
  sorguSatirlari,
  sorguSonucu,
  type Tablo,
} from "./tablo.ts";

const SOZCUK =
  /(N?'(?:[^']|'')*')|\b(SELECT|DISTINCT|TOP|WITH TIES|AS|FROM|WHERE|AND|OR|NOT|IN|BETWEEN|LIKE|IS|NULL|ORDER BY|ASC|DESC)\b/g;

/** Yalnız renklendirir; sorguyu yorumlamaz. */
function Renkli({ metin }: { metin: string }) {
  const parca: { t: string; tur?: string }[] = [];
  let son = 0;
  for (const m of metin.matchAll(SOZCUK)) {
    if (m.index > son) parca.push({ t: metin.slice(son, m.index) });
    parca.push({ t: m[0], tur: m[1] ? "metin" : "anahtar" });
    son = m.index + m[0].length;
  }
  if (son < metin.length) parca.push({ t: metin.slice(son) });
  return (
    <code>
      {parca.map((p, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
        <span key={i} data-sozcuk={p.tur}>
          {p.t}
        </span>
      ))}
    </code>
  );
}

export function SorguMetni(props: { satirlar: string[]; etkin?: number }) {
  return (
    <figure className="pb-sql-sorgu">
      <figcaption>Sorgu</figcaption>
      <ol className="pb-code" aria-label="T-SQL sorgusu">
        {props.satirlar.map((s, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
            key={i}
            aria-current={props.etkin === i ? "step" : undefined}
          >
            <Renkli metin={s} />
          </li>
        ))}
      </ol>
    </figure>
  );
}

const DURUM_ADI: Record<SorguAdimi["durum"][number], string> = {
  bekliyor: "sırada",
  inceleniyor: "inceleniyor",
  kaldi: "kaldı",
  elendi: "elendi",
};

/** Tablo görünümü. `turler` sütun türlerini ve anahtarları, `durum` satırın neden vurgulandığını gösterir. */
/** Sayı sütunu, NULL hücresi ve başlığıyla birlikte sağa yaslanır. */
const sayisal = (s?: { tur: string }) => /int|decimal/.test(s?.tur ?? "");

export function TabloGorunumu(props: {
  ad: string;
  sutunlar: Sutun[];
  satirlar: Deger[][];
  turler?: boolean;
  durum?: SorguAdimi["durum"];
  vurgu?: number | null;
  /** Vurgulanan sütunlar. */
  sutunVurgu?: string[];
  /** İşaretlenebilir satırlar (satır seçme alıştırması). */
  secim?: { secili: Set<number>; degistir: (i: number) => void };
}) {
  const { durum, secim } = props;
  return (
    <section
      className="pb-sql-kaydir"
      aria-label={props.ad}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: geniş tablo klavyeyle de kaydırılabilsin
      tabIndex={0}
    >
      <table className="pb-sql-tablo">
        <caption>{props.ad}</caption>
        <thead>
          <tr>
            {secim && <th scope="col">Seç</th>}
            {props.sutunlar.map((s) => (
              <th
                key={s.ad}
                scope="col"
                data-sayi={sayisal(s) || undefined}
                data-vurgu={props.sutunVurgu?.includes(s.ad) || undefined}
              >
                {s.anahtar && (
                  <span className="pb-sql-anahtar" data-tur={s.anahtar}>
                    {s.anahtar}
                  </span>
                )}
                {s.ad}
                {props.turler && (
                  <small>{`${s.tur} · ${s.bos ? "NULL olabilir" : "NOT NULL"}`}</small>
                )}
              </th>
            ))}
            {durum && <th scope="col">Durum</th>}
          </tr>
        </thead>
        <tbody>
          {props.satirlar.map((r, i) => (
            <tr
              // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
              key={i}
              data-durum={durum?.[i]}
              data-vurgu={
                props.vurgu === i || secim?.secili.has(i) || undefined
              }
            >
              {secim && (
                <td>
                  <input
                    type="checkbox"
                    aria-label={`${i + 1}. satır: ${r.map((d) => d ?? "NULL").join(", ")}`}
                    checked={secim.secili.has(i)}
                    onChange={() => secim.degistir(i)}
                  />
                </td>
              )}
              {r.map((d, n) => (
                <td
                  key={props.sutunlar[n]?.ad}
                  data-null={d === null || undefined}
                  data-sayi={sayisal(props.sutunlar[n]) || undefined}
                >
                  {hucre(d, props.sutunlar[n]?.tur ?? "")}
                </td>
              ))}
              {durum && <td>{DURUM_ADI[durum[i] ?? "bekliyor"]}</td>}
            </tr>
          ))}
          {!props.satirlar.length && (
            <tr>
              <td colSpan={props.sutunlar.length || 1}>
                Sonuç boş: hiçbir satır dönmez.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

const HAZIR_NOT =
  "Hazır örnek: sonuçlar ders için hesaplandı. Bu ekran SQL Server çalıştırmaz.";

/** Sorgu ile beklenen sonucu yan yana gösterir. */
function SorguVeSonuc({ sorgu }: { sorgu: Sorgu }) {
  const r = sorguSonucu(sorgu);
  return (
    <>
      <div className="pb-sql-ikili">
        <SorguMetni satirlar={sorguSatirlari(sorgu).map((s) => s.metin)} />
        <TabloGorunumu
          ad={`Beklenen sonuç · ${r.satirlar.length} satır`}
          sutunlar={r.sutunlar.map((s) => ({ ...s, anahtar: undefined }))}
          satirlar={r.satirlar}
        />
      </div>
      <p className="pb-demo-note">{HAZIR_NOT}</p>
    </>
  );
}

/** FK değerini izler: seçilen satırın diğer tabloda hangi satırı gösterdiği. */
function IliskiGorunumu(props: { cocuk: Tablo; fk: string; ana: Tablo }) {
  const { cocuk, fk, ana } = props;
  const [i, setI] = useState(0);
  const hedef = hedefSatir(cocuk, fk, i, ana);
  const s = cocuk.sutunlar.find((x) => x.ad === fk);
  const deger =
    cocuk.satirlar[i]?.[cocuk.sutunlar.findIndex((x) => x.ad === fk)] ?? null;
  return (
    <div className="pb-sql-iliski">
      <div className="pb-sql-ikili">
        <TabloGorunumu
          ad={cocuk.ad}
          sutunlar={cocuk.sutunlar}
          satirlar={cocuk.satirlar}
          vurgu={i}
          sutunVurgu={[fk]}
        />
        <TabloGorunumu
          ad={ana.ad}
          sutunlar={ana.sutunlar}
          satirlar={ana.satirlar}
          vurgu={hedef}
          sutunVurgu={s?.hedef ? [s.hedef.sutun] : []}
        />
      </div>
      <p role="status" className="pb-demo-text">
        {hedef === null
          ? `${cocuk.ad} tablosunun ${i + 1}. satırında ${fk} NULL. Bu satır ${ana.ad} tablosunda hiçbir satıra bağlı değildir.`
          : `${cocuk.ad} tablosunun ${i + 1}. satırında ${fk} = ${deger}. Aynı değer ${ana.ad} tablosunun ${hedef + 1}. satırındaki ${s?.hedef?.sutun} sütunundadır.`}
      </p>
      <div className="pb-ex-actions">
        <button
          type="button"
          className="pb-button"
          disabled={i === 0}
          onClick={() => setI(i - 1)}
        >
          Önceki satır
        </button>
        <button
          type="button"
          className="pb-button pb-button-primary"
          disabled={i === cocuk.satirlar.length - 1}
          onClick={() => setI(i + 1)}
        >
          Sonraki satır
        </button>
      </div>
    </div>
  );
}

/** Ders bölümündeki tablo, sorgu ve ilişki görünümleri. */
export function SqlBolumu({ sql }: { sql: NonNullable<Section["sql"]> }) {
  return (
    <>
      {sql.tablolar?.map((t) => (
        <TabloGorunumu
          key={t.ad}
          ad={t.ad}
          sutunlar={t.sutunlar}
          satirlar={t.satirlar}
          turler={sql.turler}
        />
      ))}
      {sql.sorgu && <SorguVeSonuc sorgu={sql.sorgu} />}
      {sql.iliski && <IliskiGorunumu {...sql.iliski} />}
    </>
  );
}

/** Sorgunun adım adım gösterimi: hangi satır neden kaldı, sonuç nasıl oluştu. */
export function SorguSahnesi({ sorgu }: { sorgu: Sorgu }) {
  const [i, setI] = useState(0);
  const adimlar = sorguAdimlari(sorgu);
  const metin = sorguSatirlari(sorgu);
  const a = adimlar[i];
  if (!a) return null;
  const bolum =
    a.asama === "DISTINCT" || a.asama === "TOP" ? "SELECT" : a.asama;
  return (
    <section className="pb-demo" aria-labelledby="pb-sahne-baslik">
      <h2 id="pb-sahne-baslik">Sorguyu adım adım izle</h2>
      <p className="pb-demo-note">{HAZIR_NOT}</p>
      <SorguMetni
        satirlar={metin.map((s) => s.metin)}
        etkin={metin.findIndex((s) => s.bolum === bolum)}
      />
      <p role="status" className="pb-demo-text">
        <strong>{`${a.asama} · adım ${i + 1} / ${adimlar.length}`}</strong>
        <br />
        {a.not}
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
          disabled={i === adimlar.length - 1}
          onClick={() => setI(i + 1)}
        >
          Sonraki adım
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => setI(adimlar.length - 1)}
        >
          Sonuca git
        </button>
        <button type="button" className="pb-button" onClick={() => setI(0)}>
          Baştan
        </button>
      </div>
      <TabloGorunumu
        ad={`Kaynak: ${sorgu.tablo.ad}`}
        sutunlar={sorgu.tablo.sutunlar}
        satirlar={sorgu.tablo.satirlar}
        durum={a.durum}
      />
      {a.sonuc && (
        <TabloGorunumu
          ad={`${i === adimlar.length - 1 ? "Beklenen sonuç" : "Ara sonuç"} · ${a.sonuc.satirlar.length} satır`}
          sutunlar={a.sonuc.sutunlar.map((s) => ({ ...s, anahtar: undefined }))}
          satirlar={a.sonuc.satirlar}
        />
      )}
    </section>
  );
}
