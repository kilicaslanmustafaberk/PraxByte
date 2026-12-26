// Doğru kodu seçme soruları (0.9.5). Assembly, SQL ve JavaScript parçaları burada, C++ parçaları
// tools/egitim/sirala-dogrula.mjs içinde gerçekten çalıştırılır.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  degerDenetle,
  secimDenetle,
} from "../../../../tools/egitim/sirala-dogrula.mjs";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { DEGERLER } from "../../src/sorular/deger.ts";
import { parcaKodu, SECIMLER } from "../../src/sorular/sec.ts";
import { ileriYapilar } from "./konu-sirasi.mjs";

const hepsi = Object.values(SECIMLER).flat();

test("sorular dolu, kimlikler eşsiz, dersler gerçek ve ileri yapı istemiyor", () => {
  const ders = new Set(CATALOG.map((l) => l.id));
  assert.equal(new Set(hepsi.map((q) => q.id)).size, hepsi.length);
  for (const [dil, l] of Object.entries(SECIMLER))
    for (const q of l) {
      assert.ok(ders.has(q.ders) && q.ders.startsWith(`${dil}.`), q.id);
      assert.ok(q.sonuc && q.amac && q.aciklama.split(" ").length >= 9, q.id);
      assert.ok(q.parcalar.length >= 3, q.id);
      const kodlar = q.parcalar.map((p) => p.kod.join("\n"));
      assert.equal(new Set(kodlar).size, kodlar.length, q.id);
      for (const p of q.parcalar) {
        assert.ok(p.neden.split(" ").length >= 4, q.id);
        assert.deepEqual(ileriYapilar(dil, parcaKodu(q, p), q.ders), [], q.id);
      }
    }
});

for (const dil of ["javascript", "asm8086", "tsql"])
  test(`${dil}: her parça yazılan sonucu verir, doğru sonuç yalnız ilkindedir`, async () => {
    for (const q of SECIMLER[dil])
      assert.deepEqual(await secimDenetle(q, dil), []);
  });

test("son değer soruları: ders gerçek, seçenekler ayrı, her yanlışın nedeni yazılı", () => {
  const ders = new Set(CATALOG.map((l) => l.id));
  const l = Object.values(DEGERLER).flat();
  assert.equal(new Set(l.map((q) => q.id)).size, l.length);
  for (const [dil, sorular] of Object.entries(DEGERLER))
    for (const q of sorular) {
      assert.ok(ders.has(q.ders), q.id);
      assert.equal(new Set(q.secenekler).size, 4, q.id);
      assert.deepEqual(
        Object.keys(q.yanlisNeden).sort(),
        q.secenekler.slice(1).sort(),
        q.id,
      );
      for (const n of Object.values(q.yanlisNeden))
        assert.ok(n.split(" ").length >= 4, q.id);
      assert.ok(q.aciklama.split(" ").length >= 9, q.id);
      assert.deepEqual(ileriYapilar(dil, q.kod, q.ders), [], q.id);
    }
});

for (const dil of ["javascript", "tsql"])
  test(`${dil}: son değer çalıştırılınca aynı çıkar`, async () =>
    assert.deepEqual(await degerDenetle(DEGERLER[dil], dil), []));
