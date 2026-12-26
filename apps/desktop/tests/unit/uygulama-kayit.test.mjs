import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BOS_KAYIT,
  kayitAnahtari,
  oku,
  sil,
  TASLAK_EN_COK,
  yaz,
} from "../../src/uygulamalar/kayit.ts";

const depo = () => {
  const m = new Map();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
    removeItem: (k) => m.delete(k),
  };
};
const K = {
  taslak: "a",
  ipucu: { x: 2 },
  adim: ["x"],
  oz: [],
  not: "bitti",
  gecti: false,
  deneme: 3,
  cozum: true,
  zaman: 5,
};

test("kayıt profil ve çalışma başına ayrıdır", () => {
  const d = depo();
  assert.equal(yaz("p1", "u1", K, d), true);
  assert.deepEqual(oku("p1", "u1", d), K);
  assert.deepEqual(oku("p2", "u1", d), BOS_KAYIT);
  assert.deepEqual(oku("p1", "u2", d), BOS_KAYIT);
  yaz("p1", "u2", K, d);
  sil("p1", "u1", d);
  assert.deepEqual(oku("p1", "u1", d), BOS_KAYIT);
  assert.deepEqual(oku("p1", "u2", d), K);
});

test("bozuk ve eksik kayıt boş sayılır, geçerli alanlar korunur", () => {
  const d = depo();
  for (const ham of ["{", "3", "null", "[]"]) {
    d.setItem(kayitAnahtari("p", "u"), ham);
    assert.deepEqual(oku("p", "u", d), BOS_KAYIT, ham);
  }
  d.setItem(
    kayitAnahtari("p", "u"),
    '{"taslak":"kod","ipucu":{"a":1,"b":"2","c":-1},"adim":[1,"x"],"yeni":1}',
  );
  assert.deepEqual(oku("p", "u", d), {
    taslak: "kod",
    ipucu: { a: 1 },
    adim: ["x"],
    // 0.9.4 kaydında bu alanlar yoktur; denenmiş ya da geçmiş sayılmaz.
    oz: [],
    not: "",
    gecti: null,
    deneme: 0,
    cozum: false,
    zaman: 0,
  });
});

test("sığmayan taslak bildirilir ve önceki kayıt silinmez", () => {
  const d = depo();
  yaz("p", "u", K, d);
  const uzun = { ...K, taslak: "a".repeat(TASLAK_EN_COK + 1) };
  assert.equal(yaz("p", "u", uzun, d), false);
  assert.deepEqual(oku("p", "u", d), K);
  d.setItem = () => {
    throw new Error("dolu");
  };
  assert.equal(yaz("p", "u", { ...K, taslak: "b" }, d), false);
});
