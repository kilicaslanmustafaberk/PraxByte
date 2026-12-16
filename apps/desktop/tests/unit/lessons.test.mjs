// Ders içerikleri (0.6C.8): her ders ve her üreteç için yapısal ve anlamsal tutarlılık.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { check } from "../../src/lessons/sim8086.ts";
import {
  checkChoice,
  checkPredict,
  checkWrite,
  demoSteps,
} from "../../src/lessons/types.ts";

const lessons = await Promise.all(
  CATALOG.map(async (m) => [m, await m.load()]),
);
const SEEDS = 200;

test("katalog kimlikleri eşsiz ve içerikle aynı", () => {
  assert.equal(new Set(CATALOG.map((m) => m.id)).size, CATALOG.length);
  for (const [m, l] of lessons) assert.equal(l.id, m.id);
  assert.ok(
    CATALOG.some((m) => m.id === "asm8086.01-mov"),
    "MOV ders kimliği korunmalı",
  );
});

test("her derste neden, nerede, anlatım, terim, sık hata ve kaynak var", () => {
  for (const [m, l] of lessons) {
    assert.ok(l.why && l.use, m.id);
    assert.ok(l.intro.length > 0, m.id);
    assert.ok(l.terms.length > 0, m.id);
    assert.ok(l.mistakes.length > 0, m.id);
    assert.ok(l.sources.length > 0, m.id);
  }
});

test("hazır adım gösterimi hatasız ve yazarın beklediği sonuçla aynı", () => {
  for (const [m, l] of lessons) {
    if (!l.demo) continue;
    const d = demoSteps(l.demo);
    assert.equal(d.error, null, m.id);
    assert.equal(
      l.demo.notes.length,
      d.steps.length,
      `${m.id}: adım açıklaması sayısı`,
    );
    for (const [k, v] of Object.entries(l.demo.expect)) {
      const i = l.demo.show.indexOf(k);
      assert.ok(i >= 0, `${m.id}: ${k} gösterilmeli`);
      assert.equal(d.steps.at(-1).values[i], v, `${m.id}: ${k}`);
    }
  }
});

test("her derste Kolay, Orta, Zor ve her üreteçte en az iki kurgu ailesi", () => {
  for (const [m, l] of lessons) {
    assert.deepEqual(
      l.exercises.map((g) => g.make(0).level),
      ["Kolay", "Orta", "Zor"],
      m.id,
    );
    for (const g of l.exercises)
      assert.ok(g.families.length >= 2, `${m.id}/${g.id}`);
  }
});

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

test(`${SEEDS} tohumda doğru cevap kabul ediliyor, kod 8086 için geçerli`, () => {
  for (const [m, l] of lessons)
    for (const g of l.exercises)
      for (let s = 0; s < SEEDS; s++) {
        const e = g.make(s);
        const where = `${m.id}/${g.id}/${s}`;
        assert.ok(e.hints.length && e.solution.length, where);
        if (!e.badCode && e.kind !== "write" && e.code.length)
          assert.equal(
            check(e.code),
            null,
            `${where}: ${JSON.stringify(e.code)}`,
          );
        if (e.kind === "choice") {
          for (const q of e.questions) {
            assert.ok(q.options.includes(q.answer), where);
            assert.equal(
              new Set(q.options).size,
              q.options.length,
              `${where}: yinelenen seçenek`,
            );
            assert.ok(
              !(q.answer in (q.why ?? {})),
              `${where}: doğru seçeneğe yanlış açıklaması`,
            );
          }
          const right = Object.fromEntries(
            e.questions.map((q) => [q.id, q.answer]),
          );
          assert.equal(checkChoice(e, right).status, "ok", where);
        }
        if (e.kind === "predict") {
          const right = Object.fromEntries(
            e.fields.map((f) => [f.key, String(f.answer)]),
          );
          assert.equal(checkPredict(e, right).status, "ok", where);
          for (const t of e.traps ?? []) {
            const same = e.fields.every(
              (f) => !(f.key in t.values) || t.values[f.key] === f.answer,
            );
            assert.ok(!same, `${where}: tuzak doğru cevapla aynı`);
          }
        }
        if (e.kind === "write") {
          const v = checkWrite(e, e.answer);
          assert.equal(v.status, "ok", `${where}: ${v.message}`);
          assert.equal(e.answer.length, e.blanks.length, where);
        }
      }
});

test("boş ve okunamayan giriş yanlış sayılmaz", () => {
  for (const [, l] of lessons)
    for (const g of l.exercises) {
      const e = g.make(0);
      if (e.kind === "choice")
        assert.equal(checkChoice(e, {}).status, "notice");
      if (e.kind === "predict")
        assert.equal(checkPredict(e, {}).status, "notice");
      if (e.kind === "write") {
        assert.equal(checkWrite(e, []).status, "notice");
        assert.equal(checkWrite(e, ["%%%"]).status, "notice");
      }
    }
});

test("MOV: ters yazım, sabit sayı ve yanlış sıra kavramıyla açıklanır", () => {
  const mov = lessons.find(([m]) => m.id === "asm8086.01-mov")[1];
  const hard = mov.exercises[2].make(0);
  assert.equal(hard.family, "sayaca kopyala");
  assert.equal(checkWrite(hard, ["MOV CX, AX"]).status, "ok");
  assert.equal(checkWrite(hard, ["  mov cx,ax ; kopya"]).status, "ok");
  assert.match(checkWrite(hard, ["MOV AX, CX"]).message, /yer değiştirmiş/);
  assert.match(
    checkWrite(hard, ["MOV CX, 250"]).message,
    /sayısal olarak aynı/,
  );
  const medium = mov.exercises[1].make(0);
  assert.deepEqual(
    medium.fields.map((f) => [f.key, f.answer]),
    [
      ["AX", 3],
      ["BX", 7],
      ["CX", 7],
    ],
  );
  assert.match(
    checkPredict(medium, { AX: "3", BX: "3", CX: "7" }).message,
    /kopya değişmez/,
  );
});
