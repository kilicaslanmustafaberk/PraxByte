import assert from "node:assert/strict";
import { test } from "node:test";
import { paketYardimi } from "../../src/cpplab/paketYardimi.ts";
import {
  gorunenSatirlar,
  iliskiler,
  SEKME_EN_COK,
  sekmeler,
  sekmeYeri,
  semaYerlesimi,
} from "../../src/sqlortam/duzen.ts";

const h = (tur, deger = "") => ({ tur, deger });
const sonuc = {
  sutunlar: ["n", "ad"],
  toplam: 4,
  satirlar: [
    [h("tam", "10"), h("metin", "İzmir")],
    [h("tam", "9"), h("metin", "Çorum")],
    [h("bos"), h("metin", "Ordu")],
    [h("tam", "9007199254740993"), h("bos")],
  ],
};

test("ekran sırası sayıyı sayı gibi karşılaştırır, NULL en küçüktür, veri değişmez", () => {
  const once = JSON.stringify(sonuc);
  assert.deepEqual(
    gorunenSatirlar(sonuc, { sutun: 0, azalan: false }, ""),
    [2, 1, 0, 3],
  );
  assert.deepEqual(
    gorunenSatirlar(sonuc, { sutun: 0, azalan: true }, ""),
    [3, 0, 1, 2],
  );
  assert.deepEqual(
    gorunenSatirlar(sonuc, { sutun: 1, azalan: false }, ""),
    [3, 1, 0, 2],
  );
  assert.deepEqual(gorunenSatirlar(sonuc, null, ""), [0, 1, 2, 3]);
  assert.equal(JSON.stringify(sonuc), once);
});
test("büyük tam sayılar basamak kaybetmeden sıralanır", () => {
  const s = {
    sutunlar: ["n"],
    toplam: 2,
    satirlar: [[h("tam", "9007199254740993")], [h("tam", "9007199254740992")]],
  };
  assert.deepEqual(gorunenSatirlar(s, { sutun: 0, azalan: false }, ""), [1, 0]);
});
test("arama Türkçe harfleri ve NULL değerini bulur", () => {
  assert.deepEqual(gorunenSatirlar(sonuc, null, "izmir"), [0]);
  assert.deepEqual(gorunenSatirlar(sonuc, null, "null"), [2, 3]);
  assert.deepEqual(gorunenSatirlar(sonuc, null, "yok"), []);
});
test("sorgu sekmeleri: ilk sekme eski taslağı kullanır, sınır aşılmaz", () => {
  assert.equal(sekmeYeri("okul", 1), "serbest-okul");
  assert.deepEqual(sekmeler({}, "okul"), [1]);
  assert.deepEqual(
    sekmeler(
      { "serbest-okul-3": "", "serbest-okul-99": "", "serbest-kafe-2": "" },
      "okul",
    ),
    [1, 3],
  );
  assert.equal(SEKME_EN_COK, 6);
});

const tablo = (ad, ...s) => ({
  ad,
  gorunum: false,
  satir: 0,
  sutunlar: s.map(([a, hedef]) => ({
    ad: a,
    tur: "INTEGER",
    bosOlabilir: false,
    birincil: a === "Id",
    hedef: hedef ?? null,
  })),
});
test("şema: hedef tablo solda, kutular üst üste binmez, döngü durdurmaz", () => {
  const l = [
    tablo("Satir", ["Id"], ["SiparisId", ["Siparis", "Id"]]),
    tablo("Siparis", ["Id"], ["MusteriId", ["Musteri", "Id"]]),
    tablo("Musteri", ["Id"], ["UstId", ["Musteri", "Id"]]),
  ];
  assert.equal(iliskiler(l).length, 3);
  const x = Object.fromEntries(
    semaYerlesimi(l).kutular.map((k) => [k.ad, k.x]),
  );
  assert.ok(x.Musteri < x.Siparis && x.Siparis < x.Satir);
  const dongu = semaYerlesimi([
    tablo("A", ["Id"], ["BId", ["B", "Id"]]),
    tablo("B", ["Id"], ["AId", ["A", "Id"]]),
  ]);
  const [a, b] = dongu.kutular;
  assert.ok(a.x !== b.x || a.y + a.boy <= b.y || b.y + b.boy <= a.y);
  assert.deepEqual(semaYerlesimi([]).kutular, []);
});
test("her paket sorununun adımları vardır; yönetici işi ayrı söylenir", () => {
  for (const t of [
    "paketYok",
    "paketSurum",
    "paketBozuk",
    "wasiYok",
    "wasiSurum",
    "wasiBozuk",
  ]) {
    const metin = paketYardimi(t).join(" ");
    assert.match(metin, /yönetici onayı/, t);
    // Kurulum artık uygulama içindedir (0135); öğrenci betiğe ya da klasöre gönderilmez.
    assert.match(metin, /Ayarlar → Bileşenler/, t);
    assert.doesNotMatch(metin, /betik|klasör/i, t);
    assert.doesNotMatch(metin, /kurulum paketindeki/, t);
  }
  assert.match(paketYardimi("wasiKorumasiz").join(" "), /olağan biçimde/);
  assert.match(paketYardimi("wasiEksik").join(" "), /Visual C\+\+/);
  assert.ok(paketYardimi("bilinmeyen").length);
});
