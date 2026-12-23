// Aynı işi yapan farklı yazımlar (0.9.2). Her kural için doğru sayılması ve sayılmaması gereken örnekler
// birlikte durur. Kuralların gerçek derleyiciyle sınanması: tools/egitim/esdeger-dogrula.mjs.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ayniYanit } from "../../src/lessons/etkilesim/tip.ts";
import { checkFill, checkWrite, parseAnswer } from "../../src/lessons/types.ts";

const soru = (code, accept, ek = {}) => ({
  kind: "fill",
  code: [code].flat(),
  accept: [accept],
  answer: [accept[0]],
  ...ek,
});
const dene = (e, dogru, yanlis) => {
  for (const x of dogru) assert.equal(checkFill(e, [x]).status, "ok", x);
  for (const x of yanlis) assert.notEqual(checkFill(e, [x]).status, "ok", x);
};

test("C++: sayaç artırmanın bütün yazımları komut olarak aynıdır", () => {
  dene(
    soru(["int i = 0;", "___;"], ["i++"]),
    ["i++", "++i", "i += 1", "i = i + 1", "i = 1 + i", "i++;"],
    ["i + 1", "i--", "i += 2", "i =+ 1", "j++", "i++;;"],
  );
  // Değer kullanılıyorsa i++ ile ++i farklıdır.
  dene(
    soru(["int i = 0;", "int a = ___;"], ["i++"]),
    ["i++"],
    ["++i", "i += 1"],
  );
  dene(
    soru("for (___) {", ["int i = 0; i < 5; i++"]),
    ["int i = 0; i <= 4; ++i", "int i{0}; 5 > i; i += 1", "int i=0;i<5;i=i+1"],
    [
      "int i = 0; i <= 5; i++",
      "int i = 1; i < 5; i++",
      "int i = 0; i < 5; i--",
      "int i = 0, i < 5, i++",
    ],
  );
});

test("C++: std:: yalnız ad alanı açıldıysa yazılmayabilir", () => {
  const satir = '___ << "a";';
  const kabul = ["std::cout"];
  dene(soru(satir, kabul), ["std::cout"], ["cout", "Cout", "std::cin"]);
  assert.match(checkFill(soru(satir, kabul), ["cout"]).message, /std::/);
  dene(
    soru(["using namespace std;", satir], kabul),
    ["cout", "std::cout"],
    ["cin"],
  );
  dene(soru(["using std::cout;", satir], kabul), ["cout"], ["cin"]);
  dene(soru(["using std::cin;", satir], kabul), ["std::cout"], ["cout"]);
});

test("C++: karşılaştırmanın yönü değişebilir, sınırı değişemez", () => {
  dene(
    soru(["int x = 3;", "if (___) {"], ["x >= 5 && x < 10"]),
    ["5 <= x && 10 > x", "x > 4 && x <= 9", "(x >= 5) && (x < 10)"],
    ["x > 5 && x < 10", "x >= 5 || x < 10", "5 >= x && x < 10"],
  );
  // Ondalıklı sayıda x > 4 ile x >= 5 aynı değildir.
  dene(
    soru(["double x = 3;", "if (___) {"], ["x >= 5"]),
    ["5 <= x"],
    ["x > 4"],
  );
  dene(
    soru("return ___;", ["a < 0 ? -a : a"]),
    ["a >= 0 ? a : -a", "0 > a ? -a : a"],
    ["a < 0 ? a : -a", "a > 0 ? -a : a"],
  );
});

test("C++: metin içindeki boşluk ve sıra korunur", () => {
  dene(
    soru("std::cout << ___;", ['"a b"']),
    ['"a b"', ' "a b" '],
    ['"ab"', '"a  b"', "'a b'", '"A b"'],
  );
  dene(
    soru('std::cout << "a" << ___;', ['"\\n"']),
    ["'\\n'", "std::endl"],
    ["endl", '"n"', '"\\t"'],
  );
  dene(
    soru(["std::string a, b;", "auto c = ___;"], ["a + b"]),
    ["a+b"],
    ["b + a"],
  );
});

