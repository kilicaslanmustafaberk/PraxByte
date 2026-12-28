import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cev } from "../dil";
import { kaydiTamamla } from "../profile/ogrenciKaydi";
import { Dialog } from "../ui/Dialog";
import { Icon } from "../ui/icons";
import { uygulamadanCik } from "./cikis";
import { cikisAcildi } from "./pencereBekle";
import { minimizeWindow } from "./platform";

interface ExitDialogProps {
  unsavedFiles: string[];
  onContinue: () => void;
  onSettings: () => void;
  onExit?: () => void;
  /** Yazılamayan metin varken çıkılmaz; karar üst ekranda sorulur. */
  onKayitsiz: () => void;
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
  onKayitsiz,
}: ExitDialogProps) {
  useLayoutEffect(cikisAcildi, []);
  const suruyor = useRef(false);
  const acik = useRef(true);
  useEffect(() => {
    acik.current = true;
    return () => {
      acik.current = false;
    };
  }, []);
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
    // Aynı anda gelen iki tıklama tek çıkış başlatır.
    if (suruyor.current) return;
    suruyor.current = true;
    setBusy(true);
    const kalan = await kaydiTamamla();
    // Beklerken "Devam et" ya da Esc ile vazgeçildiyse çıkılmaz, yeni pencere de açılmaz.
    if (!acik.current) return;
    if (kalan.length > 0) return onKayitsiz();
    if (onExit) {
      onContinue();
      onExit();
      return;
    }
    await uygulamadanCik();
  };

  return (
    <Dialog titleId="pb-exit-title" className="pb-exit" onClose={onContinue}>
      <div ref={body}>
        {!confirming ? (
          <>
            <h2 id="pb-exit-title">
              {cev("PraxByte'tan çıkmak istiyor musun?")}
            </h2>
            {hasUnsaved ? (
              <div className="pb-notice pb-notice-warn" role="note">
                <Icon name="warning" size={18} />
                <p>
                  {cev("Kaydedilmemiş kod var:")}{" "}
                  <strong>{unsavedFiles.join(", ")}</strong>
                  {cev(
                    ". Kalıcı kayıt kapalı. Uygulama kapanınca bu değişiklikler silinir.",
                  )}
                </p>
              </div>
            ) : (
              <p className="pb-dialog-text">
                {cev("Çıkmadan önce bekleyen kayıtlar kontrol edilir.")}
              </p>
            )}
            <div className="pb-exit-actions">
              <button
                type="button"
                className="pb-button pb-button-primary"
                data-autofocus
                onClick={onContinue}
              >
                {cev("Devam et")}
              </button>
              <button type="button" className="pb-button" onClick={onSettings}>
                <Icon name="settings" size={16} /> {cev("Ayarlar")}
              </button>
              <button
                type="button"
                className="pb-button"
                onClick={() => {
                  onContinue();
                  void minimizeWindow();
                }}
              >
                <Icon name="desktop" size={16} /> {cev("Masaüstüne dön")}
              </button>
              <button
                type="button"
                className="pb-button pb-button-danger"
                disabled={busy}
                onClick={() => (hasUnsaved ? setConfirming(true) : void exit())}
              >
                <Icon name="exit" size={16} /> {cev("Uygulamadan çık")}
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 id="pb-exit-title">{cev("Kaydedilmemiş kod silinecek")}</h2>
            <div className="pb-notice pb-notice-warn" role="note">
              <Icon name="warning" size={18} />
              <p>
                <strong>{unsavedFiles.join(", ")}</strong>{" "}
                {cev(
                  "dosyasındaki değişiklikler kaydedilmedi. Çıkarsan geri getirilemez.",
                )}
              </p>
            </div>
            <div className="pb-exit-actions pb-exit-actions-row">
              <button
                type="button"
                className="pb-button pb-button-primary"
                data-autofocus
                onClick={() => setConfirming(false)}
              >
                {cev("Vazgeç")}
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
                {cev("Kaydetmeden çık")}
              </button>
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}
