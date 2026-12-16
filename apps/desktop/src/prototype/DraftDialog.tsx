import { useState } from "react";
import { recoveryCopy } from "../profile/api";
import { Dialog } from "../ui/Dialog";

export type LeaveKind = "exit" | "profile";
export function DraftDialog({
  file,
  lostFiles,
  code,
  restore,
  leave,
  profile,
  onCancel,
  onRetry,
  onDiscard,
}: {
  file: string;
  lostFiles: string[];
  code: () => string;
  restore: boolean;
  leave?: LeaveKind;
  profile: boolean;
  onCancel: () => void;
  onRetry: () => void;
  onDiscard: (action: LeaveKind) => void;
}) {
  const [confirm, setConfirm] = useState<LeaveKind | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const copy = async (disk: boolean) => {
    setBusy(true);
    try {
      const text = code();
      if (disk) {
        const written = await recoveryCopy(text);
        setNote(
          written
            ? "Kurtarma kopyası oluşturuldu. Asıl kayıt hâlâ bekliyor."
            : "Dosya seçimi iptal edildi.",
        );
      } else {
        await navigator.clipboard.writeText(text);
        setNote("Kod panoya kopyalandı. Asıl kayıt hâlâ bekliyor.");
      }
    } catch {
      setNote(
        disk
          ? "Kopya oluşturulamadı. Yazılabilir bir klasörde yeni bir .txt adı seç."
          : "Panoya kopyalanamadı. Kodu editörden elle kopyalayabilirsin.",
      );
    } finally {
      setBusy(false);
    }
  };
  const label = (kind: LeaveKind) =>
    kind === "exit" ? "Kaydetmeden çık" : "Kaydetmeden profil değiştir";
  return (
    <Dialog
      key={confirm ?? "ask"}
      titleId="pb-draft-title"
      className="pb-exit"
      onClose={onCancel}
    >
      <h2 id="pb-draft-title">
        {restore
          ? "Orijinal örneğe dönülsün mü?"
          : confirm
            ? "Kaydedilmemiş değişiklikler silinecek"
            : "Kaydedilemedi"}
      </h2>
      <p className="pb-dialog-text">
        <strong>{confirm ? lostFiles.join(", ") : file}</strong>{" "}
        {restore
          ? "için yaptığın değişiklikler silinecek."
          : confirm
            ? "için son başarılı kayıttan sonraki değişiklikler kaybolacak. Bu işlem geri alınamaz."
            : "kaydedilemedi. Kodun editörde duruyor. Boş alanı ve yazma izinlerini kontrol edip yeniden deneyebilirsin."}
      </p>
      {!restore && !confirm && (
        <>
          <p className="pb-dialog-text">
            Farklı kaydet, yeni bir .txt kopyası oluşturur. Pano ve kopya profil
            dışında okunabilir.
          </p>
          <p role="status">{note}</p>
        </>
      )}
      <div className="pb-exit-actions">
        <button
          type="button"
          className="pb-button"
          data-autofocus
          onClick={onCancel}
        >
          Vazgeç
        </button>
        {restore || confirm ? (
          <button
            type="button"
            className="pb-button pb-button-danger"
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault();
            }}
            onClick={() => (confirm ? onDiscard(confirm) : onRetry())}
          >
            {confirm ? label(confirm) : "Geri yükle"}
          </button>
        ) : (
          <>
            <button
              type="button"
              className="pb-button pb-button-primary"
              disabled={busy}
              onClick={onRetry}
            >
              Yeniden dene
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={busy}
              onClick={() => void copy(false)}
            >
              Kodu panoya kopyala
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={busy}
              onClick={() => void copy(true)}
            >
              Farklı kaydet
            </button>
            {(["exit", "profile"] as const)
              .filter(
                (k) => (profile || k === "exit") && (!leave || leave === k),
              )
              .map((k) => (
                <button
                  type="button"
                  key={k}
                  className="pb-button pb-button-danger"
                  disabled={busy}
                  onClick={() => setConfirm(k)}
                >
                  {label(k)}
                </button>
              ))}
          </>
        )}
      </div>
    </Dialog>
  );
}
