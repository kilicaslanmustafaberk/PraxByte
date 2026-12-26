import assert from "node:assert/strict";
import test from "node:test";
import {
  bitmeyenDongu,
  calismaYardimi,
  girdiUyusmazligi,
  TUZAK_DERSI,
} from "../../src/cpplab/calismaYardimi.ts";
import { HATA_REHBERI, HATIRLA } from "../../src/cpplab/hataRehberi.ts";
import { TUZAK_NEDENLERI } from "../../src/cpplab/tuzak.ts";
import type { CalismaSonucu } from "../../src/cpplab/types.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";

const sonuc = (ek: Partial<CalismaSonucu>): CalismaSonucu => ({
  oturum: 1,
  istek: 1,
  durum: "bitti",
  cikis: 0,
  stdout: "",
  stderr: "",
  sureMs: 1,
  tepeBellek: 1,
  tuzak: null,
  ...ek,
});
const ana = (g: string) => `#include <iostream>\nint main() {\n${g}\n}\n`;

test("bitmeyen döngü yalnız açık durumlarda satırıyla bulunur", () => {
  for (const [g, satir, neden] of [
    ["while (true) { std::cout << 1; }", 3, "hepDogru"],
    ["for (;;) { }", 3, "hepDogru"],
    ["int i = 0;\nwhile (i < 5) { std::cout << i; }", 4, "degismiyor"],
    ["int i = 0;\nwhile (i < 5);\ni++;", 4, "bosGovde"],
    [
      "int n = 5, i = 0;\nfor (i = 0; n > 0; i++) { std::cout << i; }",
      4,
      "degismiyor",
    ],
  ] as const)
    assert.deepEqual(bitmeyenDongu(ana(g)), { satir, neden }, g);
});

test("biten ya da belirsiz döngü suçlanmaz", () => {
  for (const g of [
    "for (int i = 0; i < 5; i++) { std::cout << i; }",
    "int i = 0; while (i < 5) i++;",
    "int i = 0; while (i < 5) { i = i + 1; }",
    "int i = 5; while (i) { --i; }",
    "while (true) { if (std::cin.fail()) break; }",
    "int x; while (std::cin >> x) { }",
    "int x = 1; while (x != 0) { std::cin >> x; }",
    "int x = 1; while (x < 9) { artir(x); }",
    "int x = 1; do { x++; } while (x < 5);",
    "std::vector<int> v; while (v.size() < 3) { v.push_back(1); }",
    '// while (true) { }\nstd::cout << "while (true) { }";',
  ])
    assert.equal(bitmeyenDongu(ana(g)), null, g);
});

test("sayı beklerken yazılan metin, yalnız sırası belli okumada bildirilir", () => {
  const k = ana("int yas;\nstd::string ad;\nstd::cin >> ad >> yas;");
  assert.deepEqual(girdiUyusmazligi(k, "Ali yirmi\n"), {
    satir: 5,
    ad: "yas",
    tur: "int",
    yazilan: "yirmi",
  });
  assert.equal(girdiUyusmazligi(k, "Ali 20\n"), null);
  assert.equal(girdiUyusmazligi(k, "Ali"), null);
  assert.equal(girdiUyusmazligi(ana("double x; std::cin >> x;"), "3.5"), null);
  assert.equal(
    girdiUyusmazligi(ana("int x; while (std::cin >> x) { }"), "a"),
    null,
  );
});

test("yardım olasılığı kesin neden gibi söylemez", () => {
  const y = calismaYardimi(
    sonuc({ durum: "cpuSiniri" }),
    ana("int i = 0;\nwhile (i < 5) { }"),
    "",
  );
  assert.equal(y?.satir, 4);
  assert.match(y?.oneri ?? "", /olabilir/);
  assert.match(
    calismaYardimi(sonuc({ durum: "ciktiSiniri" }), ana(""), "")?.oneri ?? "",
    /olabilir/,
  );
  const v = calismaYardimi(sonuc({}), ana("double x;\nstd::cin >> x;"), "3,5");
  assert.match(v?.baslik ?? "", /olabilir/);
  assert.match(v?.oneri ?? "", /nokta bekler/);
  assert.equal(calismaYardimi(sonuc({}), ana("int x;"), "abc"), null);
  assert.equal(calismaYardimi(sonuc({ durum: "iptal" }), ana(""), ""), null);
});

test("ders bağlantıları ve hatırlatmalar var olan kayıtlara gider", () => {
  const dersler = new Set(CATALOG.map((d) => d.id));
  for (const n of TUZAK_NEDENLERI)
    assert.ok(dersler.has(TUZAK_DERSI[n] ?? ""), n);
  for (const id of Object.keys(HATIRLA))
    assert.ok(
      HATA_REHBERI.some((m) => m.id === id),
      id,
    );
});
