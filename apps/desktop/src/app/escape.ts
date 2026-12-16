/**
 * Merkezi ESC yöneticisi (K26). Öncelik sırası:
 * 1. açık iletişim kutusu (modal)
 * 2-3. editörün kendi öneri listesi ve bul/değiştir paneli: odak editördeyse ESC editöre
 *    bırakılır, uygulama hiçbir şey yapmaz (CodeMirror'da Esc sonra Tab odağı taşır)
 * 4. açık menü veya yardımcı panel
 * 5. etkin ekranın geri davranışı
 * 6. ana menüde çıkış paneli
 * Yazarken basılan ESC uygulamayı kapatamaz ve kod kaybettiremez.
 */

export type EscapeTarget = "modal" | "editor" | "menu" | "back" | "exit";

export interface EscapeContext {
  modalOpen: boolean;
  focusInEditor: boolean;
  menuOpen: boolean;
  canGoBack: boolean;
}

export function resolveEscape(c: EscapeContext): EscapeTarget {
  if (c.modalOpen) return "modal";
  if (c.focusInEditor) return "editor";
  if (c.menuOpen) return "menu";
  if (c.canGoBack) return "back";
  return "exit";
}

/** Menüler ve yardımcı paneller kapanma işlevini buraya kaydeder; en son açılan önce kapanır. */
const menus: Array<() => void> = [];

export function registerEscapeMenu(close: () => void): () => void {
  menus.push(close);
  return () => {
    const i = menus.lastIndexOf(close);
    if (i >= 0) menus.splice(i, 1);
  };
}

export function closeTopMenu(): boolean {
  const close = menus.pop();
  close?.();
  return close !== undefined;
}

export const hasOpenMenu = () => menus.length > 0;

export function focusInEditor(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.closest(".pb-editor-host, .cm-editor, .monaco-editor") !== null
  );
}

export const modalOpen = () => document.querySelector("dialog[open]") !== null;
