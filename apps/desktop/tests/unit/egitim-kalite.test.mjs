// Eğitim kalite kontrolü: gerçek veri temiz olmalı, bozuk kopyalarda her denetim gerçekten tetiklenmeli.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  checkAll,
  checkCurriculum,
  checkLessons,
} from "../../../../tools/egitim/kalite.mjs";
import { CATALOG } from "../../src/lessons/catalog.ts";
import * as S from "../../src/lessons/sim8086.ts";
import * as T from "../../src/lessons/types.ts";

const MOV = await CATALOG.find((m) => m.id === "asm8086.01-mov").load();
const l0 = () => MOV;

const root = new URL("../../../../", import.meta.url);
const load = (p) => JSON.parse(readFileSync(new URL(p, root), "utf8"));
const fresh = () => ({
  doc: load("egitim/mufredat/asm8086.json"),
  status: load("egitim/EGITIM_DURUMU.json"),
  sources: load("egitim/kaynaklar.json"),
});
const allTopics = (doc) =>
  doc.seviyeler.flatMap((l) => l.moduller.flatMap((m) => m.konular));
const topic = (doc, id) => allTopics(doc).find((t) => t.id === id);
const run = (f) => {
  const x = fresh();
  f(x);
  return checkCurriculum(x.doc, x.status, x.sources).errors.join("\n");
};

test("gerçek müfredat, durum ve ders verisi hatasız", async () => {
  const r = await checkAll();
  assert.deepEqual(r.errors, []);
  assert.ok(r.topics >= 50);
});

test("mevcut ders kimliği ve ilerleme anahtarı korunuyor", () => {
  const { doc, status } = fresh();
  assert.equal(
    topic(doc, "asm8086.A03.mov-temel").uygulamaDersi,
    "asm8086.01-mov",
  );
  assert.equal(MOV.id, "asm8086.01-mov");
  assert.notEqual(
    status.diller.asm8086.konular["asm8086.A03.mov-temel"].asama,
    "tamamlandi",
  );
});

test("yinelenen ve geçersiz kimlik yakalanır", () => {
  assert.match(
    run((x) => {
      topic(x.doc, "asm8086.A05.neg").id = "asm8086.A05.sub";
    }),
    /Yinelenen kimlik/,
  );
  assert.match(
    run((x) => {
      topic(x.doc, "asm8086.A05.neg").altBasliklar[0].id = "Boşluk var";
    }),
    /Geçersiz kimlik/,
  );
});

test("kırık bağlantı, sıra dışı ön bilgi ve döngü yakalanır", () => {
  assert.match(
    run((x) => {
      topic(x.doc, "asm8086.A05.neg").onBilgi.push("asm8086.yok");
    }),
    /Kırık konu bağlantısı/,
  );
  assert.match(
    run((x) => {
      topic(x.doc, "asm8086.A04.add").onBilgi.push("asm8086.A05.sub");
    }),
    /sırada sonra/,
  );
  assert.match(
    run((x) => {
      topic(x.doc, "asm8086.A04.add").onBilgi.push("asm8086.A04.bayraklar");
    }),
    /Döngüsel ön koşul/,
  );
  assert.match(
    run((x) => {
      x.doc.projeler[0].gerekli.push("asm8086.yok");
    }),
    /Kırık bağlantı/,
  );
});

test("eksik hedef, alt başlık, kaynak ve kayıtsız kaynak yakalanır", () => {
  assert.match(
    run((x) => {
      topic(x.doc, "asm8086.A05.neg").hedefler = [];
    }),
    /Öğrenme hedefi yok/,
  );
  assert.match(
    run((x) => {
      topic(x.doc, "asm8086.A05.neg").altBasliklar = [];
    }),
    /Alt başlık yok/,
  );
  assert.match(
    run((x) => {
      topic(x.doc, "asm8086.A05.neg").kaynaklar = [];
    }),
    /Kaynaksız konu/,
  );
  assert.match(
    run((x) => {
      topic(x.doc, "asm8086.A05.neg").kaynaklar[0].kaynak = "w3";
    }),
    /Kayıtsız kaynak/,
  );
  assert.match(
    run((x) => {
      x.doc.projeler.pop();
    }),
    /proje sayısı 3/,
  );
});

