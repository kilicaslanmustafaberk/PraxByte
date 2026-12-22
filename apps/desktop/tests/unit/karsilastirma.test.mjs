import assert from "node:assert/strict";
import test from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { KARSILASTIRMALAR } from "../../src/lessons/karsilastirmalar.ts";
import { read, run } from "../../src/lessons/sim8086.ts";

test("karşılaştırmalar tam; ders bağlantıları doğru dile gider", () => {
  assert.ok(KARSILASTIRMALAR.length >= 10);
  assert.equal(
    new Set(KARSILASTIRMALAR.map((k) => k.id)).size,
    KARSILASTIRMALAR.length,
  );
  for (const k of KARSILASTIRMALAR) {
    for (const x of ["amac", "fark", "yanilgi"])
      assert.match(k[x], /[.]$/, `${k.id}.${x}`);
    for (const [dil, y] of Object.entries(k.diller)) {
      const l = CATALOG.find((d) => d.id === y.ders);
      assert.equal(l?.course.id, dil, `${k.id}: ${y.ders}`);
      // Karşılığı olmayan dilde kod gösterilmez ve bu açıkça söylenir.
      assert.equal(!y.kod, !y.sonuc, k.id);
      if (!y.kod) assert.match(y.aciklama, /^Karşılığı yoktur\./);
      for (const s of y.kod ?? []) assert.ok(s.length <= 64, s);
    }
  }
});

test("Assembly karşılaştırma örnekleri yazılan sonucu verir", () => {
  for (const k of KARSILASTIRMALAR) {
    const { kod, sonuc } = k.diller.asm8086;
    const r = run(kod);
    assert.equal(r.error, null, `${k.id}: ${JSON.stringify(r.error)}`);
    const beklenen = [...sonuc.matchAll(/([A-Z]{2}) = ([0-9A-Fh]+)/g)];
    assert.ok(beklenen.length, k.id);
    for (const [, y, v] of beklenen)
      assert.equal(
        read(r.state, y),
        v.endsWith("h") ? Number.parseInt(v, 16) : Number(v),
        `${k.id}: ${y}`,
      );
  }
});
