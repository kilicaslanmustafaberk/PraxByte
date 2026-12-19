import { RangeSetBuilder, StateEffect, StateField } from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  EditorView,
  GutterMarker,
  gutter,
} from "@codemirror/view";
import type { DebugMarkers } from "../types";

/**
 * 8086 laboratuvarı hata ayıklama işaretleri: kesme noktası (kırmızı nokta), sıradaki komut
 * (yeşil ok) ve son yürütülen komut. Renklerin yanında simge ve satır üzerine gelince metin
 * açıklaması vardır. Yalnız laboratuvar editöründe (debugGutter) etkindir.
 */
export const setDebugMarkers = StateEffect.define<DebugMarkers>();

type Kind = "bp" | "cur" | "bpcur";

class DebugMarker extends GutterMarker {
  constructor(readonly kind: Kind) {
    super();
  }
  eq(other: DebugMarker) {
    return other.kind === this.kind;
  }
  toDOM() {
    const span = document.createElement("span");
    span.className = `cm-pb-dbg cm-pb-dbg-${this.kind}`;
    span.textContent =
      this.kind === "bp" ? "●" : this.kind === "cur" ? "▶" : "●▶";
    span.title =
      this.kind === "bp"
        ? "Kesme noktası"
        : this.kind === "cur"
          ? "Sıradaki komut"
          : "Kesme noktası · sıradaki komut";
    return span;
  }
}

const MARKERS: Record<Kind, DebugMarker> = {
  bp: new DebugMarker("bp"),
  cur: new DebugMarker("cur"),
  bpcur: new DebugMarker("bpcur"),
};
const currentLine = Decoration.line({ class: "cm-pb-dbg-current" });
const previousLine = Decoration.line({ class: "cm-pb-dbg-previous" });
const breakpointLine = Decoration.line({ class: "cm-pb-dbg-bpline" });

interface DebugState {
  markers: DebugMarkers;
  lines: DecorationSet;
  gutter: ReturnType<RangeSetBuilder<GutterMarker>["finish"]>;
}

const EMPTY: DebugMarkers = { breakpoints: [], current: null, previous: null };

function build(markers: DebugMarkers, doc: EditorView["state"]["doc"]) {
  const valid = (n: number | null): n is number =>
    n !== null && n >= 1 && n <= doc.lines;
  const bps = new Set(markers.breakpoints.filter(valid));
  const lines = new Set<number>(bps);
  if (valid(markers.current)) lines.add(markers.current);
  if (valid(markers.previous)) lines.add(markers.previous);
  const sorted = [...lines].sort((a, b) => a - b);
  const deco = new RangeSetBuilder<Decoration>();
  const marks = new RangeSetBuilder<GutterMarker>();
  for (const n of sorted) {
    const from = doc.line(n).from;
    const cur = n === markers.current;
    deco.add(
      from,
      from,
      cur
        ? currentLine
        : n === markers.previous
          ? previousLine
          : breakpointLine,
    );
    const bp = bps.has(n);
    if (bp || cur)
      marks.add(from, from, MARKERS[bp && cur ? "bpcur" : bp ? "bp" : "cur"]);
  }
  return { markers, lines: deco.finish(), gutter: marks.finish() };
}

const field = StateField.define<DebugState>({
  create: (state) => build(EMPTY, state.doc),
  update(value, tr) {
    let markers = value.markers;
    for (const e of tr.effects) if (e.is(setDebugMarkers)) markers = e.value;
    if (markers !== value.markers || tr.docChanged)
      return build(markers, tr.state.doc);
    return value;
  },
  provide: (f) => EditorView.decorations.from(f, (v) => v.lines),
});

const theme = EditorView.baseTheme({
  ".cm-pb-debug-gutter": { width: "22px", cursor: "pointer" },
  ".cm-pb-debug-gutter .cm-gutterElement": {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  ".cm-pb-dbg": { fontSize: "12px", lineHeight: "1", userSelect: "none" },
  "&dark .cm-pb-dbg-bp, &dark .cm-pb-dbg-bpcur": { color: "#f28b82" },
  "&light .cm-pb-dbg-bp, &light .cm-pb-dbg-bpcur": { color: "#b3261e" },
  "&dark .cm-pb-dbg-cur": { color: "#a6ee91" },
  "&light .cm-pb-dbg-cur": { color: "#2e7d32" },
  "&dark .cm-pb-dbg-current": {
    backgroundColor: "#1f3320",
    boxShadow: "inset 3px 0 0 #a6ee91",
  },
  "&light .cm-pb-dbg-current": {
    backgroundColor: "#e3f4dc",
    boxShadow: "inset 3px 0 0 #2e7d32",
  },
  "&dark .cm-pb-dbg-previous": { boxShadow: "inset 3px 0 0 #4d6e47" },
  "&light .cm-pb-dbg-previous": { boxShadow: "inset 3px 0 0 #9cc39a" },
  "&dark .cm-pb-dbg-bpline": { backgroundColor: "#2a1b1a" },
  "&light .cm-pb-dbg-bpline": { backgroundColor: "#fbe9e7" },
});

/** Laboratuvar oluğu (gutter) ve satır süslemeleri. Oluğa tıklama kesme noktası içindir. */
export function debugExtension(onGutterClick: (line: number) => void) {
  return [
    field,
    theme,
    gutter({
      class: "cm-pb-debug-gutter",
      markers: (view) => view.state.field(field).gutter,
      initialSpacer: () => MARKERS.bpcur,
      domEventHandlers: {
        mousedown(view, block) {
          onGutterClick(view.state.doc.lineAt(block.from).number);
          return true;
        },
      },
    }),
  ];
}
