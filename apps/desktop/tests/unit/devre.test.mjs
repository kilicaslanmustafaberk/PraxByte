/** Devre çözücü (0.9.7): elle hesaplanan değerler, yarı iletkenler, PWM ortalaması ve bulgular. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { bulgular } from "../../src/devre/bulgular.ts";
import {
  akimOlc,
  coz,
  direncOlc,
  ilerlet,
  yankilar,
} from "../../src/devre/cozucu.ts";
import { PARCA_GRUPLARI, PARCALAR } from "../../src/devre/parcalar.ts";
import { seriler } from "../../src/devre/seriCizim.ts";

const p = (id, tur, deger = 0, ek = {}) => ({
  id,
  tur,
  x: 0,
  y: 0,
  deger,
  ...ek,
});
const d = (parcalar, ...k) => ({
  parcalar,
  kablolar: k.map((x) => {
    const [a, b] = x.split("-");
    return { a, b };
  }),
});
const yakin = (a, b, hata = 0.02) =>
  assert.ok(Math.abs(a - b) <= Math.abs(b) * hata + 1e-6, `${a} ≠ ${b}`);

test("Ohm kanunu, seri ve paralel direnç, gerilim bölücü", () => {
  const seri = coz(
    d(
      [p("p1", "pil", 9), p("r1", "direnc", 100), p("r2", "direnc", 200)],
      "p1.a-r1.a",
      "r1.b-r2.a",
      "r2.b-p1.b",
    ),
  );
  yakin(seri.parcalar.r1.akim, 0.03);
  yakin(seri.parcalar.r1.gerilim, 3);
  yakin(seri.parcalar.r2.gerilim, 6);
  const paralel = coz(
    d(
      [p("p1", "pil", 9), p("r1", "direnc", 1000), p("r2", "direnc", 1000)],
      "p1.a-r1.a",
      "p1.a-r2.a",
      "r1.b-p1.b",
      "r2.b-p1.b",
    ),
  );
  yakin(-paralel.parcalar.p1.akim, 0.018);
  yakin(paralel.parcalar.r2.gerilim, 9);
});

test("LED: dirençle yanar, dirençsiz yanar ve bozulur, ters bağlanınca akım geçmez", () => {
  const kur = (r, ters) =>
    d(
      [
        p("p1", "pil", 5),
        p("r1", "direnc", r),
        p("d1", "led", 0, { renk: "kirmizi" }),
      ],
      "p1.a-r1.a",
      `r1.b-d1.${ters ? "b" : "a"}`,
      `d1.${ters ? "a" : "b"}-p1.b`,
    );
  const iyi = kur(220);
  const c = coz(iyi);
  yakin(c.parcalar.d1.akim, 3.1 / 230.5);
  assert.deepEqual(bulgular(iyi, c), []);
  const kotu = kur(10);
  assert.equal(bulgular(kotu, coz(kotu))[0].id, "led-fazla-d1");
  const ters = kur(220, true);
  yakin(coz(ters).parcalar.d1.akim, 0);
  assert.equal(bulgular(ters, coz(ters))[0].id, "led-ters-d1");
});

test("kısa devre, açık anahtar ve atlanan parça bulunur", () => {
  const kisa = d(
    [p("p1", "pil", 9), p("r1", "direnc", 100)],
    "p1.a-p1.b",
    "p1.a-r1.a",
    "r1.b-p1.b",
  );
  assert.equal(bulgular(kisa, coz(kisa))[0].id, "kisa-p1");
  const acik = d(
    [p("p1", "pil", 9), p("s1", "anahtar"), p("r1", "direnc", 100)],
    "p1.a-s1.a",
    "s1.b-r1.a",
    "r1.b-p1.b",
  );
  assert.equal(bulgular(acik, coz(acik))[0].parca, "s1");
  acik.parcalar[1].basili = true;
  yakin(coz(acik).parcalar.r1.akim, 0.09);
  const kopru = d(
    [p("p1", "pil", 9), p("r1", "direnc", 470), p("r2", "direnc", 470)],
    "p1.a-r1.a",
    "r1.b-r2.a",
    "r2.a-r2.b",
    "r2.b-p1.b",
  );
  assert.ok(bulgular(kopru, coz(kopru)).some((b) => b.id === "kopru-r2"));
});

test("transistör: küçük beyz akımı büyük akımı açar; beyz boşken kapalıdır", () => {
  const kur = (rb) =>
    d(
      [
        p("p1", "pil", 9),
        p("rb", "direnc", rb),
        p("rc", "direnc", 470),
        p("q1", "transistor"),
      ],
      "p1.a-rb.a",
      "rb.b-q1.b",
      "p1.a-rc.a",
      "rc.b-q1.k",
      "q1.e-p1.b",
    );
  const doymus = coz(kur(10_000));
  yakin(doymus.parcalar.rc.akim, 8.8 / 471.5);
  const aktif = coz(kur(1_000_000));
  yakin(aktif.parcalar.rc.akim, (100 * 8.3) / 1_000_010, 0.03);
  const k = kur(10_000);
  k.kablolar.splice(1, 1);
  yakin(coz(k).parcalar.rc.akim, 0);
});

test("kondansatör üstel dolar: bir zaman sabitinde yüzde 63", () => {
  const x = d(
    [p("p1", "pil", 5), p("r1", "direnc", 1000), p("c1", "kondansator", 1000)],
    "p1.a-r1.a",
    "r1.b-c1.a",
    "c1.b-p1.b",
  );
  let yuk = {};
  for (let i = 0; i < 100; i++) yuk = ilerlet(x, yuk, 0.01).yuk;
  yakin(yuk.c1, 5 * (1 - Math.exp(-1)));
});

test("Arduino: çıkış, PWM ortalaması, çekme direnci, boşta giriş ve potansiyometre", () => {
  const u = p("u1", "arduino");
  const led = d(
    [u, p("r1", "direnc", 220), p("d1", "led")],
    "u1.9-r1.a",
    "r1.b-d1.a",
    "d1.b-u1.gnd",
  );
  const tam = coz(led, { bacaklar: { 9: { kip: "cikis", oran: 1 } } }).parcalar
    .d1.akim;
  yakin(tam, 3.1 / 255);
  yakin(
    coz(led, { bacaklar: { 9: { kip: "cikis", oran: 0.25 } } }).parcalar.d1
      .akim,
    tam / 4,
  );
  const btn = d([u, p("b1", "buton")], "u1.2-b1.a", "b1.b-u1.gnd");
  const cek = { 2: { kip: "cekmeli", oran: 0 } };
  yakin(coz(btn, { bacaklar: cek }).uclar["u1.2"], 5);
  const gir = { 2: { kip: "giris", oran: 0 } };
  assert.equal(
    bulgular(btn, coz(btn, { bacaklar: gir }), gir)[0].id,
    "bosta-2",
  );
  btn.parcalar[1].basili = true;
  assert.ok(coz(btn, { bacaklar: cek }).uclar["u1.2"] < 0.01);
  const pot = d(
    [u, p("v1", "pot", 25)],
    "u1.gnd-v1.a",
    "v1.b-u1.5v",
    "v1.o-u1.A0",
  );
  yakin(coz(pot).uclar["u1.A0"], 1.25);
  const isi = d(
    [u, p("t1", "sicaklik", 24)],
    "u1.5v-t1.a",
    "t1.o-u1.A1",
    "t1.b-u1.gnd3",
  );
  yakin(coz(isi).uclar["u1.A1"], 0.74);
});

test("DC motor: akım gerilimle orantılı, uçlar değişince işaret döner", () => {
  const kur = (a, b) =>
    coz(
      d([p("p1", "pil", 6), p("n1", "motor")], `p1.a-n1.${a}`, `n1.${b}-p1.b`),
    ).parcalar.n1;
  yakin(kur("a", "b").akim, 0.2);
  yakin(kur("b", "a").gerilim, -6);
});

test("röle: bobin çekince ortak uç normalde açık uca geçer; iki devre ayrı kalır", () => {
  const kur = (volt) =>
    coz(
      d(
        [
          p("p1", "pil", volt),
          p("p2", "pil", 9),
          p("k1", "role"),
          p("r1", "direnc", 900),
          p("r2", "direnc", 900),
        ],
        "p1.a-k1.a",
        "k1.b-p1.b",
        "p2.a-k1.o",
        "k1.no-r1.a",
        "k1.nk-r2.a",
        "r1.b-p2.b",
        "r2.b-p2.b",
      ),
    ).parcalar;
  const acik = kur(5);
  yakin(acik.r1.akim, 0.01);
  yakin(acik.r2.akim, 0, 0);
  yakin(acik.k1.akim, 5 / 70);
  const kapali = kur(3);
  yakin(kapali.r1.akim, 0, 0);
  yakin(kapali.r2.akim, 0.01);
});

const UNO = [p("u1", "arduino")];
test("hareket sensörü beslenince ve hareket varken 3,3 V verir", () => {
  const v = (deger, ...besleme) => {
    const c = coz(d([...UNO, p("i1", "pir", deger)], "i1.o-u1.4", ...besleme), {
      bacaklar: { 4: { kip: "g" } },
    });
    return c.uclar["u1.4"];
  };
  yakin(v(1, "u1.5v-i1.a", "i1.b-u1.gnd"), 3.3);
  yakin(v(0, "u1.5v-i1.a", "i1.b-u1.gnd"), 0, 0);
  yakin(v(1), 0, 0);
});

test("mesafe sensörü: yankı süresi tetik bacağıyla birlikte gelir; beslenmezse gelmez", () => {
  const kur = (cm, ...k) => {
    const x = d([...UNO, p("e1", "mesafe", cm)], ...k);
    return yankilar(x, "u1", coz(x));
  };
  const tam = ["u1.5v-e1.a", "e1.b-u1.gnd", "e1.t-u1.7", "e1.e-u1.6"];
  assert.deepEqual(kur(100, ...tam), { 6: 705_830 });
  assert.deepEqual(kur(400, ...tam), { 6: 738_000 });
  assert.deepEqual(kur(100, ...tam.slice(1)), {});
  assert.deepEqual(kur(100, ...tam.slice(0, 3)), {});
});

test("ampermetre kablonun yerine girer; kablo olmayan yerde ölçmez", () => {
  const x = d(
    [p("p1", "pil", 9), p("r1", "direnc", 900)],
    "p1.a-r1.a",
    "r1.b-p1.b",
  );
  yakin(akimOlc(x, "p1.a", "r1.a"), 0.01);
  yakin(akimOlc(x, "r1.a", "p1.a"), -0.01);
  assert.equal(akimOlc(x, "p1.a", "p1.b"), null);
  assert.ok(direncOlc(x, "p1.a", "r1.a") < 50);
});

test("motor transistörle sürülünce koruma diyodu istenir; diyot takılınca uyarı kalkar", () => {
  const kur = (...ek) => {
    const x = d(
      [
        p("p1", "pil", 5),
        p("n1", "motor"),
        p("q1", "transistor"),
        p("r1", "direnc", 1000),
        ...(ek.length ? [p("y1", "diyot")] : []),
      ],
      "p1.a-n1.b",
      "n1.a-q1.k",
      "q1.e-p1.b",
      "p1.a-r1.a",
      "r1.b-q1.b",
      ...ek,
    );
    return bulgular(x, coz(x)).map((b) => b.id);
  };
  assert.ok(kur().includes("koruma-n1"));
  assert.ok(!kur("y1.a-q1.k", "y1.b-p1.a").includes("koruma-n1"));
});

test("her parça listenin tam bir bölümündedir", () => {
  const l = PARCA_GRUPLARI.flatMap(([, t]) => t);
  assert.deepEqual([...l].sort(), Object.keys(PARCALAR).sort());
});

test("seri çizici: birden çok sayı, adlı değer, yarım kalan son satır", () => {
  const l = seriler("Hazir\nisi: 24 nem: 40\nisi: 25.5 nem: 41\nisi: 2");
  assert.deepEqual(l, [
    { ad: "isi", v: [24, 25.5] },
    { ad: "nem", v: [40, 41] },
  ]);
  assert.deepEqual(seriler("1\n2,3\n"), [
    { ad: "", v: [1, 2] },
    { ad: "", v: [null, 3] },
  ]);
  assert.deepEqual(seriler("Hazir\n"), []);
  assert.equal(seriler("7\n".repeat(500))[0].v.length, 120);
});
