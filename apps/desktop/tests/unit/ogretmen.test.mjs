import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import {
  dersKaynaklari,
  kaynakSec,
  yanitDenetle,
} from "../../src/ogretmen/cekirdek.ts";
import { ASM, AYRI, CPP, SQL, YOK } from "./ogretmen-sorular.mjs";

const dersler = await Promise.all(CATALOG.map((m) => m.load()));
const hepsi = dersler.flatMap((d, i) => dersKaynaklari(d, CATALOG[i].title));
const egitimin = (e) => hepsi.filter((k) => k.dersId.startsWith(`${e}.`));

/** Soru, eğitim ve ilk üç parçadan birinin gelmesi beklenen dersler. */
const SORULAR = [
  ["cpp", "for döngüsü nasıl çalışır?", /c05-/],
  ["cpp", "Pointer nedir?", /c09-/],
  ["cpp", "Referans ile kopya arasındaki fark", /c07-|c09-|c08-/],
  ["cpp", "Özyineleme neden durmaz?", /ozyineleme/],
  ["cpp", "Constructor ne zaman çağrılır?", /c12-/],
  ["asm8086", "LOOP komutu CX'i nasıl değiştirir?", /a09-|birlesik/],
  ["asm8086", "LEA ile MOV farkı nedir?", /a11-/],
  ["asm8086", "Yığına PUSH yapınca SP ne olur?", /a14-|yigin/],
  ["asm8086", "XLAT ne yapar?", /xlat/],
  ["tsql", "LEFT JOIN eşleşmeyen satırı nasıl gösterir?", /t06-/],
  ["tsql", "GROUP BY ile HAVING farkı", /t05-/],
  ["tsql", "Deadlock nedir?", /kilitlenme|t11-/],
];

test("ders parçaları benzersiz kimlik taşır; soru bölümü alınmaz", () => {
  assert.equal(new Set(hepsi.map((k) => k.kimlik)).size, hepsi.length);
  assert.ok(hepsi.every((k) => k.baslik && k.metin));
  // Yalnız anlatım, sık hata ve terimler: başka bir alan eklenirse sayı tutmaz.
  for (const d of dersler)
    assert.equal(
      dersKaynaklari(d).length,
      [d.intro, d.details, d.mistakes, d.terms].flat().length,
      d.id,
    );
});

test("öğrenci sorusu doğru dersi bulur", () => {
  for (const [e, soru, ders] of SORULAR) {
    const s = kaynakSec(egitimin(e), soru);
    assert.ok(
      s.some((k) => ders.test(k.dersId)),
      `${soru}: ${s.map((k) => k.kimlik).join(", ") || "kaynak yok"}`,
    );
  }
});

test("derslerde olmayan konu ve boş soru için kaynak uydurulmaz", () => {
  for (const soru of [
    "Kubernetes kümesi nasıl kurulur?",
    "Photoshop katmanları",
    "nasıl?",
    "",
  ])
    assert.deepEqual(kaynakSec(egitimin("cpp"), soru), [], soru);
});

test("dayanağı olmayan ya da bozuk yanıt gösterilmez", () => {
  const verilen = kaynakSec(egitimin("cpp"), "Pointer nedir?");
  const [k] = verilen;
  const y = (o) => yanitDenetle(JSON.stringify(o), verilen);
  assert.deepEqual(y({ metin: " Adres tutar. ", kaynaklar: [k.kimlik] }), {
    gecerli: true,
    metin: "Adres tutar.",
    kaynaklar: [k],
  });
  for (const o of [
    { metin: "Adres tutar.", kaynaklar: [] },
    { metin: "Adres tutar." },
    { metin: "Adres tutar.", kaynaklar: [k.kimlik, "cpp.yok#1"] },
    { metin: "", kaynaklar: [k.kimlik] },
    { metin: "x".repeat(4001), kaynaklar: [k.kimlik] },
    null,
  ])
    assert.equal(y(o).gecerli, false);
  assert.equal(yanitDenetle("Tabii, işte yanıt", verilen).gecerli, false);
});

test("deneme soruları: 105 konu, 20 ayrı ve 15 ders dışı soru", () => {
  assert.deepEqual(
    [CPP, ASM, SQL, AYRI, YOK].map((l) => l.length),
    [35, 35, 35, 20, 15],
  );
  const isabet = (e, l) =>
    l.filter(([soru, ders]) =>
      kaynakSec(egitimin(e), soru).some((k) => ders.test(k.dersId)),
    ).length;
  // Eşikler 23.12.2026 ölçümünün kendisidir (33, 34, 34; ayrı 19; ders dışı 14). Bilinen eksikler:
  // "7 / 2" gibi yalnız işaretten oluşan soru, "gezmek" gibi derslerde geçmeyen eylem ve
  // "çeviri" gibi iki anlamlı sözcük. Seçim azalırsa test kalır.
  assert.ok(isabet("cpp", CPP) >= 33);
  assert.ok(isabet("asm8086", ASM) >= 34);
  assert.ok(isabet("tsql", SQL) >= 34);
  const ayri = AYRI.filter(([e, ...s]) => isabet(e, [s])).length;
  assert.ok(ayri >= 19, `ayrı ${ayri}`);
  const bos = YOK.filter(([e, s]) => !kaynakSec(egitimin(e), s).length).length;
  assert.ok(bos >= 14, `ders dışı ${bos}`);
});
