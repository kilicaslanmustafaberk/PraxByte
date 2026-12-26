import { getVersion } from "@tauri-apps/api/app";
import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "react";
import { CppPaketi } from "../cpplab/CppPaketi";
import { cev } from "../dil";
import { surumYazisi } from "./surum";

const messages = {
  idle: "",
  checking: "Denetleniyor…",
  connected: cev(
    "Her şey yolunda. Uygulamanın bölümleri birbiriyle konuşuyor.",
  ),
  unexpected: cev(
    "Beklenmeyen bir yanıt alındı. Uygulamayı kapatıp yeniden aç.",
  ),
  failed: cev(
    "PraxByte’ın çalışma bölümü yanıt vermedi. Uygulamayı kapatıp yeniden aç.",
  ),
};

/** Ayarlar içindeki yardım ve tanılama bölümü (0.9.1): sürüm ve sistem denetimi. */
export function Tanilama() {
  const [version, setVersion] = useState(cev("Sürüm okunuyor…"));
  const [status, setStatus] = useState<keyof typeof messages>("idle");
  useEffect(() => {
    getVersion().then(
      (value) => setVersion(surumYazisi(value)),
      () => setVersion(cev("Sürüm okunamadı")),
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
      <h3>{cev("Sürüm")}</h3>
      <p>{cev("PraxByte {0}", version)}</p>
      <h3>{cev("Sistem durumu")}</h3>
      <p>
        {cev(
          "Bir şey beklediğin gibi çalışmıyorsa uygulamanın bölümlerini buradan denetleyebilirsin.",
        )}
      </p>
      <button
        type="button"
        className="pb-button"
        disabled={status === "checking"}
        onClick={checkSystem}
        aria-describedby="result"
      >
        {cev("Sistemi kontrol et")}
      </button>
      <output
        id="result"
        className="pb-tanilama"
        data-state={status}
        aria-live="polite"
      >
        {messages[status]}
      </output>
      <CppPaketi />
      <p className="pb-field-note">
        {cev(
          "Klavye kısayolları ve uygulama turu, üst menüdeki Yardım düğmesindedir.",
        )}
      </p>
    </>
  );
}
