import { type View, writeView } from "../session";
import { flushSettings } from "./settingsStore";

/**
 * İki belge (sayfa) vardır. index.html başlangıç ekranını ve CodeMirror'ı taşır; katı stil
 * politikası (nonce) burada etkindir. monaco.html yalnız Monaco içindir; Monaco satır içi
 * stil kullandığı için orada 'unsafe-inline' gerekir. Belge değişince önceki editörün
 * bütün nesneleri ve işçileri (Web Worker) bellekten çıkar. Profil taslağı geçişten önce yazılır. Profilsiz içerik yalnız oturumda taşınır.
 */
export type DocumentKind = "ana" | "monaco";

export const CURRENT_DOCUMENT: DocumentKind =
  document.documentElement.dataset.belge === "monaco" ? "monaco" : "ana";

const URL_OF: Record<DocumentKind, string> = {
  ana: "/",
  monaco: "/monaco.html",
};

export const documentFor = (view: View): DocumentKind =>
  (view.screen === "editor" || view.screen === "project") &&
  view.editor === "monaco"
    ? "monaco"
    : "ana";

/** Görünümü kaydeder, bekleyen ayarları yazar ve doğru belgeyi yeniden yükler. */
export async function navigate(view: View): Promise<void> {
  writeView(view);
  await flushSettings();
  const target = documentFor(view);
  if (target === CURRENT_DOCUMENT) location.reload();
  else location.replace(URL_OF[target]);
}

/** Görünüm bu belgeye ait değilse doğru belgeye geçer; geçiş yapıldıysa true. */
export function redirectIfNeeded(view: View): boolean {
  const target = documentFor(view);
  if (target === CURRENT_DOCUMENT) return false;
  location.replace(URL_OF[target]);
  return true;
}
