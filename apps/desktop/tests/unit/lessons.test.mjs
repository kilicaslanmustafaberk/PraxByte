// Ders içerikleri (0.6C.8): her ders ve her üreteç için yapısal ve anlamsal tutarlılık.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { check } from "../../src/lessons/sim8086.ts";
import {
  answerText,
  checkChoice,
  checkFill,
  checkOutput,
  checkPredict,
  checkWrite,
  demoSteps,
  normalizeAsm,
} from "../../src/lessons/types.ts";

const lessons = await Promise.all(
  CATALOG.map(async (m) => [m, await m.load()]),
);
const SEEDS = 200;

test("katalog kimlikleri eşsiz ve içerikle aynı", () => {
  assert.equal(new Set(CATALOG.map((m) => m.id)).size, CATALOG.length);
  for (const [m, l] of lessons) assert.equal(l.id, m.id);
  assert.ok(
    CATALOG.some((m) => m.id === "asm8086.01-mov"),
    "MOV ders kimliği korunmalı",
  );
});

test("her derste neden, nerede, anlatım, terim, sık hata ve kaynak var", () => {
  for (const [m, l] of lessons) {
    assert.ok(l.why && l.use, m.id);
    assert.ok(l.intro.length > 0, m.id);
    assert.ok(l.terms.length > 0, m.id);
    assert.ok(l.mistakes.length > 0, m.id);
    assert.ok(l.sources.length > 0, m.id);
  }
});

test("hazır adım gösterimi hatasız ve yazarın beklediği sonuçla aynı", () => {
  for (const [m, l] of lessons) {
    if (!l.demo) continue;
    const d = demoSteps(l.demo);
    assert.equal(d.error, null, m.id);
    assert.equal(
      l.demo.notes.length,
      d.steps.length,
      `${m.id}: adım açıklaması sayısı`,
    );
    for (const [k, v] of Object.entries(l.demo.expect)) {
      const i = l.demo.show.indexOf(k);
      assert.ok(i >= 0, `${m.id}: ${k} gösterilmeli`);
      assert.equal(d.steps.at(-1).values[i], v, `${m.id}: ${k}`);
    }
  }
});

test("her derste Kolay, Orta, Zor ve her üreteçte en az iki kurgu ailesi", () => {
  for (const [m, l] of lessons) {
    assert.deepEqual(
      l.exercises.map((g) => g.make(0).level),
      ["Kolay", "Orta", "Zor"],
      m.id,
    );
    for (const g of l.exercises)
      assert.ok(g.families.length >= 2, `${m.id}/${g.id}`);
  }
});

test("üreteçler belirlenimci; tohum 0 sabit örnek; bütün aileler üretiliyor", () => {
  for (const [m, l] of lessons)
    for (const g of l.exercises) {
      assert.deepEqual(
        JSON.stringify(g.make(0)),
        JSON.stringify(g.make(0)),
        m.id,
      );
      const seen = new Set();
      for (let s = 0; s < SEEDS; s++) seen.add(g.make(s).family);
      assert.equal(seen.size, g.families.length, `${m.id}/${g.id}`);
    }
});

test(`${SEEDS} tohumda doğru cevap kabul ediliyor, 8086 kodu geçerli`, () => {
  for (const [m, l] of lessons)
    for (const g of l.exercises)
      for (let s = 0; s < SEEDS; s++) {
        const e = g.make(s);
        const where = `${m.id}/${g.id}/${s}`;
        assert.ok(e.hints.length && e.solution.length, where);
        // C++ örnekleri burada çalıştırılmaz; derleyiciyle sınama tools/egitim/cpp-dogrula.mjs ile yapılır.
        // T-SQL sorguları tools/egitim/sql-dogrula.mjs ile denetlenir.
        if (
          m.course.id === "asm8086" &&
          !e.badCode &&
          e.kind !== "write" &&
          e.code.length
        )
          assert.equal(
            check(e.code),
            null,
            `${where}: ${JSON.stringify(e.code)}`,
          );
        if (e.kind === "choice") {
          for (const q of e.questions) {
            assert.ok(q.options.includes(q.answer), where);
            assert.equal(
              new Set(q.options).size,
              q.options.length,
              `${where}: yinelenen seçenek`,
            );
            assert.ok(
              !(q.answer in (q.why ?? {})),
              `${where}: doğru seçeneğe yanlış açıklaması`,
            );
          }
          const right = Object.fromEntries(
            e.questions.map((q) => [q.id, q.answer]),
          );
          assert.equal(checkChoice(e, right).status, "ok", where);
        }
        if (e.kind === "predict") {
          const right = Object.fromEntries(
            e.fields.map((f) => [f.key, answerText(f)]),
          );
          assert.equal(checkPredict(e, right).status, "ok", where);
          for (const t of e.traps ?? []) {
            const same = e.fields.every(
              (f) => !(f.key in t.values) || t.values[f.key] === f.answer,
            );
            assert.ok(!same, `${where}: tuzak doğru cevapla aynı`);
          }
        }
        if (e.kind === "output") {
          assert.equal(
            checkOutput(e, e.expected.join("\n")).status,
            "ok",
            where,
          );
          for (const t of e.traps ?? [])
            assert.notEqual(
              checkOutput(e, t.output.join("\n")).status,
              "ok",
              `${where}: tuzak çıktı doğru sayılıyor`,
            );
        }
        if (e.kind === "fill") {
          assert.equal(checkFill(e, e.answer).status, "ok", where);
          assert.equal(
            e.code.join("\n").split("___").length - 1,
            e.accept.length,
            `${where}: boşluk sayısı`,
          );
        }
        if (e.kind === "write") {
          const v = checkWrite(e, e.answer);
          assert.equal(v.status, "ok", `${where}: ${v.message}`);
          assert.equal(e.answer.length, e.blanks.length, where);
        }
      }
});

