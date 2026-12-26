// 0.9.4 SQL konuları. Sorgular SQLite'ta çalıştırılır; SQL Server'a özgü yazımlar elle yazılmış SQLite
// karşılıklarıyla denenir. Yalıtım, THROW, XACT_STATE, geçici nesne ve plan konuları SQLite'ta yoktur;
// orada anlatımın kendi içindeki tutarlılığı sınanır. Bu dosya SQL Server üzerinde doğrulama değildir.
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import {
  DEGIS,
  LEHCE,
  SQL_EK3,
  TUR_SINIR,
} from "../../src/lessons/etkilesim/sql-ek3.ts";
import { DUZEY, SQL_EK4 } from "../../src/lessons/etkilesim/sql-ek4.ts";
import * as VERI from "../../src/lessons/tsql/veri.ts";
import { durumlar } from "./etkilesim-durum.mjs";

const TUM = { ...SQL_EK3, ...SQL_EK4 };
const son = (k, p) => k.hesapla(p).adimlar.at(-1).durum;
const duzgun = (l) =>
  l
    .map((r) =>
      JSON.stringify(
        r.map((v) => (typeof v === "number" ? Number(v.toFixed(6)) + 0 : v)),
      ),
    )
    .toSorted();
const dogal = (kod) =>
  kod
    .filter((s) => s !== "GO")
    .join("\n")
    .replaceAll("N'", "'")
    .replaceAll("dbo.", "");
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
/** Komutları tek tek çalıştırır; başarısız olanlar ötekileri durdurmaz. */
const tekTek = (db, komutlar) =>
  komutlar.map((k) => {
    try {
      db.exec(k);
      return true;
    } catch {
      return false;
    }
  });

test("okuma sorguları ve tahminleri bağımsız motorla aynıdır", () => {
  const db = ac(
    VERI.Urun,
    VERI.Ogrenci,
    VERI.Musteri,
    VERI.Siparis,
    VERI.SiparisDetay,
  );
  for (const id of ["hucre", "nulltest", "hesap", "sayifonk", "cokbirles"])
    for (const p of durumlar(SQL_EK3[id])) {
      const k = SQL_EK3[id];
      const ad = `${id} ${JSON.stringify(p)}`;
      let s = dogal(k.hesapla(p).kod);
      // SQLite sürümünde CEILING ve FLOOR bulunmayabilir; ikisi de tam sayıya çevirmeyle hesaplanır.
      s = s.replace(
        /(CEILING|FLOOR)\((.+)\) AS/,
        (_, f, x) =>
          `CAST(${x} AS INTEGER) ${f === "FLOOR" ? "-" : "+"} (${x} ${f === "FLOOR" ? "<" : ">"} CAST(${x} AS INTEGER)) AS`,
      );
      const g = sor(db, s);
      assert.deepEqual(duzgun(son(k, p).sonuc), duzgun(g), ad);
      const cevap = k.tahmin(p).cevap;
      const beklenen = {
        hucre: () => g[0][0] ?? "NULL",
        hesap: () => Number(g[0][1].toFixed(4)),
        sayifonk: () => {
          const v = Number(g[0][0]);
          return (
            (Math.sign(v) * Math.round(Math.abs(v) * 100 + 1e-7)) / 100 + 0
          );
        },
      }[id];
      assert.equal(cevap, String(beklenen ? beklenen() : g.length), ad);
    }
  db.close();
});