test("C++: sonuç doğru ama yöntem farklıysa bu söylenir", () => {
  const e = soru("int lira = ___;", ["static_cast<int>(tutar)"]);
  for (const x of ["(int)tutar", "int(tutar)"]) {
    const v = checkFill(e, [x]);
    assert.equal(v.status, "notice", x);
    assert.match(v.message, /^Sonucun doğru\. Bu soruda özellikle/);
  }
  assert.match(checkFill(e, ["tutar"]).message, /çalıştırılmaz/);
});

test("yazarın yanlış saydığı yazım eşdeğerlikle doğru olmaz", () => {
  const e = soru("std::cout << ___;", ["'\\n'"], {
    traps: [{ blank: 0, values: ["std::endl"], message: "TUZAK" }],
  });
  assert.deepEqual(checkFill(e, ["std::endl"]), {
    status: "wrong",
    message: "TUZAK",
  });
});

const tablo = {
  ad: "T",
  sutunlar: [
    { ad: "Stok", tur: "int" },
    { ad: "Fiyat", tur: "decimal(10,2)" },
  ],
  satirlar: [],
};
test("SQL: koşulun eşdeğer yazımları", () => {
  const q = (accept) => soru("WHERE ___;", accept, { sql: true, tablo });
  dene(
    q(["Stok <> 5"]),
    ["stok != 5", "5 <> Stok", "[Stok]<>5", "(Stok <> 5)"],
    ["Stok = 5", "NOT Stok"],
  );
  dene(
    q(["Stok BETWEEN 2 AND 8"]),
    [
      "Stok >= 2 AND Stok <= 8",
      "Stok <= 8 AND 2 <= Stok",
      "Stok > 1 AND Stok < 9",
    ],
    ["Stok BETWEEN 8 AND 2", "Stok > 2 AND Stok < 8", "Stok >= 2 OR Stok <= 8"],
  );
  dene(q(["Fiyat >= 10"]), ["10 <= Fiyat"], ["Fiyat > 9", "Fiyat > 10"]);
  dene(
    q(["Stok IN (1, 2)"]),
    ["Stok IN (2,1)"],
    ["Stok IN (1)", "Stok NOT IN (1, 2)"],
  );
  dene(
    q(["Stok IS NULL"]),
    ["stok is null"],
    ["Stok = NULL", "Stok IS NOT NULL"],
  );
  dene(
    q(["Stok = 1 AND Fiyat > 2"]),
    ["Fiyat > 2 AND Stok = 1", "(Fiyat > 2) AND (Stok = 1)"],
    ["Stok = 1 OR Fiyat > 2"],
  );
});

test("SQL: metin, takma ad ve anahtar sözcükler", () => {
  const q = (kod, accept) => soru(kod, accept, { sql: true });
  dene(
    q("WHERE ___;", ["Sehir = N'Ankara'"]),
    ["sehir = 'Ankara'", "N'Ankara' = Sehir"],
    ["Sehir = N'An kara'", "Sehir = Ankara", 'Sehir = "Ankara"'],
  );
  const v = checkFill(q("WHERE ___;", ["Sehir = N'İzmir'"]), [
    "Sehir = 'İzmir'",
  ]);
  assert.equal(v.status, "wrong");
  assert.match(v.message, /başına|önüne N/);
  dene(
    q("___ Kitap AS k ON 1 = 1", ["LEFT JOIN"]),
    ["left outer join"],
    ["JOIN", "RIGHT JOIN"],
  );
  dene(q("___ B AS b ON 1 = 1", ["INNER JOIN"]), ["JOIN"], ["LEFT JOIN"]);
  dene(
    q("___;", ["ORDER BY Ad"]),
    ["order by Ad asc"],
    ["ORDER BY Ad DESC", "(ORDER BY Ad)"],
  );
  dene(
    q("SELECT ___", ["COUNT(*) AS Adet"]),
    ["COUNT(1) Adet"],
    ["COUNT(Ad) AS Adet", "COUNT(*)"],
  );
  dene(
    q("___", ["SET Stok = Stok - 1"]),
    ["SET Stok -= 1"],
    ["SET Stok = 1 - Stok", "SET Stok =- 1"],
  );
});

