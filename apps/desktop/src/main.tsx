import { createRoot } from "react-dom/client";
import { Root } from "./App";
import { initFlags } from "./app/flags";
import { redirectIfNeeded } from "./app/navigation";
import { initSettings } from "./app/settingsStore";
import { resumeActiveProfile } from "./profile/store";
import { readSession, readView, writeSession } from "./session";
import "./style.css";

const view = readView();
// Görünüm başka belgeye aitse (örneğin Monaco) oraya geçilir; bu belge çizilmez.
if (!redirectIfNeeded(view)) {
  const root = document.getElementById("root");
  if (!root) throw new Error("Uygulama alanı bulunamadı.");
  // Ayar dosyası okunamasa bile varsayılanlarla açılır.
  await Promise.all([initSettings().catch(() => undefined), initFlags()]);
  // Belge geçişinde (Monaco ↔ ana) Rust'taki açık profil sürer; yoksa profil ekranı açılır.
  const profileReady = await resumeActiveProfile();
  const app = createRoot(root);
  // Tam belge değişiminde React kendi başına unmount çağırmaz.
  // Geri/ileri önbelleğinden dönebilecek sayfayı kullanılabilir bırak.
  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) app.unmount();
  });
  // Açılış yumuşatması yalnız uygulama açılırken oynar; sayfa yenilenince ya da editör değişince değil.
  if (!readSession("praxbyte.acildi")) {
    writeSession("praxbyte.acildi", true);
    root.className = "pb-acilis";
    root.addEventListener("animationend", () => root.removeAttribute("class"), {
      once: true,
    });
  }
  app.render(<Root initialView={view} profileReady={profileReady} />);
}
