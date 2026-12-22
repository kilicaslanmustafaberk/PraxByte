import assert from "node:assert/strict";
import test from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { ILERI } from "../../src/lessons/cpp/ileri.ts";
import { ILERI2 } from "../../src/lessons/cpp/ileri2.ts";
import { checkChoice, checkOutput } from "../../src/lessons/types.ts";

const veri = { ...ILERI, ...ILERI2 };
const dersler = await Promise.all(
  CATALOG.filter((m) => /^cpp\.c(19|2[0-3])-/.test(m.id)).map((m) => m.load()),
);

test("C19–C23'ün her dersinin kendi soruları var", () => {
  assert.equal(dersler.length, 19);
  assert.deepEqual(
    Object.keys(veri).sort(),
    dersler.map((d) => d.topic).sort(),
  );
});

test("seçmeli sorularda en az üç seçenek ve her yanlışın kendi açıklaması var", () => {
  for (const [konu, v] of Object.entries(veri))
    for (const s of [...v.kolay, ...v.zor]) {
      const yanlis = Object.entries(s.w);
      assert.ok(yanlis.length >= 2 && yanlis.length <= 3, `${konu}: ${s.ad}`);
      assert.ok(!(s.a in s.w), `${konu}: ${s.ad}`);
      assert.equal(new Set(yanlis.map(([, n]) => n)).size, yanlis.length);
      for (const [, n] of yanlis) assert.ok(n.length > 25, `${konu}: ${n}`);
    }
});

test("ileri C++ üreteçleri sürüm 2; yanlış cevap kendi nedenini gösterir", () => {
  for (const d of dersler)
    for (const g of d.exercises) {
      assert.equal(g.version, 2, g.id);
      const tuzakli = new Set();
      for (let s = 0; s < 60; s++) {
        const e = g.make(s);
        if (e.kind === "choice")
          for (const q of e.questions)
            for (const o of q.options.filter((x) => x !== q.answer)) {
              const v = checkChoice(e, { [q.id]: o });
              assert.equal(v.status, "wrong");
              assert.ok(v.message.includes(q.why[o]), `${g.id}: ${o}`);
            }
        if (e.kind !== "output") continue;
        for (const t of e.traps) {
          assert.match(t.output.join(" "), /^-?\d+( -?\d+)?$/, `${g.id}/${s}`);
          assert.equal(checkOutput(e, t.output.join("\n")).status, "wrong");
          tuzakli.add(e.family);
        }
      }
      if (g.id.startsWith("sonuc-")) assert.equal(tuzakli.size, 3, g.id);
    }
});
