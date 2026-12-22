import { lazy, Suspense, useLayoutEffect, useRef } from "react";
import { type Screen, Shell } from "../app/Shell";
import { useProfileState } from "../profile/store";
import { type EgitimBolumu, readUnsaved } from "../session";

// Ders kataloğunu ana ekran paketine katmamak için ayrı yüklenir.
const AnaIcerik = lazy(() => import("./AnaIcerik"));

const yok = () => {};

interface StartScreenProps {
  onNavigate: (screen: Screen) => void;
  /** Tanıtım turunda verilmez; düğmeler o sırada iş yapmaz. */
  learn?: (lesson: string, devam?: boolean) => void;
  onTour?: () => void;
  onOpenCppLab?: () => void;
  onOpenSql?: () => void;
  onEgitim?: (egitim: string) => void;
  onLearning?: (bolum: EgitimBolumu) => void;
  onOpenProject?: (id: string) => void;
}

/** Ana sayfa. Editör kodu yüklenmez; bellek bütçesi başlangıç ekranı için ölçülür. */
export function StartScreen(props: StartScreenProps) {
  const { onNavigate } = props;
  const title = useRef<HTMLHeadingElement>(null);
  // Profil formu kaldırılınca odak belge gövdesinde kalabilir.
  // Var olan menü, form veya diyalog odağını değiştirme.
  useLayoutEffect(() => {
    if (document.activeElement === document.body)
      title.current?.focus({ preventScroll: true });
  }, []);
  const { active, session, lastDocument, backupError } = useProfileState();
  return (
    <Shell
      screen="home"
      onTour={props.onTour}
      trail={["Ana sayfa"]}
      unsavedFiles={readUnsaved}
      onNavigate={onNavigate}
    >
      <div className="pb-home">
        <h1 ref={title} tabIndex={-1} id="pb-home-title">
          {active ? `Merhaba, ${active.displayName}` : "PraxByte’a hoş geldin"}
        </h1>
        {!active && (
          <p className="pb-notice pb-notice-warn">
            Profilsiz kullanımda kodun ve ilerlemen kalıcı olarak kaydedilmez.
          </p>
        )}
        {backupError && (
          <p className="pb-notice pb-notice-warn" role="alert">
            Otomatik yedek alınamadı. {backupError} Ayrıntılar Ayarlar içindeki
            Yedekler bölümünde.
          </p>
        )}
        <Suspense fallback={null}>
          <AnaIcerik
            key={active?.id}
            session={session ?? null}
            profilId={active?.id}
            sonDosya={lastDocument}
            learn={props.learn ?? yok}
            onEgitim={props.onEgitim ?? yok}
            onBolum={props.onLearning ?? yok}
            onTour={props.onTour}
            onOpenEditor={() => onNavigate("editor")}
            onOpenNotes={() => onNavigate("notes")}
            onOpenLab={() => onNavigate("lab")}
            onOpenLabs={() => onNavigate("labs")}
            onOpenCppLab={props.onOpenCppLab ?? yok}
            onOpenSql={props.onOpenSql ?? yok}
            onOpenProject={props.onOpenProject ?? yok}
          />
        </Suspense>
      </div>
    </Shell>
  );
}
