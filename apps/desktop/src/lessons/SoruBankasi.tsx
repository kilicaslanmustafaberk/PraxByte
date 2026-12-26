import { useEffect, useMemo, useRef, useState } from "react";
import { useGecmisState } from "../app/gecmis";
import { cevAd, metinler } from "../dil";
import { useProfileState } from "../profile/store";
import { bekleyenler, oku, sonucIsle, yaz } from "../sorular/kayit";
import { benzerSoru } from "../sorular/oneri";
import type { SecSorusu } from "../sorular/sec";
import type { SiralaSorusu } from "../sorular/sirala";
import {
  duzelt,
  type HataSorusu,
  karistir,
  type SoruDili,
  type TahminSorusu,
} from "../sorular/tip";
import { CATALOG, type LessonMeta } from "./catalog";
import { ZORLUKLAR } from "./dizin";
import { Secim } from "./Filtreler";
import KodSec from "./KodSec";
import SatirSirala from "./SatirSirala";
import {
  Secenekler,
  SORULAR,
  SonrakiDugmeler,
  SoruKodu,
  SoruTablolari,
  soruDili,
} from "./soruParcalari";

interface Banka {
  HATALAR: HataSorusu[];
  TAHMINLER: TahminSorusu[];
  SIRALAMALAR: SiralaSorusu[];
  SECIMLER: SecSorusu[];
  DEGERLER: TahminSorusu[];
}
type Soru = HataSorusu | TahminSorusu | SiralaSorusu | SecSorusu;
interface Oturum {
  ad: string;
  idler: string[];
  yer: number;
  /** İlk denemede doğru çözülen soruların yeri. Dersten dönünce yeniden çözülen soru bir kez sayılır. */
  dogru: number[];
}

/** Konu süzgecinde modül kodlarıyla karışmayan değer. */
const BITEN = "bitenler";

