import { memo, useState } from "react";
import { cev } from "../dil";
import { Icon } from "../ui/icons";
import {
  type Aciklama,
  type Akis,
  type AkisKutu,
  BAYRAKLAR,
  type BayrakDegisimi,
  type BayrakTanimi,
  bayrak,
  bayrakDegisimi,
  bayrakNedeni,
  GENEL,
  hex,
  ISARETCI,
  SEGMENT,
  sayi,
  type Taban,
  YAZMAC_ACIKLAMA,
  YAZMAC_BILGI,
  type Yazmac8,
  type Yazmac16,
  yazmac8,
} from "./bicim";
import type { Gorunum } from "./types";

/**
 * Sağ panel: canlı işlemci durumu (0.6C.14H, 0.6C.14H.1). Bütün değerler son gerçek
 * görünümden gelir. Çalışırken yazmaçlar sorgulanmaz; son okunan değerler "çalışıyor"
 * notuyla gösterilir. Bit görünümü ve ayrıntılı bayrak tablosu yalnız istenince açılır.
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
  bayrakTablosu: boolean;
  onBayrakTablosu: (acik: boolean) => void;
}

const TABANLAR: { id: Taban; ad: string }[] = [
  { id: "hex", ad: "HEX" },
  { id: "dec", ad: "DEC" },
  { id: "bin", ad: "BIN" },
];

/** Program derlenmeden önce boş sağ panelde gösterilen kısa rehber. */
function Rehber() {
  return (
    <div className="lab-sag lab-rehber">
      <h2>{cev("Başlarken")}</h2>
      <ol>
        <li>{cev("Soldan bir örnek seç ya da kodunu yaz.")}</li>
        <li>
          <kbd>F7</kbd> {cev("ile derle.")}
        </li>
        <li>
          <kbd>F8</kbd> {cev("ile adım adım ilerle.")}
        </li>
        <li>{cev("Yazmaçların ve bayrakların nasıl değiştiğini incele.")}</li>
      </ol>
      <dl className="lab-kisayollar">
        <dt>
          <kbd>F5</kbd>
        </dt>
        <dd>{cev("Çalıştır / devam et")}</dd>
        <dt>
          <kbd>F6</kbd>
        </dt>
        <dd>{cev("Duraklat")}</dd>
        <dt>
          <kbd>F10</kbd>
        </dt>
        <dd>{cev("Üzerinden geç")}</dd>
        <dt>
          <kbd>{cev("Shift+F8")}</kbd>
        </dt>
        <dd>{cev("Geri adım")}</dd>
        <dt>
          <kbd>F9</kbd>
        </dt>
        <dd>{cev("Kesme noktası")}</dd>
        <dt>
          <kbd>{cev("Shift+F5")}</kbd>
        </dt>
        <dd>{cev("Durdur")}</dd>
      </dl>
      <p className="lab-soluk">
        {cev(
          "Değerler gerçek 8086 benzetiminden (MartyPC) okunur. Derleme başarılı olunca bu alan işlemci görünümüne dönüşür.",
        )}
      </p>
    </div>
  );
}

