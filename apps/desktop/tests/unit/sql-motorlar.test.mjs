import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import {
  FARK_KURULUMU,
  MOTOR_FARKLARI,
} from "../../src/sqlortam/motorFarklari.ts";
import {
  ORNEK_TASARIM,
  tasarimSorunlari,
  tasarimSql,
} from "../../src/sqlortam/tasarim.ts";

const ac = () => {
  const d = new DatabaseSync(":memory:");
  d.exec(FARK_KURULUMU);
  return d;
};
test("karşılaştırmadaki her SQLite yazımı gerçek motorda çalışır", () => {
  assert.ok(MOTOR_FARKLARI.length >= 16);
  assert.equal(
    new Set(MOTOR_FARKLARI.map((x) => x.id)).size,
    MOTOR_FARKLARI.length,
  );
  for (const f of MOTOR_FARKLARI) {
    assert.doesNotThrow(() => ac().exec(f.yazim.sqlite), f.id);
    for (const m of ["sqlserver", "mysql"]) assert.ok(f.yazim[m].trim(), f.id);
  }
});
test("karşılaştırmanın söylediği sonuçlar doğrudur", () => {
  const tek = (s) => Object.values(ac().prepare(s).get())[0];
  assert.equal(tek("SELECT date('2026-03-01', '+7 days')"), "2026-03-08");
  assert.equal(
    tek("SELECT julianday('2026-03-10') - julianday('2026-03-01')"),
    9,
  );
  assert.equal(tek("SELECT (0.1 + 0.2) = 0.3"), 0);
  assert.equal(tek("SELECT length('Çanta')"), 5);
  assert.equal(Buffer.byteLength("Çanta"), 6);
});
test("tasarım SQL'i çalışır, bağlanan tablo sonra kurulur ve yanlış tasarım açıklanır", () => {
  assert.deepEqual(tasarimSorunlari(ORNEK_TASARIM), []);
  const ters = [...ORNEK_TASARIM].reverse();
  const sql = tasarimSql(ters, "sqlite");
  assert.ok(sql.indexOf("TABLE Yazar") < sql.indexOf("TABLE Kitap"));
  const d = new DatabaseSync(":memory:");
  d.exec(sql);
  d.exec("INSERT INTO Yazar (Ad) VALUES ('Ada')");
  assert.throws(() =>
    d.exec("INSERT INTO Kitap (Baslik, YazarId) VALUES ('x', 9)"),
  );
  assert.match(
    tasarimSql(ters, "sqlserver"),
    /Id INT IDENTITY\(1,1\) PRIMARY KEY/,
  );
  assert.match(tasarimSql(ters, "mysql"), /Id INT AUTO_INCREMENT PRIMARY KEY/);
  const boz = structuredClone(ORNEK_TASARIM);
  boz[1].sutunlar[2].tur = "metin";
  boz[0].ad = "Yazar";
  assert.match(tasarimSorunlari(boz).join(), /türü/);
  boz[0].sutunlar[0].birincil = false;
  assert.match(tasarimSorunlari(boz).join(), /birincil anahtar seçilmemiş/);
  // Ayrılmış sözcük ve boşluklu ad tırnaklanır.
  const ozel = [
    {
      ad: "order",
      sutunlar: [{ ...ORNEK_TASARIM[0].sutunlar[0], ad: 'a "b' }],
    },
  ];
  assert.doesNotThrow(() =>
    new DatabaseSync(":memory:").exec(tasarimSql(ozel, "sqlite")),
  );
});
