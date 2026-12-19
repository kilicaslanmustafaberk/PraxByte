import { memo, useState } from "react";
import { Icon } from "../ui/icons";
import {
  type Aciklama,
  BAYRAKLAR,
  bayrak,
  bayrakDegisimi,
  GENEL,
  hex,
  ISARETCI,
  SEGMENT,
  sayi,
  type Taban,
  YAZMAC_ACIKLAMA,
  type Yazmac8,
  type Yazmac16,
  yazmac8,
} from "./bicim";
import type { Gorunum } from "./types";

/**
 * Sağ panel: canlı işlemci durumu (0.6C.14H). Bütün değerler son gerçek görünümden gelir.
 * Çalışırken yazmaçlar sorgulanmaz; son okunan değerler "çalışıyor" notuyla gösterilir.
 */
interface Props {
  gorunum: Gorunum | null;
  /** Son yürütmeden önceki görünüm: "eski → yeni" ve bayrak değişimi için. */
  onceki: Gorunum | null;
  calisiyor: boolean;
  taban: Taban;
  onTaban: (t: Taban) => void;
  aciklamaAcik: boolean;
  onAciklama: (acik: boolean) => void;
  aciklama: Aciklama | null;
}

const TABANLAR: { id: Taban; ad: string }[] = [
  { id: "hex", ad: "HEX" },
  { id: "dec", ad: "DEC" },
  { id: "bin", ad: "BIN" },
];

