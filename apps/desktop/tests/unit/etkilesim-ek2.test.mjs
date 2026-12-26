// 0.9.3 Assembly ve SQL konuları. Assembly kodu 8086 cevap denetleyicisinde, SQL sorguları SQLite'ta
// çalıştırılır. SQL Server'a özgü yazımlar (TOP, OFFSET…FETCH, LEFT, DATEDIFF, MONTH) aşağıda elle yazılmış
// SQLite karşılıklarıyla denenir; bu, SQL Server üzerinde doğrulama değildir.
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { ASM_EK2 } from "../../src/lessons/etkilesim/asm-ek2.ts";
import { SQL_EK2 } from "../../src/lessons/etkilesim/sql-ek2.ts";
import { varsayilanlar } from "../../src/lessons/etkilesim/tip.ts";
import { read, run } from "../../src/lessons/sim8086.ts";
import * as VERI from "../../src/lessons/tsql/veri.ts";
import { EK2_COZUM } from "./etkilesim-ek2-cozum.mjs";

const SINIR = {
  sayi: [0, 1, 2, 5, 9, 10, 15, 16, 27, 49, 50, 99, 127, 128, 200, 255, 999],
  hex: [0, 1, 0x7f, 0x80, 0xff, 0x100, 0x1234, 0x7fff, 0x8000, 0xff00, 0xffff],
};
/** Girdi değerlerinin sınırlı birleşimi ve görev çözümleri. */
function durumlar(id, k) {
  let l = [{}];
  for (const g of k.girdiler) {
    const v =
      g.tur === "kutu"
        ? [false, true]
        : g.tur === "sec"
          ? g.sec.map((x) => x[0])
          : g.tur === "hex"
            ? SINIR.hex.filter((x) => x < 16 ** g.hane)
            : g.max - g.min < 11
              ? Array.from({ length: g.max - g.min + 1 }, (_, i) => i + g.min)
              : [
                  g.min,
                  ...SINIR.sayi.filter((x) => x > g.min && x < g.max),
                  g.max,
                ];
    l = l.flatMap((p) => v.map((x) => ({ ...p, [g.id]: x })));
    const bol = Math.ceil(l.length / 1500);
    l = l.filter((_, i) => i % bol === 0);
  }
  return [
    varsayilanlar(k),
    ...l,
    ...EK2_COZUM[id].map((c) => ({ ...varsayilanlar(k), ...c })),
  ];
}

test("0.9.3 Assembly konuları 8086 denetleyicisiyle aynı sonucu ve tahmini verir", () => {
  const TAHMIN = {
    tumleyen: ["AL", 16],
    adc: ["AX", 16],
    sbb: ["AX", 16],
    iciceasm: ["AL", 10],
    karar: ["AL", 10],
    lea: ["AX", 16],
    xchg: ["BX", 16],
    xlat: ["AL", 10],
    dondurme: ["AL", 16],
    parametreasm: ["AX", 10],
    baytsira: ["BL", 16],
    kopya: ["b:528", 10],
    daa: ["AL", 16],
  };
  for (const [id, k] of Object.entries(ASM_EK2))
    for (const p of durumlar(id, k)) {
      const { kod, adimlar } = k.hesapla(p);
      const { kayit, ilk } = adimlar.at(-1).durum;
      const r = run(kod, ilk, { stepLimit: 300000, trace: false });
      const ad = `${id} ${JSON.stringify(p)}`;
      assert.equal(r.error ?? null, null, `${ad} ${r.error?.message}`);
      for (const [x, v] of Object.entries(kayit))
        assert.equal(read(r.state, x), v, `${ad} ${x}`);
      const cevap = k.tahmin(p).cevap;
      if (TAHMIN[id])
        assert.equal(
          Number.parseInt(cevap, TAHMIN[id][1]),
          read(r.state, TAHMIN[id][0]),
          `${ad} tahmin`,
        );
      if (id === "jcxz")
        assert.equal(Number(cevap) & 0xffff, read(r.state, "DX"), ad);
      if (id === "isaretli")
        assert.equal(Number(cevap) & 0xffff, read(r.state, "AX"), ad);
    }
});

