// T-SQL dersleri (0.8.0A): müfredat eşleşmesi, sorgu metni, üç değerli mantık, sıralama ve denetim kuralları.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CATALOG, PLANNED } from "../../src/lessons/catalog.ts";
import { kk, ve, veya } from "../../src/lessons/tsql/ortak.ts";
import {
  benzerMi,
  hucre,
  kosulSonucu,
  sorguAdimlari,
  sorguMetni,
  sorguSonucu,
} from "../../src/lessons/tsql/tablo.ts";
import {
  Calisan,
  Ogrenci,
  TABLOLAR,
  Urun,
} from "../../src/lessons/tsql/veri.ts";
import { checkFill, checkRows, normalizeSql } from "../../src/lessons/types.ts";

const doc = JSON.parse(
  readFileSync(
    new URL("../../../../egitim/mufredat/tsql.json", import.meta.url),
    "utf8",
  ),
);
const moduller = doc.seviyeler.flatMap((s) =>
  s.moduller.map((m) => ({ ...m, seviye: s.baslik })),
);
const tsql = CATALOG.filter((m) => m.course.id === "tsql");
const adlar = (q) => sorguSonucu(q).satirlar.map((r) => r[0]);

test("17 T-SQL dersi ve planlanan 11 modül müfredatla aynı", () => {
  const konular = moduller.flatMap((m) => m.konular);
  const yazilan = konular.filter((k) => k.uygulamaDersi);
  assert.equal(tsql.length, 17);
  assert.deepEqual(
    tsql.map((m) => [m.id, m.title]),
    yazilan.map((k) => [k.uygulamaDersi, k.baslik]),
  );
  assert.deepEqual(
    PLANNED.filter((p) => p.course.id === "tsql").map((p) => [
      p.level,
      p.code,
      p.title,
      p.topics,
    ]),
    moduller
      .filter((m) => !m.konular.some((k) => k.uygulamaDersi))
      .map((m) => [m.seviye, m.kod, m.baslik, m.konular.map((k) => k.baslik)]),
  );
});

test("örnek veritabanları tutarlı: PK benzersiz, FK karşılığı var, NULL yalnız izinli sütunda", () => {
  for (const t of TABLOLAR) {
    assert.equal(t.sutunlar[0].anahtar, "PK", t.ad);
    assert.equal(
      new Set(t.satirlar.map((r) => r[0])).size,
      t.satirlar.length,
      t.ad,
    );
    for (const [n, s] of t.sutunlar.entries())
      for (const r of t.satirlar) {
        const yer = `${t.ad}.${s.ad}: ${r[n]}`;
        if (r[n] === null) assert.ok(s.bos, yer);
        else if (s.hedef) {
          const ana = TABLOLAR.find((x) => x.ad === s.hedef.tablo);
          assert.ok(
            ana.satirlar.some((x) => x[0] === r[n]),
            yer,
          );
        }
        const uzunluk = /^nvarchar\((\d+)\)$/.exec(s.tur)?.[1];
        if (uzunluk && r[n] !== null) assert.ok(r[n].length <= uzunluk, yer);
        if (s.tur === "date" && r[n] !== null)
          assert.equal(new Date(r[n]).toISOString().slice(0, 10), r[n], yer);
      }
  }
});

test("sorgu metni T-SQL yazımına uyar; OR, AND içinde paranteze alınır", () => {
  assert.deepEqual(
    sorguMetni({
      tablo: Ogrenci,
      sutunlar: ["Ad"],
      ust: { n: 2, esitlerle: true },
      kosul: ve(
        veya(kk("Sehir", "=", "Ankara"), kk("Sehir", "=", "İzmir")),
        kk("Sinif", ">=", 2),
      ),
      sirala: [{ sutun: "Sinif", azalan: true }, { sutun: "Ad" }],
    }),
    [
      "SELECT TOP (2) WITH TIES Ad",
      "FROM Ogrenci",
      "WHERE (Sehir = N'Ankara' OR Sehir = N'İzmir') AND Sinif >= 2",
      "ORDER BY Sinif DESC, Ad;",
    ],
  );
});

test("NULL üç değerli mantığa uyar", () => {
  const t = {
    ad: "T",
    sutunlar: [{ ad: "X", tur: "int", bos: true }],
    satirlar: [[null]],
  };
  const s = (k) => kosulSonucu(t, k, [null]).sonuc;
  const u = kk("X", "=", 1);
  const d = { t: "bos", s: "X" };
  const y = { t: "bos", s: "X", degil: true };
  assert.equal(s(u), null);
  assert.equal(s(kk("X", "<>", 1)), null);
  assert.equal(s({ t: "degil", a: u }), null);
  assert.equal(s(d), true);
  assert.equal(s(ve(u, y)), false);
  assert.equal(s(ve(u, d)), null);
  assert.equal(s(veya(u, d)), true);
  assert.equal(s(veya(u, y)), null);
  // NOT IN listesinde NULL: 2 için bile sonuç bilinmiyor.
  const k = { t: "icinde", s: "X", liste: [1, null], degil: true };
  assert.equal(kosulSonucu(t, k, [2]).sonuc, null);
  assert.equal(kosulSonucu(t, k, [1]).sonuc, false);
});

