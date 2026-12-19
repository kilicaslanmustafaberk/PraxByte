// İzleme ölçüm planının regresyon testleri (0.7.1C). Derleyici gerektirmez: programın geçtiği
// satırlar elle verilir. Derleyiciyle aynı örnekler: node tools/egitim/cpp-dogrula.mjs --oz-sinama
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkTrace,
  measurable,
  planTrace,
  readHits,
} from "../../../../tools/egitim/cpp-izleme.mjs";
import { SELF_TEST } from "../../../../tools/egitim/cpp-oz-sinama.mjs";

const same = (a, b) => String(a).replace(/^'(.*)'$/, "$1") === b;

/** Programın gerçekte geçtiği satırlardan, ölçüm satırlarının yazacağı sırayı üretir. */
function run(plan, path, values = {}) {
  return path
    .filter((line) => plan.probes.has(line))
    .map((line) => ({ line, values: values[line] ?? {} }))
    .map(
      (h) =>
        `@@L${h.line}${Object.entries(h.values)
          .map(([k, v]) => ` ${k}=${v}`)
          .join("")}`,
    )
    .join("\n");
}

const fixture = (name) => SELF_TEST.find((t) => t.where.includes(name)).trace;
// IF_CODE gerçek yolu (puan = 72): 3, 4, 5 (yanlış), 7 (doğru), 8, 12.
const IF_PATH = [3, 4, 7, 8, 12];
const IF_VALUES = {
  3: { puan: 72 },
  4: { puan: 72, harf: "F" },
  7: { puan: 72, harf: "F" },
  8: { puan: 72, harf: "B" },
  12: { puan: 72, harf: "B" },
};

test("doğru else if izlemesi geçer", () => {
  const plan = planTrace(fixture("doğru else if"));
  assert.deepEqual(
    checkTrace(plan.expected, readHits(run(plan, IF_PATH, IF_VALUES)), same),
    [],
  );
});

test("koşulu yanlış if satırı ölçülmez ama girilirse yakalanır", () => {
  const t = fixture("doğru else if");
  assert.equal(
    measurable(t.code, t.steps, 3),
    false,
    "if (puan >= 85) yanlış: blok çalışmaz",
  );
  assert.equal(
    measurable(t.code, t.steps, 4),
    true,
    "else if (puan >= 70) doğru: blok çalışır",
  );
  // Tabloya göre girilmeyen bloğa da ölçüm konur; orada ölçüm gelmemelidir.
  assert.ok(planTrace(t).probes.has(5));
});

for (const name of ["yanlış dal", "girilmeyen bloğa", "girilen blok atlanmış"])
  test(`kasıtlı hata yakalanır: ${name}`, () => {
    const plan = planTrace(fixture(name));
    const errors = checkTrace(
      plan.expected,
      readHits(run(plan, IF_PATH, IF_VALUES)),
      same,
    );
    assert.ok(
      errors.some((e) => e.includes("izleme yolu farklı")),
      errors.join("; "),
    );
  });

test("eksik tur yakalanır", () => {
  const plan = planTrace(fixture("eksik tur"));
  // Gerçek yol: 3, 3 tur (4, 5), 7.
  const errors = checkTrace(
    plan.expected,
    readHits(run(plan, [3, 4, 5, 4, 5, 4, 5, 7])),
    () => true,
  );
  assert.ok(errors.some((e) => e.includes("izleme yolu farklı")));
});

test("break, continue, return ve switch başı ölçülmez; do-while kuyruğu yalnız çıkışta", () => {
  const code = [
    "switch (x) {",
    "break;",
    "continue;",
    "return 0;",
    "} while (i < 3);",
    "x = 1;",
  ];
  const st = (line) => ({ line, vars: {}, out: [], note: "" });
  for (const k of [0, 1, 2, 3])
    assert.equal(measurable(code, [st(k), st(5)], 0), false);
  assert.equal(
    measurable(code, [st(4), st(0)], 0),
    false,
    "geri dönüş: ölçüm çalışmaz",
  );
  assert.equal(
    measurable(code, [st(4), st(5)], 0),
    true,
    "çıkış: ölçüm çalışır",
  );
});

test("temsili adres ve belirsiz değer ölçülmez", () => {
  const t = {
    code: ["int main() {", "int x = 5;", "int* p = &x;", "}"],
    steps: [
      { line: 1, vars: { x: "5" }, out: [], note: "" },
      { line: 2, vars: { x: "5", p: "0x1000 (temsili)" }, out: [], note: "" },
    ],
  };
  const plan = planTrace(t);
  assert.deepEqual(plan.expected[1].vars, { x: "5" });
  assert.ok(!plan.probes.get(2)[0].includes("p="));
});