test("boş ve okunamayan giriş yanlış sayılmaz", () => {
  for (const [, l] of lessons)
    for (const g of l.exercises) {
      const e = g.make(0);
      if (e.kind === "choice")
        assert.equal(checkChoice(e, {}).status, "notice");
      if (e.kind === "predict")
        assert.equal(checkPredict(e, {}).status, "notice");
      if (e.kind === "output")
        assert.equal(checkOutput(e, "  ").status, "notice");
      if (e.kind === "fill") assert.equal(checkFill(e, []).status, "notice");
      if (e.kind === "write") {
        assert.equal(checkWrite(e, []).status, "notice");
        assert.equal(checkWrite(e, ["%%%"]).status, "notice");
      }
    }
});

test("MOV: ters yazım, sabit sayı ve yanlış sıra kavramıyla açıklanır", () => {
  const mov = lessons.find(([m]) => m.id === "asm8086.01-mov")[1];
  const hard = mov.exercises[2].make(0);
  assert.equal(hard.family, "sayaca kopyala");
  assert.equal(checkWrite(hard, ["MOV CX, AX"]).status, "ok");
  assert.equal(checkWrite(hard, ["  mov cx,ax ; kopya"]).status, "ok");
  assert.match(checkWrite(hard, ["MOV AX, CX"]).message, /yer değiştirmiş/);
  assert.match(
    checkWrite(hard, ["MOV CX, 250"]).message,
    /sayısal olarak aynı/,
  );
  const medium = mov.exercises[1].make(0);
  assert.deepEqual(
    medium.fields.map((f) => [f.key, f.answer]),
    [
      ["AX", 3],
      ["BX", 7],
      ["CX", 7],
    ],
  );
  assert.match(
    checkPredict(medium, { AX: "3", BX: "3", CX: "7" }).message,
    /kopya değişmez/,
  );
});

