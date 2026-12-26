import assert from "node:assert/strict";
import { test } from "node:test";
import { csvTablosu, dosyaYolu } from "../../src/pylab/veri.ts";

test("dosya yolu sanal klasörün dışına çıkmaz; Türkçe ad korunur", () => {
  assert.equal(dosyaYolu("öğrenci listesi.csv"), "öğrenci_listesi.csv");
  assert.equal(dosyaYolu("../../gizli.txt"), "gizli.txt");
  assert.equal(dosyaYolu("C:\\Windows\\a.txt"), "C_/Windows/a.txt");
  assert.equal(dosyaYolu("veri/2026/./not.json"), "veri/2026/not.json");
  assert.equal(dosyaYolu(".."), "");
});

test("CSV: tırnaklı virgül, çift tırnak, Windows satır sonu ve boş satır", () => {
  assert.deepEqual(
    csvTablosu('ad,not\r\n"Kaya, Ada","iyi ""A"""\r\n\r\nBora,\r\n'),
    [
      ["ad", "not"],
      ["Kaya, Ada", 'iyi "A"'],
      ["Bora", ""],
    ],
  );
  assert.deepEqual(csvTablosu(""), []);
});
