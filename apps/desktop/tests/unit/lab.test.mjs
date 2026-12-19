import assert from "node:assert/strict";
import { test } from "node:test";
import { LabTutarlilik } from "../../src/lab/tutarlilik.ts";

const olay = (o) => ({
  oturum: 1,
  nesil: 1,
  surum: 1,
  sira: 1,
  asama: "calisiyor",
  neden: null,
  adim: 0,
  kayip: 0,
  ...o,
});
const yanit = (y) => ({
  oturum: 1,
  nesil: 1,
  surum: 1,
  asama: "hazir",
  neden: null,
  veri: { tur: "yok" },
  ...y,
});

test("oturum yokken ya da başka oturumun olayı atılır", () => {
  const t = new LabTutarlilik();
  assert.equal(t.olay(olay({})).kabul, false);
  t.oturumAyarla(2);
  assert.equal(t.olay(olay({ oturum: 1 })).kabul, false);
  assert.equal(t.olay(olay({ oturum: 2 })).kabul, true);
});

test("sırası geriye giden, tekrar eden ve eski nesilden olay atılır", () => {
  const t = new LabTutarlilik();
  t.oturumAyarla(1);
  assert.deepEqual(t.olay(olay({ sira: 1, nesil: 2 })), {
    kabul: true,
    yenidenOku: false,
  });
  assert.equal(t.olay(olay({ sira: 1, nesil: 2 })).kabul, false);
  assert.equal(t.olay(olay({ sira: 2, nesil: 1 })).kabul, false);
  assert.equal(t.olay(olay({ sira: 3, nesil: 2 })).kabul, true);
});

test("kayıp sayısı artınca ya da sıra boşluğunda yeniden okuma istenir", () => {
  const t = new LabTutarlilik();
  t.oturumAyarla(1);
  t.olay(olay({ sira: 1 }));
  assert.deepEqual(t.olay(olay({ sira: 2 })), {
    kabul: true,
    yenidenOku: false,
  });
  assert.deepEqual(t.olay(olay({ sira: 5 })), {
    kabul: true,
    yenidenOku: true,
  });
  assert.deepEqual(t.olay(olay({ sira: 6, kayip: 3 })), {
    kabul: true,
    yenidenOku: true,
  });
  assert.deepEqual(t.olay(olay({ sira: 7, kayip: 3 })), {
    kabul: true,
    yenidenOku: false,
  });
});

test("eski kaynak sürümünün derleme yanıtı ve eski oturum yanıtı reddedilir", () => {
  const t = new LabTutarlilik();
  t.oturumAyarla(1);
  t.derlemeIstendi(1);
  t.derlemeIstendi(2);
  assert.equal(t.yanit(yanit({ surum: 1 }), true), false);
  assert.equal(t.yanit(yanit({ surum: 2 }), true), true);
  assert.equal(t.yanit(yanit({ surum: 1 }), false), false);
  assert.equal(t.yanit(yanit({ surum: 0, asama: "bos" }), false), true);
  assert.equal(t.yanit(yanit({ oturum: 9, surum: 2 }), false), false);
  t.oturumAyarla(null);
  assert.equal(t.yanit(yanit({ surum: 2 }), false), false);
});

test("yeni oturum sayaçları sıfırlar", () => {
  const t = new LabTutarlilik();
  t.oturumAyarla(1);
  t.olay(olay({ sira: 9, nesil: 4, kayip: 2 }));
  t.oturumAyarla(2);
  assert.deepEqual(t.olay(olay({ oturum: 2, sira: 1, nesil: 1 })), {
    kabul: true,
    yenidenOku: false,
  });
});
