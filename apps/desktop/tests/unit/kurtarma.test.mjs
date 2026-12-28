import assert from "node:assert/strict";
import { test } from "node:test";
import { kurtarmaAdi } from "../../src/profile/kurtarma.ts";

test("kurtarılan profilin önerilen adı var olanla çakışmaz ve sınırı aşmaz", () => {
  assert.equal(kurtarmaAdi("Ada", ["Bora"]), "Ada");
  assert.equal(kurtarmaAdi("Çağrı", ["çagri"]), "Çağrı (kurtarılan)");
  assert.equal(
    kurtarmaAdi("Ada", ["Ada", "Ada (kurtarılan)"]),
    "Ada (kurtarılan 2)",
  );
  const uzun = "ğ".repeat(40);
  const ad = kurtarmaAdi(uzun, [uzun]);
  assert.ok([...ad].length <= 40 && ad.endsWith(" (kurtarılan)"));
});