test("veriyi ve yapıyı değiştiren konular tablonun gerçek son hâlini anlatır", () => {
  const dene = (id, kur, kos, tablo, tahmin) => {
    const k = TUM[id];
    for (const p of durumlar(k, 400)) {
      const db = new DatabaseSync(":memory:");
      db.exec(kur(p));
      const r = kos(db, k.hesapla(p).kod, p);
      const ad = `${id} ${JSON.stringify(p)}`;
      if (tablo(p))
        assert.deepEqual(
          duzgun(son(k, p).sonuc),
          duzgun(sor(db, `SELECT * FROM ${tablo(p)}`)),
          ad,
        );
      assert.equal(k.tahmin(p).cevap, String(tahmin(r, db, p)), `${ad} tahmin`);
      db.close();
    }
  };
  const say = (db, t) => sor(db, `SELECT COUNT(*) FROM ${t}`)[0][0];
  dene(
    "veritabani",
    () =>
      "CREATE TABLE Urun (UrunId INTEGER PRIMARY KEY, Ad TEXT, Fiyat REAL) STRICT; INSERT INTO Urun VALUES (1,'Ayran',12.5),(2,'Süt',34.25),(3,'Pirinç',64.9)",
    (db, kod) => tekTek(db, [dogal(kod)]),
    () => "Urun",
    (_, db) => say(db, "Urun"),
  );
  dene(
    "cikan",
    () =>
      "CREATE TABLE Urun (UrunId INTEGER PRIMARY KEY AUTOINCREMENT, Ad TEXT, Stok INTEGER); INSERT INTO Urun (Ad, Stok) VALUES ('Ayran',40),('Süt',0),('Pirinç',25),('Makarna',0)",
    (db, _, p) => {
      if (p.y === "TRUNCATE") {
        // SQLite'ta TRUNCATE yoktur: satırlar ve sayaç birlikte sıfırlanır.
        db.exec("DELETE FROM Urun; DELETE FROM sqlite_sequence");
        return 0;
      }
      return sor(
        db,
        p.y === "DELETE"
          ? `DELETE FROM Urun WHERE Stok <= ${p.s} RETURNING *`
          : `UPDATE Urun SET Stok = Stok + 10 WHERE Stok <= ${p.s} RETURNING *`,
      ).length;
    },
    () => "Urun",
    (n, db, p) => {
      db.exec("INSERT INTO Urun (Ad) VALUES ('yeni')");
      assert.equal(
        sor(db, "SELECT MAX(UrunId) FROM Urun")[0][0],
        son(SQL_EK3.cikan, p).kayit.sirada,
      );
      return n;
    },
  );
  dene(
    "tablokur",
    () => "SELECT 1",
    (db, kod) => {
      const i = kod.findIndex((s) => s.startsWith("INSERT"));
      db.exec(dogal(kod.slice(0, i)));
      return tekTek(
        db,
        kod.slice(i).map((s) => dogal([s])),
      ).filter(Boolean).length;
    },
    () => "Kitap",
    (n) => n,
  );
  dene(
    "tablodegis",
    (p) =>
      `CREATE TABLE Uye (UyeId INTEGER PRIMARY KEY, AdSoyad TEXT, Eposta TEXT);${p.d ? "INSERT INTO Uye VALUES (1,'Burak Ak','burak@ornek.test'),(2,'Selma Ok',NULL)" : ""}`,
    (db, kod) => tekTek(db, [dogal(kod.slice(0, 1))])[0],
    (p) => (p.k === "drop" ? null : "Uye"),
    (r, db, p) => {
      if (p.k === "drop")
        assert.throws(() => sor(db, "SELECT * FROM Uye"), /no such table/);
      return r ? "evet" : "hayır";
    },
  );
  dene(
    "iliski",
    () => "SELECT 1",
    (db, kod) =>
      tekTek(
        db,
        kod.map((s) => dogal([s])),
      ),
    () => null,
    (r, db, p) => {
      assert.deepEqual(r.slice(0, 2), [true, true]);
      const t = { "1-1": "Kart", "1-N": "Ogrenci", "N-N": "Kayit" }[p.t];
      assert.equal(say(db, t), son(SQL_EK3.iliski, p).sonuc.length);
      return r[2] ? "evet" : "hayır";
    },
  );
  assert.equal(Object.keys(DEGIS).length, 5);
});