test("birleşik uygulama dersi yalnız ön koşul konular derslenince kabul edilir", () => {
  assert.equal(
    run(() => {}),
    "",
  );
  assert.match(
    run((x) => {
      const g = x.doc.birlesikUygulamalar.find(
        (b) => b.id === "asm8086.birlesik.karar-dongu",
      );
      g.uygulamaDersi = "asm8086.birlesik-karar-dongu";
      // Ön koşul konulardan birinin dersi yokmuş gibi yapılır; sonuç ilerlemeye bağlı kalmaz.
      for (const s of x.doc.seviyeler)
        for (const m of s.moduller)
          for (const k of m.konular)
            if (k.id === "asm8086.A09.dongu-kaliplari") delete k.uygulamaDersi;
    }),
    /ön koşulu henüz derslenmedi: asm8086\.birlesik\.karar-dongu/,
  );
});

test("üretim durumu tutarsızlıkları yakalanır", () => {
  const K = "asm8086.A05.neg";
  assert.match(
    run((x) => {
      delete x.status.diller.asm8086.konular[K];
    }),
    /Üretim durumunda yok/,
  );
  assert.match(
    run((x) => {
      x.status.diller.asm8086.konular[K].asama = "bitti";
    }),
    /Geçersiz aşama/,
  );
  assert.match(
    run((x) => {
      x.status.diller.asm8086.konular[K].asama = "tamamlandi";
    }),
    /doğrulama\/alıştırma eksik/,
  );
  assert.match(
    run((x) => {
      x.status.diller.asm8086.konular["asm8086.A99.x"] = {};
    }),
    /kullanılmayan/,
  );
  assert.match(
    run((x) => {
      delete x.status.diller.asm8086.konular["asm8086.A03.mov-temel"]
        .uygulamaDersi;
    }),
    /Uygulama dersi eşleşmiyor/,
  );
});

const lessonApi = { ...T, ...S };
const catalogCopy = async (patch) => {
  const meta = CATALOG.find((m) => m.id === "asm8086.01-mov");
  const c = await meta.load();
  const l = {
    ...c,
    demo: structuredClone(c.demo),
    exercises: [...c.exercises],
  };
  patch(l);
  return checkLessons(
    [meta],
    new Map([[meta.id, l]]),
    allTopics(fresh().doc),
    lessonApi,
    10,
  )
    .errors.filter((e) => !e.includes("uygulamada olmayan"))
    .join("\n");
};

test("ders verisinde geçersiz örnek sonucu, eksik alıştırma, yanlış cevap ve 8086 dışı biçim yakalanır", async () => {
  assert.equal(await catalogCopy(() => {}), "");
  assert.match(
    await catalogCopy((l) => {
      l.demo.expect = { AX: 99 };
    }),
    /Geçersiz örnek sonucu/,
  );
  assert.match(
    await catalogCopy((l) => {
      l.demo.notes = l.demo.notes.slice(1);
    }),
    /adım açıklaması/,
  );
  assert.match(
    await catalogCopy((l) => {
      l.exercises.pop();
    }),
    /Kolay, Orta, Zor/,
  );
  assert.match(
    await catalogCopy((l) => {
      l.demo.code = ["MOV EAX, 10", "MOV CX, AX"];
    }),
    /Hazır örnek çalışmıyor/,
  );
  const easy = l0().exercises[0];
  assert.match(
    await catalogCopy((l) => {
      l.exercises[0] = {
        ...easy,
        make: (s) => ({ ...easy.make(s), code: ["SHL AX, 4"] }),
      };
    }),
    /8086'da olmayan/,
  );
  const mid = l0().exercises[1];
  assert.match(
    await catalogCopy((l) => {
      l.exercises[1] = {
        ...mid,
        make: (s) => {
          const e = mid.make(s);
          return {
            ...e,
            fields: e.fields.map((f) => ({ ...f, answer: f.answer + 1 })),
            traps: [],
          };
        },
      };
    }),
    /Geçersiz cevap|Doğru/,
  );
  const hard = l0().exercises[2];
  assert.match(
    await catalogCopy((l) => {
      l.exercises[2] = {
        ...hard,
        make: (s) => ({
          ...hard.make(s),
          answer: ["MOV AX, AX", "", ""].slice(0, hard.make(s).blanks.length),
        }),
      };
    }),
    /Örnek çözüm denetimden geçmiyor/,
  );
  assert.match(
    await catalogCopy((l) => {
      l.exercises[0] = { ...easy, families: ["tek"] };
    }),
    /Tek kurgu ailesi/,
  );
  assert.match(
    await catalogCopy((l) => {
      l.topic = "asm8086.A05.sub";
    }),
    /başka konuya bağlı/,
  );
  assert.match(
    await catalogCopy((l) => {
      l.mistakes = [];
    }),
    /Sık hata yok/,
  );
});

