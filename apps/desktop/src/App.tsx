import { lazy, Suspense, useState } from "react";
import { navigate } from "./app/navigation";
import { getSettings } from "./app/settingsStore";
import { ProfileGate } from "./profile/ProfileScreens";
import { markOpenStarted, type View, writeView } from "./session";
import { StartScreen } from "./start/StartScreen";

// Editör ekranı ve editörler ayrı paketlerdedir; başlangıç ekranı bunları yüklemez.
const EditorPrototype = lazy(() => import("./prototype/EditorPrototype"));

export function App({ initialView }: { initialView: View }) {
  const [view, setView] = useState<View>(initialView);

  if (view.screen === "editor") {
    return (
      <Suspense
        fallback={
          <div className="loading-screen" role="status">
            Kod editörü yükleniyor…
          </div>
        }
      >
        <EditorPrototype editor={view.editor} />
      </Suspense>
    );
  }

  const openEditor = () => {
    markOpenStarted();
    const next: View = { screen: "editor", editor: getSettings().editor.kind };
    // CodeMirror bu belgede açılır; Monaco kendi belgesine (monaco.html) geçer.
    if (next.editor === "codemirror") {
      writeView(next);
      setView(next);
    } else void navigate(next);
  };

  return <StartScreen onOpenEditor={openEditor} />;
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
