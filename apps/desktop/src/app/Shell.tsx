import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import logo from "../../../../Marka/PraxByte.svg";
import type { EditorKind } from "../editor/types";
import { Avatar } from "../profile/avatars";
import {
  leaveProfile,
  toggleAutoOpen,
  useProfileState,
} from "../profile/store";
import { Dialog } from "../ui/Dialog";
import { Icon } from "../ui/icons";
import { MenuButton, type MenuItem } from "../ui/Menu";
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

export type Screen =
  "home" | "lessons" | "editor" | "lab" | "notes" | "profile";

interface ShellProps {
  /** "cpplab" ve "sqllab": gezinme çubuğunda ayrı düğmeleri yok; bütün gezinme düğmeleri etkin kalır. */
  screen: Screen | "cpplab" | "sqllab";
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
  onLeave?: (kind: "profile" | "exit") => void;
  /** ESC ve geri düğmesi; verilmezse ESC çıkış panelini açar. */
  onBack?: () => void;
  /** Geri düğmesinin erişilebilir adı; varsayılan "Geri: ana sayfa". */
  backLabel?: string;
  onTour?: () => void;
  onNavigate: (screen: Screen) => void;
  /** Ayarlarda editör değişince çağrılır. */
  onEditorSwitch?: (kind: EditorKind) => void;
  /** Ancak editör yeniden açılınca uygulanabilen ayar için not. */
  editorNote?: string | null;
  onReopenEditor?: () => void;
  children: ReactNode;
}

type Overlay = "none" | "exit" | "settings" | "help" | "leave";

export function Shell(props: ShellProps) {
  const [overlay, setOverlay] = useState<Overlay>("none");
  const [unsaved, setUnsaved] = useState<string[]>([]);
  // Kalıcı dinleyiciler (kapatma isteği, ESC) her zaman en güncel işlevi çağırsın.
  const unsavedFilesRef = useRef(props.unsavedFiles);
  unsavedFilesRef.current = props.unsavedFiles;
  const openExit = useCallback(() => {
    if (document.getElementById("pb-draft-title")) return;
    setUnsaved(unsavedFilesRef.current());
    setOverlay("exit");
  }, []);
  const [fullscreen, setFullscreen] = useState<boolean | null>(null);
  const { onBack } = props;
  const profile = useProfileState();
  // Profil değişimi: kaydedilmemiş kod varsa önce açık onay alınır (kod sessizce silinmez).
  const requestLeave = () => {
    if (props.onLeave) {
      props.onLeave("profile");
      return;
    }
    const files = unsavedFilesRef.current();
    if (files.length === 0) {
      void leaveProfile();
      return;
    }
    setUnsaved(files);
    setOverlay("leave");
  };
  const profileItems: MenuItem[] = profile.active
    ? [
        { kind: "label", label: profile.active.displayName },
        { kind: "action", label: "Profil değiştir", onSelect: requestLeave },
        { kind: "action", label: "Oturumu kapat", onSelect: requestLeave },
        ...(profile.profileCount === 1
          ? ([
              { kind: "separator" },
              {
                kind: "check",
                label: "Açılışta bu profille otomatik gir",
                checked: profile.autoOpen,
                onSelect: () => void toggleAutoOpen(!profile.autoOpen),
              },
            ] satisfies MenuItem[])
          : []),
      ]
    : [];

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

  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F11") {
        if (e.repeat) {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        void toggleFullscreen().then(refreshMode);
      }
    };
    // Yakalama aşaması: editör tuşu işlese bile F11 çalışır.
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [refreshMode]);

  useLayoutEffect(() => {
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

  const rail = (
    screen: Screen,
    label: string,
    icon: "home" | "book" | "code" | "chip" | "note",
  ) => (
    <button
      type="button"
      className="pb-rail-item"
      aria-current={props.screen === screen ? "page" : undefined}
      aria-label={label}
      title={label}
      // K45: Eğitimler ekranında da çağrılır; ekran ders listesine döner.
      onClick={() =>
        (props.screen !== screen || screen === "lessons") &&
        props.onNavigate(screen)
      }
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
        {props.screen !== "profile" && rail("home", "Ana sayfa", "home")}
        {props.screen !== "profile" && rail("lessons", "Eğitimler", "book")}
        {props.screen !== "profile" && rail("editor", "Kod editörü", "code")}
        {props.screen !== "profile" &&
          rail("lab", "Assembly 8086 laboratuvarı", "chip")}
        {props.screen !== "profile" && rail("notes", "Not defterim", "note")}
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
            aria-label={props.backLabel ?? "Geri: ana sayfa"}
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
          {profile.active && props.screen !== "profile" && (
            <MenuButton
              label={`Profil: ${profile.active.displayName}`}
              className="pb-profile-button"
              align="end"
              items={profileItems}
            >
              <Avatar index={profile.active.avatar} size={24} />
              <span className="pb-profile-button-name">
                {profile.active.displayName}
              </span>
            </MenuButton>
          )}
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
          onExit={props.onLeave ? () => props.onLeave?.("exit") : undefined}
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
          atHome={props.screen === "home"}
        />
      )}
      {overlay === "help" && (
        <HelpDialog
          onTour={props.onTour}
          onLab={() => props.onNavigate("lab")}
          onClose={() => setOverlay("none")}
        />
      )}
      {overlay === "leave" && (
        <Dialog
          titleId="pb-leave-title"
          className="pb-exit"
          onClose={() => setOverlay("none")}
        >
          <h2 id="pb-leave-title">Profilden çıkılsın mı?</h2>
          <div className="pb-notice pb-notice-warn" role="note">
            <Icon name="warning" size={18} />
            <p>
              Kaydedilmemiş kod var: <strong>{unsaved.join(", ")}</strong>.
              Kalıcı kayıt kapalı. Profil değişince bu değişiklikler silinir ve
              diğer profile taşınmaz.
            </p>
          </div>
          <div className="pb-exit-actions">
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={() => setOverlay("none")}
            >
              Vazgeç
            </button>
            <button
              type="button"
              className="pb-button pb-button-danger"
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
              onClick={() => void leaveProfile()}
            >
              Kaydetmeden profilden çık
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
