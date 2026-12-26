import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { KARSILASTIRMALAR } from "../../src/lessons/karsilastirmalar.ts";
import { EK_KARSILASTIRMALAR } from "../../src/lessons/karsilastirmalar-ek.ts";
import { read, run } from "../../src/lessons/sim8086.ts";

test("karşılaştırmalar tam; ders bağlantıları doğru dile gider", () => {
  assert.ok(KARSILASTIRMALAR.length >= 30);
  assert.equal(
    new Set(KARSILASTIRMALAR.map((k) => k.id)).size,
    KARSILASTIRMALAR.length,
  );
  for (const k of KARSILASTIRMALAR) {
    for (const x of ["amac", "fark", "yanilgi"])
      assert.match(k[x], /[.]$/, `${k.id}.${x}`);
    for (const [dil, y] of Object.entries(k.diller)) {
      const l = CATALOG.find((d) => d.id === y.ders);
      assert.equal(l?.course.id, dil, `${k.id}: ${y.ders}`);
      // Karşılığı olmayan dilde kod gösterilmez ve bu açıkça söylenir.
      assert.equal(!y.kod, !y.sonuc, k.id);
      if (!y.kod) assert.match(y.aciklama, /^Karşılığı yoktur\./);
      for (const s of y.kod ?? []) assert.ok(s.length <= 64, s);
    }
  }
});

test("Assembly karşılaştırma örnekleri yazılan sonucu verir", () => {
  for (const k of KARSILASTIRMALAR) {
    const { kod, sonuc } = k.diller.asm8086;
    if (!kod) continue;
    const r = run(kod);
    assert.equal(r.error, null, `${k.id}: ${JSON.stringify(r.error)}`);
    const beklenen = [...sonuc.matchAll(/([A-Z]{2}) = ([0-9A-Fh]+)/g)];
    assert.ok(beklenen.length, k.id);
    for (const [, y, v] of beklenen)
      assert.equal(
        read(r.state, y),
        v.endsWith("h") ? Number.parseInt(v, 16) : Number(v),
        `${k.id}: ${y}`,
      );
  }
});

test("T-SQL karşılaştırma örnekleri SQLite'ta yazılan sonucu verir", () => {
  for (const k of EK_KARSILASTIRMALAR) {
    const { kod, sonuc } = k.diller.tsql;
    // Yalnız yazım uyarlanır: tablo değişkeni, VALUES sütun adları ve birkaç fonksiyon adı.
    const metin = kod
      .join("\n")
      .replaceAll("N'", "'")
      .replace(/DECLARE @(\w) TABLE/g, "CREATE TABLE _$1")
      .replace(/@(\w)\b/g, "_$1")
      .replace(
        /\(VALUES ([\s\S]*?)\) AS t\((\w)(?:, (\w))?\)/g,
        (_, v, a, b) =>
          `(SELECT column1 AS ${a}${b ? `, column2 AS ${b}` : ""} FROM (VALUES ${v})) AS t`,
      )
      .replace("LEN(", "LENGTH(")
      .replace("WITH s", "WITH RECURSIVE s");
    const db = new DatabaseSync(":memory:");
    db.function("CONCAT", { varargs: true }, (...x) => x.join(""));
    const parca = metin.split(/;\n/);
    for (const p of parca.slice(0, -1)) db.exec(p);
    const q = db.prepare(parca.at(-1));
    q.setReturnArrays(true);
    const r = q
      .all()
      .map((x) => x.join(", "))
      .join(" | ");
    // SQL Server'ın decimal sonucu sondaki sıfırlarla yazılır.
    assert.equal(k.id === "ortalama" ? Number(r).toFixed(6) : r, sonuc, k.id);
    db.close();
  }
});
