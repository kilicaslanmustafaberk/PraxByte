import { useEffect, useRef } from "react";
import { modalOpen } from "./escape";

/**
 * Laboratuvarların ortak çalıştırma tuşları (0.9.8): F5 çalıştırır, Shift+F5 durdurur. Editörden önce
 * işlenir. Ctrl+S ve sayfanın yenilenmesini önlemek uygulama kabuğunun (Shell) işidir.
 */
export function useLabKisayollari(p: {
  calistir: () => void;
  durdur?: () => void;
  calisiyor?: boolean;
}) {
  const son = useRef(p);
  son.current = p;
  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      if (e.key !== "F5" || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      if (e.repeat || modalOpen()) return;
      const { calistir, durdur, calisiyor } = son.current;
      if (e.shiftKey) {
        if (calisiyor !== false) durdur?.();
      } else if (!calisiyor) calistir();
    };
    window.addEventListener("keydown", tus, true);
    return () => window.removeEventListener("keydown", tus, true);
  }, []);
}
