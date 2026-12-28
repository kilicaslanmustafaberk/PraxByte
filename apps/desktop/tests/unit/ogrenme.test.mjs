// Öğrenme geçmişi, soru özeti ve istatistikler (0.8.7A).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  dizinMetni,
  dizinUret,
  terimAnahtari,
} from "../../../../tools/egitim/dizin.mjs";
import { CATALOG } from "../../src/lessons/catalog.ts";
import {
  BOS_DURUM,
  denemeIsle,
  dersOzetleri,
  guncelSoru,
  soruSayilari,
  soruSonucu,
  yuzde,
} from "../../src/lessons/durum.ts";
import {
  dogruYanitDenetimi,
  soruGecerli,
  soruOzeti,
} from "../../src/lessons/soru.ts";

const metin = readFileSync(
  new URL("../../src/lessons/dizin.json", import.meta.url),
  "utf8",
).replace(/\r\n/g, "\n");
const DIZIN = JSON.parse(metin);
const AN = "2026-12-22T10:00:00.000Z";
const deneme = (x) => ({
  lessonId: "cpp.c03-aritmetik",
  exerciseId: DIZIN.dersler["cpp.c03-aritmetik"].sorular[1].id,
  seed: 5,
  generator: DIZIN.dersler["cpp.c03-aritmetik"].sorular[1].surum,
  digest: "00000000",
  ok: false,
  helped: false,
  reason: "Satır sayısı farklı.",
  ...x,
});
const isle = (...liste) =>
  liste.reduce((g, x) => denemeIsle(g, deneme(x), AN), []);

test("eğitim dizini derslerle aynı", async () => {
  assert.equal(
    dizinMetni(await dizinUret()) === metin,
    true,
    "node tools/egitim/dizin.mjs çalıştırılmalı",
  );
  assert.equal(Object.keys(DIZIN.dersler).length, CATALOG.length);
});

test("terim anahtarı yazım farklarını birleştirir, dilleri ayırır", () => {
  assert.equal(
    terimAnahtari("asm8086", "Stack pointer, SP"),
    terimAnahtari("asm8086", "stack pointer (SP)"),
  );
  assert.notEqual(
    terimAnahtari("cpp", "index"),
    terimAnahtari("tsql", "index"),
  );
});

const UC_KURGU = [
  "web",
  "git",
  "javascript",
  "python",
  "c",
  "elektronik",
  "donanim",
];
test("aynı tohum aynı soruyu verir; dizindeki tür tohumdan bilinir; doğru yanıt kabul edilir", async () => {
  let farkli = 0;
  let toplam = 0;
  let sabit = 0;
  for (const m of CATALOG) {
    const c = await m.load();
    for (const [i, g] of c.exercises.entries()) {
      const q = DIZIN.dersler[m.id].sorular[i];
      const n = g.families.length;
      assert.equal(q.turler.length, n);
      for (let k = 0; k < n * 2; k++) {
        const seed = k < n ? k : k - n + n * 987_654;
        const a = g.make(seed);
        assert.equal(soruOzeti(a), soruOzeti(g.make(seed)), `${m.id} ${g.id}`);
        assert.equal(a.kind, q.turler[seed % n], `${m.id} ${g.id} ${seed}`);
        assert.equal(a.level, q.zorluk);
        const v = dogruYanitDenetimi(a);
        assert.equal(v.status, "ok", `${m.id} ${g.id} ${seed}: ${v.message}`);
        assert.ok(soruGecerli(a), `${m.id} ${g.id} ${seed}`);
        // Bu dillerde boşluk soruları üç ayrı kurgudur; aynı kurguda sayı değişmez.
        if (k >= n && UC_KURGU.includes(m.course.id) && a.kind === "fill")
          sabit++;
        else if (k >= n) {
          toplam++;
          if (soruOzeti(a) !== soruOzeti(g.make(seed - n * 987_654))) farkli++;
        }
      }
    }
  }
  // Yeni değer isteyen sorular gerçekten değişmeli.
  assert.ok(farkli / toplam > 0.9, `${farkli}/${toplam}`);
  const webDersi = CATALOG.filter((m) => UC_KURGU.includes(m.course.id)).length;
  assert.ok(sabit <= 3 * webDersi, `${sabit} sabit boşluk sorusu`);
});

