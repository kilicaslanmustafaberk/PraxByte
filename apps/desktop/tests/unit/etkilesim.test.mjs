// Etkileşimli anlatımların hesapları (0.9.1). Sonuçlar, onları üreten koddan bağımsız araçlarla
// karşılaştırılır: 8086 cevap denetleyicisi ve genel sorgu değerlendiricisi. C++ programları
// tools/egitim/etkilesim-dogrula.mjs içinde gerçek derleyiciyle sınanır.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { ETKILESIMLI } from "../../src/lessons/etkilesim/dersler.ts";
import { KONULAR } from "../../src/lessons/etkilesim/konular.ts";
import {
  ayniYanit,
  girdiOku,
  varsayilanlar,
} from "../../src/lessons/etkilesim/tip.ts";
import { read, run } from "../../src/lessons/sim8086.ts";
import { genis } from "../../src/lessons/tsql/genis.ts";
import { sorguSonucu } from "../../src/lessons/tsql/tablo.ts";
import { Bolum, Ogrenci } from "../../src/lessons/tsql/veri.ts";
import { EK_COZUM } from "./etkilesim-ek-cozum.mjs";
import { EK2_COZUM } from "./etkilesim-ek2-cozum.mjs";
import { EK3_COZUM } from "./etkilesim-ek3-cozum.mjs";
import { EK4_COZUM } from "./etkilesim-ek4-cozum.mjs";
import { JS_COZUM } from "./js-etkilesim-cozum.mjs";

const duz = (s) => s.replaceAll("**", "");

test("her etkileşimli ders katalogda vardır ve başlangıç değerleri geçerlidir", () => {
  for (const [ders, { konu, baslangic }] of Object.entries(ETKILESIMLI)) {
    assert.ok(
      CATALOG.some((l) => l.id === ders),
      ders,
    );
    const k = KONULAR[konu];
    const p = { ...varsayilanlar(k), ...baslangic };
    for (const g of k.girdiler) {
      const ham =
        g.tur === "hex"
          ? p[g.id].toString(16)
          : g.tur === "kutu"
            ? p[g.id]
            : String(p[g.id]);
      assert.deepEqual(girdiOku(g, ham), { deger: p[g.id] }, `${ders} ${g.id}`);
    }
    assert.equal(k.denetle?.(p) ?? null, null);
    const { kod, adimlar } = k.hesapla(p);
    assert.ok(adimlar.length > 2 && adimlar.length < 40, ders);
    for (const a of adimlar) {
      assert.ok(
        a.satir.every((s) => kod[s] !== undefined),
        `${ders}: satır yok`,
      );
      assert.equal(a.metin.split("**").length % 2, 1, a.metin);
    }
    // Görevler başlangıçta kendiliğinden tamamlanmış görünmez, ama çözülebilir olmalıdır.
    assert.equal(k.gorevler.length, 2);
  }
});

test("girdi sınırları anlaşılır iletiyle reddedilir", () => {
  const n = { id: "a", ad: "Puan", tur: "sayi", v: 1, min: 0, max: 100 };
  for (const x of ["", "101", "-1", "1.5", "1e2", "abc", "0x10"])
    assert.match(girdiOku(n, x).hata, /^Puan: 0 ile 100 arasında/, x);
  assert.deepEqual(girdiOku(n, " 7 "), { deger: 7 });
  const h = { id: "a", ad: "AX", tur: "hex", v: 1, hane: 4 };
  for (const x of ["", "12345", "G1", "-1"]) assert.ok(girdiOku(h, x).hata, x);
  assert.deepEqual(girdiOku(h, "ffffh"), { deger: 0xffff });
  // Aşırı uzun döngü hesaplanmaz.
  assert.match(KONULAR.for.denetle({ bas: -20, bit: 20 }), /En çok 10 tur/);
  assert.equal(KONULAR.for.denetle({ bas: 1, bit: 10 }), null);
  assert.ok(ayniYanit(" 3434H ", "3434"));
  assert.ok(ayniYanit("GEÇTİ", "geçti"));
});

