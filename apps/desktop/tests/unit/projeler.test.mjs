// Bitirme projeleri (0.6C.11–12): değerlendirici, örnek, alternatif ve tipik yanlış çözümler.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LIMITS } from "../../src/projects/asm8086/evaluator.ts";
import { loadProject, PROJECTS } from "../../src/projects/catalog.ts";
import { evaluate } from "../../src/projects/evaluate.ts";
import { createRunner } from "../../src/projects/runner.ts";

const projects = Object.fromEntries(
  await Promise.all(
    PROJECTS.filter((m) => m.language === "asm8086").map(async (m) => [
      m.id,
      await loadProject(m.id),
    ]),
  ),
);
const P = {
  otopark: projects["asm8086.proje.otopark"],
  depo: projects["asm8086.proje.depo-sayim"],
  sensor: projects["asm8086.proje.sensor-tamponu"],
};
const full = (p, lines) => evaluate(p, lines.join("\n"), "full", 1);
const messages = (r) => [
  ...r.problems.map((x) => x.message),
  ...r.cases.flatMap((c) => [
    ...(c.error ? [c.error.message] : []),
    ...c.failures.map((f) => f.message),
  ]),
];
const failed = (r) =>
  new Set(r.requirements.filter((x) => !x.passed).map((x) => x.id));
function rejects(p, lines, requirement, pattern) {
  const r = full(p, lines);
  assert.equal(r.status, "failed", "yanlış çözüm kabul edildi");
  if (requirement)
    assert.ok(
      failed(r).has(requirement),
      `${requirement} başarısız sayılmadı: ${[...failed(r)]}`,
    );
  if (pattern)
    assert.ok(
      messages(r).some((m) => pattern.test(m)),
      `beklenen ileti yok: ${messages(r).slice(0, 4).join(" | ")}`,
    );
  // Yanlış yanıtta çözüm gösterilmez.
  const sol = p.help.solution.join("\n");
  for (const m of messages(r)) assert.ok(!sol.includes(m));
  return r;
}

test("katalog ve içerik uyumlu; kimlikler müfredatla aynı", () => {
  const asm = PROJECTS.filter((p) => p.language === "asm8086");
  assert.deepEqual(
    asm.map((p) => p.id),
    [
      "asm8086.proje.otopark",
      "asm8086.proje.depo-sayim",
      "asm8086.proje.sensor-tamponu",
    ],
  );
  for (const m of asm) {
    const p = projects[m.id];
    assert.equal(p.id, m.id);
    assert.equal(p.version, m.version);
    const req = new Set(p.requirements.map((r) => r.id));
    for (const ms of p.milestones)
      for (const r of ms.requirements) assert.ok(req.has(r), r);
    const cases = p.evaluation.cases();
    assert.ok(cases.some((c) => !c.hidden) && cases.some((c) => c.hidden));
    assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
    for (const c of cases)
      for (const ch of c.checks)
        assert.ok(req.has(ch.requirement), ch.requirement);
    for (const r of req)
      assert.ok(
        cases.some((c) => c.checks.some((ch) => ch.requirement === r)) ||
          (p.evaluation.statics ?? []).some((s) => s.requirement === r),
        `sınanmayan gereksinim: ${r}`,
      );
    assert.equal(
      p.help.explained.every(
        (e) => e.line >= 1 && e.line <= p.help.solution.length,
      ),
      true,
    );
    assert.ok(p.sources.length > 0);
  }
});

test("örnek çözümler bütün sınamalardan geçer; başlangıç kodu geçmez", () => {
  for (const p of Object.values(projects)) {
    const r = full(p, p.help.solution);
    assert.equal(
      r.status,
      "passed",
      `${p.id}: ${messages(r).slice(0, 3).join(" | ")}`,
    );
    assert.equal(r.passed, r.total);
    assert.ok(r.cases.every((c) => c.steps < LIMITS.stepsPerCase / 20));
    assert.equal(full(p, p.starter).status, "failed", p.id);
  }
});

