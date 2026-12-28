// C++ dersleri (0.7.1): katalog ayrımı, müfredat eşleşmesi ve yeni alıştırma türlerinin denetimi.
// Bu testler C++ kodu çalıştırmaz; derleyiciyle sınama tools/egitim/cpp-dogrula.mjs ile yapılır.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CATALOG, PLANNED } from "../../src/lessons/catalog.ts";
import {
  checkFill,
  checkOutput,
  checkPredict,
  normalizeCode,
  outputLines,
  parseAnswer,
} from "../../src/lessons/types.ts";

const ROOT = new URL("../../../../", import.meta.url);
const cppDoc = JSON.parse(
  readFileSync(new URL("egitim/mufredat/cpp.json", ROOT), "utf8"),
);
const status = JSON.parse(
  readFileSync(new URL("egitim/EGITIM_DURUMU.json", ROOT), "utf8"),
);
const cpp = CATALOG.filter((m) => m.course.id === "cpp");
const topics = cppDoc.seviyeler.flatMap((s) =>
  s.moduller.flatMap((m) => m.konular),
);

test("87 C++ dersi müfredat sırasında ve kimlikleri 8086 derslerinden ayrı", () => {
  assert.equal(cpp.length, 87);
  assert.deepEqual(
    cpp.map((m) => m.id),
    topics.map((t) => t.uygulamaDersi),
  );
  assert.equal(new Set(cpp.map((m) => m.id)).size, cpp.length);
  for (const m of cpp) assert.match(m.id, /^cpp\.c\d\d-[a-z0-9-]+$/);
  // Diğer dillerin kimliği kendi önekiyle başlar (0.8.0A: tsql eklendi).
  for (const m of CATALOG.filter((x) => x.course.id !== "cpp")) {
    assert.ok(
      [
        "asm8086",
        "tsql",
        "javascript",
        "web",
        "git",
        "python",
        "c",
        "elektronik",
        "donanim",
      ].includes(m.course.id),
      m.course.id,
    );
    assert.ok(m.id.startsWith(`${m.course.id}.`), m.id);
  }
  assert.ok(CATALOG.some((m) => m.id === "asm8086.01-mov"));
});

test("C++ soruları boş kalmaz ve seçeneklerin tek cevap anahtarı vardır", async () => {
  for (const m of cpp) {
    for (const g of (await m.load()).exercises) {
      for (let seed = 0; seed < 512; seed++) {
        const e = g.make(seed);
        const key = `${m.id}/${g.id}/${seed}`;
        assert.ok(e.prompt.trim() && e.solution.join("").trim(), key);
        if (e.kind !== "choice") continue;
        assert.ok(e.questions.length, key);
        for (const q of e.questions) {
          const options = q.options.map((v) => v.trim());
          assert.ok(options.length >= 2 && !options.includes(""), key);
          assert.equal(new Set(options).size, options.length, key);
          assert.equal(options.filter((o) => o === q.answer).length, 1, key);
        }
      }
    }
  }
});

test("her C++ dersi müfredattaki bir konuya bağlı ve durum kaydı tutarlı", async () => {
  for (const m of cpp) {
    const t = topics.find((x) => x.uygulamaDersi === m.id);
    assert.ok(t, `müfredatta yok: ${m.id}`);
    const l = await m.load();
    assert.equal(l.topic, t.id, m.id);
    const st = status.diller.cpp.konular[t.id];
    assert.notEqual(st.asama, "planlandi", m.id);
    assert.notEqual(st.asama, "tamamlandi", `${m.id}: insan incelemesi yok`);
  }
  for (const t of topics.filter((x) => !x.uygulamaDersi))
    assert.equal(status.diller.cpp.konular[t.id].asama, "planlandi", t.id);
});

test("hazırlanmamış konular arayüzde planlı olarak listeleniyor", () => {
  const planned = PLANNED.filter((p) => p.course.id === "cpp");
  const plannedTopics = planned.flatMap((p) => p.topics);
  const missing = topics.filter((t) => !t.uygulamaDersi);
  assert.equal(plannedTopics.length, missing.length);
});