test("onaltılık ve ikilik alanlar o tabanda okunur; onluk yazım tuzağı tanınır", async () => {
  const { parseAnswer } = await import("../../src/lessons/types.ts");
  assert.equal(parseAnswer("C8", "hex"), 200);
  assert.equal(parseAnswer("0C8h", "hex"), 200);
  assert.equal(parseAnswer("0xc8", "hex"), 200);
  assert.equal(parseAnswer("1100_1000", "bin"), 200);
  assert.equal(parseAnswer("11001000b", "bin"), 200);
  assert.equal(parseAnswer("12", "bin"), null);
  const taban = lessons.find(
    ([m]) => m.id === "asm8086.a01-ikilik-onaltilik",
  )[1];
  const e = taban.exercises[1].make(1);
  assert.equal(e.family, "onluktan onaltılığa");
  const v = e.fields[0].answer;
  const verdict = checkPredict(e, { hex: String(v) });
  assert.equal(verdict.status, "wrong");
  assert.match(verdict.message, /16'ya bölmek/);
});

test("Türkçe ekler okunuşa göre seçilir", async () => {
  const { ek } = await import("../../src/lessons/asm8086/common.ts");
  const cases = [
    [6, "i", "6'yı"],
    [0, "i", "0'ı"],
    [4, "i", "4'ü"],
    [7, "i", "7'yi"],
    [6, "in", "6'nın"],
    [3, "in", "3'ün"],
    [100, "in", "100'ün"],
    [40, "in", "40'ın"],
    [3, "de", "3'te"],
    [5, "de", "5'te"],
    [60, "de", "60'ta"],
    [2, "den", "2'den"],
    [255, "e", "255'e"],
    [65535, "e", "65535'e"],
    [1000, "de", "1000'de"],
    [-5, "i", "-5'i"],
    ["AX", "in", "AX'in"],
    ["AX", "e", "AX'e"],
    ["AX", "de", "AX'te"],
    ["SI", "in", "SI'nın"],
    ["CS", "in", "CS'nin"],
    ["AL", "i", "AL'yi"],
    ["SP", "e", "SP'ye"],
    ["CF", "dir", "CF'dir"],
    ["NASM", "e", "NASM'e"],
    ["XOR", "in", "XOR'un"],
    ["MOV", "in", "MOV'un"],
    ["CMP", "i", "CMP'yi"],
    ["OR", "i", "OR'u"],
    ["IDIV", "i", "IDIV'i"],
    ["LEA", "i", "LEA'yı"],
  ];
  for (const [w, k, want] of cases) assert.equal(ek(w, k), want);
});

// 0.6C.9 kalite güvencesi regresyonları.
test("yazma sorusunda ipucu çözüm satırını aynen vermez", () => {
  for (const [m, l] of lessons)
    for (const g of l.exercises)
      for (let s = 0; s < 40; s++) {
        const e = g.make(s);
        if (e.kind !== "write") continue;
        const hint = normalizeAsm(e.hints.join(" "));
        for (const a of e.answer) {
          const n = normalizeAsm(a);
          if (n.length > 4)
            assert.ok(!hint.includes(n), `${m.id}/${g.id}/${s}: "${a}"`);
        }
      }
});

test("her kurgu ailesi en az üç farklı örnek üretir", () => {
  for (const [m, l] of lessons)
    for (const g of l.exercises) {
      const seen = new Map();
      for (let s = 1; s < 120; s++) {
        const e = g.make(s);
        const k = JSON.stringify([
          e.code,
          e.prompt,
          e.init ?? null,
          e.tests?.map((t) => t.init) ?? null,
          e.questions?.map((q) => [q.label, q.options]) ?? null,
        ]);
        seen.set(e.family, (seen.get(e.family) ?? new Set()).add(k));
      }
      for (const [f, set] of seen)
        if (g.make(0).kind === "write")
          assert.ok(set.size >= 3, `${m.id}/${g.id} [${f}]: ${set.size}`);
    }
});

test("yazma sorusunda öğrencinin gördüğü örnek de tohumla değişir", () => {
  // Gizli sınamalar değişse bile ekranda hep aynı veri görünmesin (0.6C.10 bulgusu).
  for (const [m, l] of lessons)
    for (const g of l.exercises) {
      const seen = new Map();
      for (let s = 1; s < 60; s++) {
        const e = g.make(s);
        if (e.kind !== "write") continue;
        const k = JSON.stringify([e.code, e.prompt, e.init ?? null]);
        seen.set(e.family, (seen.get(e.family) ?? new Set()).add(k));
      }
      for (const [f, set] of seen)
        assert.ok(set.size >= 2, `${m.id}/${g.id} [${f}]: ${set.size}`);
    }
});

test("tek–çift sorusunda yanlış maske kabul edilmez", () => {
  const l = lessons.find(([m]) => m.id === "asm8086.a08-cmp-test")[1];
  const g = l.exercises.find((x) => x.id === "zor-cmp-yaz");
  for (let s = 1; s < 60; s++) {
    const e = g.make(s);
    if (e.family !== "tek mi") continue;
    const h = e.answer[0].split(" ")[1].replace(",", "");
    for (const mask of ["2", "3", "0FFh"]) {
      const v = checkWrite(e, [`TEST ${h}, ${mask}`]);
      assert.equal(v.status, "wrong", `${s}: ${mask}`);
      assert.match(v.message, /bit 0/);
    }
  }
});

test("A03 ve B1 eşdeğer çözümler ve korunması gereken kaynaklar", () => {
  const hard = (id) =>
    lessons.find(([m]) => m.id === "asm8086." + id)[1].exercises[2].make(0);
  const seg = hard("a03-gecersiz-bicimler");
  for (const reg of ["BX", "CX", "DX"])
    assert.equal(
      checkWrite(seg, ["MOV " + reg + ", 2000h", "MOV DS, " + reg]).status,
      "ok",
    );
  const budget = hard("birlesik-aktarim-aritmetik");
  assert.equal(
    checkWrite(budget, ["MOV DX,BX", "ADD DX,AX", "SUB DX,CX"]).status,
    "ok",
  );
  assert.equal(
    checkWrite(budget, ["MOV DX,BX", "ADD DX,AX", "ADD DX,CX"]).status,
    "wrong",
  );
});
