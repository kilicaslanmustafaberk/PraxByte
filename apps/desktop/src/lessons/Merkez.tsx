import {
  type KeyboardEvent,
  lazy,
  type ReactNode,
  Suspense,
  useMemo,
  useState,
} from "react";
import { cev, cevAd, metinler, yerel } from "../dil";
import { useYardimBaglami, type YardimDili } from "../ogretmen/baglam";
import { useProfileState } from "../profile/store";
import type { ProjectSummary } from "../projects/api";
import type { EgitimBolumu, MerkezSekmesi } from "../session";
import { bekleyenler, oku as soruKaydiOku } from "../sorular/kayit";
import { tekrarOnerileri } from "../sorular/oneri";
import { Icon, type IconName } from "../ui/icons";
import { type LessonMeta, PLANNED } from "./catalog";
import {
  type DersDurumlari,
  DersSatiri,
  IlerlemeCubugu,
  ModulListesi,
} from "./DersListesi";
import type { Dizin } from "./dizin";
import { guncelSoru, type OgrenmeDurumu } from "./durum";
import { egitimDurumu } from "./egitimDurumu";
import {
  type Egitim,
  type Modul,
  WEB_YOLLARI,
  type WebYolu,
  yolaGore,
} from "./egitimler";
import { SEVIYELER } from "./harita";
import { Kapak } from "./Kapak";
import { SeviyeBul } from "./SeviyeBul";

const Harita = lazy(() => import("./OgrenmeHaritasi"));
const Uygulamalar = lazy(() => import("./Uygulamalar"));
const WebProjeleri = lazy(() => import("../weblab/WebProjeleri"));

const HEPSI: MerkezSekmesi[] = [
  "genel",
  "dersler",
  "harita",
  "uygulamalar",
  "projeler",
  "tekrar",
];
/** HTML ve CSS'nin uygulamalı işleri web laboratuvarındaki projelerdir; boş sekme gösterilmez. */
const WEB_SEKMELERI = HEPSI.filter((s) => s !== "uygulamalar");
/** Git'in uygulamalı işleri laboratuvardaki görevlerdir. */
const GIT_SEKMELERI = WEB_SEKMELERI.filter((s) => s !== "projeler");
const PROJESIZ = HEPSI.filter((s) => s !== "projeler");
/** Python, C, elektronik ve donanımda bitirme projesi yoktur; boş sekme gösterilmez. */
const SEKME_LISTESI: Record<string, typeof HEPSI> = {
  web: WEB_SEKMELERI,
  git: GIT_SEKMELERI,
  python: PROJESIZ,
  c: PROJESIZ,
  elektronik: GIT_SEKMELERI,
  donanim: GIT_SEKMELERI,
};
/** Genel bakışta gösterilen modül sayısı; kaldığın modülün çevresi seçilir. */
const GENEL_MODUL = 8;

export interface MerkezProps {
  egitim: Egitim;
  sekme: MerkezSekmesi;
  onSekme: (s: MerkezSekmesi) => void;
  durum: OgrenmeDurumu | null;
  dizin: Dizin | null;
  ozetler: DersDurumlari["ozetler"];
  notlu: Set<string>;
  projeler: Record<string, ProjectSummary>;
  /** Profil açık mı? Değilse kayıt tutulmaz. */
  kayitli: boolean;
  arama: ReactNode;
  /** Arama ya da süzgeç varken yalnız sonuçlar gösterilir. */
  listeyiGizle: boolean;
  onDers: (l: LessonMeta) => void;
  onProje: (id: string) => void;
  onBolum: (b: EgitimBolumu) => void;
  onLab?: () => void;
  /** Dersten gelindiyse açılacak uygulamalı çalışma. */
  calisma?: string;
  /** Seviye sonucundan seçilen çalışma (0.9.7). */
  onCalisma: (id: string) => void;
}

/** Bir eğitimin kendi merkezi (0.9.0): ders planı, bütün dersler, harita, projeler ve tekrar. */
/**
 * Yardımcıya hangi eğitimin açık olduğunu bildirir. Ayrı ve ilk öğe olması gerekir: böylece sayfanın içindeki çalışma
 * ya da sınav kendi bağlamını sonra bildirir ve o geçerli olur.
 */
