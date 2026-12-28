import { useEffect, useMemo, useRef } from "react";
import { cev } from "../dil";
import { cizgeKur } from "./cizge.ts";
import { type Depo, durum } from "./depo.ts";
import { type Etki, resetKarsilastir } from "./etki.ts";
import "./gitdepo.css";

const EN = 132;
const BOY = 86;
const UST = 58;

/** Commit çizgisi. Aynı bilgi, çizimin altında ekran okuyucu için liste olarak da vardır. */
export function GitCizgesi({ depo }: { depo: Depo }) {
  const { noktalar, sira } = useMemo(() => cizgeKur(depo), [depo]);
  const kutu = useRef<HTMLElement>(null);
  const son = noktalar.length;
  // Yeni commit sağda oluşur; görünür kalsın diye çizim sona kaydırılır.
  useEffect(() => {
    if (son) kutu.current?.scrollTo({ left: kutu.current.scrollWidth });
  }, [son]);
  if (!noktalar.length)
    return <p className="pb-git-bos">{cev("Henüz commit yok.")}</p>;
  const yer = new Map(noktalar.map((n) => [n.kimlik, n]));
  const yatay = (x: number) => x * EN + EN / 2;
  const etiketEn = Math.max(...noktalar.map((n) => n.etiketler.length), 1);
  const ek = (etiketEn - 1) * 22;
  const en = noktalar.length * EN;
  const boy = sira * (BOY + ek) + 34;
  const dikey = (y: number) => y * BOY + UST + (y + 1) * ek;
  return (
    <figure className="pb-git-cizge">
      <figcaption className="pb-gizli">{cev("Commit çizgisi")}</figcaption>
      <section
        ref={kutu}
        className="pb-git-kaydir"
        aria-label={cev("Commit çizgisi")}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: geniş çizim klavyeyle kaydırılır
        tabIndex={0}
      >
        <svg width={en} height={boy} aria-hidden="true">
          {noktalar.flatMap((n) =>
            n.ebeveyn.map((e, i) => {
              const o = yer.get(e);
              if (!o) return null;
              const [x1, y1, x2, y2] = [
                yatay(o.x),
                dikey(o.y),
                yatay(n.x),
                dikey(n.y),
              ];
              // Eğri iki commit'in arasında iner; noktanın altındaki yazının üstünden geçmez.
              const [a, b] = n.y > o.y ? [x1, x1 + EN] : [x2 - EN, x2];
              const orta = (a + b) / 2;
              return (
                <path
                  key={n.kimlik + e}
                  className="pb-git-yol"
                  data-ikinci={i > 0 || undefined}
                  d={
                    y1 === y2
                      ? `M${x1} ${y1}H${x2}`
                      : `M${x1} ${y1}H${a}C${orta} ${y1} ${orta} ${y2} ${b} ${y2}H${x2}`
                  }
                />
              );
            }),
          )}
          {noktalar.map((n) => (
            <g
              key={n.kimlik}
              transform={`translate(${yatay(n.x)} ${dikey(n.y)})`}
            >
              <circle
                r={n.ebeveyn.length > 1 ? 9 : 7}
                className="pb-git-nokta"
                data-bas={n.etiketler.some((e) => e.tur === "bas") || undefined}
              />
              {n.etiketler.map((e, i) => (
                <g key={e.ad} transform={`translate(0 ${-22 - i * 22})`}>
                  <rect
                    x={-Math.min(EN - 8, e.ad.length * 7.4 + 14) / 2}
                    y={-14}
                    width={Math.min(EN - 8, e.ad.length * 7.4 + 14)}
                    height={19}
                    rx={4}
                    className="pb-git-etiket"
                    data-tur={e.tur}
                  />
                  <text className="pb-git-etiket-yazi" data-tur={e.tur}>
                    {e.ad.length > 16 ? `${e.ad.slice(0, 15)}…` : e.ad}
                  </text>
                </g>
              ))}
              <text y={26} className="pb-git-kimlik">
                {n.kimlik.slice(0, 7)}
              </text>
              <text y={42} className="pb-git-mesaj">
                {n.mesaj.length > 19 ? `${n.mesaj.slice(0, 18)}…` : n.mesaj}
              </text>
            </g>
          ))}
        </svg>
      </section>
      <ol className="pb-gizli">
        {noktalar.map((n) => (
          <li key={n.kimlik}>
            {[
              n.kimlik.slice(0, 7),
              n.mesaj,
              ...n.etiketler.map((e) => e.ad),
              n.ebeveyn.length > 1 ? cev("birleştirme") : "",
            ]
              .filter(Boolean)
              .join(", ")}
          </li>
        ))}
      </ol>
    </figure>
  );
}

