/** Derslere eklenen çalışan örnekler (0.9.4): ders bağı, biçim, Assembly ve SQL sonuçlarının yürütülmesi. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { calistir, veritabani } from "../../../../tools/egitim/sql-betik.mjs";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { EK as ASM } from "../../src/lessons/ekAnlatim/asm.ts";
import { EK_2 as ASM_2 } from "../../src/lessons/ekAnlatim/asm-2.ts";
import { EK_3 as ASM_3 } from "../../src/lessons/ekAnlatim/asm-3.ts";
import { EK as CPP } from "../../src/lessons/ekAnlatim/cpp.ts";
import { EK_2 as CPP_2 } from "../../src/lessons/ekAnlatim/cpp-2.ts";
import { EK_3 as CPP_3 } from "../../src/lessons/ekAnlatim/cpp-3.ts";
import { EK as SQL } from "../../src/lessons/ekAnlatim/sql.ts";
import { EK_2 as SQL_2 } from "../../src/lessons/ekAnlatim/sql-2.ts";
import { EK_3 as SQL_3 } from "../../src/lessons/ekAnlatim/sql-3.ts";
import { EK_4 as SQL_4 } from "../../src/lessons/ekAnlatim/sql-4.ts";
import { TABLOLAR } from "../../src/lessons/tsql/veri.ts";
import { denetle } from "../../src/uygulamalar/denetle.ts";
import { ileriYapilar } from "./konu-sirasi.mjs";

test("her ek gerçek bir dersin ayrıntılarında görünür; başlıklar yinelenmez", async () => {
  for (const [dil, ek] of [
    ["cpp", CPP],
    ["asm8086", ASM],
    ["tsql", SQL],
  ])
    for (const [id, l] of Object.entries(ek)) {
      const m = CATALOG.find((x) => x.id === id);
      assert.equal(m?.course.id, dil, id);
      const ders = await m.load();
      const basliklar = [...ders.intro, ...ders.details].map((s) => s.heading);
      assert.equal(new Set(basliklar).size, basliklar.length, id);
      for (const s of l) {
        assert.ok(ders.details.includes(s), `${id}: ${s.heading}`);
        assert.ok(s.code || s.table, `${id}: ${s.heading}`);
        for (const x of s.code ?? [])
          assert.ok(x.length <= 84, `${id}: uzun satır: ${x}`);
        for (const r of s.table?.rows ?? [])
          assert.equal(r.length, s.table.head.length, `${id}: tablo`);
      }
    }
});

test("Assembly örnekleri eğitim modelinde yazılan sonucu verir", () => {
  for (const [id, l] of Object.entries(ASM))
    for (const s of l) {
      assert.ok(s.denetim?.length, `${id}: denetim yok`);
      const r = denetle(s.code.join("\n"), s.denetim);
      assert.equal(r.hata, undefined, `${id}: ${r.hata?.ileti}`);
      for (const x of r.sonuclar)
        assert.ok(x.gecti, `${id}: ${x.beklenen} / ${x.gelen}`);
    }
});

test("SQL örnekleri yazılan sonuç tablosunu verir (SQLite)", () => {
  const db = new DatabaseSync(":memory:");
  db.function("YEAR", (t) => (t === null ? null : Number(t.slice(0, 4))));
  for (const t of TABLOLAR) {
    db.exec(
      `CREATE TABLE ${t.ad} (${t.sutunlar.map((s) => `${s.ad} ${/int/.test(s.tur) ? "INTEGER" : /decimal/.test(s.tur) ? "REAL" : "TEXT"}`).join(", ")})`,
    );
    const e = db.prepare(
      `INSERT INTO ${t.ad} VALUES (${t.sutunlar.map(() => "?").join(",")})`,
    );
    for (const r of t.satirlar) e.run(...r);
  }
  for (const [id, l] of Object.entries(SQL).filter(([k]) => !(k in SQL_4)))
    for (const s of l) {
      // Veri değiştiren örnek ötekileri etkilemesin diye işlem geri alınır.
      const parca = s.code
        .join("\n")
        .replace(/^GO$/gm, "") // yığın ayırıcı; SQLite'ta karşılığı yoktur
        .replaceAll("N'", "'")
        .split(/;\s*(?:\n|$)/);
      const dolu = parca.filter((x) => x.trim());
      const kendi = dolu[0].trim() === "BEGIN TRANSACTION";
      if (!kendi) db.exec("BEGIN");
      for (const x of dolu.slice(0, -1)) db.exec(x);
      const q = db.prepare(dolu.at(-1));
      const r = q.all();
      assert.deepEqual(
        q.columns().map((c) => c.name),
        s.table.head,
        id,
      );
      assert.deepEqual(
        r.map((x) => Object.values(x).map((v) => String(v ?? "NULL"))),
        s.table.rows,
        `${id}: ${s.heading}`,
      );
      if (!kendi) db.exec("ROLLBACK");
    }
});

/** OUTPUT ve tetikleyici burada yürütülemez; aynı değerleri veren sorguyla denetlenir. */
const ESDEGER = {
  "tsql.t09-output-ve-truncate":
    "SELECT Ad, Fiyat AS Eski, ROUND(Fiyat * 1.10, 2) AS Yeni FROM Urun WHERE KategoriId = 2;",
  "tsql.t12-tetikleyici":
    "SELECT UrunId, Fiyat AS Eski, Fiyat + 5 AS Yeni FROM Urun WHERE KategoriId = 2;",
};

