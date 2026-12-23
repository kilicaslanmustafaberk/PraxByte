import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { kaydet, merkezSekmesi, useGecmisState } from "../app/gecmis";
import { navigate } from "../app/navigation";
import { exitApp, IN_TAURI } from "../app/platform";
import { type Screen, Shell } from "../app/Shell";
import { flushSettings, getSettings } from "../app/settingsStore";
import { dersKaydirmasiAl, dersteAcmaKaydet } from "../cpplab/dersBagi.ts";
import { listNotes, type NoteSummary } from "../notes/api";
import type { SessionKey } from "../profile/api";
import { leaveProfile, useProfileState } from "../profile/store";
import { listProjects, type ProjectSummary } from "../projects/api";
import { projectMeta } from "../projects/catalog";
import { DraftDialog, type LeaveKind } from "../prototype/DraftDialog";
import type { EgitimBolumu, MerkezSekmesi } from "../session";
import type { LessonProgress } from "./api";
import { CATALOG, type LessonMeta } from "./catalog";
import { type AramaSecimi, aramaVar, BOS_ARAMA, DersArama } from "./DersArama";
import { DersDenetimleri, DersEkrani, useDersKabugu } from "./DersEkrani";
import DersNotu, { type NotKapisi } from "./DersNotu";
import { dersinUstu } from "./dersDuzeni";
import { type Dizin, dizinYukle } from "./dizin";
import {
  type DersOzeti,
  dersOzetleri,
  type OgrenmeDurumu,
  sonDersler,
} from "./durum";
import { EgitimAna } from "./EgitimAna";
import { egitimDurumu } from "./egitimDurumu";
import { type Egitim, egitimBul } from "./egitimler";
import { ETKILESIMLI } from "./etkilesim/dersler";
import { karsilastirmaBaslangici } from "./Karsilastirma";
import { Merkez } from "./Merkez";
import { useOgrenme } from "./ogrenme";
import { dersOrnekleri } from "./ornekler";
import { sozlukBaslangici } from "./sozlukDurumu";
import type { LessonContent } from "./types";
import { useKonum } from "./useKonum";
import "./dersler.css";

const PREVIEW_SESSION: SessionKey = { profileId: "onizleme", epoch: 0 };
const NONE: LessonProgress = { completed: false, review: false };

const Ilerleme = lazy(() => import("./Ilerleme"));
const Karsilastirma = lazy(() => import("./Karsilastirma"));
const Pratik = lazy(() => import("./Pratik"));
const Sozluk = lazy(() => import("./Sozluk"));
const Yanlislar = lazy(() => import("./Yanlislar"));

