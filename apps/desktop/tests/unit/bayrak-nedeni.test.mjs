/** 8086 bayraklarının neden açıklaması (0.9.9). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { bayrakNedeni } from "../../src/lab/bicim.ts";

test("bayrak nedeni komut ailesine göre değişir; kuralı kesin olmayanda susar", () => {
  assert.match(bayrakNedeni("CF", 1, "add al, 1"), /elde oluştu/);
  assert.match(bayrakNedeni("CF", 1, "cmp ax, bx"), /ödünç alındı/);
  assert.match(bayrakNedeni("CF", 0, "son: xor ax, ax"), /XOR.*her zaman 0/);
  assert.match(bayrakNedeni("CF", 1, "shr al, 1"), /kayan son bit 1/);
  assert.match(bayrakNedeni("ZF", 1, "DEC cx"), /0 çıktı/);
  for (const k of ["mul bx", "popf", "stc", "mov ax, 1"])
    assert.equal(bayrakNedeni("CF", 1, k), null);
  assert.equal(bayrakNedeni("OF", 1, "shl al, 1"), null);
});
