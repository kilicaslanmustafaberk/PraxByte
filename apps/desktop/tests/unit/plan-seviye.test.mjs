/** Süreye göre çalışma planı ve başlangıç dersi önerisi (0.9.6). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { donemOzeti, haftalar } from "../../src/lessons/donem.ts";
import { EGITIMLER } from "../../src/lessons/egitimler.ts";
import {
  bitti,
  DURAK_EN_COK,
  hedefDuzey,
  oneriDersi,
  seviyeDuraklari,
  seviyeSonucu,
  siradakiSoru,
  soruSayisi,
  uygunCalismalar,
} from "../../src/lessons/seviye.ts";
import {
  cokluPlan,
  planKur,
  SURELER,
  secenekler,
  sureDuzelt,
} from "../../src/start/plan.ts";

const [a, b, c] = CATALOG;
const yanlis = { tur: "yanlis", sayi: 3 };
const tekrar = { tur: "tekrar", ders: c, gun: 9 };
const uygulama = {
  tur: "uygulama",
  egitim: "cpp",
  id: "u",
  ad: "Kargo",
  sure: "20 dakika",
};

test("plan: adımların toplamı seçilen süredir; ders bitse de plan kurulur", () => {
  for (const sure of SURELER)
    for (const oneriler of [
      [],
      [yanlis],
      [tekrar],
      [uygulama],
      [yanlis, tekrar, uygulama],
    ])
      for (const siradaki of [a, null])
        for (const sonraki of [b, null]) {
          const l = planKur(sure, { oneriler, siradaki, sonraki });
          assert.equal(
            l.reduce((t, x) => t + x.dakika, 0),
            sure,
          );
          assert.ok(l.every((x) => x.dakika >= 5));
          for (let i = 1; i < l.length; i++)
            assert.ok(l[i].tur !== "soru" || l[i - 1].tur !== "soru");
        }
});

test("plan: atlanan ders, yarım iş ve vakti gelen soru önce gelir; toplam süre değişmez", () => {
  const oneriler = [
    { tur: "devam", egitim: null, id: "p", ad: "P" },
    { tur: "onkosul", ders: c, sonra: a },
    { tur: "vakti", sayi: 2 },
    uygulama,
  ];
  for (const sure of SURELER) {
    const l = planKur(sure, { oneriler, siradaki: a, sonraki: b });
    assert.equal(
      l.reduce((t, x) => t + x.dakika, 0),
      sure,
    );
    assert.equal(l[0].tur, "onkosul");
    assert.ok(!l.some((x) => x.tur === "uygulama" || x.tur === "soru"));
  }
  const iki = planKur(120, { oneriler, siradaki: a, sonraki: b });
  assert.deepEqual(
    iki.map((x) => x.tur),
    ["onkosul", "mola", "devam", "mola", "vakti"],
  );
  // Yarım iş yoksa atlanan dersten sonra sıradaki derse dönülür.
  const donus = planKur(120, {
    oneriler: [oneriler[1]],
    siradaki: a,
    sonraki: b,
  });
  assert.equal(donus[2].ders.id, a.id);
});

test("plan: kayda göre işler gelir; kısa sürede mola ve uygulama yoktur", () => {
  const tur = (s, o) =>
    planKur(s, { oneriler: o, siradaki: a, sonraki: b }).map((x) => x.tur);
  assert.deepEqual(tur(15, []), ["ders"]);
  assert.deepEqual(tur(15, [yanlis]), ["yanlis", "ders"]);
  assert.deepEqual(tur(30, [tekrar, uygulama]), ["tekrar", "ders", "soru"]);
  assert.deepEqual(tur(60, [yanlis, uygulama]), [
    "yanlis",
    "ders",
    "mola",
    "uygulama",
  ]);
  assert.deepEqual(tur(120, []), ["ders", "mola", "sonraki", "mola", "soru"]);
});

const topla = (l) => l.reduce((t, x) => t + x.dakika, 0);
test("plan: özel süre de tam dağıtılır; her adım en az beş dakikadır", () => {
  assert.equal(sureDuzelt(3), 10);
  assert.equal(sureDuzelt(47), 45);
  assert.equal(sureDuzelt(9999), 240);
  assert.equal(sureDuzelt("x"), 10);
  for (let sure = 10; sure <= 240; sure += 5)
    for (const oneriler of [[], [yanlis], [tekrar, uygulama]]) {
      const l = planKur(sure, { oneriler, siradaki: a, sonraki: b });
      assert.equal(topla(l), sure);
      assert.ok(
        l.every((x) => x.dakika >= 5),
        `${sure}`,
      );
    }
});

const girdi = (egitim, y = 0, ilerleme = 0) => ({
  egitim,
  oneriler: y ? [{ tur: "yanlis", sayi: y }] : [],
  siradaki: a,
  sonraki: b,
  yanlis: y,
  ilerleme,
});
test("çoklu plan: 2 saat üç eğitime bölünür; yanlışı çok olan fazla alır, süre tam tutar", () => {
  const { adimlar, sigmayan } = cokluPlan(120, [
    girdi("cpp", 20),
    girdi("asm8086"),
    girdi("tsql", 0, 1),
  ]);
  assert.deepEqual(sigmayan, []);
  assert.equal(topla(adimlar), 120);
  const pay = (e) => topla(adimlar.filter((x) => x.egitim_ === e));
  assert.ok(pay("cpp") > pay("asm8086"));
  assert.ok(pay("asm8086") > pay("tsql"));
  assert.ok(pay("tsql") >= 15);
  assert.ok(adimlar.some((x) => x.tur === "mola"));
});

test("çoklu plan: sığmayan eğitim sessizce düşmez, bildirilir", () => {
  const l = ["cpp", "asm8086", "tsql", "c"].map((e) => girdi(e));
  for (let sure = 10; sure <= 240; sure += 5) {
    const p = cokluPlan(sure, l);
    assert.equal(topla(p.adimlar), sure, `${sure}`);
    const giren = new Set(p.adimlar.flatMap((x) => x.egitim_ ?? []));
    assert.equal(giren.size + p.sigmayan.length, 4);
    for (const e of giren)
      assert.ok(
        topla(p.adimlar.filter((x) => x.egitim_ === e)) >= Math.min(10, sure),
      );
  }
  assert.deepEqual(cokluPlan(30, l).sigmayan, ["tsql", "c"]);
});

test("plan: değiştirilen adım aynı süreyi korur, planda olan işi yinelemez", () => {
  const g = girdi("cpp", 3);
  const p = cokluPlan(30, [g]).adimlar;
  const s = secenekler(p[0], p, g);
  assert.ok(s.length > 0);
  for (const x of s) {
    assert.equal(x.dakika, p[0].dakika);
    assert.equal(x.egitim_, "cpp");
    assert.ok(!p.some((y) => y.tur === x.tur && y.ders?.id === x.ders?.id));
  }
});

test("dönem özeti: yalnız dönem içindeki kayıtlar sayılır, süre tahmini derslerden çıkar", () => {
  const simdi = new Date(2026, 11, 26, 15).getTime();
  const once = (gun) => new Date(2026, 11, 26 - gun, 12).toISOString();
  const soru = (gun, lastOk, wrongCount) => ({
    lessonId: a.id,
    exerciseId: "1",
    lastAt: once(gun),
    lastOk,
    wrongCount,
  });
  const g = {
    durum: {
      progress: [{ lessonId: a.id, completed: true, review: false }],
      activity: [
        { lessonId: a.id, lastAt: once(0) },
        { lessonId: b.id, lastAt: once(6) },
        { lessonId: c.id, lastAt: once(8) },
        { lessonId: "x", lastAt: null },
      ],
      history: [soru(0, true, 1), soru(3, false, 2), soru(20, true, 0)],
    },
    banka: [{ sonuc: { q: { dogru: 1, yanlis: 0, zaman: simdi - 1000 } } }],
    projeler: [{ completedAt: once(2) }, { completedAt: null }],
    sure: { [a.id]: 9, [b.id]: 11, [c.id]: 100 },
    simdi,
  };
  const h = donemOzeti({ ...g, gun: 7 });
  assert.deepEqual(h.ders, [a.id, b.id]);
  assert.deepEqual(
    [h.tamam, h.soru, h.dogru, h.duzelen, h.proje],
    [1, 3, 2, 1, 1],
  );
  assert.equal(h.dakika, Math.round(9 + 11 + 4.5));
  assert.equal(h.gunler.length, 7);
  assert.deepEqual(
    [h.gunler[6].soru, h.gunler[3].soru, h.gunler[0].ders],
    [2, 1, 1],
  );
  const ay = donemOzeti({ ...g, gun: 30 });
  assert.equal(ay.soru, 4);
  assert.equal(ay.ders.length, 3);
  const w = haftalar(ay.gunler);
  assert.equal(w.length, 5);
  assert.equal(
    w.reduce((t, x) => t + x.soru, 0),
    4,
  );
});

const SORULAR = {
  cpp: "cpp",
  asm8086: "asm",
  tsql: "sql",
  javascript: "js",
  web: "web",
  git: "git",
  python: "python",
  c: "c",
  elektronik: "elektronik",
  donanim: "donanim",
};

const yukle = async (e) =>
  (await import(`../../src/sorular/${SORULAR[e.id]}.ts`)).TAHMINLER;
/** Verilen yanıt düzeniyle testi sonuna dek yürütür. */
function yurut(tur, moduller, d, bilir, deneme = 7) {
  const l = [];
  for (;;) {
    const x = siradakiSoru(tur, d, l, deneme);
    if (!x) return l;
    l.push({ ...x, ok: bilir(l.length, x) });
  }
}

