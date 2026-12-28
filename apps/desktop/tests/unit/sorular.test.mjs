/** Soru bankası (0.9.4): yapı, dersler ve Assembly ile SQL cevaplarının yürütülerek doğrulanması. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { calistir, veritabani } from "../../../../tools/egitim/sql-betik.mjs";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { parseNumber, read, run } from "../../src/lessons/sim8086.ts";
import { TABLOLAR } from "../../src/lessons/tsql/veri.ts";
import * as asm from "../../src/sorular/asm.ts";
import * as c from "../../src/sorular/c.ts";
import * as cpp from "../../src/sorular/cpp.ts";
import * as donanim from "../../src/sorular/donanim.ts";
import * as elektronik from "../../src/sorular/elektronik.ts";
import * as git from "../../src/sorular/git.ts";
import * as js from "../../src/sorular/js.ts";
import * as py from "../../src/sorular/python.ts";
import * as sql from "../../src/sorular/sql.ts";
import { TAHMINLER_3 } from "../../src/sorular/sql-3.ts";
import { TAHMINLER_4 } from "../../src/sorular/sql-4.ts";
import { duzelt, karistir } from "../../src/sorular/tip.ts";
import * as web from "../../src/sorular/web.ts";
import { ileriYapilar } from "./konu-sirasi.mjs";

const BANKA = [cpp, asm, sql, js, web, git, py, c, elektronik, donanim];
/** Sonradan açılan web, Git, Python, C ve elektronik bankaları öteki dillerden kısadır. */
const YENI = new Set([web, git, py, c, elektronik, donanim]);
const degis = duzelt;
/** Harfle başlayan onaltılık (FEh) ekranda öndeki 0 olmadan yazılır. */
const sayi = (s) => parseNumber(/^[a-f][\da-f]*h$/i.test(s) ? `0${s}` : s);

test("her dilde en az otuzar soru var; alanlar dolu, kimlikler eşsiz, dersler gerçek", () => {
  const ders = new Set(CATALOG.map((l) => l.id));
  const kimlik = new Set();
  const kodlar = new Set();
  for (const b of BANKA) {
    const enAz = YENI.has(b) ? 12 : 30;
    assert.ok(b.HATALAR.length >= enAz && b.TAHMINLER.length >= enAz);
    for (const q of [...b.HATALAR, ...b.TAHMINLER]) {
      assert.ok(ders.has(q.ders), `${q.id}: ${q.ders}`);
      assert.ok(!kimlik.has(q.id), q.id);
      kimlik.add(q.id);
      const k = q.kod.join("\n");
      assert.ok(
        k.trim() && !kodlar.has(k),
        `${q.id}: kod boş ya da yinelenmiş`,
      );
      kodlar.add(k);
      assert.ok(q.aciklama.length > 20, q.id);
      assert.ok(
        q.kod.every((s) => s.length <= 84),
        `${q.id}: uzun satır`,
      );
    }
    for (const h of b.HATALAR) {
      assert.ok(h.kod[h.satir - 1]?.trim(), h.id);
      for (const l of [h.nedenler, h.duzeltmeler])
        assert.equal(new Set(l).size, 3, h.id);
      assert.ok(
        !h.duzeltmeler.some((d) => d.trim() === h.kod[h.satir - 1].trim()),
        h.id,
      );
    }
    for (const t of b.TAHMINLER)
      assert.equal(new Set(t.secenekler).size, 4, t.id);
    for (const z of ["Kolay", "Orta", "Zor"])
      for (const l of [b.HATALAR, b.TAHMINLER])
        assert.ok(
          l.filter((q) => q.zorluk === z).length >= (YENI.has(b) ? 3 : 4),
          z,
        );
  }
});

test("her konunun sorusu vardır; dersin altındaki bağlantı boş sayfa açmaz", () => {
  const dolu = new Set(
    BANKA.flatMap((b) => [...b.HATALAR, ...b.TAHMINLER]).map(
      (q) => CATALOG.find((l) => l.id === q.ders)?.module.code,
    ),
  );
  const bos = [...new Set(CATALOG.map((l) => l.module.code))].filter(
    (k) => !dolu.has(k),
  );
  assert.deepEqual(bos, []);
});

test("karıştırma belirlenimci, eksiksiz ve doğru yanıtı her yere dağıtır", () => {
  const yer = [0, 0, 0, 0];
  for (const b of BANKA)
    for (const t of b.TAHMINLER) {
      const k = karistir(t.secenekler, t.id);
      assert.deepEqual(k, karistir(t.secenekler, t.id));
      assert.deepEqual([...k].sort(), [...t.secenekler].sort());
      yer[k.indexOf(t.secenekler[0])]++;
    }
  assert.ok(Math.min(...yer) >= 10, yer.join());
});

