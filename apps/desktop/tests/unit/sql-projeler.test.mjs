// 0.8.5 SQL bitirme projeleri: içerik bütünlüğü, sonuç karşılaştırması ve kayıt okuma.
// Çözümlerin yürütülmesi tools/egitim/sql-dogrula.mjs --ders proje içindedir.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { VERITABANLARI } from "../../src/lessons/tsql/veri.ts";
import { loadProject, PROJECTS } from "../../src/projects/catalog.ts";
import { evaluate } from "../../src/projects/evaluate.ts";
import {
  calismaOku,
  denemeTablosu,
  sonucFarki,
} from "../../src/projects/sql/tanim.ts";

const sql = PROJECTS.filter((p) => p.language === "tsql");
const dersler = new Set(CATALOG.map((m) => m.id));

test("SQL projeleri müfredattaki üç projeyle aynı kimlik ve düzeyde", () => {
  const m = JSON.parse(
    readFileSync(
      new URL("../../../../egitim/mufredat/tsql.json", import.meta.url),
      "utf8",
    ),
  );
  assert.deepEqual(
    sql.map((p) => [p.id, p.level]),
    m.projeler.map((p) => [p.id, p.duzey]),
  );
});

test("her görevin sınır durumu, ipuçları, çözümü, başka yazımı ve tuzağı var", async () => {
  for (const meta of sql) {
    const p = await loadProject(meta.id);
    const { veritabani, gorevler } = p.evaluation;
    const vt = VERITABANLARI.find((v) => v.kimlik === veritabani);
    assert.ok(vt && gorevler.length >= 6, meta.id);
    for (const l of [...meta.prerequisites, ...p.related])
      assert.ok(dersler.has(l.lessonId), l.lessonId);
    const ids = gorevler.map((g) => g.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.deepEqual(
      p.milestones.flatMap((x) => x.requirements),
      ids,
      "ara hedefler bütün görevleri sırayla kapsar",
    );
    for (const g of gorevler) {
      const yer = `${meta.id}/${g.id}`;
      assert.ok(g.beklenen || g.denemeler?.length >= 2, yer);
      assert.ok(g.sinir && g.ipuclari.length >= 2, yer);
      assert.ok(g.diger.length >= 1 && g.tuzak.neden, yer);
      for (const a of g.aciklama) assert.ok(g.cozum[a.line - 1]?.trim(), yer);
      // Değiştirilecek metin çözümde gerçekten bulunmalı.
      for (const d of g.denemeler ?? []) {
        if (d.degistir)
          assert.ok(g.cozum.some((s) => s.includes(d.degistir[0])));
        for (const t of Object.keys(d.degisen))
          assert.ok(vt.tablolar.some((x) => x.ad === t));
      }
      // Örnek çözüm başlangıç iskeletinde ve ipuçlarında bütün olarak verilmez.
      const c = g.cozum.join("\n");
      assert.ok(!p.starter.join("\n").includes(c), yer);
      assert.ok(!g.ipuclari.some((i) => i.includes(c)), yer);
    }
    for (const e of p.help.explained)
      assert.ok(p.help.solution[e.line - 1]?.trim(), meta.id);
    assert.throws(() => evaluate(p, "SELECT 1;", "full", 1), /otomatik/);
  }
});

test("sonuç karşılaştırması metne değil sütun, satır ve istenirse sıraya bakar", () => {
  const b = {
    sutunlar: [
      ["Id", "int"],
      ["Tutar", "decimal(5,2)"],
    ],
    satirlar: [
      [1, 0.3],
      [2, null],
    ],
  };
  const g = (sutunlar, satirlar) => ({ sutunlar, satirlar });
  assert.equal(
    sonucFarki(
      b,
      g(
        ["id", "TUTAR"],
        [
          [2, null],
          [1, 0.1 + 0.2],
        ],
      ),
    ),
    null,
  );
  assert.match(
    sonucFarki(
      b,
      g(
        ["Id", "Tutar"],
        [
          [2, null],
          [1, 0.3],
        ],
      ),
      true,
    ),
    /sıraları/,
  );
  assert.match(sonucFarki(b, g(["Id"], [[1]])), /2 sütun/);
  assert.match(sonucFarki(b, g(["Id", "Ciro"], b.satirlar)), /Tutar/);
  assert.match(sonucFarki(b, g(["Id", "Tutar"], [[1, 0.3]])), /1 satır geldi/);
  // NULL, 0 ve "NULL" metni birbirine eşit değildir.
  for (const x of [0, "NULL", ""])
    assert.match(
      sonucFarki(
        b,
        g(
          ["Id", "Tutar"],
          [
            [1, 0.3],
            [2, x],
          ],
        ),
      ),
      /değer/,
    );
  // Yinelenen satır sayısı da önemlidir.
  const iki = { sutunlar: [["A", "int"]], satirlar: [[1], [1], [2]] };
  assert.match(sonucFarki(iki, g(["A"], [[1], [2], [2]])), /değer/);
});

test("deneme tablosu değişen ve eklenen satırı ayırır, kayıt okuma bozuk veride düşmez", () => {
  const t = {
    ad: "T",
    sutunlar: [],
    satirlar: [
      [1, "a"],
      [2, "b"],
    ],
  };
  const d = denemeTablosu(t, [
    [2, "c"],
    [3, "d"],
  ]);
  assert.deepEqual(d.satirlar, [
    [1, "a"],
    [2, "c"],
    [3, "d"],
  ]);
  assert.deepEqual(d.durum, ["kaldi", "degisti", "eklendi"]);
  const bos = { surum: 1, sorgular: {}, yardim: {}, denetlendi: [] };
  for (const x of [
    null,
    "",
    "{",
    "null",
    "[]",
    '{"sorgular":5,"denetlendi":"x"}',
  ])
    assert.deepEqual(calismaOku(x), bos, String(x));
  assert.deepEqual(
    calismaOku(
      '{"sorgular":{"a":"SELECT 1","b":2},"yardim":{"a":2,"b":-1},"denetlendi":["a",3]}',
    ),
    {
      surum: 1,
      sorgular: { a: "SELECT 1" },
      yardim: { a: 2 },
      denetlendi: ["a"],
    },
  );
});