test("C++ dersinde adım adım izleme tutarlı", async () => {
  for (const m of cpp) {
    const l = await m.load();
    if (!l.trace) continue;
    let prev = [];
    for (const s of l.trace.steps) {
      assert.ok(s.note, m.id);
      if (s.line !== null)
        assert.ok(s.line >= 1 && s.line <= l.trace.code.length, m.id);
      // Çıktı yalnız büyür; önceki satırlar değişmez.
      assert.deepEqual(s.out.slice(0, prev.length), prev, m.id);
      prev = s.out;
    }
  }
});

test("ondalıklı cevap biçimi ve toleransı", () => {
  assert.equal(parseAnswer("2,5", "real"), 2.5);
  assert.equal(parseAnswer("-0.25", "real"), -0.25);
  assert.equal(parseAnswer("abc", "real"), null);
  const ex = {
    kind: "predict",
    fields: [{ key: "e", label: "e", answer: 0.1 + 0.2, format: "real" }],
    traps: [],
  };
  assert.equal(checkPredict(ex, { e: "0.30000000000000004" }).status, "ok");
  assert.equal(checkPredict(ex, { e: "0.31" }).status, "wrong");
  assert.equal(checkPredict(ex, { e: "" }).status, "notice");
});

test("çıktı alıştırması: satır, boşluk ve tuzak açıklamaları", () => {
  const ex = {
    kind: "output",
    expected: ["3 dk 25 sn", "Bitti"],
    traps: [{ output: ["3.4 dk"], message: "TUZAK" }],
  };
  assert.deepEqual(outputLines("a  \r\nb\n\n"), ["a", "b"]);
  assert.equal(checkOutput(ex, "3 dk 25 sn\nBitti\n").status, "ok");
  assert.equal(checkOutput(ex, "3.4 dk").message, "TUZAK");
  assert.match(checkOutput(ex, "3dk25sn\nBitti").message, /boşluk/);
  assert.match(checkOutput(ex, "3 dk 25 sn").message, /Satır sayısı/);
  assert.equal(checkOutput(ex, "\n  \n").status, "notice");
});

test("boşluk doldurma: yazım farkı kabul, tırnak içi korunur, tuzak açıklanır", () => {
  assert.equal(normalizeCode("( a+b ) / 2"), normalizeCode("(a + b)/2"));
  assert.notEqual(normalizeCode('"a b"'), normalizeCode('"ab"'));
  assert.notEqual(normalizeCode("const int"), normalizeCode("constint"));
  const ex = {
    kind: "fill",
    code: ["int ort = ___;"],
    accept: [["(a + b) / 2"]],
    answer: ["(a + b) / 2"],
    traps: [{ blank: 0, values: ["a + b / 2"], message: "ÖNCELİK" }],
  };
  assert.equal(checkFill(ex, ["(a+b)/2"]).status, "ok");
  assert.match(checkFill(ex, ["a+b/2"]).message, /ÖNCELİK/);
  assert.equal(checkFill(ex, ["a * 2"]).status, "wrong");
  assert.equal(checkFill(ex, [" "]).status, "notice");
});

test("C08: metinde söylenen satır numarası koddaki satırla aynıdır", async () => {
  const bolumler = async (id) => {
    const l = await CATALOG.find((m) => m.id === id).load();
    return [...l.intro, ...l.details];
  };
  const yer = (b, parca) => b.code.findIndex((s) => s.includes(parca)) + 1;
  const ileti = (await bolumler("cpp.c08-derleyici-iletileri")).find(
    (b) => b.heading === "İletinin parçaları",
  );
  const n = yer(ileti, "<< toplm");
  assert.match(ileti.paragraphs.join(" "), new RegExp(`İleti ${n}\\. satırı`));
  assert.equal(ileti.table.rows[1][1], `(${n})`);
  const durma = (await bolumler("cpp.c08-assert-ve-test")).find(
    (b) => b.heading === "Başarısız assert",
  );
  assert.match(
    durma.paragraphs.join(" "),
    new RegExp(`line ${yer(durma, "assert(")}\\.`),
  );
});
