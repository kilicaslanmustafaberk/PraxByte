import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { ALISTIRMA_EN_JS } from "../../src/dil/alistirma-en-js.ts";
import { ALISTIRMA_EN_WEB } from "../../src/dil/alistirma-en-web.ts";
import {
  alistirmaMetinleri,
  kalibaAyir,
  ureteciCevir,
} from "../../src/dil/alistirmaCeviri.ts";
import { ARAYUZ_EN } from "../../src/dil/arayuz-en.ts";
import { dersiCevir } from "../../src/dil/dersCeviri.ts";
import { DERSLER_EN } from "../../src/dil/dersler-en.ts";
import { en } from "../../src/dil/en.ts";
import { cev, dil, metinler } from "../../src/dil/index.ts";
import { KARSILASTIRMA_EN } from "../../src/dil/karsilastirma-en.ts";
import { KATALOG_EN } from "../../src/dil/katalog-en.ts";
import { KONU_EN_JS } from "../../src/dil/konu-en-js.ts";
import { tr } from "../../src/dil/tr.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import {
  konuKalibi,
  konuMetni,
  konuyuCevir,
} from "../../src/lessons/etkilesim/ceviri.ts";
import {
  JS_KONU_KIMLIKLERI,
  KONULAR,
} from "../../src/lessons/etkilesim/konular.ts";
import { varsayilanlar } from "../../src/lessons/etkilesim/tip.ts";
import { KARSILASTIRMALAR } from "../../src/lessons/karsilastirmalar.ts";
import { soruGecerli, soruOzeti } from "../../src/lessons/soru.ts";

const yollar = (o, on = "") =>
  Object.entries(o).flatMap(([k, v]) =>
    v && typeof v === "object" ? yollar(v, `${on}${k}.`) : [[on + k, v]],
  );

test("açılışta dil Türkçedir", () => {
  assert.equal(dil(), "tr");
  assert.equal(metinler(), tr);
});

test("iki dilde aynı metinler ve değişkenler vardır; boş ya da çevrilmemiş metin yok", () => {
  const [a, b] = [yollar(tr), new Map(yollar(en))];
  assert.deepEqual(a.map(([k]) => k).sort(), [...b.keys()].sort());
  for (const [k, v] of a) {
    const c = b.get(k);
    assert.equal(typeof c, typeof v, k);
    if (typeof v === "function") {
      assert.equal(c.length, v.length, k);
      assert.ok(c("@@").includes("@@") && v("@@").includes("@@"), k);
    }
    const yazi = typeof c === "function" ? c("X") : c;
    assert.ok(yazi.trim() && !/[çğışÇĞİŞ]/.test(yazi), `${k}: ${yazi}`);
  }
});

test("çevrilen derslerin anlatımı asıl dersle aynı yapıdadır; kod ve sorular değişmez", async () => {
  const l = Object.entries(DERSLER_EN);
  for (const [e, sayi] of Object.entries({
    cpp: 87,
    asm8086: 67,
    tsql: 65,
    javascript: 60,
    web: 24,
  }))
    assert.equal(l.filter(([id]) => id.startsWith(`${e}.`)).length, sayi, e);
  for (const [id, c] of l) {
    const d = await CATALOG.find((m) => m.id === id).load();
    for (const [a, b] of [
      [d.intro, c.giris],
      [d.details, c.ayrinti],
    ]) {
      assert.equal(a.length, b.length, id);
      a.forEach((s, i) => {
        assert.equal(
          s.paragraphs.length,
          b[i][1].length,
          `${id}: ${s.heading}`,
        );
        const [x, y] = [s.table && [s.table.head, ...s.table.rows], b[i][2]];
        // Sorgu sonucu veridir; çevrilmezse asıl tablo gösterilir.
        if (!y && s.code) return;
        assert.deepEqual(
          x?.map((r) => r.length),
          y?.map((r) => r.length),
          `${id}: ${s.heading}`,
        );
        if (b[i][3]) assert.equal(b[i][3].length, s.code.length);
      });
    }
    assert.equal(d.terms.length, c.terimler.length, id);
    assert.equal(d.mistakes.length, c.hatalar.length, id);
    assert.equal(d.realWorld.length, c.gercek.length, id);
    const n = d.trace?.steps.length ?? d.demo?.notes.length;
    assert.equal(c.notlar?.length, n, `${id}: adım açıklamaları`);
    const y = dersiCevir(d, c);
    assert.equal(y.exercises, d.exercises);
    assert.deepEqual(y.sources, d.sources);
    assert.deepEqual(y.trace?.code, d.trace?.code);
    // Ders 00 sözde kodu ve tablolardaki veri adları dışında çeviride Türkçe harf kalmaz.
    const yazi = JSON.stringify(c).replace(
      /EĞER|İSE|Çamaşır suyu|Sıvı sabun|İzmir|Şişe|Pirinç|Bez çanta|Azalıyor|İçecek|Kırtasiye|Temel gıda|Sevgi Taş|Onur Kılıç|Emre Güneş|Kerem Uçar|Lale Şen|soğuk|yöresel|İlker Su/g,
      "",
    );
    assert.doesNotMatch(yazi, /[çğışÇĞİŞ]/, id);
  }
});

