import type { ThemeId } from "./types";

/**
 * İki editörün aynı renkleri kullanması için ortak tema tablosu. Editör teması uygulama
 * temasından bağımsızdır. Renkler WCAG metin karşıtlığı (en az 4.5:1) gözetilerek seçildi;
 * hata ve uyarılar yalnız renkle değil, dalgalı alt çizgi, kenar simgesi ve metinle de belirtilir.
 * Koyu tema DESIGN_SYSTEM.md renklerinden türetilmiştir.
 */
export interface EditorPalette {
  dark: boolean;
  background: string;
  foreground: string;
  gutterForeground: string;
  gutterActiveForeground: string;
  activeLine: string;
  selection: string;
  selectionMatch: string;
  cursor: string;
  indentGuide: string;
  indentGuideActive: string;
  bracketMatch: string;
  bracketBorder: string;
  stepLine: string;
  stepBorder: string;
  noteForeground: string;
  /** Arama paneli, öneri listesi ve ipucu kutuları. */
  panel: string;
  panelBorder: string;
  input: string;
  listSelection: string;
  error: string;
  warning: string;
  info: string;
  /** İç içe parantez düzeyleri (1, 2, 3, sonra tekrar). */
  brackets: readonly [string, string, string];
  token: {
    keyword: string;
    /** Sınıf, yapı ve tür adları. */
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
    sqlKeyword: string;
    invalid: string;
  };
}

const dark: EditorPalette = {
  dark: true,
  background: "#131614",
  foreground: "#E6EAE7",
  gutterForeground: "#6F7A72",
  gutterActiveForeground: "#C9D3CB",
  activeLine: "#1A1F1C",
  selection: "#2D4A3A",
  selectionMatch: "#24302A",
  cursor: "#A6EE91",
  indentGuide: "#262C28",
  indentGuideActive: "#46514A",
  bracketMatch: "#24302A",
  bracketBorder: "#5E7F62",
  stepLine: "#15332E",
  stepBorder: "#4FD8D0",
  noteForeground: "#9AA79E",
  panel: "#1B1E1C",
  panelBorder: "#303632",
  input: "#101211",
  listSelection: "#2D4A3A",
  error: "#F28B82",
  warning: "#E8BE72",
  info: "#78B7FF",
  brackets: ["#E8BE72", "#D7B9FF", "#78B7FF"],
  token: {
    keyword: "#78B7FF",
    type: "#7FD8C8",
    string: "#E3C58E",
    number: "#B5E8A3",
    comment: "#8E9B92",
    operator: "#C9D3CB",
    function: "#D7B9FF",
    variable: "#E6EAE7",
    register: "#A6EE91",
    mnemonic: "#4FD8D0",
    directive: "#78B7FF",
    sqlKeyword: "#6FC3F0",
    invalid: "#F28B82",
  },
};

const midnight: EditorPalette = {
  dark: true,
  background: "#0E1320",
  foreground: "#E3E8F2",
  gutterForeground: "#66728C",
  gutterActiveForeground: "#C5CDE0",
  activeLine: "#151C2E",
  selection: "#263B66",
  selectionMatch: "#1F2A44",
  cursor: "#A6EE91",
  indentGuide: "#1C2436",
  indentGuideActive: "#3A4766",
  bracketMatch: "#1F2A44",
  bracketBorder: "#5C7BB8",
  stepLine: "#12304A",
  stepBorder: "#4FD8D0",
  noteForeground: "#97A3BE",
  panel: "#141B2B",
  panelBorder: "#2A3550",
  input: "#0B101B",
  listSelection: "#263B66",
  error: "#F28B82",
  warning: "#E8BE72",
  info: "#82AAFF",
  brackets: ["#F0C674", "#D7B9FF", "#7FD8E8"],
  token: {
    keyword: "#82AAFF",
    type: "#7FD8E8",
    string: "#E8C98E",
    number: "#B5E8A3",
    comment: "#8A96B0",
    operator: "#C5CDE0",
    function: "#D7B9FF",
    variable: "#E3E8F2",
    register: "#A6EE91",
    mnemonic: "#4FD8D0",
    directive: "#82AAFF",
    sqlKeyword: "#6FC3F0",
    invalid: "#F28B82",
  },
};

