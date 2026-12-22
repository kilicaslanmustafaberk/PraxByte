// Karışık pratik (0.8.7B): havuz, dengeli sıralama ve oturum sonucu.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import {
  gecerliOturum,
  havuz,
  oturumSonucu,
  siradaki,
  sonSoruyuCikar,
  yanitIsle,
} from "../../src/lessons/pratikPlani.ts";
import { soruGecerli } from "../../src/lessons/soru.ts";
import { random } from "../../src/lessons/types.ts";

const DIZIN = JSON.parse(
  readFileSync(
    new URL("../../src/lessons/dizin.json", import.meta.url),
    "utf8",
  ),
);
const secim = (x) => ({
  dil: "cpp",
  moduller: [],
  zorluk: "",
  turler: [],
  adet: 10,
  kaynak: "tum",
  ...x,
});
const kur = (x, gecmis = [], calisilan = []) =>
  havuz(DIZIN, CATALOG, secim(x), gecmis, new Set(calisilan));
const oyna = (adaylar, n, tohum = 1) => {
  const r = random(tohum);
  const s = [];
  for (let i = 0; i < n; i++) {
    const y = siradaki(adaylar, s, r);
    if (!y) break;
    s.push(y);
  }
  return s;
};
const meta = (id) => CATALOG.find((l) => l.id === id);
const soru = (s) => DIZIN.dersler[s.ders].sorular.find((q) => q.id === s.soru);

test("havuz dil, konu, zorluk, tür ve çalışılan ders seçimine uyar", () => {
  const a = kur({ moduller: ["C03", "C05"], zorluk: "Zor", turler: ["fill"] });
  assert.ok(a.length > 0);
  for (const x of a) {
    assert.ok(["C03", "C05"].includes(meta(x.ders).module.code));
    assert.equal(x.zorluk, "Zor");
    assert.equal(soru(x).turler[x.aile], "fill");
  }
  const c = kur(
    { dil: "tsql", kaynak: "calisilan" },
    [],
    ["tsql.t06-inner-join"],
  );
  assert.deepEqual([...new Set(c.map((x) => x.ders))], ["tsql.t06-inner-join"]);
  assert.equal(kur({ kaynak: "calisilan" }).length, 0);
});

test("her dilde 20 soruluk oturum dengeli, tekrarsız ve doğrulanabilir", async () => {
  for (const dil of ["asm8086", "cpp", "tsql"])
    for (let tohum = 1; tohum <= 15; tohum++) {
      const adaylar = kur({ dil });
      const s = oyna(adaylar, 20, tohum);
      assert.equal(s.length, 20);
      s.forEach((x, i) => {
        if (i)
          assert.notDeepEqual([x.ders, x.soru], [s[i - 1].ders, s[i - 1].soru]);
      });
      const say = (f) => {
        const m = new Map();
        for (const x of s) m.set(f(x), (m.get(f(x)) ?? 0) + 1);
        return [...m.values()];
      };
      const modul = say((x) => meta(x.ders).module.code);
      const modulSayisi = new Set(adaylar.map((a) => a.modul)).size;
      assert.equal(modul.length, Math.min(20, modulSayisi));
      assert.ok(Math.max(...modul) - Math.min(...modul) <= 1);
      const zorluk = say((x) => soru(x).zorluk);
      assert.equal(zorluk.length, 3);
      assert.ok(Math.max(...zorluk) - Math.min(...zorluk) <= 2, String(zorluk));
      for (const x of s) {
        const g = (await meta(x.ders).load()).exercises.find(
          (e) => e.id === x.soru,
        );
        assert.ok(x.seed > 0 && x.seed <= 4294967295);
        assert.ok(soruGecerli(g.make(x.seed)), JSON.stringify(x));
      }
    }
});

