import assert from "node:assert/strict";
import { test } from "node:test";
import { en } from "../../src/dil/en.ts";
import { dil, metinler } from "../../src/dil/index.ts";
import { tr } from "../../src/dil/tr.ts";

const yollar = (o, on = "") =>
  Object.entries(o).flatMap(([k, v]) =>
    v && typeof v === "object" ? yollar(v, `${on}${k}.`) : [[on + k, v]],
  );

test("açılışta dil Türkçedir", () => {
  assert.equal(dil(), "tr");
  assert.equal(metinler(), tr);
});

test("iki dilde aynı metinler ve değişkenler vardır; boş ya da çevrilmemiş metin yok", () => {
  const [a, b] = [yollar(tr), new Map(yollar(en))];
  assert.deepEqual(a.map(([k]) => k).sort(), [...b.keys()].sort());
  for (const [k, v] of a) {
    const c = b.get(k);
    assert.equal(typeof c, typeof v, k);
    if (typeof v === "function") {
      assert.equal(c.length, v.length, k);
      assert.ok(c("@@").includes("@@") && v("@@").includes("@@"), k);
    }
    const yazi = typeof c === "function" ? c("X") : c;
    assert.ok(yazi.trim() && !/[çğışÇĞİŞ]/.test(yazi), `${k}: ${yazi}`);
  }
});