test("T-SQL'e özgü örneklerin sonucu ve iletileri doğrudur", () => {
  const yaz = (v) => {
    if (v === null) return "NULL";
    return /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : String(v);
  };
  for (const [id, l] of Object.entries(SQL_4))
    for (const s of l) {
      if (!s.code) continue;
      const kodu = ESDEGER[id] ? [ESDEGER[id]] : s.code;
      const r = calistir(veritabani(TABLOLAR), kodu);
      assert.equal(r.hata, null, id);
      assert.deepEqual(r.iletiler, s.output ?? [], id);
      if (!s.table) continue;
      const son = r.sonuclar.at(-1);
      assert.deepEqual(son.sutunlar, s.table.head, id);
      assert.deepEqual(
        son.satirlar.map((x) => x.map(yaz)),
        s.table.rows.map((x) => x.map(yaz)),
        id,
      );
    }
});

test("yabancı anahtar örneğindeki dört karar gerçekten böyledir", () => {
  const dene = (sql) => {
    const db = veritabani(TABLOLAR);
    try {
      db.exec(sql);
      return "Kabul";
    } catch (e) {
      assert.match(e.message, /FOREIGN KEY/);
      return "Reddedilir";
    }
  };
  const ekle = (m) =>
    `INSERT INTO Siparis VALUES (200, ${m}, '2026-12-20', 'Hazırlanıyor')`;
  assert.deepEqual(
    SQL_4["tsql.t00-yabanci-anahtar"][0].table.rows.map((r) => r[1]),
    [
      dene(ekle(99)),
      dene(ekle("NULL")),
      dene("DELETE FROM Musteri WHERE MusteriId = 1"),
      dene("DELETE FROM Musteri WHERE MusteriId = 4"),
    ],
  );
});

test("renklendirme alıştırma ve karşılaştırma kodunun metnini değiştirmez", async () => {
  const { KARSILASTIRMALAR } = await import(
    "../../src/lessons/karsilastirmalar.ts"
  );
  const { kodDili, kodParcalari } = await import(
    "../../src/lessons/kodRengi.ts"
  );
  const esit = (s, dil) =>
    assert.equal(
      kodParcalari(s, dil)
        .map((p) => p.t)
        .join(""),
      s,
    );
  for (const k of KARSILASTIRMALAR) {
    for (const s of k.diller.cpp?.kod ?? []) esit(s, "cpp");
    for (const s of k.diller.asm8086?.kod ?? []) esit(s, "asm");
  }
  assert.equal(kodDili("tsql.t01-distinct"), undefined);
  for (const m of CATALOG) {
    const dil = kodDili(m.id);
    if (!dil) continue;
    for (const g of (await m.load()).exercises)
      for (const s of g.make(1).code ?? []) esit(s, dil);
  }
});

test("iki dosyada aynı ders yoktur; ikinci dosya ezilmez", () => {
  for (const [hepsi, ikinci] of [
    [ASM, ASM_2],
    [ASM, ASM_3],
    [CPP, CPP_2],
    [CPP, CPP_3],
    [SQL, SQL_2],
    [SQL, SQL_3],
    [SQL, SQL_4],
  ])
    for (const [id, l] of Object.entries(ikinci))
      assert.equal(hepsi[id], l, id);
});

/** İleride anlatılan bir komut kullanılıyor, ama metin onu yerinde açıklıyor. */
const YERINDE_ANLATILAN = {
  "cpp.c11-enum": ["cpp.c12-sinif-nesne"], // enum class; sınıf değil
  "asm8086.a12-dondurme": ["asm8086.a13-adc-sbb"],
  "asm8086.birlesik-aktarim-aritmetik": ["asm8086.a13-adc-sbb"],
  "asm8086.a11-xlat": ["asm8086.a12-mantik"],
  "asm8086.birlesik-karar-dongu": [
    "asm8086.a11-dizi-erisimi",
    "asm8086.a10-veri-tanimi",
  ],
  "asm8086.a07-dec": ["asm8086.a08-atlamalar"],
  "asm8086.a05-neg": ["asm8086.a08-atlamalar"],
  "asm8086.a11-lea": ["asm8086.a11-dizi-erisimi"],
  "asm8086.a15-yon-ve-rep": ["asm8086.a15-movs-lods-stos"],
  "asm8086.a10-bellek-duzeni": ["asm8086.a10-veri-tanimi"],
  "asm8086.a08-cmp-test": ["asm8086.a08-atlamalar"],
};

test("örnekler ileride anlatılan bir yapıyı habersiz kullanmaz", () => {
  for (const [egitim, ek] of [
    ["asm8086", ASM],
    ["cpp", CPP],
    ["tsql", SQL],
  ])
    for (const [id, l] of Object.entries(ek))
      for (const s of l)
        if (s.code)
          assert.deepEqual(
            ileriYapilar(egitim, s.code, id).filter(
              (x) => !YERINDE_ANLATILAN[id]?.includes(x),
            ),
            [],
            `${id}: ${s.heading}`,
          );
});