const yerTutucular = (s) => (s.match(/\{\d+\}/g) ?? []).sort().join();

/**
 * 0.9.6'da eklenen web modüllerinin (W10-W14, W20-W25) alıştırmaları henüz çevrilmedi; İngilizce seçimi kullanıcıya
 * açık değildir ve bu metinler Türkçe kalır. İngilizce açılmadan önce çevrilip bu istisna kaldırılmalıdır.
 */
const CEVIRI_BEKLEYEN = /^web\.w[12]\d-/;

test("web ve JavaScript alıştırmaları tam çevrilidir; kod, cevap ve özet değişmez", async () => {
  for (const [egitim, sozluk] of [
    ["web", ALISTIRMA_EN_WEB],
    ["javascript", ALISTIRMA_EN_JS],
  ]) {
    for (const [tr, en] of Object.entries(sozluk)) {
      assert.equal(yerTutucular(tr), yerTutucular(en), tr);
      // Örnek kodun Türkçe verisi ('Hazır', <b>Son gün yarın!</b>) tırnak ya da etiket içinde kalır.
      const yazi = en.replace(/'[^']*'|“[^”]*”|<[^>]*>[^<]*<[^>]*>/g, "");
      assert.doesNotMatch(yazi, /[çğışÇĞİŞ]/, en);
    }
    for (const m of CATALOG.filter((m) => m.course.id === egitim))
      for (const g of (await m.load()).exercises) {
        const c = ureteciCevir(g, sozluk);
        for (let seed = 0; seed < 40; seed++) {
          const [a, b] = [g.make(seed), c.make(seed)];
          const ad = `${m.id} ${g.id} ${seed}`;
          if (!CEVIRI_BEKLEYEN.test(m.id))
            for (const s of alistirmaMetinleri(a))
              assert.ok(kalibaAyir(s)[0] in sozluk, `${ad}: ${s}`);
          assert.ok(soruGecerli(b), ad);
          assert.equal(soruOzeti(a), soruOzeti(b), ad);
          for (const k of ["code", "expected", "accept", "blanks", "tests"])
            assert.deepEqual(a[k], b[k], ad);
          for (const [i, q] of (b.questions ?? []).entries()) {
            const s = a.questions[i];
            assert.equal(new Set(q.options).size, s.options.length, ad);
            assert.equal(
              q.options.indexOf(q.answer),
              s.options.indexOf(s.answer),
              ad,
            );
            assert.equal(
              Object.keys(q.why ?? {}).filter((o) => q.options.includes(o))
                .length,
              Object.keys(s.why ?? {}).filter((o) => s.options.includes(o))
                .length,
              ad,
            );
          }
        }
      }
  }
});

/** Seçenekleri ve kutuları tek tek, sayıları alt ve üst sınırla dener. */
function* degerler(k) {
  let l = [varsayilanlar(k)];
  for (const g of k.girdiler) {
    const d =
      g.tur === "sec"
        ? g.sec.map(([v]) => v)
        : g.tur === "kutu"
          ? [true, false]
          : g.tur === "sayi"
            ? [...new Set([g.v, g.min, g.max, g.min + 1, g.max - 1])]
            : [g.v];
    l = l.flatMap((p) => d.map((v) => ({ ...p, [g.id]: v }))).slice(0, 900);
  }
  yield* l;
}