function EgitimBaglami(props: { egitim: Egitim }) {
  const { id } = props.egitim;
  useYardimBaglami(() => ({ yer: id, dil: id as YardimDili }), [id]);
  return null;
}

const YOL_ANAHTARI = "web-yolu";
const YOL_ADI: Record<WebYolu, [string, string]> = {
  html: ["HTML", cev("Sayfanın içeriği ve yapısı")],
  css: ["CSS", cev("Görünüm, yerleşim ve ekrana uyum")],
  hepsi: [cev("Hepsi"), cev("Önerilen sıra ve üç dilin birlikte kullanımı")],
};
const yolOku = (): WebYolu => {
  const y = localStorage.getItem(YOL_ANAHTARI) as WebYolu;
  return WEB_YOLLARI.includes(y) ? y : "hepsi";
};

/** HTML ile CSS'yi ayrı ilerlemeyle gösterir (0.9.6). Dersler ve kayıtlar aynıdır; yalnız liste daralır. */
function Yollar(props: {
  egitim: Egitim;
  durum: OgrenmeDurumu | null;
  yol: WebYolu;
  onYol: (y: WebYolu) => void;
}) {
  return (
    <fieldset className="pb-yollar">
      <legend className="pb-gizli">{cev("Öğrenme yolu")}</legend>
      {WEB_YOLLARI.map((y) => {
        const e = yolaGore(props.egitim, y);
        const biten = egitimDurumu(e, props.durum).biten.size;
        return (
          <button
            key={y}
            type="button"
            aria-pressed={props.yol === y}
            onClick={() => props.onYol(y)}
          >
            <b>{YOL_ADI[y][0]}</b>
            <small>{YOL_ADI[y][1]}</small>
            <progress aria-hidden="true" value={biten} max={e.dersler.length} />
            <small>
              {cev("{0} dersin {1} tanesi bitti", e.dersler.length, biten)}
            </small>
          </button>
        );
      })}
    </fieldset>
  );
}

export function Merkez(asil: MerkezProps) {
  const [yol, setYol] = useState(yolOku);
  const e = useMemo(() => yolaGore(asil.egitim, yol), [asil.egitim, yol]);
  const props = { ...asil, egitim: e };
  const SEKMELER = SEKME_LISTESI[e.id] ?? HEPSI;
  const sekme = SEKMELER.includes(props.sekme) ? props.sekme : "genel";
  const m = metinler().merkez;
  const d = useMemo(() => egitimDurumu(e, props.durum), [e, props.durum]);
  const satir = { d, ozetler: props.ozetler, notlu: props.notlu };
  const tus = (o: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (o.altKey || o.ctrlKey || o.metaKey) return;
    const n = SEKMELER.length;
    const j =
      o.key === "ArrowRight"
        ? (i + 1) % n
        : o.key === "ArrowLeft"
          ? (i + n - 1) % n
          : o.key === "Home"
            ? 0
            : o.key === "End"
              ? n - 1
              : -1;
    const yeni = SEKMELER[j];
    if (!yeni) return;
    o.preventDefault();
    props.onSekme(yeni);
    document.getElementById(`pb-sekme-${yeni}`)?.focus();
  };
  return (
    <div className="pb-egitim" data-egitim={e.id}>
      <EgitimBaglami egitim={e} />
      <div className="pb-egitim-bas">
        <h1>{asil.egitim.ad}</h1>
        <p>{e.tanim}</p>
      </div>
      {e.id === "web" && (
        <Yollar
          egitim={asil.egitim}
          durum={props.durum}
          yol={yol}
          onYol={(y) => {
            localStorage.setItem(YOL_ANAHTARI, y);
            setYol(y);
          }}
        />
      )}
      <div
        className="pb-sekmeler"
        role="tablist"
        aria-label={cev("{0} merkezi", e.ad)}
      >
        {SEKMELER.map((id, i) => (
          <button
            key={id}
            id={`pb-sekme-${id}`}
            type="button"
            role="tab"
            aria-selected={sekme === id}
            aria-controls="pb-sekme-icerik"
            tabIndex={sekme === id ? 0 : -1}
            onClick={() => props.onSekme(id)}
            onKeyDown={(o) => tus(o, i)}
          >
            {m.sekmeler[id]}
          </button>
        ))}
      </div>
      <div
        id="pb-sekme-icerik"
        role="tabpanel"
        aria-labelledby={`pb-sekme-${sekme}`}
      >
        {sekme === "genel" && <GenelBakis {...props} satir={satir} />}
        {sekme === "dersler" && <ButunDersler {...props} satir={satir} />}
        {sekme === "harita" && (
          <Suspense
            fallback={
              <p className="pb-bos pb-bekle" role="status">
                {cev("Harita hazırlanıyor…")}
              </p>
            }
          >
            <Harita
              key={e.id + e.ad}
              egitim={e}
              {...satir}
              onDers={props.onDers}
              onListe={() => props.onSekme("dersler")}
              onKullanim={props.onSekme}
            />
          </Suspense>
        )}
        {sekme === "uygulamalar" && (
          <Suspense
            fallback={
              <p className="pb-bos pb-bekle" role="status">
                {metinler().uygulama.bekle}
              </p>
            }
          >
            <Uygulamalar
              key={e.id}
              egitim={e}
              onDers={props.onDers}
              onLab={props.onLab}
              ilk={props.calisma}
            />
          </Suspense>
        )}
        {sekme === "projeler" && e.id === "web" && (
          <Suspense
            fallback={
              <p className="pb-bos pb-bekle" role="status">
                {cev("Projeler yükleniyor…")}
              </p>
            }
          >
            <WebProjeleri onLab={props.onLab} />
          </Suspense>
        )}
        {sekme === "projeler" && e.id !== "web" && (
          <Projeler
            egitim={e}
            projeler={props.projeler}
            kayitli={props.kayitli}
            onProje={props.onProje}
          />
        )}
        {sekme === "tekrar" && <Tekrar {...props} satir={satir} />}
      </div>
    </div>
  );
}

