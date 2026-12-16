import assert from "node:assert/strict";
import { test } from "node:test";
import { L01_MOV } from "../../src/lessons/asm8086/l01-mov.ts";
import {
  checkMov,
  nextSeed,
  normalizeAsm,
  random,
  traceMov,
} from "../../src/lessons/types.ts";

const [EASY, MEDIUM, HARD] = L01_MOV.exercises;
const SEEDS = [0, 1, 2, 3, 42, 777, 123456, 4294967295];

test("ders kimliği sabit, metin düzeltmeleri yerinde", () => {
  assert.equal(L01_MOV.id, "asm8086.01-mov");
  const text = JSON.stringify(L01_MOV.intro);
  assert.match(text, /işaretsiz yorumlandığında, 0 ile 65\.535/);
  assert.match(text, /Intel 8086'nın komutlarını inceliyoruz/);
});

test("adım gösterimi değerleri satırlarla tutarlı", () => {
  const d = L01_MOV.demo;
  const start = d.steps[0].values;
  for (const s of d.steps.slice(1))
    assert.deepEqual(s.values, traceMov(d.code.slice(0, s.line + 1), start));
});

test("üretim tekrarlanabilir: aynı tohum aynı soru", () => {
  for (const g of L01_MOV.exercises)
    for (const seed of SEEDS) assert.deepEqual(g.make(seed), g.make(seed));
});

test("tohum 0 dersin ilk sabit örneği", () => {
  assert.deepEqual(EASY.make(0).code, ["MOV DX, BX"]);
  assert.deepEqual(MEDIUM.make(0).answer, { AX: 3, BX: 7, CX: 7 });
  assert.deepEqual(HARD.make(0).expect, { dest: "CX", src: "AX", value: 250 });
});

test("farklı örneklerde cevap aynı veriden türer", () => {
  for (let seed = 0; seed < 300; seed++) {
    const e = EASY.make(seed);
    const [d, s] = e.code[0].slice(4).split(", ");
    assert.deepEqual(
      e.questions.map((q) => q.answer),
      [d, s],
    );
    assert.notEqual(d, s);
    assert.ok(e.solution[0].includes(`Hedef ${d}, kaynak ${s}`));

    const m = MEDIUM.make(seed);
    const end = traceMov(m.code, {});
    for (const r of m.registers) assert.equal(m.answer[r], end[r]);
    assert.equal(new Set(m.registers).size, 3);
    assert.ok(
      m.solution
        .at(-1)
        .includes(`${m.registers[0]} = ${m.answer[m.registers[0]]}`),
    );

    const h = HARD.make(seed);
    const code = [...h.code];
    code[h.blank] = h.solution[0];
    const t = traceMov(code, {});
    assert.equal(t[h.expect.dest], h.expect.value);
    assert.equal(t[h.expect.src], h.expect.value);
    assert.equal(checkMov(h.solution[0], h.expect), "ok");
    assert.ok(h.prompt.includes(String(h.expect.value)));
  }
});

test("yeni örnek öncekiyle aynı kodu vermez", () => {
  const draw = random(99);
  for (const g of L01_MOV.exercises) {
    let seed = 0;
    for (let i = 0; i < 50; i++) {
      const next = nextSeed(g, seed, draw);
      assert.notDeepEqual(g.make(next).code, g.make(seed).code);
      seed = next;
    }
  }
});

test("ipuçları cevabı açıklamaz", () => {
  for (const seed of SEEDS) {
    const h = HARD.make(seed);
    for (const hint of h.hints)
      assert.ok(
        !normalizeAsm(hint).includes(`MOV ${h.expect.dest}, ${h.expect.src}`),
      );
    const m = MEDIUM.make(seed);
    for (const hint of m.hints) assert.ok(!/\d/.test(hint));
  }
});

test("MOV tamamlama denetimi", () => {
  const e = { dest: "CX", src: "AX", value: 250 };
  assert.equal(checkMov("MOV CX, AX", e), "ok");
  assert.equal(checkMov("  mov   cx ,ax ; kopya", e), "ok");
  assert.equal(checkMov("mov cx, ax\r\n", e), "ok");
  assert.equal(checkMov("MOV AX, CX", e), "reversed");
  assert.equal(checkMov("MOV CX, 250", e), "constant");
  assert.equal(checkMov("MOV CX, 0FAh", e), "constant");
  assert.equal(checkMov("MOV CX, 251", e), "wrong");
  assert.equal(checkMov("MOV DX, AX", e), "wrong");
  assert.equal(checkMov("", e), "empty");
  assert.equal(checkMov("   ; sadece yorum", e), "empty");
  assert.equal(checkMov("MOV CX AX", e), "invalid");
  assert.equal(checkMov("MOV CX, ZZ", e), "invalid");
  assert.equal(checkMov("ADD CX, AX", e), "not-mov");
  assert.equal(checkMov("MOV CL, AL", e), "byte");
  assert.equal(checkMov("MOV 250, CX", e), "invalid");
});

test("kaynaklar 9800722-03 taramasına sayfa ile bağlı", () => {
  for (const s of L01_MOV.sources) {
    assert.match(s.title, /9800722-03/);
    assert.match(s.where, /s\. 2-\d+ \(PDF s\. \d+\)/);
    assert.match(
      s.url,
      /^https:\/\/bitsavers\.trailing-edge\.com\/.+9800722-03/,
    );
  }
});
