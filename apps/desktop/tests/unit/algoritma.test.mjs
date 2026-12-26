import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BOYLAR,
  DUZENLER,
  diziYap,
  dogrusalArama,
  ikiliArama,
  SIRALAMALAR,
} from "../../src/lessons/algoritma.ts";
import { SEKILLER, sekilCiz } from "../../src/lessons/sekiller.ts";

test("bütün yöntemler her diziyi sıralar; ekrandaki yorumlar sayılarla uyuşur", () => {
  const say = (id, duzen, n) =>
    SIRALAMALAR.find((s) => s.id === id).sirala(diziYap(duzen, n));
  const top = (x) => x.karsilastirma + x.yazma;
  for (const duzen of DUZENLER)
    for (const n of BOYLAR)
      for (const s of SIRALAMALAR) {
        const d = diziYap(duzen, n);
        const beklenen = [...d].sort((a, b) => a - b);
        s.sirala(d);
        assert.deepEqual(d, beklenen, `${s.id} ${duzen} ${n}`);
      }
  for (const n of BOYLAR) {
    const cift = (n * (n - 1)) / 2;
    assert.equal(say("kabarcik", "sirali", n).karsilastirma, n - 1);
    assert.equal(say("ekleme", "sirali", n).karsilastirma, n - 1);
    for (const d of DUZENLER)
      assert.equal(say("secme", d, n).karsilastirma, cift);
    for (const id of ["kabarcik", "ekleme"]) {
      assert.equal(say(id, "ters", n).karsilastirma, cift);
      assert.ok(
        say(id, "tekrarli", n).yazma < say(id, "karisik", n).yazma,
        `${id} ${n}`,
      );
    }
    assert.ok(say("secme", "ters", n).yazma <= n);
  }
  for (const id of ["kabarcik", "secme", "ekleme"]) {
    const kat = top(say(id, "karisik", 256)) / top(say(id, "karisik", 128));
    assert.ok(kat > 3.4 && kat < 4.6, `${id}: ${kat}`);
  }
  const b =
    top(say("birlestirme", "karisik", 256)) /
    top(say("birlestirme", "karisik", 128));
  assert.ok(b > 2 && b < 2.5, String(b));
});

test("arama sayıları: doğrusal en çok n, ikili en çok log2(n) + 1", () => {
  for (const n of BOYLAR)
    for (let a = 1; a <= n + 1; a++) {
      assert.equal(dogrusalArama(n, a), Math.min(a, n));
      assert.ok(ikiliArama(n, a) <= Math.log2(n) + 1);
    }
});

test("şekiller: satır sayısı doğru, satır sonunda boşluk yok", () => {
  for (const s of SEKILLER)
    for (let n = 2; n <= 9; n++) {
      const c = sekilCiz(s, n);
      assert.equal(c.length, s.id === "elmas" ? 2 * n - 1 : n);
      for (const x of c) assert.ok(x && x === x.trimEnd(), `${s.id} ${n}`);
    }
});
