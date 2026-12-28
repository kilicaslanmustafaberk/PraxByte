/** Ayarlarda arama (0131, U07). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { AYARLAR, ayarAra, SECTIONS } from "../../src/app/ayarArama.ts";

const bolumler = (m) => ayarAra(m).map((x) => x.bolum);

test("ayar arama: boş arama bütün bölümleri, uymayan sözcük hiçbirini verir", () => {
  assert.deepEqual(bolumler("  "), Object.keys(SECTIONS));
  assert.deepEqual(bolumler("zzz"), []);
});

test("ayar arama: Türkçe harf ve büyüklük farkı aranmaz", () => {
  for (const m of ["hareketleri azalt", "HAREKETLERİ AZALT", "azalt hareket"])
    assert.deepEqual(ayarAra(m), [
      { bolum: "access", ayarlar: ["Hareketleri azalt"] },
    ]);
  assert.deepEqual(bolumler("cop kutusu"), ["notes"]);
  assert.deepEqual(bolumler("yapay zeka"), ["yapayzeka"]);
  assert.deepEqual(bolumler("yazı boyutu"), ["editor", "access"]);
});

test("ayar arama: penceredeki her ayar adı dizindedir", () => {
  const kaynak = readFileSync(
    new URL("../../src/app/SettingsDialog.tsx", import.meta.url),
    "utf8",
  );
  const adlar = [
    ...kaynak.matchAll(
      /<(?:Toggle|Choice(?:<\w+>)?|Field)\s+(?:label|legend)=\{cev\("([^"]+)"\)\}/g,
    ),
  ].map((x) => x[1]);
  assert.ok(adlar.length > 25, `${adlar.length} ad bulundu`);
  const dizin = new Set(Object.values(AYARLAR).flat());
  assert.deepEqual(
    adlar.filter((x) => !dizin.has(x)),
    [],
  );
});
