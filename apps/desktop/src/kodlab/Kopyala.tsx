import { useEffect, useState } from "react";
import { cev } from "../dil";

/** Verilen metni panoya kopyalar ve sonucu düğmenin üstünde söyler. */
export function Kopyala(p: { metin: () => string; ad?: string }) {
  const [oldu, setOldu] = useState<boolean | null>(null);
  useEffect(() => {
    if (oldu === null) return;
    const t = window.setTimeout(() => setOldu(null), 2500);
    return () => window.clearTimeout(t);
  }, [oldu]);
  return (
    <button
      type="button"
      className="pb-metin-dugme"
      onClick={() =>
        navigator.clipboard.writeText(p.metin()).then(
          () => setOldu(true),
          () => setOldu(false),
        )
      }
    >
      <span aria-live="polite">
        {oldu === null
          ? (p.ad ?? cev("Çıktıyı kopyala"))
          : oldu
            ? cev("Kopyalandı")
            : cev("Kopyalanamadı")}
      </span>
    </button>
  );
}
