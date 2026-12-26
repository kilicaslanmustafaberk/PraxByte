import { useEffect, useState } from "react";
import { metinler } from "../dil";
import { Icon } from "../ui/icons";
import { useBaglam, useYardimAcik, yardimAc } from "./baglam";
import "./ogretmen.css";

/** Üst çubuktaki düğme. */
export function YardimDugmesi() {
  const acik = useYardimAcik();
  const m = metinler().ogretmen;
  return (
    <button
      type="button"
      className="pb-button pb-og-dugme"
      aria-expanded={acik}
      aria-controls="pb-ogretmen"
      title={m.ac}
      onClick={() => yardimAc(!acik)}
    >
      <Icon name="help" size={16} />
      <span>{m.dugme}</span>
    </button>
  );
}

/** Editörde kod seçilince beliren düğme (0.9.7). Seçim yalnız düğmeye basılınca panelde okunur. */
export function SecimDugmesi() {
  const acik = useYardimAcik();
  const baglam = useBaglam();
  const [yer, setYer] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (acik || !baglam?.secim || baglam.sinav) return setYer(null);
    const bak = (e: Event) => {
      const h = e.target;
      if (!(h instanceof Element) || h.closest(".pb-secim-sor")) return;
      if (!h.closest(".cm-editor, .monaco-editor")) return setYer(null);
      // Editör seçimi olaydan hemen sonra yazar.
      setTimeout(() => {
        if ((baglam.secim?.() ?? "").trim().length < 3) return setYer(null);
        const k = h.closest(".cm-editor, .monaco-editor") as Element;
        const r = k.getBoundingClientRect();
        const x = e instanceof MouseEvent ? e.clientX : r.right - 190;
        const y = e instanceof MouseEvent ? e.clientY + 14 : r.top + 10;
        setYer({
          x: Math.min(Math.max(8, x), window.innerWidth - 190),
          y: Math.min(y, window.innerHeight - 48),
        });
      }, 30);
    };
    document.addEventListener("pointerup", bak);
    document.addEventListener("keyup", bak);
    return () => {
      document.removeEventListener("pointerup", bak);
      document.removeEventListener("keyup", bak);
    };
  }, [acik, baglam]);
  if (!yer) return null;
  return (
    <button
      type="button"
      className="pb-secim-sor"
      style={{ left: yer.x, top: yer.y }}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => {
        setYer(null);
        yardimAc(true);
      }}
    >
      {metinler().ogretmen.secimSor}
    </button>
  );
}
