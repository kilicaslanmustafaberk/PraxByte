// Editör önerileri (0.9.5): SQL'de tablo ve sütun adları, dil listelerinin tutarlılığı.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// Uygulama içe aktarmaları uzantısızdır; Node için .ts eklenir.
registerHooks({
  resolve(ad, b, sonraki) {
    try {
      return sonraki(ad, b);
    } catch (e) {
      if (ad.startsWith(".")) return sonraki(`${ad}.ts`, b);
      throw e;
    }
  },
});
const { sqlOner } = await import("../../src/sqlortam/tamamlama.ts");
const { completionEntries, toMonacoSnippet } = await import(
  "../../src/editor/completion.ts"
);

const s = (ad, tur = "TEXT") => ({ ad, tur });
const TABLOLAR = [
  { ad: "Kitap", sutunlar: [s("KitapId", "INTEGER"), s("Ad"), s("YazarId")] },
  { ad: "Yazar", sutunlar: [s("YazarId", "INTEGER"), s("Ad"), s("Ülke")] },
];
/** `|` imlecin yeridir. */
const oner = (m) => {
  const r = sqlOner(m.replace("|", ""), m.indexOf("|"), TABLOLAR);
  return r && { bas: r.bas, adlar: r.oneriler.map((x) => x.label) };
};

test("takma addan sonra yalnız o tablonun sütunları gelir", () => {
  assert.deepEqual(oner("SELECT y.| FROM Kitap k JOIN Yazar AS y ON 1=1"), {
    bas: 9,
    adlar: ["YazarId", "Ad", "Ülke"],
  });
  assert.deepEqual(oner("SELECT kitap.A|").adlar, ["KitapId", "Ad", "YazarId"]);
  assert.equal(oner("SELECT x.| FROM Kitap k"), null);
});

test("FROM ve JOIN sonrasında tablolar gelir", () => {
  assert.deepEqual(oner("SELECT * FROM K|").adlar, ["Kitap", "Yazar"]);
  assert.deepEqual(oner("select * from Kitap k\njoin Y|").adlar, [
    "Kitap",
    "Yazar",
  ]);
});

test("sütunlar deyimde geçen tablolardan gelir; öteki deyim karışmaz", () => {
  const r = oner("SELECT * FROM Yazar;\nSELECT K| FROM Kitap WHERE 1=1;");
  assert.deepEqual(r.adlar, ["KitapId", "Ad", "YazarId", "Kitap", "Yazar"]);
  assert.equal(r.bas, 28);
  // Tablo yazılmamışsa hepsi, aynı ad bir kez.
  assert.equal(oner("SELECT A|").adlar.filter((x) => x === "Ad").length, 1);
  // WHERE takma ad sanılmaz.
  assert.deepEqual(oner("SELECT * FROM Kitap WHERE kitap.|").adlar.length, 3);
  // Virgülle yazılan ikinci tablo da tanınır.
  assert.equal(oner("SELECT y.| FROM Kitap k, Yazar y").adlar.length, 3);
});

test("metin ve yorum içinde öneri çıkmaz, içlerindeki tablo adı sayılmaz", () => {
  assert.equal(oner("SELECT 'A|"), null);
  assert.equal(oner("SELECT 1 -- A|"), null);
  assert.equal(oner("SELECT 1 /* A|"), null);
  assert.deepEqual(oner("SELECT Ü| FROM Yazar -- FROM Kitap").adlar, [
    "YazarId",
    "Ad",
    "Ülke",
    "Kitap",
    "Yazar",
  ]);
  assert.equal(oner("SELECT 'it''s', K| FROM Kitap").adlar.length, 5);
  assert.equal(oner("SELECT |"), null);
});

test("dil listelerinde yineleme yok, açıklamalar dolu, yer tutucular çevrilebilir", () => {
  for (const dil of ["cpp", "javascript", "sql", "python", "asm8086"]) {
    const l = completionEntries(dil, "egitim");
    assert.equal(new Set(l.map((x) => x.label)).size, l.length, dil);
    for (const x of l) {
      assert.ok(x.detail, `${dil} ${x.label}`);
      if (x.template)
        assert.doesNotMatch(toMonacoSnippet(x.template), /#\{/, x.label);
    }
  }
});
