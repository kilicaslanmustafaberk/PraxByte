import {
  type FormEvent,
  lazy,
  type ReactNode,
  Suspense,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import logo from "../../../../Marka/PraxByte.svg";
import { hataMetni } from "../app/hataMetni";
import { Shell } from "../app/Shell";
import { hasDevicePreferences } from "../app/settingsStore";
import { cev } from "../dil";
import { Icon } from "../ui/icons";
import {
  createProfile,
  listProfiles,
  type ProfileInfo,
  type ProfileList,
  silinenSayisi,
} from "./api";
import { AVATARS, Avatar, avatarLabel } from "./avatars";
import { BackupPanel } from "./BackupPanel";
import { BACKUPS_AVAILABLE } from "./backup";
import { checkName, lastUsedText, NAME_MAX_CHARS, similarNames } from "./names";
import { enterProfile, loggedOutThisSession } from "./store";

const Yonet = lazy(() => import("./Yonet"));
const Kurtar = lazy(() => import("./Kurtar"));

type Step =
  | { kind: "loading" }
  | { kind: "unreadable"; message: string }
  | { kind: "create"; first: boolean }
  | { kind: "recover"; profile: ProfileInfo }
  | { kind: "deleted" }
  | { kind: "select" };

/**
 * Profil ekranları (0.6C.2): ilk kullanımda oluşturma, birden çok profilde seçim, kayıt
 * okunamazsa ayrı uyarı. Kabuk (ESC çıkış paneli, F11, Alt+F4) aynen geçerlidir.
 */
export function ProfileGate({ onReady }: { onReady: () => void }) {
  const [yonet, setYonet] = useState(
    () => sessionStorage.getItem("pb-yonet") === "1",
  );
  const [secilen, sec] = useState<ProfileInfo | null>(null);
  const [sonuc, bildir] = useState("");
  const [step, setStep] = useState<Step>({ kind: "loading" });
  const [list, setList] = useState<ProfileList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  /** Yedeği duran silinmiş profil var mı; yoksa geri getirme düğmesi hiç görünmez. */
  const [silinen, setSilinen] = useState(false);

  const load = async () => {
    setError(null);
    const l = await listProfiles().catch(
      (e): ProfileList => ({
        status: "unreadable",
        profiles: [],
        autoOpen: null,
        active: null,
        message: hataMetni(e),
      }),
    );
    setList(l);
    if (l.status === "unreadable") {
      setStep({ kind: "unreadable", message: l.message ?? "" });
    } else if (l.profiles.length === 0) {
      setStep({ kind: "create", first: true });
    } else if (l.autoOpen && !yonet && !loggedOutThisSession()) {
      await open(l.autoOpen);
    } else setStep({ kind: "select" });
    if (l.status === "ready")
      setSilinen((await silinenSayisi().catch(() => 0)) > 0);
  };

  const open = async (id: string, importDevice = false) => {
    try {
      await enterProfile(id, importDevice);
      onReady();
    } catch (e) {
      setError(cev("Profil açılamadı. {0}", hataMetni(e)));
      setFailed(id);
      setStep({ kind: "select" });
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: yalnız ilk çizimde yüklenir
  useEffect(() => {
    sessionStorage.removeItem("pb-yonet");
    void load();
  }, []);

  const profiles = list?.profiles ?? [];
  const failedProfile = profiles.find((p) => p.id === failed);
  const trail =
    step.kind === "create"
      ? [cev("Profil oluştur")]
      : step.kind === "recover"
        ? [cev("Yedekten kurtar")]
        : step.kind === "deleted"
          ? [cev("Silinen profili geri getir")]
          : [cev("Profil seç")];
  const geriGetir = silinen && (
    <button
      type="button"
      className="pb-button"
      onClick={() => {
        bildir("");
        setStep({ kind: "deleted" });
      }}
    >
      {cev("Silinen profili geri getir…")}
    </button>
  );
  return (
    <Shell
      screen="profile"
      trail={trail}
      unsavedFiles={() => []}
      onNavigate={() => {}}
    >
      <div className="pb-profile-screen">
        {step.kind === "loading" && (
          <p role="status">{cev("Profiller yükleniyor…")}</p>
        )}
        {step.kind === "unreadable" && (
          <section className="pb-profile-panel" aria-labelledby="pb-prof-err">
            <img src={logo} width="48" height="48" alt={cev("PraxByte")} />
            <h1 id="pb-prof-err">{cev("Profil listesi okunamadı")}</h1>
            <div className="pb-notice pb-notice-warn" role="alert">
              <Icon name="warning" size={18} />
              <p>
                {step.message}{" "}
                {cev(
                  "Profil dosyaların silinmedi ve yerine boş bir liste yazılmadı.",
                )}
              </p>
            </div>
            <div className="pb-profile-actions">
              <button
                type="button"
                className="pb-button pb-button-primary"
                onClick={() => void load()}
              >
                {cev("Yeniden dene")}
              </button>
              <button
                type="button"
                className="pb-button"
                onClick={() => {
                  sessionStorage.setItem("praxbyte.guest", "1");
                  onReady();
                }}
              >
                {cev("Profilsiz devam et")}
              </button>
            </div>
          </section>
        )}
        {step.kind === "create" && (
          <CreateProfile
            first={step.first}
            existing={profiles}
            geriGetir={step.first ? geriGetir : null}
            onCancel={
              step.first ? undefined : () => setStep({ kind: "select" })
            }
            onCreated={(p, importDevice) => {
              localStorage.setItem("welcome-" + p.id, "1");
              void open(p.id, importDevice);
            }}
          />
        )}
        {step.kind === "recover" && (
          <section
            className="pb-profile-panel pb-profile-wide"
            aria-labelledby="pb-prof-rec"
          >
            <h1 id="pb-prof-rec">
              {step.profile.displayName}
              {cev(": yedekten kurtar")}
            </h1>
            <p className="pb-profile-lead">
              {cev(
                "Geri yükleme, açılamayan profil dosyasını silmez; yedeklerin yanında saklar.",
              )}
            </p>
            <BackupPanel
              recover
              profileId={step.profile.id}
              onRestored={() => open(step.profile.id)}
            />
            <div className="pb-profile-actions">
              <button
                type="button"
                className="pb-button"
                onClick={() => setStep({ kind: "select" })}
              >
                {cev("Profil seçimine dön")}
              </button>
            </div>
          </section>
        )}
        {step.kind === "deleted" && (
          <Suspense
            fallback={<p role="status">{cev("Profiller yükleniyor…")}</p>}
          >
            <Kurtar
              profiller={profiles}
              bitir={(m) => {
                bildir(m);
                if (m) void load();
                else
                  setStep(
                    profiles.length
                      ? { kind: "select" }
                      : { kind: "create", first: true },
                  );
              }}
            />
          </Suspense>
        )}
        {secilen && (
          <Suspense
            fallback={<p role="status">{cev("Profiller yükleniyor…")}</p>}
          >
            <Yonet
              profil={secilen}
              bitir={(m) => {
                sec(null);
                bildir(m);
                if (m) void load();
              }}
            />
          </Suspense>
        )}
        {step.kind === "select" && !secilen && (
          <section
            className="pb-profile-panel pb-profile-wide"
            aria-labelledby="pb-prof-sel"
          >
            <img src={logo} width="48" height="48" alt={cev("PraxByte")} />
            <h1 id="pb-prof-sel">
              {yonet ? cev("Profilleri yönet") : cev("Kim çalışıyor?")}
            </h1>
            <p className="pb-profile-lead">
              {yonet
                ? cev(
                    "Adını, simgesini veya ilerlemesini yönetmek için bir profil seç.",
                  )
                : cev("Devam etmek için profilini seç.")}
            </p>
            {error && (
              <p className="pb-profile-error" role="alert">
                {error}
              </p>
            )}
            {sonuc && <p role="status">{sonuc}</p>}
            {BACKUPS_AVAILABLE && (
              <button
                className="pb-button"
                type="button"
                onClick={() => {
                  setYonet(!yonet);
                  bildir("");
                }}
              >
                {yonet ? cev("Profil seçimine dön") : cev("Profilleri yönet")}
              </button>
            )}
            {geriGetir}
            {failedProfile && (
              <button
                type="button"
                className="pb-button"
                onClick={() =>
                  setStep({ kind: "recover", profile: failedProfile })
                }
              >
                {cev("Bu profili yedekten kurtar")}
              </button>
            )}
            <ul
              className="pb-profile-grid"
              data-count={Math.min(profiles.length + 1, 5)}
            >
              {profiles.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    className="pb-profile-card"
                    onClick={() => (yonet ? sec(p) : void open(p.id))}
                    aria-label={
                      yonet
                        ? cev("{0} profilini yönet", p.displayName)
                        : cev(
                            "{0} profilini aç. Son kullanım: {1}",
                            p.displayName,
                            lastUsedText(p.lastUsedAt),
                          )
                    }
                  >
                    <Avatar index={p.avatar} size={64} />
                    <span className="pb-profile-name" title={p.displayName}>
                      {p.displayName}
                    </span>
                    <span className="pb-profile-meta">
                      {lastUsedText(p.lastUsedAt)}
                    </span>
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  className="pb-profile-card pb-profile-new"
                  onClick={() => setStep({ kind: "create", first: false })}
                >
                  <span className="pb-profile-plus" aria-hidden="true">
                    +
                  </span>
                  <span className="pb-profile-name">{cev("Yeni profil")}</span>
                </button>
              </li>
            </ul>
          </section>
        )}
      </div>
    </Shell>
  );
}

function CreateProfile(props: {
  first: boolean;
  existing: ProfileInfo[];
  /** Hiç profil kalmadıysa silinen profili yedekten açma düğmesi burada durur. */
  geriGetir: ReactNode;
  onCancel?: () => void;
  onCreated: (p: ProfileInfo, importDevice: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(0);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canImport = useMemo(() => hasDevicePreferences(), []);
  const [importDevice, setImportDevice] = useState(props.first);
  const input = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const hintId = useId();

  useEffect(() => input.current?.focus(), []);

  const check = checkName(name);
  const similar = check.ok
    ? similarNames(
        check.name,
        props.existing.map((p) => p.displayName),
      )
    : [];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!check.ok || busy) return;
    setBusy(true);
    setError(null);
    try {
      const p = await createProfile(check.name, avatar);
      props.onCreated(p, canImport && importDevice);
    } catch (err) {
      setError(hataMetni(err));
      setBusy(false);
    }
  };

  return (
    <form
      className="pb-profile-panel"
      aria-labelledby="pb-prof-new"
      onSubmit={(e) => void submit(e)}
      noValidate
    >
      <img src={logo} width="56" height="56" alt={cev("PraxByte")} />
      <h1 id="pb-prof-new">
        {props.first ? cev("PraxByte'a hoş geldin") : cev("Yeni profil")}
      </h1>
      <p className="pb-profile-lead">
        {props.first
          ? cev(
              "Başlamak için bir takma ad ve avatar seç. Gerçek adın, e-posta veya internet bağlantısı gerekmez; profil yalnız bu bilgisayarda tutulur.",
            )
          : cev(
              "Bu bilgisayarda ayrı ilerleme ve ayarlarla yeni bir profil oluştur.",
            )}
      </p>
      <label className="pb-field-label" htmlFor={nameId}>
        {cev("Takma ad")}
      </label>
      <input
        ref={input}
        id={nameId}
        className="pb-input"
        value={name}
        maxLength={NAME_MAX_CHARS * 2}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={hintId}
        aria-invalid={touched && !check.ok}
        onChange={(e) => setName(e.target.value)}
      />
      <p id={hintId} className="pb-field-hint" aria-live="polite">
        {touched && !check.ok
          ? check.reason
          : similar.length > 0
            ? cev(
                "Benzer adlı profil var: {0}. Yine de oluşturabilirsin; her profilin kimliği ayrıdır.",
                similar.join(", "),
              )
            : cev(
                "En çok {0} karakter. Türkçe harfler kullanılabilir.",
                NAME_MAX_CHARS,
              )}
      </p>
      <fieldset className="pb-avatar-picker">
        <legend className="pb-field-label">{cev("Avatar")}</legend>
        <div className="pb-avatar-grid">
          {AVATARS.map((a, i) => (
            <label key={a.label} className="pb-avatar-choice" title={a.label}>
              <input
                type="radio"
                name="pb-avatar"
                className="pb-sr"
                checked={avatar === i}
                aria-label={a.label}
                onChange={() => setAvatar(i)}
              />
              <Avatar index={i} size={44} />
            </label>
          ))}
        </div>
        <p className="pb-field-hint">
          {cev("Seçili:")} {avatarLabel(avatar)}
        </p>
      </fieldset>
      {canImport && (
        <label className="pb-check">
          <input
            type="checkbox"
            checked={importDevice}
            onChange={(e) => setImportDevice(e.target.checked)}
          />
          {cev("Bu bilgisayardaki editör tercihlerini bu profile aktar")}
        </label>
      )}
      {error && (
        <p className="pb-profile-error" role="alert">
          {error}
        </p>
      )}
      <div className="pb-profile-actions">
        <button
          type="submit"
          className="pb-button pb-button-primary"
          disabled={busy}
        >
          {similar.length > 0 ? cev("Yine de oluştur") : cev("Profil oluştur")}
        </button>
        {props.onCancel && (
          <button type="button" className="pb-button" onClick={props.onCancel}>
            {cev("Vazgeç")}
          </button>
        )}
        {props.geriGetir}
      </div>
    </form>
  );
}
