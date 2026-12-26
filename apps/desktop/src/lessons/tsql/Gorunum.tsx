import { useState } from "react";
import { cev } from "../../dil";
import type { Section } from "../types";
import type { Betik, Gorunen, SatirDurumu } from "./genis.ts";
import {
  type Deger,
  hedefSatir,
  hucre,
  type Sorgu,
  type Sutun,
  sorguAdimlari,
  sorguSatirlari,
  sorguSonucu,
  type Tablo,
} from "./tablo.ts";

const SOZCUK =
  /(N?'(?:[^']|'')*')|(--.*$)|\b(SELECT|DISTINCT|TOP|WITH|TIES|AS|FROM|WHERE|AND|OR|NOT|IN|BETWEEN|LIKE|IS|NULL|ORDER|GROUP|BY|ASC|DESC|HAVING|INNER|LEFT|RIGHT|FULL|CROSS|OUTER|JOIN|ON|UNION|ALL|INTERSECT|EXCEPT|EXISTS|OVER|PARTITION|ROWS|OFFSET|FETCH|NEXT|ONLY|CASE|WHEN|THEN|ELSE|END|CAST|CONVERT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|OUTPUT|TRUNCATE|CREATE|ALTER|DROP|TABLE|DATABASE|VIEW|PROCEDURE|FUNCTION|TRIGGER|INDEX|UNIQUE|CLUSTERED|NONCLUSTERED|INCLUDE|CONSTRAINT|PRIMARY|FOREIGN|KEY|REFERENCES|CHECK|DEFAULT|IDENTITY|ADD|DECLARE|IF|BEGIN|WHILE|BREAK|CONTINUE|RETURN|RETURNS|EXEC|PRINT|TRY|CATCH|THROW|TRANSACTION|COMMIT|ROLLBACK|ISOLATION|LEVEL|AFTER|USE|GO)\b/g;

