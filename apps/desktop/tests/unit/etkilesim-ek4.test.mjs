// 0.9.4'te eskiden aynı anlatımı paylaşan derslere yazılan konular. Assembly 8086 denetleyicisinde, SQL
// SQLite'ta yürütülür; C++ konuları tools/egitim/etkilesim-dogrula.mjs içinde derlenir. SQL Server'da
// denenmemiştir: AVG(int) sonucu SQLite'ta SUM / COUNT ile, ALTER TABLE ise tekil dizinle karşılanır.
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { ASM_EK4 } from "../../src/lessons/etkilesim/asm-ek4.ts";
import { ETKILESIMLI } from "../../src/lessons/etkilesim/dersler.ts";
import { SQL_EK5 } from "../../src/lessons/etkilesim/sql-ek5.ts";
import { read, run } from "../../src/lessons/sim8086.ts";
import * as VERI from "../../src/lessons/tsql/veri.ts";
import { durumlar } from "./etkilesim-durum.mjs";

const son = (k, p) => k.hesapla(p).adimlar.at(-1).durum;

test("her dersin kendi etkileşimli anlatımı vardır", () => {
  const konular = Object.values(ETKILESIMLI).map((x) => x.konu);
  assert.equal(new Set(konular).size, konular.length);
});

test("bayrak, DEC ve üst üste binen kopya 8086 denetleyicisiyle aynıdır", () => {
  const YANIT = {
    bayraksor: (s) =>
      ["ZF", "SF", "PF", "CF", "OF", "AF"].filter((b) => read(s, b) === 1)
        .length,
    decyarim: (s) => read(s, "AX").toString(16).toUpperCase().padStart(4, "0"),
    ortusen: (s, p) => read(s, `b:${0x204 + p.k}`),
  };
  for (const [id, k] of Object.entries(ASM_EK4))
    for (const p of durumlar(k)) {
      const ad = `${id} ${JSON.stringify(p)}`;
      const r = run(k.hesapla(p).kod, undefined, { trace: false });
      assert.equal(r.error ?? null, null, `${ad} ${r.error?.message}`);
      for (const [x, v] of Object.entries(son(k, p).kayit))
        assert.equal(read(r.state, x), v, `${ad} ${x}`);
      assert.equal(k.tahmin(p).cevap, String(YANIT[id](r.state, p)), ad);
    }
});

function ac(...tablolar) {
  const db = new DatabaseSync(":memory:");
  for (const t of tablolar) {
    db.exec(
      `CREATE TABLE ${t.ad} (${t.sutunlar.map((s) => `${s.ad} ${/int/.test(s.tur) ? "INTEGER" : /decimal/.test(s.tur) ? "REAL" : "TEXT"}`).join(", ")})`,
    );
    const e = db.prepare(
      `INSERT INTO ${t.ad} VALUES (${t.sutunlar.map(() => "?").join(",")})`,
    );
    for (const r of t.satirlar) e.run(...r);
  }
  return db;
}
const sor = (db, s) => {
  const q = db.prepare(s);
  q.setReturnArrays(true);
  return q.all();
};
const dogal = (l) => l.join("\n").replaceAll("N'", "'");
const sirali = (l) => l.map((r) => JSON.stringify(r)).toSorted();

test("SQL okuma konularının sonucu ve tahmini SQLite ile aynıdır", () => {
  const db = ac(VERI.Musteri, VERI.Siparis, VERI.Urun);
  for (const id of ["ankaradegil", "kosulyeri", "ortalamatur", "aranabilir"])
    for (const p of durumlar(SQL_EK5[id])) {
      const k = SQL_EK5[id];
      const ad = `${id} ${JSON.stringify(p)}`;
      const s = dogal(k.hesapla(p).kod)
        .replace("AVG(Stok)", "SUM(Stok) / COUNT(Stok)")
        .replace("CAST(Stok AS decimal(10,4))", "CAST(Stok AS REAL)")
        .replace("LEFT(Ad, 1)", "substr(Ad, 1, 1)");
      const g = sor(db, s).map((r) =>
        r.map((v) => (typeof v === "number" ? Number(v.toFixed(4)) : v)),
      );
      assert.deepEqual(sirali(son(k, p).sonuc), sirali(g), ad);
      const cevap = k.tahmin(p).cevap;
      if (id === "ortalamatur") assert.equal(cevap, String(g[0][2]), ad);
      else if (id === "aranabilir")
        assert.equal(
          cevap,
          String(/LIKE '%|LEFT/.test(dogal(k.hesapla(p).kod)) ? 8 : g.length),
          ad,
        );
      else assert.equal(cevap, String(g.length), ad);
    }
  db.close();
});

test("onaydan önce sayma: tablonun son hâli ve tahmin gerçektir", () => {
  for (const p of durumlar(SQL_EK5.onaydanonce)) {
    const k = SQL_EK5.onaydanonce;
    const db = ac(VERI.Urun);
    const kod = k.hesapla(p).kod;
    db.exec("BEGIN");
    const { changes } = db.prepare(kod[1]).run();
    db.exec(
      !kod.some((s) => s.includes("@@ROWCOUNT")) || Number(changes) === 1
        ? "COMMIT"
        : "ROLLBACK",
    );
    assert.deepEqual(
      son(k, p).sonuc,
      sor(db, "SELECT UrunId, Ad, Stok FROM Urun ORDER BY UrunId"),
    );
    assert.equal(
      k.tahmin(p).cevap,
      String(sor(db, "SELECT COUNT(*) FROM Urun WHERE Stok = 0")[0][0]),
    );
    db.close();
  }
});

test("birincil anahtar: kurulma ve ekleme kararı tekil dizinle aynıdır", () => {
  for (const p of durumlar(SQL_EK5.anahtarsec)) {
    const k = SQL_EK5.anahtarsec;
    const db = new DatabaseSync(":memory:");
    db.exec(
      "CREATE TABLE DersNotu (OgrenciNo INTEGER, DersKodu TEXT, [Not] INTEGER); INSERT INTO DersNotu VALUES (101,'SQL',80),(101,'CPP',65),(102,'SQL',90)",
    );
    const kod = k.hesapla(p).kod;
    const sutun = kod[1].match(/KEY \((.+)\)/)[1];
    // Anahtar kurulamazsa ekleme denenmez; anlatım da orada durur.
    try {
      db.exec(`CREATE UNIQUE INDEX PK ON DersNotu (${sutun})`);
      db.exec(dogal(kod.slice(2)));
    } catch (e) {
      assert.match(e.message, /UNIQUE/);
    }
    const g = sor(db, "SELECT * FROM DersNotu");
    assert.deepEqual(son(k, p).sonuc, g, JSON.stringify(p));
    assert.equal(k.tahmin(p).cevap, String(g.length));
    db.close();
  }
});

test("yeni SQL ve Assembly konularında her adım var olan bir kod satırını gösterir", () => {
  for (const [id, k] of Object.entries({ ...SQL_EK5, ...ASM_EK4 }))
    for (const p of durumlar(k)) {
      const { kod, adimlar } = k.hesapla(p);
      for (const a of adimlar)
        assert.ok(
          a.satir.every((s) => kod[s] !== undefined),
          `${id} ${JSON.stringify(p)}`,
        );
    }
});
