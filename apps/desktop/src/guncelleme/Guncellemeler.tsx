import { getVersion } from "@tauri-apps/api/app";
import { useEffect, useState } from "react";
import { surumYazisi } from "../app/surum";
import { cev } from "../dil";

/** Ayarlar → Güncellemeler (0131). Hizmet açılana kadar yalnız gerçek durumu söyler; çalışmayan düğme göstermez. */
export function Guncellemeler() {
  const [surum, setSurum] = useState(cev("Sürüm okunuyor…"));
  useEffect(() => {
    getVersion().then(
      (s) => setSurum(surumYazisi(s)),
      () => setSurum(cev("Sürüm okunamadı")),
    );
  }, []);
  return (
    <>
      <h3>{cev("Sürüm")}</h3>
      <p>{cev("PraxByte {0}", surum)}</p>
      <h3>{cev("Uygulama içinden güncelleme")}</h3>
      <p>
        {cev(
          "Bu özellik henüz açık değil. PraxByte şu anda kendiliğinden yeni sürüm aramaz.",
        )}
      </p>
      <p className="pb-field-note">
        {cev(
          "Açıldığında yeni sürümü önce sana soracak, dosyanın imzasını doğrulayacak ve kurmadan önce kayıtlarını tamamlayıp yedek alacak.",
        )}
      </p>
    </>
  );
}
