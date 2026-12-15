import type { ThemeId } from "./types";

/**
 * İki editörün aynı renkleri kullanması için ortak tema tablosu.
 * Temel renkler DESIGN_SYSTEM.md'den gelir: zemin #101211, panel #1B1E1C,
 * kenarlık #303632, metin #E6EAE7, vurgu #A6EE91, uyarı #E8BE72, hata #F28B82.
 */
export interface EditorPalette {
  background: string;
  foreground: string;
  gutterForeground: string;
  gutterActiveForeground: string;
  activeLine: string;
  selection: string;
  cursor: string;
  indentGuide: string;
  bracketMatch: string;
  bracketBorder: string;
  stepLine: string;
  stepBorder: string;
  noteForeground: string;
  error: string;
  warning: string;
  info: string;
  token: {
    keyword: string;
    type: string;
    string: string;
    number: string;
    comment: string;
    operator: string;
    function: string;
    variable: string;
    register: string;
    mnemonic: string;
    directive: string;
    invalid: string;
  };
}

const dark: EditorPalette = {
  background: "#131614",
  foreground: "#E6EAE7",
  gutterForeground: "#6F7A72",
  gutterActiveForeground: "#C9D3CB",
  activeLine: "#1A1F1C",
  selection: "#2D4A3A",
  cursor: "#A6EE91",
  indentGuide: "#2A302C",
  bracketMatch: "#24302A",
  bracketBorder: "#5E7F62",
  stepLine: "#15332E",
  stepBorder: "#4FD8D0",
  noteForeground: "#8FA095",
  error: "#F28B82",
  warning: "#E8BE72",
  info: "#78B7FF",
  token: {
    keyword: "#78B7FF",
    type: "#7FD8C8",
    string: "#E3C58E",
    number: "#B5E8A3",
    comment: "#7E8A82",
    operator: "#C9D3CB",
    function: "#D7B9FF",
    variable: "#E6EAE7",
    register: "#A6EE91",
    mnemonic: "#4FD8D0",
    directive: "#78B7FF",
    invalid: "#F28B82",
  },
};

const contrast: EditorPalette = {
  ...dark,
  background: "#000000",
  foreground: "#FFFFFF",
  gutterForeground: "#A3ADA6",
  gutterActiveForeground: "#FFFFFF",
  activeLine: "#1B1E1C",
  selection: "#3C6650",
  indentGuide: "#4A524C",
  token: { ...dark.token, comment: "#B4BEB7", operator: "#FFFFFF" },
};

export const PALETTES: Record<ThemeId, EditorPalette> = {
  "praxbyte-dark": dark,
  "praxbyte-contrast": contrast,
};
