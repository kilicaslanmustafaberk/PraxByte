// 0.7.11C: adım izlemedeki tur sayısı ve koşul sonucu. Bütün C++ derslerinde, değerleri yerine
// konmuş koşul burada ayrıca hesaplanır ve adımların sırasından çıkan sonuçla karşılaştırılır.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import {
  degerliKosul,
  izBilgisi,
  kosulMetni,
} from "../../src/lessons/izBilgisi.ts";

test("koşul metni ve değerli hâli", () => {
  assert.deepEqual(kosulMetni("  } else if (a > 0) {"), {
    tur: "if",
    kosul: "a > 0",
  });
  assert.equal(kosulMetni("for (int i = 0; i < n; ++i) {").kosul, "i < n");
  assert.equal(kosulMetni("for (int x : v) {").kosul, "");
  assert.equal(kosulMetni("int a = 0;"), null);
  const v = { i: "2", n: "5", ad: '"Ece"', c: "'x'" };
  assert.equal(degerliKosul("i < n && c == 'n'", v), "2 < 5 && 'x' == 'n'");
  for (const k of [
    "i++ < n",
    "v.size() > i",
    "ad == ad",
    "d[i] > 0",
    "i = n",
    "yok > 1",
    "f(i)",
  ])
    assert.equal(degerliKosul(k, v), undefined, k);
});

test("iç içe döngüde dış ve iç tur ayrı sayılır", async () => {
  const t = (
    await CATALOG.find((c) => c.id === "cpp.c05-ic-ice-donguler").load()
  ).trace;
  const b = izBilgisi(t);
  const tur = (i) => b[i].turlar.map((x) => x.tur);
  assert.deepEqual(
    [tur(1), tur(4), tur(12), tur(22)],
    [[1], [1, 1], [2, 2], [3, 3]],
  );
  // İç döngü biter: yalnız dış tur kalır. Dış döngü biter: tur yoktur.
  assert.deepEqual([tur(5), tur(14), tur(25)], [[1], [2], []]);
  assert.deepEqual(b[25].kosul, {
    kosul: "satir <= 3",
    degerli: "4 <= 3",
    sonuc: false,
  });
});

test("bütün C++ dersleri: koşul sonucu bağımsız hesapla aynı", async () => {
  let n = 0;
  for (const c of CATALOG.filter((x) => x.course.id === "cpp")) {
    const t = (await c.load()).trace;
    if (!t) continue;
    const b = izBilgisi(t);
    assert.equal(b.length, t.steps.length);
    b.forEach((x, i) => {
      if (!x.kosul?.degerli) return;
      n++;
      // Bölme içeren koşul JavaScript ile aynı hesaplanmaz.
      assert.ok(!x.kosul.degerli.includes("/"), `${c.id} ${i}`);
      assert.match(x.kosul.degerli, /^[\w\s.<>=!%*+()&|'-]+$/);
      const deger = Function(`return !!(${x.kosul.degerli})`)();
      assert.equal(
        deger,
        x.kosul.sonuc,
        `${c.id} adım ${i}: ${x.kosul.degerli}`,
      );
    });
  }
  assert.ok(n > 80, `${n} koşul`);
  console.log(`${n} koşul denetlendi`);
});