type Alt = MerkezProps & { satir: DersDurumlari };

function GenelBakis(props: Alt) {
  const { egitim: e, satir } = props;
  const { d } = satir;
  const su = e.moduller.findIndex((m) => m.kod === d.siradaki.module.code);
  const ilk = Math.max(0, Math.min(su - 2, e.moduller.length - GENEL_MODUL));
  const moduller = e.moduller.slice(ilk, ilk + GENEL_MODUL);
  return (
    <>
      <section className="pb-yuzey pb-genel-devam" aria-labelledby="pb-su">
        <div>
          <p className="pb-ust-not">
            {d.durum === "yeni"
              ? cev("İlk ders")
              : d.durum === "tamam"
                ? cev("Bütün dersleri tamamladın")
                : d.kaldigi
                  ? cev("Kaldığın yer")
                  : cev("Sıradaki ders")}
          </p>
          <h2 id="pb-su">{d.siradaki.title}</h2>
          <p>{d.siradaki.summary}</p>
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={() => props.onDers(d.siradaki)}
          >
            {d.durum === "yeni"
              ? cev("Derse başla")
              : d.durum === "tamam"
                ? cev("Dersi yeniden aç")
                : cev("Derse devam et")}
            <Icon name="forward" size={16} />
          </button>
          <IlerlemeCubugu
            ad={e.ad}
            biten={d.biten.size}
            sayi={e.dersler.length}
          />
        </div>
        <Kapak egitim={e.id} olcu="(max-width: 1100px) 100vw, 50vw" ogretici />
      </section>
      {d.durum !== "tamam" && (
        <SeviyeBul
          key={e.id + e.ad}
          egitim={e}
          onDers={props.onDers}
          onUygulama={props.onCalisma}
        />
      )}
      <div className="pb-genel">
        <section className="pb-yuzey" aria-labelledby="pb-plan">
          <h2 id="pb-plan">{cev("Ders planı")}</h2>
          <ModulListesi
            {...satir}
            moduller={moduller}
            acikMi={(m) => m.kod === d.siradaki.module.code}
            onDers={props.onDers}
          />
          <button
            type="button"
            className="pb-metin-dugme"
            onClick={() => props.onSekme("dersler")}
          >
            {cev("Bütün dersleri göster ({0})", e.dersler.length)}
          </button>
        </section>
        <div className="pb-genel-yan">
          <section className="pb-yuzey" aria-labelledby="pb-araclar">
            <h2 id="pb-araclar">{cev("Tekrar ve araçlar")}</h2>
            <Araclar {...props} />
          </section>
        </div>
      </div>
    </>
  );
}

