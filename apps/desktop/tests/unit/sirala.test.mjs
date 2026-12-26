// Satır sıralama soruları ve benzer soru seçimi (0.9.5). Assembly, SQL ve JavaScript dizilişleri burada, C++
// dizilişleri tools/egitim/sirala-dogrula.mjs içinde gerçekten çalıştırılır.
import assert from "node:assert/strict";
import { test } from "node:test";
import { siralamaDenetle } from "../../../../tools/egitim/sirala-dogrula.mjs";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { benzerSoru } from "../../src/sorular/oneri.ts";
import {
  dizilisKodu,
  karisikSira,
  SIRALAMALAR,
  siraDogru,
  yerindeSatir,
} from "../../src/sorular/sirala.ts";
import { ileriYapilar } from "./konu-sirasi.mjs";

const hepsi = Object.values(SIRALAMALAR).flat();
const asil = (q) => q.satirlar.map((_, i) => i);

test("sorular dolu, kimlikler eşsiz, dersler gerçek ve ileri yapı istemiyor", () => {
  const ders = new Set(CATALOG.map((l) => l.id));
  assert.equal(new Set(hepsi.map((q) => q.id)).size, hepsi.length);
  for (const [dil, l] of Object.entries(SIRALAMALAR))
    for (const q of l) {
      assert.ok(ders.has(q.ders) && q.ders.startsWith(`${dil}.`), q.id);
      assert.ok(q.satirlar.length >= 4 && q.satirlar.length <= 6, q.id);
      assert.equal(new Set(q.satirlar).size, q.satirlar.length, q.id);
      assert.ok(q.sonuc && q.amac && q.aciklama.split(" ").length >= 9, q.id);
      assert.deepEqual(ileriYapilar(dil, dizilisKodu(q, asil(q)), q.ders), []);
    }
});

test("ilk gelen sıra karışıktır ve her açılışta aynıdır", () => {
  for (const q of hepsi) {
    const d = karisikSira(q);
    assert.ok(!siraDogru(q, d), q.id);
    assert.deepEqual([...d].sort(), asil(q), q.id);
    assert.deepEqual(karisikSira(q), d);
    assert.ok(siraDogru(q, asil(q)));
    assert.equal(yerindeSatir(q, asil(q)), q.satirlar.length);
  }
});

test("yerinde satır sayısı en yakın doğru sıraya göre hesaplanır", () => {
  const q = { satirlar: ["a", "b", "c", "d"], baska: ["1032"] };
  assert.equal(yerindeSatir(q, [0, 1, 3, 2]), 2);
  assert.equal(yerindeSatir(q, [1, 0, 2, 3]), 2);
  assert.equal(yerindeSatir(q, [3, 0, 1, 2]), 0);
});

for (const dil of ["javascript", "asm8086", "tsql"])
  test(`${dil}: yalnız istenen sonucu veren dizilişler kabul edilir`, async () => {
    for (const q of SIRALAMALAR[dil])
      assert.deepEqual((await siralamaDenetle(q, dil)).hatalar, []);
  });

test("benzer soru önce aynı dersten, sonra aynı modülden gelir; oturumdakiler atlanır", () => {
  const s = (id, ders) => ({ id, ders });
  const l = [
    s("1", "cpp.c05-for"),
    s("2", "cpp.c05-while"),
    s("3", "cpp.c05-for"),
    s("4", "cpp.c06-dizi"),
    s("5", "cpp.c05-for"),
  ];
  const sec = (oturum, sonuc = {}) => benzerSoru(l[0], l, oturum, sonuc)?.id;
  assert.equal(sec(["1"]), "3");
  assert.equal(sec(["1"], { 3: { zaman: 9 } }), "5");
  assert.equal(sec(["1", "3", "5"]), "2");
  assert.equal(sec(["1", "2", "3", "5"]), undefined);
});
