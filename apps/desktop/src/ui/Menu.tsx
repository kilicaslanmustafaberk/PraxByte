import {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { registerEscapeMenu } from "../app/escape";
import { Icon } from "./icons";

export type MenuItem =
  | {
      kind: "radio" | "check" | "action";
      label: string;
      checked?: boolean;
      disabled?: boolean;
      hint?: string;
      onSelect: () => void;
    }
  | { kind: "label"; label: string }
  | { kind: "separator" };

interface MenuButtonProps {
  label: string;
  /** Düğmede görünen içerik; verilmezse label yazılır. */
  children?: ReactNode;
  items: MenuItem[];
  className?: string;
  align?: "start" | "end";
}

/**
 * Klavyeyle kullanılabilir açılır menü (WAI-ARIA menu button). Ok tuşları gezinir, Enter ve
 * Boşluk seçer, ESC kapatır ve odağı düğmeye döndürür.
 */
export function MenuButton(props: MenuButtonProps) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();

  const close = useCallback((focusButton: boolean) => {
    setOpen(false);
    if (focusButton) button.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const unregister = registerEscapeMenu(() => close(true));
    const first = menu.current?.querySelector<HTMLElement>(
      '[role^="menuitem"]:not(:disabled)',
    );
    first?.focus();
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !button.current?.contains(t))
        close(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => {
      unregister();
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, close]);

  const onMenuKey = (e: React.KeyboardEvent) => {
    const items = [
      ...(menu.current?.querySelectorAll<HTMLElement>(
        '[role^="menuitem"]:not(:disabled)',
      ) ?? []),
    ];
    const i = items.indexOf(document.activeElement as HTMLElement);
    let next: HTMLElement | undefined;
    if (e.key === "ArrowDown") next = items[(i + 1) % items.length];
    if (e.key === "ArrowUp")
      next = items[(i - 1 + items.length) % items.length];
    if (e.key === "Home") next = items[0];
    if (e.key === "End") next = items[items.length - 1];
    if (next) {
      e.preventDefault();
      next.focus();
    }
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    }
    if (e.key === "Tab") close(false);
  };

  return (
    <div className={`pb-menu ${props.className ?? ""}`}>
      <button
        ref={button}
        type="button"
        className="pb-menu-button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={props.children ? props.label : undefined}
        title={props.label}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {props.children ?? props.label}
        <Icon name="chevronDown" size={14} />
      </button>
      {open && (
        <div
          ref={menu}
          id={id}
          role="menu"
          aria-label={props.label}
          className={`pb-menu-list pb-menu-${props.align ?? "end"}`}
          tabIndex={-1}
          onKeyDown={onMenuKey}
        >
          {props.items.map((item, index) => {
            if (item.kind === "separator")
              // biome-ignore lint/suspicious/noArrayIndexKey: ayırıcıların kimliği yok
              return <hr key={`s${index}`} className="pb-menu-sep" />;
            if (item.kind === "label")
              return (
                <div key={`l${item.label}`} className="pb-menu-label">
                  {item.label}
                </div>
              );
            const select = () => {
              if (item.disabled) return;
              close(true);
              item.onSelect();
            };
            const common = {
              tabIndex: -1,
              className: "pb-menu-item",
              disabled: item.disabled,
              "aria-disabled": item.disabled || undefined,
              onClick: select,
            };
            const content = (
              <>
                <span className="pb-menu-mark" aria-hidden="true">
                  {item.checked ? <Icon name="check" size={14} /> : null}
                </span>
                <span>{item.label}</span>
                {item.hint && <span className="pb-menu-hint">{item.hint}</span>}
              </>
            );
            const key = `${item.kind}${item.label}`;
            if (item.kind === "radio")
              return (
                <button
                  key={key}
                  type="button"
                  role="menuitemradio"
                  aria-checked={!!item.checked}
                  {...common}
                >
                  {content}
                </button>
              );
            if (item.kind === "check")
              return (
                <button
                  key={key}
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={!!item.checked}
                  {...common}
                >
                  {content}
                </button>
              );
            return (
              <button key={key} type="button" role="menuitem" {...common}>
                {content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
