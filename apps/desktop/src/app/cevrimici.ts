import { useSyncExternalStore } from "react";

const dinle = (f: () => void) => {
  window.addEventListener("online", f);
  window.addEventListener("offline", f);
  return () => {
    window.removeEventListener("online", f);
    window.removeEventListener("offline", f);
  };
};

/** Windows'un bildirdiği bağlantı durumu. Ağa istek atılmaz; yanlış bildirilebileceği için indirme düğmesini kapatmaz. */
export const useCevrimici = () =>
  useSyncExternalStore(dinle, () => navigator.onLine);
