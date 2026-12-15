import { RangeSetBuilder, StateEffect, StateField } from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  EditorView,
  WidgetType,
} from "@codemirror/view";
import type { LineNote } from "../types";

/** Eğitim adımında vurgulanan satır. */
export const setStepLine = StateEffect.define<number | null>();
/** Satır sonuna eklenen açıklamalar. */
export const setNotes = StateEffect.define<readonly LineNote[]>();

class NoteWidget extends WidgetType {
  constructor(readonly text: string) {
    super();
  }
  eq(other: NoteWidget) {
    return other.text === this.text;
  }
  toDOM() {
    const span = document.createElement("span");
    span.className = "cm-pb-note";
    span.textContent = `  ${this.text}`;
    return span;
  }
  ignoreEvent() {
    return true;
  }
}

const stepDecoration = Decoration.line({ class: "cm-pb-step" });

interface EducationState {
  step: number | null;
  notes: readonly LineNote[];
  decorations: DecorationSet;
}

function build(
  state: EducationState,
  doc: EditorView["state"]["doc"],
): DecorationSet {
  const ranges: { from: number; deco: Decoration }[] = [];
  if (state.step !== null && state.step <= doc.lines) {
    ranges.push({ from: doc.line(state.step).from, deco: stepDecoration });
  }
  for (const note of state.notes) {
    if (note.line < 1 || note.line > doc.lines) continue;
    ranges.push({
      from: doc.line(note.line).to,
      deco: Decoration.widget({ widget: new NoteWidget(note.text), side: 1 }),
    });
  }
  ranges.sort((a, b) => a.from - b.from || a.deco.startSide - b.deco.startSide);
  const builder = new RangeSetBuilder<Decoration>();
  for (const r of ranges) builder.add(r.from, r.from, r.deco);
  return builder.finish();
}

export const educationDecorations = StateField.define<EducationState>({
  create: () => ({ step: null, notes: [], decorations: Decoration.none }),
  update(value, tr) {
    let next = value;
    for (const effect of tr.effects) {
      if (effect.is(setStepLine)) next = { ...next, step: effect.value };
      if (effect.is(setNotes)) next = { ...next, notes: effect.value };
    }
    if (next !== value || tr.docChanged) {
      return { ...next, decorations: build(next, tr.state.doc) };
    }
    return value;
  },
  provide: (field) => EditorView.decorations.from(field, (v) => v.decorations),
});
