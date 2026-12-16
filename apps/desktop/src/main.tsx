import { createRoot } from "react-dom/client";
import { App } from "./App";
import { initFlags } from "./app/flags";
import { redirectIfNeeded } from "./app/navigation";
import { initSettings } from "./app/settingsStore";
import { readView } from "./session";
import "./style.css";

const view = readView();
// Görünüm başka belgeye aitse (örneğin Monaco) oraya geçilir; bu belge çizilmez.
if (!redirectIfNeeded(view)) {
  const root = document.getElementById("root");
  if (!root) throw new Error("Uygulama alanı bulunamadı.");
  // Ayar dosyası okunamasa bile varsayılanlarla açılır.
  await Promise.all([initSettings().catch(() => undefined), initFlags()]);
  createRoot(root).render(<App initialView={view} />);
}
