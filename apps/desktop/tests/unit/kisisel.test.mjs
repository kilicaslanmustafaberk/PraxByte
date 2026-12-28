/** Öğretmenin kişisel çalışma yanıtları ve zorlanılan konular (0.9.9). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { zayifKonular } from "../../src/lessons/zayif.ts";
import { kisiselNiyet, kisiselYanit } from "../../src/ogretmen/kisisel.ts";

const simdi = Date.parse("2026-12-20T12:00:00Z");
const once = (gun) => new Date(simdi - gun * 864e5).toISOString();
const [a, b, c] = CATALOG.filter((l) => l.course.id === "cpp");
const soru = (ders, no, ek = {}) => ({
  lessonId: ders.id,
  exerciseId: `s${no}`,
  seed: 1,
  generator: 1,
  digest: null,
  attempts: 1,
  wrongCount: 0,
  firstOk: true,
  lastOk: true,
  helped: false,
  reason: null,
  lastAt: once(1),
  ...ek,
});
const yanlis = { wrongCount: 1, firstOk: false, lastOk: false };
const g = (durum, ek = {}) => ({
  durum: { progress: [], history: [], activity: [], ...durum },
  dersler: CATALOG,
  banka: [],
  siradaki: a,
  vakti: 0,
  simdi,
  ...ek,
});
const metin = (y) => y.parcalar.map((p) => p.metin).join("\n");

test("kişisel sorular tanınır; konu ve hata soruları ders aramasına kalır", () => {
  for (const [s, n] of [
    ["Bugün ne çalışmalıyım?", "bugun"],
    ["Şimdi hangi dersi çalışayım?", "bugun"],
    ["Bu hafta ne yaptım?", "hafta"],
    ["Zayıf konularım neler?", "zayif"],
    ["En çok hangi konuda zorlanıyorum?", "zayif"],
    ["Nerede kaldım?", "nerede"],
    ["Kaç ders bitirdim?", "ilerleme"],
  ])
    assert.equal(kisiselNiyet(s), n, s);
  for (const s of [
    "eksik noktalı virgül hatası nedir?",
    "zayıf referans nedir?",
    "şimdi değişken ne olur?",
    "döngü nerede kullanılır?",
    "bu hata neden oluyor?",
    "weak_ptr ne işe yarar?",
  ])
    assert.equal(kisiselNiyet(s), null, s);
});

test("kayıt yoksa uydurmaz; az veriyle zayıf konu söylenmez", () => {
  for (const s of ["bugun", "hafta", "zayif", "nerede", "ilerleme"])
    assert.equal(kisiselYanit(s, g({})).dayanak, "yok", s);
  const iki = { history: [soru(b, 1, yanlis), soru(b, 2, yanlis)] };
  assert.equal(kisiselYanit("zayif", g(iki)).dayanak, "yok");
});

test("zorlanılan konular ders sorularıyla soru bankasını birlikte sayar", () => {
  const durum = {
    progress: [],
    activity: [],
    history: [
      soru(b, 1, yanlis),
      soru(b, 2, { wrongCount: 2 }),
      ...[1, 2, 3, 4].map((n) => soru(c, n)),
    ],
  };
  const banka = [
    {
      sonuc: { x: { ders: b.id, dogru: 1, yanlis: 0, zaman: simdi } },
      sinav: null,
      gecmis: [],
    },
  ];
  const l = zayifKonular(CATALOG, durum, banka);
  assert.deepEqual(
    l.map((z) => [z.ders.id, z.soru, z.yanlis, z.acik]),
    [[b.id, 3, 2, 1]],
  );
});

test("yanıtlardaki sayılar kayıttan gelir", () => {
  const x = g({
    progress: [{ lessonId: b.id, completed: true, review: false }],
    history: [soru(b, 1, yanlis), soru(b, 2, { lastAt: once(20) })],
    activity: [
      {
        lessonId: b.id,
        lastAt: once(2),
        section: null,
        seen: true,
        bookmark: false,
      },
      {
        lessonId: a.id,
        lastAt: once(9),
        section: null,
        seen: true,
        bookmark: false,
      },
    ],
  });
  assert.match(metin(kisiselYanit("hafta", x)), /1 ders açtın; bunların 1/);
  assert.match(metin(kisiselYanit("hafta", x)), /1 soru çözdün; 0/);
  assert.ok(metin(kisiselYanit("nerede", x)).includes(b.title));
  assert.match(metin(kisiselYanit("ilerleme", x)), /1 tanesini tamamladın, 2/);
  const bugun = kisiselYanit("bugun", x);
  assert.match(metin(bugun), /1 sorun var/);
  assert.ok(bugun.dersler.includes(a.id));
});