test("örnek kipi gizli sınamaları çalıştırmaz; gizli sınama veri göstermez", () => {
  const p = P.otopark;
  const ex = evaluate(p, p.help.solution.join("\n"), "examples", 7);
  assert.equal(ex.runId, 7);
  assert.ok(ex.cases.length > 0 && ex.cases.every((c) => !c.hidden));
  const all = full(p, p.starter);
  for (const c of all.cases.filter((c) => c.hidden)) {
    assert.equal(c.shown, undefined);
    assert.equal(c.outputs, undefined);
  }
  assert.ok(
    all.cases.filter((c) => !c.hidden).every((c) => Array.isArray(c.shown)),
  );
});

test("sınamalar bağımsız başlar: önceki sınamanın durumu sonrakine taşınmaz", () => {
  // Sayaçları sıfırlamayan çözüm yalnız 'önceki günden kalan' sınamalarda kalır.
  const sol = P.otopark.help.solution.filter((l) => !/\[030[34]h\], 0/.test(l));
  const r = full(P.otopark, sol);
  const bad = r.cases.filter((c) => !c.passed).map((c) => c.id);
  assert.ok(bad.includes("sayac-sifirla"));
  assert.ok(!bad.includes("ornek-karisik") && !bad.includes("tam-kapasite"));
});

test("sözdizimi, desteklenmeyen komut ve sınırlar", () => {
  const p = P.otopark;
  const syn = evaluate(p, "MOV AX,\nfoo bar", "syntax", 2);
  assert.equal(syn.status, "error");
  assert.ok(syn.problems[0].line >= 1);
  const ok = evaluate(p, p.help.solution.join("\n"), "syntax", 3);
  assert.equal(ok.status, "passed");
  assert.equal(ok.cases.length, 0);
  const unsupported = full(p, ["        MOV EAX, 1"]);
  assert.equal(unsupported.status, "error");
  assert.equal(full(p, ["        PUSHA"]).status, "error");
  const long = evaluate(p, "NOP\n".repeat(LIMITS.instructions + 1), "full", 4);
  assert.equal(long.status, "limit");
  assert.equal(
    evaluate(p, "; x\n".repeat(LIMITS.lines + 1), "full", 5).status,
    "limit",
  );
  assert.equal(
    evaluate(p, "x".repeat(LIMITS.chars + 1), "full", 6).status,
    "limit",
  );
});

test("sonsuz döngü ve uzun REP sınırda durur, arayüz için hızlı biter", () => {
  // Sınır tek değerlendirme içindir. Öteki sınamalar aynı anda çalıştığı için en hızlı deneme sayılır.
  const sureli = (kod) => {
    let r;
    let enKisa = Number.POSITIVE_INFINITY;
    for (let i = 0; i < 3 && enKisa >= LIMITS.totalMs; i++) {
      const t = performance.now();
      r = full(P.otopark, kod);
      enKisa = Math.min(enKisa, performance.now() - t);
    }
    assert.ok(
      enKisa < LIMITS.totalMs,
      `değerlendirme süre sınırını aştı: ${Math.round(enKisa)} ms`,
    );
    return r;
  };
  const r = sureli(["dur:    JMP dur"]);
  assert.equal(r.status, "failed");
  assert.ok(r.cases.every((c) => c.error && /sınır/i.test(c.error.message)));
  const rep = sureli([
    "        MOV CX, 0FFFFh",
    "        MOV DI, 0200h",
    "        REP STOSB",
    "        MOV CX, 0FFFFh",
    "        REP STOSB",
  ]);
  assert.ok(rep.cases.every((c) => c.error));
});