test("içerik değişirse özet değişir, ipucu düzeltmesi değiştirmez", async () => {
  const c = await CATALOG.find((l) => l.id === "cpp.c03-aritmetik").load();
  const ex = c.exercises[1].make(5);
  const o = soruOzeti(ex);
  assert.match(o, /^[0-9a-f]{8}$/);
  assert.equal(soruOzeti({ ...ex, hints: ["başka"], solution: [] }), o);
  assert.notEqual(soruOzeti({ ...ex, code: [...ex.code, "// ek"] }), o);
  assert.notEqual(soruOzeti({ ...ex, prompt: `${ex.prompt}ş` }), o);
});

test("doğru çözüm yanlış geçmişini silmez", () => {
  const [h, ...diger] = isle({}, {}, { ok: true, reason: null });
  assert.equal(diger.length, 0);
  assert.deepEqual(
    [h.attempts, h.wrongCount, h.firstOk, h.lastOk, h.reason],
    [3, 2, false, true, "Satır sayısı farklı."],
  );
  assert.equal(soruSonucu(h), "tekrar");
  assert.equal(soruSonucu(isle({})[0]), "yanlis");
  assert.equal(soruSonucu(isle({ ok: true })[0]), "ilk");
  assert.equal(soruSonucu(isle({ ok: true, helped: true })[0]), "cozumle");
  // Farklı değerler ayrı sorudur; biri ötekinin yerini almaz.
  assert.equal(isle({}, { seed: 8, ok: true }).length, 2);
});

test("istatistikler dört durumu ayırır ve dersle sınırlıdır", () => {
  const g = isle(
    { seed: 1, ok: true },
    { seed: 2 },
    { seed: 2, ok: true },
    { seed: 3 },
    { seed: 4, ok: true, helped: true },
    { lessonId: "tsql.t06-inner-join", exerciseId: "yok", seed: 1 },
  );
  const s = soruSayilari(g, DIZIN, ["cpp.c03-aritmetik"]);
  assert.deepEqual(s, {
    cozulen: 4,
    ilk: 1,
    tekrar: 1,
    cozumle: 1,
    yanlis: 1,
    denenmemis: 2,
    alistirma: 3,
  });
  assert.equal(yuzde(1, 3), 33);
  assert.equal(yuzde(0, 0), null);
});

test("içerik sürümü değişen soru güncel sayılmaz ama çözülmüş kalır", () => {
  const [eski] = isle({ generator: 999, ok: true });
  assert.equal(guncelSoru(eski, DIZIN), false);
  assert.equal(guncelSoru(isle({})[0], DIZIN), true);
  assert.equal(guncelSoru({ ...eski, lessonId: "yok" }, DIZIN), false);
  const id = "cpp.c03-aritmetik";
  const hepsi = DIZIN.dersler[id].sorular.map((q) => ({
    exerciseId: q.id,
    generator: 999,
    ok: true,
  }));
  const d = { ...BOS_DURUM, history: isle(...hepsi) };
  assert.equal(dersOzetleri(d, DIZIN).get(id).durum, "Uygulama yapıldı");
  // Güncellenmiş sorunun eski yanlışı "tekrar gerekli" yapmaz.
  const y = { ...BOS_DURUM, history: isle({ generator: 999 }) };
  assert.equal(dersOzetleri(y, DIZIN).get(id).tekrar, false);
});

test("ders durumu: açmak tamamlamaz, tamamlandı yalnız işaretle olur", () => {
  const id = "cpp.c03-aritmetik";
  const bak = (d) => dersOzetleri({ ...BOS_DURUM, ...d }, DIZIN).get(id);
  const etkin = (x) => [
    {
      lessonId: id,
      lastAt: AN,
      section: null,
      seen: false,
      bookmark: false,
      ...x,
    },
  ];
  assert.deepEqual(bak({}), {
    durum: "Başlanmadı",
    tekrar: false,
    yerImi: false,
  });
  assert.equal(bak({ activity: etkin({}) }).durum, "Devam ediyor");
  assert.equal(
    bak({ activity: etkin({ seen: true }) }).durum,
    "İçerik incelendi",
  );
  assert.equal(
    bak({ activity: etkin({ lastAt: null, bookmark: true }) }).durum,
    "Başlanmadı",
  );
  assert.equal(bak({ activity: etkin({ bookmark: true }) }).yerImi, true);
  const isaret = { lessonId: id, completed: true, review: false };
  assert.equal(bak({ progress: [isaret] }).durum, "Tamamlandı");
  assert.deepEqual(bak({ progress: [isaret], history: isle({}) }), {
    durum: "Tamamlandı",
    tekrar: true,
    yerImi: false,
  });
});