test("seviye: her eğitimde duraklar sıralıdır ve soruları kendi modülündendir", async () => {
  for (const e of EGITIMLER) {
    const sorular = await yukle(e);
    for (const tur of ["hizli", "ayrintili"]) {
      const d = seviyeDuraklari(tur, e.moduller, sorular);
      assert.ok(d.length >= 5, `${e.id}: ${d.length}`);
      if (tur === "hizli") assert.ok(d.length <= DURAK_EN_COK);
      const l = yurut(tur, e.moduller, d, () => true);
      assert.equal(l.length, d.length);
      for (const [i, x] of l.entries()) {
        if (i) assert.ok(x.modul > l[i - 1].modul, e.id);
        assert.ok(
          e.moduller[x.modul].dersler.some((y) => y.id === x.soru.ders),
        );
      }
      assert.equal(oneriDersi(e.moduller, l), null);
      // Hiç bilmeyen de beş sorudan önce sonuç almaz; ilk derse gönderilir.
      const yok = yurut(tur, e.moduller, d, () => false);
      assert.ok(yok.length >= 5, `${e.id} ${tur}: ${yok.length} soru`);
      assert.equal(oneriDersi(e.moduller, yok).id, e.dersler[0].id);
    }
  }
});

test("seviye: üçüncü konuda takılan ikinciden sonraki modüle gider; tek yanlış geri çekmez", () => {
  const { moduller } = EGITIMLER[0];
  const l = (...ok) => ok.map((x, i) => ({ modul: i * 2, ok: x }));
  assert.equal(
    oneriDersi(moduller, l(true, true, false, false)).id,
    moduller[3].dersler[0].id,
  );
  assert.equal(
    oneriDersi(moduller, l(true, true, false, true)).id,
    moduller[3].dersler[0].id,
  );
  assert.equal(oneriDersi(moduller, l(true, false, true, true, true)), null);
});

