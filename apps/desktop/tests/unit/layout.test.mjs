import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BOTTOM_MAX_SHARE,
  DEFAULT_LAYOUT,
  fitLayout,
  MIN_EDITOR,
  MIN_SIZE,
  maxPanelSize,
  resizePanel,
  SPLITTER,
  sanitizeLayout,
  togglePanel,
} from "../../src/prototype/layout.ts";

const editorWidth = (f, width) =>
  width -
  (f.showLeft ? f.left + SPLITTER : 0) -
  (f.showRight ? f.right + SPLITTER : 0);

test("geniş pencerede varsayılan düzen değişmez", () => {
  const f = fitLayout(DEFAULT_LAYOUT, 1920, 1000);
  assert.equal(f.left, DEFAULT_LAYOUT.left);
  assert.equal(f.right, DEFAULT_LAYOUT.right);
  assert.equal(f.bottom, DEFAULT_LAYOUT.bottom);
  assert.deepEqual(f.autoHidden, []);
});

test("hiçbir genişlikte editör en küçük boyutun altına inmez, paneller çakışmaz", () => {
  for (let width = 340; width <= 2600; width += 7) {
    for (const height of [400, 590, 1080]) {
      const f = fitLayout(DEFAULT_LAYOUT, width, height);
      assert.ok(editorWidth(f, width) >= MIN_EDITOR.width, `genişlik ${width}`);
      if (f.showBottom)
        assert.ok(height - f.bottom - SPLITTER >= MIN_EDITOR.height);
      if (f.showLeft) assert.ok(f.left >= MIN_SIZE.left);
      if (f.showRight) assert.ok(f.right >= MIN_SIZE.right);
    }
  }
});

test("dar pencerede önce sağ, sonra sol panel geçici olarak gizlenir", () => {
  const medium = fitLayout(DEFAULT_LAYOUT, 640, 480);
  assert.deepEqual(medium.autoHidden, ["right"]);
  assert.equal(medium.showLeft, true);
  const narrow = fitLayout(DEFAULT_LAYOUT, 340, 400);
  assert.deepEqual(narrow.autoHidden, ["right", "left"]);
  // Kullanıcı ayarı korunur; yalnız görünüm değişir.
  assert.equal(DEFAULT_LAYOUT.showRight, true);
});

test("genişletilmiş editörde paneller gizlenir, boyutlar korunur", () => {
  const expanded = { ...DEFAULT_LAYOUT, left: 320, editorExpanded: true };
  const f = fitLayout(expanded, 1600, 900);
  assert.equal(f.showLeft || f.showRight || f.showBottom, false);
  const back = togglePanel(expanded, "left");
  assert.equal(back.editorExpanded, false);
  assert.equal(back.showLeft, true);
  assert.equal(back.left, 320);
});

test("panel aç/kapa yalnız ilgili paneli değiştirir", () => {
  const hidden = togglePanel(DEFAULT_LAYOUT, "bottom");
  assert.equal(hidden.showBottom, false);
  assert.equal(hidden.showLeft, true);
  assert.equal(togglePanel(hidden, "bottom").showBottom, true);
});

test("yeniden boyutlandırma sınırların dışına çıkmaz", () => {
  const small = resizePanel(DEFAULT_LAYOUT, "left", 10, 1600, 900);
  assert.equal(small.left, MIN_SIZE.left);
  const big = resizePanel(DEFAULT_LAYOUT, "left", 5000, 1600, 900);
  assert.equal(big.left, maxPanelSize(DEFAULT_LAYOUT, "left", 1600, 900));
  const f = fitLayout(big, 1600, 900);
  assert.ok(editorWidth(f, 1600) >= MIN_EDITOR.width);
  const tall = resizePanel(DEFAULT_LAYOUT, "bottom", 5000, 1600, 900);
  // Alt panel yüksekliğin en çok %40'ını alır; editör çoğunlukta kalır.
  assert.equal(tall.bottom, Math.round(900 * BOTTOM_MAX_SHARE));
});

test("dar ve alçak pencerede alt panel editörü kaplamaz", () => {
  const big = { ...DEFAULT_LAYOUT, bottom: 600 };
  for (const height of [480, 600, 760]) {
    const f = fitLayout(big, 640, height);
    if (f.showBottom) {
      assert.ok(
        f.bottom <= Math.round(height * BOTTOM_MAX_SHARE),
        String(height),
      );
      assert.ok(
        height - f.bottom - SPLITTER >= MIN_EDITOR.height,
        String(height),
      );
    }
  }
});

test("bozuk oturum verisi varsayılan düzene döner", () => {
  assert.deepEqual(sanitizeLayout(null), DEFAULT_LAYOUT);
  assert.deepEqual(sanitizeLayout("x"), DEFAULT_LAYOUT);
  const partial = sanitizeLayout({
    left: 300.4,
    right: Number.NaN,
    showLeft: "evet",
  });
  assert.equal(partial.left, 300);
  assert.equal(partial.right, DEFAULT_LAYOUT.right);
  assert.equal(partial.showLeft, DEFAULT_LAYOUT.showLeft);
});
