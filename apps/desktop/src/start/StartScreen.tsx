import { getVersion } from "@tauri-apps/api/app";
import { invoke } from "@tauri-apps/api/core";
import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import logo from "../../../../Marka/PraxByte.svg";
import { Shell } from "../app/Shell";
import { useSettings } from "../app/settingsStore";
import { surumYazisi } from "../app/surum";
import { EDITOR_LABELS, THEME_LABELS } from "../editor/types";
import { type OgrenmeDurumu, sonDersler } from "../lessons/durum";
import { ogrenmeDurumu } from "../lessons/ogrenme";
import { useProfileState } from "../profile/store";
import { type EgitimBolumu, readUnsaved } from "../session";
import { Icon } from "../ui/icons";

// Ders kataloğunu ana ekran paketine katmamak için ayrı yüklenir.
const CalismaOzeti = lazy(() => import("./CalismaOzeti"));

const messages = {
  idle: "",
  checking: "Bağlantı kontrol ediliyor…",
  connected: "Her şey yolunda. Uygulamanın bölümleri birbiriyle konuşuyor.",
  unexpected: "Beklenmeyen bir yanıt alındı. Bağlantı doğrulanamadı.",
  failed:
    "PraxByte’ın çalışma bölümü yanıt vermedi. Uygulamayı kapatıp yeniden aç.",
};

interface StartScreenProps {
  /** Kod editörünü ayarlardaki editörle açar. */
  learn?: (lesson: string, devam?: boolean) => void;
  onTour?: () => void;
  onOpenEditor: () => void;
  onOpenNotes: () => void;
  onOpenLessons: () => void;
  onOpenLab: () => void;
  /** C++ laboratuvarı (0.7.3B); verilmezse düğme gösterilmez. */
  onOpenCppLab?: () => void;
  /** Görsel SQL ortamı (0.8.4); verilmezse düğme gösterilmez. */
  onOpenSql?: () => void;
  /** Eğitimler ekranının bir bölümünü açar (0.8.7); verilmezse özet gösterilmez. */
  onLearning?: (bolum: EgitimBolumu) => void;
  onOpenProject?: (id: string) => void;
}

