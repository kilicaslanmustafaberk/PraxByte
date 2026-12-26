/** Soru üreteçlerinin çeşitliliği. lessons.test.mjs'ten ayrıldı; iki dosya aynı anda çalışır. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";

const lessons = await Promise.all(
  CATALOG.map(async (m) => [m, await m.load()]),
);
const SEEDS = 200;

test("üreteçler belirlenimci; tohum 0 sabit örnek; bütün aileler üretiliyor", () => {
  for (const [m, l] of lessons)
    for (const g of l.exercises) {
      assert.deepEqual(
        JSON.stringify(g.make(0)),
        JSON.stringify(g.make(0)),
        m.id,
      );
      const seen = new Set();
      for (let s = 0; s < SEEDS; s++) seen.add(g.make(s).family);
      assert.equal(seen.size, g.families.length, `${m.id}/${g.id}`);
    }
});

test("her kurgu ailesi en az üç farklı örnek üretir", () => {
  for (const [m, l] of lessons)
    for (const g of l.exercises) {
      const seen = new Map();
      for (let s = 1; s < 120; s++) {
        const e = g.make(s);
        const k = JSON.stringify([
          e.code,
          e.prompt,
          e.init ?? null,
          e.tests?.map((t) => t.init) ?? null,
          e.questions?.map((q) => [q.label, q.options]) ?? null,
        ]);
        seen.set(e.family, (seen.get(e.family) ?? new Set()).add(k));
      }
      for (const [f, set] of seen)
        if (g.make(0).kind === "write")
          assert.ok(set.size >= 3, `${m.id}/${g.id} [${f}]: ${set.size}`);
    }
});

test("yazma sorusunda öğrencinin gördüğü örnek de tohumla değişir", () => {
  // Gizli sınamalar değişse bile ekranda hep aynı veri görünmesin (0.6C.10 bulgusu).
  for (const [m, l] of lessons)
    for (const g of l.exercises) {
      const seen = new Map();
      for (let s = 1; s < 60; s++) {
        const e = g.make(s);
        if (e.kind !== "write") continue;
        const k = JSON.stringify([e.code, e.prompt, e.init ?? null]);
        seen.set(e.family, (seen.get(e.family) ?? new Set()).add(k));
      }
      for (const [f, set] of seen)
        assert.ok(set.size >= 2, `${m.id}/${g.id} [${f}]: ${set.size}`);
    }
});
