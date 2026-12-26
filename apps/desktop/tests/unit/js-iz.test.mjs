/** JavaScript laboratuvarının adım adım izleyicisi (0.9.5): izleme programın davranışını değiştirmez. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { izKodu } from "../../src/jslab/motor/iz.ts";
import { sonunaKadar } from "../../src/jslab/motor/motor.ts";
import { motorYukle } from "../../src/jslab/motor/yukle.ts";
import { ORNEK_SUNUCU } from "../../src/jslab/sunucu.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { UYGULAMALAR } from "../../src/uygulamalar/js.ts";

const motor = await motorYukle();
const izle = (kod, ek = {}) => {
  const z = izKodu(kod);
  assert.ok(z.tamam, `${z.neden}\n${kod}`);
  return sonunaKadar(motor, { ...ek, ...z });
};
const deger = (a, ad) => a.d.find((x) => x.ad === ad);

test("toplama örneği: her adımda hangi değişkenin oluştuğu görünür", () => {
  const { adimlar, satirlar } = izle(
    "let a = 5;\nlet b = 10;\nlet toplam = a + b;\nconsole.log(toplam);",
  );
  assert.deepEqual(
    adimlar.map((a) => a.s),
    [1, 2, 3, 4, null],
  );
  assert.equal(deger(adimlar[0], "a").yok, 1);
  assert.equal(deger(adimlar[1], "a").m, "5");
  assert.equal(deger(adimlar[2], "b").m, "10");
  assert.equal(deger(adimlar[3], "toplam").m, "15");
  assert.deepEqual(
    [adimlar[3].c, adimlar[4].c, satirlar[0].metin],
    [0, 1, "15"],
  );
});

test("olay döngüsü: ana program, mikro görev ve zamanlayıcı ayrılır", () => {
  const r = izle(
    'console.log("A");\nsetTimeout(() => {\n  console.log("B");\n}, 0);\nPromise.resolve().then(() => {\n  console.log("C");\n});\nconsole.log("D");',
  );
  assert.equal(r.satirlar.map((s) => s.metin).join(""), "ADCB");
  assert.deepEqual(
    r.adimlar.filter((a) => a.s).map((a) => [a.s, a.evre]),
    [
      [1, "ana"],
      [2, "ana"],
      [5, "ana"],
      [8, "ana"],
      [6, "mikro"],
      [3, "gorev"],
    ],
  );
  assert.equal(r.adimlar.find((a) => a.s === 8).z.length, 1);
});

test("çağrı yığını özyinelemede büyür, hata ve await sonrasında doğru kalır", () => {
  const f = izle(
    "function f(n) {\n  if (n === 0) return 0;\n  return f(n - 1);\n}\nf(2);",
  );
  assert.deepEqual(
    f.adimlar.filter((a) => a.s === 2).map((a) => a.y.length),
    // Koşul satırı her çağrıda bir, dönen çağrıda iki adımdır.
    [1, 2, 3, 3],
  );
  const h = izle(
    "function patla() {\n  throw new Error('x');\n}\ntry {\n  patla();\n} catch (e) {\n  console.log(e.message);\n}",
  );
  assert.equal(h.adimlar.find((a) => a.s === 7).y.length, 0);
  const b = izle(
    "const bekle = (ms) => new Promise((r) => setTimeout(r, ms));\nasync function is(ad, ms) {\n  await bekle(ms);\n  console.log(ad);\n}\nis('uzun', 50);\nis('kısa', 10);",
  );
  assert.equal(b.satirlar.map((s) => s.metin).join(), "kısa,uzun");
  for (const a of b.adimlar.filter((x) => x.s === 4))
    assert.deepEqual(
      a.y.map((x) => x.ad),
      ["is"],
    );
});

test("aynı nesneyi gösteren iki değişken aynı numarayı taşır", () => {
  const { adimlar } = izle(
    "const a = { n: [1] };\nconst b = a;\nconst c = { ...a };\nb.n.push(2);\nc.x = 1;",
  );
  const son = adimlar.at(-1);
  assert.equal(deger(son, "a").r, deger(son, "b").r);
  assert.notEqual(deger(son, "a").r, deger(son, "c").r);
  const dizi = son.n.filter((x) => x.tur === "Array");
  assert.equal(dizi.length, 1, "sığ kopya iç diziyi paylaşır");
  assert.equal(dizi[0].u.length, 2);
});

test("izlenemeyen kod çalıştırılmaz, nedeni söylenir", () => {
  for (const [kod, neden] of [
    ["let a = ;", /yazım hatası/],
    ["// === a.js ===\nexport const x = 1;", /tek dosyalı/],
    ["async function f(l) { for await (const x of l) x; }", /for await/],
    ["function* g() { yield* [1]; }", /yield\*/],
    ["let __pbI = 1;", /__pb/],
  ]) {
    const z = izKodu(kod);
    assert.equal(z.tamam, false, kod);
    assert.match(z.neden, neden);
  }
  const uzun = izle("let i = 0;\nwhile (true) i++;");
  assert.equal(uzun.bitis, "adim");
  assert.equal(uzun.adimlar.length, 1000);
});

test("ders örnekleri ve çalışma çözümleri izlenirken aynı çıktıyı verir", async () => {
  const kodlar = [];
  for (const l of CATALOG.filter((x) => x.course.id === "javascript")) {
    const d = await l.load();
    for (const s of [...d.intro, ...d.details])
      if (s.code && s.output)
        kodlar.push([
          l.id,
          s.code.join("\n"),
          { html: s.js?.html, girdi: s.input },
        ]);
  }
  for (const u of UYGULAMALAR)
    for (const k of [u.cozum, u.alternatif.kod])
      kodlar.push([u.id, k.join("\n"), { html: u.sinamalar?.[0]?.html }]);
  let izlenen = 0;
  for (const [ad, kod, ek] of kodlar) {
    const istek = { ...ek, kod, sunucu: ORNEK_SUNUCU };
    const z = izKodu(kod);
    if (!z.tamam) {
      assert.match(
        z.neden,
        /tek dosyalı|yazım hatası|yield\*/,
        `${ad}: ${z.neden}`,
      );
      continue;
    }
    izlenen++;
    const asil = sonunaKadar(motor, istek);
    const iz = sonunaKadar(motor, { ...istek, ...z });
    if (iz.bitis === "adim") continue;
    const yer = `${ad}\n${kod}`;
    assert.deepEqual(iz.satirlar, asil.satirlar, yer);
    assert.equal(iz.bitis, asil.bitis, yer);
    assert.equal(iz.hata?.satir, asil.hata?.satir, yer);
    assert.deepEqual(iz.sayfa, asil.sayfa, yer);
  }
  assert.ok(izlenen > 150, `${izlenen}`);
});
