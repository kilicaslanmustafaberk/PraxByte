import { useLayoutEffect } from "react";
import { cev } from "./dil";
import { Dialog } from "./ui/Dialog";

export const firstLesson = "asm8086.a00-program-ve-islemci";
export const steps = [
  [
    ".pb-hero",
    cev("Ana ekran"),
    cev("Çalışmaya buradan başlayabilir veya son dersine dönebilirsin."),
  ],
  [
    ".pb-rail",
    cev("Üst menü"),
    cev(
      "Bölümler arasında buradan geçersin. İstersen menüyü daraltıp yalnız simgeleri bırakabilirsin.",
    ),
  ],
  [
    cev('[aria-label="Eğitimler"]'),
    cev("Eğitimler"),
    cev("Bütün eğitimler bu düğmede."),
  ],
  [
    ".pb-egitim-karti",
    cev("Eğitim seç"),
    cev(
      "Her eğitimin kendi merkezi var. Kartı açınca dersleri, öğrenme haritasını ve projeleri görürsün.",
    ),
  ],
  [
    ".pb-lesson-why",
    cev("Anlatım"),
    cev("Önce dersin amacını oku. Başlıkları açarak ayrıntıları incele."),
  ],
  [
    ".pb-ex",
    cev("Alıştırmalar"),
    cev("Yanıtını kontrol et, gerekirse ipucundan yararlan."),
  ],
  [
    cev('[aria-label="Kod editörü"]'),
    cev("Kod editörü"),
    cev("Editörde kod yazabilir ve taslaklarına dönebilirsin."),
  ],
  [
    '[aria-label="Laboratuvarlar"]',
    cev("Laboratuvarlar"),
    cev(
      "8086 programını adımla, C++ örneklerini çalıştır, SQL sorgusunun sonucunu adım adım izle.",
    ),
  ],
  [
    '[aria-label="Not defterim"]',
    cev("Not defterim"),
    cev("Öğrendiklerini kendi cümlelerinle profiline kaydet."),
  ],
  [
    cev('[aria-label="Yardım ve kısayollar"]'),
    cev("Profil, ayarlar ve yardım"),
    cev("Profilini, ayarları ve bu turu üst bölümden açabilirsin."),
  ],
] as const;

export function Guide({
  index,
  count,
  step,
  close,
  back,
  next,
  label = "İleri",
  disabled = false,
}: {
  index: number;
  count: number;
  step: readonly string[];
  close: () => void;
  back?: () => void;
  next: () => void;
  label?: string;
  disabled?: boolean;
}) {
  const [selector, title, body] = step;
  useLayoutEffect(() => {
    let frame = 0,
      last = "";
    function place() {
      const box = document.querySelector<HTMLElement>(".pb-guide");
      const el = selector
        ? document.querySelector<HTMLElement>(selector)
        : null;
      if (box && el) {
        const key = [
          innerWidth,
          innerHeight,
          box.offsetHeight,
          el.offsetWidth,
          el.offsetHeight,
        ].join("/");
        if (key !== last) {
          el.scrollIntoView({ block: "nearest", inline: "nearest" });
          last = key;
        }
        const r = el.getBoundingClientRect(),
          w = box.offsetWidth,
          h = box.offsetHeight;
        const x =
          r.right + w + 24 < innerWidth
            ? r.right + 12
            : r.left > w + 24
              ? r.left - w - 12
              : r.left;
        const y =
          r.bottom + h + 24 < innerHeight
            ? r.bottom + 12
            : r.top > h + 24
              ? r.top - h - 12
              : r.top;
        Object.assign(box.style, {
          margin: "0",
          left: Math.max(10, Math.min(x, innerWidth - w - 10)) + "px",
          top: Math.max(10, Math.min(y, innerHeight - h - 10)) + "px",
        });
        const mark = box.querySelector<HTMLElement>(".pb-guide-mark");
        if (mark)
          Object.assign(mark.style, {
            left: r.left + "px",
            top: r.top + "px",
            width: r.width + "px",
            height: r.height + "px",
          });
      }
      frame = requestAnimationFrame(place);
    }
    place();
    return () => cancelAnimationFrame(frame);
  }, [selector]);
  return (
    <Dialog titleId="guide-title" className="pb-guide" onClose={close}>
      <div className="pb-guide-mark" />
      <div aria-live="polite">
        <small>
          {index + 1} / {count}
        </small>
        <h2 id="guide-title">{title}</h2>
        <p>{body}</p>
      </div>
      <div className="pb-actions">
        {back && (
          <button type="button" className="pb-button" onClick={back}>
            {cev("Geri")}
          </button>
        )}
        <button
          type="button"
          data-autofocus
          className="pb-button pb-button-primary"
          disabled={disabled}
          onClick={next}
        >
          {label}
        </button>
        <button type="button" className="pb-button" onClick={close}>
          {cev("Öğreticiyi geç")}
        </button>
        <button
          type="button"
          aria-label={cev("Kapat")}
          className="pb-button"
          onClick={close}
        >
          ×
        </button>
      </div>
    </Dialog>
  );
}
