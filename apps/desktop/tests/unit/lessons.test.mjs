import assert from "node:assert/strict";
import { test } from "node:test";
import { L01_MOV } from "../../src/lessons/asm8086/l01-mov.ts";
import { normalizeAsm } from "../../src/lessons/types.ts";

// Yalnız bu testte: "MOV yazmaç, yazmaç|sayı" satırlarını izleyerek ders verisini sınar.
// Uygulamada kod çalıştırılmaz; değerler derste sabittir.
function trace(lines, start) {
  const r = { ...start };
  for (const raw of lines) {
    const m = /^MOV ([A-D]X), ([A-D]X|\d+)$/.exec(normalizeAsm(raw));
    if (!m) continue;
    r[m[1]] = /^\d+$/.test(m[2]) ? Number(m[2]) : r[m[2]];
  }
  return r;
}

test("ders kimliği sabit ve geçerli", () => {
  assert.equal(L01_MOV.id, "asm8086.01-mov");
  assert.match(L01_MOV.id, /^[a-z0-9.-]{1,64}$/);
});

test("adım gösterimi değerleri satırlarla tutarlı", () => {
  const d = L01_MOV.demo;
  const start = d.steps[0].values;
  for (const s of d.steps.slice(1)) {
    assert.deepEqual(s.values, trace(d.code.slice(0, s.line + 1), start));
  }
  assert.match(d.assumption, /varsayım/);
});

test("alıştırma cevapları doğru", () => {
  const [easy, mid, hard] = L01_MOV.exercises;
  assert.deepEqual(
    easy.questions.map((q) => q.answer),
    ["DX", "BX"],
  );
  const r = trace(mid.code, { AX: 0, BX: 0, CX: 0 });
  for (const k of mid.registers) assert.equal(r[k], mid.answer[k]);
  const code = [...hard.code];
  code[hard.blank] = hard.accept[0];
  const h = trace(code, { AX: 0, CX: 0 });
  assert.deepEqual([h.AX, h.CX], [250, 250]);
  assert.ok(!hard.accept.includes(normalizeAsm("MOV AX, CX")));
});

test("assembly satırı sadeleştirme", () => {
  assert.equal(normalizeAsm("  mov   cx ,ax ; kopya"), "MOV CX, AX");
  assert.equal(normalizeAsm("MOV CX,AX"), "MOV CX, AX");
});

test("kaynaklar Intel 8086 belgesine bölümle bağlı", () => {
  assert.ok(L01_MOV.sources.length >= 2);
  for (const s of L01_MOV.sources) {
    assert.match(s.title, /8086 Family User's Manual/);
    assert.match(s.where, /Bölüm 2\.\d/);
    assert.match(s.url, /^https:\/\//);
  }
});