function ortam() {
  const db = new DatabaseSync(":memory:");
  for (const t of [
    VERI.Urun,
    VERI.Ogrenci,
    VERI.Calisan,
    VERI.Musteri,
    VERI.Siparis,
    VERI.SiparisDetay,
  ]) {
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
const duzgun = (l) =>
  l
    .map((r) =>
      JSON.stringify(
        r.map((v) => (typeof v === "number" ? Number(v.toFixed(6)) : v)),
      ),
    )
    .toSorted();
const dogal = (kod) => kod.join("\n").replaceAll("N'", "'");

test("0.9.3 SQL sorgularının sonucu ve tahmini bağımsız motorla aynıdır", () => {
  const db = ortam();
  // Görünen sorgu olduğu gibi çalışmıyorsa, aynı anlamdaki SQLite sorgusu.
  const CEVIR = {
    top: (p) =>
      p.t
        ? `SELECT AdSoyad, Maas FROM (SELECT *, RANK() OVER (ORDER BY Maas DESC) r FROM Calisan) WHERE r <= ${p.n}`
        : `SELECT AdSoyad, Maas FROM Calisan ORDER BY Maas DESC LIMIT ${p.n}`,
    sayfalama: (p) =>
      `SELECT UrunId, Ad, Fiyat FROM Urun ORDER BY UrunId LIMIT ${p.b} OFFSET ${(p.s - 1) * p.b}`,
    metinfonk: (p) =>
      `SELECT ${{ LEN: `length('${p.m}')`, LEFT: `substr('${p.m}', 1, ${p.n})`, RIGHT: `substr('${p.m}', -${p.n})`, SUBSTRING: `substr('${p.m}', ${p.n}, ${p.u})` }[p.f]}`,
    tarih: (p) => {
      const y = (d) => `CAST(strftime('%Y','${d}') AS INTEGER)`;
      const a = (d) =>
        `(${y(d)} * 12 + CAST(strftime('%m','${d}') AS INTEGER))`;
      return `SELECT ${{ YEAR: `${y(p.b)} - ${y(p.a)}`, MONTH: `${a(p.b)} - ${a(p.a)}`, DAY: `CAST(julianday('${p.b}') - julianday('${p.a}') AS INTEGER)` }[p.f]}`;
    },
    donusum: (p, kod) => dogal(kod).replaceAll("decimal(6,2)", "REAL"),
    dizin: (_, kod) =>
      dogal(kod).replace(
        "MONTH(Tarih)",
        "CAST(strftime('%m', Tarih) AS INTEGER)",
      ),
  };
  for (const id of [
    "top",
    "kendi",
    "cogalan",
    "exists",
    "kume",
    "cte",
    "sayfalama",
    "metinfonk",
    "tarih",
    "donusum",
    "dizin",
  ])
    for (const p of durumlar(id, SQL_EK2[id])) {
      const { kod, adimlar } = SQL_EK2[id].hesapla(p);
      const { sonuc, kayit } = adimlar.at(-1).durum;
      const ad = `${id} ${JSON.stringify(p)}`;
      const s = CEVIR[id]?.(p, kod) ?? dogal(kod);
      if (id === "dizin") {
        db.exec("DROP INDEX IF EXISTS ix");
        if (p.d) db.exec("CREATE INDEX ix ON Siparis (Tarih, SiparisId)");
        const plan = sor(db, `EXPLAIN QUERY PLAN ${s}`).flat().join(" ");
        assert.equal(/SEARCH/.test(plan), kayit.okunan === 3, `${ad}: ${plan}`);
      }
      const gercek = sor(db, s);
      // Eşit maaşlı iki kişiden hangisinin geleceği belirsizdir; TOP yalnız maaşla karşılaştırılır.
      const b = id === "top" ? (l) => l.map((r) => [r[1]]) : (l) => l;
      assert.deepEqual(duzgun(b(sonuc)), duzgun(b(gercek)), ad);
      const cevap = SQL_EK2[id].tahmin(p).cevap;
      const beklenen = {
        cogalan: () => gercek[0][1],
        metinfonk: () => gercek[0][0],
        tarih: () => gercek[0][0],
        donusum: () => (Number.isInteger(gercek[0][0]) ? "hayır" : "evet"),
        dizin: () => kayit.okunan,
      }[id];
      assert.equal(
        cevap,
        String(beklenen ? beklenen() : gercek.length),
        `${ad} tahmin`,
      );
    }
  db.close();
});

test("0.9.3 kısıt ve normalleştirme konuları tablonun gerçek son hâlini anlatır", () => {
  for (const p of durumlar("kisit", SQL_EK2.kisit)) {
    const db = new DatabaseSync(":memory:");
    db.exec(
      "CREATE TABLE Urun (UrunId INTEGER PRIMARY KEY, Ad TEXT UNIQUE, Fiyat REAL CHECK (Fiyat > 0), Stok INTEGER DEFAULT 0); INSERT INTO Urun VALUES (1,'Ayran',12.5,40),(2,'Süt',34.25,18)",
    );
    const { kod, adimlar } = SQL_EK2.kisit.hesapla(p);
    let hata = false;
    try {
      db.exec(dogal(kod));
    } catch {
      hata = true;
    }
    assert.deepEqual(
      duzgun(adimlar.at(-1).durum.sonuc),
      duzgun(sor(db, "SELECT * FROM Urun")),
      JSON.stringify(p),
    );
    assert.equal(SQL_EK2.kisit.tahmin(p).cevap, hata ? "hayır" : "evet");
    db.close();
  }
  for (const p of durumlar("normal", SQL_EK2.normal)) {
    const db = new DatabaseSync(":memory:");
    db.exec(
      "CREATE TABLE Musteri (MusteriId, AdSoyad, Sehir); INSERT INTO Musteri VALUES (1,'Ayla Demir','Ankara'),(2,'Kaan Yurt','İzmir');" +
        "CREATE TABLE SiparisListesi (SiparisId, Musteri, Sehir, Urun); INSERT INTO SiparisListesi VALUES (1,'Ayla Demir','Ankara','Ayran'),(2,'Kaan Yurt','İzmir','Süt'),(3,'Ayla Demir','Ankara','Pirinç'),(4,'Ayla Demir','Ankara','Makarna')",
    );
    const { kod, adimlar } = SQL_EK2.normal.hesapla(p);
    const n = db.prepare(dogal(kod)).run().changes;
    assert.equal(SQL_EK2.normal.tahmin(p).cevap, String(n));
    assert.deepEqual(
      duzgun(adimlar.at(-1).durum.sonuc),
      duzgun(
        sor(
          db,
          `SELECT * FROM ${p.y === "iki" ? "Musteri" : "SiparisListesi"}`,
        ),
      ),
    );
    db.close();
  }
});

/** İki bağlantının kilit sırasını adım adım yürüten küçük model. */
function kilitlenir(sira, esZamanli) {
  const kilit = {};
  const yer = { A: 0, B: 0 };
  const bitti = { A: false, B: false };
  for (let tur = 0; tur < 20; tur++) {
    let ilerledi = false;
    for (const k of esZamanli || bitti.A ? ["A", "B"] : ["A"]) {
      if (bitti[k]) continue;
      const h = sira[k][yer[k]];
      if (h === undefined) {
        for (const x of Object.keys(kilit)) if (kilit[x] === k) delete kilit[x];
        bitti[k] = ilerledi = true;
      } else if (!kilit[h] || kilit[h] === k) {
        kilit[h] = k;
        yer[k]++;
        ilerledi = true;
      }
    }
    if (bitti.A && bitti.B) return false;
    if (!ilerledi) return true;
  }
  throw new Error("sonuç yok");
}
test("kilitlenme ve TRY…CATCH anlatımı kendi içinde tutarlıdır", () => {
  for (const p of durumlar("kilit", SQL_EK2.kilit)) {
    const { kod, adimlar } = SQL_EK2.kilit.hesapla(p);
    const no = (l) =>
      l
        .filter((x) => x.startsWith("UPDATE"))
        .map((x) => Number(x.match(/HesapNo = (\d)/)[1]));
    const k = kilitlenir({ A: no(kod.slice(0, 5)), B: no(kod.slice(5)) }, p.e);
    assert.equal(
      adimlar.at(-1).durum.kayit.kilitlenme,
      k ? 1 : 0,
      JSON.stringify(p),
    );
    assert.equal(SQL_EK2.kilit.tahmin(p).cevap, k ? "evet" : "hayır");
  }
  for (const p of durumlar("trycatch", SQL_EK2.trycatch)) {
    const { cikti } = SQL_EK2.trycatch.hesapla(p).adimlar.at(-1).durum;
    assert.equal(
      /geçildi/.test(cikti) ? "evet" : "hayır",
      SQL_EK2.trycatch.tahmin(p).cevap,
    );
    assert.equal(/8134/.test(cikti), p.b === 0);
  }
});

test("0.9.3 konularında her adım var olan bir kod satırını gösterir", () => {
  for (const [id, k] of Object.entries({ ...ASM_EK2, ...SQL_EK2 }))
    for (const p of durumlar(id, k)) {
      const { kod, adimlar } = k.hesapla(p);
      for (const a of adimlar)
        assert.ok(
          a.satir.every((s) => kod[s] !== undefined && kod[s].trim() !== ""),
          `${id} ${JSON.stringify(p)} ${a.satir}`,
        );
    }
});
