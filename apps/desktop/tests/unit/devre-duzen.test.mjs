/** Toplu düzenleme ve osiloskop hesapları (0128). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { coz } from "../../src/devre/cozucu.ts";
import { dalgaNoktalari, hizliDalga, olc } from "../../src/devre/dalga.ts";
import {
  alandakiler,
  BOY,
  cogalt,
  EN,
  topluSil,
  topluTasi,
} from "../../src/devre/duzen.ts";
import { PARCALAR } from "../../src/devre/parcalar.ts";
import { SAHNELER } from "../../src/devre/sahneler.ts";

const yakin = (a, b, h = 0.02) =>
  assert.ok(Math.abs(a - b) <= Math.abs(b) * h + 1e-6, `${a} ≈ ${b}`);

test("Taşımak hiçbir sahnede elektriksel sonucu değiştirmez ve alanı aşmaz", () => {
  for (const s of SAHNELER) {
    const ids = s.devre.parcalar.map((p) => p.id);
    for (const [dx, dy] of [
      [2000, 2000],
      [-2000, -2000],
      [37, -23],
    ]) {
      const y = topluTasi(s.devre, ids.slice(0, 3), dx, dy);
      assert.deepEqual(
        y.kablolar.map((k) => [k.a, k.b]),
        s.devre.kablolar.map((k) => [k.a, k.b]),
      );
      for (const p of y.parcalar.slice(0, 3)) {
        const k = PARCALAR[p.tur];
        assert.ok(p.x >= 20 && p.y >= 20, `${s.id} ${p.id}`);
        assert.ok(p.x + k.w <= EN && p.y + k.h <= BOY, `${s.id} ${p.id}`);
      }
      assert.deepEqual(coz(y).uclar, coz(s.devre).uclar, s.id);
    }
  }
});

test("Birlikte taşınanların arası ve elle çizilmiş kablo korunur", () => {
  const p = (id, x, y) => ({ id, tur: "direnc", x, y, deger: 220 });
  const d = {
    parcalar: [p("r1", 40, 40), p("r2", 200, 100), p("r3", 400, 400)],
    kablolar: [
      { a: "r1.b", b: "r2.a", orta: [150, 90] },
      { a: "r2.b", b: "r3.a", orta: [300, 200] },
    ],
  };
  const y = topluTasi(d, ["r1", "r2"], 60, 40);
  assert.deepEqual(
    y.parcalar.map((q) => [q.x, q.y]),
    [
      [100, 80],
      [260, 140],
      [400, 400],
    ],
  );
  assert.deepEqual(y.kablolar[0].orta, [210, 130]);
  assert.deepEqual(y.kablolar[1].orta, [300, 200], "bir ucu duran kablo kalır");
  assert.deepEqual(alandakiler(d, [10, 10], [250, 200]), ["r1", "r2"]);
  assert.equal(topluSil(d, ["r2"]).kablolar.length, 0);
});

test("Çoğaltma iç kabloları taşır, asıl devreye bağlamaz ve kartı çoğaltmaz", () => {
  const s = SAHNELER.find((x) =>
    x.devre.parcalar.some((p) => p.tur === "arduino"),
  );
  const ids = s.devre.parcalar.map((p) => p.id);
  const { devre, yeni } = cogalt(s.devre, ids);
  assert.equal(devre.parcalar.filter((p) => p.tur === "arduino").length, 1);
  assert.equal(yeni.length, ids.length - 1);
  assert.equal(
    new Set(devre.parcalar.map((p) => p.id)).size,
    devre.parcalar.length,
  );
  const eklenen = devre.kablolar.slice(s.devre.kablolar.length);
  for (const k of eklenen)
    for (const u of [k.a, k.b]) assert.ok(yeni.includes(u.split(".")[0]), u);
});

test("Osiloskop: PWM, servo ve blink ölçümleri", () => {
  const pwm = hizliDalga(9, { kip: "cikis", oran: 0.25 });
  assert.equal(pwm.f, 490);
  assert.equal(hizliDalga(6, { kip: "cikis", oran: 0.25 }).f, 980);
  assert.equal(hizliDalga(9, { kip: "cikis", oran: 1 }), null);
  assert.equal(hizliDalga(9, { kip: "giris", oran: 0.5 }), null);
  const o = olc(dalgaNoktalari(pwm, 50), 50);
  yakin(o.siklik, 490);
  yakin(o.gorev, 0.25);
  yakin(o.ortalama, 1.25, 0.06);
  const servo = hizliDalga(9, { kip: "cikis", oran: 0, aci: 90 });
  yakin(servo.oran * 20, 1.472);
  // 500 ms yanan, 500 ms sönen LED: 1 Hz, %50.
  const blink = Array.from({ length: 9 }, (_, i) => ({
    ms: i * 500,
    v: i % 2 ? 0 : 5,
  }));
  const b = olc(blink, 4500);
  yakin(b.siklik, 1);
  yakin(b.gorev, 0.5);
  assert.equal(olc([{ ms: 0, v: null }], 10), null);
  assert.equal(olc([{ ms: 0, v: 5 }], 10).siklik, null);
});