export const LabIslemci = memo(function LabIslemci(p: Props) {
  const [acik, setAcik] = useState<Record<string, boolean>>({});
  const g = p.gorunum;
  if (!g)
    return (
      <div className="lab-sag lab-bos">
        <p>
          İşlemci durumu, program derlendikten sonra burada görünür. Değerler
          gerçek 8086 benzetiminden (MartyPC) okunur.
        </p>
      </div>
    );
  const y = g.yazmaclar;
  const o = p.onceki?.yazmaclar ?? null;

  const satir16 = (ad: Yazmac16, alt?: [Yazmac8, Yazmac8]) => {
    // Vurgu son komuttan önceki gerçek değere göredir (çok adımlı çalıştırmada da).
    const deg = o !== null && o[ad] !== y[ad];
    const genis = alt && acik[ad];
    return (
      <div key={ad} className="lab-yazmac-grup">
        <div
          className={`lab-yazmac${deg ? " lab-degisti" : ""}`}
          title={YAZMAC_ACIKLAMA[ad]}
          data-yazmac={ad}
        >
          {alt ? (
            <button
              type="button"
              className="lab-ac"
              aria-expanded={!!genis}
              aria-label={`${ad.toUpperCase()} alt yazmaçları (${alt[0].toUpperCase()}, ${alt[1].toUpperCase()})`}
              onClick={() => setAcik((a) => ({ ...a, [ad]: !a[ad] }))}
            >
              <Icon name={genis ? "chevronDown" : "next"} size={12} />
            </button>
          ) : (
            <span className="lab-ac-bos" />
          )}
          <span className="lab-ad">{ad.toUpperCase()}</span>
          <span className="lab-deger">{sayi(y[ad], 16, p.taban)}</span>
          {deg && o && (
            <span className="lab-eski">
              <span className="pb-sr">önceki ve yeni değer: </span>
              {sayi(o[ad], 16, p.taban)} → {sayi(y[ad], 16, p.taban)}
            </span>
          )}
        </div>
        {genis &&
          alt.map((a8) => {
            const v = yazmac8(y, a8);
            const d8 = o !== null && yazmac8(o, a8) !== v;
            return (
              <div
                key={a8}
                className={`lab-yazmac lab-alt${d8 ? " lab-degisti" : ""}`}
                data-yazmac={a8}
              >
                <span className="lab-ac-bos" />
                <span className="lab-ad">{a8.toUpperCase()}</span>
                <span className="lab-deger">{sayi(v, 8, p.taban)}</span>
                {d8 && o && (
                  <span className="lab-eski">
                    {sayi(yazmac8(o, a8), 8, p.taban)} → {sayi(v, 8, p.taban)}
                  </span>
                )}
              </div>
            );
          })}
      </div>
    );
  };

  const etki = g.sonEtki;
  const tanimsiz = new Set(g.tanimsizBayraklar);

  return (
    <div className="lab-sag">
      <section className="lab-bolum" aria-labelledby="lab-yazmac-baslik">
        <div className="lab-bolum-bas">
          <h2 id="lab-yazmac-baslik">Yazmaçlar</h2>
          {p.calisiyor && (
            <span className="lab-not">Çalışıyor: son okunan değerler</span>
          )}
          <fieldset className="lab-taban" aria-label="Sayı tabanı">
            {TABANLAR.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={p.taban === t.id}
                onClick={() => p.onTaban(t.id)}
              >
                {t.ad}
              </button>
            ))}
          </fieldset>
        </div>
        <div className="lab-yazmaclar">
          <div className="lab-yazmac-sutun">
            <h3>Genel</h3>
            {GENEL.map((r) =>
              satir16(r, [`${r[0]}h` as Yazmac8, `${r[0]}l` as Yazmac8]),
            )}
          </div>
          <div className="lab-yazmac-sutun">
            <h3>İşaretçi ve indis</h3>
            {ISARETCI.map((r) => satir16(r))}
          </div>
          <div className="lab-yazmac-sutun">
            <h3>Kesim</h3>
            {SEGMENT.map((r) => satir16(r))}
          </div>
          <div className="lab-yazmac-sutun">
            <h3>Komut</h3>
            {satir16("ip")}
            <div
              className="lab-yazmac"
              title="Fiziksel komut adresi = CS × 16 + IP"
            >
              <span className="lab-ac-bos" />
              <span className="lab-ad">CS:IP</span>
              <span className="lab-deger">
                {hex(y.cs)}:{hex(y.ip)}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="lab-bolum" aria-labelledby="lab-bayrak-baslik">
        <div className="lab-bolum-bas">
          <h2 id="lab-bayrak-baslik">Bayraklar</h2>
          <span className="lab-not">FLAGS {sayi(y.flags, 16, "hex")}</span>
        </div>
        <table className="lab-bayraklar">
          <thead>
            <tr>
              <th scope="col">Bayrak</th>
              <th scope="col">Değer</th>
              <th scope="col">Anlamı</th>
              <th scope="col" title="Son yürütülen komutun bu bayrağa etkisi">
                Son komut
              </th>
            </tr>
          </thead>
          <tbody>
            {BAYRAKLAR.map((b) => {
              const tan = tanimsiz.has(b.ad);
              const d = bayrakDegisimi(
                b,
                p.onceki ? p.onceki.yazmaclar.flags : null,
                y.flags,
                etki,
              );
              return (
                <tr
                  key={b.ad}
                  data-bayrak={b.ad}
                  className={d === "degisti" ? "lab-degisti" : undefined}
                >
                  <th scope="row" title={`${b.ingilizce} (bit ${b.bit})`}>
                    {b.ad}
                  </th>
                  <td className="lab-deger">
                    {tan ? (
                      <span
                        className="lab-tanimsiz"
                        title="Son komuttan sonra değeri tanımsız (Intel 8086 belgesi). Kesin 0 ya da 1 kabul edilmemeli."
                      >
                        ? tanımsız
                      </span>
                    ) : (
                      bayrak(y.flags, b)
                    )}
                  </td>
                  <td className="lab-anlam">
                    {b.turkce}
                    <span className="lab-ing">{b.ingilizce}</span>
                  </td>
                  <td className="lab-etki">
                    {d === "degisti"
                      ? "değişti"
                      : d === "belirlendi"
                        ? "ayarlandı"
                        : d === "tanimsiz"
                          ? "tanımsız"
                          : d === "etkilenmedi"
                            ? "etkilemedi"
                            : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="lab-bolum" aria-labelledby="lab-son-baslik">
        <div className="lab-bolum-bas">
          <button
            type="button"
            className="lab-katla"
            aria-expanded={p.aciklamaAcik}
            aria-controls="lab-son-icerik"
            onClick={() => p.onAciklama(!p.aciklamaAcik)}
          >
            <Icon name={p.aciklamaAcik ? "chevronDown" : "next"} size={12} />
            <h2 id="lab-son-baslik">Son işlem</h2>
          </button>
        </div>
        {p.aciklamaAcik && (
          <div id="lab-son-icerik" className="lab-son">
            <SonIslem a={p.aciklama} taban={p.taban} />
          </div>
        )}
      </section>
    </div>
  );
});

function SonIslem({ a, taban }: { a: Aciklama | null; taban: Taban }) {
  if (!a)
    return (
      <p className="lab-soluk">
        Tek adım (F8) ya da Üzerinden geç (F10) ile bir komut yürütünce, komutun
        gerçek etkisi burada açıklanır.
      </p>
    );
  return (
    <>
      <p className="lab-son-komut">
        <code>{a.komut || "(komut metni yok)"}</code>
      </p>
      {a.dogrulandi ? (
        <ul className="lab-son-satirlar">
          {a.satirlar.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      ) : (
        <p className="lab-soluk">
          Bu komut için doğrulanmış açıklama yok; yalnız gerçek değişiklikler
          gösteriliyor.
        </p>
      )}
      {a.degisenler.length > 0 && (
        <ul className="lab-son-ham" aria-label="Değişen yazmaçlar">
          {a.degisenler.map((d) => (
            <li key={d.ad}>
              {d.ad}: {sayi(d.eski, 16, taban)} → {sayi(d.yeni, 16, taban)}
            </li>
          ))}
        </ul>
      )}
      {a.bellek.length > 0 && (
        <ul className="lab-son-ham" aria-label="Değişen bellek baytları">
          {a.bellek.slice(0, 8).map((b) => (
            <li key={b.adres}>
              [{hex(b.adres, 5)}h]: {hex(b.eski, 2)}h → {hex(b.yeni, 2)}h
            </li>
          ))}
          {a.bellek.length > 8 && <li>… {a.bellek.length - 8} bayt daha</li>}
        </ul>
      )}
    </>
  );
}
