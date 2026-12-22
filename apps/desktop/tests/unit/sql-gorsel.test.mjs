import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import {
  iliskiler,
  katmanlar,
  VERITABANLARI,
} from "../../src/sqlgorsel/veritabanlari.ts";

test("dört veritabanı var; yabancı anahtarlar veritabanı içinde var olan satırı gösterir", () => {
  assert.deepEqual(
    VERITABANLARI.map((v) => v.id),
    ["universite", "market", "kutuphane", "personel"],
  );
  for (const v of VERITABANLARI) {
    const bul = (ad) => v.tablolar.find((t) => t.ad === ad);
    for (const x of iliskiler(v.tablolar)) {
      const c = bul(x.cocuk);
      const a = bul(x.ana);
      assert.ok(a, `${v.id}: ${x.ana} tablosu şemada yok`);
      const cn = c.sutunlar.findIndex((s) => s.ad === x.fk);
      const an = a.sutunlar.findIndex((s) => s.ad === x.pk);
      assert.equal(a.sutunlar[an].anahtar, "PK");
      for (const r of c.satirlar) {
        if (r[cn] === null) assert.ok(x.bos, `${x.cocuk}.${x.fk} boş olamaz`);
        else assert.ok(a.satirlar.some((y) => y[an] === r[cn]));
      }
    }
    for (const t of v.araTablolar.flat()) assert.ok(bul(t), t);
    // Şemada her tablo, gösterdiği tablonun sağındadır.
    const k = katmanlar(v.tablolar);
    const yer = (ad) => k.findIndex((x) => x.some((t) => t.ad === ad));
    for (const x of iliskiler(v.tablolar))
      if (x.ana !== x.cocuk) assert.ok(yer(x.cocuk) > yer(x.ana));
  }
});

test("her örneğin dersi, adımları ve boş olmayan sonucu var", () => {
  const dersler = new Set(CATALOG.map((l) => l.id));
  for (const v of VERITABANLARI)
    for (const x of v.ornekler) {
      const yer = `${v.id}/${x.id}`;
      assert.ok(dersler.has(x.ders), `${yer}: ${x.ders} dersi yok`);
      const b = x.betik();
      assert.ok(b.adimlar.length >= 3, yer);
      assert.ok(b.sonuc ? b.sonuc.satirlar.length : b.degisen, yer);
      for (const a of b.adimlar) {
        assert.ok(a.not && a.tablolar.length, `${yer}: ${a.asama}`);
        for (const n of a.satir) assert.ok(b.sql[n], `${yer}: satır ${n}`);
      }
    }
});

test("bölüm ortalaması örneği FROM'dan ORDER BY'a mantıksal sırayı ve eleme nedenini gösterir", () => {
  const b = VERITABANLARI[0].ornekler[0].betik();
  const asama = b.adimlar
    .map((a) => a.asama)
    .filter((x, i, l) => x !== l[i - 1]);
  assert.deepEqual(asama, [
    "FROM",
    "WHERE",
    "GROUP BY",
    "Özetleme",
    "HAVING",
    "SELECT",
    "ORDER BY",
  ]);
  const w = b.adimlar.filter((a) => a.asama === "WHERE").at(-1).tablolar[0];
  assert.deepEqual(w.sutunVurgu, ["Sinif"]);
  w.durum.forEach((d, i) => {
    assert.match(w.neden[i], d === "elendi" ? /yanlış/ : /doğru/);
  });
  const h = b.adimlar.filter((a) => a.asama === "HAVING").at(-1).tablolar[0];
  assert.ok(h.durum.includes("elendi") && h.neden.every(Boolean));
});