export const LabIslemci = memo(function LabIslemci(p: Props) {
  const [acik, setAcik] = useState<Record<string, boolean>>({});
  const [bilgi, setBilgi] = useState<Yazmac16 | null>(null);
  const [bitler, setBitler] = useState(false);
  const g = p.gorunum;
  if (!g) return <Rehber />;
  const y = g.yazmaclar;
  const o = p.onceki?.yazmaclar ?? null;

  const satir16 = (ad: Yazmac16, alt?: [Yazmac8, Yazmac8]) => {
    // Vurgu son komuttan önceki gerçek değere göredir (çok adımlı çalıştırmada da).
    const deg = o !== null && o[ad] !== y[ad];
    const genis = alt && acik[ad];
    const b = YAZMAC_BILGI[ad];
    return (
      <div key={ad} className="lab-yazmac-grup">
        <div
          className={`lab-yazmac${deg ? " lab-degisti" : ""}`}
          data-yazmac={ad}
        >
          {alt ? (
            <button
              type="button"
              className="lab-ac"
              aria-expanded={!!genis}
              aria-label={cev(
                "{0} alt yazmaçları ({1}, {2})",
                ad.toUpperCase(),
                alt[0].toUpperCase(),
                alt[1].toUpperCase(),
              )}
              onClick={() => setAcik((a) => ({ ...a, [ad]: !a[ad] }))}
            >
              <Icon name={genis ? "chevronDown" : "next"} size={12} />
            </button>
          ) : (
            <span className="lab-ac-bos" />
          )}
          <button
            type="button"
            className="lab-ad lab-ad-dugme"
            aria-expanded={bilgi === ad}
            aria-describedby={`lab-ipucu-${ad}`}
            onClick={() => {
              setBilgi((x) => (x === ad ? null : ad));
              setBitler(false);
            }}
          >
            {ad.toUpperCase()}
            <span id={`lab-ipucu-${ad}`} role="tooltip" className="lab-ipucu">
              {ad.toUpperCase()} — {b.ing}. {YAZMAC_ACIKLAMA[ad]}
            </span>
          </button>
          <span className="lab-deger">{sayi(y[ad], 16, p.taban)}</span>
          {deg && o && (
            <span className="lab-eski">
              <span className="pb-sr">{cev("önceki ve yeni değer:")} </span>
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
  const durumlar = BAYRAKLAR.map((b) => ({
    b,
    tan: tanimsiz.has(b.ad),
    d: bayrakDegisimi(
      b,
      p.onceki ? p.onceki.yazmaclar.flags : null,
      y.flags,
      etki,
    ),
  }));

  return (
    <div className="lab-sag">
      <section className="lab-bolum" aria-labelledby="lab-yazmac-baslik">
        <div className="lab-bolum-bas">
          <h2 id="lab-yazmac-baslik">{cev("Yazmaçlar")}</h2>
          {p.calisiyor && (
            <span className="lab-not">
              {cev("Çalışıyor: son okunan değerler")}
            </span>
          )}
          <fieldset className="lab-taban" aria-label={cev("Sayı tabanı")}>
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
            <h3>{cev("Genel")}</h3>
            {GENEL.map((r) =>
              satir16(r, [`${r[0]}h` as Yazmac8, `${r[0]}l` as Yazmac8]),
            )}
          </div>
          <div className="lab-yazmac-sutun">
            <h3>{cev("İşaretçi ve indis")}</h3>
            {ISARETCI.map((r) => satir16(r))}
          </div>
          <div className="lab-yazmac-sutun">
            <h3>{cev("Kesim")}</h3>
            {SEGMENT.map((r) => satir16(r))}
          </div>
          <div className="lab-yazmac-sutun">
            <h3>{cev("Komut")}</h3>
            {satir16("ip")}
            <div
              className="lab-yazmac"
              title={cev("Fiziksel komut adresi = CS × 16 + IP")}
            >
              <span className="lab-ac-bos" />
              <span className="lab-ad">{cev("CS:IP")}</span>
              <span className="lab-deger">
                {hex(y.cs)}:{hex(y.ip)}
              </span>
            </div>
          </div>
        </div>
        {bilgi && (
          <YazmacBilgisi
            ad={bilgi}
            deger={y[bilgi]}
            genel={GENEL.includes(bilgi)}
            bitler={bitler}
            onBitler={setBitler}
            onKapat={() => setBilgi(null)}
          />
        )}
      </section>

      <section
        className="lab-bolum lab-son-bolum"
        aria-labelledby="lab-son-baslik"
      >
        <div className="lab-bolum-bas">
          <button
            type="button"
            className="lab-katla"
            aria-expanded={p.aciklamaAcik}
            aria-controls="lab-son-icerik"
            onClick={() => p.onAciklama(!p.aciklamaAcik)}
          >
            <Icon name={p.aciklamaAcik ? "chevronDown" : "next"} size={12} />
            <h2 id="lab-son-baslik">{cev("Son işlem")}</h2>
          </button>
          {!p.aciklamaAcik && p.aciklama?.komut && (
            <code className="lab-son-kisa">{p.aciklama.komut}</code>
          )}
        </div>
        {p.aciklamaAcik && (
          <div id="lab-son-icerik" className="lab-son">
            <SonIslem a={p.aciklama} taban={p.taban} />
          </div>
        )}
      </section>

      <section className="lab-bolum" aria-labelledby="lab-bayrak-baslik">
        <div className="lab-bolum-bas">
          <h2 id="lab-bayrak-baslik">{cev("Bayraklar")}</h2>
          <span className="lab-not">
            {"FLAGS"} {sayi(y.flags, 16, "hex")}
          </span>
          <button
            type="button"
            className="lab-baglanti"
            aria-pressed={p.bayrakTablosu}
            onClick={() => p.onBayrakTablosu(!p.bayrakTablosu)}
          >
            {p.bayrakTablosu ? cev("Kompakt görünüm") : cev("Ayrıntılı tablo")}
          </button>
        </div>
        {p.bayrakTablosu ? (
          <BayrakTablosu durumlar={durumlar} flags={y.flags} />
        ) : (
          <KompaktBayraklar durumlar={durumlar} flags={y.flags} />
        )}
        <BayrakNedenleri durumlar={durumlar} flags={y.flags} a={p.aciklama} />
      </section>
    </div>
  );
});

// ------------------------------------------------------------------ Yazmaç bilgisi

function YazmacBilgisi(p: {
  ad: Yazmac16;
  deger: number;
  genel: boolean;
  bitler: boolean;
  onBitler: (a: boolean) => void;
  onKapat: () => void;
}) {
  const B = p.ad.toUpperCase();
  const b = YAZMAC_BILGI[p.ad];
  const ust = p.genel ? `${B[0]}H` : cev("Üst bayt");
  const alt = p.genel ? `${B[0]}L` : cev("Alt bayt");
  return (
    <div className="lab-yazmac-bilgi" data-yazmac-bilgi={p.ad}>
      <p>
        <strong>
          {B} — {b.ing}
        </strong>
        <br />
        {b.metin}
        <br />
        {cev("16 bit.")}{" "}
        {p.genel
          ? cev(
              "{0} (yüksek 8 bit) ve {1} (düşük 8 bit) olmak üzere iki bölüme ayrılır.",
              ust,
              alt,
            )
          : cev("8 bitlik adlandırılmış bölümleri yoktur.")}
      </p>
      <p className="lab-coklu-taban">
        {B} = {sayi(p.deger, 16, "hex")} = {p.deger}
      </p>
      <button
        type="button"
        className="lab-baglanti"
        aria-expanded={p.bitler}
        onClick={() => p.onBitler(!p.bitler)}
      >
        {p.bitler ? cev("Bitleri gizle") : cev("Bitleri göster")}
      </button>
      <button
        type="button"
        className="lab-baglanti lab-bilgi-kapat"
        onClick={p.onKapat}
      >
        {cev("Kapat")}
      </button>
      {p.bitler && (
        <div className="lab-bitler" data-bitler={p.ad}>
          <code className="lab-bit-metin">{sayi(p.deger, 16, "bin")}</code>
          <table className="lab-bit-tablo">
            <caption className="pb-sr">
              {B} {cev("bitleri (15'ten 0'a)")}
            </caption>
            <thead>
              <tr>
                <th scope="col" colSpan={8}>
                  {ust}
                </th>
                <th scope="col" colSpan={8} className="lab-bit-sinir">
                  {alt}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="lab-bit-no">
                {Array.from({ length: 16 }, (_, i) => 15 - i).map((n) => (
                  <td key={n} className={n === 7 ? "lab-bit-sinir" : undefined}>
                    {n}
                  </td>
                ))}
              </tr>
              <tr>
                {Array.from({ length: 16 }, (_, i) => 15 - i).map((n) => (
                  <td
                    key={n}
                    className={`lab-bit${(p.deger >> n) & 1 ? " lab-bit-1" : ""}${n === 7 ? " lab-bit-sinir" : ""}`}
                  >
                    {(p.deger >> n) & 1}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Bayraklar

interface BayrakDurumu {
  b: BayrakTanimi;
  tan: boolean;
  d: BayrakDegisimi;
}

const ETKI_METNI: Record<Exclude<BayrakDegisimi, null>, string> = {
  degisti: cev("son işlemde değişti"),
  belirlendi: cev("son işlemde ayarlandı (değeri aynı kaldı)"),
  tanimsiz: cev("son işlemden sonra tanımsız"),
  etkilenmedi: cev("son işlemden etkilenmedi"),
};
const ETKI_IMI: Record<Exclude<BayrakDegisimi, null>, string> = {
  degisti: "Δ",
  belirlendi: "✓",
  tanimsiz: "?",
  etkilenmedi: "–",
};

function KompaktBayraklar(p: { durumlar: BayrakDurumu[]; flags: number }) {
  return (
    <>
      <ul
        className="lab-bayrak-kompakt"
        aria-label={cev("Bayraklar (kompakt)")}
      >
        {p.durumlar.map(({ b, tan, d }) => {
          const deger = tan ? "?" : String(bayrak(p.flags, b));
          const etkiMetni = d ? ETKI_METNI[d] : cev("son işlem bilgisi yok");
          return (
            <li key={b.ad}>
              <button
                type="button"
                className={`lab-bayrak-cip${d === "degisti" ? " lab-degisti" : ""}${tan ? " lab-tanimsiz" : ""}`}
                data-bayrak-kompakt={b.ad}
                aria-describedby={`lab-bayrak-ipucu-${b.ad}`}
              >
                <span className="lab-cip-ad">{b.ad}</span>
                <span className="lab-cip-deger">{deger}</span>
                <span className="lab-cip-im" aria-hidden="true">
                  {d ? ETKI_IMI[d] : ""}
                </span>
                <span
                  id={`lab-bayrak-ipucu-${b.ad}`}
                  role="tooltip"
                  className="lab-ipucu"
                >
                  {b.ad} — {b.turkce} ({b.ingilizce}).{" "}
                  {tan ? cev("Değeri tanımsız.") : cev("Değeri {0}.", deger)}{" "}
                  {etkiMetni}.
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="lab-not lab-bayrak-anahtar">
        {cev(
          "Δ değişti · ✓ ayarlandı, aynı kaldı · ? tanımsız · – etkilenmedi",
        )}
      </p>
    </>
  );
}

/** Son komutun belirlediği bayraklar neden bu değeri aldı (0.9.9). */
function BayrakNedenleri(p: {
  durumlar: BayrakDurumu[];
  flags: number;
  a: Aciklama | null;
}) {
  const komut =
    p.a?.tur === "tek"
      ? p.a.komut
      : p.a?.tur === "toplam"
        ? p.a.sonKomut?.komut
        : undefined;
  if (!komut) return null;
  const l = p.durumlar.flatMap(({ b, d }) => {
    if (d !== "degisti" && d !== "belirlendi") return [];
    const n = bayrakNedeni(b.ad, bayrak(p.flags, b), komut);
    return n ? [{ ad: b.ad, deger: bayrak(p.flags, b), n }] : [];
  });
  if (!l.length) return null;
  return (
    <details className="lab-bayrak-neden">
      <summary>{cev("Bayraklar neden böyle?")}</summary>
      <ul>
        {l.map((x) => (
          <li key={x.ad}>
            <strong>
              {x.ad} = {x.deger}:
            </strong>{" "}
            {x.n}
          </li>
        ))}
      </ul>
    </details>
  );
}

function BayrakTablosu(p: { durumlar: BayrakDurumu[]; flags: number }) {
  return (
    <table className="lab-bayraklar">
      <thead>
        <tr>
          <th scope="col">{cev("Bayrak")}</th>
          <th scope="col">{cev("Değer")}</th>
          <th scope="col">{cev("Anlamı")}</th>
          <th
            scope="col"
            title={cev("Son yürütülen komutun bu bayrağa etkisi")}
          >
            {cev("Son komut")}
          </th>
        </tr>
      </thead>
      <tbody>
        {p.durumlar.map(({ b, tan, d }) => (
          <tr
            key={b.ad}
            data-bayrak={b.ad}
            className={d === "degisti" ? "lab-degisti" : undefined}
          >
            <th scope="row" title={cev("{0} (bit {1})", b.ingilizce, b.bit)}>
              {b.ad}
            </th>
            <td className="lab-deger">
              {tan ? (
                <span
                  className="lab-tanimsiz"
                  title={cev(
                    "Son komuttan sonra değeri tanımsız (Intel 8086 belgesi). Kesin 0 ya da 1 kabul edilmemeli.",
                  )}
                >
                  {cev("? tanımsız")}
                </span>
              ) : (
                bayrak(p.flags, b)
              )}
            </td>
            <td className="lab-anlam">
              {b.turkce}
              <span className="lab-ing">{b.ingilizce}</span>
            </td>
            <td className="lab-etki">
              {d === "degisti"
                ? cev("değişti")
                : d === "belirlendi"
                  ? cev("ayarlandı")
                  : d === "tanimsiz"
                    ? cev("tanımsız")
                    : d === "etkilenmedi"
                      ? cev("etkilemedi")
                      : "—"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ------------------------------------------------------------------ Son işlem

function Kutu({ k, taban }: { k: AkisKutu; taban: Taban }) {
  return (
    <span
      className={`lab-akis-kutu${k.eski !== undefined ? " lab-degisti" : ""}`}
    >
      <span className="lab-akis-ad">{k.ad}</span>{" "}
      <span className="lab-akis-deger">
        [
        {k.eski !== undefined && (
          <>
            {sayi(k.eski, k.bit, taban)}
            <span aria-hidden="true"> → </span>
            <span className="pb-sr"> {cev("yerine")} </span>
          </>
        )}
        {sayi(k.deger, k.bit, taban)}]
      </span>
    </span>
  );
}

function AkisCizimi({ akis, taban }: { akis: Akis; taban: Taban }) {
  return (
    <div className="lab-akis" data-akis="">
      <div className="lab-akis-satir">
        {akis.ust.map((k, i) => (
          <span key={k.ad} className="lab-akis-parca">
            {i > 0 && akis.islec && (
              <span className="lab-akis-islec">{akis.islec}</span>
            )}
            <Kutu k={k} taban={taban} />
          </span>
        ))}
        {akis.ust.length === 1 && akis.islec && (
          <span className="lab-akis-islec">{akis.islec}</span>
        )}
      </div>
      <div className="lab-akis-ok" aria-hidden="true">
        ↓
      </div>
      <div className="lab-akis-satir">
        {akis.alt.map((k) => (
          <Kutu key={k.ad} k={k} taban={taban} />
        ))}
      </div>
      {akis.notlar.map((n) => (
        <p key={n} className="lab-akis-not">
          {n}
        </p>
      ))}
    </div>
  );
}

/** "X: a → b" biçimindeki satırlar akış çiziminde zaten gösterilir. */
const DEGER_SATIRI = /^[A-Z]{2}: /;

function SonIslem({ a, taban }: { a: Aciklama | null; taban: Taban }) {
  if (!a)
    return (
      <p className="lab-soluk">
        {cev(
          "Tek adım (F8) ya da Üzerinden geç (F10) ile bir komut yürütünce, komutun gerçek etkisi burada açıklanır.",
        )}
      </p>
    );
  const gosterilen = new Set(
    a.akis ? [...a.akis.ust, ...a.akis.alt].map((k) => k.ad) : [],
  );
  const satirlar = a.akis
    ? a.satirlar.filter(
        (s) => !DEGER_SATIRI.test(s) && !s.startsWith(cev("İşlem:")),
      )
    : a.satirlar;
  const degisenler = a.degisenler.filter((d) => !gosterilen.has(d.ad));
  // Akışta bellek kutusu olarak gösterilen baytlar ham listede yinelenmez.
  const akisBaytlari = new Set(
    (a.akis ? [...a.akis.ust, ...a.akis.alt] : []).flatMap((k) =>
      k.adres === undefined
        ? []
        : k.bit === 16
          ? [k.adres, (k.adres + 1) & 0xfffff]
          : [k.adres],
    ),
  );
  const bellek = a.bellek.filter((b) => !akisBaytlari.has(b.adres));
  const hamBaslik =
    a.tur === "geri"
      ? cev("Geri yüklenen değerler")
      : a.tur === "toplam"
        ? cev("Toplam değişim (bütün yürütülen komutlar)")
        : a.tur === "sifir"
          ? cev("Başa alınınca değişen değerler")
          : a.akis
            ? cev("Diğer değişiklikler")
            : cev("Gerçek değişiklikler");
  return (
    <>
      <p className="lab-son-komut">
        <code>{a.komut || cev("(komut metni yok)")}</code>
      </p>
      {a.akis && <AkisCizimi akis={a.akis} taban={taban} />}
      {a.dogrulandi
        ? satirlar.length > 0 && (
            <ul className="lab-son-satirlar">
              {satirlar.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )
        : a.tur === "tek" && (
            <p className="lab-soluk">
              {cev(
                "Bu komut için doğrulanmış açıklama yok; yalnız gerçek değişiklikler gösteriliyor.",
              )}
            </p>
          )}
      {(degisenler.length > 0 || bellek.length > 0) && (
        <div className="lab-son-ham-kutu">
          <h3>{hamBaslik}</h3>
          {degisenler.length > 0 && (
            <ul className="lab-son-ham" aria-label={cev("Değişen yazmaçlar")}>
              {degisenler.map((d) => (
                <li key={d.ad}>
                  {d.ad}: {sayi(d.eski, 16, taban)} → {sayi(d.yeni, 16, taban)}
                </li>
              ))}
            </ul>
          )}
          {bellek.length > 0 && (
            <ul
              className="lab-son-ham"
              aria-label={cev("Değişen bellek baytları")}
            >
              {bellek.slice(0, 8).map((b) => (
                <li key={b.adres}>
                  [{hex(b.adres, 5)}h]: {hex(b.eski, 2)}h → {hex(b.yeni, 2)}h
                </li>
              ))}
              {bellek.length > 8 && (
                <li>
                  … {bellek.length - 8} {cev("bayt daha")}
                </li>
              )}
            </ul>
          )}
        </div>
      )}
      {a.tur === "toplam" && a.sonKomut !== undefined && (
        <div className="lab-son-alt" data-son-komut="">
          <h3>{cev("Son yürütülen komutun etkisi")}</h3>
          {a.sonKomut ? (
            <SonIslem a={a.sonKomut} taban={taban} />
          ) : (
            <p className="lab-soluk">{cev("Son komut okunamadı.")}</p>
          )}
        </div>
      )}
    </>
  );
}
