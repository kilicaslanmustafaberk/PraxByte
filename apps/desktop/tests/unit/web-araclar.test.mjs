/** Etkileşimli web araçlarının üretimi ve renk hesabı (0.9.6). Çizim tools/acceptance/web-araclar.mjs ile sınanır. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import {
  ARACLAR,
  hexOku,
  hexYaz,
  hsldenRgb,
  hslYap,
  karsitlik,
  okunurYap,
} from "../../src/weblab/araclar.ts";
import { cssDenetle, htmlDenetle } from "../../src/weblab/denetle.ts";

const ilk = (a) =>
  Object.fromEntries(
    a.gruplar.flatMap((g) => g.denetimler).map((d) => [d.k, d.ilk]),
  );

test("her araç her seçenekte geçerli HTML ve CSS üretir", () => {
  const dersler = new Set(CATALOG.map((l) => l.id));
  for (const a of ARACLAR) {
    for (const d of a.dersler) assert.ok(dersler.has(d), d);
    for (const d of a.gruplar.flatMap((g) => g.denetimler))
      for (const v of d.tur === "sec"
        ? d.secenekler
        : [String(d.enAz), String(d.enCok)]) {
        const deger = { ...ilk(a), [d.k]: v };
        const { html, css } = a.kur(deger);
        assert.doesNotMatch(html + css, /undefined|NaN/, `${a.id} ${d.k}`);
        assert.deepEqual(htmlDenetle(html), [], `${a.id} ${d.k}`);
        assert.deepEqual(
          cssDenetle(css, () => true),
          [],
          `${a.id} ${d.k}: ${v}`,
        );
        assert.ok(a.not(deger), `${a.id} ${d.k}`);
      }
  }
});

test("araç görevleri başlangıçta tamam değildir ve bir çözümü vardır", () => {
  const cozum = {
    kutu: [
      { "box-sizing": "border-box" },
      { width: "200", padding: "20", "border-width": "6", margin: "24" },
    ],
    flex: [
      { "justify-content": "center", "align-items": "center" },
      { "flex-grow": "1" },
      { order: "-1" },
    ],
    grid: [
      { "grid-column": "1 / -1", "grid-row": "1" },
      { "grid-template-columns": "1fr 2fr 1fr" },
    ],
    konum: [
      { position: "absolute", top: "20", left: "20" },
      { position: "sticky" },
    ],
  };
  for (const a of ARACLAR)
    a.gorevler.forEach((g, i) => {
      const v = { ...ilk(a), ...cozum[a.id][i] };
      assert.ok(g.tamam(v), `${a.id}: ${g.metin}`);
      if (!(a.id === "kutu" && i === 1))
        assert.ok(!g.tamam(ilk(a)), `${a.id}: ${g.metin}`);
    });
});

test("renk dönüşümü ve karşıtlık bilinen değerleri verir", () => {
  assert.deepEqual(hexOku("#0f0"), [0, 255, 0]);
  assert.deepEqual(hexOku("17531b"), [23, 83, 27]);
  assert.equal(hexOku("#12"), null);
  assert.equal(hexOku("#ggg"), null);
  assert.equal(hexYaz([23, 83, 27]), "#17531b");
  assert.deepEqual(hslYap([255, 0, 0]), [0, 100, 50]);
  assert.deepEqual(hslYap([128, 128, 128]), [0, 0, 50]);
  assert.deepEqual(hsldenRgb([210, 60, 90]), [214, 230, 245]);
  assert.equal(karsitlik([0, 0, 0], [255, 255, 255]), 21);
  assert.equal(karsitlik([9, 9, 9], [9, 9, 9]), 1);
  // WCAG'nin bilinen sınır örneği: beyaz üstünde #767676 geçer, #777777 geçmez.
  assert.ok(karsitlik([118, 118, 118], [255, 255, 255]) >= 4.5);
  assert.ok(karsitlik([119, 119, 119], [255, 255, 255]) < 4.5);
  const o = okunurYap([118, 127, 118], [255, 255, 255], 4.5);
  assert.ok(karsitlik(o, [255, 255, 255]) >= 4.5);
  assert.equal(okunurYap([200, 0, 0], [128, 128, 128], 8), null);
});