test("Assembly konuları 8086 denetleyicisiyle aynı sonucu verir", () => {
  const kos = (konu, p) => {
    const { kod, adimlar } = KONULAR[konu].hesapla(p);
    const r = run(kod);
    assert.equal(
      r.error,
      null,
      `${konu} ${JSON.stringify(p)} ${r.error?.message}`,
    );
    return { oku: (k) => read(r.state, k), son: adimlar.at(-1).durum, p, konu };
  };
  const onalti = [0, 1, 0xff, 0x100, 0x1234, 0xabcd, 0xff00, 0xffff];
  for (const v of onalti) {
    const { oku, son, p } = kos("mov", { v });
    assert.deepEqual(
      [son.ax, son.bx, ...son.bellek],
      [
        oku("AX"),
        oku("BX"),
        oku("b:200h") ?? oku("b:512"),
        oku("b:201h") ?? oku("b:513"),
      ],
    );
    assert.equal(Number.parseInt(KONULAR.mov.tahmin(p).cevap, 16), oku("BX"));
    for (const b of onalti) {
      const y = kos("yigin", { a: v, b });
      assert.deepEqual(
        [y.son.ax, y.son.bx, y.son.sp],
        [y.oku("AX"), y.oku("BX"), y.oku("SP")],
      );
      assert.equal(
        Number.parseInt(KONULAR.yigin.tahmin(y.p).cevap, 16),
        y.oku("AX"),
      );
    }
  }
  for (let x = 0; x < 256; x += 5)
    for (const y of [0, 1, 15, 16, 100, 127, 128, 200, 255, 256 - x].filter(
      (n) => n < 256,
    )) {
      const { oku, son, p } = kos("add", { x, y });
      assert.deepEqual(
        son.bayrak,
        Object.fromEntries(
          ["CF", "ZF", "SF", "OF", "AF", "PF"].map((f) => [f, oku(f)]),
        ),
        `${x}+${y}`,
      );
      assert.equal(
        son.sonuc.reduce((t, b, i) => t + (b << i), 0),
        oku("AL"),
      );
      assert.equal(KONULAR.add.tahmin(p).cevap, String(oku("AL")));
    }
});

test("SQL konuları genel sorgu değerlendiricisiyle aynı sonucu verir", () => {
  for (let m = 1; m < 16; m++) {
    const adlar = ["OgrenciNo", "Ad", "Sehir", "Ortalama"].filter(
      (_, i) => (m >> i) & 1,
    );
    const p = Object.fromEntries(adlar.map((a) => [a, true]));
    const { kod, adimlar } = KONULAR.select.hesapla(p);
    const r = sorguSonucu({
      tablo: Ogrenci,
      sutunlar: adlar,
    });
    assert.equal(kod[0], `SELECT ${adlar.join(", ")}`);
    assert.equal(adimlar.at(-1).durum.secili.length, adlar.length);
    assert.equal(KONULAR.select.tahmin(p).cevap, String(r.satirlar.length));
  }
  const O = Ogrenci.sutunlar.findIndex((s) => s.ad === "Ortalama");
  for (const op of [">=", "<", "null", "=null"])
    for (let v = 0; v <= 4; v++) {
      const p = { op, v };
      const { adimlar } = KONULAR.where.hesapla(p);
      const beklenen =
        op === "null"
          ? Ogrenci.satirlar.filter((r) => r[O] === null).length
          : genis({
              kaynak: { tablo: Ogrenci },
              sec: ["OgrenciNo"],
              kosul: {
                t: "karsi",
                s: "Ortalama",
                op: op === "=null" ? "=" : op,
                d: op === "=null" ? null : v,
              },
            }).sonuc.satirlar.length;
      const n = adimlar.at(-1).durum.sonuclar.filter((x) => x === true).length;
      assert.equal(n, beklenen, `${op} ${v}`);
      assert.equal(KONULAR.where.tahmin(p).cevap, String(n));
    }
  for (const tur of ["INNER", "LEFT"])
    for (const ek of [false, true]) {
      const p = { tur, ek };
      const { adimlar } = KONULAR.join.hesapla(p);
      const tablo = {
        ...Ogrenci,
        satirlar: [
          ...Ogrenci.satirlar,
          ...(ek ? [[108, "Bora", "Ak", 4, 1, null, null]] : []),
        ],
      };
      const r = genis({
        kaynak: { tablo: Bolum, ad: "b" },
        birlesim: [{ tur, tablo, ad: "o", sol: "b.BolumId", sag: "o.BolumId" }],
        sec: [
          { ifade: "b.Ad", ad: "Bolum" },
          { ifade: "o.Ad", ad: "Ogrenci" },
        ],
      });
      const sirali = (l) => l.map((x) => JSON.stringify(x)).toSorted();
      assert.deepEqual(
        sirali(adimlar.at(-1).durum.sonuc),
        sirali(r.sonuc.satirlar),
        `${tur} ${ek}`,
      );
      assert.equal(
        KONULAR.join.tahmin(p).cevap,
        String(r.sonuc.satirlar.length),
      );
    }
});

