import { type ReactNode, useEffect, useRef, useState } from "react";
import { useGecmisState } from "../app/gecmis";
import { ornekIste } from "../app/labOrnek.ts";
import { sonCppDosyasi } from "../cpplab/dersBagi.ts";
import { cev, metinler } from "../dil";
import { type KodDili, kodLabaTasi } from "../kodlab/tasi";
import { type LabDili, yeniLabDosyasi } from "../lab/yeniDosya.ts";
import { useYardimBaglami } from "../ogretmen/baglam";
import { useProfileState } from "../profile/store";
import { type Arac, kullanilan } from "../uygulamalar/araclar.ts";
import { type DenetimSonucu, denetle } from "../uygulamalar/denetle";
import {
  BOS_KAYIT,
  oku,
  sil,
  TASLAK_EN_COK,
  type UygulamaKaydi,
  yaz,
} from "../uygulamalar/kayit";
import { sonrakiIs } from "../uygulamalar/meslekler";
import {
  type Denetim,
  type IsTalebi,
  kurulum,
  siraliCalismalar,
  sonDers,
  type Uygulama,
} from "../uygulamalar/tip";
import { YUKLE } from "../uygulamalar/yukle";
import { CATALOG, dersDili, type LessonMeta } from "./catalog";
import type { Egitim } from "./egitimler";
import { egitimRengi, kodParcalari } from "./kodRengi";
import { SorguMetni, TabloGorunumu } from "./tsql/Gorunum";
import { JsDene, KosuDene, type KosuDili, SqlDene } from "./UygulamaDene";

