import assert from "node:assert/strict";
import { test } from "node:test";
import { CppTutarlilik } from "../../src/cpplab/tutarlilik.ts";

test("C++: oturum açılmadan gelen olay ve yanıt atılır", () => {
  const t = new CppTutarlilik();
  assert.equal(t.olay({ oturum: 1, istek: 1, tur: "derleniyor" }), false);
  assert.equal(t.yanit({ oturum: 1, istek: 1 }), false);
});

test("C++: eski oturumun gecikmiş sonucu yeni oturuma ulaşmaz", () => {
  const t = new CppTutarlilik();
  t.oturumAyarla(1);
  assert.equal(t.yanit({ oturum: 1, istek: 1 }), true);
  t.oturumAyarla(2);
  assert.equal(t.olay({ oturum: 1, istek: 5, tur: "bitti" }), false);
  assert.equal(t.yanit({ oturum: 1, istek: 5 }), false);
  assert.equal(t.yanit({ oturum: 2, istek: 1 }), true);
});

test("C++: yeni istek başladıktan sonra eski isteğin yanıtı atılır", () => {
  const t = new CppTutarlilik();
  t.oturumAyarla(3);
  assert.equal(t.olay({ oturum: 3, istek: 1, tur: "derleniyor" }), true);
  assert.equal(t.olay({ oturum: 3, istek: 2, tur: "derleniyor" }), true);
  assert.equal(t.yanit({ oturum: 3, istek: 1 }), false);
  assert.equal(t.yanit({ oturum: 3, istek: 2 }), true);
  t.oturumAyarla(null);
  assert.equal(t.yanit({ oturum: 3, istek: 2 }), false);
});
