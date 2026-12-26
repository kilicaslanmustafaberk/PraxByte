import assert from "node:assert/strict";
import { test } from "node:test";
import {
  hataSay,
  hataSayilari,
  hataSil,
} from "../../src/lessons/hataSayaci.ts";

test("hata sayacı yalnız madde adını ve sayıyı saklar; profil ve dil ayrıdır", () => {
  const m = new Map();
  const d = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
  hataSay("p", "cpp", ["noktali-virgul", "noktali-virgul", undefined], d);
  hataSay("p", "cpp", ["tanimsiz", "noktali-virgul"], d);
  assert.deepEqual(hataSayilari("p", "cpp", d), [
    ["noktali-virgul", 2],
    ["tanimsiz", 1],
  ]);
  assert.deepEqual(
    [...m],
    [["hata-sayac-p/cpp", '{"noktali-virgul":2,"tanimsiz":1}']],
  );
  assert.deepEqual(hataSayilari("q", "cpp", d), []);
  assert.deepEqual(hataSayilari("p", "asm8086", d), []);
  hataSay(undefined, "cpp", ["x"], d);
  hataSay("p", "asm8086", [undefined], d);
  assert.equal(m.size, 1);
  hataSil("p", "cpp", d);
  assert.equal(m.size, 0);
  m.set("hata-sayac-p/cpp", "{bozuk");
  assert.deepEqual(hataSayilari("p", "cpp", d), []);
});