test("LIKE jokerleri, Türkçe harf eşleşmesi ve düz karakterler", () => {
  for (const [m, d, beklenen] of [
    ["Süt", "S_t", true],
    ["Suat", "S_t", false],
    ["Süt", "Süt%", true],
    ["Deniz Feneri", "deniz%", true],
    ["İzmir", "i%", true],
    ["İzmir", "ı%", false],
    ["Kitap", "[KS]%", true],
    ["Kitap", "[^KS]%", false],
    ["%10", "%[%]%", true],
    ["a.c", "a.c", true],
    ["abc", "a.c", false],
  ])
    assert.equal(benzerMi(m, d), beklenen, `${m} LIKE ${d}`);
});

test("sıralama: Türk alfabesi, NULL en küçük, WITH TIES eşitleri ekler", () => {
  assert.deepEqual(
    adlar({ tablo: Urun, sutunlar: ["Ad"], sirala: [{ sutun: "Ad" }] }),
    [
      "Ayran",
      "Bez çanta",
      "Çamaşır suyu",
      "Maden suyu",
      "Makarna",
      "Pirinç",
      "Sıvı sabun",
      "Süt",
    ],
  );
  assert.deepEqual(
    adlar({
      tablo: Ogrenci,
      sutunlar: ["Soyad"],
      sirala: [{ sutun: "Ortalama" }, { sutun: "Soyad" }],
    }).slice(0, 3),
    ["Demir", "Koç", "Er"],
  );
  const q = {
    tablo: Calisan,
    sutunlar: ["AdSoyad"],
    ust: { n: 3, esitlerle: true },
    sirala: [{ sutun: "Maas", azalan: true }],
  };
  assert.equal(adlar(q).length, 4);
  assert.equal(adlar({ ...q, ust: { n: 3 } }).length, 3);
});

test("çarpmada ondalık basamaklar toplanır, DISTINCT NULL değerleri teke indirir", () => {
  const r = sorguSonucu({
    tablo: Urun,
    sutunlar: [{ sol: "Fiyat", op: "*", sag: "1.20", ad: "K" }],
    kosul: kk("UrunId", "=", 1),
  });
  assert.equal(hucre(r.satirlar[0][0], r.sutunlar[0].tur), "15.0000");
  assert.deepEqual(
    adlar({ tablo: Urun, sutunlar: ["SonKullanma"], farkli: true }).filter(
      (x) => x === null,
    ).length,
    1,
  );
});

test("adımlar mantıksal işlem sırasındadır ve her satır bir kez incelenir", () => {
  const a = sorguAdimlari({
    tablo: Urun,
    sutunlar: ["KategoriId"],
    farkli: true,
    kosul: kk("Fiyat", ">", 20),
    sirala: [{ sutun: "KategoriId" }],
    ust: { n: 2 },
  });
  assert.deepEqual(
    [...new Set(a.map((x) => x.asama))],
    ["FROM", "WHERE", "SELECT", "DISTINCT", "ORDER BY", "TOP"],
  );
  assert.equal(
    a.filter((x) => x.durum.includes("inceleniyor")).length,
    Urun.satirlar.length,
  );
});

test("yazım denetimi: harf farkı, boşluk ve != sayılmaz; tırnak içi korunur", () => {
  assert.equal(
    normalizeSql(" where  [Fiyat] != 20 ; "),
    normalizeSql("WHERE Fiyat<>20"),
  );
  assert.notEqual(normalizeSql("N'Ankara'"), normalizeSql("N'ANKARA'"));
  assert.notEqual(normalizeSql("IS NULL"), normalizeSql("ISNULL"));
  const ex = {
    kind: "fill",
    sql: true,
    accept: [["Sehir IS NULL"]],
    traps: [{ blank: 0, values: ["Sehir = NULL"], message: "eşitlik bulmaz" }],
  };
  assert.equal(checkFill(ex, ["sehir is null"]).status, "ok");
  assert.match(checkFill(ex, ["Sehir=null"]).message, /eşitlik bulmaz/);
});

test("satır seçme denetimi: boş cevap, fazla, eksik ve NULL uyarısı", () => {
  const ex = { kind: "rows", answer: [1, 2], unknown: [4] };
  assert.equal(checkRows(ex, [], false).status, "notice");
  assert.equal(checkRows(ex, [2, 1], false).status, "ok");
  assert.equal(checkRows(ex, [], true).status, "wrong");
  assert.match(checkRows(ex, [1], false).message, /1 satır eksik/);
  assert.match(checkRows(ex, [1, 2, 4], false).message, /1 satır fazla.*NULL/);
  assert.equal(checkRows({ ...ex, answer: [] }, [], true).status, "ok");
});

test("her düzeyde en az üç farklı aile var ve hazır sonuç yalnız doğru seçenekle anlatılır", async () => {
  for (const m of tsql) {
    const l = await m.load();
    for (const g of l.exercises) {
      assert.ok(g.families.length >= 3, `${m.id}/${g.id}`);
      assert.equal(new Set(g.families).size, g.families.length);
      for (let i = 0; i < 90; i++) {
        const e = g.make(i);
        const yer = `${m.id}/${g.id}/${i}`;
        if (e.sonuc) assert.ok(e.sonuc.satirlar.length > 0, yer);
        for (const q of e.questions ?? []) {
          assert.ok(q.options.length >= 2, yer);
          // Her yanlış seçenek neden yanlış olduğunu söyler.
          for (const o of q.options)
            if (o !== q.answer) assert.ok(q.why?.[o], `${yer}: ${o}`);
        }
      }
    }
  }
});
