import { getVersion } from "@tauri-apps/api/app";
import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "react";
import { surumYazisi } from "./surum";

const messages = {
  idle: "",
  checking: "Denetleniyor…",
  connected: "Her şey yolunda. Uygulamanın bölümleri birbiriyle konuşuyor.",
  unexpected: "Beklenmeyen bir yanıt alındı. Uygulamayı kapatıp yeniden aç.",
  failed:
    "PraxByte’ın çalışma bölümü yanıt vermedi. Uygulamayı kapatıp yeniden aç.",
};

/** Ayarlar içindeki yardım ve tanılama bölümü (0.9.1): sürüm ve sistem denetimi. */
export function Tanilama() {
  const [version, setVersion] = useState("Sürüm okunuyor…");
  const [status, setStatus] = useState<keyof typeof messages>("idle");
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
    <>
      <h3>Sürüm</h3>
      <p>{`PraxByte ${version}`}</p>
      <h3>Sistem durumu</h3>
      <p>
        Bir şey beklediğin gibi çalışmıyorsa uygulamanın bölümlerini buradan
        denetleyebilirsin.
      </p>
      <button
        type="button"
        className="pb-button"
        disabled={status === "checking"}
        onClick={checkSystem}
        aria-describedby="result"
      >
        Sistemi kontrol et
      </button>
      <output
        id="result"
        className="pb-tanilama"
        data-state={status}
        aria-live="polite"
      >
        {messages[status]}
      </output>
      <p className="pb-field-note">
        Klavye kısayolları ve uygulama turu, sol alttaki Yardım düğmesindedir.
      </p>
    </>
  );
}
