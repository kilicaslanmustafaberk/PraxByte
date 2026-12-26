import assert from "node:assert/strict";
import { test } from "node:test";
import { coz, direncOlc, dugumler } from "../../src/devre/cozucu.ts";
import { kur, SAHNELER } from "../../src/devre/sahneler.ts";
import {
  delikAdi,
  icBaglanti,
  tahtadaTasi,
  tahtaKablolari,
  yerles,
} from "../../src/devre/yerlesim.ts";

/** Uçların hangi kümede olduğunu, düğüm numarasından bağımsız yazar. */
const ag = (d) => {
  const m = new Map();
  for (const [u, n] of dugumler(d)) m.set(n, [...(m.get(n) ?? []), u]);
  return [...m.values()].map((l) => l.sort().join(" ")).sort();
};

test("her hazır devre tahtaya sığar; aynı şeritte yalnız bağlı uçlar durur", () => {
  for (const s of SAHNELER) {
    const y = yerles(s.devre);
    assert.deepEqual(y.sigmayan, [], s.id);
    const dugum = dugumler(s.devre);
    for (const [g, l] of y.gruplar)
      assert.equal(new Set(l.map((u) => dugum.get(u))).size, 1, `${s.id} ${g}`);
    // Verideki her bağlantı ya bir tel ya da tahtanın iç şerididir.
    const cizilen = new Set(tahtaKablolari(s.devre, y).map((k) => k.i));
    s.devre.kablolar.forEach((k, i) => {
      assert.ok(cizilen.has(i) !== icBaglanti(y, k), `${s.id} ${k.a}-${k.b}`);
    });
    // İki bacak aynı deliğe girmez.
    const delik = [...y.takili.values()].flatMap((t) =>
      t.bacaklar.map((b) => delikAdi(b.delik)),
    );
    assert.equal(new Set(delik).size, delik.length, s.id);
  }
});

test("boş sütuna taşımak bağlantıları değiştirmez", () => {
  for (const s of SAHNELER) {
    const y = yerles(s.devre);
    const id = [...y.takili.keys()][0];
    if (!id) continue;
    const r = tahtadaTasi(s.devre, id, { s: y.sutun - 6, yari: "alt" });
    assert.ok(r, s.id);
    if (r.baglanan.length) continue;
    assert.deepEqual(ag(r.devre), ag(s.devre), s.id);
  }
});

test("aynı sütuna takılan bacak bağlanır, çıkarılınca bağlantı kopar", () => {
  const d = kur(
    "p1 pil 0 0 9\nr1 direnc 0 0 470\nd1 led 0 0",
    "p1.a-r1.a d1.b-p1.b",
  );
  const y = yerles(d);
  const r1 = y.takili.get("r1").yer;
  const t = tahtadaTasi(d, "d1", { s: r1.s + 3, yari: r1.yari });
  assert.deepEqual(t.baglanan, ["r1.b"]);
  assert.ok(coz(t.devre).parcalar.d1.akim > 0.01);
  const y2 = yerles(t.devre);
  assert.ok(icBaglanti(y2, t.devre.kablolar.at(-1)));
  const g = tahtadaTasi(t.devre, "d1", { s: 20, yari: "alt" });
  assert.equal(g.kopan.length, 1);
  assert.ok(Math.abs(coz(g.devre).parcalar.d1.akim) < 1e-6);
  assert.deepEqual(ag(g.devre), ag(d));
});

test("çevirmek LED'i ters bağlamaz; dolu ve dışarıdaki yer reddedilir", () => {
  const d = kur(
    "p1 pil 0 0 9\nr1 direnc 0 0 470\nd1 led 0 0",
    "p1.a-r1.a r1.b-d1.a d1.b-p1.b",
  );
  const y = yerles(d).takili.get("d1").yer;
  const t = tahtadaTasi(d, "d1", { ...y, ters: true });
  assert.deepEqual(ag(t.devre), ag(d));
  assert.equal(tahtadaTasi(d, "d1", { s: 29, yari: "ust" }), null);
  assert.equal(tahtadaTasi(d, "p1", { s: 2, yari: "ust" }), null);
});

test("RGB LED ve yedi parçalı gösterge: her parça ayrı hesaplanır", () => {
  const d = kur(
    "p1 pil 0 0 5\nr1 direnc 0 0 220\nr2 direnc 0 0 220\ng1 rgb 0 0",
    "p1.a-r1.a p1.a-r2.a r1.b-g1.r r2.b-g1.b g1.k-p1.b",
  );
  const c = coz(d);
  assert.ok(c.parcalar["g1.r"].akim > 0.01);
  assert.ok(c.parcalar["g1.b"].akim > 0.005);
  assert.equal(c.parcalar["g1.g"].akim, 0);
  assert.ok(
    Math.abs(
      c.parcalar.g1.akim - c.parcalar["g1.r"].akim - c.parcalar["g1.b"].akim,
    ) < 1e-9,
  );
});

test("direnç ölçümü: seri, paralel, açık yol ve kaynaksız ölçüm", () => {
  const seri = kur(
    "p1 pil 0 0 9\nr1 direnc 0 0 220\nr2 direnc 0 0 330",
    "p1.a-r1.a r1.b-r2.a r2.b-p1.b",
  );
  assert.ok(Math.abs(direncOlc(seri, "r1.a", "r2.b") - 550) < 1);
  assert.ok(Math.abs(direncOlc(seri, "p1.a", "p1.b") - 550) < 1);
  const par = kur(
    "r1 direnc 0 0 220\nr2 direnc 0 0 220",
    "r1.a-r2.a r1.b-r2.b",
  );
  assert.ok(Math.abs(direncOlc(par, "r1.a", "r1.b") - 110) < 1);
  assert.equal(
    direncOlc(
      kur("r1 direnc 0 0 220\nr2 direnc 0 0 220", "r1.a-r2.a"),
      "r1.b",
      "r2.b",
    ) < 441,
    true,
  );
  assert.equal(
    direncOlc(
      kur("s1 anahtar 0 0\nr2 direnc 0 0 220", "s1.a-r2.a"),
      "s1.a",
      "s1.b",
    ),
    Number.POSITIVE_INFINITY,
  );
});
