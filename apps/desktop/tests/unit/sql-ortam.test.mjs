import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { geriBildirim } from "../../src/sqlortam/geriBildirim.ts";
import { hataAcikla, yeriBul } from "../../src/sqlortam/hataAciklama.ts";
import {
  BOS,
  cozumAcildi,
  denemeIsle,
  GECMIS_EN_COK,
  gecmiseEkle,
  oku,
  taslakYaz,
  vtOku,
  vtYaz,
  vtYeri,
  yaz,
} from "../../src/sqlortam/kayit.ts";
import { enYakin, maskele } from "../../src/sqlortam/metin.ts";
import { FARKLAR, tsqlFarklari } from "../../src/sqlortam/tsqlFarki.ts";
import { ORTAM_VT } from "../../src/sqlortam/vt/index.ts";

const vt = new DatabaseSync(":memory:", {
  enableDoubleQuotedStringLiterals: false,
});
vt.exec(ORTAM_VT[0].kurulum);
const T = [
  { ad: "Ogrenci", sutunlar: [{ ad: "OgrenciId" }, { ad: "Soyad" }] },
  { ad: "Bolum", sutunlar: [{ ad: "Ad" }] },
];
const hata = (sql) => {
  try {
    vt.prepare(sql).all();
  } catch (e) {
    return { kod: "sql", ileti: e.message, satir: 1, sutun: null };
  }
  throw Error(`hata beklenirdi: ${sql}`);
};

test("SQLite'ın gerçek hata iletileri Türkçe açıklanır", () => {
  for (const [sql, desen] of [
    ["SELECT * FROM Ogrencii", /Ogrencii adında tablo yok/],
    ["SELECT Soyadi FROM Ogrenci", /Soyadi adında sütun yok/],
    ['SELECT "Ankara" FROM Ogrenci', /Ankara adında sütun yok/],
    ["SELECT Ad FROM Ogrenci JOIN Bolum USING (BolumId)", /birden çok tabloda/],
    ["SELECT Ad, FROM Ogrenci", /yazım hatası/],
    ["SELECT (1", /yarım kalmış/],
    ["SELECT 'x", /Tanınmayan karakter/],
    ["SELECT yokki(1)", /fonksiyonu yok/],
    ["SELECT upper()", /yanlış sayıda değer/],
    ["SELECT Ad FROM Ogrenci WHERE count(*) > 1", /Özet fonksiyonu yanlış/],
    ["SELECT Ad FROM Ogrenci WHERE rank() OVER () = 1", /Pencere fonksiyonu/],
    ["INSERT INTO Bolum VALUES (1, 'x')", /zaten var/],
    ["INSERT INTO Bolum VALUES (9, NULL)", /boş bırakılamaz/],
    ["UPDATE Kayit SET Puan = 101", /kuralına uymuyor/],
    ["UPDATE Ogrenci SET BolumId = 99", /Bağlı satır yok/],
    ["INSERT INTO Bolum VALUES (9)", /Değer sayısı/],
    ["INSERT INTO Bolum (BolumId, Ad) VALUES (9)", /Değer sayısı/],
    ["CREATE TABLE Bolum (a)", /zaten var/],
    ["SELECT 1 UNION SELECT 1, 2", /Sütun sayıları farklı/],
    ["SELECT 1 WHERE 1 = (SELECT 1, 2)", /tek sütun/],
    ["COMMIT", /Açık işlem yok/],
    ["SELECT Ad FROM Ogrenci HAVING Ad = 'a'", /HAVING/],
    ["INSERT INTO Bolum VALUES ('x', 'y')", /türü uygun değil/],
  ]) {
    const a = hataAcikla(hata(sql), T);
    assert.match(a.baslik, desen, `${sql} → ${hata(sql).ileti}`);
    assert.ok(a.neden && a.oneri);
  }
  assert.match(hataAcikla(hata("SELECT 1 FROM Ogrencii"), T).oneri, /Ogrenci /);
});

test("bildirilmeyen hata yeri adından bulunur", () => {
  const h = { kod: "sql", ileti: "no such table: Yok", satir: 1, sutun: null };
  const f = (s, ek) => {
    const x = yeriBul({ ...h, ...ek }, s);
    return [x.satir, x.sutun];
  };
  assert.deepEqual(f("SELECT 'Yok' -- Yok\nFROM  Yok"), [2, 7]);
  assert.deepEqual(f("SELECT Yoksul FROM b"), [1, null]);
  assert.deepEqual(f("Yok;\nSELECT * FROM Yok", { satir: 2 }), [2, 15]);
  assert.deepEqual(f("Yok", { sutun: 9 }), [1, 9]);
});

