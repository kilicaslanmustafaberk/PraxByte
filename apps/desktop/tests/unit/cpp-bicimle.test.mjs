/** C++ girinti düzeltme (0.9.6): örnekler değişmez, bozulan girinti geri gelir, kodun kendisi aynı kalır. */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { cppBicimle } from "../../src/cpplab/cppBicimle.ts";

const KLASOR = new URL("../../../../crates/cpplab/ornekler/", import.meta.url);
const ORNEKLER = readdirSync(KLASOR)
  .filter((a) => /\.(cpp|hpp|h)$/.test(a))
  .map((a) => [
    a,
    readFileSync(new URL(a, KLASOR), "utf8").replace(/\r\n/g, "\n"),
  ]);

test("laboratuvar örnekleri değişmez; girintisi silinen örnek hizasını geri alır", () => {
  assert.ok(ORNEKLER.length >= 70);
  let satir = 0;
  let farkli = 0;
  for (const [ad, s] of ORNEKLER) {
    assert.equal(cppBicimle(s), s, ad);
    const duz = cppBicimle(s.replace(/^[ \t]+/gm, ""));
    assert.equal(duz.replace(/\s/g, ""), s.replace(/\s/g, ""), ad);
    assert.equal(cppBicimle(duz), duz, ad);
    const l = duz.split("\n");
    s.split("\n").forEach((x, i) => {
      satir++;
      if (x !== l[i]) farkli++;
    });
  }
  // Yalnız elle hizalanmış uzun ifadelerin devam satırları ayrılabilir.
  assert.ok(farkli / satir < 0.01, `${farkli}/${satir}`);
});

test("ayraçsız gövde, switch, sınıf ve bozuk ayraç", () => {
  assert.equal(
    cppBicimle("int f() {\nif (a)\nfor (;;)\nx();\ny();\n}"),
    "int f() {\n    if (a)\n        for (;;)\n            x();\n    y();\n}\n",
  );
  assert.equal(
    cppBicimle("switch (x) {\ncase 1:\na();\nbreak;\ndefault:\nb();\n}\n"),
    "switch (x) {\n    case 1:\n        a();\n        break;\n    default:\n        b();\n}\n",
  );
  assert.equal(
    cppBicimle("class A {\npublic:\nint n = 0;\n};"),
    "class A {\npublic:\n    int n = 0;\n};\n",
  );
  assert.equal(cppBicimle("}\n}\nint a;"), "}\n}\nint a;\n");
});

test("metin, yorum, ham metin ve önişlemci satırı korunur", () => {
  const ham = 'auto s = R"(\n   { içerik\n )";\nint a;\n';
  assert.equal(cppBicimle(ham), ham);
  assert.equal(
    cppBicimle(
      "void f() {\n// { sayılmaz\ng(\"}\");\nchar c = '{';\n#define X 1\n}\n",
    ),
    "void f() {\n    // { sayılmaz\n    g(\"}\");\n    char c = '{';\n#define X 1\n}\n",
  );
  assert.equal(
    cppBicimle("int n = 1'000;\nint m;\n"),
    "int n = 1'000;\nint m;\n",
  );
});