test("JavaScript etkileşimli konuları tam çevrilidir; cevap ve adım sayısı değişmez", () => {
  const eksik = new Set();
  const c = (s) => {
    const [kalip] = konuKalibi(s);
    if (!(kalip in KONU_EN_JS)) eksik.add(kalip);
    return konuMetni(s, KONU_EN_JS);
  };
  assert.equal(JS_KONU_KIMLIKLERI.length > 40, true);
  for (const id of JS_KONU_KIMLIKLERI) {
    const asil = KONULAR[id];
    const k = konuyuCevir(asil, c);
    for (const p of degerler(asil)) {
      k.denetle?.(p);
      if (asil.denetle?.(p)) continue;
      assert.equal(k.tahmin(p).cevap, asil.tahmin(p).cevap, id);
      const [a, b] = [k.hesapla(p), asil.hesapla(p)];
      assert.equal(a.adimlar.length, b.adimlar.length, id);
      assert.deepEqual(a.kod, b.kod, id);
    }
  }
  assert.deepEqual([...eksik], []);
  const yer = (s) => (s.match(/\{\d+\}/g) ?? []).sort().join();
  for (const [k, v] of Object.entries(KONU_EN_JS))
    assert.equal(yer(v), yer(k), k);
});

test("dil karşılaştırmalarının anlatımı tam çevrilidir", () => {
  const eksik = KARSILASTIRMALAR.flatMap((k) => [
    k.baslik,
    k.amac,
    k.fark,
    k.yanilgi,
    ...Object.values(k.diller).map((d) => d.aciklama),
  ]).filter((x) => !KARSILASTIRMA_EN[x]);
  assert.deepEqual(eksik, []);
});

test("tırnak içindeki değer yer tutucu olur, kesme işaretli ek olmaz", () => {
  assert.deepEqual(konuKalibi("a'nın türü 'metin' ve 5"), [
    "a'nın türü {0} ve {1}",
    ["'metin'", "5"],
  ]);
});

/** Kaynaktaki `cev("…")` çağrılarının anahtarları. */
const anahtarlar = () => {
  const kok = new URL("../../", import.meta.url);
  const l = new Map();
  for (const f of globSync("src/**/*.{ts,tsx}", { cwd: kok })) {
    const s = readFileSync(new URL(f.replaceAll("\\", "/"), kok), "utf8");
    for (const [, k] of s.matchAll(/\bcev\(\s*("(?:[^"\\\n]|\\.)*")/g))
      l.set(JSON.parse(k), f);
    for (const [, k] of s.matchAll(/\bcev\(\s*'((?:[^'\\\n]|\\.)*)'/g))
      l.set(k.replace(/\\(.)/g, "$1"), f);
  }
  return l;
};

test("ekrandaki her metnin İngilizcesi vardır; değişkenler korunur, artık anahtar kalmaz", () => {
  const l = anahtarlar();
  assert.ok(l.size > 2000, String(l.size));
  const eksik = [...l].filter(([k]) => !(k in ARAYUZ_EN));
  assert.deepEqual(eksik, []);
  const yer = (s) => (s.match(/\{\d\}/g) ?? []).sort().join();
  for (const [k, v] of Object.entries(ARAYUZ_EN)) {
    assert.ok(l.has(k), `kullanılmayan anahtar: ${k}`);
    assert.equal(yer(v), yer(k), k);
    assert.ok(v.trim(), k);
    assert.doesNotMatch(v, /[çğışÇĞİŞ]/, k);
  }
});

test("Türkçede metin olduğu gibi döner; değer içindeki süslü parantez bozulmaz", () => {
  assert.equal(cev("Kaydet"), "Kaydet");
  assert.equal(cev("{0} / {1} ders", 2, "{0}"), "2 / {0} ders");
});

test("her dersin ve modülün adı ile özeti çevrilmiştir", () => {
  const l = new Set(
    CATALOG.flatMap((m) => [m.title, m.summary, m.module.title]),
  );
  assert.deepEqual(
    [...l].filter((k) => !KATALOG_EN[k]?.trim()),
    [],
  );
  for (const [k, v] of Object.entries(KATALOG_EN)) {
    assert.ok(l.has(k), k);
    assert.doesNotMatch(v, /[çğışÇĞİŞ]/, k);
  }
});

test("çeviri bölümün Türkçe başlığını ve soruları korur; son okunan yer dil değişince kaybolmaz", () => {
  const ders = {
    intro: [
      { heading: "Ne işe yarar?", paragraphs: ["a"] },
      { heading: "Örnek", paragraphs: ["b"] },
    ],
    details: [],
    terms: [],
    mistakes: [],
    realWorld: [],
    exercises: [{ kind: "choice" }],
  };
  const c = dersiCevir(ders, {
    neden: "",
    kullanim: "",
    giris: [["What is it for?", ["a"]]],
    ayrinti: [],
    terimler: [],
    hatalar: [],
    gercek: [],
  });
  assert.equal(c.intro[0].heading, "What is it for?");
  assert.deepEqual(
    c.intro.map((s) => s.asil ?? s.heading),
    ders.intro.map((s) => s.heading),
  );
  assert.equal(c.exercises, ders.exercises);
});
