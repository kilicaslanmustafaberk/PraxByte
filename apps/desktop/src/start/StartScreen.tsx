import { getVersion } from "@tauri-apps/api/app";
import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "react";
import logo from "../../../../Marka/PraxByte.svg";
import type { EditorKind } from "../editor/types";

const messages = {
  idle: "",
  checking: "Bağlantı kontrol ediliyor…",
  connected: "Rust çekirdeği yanıt verdi. Bağlantı doğrulandı.",
  unexpected: "Beklenmeyen bir yanıt alındı. Bağlantı doğrulanamadı.",
  failed: "Rust çekirdeğine ulaşılamadı. Lütfen yeniden deneyin.",
};

interface StartScreenProps {
  /** Verilirse geliştirme amaçlı editör prototipi geçişi gösterilir. */
  onOpenEditor?: (kind: EditorKind) => void;
}

export function StartScreen({ onOpenEditor }: StartScreenProps) {
  const [version, setVersion] = useState("Sürüm okunuyor…");
  const [status, setStatus] = useState<keyof typeof messages>("idle");

  useEffect(() => {
    getVersion().then(
      (value) => setVersion(`v${value}`),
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
    <main className="start">
      <section aria-labelledby="name">
        <div className="mark">
          <img src={logo} width="92" height="92" alt="" />
        </div>
        <h1 id="name">PraxByte</h1>
        <p className="welcome">
          Kişisel yazılım laboratuvarınıza hoş geldiniz.
        </p>
        <button
          type="button"
          className="start-action"
          disabled={status === "checking"}
          onClick={checkSystem}
          aria-describedby="result"
        >
          <svg
            viewBox="0 0 24 24"
            width="21"
            height="21"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M2 12h5l3-8 4 16 3-8h5" />
          </svg>
          Sistemi kontrol et
        </button>
        <output id="result" data-state={status} aria-live="polite">
          {messages[status]}
        </output>
        {onOpenEditor && (
          <fieldset className="dev-entry">
            <legend>Geliştirme: editör karşılaştırma prototipi</legend>
            <button type="button" onClick={() => onOpenEditor("monaco")}>
              Monaco ile aç
            </button>
            <button type="button" onClick={() => onOpenEditor("codemirror")}>
              CodeMirror ile aç
            </button>
          </fieldset>
        )}
      </section>
      <footer>
        Geliştirme sürümü <span>{version}</span>
      </footer>
    </main>
  );
}
