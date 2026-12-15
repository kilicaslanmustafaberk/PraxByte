import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  ASM_NUMBER,
  ASM_WORD,
  classifyAsmWord,
} from "../../src/editor/asm8086.ts";
import {
  formatRegister,
  matchesStepSource,
  STEP_SOURCE_LINES,
  STEPS,
} from "../../src/prototype/step8086.ts";

const sample = (name) =>
  readFileSync(
    new URL(`../../src/prototype/samples/${name}`, import.meta.url),
    "utf8",
  );

/**
 * Yalnız bu testte kullanılan bağımsız denetim: altı komutun 16 bit sonucunu hesaplar.
 * Uygulamada emülatör yoktur; uygulama STEPS içindeki hazırlanmış durumları gösterir.
 */
function referenceTrace(lines) {
  const regs = { AX: null, CX: null };
  const trace = [];
  for (const line of lines) {
    const [op, rest = ""] = line.split(/\s+(.*)/);
    const [dst, src] = rest.split(/\s*,\s*/);
    const value = (x) => (/^\d+$/.test(x) ? Number(x) : regs[x]);
    const before = { ...regs };
    if (op === "MOV") regs[dst] = value(src);
    if (op === "ADD") regs[dst] = (regs[dst] + value(src)) & 0xffff;
    if (op === "SUB") regs[dst] = (regs[dst] - value(src)) & 0xffff;
    if (op === "INC") regs[dst] = (regs[dst] + 1) & 0xffff;
    if (op === "DEC") regs[dst] = (regs[dst] - 1) & 0xffff;
    trace.push({ before, after: { ...regs } });
  }
  return trace;
}

test("hazırlanmış adımlar bağımsız hesapla aynı", () => {
  const trace = referenceTrace(STEP_SOURCE_LINES);
  assert.equal(STEPS.length, 6);
  STEPS.forEach((step, i) => {
    assert.equal(step.line, i + 1);
    assert.equal(step.code, STEP_SOURCE_LINES[i]);
    assert.deepEqual(step.before, trace[i].before, `adım ${i + 1} önce`);
    assert.deepEqual(step.after, trace[i].after, `adım ${i + 1} sonra`);
  });
});

test("beklenen AX dizisi 10, 10, 15, 16, 11, 10; CX sonda 5", () => {
  assert.deepEqual(
    STEPS.map((s) => s.after.AX),
    [10, 10, 15, 16, 11, 10],
  );
  assert.equal(STEPS.at(-1).after.CX, 5);
});

test("atanmamış yazmaç uydurma değer yerine boş gösterilir", () => {
  assert.equal(STEPS[0].before.AX, null);
  assert.equal(STEPS[0].after.CX, null);
  assert.equal(formatRegister(null), "—");
  assert.equal(formatRegister(0), "0");
});

test("ADD açıklaması istenen metinle birebir aynı", () => {
  assert.equal(
    STEPS[2].explanation,
    "ADD toplama komutudur. CX yazmacındaki değeri AX yazmacındaki değere ekler ve sonucu AX'e yazar. CX yazmacının değeri değişmez.",
  );
});

test("adim.asm hazırlanmış kaynakla eşleşir, düzenleme eşleşmeyi bozar", () => {
  const text = sample("adim.asm");
  assert.equal(matchesStepSource(text), true);
  assert.equal(matchesStepSource(text.replace(/\n/g, "\r\n")), true);
  assert.equal(
    matchesStepSource(text.toLowerCase().replace("ax, 10", "ax,10")),
    true,
  );
  assert.equal(
    matchesStepSource(text.replace("MOV AX, 10", "MOV AX, 11")),
    false,
  );
  assert.equal(matchesStepSource(`${text}\nINC CX`), false);
});

test("8086 sözcük sınıfları ve 8086 dışı komutlar", () => {
  assert.equal(classifyAsmWord("mov"), "mnemonic");
  assert.equal(classifyAsmWord("AX"), "register");
  assert.equal(classifyAsmWord("ORG"), "directive");
  for (const word of ["PUSHA", "EAX", "MOVZX", "CPUID", "FS", "RAX"]) {
    assert.equal(classifyAsmWord(word), "not8086", word);
  }
  assert.match("0Ah", ASM_NUMBER);
  assert.match("1010b", ASM_NUMBER);
  assert.match("10", ASM_NUMBER);
});

test("örnek 8086 dosyalarında 8086 dışı sözcük yok", () => {
  for (const name of ["adim.asm", "ornek.asm"]) {
    for (const line of sample(name).split(/\r?\n/)) {
      const code = line.replace(/;.*$/, "").replace(/'[^']*'/g, "");
      for (const word of code.match(
        new RegExp(ASM_WORD.source.slice(1), "g"),
      ) ?? []) {
        assert.notEqual(classifyAsmWord(word), "not8086", `${name}: ${word}`);
      }
    }
  }
});