test("Assembly: düzeltme istenen sonucu verir, hatalı satır ve öbür seçenekler vermez", () => {
  const dener = (kod, sonuc) => {
    const r = run(kod, {}, { stepLimit: 20_000, trace: false });
    if (r.error) return false;
    return sonuc.split(", ").every((x) => {
      const [k, v] = x.split(" = ");
      const p = /^Port (.+)$/.exec(k);
      return read(r.state, p ? `o:${p[1]}` : k) === sayi(v);
    });
  };
  for (const h of asm.HATALAR) {
    const [iyi, ...kotu] = h.duzeltmeler;
    assert.ok(
      dener(
        degis(h, `${/^\S+:\s/.test(iyi) ? "" : "        "}${iyi}`),
        h.sonuc,
      ),
      h.id,
    );
    assert.ok(
      !dener(h.kod, h.sonuc),
      `${h.id}: hatalı kod doğru sonuç veriyor`,
    );
    for (const k of kotu)
      assert.ok(!dener(degis(h, k), h.sonuc), `${h.id}: ${k}`);
    const e = run(h.kod, {}, { stepLimit: 20_000, trace: false }).error;
    if (h.tur === "derleme") assert.equal(e?.line, h.satir - 1, h.id);
    if (h.tur === "mantik") assert.equal(e ?? null, null, h.id);
  }
});

test("Assembly tahminleri eğitim modelinin sonucuyla aynı", () => {
  for (const t of asm.TAHMINLER) {
    const r = run(t.kod, {}, { trace: false });
    assert.equal(r.error ?? null, null, t.id);
    const yer = /durunca (\w+) kaç/.exec(t.soru)[1];
    assert.equal(read(r.state, yer), sayi(t.secenekler[0]), t.id);
    for (const s of t.secenekler.slice(1))
      assert.notEqual(sayi(s), sayi(t.secenekler[0]), t.id);
  }
});

const sor = (kod) => {
  const db = new DatabaseSync(":memory:");
  db.function("MONTH", (t) => (t === null ? null : Number(t.slice(5, 7))));
  for (const t of TABLOLAR) {
    db.exec(
      `CREATE TABLE ${t.ad} (${t.sutunlar.map((s) => `${s.ad} ${/int/.test(s.tur) ? "INTEGER" : /decimal/.test(s.tur) ? "REAL" : "TEXT"}`).join(", ")})`,
    );
    const e = db.prepare(
      `INSERT INTO ${t.ad} VALUES (${t.sutunlar.map(() => "?").join(",")})`,
    );
    for (const r of t.satirlar) e.run(...r);
  }
  const metin = kod
    .join("\n")
    .replaceAll("N'", "'")
    .replace(/SELECT TOP \((\d)\) ([\s\S]+?);/, "SELECT $2 LIMIT $1;")
    .replace(
      /OFFSET (\d+) ROWS FETCH NEXT (\d+) ROWS ONLY/,
      "LIMIT $2 OFFSET $1",
    );
  const parca = metin.split(/;\s*(?:\n|$)/).filter((s) => s.trim());
  try {
    for (const p of parca.slice(0, -1)) db.exec(p);
    const q = db.prepare(parca.at(-1));
    q.setReturnArrays(true);
    return q
      .all()
      .map((r) =>
        r
          .map((v) =>
            v === null
              ? "NULL"
              : typeof v === "number"
                ? Number(v.toFixed(2))
                : v,
          )
          .join(", "),
      )
      .join(" | ");
  } catch (e) {
    return `hata: ${e.message}`;
  } finally {
    db.close();
  }
};

test("SQL: düzeltme istenen sonucu verir, hatalı satır ve öbür seçenekler vermez", () => {
  for (const h of sql.HATALAR) {
    const [iyi, ...kotu] = h.duzeltmeler;
    assert.equal(sor(degis(h, iyi)), h.sonuc, h.id);
    for (const k of kotu) {
      const r = sor(degis(h, k));
      assert.ok(r !== h.sonuc || h.yalnizSqlServer, `${h.id}: ${k}`);
    }
    if (h.yalnizSqlServer) continue;
    const r = sor(h.kod);
    assert.notEqual(r, h.sonuc, `${h.id}: hatalı kod doğru sonuç veriyor`);
    if (h.tur === "mantik") assert.doesNotMatch(r, /^hata/, h.id);
    if (h.tur === "derleme") assert.match(r, /^hata/, h.id);
  }
});

