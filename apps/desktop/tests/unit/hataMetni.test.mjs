import assert from "node:assert/strict";
import { test } from "node:test";
import { hataMetni } from "../../src/app/hataMetni.ts";

test("uygulamanın Türkçe iletisi değişmez", () => {
  for (const x of [
    "Dosya kaydedilemedi.",
    "Profil açılamadı.",
    "Ayarlar bulunamadı",
  ])
    assert.equal(hataMetni(x), x);
  assert.equal(
    hataMetni({ tur: "sistem", mesaj: "Derleme durdu." }),
    "Derleme durdu.",
  );
  assert.equal(
    hataMetni(new Error("Uygulama alanı bulunamadı.")),
    "Uygulama alanı bulunamadı.",
  );
});

test("İngilizce ileti Türkçe açıklamayla gelir; özgün metin de gösterilir", () => {
  for (const x of [
    "Cannot read properties of undefined (reading 'invoke')",
    "Access is denied. (os error 5)",
    "Failed to fetch dynamically imported module: http://a/b.js",
  ]) {
    const m = hataMetni(new TypeError(x));
    assert.match(m, /^(Beklenmeyen bir sorun|Uygulamanın bir parçası)/);
    assert.ok(m.endsWith(`Teknik ayrıntı: ${x}`));
  }
});
