// 0.7.5A C++ bitirme projeleri: içerik bütünlüğü, örnek çözümün sınanan kaynakla aynılığı
// ve ders bağlantıları. Otomatik değerlendirme yoktur; çözümler cpplab-sinama kutuphane
// komutunda gerçek derleyiciyle ve kenar durumlarla sınanır.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ORNEK_BILGI } from "../../src/cpplab/bicim.ts";
import { PROJE_ORNEKLERI } from "../../src/cpplab/dersBagi.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { loadProject, PROJECTS } from "../../src/projects/catalog.ts";

const cpp = PROJECTS.filter((p) => p.language === "cpp");
const dersler = new Set(CATALOG.map((m) => m.id));
const mufredat = JSON.parse(
  readFileSync(
    new URL("../../../../egitim/mufredat/cpp.json", import.meta.url),
    "utf8",
  ),
);

test("C++ projeleri: müfredattaki üç proje kimliğiyle ve düzeyiyle sunulur", () => {
  assert.deepEqual(
    cpp.map((p) => [p.id, p.level]),
    mufredat.projeler.map((p) => [p.id, p.duzey]),
  );
});

test("C++ projeleri: örnek çözüm sınanan kaynakla birebir aynı", async () => {
  for (const meta of cpp) {
    const p = await loadProject(meta.id);
    assert.equal(p.language, "cpp");
    assert.equal(p.evaluation, null);
    assert.equal(PROJE_ORNEKLERI[meta.id], p.sampleName);
    assert.ok(ORNEK_BILGI[p.sampleName], p.sampleName);
    const kaynak = readFileSync(
      new URL(
        `../../../../crates/cpplab/ornekler/${p.sampleName}.cpp`,
        import.meta.url,
      ),
      "utf8",
    )
      .replace(/\r\n/g, "\n")
      .replace(/\n+$/, "");
    assert.equal(p.help.solution.join("\n"), kaynak, meta.id);
  }
});

test("C++ projeleri: yardım, gereksinim ve ders bağlantıları tutarlı", async () => {
  for (const meta of cpp) {
    const p = await loadProject(meta.id);
    for (const l of [...meta.prerequisites, ...p.related])
      assert.ok(dersler.has(l.lessonId), `${meta.id} → ${l.lessonId}`);
    const ids = new Set(p.requirements.map((r) => r.id));
    assert.ok(ids.size >= 4);
    for (const m of p.milestones)
      for (const r of m.requirements) assert.ok(ids.has(r), `${meta.id} ${r}`);
    assert.ok(p.help.algorithm.length >= 4 && p.help.pseudocode.length >= 5);
    let onceki = 0;
    for (const e of p.help.explained) {
      assert.ok(e.line > onceki && e.line <= p.help.solution.length);
      assert.ok(p.help.solution[e.line - 1].trim().length > 0);
      onceki = e.line;
    }
    assert.ok(p.help.explained.length >= 10);
    assert.ok(p.examples.some((e) => e.title.includes("Kenar")));
    assert.ok(p.sources.length >= 3);
  }
});
