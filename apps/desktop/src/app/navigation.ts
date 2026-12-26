import { type View, writeView } from "../session";
import { kaydet, tasi } from "./gecmis";
import type { Screen } from "./Shell";
import { flushSettings, getSettings } from "./settingsStore";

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
  (view.screen === "editor" ||
    view.screen === "project" ||
    view.screen === "lab" ||
    view.screen === "cpplab") &&
  view.editor === "monaco"
    ? "monaco"
    : "ana";

/** Gezinme çubuğundaki ekranın görünümü; editörlü ekranlar profildeki editörü kullanır. */
export function viewFor(screen: Exclude<Screen, "profile">): View {
  switch (screen) {
    case "home":
      return { screen: "start" };
    case "map":
      return { screen: "harita" };
    case "editor":
    case "lab":
      return { screen, editor: getSettings().editor.kind };
    default:
      return { screen };
  }
}

/** Projeden geri dönülen yer: o eğitimin bitirme projeleri. Eğitim bilinmiyorsa bütün eğitimler. */
export const projeListesi = (egitim: string | undefined): View =>
  egitim
    ? { screen: "lessons", egitim, sekme: "projeler" }
    : { screen: "lessons" };

/** Görünümü kaydeder, bekleyen ayarları yazar ve doğru belgeyi yeniden yükler. */
export async function navigate(view: View): Promise<void> {
  kaydet(view);
  await yukle(view);
}

async function yukle(view: View): Promise<void> {
  await flushSettings();
  const target = documentFor(view);
  if (target === CURRENT_DOCUMENT) location.reload();
  else location.replace(URL_OF[target]);
}

const editorlu = (v: View) => "editor" in v;
let simdiki: View = { screen: "start" };
let goster: ((v: View) => void) | null = null;

/** Etkin görünümü ve sayfa yenilemeden geçiş işlevini bildirir (App). */
export function gorunumBagla(view: View, f: (v: View) => void) {
  simdiki = view;
  goster = f;
}

/** Geçmişte bir adım gider. Editörden çıkarken ya da Monaco'ya girerken sayfa yenilenir. */
export async function gecmiseGit(yon: -1 | 1): Promise<void> {
  const v = tasi(yon);
  if (!v) return;
  const view = editorlu(v)
    ? ({ ...v, editor: getSettings().editor.kind } as View)
    : v;
  writeView(view);
  if (
    !goster ||
    editorlu(simdiki) ||
    view.screen === "project" ||
    documentFor(view) !== CURRENT_DOCUMENT
  )
    await yukle(view);
  else goster(view);
}

/** Görünüm bu belgeye ait değilse doğru belgeye geçer; geçiş yapıldıysa true. */
export function redirectIfNeeded(view: View): boolean {
  const target = documentFor(view);
  if (target === CURRENT_DOCUMENT) return false;
  location.replace(URL_OF[target]);
  return true;
}