test("tek alıştırmalık seçimde aileler sırayla gelir; dar seçim oturumu bitirmez", () => {
  const a = kur({ moduller: ["C03"], zorluk: "Kolay" }).filter(
    (x) => x.ders === "cpp.c03-aritmetik",
  );
  const n = a[0].aileSayisi;
  const s = oyna(a, n * 2);
  assert.equal(s.length, n * 2);
  assert.equal(new Set(s.slice(0, n).map((x) => x.seed % n)).size, n);
  assert.equal(new Set(s.map((x) => x.seed)).size, n * 2);
});

test("yalnız yanlışlar: aynı değerler, her biri bir kez, içeriği değişen yok", () => {
  const q = DIZIN.dersler["cpp.c03-aritmetik"].sorular;
  const h = (i, seed, x) => ({
    lessonId: "cpp.c03-aritmetik",
    exerciseId: q[i].id,
    seed,
    generator: q[i].surum,
    lastOk: false,
    ...x,
  });
  const gecmis = [
    h(0, 7),
    h(0, 11),
    h(1, 4),
    h(2, 9, { lastOk: true }),
    h(2, 5, { generator: 999 }),
  ];
  const s = oyna(kur({ kaynak: "yanlis" }, gecmis), 10);
  assert.deepEqual(
    s.map((x) => x.seed).sort((a, b) => a - b),
    [4, 7, 11],
  );
  // Aynı alıştırmanın iki yanlışı, başka soru varken art arda gelmez.
  assert.notEqual(s[0].soru, s[1].soru);
});

test("sonuç ilk yanıta göre; boş, çözüme bakılan ve düzelen ayrı sayılır", () => {
  const dogru = yanitIsle(null, true, false);
  const yanlis = yanitIsle(null, false, false);
  const o = {
    secim: secim(),
    bitti: true,
    sorular: [
      { ders: "cpp.c03-aritmetik", soru: "a", surum: 1, seed: 1 },
      { ders: "cpp.c03-aritmetik", soru: "b", surum: 1, seed: 2 },
      { ders: "cpp.c03-oncelik", soru: "a", surum: 1, seed: 3 },
      { ders: "cpp.c06-diziler", soru: "a", surum: 1, seed: 4 },
      { ders: "cpp.c06-diziler", soru: "b", surum: 1, seed: 5 },
    ],
    yanitlar: [
      dogru,
      yanitIsle(yanlis, true, false),
      yanitIsle(null, true, true),
      yanlis,
      null,
    ],
  };
  const s = oturumSonucu(o, CATALOG);
  assert.deepEqual(s.toplam, {
    dogru: 1,
    yanlis: 2,
    cozumle: 1,
    bos: 1,
    duzelen: 1,
    toplam: 5,
  });
  assert.equal(s.konular.length, 2);
  assert.deepEqual([...s.oneri[0].dersler], ["cpp.c06-diziler"]);
  assert.deepEqual(
    s.yanlislar.map((x) => x.seed),
    [2, 3, 4],
  );
  // Önce doğru, sonra yanlış denenirse ilk sonuç değişmez.
  assert.deepEqual(yanitIsle(dogru, false, false), {
    ilk: "dogru",
    duzeldi: false,
  });
  assert.equal(gecerliOturum(JSON.parse(JSON.stringify(o))), true);
  for (const bozuk of [
    null,
    5,
    {},
    { ...o, yanitlar: [] },
    { ...o, sorular: [] },
  ])
    assert.equal(gecerliOturum(bozuk), false);
});

test("içeriği değişen son soru çıkarılır; sayılan yanıtlar ve hazır liste korunur", () => {
  const s = (seed) => ({ ders: "cpp.x", soru: "a", surum: 1, seed });
  const o = {
    secim: {},
    liste: [s(1), s(2), s(3)],
    sorular: [s(1), s(2)],
    yanitlar: [{ ilk: "dogru", duzeldi: false }, null],
    bitti: false,
  };
  const y = sonSoruyuCikar(o);
  assert.deepEqual(y.sorular, [s(1)]);
  assert.deepEqual(y.yanitlar, [o.yanitlar[0]]);
  assert.deepEqual(y.liste, [s(1), s(3)]);
  assert.equal(o.sorular.length, 2);
});
