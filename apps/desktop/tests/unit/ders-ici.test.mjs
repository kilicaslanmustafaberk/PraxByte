import assert from "node:assert/strict";
import { test } from "node:test";
import { eslesmeler } from "../../src/lessons/dersIci.ts";

const ara = (p, s) =>
  eslesmeler(
    p.map(([yazi, blok]) => ({ yazi, blok })),
    s,
  );

test("eşleşme yerleri asıl metindedir; Türkçe harf ve büyüklük farkı aranmayı engellemez", () => {
  assert.deepEqual(ara([["İşaretçi bir değişkendir", 1]], "isaretci"), [
    [0, 0, 0, 8],
  ]);
  assert.deepEqual(ara([["INT int", 1]], "int"), [
    [0, 0, 0, 3],
    [0, 4, 0, 7],
  ]);
  assert.deepEqual(ara([["ILIK", 1]], "ılık"), [[0, 0, 0, 4]]);
});

test("renklenmiş kodda parçalar birleşir, ayrı satırlar birleşmez", () => {
  const p = [
    ["int", 1],
    [" x = ", 1],
    ["5", 1],
    [";", 1],
    ["return", 2],
  ];
  assert.deepEqual(ara(p, "int x = 5;"), [[0, 0, 3, 1]]);
  assert.deepEqual(ara(p, ";return"), []);
});

test("kısa sorgu ve üst üste binen eşleşme", () => {
  assert.deepEqual(ara([["aaaa", 1]], "a"), []);
  assert.equal(ara([["aaaa", 1]], "aa").length, 2);
  assert.deepEqual(ara([], "ab"), []);
});