// --- Otopark -----------------------------------------------------------------------
const OTOPARK_ALT = [
  "; LODSB ile, sınırlar ters sırada",
  "        CLD",
  "        XOR AX, AX",
  "        MOV [0303h], AL",
  "        MOV [0304h], AL",
  "        MOV CL, [0302h]",
  "        XOR CH, CH",
  "        MOV SI, 0310h",
  "        MOV AH, [0301h]",
  "bak:    CMP CX, 0",
  "        JE son",
  "        LODSB",
  "        DEC CX",
  "        CMP AL, 2",
  "        JE cik",
  "        CMP AH, [0300h]",
  "        JB girer",
  "        ADD BYTE [0303h], 1",
  "        JMP bak",
  "girer:  ADD AH, 1",
  "        JMP bak",
  "cik:    TEST AH, AH",
  "        JZ hata",
  "        SUB AH, 1",
  "        JMP bak",
  "hata:   ADD BYTE [0304h], 1",
  "        JMP bak",
  "son:    MOV [0301h], AH",
  "        HLT",
];
const ot = P.otopark.help.solution;
const swap = (lines, from, to) => lines.map((l) => l.replace(from, to));

test("otopark: alternatif doğru çözüm kabul edilir", () => {
  assert.equal(full(P.otopark, OTOPARK_ALT).status, "passed");
});
test("otopark: kapasite denetimi yoksa dolu otoparka araç alınır", () => {
  const r = rejects(
    P.otopark,
    ot.filter((l) => !/JAE dolu/.test(l)),
    "kapasite",
    /doluyken yeni araç kabul/,
  );
  // İleti hedefli: ilgisiz neden (sıfırın altı, sıfırlama) gösterilmez.
  assert.ok(!messages(r).some((m) => /sıfırın altına|önceki günden/.test(m)));
  assert.ok(!failed(r).has("sifir"));
});
test("otopark: JA ile bir fazla araç alınır", () => {
  rejects(P.otopark, swap(ot, "JAE dolu", "JA dolu"), "kapasite", /doluyken/);
});
test("otopark: boşken çıkışta sayaç sınırı aşar", () => {
  const r = rejects(
    P.otopark,
    ot.filter((l) => !/JE bos/.test(l)),
    "sifir",
    /Boş otoparktan araç çıkınca/,
  );
  assert.ok(!messages(r).some((m) => /doluyken/.test(m)));
});
test("otopark: JCXZ olmadan boş liste bitmez", () => {
  rejects(
    P.otopark,
    ot.filter((l) => !/JCXZ/.test(l)),
    "bos-liste",
    /65 536/,
  );
});
test("otopark: sayaçlar sıfırlanmazsa eski değer kalır", () => {
  rejects(P.otopark, ot.slice(2), "sayaclar", /sıfırla/);
});

// --- Depo sayım ----------------------------------------------------------------------
const DEPO_ALT = [
  "; CMPSW ile; sıra numarası DX'te",
  "karsilastir:",
  "        PUSH BP",
  "        PUSH DI",
  "        PUSH SI",
  "        PUSH DX",
  "        PUSH CX",
  "        PUSH BX",
  "        CMP CX, DX",
  "        JE ayni_boy",
  "        MOV AX, 0FFFFh",
  "        JMP cik",
  "ayni_boy: XOR AX, AX",
  "        XOR DX, DX",
  "        CLD",
  "        JCXZ cik",
  "dongu:  CMPSW",
  "        JE esit",
  "        MOV [BX], DL",
  "        INC BX",
  "        INC AX",
  "esit:   INC DX",
  "        LOOP dongu",
  "cik:    POP BX",
  "        POP CX",
  "        POP DX",
  "        POP SI",
  "        POP DI",
  "        POP BP",
  "        RET",
];
const dp = P.depo.help.solution;
test("depo: alternatif doğru çözüm (CMPSW) kabul edilir", () => {
  const r = full(P.depo, DEPO_ALT);
  assert.equal(r.status, "passed", messages(r).slice(0, 3).join(" | "));
});
test("depo: eksik POP yığını bozar ve yanlış yere döner", () => {
  rejects(P.depo, swap(dp, "son:    POP BP", "son:"), null, /SP|dönmedi|RET/);
});
test("depo: CX korunmazsa yakalanır", () => {
  rejects(
    P.depo,
    dp.filter((l) => !/(PUSH|POP) CX/.test(l)),
    "koruma",
    /CX/,
  );
});
test("depo: bayt karşılaştırma üst baytı kaçırır", () => {
  rejects(
    P.depo,
    swap(
      swap(dp, "MOV DX, [SI]", "MOV DL, [SI]"),
      "CMP DX, [DI]",
      "CMP DL, [DI]",
    ),
    "fark-sayisi",
  );
});
test("depo: konum yerine bayt uzaklığı yazılır", () => {
  const wrong = dp.flatMap((l) =>
    /MOV DX, BP/.test(l)
      ? ["        MOV DX, SI", "        SUB DX, 0310h"]
      : [l],
  );
  rejects(P.depo, wrong, "konumlar", /bayt uzaklığı/);
});
test("depo: uzunluk denetimi yoksa farklı uzunluk tanımlı davranmaz", () => {
  rejects(
    P.depo,
    dp.filter((l) => !/JNE son/.test(l)),
    "fark-sayisi",
    /0FFFFh/,
  );
});
test("depo: yordam yerine RET'siz kod reddedilir", () => {
  const r = full(P.depo, ["karsilastir:", "        MOV AX, 0", "        HLT"]);
  assert.equal(r.status, "failed");
  assert.ok(failed(r).has("yordam"));
});

