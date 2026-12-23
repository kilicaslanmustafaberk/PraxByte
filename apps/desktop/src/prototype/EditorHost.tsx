import { useEffect, useRef } from "react";
import { hataMetni } from "../app/hataMetni";
import type {
  CodeEditor,
  EditorEvents,
  EditorModule,
  EditorOptions,
} from "../editor/types";

interface EditorHostProps {
  module: EditorModule;
  /** Değiştiğinde editör kapatılıp yeniden oluşturulur (açma/kapama ölçümü). */
  generation: number;
  /** Yalnız oluşturma anında okunur; sonraki değişiklikler adapter üzerinden yapılır. */
  initialOptions: () => EditorOptions;
  events: EditorEvents;
  onReady: (editor: CodeEditor) => void;
  onDisposed: () => void;
  onError: (message: string) => void;
}

/** Editörü bir kapsayıcıya bağlar; bileşen kalkınca örneği ve dinleyicileri bırakır. */
export function EditorHost(props: EditorHostProps) {
  const container = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const { module, generation } = props;

  // generation değişince editör bilerek kapatılıp yeniden oluşturulur.
  // biome-ignore lint/correctness/useExhaustiveDependencies: generation yeniden kurma tetikleyicisidir
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    let editor: CodeEditor | null = null;
    let cancelled = false;
    const p = latest.current;
    const events: EditorEvents = {
      onChange: () => latest.current.events.onChange?.(),
      onScroll: () => latest.current.events.onScroll?.(),
      onCursorChange: (pos) => latest.current.events.onCursorChange?.(pos),
      onFocusChange: (focused) =>
        latest.current.events.onFocusChange?.(focused),
      onGutterClick: (line) => latest.current.events.onGutterClick?.(line),
    };
    module.createEditor(element, p.initialOptions(), events).then(
      (created) => {
        if (cancelled) {
          created.dispose();
          return;
        }
        editor = created;
        latest.current.onReady(created);
      },
      (error: unknown) => latest.current.onError(hataMetni(error)),
    );
    return () => {
      cancelled = true;
      if (editor) {
        editor.dispose();
        latest.current.onDisposed();
      }
      element.replaceChildren();
    };
  }, [module, generation]);

  return <div ref={container} className="pb-editor-host" />;
}
