import { type ReactNode, useEffect, useRef } from "react";

interface DialogProps {
  titleId: string;
  className?: string;
  /** ESC veya kapatma isteği. */
  onClose: () => void;
  children: ReactNode;
}

/**
 * Yerel <dialog> ile kip (modal) pencere. showModal arka planı etkileşime kapatır (inert),
 * odak pencere içinde kalır. İlk odak data-autofocus taşıyan öğeye verilir; kapanınca odak
 * açılmadan önceki öğeye döner. ESC yalnız bu pencereyi kapatır.
 */
export function Dialog({ titleId, className, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onCancel = (e: Event) => {
      e.preventDefault();
      close.current();
    };
    dialog.addEventListener("cancel", onCancel);
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      if (dialog.open) dialog.close();
      if (previous?.isConnected) previous.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={`pb-dialog ${className ?? ""}`}
      aria-labelledby={titleId}
    >
      {children}
    </dialog>
  );
}
