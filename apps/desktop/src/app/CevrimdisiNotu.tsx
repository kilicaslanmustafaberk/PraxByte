import { cev } from "../dil";
import { useCevrimici } from "./cevrimici";

/** Yalnız internet isteyen işlemin yanında görünür (0131, U08). */
export function CevrimdisiNotu() {
  return useCevrimici() ? null : (
    <p className="pb-field-note" role="status">
      {cev(
        "İnternet bağlantısı görünmüyor. İndirme için bağlantı gerekir; dersler ve laboratuvarlar internetsiz çalışmayı sürdürür.",
      )}
    </p>
  );
}