const DURUM_ADI = {
  "new file": cev("yeni"),
  modified: cev("değişti"),
  deleted: cev("silindi"),
} as const;

function Liste(props: { l: [string, string][]; bos: string }) {
  return props.l.length ? (
    <ul>
      {props.l.map(([ad, not]) => (
        <li key={ad}>
          <code>{ad}</code>
          {not && <small>{not}</small>}
        </li>
      ))}
    </ul>
  ) : (
    <p>{props.bos}</p>
  );
}

/** Dosyaların üç yeri: çalışma klasörü, hazırlık alanı ve son commit. */
export function GitAlanlari({ depo }: { depo: Depo }) {
  const s = useMemo(() => durum(depo), [depo]);
  const acik = Object.keys(depo.birlesme?.acik ?? {});
  return (
    <div className="pb-git-alanlar">
      <section>
        <h3>{cev("Çalışma klasörü")}</h3>
        <Liste
          l={[
            ...acik.map((y): [string, string] => [y, cev("çakışma")]),
            ...s.degisen
              .filter(([y]) => !acik.includes(y))
              .map(([y, t]): [string, string] => [y, DURUM_ADI[t]]),
            ...s.izlenmeyen.map((y): [string, string] => [
              y,
              cev("izlenmiyor"),
            ]),
          ]}
          bos={cev("Kaydedilmemiş değişiklik yok")}
        />
      </section>
      <section>
        <h3>{cev("Hazırlık alanı")}</h3>
        <Liste
          l={s.hazir.map(([y, t]): [string, string] => [y, DURUM_ADI[t]])}
          bos={cev("Boş")}
        />
      </section>
      {depo.zula.length > 0 && (
        <section>
          <h3>{cev("Kenardaki işler (stash)")}</h3>
          <Liste
            l={depo.zula.map((z, i): [string, string] => [
              `stash@{${i}}`,
              z.baslik,
            ])}
            bos=""
          />
        </section>
      )}
    </div>
  );
}

/** Son komutun hangi alanı değiştirdiği. Renk tek başına anlam taşımaz; her alanda yazı da vardır. */
export function GitEtkisi(props: { komut: string; etkiler: Etki[] }) {
  return (
    <section className="pb-git-etki" aria-label={cev("Son komutun etkisi")}>
      <h3>
        {cev("Son komut neyi değiştirdi?")} <code>{props.komut}</code>
      </h3>
      <ul>
        {props.etkiler.map((e) => (
          <li key={e.alan} data-degisti={e.degisti || undefined}>
            <b>{e.ad}</b>
            <span>
              {e.degisti
                ? cev("Değişti: {0}", e.ayrinti.join(", "))
                : cev("Aynı kaldı")}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** `git reset` biçimlerini öğrencinin deposunun kopyasında dener; depo olduğu gibi kalır. */
export function ResetKarsilastirma({ depo }: { depo: Depo }) {
  const satirlar = useMemo(() => resetKarsilastir(depo), [depo]);
  if (!satirlar)
    return (
      <p className="pb-git-bos">
        {cev(
          "Karşılaştırma için en az iki commit gerekir ve süren bir birleştirme olmamalıdır.",
        )}
      </p>
    );
  return (
    <div className="pb-git-reset">
      <p>
        {cev(
          "Üç komut deponun kopyasında denendi; senin depon değişmedi. Üçü de HEAD'i bir commit geri taşır, fark hazırlık alanı ve dosyalardadır.",
        )}
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">{cev("Komut")}</th>
            {satirlar[0]?.etkiler.map((e) => (
              <th key={e.alan} scope="col">
                {e.ad}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {satirlar.map((s) => (
            <tr key={s.komut}>
              <th scope="row">
                <code>{s.komut}</code>
              </th>
              {s.etkiler.map((e) => (
                <td key={e.alan} data-degisti={e.degisti || undefined}>
                  {e.degisti ? e.ayrinti.join(", ") : cev("Aynı kaldı")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {satirlar[2] && satirlar[2].kaybolan.length > 0 && (
        <p className="pb-git-kayip">
          {cev(
            "--hard şu dosyalardaki işi klasöründen siler: {0}. Commit edilmemiş değişiklik geri gelmez.",
            satirlar[2].kaybolan.join(", "),
          )}
        </p>
      )}
    </div>
  );
}