/** Eğitimin araçları; kısa durumlar profildeki gerçek kayıtlardan gelir. */
function Araclar(props: Alt) {
  const { egitim: e, durum, dizin } = props;
  const kimlikler = new Set(e.dersler.map((l) => l.id));
  const yanlis =
    dizin && durum
      ? durum.history.filter(
          (h) =>
            kimlikler.has(h.lessonId) &&
            !h.lastOk &&
            h.wrongCount > 0 &&
            guncelSoru(h, dizin),
        ).length
      : null;
  const notlu = e.dersler.filter((l) => props.notlu.has(l.id)).length;
  type Arac = [string, IconName, string, (() => void) | undefined];
  const araclar: Arac[] = [
    ...(e.lab
      ? [[cev("Laboratuvar"), "play", e.lab.ad, props.onLab] as Arac]
      : []),
    [
      cev("Karışık alıştırma"),
      "reset",
      cev("Seçtiğin konulardan sorular"),
      () => props.onBolum("pratik"),
    ],
    [
      metinler().soru.baslik,
      "search",
      metinler().soru.hataAlt,
      () => props.onBolum("sorular"),
    ],
    [
      metinler().sinav.baslik,
      "check",
      metinler().sinav.not,
      () => props.onBolum("sinav"),
    ],
    [
      metinler().hatalar.baslik,
      "help",
      metinler().hatalar.not,
      () => props.onBolum("hatalar"),
    ],
    ...(e.id === "cpp"
      ? ([
          [
            metinler().algoritma.baslik,
            "code",
            metinler().algoritma.not,
            () => props.onBolum("algoritmalar"),
          ],
          [
            metinler().sekil.baslik,
            "code",
            metinler().sekil.not,
            () => props.onBolum("sekiller"),
          ],
        ] as [string, IconName, string, () => void][])
      : []),
    // Sayı tabanları ve işaretli sayılar Assembly eğitiminin konusudur.
    ...(e.id === "asm8086"
      ? ([
          [
            metinler().sayi.baslik,
            "code",
            metinler().sayi.not,
            () => props.onBolum("sayilar"),
          ],
          [
            metinler().adres.baslik,
            "code",
            metinler().adres.not,
            () => props.onBolum("adresler"),
          ],
          [
            cev("Elektronik devreler"),
            "lightbulb",
            cev("LED, buton, gösterge ve trafik lambası"),
            () => props.onBolum("elektronik"),
          ],
        ] as [string, IconName, string, () => void][])
      : []),
    ...(e.id === "web"
      ? ([
          [
            cev("Etkileşimli araçlar"),
            "layout",
            cev("Kutu, flexbox, grid, konum, renk, ekran ve öğe ağacı"),
            () => props.onBolum("web-araclari"),
          ],
        ] as [string, IconName, string, () => void][])
      : []),
    [
      cev("Yanlışlarım"),
      "warning",
      yanlis === null
        ? cev("Yanlış yanıtladığın sorular")
        : yanlis
          ? cev("{0} soru tekrar bekliyor", yanlis)
          : cev("Tekrar bekleyen soru yok"),
      () => props.onBolum("yanlislar"),
    ],
    // Bu sekmede notların listesi zaten aşağıdadır.
    [
      cev("Ders notlarım"),
      "note",
      notlu ? cev("{0} derste notun var", notlu) : cev("Henüz ders notun yok"),
      props.sekme === "tekrar" ? undefined : () => props.onSekme("tekrar"),
    ],
    [
      cev("Sözlük"),
      "book",
      cev("Terimler ve anlamları"),
      () => props.onBolum("sozluk"),
    ],
    [
      cev("İlerleme"),
      "layout",
      cev("Modüllere göre durumun"),
      () => props.onBolum("ilerleme"),
    ],
  ];
  return (
    <ul className="pb-araclar">
      {araclar.map(
        ([ad, simge, alt, is]) =>
          is && (
            <li key={ad}>
              <button type="button" onClick={is}>
                <Icon name={simge} />
                <span>
                  <b>{ad}</b>
                  <small>{alt}</small>
                </span>
              </button>
            </li>
          ),
      )}
    </ul>
  );
}

