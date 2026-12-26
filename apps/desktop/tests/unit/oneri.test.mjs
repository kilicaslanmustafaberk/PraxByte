// "Bugün ne çalışabilirsin?" önerileri (0.9.5): yalnız kayda dayanır, en çok üç satır.
import assert from "node:assert/strict";
import test from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { oneriler, tumOneriler } from "../../src/start/oneri.ts";

const SIMDI = Date.parse("2026-12-24T12:00:00Z");
const once = (gun) => new Date(SIMDI - gun * 864e5).toISOString();
const [A, B, C] = CATALOG.filter((l) => l.course.id === "cpp").map((l) => l.id);
const bitti = (id) => ({ lessonId: id, completed: true, review: false });
const acik = (id, gun, ek = {}) => ({
  lessonId: id,
  lastAt: once(gun),
  section: null,
  seen: true,
  bookmark: false,
  ...ek,
});
const soru = (id, lastOk, gun = 0) => ({
  lessonId: id,
  lastOk,
  lastAt: once(gun),
});
const uyg = (id, dersler) => ({
  id,
  ad: id,
  sure: "20 dakika",
  dersler: dersler.map((d) => [d, d]),
});
const hesapla = (d, ek = {}) =>
  oneriler({
    durum: { progress: [], history: [], activity: [], ...d },
    dersler: CATALOG,
    siradaki: null,
    uygulamalar: [],
    baslandi: () => false,
    simdi: SIMDI,
    ...ek,
  });

test("boş kayıtta öneri yok", () => assert.deepEqual(hesapla({}), []));

test("yalnız yanlış kalan ve dersi duran sorular sayılır", () => {
  const l = hesapla({
    history: [soru(A, false), soru(A, true), soru("kaldirilmis.ders", false)],
  });
  assert.deepEqual(l, [{ tur: "yanlis", sayi: 1 }]);
});

test("en uzun süredir dönülmeyen tamamlanmış ders önerilir; yedi gün dolmadıysa önerilmez", () => {
  const d = {
    progress: [bitti(A), bitti(B)],
    activity: [acik(A, 9), acik(B, 30)],
  };
  const [o] = hesapla(d);
  assert.equal(o.tur, "tekrar");
  assert.equal(o.ders.id, B);
  assert.equal(o.gun, 30);
  // Dersten soru çözmek de o derse dönmektir.
  assert.equal(hesapla({ ...d, history: [soru(B, true, 1)] })[0].ders.id, A);
  assert.deepEqual(
    hesapla({ progress: [bitti(A)], activity: [acik(A, 6)] }),
    [],
  );
  // Sayfanın başındaki ders yinelenmez, bozuk tarih sayılmaz.
  assert.deepEqual(
    hesapla({ progress: [bitti(A)], activity: [acik(A, 9)] }, { siradaki: A }),
    [],
  );
  assert.deepEqual(
    hesapla({
      progress: [bitti(A)],
      activity: [{ ...acik(A, 9), lastAt: "?" }],
    }),
    [],
  );
});

test("uygulama ancak bütün dersleri bitince ve başlanmamışsa önerilir", () => {
  const uygulamalar = [
    { egitim: "cpp", liste: [uyg("zor", [A, B]), uyg("kolay", [A])] },
  ];
  const bir = hesapla({ progress: [bitti(A)] }, { uygulamalar });
  assert.deepEqual(
    bir.map((x) => x.id),
    ["kolay"],
  );
  assert.deepEqual(hesapla({}, { uygulamalar }), []);
  assert.deepEqual(
    hesapla(
      { progress: [bitti(A)] },
      { uygulamalar, baslandi: (id) => id === "kolay" },
    ),
    [],
  );
});

test("yer imi bitmemiş derste önerilir; toplam üçü geçmez", () => {
  const im = acik(C, 1, { bookmark: true });
  assert.equal(hesapla({ activity: [im] })[0].tur, "yerimi");
  assert.deepEqual(hesapla({ activity: [im], progress: [bitti(C)] }), []);
  const hepsi = hesapla(
    {
      progress: [bitti(A)],
      activity: [acik(A, 20), im],
      history: [soru(B, false)],
    },
    { uygulamalar: [{ egitim: "cpp", liste: [uyg("u", [A])] }] },
  );
  assert.deepEqual(
    hepsi.map((x) => x.tur),
    ["yanlis", "tekrar", "uygulama"],
  );
});

test("atlanan ders yalnız sıradaki dersin modülünde aranır", () => {
  const modul = CATALOG.filter(
    (l) => l.course.id === "cpp" && l.module.code === "C05",
  );
  const [ilk, ikinci, ucuncu] = modul.map((l) => l.id);
  const l = hesapla({ progress: [bitti(ilk)] }, { siradaki: ucuncu });
  assert.equal(l[0].tur, "onkosul");
  assert.equal(l[0].ders.id, ikinci);
  // İleri modülden başlayan öğrenciye önceki modüller eksik diye gösterilmez.
  assert.deepEqual(hesapla({}, { siradaki: ilk }), []);
});

test("yarım kalan iş ve vakti gelen sorular öneriye ve plana girer", () => {
  const u = { ...uyg("yarim", [A]), adimlar: [1, 2] };
  const ek = {
    uygulamalar: [{ egitim: "cpp", liste: [u] }],
    baslandi: () => true,
    bitirildi: () => false,
    vakti: 4,
  };
  const l = hesapla({ progress: [bitti(A)] }, ek);
  assert.deepEqual(l, [
    { tur: "devam", egitim: "cpp", id: "yarim", ad: "yarim" },
    { tur: "vakti", sayi: 4 },
  ]);
  // Bitirme projesi varsa o sürdürülür; bitmiş çalışma sürdürülmez.
  assert.equal(
    hesapla({}, { ...ek, proje: { id: "p", ad: "P" } })[0].egitim,
    null,
  );
  assert.deepEqual(hesapla({}, { ...ek, vakti: 0, bitirildi: () => true }), []);
  // Plan ana sayfada görünmeyen önerileri de kullanır.
  const hepsi = tumOneriler({
    durum: {
      progress: [bitti(A)],
      activity: [acik(A, 20)],
      history: [soru(B, false)],
    },
    dersler: CATALOG,
    siradaki: null,
    simdi: SIMDI,
    ...ek,
  });
  assert.deepEqual(
    hepsi.map((x) => x.tur),
    ["yanlis", "devam", "tekrar", "vakti"],
  );
});
