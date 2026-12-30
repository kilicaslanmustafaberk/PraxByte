import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { gecmisiBaslat, kaydet } from "./app/gecmis";
import { gorunumBagla, navigate } from "./app/navigation";
import type { Screen } from "./app/Shell";
import { getSettings } from "./app/settingsStore";
import { cev } from "./dil";
import { ProfileGate } from "./profile/ProfileScreens";
import { useProfileState } from "./profile/store";
import { type EgitimBolumu, markOpenStarted, type View } from "./session";
import { StartScreen } from "./start/StartScreen";
import { firstLesson, Guide, steps } from "./Tour";
import { Dialog } from "./ui/Dialog";
import { Iskelet } from "./ui/Iskelet";

// Editör ekranı ve editörler ayrı paketlerdedir; başlangıç ekranı bunları yüklemez.
const EditorPrototype = lazy(() => import("./prototype/EditorPrototype"));
// Not defteri de ayrı pakettir; yalnız açılınca yüklenir, editör yüklemez.
const Notebook = lazy(() => import("./notes/Notebook"));
// Eğitimler ayrı pakettir; ana ekran ders içeriğini yüklemez.
const Lessons = lazy(() => import("./lessons/Lessons"));
// Proje çalışma ekranı ayrı pakettir; değerlendirici işçisi yalnız burada açılır.
const ProjectWorkspace = lazy(() => import("./projects/ProjectWorkspace"));
// 8086 laboratuvarı ayrı pakettir; yalnız açılınca yüklenir.
const LabEkrani = lazy(() => import("./lab/LabEkrani"));
// C++ laboratuvarı da ayrı pakettir (0.7.3B).
const JsEkrani = lazy(() => import("./jslab/JsEkrani"));
// Web laboratuvarı (0.9.5): HTML, CSS ve JavaScript birlikte.
const WebEkrani = lazy(() => import("./weblab/WebEkrani"));
// Git laboratuvarı (0.9.6): komutlar bellekteki sanal depoda çalışır.
const MotorEkrani = lazy(() => import("./sqlmotor/MotorEkrani"));
const CEkrani = lazy(() => import("./clab/CEkrani"));
const DevreEkrani = lazy(() => import("./devre/DevreEkrani"));
const DonanimEkrani = lazy(() => import("./donanim/DonanimEkrani"));
const PyEkrani = lazy(() => import("./pylab/PyEkrani"));
const HaritaEkrani = lazy(() => import("./lessons/HaritaEkrani"));
// Kod Stüdyosu deneyseldir (0137, K92); yalnız kod editöründeki düğmeyle açılır.
const StudyoEkrani = lazy(() => import("./studyo/StudyoEkrani"));
const GitEkrani = lazy(() => import("./gitdepo/GitEkrani"));
const CppEkrani = lazy(() => import("./cpplab/CppEkrani"));
// Laboratuvar merkezi ayrı pakettir; laboratuvarları yüklemez (0.9.1).
const LabMerkezi = lazy(() => import("./labs/LabMerkezi"));
// Görsel SQL ortamı ayrı pakettir; editör yüklemez (0.8.4).
const SqlEkrani = lazy(() => import("./sqlgorsel/SqlEkrani"));

const EKRAN_ADLARI: Record<View["screen"], string> = {
  start: cev("Ana sayfa"),
  editor: cev("Kod editörü"),
  studyo: cev("Kod Stüdyosu"),
  lab: cev("Laboratuvar"),
  cpplab: cev("C++ laboratuvarı"),
  sqllab: cev("SQL çalışma alanı"),
  jslab: cev("JavaScript laboratuvarı"),
  pylab: cev("Python laboratuvarı"),
  clab: cev("C laboratuvarı"),
  devrelab: cev("Devre ve Arduino laboratuvarı"),
  donanimlab: cev("Donanım laboratuvarı"),
  sqlmotor: cev("Gerçek veritabanı laboratuvarı"),
  weblab: cev("Web laboratuvarı"),
  gitlab: cev("Git laboratuvarı"),
  labs: cev("Laboratuvarlar"),
  harita: cev("Öğrenme haritası"),
  notes: cev("Not defteri"),
  lessons: cev("Eğitimler"),
  project: cev("Proje"),
};
/** Bundan kısa süren yüklemede öğrenci yalnız eski ekranı, sonra yenisini görür. */
const UZUN_YUKLEME = 300;

