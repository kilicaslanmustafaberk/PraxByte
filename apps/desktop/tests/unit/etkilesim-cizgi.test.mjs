/** Eşleştirme, bekleme ve ağaç çizimleri (0.9.5): çizgi yalnız gerçekten ilişkili satırları bağlar. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { KONULAR } from "../../src/lessons/etkilesim/konular.ts";
import { varsayilanlar } from "../../src/lessons/etkilesim/tip.ts";

const parcalar = (konu, p, t) =>
  KONULAR[konu]
    .hesapla({ ...varsayilanlar(KONULAR[konu]), ...p })
    .adimlar.flatMap((a) => a.durum.p.filter((x) => x.t === t));

/** Her çizginin iki ucundaki anahtar aynıdır; ucu boş çizginin gerçekten eşi yoktur. */
function esleDogru(x, sol, sag) {
  for (const c of x.c) {
    if (c.a !== null && c.b !== null) {
      assert.equal(x.sol.r[c.a][sol], x.sag.r[c.b][sag]);
      assert.notEqual(x.sol.r[c.a][sol], null, "NULL hiçbir satırla eşleşmez");
    } else if (c.b === null) {
      const v = x.sol.r[c.a][sol];
      assert.ok(v === null || !x.sag.r.some((r) => r[sag] === v));
    } else assert.ok(!x.sol.r.some((r) => r[sol] === x.sag.r[c.b][sag]));
  }
}

test("birleştirme çizgileri anahtarı eşit satırları bağlar", () => {
  for (const tur of ["INNER", "LEFT", "RIGHT", "FULL"]) {
    const l = parcalar("disbirlesim", { tur }, "esle");
    assert.equal(l.length, 3);
    for (const x of l) esleDogru(x, 1, 0);
    assert.equal(l[0].c.length, 5);
    assert.deepEqual(l[1].c.at(-1), { a: 5, b: null, e: true });
    assert.deepEqual(l[2].c.at(-1), { a: null, b: 3, e: true });
  }
  for (const x of parcalar("kendi", { tur: "LEFT" }, "esle"))
    esleDogru(x, 2, 0);
  const [w] = parcalar("kosulyeri", { y: "where" }, "esle");
  esleDogru(w, 0, 0);
  // ON'daki ek koşul eşi azaltır; müşteri yine çizimde kalır.
  const [o] = parcalar("kosulyeri", { y: "on", d: "İptal" }, "esle");
  assert.equal(o.c.length, 5);
  assert.equal(o.c.filter((c) => c.b !== null).length, 1);
});

test("sıralama çizgisi aynı satırın eski ve yeni yerini bağlar", () => {
  for (const s of ["Ad", "Ortalama", "Sehir"])
    for (const y of ["ASC", "DESC"]) {
      const x = parcalar("orderby", { s, y }, "esle").at(-1);
      assert.equal(x.c.length, x.sol.r.length);
      assert.equal(new Set(x.c.map((c) => c.b)).size, x.sag.r.length);
      esleDogru(x, 0, 0);
    }
});

test("kilitlenme: döngü yalnız ters sırada ve aynı anda çizilir", () => {
  for (const s of ["ters", "ayni"])
    for (const e of [true, false]) {
      const l = parcalar("kilit", { s, e }, "bekle");
      assert.equal(
        l.some((x) => x.dongu),
        s === "ters" && e,
      );
      for (const x of l)
        for (const k of [0, 1])
          assert.ok(
            x.ok.filter((o) => o.k === k && o.tur === "tutuyor").length <= 1,
            "bir kilidi tek işlem tutar",
          );
    }
});

test("ağaç: her düğümün üstü bir üst kattadır", () => {
  for (const x of [
    ...parcalar("agac", { x: 60 }, "agac"),
    ...parcalar("dizin", { d: true }, "agac"),
  ])
    for (const o of x.o)
      if (o.ust === undefined) assert.equal(o.y, 0);
      else assert.equal(x.o[o.ust].y, o.y - 1);
});

test("NULL yüzünden bilinmeyen koşul, yanlıştan ayrı işaretlenir", () => {
  const l = parcalar("sqlmantik", { op: "NOT" }, "tablo");
  const d = l.at(-2).l[0].d;
  assert.ok(d.includes("bilinmez") && d.includes("elendi"));
});