test("her görevin bir çözümü vardır ve başlangıç değerleri görevi çözmez", () => {
  const cozum = {
    ...EK_COZUM,
    ...EK2_COZUM,
    ...EK3_COZUM,
    ...EK4_COZUM,
    ...JS_COZUM,
    degisken: [
      { a: 5, y: 5 },
      { a: 5, y: -5 },
    ],
    kosul: [
      { puan: 40, sinir: 50 },
      { puan: 50, sinir: 50 },
    ],
    for: [
      { bas: 5, bit: 1 },
      { bas: 1, bit: 5 },
    ],
    dizi: [{ d4: 7 }, { d1: 1, d2: -1, d3: 2, d4: -2 }],
    mov: [{ v: 0x4444 }, { v: 0x12 }],
    add: [
      { x: 200, y: 56 },
      { x: 100, y: 100 },
    ],
    yigin: [
      { a: 1, b: 0 },
      { a: 5, b: 5 },
    ],
    select: [
      { OgrenciNo: false, Ad: false, Sehir: true, Ortalama: false },
      { OgrenciNo: true, Ad: true, Sehir: false, Ortalama: false },
    ],
    where: [{ op: "null" }, { op: ">=", v: 2 }],
    join: [
      { tur: "LEFT", ek: false },
      { tur: "INNER", ek: true },
    ],
  };
  for (const [id, k] of Object.entries(KONULAR))
    k.gorevler.forEach((g, i) => {
      const ilk = varsayilanlar(k);
      assert.equal(g.tamam(ilk), false, `${id} ${i}: başlangıçta tamam`);
      const p = { ...ilk, ...cozum[id][i] };
      assert.equal(k.denetle?.(p) ?? null, null);
      assert.equal(g.tamam(p), true, `${id} ${i}: çözüm`);
    });
});

// Koddan alınan bu parçalar HTML ya da kalın yazı işareti değildir.
const KOD = [
  "static_cast<double>",
  "static_cast<int>",
  "*(d + 2)",
  "*p",
  "COUNT(*)",
  "5 * c",
  "#include <iostream>",
  "optional<int>",
  "başına * konur",
  "*it",
];

test("anlatım metninde HTML ya da kapanmamış işaret yoktur", () => {
  for (const k of Object.values(KONULAR))
    for (const a of k.hesapla(varsayilanlar(k)).adimlar)
      assert.doesNotMatch(
        KOD.reduce((s, x) => s.replaceAll(x, ""), duz(a.metin)),
        /[*]|&\w+;|<\/?[a-z]+>/,
      );
});
