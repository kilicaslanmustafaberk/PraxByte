import assert from "node:assert/strict";
import test from "node:test";
import { createAutosave, preserveLines } from "../../src/prototype/autosave.ts";

test("750 ms sessizlik, sürekli yazarken 5 saniye, boşta sıfır yazma", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let n = 0;
  const s = createAutosave(
    async () => {
      n++;
    },
    () => {},
    assert.fail,
  );
  s.change();
  t.mock.timers.tick(700);
  s.change();
  t.mock.timers.tick(749);
  await Promise.resolve();
  assert.equal(n, 0);
  t.mock.timers.tick(1);
  await new Promise((r) => setImmediate(r));
  assert.equal(n, 1);
  for (let i = 0; i < 10; i++) {
    s.change();
    t.mock.timers.tick(500);
  }
  await new Promise((r) => setImmediate(r));
  assert.equal(n, 2);
  t.mock.timers.tick(60000);
  await s.flush();
  assert.equal(n, 2);
});
test("eşzamanlı geçişler aynı yazıcıyı bekler, geç yanıt yeni metni onaylamaz", async () => {
  let value = 1;
  const calls = [],
    states = [];
  const { promise, resolve } = Promise.withResolvers();
  const s = createAutosave(
    async () => {
      calls.push(value);
      await promise;
    },
    (v) => states.push(v),
    assert.fail,
  );
  s.change();
  const a = s.flush();
  await Promise.resolve();
  value = 2;
  s.change();
  const b = s.flush();
  assert.deepEqual(calls, [1]);
  assert.ok(!states.includes("Kaydedildi"));
  resolve();
  await Promise.all([a, b]);
  assert.deepEqual(calls, [1, 2]);
  assert.equal(states.filter((k) => k === "Kaydedildi").length, 1);
  assert.equal(s.pending(), false);
});
test("hata kirli durumu korur, yeniden deneme beklemeden yazar", async () => {
  let fail = true;
  const states = [];
  const s = createAutosave(
    async () => {
      if (fail) throw Error();
    },
    (v) => states.push(v),
    assert.fail,
  );
  s.change();
  await assert.rejects(s.flush());
  assert.equal(states.at(-1), "Kaydedilemedi");
  assert.ok(s.pending());
  fail = false;
  await s.flush();
  assert.equal(states.at(-1), "Kaydedildi");
  s.change();
  s.dispose();
  await s.flush();
  assert.equal(states.at(-1), "Değişiklik var");
});
test("boş belge, Türkçe, girinti ve satır sonları", () => {
  assert.equal(preserveLines("", "\r\n"), "");
  assert.equal(preserveLines("\tĞı \n\n", "\r\n"), "\tĞı \r\n\r\n");
  assert.equal(preserveLines(" \n\n", " \r\n\n"), " \r\n\n");
});

test("arka planda yavaş yanıt sonraki değişikliğin 750 ms süresini kısaltmaz", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { promise, resolve } = Promise.withResolvers();
  let writes = 0;
  const s = createAutosave(
    async () => {
      writes++;
      await promise;
    },
    () => {},
    assert.fail,
  );
  s.change();
  t.mock.timers.tick(750);
  await Promise.resolve();
  s.change();
  resolve();
  await new Promise((r) => setImmediate(r));
  t.mock.timers.tick(749);
  await Promise.resolve();
  assert.equal(writes, 1);
  t.mock.timers.tick(1);
  await new Promise((r) => setImmediate(r));
  assert.equal(writes, 2);
});
