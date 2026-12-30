// 8086 alıştırma üreticileri: üretilen metinler ve düzeltme sorusunun sayıları (0137).
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { read, run } from "../../src/lessons/sim8086.ts";

const uretilenler = async (tohum, on = "asm8086.") => {
  const liste = [];
  for (const m of CATALOG.filter((x) => x.id.startsWith(on))) {
    const ders = await m.load();
    for (const g of ders.exercises)
      for (let s = 0; s < tohum; s++) liste.push([m.id, g.make(s)]);
  }
  return liste;
};

test("üretilen soru ve çözüm metinlerinde ham null, undefined ve NaN yoktur", async () => {
  const liste = await uretilenler(60);
  assert.ok(liste.length > 5000, `yalnız ${liste.length} soru üretildi`);
  const hatali = new Set();
  for (const [ders, e] of liste) {
    const metin = [e.prompt, ...(e.hints ?? []), ...(e.solution ?? [])];
    if (metin.some((x) => /\b(null|undefined|NaN)\b/.test(x)))
      hatali.add(`${ders} ${e.id}/${e.family}`);
  }
  assert.deepEqual([...hatali], []);
});

test("'Neden düzeltme gerekir?' sorusunda DAA sonucu gerçekten değiştirir", async () => {
  const sorular = (await uretilenler(600, "asm8086.a18-duzeltme")).filter(
    ([, e]) => e.family === "neden düzeltme",
  );
  assert.ok(sorular.length > 100, `yalnız ${sorular.length} soru denetlendi`);
  const gereksiz = [];
  for (const [, e] of sorular) {
    const once = read(run(e.code, {}).state, "AL");
    const sonra = read(run([...e.code, "DAA"], {}).state, "AL");
    if (once === sonra) gereksiz.push(e.code.join(" / "));
  }
  assert.deepEqual(gereksiz, []);
});
