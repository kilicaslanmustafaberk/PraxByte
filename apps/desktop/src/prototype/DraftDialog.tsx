import { useRef, useState } from "react";
import { cev } from "../dil";
import { type KopyaSonucu, recoveryCopy } from "../profile/api";
import { Dialog } from "../ui/Dialog";

export type LeaveKind = "exit" | "profile";
export const kopyaMetni = (s: KopyaSonucu): string =>
  ({
    yazildi: cev("Kurtarma kopyası oluşturuldu. Asıl kayıt hâlâ bekliyor."),
    iptal: cev("Dosya seçimi iptal edildi."),
    "secici-acilmadi": cev(
      "Windows kaydetme penceresi açılamadı. Metni panoya kopyalayabilirsin.",
    ),
    "gecersiz-konum": cev(
      "Bu konuma kaydedilemez. Bilgisayarındaki bir klasörü seç ve adı .txt ile bitir.",
    ),
    "dosya-var": cev(
      "Bu adda bir dosya var; üzerine yazılmadı. Yeni bir ad seç.",
    ),
    "izin-yok": cev("Bu klasöre yazma iznin yok. Başka bir klasör seç."),
    "disk-dolu": cev(
      "Diskte yer kalmadığı için kopya oluşturulamadı. Başka bir disk seç.",
    ),
    yazilamadi: cev(
      "Kopya oluşturulamadı. Yazılabilir bir klasörde yeni bir .txt adı seç.",
    ),
  })[s];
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
  noun = "kod",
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
  /** 0.6C.4: not defteri aynı pencereyi "not" metinleriyle kullanır. */
  noun?: "kod" | "not";
}) {
  const isNote = noun === "not";
  const [confirm, setConfirm] = useState<LeaveKind | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  // Aynı anda iki dosya seçici açılmaz.
  const suruyor = useRef(false);
  const [kopya, setKopya] = useState<KopyaSonucu | null>(null);
  const copy = async (disk: boolean) => {
    if (suruyor.current) return;
    suruyor.current = true;
    setBusy(true);
    try {
      const text = code();
      if (disk) {
        const { sonuc } = await recoveryCopy(text);
        setNote(kopyaMetni(sonuc));
        setKopya(sonuc);
      } else {
        await navigator.clipboard.writeText(text);
        setNote(
          cev(
            "{0} panoya kopyalandı. Asıl kayıt hâlâ bekliyor.",
            isNote ? cev("Not") : cev("Kod"),
          ),
        );
      }
    } catch {
      setNote(
        disk
          ? cev(
              "Kopya oluşturulamadı. Yazılabilir bir klasörde yeni bir .txt adı seç.",
            )
          : cev(
              "Panoya kopyalanamadı. {0} elle kopyalayabilirsin.",
              isNote ? cev("Notu ekrandan") : cev("Kodu editörden"),
            ),
      );
    } finally {
      suruyor.current = false;
      setBusy(false);
    }
  };
  const label = (kind: LeaveKind) =>
    kind === "exit"
      ? cev("Kaydetmeden çık")
      : cev("Kaydetmeden profil değiştir");
  return (
    <Dialog
      key={confirm ?? "ask"}
      titleId="pb-draft-title"
      className="pb-exit"
      onClose={onCancel}
    >
      <h2 id="pb-draft-title">
        {restore
          ? cev("Orijinal örneğe dönülsün mü?")
          : confirm
            ? cev("Kaydedilmemiş değişiklikler silinecek")
            : cev("Kaydedilemedi")}
      </h2>
      <p className="pb-dialog-text">
        <strong>{confirm ? lostFiles.join(", ") : file}</strong>{" "}
        {restore
          ? cev("için yaptığın değişiklikler silinecek.")
          : confirm
            ? cev(
                "için son başarılı kayıttan sonraki değişiklikler kaybolacak. Bu işlem geri alınamaz.",
              )
            : cev(
                "kaydedilemedi. {0} duruyor. Boş alanı ve yazma izinlerini kontrol edip yeniden deneyebilirsin.",
                isNote ? cev("Notun ekranda") : cev("Kodun editörde"),
              )}
      </p>
      {!restore && !confirm && (
        <>
          <p className="pb-dialog-text">
            {cev(
              "Farklı kaydet, yeni bir .txt kopyası oluşturur. Pano ve kopya profil dışında okunabilir.",
            )}
          </p>
          <p role="status" data-kopya={kopya ?? undefined}>
            {note}
          </p>
        </>
      )}
      <div className="pb-exit-actions">
        <button
          type="button"
          className="pb-button"
          data-autofocus
          onClick={onCancel}
        >
          {cev("Vazgeç")}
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
            {confirm ? label(confirm) : cev("Geri yükle")}
          </button>
        ) : (
          <>
            <button
              type="button"
              className="pb-button pb-button-primary"
              disabled={busy}
              onClick={onRetry}
            >
              {cev("Yeniden dene")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={busy}
              onClick={() => void copy(false)}
            >
              {isNote ? cev("Notu panoya kopyala") : cev("Kodu panoya kopyala")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={busy}
              onClick={() => void copy(true)}
            >
              {cev("Farklı kaydet")}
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
