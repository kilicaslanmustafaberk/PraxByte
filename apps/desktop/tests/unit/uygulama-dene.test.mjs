import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { UYGULAMALAR as CPP } from "../../src/uygulamalar/cpp.ts";
import { SINIR } from "../../src/uygulamalar/cppSinir.ts";
import { UYGULAMALAR as SQL } from "../../src/uygulamalar/sql.ts";
import {
  denemeIstegi,
  sqliteYazimi,
  sqlServerNedeni,
} from "../../src/uygulamalar/sqlDene.ts";

const sayi = (v) => (typeof v === "number" ? Number(v.toFixed(2)) : v);
function kos(i, ek, sql) {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(i.kurulum);
  if (ek)
    try {
      db.exec(ek);
    } catch (e) {
      // Bağlı satırı olan kayıt silinemez; motor da böyle bir değişikliği uygulamaz.
      return `değişiklik: ${e.message}`;
    }
  // Son ifade sonucu okur; öncekiler sırayla çalışır.
  const son = sql.trimEnd().slice(0, -1).lastIndexOf(";\n") + 1;
  if (son) db.exec(sql.slice(0, son));
  const s = db.prepare(sql.slice(son));
  s.setReturnArrays(true);
  const l = s.all().map((r) => JSON.stringify(r.map(sayi)));
  return i.sirali ? l : l.sort();
}

test("denenebilen SQL çalışmalarında iki çözüm de SQLite'ta beklenen sonucu verir", () => {
  let denenen = 0;
  for (const u of SQL) {
    const i = denemeIstegi(u, u.alternatif.kod.join("\n"));
    if (!i) {
      assert.ok(sqlServerNedeni(u.id), `${u.id}: neden yazılmamış`);
      continue;
    }
    denenen++;
    const b = u.sonuc.satirlar.map((r) => JSON.stringify(r.map(sayi)));
    assert.deepEqual(kos(i, null, i.cevap), i.sirali ? b : b.sort(), u.id);
    for (const ek of [null, ...i.degisiklikler]) {
      const beklenen = kos(i, ek, i.cevap);
      assert.ok(Array.isArray(beklenen), `${u.id}: ${ek}: ${beklenen}`);
      assert.deepEqual(kos(i, ek, i.ogrenci), beklenen, `${u.id}: ${ek}`);
    }
  }
  assert.ok(denenen >= 27, `${denenen} çalışma denenebiliyor`);
});

test("N öneki yalnız metin sabitinde silinir", () => {
  assert.equal(
    sqliteYazimi("SELECT N'Ali', 'N''x' -- N'y'"),
    "SELECT 'Ali', 'N''x' -- N'y'",
  );
  assert.equal(sqliteYazimi("A;\nGO\nB '\nGO\n'"), "A;\n\nB '\nGO\n'");
});

test("her C++ çalışmasının uç durumu ve beklenen çıktısı vardır", () => {
  assert.deepEqual(Object.keys(SINIR).sort(), CPP.map((u) => u.id).sort());
});
