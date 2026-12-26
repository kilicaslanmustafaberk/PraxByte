// Gerçek MySQL ve SQL Server ekranının motor gerektirmeyen bölümleri (0.9.7). Sorgular tools/sql-motor/dene.mjs
// ile gerçek motorda çalıştırılır.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { VERITABANLARI } from "../../src/lessons/tsql/veri.ts";
import { motorHatasi } from "../../src/sqlmotor/hata.ts";
import { kurulumBetigi } from "../../src/sqlmotor/kurulum.ts";

test("hata numarası motoruna göre açıklanır; önerilen ders vardır", () => {
  const ders = new Set(CATALOG.map((l) => l.id));
  const oku = (m, no) => motorHatasi({ kod: "sql", ileti: `${no}: ileti` }, m);
  assert.equal(oku("mysql", 1146).ad, "Böyle bir tablo yok");
  assert.equal(oku("sqlserver", 208).ad, "Böyle bir tablo yok");
  // Aynı numara öteki motorda aynı anlama gelmez.
  assert.notEqual(oku("sqlserver", 1146).ad, "Böyle bir tablo yok");
  const kaynak = readFileSync(
    new URL("../../src/sqlmotor/hata.ts", import.meta.url),
    "utf8",
  );
  const l = [...kaynak.matchAll(/"(tsql\.[\w-]+)"/g)].map((x) => x[1]);
  assert.ok(l.length > 5);
  for (const id of l) assert.ok(ders.has(id), id);
});

test("sorgudan kaynaklanmayan hata sorgu hatası gibi gösterilmez", () => {
  for (const kod of ["iptal", "sure", "baglanti"]) {
    const h = motorHatasi({ kod, ileti: "x" }, "mysql");
    assert.equal(h.no, null, kod);
    assert.ok(h.ad && h.neden && h.oneri, kod);
  }
});

test("örnek veritabanı iki motorda da kendi yazımıyla kurulur", () => {
  for (const v of VERITABANLARI) {
    const [m, s] = ["mysql", "sqlserver"].map((x) =>
      kurulumBetigi(v.kimlik, x),
    );
    for (const t of v.tablolar) {
      assert.ok(m.includes(t.ad) && s.includes(t.ad), t.ad);
    }
    assert.doesNotMatch(m, /nvarchar|[ (]N'/, v.kimlik);
    assert.match(s, /[ (]N'/, v.kimlik);
  }
});
