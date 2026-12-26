/** Tahmin kutusu (0.9.5): doğru yanıtın tamamı tek satırlık kutuya yazılabilmelidir. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { KONULAR } from "../../src/lessons/etkilesim/konular.ts";
import { ayniYanit, TAHMIN_UZUNLUGU } from "../../src/lessons/etkilesim/tip.ts";
import { durumlar } from "./etkilesim-durum.mjs";

test("her konunun doğru yanıtı kutuya sığar ve doğru sayılır", () => {
  for (const [id, k] of Object.entries(KONULAR))
    for (const p of durumlar(k)) {
      const { cevap } = k.tahmin(p);
      const yazilan = cevap.replace(/\s+/g, " ").trim();
      assert.ok(yazilan.length <= TAHMIN_UZUNLUGU, `${id}: ${cevap}`);
      assert.ok(ayniYanit(yazilan, cevap), `${id}: ${cevap}`);
    }
});
