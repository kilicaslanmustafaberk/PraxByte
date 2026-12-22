import assert from "node:assert/strict";
import test from "node:test";
import { ekle, sayfa, sonSekme } from "../../src/app/gecmis.ts";

const start = { screen: "start" };
const liste = { screen: "lessons" };
const ders = { screen: "lessons", lesson: "cpp.c05-for-dongusu" };
const lab = { screen: "cpplab", editor: "monaco" };
const kur = (...v) =>
  v.reduce((g, x) => ekle(g, x), { girdiler: [], konum: 0 });
const yol = (g) => g.girdiler.map((x) => sayfa(x.view));

test("yeni sayfa ileri geçmişi temizler", () => {
  const g = { ...kur(start, liste, ders), konum: 1 };
  const y = ekle(g, lab);
  assert.deepEqual(yol(y), ["start", "lessons:", "cpplab"]);
  assert.equal(y.konum, 2);
});

test("aynı sayfa ikinci kez yazılmaz; bölüm ve editör değişikliği adım değildir", () => {
  let g = kur(start, liste);
  g = ekle(g, { screen: "lessons", bolum: "sozluk" });
  assert.equal(g.girdiler.length, 2);
  assert.equal(g.girdiler[1].view.bolum, "sozluk");
  g = ekle(ekle(g, lab), { screen: "cpplab", editor: "codemirror" });
  assert.equal(g.girdiler.length, 3);
  assert.equal(g.girdiler[2].view.editor, "codemirror");
});

test("üst sayfaya dönüş önceki adımsa yeni adım eklemez, ileri korunur", () => {
  const g = kur(start, liste, ders);
  const y = ekle(g, liste, "yukari");
  assert.equal(y.konum, 1);
  assert.equal(y.girdiler.length, 3);
  // Önceki adım farklıysa sıradan geçiştir.
  assert.equal(ekle(kur(start, ders), liste, "yukari").konum, 2);
  // Geçmişsiz açılan dersten çıkınca o ders geçmişte kalmaz.
  assert.deepEqual(yol(ekle(kur(ders), liste, "yerine")), ["lessons:"]);
});

test("geçmiş en çok 50 adım tutar", () => {
  let g = kur(start);
  for (let i = 0; i < 120; i++)
    g = ekle(g, { screen: "lessons", lesson: `d${i}` });
  assert.equal(g.girdiler.length, 50);
  assert.equal(g.konum, 49);
});

test("dersten merkeze dönünce bırakılan sekme bulunur; başka eğitimin sekmesi karışmaz", () => {
  const g = kur(
    liste,
    { screen: "lessons", egitim: "asm8086", sekme: "projeler" },
    { screen: "lessons", egitim: "cpp", sekme: "dersler" },
    ders,
  );
  assert.equal(sonSekme(g, "cpp"), "dersler");
  assert.equal(sonSekme(g, "asm8086"), "projeler");
  assert.equal(sonSekme(g, "tsql"), undefined);
});
