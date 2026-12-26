import assert from "node:assert/strict";
import { test } from "node:test";
import {
  desteklenmeyenler,
  girdiOkumuyor,
  hedefOnerisi,
  yapilar,
  yazimNotlari,
} from "../../src/cpplab/yapi.ts";
import { UYGULAMALAR } from "../../src/uygulamalar/cpp.ts";

const y = (k) => [...yapilar(k)].sort().join(" ");

test("döngü türleri birbirinden ayrılır", () => {
  assert.equal(y("for (int i = 0; i < 3; i++) x();"), "for");
  assert.equal(y("for (int x : v) x++;"), "aralikFor");
  assert.equal(y("while (n > 0) n--;"), "while");
  assert.equal(y("do { n--; } while (n > 0);"), "doWhile");
  assert.equal(y("if (a) { b(); } while (n) { n--; }"), "if while");
});

test("yorumda ve yazıda geçen sözcükler yapı sayılmaz", () => {
  assert.equal(
    y('// for (;;)\nstd::cout << "while (true)"; /* switch ( */'),
    "",
  );
});

test("fonksiyon, sınıf ve kitaplık yapıları bulunur", () => {
  assert.equal(y("int main() { return 0; }"), "");
  assert.equal(
    y("int kare(int x) { return x * x; }\nint main() {}"),
    "fonksiyon",
  );
  assert.equal(
    y("void ekle(std::vector<int>& v) {}"),
    "fonksiyon referans vector",
  );
  assert.equal(y("class A { int x; };"), "class");
  assert.equal(y("enum class Renk { kirmizi };"), "enum");
  assert.equal(y("int d[3] = {1, 2, 3};"), "dizi");
  assert.equal(
    y("sort(v.begin(), v.end(), [](int a, int b) { return a > b; });"),
    "lambda sort",
  );
  assert.equal(y("else if (x) { y(); }"), "if");
});

test("hedef yapı kullanılmadıysa öneri, kullanıldıysa sessizlik", () => {
  const c = {
    dersler: ["cpp.c05-for-dongusu"],
    cozum: "for (int i = 0; i < 3; i++) {}",
    alternatif: "for (int i = 3; i > 0; i--) {}",
  };
  assert.match(
    hedefOnerisi("int i = 0; while (i < 3) i++;", c),
    /^Bu çalışmada for döngüsünü kullanmayı öğreniyoruz\. Aynı çözümü for ile de dene\.$/,
  );
  assert.equal(hedefOnerisi("for (int i = 0; i != 3; ++i) {}", c), null);
  // Başka yol olarak verilen kod da kullanmıyorsa yapı zorunlu bir hedef değildir.
  assert.equal(hedefOnerisi("", { ...c, alternatif: "while (n) n--;" }), null);
  assert.equal(hedefOnerisi("", { ...c, dersler: [] }), null);
  for (const u of UYGULAMALAR) {
    const h = {
      dersler: u.dersler.map(([id]) => id),
      cozum: u.cozum.join("\n"),
      alternatif: u.alternatif.kod.join("\n"),
    };
    assert.equal(hedefOnerisi(h.cozum, h), null, u.id);
    assert.equal(hedefOnerisi(h.alternatif, h), null, u.id);
    assert.doesNotMatch(
      hedefOnerisi("", h) ?? "",
      /mayı kullanmayı|meyi kullanmayı/,
    );
  }
});

test("geçerli yazımlar hata gibi gösterilmez", () => {
  assert.match(
    yazimNotlari("using namespace std;\ncout << 1;")[0],
    /geçerlidir/,
  );
  assert.match(yazimNotlari("using std::cout;")[0], /aynı sonucu verir/);
  assert.match(
    yazimNotlari("for (int i = 0; i < 3; i = i + 1) {}")[0],
    /aynı işi görür/,
  );
  assert.match(
    yazimNotlari('std::cout << 1 << std::endl << "a\\n";')[0],
    /İkisi de satır atlatır/,
  );
  assert.deepEqual(yazimNotlari("std::cout << 1;"), []);
});

test("laboratuvarda bulunmayan özellikler satırıyla söylenir", () => {
  const f = (k) => desteklenmeyenler(k).map((x) => `${x.satir}:${x.baslik}`);
  assert.deepEqual(
    f('#include <bits/stdc++.h>\nint main() { system("pause"); }'),
    ["1:bits/stdc++.h bulunamaz", "2:system() çalışmaz"],
  );
  assert.equal(f("#include <windows.h>").length, 1);
  assert.equal(f("#include <thread>\nstd::thread t(f);").length, 2);
  assert.deepEqual(f('// system("x")\nstd::cout << "system(";'), []);
  // Hazır çözümlerin hiçbiri desteklenmeyen özellik içermez.
  for (const u of UYGULAMALAR)
    assert.deepEqual(f(u.cozum.join("\n")), [], u.id);
});

test("girdi okumayan program fark edilir", () => {
  assert.equal(girdiOkumuyor('int main() { std::cout << "cin"; }'), true);
  assert.equal(girdiOkumuyor("int x; std::cin >> x;"), false);
  for (const u of UYGULAMALAR)
    if (u.id !== "cpp.uygulama.menu-panosu")
      assert.equal(girdiOkumuyor(u.cozum.join("\n")), false, u.id);
});