test("görünüm, yordam, fonksiyon ve tetikleyici aynı satırları üretir", () => {
  for (const p of durumlar(SQL_EK4.gorunum, 300)) {
    const db = ac(VERI.Urun);
    const { kod } = SQL_EK4.gorunum.hesapla(p);
    db.exec(dogal(kod.slice(0, 4)));
    const g = sor(db, dogal(kod.slice(4)));
    assert.deepEqual(duzgun(son(SQL_EK4.gorunum, p).sonuc), duzgun(g));
    assert.equal(SQL_EK4.gorunum.tahmin(p).cevap, String(g.length));
    db.close();
  }
  const db = ac(VERI.Urun);
  db.function("Kdvli", (f, o) => {
    // Kuruş ve yüzde tam sayı olarak hesaplanır.
    const x = BigInt(Math.round(f * 100)) * BigInt(100 + o);
    return Number((x + 50n) / 100n) / 100;
  });
  for (const p of durumlar(SQL_EK4.yordam)) {
    const { kod } = SQL_EK4.yordam.hesapla(p);
    const g = sor(
      db,
      dogal(kod.slice(4, 7))
        .replaceAll("@enCok", p.e)
        .replaceAll("@kategori", p.k === 0 ? "NULL" : p.k),
    );
    assert.deepEqual(duzgun(son(SQL_EK4.yordam, p).sonuc), duzgun(g));
    assert.equal(SQL_EK4.yordam.tahmin(p).cevap, String(g.length));
  }
  for (const p of durumlar(SQL_EK4.sqlfonksiyon)) {
    const k = SQL_EK4.sqlfonksiyon;
    const g = sor(db, dogal(k.hesapla(p).kod.slice(7)));
    assert.deepEqual(
      duzgun(son(k, p).sonuc),
      duzgun(g),
      `kdv ${JSON.stringify(p)}`,
    );
    assert.equal(k.tahmin(p).cevap, String(g.length));
  }
  db.close();
  for (const p of durumlar(SQL_EK4.tetik)) {
    const k = SQL_EK4.tetik;
    const s = son(k, p);
    assert.equal(k.tahmin(p).cevap, String(s.kayit.satir));
    if (p.y === "tek") {
      // SQL Server tetikleyiciyi komut başına bir kez çalıştırır: en çok bir kayıt.
      assert.equal(s.kayit.satir, p.a === 0 ? 0 : 1);
      continue;
    }
    const d = ac(VERI.Urun);
    d.exec(
      "CREATE TABLE G (UrunId, Eski, Yeni); CREATE TRIGGER t AFTER UPDATE ON Urun WHEN old.Fiyat <> new.Fiyat BEGIN INSERT INTO G VALUES (new.UrunId, old.Fiyat, new.Fiyat); END;",
    );
    d.exec(dogal(k.hesapla(p).kod.slice(-1)));
    assert.deepEqual(duzgun(s.sonuc), duzgun(sor(d, "SELECT * FROM G")));
    d.close();
  }
});

test("tür sınırları tam sayı aritmetiğiyle uyuşur", () => {
  for (const p of durumlar(SQL_EK3.turler)) {
    const [t, k = ""] = p.v.replace("-", "").split(".");
    const isaret = p.v.startsWith("-") ? -1n : 1n;
    const h = TUR_SINIR[p.t].h;
    // Binde birlik tam sayı.
    const bin = BigInt(t) * 1000n + BigInt(k.padEnd(3, "0"));
    const y = h ? (bin + 5n) / 10n : bin / 1000n;
    const [en, ust] = {
      tinyint: [0n, 255n],
      smallint: [-32768n, 32767n],
      int: [-(2n ** 31n), 2n ** 31n - 1n],
      "decimal(5,2)": [-99999n, 99999n],
    }[p.t];
    const v = isaret * y;
    const beklenen =
      v < en || v > ust ? "hata" : String(Number(v) / (h ? 100 : 1));
    assert.equal(SQL_EK3.turler.tahmin(p).cevap, beklenen, JSON.stringify(p));
  }
});

/** Küçük T-SQL parçasını JavaScript'e çevirip çalıştırır: DECLARE, SET, IF, WHILE, PRINT, BREAK. */
function kucuk(kod) {
  const js = kod
    .map((s) => s.replace(/;\s*$/, ""))
    .map((s) =>
      s.startsWith("DECLARE")
        ? `let ${s.slice(8).replace(/ int/g, "")};`
        : s
            .replace(/^(\s*)WHILE (.+)$/, "$1while ($2)")
            .replace(/^(\s*)IF (.+?) BREAK$/, "$1if ($2) break;")
            .replace(
              /^(\s*)IF (.+)$/,
              (_, b, k) => `${b}if (${k.replace("=", "===")})`,
            )
            .replace(/^(\s*)SET (.+)$/, "$1$2;")
            .replace(/^BEGIN$/, "{")
            .replace(/^END$/, "}")
            .replace(/^(\s*)PRINT (.+)$/, "$1yaz($2);")
            .replace(/^SELECT (@\w+) AS \w+$/, "yaz($1);"),
    )
    .join("\n")
    .replaceAll("@", "_")
    .replaceAll("N'", "'")
    .replace(/CONCAT\((.+?), (_\w+)\)/, "$1 + $2");
  const l = [];
  new Function("yaz", js)((x) => l.push(String(x)));
  return l;
}
test("IF ve WHILE anlatımı kodun yaptığını söyler", () => {
  for (const p of durumlar(SQL_EK4.sqldegisken)) {
    const c = kucuk(SQL_EK4.sqldegisken.hesapla(p).kod);
    assert.equal(son(SQL_EK4.sqldegisken, p).cikti, c.join("\n"));
    assert.equal(SQL_EK4.sqldegisken.tahmin(p).cevap, String(c.length));
  }
  for (const p of durumlar(SQL_EK4.whilek)) {
    const [c] = kucuk(SQL_EK4.whilek.hesapla(p).kod);
    assert.equal(SQL_EK4.whilek.tahmin(p).cevap, c, JSON.stringify(p));
    assert.equal(String(son(SQL_EK4.whilek, p).sonuc[0][0]), c);
  }
});

