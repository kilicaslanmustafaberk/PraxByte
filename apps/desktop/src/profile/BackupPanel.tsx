import { useCallback, useEffect, useState } from "react";
import { hataMetni } from "../app/hataMetni";
import { cev } from "../dil";
import {
  BACKUP_LABELS,
  type Backup,
  createBackup,
  dateText,
  deleteBackup,
  listBackups,
  restoreBackup,
  sizeText,
} from "./backup";
import { clearBackupError, useProfileState } from "./store";

interface BackupPanelProps {
  profileId: string;
  /** Yedek alma ve silme yalnız açık profilde yapılır; kurtarma ekranında yalnız geri yükleme var. */
  recover?: boolean;
  /** Geri yüklemeyi engelleyen durumun açıklaması; yoksa geri yükleme açıktır. */
  blocked?: string;
  onRestored: () => Promise<void> | void;
}

type Pending = { action: "restore" | "delete"; name: string };

/** Yedek listesi, elle yedek alma ve geri yükleme (0.7.14B). */
export function BackupPanel(props: BackupPanelProps) {
  const { session, backupError } = useProfileState();
  const [list, setList] = useState<Backup[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);

  const refresh = useCallback(async () => {
    try {
      setList(await listBackups(props.profileId));
    } catch (e) {
      setList([]);
      setError(hataMetni(e));
    }
  }, [props.profileId]);
  useEffect(() => void refresh(), [refresh]);

  const run = async (label: string, work: () => Promise<string>) => {
    setBusy(label);
    setDone(null);
    setError(null);
    setPending(null);
    try {
      setDone(await work());
    } catch (e) {
      setError(hataMetni(e));
    }
    await refresh();
    setBusy(null);
  };

  const create = () =>
    run(cev("Yedek alınıyor…"), async () => {
      if (!session) throw new Error("Açık profil yok.");
      await createBackup(session, false);
      clearBackupError();
      return cev("Yedek alındı ve doğrulandı.");
    });
  const confirm = () => {
    if (!pending) return;
    const { action, name } = pending;
    if (action === "delete")
      void run("Yedek siliniyor…", async () => {
        if (!session) throw new Error("Açık profil yok.");
        await deleteBackup(session, name);
        return cev("Yedek silindi.");
      });
    else
      void run(cev("Geri yükleniyor…"), async () => {
        await restoreBackup(props.profileId, name);
        await props.onRestored();
        return cev("Yedek geri yüklendi.");
      });
  };

  const newest = list?.find((b) => b.saglam);
  return (
    <div className="pb-backup">
      {!props.recover && (
        <>
          <p className="pb-field-note">
            {cev(
              "Profilin değiştiyse günde bir kez kendiliğinden yedeklenir ve son üç sağlam otomatik yedek tutulur. Kendi aldığın yedekler sen silene kadar kalır. Yedekler bu bilgisayardadır ve şifreli değildir; disk arızasına karşı koruma sağlamaz.",
            )}
          </p>
          <div className="pb-inline-actions">
            <button
              type="button"
              className="pb-button pb-button-primary"
              disabled={busy !== null || !session}
              onClick={() => void create()}
            >
              {cev("Şimdi yedekle")}
            </button>
            <span>
              {newest
                ? cev("Son yedek: {0}", dateText(newest.zaman))
                : list && cev("Henüz yedek yok.")}
            </span>
          </div>
        </>
      )}
      <p role="status" className="pb-field-note">
        {busy ?? done ?? ""}
      </p>
      {(error ?? backupError) && (
        <p className="pb-field-error" role="alert">
          {error ?? cev("Son otomatik yedekleme başarısız: {0}", backupError)}
        </p>
      )}
      {props.recover && list?.length === 0 && !error && (
        <p>{cev("Bu profil için alınmış yedek bulunamadı.")}</p>
      )}
      {props.blocked && list && list.length > 0 && (
        <p className="pb-field-note" role="note">
          {props.blocked}
        </p>
      )}
      {list && list.length > 0 && (
        <ul className="pb-backup-list">
          {list.map((b) => (
            <li key={b.ad}>
              <div>
                <strong>{dateText(b.zaman)}</strong>
                <small>
                  {BACKUP_LABELS[b.tur]} · {sizeText(b.boyut)} ·{" "}
                  {b.saglam ? (
                    cev("Sağlam")
                  ) : (
                    <span className="pb-backup-bad">
                      {cev("Bozuk, geri yüklenemez")}
                    </span>
                  )}
                </small>
              </div>
              <div className="pb-inline-actions">
                <button
                  type="button"
                  className="pb-button"
                  disabled={
                    busy !== null || !b.saglam || props.blocked !== undefined
                  }
                  aria-label={cev("{0} yedeğini geri yükle", dateText(b.zaman))}
                  onClick={() => setPending({ action: "restore", name: b.ad })}
                >
                  {cev("Geri yükle")}
                </button>
                {!props.recover && b.tur !== "otomatik" && (
                  <button
                    type="button"
                    className="pb-button"
                    disabled={busy !== null}
                    aria-label={cev("{0} yedeğini sil", dateText(b.zaman))}
                    onClick={() => setPending({ action: "delete", name: b.ad })}
                  >
                    {cev("Sil")}
                  </button>
                )}
              </div>
              {pending?.name === b.ad && (
                <div
                  className="pb-notice pb-notice-warn pb-backup-confirm"
                  role="alert"
                >
                  <p>
                    {pending.action === "restore"
                      ? cev(
                          "Dersler, notlar, kodlar ve projeler bu yedekteki hâline döner. Şimdiki hâlin silinmez, “Geri yükleme öncesi” adıyla bu listede kalır.",
                        )
                      : cev("Bu yedek kalıcı olarak silinecek.")}
                  </p>
                  <div className="pb-inline-actions">
                    <button
                      type="button"
                      className="pb-button pb-button-primary"
                      onClick={() => setPending(null)}
                    >
                      {cev("Vazgeç")}
                    </button>
                    <button
                      type="button"
                      className="pb-button pb-button-danger"
                      onClick={confirm}
                    >
                      {pending.action === "restore"
                        ? cev("Bu yedeğe dön")
                        : cev("Kalıcı olarak sil")}
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
