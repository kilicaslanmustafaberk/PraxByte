import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkName,
  lastUsedText,
  NAME_MAX_CHARS,
  nameKey,
  similarNames,
} from "../../src/profile/names.ts";

test("takma ad kırpılır; boş, uzun ve denetim karakterli ad reddedilir", () => {
  assert.deepEqual(checkName("  Ayşe  "), { ok: true, name: "Ayşe" });
  assert.equal(checkName("   ").ok, false);
  assert.equal(checkName("a\nb").ok, false);
  assert.equal(
    checkName("ğ".repeat(NAME_MAX_CHARS)).ok,
    true,
    "karakter sayılır, bayt değil",
  );
  assert.equal(checkName("ş".repeat(NAME_MAX_CHARS + 1)).ok, false);
});

test("Türkçe harf, büyük/küçük harf ve boşluk farkı benzer sayılır", () => {
  assert.equal(nameKey("İLKER Çağ"), nameKey("ilker cag"));
  assert.deepEqual(similarNames("ayse", ["Ayşe", "Bora", "AYŞE "]), [
    "Ayşe",
    "AYŞE ",
  ]);
  assert.deepEqual(similarNames("Işık", ["Isik", "Işıl"]), ["Isik"]);
  assert.deepEqual(similarNames("Ada", []), []);
});

test("son kullanım metni", () => {
  const now = new Date("2026-12-16T12:00:00Z");
  assert.equal(lastUsedText("2026-12-16T11:59:50Z", now), "Az önce");
  assert.equal(lastUsedText("2026-12-16T11:30:00Z", now), "30 dakika önce");
  assert.equal(lastUsedText("2026-12-14T12:00:00Z", now), "2 gün önce");
  assert.equal(lastUsedText("bozuk", now), "Bilinmiyor");
});
