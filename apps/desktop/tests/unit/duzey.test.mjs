/** Çalışma düzeyi (0130): hazır ayarlar geri alınabilir, elle yapılan değişiklik korunur. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { DUZEYLER, duzeySec } from "../../src/app/duzey.ts";
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  toDocument,
} from "../../src/app/settings.ts";

const ayar = (kind, azHareket) => {
  const s = structuredClone(DEFAULT_SETTINGS);
  s.editor.kind = kind;
  s.accessibility.azHareket = azHareket;
  return s;
};

test("Hangi sırayla gezilirse gezilsin dengeliye dönünce kendi ayarlar geri gelir", () => {
  for (const kind of ["codemirror", "monaco"])
    for (const az of [true, false])
      for (const yol of [
        ["hafif"],
        ["tam"],
        ["hafif", "tam"],
        ["tam", "hafif", "tam"],
      ]) {
        const ilk = ayar(kind, az);
        const once = structuredClone(ilk);
        let s = ilk;
        for (const d of yol) s = duzeySec(s, d);
        assert.equal(
          s.editor.kind,
          yol.at(-1) === "tam" ? "monaco" : "codemirror",
        );
        // Her düzey kayda yazılıp okunduğunda aynı kalır.
        assert.deepEqual(normalizeSettings(toDocument(s)), s);
        assert.deepEqual(duzeySec(s, "dengeli"), ilk);
        assert.deepEqual(ilk, once, "verilen ayar değişmez");
      }
});

test("Düzey seçiliyken elle değiştirilen ayar dengeliye dönünce ezilmez", () => {
  const s = duzeySec(ayar("monaco", false), "hafif");
  s.accessibility.azHareket = false;
  const d = duzeySec(s, "dengeli");
  assert.equal(d.accessibility.azHareket, false);
  assert.equal(d.editor.kind, "monaco");
  assert.equal(d.accessibility.onceki, null);
});

test("Eski ya da bozuk kayıt dengeli açılır", () => {
  const eski = toDocument(ayar("monaco", true));
  delete eski.accessibility.duzey;
  delete eski.accessibility.onceki;
  const s = normalizeSettings(eski);
  assert.equal(s.accessibility.duzey, "dengeli");
  assert.equal(s.editor.kind, "monaco");
  for (const duzey of [null, 3, "ultra", {}])
    assert.equal(
      normalizeSettings({ ...eski, accessibility: { duzey, onceki: "x" } })
        .accessibility.duzey,
      "dengeli",
    );
  assert.deepEqual(DUZEYLER, ["hafif", "dengeli", "tam"]);
});
