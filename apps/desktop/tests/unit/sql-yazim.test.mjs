import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { hataAcikla } from "../../src/sqlortam/hataAciklama.ts";

const db = new DatabaseSync(":memory:");
db.exec(
  "CREATE TABLE Urun (UrunId INTEGER PRIMARY KEY, Ad TEXT, Fiyat REAL, Stok INTEGER, KategoriId INTEGER); CREATE TABLE Kategori (KategoriId INTEGER, Ad TEXT)",
);
/** Gerçek SQLite iletisi; sütun bilinmediğinde de çalışması için yalnız satır verilir. */
const acikla = (sql) => {
  try {
    db.prepare(sql).all();
  } catch (e) {
    return hataAcikla(
      { kod: "sql", ileti: e.message, satir: 1, sutun: null },
      [],
      sql,
    );
  }
  throw new Error(`Hata vermedi: ${sql}`);
};

test("sözdizimi hatasının nedeni genel cümle yerine tam olarak söylenir", () => {
  const beklenen = [
    ["SELEC * FROM Urun", /SELECT/],
    ["SELECT * FORM Urun", /FROM/],
    ["SELECT * FROM Urun WHER Fiyat > 3", /WHERE/],
    ["SELECT * FROM Urun GORUP BY Ad", /GROUP/],
    ["SELECT Ad, Fiyat, FROM Urun", /fazladan bir virgül/],
    ["SELECT Ad Fiyat Stok FROM Urun", /virgül eksik/],
    ["SELECT COUNT(* FROM Urun", /ayraç kapanmamış/],
    ["SELECT Ad AS FROM Urun", /AS sözcüğünden sonra ad/],
    ["SELECT FROM Urun", /arasında sütun yok/],
    ["SELECT * FROM WHERE Fiyat > 2", /tablo adı yok/],
    ["SELECT * FROM Urun ORDER Fiyat", /BY gelmeli/],
    ["DELETE Urun WHERE UrunId = 1", /FROM yazılır/],
    ["UPDATE Urun Fiyat = 3", /SET eksik/],
    ["INSERT INTO Urun VALUES 1, 'x', 2, 3, 1", /ayraç içinde/],
    ["SELECT * FROM Urun WHERE Fiyat => 3", /ters yazılmış/],
    ["SELECT * FROM Urun WHERE Fiyat > AND Stok > 1", /sağında değer yok/],
    ["SELECT * FROM Urun WHERE Ad = Mavi Kalem", /tek tırnak/],
    ["SELECT * FROM Urun LEFT Kategori ON 1 = 1", /JOIN eksik/],
    ["SELECT * FROM Urun ORDER BY Ad WHERE Fiyat > 2", /yanlış yerde/],
  ];
  const dersler = new Set(CATALOG.map((l) => l.id));
  for (const [sql, desen] of beklenen) {
    const a = acikla(sql);
    assert.match(`${a.neden} ${a.oneri}`, desen, sql);
    assert.ok(dersler.has(a.ders), a.ders);
  }
});

test("tanınmayan sözdizimi hatasında ve metin içindeki sözcükte neden uydurulmaz", () => {
  assert.match(acikla("SELECT * FROM Urun WHERE )").neden, /beklenen yerde/);
  // Virgül metnin içinde: fazladan virgül denmez.
  assert.doesNotMatch(
    acikla("SELECT 'a,' b c FROM Urun").neden,
    /fazladan bir virgül/,
  );
});
