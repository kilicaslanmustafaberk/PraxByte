/** Teknik İngilizce: kelime kartları ve ileti çözümleme (0128). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  ARALIK,
  ayniKelime,
  bekleyenler,
  iletiyiParcala,
  kartlariOku,
  kartlariYaz,
  ORNEK_ILETILER,
  TEMEL_KELIMELER,
  yanitla,
  yeniKart,
} from "../../src/lessons/kelimeler.ts";
import { sozluk } from "../../src/lessons/terimler.ts";

const dizin = JSON.parse(
  readFileSync(
    new URL("../../src/lessons/dizin.json", import.meta.url),
    "utf8",
  ),
);
const terimler = new Map(sozluk(dizin).map((t) => [t.anahtar, t]));
const GUN = 86_400_000;

test("Temel sözcükler tekildir ve hepsinin açıklaması vardır", () => {
  assert.equal(TEMEL_KELIMELER.length, 45);
  assert.equal(new Set(TEMEL_KELIMELER.map((x) => x.en)).size, 45);
  for (const x of TEMEL_KELIMELER) {
    if (x.terim) {
      const t = terimler.get(x.terim);
      assert.ok(t, `${x.terim} sözlükte yok`);
      assert.equal(t.en.toLowerCase(), x.en);
    } else assert.ok(x.anlam && x.ornek, x.en);
    assert.ok(x.gunluk && x.tr);
  }
});

test("Bilinen kart seyrekleşir, bilinmeyen başa döner", () => {
  let x = yeniKart(1000);
  for (let i = 1; i <= 7; i++) {
    x = yanitla(x, true, 1000);
    const kutu = Math.min(i, ARALIK.length - 1);
    assert.deepEqual([x.kutu, x.sira], [kutu, 1000 + ARALIK[kutu] * GUN]);
  }
  x = yanitla(x, false, 5000);
  assert.deepEqual(x, { kutu: 0, sira: 5000, bakis: 8, bilinen: 7 });
  const l = {
    a: { ...x, sira: 9000 },
    b: { ...x, sira: 20 },
    c: { ...x, sira: 10 },
  };
  assert.deepEqual(bekleyenler(l, 5000), ["c", "b"]);
});

test("Kayıt profile ayrıdır; bozuk kayıt boş liste sayılmaz", () => {
  const m = new Map();
  const depo = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
  };
  assert.deepEqual(kartlariOku("p", depo), {});
  const l = { "en|loop": yeniKart(5) };
  assert.ok(kartlariYaz("p", l, depo));
  assert.deepEqual(kartlariOku("p", depo), l);
  assert.deepEqual(kartlariOku("q", depo), {});
  m.set("kelime-kayit-p", "{bozuk");
  assert.equal(kartlariOku("p", depo), null);
});

test("İleti harfi harfine korunur, sözcükler ve öğrencinin adları ayrılır", () => {
  const tr = new Map(TEMEL_KELIMELER.map((x) => [x.en, x.tr]));
  const bul = (x) => tr.get(x);
  for (const x of [...ORNEK_ILETILER, "it's 'a\nb' \"", ""])
    assert.equal(
      iletiyiParcala(x, bul)
        .map((p) => p.metin)
        .join(""),
      x,
    );
  const p = iletiyiParcala(ORNEK_ILETILER[0], bul);
  assert.equal(p.find((x) => x.metin === "error").anlam, "hata");
  assert.equal(p.find((x) => x.metin === "before").anlam, "önce");
  assert.equal(p.find((x) => x.metin === "'return'").tur, "ad");
  assert.equal(iletiyiParcala("NameError:", bul)[0].anlam, "ad + hata");
  // Nesnenin kendi alanları sözcük sayılmaz.
  assert.equal(iletiyiParcala("constructor toString", bul)[0].anlam, undefined);
  assert.ok(ayniKelime(" To Return", "return"));
  assert.ok(!ayniKelime("", ""));
});