/** Eğitimler ana sayfasının bölümleri; bütün eğitimleri birlikte kapsar. Ders açıkken gösterilmez. */
const BOLUMLER: [EgitimBolumu, string][] = [
  ["dersler", "Eğitimler"],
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
  /** C++ laboratuvarı; verilmezse bağlantı gösterilmez. */
  onOpenCppLab?: () => void;
  /** Açılışta gösterilecek ders (ör. projeden gelindiyse). */
  lesson?: string;
  preview?: boolean;
  /** Dersten dönülecek proje (0.6C.11). */
  returnTo?: string;
  /** Açılacak bölüm (0.8.7); verilmezse ders listesi. */
  bolum?: EgitimBolumu;
  /** Açılacak eğitim merkezi ve sekmesi (0.9.0); verilmezse bütün eğitimler. */
  egitim?: string;
  sekme?: MerkezSekmesi;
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
  const kaydirma = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<LessonContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Bulunulan sayfa. Ders açıkken, dersten bir üst düzeye çıkınca dönülecek yerdir. */
  const [yer, setYer] = useState(() => {
    const y = { egitim: egitimBul(props.egitim)?.id, bolum: props.bolum };
    return open && !props.preview
      ? dersinUstu(open, y)
      : { ...y, bolum: y.bolum ?? "dersler" };
  });
  const bolum = yer.bolum;
  const [sekme, setSekme] = useState<MerkezSekmesi>(props.sekme ?? "genel");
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
  /** Bütün sayfa değişimleri geçmişe buradan işlenir. */
  const gecisYap = (
    ders: LessonMeta | null,
    y: { egitim?: string; bolum: EgitimBolumu },
    // Merkeze dönüşte öğrencinin bıraktığı sekme açılır.
    t: MerkezSekmesi = (!ders && y.egitim && merkezSekmesi(y.egitim)) || sekme,
  ) => {
    if (!props.preview)
      kaydet({
        screen: "lessons",
        bolum: y.bolum,
        ...(y.egitim ? { egitim: y.egitim, sekme: t } : {}),
        ...(ders ? { lesson: ders.id } : {}),
        ...(props.returnTo ? { returnTo: props.returnTo } : {}),
      });
    // Aynı kaydırma alanı kullanılır; yeni sayfa baştan açılır.
    if (kaydirma.current) kaydirma.current.scrollTop = 0;
    setYer(y);
    setSekme(t);
    setOpen(ders);
  };
  const dersAc = (m: LessonMeta) =>
    void gec(() => gecisYap(m, props.preview ? yer : dersinUstu(m, yer)));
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

  const egitim = egitimBul(open?.course.id ?? yer.egitim);
  const bolumAdi = BOLUMLER.find(([id]) => id === bolum)?.[1] ?? "";
  const sagVar =
    !!open &&
    content?.id === open.id &&
    dersOrnekleri(content, open).length > 0;
  const kabuk = useDersKabugu(
    kaydirma,
    sagVar,
    open && ETKILESIMLI[open.id] ? open.id : undefined,
  );
  if (kabuk.odak && !open) kabuk.odakDegistir();
  const satir = useMemo(
    () =>
      egitim && {
        d: egitimDurumu(egitim, ogrenme.durum),
        ozetler,
        notlu,
      },
    [egitim, ogrenme.durum, ozetler, notlu],
  );
  const merkezAc = (e: Egitim, t: MerkezSekmesi = "genel") =>
    gecisYap(null, { egitim: e.id, bolum: "dersler" }, t);
  const bolumAc = (b: EgitimBolumu) => {
    const e = yer.egitim;
    if (b === "sozluk" && e && sozlukDurumu.dil !== e)
      setSozlukDurumu({ ...sozlukBaslangici(), dil: e });
    gecisYap(null, { ...yer, bolum: b });
  };
  /** Bir üst düzey: ders → merkez ya da bölüm → merkez → Eğitimler → ana sayfa. */
  const ustSayfa = () => {
    if (open) gecisYap(null, yer);
    else if (yer.egitim && bolum !== "dersler")
      gecisYap(null, { ...yer, bolum: "dersler" });
    else if (yer.egitim) gecisYap(null, { bolum: "dersler" }, "genel");
    else props.onNavigate("home");
  };
  const ustAd = open
    ? bolum !== "dersler"
      ? bolumAdi
      : `${egitim?.ad ?? ""} merkezi`
    : yer.egitim
      ? bolum !== "dersler"
        ? `${egitim?.ad ?? ""} merkezi`
        : "Eğitimler"
      : "ana sayfa";
  const lablar = {
    asm: () => props.onNavigate("lab"),
    cpp: props.onOpenCppLab,
    sql: props.onOpenSql,
  };
  const aramaAlani = (e: Egitim | null) =>
    dizin && (
      <DersArama
        dizin={dizin}
        durum={ogrenme.durum}
        ozetler={ozetler}
        notlu={notlu}
        egitim={e?.id}
        secim={arama}
        setSecim={setArama}
        onDers={dersAc}
        onTerim={(q) => {
          setSozlukDurumu({ ...sozlukBaslangici(q), dil: e?.id ?? "" });
          gecisYap(null, { ...yer, bolum: "sozluk" });
        }}
      />
    );
  const uyarilar = (
    <>
      {(error ?? ogrenme.hata) && (
        <p className="pb-notice pb-notice-warn" role="alert">
          {error ?? ogrenme.hata}
        </p>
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
    </>
  );

  return (
    <Shell
      screen="lessons"
      trail={
        open
          ? ["Eğitimler", open.course.title, open.title]
          : [
              "Eğitimler",
              ...(yer.egitim && egitim ? [egitim.ad] : []),
              ...(bolum === "dersler" ? [] : [bolumAdi]),
            ]
      }
      onTrail={(n) =>
        void gec(() =>
          n === 0 || !egitim
            ? gecisYap(null, { bolum: "dersler" }, "genel")
            : gecisYap(null, { egitim: egitim.id, bolum: "dersler" }),
        )
      }
      odak={kabuk.odak}
      onEscape={() => {
        if (!kabuk.odak) return false;
        kabuk.odakDegistir();
        return true;
      }}
      actions={
        open &&
        content &&
        !props.preview && <DersDenetimleri k={kabuk} sagVar={sagVar} />
      }
      unsavedFiles={() => []}
      onLeave={(kind) => void gec(() => void ayril(kind), kind)}
      onGecis={(run) => void gec(run)}
      onBack={() => void gec(ustSayfa)}
      backLabel={`Geri: ${ustAd}`}
      // K45: raydaki Eğitimler simgesi bir üst düzeye, en son bütün eğitimlere döndürür.
      onNavigate={(s) =>
        void gec(() => {
          if (s !== "lessons") props.onNavigate(s);
          else if (open || yer.egitim) ustSayfa();
          else gecisYap(null, { bolum: "dersler" });
        })
      }
      status={
        session ? undefined : (
          <span>Profilsiz kullanımda ilerleme işaretleri saklanmaz.</span>
        )
      }
    >
      {open && content && egitim && satir ? (
        <DersEkrani
          key={open.id}
          k={kabuk}
          kap={kaydirma}
          egitim={egitim}
          satir={satir}
          ust={uyarilar}
          meta={open}
          lesson={content}
          progress={progress[open.id] ?? NONE}
          canMark={!!session}
          onMark={(c) => ogrenme.isaretle(open.id, c)}
          onDers={dersAc}
          onMerkez={() =>
            void gec(() =>
              gecisYap(null, { egitim: egitim.id, bolum: "dersler" }),
            )
          }
          onOpenSql={
            props.onOpenSql && (() => void gec(() => props.onOpenSql?.()))
          }
          gecmis={ogrenme.durum?.history ?? null}
          kalinan={acilis?.bolum ?? null}
          onBolum={(b) => bolumeGit(kaydirma.current, b)}
          yerImi={
            session
              ? !!ogrenme.durum?.activity.find((a) => a.lessonId === open.id)
                  ?.bookmark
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
                onNotDefteri={() => void gec(() => props.onNavigate("notes"))}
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
                    gecisYap(null, {
                      egitim: open.course.id,
                      bolum: "karsilastirma",
                    });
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
        <div className="pb-lessons" ref={kaydirma}>
          {uyarilar}
          {!open && !yer.egitim && !props.preview && (
            <nav className="pb-egitim-bolumleri" aria-label="Eğitim bölümleri">
              {BOLUMLER.map(([id, ad]) => (
                <button
                  key={id}
                  type="button"
                  aria-current={bolum === id ? "page" : undefined}
                  onClick={() => bolumAc(id)}
                >
                  {ad}
                </button>
              ))}
            </nav>
          )}
          {open ? (
            <p className="pb-bos pb-bekle" role="status">
              Ders yükleniyor…
            </p>
          ) : bolum !== "dersler" ? (
            dizin && ogrenme.durum ? (
              <Suspense
                fallback={
                  <p className="pb-lesson-page pb-bekle" role="status">
                    Bölüm yükleniyor…
                  </p>
                }
              >
                {bolum === "pratik" && (
                  <Pratik
                    session={session}
                    dizin={dizin}
                    ogrenme={ogrenme}
                    dil={yer.egitim ?? sonDil(ogrenme.durum)}
                    onDers={dersAc}
                    onYanlislar={() => bolumAc("yanlislar")}
                  />
                )}
                {bolum === "ilerleme" && (
                  <Ilerleme
                    dizin={dizin}
                    durum={ogrenme.durum}
                    ozetler={ozetler}
                    projeler={projects}
                    dil={yer.egitim ?? sonDil(ogrenme.durum)}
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
                  <Yanlislar
                    dizin={dizin}
                    ogrenme={ogrenme}
                    dil={yer.egitim ?? ""}
                    onDers={dersAc}
                    onPratik={() => bolumAc("pratik")}
                  />
                )}
              </Suspense>
            ) : (
              <p className="pb-lesson-page pb-bekle" role="status">
                Bölüm yükleniyor…
              </p>
            )
          ) : egitim && yer.egitim ? (
            <Merkez
              key={egitim.id}
              egitim={egitim}
              sekme={sekme}
              onSekme={(t) => gecisYap(null, yer, t)}
              durum={ogrenme.durum}
              dizin={dizin}
              ozetler={ozetler}
              notlu={notlu}
              projeler={projects}
              kayitli={!!session}
              arama={aramaAlani(egitim)}
              listeyiGizle={aramaVar(arama)}
              onDers={dersAc}
              onProje={openProject}
              onBolum={bolumAc}
              onLab={lablar[egitim.lab.tur]}
            />
          ) : (
            <EgitimAna
              durum={ogrenme.durum}
              sorgu={arama.sorgu}
              arama={aramaAlani(null)}
              onEgitim={(e) => {
                setArama(BOS_ARAMA);
                merkezAc(e);
              }}
              onDers={dersAc}
            />
          )}
        </div>
      )}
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