test("seviye: bilince soru zorlaşır, bilmeyince kolaylaşır; aynı soru yinelenmez", async () => {
  const y = (...l) => l.map((ok) => ({ ok }));
  assert.equal(hedefDuzey([]), 0);
  assert.equal(hedefDuzey(y(true)), 1);
  assert.equal(hedefDuzey(y(true, true, true)), 2);
  assert.equal(hedefDuzey(y(true, true, false)), 1);
  for (const e of EGITIMLER) {
    const sorular = await yukle(e);
    for (const [i] of e.moduller.entries()) {
      const d = seviyeDuraklari("konu", e.moduller, sorular, i);
      if (!d.length) continue;
      const l = yurut("konu", e.moduller, d, (n) => n % 2 === 0);
      assert.equal(l.length, soruSayisi("konu", d));
      assert.equal(new Set(l.map((x) => x.soru.id)).size, l.length);
      assert.ok(l.every((x) => x.modul === i));
    }
  }
});

test("seviye: az yanıtla bitmez; üst üste bilinmeyenler ya da konular bitince durur", () => {
  const y = (...l) => l.map((ok) => ({ ok }));
  assert.equal(bitti("hizli", 8, y(false, false)), false);
  assert.equal(bitti("hizli", 8, y(false, false, false, false)), false);
  assert.equal(bitti("hizli", 8, y(false, false, false, false, false)), true);
  assert.equal(bitti("hizli", 8, y(true, true, false, false, true)), false);
  assert.equal(bitti("hizli", 5, y(true, true, true, true, true)), true);
});

test("seviye sonucu: yalnız sorulan konular söylenir, çalışmalar başlangıçtan önceki derslerdendir", async () => {
  const DOSYA = { cpp: "cpp", asm8086: "asm", tsql: "sql", javascript: "js" };
  for (const e of EGITIMLER) {
    const d = seviyeDuraklari("hizli", e.moduller, await yukle(e));
    const l = yurut("hizli", e.moduller, d, (n) => n < 2);
    const s = seviyeSonucu("hizli", e.moduller, l);
    assert.equal(s.bildigi.length, 2);
    assert.equal(s.eksik.length, l.length - 2);
    assert.equal(s.tekrar.length, l.length - 2, e.id);
    assert.equal(s.denenmeyen.length, e.moduller.length - l.length);
    for (const { ders, once } of s.tekrar) {
      assert.ok(s.eksik.some((m) => m.dersler.includes(ders)));
      if (once) assert.ok(e.dersler.indexOf(once) < e.dersler.indexOf(ders));
    }
    const liste = DOSYA[e.id]
      ? (await import(`../../src/uygulamalar/${DOSYA[e.id]}.ts`)).UYGULAMALAR
      : [];
    const sinir = e.dersler.indexOf(s.baslangic);
    for (const u of uygunCalismalar(liste, e.dersler, s.baslangic))
      for (const [id] of u.dersler) {
        const yer = e.dersler.findIndex((x) => x.id === id);
        assert.ok(yer >= 0 && yer < sinir, `${u.id}: ${id}`);
      }
    // Hiç bilmeyene çalışma önerilmez.
    assert.deepEqual(uygunCalismalar(liste, e.dersler, e.dersler[0]), []);
  }
});

test("seviye testi hiçbir kayda yazmaz", async () => {
  const { readFile } = await import("node:fs/promises");
  for (const ad of ["seviye.ts", "SeviyeBul.tsx"]) {
    const s = await readFile(
      new URL(`../../src/lessons/${ad}`, import.meta.url),
      "utf8",
    );
    assert.doesNotMatch(
      s,
      /setItem|removeItem|kayitDeposu|invoke\(|sonucIsle|localStorage/,
    );
  }
});