test("SQL Server'a özgü konularda tahmin ile anlatım belgedeki kurallarla uyuşur", () => {
  // Microsoft Learn'deki davranış tabloları: düzey → [B onayladıysa okunan, B geri aldıysa okunan].
  const OKUNAN = {
    "READ UNCOMMITTED": [50, 50],
    "READ COMMITTED": [50, 100],
    "REPEATABLE READ": [100, 100],
    SERIALIZABLE: [100, 100],
    SNAPSHOT: [100, 100],
  };
  assert.deepEqual(Object.keys(DUZEY), Object.keys(OKUNAN));
  for (const p of durumlar(SQL_EK4.yalitim)) {
    const v = OKUNAN[p.d][p.b === "commit" ? 0 : 1];
    assert.equal(SQL_EK4.yalitim.tahmin(p).cevap, String(v));
    const { kayit } = son(SQL_EK4.yalitim, p);
    assert.equal(kayit.deger, v);
    assert.equal(kayit.sonStok, p.b === "commit" ? 50 : 100);
    // Okuyan ile yazan aynı anda beklemez; SNAPSHOT ve READ UNCOMMITTED kimseyi bekletmez.
    assert.ok(kayit.beklemeA + kayit.beklemeB < 2);
    if (/SNAPSHOT|UNCOMMITTED/.test(p.d))
      assert.equal(kayit.beklemeA + kayit.beklemeB, 0);
  }
  const GECICI = {
    "#": { ayni: "3", go: "3", baska: "hata", geri: "0" },
    "@": { ayni: "3", go: "hata", baska: "hata", geri: "3" },
  };
  for (const p of durumlar(SQL_EK4.gecici)) {
    assert.equal(SQL_EK4.gecici.tahmin(p).cevap, GECICI[p.t][p.d]);
    assert.equal(
      String(son(SQL_EK4.gecici, p).kayit.satir ?? "hata"),
      GECICI[p.t][p.d],
    );
  }
  for (const p of durumlar(SQL_EK4.throwk)) {
    const { cikti } = son(SQL_EK4.throwk, p);
    const hata = p.i > p.s;
    assert.equal(/yapıldı/.test(cikti), !hata);
    assert.equal(/50001/.test(cikti), hata && p.y);
    assert.equal(
      SQL_EK4.throwk.tahmin(p).cevap,
      /sürdü/.test(cikti) ? "evet" : "hayır",
    );
  }
  for (const p of durumlar(SQL_EK4.xact)) {
    const { kayit } = son(SQL_EK4.xact, p);
    const durum = p.h === "yok" ? null : p.x || p.h === "donusum" ? -1 : 1;
    assert.equal(kayit.durum, durum);
    assert.equal(
      SQL_EK4.xact.tahmin(p).cevap,
      String(durum === null ? 2 : durum === 1 && p.k ? 1 : 0),
    );
    assert.equal(String(kayit.satir), SQL_EK4.xact.tahmin(p).cevap);
  }
  for (const p of durumlar(SQL_EK4.plan)) {
    const { okunan, arama } = son(SQL_EK4.plan, p).kayit;
    assert.ok(okunan >= p.m && okunan <= 1000);
    assert.equal(SQL_EK4.plan.tahmin(p).cevap, String(okunan));
    if (p.d !== "dar") assert.equal(arama, 0);
  }
  for (const [ad, l] of Object.entries(LEHCE)) {
    assert.notDeepEqual(l.ts, l.my, ad);
    assert.doesNotMatch(l.ts.join(" "), /LIMIT|NOW\(|IFNULL|`|AUTO_INCREMENT/);
    assert.doesNotMatch(l.my.join(" "), /TOP|GETDATE|ISNULL|\[|IDENTITY/);
  }
});

test("0.9.4 SQL konularında her adım var olan bir kod satırını gösterir", () => {
  for (const [id, k] of Object.entries(TUM))
    for (const p of durumlar(k, 400)) {
      const { kod, adimlar } = k.hesapla(p);
      assert.ok(adimlar.length > 2 && adimlar.length < 40, id);
      for (const a of adimlar) {
        assert.ok(
          a.satir.every((s) => kod[s] !== undefined && kod[s].trim() !== ""),
          `${id} ${JSON.stringify(p)} ${a.satir}`,
        );
        assert.equal(a.metin.split("**").length % 2, 1, a.metin);
      }
    }
});
