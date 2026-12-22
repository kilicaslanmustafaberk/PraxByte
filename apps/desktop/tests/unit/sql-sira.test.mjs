import assert from "node:assert/strict";
import test from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { ON_BILGI } from "../../src/lessons/tsql/onbilgi.ts";

const dersler = await Promise.all(
  CATALOG.filter((m) => m.course.id === "tsql").map(async (m) => [
    m.id,
    await m.load(),
  ]),
);
const sira = (id) => dersler.findIndex(([d]) => d === id);

/** Yazım, onu öğreten ders ve metinde açıklama sayılan söz. */
const YAZIMLAR = [
  [
    /\bWHERE\b/,
    "tsql.t02-where",
    /WHERE,|WHERE burada|WHERE “|WHERE koşula|Alttaki kod/,
  ],
  [
    /\bORDER BY\b/,
    "tsql.t03-order-by",
    /ORDER BY (satırı )?sonucu|yazım farkını|LIMIT/,
  ],
  [/\bCAST\(/, "tsql.t04-cast-ve-convert", /CAST\(… AS/],
  [/\bWITH \w+ AS\b/, "tsql.t07-with-ile-cte", /WITH ad AS/],
  [/\bROLLBACK\b/, "tsql.t11-begin-commit-ve-rollback", /\(İşlem:/],
  [/\bDECLARE @/, "tsql.t12-degisken-ve-if", /\(DECLARE/],
];

test("kendi dersinden önce geçen yazım soruda açıklanıyor", () => {
  for (const [re, ogreten, aciklama] of YAZIMLAR) {
    const son = sira(ogreten);
    assert.ok(son > 0, ogreten);
    for (const [id, l] of dersler.slice(0, son))
      for (const g of l.exercises)
        for (let s = 0; s < 60; s++) {
          const e = g.make(s);
          if (!re.test(`${e.prompt} ${e.code.join(" ")}`)) continue;
          assert.match(e.prompt, aciklama, `${id}/${g.id} [${e.family}]`);
        }
  }
});

test("T00'da satır seçme isteği düz Türkçe sorulur", () => {
  for (const [id, l] of dersler.filter(([d]) => d.startsWith("tsql.t00")))
    for (const g of l.exercises)
      for (let s = 0; s < 60; s++) {
        const e = g.make(s);
        if (e.kind === "rows")
          assert.match(e.prompt, /^\S+ değeri .+ olan satırları tabloda/, id);
      }
});

test("ön bilgi tablosundaki her soru ailesi gerçekten var", () => {
  const aileler = new Map(
    dersler.map(([, l]) => [
      l.exercises[0].id.replace(/^kolay-/, ""),
      new Set(l.exercises.flatMap((g) => g.families)),
    ]),
  );
  for (const [id, notlar] of Object.entries(ON_BILGI))
    for (const ad of Object.keys(notlar))
      assert.ok(aileler.get(id)?.has(ad), `${id}: ${ad}`);
});
