/** Sınav modu, soru kaydı ve kişisel tekrar önerileri (0.9.4). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { HATALAR, TAHMINLER } from "../../src/sorular/cpp.ts";
import {
  BOS,
  bekleyenler,
  oku,
  ozetEkle,
  sinavGecerli,
  sonucIsle,
  vaktiGeldi,
  yaz,
} from "../../src/sorular/kayit.ts";
import { tekrarOnerileri } from "../../src/sorular/oneri.ts";
import {
  alanlar,
  benzerSorular,
  degerlendir,
  sinavHavuzu,
  sinavSec,
  sinavSonucu,
} from "../../src/sorular/sinav.ts";

const GUN = 86_400_000;
const banka = { hatalar: HATALAR, tahminler: TAHMINLER };
const cpp = CATALOG.filter((l) => l.course.id === "cpp");
const secim = {
  moduller: [],
  zorluk: "",
  tipler: [],
  adet: 20,
  dakika: 0,
  tamamlanan: false,
};
const aday = (ders, aile) => ({
  ders,
  modul: "x",
  soru: "s",
  surum: 1,
  zorluk: "Kolay",
  aile,
  aileSayisi: 3,
});
// Uygulamadaki gibi her dersin kendi soruları vardır.
const dersA = cpp.flatMap((l) => [0, 1, 2].map((a) => aday(l.id, a)));
let t = 7;
const r = () => {
  t = (t * 16807) % 2147483647;
  return t / 2147483647;
};

test("sınav: seçim süzer, yinelemez ve konu ile türü dengeler", () => {
  const h = sinavHavuzu(secim, cpp, banka, dersA, new Set());
  assert.equal(h.length, HATALAR.length + TAHMINLER.length + dersA.length);
  for (const adet of [10, 20, 30, 50]) {
    const l = sinavSec(h, adet, r);
    assert.equal(l.length, adet);
    assert.equal(
      new Set(l.map((k) => k.id ?? `${k.ders}|${k.seed % 3}`)).size,
      adet,
    );
    for (const k of l)
      if (k.tip === "ders") assert.ok(k.seed > 2 && k.seed <= 4294967295);
    for (const tip of ["hata", "tahmin", "ders"])
      assert.ok(l.filter((k) => k.tip === tip).length >= adet / 6, tip);
  }
  assert.equal(sinavSec(h.slice(0, 4), 10, r).length, 4);
  const zor = sinavHavuzu(
    { ...secim, zorluk: "Zor", tipler: ["hata"] },
    cpp,
    banka,
    dersA,
    new Set(),
  );
  assert.equal(zor.length, HATALAR.filter((q) => q.zorluk === "Zor").length);
  const kod = cpp.find((l) => l.id === HATALAR[0].ders).module.code;
  assert.ok(
    sinavHavuzu(
      { ...secim, moduller: [kod] },
      cpp,
      banka,
      dersA,
      new Set(),
    ).every((a) => a.modul === kod),
  );
  assert.equal(
    sinavHavuzu({ ...secim, tamamlanan: true }, cpp, banka, dersA, new Set())
      .length,
    0,
  );
  const tek = sinavHavuzu(
    { ...secim, tamamlanan: true, tipler: ["hata", "tahmin"] },
    cpp,
    banka,
    [],
    new Set([HATALAR[0].ders]),
  );
  assert.ok(
    tek.length &&
      tek.every(
        (a) =>
          [...HATALAR, ...TAHMINLER].find((q) => q.id === a.anahtar).ders ===
          HATALAR[0].ders,
      ),
  );
});

test("sınav sonucu: yarım yanıt boş sayılır; oran, konu ve tekrar listesi doğru", () => {
  const s = [
    { tip: "hata", ders: HATALAR[0].ders, q: HATALAR[0] },
    { tip: "tahmin", ders: TAHMINLER[1].ders, q: TAHMINLER[1] },
    { tip: "tahmin", ders: TAHMINLER[2].ders, q: TAHMINLER[2] },
  ];
  const dogru = (x) =>
    Object.fromEntries(alanlar(x).map((a) => [a.id, a.dogru]));
  for (const x of s) {
    assert.equal(degerlendir(x, dogru(x)), "dogru");
    for (const a of alanlar(x)) assert.ok(a.secenekler.includes(a.dogru));
  }
  assert.equal(degerlendir(s[0], { satir: "1" }), "bos");
  const sonuc = sinavSonucu(
    s,
    [dogru(s[0]), { sonuc: TAHMINLER[1].secenekler[1] }, undefined],
    CATALOG,
  );
  assert.deepEqual(sonuc.toplam, {
    dogru: 1,
    yanlis: 1,
    bos: 1,
    belirsiz: 0,
    toplam: 3,
  });
  assert.equal(sonuc.yuzde, 33);
  assert.deepEqual(
    sonuc.tekrar.map((l) => l.id).sort(),
    [TAHMINLER[1].ders, TAHMINLER[2].ders].sort(),
  );
});

test("kod tamamlama: ders denetleyicisiyle okunur; tanınmayan yazım yanlış sayılmaz", async () => {
  let fill = null;
  let write = null;
  for (const l of CATALOG) {
    const c = await l.load();
    for (const g of c.exercises)
      for (const n of [0, 1, 2]) {
        const q = g.make(n);
        if (q.kind === "fill" && !fill && !q.sql) fill = { ders: l.id, q };
        if (q.kind === "write" && !write) write = { ders: l.id, q };
      }
  }
  for (const x of [fill, write]) {
    const s = { tip: "tamamla", ...x };
    const d = Object.fromEntries(alanlar(s).map((a) => [a.id, a.dogru]));
    assert.equal(degerlendir(s, d), "dogru");
    assert.equal(degerlendir(s, { ...d, b0: "  " }), "bos");
  }
  const s = { tip: "tamamla", ...fill };
  const tuhaf = Object.fromEntries(
    alanlar(s).map((a) => [a.id, "bilinmeyenYazim(1)"]),
  );
  assert.equal(degerlendir(s, tuhaf), "belirsiz");
  const r = sinavSonucu([s], [tuhaf], CATALOG);
  assert.equal(r.toplam.belirsiz, 1);
  assert.equal(r.toplam.yanlis, 0);
  assert.equal(r.tekrar.length, 1, "konu yine de önerilir");
});

test("sınav sayımı: doğru, yanlış, boş ve değerlendirilemeyen her zaman toplamı verir", async () => {
  let q = null;
  let id = "";
  for (const l of cpp) {
    q ??=
      (await l.load()).exercises
        .map((g) => g.make(0))
        .find((x) => x.kind === "fill") ?? null;
    if (q) {
      id = l.id;
      break;
    }
  }
  assert.ok(q, "kod tamamlama sorusu var");
  const s = { tip: "tamamla", ders: id, q };
  const dolu = (l) => Object.fromEntries(l.map((x, i) => [`b${i}`, x]));
  const yanitlar = [
    dolu(q.answer),
    dolu(q.answer.map(() => "@@?")),
    dolu(q.answer.map(() => "9")),
    {},
    undefined,
    dolu(q.answer.map((_, i) => (i ? "" : "x"))),
  ];
  const r = sinavSonucu(
    yanitlar.map(() => s),
    yanitlar,
    CATALOG,
  );
  for (const x of [r.toplam, ...r.konular])
    assert.equal(x.dogru + x.yanlis + x.bos + x.belirsiz, x.toplam);
  assert.equal(r.toplam.toplam, yanitlar.length);
  assert.equal(r.toplam.dogru, 1);
  assert.equal(r.durumlar.length, yanitlar.length);
});

test("yanlışların tekrarı: ders sorusu yeni değerle, banka sorusu aynı dersten başka soruyla", () => {
  const h = sinavHavuzu(secim, cpp, banka, dersA, new Set(), []);
  const eski = { tip: "ders", ders: cpp[0].id, soru: "s", surum: 1, seed: 4 };
  const ilk = { tip: "hata", id: HATALAR[0].id };
  const [a, b] = benzerSorular([eski, ilk], [eski, ilk], h, r);
  assert.equal(a.seed % 3, 1, "kurgu aynı");
  assert.notEqual(a.seed, eski.seed);
  assert.notEqual(b.id, ilk.id);
  const ders = [...HATALAR, ...TAHMINLER].find((q) => q.id === b.id).ders;
  assert.equal(ders, HATALAR[0].ders);
  // Dersin bütün soruları sorulduysa aynı soru yinelenir; başka konuya sapılmaz.
  const hepsi = [
    ...HATALAR.map((q) => ({ tip: "hata", id: q.id })),
    ...TAHMINLER.map((q) => ({ tip: "tahmin", id: q.id })),
  ];
  assert.deepEqual(benzerSorular([ilk], hepsi, h, r), [ilk]);
  // İki yanlışa aynı soru verilmez.
  const ayni = HATALAR.filter((q) => q.ders === HATALAR[0].ders)
    .concat(TAHMINLER.filter((q) => q.ders === HATALAR[0].ders))
    .map((q) => ({
      tip: HATALAR.includes(q) ? "hata" : "tahmin",
      id: q.id,
    }))
    .slice(0, 2);
  const y = benzerSorular(ayni, ayni, h, r);
  assert.equal(new Set(y.map((k) => k.id)).size, y.length);
});

test("kayıt: profil ve eğitim ayrı, bozuk kayıt yok sayılır, aralıklar uzar", () => {
  const m = new Map();
  const depo = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
  };
  let k = sonucIsle(BOS, "a", "cpp.x", false, 1000);
  assert.ok(vaktiGeldi(k.sonuc.a, 1000));
  k = sonucIsle(k, "a", "cpp.x", true, 1000);
  assert.ok(
    !vaktiGeldi(k.sonuc.a, 1000 + 2 * GUN) &&
      vaktiGeldi(k.sonuc.a, 1000 + 3 * GUN),
  );
  // Aynı gün yeniden çözmek aralığı büyütmez; büyümesi için sorunun vakti gelmiş olmalı.
  k = sonucIsle(k, "a", "cpp.x", true, 1000);
  assert.ok(vaktiGeldi(k.sonuc.a, 1000 + 3 * GUN));
  const once = 1000 - 3 * GUN;
  k = sonucIsle(BOS, "a", "cpp.x", false, once);
  k = sonucIsle(k, "a", "cpp.x", true, once);
  k = sonucIsle(k, "a", "cpp.x", true, 1000);
  assert.ok(
    !vaktiGeldi(k.sonuc.a, 1000 + 6 * GUN) &&
      vaktiGeldi(k.sonuc.a, 1000 + 7 * GUN),
  );
  k = sonucIsle(k, "b", "cpp.y", false, 2000);
  assert.deepEqual(bekleyenler(k, 1000 + 8 * GUN), ["b", "a"]);
  for (let i = 0; i < 25; i++)
    k = ozetEkle(k, { zaman: i, toplam: 10, dogru: 5, yanlis: 5, bos: 0 });
  assert.equal(k.gecmis.length, 20);
  const o = {
    secim,
    sorular: [{ tip: "hata", id: "a" }],
    yanitlar: [{}],
    yer: 0,
    kalan: null,
    bitti: false,
  };
  assert.ok(sinavGecerli(o));
  for (const x of [
    { yer: 1 },
    { yanitlar: [] },
    { sorular: [] },
    { kalan: -1 },
    { sorular: [{ tip: "ders" }] },
    { yanitlar: [null] },
  ])
    assert.ok(!sinavGecerli({ ...o, ...x }));
  assert.ok(yaz("p", "cpp", { ...k, sinav: o }, depo));
  assert.deepEqual(oku("p", "cpp", depo), { ...k, sinav: o });
  assert.deepEqual(oku("p2", "cpp", depo), BOS);
  assert.deepEqual(oku("p", "tsql", depo), BOS);
  for (const kotu of [
    "{",
    "3",
    '{"sonuc":{"a":1,"b":null},"sinav":{"yer":2},"gecmis":[null]}',
  ]) {
    m.set("soru-kayit-p/cpp", kotu);
    assert.deepEqual(oku("p", "cpp", depo), BOS);
  }
});

test("tekrar önerileri: yalnız gerçek nedenler; işaret, soru, ara sırasıyla", () => {
  const simdi = Date.parse("2026-12-23T12:00:00Z");
  const [a, b, c, d] = cpp;
  const v = {
    yanlislar: [{ lessonId: b.id }],
    kayit: sonucIsle(BOS, "x", b.id, false, simdi),
    isaretli: (id) => id === c.id,
    sonCalisma: (id) =>
      id === a.id
        ? new Date(simdi - 20 * GUN).toISOString()
        : id === d.id
          ? new Date(simdi - 2 * GUN).toISOString()
          : null,
  };
  const l = tekrarOnerileri(cpp, v, simdi);
  assert.deepEqual(
    l.map((o) => [o.ders.id, o.soru, o.isaretli, o.gun]),
    [
      [c.id, 0, true, null],
      [b.id, 2, false, null],
      [a.id, 0, false, 20],
    ],
  );
  assert.equal(
    tekrarOnerileri(cpp, { ...v, isaretli: () => true }, simdi).length,
    5,
  );
});