/** Hata bulma ve sonuç tahmini (0.9.4). Süre ve puan yoktur; takılınan sorular tekrar listesine girer. */
export default function SoruBankasi(props: {
  dil: string;
  /** Dersten gelindiyse ilk açılışta seçilecek konu. */
  konu?: string;
  /** Öğrencinin bitirdiği dersler; “Bitirdiğim dersler” seçeneği için. */
  bitenler: string[];
  onDers: (l: LessonMeta) => void;
  onSinav: () => void;
}) {
  const dil = soruDili(props.dil);
  const m = metinler().soru;
  const profil = useProfileState().active?.id ?? "";
  const [banka, setBanka] = useState<Banka | null>(null);
  const [hata, setHata] = useState(false);
  const [kayit, setKayit] = useState(() => oku(profil, dil));
  const [sigmadi, setSigmadi] = useState(false);
  const [zorluk, setZorluk] = useGecmisState(`soru-zorluk-${dil}`, "");
  const [konu, setKonu] = useGecmisState(`soru-konu-${dil}`, props.konu ?? "");
  const [oturum, setOturum] = useGecmisState<Oturum | null>(
    `soru-oturum-${dil}`,
    null,
  );
  const baslik = useRef<HTMLHeadingElement>(null);
  const adim = oturum ? `${oturum.ad}|${oturum.yer}` : "";
  const ilk = useRef(adim);
  useEffect(() => {
    let canli = true;
    Promise.all([
      SORULAR[dil](),
      import("../sorular/sirala"),
      import("../sorular/sec"),
      import("../sorular/deger"),
    ]).then(
      ([b, s, c, d]) =>
        canli &&
        setBanka({
          HATALAR: b.HATALAR,
          TAHMINLER: b.TAHMINLER,
          SIRALAMALAR: s.SIRALAMALAR[dil],
          SECIMLER: c.SECIMLER[dil],
          DEGERLER: d.DEGERLER[dil],
        }),
      () => canli && setHata(true),
    );
    return () => {
      canli = false;
    };
  }, [dil]);
  useEffect(() => {
    if (ilk.current === adim) return;
    ilk.current = adim;
    baslik.current?.focus({ preventScroll: true });
    baslik.current?.scrollIntoView({ block: "nearest" });
  }, [adim]);

  if (!banka)
    return (
      <p className="pb-lesson-page pb-bekle" role={hata ? "alert" : "status"}>
        {hata ? m.acilamadi : m.bekle}
      </p>
    );
  const hepsi: Soru[] = [
    ...banka.HATALAR,
    ...banka.TAHMINLER,
    ...banka.SIRALAMALAR,
    ...banka.SECIMLER,
    ...banka.DEGERLER,
  ];
  const bul = (id: string | undefined) => hepsi.find((q) => q.id === id);

  if (oturum) {
    const n = oturum.idler.length;
    const q = bul(oturum.idler[oturum.yer]);
    const birak = (
      <button
        type="button"
        className="pb-button"
        onClick={() => setOturum(null)}
      >
        {m.birak}
      </button>
    );
    if (!q)
      return (
        <div className="pb-lesson-page pb-soru">
          <h1 ref={baslik} tabIndex={-1}>
            {m.bitti}
          </h1>
          <p>{m.bittiAlt(oturum.dogru.length, n)}</p>
          {oturum.dogru.length < n && <p>{m.bittiTekrar}</p>}
          {birak}
        </div>
      );
    const ders = CATALOG.find((l) => l.id === q.ders);
    const sonuc = (ok: boolean) => {
      // Başka bir ekranda değişmiş kayıt ezilmesin diye yeniden okunur.
      const y = sonucIsle(
        sigmadi ? kayit : oku(profil, dil),
        q.id,
        q.ders,
        ok,
        Date.now(),
      );
      setKayit(y);
      setSigmadi(!yaz(profil, dil, y));
      if (ok && !oturum.dogru.includes(oturum.yer))
        setOturum({ ...oturum, dogru: [...oturum.dogru, oturum.yer] });
    };
    // Takılınan sorunun ardından aynı dersten, yoksa aynı modülden sorulmamış bir soru eklenebilir.
    const benzer = benzerSoru(q, hepsi, oturum.idler, kayit.sonuc);
    const ortak = {
      sonMu: oturum.yer === n - 1,
      onSonuc: sonuc,
      onSonraki: () => setOturum({ ...oturum, yer: oturum.yer + 1 }),
      onBenzer:
        benzer &&
        (() =>
          setOturum({
            ...oturum,
            idler: [
              ...oturum.idler.slice(0, oturum.yer + 1),
              benzer.id,
              ...oturum.idler.slice(oturum.yer + 1),
            ],
            yer: oturum.yer + 1,
          })),
      ders,
      onDers: props.onDers,
    };
    return (
      <div className="pb-lesson-page pb-soru">
        <h1 ref={baslik} tabIndex={-1}>
          {oturum.ad}
        </h1>
        <p className="pb-lesson-num">
          {`${m.sira(oturum.yer + 1, n)} · ${cevAd(q.zorluk)}`}
          {ders && ` · ${ders.module.title}`}
        </p>
        {"baska" in q ? (
          <SatirSirala
            key={`${oturum.yer}|${q.id}`}
            q={q}
            dil={dil}
            {...ortak}
          />
        ) : "parcalar" in q ? (
          <KodSec key={`${oturum.yer}|${q.id}`} q={q} dil={dil} {...ortak} />
        ) : (
          <TekSoru key={`${oturum.yer}|${q.id}`} q={q} dil={dil} {...ortak} />
        )}
        {sigmadi && (
          <p className="pb-notice pb-notice-warn" role="alert">
            {m.kayitYok}
          </p>
        )}
        <div className="pb-soru-alt">{birak}</div>
      </div>
    );
  }

  const modul = new Map(
    CATALOG.filter((l) => l.course.id === dil).map((l) => [l.id, l.module]),
  );
  // Yalnız sorusu olan konular, öğretim sırasıyla listelenir.
  const sorulu = new Set(hepsi.map((q) => modul.get(q.ders)?.code));
  const konular = new Map(
    [...modul.values()]
      .filter((x) => sorulu.has(x.code))
      .map((x) => [x.code, x.title]),
  );
  const uyar = (q: Soru) =>
    (!zorluk || q.zorluk === zorluk) &&
    (!konu ||
      (konu === BITEN
        ? props.bitenler.includes(q.ders)
        : modul.get(q.ders)?.code === konu));
  const suz = <T extends Soru>(l: T[]) => l.filter(uyar);
  /** Çözülmemişler önce; aralarındaki sıra her başlatmada değişir. */
  const sirala = (l: Soru[]) =>
    karistir(l, String(Date.now()))
      .sort(
        (a, b) =>
          (kayit.sonuc[a.id]?.zaman ?? 0) - (kayit.sonuc[b.id]?.zaman ?? 0),
      )
      .map((q) => q.id);
  const tekrar = bekleyenler(kayit, Date.now()).filter((id) => {
    const q = bul(id);
    return q && uyar(q);
  });
  const cozulen = (l: { id: string }[]) =>
    l.filter((q) => kayit.sonuc[q.id]).length;
  const durum = (l: { id: string }[]) =>
    l.length ? m.durum(cozulen(l), l.length) : m.konudaYok;
  const kart = (ad: string, alt: string, durum: string, idler: string[]) => (
    <section className="pb-yuzey" aria-label={ad}>
      <h2>{ad}</h2>
      <p>{alt}</p>
      <p className="pb-lesson-summary">{durum}</p>
      {idler.length > 0 && (
        <button
          type="button"
          className="pb-button pb-button-primary"
          aria-label={`${m.basla}: ${ad}`}
          onClick={() => setOturum({ ad, idler, yer: 0, dogru: [] })}
        >
          {m.basla}
        </button>
      )}
    </section>
  );
  const hatalar = suz(banka.HATALAR);
  const tahminler = suz(banka.TAHMINLER);
  const siralamalar = suz(banka.SIRALAMALAR);
  const secimler = suz(banka.SECIMLER);
  const degerler = suz(banka.DEGERLER);
  const durumlu = ["asm8086", "web", "git", "elektronik"].includes(dil);
  return (
    <div className="pb-lesson-page pb-soru">
      <h1 ref={baslik} tabIndex={-1}>
        {m.baslik}
      </h1>
      <p className="pb-lesson-summary">{m.giris}</p>
      <div className="pb-filtreler">
        <Secim
          ad={m.zorluk}
          deger={zorluk}
          secenekler={[
            ["", m.karisik],
            ...ZORLUKLAR.map((z): [string, string] => [z, cevAd(z)]),
          ]}
          degistir={setZorluk}
        />
        <Secim
          ad={m.konu}
          deger={konu}
          secenekler={[
            ["", m.butunKonular],
            [BITEN, m.bitenDersler],
            ...konular,
          ]}
          degistir={setKonu}
        />
      </div>
      <div className="pb-soru-kartlar">
        {kart(m.hata, m.hataAlt, durum(hatalar), sirala(hatalar))}
        {kart(m.tahmin, m.tahminAlt, durum(tahminler), sirala(tahminler))}
        {banka.DEGERLER.length > 0 &&
          kart(
            dil === "tsql" ? m.satirSay : durumlu ? m.sonDurum : m.sonDeger,
            dil === "tsql"
              ? m.satirSayAlt
              : durumlu
                ? m.sonDurumAlt
                : m.sonDegerAlt,
            durum(degerler),
            sirala(degerler),
          )}
        {banka.SIRALAMALAR.length > 0 &&
          kart(m.dizi, m.diziAlt, durum(siralamalar), sirala(siralamalar))}
        {banka.SECIMLER.length > 0 &&
          kart(m.kodSec, m.kodSecAlt, durum(secimler), sirala(secimler))}
        {kart(
          m.tekrar,
          m.tekrarAlt,
          tekrar.length ? m.adet(tekrar.length) : m.tekrarYok,
          tekrar,
        )}
      </div>
      <button type="button" className="pb-metin-dugme" onClick={props.onSinav}>
        {m.sinavaGit}
      </button>
    </div>
  );
}