test("T-SQL yazımı hatanın asıl nedeni olarak gösterilir", () => {
  const f = (sql) => hataAcikla(hata(sql), T, sql).baslik;
  assert.match(f("SELECT TOP (3) Ad FROM Ogrenci"), /TOP SQLite'ta yok/);
  assert.match(f("SELECT ISNULL(Ad, 'x') FROM Ogrenci"), /ISNULL/);
  assert.match(f("DECLARE @x INT = 1"), /DECLARE/);
  assert.match(f("SELECT GETDATE()"), /GETDATE/);
  assert.match(f("SELECT N'Çağrı'"), /N'metin'/);
});

test("farklar yorum ve metin içinde aranmaz, satırı doğru verir", () => {
  assert.deepEqual(
    tsqlFarklari("-- TOP GO\nSELECT 'SELECT TOP 1', x ISNULL"),
    [],
  );
  const l = tsqlFarklari("SELECT 1;\nGO\nSELECT TOP 5 Ad FROM t");
  assert.deepEqual(
    l.map((x) => [x.ad, x.satir]),
    [
      ["GO", 2],
      ["TOP", 3],
    ],
  );
  assert.deepEqual(tsqlFarklari("SELECT a LEFT JOIN b; BEGIN TRANSACTION"), []);
  assert.equal(
    tsqlFarklari("SELECT Ad + ' ' + Soyad FROM t")[0]?.calisir,
    true,
  );
  // Hiçbir örnek çözüm T-SQL'e özgü, çalışmayan bir yazım içermez.
  for (const g of ORTAM_VT.flatMap((v) => v.gorevler))
    assert.deepEqual(
      tsqlFarklari(g.cevap).filter((x) => !x.calisir),
      [],
      g.id,
    );
  assert.equal(new Set(FARKLAR.map((x) => x.ad)).size, FARKLAR.length);
});

test("maskeleme uzunluğu ve satırları korur", () => {
  const s = "SELECT 'a''b\nc' -- x\n/* y\n */ [d e]";
  const m = maskele(s);
  assert.equal(m.length, s.length);
  assert.equal(m.split("\n").length, s.split("\n").length);
  assert.ok(!/[abcxyde]/.test(m.replace("SELECT", "")));
});

test("yakın ad önerisi alakasız ad vermez", () => {
  assert.equal(enYakin("ogrenc", ["Bolum", "Ogrenci"]), "Ogrenci");
  assert.equal(enYakin("Fatura", ["Bolum", "Ogrenci"]), null);
});

test("kayıt: ilk doğru, çözüme bakma, geçmiş sınırı ve bozuk belge", () => {
  let k = denemeIsle(BOS, "a", true, 5);
  assert.deepEqual(k.gorev.a, {
    deneme: 1,
    cozuldu: 5,
    ilk: true,
    cozumGoruldu: false,
  });
  assert.equal(cozumAcildi(k, "a"), k);
  k = denemeIsle(denemeIsle(k, "b", false, 6), "b", true, 7);
  assert.deepEqual([k.gorev.b.ilk, k.gorev.b.cozuldu], [false, 7]);
  k = denemeIsle(cozumAcildi(k, "c"), "c", true, 8);
  assert.equal(k.gorev.c.ilk, false);
  // Sonraki yanlış deneme, kazanılmış sonucu silmez.
  assert.equal(denemeIsle(k, "a", false, 9).gorev.a.cozuldu, 5);
  for (let i = 0; i < GECMIS_EN_COK + 5; i++)
    k = gecmiseEkle(k, {
      vt: "v",
      sql: `SELECT ${i % 60}`,
      zaman: i,
      tamam: true,
    });
  assert.equal(k.gecmis.length, GECMIS_EN_COK);
  k = taslakYaz(k, "a", "x");
  const m = new Map();
  const d = {
    getItem: (x) => m.get(x) ?? null,
    setItem: (x, y) => m.set(x, y),
  };
  assert.ok(yaz("p", k, d));
  assert.deepEqual(oku("p", d), k);
  m.set(
    "sql-kayit-p",
    '{"gorev":{"a":null,"b":{"deneme":"1"}},"gecmis":[null,{}],"sakli":5,"taslak":{"x":3}}',
  );
  assert.deepEqual(oku("p", d), BOS);
  m.set("sql-kayit-p", "{bozuk");
  assert.deepEqual(oku("p", d), BOS);
});

test("doğru sonuçta hedeflenen yapı kullanılmadıysa öneri verilir", () => {
  const g = ORTAM_VT[0].gorevler.find((x) => x.id === "uni-bolum-adi");
  const d = {
    dogru: true,
    neden: null,
    hata: null,
    beklenen: null,
    gelen: null,
    adlarFarkli: false,
  };
  const f = (sql) => geriBildirim(g, d, sql).oneri;
  assert.match(f("SELECT 1 -- LEFT JOIN"), /LEFT JOIN kullanımını öğreniyoruz/);
  assert.equal(f("select 1 from a left outer join b"), undefined);
});

test("öğrencinin veritabanı profil dosyasının kabul ettiği JSON olarak saklanır", () => {
  const m = new Map();
  const depo = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
  };
  const sql = `CREATE TABLE "Yazar" (Ad TEXT);\nINSERT INTO "Yazar" VALUES ('Çağrı''nın "kitabı"');`;
  assert.equal(vtOku(vtYeri("p"), depo), "");
  assert.ok(vtYaz(vtYeri("p"), sql, depo));
  assert.doesNotThrow(() => JSON.parse(m.get(vtYeri("p"))));
  assert.equal(vtOku(vtYeri("p"), depo), sql);
  m.set(vtYeri("p"), "{bozuk");
  assert.equal(vtOku(vtYeri("p"), depo), "");
});
