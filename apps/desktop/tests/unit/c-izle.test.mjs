/** C ve C++ adım izleyicisi (0.9.9): kaynak dönüşümü ve kayıt çözümü. Gerçek derleyici denetimi c-izle-dogrula.mjs'dedir. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { cIzCoz } from "../../src/bellek/cIzCoz.ts";
import { izliC } from "../../src/bellek/cIzle.ts";
import { cppIzCoz } from "../../src/bellek/cppIzCoz.ts";
import { izliCpp } from "../../src/bellek/cppIzle.ts";

const govde = (s) => s.slice(s.indexOf('#line 1 "main.cpp"\n') + 19);
const e = (s) => `\u0001${s}\u0002`;

test("dönüşüm satır sayısını ve öğrencinin metnini korur; ayraçsız gövde ayrılmaz", () => {
  const kod =
    '#include <stdio.h>\nint kare(int x) {\n    return x * x; // {\n}\nint main(void) {\n    int t = 0;\n    for (int i = 0; i < 3; i++)\n        if (i % 2) t += kare(i);\n        else t--;\n    printf("%d }\\n", t);\n    return 0;\n}\n';
  const y = govde(izliC(kod));
  assert.equal(y.split("\n").length, kod.split("\n").length);
  assert.match(y, /for \(int i = 0;.*iz\(7, 2\), i < 3; i\+\+\)/);
  assert.match(
    y.split("\n")[7],
    /\{ iz\(8, 2\); if \(i % 2\) \{ iz\(8, 2\); t/,
  );
  assert.match(y.split("\n")[8], /else \{ iz\(9, 2\); t--; \}/);
  assert.match(y, /printf\("%d \}\\n", t\)/);
});

test("izlenemeyen yazımın nedeni ve satırı söylenir", () => {
  const dene = (kod, neden, satir) =>
    assert.throws(
      () => izliC(kod),
      (h) => h.message === neden && h.satir === satir,
    );
  dene("int main(void) {\n goto son;\nson:\n return 0;\n}", "goto", 2);
  dene("int main(void) {\n#ifdef A\n int x;\n#endif\n}", "kosulluDerleme", 2);
  dene("int topla(int a) { return a; }", "mainYok", null);
  dene("int main(void) {\n if (1) {\n}", "ayrac", 1);
});

test("C kaydı: baytlar türüne göre okunur; işaretçi, struct, heap ve bellek hataları", () => {
  const { adimlar, cikti, sinir } = cIzCoz(
    e("E|Tstruct D;8|Adeger;int;0;4;0|Asonraki;struct D *;4;4;0") +
      e("E|C") +
      e("E|Cmain") +
      e("E|V0;n;int;1000;4;0") +
      e("E|V1;p;struct D *;1004;4;0") +
      e("E|V2;d;double[];1008;16;0") +
      `${e("S5;3|v0;0;feffffff|v1;0;d0070000|v2;0;000000000000f83fa5a5a5a5a5a5a5a5|H0;2000;8|h0;0;0500000000000000")}selam\n` +
      e("S6;3|v0;0;07|F0") +
      e("S7;3|X0") +
      e("S8;3|Dint;2a000000") +
      e("L"),
  );
  assert.equal(cikti, "selam\n");
  assert.equal(sinir, true);
  const [a, b, c, d] = adimlar;
  assert.deepEqual(
    a.c[0].l.map((x) => x.deger),
    ["-2", "", ""],
  );
  assert.equal(a.c[0].l[1].ok, "h1");
  assert.deepEqual(
    a.c[0].l[2].ic.map((x) => x.deger),
    ["1.5", "?"],
  );
  assert.deepEqual(
    a.k[0].ic.map((x) => [x.ad, x.deger]),
    [
      ["deger", "5"],
      ["sonraki", "NULL"],
    ],
  );
  assert.equal(b.c[0].l[0].deger, "-249");
  assert.equal(b.o, "selam\n");
  assert.equal(b.k[0].bos, true);
  assert.deepEqual(c.uyari, ["ciftFree", 1]);
  assert.equal(d.d, "42");
});

test("yarıda kalan kayıt atılır; programın çıktısı kaybolmaz", () => {
  const r = cIzCoz(`ilk${e("E|Cmain")}${e("S1;0")}son\u0001S2;0|v0`);
  assert.equal(r.cikti, "ilkson");
  assert.equal(r.adimlar.length, 1);
});

test("C++ dönüşümü: sınıf alanları, aralıklı for, başvuru ve try; şablon olduğu gibi kalır", () => {
  const kod =
    "#include <iostream>\n#include <vector>\nclass Hesap {\n    double bakiye = 0;\npublic:\n    void yatir(double t) {\n        bakiye += t;\n    }\n};\ntemplate <typename T>\nT buyuk(T a, T b) {\n    return a > b ? a : b;\n}\nint main() {\n    std::vector<int> v{1, 2};\n    int &r = v[0];\n    for (int x : v) std::cout << x;\n    try {\n        throw 1;\n    } catch (int k) {\n        r = k;\n    }\n    return 0;\n}\n";
  const y = govde(izliCpp(kod));
  const s = y.split("\n");
  assert.equal(s.length, kod.split("\n").length);
  assert.match(
    y,
    /friend void iz_alanlar\(const Hesap &iz_x, IzF iz_f\) \{ iz_f\("bakiye", iz_x\.bakiye\)/,
  );
  assert.match(
    s[5],
    /Cerceve iz_k\("yatir"\); pbiz::var\(0, "\*this", "Hesap", \*this\);pbiz::var\(1, "t"/,
  );
  assert.equal(s[11], "    return a > b ? a : b;");
  assert.match(s[14], /pbiz::var\(0, "v", "vector<int>", v\)/);
  assert.match(s[15], /pbiz::var\(1, "r", "int &", r\)/);
  assert.match(s[16], /for \(int x : v\) \{ pbiz::var\(2, "x", "int", x\);/);
  assert.match(s[19], /pbiz::var\(2, "k", "int", k\);/);
});

test("C++ kaydı: metin, liste, başvuru ve heap kutusu", () => {
  const { adimlar } = cppIzCoz(
    e("E|C") +
      e("E|Cmain") +
      e("E|V0;ad;string;100") +
      e("E|V1;r;string &;100") +
      e("E|V2;v;vector<int>;120") +
      e("E|V3;p;int *;140") +
      e(
        'S9;4|v0;="a%7cb"|v1;="a%7cb"|v2;[0\u001f500\u001f=7\u001e1\u001f504\u001f=8\u001e|v3;*900|K900;8;[0\u001f900\u001f=1\u001e1\u001f904\u001f=?\u001e|k900,',
      ) +
      e("S10;4|k|v3;=nullptr") +
      e("P"),
  );
  const [a, b] = adimlar;
  const l = a.c[0].l;
  assert.equal(l[0].deger, '"a|b"');
  assert.equal(l[1].ok, "v0");
  assert.deepEqual(
    l[2].ic.map((x) => x.deger),
    ["7", "8"],
  );
  assert.equal(l[3].ok, "h1");
  assert.deepEqual(
    a.k[0].ic.map((x) => x.deger),
    ["1", "?"],
  );
  assert.equal(b.k.length, 0);
  assert.equal(b.c[0].l[3].deger, "nullptr");
});