function Kod(props: { satirlar: string[]; egitim: string; ad: string }) {
  if (props.egitim === "tsql") return <SorguMetni satirlar={props.satirlar} />;
  const dil = egitimRengi(props.egitim);
  return (
    <section
      className="pb-uyg-kod"
      aria-label={props.ad}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: uzun satırlar klavyeyle kaydırılabilsin
      tabIndex={0}
    >
      <pre>
        <code>
          {props.satirlar.map((s, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
            <span key={i}>
              {kodParcalari(s, dil).map((p, j) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
                <span key={j} data-sozcuk={p.tur}>
                  {p.t}
                </span>
              ))}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </section>
  );
}

/** Açık profilin bir çalışmadaki kaydı. `sigmadi`: son değişiklik diske yazılamadı. */
function useKayit(uygulamaId: string) {
  const profil = useProfileState().active?.id ?? "";
  const [k, setK] = useState(() => oku(profil, uygulamaId));
  const [sigmadi, setSigmadi] = useState(false);
  // Deneme sürerken yazılan harf kaybolmasın: sonuç, en son kaydın üzerine eklenir.
  const son = useRef(k);
  const degistir = (ek: Partial<UygulamaKaydi>) => {
    const yeni = { ...son.current, ...ek, zaman: Date.now() };
    son.current = yeni;
    setK(yeni);
    setSigmadi(!yaz(profil, uygulamaId, yeni));
  };
  return {
    k,
    sigmadi,
    /** Kodun denendiği an; sonuç rapora girer. */
    denendi: (kod: string, gecti: boolean) => {
      const o = son.current;
      const ayni = o.taslak === null || o.taslak === kod;
      degistir({ gecti: ayni ? gecti : null, deneme: o.deneme + 1 });
    },
    degistir,
    sifirla: () => {
      sil(profil, uygulamaId);
      son.current = BOS_KAYIT;
      setK(BOS_KAYIT);
      setSigmadi(false);
    },
  };
}
type Kayitli = ReturnType<typeof useKayit>;

type Suzgec = "tumu" | "yeni" | "devam" | "tamam";
const SUZGECLER: Suzgec[] = ["tumu", "yeni", "devam", "tamam"];

/** Gerçek hayattan uygulamalı çalışmalar (0.9.3): kısa senaryo, adımlar, sırayla açılan ipuçları. */
export default function Uygulamalar(props: {
  egitim: Egitim;
  onDers: (l: LessonMeta) => void;
  onLab?: () => void;
  /** Dersten gelindiyse doğrudan açılacak çalışma. */
  ilk?: string;
}) {
  const { egitim: e } = props;
  const profil = useProfileState().active?.id ?? "";
  const [liste, setListe] = useState<Uygulama[] | null>(null);
  const [hata, setHata] = useState(false);
  const [acik, setAcik] = useGecmisState<string | null>(
    `uygulama-${e.id}`,
    props.ilk ?? null,
  );
  const [suz, setSuz] = useGecmisState<Suzgec>(
    `uygulama-suzgec-${e.id}`,
    "tumu",
  );
  const baslik = useRef<HTMLHeadingElement>(null);
  const odakla = useRef(false);
  useEffect(() => {
    let gecerli = true;
    const yukle = YUKLE[e.id];
    if (!yukle) setListe([]);
    else
      yukle().then(
        (m) => gecerli && setListe(m.UYGULAMALAR),
        () => gecerli && setHata(true),
      );
    return () => {
      gecerli = false;
    };
  }, [e.id]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: açılan sayfa değişince odak başlığa gider
  useEffect(() => {
    if (odakla.current) baslik.current?.focus();
    odakla.current = false;
  }, [acik]);
  const ac = (id: string | null) => {
    odakla.current = true;
    setAcik(id);
  };
  if (hata)
    return (
      <p className="pb-bos" role="alert">
        {metinler().uygulama.acilamadi}
      </p>
    );
  if (!liste)
    return (
      <p className="pb-bos pb-bekle" role="status">
        {metinler().uygulama.bekle}
      </p>
    );
  const u = liste.find((x) => x.id === acik);
  if (u)
    return (
      <Ayrinti
        key={`${profil}/${u.id}`}
        {...props}
        u={u}
        baslik={
          <h2 ref={baslik} tabIndex={-1}>
            {u.ad}
          </h2>
        }
        onGeri={() => ac(null)}
        sonraki={liste.find((x) => x.id === sonrakiIs(u.id))}
        onSonraki={ac}
      />
    );
  const m = metinler().uygulama;
  const satirlar = siraliCalismalar(liste, e.dersler).map((x) => {
    const k = oku(profil, x.id);
    const biten = x.adimlar.filter((a) => k.adim.includes(a.ad)).length;
    const durum: Suzgec = !k.zaman
      ? "yeni"
      : biten === x.adimlar.length
        ? "tamam"
        : "devam";
    return { x, k, biten, durum };
  });
  const gorunen = satirlar.filter((s) => suz === "tumu" || s.durum === suz);
  return (
    <section aria-label={`${e.ad}: ${metinler().merkez.sekmeler.uygulamalar}`}>
      <h2 ref={baslik} tabIndex={-1} className="pb-uyg-giris">
        {metinler().uygulama.baslik}
      </h2>
      <p className="pb-lesson-summary">{metinler().uygulama.giris}</p>
      <fieldset className="pb-suzgec">
        <legend className="pb-gizli">{m.suz}</legend>
        {SUZGECLER.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={suz === id}
            onClick={() => setSuz(id)}
          >
            {`${m.suzgec[id]} (${id === "tumu" ? satirlar.length : satirlar.filter((s) => s.durum === id).length})`}
          </button>
        ))}
      </fieldset>
      {suz !== "tumu" && gorunen.length === 0 && (
        <p className="pb-bos" role="status">
          {m.suzBos[suz]}
        </p>
      )}
      {(
        [
          [m.is.baslik, gorunen.filter((s) => s.x.is)],
          [m.is.diger, gorunen.filter((s) => !s.x.is)],
        ] as const
      ).map(
        ([ad, grup]) =>
          grup.length > 0 && (
            <section key={ad} aria-label={ad} className="pb-uyg-grup">
              <h3>{ad}</h3>
              <ul className="pb-projeler">
                {grup.map(({ x, k, biten }) => {
                  const dugme = k.zaman ? m.devam : m.ac;
                  const son = sonDers(x, e.dersler);
                  return (
                    <li key={x.id} className="pb-yuzey" data-uygulama={x.id}>
                      {x.is && <p className="pb-is-rol">{x.is.rol}</p>}
                      <p className="pb-ust-not">
                        {x.sure}
                        {k.zaman > 0 &&
                          ` · ${m.biten(biten, x.adimlar.length)}`}
                      </p>
                      <h4>{x.ad}</h4>
                      <p>{x.senaryo}</p>
                      {son && (
                        <p className="pb-lesson-summary">
                          {m.sonra(son.title)}
                        </p>
                      )}
                      <button
                        type="button"
                        className="pb-button"
                        aria-label={`${dugme}: ${x.ad}`}
                        onClick={() => ac(x.id)}
                      >
                        {dugme}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ),
      )}
    </section>
  );
}

/** Derslerde ayrıca işlenmeyen kitaplık araçları; hepsi tek açılır bölümde durur. */
function Araclar(p: { ad: string; not?: string; l: Arac[] }) {
  if (!p.l.length) return null;
  return (
    <details className="pb-uyg-ac">
      <summary>{p.ad}</summary>
      {p.not && <p>{p.not}</p>}
      <dl className="pb-uyg-arac">
        {p.l.map((a) => (
          <div key={a.ad}>
            <dt>
              <code>{a.ad}</code>{" "}
              <small>
                {cev("&lt;")}
                {a.baslik}
                {cev("&gt;")}
              </small>
            </dt>
            <dd>
              {a.ne}
              <Kod
                satirlar={[...a.ornek.split(/(?<=;) (?=std::|int |return )/)]}
                egitim="cpp"
                ad={a.ad}
              />
              <p className="pb-ust-not">
                {metinler().uygulama.cikti}: <code>{a.cikti}</code>
              </p>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function Ayrinti(props: {
  u: Uygulama;
  egitim: Egitim;
  baslik: ReactNode;
  onDers: (l: LessonMeta) => void;
  onLab?: () => void;
  onGeri: () => void;
  /** Bağlı işlerde bu teslimin ardından gelen istek (0128). */
  sonraki?: Uygulama | undefined;
  onSonraki: (id: string) => void;
}) {
  const { u, egitim: e } = props;
  const m = metinler().uygulama;
  const kayit = useKayit(u.id);
  const { k, degistir } = kayit;
  const kodu = useRef("");
  kodu.current = k.taslak ?? u.baslangic.join("\n");
  useYardimBaglami(
    () => ({
      yer: u.ad,
      dil: dersDili(u.dersler[0]?.[0]),
      ders: u.dersler[0]?.[0],
      kod: () => kodu.current,
      uygulama: u,
    }),
    [u],
  );
  const yeniler = kullanilan([...u.cozum, ...u.baslangic]);
  const biten = u.adimlar.filter((a) => k.adim.includes(a.ad)).length;
  return (
    <article className="pb-uyg">
      <button type="button" className="pb-metin-dugme" onClick={props.onGeri}>
        ← {m.geri}
      </button>
      {props.baslik}
      <p className="pb-ust-not">{m.sure(u.sure)}</p>
      <p>{u.senaryo}</p>
      {u.is && <Talep is={u.is} />}
      <div className="pb-uyg-iki">
        <section>
          <h3>{m.hedefler}</h3>
          <ul>
            {u.hedefler.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3>{m.dersler}</h3>
          <ul>
            {u.dersler.map(([id, ad]) => {
              const d = CATALOG.find((x) => x.id === id);
              return (
                <li key={id}>
                  {d ? (
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() => props.onDers(d)}
                    >
                      {ad}
                    </button>
                  ) : (
                    ad
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {e.id === "cpp" && (
        <Araclar ad={m.araclar} not={m.araclarNot} l={yeniler} />
      )}

      <div className="pb-uyg-govde">
        <div>
          <h3>{m.ornekler}</h3>
          {u.ornekler.map((o) => (
            <section key={o.ad} className="pb-uyg-ornek" aria-label={o.ad}>
              <h4>{o.ad}</h4>
              <div>
                <p className="pb-ust-not">{m.girdi}</p>
                <pre>{o.giris}</pre>
              </div>
              <div>
                <p className="pb-ust-not">{m.cikti}</p>
                <pre>{o.cikis}</pre>
              </div>
            </section>
          ))}

          {u.sinirlar && (
            <>
              <h3>{m.sinirlar}</h3>
              <ul>
                {u.sinirlar.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          )}

          {u.tablolar && (
            <>
              <h3>{m.tablolar}</h3>
              {u.tablolar.map((t) => (
                <TabloGorunumu key={t.ad} {...t} turler />
              ))}
              <details className="pb-uyg-ac">
                <summary>{m.kurulumAc}</summary>
                <Kod
                  satirlar={kurulum(u.tablolar)}
                  egitim={e.id}
                  ad={m.kurulumAc}
                />
              </details>
            </>
          )}

          <h3>{m.adimlar}</h3>
          <p className="pb-lesson-summary" role="status">
            {m.biten(biten, u.adimlar.length)}
          </p>
          <ol className="pb-uyg-adimlar">
            {u.adimlar.map((a) => (
              <li key={a.ad}>
                <h4>{a.ad}</h4>
                <p>{a.gorev}</p>
                <Ipuclari
                  ad={a.ad}
                  l={a.ipuclari}
                  n={k.ipucu[a.ad] ?? 0}
                  onAc={(n) => degistir({ ipucu: { ...k.ipucu, [a.ad]: n } })}
                />
                <label className="pb-uyg-bitti">
                  <input
                    type="checkbox"
                    aria-label={m.bittiAd(a.ad)}
                    checked={k.adim.includes(a.ad)}
                    onChange={() => degistir({ adim: cevir(k.adim, a.ad) })}
                  />
                  <span>{m.bitti}</span>
                </label>
              </li>
            ))}
          </ol>
        </div>
        <div>
          {u.denetim ? (
            <Deneme
              u={u}
              denetim={u.denetim}
              kayit={kayit}
              onLab={props.onLab}
            />
          ) : (
            <section>
              <Taslak
                u={u}
                kayit={kayit}
                ad={m.taslak}
                not={
                  e.id === "cpp"
                    ? m.cppNot
                    : e.id === "python" || e.id === "c"
                      ? m.kosuNot
                      : e.id === "javascript"
                        ? m.jsNot
                        : m.sqlNot
                }
              />
              {(e.id === "python" || e.id === "c") && (
                <>
                  <KosuDene
                    u={u}
                    dil={e.id as KosuDili}
                    kod={kayit.k.taslak ?? u.baslangic.join("\n")}
                    onSonuc={kayit.denendi}
                  />
                  {props.onLab && (
                    <button
                      type="button"
                      className="pb-button"
                      onClick={() => {
                        kodLabaTasi(e.id as KodDili, {
                          ad: u.id.split(".").at(-1) ?? "",
                          kod: kayit.k.taslak ?? u.baslangic.join("\n"),
                          girdi: u.ornekler[0]?.giris ?? "",
                        });
                        props.onLab?.();
                      }}
                    >
                      {m.labAktar}
                    </button>
                  )}
                </>
              )}
              {e.id === "cpp" && (
                <>
                  <KosuDene
                    dil="cpp"
                    u={u}
                    kod={kayit.k.taslak ?? u.baslangic.join("\n")}
                    onSonuc={kayit.denendi}
                  />
                  <LabAktar dil="cpp" u={u} kayit={kayit} onLab={props.onLab} />
                </>
              )}
              {e.id === "tsql" && (
                <SqlDene
                  u={u}
                  kod={kayit.k.taslak ?? u.baslangic.join("\n")}
                  onSonuc={kayit.denendi}
                />
              )}
              {e.id === "javascript" && (
                <JsDene
                  u={u}
                  kod={kayit.k.taslak ?? u.baslangic.join("\n")}
                  onSonuc={kayit.denendi}
                  onLab={props.onLab}
                />
              )}
              {props.onLab && e.id === "tsql" && (
                <button
                  type="button"
                  className="pb-button"
                  onClick={props.onLab}
                >
                  {m.sqlAc}
                </button>
              )}
            </section>
          )}

          {u.sonuc && (
            <details className="pb-uyg-ac">
              <summary>{m.beklenenAc}</summary>
              <Sonuc s={u.sonuc} />
            </details>
          )}

          <h3>{m.hatalar}</h3>
          <dl className="pb-uyg-hatalar">
            {u.hatalar.map((x) => (
              <div key={x.hata}>
                <dt>{x.hata}</dt>
                <dd>{x.neden}</dd>
              </div>
            ))}
          </dl>

          <h3>{m.cozumler}</h3>
          <p className="pb-lesson-summary">{m.cozumNot}</p>
          <details
            className="pb-uyg-ac"
            onToggle={(o) => {
              if (o.currentTarget.open && !k.cozum && k.gecti !== true)
                degistir({ cozum: true });
            }}
          >
            <summary>{m.cozumAc}</summary>
            <Kod satirlar={u.cozum} egitim={e.id} ad={m.cozum} />
          </details>
          <details className="pb-uyg-ac">
            <summary>{m.baskaYol(u.alternatif.ad)}</summary>
            <Kod
              satirlar={u.alternatif.kod}
              egitim={e.id}
              ad={u.alternatif.ad}
            />
            <p>{u.alternatif.fark}</p>
            {e.id === "cpp" && (
              <Araclar
                ad={m.araclarBaska}
                l={kullanilan(u.alternatif.kod).filter(
                  (a) => !yeniler.includes(a),
                )}
              />
            )}
          </details>
        </div>
      </div>
      <Oz
        l={u.oz}
        secili={k.oz}
        onDegis={(x) => degistir({ oz: cevir(k.oz, x) })}
      />
      {u.is && <Teslim u={u} is={u.is} kayit={kayit} />}
      {props.sonraki?.is && k.gecti === true && (
        <section className="pb-is" aria-label={cev("Sıradaki istek")}>
          <div>
            <p className="pb-ust-not">
              {cev("Teslimin ulaştı. Aynı ekipten yeni istek var.")}
            </p>
            <h3>{props.sonraki.ad}</h3>
            <blockquote>{props.sonraki.is.ileti}</blockquote>
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={() => props.sonraki && props.onSonraki(props.sonraki.id)}
            >
              {cev("İsteği aç")}
            </button>
          </div>
        </section>
      )}
      <Sifirla kayit={kayit} />
    </article>
  );
}

/** Meslek görevinin iş talebi: kimden geldiği, isteği ve kabul koşulları (0.9.5). */
function Talep({ is }: { is: IsTalebi }) {
  const m = metinler().uygulama;
  return (
    <section className="pb-is" aria-label={m.is.talep}>
      <div>
        <p className="pb-ust-not">
          {is.rol} · {is.yer}
        </p>
        <h3>{m.is.kimden(is.kimden)}</h3>
        <blockquote>{is.ileti}</blockquote>
      </div>
      <div>
        <h3>{m.is.kabul}</h3>
        <ul>
          {is.kabul.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Sonuç raporu: yalnız kayıttan bilinenler yazılır; denenmemiş kod için başarı söylenmez. */
function Teslim(p: { u: Uygulama; is: IsTalebi; kayit: Kayitli }) {
  const { u, is, kayit } = p;
  const { k } = kayit;
  const m = metinler().uygulama;
  const ipucu = u.adimlar.reduce((t, a) => t + (k.ipucu[a.ad] ?? 0), 0);
  const satirlar: [string, string][] = [
    [
      m.is.kod,
      k.gecti === true
        ? m.is.gecti
        : k.gecti === false
          ? m.is.kaldi
          : k.deneme
            ? m.is.degisti
            : m.is.denenmedi,
    ],
    [m.is.denemeler, String(k.deneme)],
    [
      m.adimlar,
      m.biten(
        u.adimlar.filter((a) => k.adim.includes(a.ad)).length,
        u.adimlar.length,
      ),
    ],
    [m.is.ipuclari, String(ipucu)],
    [m.cozum, k.cozum ? m.is.cozumGoruldu : m.is.cozumGorulmedi],
  ];
  return (
    <section className="pb-is-teslim" aria-labelledby="pb-is-teslim">
      <h3 id="pb-is-teslim">{m.is.rapor}</h3>
      <dl>
        {satirlar.map(([ad, deger]) => (
          <div key={ad}>
            <dt>{ad}</dt>
            <dd>{deger}</dd>
          </div>
        ))}
      </dl>
      <label htmlFor="pb-is-not">{m.is.not(is.kimden)}</label>
      <p className="pb-lesson-summary" id="pb-is-yardim">
        {m.is.notYardim}
      </p>
      <textarea
        id="pb-is-not"
        aria-describedby="pb-is-yardim"
        rows={5}
        maxLength={2000}
        value={k.not}
        onChange={(o) => kayit.degistir({ not: o.target.value })}
      />
      <details className="pb-uyg-ac">
        <summary>{m.is.ornekNot}</summary>
        <p>{is.teslim}</p>
      </details>
    </section>
  );
}

/** Listede varsa çıkarır, yoksa ekler. */
const cevir = (l: string[], x: string) =>
  l.includes(x) ? l.filter((y) => y !== x) : [...l, x];

function Ipuclari(props: {
  ad: string;
  l: string[];
  n: number;
  onAc: (n: number) => void;
}) {
  const { ad, l, n } = props;
  const m = metinler().uygulama;
  return (
    <div className="pb-uyg-ipucu" aria-live="polite">
      {l.slice(0, n).map((x, i) => (
        <p key={x}>
          <strong>{m.ipucu(i + 1)}</strong> {x}
        </p>
      ))}
      {n < l.length && (
        <button
          type="button"
          className="pb-metin-dugme"
          aria-label={m.ipucuAd(ad, n + 1, l.length)}
          onClick={() => props.onAc(n + 1)}
        >
          {n ? m.ipucuSonraki : m.ipucuAc} ({n}/{l.length})
        </button>
      )}
    </div>
  );
}

/** Yazılan kod her değişiklikte profilin kaydına geçer; sayfa ya da uygulama kapanınca kaybolmaz. */
function Taslak(props: {
  u: Uygulama;
  kayit: Kayitli;
  ad: string;
  not: string;
  onDegis?: () => void;
}) {
  const { u, kayit } = props;
  const m = metinler().uygulama;
  const kod = kayit.k.taslak ?? u.baslangic.join("\n");
  const [kopya, setKopya] = useState("");
  return (
    <>
      <h3 id="pb-uyg-kodun">{props.ad}</h3>
      <p className="pb-lesson-summary" id="pb-uyg-not">
        {props.not} {m.kayitNot}
      </p>
      <textarea
        className="pb-uyg-alan"
        aria-labelledby="pb-uyg-kodun"
        aria-describedby="pb-uyg-not"
        spellCheck={false}
        maxLength={TASLAK_EN_COK}
        rows={Math.min(24, Math.max(12, kod.split("\n").length + 2))}
        value={kod}
        onChange={(o) => {
          kayit.degistir({ taslak: o.target.value, gecti: null });
          setKopya("");
          props.onDegis?.();
        }}
      />
      {kayit.sigmadi && <p role="alert">{m.sigmadi}</p>}
      <div className="pb-uyg-dugmeler">
        <button
          type="button"
          className="pb-metin-dugme"
          onClick={() =>
            navigator.clipboard.writeText(kod).then(
              () => setKopya(m.kopyalandi),
              () => setKopya(m.kopyalanamadi),
            )
          }
        >
          {m.kopyala}
        </button>
        <span role="status">{kopya}</span>
      </div>
    </>
  );
}

/** Taslağı laboratuvarda yeni bir dosya yapıp açar; oturum yoksa yalnız laboratuvarı açar. */
function LabAktar(p: {
  dil: LabDili;
  u: Uygulama;
  kayit: Kayitli;
  onLab?: () => void;
}) {
  const m = metinler().uygulama;
  const { session } = useProfileState();
  const [hata, setHata] = useState("");
  const [suruyor, setSuruyor] = useState(false);
  const { onLab } = p;
  const aktar = async () => {
    if (!onLab) return;
    if (!session) return onLab();
    setSuruyor(true);
    setHata("");
    try {
      const id = await yeniLabDosyasi(
        session,
        p.dil,
        p.u.id.split(".").at(-1) ?? "",
        p.kayit.k.taslak ?? p.u.baslangic.join("\n"),
        true,
      );
      if (id === "dolu") setHata(m.labDolu);
      else if (id === "uzun") setHata(m.labUzun);
      else {
        if (p.dil === "cpp") sonCppDosyasi(session.profileId, id);
        else ornekIste("lab", id);
        onLab();
      }
    } catch {
      setHata(m.labHata);
    } finally {
      setSuruyor(false);
    }
  };
  return (
    <>
      {onLab && (
        <button
          type="button"
          className="pb-button"
          disabled={suruyor}
          onClick={() => void aktar()}
        >
          {session ? m.labAktar : m.labAc}
        </button>
      )}
      {hata && <p role="alert">{hata}</p>}
    </>
  );
}

/** Kaydı silmek geri alınamaz; ikinci bir onay ister. */
function Sifirla({ kayit }: { kayit: Kayitli }) {
  const m = metinler().uygulama;
  const [sor, setSor] = useState(false);
  if (!kayit.k.zaman) return null;
  return (
    <section className="pb-uyg-sifirla" aria-label={m.sifirla}>
      {sor ? (
        <>
          <p role="alert">{m.sifirlaSor}</p>
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              setSor(false);
              kayit.sifirla();
            }}
          >
            {m.sifirlaEvet}
          </button>
          <button
            type="button"
            className="pb-metin-dugme"
            onClick={() => setSor(false)}
          >
            {m.vazgec}
          </button>
        </>
      ) : (
        <button
          type="button"
          className="pb-metin-dugme"
          onClick={() => setSor(true)}
        >
          {m.sifirla}
        </button>
      )}
    </section>
  );
}

/** Assembly: kod sayfada, 8086 eğitim modelinde çalışır; gerçek donanıma erişmez. */
function Deneme(props: {
  u: Uygulama;
  denetim: Denetim[];
  kayit: Kayitli;
  onLab?: () => void;
}) {
  const { u, denetim, kayit } = props;
  const m = metinler().uygulama;
  const kod = kayit.k.taslak ?? u.baslangic.join("\n");
  const [r, setR] = useState<DenetimSonucu | null>(null);
  const tamam = r && !r.hata && r.sonuclar.every((x) => x.gecti);
  return (
    <section>
      <Taslak
        u={u}
        kayit={kayit}
        ad={m.dene}
        not={m.deneNot}
        onDegis={() => setR(null)}
      />
      <div className="pb-uyg-dugmeler">
        <button
          type="button"
          className="pb-button pb-button-primary"
          onClick={() => {
            const yeni = denetle(kod, denetim);
            setR(yeni);
            kayit.denendi(
              kod,
              !yeni.hata && yeni.sonuclar.every((x) => x.gecti),
            );
          }}
        >
          {m.denetle}
        </button>
        <LabAktar dil="asm8086" u={u} kayit={kayit} onLab={props.onLab} />
      </div>
      <div role="status" className="pb-uyg-sonuc">
        {r?.hata && (
          <p data-durum="kaldi">
            <strong>{m.satirHata(r.hata.satir)}</strong> {r.hata.ileti}
          </p>
        )}
        {r && !r.hata && (
          <p data-durum={tamam ? "gecti" : "kaldi"}>
            <strong>
              {tamam
                ? m.hepsiGecti
                : m.gecmeyen(r.sonuclar.filter((x) => !x.gecti).length)}
            </strong>
          </p>
        )}
        {r && r.sonuclar.length > 0 && (
          <ul>
            {r.sonuclar.map((x) => (
              <li key={x.ad} data-durum={x.gecti ? "gecti" : "kaldi"}>
                <strong>{(x.gecti ? m.gecti : m.gecmedi)(x.ad)}</strong>
                {!x.gecti && (
                  <>
                    <span>{m.istenen(x.beklenen)}</span>
                    <span>{m.gelen(x.gelen)}</span>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Sonuc({ s }: { s: NonNullable<Uygulama["sonuc"]> }) {
  return (
    <section
      className="pb-uyg-kod"
      aria-label={metinler().uygulama.beklenen}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: geniş içerik klavyeyle kaydırılabilsin
      tabIndex={0}
    >
      <table>
        <thead>
          <tr>
            {s.sutunlar.map((x) => (
              <th key={x} scope="col">
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {s.satirlar.map((r) => (
            <tr key={r.join()}>
              {r.map((v, i) => (
                <td key={s.sutunlar[i]}>
                  {v === null
                    ? "NULL"
                    : typeof v === "number" &&
                        s.ondalik.includes(s.sutunlar[i] ?? "")
                      ? v.toFixed(2)
                      : v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Oz(props: {
  l: string[];
  secili: string[];
  onDegis: (x: string) => void;
}) {
  const { l, secili } = props;
  const m = metinler().uygulama;
  return (
    <fieldset className="pb-uyg-oz">
      <legend>{m.oz}</legend>
      {l.map((x) => (
        <label key={x}>
          <input
            type="checkbox"
            checked={secili.includes(x)}
            onChange={() => props.onDegis(x)}
          />
          <span>{x}</span>
        </label>
      ))}
      <p className="pb-lesson-summary" role="status">
        {l.every((x) => secili.includes(x)) ? m.ozTamam : m.ozEksik}
      </p>
    </fieldset>
  );
}
