import logo from "../../../../Marka/PraxByte.svg";
import {
  EDITOR_LABELS,
  type EditorKind,
  FONT_SIZES,
  LANGUAGE_LABELS,
  type LanguageId,
} from "../editor/types";
import { Icon } from "./icons";
import type { Layout, PanelId } from "./layout";

interface ToolbarProps {
  editor: EditorKind;
  language: LanguageId;
  fontSize: number;
  layout: Layout;
  autoHidden: PanelId[];
  ready: boolean;
  onHome: () => void;
  onEditorChange: (kind: EditorKind) => void;
  onLanguageChange: (language: LanguageId) => void;
  onFontSizeChange: (px: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onTogglePanel: (panel: PanelId) => void;
  onToggleExpand: () => void;
  onResetLayout: () => void;
}

const PANEL_LABELS: Record<PanelId, string> = {
  left: "Sol panel",
  right: "Sağ panel",
  bottom: "Alt panel",
};

export function Toolbar(props: ToolbarProps) {
  const { editor, language, fontSize, layout, ready } = props;
  const shown: Record<PanelId, boolean> = {
    left:
      layout.showLeft &&
      !layout.editorExpanded &&
      !props.autoHidden.includes("left"),
    right:
      layout.showRight &&
      !layout.editorExpanded &&
      !props.autoHidden.includes("right"),
    bottom:
      layout.showBottom &&
      !layout.editorExpanded &&
      !props.autoHidden.includes("bottom"),
  };
  return (
    <header className="pb-toolbar">
      <div className="pb-brand">
        <img src={logo} width="26" height="26" alt="" />
        <span>PraxByte</span>
        <span
          className="pb-badge"
          title="Geliştirme özelliği; ileride kaldırılabilir"
        >
          Editör prototipi
        </span>
      </div>
      <button
        type="button"
        className="pb-tool"
        onClick={props.onHome}
        title="Ana ekrana dön (Ctrl+Alt+H)"
      >
        <Icon name="home" />
        <span>Ana ekran</span>
      </button>
      <fieldset className="pb-segment">
        <legend>Editör</legend>
        {(Object.keys(EDITOR_LABELS) as EditorKind[]).map((kind) => (
          <button
            key={kind}
            type="button"
            className="pb-seg-btn"
            aria-pressed={editor === kind}
            onClick={() => editor !== kind && props.onEditorChange(kind)}
            title={
              editor === kind
                ? `${EDITOR_LABELS[kind]} açık`
                : `${EDITOR_LABELS[kind]} ile yeniden aç (sayfa yeniden yüklenir, düzenlemeler korunur)`
            }
          >
            {EDITOR_LABELS[kind]}
          </button>
        ))}
      </fieldset>
      <label className="pb-field">
        <span>Dil</span>
        <select
          value={language}
          disabled={!ready}
          onChange={(e) => props.onLanguageChange(e.target.value as LanguageId)}
        >
          {(Object.keys(LANGUAGE_LABELS) as LanguageId[]).map((id) => (
            <option key={id} value={id}>
              {LANGUAGE_LABELS[id]}
            </option>
          ))}
        </select>
      </label>
      <label className="pb-field">
        <span>Yazı boyutu</span>
        <select
          value={fontSize}
          disabled={!ready}
          onChange={(e) => props.onFontSizeChange(Number(e.target.value))}
        >
          {FONT_SIZES.map((px) => (
            <option key={px} value={px}>
              {px} px
            </option>
          ))}
        </select>
      </label>
      <div className="pb-tool-group">
        <button
          type="button"
          className="pb-icon"
          onClick={props.onUndo}
          disabled={!ready}
          title="Geri al (Ctrl+Z)"
          aria-label="Geri al"
        >
          <Icon name="undo" />
        </button>
        <button
          type="button"
          className="pb-icon"
          onClick={props.onRedo}
          disabled={!ready}
          title="Yinele (Ctrl+Y)"
          aria-label="Yinele"
        >
          <Icon name="redo" />
        </button>
      </div>
      <div className="pb-tool-group pb-push">
        {(["left", "bottom", "right"] as PanelId[]).map((panel) => (
          <button
            key={panel}
            type="button"
            className="pb-icon"
            aria-pressed={shown[panel]}
            aria-label={`${PANEL_LABELS[panel]}: ${shown[panel] ? "gizle" : "göster"}`}
            title={
              props.autoHidden.includes(panel)
                ? `${PANEL_LABELS[panel]} pencere dar olduğu için geçici olarak gizlendi`
                : `${PANEL_LABELS[panel]}: ${shown[panel] ? "gizle" : "göster"}`
            }
            onClick={() => props.onTogglePanel(panel)}
          >
            <Icon
              name={
                panel === "left"
                  ? "panelLeft"
                  : panel === "right"
                    ? "panelRight"
                    : "panelBottom"
              }
            />
          </button>
        ))}
        <button
          type="button"
          className="pb-icon"
          aria-pressed={layout.editorExpanded}
          aria-label={
            layout.editorExpanded ? "Panelleri geri getir" : "Editörü genişlet"
          }
          title={
            layout.editorExpanded ? "Panelleri geri getir" : "Editörü genişlet"
          }
          onClick={props.onToggleExpand}
        >
          <Icon name="expand" />
        </button>
        <button
          type="button"
          className="pb-tool"
          onClick={props.onResetLayout}
          title="Panel düzenini varsayılana döndür"
        >
          <Icon name="reset" />
          <span>Düzeni sıfırla</span>
        </button>
      </div>
    </header>
  );
}
