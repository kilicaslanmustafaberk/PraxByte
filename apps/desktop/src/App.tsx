import { lazy, Suspense, useState } from "react";
import { gecmisiBaslat, kaydet } from "./app/gecmis";
import { gorunumBagla, navigate } from "./app/navigation";
import type { Screen } from "./app/Shell";
import { getSettings } from "./app/settingsStore";
import { ProfileGate } from "./profile/ProfileScreens";
import { useProfileState } from "./profile/store";
import { type EgitimBolumu, markOpenStarted, type View } from "./session";
import { StartScreen } from "./start/StartScreen";
import { firstLesson, Guide, steps } from "./Tour";
import { Dialog } from "./ui/Dialog";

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
const CppEkrani = lazy(() => import("./cpplab/CppEkrani"));
// Laboratuvar merkezi ayrı pakettir; laboratuvarları yüklemez (0.9.1).
const LabMerkezi = lazy(() => import("./labs/LabMerkezi"));
// Görsel SQL ortamı ayrı pakettir; editör yüklemez (0.8.4).
const SqlEkrani = lazy(() => import("./sqlgorsel/SqlEkrani"));

export function App({ initialView }: { initialView: View }) {
  const [view, setView] = useState<View>(() => {
    gecmisiBaslat(initialView);
    return initialView;
  });
  // Geri ya da ileri gidilince ekran yeniden kurulur ve bıraktığı görünümle başlar.
  const [gecis, setGecis] = useState(0);
  gorunumBagla(view, (v) => {
    setView(v);
    setGecis((n) => n + 1);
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
          label={tour === 9 ? "Bitir" : "İleri"}
        />
      </>
    );
  }
  /** Ekran değişimi: CodeMirror ve diğer ekranlar bu belgede, Monaco kendi belgesinde açılır. */
  const go = (screen: Screen) => {
    if (screen === "editor" || screen === "lab") {
      if (screen === "editor") markOpenStarted();
      const editor = getSettings().editor.kind;
      const next: View = { screen, editor };
      if (editor === "codemirror") {
        kaydet(next);
        setView(next);
      } else void navigate(next);
      return;
    }
    if (screen === "profile") return;
    const next: View = screen === "home" ? { screen: "start" } : { screen };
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

  const openLearning = (bolum: EgitimBolumu) => {
    const next: View = { screen: "lessons", bolum };
    kaydet(next);
    setView(next);
  };

  const openEgitim = (egitim: string) => {
    const next: View = { screen: "lessons", egitim };
    kaydet(next);
    setView(next);
  };

  const loading = (text: string) => (
    <div className="loading-screen" role="status">
      {text}
    </div>
  );

  if (view.screen === "editor") {
    return (
      <Suspense fallback={loading("Kod editörü yükleniyor…")}>
        <EditorPrototype editor={view.editor} />
      </Suspense>
    );
  }

  if (view.screen === "lab") {
    return (
      <Suspense fallback={loading("Laboratuvar yükleniyor…")}>
        <LabEkrani editor={view.editor} />
      </Suspense>
    );
  }

  if (view.screen === "cpplab") {
    return (
      <Suspense fallback={loading("C++ laboratuvarı yükleniyor…")}>
        <CppEkrani key={`${id}-${view.editor}`} editor={view.editor} />
      </Suspense>
    );
  }

  if (view.screen === "sqllab") {
    return (
      <Suspense fallback={loading("Görsel SQL ortamı yükleniyor…")}>
        <SqlEkrani onNavigate={go} onDers={learn} />
      </Suspense>
    );
  }

  if (view.screen === "labs") {
    return (
      <Suspense fallback={loading("Laboratuvarlar yükleniyor…")}>
        <LabMerkezi
          onNavigate={go}
          onOpenCppLab={openCpp}
          onOpenSql={openSql}
        />
      </Suspense>
    );
  }

  if (view.screen === "notes") {
    return (
      <Suspense fallback={loading("Not defteri yükleniyor…")}>
        <Notebook
          onHome={() => go("home")}
          onOpenEditor={() => go("editor")}
          onOpenLessons={() => go("lessons")}
          onOpenLab={go}
          onDers={learn}
        />
      </Suspense>
    );
  }

  if (view.screen === "lessons") {
    return (
      <Suspense fallback={loading("Eğitimler yükleniyor…")}>
        <Lessons
          key={gecis}
          onNavigate={go}
          onOpenSql={openSql}
          onOpenCppLab={openCpp}
          lesson={view.lesson}
          returnTo={view.returnTo}
          bolum={view.bolum}
          egitim={view.egitim}
          sekme={view.sekme}
          devam={view.devam}
        />
      </Suspense>
    );
  }

  if (view.screen === "project") {
    return (
      <Suspense fallback={loading("Proje yükleniyor…")}>
        <ProjectWorkspace projectId={view.projectId} editor={view.editor} />
      </Suspense>
    );
  }

  return (
    <>
      {welcome && (
        <Dialog titleId="welcome" className="pb-guide" onClose={dismiss}>
          <h2 id="welcome">PraxByte'a hoş geldin!</h2>
          <p>
            Assembly, C++ ve SQL derslerini adım adım çalış, örnekleri
            laboratuvarda dene.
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
              Bana uygulamayı öğret
            </button>
            <button type="button" className="pb-button" onClick={dismiss}>
              Kendim keşfedeyim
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
