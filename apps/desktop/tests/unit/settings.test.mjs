import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_SETTINGS,
  editorViewOptions,
  effectiveAssist,
  normalizeSettings,
  toDocument,
} from "../../src/app/settings.ts";

test("varsayılanlar: tam ekran, CodeMirror, eğitim modu", () => {
  const s = normalizeSettings(null);
  assert.equal(s.window.startMode, "fullscreen");
  assert.equal(s.editor.kind, "codemirror");
  assert.equal(s.completion.mode, "egitim");
  assert.deepEqual(s, DEFAULT_SETTINGS);
});

test("bozuk veya eski belge açılışı engellemez", () => {
  assert.deepEqual(normalizeSettings("bozuk"), DEFAULT_SETTINGS);
  assert.deepEqual(
    normalizeSettings({ version: 0, editor: { kind: "monaco" } }),
    DEFAULT_SETTINGS,
  );
  const s = normalizeSettings({
    version: 1,
    window: { startMode: "kiosk", monitor: 3 },
    editor: {
      kind: "vim",
      fontSize: 999,
      theme: "praxbyte-light",
      wordWrap: "evet",
    },
    layout: { left: -50, bottom: 10000, menuDar: "evet" },
  });
  assert.equal(s.window.startMode, "fullscreen");
  assert.equal(s.window.monitor, "primary");
  assert.equal(s.editor.kind, "codemirror");
  assert.equal(s.editor.fontSize, 14);
  assert.equal(s.editor.theme, "praxbyte-light");
  assert.equal(s.editor.wordWrap, false);
  assert.equal(s.layout.left, 160);
  assert.equal(s.layout.bottom, 600);
  assert.equal(s.layout.menuDar, false);
});

test("erişilebilirlik ayarı doğrulanır; eski kayıtta varsayılanla tamamlanır", () => {
  const doc = toDocument(DEFAULT_SETTINGS);
  const oku = (accessibility) =>
    normalizeSettings({ ...doc, accessibility }).accessibility;
  assert.deepEqual(oku(undefined), {
    uiScale: 100,
    contrast: "normal",
    tema: "koyu",
    azHareket: false,
    acilis: true,
    duzey: "dengeli",
    onceki: null,
  });
  assert.deepEqual(oku({ uiScale: 125, contrast: "yuksek", azHareket: true }), {
    uiScale: 125,
    contrast: "yuksek",
    tema: "koyu",
    azHareket: true,
    acilis: true,
    duzey: "dengeli",
    onceki: null,
  });
  assert.deepEqual(oku({ uiScale: 900, contrast: "x", azHareket: "x" }), {
    uiScale: 100,
    contrast: "normal",
    tema: "koyu",
    azHareket: false,
    acilis: true,
    duzey: "dengeli",
    onceki: null,
  });
});

test("laboratuvar ayarı doğrulanır: sınırlar, sekme ve son dosyalar", () => {
  const doc = toDocument(DEFAULT_SETTINGS);
  const s = normalizeSettings({
    ...doc,
    lab: {
      layout: { left: 5, right: 9999, bottom: 100, showLeft: false },
      base: "oct",
      explain: false,
      bottomTab: "yigin",
      recent: [
        "lab-a",
        "lab-a",
        "ornek-asm",
        "lab-../x",
        7,
        "lab-b",
        "lab-c",
        "lab-d",
        "lab-e",
        "lab-f",
      ],
    },
  });
  assert.equal(s.lab.layout.left, 160);
  assert.equal(s.lab.layout.right, 720);
  assert.equal(s.lab.layout.showLeft, false);
  assert.equal(s.lab.layout.showRight, true);
  assert.equal(s.lab.base, "hex");
  assert.equal(s.lab.explain, false);
  assert.equal(s.lab.bottomTab, "yigin");
  assert.deepEqual(s.lab.recent, ["lab-a", "lab-b", "lab-c", "lab-d", "lab-e"]);
});

test("laboratuvar yazı ölçeği ve kod takibi doğrulanır", () => {
  const doc = toDocument(DEFAULT_SETTINGS);
  const gecerli = normalizeSettings({
    ...doc,
    lab: { ...doc.lab, uiScale: 125, followCode: false },
  });
  assert.equal(gecerli.lab.uiScale, 125);
  assert.equal(gecerli.lab.followCode, false);
  const bozuk = normalizeSettings({
    ...doc,
    lab: { ...doc.lab, uiScale: 300, followCode: "evet" },
  });
  assert.equal(bozuk.lab.uiScale, 100);
  assert.equal(bozuk.lab.followCode, true);
});

test("belge yalnız izinli üst düzey alanları taşır", () => {
  const doc = toDocument(DEFAULT_SETTINGS);
  assert.deepEqual(Object.keys(doc).sort(), [
    "accessibility",
    "completion",
    "editor",
    "explanations",
    "lab",
    "layout",
    "notebook",
    "version",
    "window",
  ]);
  assert.deepEqual(
    normalizeSettings(JSON.parse(JSON.stringify(doc))),
    DEFAULT_SETTINGS,
  );
});

test("sınav modu yardımları kapatır, kapatılmayanı bırakır", () => {
  const exam = normalizeSettings({ version: 1, completion: { mode: "sinav" } });
  assert.deepEqual(effectiveAssist(exam), {
    completion: "off",
    autoPopup: true,
    hints: false,
    explanations: "off",
  });
  const partial = normalizeSettings({
    version: 1,
    completion: {
      mode: "sinav",
      exam: { completion: false, hints: true, explanations: false },
    },
    explanations: { mode: "hover" },
  });
  const a = effectiveAssist(partial);
  assert.equal(a.completion, "serbest");
  assert.equal(a.hints, false);
  assert.equal(a.explanations, "hover");
});

test("tamamlama kapatılabilir ve kaynak moda göre seçilir", () => {
  const off = normalizeSettings({ version: 1, completion: { enabled: false } });
  assert.equal(editorViewOptions(off).completion, "off");
  const free = normalizeSettings({
    version: 1,
    completion: { mode: "serbest", autoPopup: false },
  });
  assert.equal(editorViewOptions(free).completion, "serbest");
  assert.equal(editorViewOptions(free).completionAutoPopup, false);
  assert.equal("kind" in editorViewOptions(free), false);
});
