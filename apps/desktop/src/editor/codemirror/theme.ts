import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import type { Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { PALETTES } from "../theme";
import {
  type EditorViewOptions,
  FONT_FAMILIES,
  type LanguageId,
  lineHeightPx,
  type ThemeId,
} from "../types";
import { asmTags } from "./asm8086";

/** Ortak paletten CodeMirror teması ve sözdizimi renkleri üretir. */
export function editorTheme(
  id: ThemeId,
  options: EditorViewOptions,
  language: LanguageId,
): Extension {
  const p = PALETTES[id];
  const fontSize = options.fontSize;
  const lineHeight = `${lineHeightPx(options)}px`;
  const view = EditorView.theme(
    {
      "&": {
        color: p.foreground,
        backgroundColor: p.background,
        height: "100%",
        fontSize: `${fontSize}px`,
      },
      ".cm-scroller": {
        fontFamily: FONT_FAMILIES[options.fontFamily].css,
        lineHeight,
        scrollbarColor: `${p.indentGuideActive} transparent`,
      },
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
      ".cm-selectionMatch": { backgroundColor: p.selectionMatch },
      ".cm-pb-indent": { boxShadow: `inset 1px 0 0 ${p.indentGuide}` },
      ".cm-pb-bracket-1": { color: p.brackets[0] },
      ".cm-pb-bracket-2": { color: p.brackets[1] },
      ".cm-pb-bracket-3": { color: p.brackets[2] },
      ".cm-pb-explain": {
        maxWidth: "46ch",
        padding: "6px 9px",
        fontFamily: "'Segoe UI Variable', 'Segoe UI', sans-serif",
        fontSize: "13px",
        lineHeight: "1.45",
      },
      ".cm-pb-step": {
        backgroundColor: p.stepLine,
        boxShadow: `inset 3px 0 0 ${p.stepBorder}`,
      },
      ".cm-pb-note": { color: p.noteForeground, fontStyle: "italic" },
      ".cm-panels": { backgroundColor: p.panel, color: p.foreground },
      ".cm-panels.cm-panels-top": {
        borderBottom: `1px solid ${p.panelBorder}`,
      },
      ".cm-panel input, .cm-panel button, .cm-panel label": {
        fontSize: "13px",
      },
      ".cm-textfield": {
        backgroundColor: p.input,
        border: `1px solid ${p.panelBorder}`,
        color: p.foreground,
      },
      ".cm-button": {
        backgroundImage: "none",
        backgroundColor: p.panel,
        border: `1px solid ${p.panelBorder}`,
        color: p.foreground,
      },
      ".cm-tooltip": {
        backgroundColor: p.panel,
        border: `1px solid ${p.panelBorder}`,
        color: p.foreground,
        borderRadius: "6px",
      },
      ".cm-tooltip-autocomplete ul li[aria-selected]": {
        backgroundColor: p.listSelection,
        color: p.foreground,
      },
      ".cm-completionDetail": {
        color: p.noteForeground,
        fontStyle: "normal",
        marginLeft: "0.8em",
      },
      ".cm-completionInfo": {
        backgroundColor: p.panel,
        border: `1px solid ${p.panelBorder}`,
        maxWidth: "40ch",
        fontFamily: "'Segoe UI Variable', 'Segoe UI', sans-serif",
      },
      ".cm-gutter-lint": { width: "14px" },
      ".cm-diagnostic-error": { borderLeftColor: p.error },
      ".cm-diagnostic-warning": { borderLeftColor: p.warning },
      ".cm-diagnostic-info": { borderLeftColor: p.info },
      ".cm-foldPlaceholder": {
        backgroundColor: p.selectionMatch,
        border: `1px solid ${p.panelBorder}`,
        color: p.foreground,
      },
    },
    { dark: p.dark },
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
      // SQL dosyasında anahtar sözcükler ayrı renk ve kalınlık alır.
      ...(language === "sql"
        ? { color: k.sqlKeyword, fontWeight: "600" }
        : { color: k.keyword }),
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
