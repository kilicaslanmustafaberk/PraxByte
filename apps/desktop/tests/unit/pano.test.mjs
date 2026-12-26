/** Sanal pano (0.9.5): son çıkış baytları, 16 bitlik OUT ve gösterge parçaları. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { sonCikislar, yananParcalar } from "../../src/lab/pano.ts";

const o = (port, deger, yon = "cikis", genislik = 8) => ({
  yon,
  port,
  deger,
  genislik,
});

test("her porta son yazılan bayt kalır; girişler sayılmaz", () => {
  assert.deepEqual(
    sonCikislar([o(0x82, 1), o(0x80, 7), o(0x82, 0x3f), o(0x60, 9, "giris")]),
    [
      { port: 0x80, deger: 7 },
      { port: 0x82, deger: 0x3f },
    ],
  );
  assert.deepEqual(sonCikislar([]), []);
});

test("16 bitlik OUT iki porta bölünür; en son yazılan dört port gösterilir", () => {
  assert.deepEqual(sonCikislar([o(0x10, 0xabcd, "cikis", 16)]), [
    { port: 0x10, deger: 0xcd },
    { port: 0x11, deger: 0xab },
  ]);
  const l = sonCikislar([1, 2, 3, 4, 5, 1].map((p) => o(p, p)));
  assert.deepEqual(
    l.map((x) => x.port),
    [1, 3, 4, 5],
  );
});

test("gösterge parçaları bit sırasındadır", () => {
  assert.deepEqual(yananParcalar(0x3f), [..."abcdef"]);
  assert.deepEqual(yananParcalar(0x86), ["b", "c", "."]);
  assert.deepEqual(yananParcalar(0), []);
});