test("tahminde sayı tabanı ve ondalık ayırıcı farkı", () => {
  for (const [a, b] of [
    ["0xA5", "A5"],
    ["a5h", "A5"],
    ["0A5h", "A5"],
    ["3434h", "3434"],
    ["0x0B", "000B"],
    ["3,05", "3.05"],
    ["GEÇTİ", "geçti"],
  ])
    assert.ok(ayniYanit(a, b), `${a} ${b}`);
  for (const [a, b] of [
    ["A6", "A5"],
    ["0xA5", "165"],
    ["3,05", "305"],
    ["", "0"],
    ["12 3", "123"],
  ])
    assert.ok(!ayniYanit(a, b), `${a} ${b}`);
});

test("C++: satır, kapsam, işlem sırası ve ayrı belirteçler", () => {
  dene(
    soru(["int i=1;", "int n =", "___;"], ["i++"]),
    ["i++"],
    ["++i", "i += 1"],
  );
  dene(
    soru(["int i=1;", "___;"], ["i++"]),
    ["i =\ni + 1"],
    ["i + +", "i + = 1", "+ +i"],
  );
  dene(soru("if (___)", ["x || y && z"]), ["x || y && (z)"], ["(x || y) && z"]);
  dene(soru("if (___)", ["x == 5"]), ["5==x"], ["5 = = x", "x=5"]);
  dene(
    soru(["int x=1;", "if (___)"], ["x < 9"]),
    ["8 >= x"],
    ["x <= 08", "x <= 010"],
  );
  for (const once of [
    "// using namespace std;",
    "{ using std::cout; }",
    "using namespace std; int cout=0;",
  ]) {
    dene(
      soru([once, "___ << 1;", "using namespace std;"], ["std::cout"]),
      [],
      ["cout"],
    );
  }
  dene(
    soru(["using namespace std;", "cout << ___;"], ['"std::cout"']),
    [],
    ['"cout"'],
  );
});

test("SQL: gruplama, NULL, satır çokluğu ve sıra korunur", () => {
  const q = (s) => soru("WHERE ___;", [s], { sql: true });
  dene(
    q("A=1 OR B=2 AND C=3"),
    ["a=1\nor c=3 and b=2"],
    ["(A=1 OR B=2) AND C=3"],
  );
  dene(q("Stok IS NULL"), [], ["Stok IS [NULL]", "NULL = Stok"]);
  dene(q("Stok <> 5"), [], ["Stok < > 5"]);
  dene(
    soru("___", ["SELECT TOP (3) Ad FROM T"], { sql: true }),
    ["select top 3 ad from t"],
    ["SELECT TOP (3 Ad FROM T", "SELECT TOP3 Ad FROM T"],
  );
  dene(
    soru("___", ["SELECT Ad FROM T ORDER BY Ad"], { sql: true }),
    [],
    [
      "SELECT DISTINCT Ad FROM T ORDER BY Ad",
      "SELECT Ad FROM T ORDER BY Ad DESC",
    ],
  );
});

test("8086: değer eşit olsa da taşıma bayrağı farklı olabilir", () => {
  for (const x of ["165", "0A5h", "0xA5", "10100101b", "0b10100101"])
    assert.equal(parseAnswer(x), 165);
  const e = {
    code: [""],
    blanks: [0],
    allowed: ["INC", "ADD"],
    tests: [{ init: { AX: 1, CF: 1 }, expect: { AX: 2, CF: 1 } }],
  };
  assert.equal(checkWrite(e, ["inc ax"]).status, "ok");
  assert.equal(checkWrite(e, ["ADD AX,1"]).status, "wrong");
});

test("Boşluk dışındaki işlemler ve kullanıcı tanımlı türler", () => {
  dene(soru("if (a && ___)", ["(b || c)"]), ["(b||c)"], ["b || c"]);
  dene(soru(["Sayac i;", "___;"], ["i++"]), ["i++"], ["++i", "i += 1"]);
  dene(
    soru("WHERE ___ AND C=1", ["(A=1 OR B=2)"], { sql: true }),
    ["(a=1 or b=2)"],
    ["a=1 or b=2"],
  );
});
