import { type ReactNode, useEffect, useId, useState } from "react";
import { Bilesenler } from "../bilesen/Bilesenler";
import { cev, dil, dilSec, yerel } from "../dil";
import {
  EDITOR_LABELS,
  type EditorKind,
  FONT_FAMILIES,
  FONT_SIZES,
  type FontFamilyId,
  LINE_HEIGHTS,
  THEME_LABELS,
  type ThemeId,
} from "../editor/types";
import { Guncellemeler } from "../guncelleme/Guncellemeler";
import { ModelKutusu } from "../ogretmen/ModelKutusu";
import { BackupPanel } from "../profile/BackupPanel";
import { BACKUPS_AVAILABLE } from "../profile/backup";
import { reloadRestoredProfile, useProfileState } from "../profile/store";
import { Dialog } from "../ui/Dialog";
import { Icon } from "../ui/icons";
import { ayarAra, SECTIONS, type Section } from "./ayarArama";
import { type Duzey, duzeySec } from "./duzey";
import { hataMetni } from "./hataMetni";
import {
  IN_TAURI,
  type MonitorInfo,
  moveToMonitor,
  setWindowMode,
  windowInfo,
} from "./platform";
import type {
  CompletionMode,
  ExplanationMode,
  Settings,
  WindowMode,
} from "./settings";
import {
  type Contrast,
  DEFAULT_ACCESSIBILITY,
  DEFAULT_NOTEBOOK,
  DEFAULT_SETTINGS,
  type Tema,
  type TrashDays,
  UI_SCALES,
  type UiScale,
} from "./settings";
import {
  flushSettings,
  type SaveState,
  updateSettings,
  useSettings,
} from "./settingsStore";
import { Tanilama } from "./Tanilama";

const SAVE_TEXT: Record<SaveState, string> = {
  idle: "",
  pending: "Kaydediliyor…",
  saved: cev("Ayarlar kaydedildi."),
  session: cev("Tarayıcı önizlemesi: ayarlar yalnız bu oturumda tutulur."),
  failed: cev("Ayarlar kaydedilemedi. Değişiklikler bu oturumda geçerli."),
};

interface SettingsDialogProps {
  onManage?: () => void;
  onClose: () => void;
  onEditorSwitch?: (kind: EditorKind) => void;
  editorNote: string | null;
  onReopenEditor?: () => void;
  /** Geri yükleme yalnız ana sayfada yapılır; açık bir belgenin kaydı araya giremez. */
  atHome?: boolean;
  /** Pencerenin açıldığı bölüm. */
  bolum?: Section;
}

const set = (change: (s: Settings) => void) =>
  updateSettings((draft) => {
    change(draft);
    return draft;
  });

function Toggle(props: {
  label: string;
  checked: boolean;
  note?: string;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="pb-toggle-row">
      <label htmlFor={id}>
        <span>{props.label}</span>
        {props.note && <small>{props.note}</small>}
      </label>
      <input
        id={id}
        type="checkbox"
        role="switch"
        className="pb-switch"
        aria-checked={props.checked}
        checked={props.checked}
        disabled={props.disabled}
        onChange={(e) => props.onChange(e.target.checked)}
      />
    </div>
  );
}

