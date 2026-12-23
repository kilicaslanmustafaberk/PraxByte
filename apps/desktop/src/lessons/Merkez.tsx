import {
  type KeyboardEvent,
  lazy,
  type ReactNode,
  Suspense,
  useMemo,
  useState,
} from "react";
import type { ProjectSummary } from "../projects/api";
import type { EgitimBolumu, MerkezSekmesi } from "../session";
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
import type { Egitim, Modul } from "./egitimler";
import { SEVIYELER } from "./harita";
import { Kapak } from "./Kapak";

const Harita = lazy(() => import("./OgrenmeHaritasi"));

const SEKMELER: [MerkezSekmesi, string][] = [
  ["genel", "Genel bakış"],
  ["dersler", "Bütün dersler"],
  ["harita", "Öğrenme haritası"],
  ["projeler", "Bitirme projeleri"],
  ["tekrar", "Tekrar ve notlar"],
];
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
}

/** Bir eğitimin kendi merkezi (0.9.0): ders planı, bütün dersler, harita, projeler ve tekrar. */
export function Merkez(props: MerkezProps) {
  const { egitim: e, sekme } = props;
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
    props.onSekme(yeni[0]);
    document.getElementById(`pb-sekme-${yeni[0]}`)?.focus();
  };
  return (
    <div className="pb-egitim" data-egitim={e.id}>
      <div className="pb-egitim-bas">
        <h1>{e.ad}</h1>
        <p>{e.tanim}</p>
      </div>
      <div
        className="pb-sekmeler"
        role="tablist"
        aria-label={`${e.ad} merkezi`}
      >
        {SEKMELER.map(([id, ad], i) => (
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
            {ad}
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
                Harita hazırlanıyor…
              </p>
            }
          >
            <Harita
              key={e.id}
              egitim={e}
              {...satir}
              onDers={props.onDers}
              onListe={() => props.onSekme("dersler")}
            />
          </Suspense>
        )}
        {sekme === "projeler" && (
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
              ? "İlk ders"
              : d.durum === "tamam"
                ? "Bütün dersleri tamamladın"
                : d.kaldigi
                  ? "Kaldığın yer"
                  : "Sıradaki ders"}
          </p>
          <h2 id="pb-su">{d.siradaki.title}</h2>
          <p>{d.siradaki.summary}</p>
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={() => props.onDers(d.siradaki)}
          >
            {d.durum === "yeni"
              ? "Derse başla"
              : d.durum === "tamam"
                ? "Dersi yeniden aç"
                : "Derse devam et"}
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
      <div className="pb-genel">
        <section className="pb-yuzey" aria-labelledby="pb-plan">
          <h2 id="pb-plan">Ders planı</h2>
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
            {`Bütün dersleri göster (${e.dersler.length})`}
          </button>
        </section>
        <div className="pb-genel-yan">
          <section className="pb-yuzey" aria-labelledby="pb-araclar">
            <h2 id="pb-araclar">Tekrar ve araçlar</h2>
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
  const araclar: [string, IconName, string, (() => void) | undefined][] = [
    ["Laboratuvar", "play", e.lab.ad, props.onLab],
    [
      "Karışık alıştırma",
      "reset",
      "Seçtiğin konulardan sorular",
      () => props.onBolum("pratik"),
    ],
    [
      "Yanlışlarım",
      "warning",
      yanlis === null
        ? "Yanlış yanıtladığın sorular"
        : yanlis
          ? `${yanlis} soru tekrar bekliyor`
          : "Tekrar bekleyen soru yok",
      () => props.onBolum("yanlislar"),
    ],
    // Bu sekmede notların listesi zaten aşağıdadır.
    [
      "Ders notlarım",
      "note",
      notlu ? `${notlu} derste notun var` : "Henüz ders notun yok",
      props.sekme === "tekrar" ? undefined : () => props.onSekme("tekrar"),
    ],
    ["Sözlük", "book", "Terimler ve anlamları", () => props.onBolum("sozluk")],
    [
      "İlerleme",
      "layout",
      "Modüllere göre durumun",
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
              Önerilen sıra yukarıdan aşağıyadır; istediğin derse doğrudan
              geçebilirsin.
            </p>
            <button
              type="button"
              className="pb-metin-dugme"
              onClick={() =>
                setToplu({ acik: !toplu?.acik, n: (toplu?.n ?? 0) + 1 })
              }
            >
              {toplu?.acik ? "Bütün modülleri kapat" : "Bütün modülleri aç"}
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
                  aria-label={`${e.ad} ${s}`}
                >
                  <h2>
                    {`${s} seviye `}
                    <small>
                      {`${l.reduce((t, m) => t + m.dersler.length, 0)} ders`}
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
                        <span className="pb-modul-sayi">Hazırlanıyor</span>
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
  devam: "Devam ediyor",
  tamam: "Tamamlandı",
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
    return <p className="pb-bos">Bu eğitimin henüz bitirme projesi yok.</p>;
  return (
    <section aria-label={`${e.ad} projeleri`}>
      <p className="pb-lesson-summary">
        Öğrendiklerini birleştiren bitirme projeleri. Önerilen dersler yol
        gösterir; istediğin projeye başlayabilirsin.
      </p>
      <ul className="pb-projeler">
        {e.projeler.map((p) => {
          const s = props.projeler[p.id];
          const an = s
            ? new Date(s.updatedAt).toLocaleString("tr-TR", {
                dateStyle: "short",
                timeStyle: "short",
              })
            : null;
          return (
            <li key={p.id} className="pb-yuzey" data-proje={p.id}>
              <p className="pb-ust-not">{p.level}</p>
              <h2>{p.title}</h2>
              <p>{p.summary}</p>
              <p className="pb-lesson-summary">
                {`Önerilen bilgi: ${p.prerequisites.map((x) => x.title).join(", ")}`}
              </p>
              <p className="pb-lesson-summary">
                {s ? PROJE_DURUMU[s.status] : "Başlanmadı"}
                {an && ` · Son çalışma: ${an}`}
              </p>
              {!props.kayitli && (
                <p className="pb-lesson-summary">
                  Profilsiz kullanımda proje kaydı tutulmaz.
                </p>
              )}
              <button
                type="button"
                className="pb-button"
                aria-label={`${s ? "Devam et" : "Başla"}: ${p.title}`}
                onClick={() => props.onProje(p.id)}
              >
                {s ? "Devam et" : "Başla"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Tekrar(props: Alt) {
  const { egitim: e, satir } = props;
  const secili = (f: (l: LessonMeta) => boolean) => e.dersler.filter(f);
  const gruplar: [string, LessonMeta[], string][] = [
    [
      "Tekrar çalışacağım dersler",
      secili((l) => !!satir.ozetler.get(l.id)?.tekrar),
      "Bir derste “Tekrar çalışacağım” işaretini koyunca ya da bir soruyu yanlış yanıtlayınca ders burada görünür.",
    ],
    [
      "Yer imlerim",
      secili((l) => !!satir.ozetler.get(l.id)?.yerImi),
      "Ders sayfasındaki “Yer imi” düğmesiyle dersleri buraya ekleyebilirsin.",
    ],
    [
      "Ders notlarım",
      secili((l) => props.notlu.has(l.id)),
      "Ders sayfasındaki “Ders notum” bölümüne yazdığın notların dersleri burada görünür.",
    ],
  ];
  return (
    <div className="pb-tekrar">
      <section className="pb-yuzey" aria-labelledby="pb-tekrar-araclar">
        <h2 id="pb-tekrar-araclar">Araçlar</h2>
        <Araclar {...props} />
        <button
          type="button"
          className="pb-metin-dugme"
          onClick={() => props.onBolum("karsilastirma")}
        >
          Aynı konuyu diğer dillerle karşılaştır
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
