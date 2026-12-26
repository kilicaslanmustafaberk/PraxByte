import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";

test("sık yapılan hatalar ve gerçek kullanım metni derse özgüdür, kopya değildir", async () => {
  const gorulen = new Map();
  for (const m of CATALOG) {
    const y = await m.load();
    const l = y.default ?? y;
    assert.ok(l.mistakes.length > 0, m.id);
    for (const h of l.mistakes)
      for (const alan of ["mistake", "why", "fix"]) {
        assert.ok(h[alan]?.length > 8, `${m.id}: ${alan} boş ya da çok kısa`);
        if (h[alan].length < 40) continue;
        assert.ok(
          !gorulen.has(h[alan]),
          `${m.id} ve ${gorulen.get(h[alan])}: ${h[alan]}`,
        );
        gorulen.set(h[alan], m.id);
      }
    for (const g of l.realWorld)
      assert.ok(
        !l.use.includes(g),
        `${m.id}: gerçek kullanım, "nerede kullanılır" kopyası`,
      );
  }
});
