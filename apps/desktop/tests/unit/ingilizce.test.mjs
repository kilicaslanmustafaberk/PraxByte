/** Teknik İngilizce modülleri (0137). İletilerin gerçekten üretildiğini tools/egitim/ingilizce-dogrula.mjs denetler. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { INGILIZCE_MODULLERI } from "../../src/lessons/ingilizce.ts";

const hepsi = INGILIZCE_MODULLERI.flatMap((m) => m.iletiler);

test("ileti kimlikleri tekildir ve ilgili ders vardır", () => {
  assert.equal(new Set(hepsi.map((d) => d.id)).size, hepsi.length);
  assert.equal(new Set(hepsi.map((d) => d.ileti)).size, hepsi.length);
  const dersler = new Set(CATALOG.map((l) => l.id));
  for (const d of hepsi) assert.ok(dersler.has(d.ders), `${d.id}: ${d.ders}`);
});

test("her soruda üç ayrı seçenek vardır; doğru yanıtın yeri değişir", () => {
  for (const d of hepsi) {
    assert.equal(new Set(d.secenekler).size, 3, d.id);
    assert.ok(d.dogru >= 0 && d.dogru <= 2, d.id);
  }
  for (const m of INGILIZCE_MODULLERI)
    for (const yer of [0, 1, 2])
      assert.equal(
        m.iletiler.filter((d) => d.dogru === yer).length,
        m.iletiler.length / 3,
        `${m.id}: ${yer}`,
      );
});

test("iletideki tırnaklı adlar çeviride aynen durur, boş alan yoktur", () => {
  for (const d of hepsi) {
    for (const [, ad] of d.ileti.matchAll(/(?<!\w)('[^']+'|"[^"]+")/g))
      if (ad !== '"int"') assert.ok(d.turkce.includes(ad), `${d.id}: ${ad}`);
    for (const x of [
      d.kod,
      d.aciklama,
      d.soru,
      d.neden,
      ...d.cumle,
      ...d.karisan,
    ])
      assert.ok(x.trim().length > 4, d.id);
  }
});
