import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import logo from "../../../../Marka/PraxByte.svg";
import { Icon } from "../ui/icons";
import { ExitDialog } from "./ExitDialog";
import {
  closeTopMenu,
  focusInEditor,
  hasOpenMenu,
  modalOpen,
  resolveEscape,
} from "./escape";
import { HelpDialog } from "./HelpDialog";
import { onCloseRequested, toggleFullscreen, windowInfo } from "./platform";
import { SettingsDialog } from "./SettingsDialog";

export type Screen = "home" | "editor";

interface ShellProps {
  screen: Screen;
  /** Başlık satırındaki konum (breadcrumb). */
  trail: string[];
  /** Başlık satırının sağındaki ekrana özel denetimler. */
  actions?: ReactNode;
  /** Alt durum çubuğunun içeriği. */
  status?: ReactNode;
  /**
   * Çıkış panelinde uyarı için kaydedilmemiş dosya adları. Yan etkisi olabilir (oturum kaydı);
   * bu yüzden çizim sırasında değil, yalnız panel açılırken bir kez çağrılır.
   */
  unsavedFiles: () => string[];
  /** ESC ve geri düğmesi; verilmezse ESC çıkış panelini açar. */
  onBack?: () => void;
  onNavigate: (screen: Screen) => void;
  /** Ayarlarda editör değişince çağrılır. */
  onEditorSwitch?: () => void;
  /** Ancak editör yeniden açılınca uygulanabilen ayar için not. */
  editorNote?: string | null;
  onReopenEditor?: () => void;
  children: ReactNode;
}

type Overlay = "none" | "exit" | "settings" | "help";

export function Shell(props: ShellProps) {
  const [overlay, setOverlay] = useState<Overlay>("none");
  const [unsaved, setUnsaved] = useState<string[]>([]);
  // Kalıcı dinleyiciler (kapatma isteği, ESC) her zaman en güncel işlevi çağırsın.
  const unsavedFilesRef = useRef(props.unsavedFiles);
  unsavedFilesRef.current = props.unsavedFiles;
  const openExit = useCallback(() => {
    setUnsaved(unsavedFilesRef.current());
    setOverlay("exit");
  }, []);
  const [fullscreen, setFullscreen] = useState<boolean | null>(null);
  const { onBack } = props;

  const refreshMode = useCallback(() => {
    windowInfo().then(
      (info) => setFullscreen(info ? info.mode === "fullscreen" : null),
      () => setFullscreen(null),
    );
  }, []);

  useEffect(() => {
    refreshMode();
    let timer: number | undefined;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(refreshMode, 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
    };
  }, [refreshMode]);

  // Alt+F4 ve pencere kapatma isteği çıkış paneline yönlenir.
  useEffect(() => {
    let unlisten: (() => void) | undefined;
    let alive = true;
    void onCloseRequested(openExit).then((u) => {
      if (alive) unlisten = u;
      else u();
    });
    return () => {
      alive = false;
      unlisten?.();
    };
  }, [openExit]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F11") {
        e.preventDefault();
        void toggleFullscreen().then(refreshMode);
      }
    };
    // Yakalama aşaması: editör tuşu işlese bile F11 çalışır.
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [refreshMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || e.repeat) return;
      const target = resolveEscape({
        modalOpen: modalOpen(),
        focusInEditor: focusInEditor(e.target),
        menuOpen: hasOpenMenu(),
        canGoBack: onBack !== undefined,
      });
      if (target === "menu") {
        e.preventDefault();
        closeTopMenu();
      } else if (target === "back") {
        e.preventDefault();
        onBack?.();
      } else if (target === "exit") {
        e.preventDefault();
        openExit();
      }
    };
    // Kabarcık aşaması: editör veya menü ESC'yi işlediyse (defaultPrevented) dokunulmaz.
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack, openExit]);

  const rail = (screen: Screen, label: string, icon: "home" | "code") => (
    <button
      type="button"
      className="pb-rail-item"
      aria-current={props.screen === screen ? "page" : undefined}
      aria-label={label}
      title={label}
      onClick={() => props.screen !== screen && props.onNavigate(screen)}
    >
      <Icon name={icon} size={20} />
    </button>
  );

  return (
    <div className="pb-shell">
      <nav className="pb-rail" aria-label="Ana gezinme">
        <img
          className="pb-rail-logo"
          src={logo}
          width="30"
          height="30"
          alt="PraxByte"
        />
        {rail("home", "Ana sayfa", "home")}
        {rail("editor", "Kod editörü", "code")}
        <div className="pb-rail-spacer" />
        <button
          type="button"
          className="pb-rail-item"
          aria-label="Yardım ve kısayollar"
          title="Yardım ve kısayollar"
          onClick={() => setOverlay("help")}
        >
          <Icon name="help" size={20} />
        </button>
        <button
          type="button"
          className="pb-rail-item"
          aria-label="Ayarlar"
          title="Ayarlar"
          onClick={() => setOverlay("settings")}
        >
          <Icon name="settings" size={20} />
        </button>
      </nav>
      <header className="pb-header">
        {onBack && (
          <button
            type="button"
            className="pb-icon-button"
            aria-label="Geri: ana sayfa"
            title="Geri (Esc)"
            onClick={onBack}
          >
            <Icon name="back" size={18} />
          </button>
        )}
        <nav aria-label="Konum" className="pb-trail">
          <ol>
            {props.trail.map((part, i) => (
              <li
                key={part}
                aria-current={i === props.trail.length - 1 ? "page" : undefined}
              >
                {part}
              </li>
            ))}
          </ol>
        </nav>
        <div className="pb-header-actions">
          {props.actions}
          {fullscreen !== null && (
            <button
              type="button"
              className="pb-icon-button"
              aria-label={
                fullscreen ? "Pencere moduna geç (F11)" : "Tam ekran (F11)"
              }
              title={
                fullscreen ? "Pencere moduna geç (F11)" : "Tam ekran (F11)"
              }
              onClick={() => void toggleFullscreen().then(refreshMode)}
            >
              <Icon
                name={fullscreen ? "exitFullscreen" : "fullscreen"}
                size={18}
              />
            </button>
          )}
        </div>
      </header>
      <main className="pb-content">{props.children}</main>
      <footer className="pb-statusbar">{props.status}</footer>
      {overlay === "exit" && (
        <ExitDialog
          unsavedFiles={unsaved}
          onContinue={() => setOverlay("none")}
          onSettings={() => setOverlay("settings")}
        />
      )}
      {overlay === "settings" && (
        <SettingsDialog
          onClose={() => {
            setOverlay("none");
            refreshMode();
          }}
          onEditorSwitch={props.onEditorSwitch}
          editorNote={props.editorNote ?? null}
          onReopenEditor={props.onReopenEditor}
        />
      )}
      {overlay === "help" && <HelpDialog onClose={() => setOverlay("none")} />}
    </div>
  );
}
