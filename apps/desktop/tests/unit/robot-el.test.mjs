/** Üç boyutlu robot elin geometrisi (0128). */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  elModeli,
  izdusum,
  KAMERA,
  kameradan,
  normal,
} from "../../src/devre/elGeometrisi.ts";

const uzak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test("İki servo birbirinden bağımsızdır; dört parmak tek servoya bağlıdır", () => {
  const acik = elModeli(0, 0, [0, 0]);
  const bas = elModeli(1, 0, [180, 0]);
  const dort = elModeli(0, 1, [0, 180]);
  assert.ok(uzak(acik.uclar[0], bas.uclar[0]) > 3);
  for (let i = 1; i < 5; i++) {
    assert.deepEqual(acik.uclar[i], bas.uclar[i]);
    assert.ok(uzak(acik.uclar[i], dort.uclar[i]) > 5, `${i}. parmak`);
  }
  assert.deepEqual(acik.uclar[0], dort.uclar[0]);
  assert.equal(acik.ipler.filter((x) => x.servo === 0).length, 1);
  assert.equal(acik.ipler.filter((x) => x.servo === 1).length, 4);
});

test("Kapanan parmak ucu avuca yaklaşır, boğum boyları değişmez ve hareket süreklidir", () => {
  let once = null;
  for (let k = 0; k <= 1.0001; k += 0.05) {
    const { uclar, yuzler } = elModeli(k, k, [k * 180, k * 180]);
    for (const u of uclar) assert.ok(u.every(Number.isFinite));
    if (once)
      for (const [i, u] of uclar.entries())
        assert.ok(uzak(u, once[i]) < 1.6, "bir adımda sıçrama yok");
    once = uclar;
    assert.ok(yuzler.length > 400);
  }
  const [a, b] = [elModeli(0, 0, [0, 0]), elModeli(1, 1, [180, 180])];
  const avuc = [0, 0, 1];
  for (let i = 1; i < 5; i++)
    assert.ok(uzak(b.uclar[i], avuc) < uzak(a.uclar[i], avuc) / 2, `${i}`);
  // Orta parmak: açıkken kökten uca uzaklık boğumların toplamıdır.
  assert.ok(Math.abs(uzak(a.uclar[2], [-1.05, 4.8, 0]) - 9.3) < 1e-9);
  // Sınır dışı değer eklemi ters döndürmez.
  assert.deepEqual(elModeli(5, -3, [0, 0]).uclar, elModeli(1, 0, [0, 0]).uclar);
});

test("Kamera döndürmek uzaklıkları bozmaz; yakın nokta büyük görünür", () => {
  const bak = kameradan(KAMERA);
  const [p, q] = [
    [1, 2, 3],
    [-4, 5, 0],
  ];
  assert.ok(Math.abs(uzak(bak(p), bak(q)) - uzak(p, q)) < 1e-9);
  const [yakin] = izdusum([1, 0, 5], 400, 400, 1);
  const [irak] = izdusum([1, 0, -5], 400, 400, 1);
  assert.ok(yakin > irak);
});

test("Kapalı cisimlerin yüzleri dışa bakar", () => {
  // Avucun ön ve arka yüzleri: normal, merkezden dışarı doğrudur.
  const { yuzler } = elModeli(0, 0, [0, 0]);
  const orta = [0, -0.1, 0];
  for (const y of yuzler.slice(0, 70)) {
    const m = y.n.reduce(
      (t, v) => t.map((x, i) => x + v[i] / y.n.length),
      [0, 0, 0],
    );
    const n = normal(y.n);
    assert.ok(n.reduce((t, x, i) => t + x * (m[i] - orta[i]), 0) > 0);
  }
});

test("Kıskaçta başparmak ucu işaret parmağının ucuna değecek kadar yaklaşır", () => {
  // Uygulamadaki tutuş: başparmak 100°, dört parmak 90°.
  const { uclar } = elModeli(100 / 180, 0.5, [100, 90]);
  assert.ok(uzak(uclar[0], uclar[1]) < 1.8, String(uzak(uclar[0], uclar[1])));
});