export function App({ initialView }: { initialView: View }) {
  const [view, gorunumAyarla] = useState<View>(() => {
    gecmisiBaslat(initialView);
    return initialView;
  });
  // Yeni ekranın paketi yüklenirken eski ekran yerinde kalır (0.9.2). Art arda basılırsa yalnız
  // son istenen ekran açılır.
  const [yukleniyor, gecisBaslat] = useTransition();
  const [hedef, setHedef] = useState<View["screen"]>(initialView.screen);
  const [uzun, setUzun] = useState(false);
  useEffect(() => {
    if (!yukleniyor) return setUzun(false);
    const t = window.setTimeout(() => setUzun(true), UZUN_YUKLEME);
    return () => window.clearTimeout(t);
  }, [yukleniyor]);
  /** En son istenen ekran; çizim beklenmeden okunur. */
  const istenen = useRef(initialView.screen);
  const setView = (v: View) => {
    istenen.current = v.screen;
    setHedef(v.screen);
    gecisBaslat(() => gorunumAyarla(v));
  };
  // Geri ya da ileri gidilince ekran yeniden kurulur ve bıraktığı görünümle başlar.
  const [gecis, setGecis] = useState(0);
  // Yalnız ekrana gelen görünüm bağlanır; yüklenmesi süren ekran henüz etkin sayılmaz.
  useLayoutEffect(() => {
    gorunumBagla(view, (v) => {
      setView(v);
      gecisBaslat(() => setGecis((n) => n + 1));
    });
  });

  const id = useProfileState().active?.id;
  const [welcome, setWelcome] = useState(
    () => !!localStorage.getItem("welcome-" + id),
  );
  const [tour, setTour] = useState(-1);
  function dismiss() {
    localStorage.removeItem("welcome-" + id);
    setWelcome(false);
  }
  function learn(lesson: string, devam = false) {
    dismiss();
    const next = { screen: "lessons" as const, lesson, devam };
    kaydet(next);
    setView(next);
  }
  if (tour >= 0) {
    const sample = tour === 4 || tour === 5;
    return (
      <>
        {tour >= 3 && tour <= 5 ? (
          <Suspense fallback={null}>
            <Lessons
              preview
              key={String(sample)}
              lesson={sample ? firstLesson : undefined}
              onNavigate={() => {}}
            />
          </Suspense>
        ) : (
          <StartScreen onNavigate={() => {}} />
        )}
        <Guide
          key={tour}
          index={tour}
          count={steps.length}
          step={steps[tour] ?? steps[0]}
          close={() => setTour(-1)}
          back={tour ? () => setTour(tour - 1) : undefined}
          next={() => setTour(tour === 9 ? -1 : tour + 1)}
          label={tour === 9 ? cev("Bitir") : cev("İleri")}
        />
      </>
    );
  }
  /** Ekran değişimi: CodeMirror ve diğer ekranlar bu belgede, Monaco kendi belgesinde açılır. */
  const go = (screen: Screen) => {
    // Zaten açık olan ekran yeniden açılmaz; yalnız Eğitimler ders listesine döner (K45). Başka ekran
    // yükleniyorsa bu basış ondan vazgeçmektir ve uygulanır (0131).
    const ayni =
      screen === "home" ? "start" : screen === "map" ? "harita" : screen;
    if (
      screen !== "lessons" &&
      ayni === view.screen &&
      ayni === istenen.current
    )
      return;
    if (screen === "editor" || screen === "lab") {
      if (screen === "editor") markOpenStarted();
      const editor = getSettings().editor.kind;
      const next: View = { screen, editor };
      if (editor === "codemirror") {
        kaydet(next);
        setView(next);
      } else {
        istenen.current = screen;
        void navigate(next);
      }
      return;
    }
    if (screen === "profile") return;
    const next: View =
      screen === "home"
        ? { screen: "start" }
        : screen === "map"
          ? { screen: "harita" }
          : { screen };
    kaydet(next);
    setView(next);
  };

  /** C++ laboratuvarı ana sayfadan ve laboratuvar merkezinden açılır. */
  const openCpp = () => {
    const editor = getSettings().editor.kind;
    const next: View = { screen: "cpplab", editor };
    if (editor === "codemirror") {
      kaydet(next);
      setView(next);
    } else void navigate(next);
  };

  const openSql = () => {
    const next: View = { screen: "sqllab" };
    kaydet(next);
    setView(next);
  };

  const openJs = () => {
    const next: View = { screen: "jslab" };
    kaydet(next);
    setView(next);
  };

  /** Tıklama olayı da gelebilir; yalnız metin proje sayılır. */
  const openWeb = (proje?: unknown) => {
    const next: View = {
      screen: "weblab",
      ...(typeof proje === "string" ? { proje } : {}),
    };
    kaydet(next);
    setView(next);
  };

  const openLearning = (bolum: EgitimBolumu, egitim?: string) => {
    const next: View = {
      screen: "lessons",
      bolum,
      ...(egitim ? { egitim } : {}),
    };
    kaydet(next);
    setView(next);
  };

  const openUygulama = (egitim: string, uygulama: string) => {
    const next: View = {
      screen: "lessons",
      egitim,
      sekme: "uygulamalar",
      uygulama,
    };
    kaydet(next);
    setView(next);
  };

  const openEgitim = (egitim: string) => {
    const next: View = { screen: "lessons", egitim };
    kaydet(next);
    setView(next);
  };

  return (
    <>
      <Suspense fallback={<Iskelet ad={EKRAN_ADLARI[view.screen]} />}>
        {ekran()}
      </Suspense>
      <p className="pb-sr" role="status">
        {uzun ? cev("{0} açılıyor…", EKRAN_ADLARI[hedef]) : ""}
      </p>
      {uzun && <Iskelet ad={EKRAN_ADLARI[hedef]} ustte />}
    </>
  );

  function ekran() {
    if (view.screen === "editor") {
      return <EditorPrototype editor={view.editor} />;
    }

    if (view.screen === "lab") {
      return <LabEkrani editor={view.editor} />;
    }

    if (view.screen === "cpplab") {
      return <CppEkrani key={`${id}-${view.editor}`} editor={view.editor} />;
    }

    if (view.screen === "sqllab") {
      return <SqlEkrani onNavigate={go} onDers={learn} />;
    }

    if (view.screen === "pylab") {
      return <PyEkrani onNavigate={go} onDers={learn} />;
    }

    if (view.screen === "sqlmotor") {
      return <MotorEkrani onNavigate={go} onDers={learn} onSqlite={openSql} />;
    }

    if (view.screen === "clab") {
      return <CEkrani onNavigate={go} onDers={learn} />;
    }

    if (view.screen === "devrelab") {
      return <DevreEkrani onNavigate={go} onDers={learn} />;
    }

    if (view.screen === "donanimlab") {
      return <DonanimEkrani onNavigate={go} onDers={learn} />;
    }

    if (view.screen === "jslab") {
      return <JsEkrani onNavigate={go} onDers={learn} />;
    }
    if (view.screen === "weblab") {
      return <WebEkrani proje={view.proje} onNavigate={go} onDers={learn} />;
    }

    if (view.screen === "studyo") {
      return <StudyoEkrani onNavigate={go} onDers={learn} />;
    }

    if (view.screen === "gitlab") {
      return <GitEkrani onNavigate={go} onDers={learn} />;
    }

    if (view.screen === "harita") {
      return (
        <HaritaEkrani
          key={gecis}
          onNavigate={go}
          onDers={learn}
          onLab={(l) =>
            ({
              asm: () => go("lab"),
              cpp: openCpp,
              sql: openSql,
              js: openJs,
              web: () => openWeb(),
              git: () => go("gitlab"),
              py: () => go("pylab"),
              c: () => go("clab"),
              devre: () => go("devrelab"),
              donanim: () => go("donanimlab"),
            })[l]()
          }
          onIs={(tur, egitim, is) => {
            if (tur === "uygulamalar") return openUygulama(egitim, is);
            if (egitim === "web") return openWeb(is);
            void navigate({
              screen: "project",
              projectId: is,
              editor: getSettings().editor.kind,
            });
          }}
        />
      );
    }

    if (view.screen === "labs") {
      return (
        <LabMerkezi
          onNavigate={go}
          onOpenCppLab={openCpp}
          onOpenSql={openSql}
          onOpenJs={openJs}
          onOpenWeb={openWeb}
        />
      );
    }

    if (view.screen === "notes") {
      return <Notebook onNavigate={go} onDers={learn} />;
    }

    if (view.screen === "lessons") {
      return (
        <Lessons
          key={gecis}
          onNavigate={go}
          onOpenSql={openSql}
          onOpenCppLab={openCpp}
          onOpenJs={openJs}
          onOpenWeb={openWeb}
          lesson={view.lesson}
          returnTo={view.returnTo}
          bolum={view.bolum}
          egitim={view.egitim}
          sekme={view.sekme}
          uygulama={view.uygulama}
          devam={view.devam}
        />
      );
    }

    if (view.screen === "project") {
      return (
        <ProjectWorkspace projectId={view.projectId} editor={view.editor} />
      );
    }

    return (
      <>
        {welcome && (
          <Dialog titleId="welcome" className="pb-guide" onClose={dismiss}>
            <h2 id="welcome">{cev("PraxByte'a hoş geldin!")}</h2>
            <p>
              {cev(
                "Programlama, veritabanı, web, Git ve elektronik derslerini adım adım çalış, örnekleri laboratuvarda dene.",
              )}
            </p>
            <div className="pb-actions">
              <button
                type="button"
                className="pb-button pb-button-primary"
                onClick={() => {
                  dismiss();
                  setTour(0);
                }}
              >
                {cev("Bana uygulamayı öğret")}
              </button>
              <button type="button" className="pb-button" onClick={dismiss}>
                {cev("Kendim keşfedeyim")}
              </button>
            </div>
          </Dialog>
        )}
        <StartScreen
          onTour={() => setTour(0)}
          learn={learn}
          onNavigate={go}
          onOpenCppLab={openCpp}
          onOpenSql={openSql}
          onOpenJs={openJs}
          onOpenWeb={openWeb}
          onUygulama={openUygulama}
          onEgitim={openEgitim}
          onLearning={openLearning}
          onOpenProject={(projectId) =>
            void navigate({
              screen: "project",
              projectId,
              editor: getSettings().editor.kind,
            })
          }
        />
      </>
    );
  }
}

/** Profil açık değilse önce profil ekranı (0.6C.2), sonra uygulama. */
export function Root(props: { initialView: View; profileReady: boolean }) {
  const [ready, setReady] = useState(props.profileReady);
  if (!ready) return <ProfileGate onReady={() => setReady(true)} />;
  return (
    <App
      initialView={props.profileReady ? props.initialView : { screen: "start" }}
    />
  );
}
