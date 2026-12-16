import { useEffect, useRef, useState } from "react";
import { Dialog } from "../ui/Dialog";
import { Icon } from "../ui/icons";
import { exitApp, minimizeWindow } from "./platform";
import { flushSettings } from "./settingsStore";

interface ExitDialogProps {
  unsavedFiles: string[];
  onContinue: () => void;
  onSettings: () => void;
  onExit?: () => void;
}

/**
 * Çıkış paneli (K26). ESC "Devam et" ile aynıdır. Kaydedilmemiş kod varsa açıkça uyarır ve
 * çıkmadan önce ikinci kez sorar.
 */
export function ExitDialog({
  unsavedFiles,
  onContinue,
  onSettings,
  onExit,
}: ExitDialogProps) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const hasUnsaved = unsavedFiles.length > 0;
  const body = useRef<HTMLDivElement>(null);

  // Adım değişince odak o adımın güvenli düğmesine (Devam et / Vazgeç) taşınır.
  // biome-ignore lint/correctness/useExhaustiveDependencies: yalnız adım değişiminde çalışır
  useEffect(() => {
    body.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, [confirming]);

  const exit = async () => {
    if (onExit) {
      onContinue();
      onExit();
      return;
    }
    setBusy(true);
    await flushSettings().catch(() => undefined);
    await exitApp();
  };

  return (
    <Dialog titleId="pb-exit-title" className="pb-exit" onClose={onContinue}>
      <div ref={body}>
        {!confirming ? (
          <>
            <h2 id="pb-exit-title">PraxByte'tan çıkmak istiyor musun?</h2>
            {hasUnsaved ? (
              <div className="pb-notice pb-notice-warn" role="note">
                <Icon name="warning" size={18} />
                <p>
                  Kaydedilmemiş kod var:{" "}
                  <strong>{unsavedFiles.join(", ")}</strong>. Kalıcı kayıt
                  kapalı. Uygulama kapanınca bu değişiklikler silinir.
                </p>
              </div>
            ) : (
              <p className="pb-dialog-text">
                Çıkmadan önce bekleyen kayıtlar kontrol edilir.
              </p>
            )}
            <div className="pb-exit-actions">
              <button
                type="button"
                className="pb-button pb-button-primary"
                data-autofocus
                onClick={onContinue}
              >
                Devam et
              </button>
              <button type="button" className="pb-button" onClick={onSettings}>
                <Icon name="settings" size={16} /> Ayarlar
              </button>
              <button
                type="button"
                className="pb-button"
                onClick={() => {
                  onContinue();
                  void minimizeWindow();
                }}
              >
                <Icon name="desktop" size={16} /> Masaüstüne dön
              </button>
              <button
                type="button"
                className="pb-button pb-button-danger"
                disabled={busy}
                onClick={() => (hasUnsaved ? setConfirming(true) : void exit())}
              >
                <Icon name="exit" size={16} /> Uygulamadan çık
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 id="pb-exit-title">Kaydedilmemiş kod silinecek</h2>
            <div className="pb-notice pb-notice-warn" role="note">
              <Icon name="warning" size={18} />
              <p>
                <strong>{unsavedFiles.join(", ")}</strong> dosyasındaki
                değişiklikler kaydedilmedi. Çıkarsan geri getirilemez.
              </p>
            </div>
            <div className="pb-exit-actions pb-exit-actions-row">
              <button
                type="button"
                className="pb-button pb-button-primary"
                data-autofocus
                onClick={() => setConfirming(false)}
              >
                Vazgeç
              </button>
              <button
                type="button"
                className="pb-button pb-button-danger"
                disabled={busy}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.preventDefault();
                }}
                onClick={() => void exit()}
              >
                Kaydetmeden çık
              </button>
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}
