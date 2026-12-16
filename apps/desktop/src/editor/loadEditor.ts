import { CURRENT_DOCUMENT } from "../app/navigation";
import type { EditorKind, EditorModule } from "./types";

/**
 * Editör kodu yalnız istendiğinde ayrı bir paket olarak yüklenir. Başlangıç ekranı hiçbir
 * editör kodu içermez. Yüklenen JavaScript modülü sayfa yaşadıkça bellekte kalır; bu yüzden
 * editör değiştirirken ve ana ekrana dönerken sayfa yeniden yüklenir (bkz. app/navigation.ts).
 */
export function loadEditorModule(kind: EditorKind): Promise<EditorModule> {
  switch (kind) {
    case "monaco":
      // Monaco yalnız kendi belgesinde yüklenir; ana belgedeki katı stil politikası korunur.
      if (CURRENT_DOCUMENT !== "monaco" && !import.meta.env.DEV)
        return Promise.reject(new Error("Monaco bu belgede açılmaz."));
      return import("./monaco/adapter").then((m) => m.default);
    case "codemirror":
      return import("./codemirror/adapter").then((m) => m.default);
  }
}
