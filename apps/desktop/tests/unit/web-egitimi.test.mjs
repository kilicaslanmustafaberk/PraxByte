/** HTML ve CSS eğitiminin yapısı ve projeleri (0.9.5). Sayfaların ölçülmesini web-dogrula.mjs tarayıcıda yapar. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { egitimBul, yolaGore } from "../../src/lessons/egitimler.ts";
import { BILGI } from "../../src/lessons/web/ortak.ts";
import { PROJE_ACIKLAMA } from "../../src/weblab/projeAciklama.ts";
import { PROJELER } from "../../src/weblab/projeler.ts";

const web = CATALOG.filter((l) => l.course.id === "web");

test("73 HTML ve CSS dersi dolu, sıralı ve kaynaklıdır", async () => {
  assert.equal(web.length, 73);
  const kod = web.map((l) => l.module.code);
  // 0.9.6: her modül tek parça durur; HTML modülleri CSS modüllerinden önce gelir.
  const sira = kod.filter((k, i) => k !== kod[i - 1]);
  assert.equal(new Set(sira).size, sira.length);
  assert.deepEqual(sira, [
    ...["W00", "W10", "W01", "W11", "W02", "W12", "W13", "W14"],
    ...["W03", "W20", "W21", "W04", "W22", "W05", "W23", "W06", "W24", "W25"],
    "W07",
  ]);
  for (const m of web) {
    assert.match(m.id, /^web\.w\d\d-[a-z0-9-]+$/);
    const l = await m.load();
    assert.equal(l.id, m.id);
    assert.ok(l.sources.length > 0, `${m.id}: kaynak yok`);
    assert.ok(l.exercises.length >= 3, `${m.id}: alıştırma az`);
    assert.equal(
      new Set(l.exercises.map((g) => g.id)).size,
      l.exercises.length,
      m.id,
    );
  }
});

test("her derste canlı örnek vardır ve her örneğin tarayıcıda ölçülen bir değeri yazılıdır", async () => {
  for (const m of web) {
    const l = await m.load();
    const o = [...l.intro, ...l.details].filter((s) => s.web);
    assert.ok(o.length > 0, `${m.id}: canlı örnek yok`);
    for (const s of o) {
      assert.ok(s.web.html.trim(), `${m.id}: ${s.heading}`);
      assert.ok(s.web.denetim.length > 0, `${m.id}: ${s.heading} ölçülmüyor`);
    }
  }
});

test("hiçbir ders örneği ağdan dosya istemez", async () => {
  for (const m of web) {
    const l = await m.load();
    for (const s of [...l.intro, ...l.details]) {
      if (!s.web) continue;
      const k = [s.web.html, s.web.css ?? "", s.web.js ?? ""].join("\n");
      assert.doesNotMatch(
        k,
        /<(?:img|script|link|iframe|video)\b[^>]*(?:src|href)=["']?https?:|url\(["']?https?:|@import|\bfetch\(/i,
        `${m.id}: ${s.heading}`,
      );
    }
  }
});

test("yirmi bir web projesinin görevleri tamdır ve önerdiği dersler vardır", () => {
  const id = new Set(web.map((m) => m.id));
  assert.equal(PROJELER.length, 21);
  assert.equal(new Set(PROJELER.map((p) => p.id)).size, 21);
  // Kolaydan zora sıralanır.
  const sira = PROJELER.map((p) => "BOİ".indexOf(p.duzey[0]));
  assert.deepEqual(
    sira,
    [...sira].sort((a, b) => a - b),
  );
  for (const p of PROJELER) {
    assert.deepEqual(
      p.dersler.filter((d) => !id.has(d)),
      [],
      p.id,
    );
    assert.ok(p.gorevler.length >= 5, p.id);
    assert.ok(
      p.gorevler.every((g) => g.metin && g.ipucu),
      p.id,
    );
    assert.notDeepEqual(p.baslangic, p.cozum, p.id);
    assert.ok(PROJE_ACIKLAMA[p.id]?.neden.length >= 3, p.id);
    assert.ok(PROJE_ACIKLAMA[p.id].baskaYol, p.id);
  }
});

test("örnek resimler fotoğraf gibi esner; oranı bozan CSS önizlemede görünür", async () => {
  const { RESIMLER } = await import("../../src/weblab/resimler.ts");
  for (const [ad, adres] of Object.entries(RESIMLER))
    assert.match(
      decodeURIComponent(adres),
      /preserveAspectRatio="none"/,
      `${ad}: resim kutusuna uymak yerine boşluk bırakır`,
    );
});

test("HTML ve CSS yolları dersleri örtüşmeden böler; kalan yalnız ortak derslerdir", () => {
  const e = egitimBul("web");
  const [h, c] = ["html", "css"].map((y) => yolaGore(e, y));
  assert.equal(yolaGore(e, "hepsi"), e);
  assert.ok(h.dersler.length >= 25 && c.dersler.length >= 25);
  const iki = [...h.dersler, ...c.dersler].map((l) => l.id);
  assert.equal(new Set(iki).size, iki.length);
  assert.deepEqual(
    [
      ...new Set(
        e.dersler.filter((l) => !iki.includes(l.id)).map((l) => l.module.code),
      ),
    ],
    ["W07"],
  );
  assert.equal(yolaGore(egitimBul("cpp"), "html").id, "cpp");
});

test("her dersin ön bilgisi katalogda ondan önce gelir", async () => {
  const sira = new Map(web.map((m, i) => [m.id, i]));
  for (const m of web) {
    await m.load();
    for (const o of BILGI[m.id].onBilgi)
      assert.ok(sira.get(o) < sira.get(m.id), `${m.id}: ${o}`);
  }
});
