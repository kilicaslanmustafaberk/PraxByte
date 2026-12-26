import assert from "node:assert/strict";
import { test } from "node:test";
import { diziAnlatimi, diziGozlemi } from "../../src/lessons/diziGozlemi.ts";

const g = (kod, satir, dil = "cpp") => diziGozlemi(kod, satir, dil);
test("vector ve sabit indis gerçek sayılarla anlatılır", () => {
  const x = g(
    "std::vector<int> v{1, 2, 3};\nint i = 7;\nstd::cout << v[i];",
    3,
  );
  assert.deepEqual(x, { kap: "v", uzunluk: 3, indis: "i", deger: 7 });
  const m = diziAnlatimi(x, "cpp");
  assert.match(m.neden, /3 eleman var.*0, 1 ve 2.*i değişkeni 7 olduğu için/);
  assert.match(m.duzeltme, /i < 3/);
});
test("C dizisi, #define ve döngü sınırı okunur", () => {
  assert.equal(g('int v[3] = {1,2,3};\nprintf("%d", v[3]);', 2, "c").deger, 3);
  const k =
    "#define N 5\nint a[N];\nfor (int i = 0; i <= N; i++)\n    a[i] = i;";
  assert.deepEqual(g(k, 4, "c").dongu, { kosul: "i <= N", dogru: "i < 5" });
  const s =
    "std::vector<int> v = {1,2};\nfor (int i = 0; i <= v.size(); ++i)\n  std::cout << v[i];";
  assert.equal(g(s, 3).dongu.dogru, "i < v.size()");
  assert.equal(
    g("const a = [1, 2];\nconsole.log(a[2].ad);", 2, "javascript").uzunluk,
    2,
  );
});
test("emin olunamayan durumda değer uydurulmaz", () => {
  // Boyu değişen, girdiyle gelen, iki kez tanımlanan ve sınır içinde kalan durumlar.
  assert.equal(
    g("std::vector<int> v{1};\nv.push_back(2);\nint i = 7;\nv[i];", 4),
    null,
  );
  assert.equal(g("int v[3];\nint i = 0;\nstd::cin >> i;\nv[i] = 1;", 4), null);
  assert.equal(g("int v[3];\nint i = 7;\ni--;\nv[i] = 1;", 4), null);
  assert.equal(
    g("int v[3];\nvoid f(){ int v[9]; }\nint i = 7;\nv[i] = 1;", 4),
    null,
  );
  assert.equal(g("int v[3];\nint i = 2;\nv[i] = 1;", 3), null);
  assert.equal(g('int v[3];\nscanf("%d", &i);\nv[i] = 1;', 3, "c"), null);
  assert.equal(g("// int v[3]; int i = 7;\nv[i] = 1;", 2), null);
  assert.equal(g("int v[3];", 1), null);
});