test("SQL tahminleri yürütülen sonuçla aynı", () => {
  const betik = new Set([...TAHMINLER_3, ...TAHMINLER_4]);
  for (const t of sql.TAHMINLER)
    if (!betik.has(t)) assert.equal(sor(t.kod), t.secenekler[0], t.id);
});

test("T-SQL betik tahminleri betik yürütücüsünün sonucuyla aynı", () => {
  for (const t of TAHMINLER_3) {
    const c = calistir(veritabani(TABLOLAR), t.kod);
    const son = c.iletiler.length
      ? c.iletiler
      : c.sonuclar.at(-1).satirlar.map((r) => r.join(", "));
    assert.equal(c.durdu ?? null, null, t.id);
    assert.equal(son.join(" | "), t.secenekler[0], t.id);
  }
});

/** Yapı aynı derste ya da hemen sonraki derste anlatılır; soru onu bilmeyi gerektirmez. */
const KOMSU = {
  "javascript.hata.kosulda-atama": ["javascript.j03-if-else"], // = ile === farkı ancak koşulda görülür
  "cpp.hata.enum-ad": ["cpp.c12-sinif-nesne"], // enum class bu derste anlatılır; sınıf yok
  "asm8086.tahmin.ortak-bitler": ["asm8086.a12-mantik"], // AND'in kuralı kodda yazar
  "asm8086.tahmin.iki-kez-xor": ["asm8086.a12-mantik"], // XOR'un kuralı kodda yazar
  "asm8086.hata.ters-yon": ["asm8086.a15-movs-lods-stos"], // LODSB kodda açıklanır
  "asm8086.tahmin.geriye-oku": ["asm8086.a15-movs-lods-stos"], // LODSB kodda açıklanır
  "cpp.tahmin.cagri-sirasi": ["cpp.c07-parametre-donus"], // parametresi ve dönüşü yok
  "asm8086.hata.not-neg": ["asm8086.a12-mantik"], // NEG dersi NOT ile farkı anlatır
  "asm8086.tahmin.lea-hesap": ["asm8086.a11-dizi-erisimi"],
  "asm8086.tahmin.indisli-okuma": ["asm8086.a11-dizi-erisimi"], // [bx+3] biçimini bu ders anlatır
  "cpp.hata.zincir-kosul": ["cpp.c04-if-else"],
  "cpp.tahmin.kisa-devre": ["cpp.c04-if-else"],
  "cpp.hata.eksik-break": ["cpp.c05-break-continue"],
  "cpp.tahmin.dusen-case": ["cpp.c05-break-continue"],
};

test("sorular bağlı oldukları dersten ileride anlatılan bir yapı istemez", () => {
  for (const b of BANKA)
    for (const q of [...b.HATALAR, ...b.TAHMINLER])
      assert.deepEqual(
        ileriYapilar(q.ders.split(".")[0], q.kod, q.ders).filter(
          (x) => !KOMSU[q.id]?.includes(x),
        ),
        [],
        q.id,
      );
});

test("aynı konuyu aynı kodla soran iki soru yok, açıklamalar nedeni söyler", () => {
  const kelime = (l) =>
    new Set(l.join(" ").match(/[\p{L}_]{2,}|\d+|[<>=+\-*/%!&|]+/gu) ?? []);
  const benzer = (a, b) => {
    const n = [...a].filter((x) => b.has(x)).length;
    return n / (a.size + b.size - n || 1);
  };
  for (const liste of BANKA.flatMap((m) => [m.HATALAR, m.TAHMINLER])) {
    const k = liste.map((x) => kelime(x.kod));
    liste.forEach((x, i) => {
      assert.ok(x.aciklama.split(" ").length >= 9, `kısa açıklama: ${x.id}`);
      for (let j = 0; j < i; j++) {
        const y = liste[j];
        if (x.ders !== y.ders || x.satir !== y.satir) continue;
        const yanit = (s) => (s.duzeltmeler ?? s.secenekler)[0];
        assert.ok(
          benzer(k[i], k[j]) < 0.85 || yanit(x) !== yanit(y),
          `yinelenen soru: ${x.id} ~ ${y.id}`,
        );
      }
    });
  }
});

/**
 * SQL Server'a özgü sorular burada eşdeğer bir SQLite betiğiyle hesaplanır. İki oturumlu sorularda betik,
 * dersteki yalıtım ve kilit kurallarının izin verdiği sırayı uygular; SQL Server'ın kendisi sınanmaz.
 */
