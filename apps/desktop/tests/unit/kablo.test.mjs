/** Kablo görünümü (0130): renk, ad ve kalınlık yalnız çizimi değiştirir. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { coz, dugumler } from "../../src/devre/cozucu.ts";
import {
  ayniHat,
  disCizgi,
  gecerliRenk,
  KABLO_ADI_SINIRI,
  KABLO_PALETI,
  kabloAdi,
  kabloEni,
  kabloGorunumu,
  kabloTuru,
  turRengi,
  yeniKablo,
} from "../../src/devre/kablo.ts";
import { SAHNELER } from "../../src/devre/sahneler.ts";

const rgb = (h) =>
  [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16) / 255);
const isik = (h) => {
  const [r, g, b] = rgb(h).map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const karsitlik = (a, b) => {
  const [x, y] = [isik(a), isik(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** Oklab uzaklığı: gözün gördüğü farka yakın bir ölçü. */
const oklab = (h) => {
  const [r, g, b] = rgb(h).map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  );
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

test("Paletteki en az 16 renk birbirinden ve dış çizgisinden ayrılır", () => {
  assert.ok(KABLO_PALETI.length >= 16);
  assert.equal(
    new Set(KABLO_PALETI.map(([, ad]) => ad)).size,
    KABLO_PALETI.length,
  );
  const yakinlar = [];
  for (const [i, [a, , x]] of KABLO_PALETI.entries()) {
    assert.ok(karsitlik(x, disCizgi(x)) >= 3, `${a} dış çizgisi seçilmiyor`);
    for (const [b, , y] of KABLO_PALETI.slice(i + 1)) {
      const [p, q] = [oklab(x), oklab(y)];
      const fark = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      if (fark < 0.06) yakinlar.push(`${a}-${b} ${fark.toFixed(3)}`);
    }
  }
  assert.deepEqual(yakinlar, []);
});

test("Bütün sahnelerde toplu görünüm değişikliği uçları, düğümleri ve çözümü aynı bırakır", () => {
  for (const s of SAHNELER) {
    const hepsi = s.devre.kablolar.map((_, i) => i);
    const g = kabloGorunumu(s.devre, hepsi, {
      renk: "mor",
      ad: "sinyal",
      kalin: "kalin",
    });
    assert.ok(g.kablolar.every((k) => k.renk === "mor" && k.kalin === "kalin"));
    assert.deepEqual(
      g.kablolar.map((k) => [k.a, k.b]),
      s.devre.kablolar.map((k) => [k.a, k.b]),
    );
    assert.deepEqual(g.parcalar, s.devre.parcalar);
    assert.deepEqual([...dugumler(g)], [...dugumler(s.devre)], s.id);
    assert.deepEqual(coz(g), coz(s.devre), s.id);
    // Kayıttan yeniden açılınca da aynı kalır.
    const acilan = JSON.parse(JSON.stringify(g));
    assert.deepEqual(acilan, g);
    assert.deepEqual(coz(acilan), coz(s.devre), s.id);
  }
});

test("Yalnız seçilen kablo değişir, boş değer eski görünüme döndürür", () => {
  const d = {
    parcalar: [],
    kablolar: [
      { a: "R1.a", b: "R2.a" },
      { a: "R2.a", b: "R3.a", ucTahta: true },
      { a: "R4.a", b: "R5.a" },
    ],
  };
  const g = kabloGorunumu(d, [1], { renk: "#12ab34", ad: "besleme" });
  assert.deepEqual(g.kablolar[0], d.kablolar[0]);
  assert.deepEqual(g.kablolar[2], d.kablolar[2]);
  assert.equal(g.kablolar[1].renk, "#12ab34");
  assert.equal(g.kablolar[1].ucTahta, true);
  assert.equal(d.kablolar[1].renk, undefined);
  assert.deepEqual(kabloGorunumu(g, [1], { renk: "", ad: " " }), d);
  assert.deepEqual(ayniHat(d, 0), [0, 1]);
  assert.deepEqual(ayniHat(d, 2), [2]);
  assert.deepEqual(ayniHat(d, 9), []);
});

test("Kayıttaki tanınmayan renk, ad ve kalınlık çizime geçmez", () => {
  const d = { parcalar: [], kablolar: [] };
  for (const renk of [
    "url(//x)",
    "#fff",
    "#12345g",
    "red;x:1",
    null,
    7,
    {},
    "constructor",
  ]) {
    assert.equal(gecerliRenk(renk), false);
    const tur = kabloTuru(d, { a: "R1.a", b: "R2.a", renk }, 0);
    assert.equal(tur, "r0");
    assert.match(turRengi(tur), /^#[0-9a-f]{6}$/);
  }
  assert.equal(kabloAdi({ a: "", b: "", ad: { x: 1 } }), "");
  assert.equal(
    kabloAdi({ a: "", b: "", ad: "x".repeat(99) }).length,
    KABLO_ADI_SINIRI,
  );
  assert.equal(kabloEni({ a: "", b: "", kalin: 99 }), 3);
  assert.deepEqual(yeniKablo("a", "b", ""), { a: "a", b: "b" });
  // Önceki sürümlerin renkleri korunur.
  for (const r of ["kirmizi", "siyah", "mavi", "yesil", "sari", "turuncu"])
    assert.ok(gecerliRenk(r), r);
});
