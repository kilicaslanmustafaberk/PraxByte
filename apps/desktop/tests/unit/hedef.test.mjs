import assert from "node:assert/strict";
import { test } from "node:test";
import {
  hedefIlerlemesi,
  hedefOku,
  hedefYaz,
} from "../../src/lessons/hedef.ts";
import { anahtar } from "../../src/sorular/kayit.ts";
import { kayitAnahtari } from "../../src/uygulamalar/kayit.ts";

const depo = (o = {}) => {
  const m = new Map(Object.entries(o));
  return {
    get length() {
      return m.size;
    },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
};
const BAS = Date.parse("2026-12-23T18:00:00Z");
const durum = {
  progress: [
    { lessonId: "a", completed: true, review: false },
    { lessonId: "b", completed: true, review: false },
    { lessonId: "c", completed: false, review: true },
  ],
  history: [
    { lastAt: "2026-12-23T17:59:59Z" },
    { lastAt: "2026-12-23T18:00:01Z" },
  ],
  activity: [],
};
const h = (tur) => ({ tur, sayi: 3, bas: BAS, onceki: ["a"] });

test("hedef yalnız konduktan sonraki işi ve yalnız o profili sayar", () => {
  const d = depo({
    [anahtar("p", "cpp")]: JSON.stringify({
      sonuc: { x: { zaman: BAS + 1 }, y: { zaman: BAS - 1 } },
    }),
    [anahtar("baska", "cpp")]: JSON.stringify({
      sonuc: { x: { zaman: BAS + 1 } },
    }),
    [anahtar("p", "tsql")]: "{bozuk",
    [kayitAnahtari("p", "u1")]: JSON.stringify({ zaman: BAS + 5, adim: ["1"] }),
    [kayitAnahtari("p", "u2")]: JSON.stringify({ zaman: BAS + 5, adim: [] }),
    [kayitAnahtari("p", "u3")]: JSON.stringify({ zaman: BAS - 5, adim: ["1"] }),
  });
  assert.equal(hedefIlerlemesi(h("ders"), durum, "p", d), 1);
  assert.equal(hedefIlerlemesi(h("soru"), durum, "p", d), 2);
  assert.equal(hedefIlerlemesi(h("uygulama"), durum, "p", d), 1);
});

test("hedef kaydedilir, kaldırılır; bozuk kayıt ve dolu depo ekranı bozmaz", () => {
  const d = depo();
  assert.equal(hedefYaz("p", h("ders"), d), true);
  assert.deepEqual(hedefOku("p", d), h("ders"));
  assert.equal(hedefOku("q", d), null);
  hedefYaz("p", null, d);
  assert.equal(hedefOku("p", d), null);
  for (const x of [
    "{",
    "3",
    '{"tur":"x"}',
    '{"tur":"ders","sayi":0,"bas":1,"onceki":[]}',
  ])
    assert.equal(hedefOku("p", depo({ "hedef-p": x })), null, x);
  assert.equal(
    hedefYaz("p", h("ders"), {
      setItem() {
        throw Error("dolu");
      },
    }),
    false,
  );
});