function Choice<T extends string>(props: {
  legend: string;
  value: T;
  options: Array<{ value: T; label: string; note?: string }>;
  onChange: (value: T) => void;
}) {
  const name = useId();
  return (
    <fieldset className="pb-choice">
      <legend>{props.legend}</legend>
      {props.options.map((o) => (
        <label key={o.value} className="pb-choice-item">
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={props.value === o.value}
            onChange={() => props.onChange(o.value)}
          />
          <span>
            <span className="pb-choice-label">{o.label}</span>
            {o.note && <small>{o.note}</small>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

function Field(props: { label: string; children: ReactNode }) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: denetim (select) children olarak etiketin içindedir
    <label className="pb-field-row">
      <span>{props.label}</span>
      {props.children}
    </label>
  );
}

export function SettingsDialog(props: SettingsDialogProps) {
  const { settings: s, saveState, recovered } = useSettings();
  const [section, setSection] = useState<Section>(props.bolum ?? "editor");
  const [aranan, setAranan] = useState("");
  const profile = useProfileState().active;
  const [monitors, setMonitors] = useState<MonitorInfo[]>([]);
  const [windowError, setWindowError] = useState<string | null>(null);

  useEffect(() => {
    windowInfo().then(
      (info) => setMonitors(info?.monitors ?? []),
      () => setMonitors([]),
    );
  }, []);

  const bulunan = ayarAra(aranan);
  const sections = bulunan.map((x) => x.bolum);
  /** Açık bölüm aramaya uymuyorsa ilk uyan bölüm gösterilir. */
  const ara = (metin: string) => {
    setAranan(metin);
    const uyan = ayarAra(metin);
    if (uyan[0] && !uyan.some((x) => x.bolum === section))
      setSection(uyan[0].bolum);
  };
  const onTabKey = (e: React.KeyboardEvent) => {
    const i = sections.indexOf(section);
    let next: Section | undefined;
    if (e.key === "ArrowDown") next = sections[(i + 1) % sections.length];
    if (e.key === "ArrowUp")
      next = sections[(i + sections.length - 1) % sections.length];
    if (next) {
      e.preventDefault();
      setSection(next);
      document.getElementById(`pb-set-tab-${next}`)?.focus();
    }
  };

  const changeEditor = (kind: EditorKind) => {
    if (kind === s.editor.kind) return;
    if (props.onEditorSwitch) {
      props.onClose();
      props.onEditorSwitch(kind);
      return;
    }
    set((d) => {
      d.editor.kind = kind;
    });
  };

  /** Editör açıkken değişirse kod önce kaydedilir; bu yüzden editör türü kendi yolundan geçer. */
  const changeDuzey = (duzey: Duzey) => {
    const y = duzeySec(s, duzey);
    set((d) => {
      d.accessibility = y.accessibility;
    });
    changeEditor(y.editor.kind);
  };

  const applyWindow = async (mode: WindowMode) => {
    try {
      setWindowError(null);
      await setWindowMode(mode);
    } catch (e) {
      setWindowError(hataMetni(e));
    }
  };

  const monitorLabel = (m: MonitorInfo, i: number) =>
    cev(
      "Ekran {0} · {1}×{2} · %{3}{4}{5}",
      i + 1,
      m.width,
      m.height,
      Math.round(m.scale * 100),
      m.primary ? cev(" · ana ekran") : "",
      m.current ? cev(" · şu an burada") : "",
    );
  const knownMonitor =
    s.window.monitor === "primary" ||
    s.window.monitor === "active" ||
    monitors.some((m) => m.id === s.window.monitor);
  const exam = s.completion.mode === "sinav";

  return (
    <Dialog
      titleId="pb-settings-title"
      className="pb-settings"
      onClose={props.onClose}
    >
      <div className="pb-dialog-head">
        <h2 id="pb-settings-title">{cev("Ayarlar")}</h2>
        {profile && BACKUPS_AVAILABLE && props.onManage && (
          <button type="button" className="pb-button" onClick={props.onManage}>
            {cev("Profilleri yönet")}
          </button>
        )}
        <button
          type="button"
          className="pb-icon-button"
          aria-label={cev("Ayarları kapat")}
          onClick={props.onClose}
        >
          <Icon name="close" size={18} />
        </button>
      </div>
      <div className="pb-settings-body">
        <div className="pb-settings-yan">
          <input
            type="search"
            className="pb-input"
            aria-label={cev("Ayarlarda ara")}
            placeholder={cev("Ayarlarda ara")}
            value={aranan}
            onChange={(e) => ara(e.target.value)}
          />
          <p className="pb-field-note" role="status">
            {aranan.trim() &&
              (bulunan.length
                ? cev("{0} bölüm bulundu.", String(bulunan.length))
                : cev("Bu sözcüğe uyan ayar yok."))}
          </p>
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label={cev("Ayar bölümleri")}
            className="pb-settings-tabs"
            onKeyDown={onTabKey}
          >
            {bulunan.map(({ bolum: key, ayarlar }) => (
              <button
                key={key}
                id={`pb-set-tab-${key}`}
                type="button"
                role="tab"
                aria-selected={section === key}
                aria-controls={`pb-set-panel-${key}`}
                tabIndex={section === key ? 0 : -1}
                data-autofocus={section === key ? true : undefined}
                onClick={() => setSection(key)}
              >
                {SECTIONS[key]}
                {ayarlar.length > 0 && <small>{ayarlar.join(" · ")}</small>}
              </button>
            ))}
          </div>
        </div>
        <div
          id={`pb-set-panel-${section}`}
          role="tabpanel"
          aria-labelledby={`pb-set-tab-${section}`}
          className="pb-settings-panel"
        >
          {section === "yapayzeka" && <ModelKutusu ayrinti />}
          {section === "bilesenler" && (
            <Bilesenler yapayZekaAc={() => setSection("yapayzeka")} />
          )}
          {section === "access" && (
            <>
              {import.meta.env.DEV && (
                <Field label={"Dil / Language"}>
                  <select
                    value={dil()}
                    onChange={(e) =>
                      dilSec(e.target.value === "en" ? "en" : "tr")
                    }
                  >
                    <option value="tr">{cev("Türkçe")}</option>
                    <option value="en">{"English (test)"}</option>
                  </select>
                </Field>
              )}
              <Field label={cev("Arayüz yazı boyutu")}>
                <select
                  value={s.accessibility.uiScale}
                  onChange={(e) =>
                    set((d) => {
                      d.accessibility.uiScale = Number(
                        e.target.value,
                      ) as UiScale;
                    })
                  }
                >
                  {UI_SCALES.map((y) => (
                    <option key={y} value={y}>
                      %{y}
                      {y === 100 ? cev(" (varsayılan)") : ""}
                    </option>
                  ))}
                </select>
              </Field>
              <p className="pb-field-note">
                {cev(
                  "Bütün yazıları, düğmeleri ve simgeleri birlikte büyütür.",
                )}
                {!IN_TAURI && cev(" Yalnız masaüstü uygulamasında çalışır.")}
              </p>
              <Field label={cev("Kod yazı boyutu")}>
                <select
                  value={s.editor.fontSize}
                  onChange={(e) =>
                    set((d) => {
                      d.editor.fontSize = Number(e.target.value);
                    })
                  }
                >
                  {FONT_SIZES.map((px) => (
                    <option key={px} value={px}>
                      {px} px
                    </option>
                  ))}
                </select>
              </Field>
              <Choice<Tema>
                legend={cev("Uygulama teması")}
                value={s.accessibility.tema}
                options={[
                  { value: "koyu", label: cev("Koyu") },
                  { value: "acik", label: cev("Açık") },
                ]}
                onChange={(v) =>
                  set((d) => {
                    d.accessibility.tema = v;
                    // Öğrencinin kendi seçtiği editör teması değişmez.
                    if (v === "acik" && d.editor.theme === "praxbyte-dark")
                      d.editor.theme = "praxbyte-light";
                    else if (
                      v === "koyu" &&
                      d.editor.theme === "praxbyte-light"
                    )
                      d.editor.theme = "praxbyte-dark";
                  })
                }
              />
              <Choice<Contrast>
                legend={cev("Renk karşıtlığı")}
                value={s.accessibility.contrast}
                options={[
                  { value: "normal", label: cev("Normal") },
                  {
                    value: "yuksek",
                    label: cev("Yüksek"),
                    note: cev(
                      "Yazılar ve kenarlıklar zeminden daha belirgin ayrılır.",
                    ),
                  },
                ]}
                onChange={(v) =>
                  set((d) => {
                    d.accessibility.contrast = v;
                  })
                }
              />
              <p className="pb-field-note">
                {cev(
                  "Kod renklerinin karşıtlığı “Editör ve tema” bölümündeki temadan seçilir.",
                )}
              </p>
              <Toggle
                label={cev("Hareketleri azalt")}
                note={cev(
                  "Ekran geçişleri ve derslerdeki uçan değerler kapanır; adımlar ve düğmeler aynı çalışır. Windows’ta animasyonlar kapalıysa zaten kapalıdır.",
                )}
                checked={s.accessibility.azHareket}
                onChange={(v) =>
                  set((d) => {
                    d.accessibility.azHareket = v;
                  })
                }
              />
              <Toggle
                label={cev("Açılışta logoyu göster")}
                note={cev(
                  "Yaklaşık yarım saniye sürer ve uygulamanın hazır olmasını geciktirmez. Hareketler azaltılmışsa zaten gösterilmez.",
                )}
                checked={s.accessibility.acilis}
                onChange={(v) =>
                  set((d) => {
                    d.accessibility.acilis = v;
                  })
                }
              />
              <button
                type="button"
                className="pb-button"
                onClick={() =>
                  set((d) => {
                    const { duzey, onceki } = d.accessibility;
                    d.accessibility = {
                      ...DEFAULT_ACCESSIBILITY,
                      duzey,
                      onceki,
                    };
                    d.editor.fontSize = DEFAULT_SETTINGS.editor.fontSize;
                  })
                }
              >
                {cev("Bu bölümü varsayılana döndür")}
              </button>
            </>
          )}
          {section === "performans" && (
            <>
              <Choice<Duzey>
                legend={cev("Çalışma düzeyi")}
                value={s.accessibility.duzey}
                options={[
                  {
                    value: "hafif",
                    label: cev("Hafif"),
                    note: cev(
                      "Yavaş ya da belleği az bilgisayarlar için. Kod CodeMirror ile yazılır, hareketler azalır, üç boyutlu çizim yalnız sen isteyince açılır.",
                    ),
                  },
                  {
                    value: "dengeli",
                    label: cev("Dengeli"),
                    note: cev("Varsayılan. Kendi seçtiğin ayarlar geçerlidir."),
                  },
                  {
                    value: "tam",
                    label: cev("Tam"),
                    note: cev(
                      "Güçlü bilgisayarlar için. Kod Monaco ile yazılır, bütün hareketler açıktır; daha çok bellek kullanır.",
                    ),
                  },
                ]}
                onChange={changeDuzey}
              />
              <p className="pb-field-note">
                {cev(
                  "Derslerin, kayıtların ve indirdiğin yerel model hiçbir düzeyde silinmez. Dengeli’ye dönünce önceki editörün ve hareket ayarın geri gelir. Yapay zekâ modeli her düzeyde yalnız sen açınca belleğe alınır.",
                )}
              </p>
            </>
          )}
          {section === "editor" && (
            <>
              <Choice<EditorKind>
                legend={cev("Kod editörü")}
                value={s.editor.kind}
                options={[
                  {
                    value: "codemirror",
                    label: EDITOR_LABELS.codemirror,
                    note: cev("Varsayılan. Daha az bellek kullanır."),
                  },
                  {
                    value: "monaco",
                    label: EDITOR_LABELS.monaco,
                    note: cev(
                      "VS Code'un editörü. JavaScript'te dilin kendi önerileri vardır.",
                    ),
                  },
                ]}
                onChange={changeEditor}
              />
              <p className="pb-field-note">
                {cev(
                  "Editör değişince kod, imleç, seçim ve kaydırma konumu korunur. Geri alma (undo) geçmişi editörler arasında taşınamaz.",
                )}
              </p>
              <Field label={cev("Editör teması")}>
                <select
                  value={s.editor.theme}
                  onChange={(e) =>
                    set((d) => {
                      d.editor.theme = e.target.value as ThemeId;
                    })
                  }
                >
                  {(Object.keys(THEME_LABELS) as ThemeId[]).map((t) => (
                    <option key={t} value={t}>
                      {THEME_LABELS[t]}
                    </option>
                  ))}
                </select>
              </Field>
              <p className="pb-field-note">
                {cev(
                  "Editör teması uygulama temasından bağımsızdır. Renkler sözdizimi kalıplarına göre verilir; anlamsal çözümleme değildir.",
                )}
              </p>
              <Field label={cev("Yazı tipi")}>
                <select
                  value={s.editor.fontFamily}
                  onChange={(e) =>
                    set((d) => {
                      d.editor.fontFamily = e.target.value as FontFamilyId;
                    })
                  }
                >
                  {(Object.keys(FONT_FAMILIES) as FontFamilyId[]).map((f) => (
                    <option key={f} value={f}>
                      {FONT_FAMILIES[f].label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={cev("Yazı boyutu")}>
                <select
                  value={s.editor.fontSize}
                  onChange={(e) =>
                    set((d) => {
                      d.editor.fontSize = Number(e.target.value);
                    })
                  }
                >
                  {FONT_SIZES.map((px) => (
                    <option key={px} value={px}>
                      {px} px
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={cev("Satır yüksekliği")}>
                <select
                  value={s.editor.lineHeight}
                  onChange={(e) =>
                    set((d) => {
                      d.editor.lineHeight = Number(e.target.value);
                    })
                  }
                >
                  {LINE_HEIGHTS.map((h) => (
                    <option key={h} value={h}>
                      {h.toLocaleString(yerel())}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          )}
          {section === "behavior" && (
            <div className="pb-toggle-list">
              <Toggle
                label={cev("Satır numaraları")}
                checked={s.editor.lineNumbers}
                onChange={(v) =>
                  set((d) => {
                    d.editor.lineNumbers = v;
                  })
                }
              />
              <Toggle
                label={cev("Satır kaydırma")}
                note={cev(
                  "Uzun satırlar pencereye sığacak şekilde alta geçer.",
                )}
                checked={s.editor.wordWrap}
                onChange={(v) =>
                  set((d) => {
                    d.editor.wordWrap = v;
                  })
                }
              />
              <Toggle
                label={cev("Girinti kılavuzları")}
                checked={s.editor.indentGuides}
                onChange={(v) =>
                  set((d) => {
                    d.editor.indentGuides = v;
                  })
                }
              />
              <Toggle
                label={cev("Renkli parantezler")}
                note={cev("İç içe parantezler düzeyine göre renk alır.")}
                checked={s.editor.bracketColors}
                onChange={(v) =>
                  set((d) => {
                    d.editor.bracketColors = v;
                  })
                }
              />
              <Toggle
                label={cev("Eşleşen parantezi vurgula")}
                checked={s.editor.matchBrackets}
                onChange={(v) =>
                  set((d) => {
                    d.editor.matchBrackets = v;
                  })
                }
              />
              <Toggle
                label={cev("Etkin satırı vurgula")}
                checked={s.editor.activeLine}
                onChange={(v) =>
                  set((d) => {
                    d.editor.activeLine = v;
                  })
                }
              />
              <Toggle
                label={cev("Kod katlama")}
                checked={s.editor.folding}
                onChange={(v) =>
                  set((d) => {
                    d.editor.folding = v;
                  })
                }
              />
              <Toggle
                label={cev("Otomatik girinti")}
                note={cev(
                  "Kapalıyken yeni satır yalnız önceki satırın girintisini korur.",
                )}
                checked={s.editor.autoIndent}
                onChange={(v) =>
                  set((d) => {
                    d.editor.autoIndent = v;
                  })
                }
              />
              <Toggle
                label={cev("Parantez ve tırnakları otomatik kapat")}
                checked={s.editor.autoCloseBrackets}
                onChange={(v) =>
                  set((d) => {
                    d.editor.autoCloseBrackets = v;
                  })
                }
              />
              <Toggle
                label={cev("Editör odak modu")}
                note={cev("Yan ve alt paneller gizlenir; yalnız kod kalır.")}
                checked={s.editor.focusMode}
                onChange={(v) =>
                  set((d) => {
                    d.editor.focusMode = v;
                  })
                }
              />
            </div>
          )}
          {section === "assist" && (
            <>
              <Choice<CompletionMode>
                legend={cev("Çalışma modu")}
                value={s.completion.mode}
                options={[
                  {
                    value: "egitim",
                    label: cev("Eğitim"),
                    note: cev(
                      "Kısa Türkçe açıklamalı öneriler. Yalnız söz dizimi iskeleti verir, çözüm yazmaz.",
                    ),
                  },
                  {
                    value: "serbest",
                    label: cev("Serbest"),
                    note: cev("Dilin anahtar sözcük ve fonksiyon önerileri."),
                  },
                  {
                    value: "sinav",
                    label: cev("Sınav"),
                    note: cev(
                      "Seçilen yardımlar kapanır. Yalnız altyapıdır; sınav sistemi değildir.",
                    ),
                  },
                ]}
                onChange={(mode) =>
                  set((d) => {
                    d.completion.mode = mode;
                  })
                }
              />
              <div className="pb-toggle-list">
                <Toggle
                  label={cev("Otomatik tamamlama")}
                  checked={s.completion.enabled}
                  onChange={(v) =>
                    set((d) => {
                      d.completion.enabled = v;
                    })
                  }
                />
                <Toggle
                  label={cev("Yazarken önerileri göster")}
                  note={cev(
                    "Kapalıyken öneriler yalnız Ctrl+Boşluk ile açılır.",
                  )}
                  checked={s.completion.autoPopup}
                  disabled={!s.completion.enabled}
                  onChange={(v) =>
                    set((d) => {
                      d.completion.autoPopup = v;
                    })
                  }
                />
              </div>
              <fieldset className="pb-choice" disabled={!exam}>
                <legend>{cev("Sınav modunda kapat")}</legend>
                <div className="pb-toggle-list">
                  <Toggle
                    label={cev("Otomatik tamamlama")}
                    checked={s.completion.exam.completion}
                    disabled={!exam}
                    onChange={(v) =>
                      set((d) => {
                        d.completion.exam.completion = v;
                      })
                    }
                  />
                  <Toggle
                    label={cev("Hazır ipuçları")}
                    note={cev(
                      "Örnek hata mesajları ve hazırlanmış satır notları.",
                    )}
                    checked={s.completion.exam.hints}
                    disabled={!exam}
                    onChange={(v) =>
                      set((d) => {
                        d.completion.exam.hints = v;
                      })
                    }
                  />
                  <Toggle
                    label={cev("Öğretici açıklamalar")}
                    note={cev("Satır açıklamaları.")}
                    checked={s.completion.exam.explanations}
                    disabled={!exam}
                    onChange={(v) =>
                      set((d) => {
                        d.completion.exam.explanations = v;
                      })
                    }
                  />
                </div>
              </fieldset>
              <Choice<ExplanationMode>
                legend={cev("Satır açıklamaları")}
                value={s.explanations.mode}
                options={[
                  {
                    value: "both",
                    label: cev("Üzerine gelince kısa, tıklayınca ayrıntılı"),
                  },
                  { value: "hover", label: cev("Yalnız üzerine gelince kısa") },
                  {
                    value: "click",
                    label: cev("Yalnız tıklayınca ayrıntılı (sağ panel)"),
                  },
                  { value: "off", label: cev("Kapalı") },
                ]}
                onChange={(mode) =>
                  set((d) => {
                    d.explanations.mode = mode;
                  })
                }
              />
              <p className="pb-field-note">
                {cev(
                  "İlk açıklamalar 8086 Assembly ve C++ içindir. Tamamlama bir dil sunucusu veya yapay zekâ değildir.",
                )}
              </p>
            </>
          )}
          {section === "notes" && (
            <>
              <Choice<string>
                legend={cev("Çöp kutusunu otomatik temizle")}
                value={String(s.notebook.trashDays)}
                options={[
                  {
                    value: "0",
                    label: cev("Kapalı"),
                    note: cev("Notlar sen silene kadar çöpte kalır."),
                  },
                  { value: "30", label: cev("30 gün") },
                  { value: "60", label: cev("60 gün") },
                  { value: "90", label: cev("90 gün") },
                ]}
                onChange={(v) =>
                  set((d) => {
                    d.notebook.trashDays = Number(v) as TrashDays;
                  })
                }
              />
              {s.notebook.trashDays > 0 && (
                <p className="pb-field-note" role="note">
                  {cev("Çöp kutusunda")} {s.notebook.trashDays}{" "}
                  {cev(
                    "günden uzun süredir bulunan notlar, çöpte zaten olanlar da dahil, bir sonraki profil açılışında kalıcı olarak silinir. Bu işlem geri alınamaz.",
                  )}
                </p>
              )}
              <button
                type="button"
                className="pb-button"
                onClick={() =>
                  set((d) => {
                    d.notebook.listWidth = DEFAULT_NOTEBOOK.listWidth;
                  })
                }
              >
                {cev("Not listesi genişliğini sıfırla")}
              </button>
            </>
          )}
          {section === "backup" &&
            (profile && BACKUPS_AVAILABLE ? (
              <BackupPanel
                profileId={profile.id}
                blocked={
                  props.atHome
                    ? undefined
                    : cev(
                        "Geri yüklemek için önce ana sayfaya dön. Böylece açık çalışman kaydedilir.",
                      )
                }
                onRestored={async () => {
                  await flushSettings().catch(() => undefined);
                  await reloadRestoredProfile(profile.id);
                }}
              />
            ) : (
              <p className="pb-field-note">
                {profile
                  ? cev(
                      "Tarayıcı önizlemesinde kalıcı profil tutulmadığı için yedek alınmaz.",
                    )
                  : cev(
                      "Yedekler profile özeldir. Yedek almak için bir profille giriş yap.",
                    )}
              </p>
            ))}
          {section === "guncelleme" && <Guncellemeler />}
          {section === "help" && <Tanilama />}
          {section === "window" && (
            <>
              <Choice<WindowMode>
                legend={cev("Açılışta")}
                value={s.window.startMode}
                options={[
                  {
                    value: "fullscreen",
                    label: cev("Tam ekran"),
                    note: cev(
                      "Başlık ve görev çubuğu görünmez. F11 ile pencereye geçilir.",
                    ),
                  },
                  { value: "maximized", label: cev("Büyütülmüş pencere") },
                  { value: "normal", label: cev("Normal pencere") },
                ]}
                onChange={(mode) =>
                  set((d) => {
                    d.window.startMode = mode;
                  })
                }
              />
              <Field label={cev("Açılış ekranı")}>
                <select
                  value={knownMonitor ? s.window.monitor : "primary"}
                  onChange={(e) =>
                    set((d) => {
                      d.window.monitor = e.target.value;
                    })
                  }
                >
                  <option value="primary">{cev("Ana ekran")}</option>
                  <option value="active">
                    {cev("Fare imlecinin bulunduğu ekran")}
                  </option>
                  {monitors.map((m, i) => (
                    <option key={m.id} value={m.id}>
                      {monitorLabel(m, i)}
                    </option>
                  ))}
                </select>
              </Field>
              <p className="pb-field-note">
                {cev(
                  "Seçilen ekran bulunamazsa etkin ekran, o da yoksa ana ekran kullanılır. Sistem ekran ayarları değiştirilmez.",
                )}
              </p>
              {IN_TAURI && (
                <div className="pb-inline-actions">
                  <span>{cev("Şimdi:")}</span>
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => void applyWindow("fullscreen")}
                  >
                    {cev("Tam ekran")}
                  </button>
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => void applyWindow("maximized")}
                  >
                    {cev("Büyütülmüş")}
                  </button>
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => void applyWindow("normal")}
                  >
                    {cev("Normal pencere")}
                  </button>
                </div>
              )}
              {IN_TAURI && monitors.length > 1 && (
                <div className="pb-inline-actions">
                  <span>{cev("Taşı:")}</span>
                  {monitors.map((m, i) => (
                    <button
                      key={m.id}
                      type="button"
                      className="pb-button"
                      disabled={m.current}
                      onClick={() =>
                        void moveToMonitor(m.id).catch((e) =>
                          setWindowError(hataMetni(e)),
                        )
                      }
                    >
                      {cev("Ekran")} {i + 1}
                    </button>
                  ))}
                </div>
              )}
              {windowError && (
                <p className="pb-field-error" role="alert">
                  {windowError}
                </p>
              )}
            </>
          )}
        </div>
      </div>
      <div className="pb-dialog-foot">
        <p role="status" className="pb-save-state" data-state={saveState}>
          {recovered && saveState === "idle"
            ? cev("Ayar dosyası okunamadı; varsayılanlar kullanılıyor.")
            : SAVE_TEXT[saveState]}
        </p>
        {props.editorNote && (
          <p className="pb-field-note">
            {props.editorNote}{" "}
            {props.onReopenEditor && (
              <button
                type="button"
                className="pb-link"
                onClick={props.onReopenEditor}
              >
                {cev("Editörü yeniden aç")}
              </button>
            )}
          </p>
        )}
        <button
          type="button"
          className="pb-button pb-button-primary"
          onClick={props.onClose}
        >
          {cev("Kapat")}
        </button>
      </div>
    </Dialog>
  );
}