function ButunDersler(props: Alt) {
  const { egitim: e, satir } = props;
  const [toplu, setToplu] = useState<{ acik: boolean; n: number } | null>(null);
  const acikMi = (m: Modul) =>
    toplu ? toplu.acik : m.kod === satir.d.siradaki.module.code;
  const planli = PLANNED.filter((p) => p.course.id === e.id);
  return (
    <>
      {props.arama}
      {!props.listeyiGizle && (
        <>
          <div className="pb-harita-bas">
            <p className="pb-lesson-summary">
              {cev(
                "Önerilen sıra yukarıdan aşağıyadır; istediğin derse doğrudan geçebilirsin.",
              )}
            </p>
            <button
              type="button"
              className="pb-metin-dugme"
              onClick={() =>
                setToplu({ acik: !toplu?.acik, n: (toplu?.n ?? 0) + 1 })
              }
            >
              {toplu?.acik
                ? cev("Bütün modülleri kapat")
                : cev("Bütün modülleri aç")}
            </button>
          </div>
          <div className="pb-seviyeler" key={toplu?.n ?? 0}>
            {SEVIYELER.map((s) => {
              const l = e.moduller.filter((m) => m.seviye === s);
              const p = planli.filter((x) => x.level === s);
              if (!l.length && !p.length) return null;
              return (
                <section
                  key={s}
                  className="pb-yuzey"
                  aria-label={`${e.ad} ${cevAd(s)}`}
                >
                  <h2>
                    {cev("{0} seviye ", cevAd(s))}
                    <small>
                      {cev(
                        "{0} ders",
                        l.reduce((t, m) => t + m.dersler.length, 0),
                      )}
                    </small>
                  </h2>
                  <ModulListesi
                    {...satir}
                    moduller={l}
                    acikMi={acikMi}
                    ozet
                    onDers={props.onDers}
                  />
                  {p.map((x) => (
                    <details key={x.code} className="pb-modul">
                      <summary>
                        <Icon name="next" size={16} />
                        <span className="pb-modul-kod">{x.code}</span>
                        <span className="pb-modul-ad">{x.title}</span>
                        <span className="pb-modul-sayi">
                          {cev("Hazırlanıyor")}
                        </span>
                      </summary>
                      <ul>
                        {x.topics.map((t) => (
                          <li key={t} className="pb-lesson-summary">
                            {t}
                          </li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </section>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

const PROJE_DURUMU = {
  devam: cev("Devam ediyor"),
  tamam: cev("Tamamlandı"),
} as const;

/** Bitirme projeleri. Ön koşullar yalnız yol gösterir; hiçbir proje kilitli değildir. */
function Projeler(props: {
  egitim: Egitim;
  projeler: Record<string, ProjectSummary>;
  kayitli: boolean;
  onProje: (id: string) => void;
}) {
  const { egitim: e } = props;
  if (!e.projeler.length)
    return (
      <p className="pb-bos">{cev("Bu eğitimin henüz bitirme projesi yok.")}</p>
    );
  return (
    <section aria-label={cev("{0} projeleri", e.ad)}>
      <p className="pb-lesson-summary">
        {cev(
          "Öğrendiklerini birleştiren bitirme projeleri. Önerilen dersler yol gösterir; istediğin projeye başlayabilirsin.",
        )}
      </p>
      <ul className="pb-projeler">
        {e.projeler.map((p) => {
          const s = props.projeler[p.id];
          const an = s
            ? new Date(s.updatedAt).toLocaleString(yerel(), {
                dateStyle: "short",
                timeStyle: "short",
              })
            : null;
          return (
            <li key={p.id} className="pb-yuzey" data-proje={p.id}>
              <p className="pb-ust-not">{cevAd(p.level)}</p>
              <h2>{p.title}</h2>
              <p>{p.summary}</p>
              <p className="pb-lesson-summary">
                {cev(
                  "Önerilen bilgi: {0}",
                  p.prerequisites.map((x) => x.title).join(", "),
                )}
              </p>
              <p className="pb-lesson-summary">
                {s ? PROJE_DURUMU[s.status] : cev("Başlanmadı")}
                {an && cev(" · Son çalışma: {0}", an)}
              </p>
              {!props.kayitli && (
                <p className="pb-lesson-summary">
                  {cev("Profilsiz kullanımda proje kaydı tutulmaz.")}
                </p>
              )}
              <button
                type="button"
                className="pb-button"
                aria-label={`${s ? cev("Devam et") : cev("Başla")}: ${p.title}`}
                onClick={() => props.onProje(p.id)}
              >
                {s ? cev("Devam et") : cev("Başla")}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Kişisel tekrar (0.9.4): neyin neden önerildiği açıkça yazılır. */
function Oneriler(props: Alt) {
  const { egitim: e, durum, dizin, satir } = props;
  const m = metinler().tekrar;
  const profil = useProfileState().active?.id ?? "";
  const [kayit] = useState(() => soruKaydiOku(profil, e.id));
  const [simdi] = useState(Date.now);
  if (!durum || !dizin) return null;
  const son = new Map(durum.activity.map((a) => [a.lessonId, a.lastAt]));
  const yanlislar = durum.history.filter(
    (h) => !h.lastOk && guncelSoru(h, dizin),
  );
  const l = tekrarOnerileri(
    e.dersler,
    {
      yanlislar,
      kayit,
      isaretli: (id) => !!satir.ozetler.get(id)?.tekrar,
      sonCalisma: (id) => son.get(id) ?? null,
    },
    simdi,
  );
  const dersler = new Set(e.dersler.map((x) => x.id));
  return (
    <section
      className="pb-yuzey pb-oneriler"
      aria-labelledby="pb-oneriler-baslik"
    >
      <h2 id="pb-oneriler-baslik">{m.baslik}</h2>
      <p className="pb-lesson-summary">{l.length ? m.giris : m.bos}</p>
      {l.length > 0 && (
        <ul>
          {l.map((o) => (
            <li key={o.ders.id}>
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={() => props.onDers(o.ders)}
              >
                {o.ders.title}
              </button>
              <small>
                {[
                  o.isaretli && m.isaretli,
                  o.soru > 0 && m.soru(o.soru),
                  o.gun && m.gun(o.gun),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </small>
            </li>
          ))}
        </ul>
      )}
      <div className="pb-uyg-dugmeler">
        {bekleyenler(kayit, simdi).length > 0 && (
          <button
            type="button"
            className="pb-button"
            onClick={() => props.onBolum("sorular")}
          >
            {m.coz}
          </button>
        )}
        {yanlislar.some((h) => dersler.has(h.lessonId)) && (
          <button
            type="button"
            className="pb-button"
            onClick={() => props.onBolum("yanlislar")}
          >
            {m.yanlislar}
          </button>
        )}
      </div>
    </section>
  );
}

function Tekrar(props: Alt) {
  const { egitim: e, satir } = props;
  const secili = (f: (l: LessonMeta) => boolean) => e.dersler.filter(f);
  const gruplar: [string, LessonMeta[], string][] = [
    [
      cev("Tekrar çalışacağım dersler"),
      secili((l) => !!satir.ozetler.get(l.id)?.tekrar),
      cev(
        "Bir derste “Tekrar çalışacağım” işaretini koyunca ya da bir soruyu yanlış yanıtlayınca ders burada görünür.",
      ),
    ],
    [
      cev("Yer imlerim"),
      secili((l) => !!satir.ozetler.get(l.id)?.yerImi),
      cev(
        "Ders sayfasındaki “Yer imi” düğmesiyle dersleri buraya ekleyebilirsin.",
      ),
    ],
    [
      cev("Ders notlarım"),
      secili((l) => props.notlu.has(l.id)),
      cev(
        "Ders sayfasındaki “Ders notum” bölümüne yazdığın notların dersleri burada görünür.",
      ),
    ],
  ];
  return (
    <div className="pb-tekrar">
      <Oneriler {...props} />
      <section className="pb-yuzey" aria-labelledby="pb-tekrar-araclar">
        <h2 id="pb-tekrar-araclar">{cev("Araçlar")}</h2>
        <Araclar {...props} />
        <button
          type="button"
          className="pb-metin-dugme"
          onClick={() => props.onBolum("karsilastirma")}
        >
          {cev("Aynı konuyu diğer dillerle karşılaştır")}
        </button>
      </section>
      {gruplar.map(([ad, dersler, bos]) => (
        <section key={ad} className="pb-yuzey" aria-label={ad}>
          <h2>{ad}</h2>
          {dersler.length ? (
            <ul className="pb-ders-satirlari">
              {dersler.map((l) => (
                <li key={l.id}>
                  <DersSatiri {...satir} ders={l} onDers={props.onDers} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="pb-lesson-summary">{bos}</p>
          )}
        </section>
      ))}
    </div>
  );
}
