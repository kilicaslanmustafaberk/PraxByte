// T-SQL betiğinin adım açıklamaları ve elle yazılmış örnekler (0137).
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { akis, tek } from "../../src/lessons/tsql/akis.ts";
import { VERITABANLARI } from "../../src/lessons/tsql/veri.ts";

test("içteki COMMIT değişiklikleri kalıcı göstermez, dıştaki gösterir", () => {
  const notlar = akis([
    tek("basla"),
    tek("basla"),
    tek("onayla"),
    tek("onayla"),
  ]).adimlar.map((a) => a.not);
  assert.equal(notlar.length, 4);
  assert.match(notlar[2], /@@TRANCOUNT 1.*henüz kalıcı değil/);
  assert.equal(notlar[3], "Değişiklikler kalıcı oldu.");
});

test("ders anlatımındaki örnekler hazır tabloların kimlik sütununa elle değer yazmaz", async () => {
  // …Id biçimindeki birincil anahtar IDENTITY'dir (tools/sqlserver/ortak.mjs); elle değer 544 hatası verir.
  const kimlik = new Map();
  for (const t of Object.values(VERITABANLARI).flat(3)) {
    const tablo = t?.sutunlar ? [t] : (t?.tablolar ?? []);
    for (const x of tablo) {
      const s = x.sutunlar.find((c) => c.anahtar === "PK");
      if (s?.ad.endsWith("Id")) kimlik.set(x.ad, s.ad);
    }
  }
  assert.ok(kimlik.has("StokHareketi") && kimlik.has("SiparisDetay"));
  const hatali = [];
  let denetlenen = 0;
  for (const m of CATALOG.filter((x) => x.course.id === "tsql")) {
    const ders = await m.load();
    for (const b of [...ders.intro, ...ders.details]) {
      const kod = [b.code].flat().filter(Boolean).join("\n");
      if (kod) denetlenen++;
      if (/IDENTITY_INSERT/i.test(kod)) continue;
      for (const [, ad, sutun] of kod.matchAll(
        /INSERT INTO (\w+)\s*\(([^)]*)\)/g,
      ))
        if (
          !new RegExp(`CREATE TABLE ${ad}\\b`).test(kod) &&
          sutun.split(/,\s*/).includes(kimlik.get(ad))
        )
          hatali.push(`${m.id}: ${ad}`);
    }
  }
  assert.ok(denetlenen > 50, `yalnız ${denetlenen} kod örneği denetlendi`);
  assert.deepEqual(hatali, []);
});
