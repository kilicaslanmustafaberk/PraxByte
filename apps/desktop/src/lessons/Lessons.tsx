import {
  lazy,
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { kaydet, useGecmisState } from "../app/gecmis";
import { navigate } from "../app/navigation";
import { exitApp, IN_TAURI } from "../app/platform";
import { type Screen, Shell } from "../app/Shell";
import { flushSettings, getSettings } from "../app/settingsStore";
import { ornekAdi } from "../cpplab/bicim.ts";
import {
  DERS_ORNEKLERI,
  dersKaydirmasiAl,
  dersteAcmaKaydet,
} from "../cpplab/dersBagi.ts";
import { listNotes, type NoteSummary } from "../notes/api";
import type { SessionKey } from "../profile/api";
import { leaveProfile, useProfileState } from "../profile/store";
import { listProjects, type ProjectSummary } from "../projects/api";
import { PROJECTS, projectMeta } from "../projects/catalog";
import { DraftDialog, type LeaveKind } from "../prototype/DraftDialog";
import type { EgitimBolumu } from "../session";
import type { LessonProgress } from "./api";
import { CATALOG, type LessonMeta, PLANNED } from "./catalog";
import { type AramaSecimi, aramaVar, BOS_ARAMA, DersArama } from "./DersArama";
import DersNotu, { type NotKapisi } from "./DersNotu";
import { DersRozetleri } from "./DersRozetleri";
import { type Dizin, dizinYukle } from "./dizin";
import {
  type DersOzeti,
  dersOzetleri,
  type OgrenmeDurumu,
  type SoruGecmisi,
  sonDersler,
} from "./durum";
import { Code, ExerciseCard, formatValue, type YanitKaydi } from "./Exercises";
import { type AdimBilgisi, izBilgisi } from "./izBilgisi.ts";
import { karsilastirmaBaslangici } from "./Karsilastirma";
import { dersKarsilastirmalari } from "./karsilastirmalar";
import { useOgrenme } from "./ogrenme";
import { soruOzeti } from "./soru";
import { sozlukBaslangici } from "./sozlukDurumu";
import { BetikSahnesi, SorguSahnesi, SqlBolumu } from "./tsql/Gorunum";
import type { LessonContent, Trace } from "./types";
import { demoSteps, keyLabel } from "./types";
import { UYGULAMALAR, useKonum } from "./useKonum";
import "./lessons.css";
import "../projects/projects.css";

const PREVIEW_SESSION: SessionKey = { profileId: "onizleme", epoch: 0 };
const NONE: LessonProgress = { completed: false, review: false };

const Ilerleme = lazy(() => import("./Ilerleme"));
const Karsilastirma = lazy(() => import("./Karsilastirma"));
const Pratik = lazy(() => import("./Pratik"));
const Sozluk = lazy(() => import("./Sozluk"));
const Yanlislar = lazy(() => import("./Yanlislar"));

/** Eğitimler ekranının bölümleri (0.8.7). Ders açıkken gösterilmez. */
const BOLUMLER: [EgitimBolumu, string][] = [
  ["dersler", "Dersler"],
  ["pratik", "Pratik"],
  ["yanlislar", "Yanlışlarım"],
  ["ilerleme", "İlerleme"],
  ["sozluk", "Sözlük"],
  ["karsilastirma", "Diller arası"],
];

/** Son çalışılan derslerin dili; kayıt yoksa ilk dil. */
const sonDil = (d: OgrenmeDurumu) =>
  CATALOG.find((l) => l.id === sonDersler(d)[0]?.lessonId)?.course.id ??
  CATALOG[0]?.course.id ??
  "";

function bolumeGit(alan: HTMLElement | null, bolum: string) {
  const e = [...(alan?.querySelectorAll<HTMLElement>("[data-bolum]") ?? [])];
  const hedef = e.find((x) => x.dataset.bolum === bolum);
  requestAnimationFrame(() => hedef?.scrollIntoView({ block: "start" }));
}

/** Eğitimler. Katalog küçüktür; ders içeriği yalnız açılınca, modül parçası olarak yüklenir. */
export default function Lessons(props: {
  onNavigate: (screen: Screen) => void;
  /** Görsel SQL ortamı (0.8.4); verilmezse bağlantı gösterilmez. */
  onOpenSql?: () => void;
  /** Açılışta gösterilecek ders (ör. projeden gelindiyse). */
  lesson?: string;
  preview?: boolean;
  /** Dersten dönülecek proje (0.6C.11). */
  returnTo?: string;
  /** Açılacak bölüm (0.8.7); verilmezse ders listesi. */
  bolum?: EgitimBolumu;
  /** Ders, son kalınan bölümden açılır (0.8.7C). */
  devam?: boolean;
}) {
  const profile = useProfileState();
  const session = profile.session ?? (IN_TAURI ? null : PREVIEW_SESSION);
  const [open, setOpen] = useState<LessonMeta | null>(
    () => CATALOG.find((l) => l.id === props.lesson) ?? null,
  );
  useEffect(() => {
    if (open && profile.active && !props.preview)
      localStorage.setItem("lesson-" + profile.active.id, open.id);
  }, [open, profile.active, props.preview]);
  const [projects, setProjects] = useState<Record<string, ProjectSummary>>({});
  const returnProject = props.returnTo
    ? projectMeta(props.returnTo)
    : undefined;
  const openProject = (projectId: string) =>
    void gec(() =>
      navigate({
        screen: "project",
        projectId,
        editor: getSettings().editor.kind,
      }),
    );
  const [content, setContent] = useState<LessonContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [bolum, setBolum] = useState<EgitimBolumu>(props.bolum ?? "dersler");
  const [dizin, setDizin] = useState<Dizin | null>(null);
  // Arama, ders açılıp geri dönülünce korunur.
  const [arama, setArama] = useGecmisState<AramaSecimi>("arama", BOS_ARAMA);
  const [sozlukDurumu, setSozlukDurumu] = useGecmisState("sozluk", () =>
    sozlukBaslangici(),
  );
  const [karsilastirma, setKarsilastirma] = useGecmisState(
    "karsilastirma",
    () => karsilastirmaBaslangici(),
  );
  /** Ders açma, listeye dönme ve bölüm değiştirme geçmişe buradan işlenir. */
  const gecisYap = (ders: LessonMeta | null, b: EgitimBolumu = bolum) => {
    if (!props.preview)
      kaydet({
        screen: "lessons",
        bolum: b,
        ...(ders ? { lesson: ders.id } : {}),
        ...(props.returnTo ? { returnTo: props.returnTo } : {}),
      });
    setBolum(b);
    setOpen(ders);
  };
  const dersAc = (m: LessonMeta) => gecisYap(m);
  const ogrenme = useOgrenme(session);
  const progress = useMemo(
    () =>
      Object.fromEntries(
        (ogrenme.durum?.progress ?? []).map((p) => [
          p.lessonId,
          { completed: p.completed, review: p.review },
        ]),
      ),
    [ogrenme.durum],
  );
  const kaydirma = useRef<HTMLDivElement>(null);
  const [notlar, setNotlar] = useState<NoteSummary[]>([]);
  const notlariOku = useCallback(() => {
    if (!session) return;
    listNotes(session, false).then(
      (l) => setNotlar(l.notes.filter((n) => n.lessonId)),
      () => setError("Ders notları okunamadı."),
    );
  }, [session]);
  useEffect(notlariOku, [notlariOku]);
  const notlu = useMemo(
    () => new Set(notlar.flatMap((n) => n.lessonId ?? [])),
    [notlar],
  );
  const notKapisi = useRef<NotKapisi | null>(null);
  const [notSorunu, setNotSorunu] = useState<{
    run: () => void;
    leave?: LeaveKind;
  } | null>(null);
  /** Dersten çıkmadan önce yazılmamış not kaydedilir; kaydedilemezse çıkılmaz. */
  const gec = async (run: () => void, leave?: LeaveKind) => {
    if (notKapisi.current?.bekliyor())
      try {
        await notKapisi.current.yaz();
      } catch {
        setNotSorunu({ run, leave });
        return;
      }
    run();
  };
  const ayril = async (kind: LeaveKind) => {
    if (kind === "exit") {
      await flushSettings();
      await exitApp();
    } else await leaveProfile();
  };
  const ozetler = useMemo(
    () =>
      dizin && ogrenme.durum
        ? dersOzetleri(ogrenme.durum, dizin)
        : new Map<string, DersOzeti>(),
    [dizin, ogrenme.durum],
  );
  // Açılıştaki konum saklanır; ders okunurken değişen kayıt bu ekranı etkilemez.
  const [acilis, setAcilis] = useState<{
    ders: string;
    bolum: string | null;
  } | null>(null);
  if (open && ogrenme.durum && acilis?.ders !== open.id)
    setAcilis({
      ders: open.id,
      bolum:
        ogrenme.durum.activity.find((a) => a.lessonId === open.id)?.section ??
        null,
    });
  if (!open && acilis) setAcilis(null);
  const hazir = !!open && content?.id === open.id && acilis?.ders === open.id;
  useKonum({
    kap: kaydirma,
    ders: hazir && !props.preview ? open.id : null,
    onceki: acilis?.bolum ?? null,
    ziyaret: ogrenme.ziyaret,
  });
  const devamEdildi = useRef(false);
  useEffect(() => {
    if (!props.devam || !hazir || devamEdildi.current) return;
    devamEdildi.current = true;
    if (acilis?.bolum) bolumeGit(kaydirma.current, acilis.bolum);
  }, [props.devam, hazir, acilis]);

  // C++ laboratuvarından "Derse dön" ile gelindiyse önceki kaydırma konumu geri yüklenir.
  useEffect(() => {
    if (!open || !content) return;
    const y = dersKaydirmasiAl(open.id);
    if (y !== null)
      requestAnimationFrame(() => {
        if (kaydirma.current) kaydirma.current.scrollTop = y;
      });
  }, [open, content]);
  const cppAc = (ornek: string) => {
    if (!open) return;
    dersteAcmaKaydet({
      ders: open.id,
      ornek,
      kaydirma: kaydirma.current?.scrollTop ?? 0,
    });
    void gec(() =>
      navigate({ screen: "cpplab", editor: getSettings().editor.kind }),
    );
  };

  useEffect(() => {
    setContent(null);
    if (!open) return;
    let live = true;
    open
      .load()
      .then((c) => live && setContent(c))
      .catch(() => live && setError("Ders içeriği yüklenemedi."));
    return () => {
      live = false;
    };
  }, [open]);

  // Ders dışındaki bölümler dizini kullanır; ders listesi onsuz da açılır.
  useEffect(() => {
    dizinYukle().then(setDizin, () => setError("Eğitim dizini yüklenemedi."));
  }, []);

  useEffect(() => {
    if (!session) return;
    listProjects(session)
      .then((list) =>
        setProjects(Object.fromEntries(list.map((p) => [p.projectId, p]))),
      )
      .catch(() => setError("Proje durumları okunamadı."));
  }, [session]);

  return (
    <Shell
      screen="lessons"
      trail={
        open
          ? ["Eğitimler", open.course.title, open.title]
          : bolum === "dersler"
            ? ["Eğitimler"]
            : ["Eğitimler", BOLUMLER.find(([id]) => id === bolum)?.[1] ?? ""]
      }
      unsavedFiles={() => []}
      onLeave={(kind) => void gec(() => void ayril(kind), kind)}
      onGecis={(run) => void gec(run)}
      onBack={() =>
        void gec(() => (open ? gecisYap(null) : props.onNavigate("home")))
      }
      backLabel={open ? "Geri: ders listesi" : "Geri: ana sayfa"}
      // K45: ders açıkken raydaki Eğitimler simgesi ders listesine döndürür.
      onNavigate={(s) =>
        void gec(() => (s === "lessons" ? gecisYap(null) : props.onNavigate(s)))
      }
      status={
        <span>
          {session
            ? "Ders içeriği çevrimdışı. İşaretler bu profilde saklanır."
            : "Profilsiz kullanımda ilerleme işaretleri saklanmaz."}
        </span>
      }
    >
      <div className="pb-lessons" ref={kaydirma}>
        {(error ?? ogrenme.hata) && (
          <p className="pb-notice pb-notice-warn" role="alert">
            {error ?? ogrenme.hata}
          </p>
        )}
        {!open && !props.preview && (
          <nav className="pb-egitim-bolumleri" aria-label="Eğitim bölümleri">
            {BOLUMLER.map(([id, ad]) => (
              <button
                key={id}
                type="button"
                aria-current={bolum === id ? "page" : undefined}
                onClick={() => {
                  gecisYap(null, id);
                  if (kaydirma.current) kaydirma.current.scrollTop = 0;
                }}
              >
                {ad}
              </button>
            ))}
          </nav>
        )}
        {returnProject && (
          <p className="pb-notice pb-return" role="note">
            {`Proje: ${returnProject.title}. Kodun kaydedildi.`}
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={() => openProject(returnProject.id)}
            >
              Projeye dön
            </button>
          </p>
        )}
        {open ? (
          content ? (
            <LessonView
              meta={open}
              lesson={content}
              progress={progress[open.id] ?? NONE}
              canMark={!!session}
              onMark={(c) => ogrenme.isaretle(open.id, c)}
              gecmis={ogrenme.durum?.history ?? null}
              kalinan={acilis?.bolum ?? null}
              onBolum={(b) => bolumeGit(kaydirma.current, b)}
              yerImi={
                session
                  ? !!ogrenme.durum?.activity.find(
                      (a) => a.lessonId === open.id,
                    )?.bookmark
                  : null
              }
              onYerImi={(acik) => ogrenme.yerImi(open.id, acik)}
              not={
                session &&
                !props.preview && (
                  <DersNotu
                    key={open.id}
                    session={session}
                    ders={open}
                    notlar={notlar.filter((n) => n.lessonId === open.id)}
                    kapi={notKapisi}
                    onDegisti={notlariOku}
                    onNotDefteri={() =>
                      void gec(() => props.onNavigate("notes"))
                    }
                  />
                )
              }
              onOpenCpp={session && IN_TAURI ? cppAc : undefined}
              onKarsilastir={
                props.preview
                  ? undefined
                  : (id) =>
                      void gec(() => {
                        setKarsilastirma({ ...karsilastirma, id });
                        gecisYap(null, "karsilastirma");
                        if (kaydirma.current) kaydirma.current.scrollTop = 0;
                      })
              }
              onAttempt={(exerciseId, generator, y) =>
                ogrenme.deneme({
                  lessonId: open.id,
                  exerciseId,
                  generator,
                  ...y,
                })
              }
            />
          ) : (
            <p className="pb-lesson-summary">Ders yükleniyor…</p>
          )
        ) : bolum !== "dersler" ? (
          dizin && ogrenme.durum ? (
            <Suspense
              fallback={<p className="pb-lesson-page">Bölüm yükleniyor…</p>}
            >
              {bolum === "pratik" && (
                <Pratik
                  session={session}
                  dizin={dizin}
                  ogrenme={ogrenme}
                  dil={sonDil(ogrenme.durum)}
                  onDers={dersAc}
                  onYanlislar={() => gecisYap(null, "yanlislar")}
                />
              )}
              {bolum === "ilerleme" && (
                <Ilerleme
                  dizin={dizin}
                  durum={ogrenme.durum}
                  ozetler={ozetler}
                  projeler={projects}
                  dil={sonDil(ogrenme.durum)}
                  onDers={dersAc}
                />
              )}
              {bolum === "sozluk" && (
                <Sozluk
                  dizin={dizin}
                  durum={sozlukDurumu}
                  setDurum={setSozlukDurumu}
                  kap={kaydirma}
                  onDers={dersAc}
                />
              )}
              {bolum === "karsilastirma" && (
                <Karsilastirma
                  durum={karsilastirma}
                  setDurum={setKarsilastirma}
                  onDers={dersAc}
                />
              )}
              {bolum === "yanlislar" && (
                <Yanlislar dizin={dizin} ogrenme={ogrenme} onDers={dersAc} />
              )}
            </Suspense>
          ) : (
            <p className="pb-lesson-page">Bölüm yükleniyor…</p>
          )
        ) : (
          <Catalog
            ozetler={ozetler}
            notlu={notlu}
            onOpen={dersAc}
            projects={projects}
            canTrack={!!session}
            onProject={openProject}
            onOpenSql={props.onOpenSql}
            listeyiGizle={aramaVar(arama)}
            arama={
              dizin && (
                <DersArama
                  dizin={dizin}
                  durum={ogrenme.durum}
                  ozetler={ozetler}
                  notlu={notlu}
                  secim={arama}
                  setSecim={setArama}
                  onDers={dersAc}
                  onTerim={(s) => {
                    setSozlukDurumu(sozlukBaslangici(s));
                    gecisYap(null, "sozluk");
                    if (kaydirma.current) kaydirma.current.scrollTop = 0;
                  }}
                />
              )
            }
          />
        )}
      </div>
      {notSorunu && (
        <DraftDialog
          noun="not"
          file={`Ders notu: ${open?.title ?? ""}`}
          lostFiles={[`Ders notu: ${open?.title ?? ""}`]}
          code={() => notKapisi.current?.metin() ?? ""}
          restore={false}
          leave={notSorunu.leave}
          profile
          onCancel={() => setNotSorunu(null)}
          onRetry={() => {
            const s = notSorunu;
            setNotSorunu(null);
            void gec(s.run, s.leave);
          }}
          onDiscard={(kind) => void ayril(kind)}
        />
      )}
    </Shell>
  );
}

const lessonNumber = (m: LessonMeta) =>
  CATALOG.filter((l) => l.course.id === m.course.id).indexOf(m) + 1;

function Catalog(props: {
  ozetler: Map<string, DersOzeti>;
  notlu: Set<string>;
  onOpen: (l: LessonMeta) => void;
  projects: Record<string, ProjectSummary>;
  canTrack: boolean;
  onProject: (id: string) => void;
  onOpenSql?: () => void;
  arama: ReactNode;
  /** Arama ya da filtre varken yalnız sonuçlar gösterilir. */
  listeyiGizle: boolean;
}) {
  const courses = props.listeyiGizle
    ? []
    : [...new Set(CATALOG.map((l) => l.course.title))];
  return (
    <div className="pb-lesson-page">
      <h1>Eğitimler</h1>
      <p className="pb-lesson-summary">
        Önerilen sıra yukarıdan aşağıyadır; istediğin derse doğrudan
        geçebilirsin.
      </p>
      {props.arama}
      {courses.map((c) => {
        const list = CATALOG.filter((l) => l.course.title === c);
        const planned = PLANNED.filter((p) => p.course.title === c);
        const levels = (["Temel", "Orta", "İleri"] as const).filter(
          (lv) =>
            list.some((l) => l.level === lv) ||
            planned.some((p) => p.level === lv),
        );
        return (
          <section key={c} aria-label={c}>
            <h2>{c}</h2>
            {props.onOpenSql && list[0]?.course.id === "tsql" && (
              <p>
                <button
                  type="button"
                  className="pb-button"
                  onClick={props.onOpenSql}
                >
                  Görsel SQL ortamını aç
                </button>
              </p>
            )}
            {levels.map((lv) => {
              const mods = [
                ...new Set(
                  list
                    .filter((l) => l.level === lv)
                    .map((l) => `${l.module.code} · ${l.module.title}`),
                ),
              ];
              return (
                <section key={lv} aria-label={`${c} ${lv}`}>
                  <h3 className="pb-lesson-level">{`${lv} seviye`}</h3>
                  {mods.map((m) => (
                    <details key={m} className="pb-lesson-module" open>
                      <summary>{m}</summary>
                      <ul className="pb-lesson-list">
                        {list
                          .filter(
                            (l) => `${l.module.code} · ${l.module.title}` === m,
                          )
                          .map((l) => (
                            <li key={l.id}>
                              <button
                                type="button"
                                className="pb-lesson-card"
                                onClick={() => props.onOpen(l)}
                              >
                                <span className="pb-lesson-num">{`Ders ${lessonNumber(l)}`}</span>
                                <strong>{l.title}</strong>
                                <span className="pb-lesson-summary">
                                  {l.summary}
                                </span>
                                <DersRozetleri
                                  o={props.ozetler.get(l.id)}
                                  not={props.notlu.has(l.id)}
                                />
                              </button>
                            </li>
                          ))}
                        <PlannedTopics
                          topics={
                            planned.find(
                              (p) =>
                                p.level === lv &&
                                `${p.code} · ${p.title}` === m,
                            )?.topics ?? []
                          }
                        />
                      </ul>
                    </details>
                  ))}
                  {planned
                    .filter(
                      (p) =>
                        p.level === lv &&
                        !mods.includes(`${p.code} · ${p.title}`),
                    )
                    .map((p) => (
                      <details
                        key={p.code}
                        className="pb-lesson-module pb-lesson-planned"
                      >
                        <summary>{`${p.code} · ${p.title} · Hazırlanıyor`}</summary>
                        <ul className="pb-lesson-list">
                          <PlannedTopics topics={p.topics} />
                        </ul>
                      </details>
                    ))}
                </section>
              );
            })}
            <ProjectList
              courseTitle={c}
              projects={props.projects}
              canTrack={props.canTrack}
              onProject={props.onProject}
            />
          </section>
        );
      })}
    </div>
  );
}

/** Müfredatta olan ama içeriği henüz hazırlanmayan konular: açılmaz, açıkça ayrılır. */
function PlannedTopics({ topics }: { topics: string[] }) {
  return topics.map((t) => (
    <li key={t}>
      <div
        className="pb-lesson-card pb-lesson-card-planned"
        aria-disabled="true"
      >
        <span className="pb-lesson-num">Hazırlanıyor</span>
        <strong>{t}</strong>
        <span className="pb-lesson-summary">
          Bu konunun dersi henüz hazır değil; müfredattaki yeri gösteriliyor.
        </span>
      </div>
    </li>
  ));
}

const PROJECT_STATUS = {
  devam: "Devam ediyor",
  tamam: "Tamamlandı",
} as const;

/** Bitirme projeleri. Ön koşullar yalnız yol gösterir; hiçbir proje kilitli değildir. */
function ProjectList(props: {
  courseTitle: string;
  projects: Record<string, ProjectSummary>;
  canTrack: boolean;
  onProject: (id: string) => void;
}) {
  const list = PROJECTS.filter((p) => p.course.title === props.courseTitle);
  if (!list.length) return null;
  return (
    <section aria-label={`${props.courseTitle} projeleri`}>
      <h3 className="pb-lesson-level">Projeler</h3>
      <p className="pb-lesson-summary">
        Öğrendiklerini birleştiren bitirme projeleri. Önerilen dersler yol
        gösterir; istediğin projeye başlayabilirsin.
      </p>
      <ul className="pb-lesson-list">
        {list.map((p) => {
          const s = props.projects[p.id];
          const when = s
            ? new Date(s.updatedAt).toLocaleString("tr-TR", {
                dateStyle: "short",
                timeStyle: "short",
              })
            : null;
          return (
            <li key={p.id}>
              <div className="pb-lesson-card">
                <span className="pb-lesson-num">{`Proje · ${p.level}`}</span>
                <strong>{p.title}</strong>
                <span className="pb-lesson-summary">{p.summary}</span>
                <span className="pb-project-card-meta">
                  <span>
                    {`Önerilen bilgi: ${p.prerequisites.map((x) => x.title).join(", ")}`}
                  </span>
                </span>
                <span className="pb-project-card-actions">
                  <span
                    className={
                      s?.status === "tamam"
                        ? "pb-badge pb-badge-done"
                        : "pb-badge"
                    }
                  >
                    {s ? PROJECT_STATUS[s.status] : "Başlanmadı"}
                  </span>
                  {when && (
                    <span className="pb-project-card-meta">{`Son çalışma: ${when}`}</span>
                  )}
                  <button
                    type="button"
                    className="pb-button pb-button-primary"
                    aria-label={`${s ? "Devam et" : "Başla"}: ${p.title}`}
                    onClick={() => props.onProject(p.id)}
                  >
                    {s ? "Devam et" : "Başla"}
                  </button>
                </span>
                {!props.canTrack && (
                  <span className="pb-project-card-meta">
                    Profilsiz kullanımda proje kaydı tutulmaz.
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SectionView({
  s,
  level = 2,
}: {
  s: LessonContent["intro"][number];
  level?: 2 | 3;
}) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <section
      className="pb-lesson-section"
      data-bolum={level === 2 ? s.heading : undefined}
    >
      <H>{s.heading}</H>
      {s.paragraphs.map((t) => (
        <p key={t}>{t}</p>
      ))}
      {s.code && <Code lines={s.code} />}
      {s.input && (
        <div className="pb-io-block">
          <span>Klavyeden girilenler</span>
          <pre className="pb-io">{s.input.join("\n")}</pre>
        </div>
      )}
      {s.output && (
        <div className="pb-io-block">
          <span>Ekran çıktısı</span>
          <pre className="pb-io">{s.output.join("\n")}</pre>
        </div>
      )}
      {s.compileError && (
        <p className="pb-demo-note">
          Bu kod bilerek hatalıdır; derleyici bu programı derlemez.
        </p>
      )}
      {s.table && (
        <table className="pb-lesson-table">
          <thead>
            <tr>
              {s.table.head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {s.table.rows.map((row) => (
              <tr key={row.join("|")}>
                {row.map((c, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: sütun sırası sabit
                  <td key={i}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {s.sql && <SqlBolumu sql={s.sql} />}
    </section>
  );
}

/** Her alıştırmanın en son yanlış kalan ve içeriği değişmemiş örneği. */
function bekleyenSorular(l: LessonContent, gecmis: SoruGecmisi[]) {
  return l.exercises.flatMap((g) => {
    const h = gecmis.find(
      (x) =>
        x.lessonId === l.id &&
        x.exerciseId === g.id &&
        x.generator === g.version &&
        !x.lastOk &&
        (!x.digest || soruOzeti(g.make(x.seed)) === x.digest),
    );
    return h ? [h] : [];
  });
}

function LessonView(props: {
  meta: LessonMeta;
  lesson: LessonContent;
  progress: LessonProgress;
  canMark: boolean;
  onMark: (c: Partial<LessonProgress>) => void;
  /** Profildeki soru geçmişi; okunana kadar null. */
  gecmis: SoruGecmisi[] | null;
  onAttempt: (exerciseId: string, generator: number, y: YanitKaydi) => void;
  /** Son ziyarette kalınan bölüm. */
  kalinan: string | null;
  onBolum: (bolum: string) => void;
  /** Profilsiz kullanımda null: yer imi saklanamaz. */
  yerImi: boolean | null;
  onYerImi: (acik: boolean) => void;
  /** Derse bağlı kişisel not (0.8.10A). */
  not: ReactNode;
  /** C++ laboratuvarında hazır örneği açar (profil açıkken). */
  onOpenCpp?: (ornek: string) => void;
  /** Dersin konusunu diğer dillerle karşılaştırır. */
  onKarsilastir?: (id: string) => void;
}) {
  const { lesson: l, meta: m, progress: p } = props;
  const cppOrnekleri = DERS_ORNEKLERI[m.id] ?? [];
  // C++ derslerinde sıra: anlatım, izleme, teknik ayrıntı, gerçek kullanım, uygulama, hatalar.
  const cpp = m.course.id === "cpp";
  const tsql = m.course.id === "tsql";
  const hatalar = l.mistakes.length > 0 && (
    <details className="pb-lesson-details">
      <summary>Sık yapılan hatalar</summary>
      {l.mistakes.map((x) => (
        <section key={x.mistake} className="pb-lesson-mistake">
          <h3>{x.mistake}</h3>
          <p>{`Neden olur? ${x.why}`}</p>
          <p>{`Nasıl düzeltilir? ${x.fix}`}</p>
        </section>
      ))}
    </details>
  );
  const ayrintilar = l.details.length > 0 && (
    <details className="pb-lesson-details">
      <summary>Ayrıntılar</summary>
      {l.details.map((s) => (
        <SectionView key={s.heading} s={s} level={3} />
      ))}
    </details>
  );
  const bolumler = [...l.intro.map((s) => s.heading), UYGULAMALAR];
  const kalinan = bolumler.indexOf(props.kalinan ?? "") > 0;
  // Kartlar açılıştaki geçmişe göre kurulur; soru çözülürken yeniden kurulmaz.
  const [ilkGecmis, setIlkGecmis] = useState(props.gecmis);
  if (!ilkGecmis && props.gecmis) setIlkGecmis(props.gecmis);
  const pending = useMemo(
    () => bekleyenSorular(l, ilkGecmis ?? []),
    [l, ilkGecmis],
  );
  return (
    <article className="pb-lesson-page" aria-labelledby="pb-lesson-title">
      <p className="pb-lesson-num">{`${m.course.title} · ${m.module.code} ${m.module.title} · Ders ${lessonNumber(m)}`}</p>
      <h1 id="pb-lesson-title">{m.title}</h1>
      {props.yerImi !== null && (
        <button
          type="button"
          className="pb-button pb-yerimi"
          aria-pressed={props.yerImi}
          onClick={() => props.onYerImi(!props.yerImi)}
        >
          Yer imi
        </button>
      )}
      {kalinan && props.kalinan && (
        <p className="pb-kalinan">
          <span>{`Son kaldığın bölüm: ${props.kalinan}`}</span>
          <button
            type="button"
            className="pb-button"
            onClick={() => props.kalinan && props.onBolum(props.kalinan)}
          >
            Bölüme git
          </button>
        </p>
      )}
      {props.not}
      <section className="pb-lesson-why" aria-label="Neden ve nerede">
        <p>{`Neden öğreniyoruz? ${l.why}`}</p>
        <p>{`Nerede kullanılır? ${l.use}`}</p>
      </section>
      {l.intro.map((s) => (
        <SectionView key={s.heading} s={s} />
      ))}
      {l.demo && <Demo lesson={l} />}
      {l.trace && <TraceView trace={l.trace} />}
      {l.sahne && <SorguSahnesi sorgu={l.sahne} />}
      {l.betik && <BetikSahnesi betik={l.betik} />}
      {l.terms.length > 0 && (
        <details className="pb-lesson-details">
          <summary>Terimler</summary>
          <dl className="pb-lesson-terms">
            {l.terms.map((t) => (
              <div key={t.tr}>
                <dt>{`${t.tr} (${t.en})`}</dt>
                <dd>{t.meaning}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      {cpp || tsql ? ayrintilar : hatalar}
      {l.realWorld.length > 0 && (
        <details className="pb-lesson-details">
          <summary>Gerçek hayatta</summary>
          {l.realWorld.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </details>
      )}
      {!cpp && !tsql && ayrintilar}
      {cppOrnekleri.length > 0 && (
        <section className="pb-demo pb-cpp-bag" aria-labelledby="pb-cpp-bag">
          <h2 id="pb-cpp-bag">C++ laboratuvarında incele</h2>
          <p className="pb-demo-note">
            Bu konuyu işleyen hazır örneği gerçek derleyiciyle derleyip
            çalıştırabilirsin. Örnek salt okunur açılır; değiştirmek için
            laboratuvarda “Kopyala ve düzenle” ile kendi dosyana al. Derse
            dönünce kaldığın yer korunur.
          </p>
          {props.onOpenCpp ? (
            <div className="pb-cpp-bag-liste">
              {cppOrnekleri.map((o) => (
                <button
                  key={o}
                  type="button"
                  className="pb-button"
                  data-cpp-ornek={o}
                  onClick={() => props.onOpenCpp?.(o)}
                >
                  {`Laboratuvarda aç: ${ornekAdi(o)}`}
                </button>
              ))}
            </div>
          ) : (
            <p className="pb-demo-note">
              Laboratuvar için bir profille giriş yapmalısın.
            </p>
          )}
        </section>
      )}
      <h2 data-bolum={UYGULAMALAR}>{UYGULAMALAR}</h2>
      {m.course.id === "cpp" && (
        <p className="pb-demo-note">
          Bu derslerin uygulamalarında kod çalıştırılmaz. Çıktı ve değer
          soruları yazarın hazırladığı ve derleyiciyle sınanmış cevaplarla,
          eksik kod soruları bilinen doğru yazımlarla karşılaştırılır. C++
          laboratuvarında şimdilik yalnız hazır örnekler çalışır; kendi yazdığın
          programların çalıştırılması güvenlik doğrulamasından sonra açılacak.
        </p>
      )}
      {tsql && (
        <p className="pb-demo-note">
          Bu derslerde sorgu çalıştırılmaz. Tablolar ve sonuçlar ders için
          hazırlandı, kurallar Microsoft belgeleriyle karşılaştırıldı; gerçek
          SQL Server’da henüz denenmedi. Kendi sorgunu çalıştıracağın
          laboratuvar daha sonra eklenecek.
        </p>
      )}
      {pending.length > 0 && (
        <p className="pb-ex-review" role="note">
          {`Tekrar bekleyen örnek: ${pending.length}. Yanlış yanıtladığın örnekler aşağıda yeniden açıldı.`}
        </p>
      )}
      {!ilkGecmis ? (
        <p className="pb-lesson-summary">Uygulamalar hazırlanıyor…</p>
      ) : (
        l.exercises.map((g) => {
          const saved = pending.find((r) => r.exerciseId === g.id);
          return (
            <ExerciseCard
              key={g.id}
              gen={g}
              initialSeed={saved?.seed ?? 0}
              fromReview={!!saved}
              onAttempt={(y) => props.onAttempt(g.id, g.version, y)}
            />
          );
        })
      )}
      {(cpp || tsql) && hatalar}
      {l.labLater && l.labLater.length > 0 && (
        <details className="pb-lesson-details">
          <summary>Laboratuvar için bekleyen uygulamalar</summary>
          <p className="pb-lesson-summary">
            Bunlar gerçek derleyici ve çalıştırma ortamı gerektirir. C++
            laboratuvarı eklendiğinde burada açılacak; şimdilik kâğıt üzerinde
            planlayabilirsin.
          </p>
          <ul>
            {l.labLater.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </details>
      )}
      {props.onKarsilastir && dersKarsilastirmalari(m.id).length > 0 && (
        <section aria-labelledby="pb-diger-diller">
          <h2 id="pb-diger-diller">Diğer dillerde nasıl?</h2>
          <div className="pb-actions">
            {dersKarsilastirmalari(m.id).map((k) => (
              <button
                key={k.id}
                type="button"
                className="pb-button"
                onClick={() => props.onKarsilastir?.(k.id)}
              >
                {k.baslik}
              </button>
            ))}
          </div>
        </section>
      )}
      <section className="pb-lesson-marks" aria-label="Ders işaretleri">
        <button
          type="button"
          className="pb-button"
          aria-pressed={p.completed}
          disabled={!props.canMark}
          onClick={() => props.onMark({ completed: !p.completed })}
        >
          {p.completed ? "✓ Tamamladım" : "Tamamladım"}
        </button>
        <button
          type="button"
          className="pb-button"
          aria-pressed={p.review}
          disabled={!props.canMark}
          onClick={() => props.onMark({ review: !p.review })}
        >
          {p.review ? "✓ Tekrar çalışacağım" : "Tekrar çalışacağım"}
        </button>
      </section>
      <details className="pb-lesson-sources">
        <summary>Kaynaklar</summary>
        <ul>
          {l.sources.map((s) => (
            <li key={s.where}>
              <strong>{s.title}</strong>. {s.where}
              <br />
              <span className="pb-lesson-url">{s.url}</span>
            </li>
          ))}
        </ul>
        <p className="pb-lesson-summary">
          Açıklamalar bu belgelere dayanarak özgün Türkçe yazıldı. Bağlantılar
          çevrimdışı kullanımda açılmaz; yalnız bilgi içindir.
        </p>
      </details>
    </article>
  );
}

import { labSource } from "./labSource";

const LessonLab = lazy(() => import("./LessonLab"));
function Demo({ lesson }: { lesson: LessonContent }) {
  const [trying, openLab] = useState(false);
  const { session } = useProfileState();
  const source = labSource(lesson);
  const d = lesson.demo;
  const [i, setI] = useState(0);
  if (!d) return null;
  const { steps } = demoSteps(d);
  const step = steps[i];
  if (!step) return null;
  const before = steps[Math.max(0, i - 1)]?.values ?? step.values;
  return (
    <section className="pb-demo" aria-labelledby="pb-demo-title">
      <h2 id="pb-demo-title">Adım gösterimi</h2>
      {source && session && (
        <button
          type="button"
          className="pb-button pb-button-primary"
          onClick={() => openLab(true)}
        >
          Laboratuvarda dene
        </button>
      )}
      {trying && source && session && (
        <Suspense fallback={<p>Laboratuvar açılıyor…</p>}>
          <LessonLab
            source={source}
            session={session}
            title={CATALOG.find((m) => m.id === lesson.id)?.title ?? lesson.id}
            close={() => openLab(false)}
          />
        </Suspense>
      )}
      <p className="pb-demo-note">
        Hazır örnek: kod ve değerler ders için önceden belirlendi. Bu ekran kod
        çalıştırmaz; satırları senin yerine izler.
      </p>
      <p className="pb-demo-note">{d.assumption}</p>
      <div className="pb-demo-grid">
        <Code lines={d.code} active={step.line} />
        <table className="pb-demo-regs">
          <caption>{`Adım ${i} / ${steps.length - 1}`}</caption>
          <thead>
            <tr>
              <th scope="col">Ad</th>
              <th scope="col">Önce</th>
              <th scope="col">Sonra</th>
            </tr>
          </thead>
          <tbody>
            {d.show.map((k, n) => {
              const a = before[n] ?? null;
              const b = step.values[n] ?? null;
              const changed = i > 0 && a !== b;
              return (
                <tr key={k} data-changed={changed || undefined}>
                  <th scope="row">{keyLabel(k)}</th>
                  <td>{i === 0 ? "–" : formatValue(k, a, d.format)}</td>
                  <td>{`${formatValue(k, b, d.format)}${changed ? " · değişti" : ""}`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p role="status" className="pb-demo-text">
        {d.notes[i] ?? ""}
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
          disabled={i === steps.length - 1}
          onClick={() => setI(i + 1)}
        >
          Sonraki adım
        </button>
        <button
          type="button"
          className="pb-button"
          disabled={i === 0}
          onClick={() => setI(0)}
        >
          Baştan
        </button>
      </div>
    </section>
  );
}

/** C++ satır izleme: hazır değerler adım adım gösterilir; kod çalıştırılmaz. */
/** Kaçıncı turda olunduğu ve koşulun neden doğru ya da yanlış olduğu. */
function IzBilgisi({ b, satir }: { b: AdimBilgisi; satir: number }) {
  const cok = b.turlar.length > 1;
  return (
    <dl className="pb-iz-bilgi">
      <div>
        <dt>Çalışan satır</dt>
        <dd>{satir + 1}</dd>
      </div>
      {b.turlar.map((t, n) => (
        <div key={t.satir}>
          <dt>
            {!cok
              ? "Döngü turu"
              : n === 0
                ? "Dış döngü turu"
                : n === b.turlar.length - 1
                  ? "İç döngü turu"
                  : "Ara döngü turu"}
          </dt>
          <dd>{t.tur}</dd>
        </div>
      ))}
      {b.kosul && (
        <div data-sonuc={b.kosul.sonuc}>
          <dt>Koşul</dt>
          <dd>
            <code>{b.kosul.kosul}</code>
            {b.kosul.degerli && (
              <>
                {" → "}
                <code>{b.kosul.degerli}</code>
              </>
            )}
            {" → "}
            <strong>{b.kosul.sonuc ? "doğru" : "yanlış"}</strong>
          </dd>
        </div>
      )}
    </dl>
  );
}

function TraceView({ trace }: { trace: Trace }) {
  const [i, setI] = useState(0);
  const bilgi = useMemo(() => izBilgisi(trace), [trace]);
  const step = trace.steps[i];
  if (!step) return null;
  const prev = trace.steps[Math.max(0, i - 1)] ?? step;
  const b = bilgi[i];
  return (
    <section className="pb-demo" aria-labelledby="pb-trace-title">
      <h2 id="pb-trace-title">Adım adım izleme</h2>
      <p className="pb-demo-note">
        Hazır örnek: değerler ders için önceden hazırlandı ve derleyiciyle
        sınandı. Bu ekran kod çalıştırmaz; satırları senin yerine izler.
      </p>
      {trace.assumption && <p className="pb-demo-note">{trace.assumption}</p>}
      <div className="pb-demo-grid">
        <Code lines={trace.code} active={step.line} />
        <div>
          {b && step.line !== null && <IzBilgisi b={b} satir={step.line} />}
          {trace.vars.length > 0 && (
            <table className="pb-demo-regs">
              <caption>{`Adım ${i} / ${trace.steps.length - 1}`}</caption>
              <thead>
                <tr>
                  <th scope="col">Değişken</th>
                  <th scope="col">Önce</th>
                  <th scope="col">Sonra</th>
                </tr>
              </thead>
              <tbody>
                {trace.vars.map((k) => {
                  const a = i === 0 ? undefined : prev.vars[k];
                  const b = step.vars[k];
                  const changed = i > 0 && a !== b;
                  return (
                    <tr key={k} data-changed={changed || undefined}>
                      <th scope="row">{k}</th>
                      <td>{i === 0 ? "–" : (a ?? "henüz yok")}</td>
                      <td>{`${b ?? "henüz yok"}${changed ? " · değişti" : ""}`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {trace.vars.length === 0 && (
            <p className="pb-demo-note">{`Adım ${i} / ${trace.steps.length - 1}`}</p>
          )}
          {trace.input && (
            <div className="pb-io-block">
              <span>Klavyeden girilenler</span>
              <pre className="pb-io">{trace.input.join("\n")}</pre>
            </div>
          )}
          <div className="pb-io-block">
            <span>Ekran çıktısı (bu adıma kadar)</span>
            <pre className="pb-io">
              {step.out.length ? step.out.join("\n") : " "}
            </pre>
          </div>
        </div>
      </div>
      <p role="status" className="pb-demo-text">
        {step.note}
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
          disabled={i === trace.steps.length - 1}
          onClick={() => setI(i + 1)}
        >
          Sonraki adım
        </button>
        <button
          type="button"
          className="pb-button"
          disabled={i === 0}
          onClick={() => setI(0)}
        >
          Baştan
        </button>
      </div>
    </section>
  );
}