function TekSoru(props: {
  q: HataSorusu | TahminSorusu;
  dil: SoruDili;
  sonMu: boolean;
  /** Yalnız bir kez, soru bitince: bütün adımlar ilk denemede doğruysa true. */
  onSonuc: (ok: boolean) => void;
  onSonraki: () => void;
  onBenzer?: () => void;
  ders: LessonMeta | undefined;
  onDers: (l: LessonMeta) => void;
}) {
  const { q, dil } = props;
  const m = metinler().soru;
  const hata = "satir" in q ? q : null;
  const adimlar = useMemo(
    () =>
      "satir" in q
        ? [
            { id: "satir", ad: m.satirSec, l: [], dogru: String(q.satir) },
            {
              id: "neden",
              ad: m.nedenSec,
              l: karistir(q.nedenler, `${q.id}.n`),
              dogru: q.nedenler[0],
            },
            {
              id: "duzelt",
              ad: m.duzeltSec,
              l: karistir(q.duzeltmeler, `${q.id}.d`),
              dogru: q.duzeltmeler[0],
            },
          ]
        : [
            {
              id: "sonuc",
              ad: q.soru,
              l: karistir(q.secenekler, q.id),
              dogru: q.secenekler[0],
            },
          ],
    [q, m],
  );
  const [adim, setAdim] = useState(0);
  const [secili, setSecili] = useState("");
  const [ileti, setIleti] = useState("");
  const [yanildi, setYanildi] = useState(false);
  const [gosterildi, setGosterildi] = useState(false);
  const alan = useRef<HTMLDivElement>(null);
  const bitti = adim >= adimlar.length;
  const su = adimlar[adim];
  const odakla = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: yeni adım açılınca odak oraya geçer
  useEffect(() => {
    if (!odakla.current) return;
    odakla.current = false;
    const e = alan.current?.querySelector<HTMLElement>(
      "[data-adim] input, [data-adim][tabindex]",
    );
    e?.focus({ preventScroll: true });
    e?.closest("[data-adim]")?.scrollIntoView({ block: "nearest" });
  }, [adim]);

  const bitir = (ok: boolean) => {
    odakla.current = true;
    setAdim(adimlar.length);
    props.onSonuc(ok);
  };
  const kontrol = () => {
    if (!su) return;
    if (!secili) return setIleti(m.secim);
    if (secili !== su.dogru) {
      setYanildi(true);
      return setIleti(
        ("yanlisNeden" in q && q.yanlisNeden?.[secili]) ||
          (m.degil[su.id] ?? ""),
      );
    }
    setIleti("");
    setSecili("");
    if (adim + 1 === adimlar.length) return bitir(!yanildi);
    odakla.current = true;
    setAdim(adim + 1);
  };
  return (
    <div ref={alan}>
      {hata && (
        <dl className="pb-soru-bilgi">
          <div>
            <dt>{m.amac}</dt>
            <dd>{hata.amac}</dd>
          </div>
          {hata.girdi && (
            <div>
              <dt>{m.girdi}</dt>
              <dd>
                <pre>{hata.girdi}</pre>
              </dd>
            </div>
          )}
          <div>
            <dt>{m.beklenen}</dt>
            <dd>
              <pre>{hata.sonuc}</pre>
            </dd>
          </div>
        </dl>
      )}
      {hata && <p className="pb-soru-belirti">{m.belirti[hata.tur]?.[dil]}</p>}
      {su?.id === "satir" ? (
        <div data-adim>
          <SoruKodu
            kod={q.kod}
            dil={dil}
            ad={su.ad}
            sec={{ grup: `${q.id}.satir`, secili, degistir: setSecili }}
          />
        </div>
      ) : (
        <SoruKodu
          kod={hata && bitti ? duzelt(hata, hata.duzeltmeler[0] ?? "") : q.kod}
          dil={dil}
          ad={hata && bitti ? m.duzeltilmis : su?.ad || m.baslik}
          isaretli={hata?.satir}
          devre={"devre" in q ? q.devre : undefined}
        />
      )}
      {su && su.id !== "satir" && (
        <div data-adim>
          <Secenekler
            grup={`${q.id}.${su.id}`}
            ad={su.ad}
            secenekler={su.l}
            secili={secili}
            degistir={setSecili}
            kod={su.id !== "neden"}
          />
        </div>
      )}
      <p className="pb-soru-ileti" role="status">
        {ileti}
      </p>
      {bitti ? (
        <section
          className="pb-soru-aciklama"
          data-adim
          tabIndex={-1}
          aria-label={gosterildi ? m.cevap : m.dogru}
        >
          <h2>{gosterildi ? m.cevap : m.dogru}</h2>
          {hata ? (
            <>
              <h3>{m.neden}</h3>
              <p>{hata.nedenler[0]}</p>
              <h3>{m.neDegisti}</h3>
              <pre className="pb-soru-fark">
                <del>{hata.kod[hata.satir - 1]?.trim()}</del>
                {"\n"}
                <ins>{hata.duzeltmeler[0]?.trim()}</ins>
              </pre>
            </>
          ) : (
            <>
              <p>{adimlar[0]?.ad}</p>
              <pre>{adimlar[0]?.dogru}</pre>
            </>
          )}
          <p>{q.aciklama}</p>
          <SonrakiDugmeler
            {...props}
            onBenzer={yanildi || gosterildi ? props.onBenzer : undefined}
          />
        </section>
      ) : (
        <div className="pb-uyg-dugmeler">
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={kontrol}
          >
            {m.kontrol}
          </button>
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              setGosterildi(true);
              setIleti("");
              bitir(false);
            }}
          >
            {m.goster}
          </button>
        </div>
      )}
      {dil === "tsql" && <SoruTablolari kod={q.kod} />}
    </div>
  );
}