import { checkProjects } from "../../../../tools/egitim/kalite.mjs";
// --- Bitirme projeleri (0.6C.12) -------------------------------------------------------
import { loadProject, PROJECTS } from "../../src/projects/catalog.ts";
import { evaluate } from "../../src/projects/evaluate.ts";

const projectSet = async () =>
  Promise.all(
    // Bu sınamalar Assembly müfredatıyla çalışır; C++ projeleri checkAll içinde denetlenir.
    PROJECTS.filter((m) => m.language === "asm8086").map(async (meta) => ({
      meta: { ...meta },
      content: structuredClone({
        ...(await loadProject(meta.id)),
        evaluation: null,
      }),
      evaluation: (await loadProject(meta.id)).evaluation,
    })),
  );
const runProjects = async (f) => {
  const list = (await projectSet()).map((p) => ({
    meta: p.meta,
    content: { ...p.content, evaluation: p.evaluation },
  }));
  const doc = fresh().doc;
  f(list, doc);
  const lessons = new Set(CATALOG.map((m) => m.id));
  return checkProjects(list, doc.projeler, lessons, {
    evaluate,
    check: S.check,
    ek: T.ek ?? (await import("../../src/lessons/asm8086/common.ts")).ek,
  }).errors.join("\n");
};

test("proje denetimleri gerçek veride temiz, bozuk kopyada tetiklenir", async () => {
  assert.equal(await runProjects(() => {}), "");
  assert.match(
    await runProjects((l) => {
      l[0].meta.title = "Başka";
    }),
    /başlığı müfredattan farklı/,
  );
  assert.match(
    await runProjects((_l, d) => {
      d.projeler.pop();
    }),
    /Müfredatta olmayan proje/,
  );
  assert.match(
    await runProjects((l) => {
      l[1].content.related = [{ lessonId: "yok", title: "x" }];
    }),
    /Kırık ders bağlantısı/,
  );
  assert.match(
    await runProjects((l) => {
      l[0].content.help.hint = "Önce CX'ye bak.";
    }),
    /Türkçe ek okunuşa uymuyor/,
  );
  assert.match(
    await runProjects((l) => {
      l[2].content.help.solution = l[2].content.help.solution.slice(0, -1);
    }),
    /tam değerlendirmeden geçmiyor/,
  );
  assert.match(
    await runProjects((l) => {
      l[0].content.starter = l[0].content.help.solution;
    }),
    /Başlangıç kodu projeyi geçiyor/,
  );
});

for (const [id, seed] of [
  ["kolay-bayt-sirasi", 226],
  ["makine-kodu-orta", 957],
]) {
  test(`Bayt sırası seçenekleri farklı olmalı: ${id}`, async () => {
    for (const m of CATALOG) {
      const g = (await m.load()).exercises.find((x) => x.id === id);
      if (!g) continue;
      const q = g.make(seed).questions[0];
      assert.equal(new Set(q.options).size, q.options.length);
      return;
    }
    assert.fail(id);
  });
}

test("kaynaktaki bütün ders bağlantıları gerçek bir derse gider", async () => {
  const { globSync, readFileSync: oku } = await import("node:fs");
  const { CATALOG: katalog } = await import("../../src/lessons/catalog.ts");
  const ders = new Set(katalog.map((l) => l.id));
  const kok = new URL("../../", import.meta.url);
  const kopuk = [];
  for (const f of globSync("src/**/*.{ts,tsx}", { cwd: kok }))
    for (const [, id] of oku(
      new URL(f.replaceAll("\\", "/"), kok),
      "utf8",
    ).matchAll(
      /["'`]((?:cpp|asm8086|tsql|javascript|web|git|python|c|elektronik|donanim)\.[a-z]\d\d-[a-z0-9-]+)["'`]/g,
    ))
      if (!ders.has(id)) kopuk.push(`${f}: ${id}`);
  assert.deepEqual(kopuk, []);
});