const graphite: EditorPalette = {
  dark: true,
  background: "#1C1C1E",
  foreground: "#E4E4E6",
  gutterForeground: "#77777D",
  gutterActiveForeground: "#CFCFD4",
  activeLine: "#242427",
  selection: "#3A4A40",
  selectionMatch: "#2C332E",
  cursor: "#A6EE91",
  indentGuide: "#2C2C30",
  indentGuideActive: "#4A4A50",
  bracketMatch: "#2E3530",
  bracketBorder: "#6E8F72",
  stepLine: "#1E3532",
  stepBorder: "#4FD8D0",
  noteForeground: "#A2A2A8",
  panel: "#232326",
  panelBorder: "#38383C",
  input: "#161618",
  listSelection: "#3A4A40",
  error: "#F28B82",
  warning: "#E8BE72",
  info: "#8AB4F8",
  brackets: ["#E6C07B", "#C792EA", "#8AB4F8"],
  token: {
    keyword: "#8AB4F8",
    type: "#80CBC4",
    string: "#E6C07B",
    number: "#B5E8A3",
    comment: "#97979D",
    operator: "#CFCFD4",
    function: "#C792EA",
    variable: "#E4E4E6",
    register: "#A6EE91",
    mnemonic: "#56D6CF",
    directive: "#8AB4F8",
    sqlKeyword: "#7CC4F2",
    invalid: "#F28B82",
  },
};

const contrast: EditorPalette = {
  dark: true,
  background: "#000000",
  foreground: "#FFFFFF",
  gutterForeground: "#B4BEB7",
  gutterActiveForeground: "#FFFFFF",
  activeLine: "#1B1E1C",
  selection: "#3C6650",
  selectionMatch: "#2A3A30",
  cursor: "#A6EE91",
  indentGuide: "#4A524C",
  indentGuideActive: "#8A948D",
  bracketMatch: "#24302A",
  bracketBorder: "#A6EE91",
  stepLine: "#003A36",
  stepBorder: "#4FD8D0",
  noteForeground: "#D0D8D2",
  panel: "#101211",
  panelBorder: "#A3ADA6",
  input: "#000000",
  listSelection: "#3C6650",
  error: "#FF9C94",
  warning: "#FFD27A",
  info: "#9CCBFF",
  brackets: ["#FFD98E", "#E2CCFF", "#9CCBFF"],
  token: {
    keyword: "#9CCBFF",
    type: "#8EF0E0",
    string: "#FFD98E",
    number: "#C8F5B5",
    comment: "#C4CEC7",
    operator: "#FFFFFF",
    function: "#E2CCFF",
    variable: "#FFFFFF",
    register: "#B8F7A5",
    mnemonic: "#6FF0E8",
    directive: "#9CCBFF",
    sqlKeyword: "#8FD8FF",
    invalid: "#FF9C94",
  },
};

const light: EditorPalette = {
  dark: false,
  background: "#FAFBFA",
  foreground: "#1E2420",
  gutterForeground: "#78827B",
  gutterActiveForeground: "#2E3631",
  activeLine: "#EEF2EE",
  selection: "#CDE8C4",
  selectionMatch: "#E2EBE2",
  cursor: "#2F7D32",
  indentGuide: "#E1E6E2",
  indentGuideActive: "#B9C2BB",
  bracketMatch: "#DDEFD6",
  bracketBorder: "#5E9F5E",
  stepLine: "#DDF3F1",
  stepBorder: "#0F8F88",
  noteForeground: "#4F5C53",
  panel: "#F0F3F0",
  panelBorder: "#C9D1CB",
  input: "#FFFFFF",
  listSelection: "#CDE8C4",
  error: "#B3261E",
  warning: "#8A5A00",
  info: "#0B5CAD",
  brackets: ["#9A6700", "#7B3FB0", "#0B5CAD"],
  token: {
    keyword: "#0B5CAD",
    type: "#00796B",
    string: "#8A5A00",
    number: "#B0306A",
    comment: "#5F6B63",
    operator: "#3A433D",
    function: "#7B3FB0",
    variable: "#1E2420",
    register: "#2E7D32",
    mnemonic: "#00807A",
    directive: "#0B5CAD",
    sqlKeyword: "#005FA3",
    invalid: "#B3261E",
  },
};

export const PALETTES: Record<ThemeId, EditorPalette> = {
  "praxbyte-dark": dark,
  "praxbyte-midnight": midnight,
  "praxbyte-graphite": graphite,
  "praxbyte-contrast": contrast,
  "praxbyte-light": light,
};
