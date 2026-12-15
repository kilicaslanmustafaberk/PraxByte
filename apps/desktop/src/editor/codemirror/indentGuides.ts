import { getIndentUnit } from "@codemirror/language";
import { RangeSetBuilder } from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  type EditorView,
  ViewPlugin,
  type ViewUpdate,
} from "@codemirror/view";

/**
 * CodeMirror çekirdeğinde girinti kılavuzu yoktur. Ek paket kurmamak için görünür satırların
 * baştaki boşlukları girinti birimi kadar parçalara ayrılır ve her parçanın soluna ince çizgi
 * çizilir. Boş satırlarda kılavuz gösterilmez (Monaco boş satırda da gösterir).
 */
const guide = Decoration.mark({ class: "cm-pb-indent" });

function buildGuides(view: EditorView): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();
  const unit = getIndentUnit(view.state);
  for (const { from, to } of view.visibleRanges) {
    let pos = from;
    while (pos <= to) {
      const line = view.state.doc.lineAt(pos);
      const text = line.text;
      let col = 0;
      let i = 0;
      let chunkStart = 0;
      while (i < text.length && (text[i] === " " || text[i] === "\t")) {
        col += text[i] === "\t" ? unit - (col % unit) : 1;
        i += 1;
        if (col % unit === 0) {
          builder.add(line.from + chunkStart, line.from + i, guide);
          chunkStart = i;
        }
      }
      pos = line.to + 1;
    }
  }
  return builder.finish();
}

export const indentGuides = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = buildGuides(view);
    }
    update(update: ViewUpdate) {
      if (
        update.docChanged ||
        update.viewportChanged ||
        update.geometryChanged
      ) {
        this.decorations = buildGuides(update.view);
      }
    }
  },
  { decorations: (v) => v.decorations },
);