// --- Sensör tamponu -------------------------------------------------------------------
const SENSOR_ALT = [
  "; DIV ile kalan; durum bellekte",
  "        MOV BYTE [0305h], 0",
  "        MOV CL, [0300h]",
  "        MOV CH, 0",
  "        CMP CX, 0",
  "        JE yaz",
  "tekrar: MOV BL, [0303h]",
  "        MOV BH, 0",
  "        IN AL, 40h",
  "        MOV [BX+0310h], AL",
  "        MOV AL, BL",
  "        INC AL",
  "        MOV AH, 0",
  "        DIV BYTE [0302h]",
  "        MOV [0303h], AH",
  "        MOV AL, [0304h]",
  "        CMP AL, [0302h]",
  "        JB artir",
  "        INC BYTE [0305h]",
  "        JMP devam",
  "artir:  INC BYTE [0304h]",
  "devam:  DEC CX",
  "        JNZ tekrar",
  "yaz:    MOV AL, [0304h]",
  "        OUT 41h, AL",
  "        HLT",
];
const sn = P.sensor.help.solution;
test("sensör: alternatif doğru çözüm (DIV ile kalan) kabul edilir", () => {
  const r = full(P.sensor, SENSOR_ALT);
  assert.equal(r.status, "passed", messages(r).slice(0, 3).join(" | "));
});
test("sensör: önce ilerletip sonra yazmak ölçümleri kaydırır", () => {
  const i = sn.findIndex((l) => /MOV \[BX\+0310h\], AL/.test(l));
  const wrong = [...sn];
  const [w] = wrong.splice(i, 1);
  wrong.splice(i + 4, 0, w);
  rejects(P.sensor, wrong, "tampon");
});
test("sensör: başa dönmeyen konum tampon dışına yazar", () => {
  rejects(
    P.sensor,
    sn.filter((l) => !/MOV BL, 0 /.test(l)),
    "bellek",
    /Tampon dışındaki bellek/,
  );
});
test("sensör: JBE ile bir fazla hücre kullanılır", () => {
  rejects(P.sensor, swap(sn, "JB yer_var", "JBE yer_var"), "bellek");
});
test("sensör: portu iki kez okumak ölçüm kaybettirir", () => {
  const wrong = sn.flatMap((l) =>
    /IN AL, 40h/.test(l) ? [l, "        IN AL, 40h"] : [l],
  );
  rejects(P.sensor, wrong, "port", /fazla okunuyor/);
});
test("sensör: doluluk sınırsız artarsa yakalanır", () => {
  rejects(
    P.sensor,
    sn.filter((l) => !/JAE dolu/.test(l)),
    "indis",
  );
});
test("sensör: ölçüm yokken rapor atlanırsa yakalanır", () => {
  const wrong = [
    ...swap(sn, "rapor:  MOV AL", "        MOV AL"),
    "rapor:  HLT",
  ];
  rejects(P.sensor, wrong, "rapor", /bir kez/);
});