/** Ana sayfa. Editör kodu yüklenmez; bellek bütçesi başlangıç ekranı için ölçülür. */
export function StartScreen({
  learn,
  onTour,
  onOpenEditor,
  onOpenNotes,
  onOpenLessons,
  onOpenLab,
  onOpenCppLab,
  onOpenSql,
  onLearning,
  onOpenProject,
}: StartScreenProps) {
  const title = useRef<HTMLHeadingElement>(null);
  // Profil formu kaldırılınca odak belge gövdesinde kalabilir.
  // Var olan menü, form veya diyalog odağını değiştirme.
  useLayoutEffect(() => {
    if (document.activeElement === document.body)
      title.current?.focus({ preventScroll: true });
  }, []);
  const [version, setVersion] = useState("Sürüm okunuyor…");
  const [status, setStatus] = useState<keyof typeof messages>("idle");
  const { settings } = useSettings();
  const { active, session, lastDocument, backupError } = useProfileState();
  const [durum, setDurum] = useState<OgrenmeDurumu | null>(null);
  useEffect(() => {
    if (!session || !onLearning) return;
    let canli = true;
    ogrenmeDurumu(session).then(
      (d) => canli && setDurum(d),
      // Özet okunamazsa ana sayfa onsuz çalışır; Eğitimler ekranı hatayı gösterir.
      () => undefined,
    );
    return () => {
      canli = false;
    };
  }, [session, onLearning]);
  // Son ders profilde durur (0.8.7C); eski sürümden kalan kayıt yalnız yedek olarak okunur.
  const last =
    (durum && sonDersler(durum)[0]?.lessonId) ??
    localStorage.getItem(`lesson-${active?.id}`);
  const unsaved = readUnsaved();

  useEffect(() => {
    getVersion().then(
      (value) => setVersion(surumYazisi(value)),
      () => setVersion("Sürüm okunamadı"),
    );
  }, []);

  async function checkSystem() {
    setStatus("checking");
    try {
      const reply = await invoke<unknown>("system_check");
      setStatus(reply === "praxbyte:ok" ? "connected" : "unexpected");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <Shell
      screen="home"
      onTour={onTour}
      trail={["Ana sayfa"]}
      unsavedFiles={readUnsaved}
      onNavigate={(screen) => {
        if (screen === "editor") onOpenEditor();
        if (screen === "notes") onOpenNotes();
        if (screen === "lessons") onOpenLessons();
        if (screen === "lab") onOpenLab();
      }}
      status={
        <>
          <span>PraxByte {version}</span>
          <span className="pb-status-push" />
          <span>F11 tam ekran · Esc çıkış paneli</span>
        </>
      }
    >
      <div className="pb-home">
        <section className="pb-hero" aria-labelledby="pb-home-title">
          <img src={logo} width="64" height="64" alt="" />
          <div>
            <h1 ref={title} tabIndex={-1} id="pb-home-title">
              PraxByte
            </h1>
            <p>Kişisel yazılım laboratuvarına hoş geldin.</p>
          </div>
        </section>
        <div className="pb-actions">
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={() =>
              learn?.(last ?? "asm8086.a00-program-ve-islemci", !!last)
            }
          >
            {last ? "Kaldığım yerden devam et" : "Öğrenmeye başla"}
          </button>
          <button type="button" className="pb-button" onClick={onOpenLessons}>
            Eğitimler
          </button>
          <button type="button" className="pb-button" onClick={onOpenLab}>
            Assembly laboratuvarı
          </button>
          {onOpenCppLab && (
            <button type="button" className="pb-button" onClick={onOpenCppLab}>
              C++ laboratuvarı
            </button>
          )}
          {onOpenSql && (
            <button type="button" className="pb-button" onClick={onOpenSql}>
              Görsel SQL ortamı
            </button>
          )}
          <button type="button" className="pb-button" onClick={onOpenNotes}>
            Not defterim
          </button>
        </div>
        {!active && (
          <p className="pb-notice pb-notice-warn">
            Profilsiz kullanımda kodun kalıcı olarak kaydedilmez.
          </p>
        )}
        {backupError && (
          <p className="pb-notice pb-notice-warn" role="alert">
            Otomatik yedek alınamadı. {backupError} Ayrıntılar Ayarlar içindeki
            Yedekler bölümünde.
          </p>
        )}
        {lastDocument && (
          <section
            className="pb-card pb-resume"
            aria-labelledby="pb-resume-title"
          >
            <div className="pb-card-icon">
              <Icon name="code" size={22} />
            </div>
            <div>
              <h2 id="pb-resume-title">Kaldığın yerden devam et</h2>
              <p>
                {lastDocument.replace(/-([^-]+)$/, ".$1")} ·{" "}
                {EDITOR_LABELS[settings.editor.kind]}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenEditor}
              className="pb-button pb-button-primary"
            >
              Devam et <Icon name="next" size={16} />
            </button>
          </section>
        )}
        {durum && session && onLearning && (
          <Suspense fallback={null}>
            <CalismaOzeti
              session={session}
              durum={durum}
              onBolum={onLearning}
              onProje={(id) => onOpenProject?.(id)}
            />
          </Suspense>
        )}
        <div className="pb-home-grid">
          <section className="pb-card" aria-labelledby="pb-lab-title">
            <div className="pb-card-icon" aria-hidden="true">
              <Icon name="code" size={22} />
            </div>
            <h2 id="pb-lab-title">Kod laboratuvarı</h2>
            <p>
              C++, 8086 Assembly, Python, JavaScript ve SQL örnek dosyaları.
              Satır açıklamaları ve 8086 adım gösterimiyle.
            </p>
            <p className="pb-card-meta">
              {EDITOR_LABELS[settings.editor.kind]} ·{" "}
              {THEME_LABELS[settings.editor.theme]}
            </p>
            {unsaved.length > 0 && (
              <p className="pb-card-meta" data-state="warn">
                Bu oturumda değişen dosyalar: {unsaved.join(", ")}
              </p>
            )}
            <button
              type="button"
              className="pb-button pb-button-primary pb-card-action"
              onClick={onOpenEditor}
            >
              Kod editörünü aç <Icon name="next" size={16} />
            </button>
          </section>
          <section className="pb-card" aria-labelledby="pb-system-title">
            <div className="pb-card-icon" aria-hidden="true">
              <Icon name="check" size={22} />
            </div>
            <h2 id="pb-system-title">Sistem durumu</h2>
            <p>Uygulamanın düzgün çalıştığını denetler.</p>
            <button
              type="button"
              className="pb-button pb-card-action"
              disabled={status === "checking"}
              onClick={checkSystem}
              aria-describedby="result"
            >
              Sistemi kontrol et
            </button>
            <output id="result" data-state={status} aria-live="polite">
              {messages[status]}
            </output>
          </section>
        </div>
      </div>
    </Shell>
  );
}
