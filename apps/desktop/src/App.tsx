import { lazy, Suspense, useState } from "react";
import { EDITOR_PROTOTYPE_ENABLED } from "./devFeatures";
import type { EditorKind } from "./editor/types";
import { markOpenStarted, readView, type View, writeView } from "./session";
import { StartScreen } from "./start/StartScreen";

// Prototip ve editörler ayrı paketlerdedir; başlangıç ekranı bunları yüklemez.
const EditorPrototype = lazy(() => import("./prototype/EditorPrototype"));

export function App() {
  const [view, setView] = useState<View>(() =>
    EDITOR_PROTOTYPE_ENABLED ? readView() : { screen: "start" },
  );

  if (view.screen === "editor") {
    return (
      <Suspense
        fallback={
          <div className="loading-screen" role="status">
            Editör prototipi yükleniyor…
          </div>
        }
      >
        <EditorPrototype editor={view.editor} />
      </Suspense>
    );
  }

  const openEditor = (editor: EditorKind) => {
    markOpenStarted();
    const next: View = { screen: "editor", editor };
    writeView(next);
    setView(next);
  };

  return (
    <StartScreen
      onOpenEditor={EDITOR_PROTOTYPE_ENABLED ? openEditor : undefined}
    />
  );
}