// --- Arayüz tarafı yönetici ----------------------------------------------------------
class FakeWorker {
  static made = [];
  constructor() {
    this.posted = [];
    this.terminated = false;
    FakeWorker.made.push(this);
  }
  postMessage(m) {
    this.posted.push(m);
  }
  terminate() {
    this.terminated = true;
  }
  reply(r) {
    this.onmessage?.({ data: r });
  }
}
const report = (runId, status = "passed") => ({
  runId,
  projectId: "x",
  mode: "full",
  status,
  problems: [],
  cases: [],
  requirements: [],
  passed: 0,
  total: 0,
  ms: 1,
  message: "",
});

test("yönetici: yeni istek eskisini iptal eder, eski yanıt yok sayılır", async () => {
  FakeWorker.made = [];
  const r = createRunner(() => new FakeWorker());
  const a = r.run("x", "a", "full");
  const w1 = FakeWorker.made[0];
  const b = r.run("x", "b", "full");
  assert.equal(w1.terminated, true);
  assert.equal((await a).status, "cancelled");
  const w2 = FakeWorker.made[1];
  w2.reply(report(w1.posted[0].runId)); // eski numara: yok sayılır
  w2.reply(report(w2.posted[0].runId, "failed"));
  assert.equal((await b).status, "failed");
  r.dispose();
  assert.equal(r.workers(), 0);
  await assert.rejects(r.run("x", "c", "full"));
});

test("yönetici: durdur ve süre aşımı işçiyi kapatır", async () => {
  FakeWorker.made = [];
  const r = createRunner(() => new FakeWorker());
  const a = r.run("x", "a", "full");
  r.cancel();
  assert.equal((await a).status, "cancelled");
  assert.equal(FakeWorker.made[0].terminated, true);
  assert.equal(r.workers(), 0);
  const t = performance.now();
  const b = await r.run("x", "b", "full");
  assert.equal(b.status, "timeout");
  assert.ok(performance.now() - t >= LIMITS.totalMs - 50);
  assert.equal(FakeWorker.made[1].terminated, true);
  r.dispose();
});

test("depo: erişilmeyen RET ve sahte dönüş kabul edilmez", () => {
  rejects(
    P.depo,
    [
      ...dp.slice(0, -1),
      "POP WORD [0200h]",
      "MOV [0400h], AX",
      "MOV BYTE [03FEh], 1",
      "HLT",
      "RET",
    ],
    "donus",
  );
});
test("depo: sıfır indisinin de yazılması gerekir", () => {
  rejects(
    P.depo,
    dp.flatMap((l) =>
      l.includes("MOV [BX], DL") ? ["CMP DL, 0", "JE atla", l, "atla:"] : [l],
    ),
    "konumlar",
  );
});
test("sensör: aynı değeri tampon dışına yazmak yasak", () => {
  rejects(P.sensor, ["MOV AL, [0306h]", "MOV [0306h], AL", ...sn], "bellek");
});
test("sensör: gereksiz çıkış yasak", () => {
  rejects(P.sensor, [...sn, "OUT 42h, AL"], "rapor");
});
test("sensör: sözcük genişliğinde port okuması yanlış", () => {
  rejects(P.sensor, swap(sn, "IN AL, 40h", "IN AX, 40h"), "port");
});
test("otopark: çıktı alanı dışına geçici yazma yasak", () => {
  rejects(
    P.otopark,
    ["INC BYTE [0300h]", "DEC BYTE [0300h]", ...P.otopark.help.solution],
    "bellek",
  );
});

test("eski işçinin hata olayı yeni değerlendirmeyi bozamaz", async () => {
  const r = createRunner(() => new FakeWorker());
  const a = r.run("x", "a", "full");
  const old = FakeWorker.made.at(-1);
  const b = r.run("x", "b", "full");
  const active = FakeWorker.made.at(-1);
  old.onerror?.();
  active.reply(report(active.posted[0].runId));
  assert.equal((await a).status, "cancelled");
  assert.equal((await b).status, "passed");
  r.dispose();
});
