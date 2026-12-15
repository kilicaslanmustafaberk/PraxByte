import { useRef } from "react";

interface SplitterProps {
  /** "vertical": sol-sağ ayırır (genişlik), "horizontal": üst-alt ayırır (yükseklik). */
  orientation: "vertical" | "horizontal";
  label: string;
  controls: string;
  value: number;
  min: number;
  max: number;
  /** Fareyle sürüklemede yön: panel ayırıcının hangi tarafında? */
  panelSide: "before" | "after";
  onChange: (size: number) => void;
}

/**
 * Klavyeyle erişilebilir panel ayırıcı (WAI-ARIA "window splitter").
 * Ok tuşları 16 px, Shift ile 64 px; Home en küçük, End en büyük boyut.
 */
export function Splitter(props: SplitterProps) {
  const { orientation, label, controls, value, min, max, panelSide, onChange } =
    props;
  const drag = useRef<{ start: number; size: number } | null>(null);
  const horizontal = orientation === "horizontal";

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { start: horizontal ? e.clientY : e.clientX, size: value };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const delta = (horizontal ? e.clientY : e.clientX) - drag.current.start;
    onChange(drag.current.size + (panelSide === "before" ? delta : -delta));
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 64 : 16;
    const grow = panelSide === "before" ? 1 : -1;
    let next: number | null = null;
    if (e.key === (horizontal ? "ArrowDown" : "ArrowRight"))
      next = value + step * grow;
    if (e.key === (horizontal ? "ArrowUp" : "ArrowLeft"))
      next = value - step * grow;
    if (e.key === "Home") next = min;
    if (e.key === "End") next = max;
    if (next !== null) {
      e.preventDefault();
      onChange(next);
    }
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: <hr> odaklanabilir ayırıcı olarak kullanılamaz
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-controls={controls}
      aria-orientation={horizontal ? "horizontal" : "vertical"}
      aria-valuenow={Math.round(value)}
      aria-valuemin={Math.round(min)}
      aria-valuemax={Math.round(max)}
      className={`pb-splitter pb-splitter-${orientation}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
    />
  );
}
