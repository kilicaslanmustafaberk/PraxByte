import { syntaxTree } from "@codemirror/language";
import type { EditorState, Range } from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  type EditorView,
  ViewPlugin,
  type ViewUpdate,
} from "@codemirror/view";

/**
 * Parantez düzeyi renklendirmesi. CodeMirror'da hazır gelmediği için PraxByte ekler.
 * Metin ve yorum içindeki parantezler sözdizimi ağacına bakılarak atlanır. Belge baştan
 * taranır; görünür alandaki parantezler düzeylerine göre (1, 2, 3, tekrar) işaretlenir.
 */

const OPEN = "([{";
const CLOSE = ")]}";
const LEVELS = [
  Decoration.mark({ class: "cm-pb-bracket-1" }),
  Decoration.mark({ class: "cm-pb-bracket-2" }),
  Decoration.mark({ class: "cm-pb-bracket-3" }),
];
const SKIPPED = /comment|string|char|quoted|regexp/i;

function insideLiteral(state: EditorState, pos: number): boolean {
  const node = syntaxTree(state).resolveInner(pos, 1);
  return SKIPPED.test(node.type.name);
}

function build(view: EditorView): DecorationSet {
  const { state } = view;
  const doc = state.doc;
  const marks: Range<Decoration>[] = [];
  let depth = 0;
  const visibleEnd = view.visibleRanges.at(-1)?.to ?? 0;
  const inView = (pos: number) =>
    view.visibleRanges.some((r) => pos >= r.from && pos < r.to);
  const cursor = doc.iterRange(0, visibleEnd);
  let offset = 0;
  while (!cursor.next().done) {
    const text = cursor.value;
    if (!cursor.lineBreak) {
      for (let i = 0; i < text.length; i++) {
        const ch = text.charCodeAt(i);
        // Hızlı ön süzgeç: parantez olmayan karakterler atlanır.
        if (
          ch !== 40 &&
          ch !== 41 &&
          ch !== 91 &&
          ch !== 93 &&
          ch !== 123 &&
          ch !== 125
        )
          continue;
        const pos = offset + i;
        const c = text[i] as string;
        if (insideLiteral(state, pos)) continue;
        if (OPEN.includes(c)) {
          if (inView(pos))
            marks.push((LEVELS[depth % 3] as Decoration).range(pos, pos + 1));
          depth += 1;
        } else if (CLOSE.includes(c)) {
          depth = Math.max(depth - 1, 0);
          if (inView(pos))
            marks.push((LEVELS[depth % 3] as Decoration).range(pos, pos + 1));
        }
      }
    }
    offset += text.length;
  }
  return Decoration.set(marks);
}

export const bracketColors = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = build(view);
    }
    update(update: ViewUpdate) {
      if (
        update.docChanged ||
        update.viewportChanged ||
        syntaxTree(update.startState) !== syntaxTree(update.state)
      )
        this.decorations = build(update.view);
    }
  },
  { decorations: (v) => v.decorations },
);
