import type { EditorKind, EditorModule } from "./types";

/**
 * Editör kodu yalnız istendiğinde ayrı bir paket olarak yüklenir. Başlangıç ekranı hiçbir
 * editör kodu içermez. Yüklenen JavaScript modülü sayfa yaşadıkça bellekte kalır; bu yüzden
 * prototip editör değiştirirken ve ana ekrana dönerken sayfayı yeniden yükler (bkz. session.ts).
 */
export function loadEditorModule(kind: EditorKind): Promise<EditorModule> {
  switch (kind) {
    case "monaco":
      return import("./monaco/adapter").then((m) => m.default);
    case "codemirror":
      return import("./codemirror/adapter").then((m) => m.default);
  }
}
