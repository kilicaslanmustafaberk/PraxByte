import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import type { Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { PALETTES } from "../theme";
import { EDITOR_FONT_FAMILY, type ThemeId } from "../types";
import { asmTags } from "./asm8086";

/** Ortak paletten CodeMirror teması ve sözdizimi renkleri üretir. */
export function editorTheme(id: ThemeId, fontSize: number): Extension {
  const p = PALETTES[id];
  const lineHeight = `${Math.round(fontSize * 1.5)}px`;
  const view = EditorView.theme(
    {
      "&": {
        color: p.foreground,
        backgroundColor: p.background,
        height: "100%",
        fontSize: `${fontSize}px`,
      },
      ".cm-scroller": { fontFamily: EDITOR_FONT_FAMILY, lineHeight },
      ".cm-content": { caretColor: p.cursor },
      ".cm-cursor, .cm-dropCursor": {
        borderLeftColor: p.cursor,
        borderLeftWidth: "2px",
      },
      "&.cm-focused": { outline: "none" },
      "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection":
        {
          backgroundColor: p.selection,
        },
      ".cm-activeLine": { backgroundColor: p.activeLine },
      ".cm-gutters": {
        backgroundColor: p.background,
        color: p.gutterForeground,
        border: "none",
      },
      ".cm-activeLineGutter": {
        backgroundColor: p.background,
        color: p.gutterActiveForeground,
      },
      ".cm-lineNumbers .cm-gutterElement": {
        padding: "0 10px 0 12px",
        minWidth: "3ch",
      },
      ".cm-foldGutter .cm-gutterElement": {
        color: p.gutterForeground,
        padding: "0 4px",
      },
      "&.cm-focused .cm-matchingBracket": {
        backgroundColor: p.bracketMatch,
        outline: `1px solid ${p.bracketBorder}`,
      },
      ".cm-matchingBracket": {
        backgroundColor: p.bracketMatch,
        outline: `1px solid ${p.bracketBorder}`,
      },
      ".cm-selectionMatch": { backgroundColor: "#24302A" },
      ".cm-pb-indent": { boxShadow: `inset 1px 0 0 ${p.indentGuide}` },
      ".cm-pb-step": {
        backgroundColor: p.stepLine,
        boxShadow: `inset 3px 0 0 ${p.stepBorder}`,
      },
      ".cm-pb-note": { color: p.noteForeground, fontStyle: "italic" },
      ".cm-panels": { backgroundColor: "#1B1E1C", color: p.foreground },
      ".cm-panels.cm-panels-top": { borderBottom: "1px solid #303632" },
      ".cm-panel input, .cm-panel button, .cm-panel label": {
        fontSize: "13px",
      },
      ".cm-textfield": {
        backgroundColor: "#101211",
        border: "1px solid #303632",
        color: p.foreground,
      },
      ".cm-button": {
        backgroundImage: "none",
        backgroundColor: "#1B1E1C",
        border: "1px solid #303632",
        color: p.foreground,
      },
      ".cm-tooltip": {
        backgroundColor: "#1B1E1C",
        border: "1px solid #303632",
        color: p.foreground,
      },
      ".cm-tooltip-autocomplete ul li[aria-selected]": {
        backgroundColor: "#2D4A3A",
        color: p.foreground,
      },
      ".cm-diagnostic-error": { borderLeftColor: p.error },
      ".cm-diagnostic-warning": { borderLeftColor: p.warning },
      ".cm-diagnostic-info": { borderLeftColor: p.info },
      ".cm-foldPlaceholder": {
        backgroundColor: "#24302A",
        border: "1px solid #303632",
        color: p.foreground,
      },
    },
    { dark: true },
  );
  const k = p.token;
  const highlight = HighlightStyle.define([
    {
      tag: [
        t.keyword,
        t.controlKeyword,
        t.definitionKeyword,
        t.modifier,
        t.operatorKeyword,
        t.bool,
        t.null,
      ],
      color: k.keyword,
    },
    {
      tag: [t.typeName, t.className, t.standard(t.typeName), t.namespace],
      color: k.type,
    },
    { tag: [t.string, t.special(t.string), t.character], color: k.string },
    { tag: [t.number, t.integer, t.float], color: k.number },
    {
      tag: [t.comment, t.lineComment, t.blockComment],
      color: k.comment,
      fontStyle: "italic",
    },
    {
      tag: [t.operator, t.punctuation, t.bracket, t.separator, t.derefOperator],
      color: k.operator,
    },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.labelName,
      ],
      color: k.function,
    },
    {
      tag: [t.variableName, t.propertyName, t.attributeName],
      color: k.variable,
    },
    { tag: [t.processingInstruction, t.meta], color: k.directive },
    { tag: t.invalid, color: k.invalid, textDecoration: "underline" },
    { tag: asmTags.mnemonic, color: k.mnemonic },
    { tag: asmTags.register, color: k.register },
    { tag: asmTags.directive, color: k.directive },
    { tag: asmTags.not8086, color: k.invalid, textDecoration: "underline" },
  ]);
  return [view, syntaxHighlighting(highlight)];
}
