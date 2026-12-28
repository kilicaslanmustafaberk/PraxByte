import {
  lazy,
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import logo from "../../../../Marka/PraxByte.svg";
import { bildirimAc, ekranAdi, useBildirimIstegi } from "../bildirim/bildirim";
import { ayarlarKapandi, bilesenleriDinle } from "../bilesen/olay";
import { cev, metinler } from "../dil";
import type { EditorKind } from "../editor/types";
import { useYardimAcik } from "../ogretmen/baglam";
import { SecimDugmesi, YardimDugmesi } from "../ogretmen/YardimDugmesi";
import { Avatar } from "../profile/avatars";
import { kaydiTamamla } from "../profile/ogrenciKaydi";
import {
  bekleyenleriYaz,
  bekleyenleriYazBekle,
  type Kaydedilemeyen,
  kurtarmaMetni,
  yaziciVar,
} from "../profile/sonYazim";
import {
  leaveProfile,
  toggleAutoOpen,
  useProfileState,
} from "../profile/store";
import { DraftDialog, type LeaveKind } from "../prototype/DraftDialog";
import { Dialog } from "../ui/Dialog";
import { Icon } from "../ui/icons";
import { MenuButton, type MenuItem } from "../ui/Menu";
import { uygulamadanCik } from "./cikis";
import { ExitDialog } from "./ExitDialog";
import {
  closeTopMenu,
  focusInEditor,
  hasOpenMenu,
  modalOpen,
  resolveEscape,
} from "./escape";
import { adlandir, gorunumuGeriYukle, komsu, sonrakiGecis } from "./gecmis";
import { HelpDialog } from "./HelpDialog";
import { gecmiseGit, navigate } from "./navigation";
import { onCloseRequested, toggleFullscreen, windowInfo } from "./platform";
import { SettingsDialog } from "./SettingsDialog";
import { updateSettings, useSettings } from "./settingsStore";

export type Screen =
  | "home"
  | "lessons"
  | "editor"
  | "lab"
  | "labs"
  | "gitlab"
  | "map"
  | "pylab"
  | "clab"
  | "devrelab"
  | "donanimlab"
  | "sqlmotor"
  | "notes"
  | "profile";

interface ShellProps {
  /** Laboratuvar ekranlarının hepsi üst menüde "Laboratuvarlar" altında görünür. */
  screen: Screen | "cpplab" | "sqllab" | "jslab" | "weblab";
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
  /**
   * Geri ya da ileri gidilirken ekranın ayrılma kapısı: önce bekleyen kayıt yazılır, sonra
   * verilen iş yapılır. Verilmezse beklenmeden gidilir.
   */
  onGecis?: (run: () => Promise<void>) => void;
  /** Konumdaki üst adımlara tıklanınca çağrılır (0 ilk adım); verilmezse adımlar düz yazıdır. */
  onTrail?: (adim: number) => void;
  /** Odak modu (0.9.0): ana gezinme ve durum çubuğu gizlenir. */
  odak?: boolean;
  /** ESC geri gitmeden önce sorulur; iş yapıldıysa true döner ve ekran değişmez. */
  onEscape?: () => boolean;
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

const OgretmenPaneli = lazy(() => import("../ogretmen/OgretmenPaneli"));
const BildirimPenceresi = lazy(() => import("../bildirim/BildirimPenceresi"));

type Overlay = "none" | "exit" | "settings" | "bilesenler" | "help" | "leave";

export function Shell(props: ShellProps) {
  const [overlay, setOverlay] = useState<Overlay>("none");
  useEffect(() => bilesenleriDinle(() => setOverlay("bilesenler")), []);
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
  const onEscape = useRef(props.onEscape);
  onEscape.current = props.onEscape;
  const profile = useProfileState();
  // Profil değişimi: kaydedilmemiş kod varsa önce açık onay alınır (kod sessizce silinmez).
  // 0.9.9: yazılamayan laboratuvar metni varsa ayrılmadan önce kurtarma seçenekleri sunulur.
  const [kayitsiz, setKayitsiz] = useState<{
    kind: LeaveKind;
    liste: Kaydedilemeyen[];
  } | null>(null);
  const ayrilisSuruyor = useRef(false);
  const kayitsizSor = async (kind: LeaveKind) => {
    const liste = await kaydiTamamla();
    setKayitsiz(liste.length > 0 ? { kind, liste } : null);
    return liste.length > 0;
  };
  const requestLeave = async (yonet = false) => {
    // Çift tıklama ikinci bir ayrılış başlatmaz.
    if (ayrilisSuruyor.current) return;
    ayrilisSuruyor.current = true;
    // Vazgeçilen yönetim isteği sonraki profil değişimine taşınmaz.
    if (yonet) sessionStorage.setItem("pb-yonet", "1");
    else sessionStorage.removeItem("pb-yonet");
    try {
      if (await kayitsizSor("profile")) return;
      profildenCik();
    } finally {
      ayrilisSuruyor.current = false;
    }
  };
  const uygula = (kind: LeaveKind) => {
    setKayitsiz(null);
    if (kind === "profile") profildenCik();
    else if (props.onLeave) props.onLeave("exit");
    else void uygulamadanCik();
  };
  const profildenCik = () => {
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
        {
          kind: "action",
          label: cev("Profil değiştir"),
          onSelect: () => void requestLeave(),
        },
        {
          kind: "action",
          label: cev("Oturumu kapat"),
          onSelect: () => void requestLeave(),
        },
        ...(profile.profileCount === 1
          ? ([
              { kind: "separator" },
              {
                kind: "check",
                label: cev("Açılışta bu profille otomatik gir"),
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
    void onCloseRequested(() => {
      bekleyenleriYaz();
      openExit();
    }).then((u) => {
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
        if (onEscape.current?.()) return;
        sonrakiGecis("yukari");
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

  // Ctrl+S açık laboratuvarda son yazılanı hemen kaydeder. F5 ve Ctrl+R hiçbir ekranda sayfayı yenilemez (0.9.8).
  const [kayitSonucu, setKayitSonucu] = useState<boolean | null>(null);
  const kayitZamani = useRef(0);
  const kayitNo = useRef(0);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tus = e.key.toLowerCase();
      if (e.key === "F5" || (e.ctrlKey && !e.altKey && tus === "r"))
        e.preventDefault();
      if (tus !== "s" || !e.ctrlKey || e.altKey || e.defaultPrevented) return;
      e.preventDefault();
      if (e.repeat || !yaziciVar()) return;
      const no = ++kayitNo.current;
      window.clearTimeout(kayitZamani.current);
      const goster = (oldu: boolean) => {
        if (no !== kayitNo.current) return;
        setKayitSonucu(oldu);
        kayitZamani.current = window.setTimeout(
          () => setKayitSonucu(null),
          oldu ? 2500 : 8000,
        );
      };
      // Yerel yazım hemen biterse sonuç beklemeden gösterilir; veritabanı yazımının sonucu beklenir.
      void bekleyenleriYazBekle().then(async (oldu) =>
        goster(oldu || (await kaydiTamamla()).length === 0),
      );
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(kayitZamani.current);
    };
  }, []);

  const profilde = props.screen === "profile";
  const geri = profilde ? null : komsu(-1);
  const ileri = profilde ? null : komsu(1);
  const gezin = (yon: -1 | 1) => {
    if (profilde || komsu(yon) === null) {
      // Geçmiş yoksa Geri, üst sayfaya çıkar; bu sayfa geçmişte kalmaz.
      if (yon < 0 && onBack) {
        sonrakiGecis("yerine");
        onBack();
      }
      return;
    }
    const run = () => gecmiseGit(yon);
    if (props.onGecis) props.onGecis(run);
    else void run();
  };
  const gezinRef = useRef(gezin);
  gezinRef.current = gezin;

  // Sayfanın adı geçmişe yazılır, bıraktığı görünüm geri yüklenir, kaybolan odak içeriğe taşınır.
  const konumAdi = props.trail.at(-1) ?? "";
  const yol = props.trail.join("/");
  const icerik = useRef<HTMLElement>(null);
  // Ekrana çizilmeden önce çalışır: kaydırma sıçramaz ve hemen ayrılınca doğru konum saklanır.
  // biome-ignore lint/correctness/useExhaustiveDependencies: yol, sayfa değişimini bildirir
  useLayoutEffect(() => {
    if (profilde) return;
    adlandir(konumAdi);
    if (document.activeElement === document.body)
      icerik.current?.focus({ preventScroll: true });
    return gorunumuGeriYukle();
  }, [yol, konumAdi, profilde]);

  // Mouse yan tuşları (3: geri, 4: ileri), klavyedeki tarayıcı tuşları ve Alt+ok (K52).
  useEffect(() => {
    // Dışarı basınca menü kendiliğinden kapanır; aynı basış ayrıca sayfa değiştirmesin.
    let menuVardi = false;
    const bas = () => {
      menuVardi = hasOpenMenu();
    };
    const git = (yon: -1 | 1) => {
      if (modalOpen()) return;
      if (menuVardi || hasOpenMenu()) {
        closeTopMenu();
        menuVardi = false;
        return;
      }
      gezinRef.current(yon);
    };
    const yan = (e: MouseEvent) => {
      if (e.button !== 3 && e.button !== 4) return;
      // WebView'in kendi geri/ileri davranışı engellenir; tek basış tek adımdır.
      e.preventDefault();
      if (e.type === "mouseup") git(e.button === 3 ? -1 : 1);
    };
    const tus = (e: KeyboardEvent) => {
      const alt = e.altKey && !e.ctrlKey && !e.shiftKey && !e.metaKey;
      const yon =
        e.key === "BrowserBack" || (alt && e.key === "ArrowLeft")
          ? -1
          : e.key === "BrowserForward" || (alt && e.key === "ArrowRight")
            ? 1
            : null;
      if (yon === null || e.defaultPrevented) return;
      // Kod editöründe Alt+ok editörün kendi kısayoludur.
      if (alt && focusInEditor(e.target)) return;
      e.preventDefault();
      menuVardi = false;
      if (!e.repeat) git(yon);
    };
    const olaylar = ["mousedown", "mouseup", "auxclick"] as const;
    window.addEventListener("pointerdown", bas, true);
    for (const o of olaylar) window.addEventListener(o, yan, true);
    window.addEventListener("keydown", tus);
    return () => {
      window.removeEventListener("pointerdown", bas, true);
      for (const o of olaylar) window.removeEventListener(o, yan, true);
      window.removeEventListener("keydown", tus);
    };
  }, []);

  const yardimAcik = useYardimAcik();
  const bildirim = useBildirimIstegi();
  const derseGit = (lesson: string) => {
    // Açık ekranın bekleyen kaydı önce yazılır, sonra derse geçilir.
    const run = () => navigate({ screen: "lessons", lesson });
    if (props.onGecis) props.onGecis(run);
    else void run();
  };
  const m = metinler().menu;
  const menuDar = useSettings().settings.layout.menuDar;
  const [menuDegisti, setMenuDegisti] = useState(false);
  const labda =
    props.screen === "lab" ||
    props.screen === "cpplab" ||
    props.screen === "sqllab" ||
    props.screen === "jslab" ||
    props.screen === "pylab" ||
    props.screen === "clab" ||
    props.screen === "devrelab" ||
    props.screen === "donanimlab" ||
    props.screen === "sqlmotor" ||
    props.screen === "weblab" ||
    props.screen === "gitlab";
  const rail = (
    screen: Screen,
    label: string,
    icon: "home" | "book" | "map" | "code" | "lab" | "note",
  ) => (
    <button
      type="button"
      className="pb-rail-item"
      aria-current={
        props.screen === screen
          ? "page"
          : screen === "labs" && labda
            ? "true"
            : undefined
      }
      aria-label={label}
      title={label}
      // Açık ekranın düğmesi de bildirilir: başka ekran yüklenirken geri dönmek isteyen öğrencinin basışıdır.
      onClick={() => props.onNavigate(screen)}
    >
      <Icon name={icon} size={20} />
      <span className="pb-rail-ad">{label}</span>
    </button>
  );

  return (
    <div
      className="pb-shell"
      data-odak={props.odak || undefined}
      data-menu={menuDar ? "dar" : "genis"}
    >
      <nav
        className="pb-rail"
        aria-label={m.gezinme}
        hidden={props.odak}
        data-degisti={menuDegisti || undefined}
      >
        <div className="pb-rail-logo">
          <img src={logo} width="30" height="30" alt={cev("PraxByte")} />
          <span className="pb-rail-ad" aria-hidden="true">
            {cev("PraxByte")}
          </span>
        </div>
        {props.screen !== "profile" && rail("home", m.anaSayfa, "home")}
        {props.screen !== "profile" && rail("lessons", m.egitimler, "book")}
        {props.screen !== "profile" && rail("map", m.harita, "map")}
        {props.screen !== "profile" && rail("labs", m.laboratuvarlar, "lab")}
        {props.screen !== "profile" && rail("editor", m.editor, "code")}
        {props.screen !== "profile" && rail("notes", m.notlar, "note")}
        <div className="pb-rail-spacer" />
        <button
          type="button"
          className="pb-rail-item pb-rail-ikincil"
          aria-label={m.yardimUzun}
          title={m.yardimUzun}
          onClick={() => setOverlay("help")}
        >
          <Icon name="help" size={20} />
          <span className="pb-rail-ad">{m.yardim}</span>
        </button>
        <button
          type="button"
          className="pb-rail-item pb-rail-ikincil"
          aria-label={m.ayarlar}
          title={m.ayarlar}
          onClick={() => setOverlay("settings")}
        >
          <Icon name="settings" size={20} />
          <span className="pb-rail-ad">{m.ayarlar}</span>
        </button>
        <button
          type="button"
          className="pb-rail-item pb-rail-dugme"
          aria-label={menuDar ? m.genislet : m.daralt}
          title={menuDar ? m.genislet : m.daralt}
          onClick={() => {
            setMenuDegisti(true);
            updateSettings((s) => {
              s.layout.menuDar = !menuDar;
              return s;
            });
          }}
        >
          <Icon name={menuDar ? "next" : "previous"} size={20} />
          <span className="pb-rail-ad">{m.daralt}</span>
        </button>
      </nav>
      <header className="pb-header">
        {!profilde && (
          <div className="pb-gezinme">
            <button
              type="button"
              className="pb-icon-button"
              aria-label={
                geri
                  ? cev("Geri: {0}", geri)
                  : (props.backLabel ?? cev("Geri: ana sayfa"))
              }
              title={
                geri ? cev("Geri: {0} (Alt+Sol)", geri) : cev("Geri (Alt+Sol)")
              }
              disabled={!geri && !onBack}
              onClick={() => gezin(-1)}
            >
              <Icon name="back" size={18} />
            </button>
            <button
              type="button"
              className="pb-icon-button"
              aria-label={ileri ? cev("İleri: {0}", ileri) : cev("İleri")}
              title={
                ileri
                  ? cev("İleri: {0} (Alt+Sağ)", ileri)
                  : cev("İleri (Alt+Sağ)")
              }
              disabled={!ileri}
              onClick={() => gezin(1)}
            >
              <Icon name="forward" size={18} />
            </button>
          </div>
        )}
        <nav aria-label={cev("Konum")} className="pb-trail">
          <ol>
            {props.trail.map((part, i) => (
              <li
                key={part}
                aria-current={i === props.trail.length - 1 ? "page" : undefined}
              >
                {props.onTrail && i < props.trail.length - 1 ? (
                  <button type="button" onClick={() => props.onTrail?.(i)}>
                    {part}
                  </button>
                ) : (
                  part
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="pb-header-actions">
          {props.actions}
          {profile.active && !profilde && <YardimDugmesi />}
          {profile.active && props.screen !== "profile" && (
            <MenuButton
              label={cev("Profil: {0}", profile.active.displayName)}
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
                fullscreen
                  ? cev("Pencere moduna geç (F11)")
                  : cev("Tam ekran (F11)")
              }
              title={
                fullscreen
                  ? cev("Pencere moduna geç (F11)")
                  : cev("Tam ekran (F11)")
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
      <main className="pb-content" ref={icerik} tabIndex={-1}>
        {props.children}
      </main>
      {profile.active && !profilde && <SecimDugmesi />}
      {yardimAcik && profile.active && !profilde && (
        <Suspense fallback={null}>
          <OgretmenPaneli onDers={derseGit} />
        </Suspense>
      )}
      <footer className="pb-statusbar" hidden={props.odak}>
        {props.status}
        <span role="status">
          {kayitSonucu === null
            ? ""
            : kayitSonucu
              ? cev("Kaydedildi")
              : cev("Kaydedilemedi")}
        </span>
      </footer>
      {overlay === "exit" && (
        <ExitDialog
          unsavedFiles={unsaved}
          onExit={props.onLeave ? () => props.onLeave?.("exit") : undefined}
          onContinue={() => setOverlay("none")}
          onSettings={() => setOverlay("settings")}
          onKayitsiz={() => {
            setOverlay("none");
            void kayitsizSor("exit").then((var_) => var_ || uygula("exit"));
          }}
        />
      )}
      {kayitsiz && overlay === "none" && (
        <DraftDialog
          file={kayitsiz.liste.map((k) => k.ad).join(", ")}
          lostFiles={kayitsiz.liste.map((k) => k.ad)}
          code={() => kurtarmaMetni(kayitsiz.liste)}
          restore={false}
          leave={kayitsiz.kind}
          profile
          onCancel={() => setKayitsiz(null)}
          onRetry={() => {
            const { kind } = kayitsiz;
            void kayitsizSor(kind).then((var_) => var_ || uygula(kind));
          }}
          onDiscard={uygula}
        />
      )}
      {(overlay === "settings" || overlay === "bilesenler") && (
        <SettingsDialog
          bolum={overlay === "bilesenler" ? "bilesenler" : undefined}
          onManage={() => {
            setOverlay("none");
            ayarlarKapandi();
            void requestLeave(true);
          }}
          onClose={() => {
            setOverlay("none");
            ayarlarKapandi();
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
      {bildirim && (
        <Suspense fallback={null}>
          <BildirimPenceresi
            ekran={ekranAdi(props.screen)}
            profil={profile.active?.id ?? ""}
            kategori={bildirim.kategori}
            yer={bildirim.yer}
            onClose={() => bildirimAc(null)}
          />
        </Suspense>
      )}
      {overlay === "leave" && (
        <Dialog
          titleId="pb-leave-title"
          className="pb-exit"
          onClose={() => setOverlay("none")}
        >
          <h2 id="pb-leave-title">{cev("Profilden çıkılsın mı?")}</h2>
          <div className="pb-notice pb-notice-warn" role="note">
            <Icon name="warning" size={18} />
            <p>
              {cev("Kaydedilmemiş kod var:")}{" "}
              <strong>{unsaved.join(", ")}</strong>
              {cev(
                ". Kalıcı kayıt kapalı. Profil değişince bu değişiklikler silinir ve diğer profile taşınmaz.",
              )}
            </p>
          </div>
          <div className="pb-exit-actions">
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={() => setOverlay("none")}
            >
              {cev("Vazgeç")}
            </button>
            <button
              type="button"
              className="pb-button pb-button-danger"
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
              onClick={() => void leaveProfile()}
            >
              {cev("Kaydetmeden profilden çık")}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