const STOK = "SELECT Stok FROM Urun WHERE UrunId = 1";
const IKI_STOK =
  "SELECT group_concat(Stok, ' ve ') FROM (SELECT Stok FROM Urun WHERE UrunId IN (1, 4) ORDER BY UrunId)";
const ESDEGER = {
  "output-eski-yeni": [
    "SELECT Stok FROM Urun WHERE UrunId = 4",
    "UPDATE Urun SET Stok = Stok - 5 WHERE UrunId = 4",
    "SELECT Stok FROM Urun WHERE UrunId = 4",
  ],
  // AUTOINCREMENT yok: tablo boşalınca numara TRUNCATE'te olduğu gibi baştan başlar.
  "truncate-kimlik": [
    "CREATE TABLE Kuyruk (No INTEGER PRIMARY KEY, Ad TEXT)",
    "INSERT INTO Kuyruk (Ad) VALUES ('Ayla'), ('Kaan'), ('Onur')",
    "DELETE FROM Kuyruk",
    "INSERT INTO Kuyruk (Ad) VALUES ('Sevgi')",
    "SELECT No FROM Kuyruk",
  ],
  "kirli-okuma": [
    "BEGIN",
    "UPDATE Urun SET Stok = 50 WHERE UrunId = 1",
    STOK,
    "ROLLBACK",
  ],
  "tekrarlanamayan-okuma": [
    STOK,
    "UPDATE Urun SET Stok = 35 WHERE UrunId = 1",
    STOK,
  ],
  // İkinci okuma, işlemin başındaki sürümden yapılır.
  "snapshot-okuma": [
    "CREATE TABLE Surum AS SELECT * FROM Urun",
    "SELECT Stok FROM Surum WHERE UrunId = 1",
    "UPDATE Urun SET Stok = 35 WHERE UrunId = 1",
    "SELECT Stok FROM Surum WHERE UrunId = 1",
  ],
  "kurbandan-sonra": [
    "BEGIN",
    "UPDATE Urun SET Stok = Stok - 5 WHERE UrunId = 4",
    "ROLLBACK",
    "UPDATE Urun SET Stok = Stok - 1 WHERE UrunId IN (1, 4)",
    IKI_STOK,
  ],
  "ayni-sirayla": [
    "UPDATE Urun SET Stok = Stok - 1 WHERE UrunId IN (1, 4)",
    "UPDATE Urun SET Stok = Stok - 1 WHERE UrunId IN (1, 4)",
    IKI_STOK,
  ],
  "gunluge-yazilan": [
    "CREATE TABLE FiyatGunlugu (UrunId, Eski, Yeni)",
    "CREATE TRIGGER g AFTER UPDATE ON Urun WHEN old.Fiyat <> new.Fiyat BEGIN INSERT INTO FiyatGunlugu VALUES (new.UrunId, old.Fiyat, new.Fiyat); END",
    "UPDATE Urun SET Fiyat = 64.90 WHERE KategoriId = 3",
    "SELECT COUNT(*) FROM FiyatGunlugu",
  ],
  "tetikleyici-geri-alir": [
    "CREATE TRIGGER s AFTER UPDATE ON Urun WHEN new.Stok < 0 BEGIN SELECT RAISE(ABORT, 'Stok eksi olamaz'); END",
    "!UPDATE Urun SET Stok = Stok - 20 WHERE KategoriId = 1",
    STOK,
  ],
  "key-lookup-sayisi": ["SELECT COUNT(*) FROM Siparis WHERE MusteriId = 1"],
  "taranan-satir": [
    "SELECT COUNT(*) || ' okunur, ' || SUM(Fiyat * 1.2 > 60) || ' döner' FROM Urun",
  ],
};

test("yalnız SQL Server'da çalışan tahminler eşdeğer betiğin sonucuyla aynı", () => {
  assert.deepEqual(
    TAHMINLER_4.map((t) => t.id.split(".").at(-1)),
    Object.keys(ESDEGER),
  );
  for (const t of TAHMINLER_4) {
    const ad = t.id.split(".").at(-1);
    const db = veritabani(TABLOLAR);
    const son = [];
    for (const k of ESDEGER[ad]) {
      if (k.startsWith("!")) {
        assert.throws(() => db.exec(k.slice(1)), /Stok eksi olamaz/, ad);
      } else if (k.startsWith("SELECT")) {
        son.push(Object.values(db.prepare(k).get()).join(", "));
      } else db.exec(k);
    }
    const ayrac = ad === "output-eski-yeni" ? ", " : " | ";
    assert.equal(son.join(ayrac), t.secenekler[0], ad);
  }
});
