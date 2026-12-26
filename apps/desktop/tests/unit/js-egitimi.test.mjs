/** JavaScript eğitiminin yapısı, uygulamaları ve projeleri (0.9.5). Çıktıların tamamını js-dogrula.mjs denetler. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { motorYukle } from "../../src/jslab/motor/yukle.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { KARSILASTIRMALAR } from "../../src/lessons/karsilastirmalar.ts";
import { JS_YAKLASIMLARI } from "../../src/lessons/karsilastirmalar-js.ts";
import { loadProject, PROJECTS } from "../../src/projects/catalog.ts";
import { evaluateJs } from "../../src/projects/js/degerlendir.ts";
import { UYGULAMALAR } from "../../src/uygulamalar/js.ts";

const motor = await motorYukle();
const js = CATALOG.filter((l) => l.course.id === "javascript");

test("60 JavaScript dersi dolu, sıralı ve kaynaklıdır", async () => {
  assert.equal(js.length, 60);
  assert.equal(new Set(js.map((l) => l.module.code)).size, 12);
  assert.deepEqual(
    js.map((l) => l.module.code),
    js.map((l) => l.module.code).sort(),
  );
  for (const m of js) {
    assert.match(m.id, /^javascript\.j\d\d-[a-z0-9-]+$/);
    const l = await m.load();
    assert.equal(l.id, m.id);
    assert.ok(l.sources.length > 0, `${m.id}: kaynak yok`);
    assert.ok(l.exercises.length >= 3, `${m.id}: alıştırma az`);
    assert.ok(
      [...l.intro, ...l.details].some((s) => s.code),
      m.id,
    );
  }
});

test("her karşılaştırmada JavaScript karşılığı vardır ve dersi gerçektir", () => {
  const id = new Set(js.map((l) => l.id));
  for (const k of KARSILASTIRMALAR)
    assert.ok(id.has(k.diller.javascript?.ders), k.id);
  // Python ve C ile gelen iki konunun JavaScript yanı kendi dosyasındadır.
  const k = new Set(KARSILASTIRMALAR.map((x) => x.id));
  assert.ok(Object.keys(JS_YAKLASIMLARI).every((x) => k.has(x)));
});

const dene = (id, kod, sinamalar) =>
  evaluateJs(
    motor,
    { id, requirements: [], evaluation: { sinamalar } },
    kod.join("\n"),
    "full",
    1,
  ).status;

test("uygulamalar: çözüm ve başka yol geçer, başlangıç kodu geçmez, dersler gerçektir", () => {
  assert.equal(UYGULAMALAR.length, 43);
  const dersler = new Map(js.map((l) => [l.id, l.title]));
  for (const u of UYGULAMALAR) {
    for (const [id, ad] of u.dersler)
      assert.equal(dersler.get(id), ad, `${u.id}: ${id}`);
    assert.ok(u.sinamalar.length >= 2 && u.sinirlar?.length, u.id);
    assert.equal(dene(u.id, u.cozum, u.sinamalar), "passed", u.id);
    assert.equal(dene(u.id, u.alternatif.kod, u.sinamalar), "passed", u.id);
    assert.notEqual(dene(u.id, u.baslangic, u.sinamalar), "passed", u.id);
  }
});

test("projeler: üç zorlukta, örnek çözüm bütün gizli sınamaları geçer", async () => {
  const l = PROJECTS.filter((p) => p.language === "javascript");
  assert.deepEqual(
    l.map((p) => p.level),
    ["Kolay", "Orta", "Zor"],
  );
  for (const x of l) {
    const p = await loadProject(x.id);
    const kod = p.help.solution.join("\n");
    assert.ok(
      p.evaluation.sinamalar.some((s) => s.hidden),
      x.id,
    );
    assert.equal(evaluateJs(motor, p, kod, "full", 1).status, "passed", x.id);
  }
});