/** Yalnız renklendirir; sorguyu yorumlamaz. */
export function Renkli({ metin }: { metin: string }) {
  const parca: { t: string; tur?: string }[] = [];
  let son = 0;
  for (const m of metin.matchAll(SOZCUK)) {
    if (m.index > son) parca.push({ t: metin.slice(son, m.index) });
    parca.push({ t: m[0], tur: m[1] ? "metin" : m[2] ? "yorum" : "anahtar" });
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

export function SorguMetni(props: {
  satirlar: string[];
  etkin?: number | number[];
}) {
  const etkin = [props.etkin ?? []].flat();
  return (
    <figure className="pb-sql-sorgu">
      <figcaption>{cev("Sorgu")}</figcaption>
      <ol className="pb-code" aria-label={cev("T-SQL sorgusu")}>
        {props.satirlar.map((s, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
            key={i}
            aria-current={etkin.includes(i) ? "step" : undefined}
          >
            <Renkli metin={s} />
          </li>
        ))}
      </ol>
    </figure>
  );
}

const DURUM_ADI: Record<SatirDurumu, string> = {
  bekliyor: cev("sırada"),
  inceleniyor: "inceleniyor",
  kaldi: cev("kaldı"),
  elendi: "elendi",
  eklendi: "eklendi",
  silindi: "silinecek",
  degisti: cev("değişti"),
};

/** Sayı sütunu, NULL hücresi ve başlığıyla birlikte sağa yaslanır. */
const sayisal = (s?: { tur: string }) => /int|decimal/.test(s?.tur ?? "");

/** Tablo görünümü. `turler` sütun türlerini, `durum` satırın sonucunu, `grup` satırın grubunu gösterir. */
export function TabloGorunumu(props: {
  ad: string;
  sutunlar: Sutun[];
  satirlar: Deger[][];
  turler?: boolean;
  durum?: SatirDurumu[];
  /** Satırın neden kaldığı ya da elendiği. */
  neden?: string[];
  vurgu?: number | number[] | null;
  grup?: number[];
  /** Vurgulanan sütunlar. */
  sutunVurgu?: string[];
  /** Satır yokken yazılacak metin. */
  bosMetin?: string;
  /** İşaretlenebilir satırlar (satır seçme alıştırması). */
  secim?: { secili: Set<number>; degistir: (i: number) => void };
}) {
  const { durum, secim, grup } = props;
  const vurgu = [props.vurgu ?? []].flat();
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
            {secim && <th scope="col">{cev("Seç")}</th>}
            {props.sutunlar.map((s, n) => (
              <th
                // biome-ignore lint/suspicious/noArrayIndexKey: birleştirmede aynı ad iki kez geçebilir
                key={n}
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
                  <small>{`${s.tur} · ${s.bos ? cev("NULL olabilir") : cev("NOT NULL")}`}</small>
                )}
              </th>
            ))}
            {grup && <th scope="col">{cev("Grup")}</th>}
            {props.neden && <th scope="col">{cev("Neden")}</th>}
            {durum && <th scope="col">{cev("Satır durumu")}</th>}
          </tr>
        </thead>
        <tbody>
          {props.satirlar.map((r, i) => (
            <tr
              // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
              key={i}
              data-durum={durum?.[i]}
              data-grup={grup ? (grup[i] ?? 0) % 6 : undefined}
              data-vurgu={
                vurgu.includes(i) || secim?.secili.has(i) || undefined
              }
            >
              {secim && (
                <td>
                  <input
                    type="checkbox"
                    aria-label={cev(
                      "{0}. satır: {1}",
                      i + 1,
                      r.map((d) => d ?? "NULL").join(", "),
                    )}
                    checked={secim.secili.has(i)}
                    onChange={() => secim.degistir(i)}
                  />
                </td>
              )}
              {r.map((d, n) => (
                <td
                  // biome-ignore lint/suspicious/noArrayIndexKey: hücreler sütun sırasında
                  key={n}
                  data-null={d === null || undefined}
                  data-sayi={sayisal(props.sutunlar[n]) || undefined}
                >
                  {hucre(d, props.sutunlar[n]?.tur ?? "")}
                </td>
              ))}
              {grup && <td>{(grup[i] ?? 0) + 1}</td>}
              {props.neden && (
                <td className="pb-sql-neden">{props.neden[i]}</td>
              )}
              {durum && <td>{DURUM_ADI[durum[i] ?? "bekliyor"]}</td>}
            </tr>
          ))}
          {!props.satirlar.length && (
            <tr>
              <td colSpan={props.sutunlar.length || 1}>
                {props.bosMetin ?? cev("Sonuç boş: hiçbir satır dönmez.")}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

const HAZIR_NOT = cev(
  "Hazır örnek: sonuçlar ders için hesaplandı. Bu ekran SQL Server çalıştırmaz.",
);

/** Sorgu ile beklenen sonucu yan yana gösterir. */
export function SorguVeSonuc({ sorgu }: { sorgu: Sorgu }) {
  const r = sorguSonucu(sorgu);
  return (
    <>
      <div className="pb-sql-ikili">
        <SorguMetni satirlar={sorguSatirlari(sorgu).map((s) => s.metin)} />
        <TabloGorunumu
          ad={cev("Beklenen sonuç · {0} satır", r.satirlar.length)}
          sutunlar={r.sutunlar.map((s) => ({ ...s, anahtar: undefined }))}
          satirlar={r.satirlar}
        />
      </div>
      <p className="pb-demo-note">{HAZIR_NOT}</p>
    </>
  );
}

/** Betiğin bir adımındaki tablolar. */
function AdimTablolari({ tablolar }: { tablolar: Gorunen[] }) {
  return (
    <div className="pb-sql-ikili">
      {tablolar.map((t, i) => (
        <TabloGorunumu
          // biome-ignore lint/suspicious/noArrayIndexKey: tablolar sabit sırada
          key={i}
          {...t}
          bosMetin={cev("Bu tabloda henüz satır yok.")}
        />
      ))}
    </div>
  );
}

/** Sunucunun yazacağı iletiler (hazır metin). */
function Iletiler({ satirlar }: { satirlar?: string[] }) {
  return satirlar?.length ? (
    <figure className="pb-sql-sorgu">
      <figcaption>{cev("Beklenen iletiler")}</figcaption>
      <pre className="pb-io">{satirlar.join("\n")}</pre>
    </figure>
  ) : null;
}

/** Betiğin metni ile son durumu; ders bölümlerinde kullanılır. */
export function BetikOzeti({ betik }: { betik: Betik }) {
  const son = betik.adimlar.at(-1);
  return (
    <>
      <div className="pb-sql-ikili">
        <SorguMetni satirlar={betik.sql} />
        <div>
          {son && <AdimTablolari tablolar={son.tablolar} />}
          <Iletiler satirlar={betik.iletiler} />
        </div>
      </div>
      <p className="pb-demo-note">{HAZIR_NOT}</p>
    </>
  );
}

/** Birden çok tablolu sorgunun ya da komutun adım adım gösterimi. */
export function BetikSahnesi({ betik }: { betik: Betik }) {
  const [i, setI] = useState(0);
  const a = betik.adimlar[i];
  const son = betik.adimlar.length - 1;
  if (!a) return null;
  return (
    <>
      <p className="pb-demo-note">
        {HAZIR_NOT}{" "}
        {cev(
          "Adımlar mantıksal işlem sırasını gösterir; sunucunun fiziksel çalışma planı farklı olabilir.",
        )}
      </p>
      <div className="pb-sql-sahne">
        <div className="pb-sql-sahne-ic">
          <div>
            <SorguMetni satirlar={betik.sql} etkin={a.satir} />
            <p role="status" className="pb-demo-text">
              <strong>
                {cev("{0} · adım {1} / {2}", a.asama, i + 1, son + 1)}
              </strong>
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
                {cev("Önceki adım")}
              </button>
              <button
                type="button"
                className="pb-button pb-button-primary"
                disabled={i === son}
                onClick={() => setI(i + 1)}
              >
                {cev("Sonraki adım")}
              </button>
              <button
                type="button"
                className="pb-button"
                onClick={() => setI(son)}
              >
                {cev("Sonuca git")}
              </button>
              <button
                type="button"
                className="pb-button"
                onClick={() => setI(0)}
              >
                {cev("Baştan")}
              </button>
            </div>
            {i === son && <Iletiler satirlar={betik.iletiler} />}
          </div>
          <AdimTablolari tablolar={a.tablolar} />
        </div>
      </div>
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
          ? cev(
              "{0} tablosunun {1}. satırında {2} NULL. Bu satır {3} tablosunda hiçbir satıra bağlı değildir.",
              cocuk.ad,
              i + 1,
              fk,
              ana.ad,
            )
          : cev(
              "{0} tablosunun {1}. satırında {2} = {3}. Aynı değer {4} tablosunun {5}. satırındaki {6} sütunundadır.",
              cocuk.ad,
              i + 1,
              fk,
              deger,
              ana.ad,
              hedef + 1,
              s?.hedef?.sutun,
            )}
      </p>
      <div className="pb-ex-actions">
        <button
          type="button"
          className="pb-button"
          disabled={i === 0}
          onClick={() => setI(i - 1)}
        >
          {cev("Önceki satır")}
        </button>
        <button
          type="button"
          className="pb-button pb-button-primary"
          disabled={i === cocuk.satirlar.length - 1}
          onClick={() => setI(i + 1)}
        >
          {cev("Sonraki satır")}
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
      {sql.betik && <BetikOzeti betik={sql.betik} />}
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
    <>
      <p className="pb-demo-note">{HAZIR_NOT}</p>
      <SorguMetni
        satirlar={metin.map((s) => s.metin)}
        etkin={metin.findIndex((s) => s.bolum === bolum)}
      />
      <p role="status" className="pb-demo-text">
        <strong>
          {cev("{0} · adım {1} / {2}", a.asama, i + 1, adimlar.length)}
        </strong>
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
          {cev("Önceki adım")}
        </button>
        <button
          type="button"
          className="pb-button pb-button-primary"
          disabled={i === adimlar.length - 1}
          onClick={() => setI(i + 1)}
        >
          {cev("Sonraki adım")}
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => setI(adimlar.length - 1)}
        >
          {cev("Sonuca git")}
        </button>
        <button type="button" className="pb-button" onClick={() => setI(0)}>
          {cev("Baştan")}
        </button>
      </div>
      <TabloGorunumu
        ad={cev("Kaynak: {0}", sorgu.tablo.ad)}
        sutunlar={sorgu.tablo.sutunlar}
        satirlar={sorgu.tablo.satirlar}
        durum={a.durum}
      />
      {a.sonuc && (
        <TabloGorunumu
          ad={cev(
            "{0} · {1} satır",
            i === adimlar.length - 1 ? cev("Beklenen sonuç") : cev("Ara sonuç"),
            a.sonuc.satirlar.length,
          )}
          sutunlar={a.sonuc.sutunlar.map((s) => ({ ...s, anahtar: undefined }))}
          satirlar={a.sonuc.satirlar}
        />
      )}
    </>
  );
}
