/** JavaScript etkileşimli konuları (0.9.5): her birleşimin çıktısı gerçek motorla aynı olmalı. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { sonunaKadar } from "../../src/jslab/motor/motor.ts";
import { motorYukle } from "../../src/jslab/motor/yukle.ts";
import { ETKILESIMLI } from "../../src/lessons/etkilesim/dersler.ts";
import { JS_KONULARI as ILK } from "../../src/lessons/etkilesim/js.ts";
import { JS_EK } from "../../src/lessons/etkilesim/js-ek.ts";
import { JS_EK2 } from "../../src/lessons/etkilesim/js-ek2.ts";
import { JS_EK3 } from "../../src/lessons/etkilesim/js-ek3.ts";
import { JS_EK4 } from "../../src/lessons/etkilesim/js-ek4.ts";
import { JS_EK5 } from "../../src/lessons/etkilesim/js-ek5.ts";
import { varsayilanlar } from "../../src/lessons/etkilesim/tip.ts";

const motor = await motorYukle();
const JS_KONULARI = {
  ...ILK,
  ...JS_EK,
  ...JS_EK2,
  ...JS_EK3,
  ...JS_EK4,
  ...JS_EK5,
};

/** Seçenek ve kutuların bütün birleşimleri; sayılar için uçlar ve sabit tohumlu ara değerler. */
function birlesimler(k) {
  let l = [varsayilanlar(k)];
  for (const g of k.girdiler)
    if (g.tur === "sec")
      l = l.flatMap((p) => g.sec.map(([v]) => ({ ...p, [g.id]: v })));
    else if (g.tur === "kutu")
      l = l.flatMap((p) => [true, false].map((v) => ({ ...p, [g.id]: v })));
  let t = 7;
  const rast = (g) => {
    t = (t * 1103515245 + 12345) % 2147483648;
    return g.min + (t % (g.max - g.min + 1));
  };
  const say = k.girdiler.filter((g) => g.tur === "sayi");
  if (!say.length) return l;
  return l.flatMap((p) =>
    [
      p,
      { ...p, ...Object.fromEntries(say.map((g) => [g.id, g.min])) },
      { ...p, ...Object.fromEntries(say.map((g) => [g.id, g.max])) },
      ...[1, 2, 3, 4, 5].map(() => ({
        ...p,
        ...Object.fromEntries(say.map((g) => [g.id, rast(g)])),
      })),
    ].filter((x) => !k.denetle?.(x)),
  );
}

for (const [ad, k] of Object.entries(JS_KONULARI))
  test(`${ad}: anlatım, tahmin ve motor aynı sonucu verir`, () => {
    const l = birlesimler(k);
    for (const p of l) {
      const a = k.hesapla(p);
      const son = a.adimlar.at(-1).durum;
      const r = sonunaKadar(motor, { kod: a.kod.join("\n") });
      const cikan = r.satirlar.map((s) => s.metin).join("\n");
      const yer = `${ad} ${JSON.stringify(p)}`;
      assert.equal(r.hata, null, yer);
      assert.equal(son.cikti, cikan, yer);
      assert.equal(k.tahmin(p).cevap, cikan, yer);
      for (const x of a.adimlar)
        assert.ok(
          x.satir.every((n) => n >= 0 && n < a.kod.length),
          yer,
        );
    }
  });

test("JavaScript derslerine bağlanan konular vardır", () => {
  const l = Object.entries(ETKILESIMLI).filter(([d]) =>
    d.startsWith("javascript."),
  );
  assert.equal(
    new Set(l.map(([, x]) => x.konu)).size,
    Object.keys(JS_KONULARI).length,
  );
  assert.ok(l.every(([, x]) => x.konu in JS_KONULARI));
});
