import { lazy, Suspense, useState } from "react";
import { navigate } from "./app/navigation";
import { getSettings } from "./app/settingsStore";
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
