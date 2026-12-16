// Eğitim kalite kontrolü: gerçek veri temiz olmalı, bozuk kopyalarda her denetim gerçekten tetiklenmeli.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  checkAll,
  checkCurriculum,
  checkLessons,
} from "../../../../tools/egitim/kalite.mjs";
import { LESSONS } from "../../src/lessons/index.ts";
import * as T from "../../src/lessons/types.ts";

const root = new URL("../../../../", import.meta.url);
const load = (p) => JSON.parse(readFileSync(new URL(p, root), "utf8"));
const fresh = () => ({
  doc: load("egitim/mufredat/asm8086.json"),
  status: load("EGITIM_DURUMU.json"),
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
  assert.equal(LESSONS[0].id, "asm8086.01-mov");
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

const lessonCopy = (patch) => {
  const l = {
    ...LESSONS[0],
    demo: structuredClone(LESSONS[0].demo),
    exercises: [...LESSONS[0].exercises],
  };
  patch(l);
  return checkLessons([l], allTopics(fresh().doc), T).errors.join("\n");
};

test("ders verisinde geçersiz örnek sonucu, eksik alıştırma, yanlış cevap ve 8086 dışı biçim yakalanır", () => {
  assert.equal(
    lessonCopy(() => {}),
    "",
  );
  assert.match(
    lessonCopy((l) => {
      l.demo.steps[1].values.AX = 99;
    }),
    /Geçersiz örnek sonucu/,
  );
  assert.match(
    lessonCopy((l) => {
      l.exercises.pop();
    }),
    /Kolay, Orta, Zor/,
  );
  assert.match(
    lessonCopy((l) => {
      l.demo.code = ["MOV EAX, 10", ...l.demo.code.slice(1)];
    }),
    /8086'da olmayan/,
  );
  assert.match(
    lessonCopy((l) => {
      l.demo.code = [...l.demo.code, "SHL AX, 4"];
    }),
    /8086'da olmayan/,
  );
  const bad = LESSONS[0].exercises[1];
  assert.match(
    lessonCopy((l) => {
      l.exercises[1] = {
        ...bad,
        make: (s) => ({ ...bad.make(s), answer: { AX: -1, BX: -1, CX: -1 } }),
      };
    }),
    /Geçersiz cevap/,
  );
  assert.match(
    lessonCopy((l) => {
      l.id = "asm8086.99-yok";
    }),
    /karşılığı olmayan ders/,
  );
});
