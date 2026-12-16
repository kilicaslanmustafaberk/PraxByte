import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveEscape } from "../../src/app/escape.ts";

const base = {
  modalOpen: false,
  focusInEditor: false,
  menuOpen: false,
  canGoBack: false,
};

test("ESC öncelik sırası", () => {
  assert.equal(
    resolveEscape({
      ...base,
      modalOpen: true,
      focusInEditor: true,
      menuOpen: true,
      canGoBack: true,
    }),
    "modal",
  );
  assert.equal(
    resolveEscape({
      ...base,
      focusInEditor: true,
      menuOpen: true,
      canGoBack: true,
    }),
    "editor",
  );
  assert.equal(
    resolveEscape({ ...base, menuOpen: true, canGoBack: true }),
    "menu",
  );
  assert.equal(resolveEscape({ ...base, canGoBack: true }), "back");
  assert.equal(resolveEscape(base), "exit");
});

test("editörde yazarken ESC çıkış paneli açmaz", () => {
  assert.equal(resolveEscape({ ...base, focusInEditor: true }), "editor");
});
