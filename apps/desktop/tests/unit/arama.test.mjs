// Sözlük ve eğitim araması (0.8.8). Gerçek katalog, dizin ve terim verisiyle çalışır.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  aramaDizini,
  dersAra,
  sade,
  terimAra,
} from "../../src/lessons/arama.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { AYRINTILAR } from "../../src/lessons/terimAyrintilari.ts";
import { EKLER, sozluk } from "../../src/lessons/terimler.ts";

const DIZIN = JSON.parse(
  readFileSync(
    new URL("../../src/lessons/dizin.json", import.meta.url),
    "utf8",
  ),
);
const TERIMLER = sozluk(DIZIN);
const KAYITLAR = aramaDizini(CATALOG, DIZIN, TERIMLER);
const ADLAR = new Map(TERIMLER.map((t) => [t.anahtar, t]));
const dersler = (q) => dersAra(KAYITLAR, q).map((l) => l.id);
const terimler = (q, dil = "", sira = "tr") =>
  terimAra(TERIMLER, q, dil, sira).map((t) => t.anahtar);

test("sözlük ekleri ve karıştırılan terimler var olan kayıtları gösterir", () => {
  assert.equal(ADLAR.size, TERIMLER.length, "anahtarlar tekildir");
  const dersKimlikleri = new Set(CATALOG.map((l) => l.id));
  for (const [anahtar, ek] of [
    ...Object.entries(EKLER),
    ...Object.entries(AYRINTILAR),
  ]) {
    assert.ok(ADLAR.has(anahtar), anahtar);
    for (const [hedef, fark] of ek.karisan ?? []) {
      assert.ok(ADLAR.has(hedef), `${anahtar} → ${hedef}`);
      assert.notEqual(hedef, anahtar);
      assert.ok(fark.endsWith("."), `${anahtar}: ${fark}`);
    }
  }
  for (const t of TERIMLER) {
    assert.ok(t.en && t.tr && t.anlam, t.anahtar);
    assert.ok(t.dersler.length, `${t.anahtar} bir derse bağlı`);
    for (const d of t.dersler) assert.ok(dersKimlikleri.has(d), d);
  }
});

test("istenen temel terimler kendi dilinde bulunur ve örneklidir", () => {
  const istenen = {
    asm8086:
      "Register Flag Stack Heap Interrupt Segment Offset Opcode Carry Overflow",
    cpp: "Pointer Reference Constructor Destructor Compiler Linker Runtime Template RAII Polymorphism Encapsulation Namespace",
    tsql: "Primary_Key Foreign_Key Join Index Transaction Trigger View Schema Constraint Query Stored_Procedure Reference",
  };
  for (const [dil, adlar] of Object.entries(istenen))
    for (const ad of adlar.split(" ")) {
      const ilk = ADLAR.get(terimler(ad.replace("_", " "), dil)[0]);
      assert.ok(ilk, `${dil} ${ad}`);
      assert.ok(ilk.ornek || ilk.ayrinti, `${dil} ${ad} → ${ilk.anahtar}`);
    }
});

test("öncelikli terimlerde neden, örnek, sık hata ve karıştırılan kavram var", () => {
  assert.ok(Object.keys(AYRINTILAR).length >= 60);
  for (const anahtar of Object.keys(AYRINTILAR)) {
    const t = ADLAR.get(anahtar);
    for (const alan of ["neden", "ornek", "hata", "karisan"])
      assert.ok(t?.[alan]?.length, `${anahtar}: ${alan}`);
  }
  for (const [q, dil, beklenen] of [
    ["addressing mode", "asm8086", "asm8086|addressing mode"],
    ["runtime", "cpp", "cpp|runtime"],
    ["CTE", "tsql", "tsql|common table expression"],
    ["collation", "tsql", "tsql|collation"],
  ])
    assert.equal(terimler(q, dil)[0], beklenen);
});

test("Türkçe harf, büyük harf ve boşluk aramayı bozmaz", () => {
  assert.equal(sade("  İŞARETÇİ, Yığın! "), "isaretci yigin");
  assert.equal(sade("C++ std::vector"), "c++ std::vector");
  for (const q of ["işaretçi", "İŞARETÇİ", "isaretci"])
    assert.deepEqual(dersler(q), dersler("işaretçi"), q);
  assert.deepEqual(dersler("INDEX"), dersler("index"));
});

test("ders araması dilleri ve eş anlamlıları bulur", () => {
  const dizi = dersler("dizi");
  assert.ok(dizi.includes("cpp.c06-diziler"));
  assert.ok(dizi.includes("asm8086.a11-dizi-erisimi"));
  assert.ok(!dizi.includes("tsql.t13-dizin-index"), "dizin ayrı kavramdır");
  assert.equal(dersler("pointer")[0], "cpp.c09-pointer-mantigi");
  assert.deepEqual(
    new Set(dersler("pointer")),
    new Set(dersler("işaretçi")),
    "iki dildeki ad aynı dersleri getirir",
  );
  assert.deepEqual(dersler("join").slice(0, 5), [
    "tsql.t06-inner-join",
    "tsql.t06-left-join",
    "tsql.t06-diger-birlestirmeler",
    "tsql.t06-self-join",
    "tsql.t06-coklu-birlestirme",
  ]);
  assert.ok(dersler("c++ dizi").every((id) => id.startsWith("cpp.")));
  assert.ok(
    dersler("polim").includes("cpp.c13-cok-bicimlilik"),
    "kısmi sözcük",
  );
});

test("boş ve karşılıksız aramalar", () => {
  assert.equal(dersler("  ").length, CATALOG.length);
  assert.deepEqual(dersler("xyzq"), []);
  assert.deepEqual(terimler("xyzq"), []);
  assert.equal(dersler("?!").length, CATALOG.length);
});

test("sözlük alfabetik sıralanır ve dile göre süzülür", () => {
  for (const sira of ["tr", "en"]) {
    const adlar = terimAra(TERIMLER, "", "", sira).map((t) => t[sira]);
    assert.equal(adlar.length, TERIMLER.length);
    for (let i = 1; i < adlar.length; i++)
      assert.ok(
        adlar[i - 1].localeCompare(adlar[i], sira, { sensitivity: "base" }) <=
          0,
        `${adlar[i - 1]} / ${adlar[i]}`,
      );
  }
  assert.ok(terimler("", "tsql").every((k) => k.startsWith("tsql|")));
  assert.equal(terimler("index")[0], "tsql|index");
  assert.equal(terimler("pointer", "cpp")[0], "cpp|pointer");
});
