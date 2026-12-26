// 0.9.4: Assembly laboratuvarının hazır örnekleri ve derslerle bağları. Örneklerin sonucu Rust sınamasında
// (hazir_ornekler_derlenir_ve_calisir) gerçek NASM ve MartyPC ile doğrulanır.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
  ASM_DERS_ORNEKLERI,
  ASM_ORNEK_ADLARI,
} from "../../src/lab/dersBagi.ts";
import { ASM_ORNEK_ANLATIMI } from "../../src/lab/ornekAnlatim.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { denetle } from "../../src/uygulamalar/denetle.ts";
import { ileriYapilar } from "./konu-sirasi.mjs";

const lab = new URL("../../src/lab/", import.meta.url);
const liste = readFileSync(new URL("ornekler.ts", lab), "utf8");
const rust = readFileSync(
  new URL("../../src-tauri/src/lab/tests.rs", import.meta.url),
  "utf8",
);

test("her örnek dosyası listede ve Rust sınamasında; ders bağları ve adlar geçerli", () => {
  const adlar = Object.fromEntries(
    [...liste.matchAll(/id: "(ornek:[\w-]+)",\s*ad: "([^"]+)"/g)].map((m) => [
      m[1],
      m[2],
    ]),
  );
  assert.deepEqual(ASM_ORNEK_ADLARI, adlar);
  const dosyalar = readdirSync(new URL("ornekler/", lab));
  assert.equal(dosyalar.length, Object.keys(adlar).length);
  for (const d of dosyalar) {
    assert.ok(liste.includes(`./ornekler/${d}?raw`), d);
    assert.ok(rust.includes(`ornek!("${d.replace(".asm", "")}")`), d);
  }
  const konular = liste.slice(
    liste.indexOf("ORNEK_KONULARI"),
    liste.indexOf("export const BOS_DOSYA"),
  );
  const konulu = [...konular.matchAll(/"([a-z][a-z0-9-]*)"/g)].map(
    (m) => `ornek:${m[1]}`,
  );
  assert.deepEqual(konulu.sort(), Object.keys(adlar).sort());
  const ders = new Set(CATALOG.map((l) => l.id));
  const bagli = new Set();
  for (const [id, l] of Object.entries(ASM_DERS_ORNEKLERI)) {
    assert.ok(ders.has(id), id);
    for (const o of l) {
      assert.ok(adlar[o], o);
      bagli.add(o);
    }
  }
  assert.deepEqual([...bagli].sort(), Object.keys(adlar).sort());
});

test("örnek, bağlı olduğu en ileri dersten sonrasını istemez", () => {
  const sira = CATALOG.map((l) => l.id);
  const dosyaOf = (id) => {
    const degisken = liste.match(
      new RegExp(`id: "${id}",[\\s\\S]*?kaynak: (\\w+)`),
    )[1];
    return liste.match(
      new RegExp(`import ${degisken} from "\\./(.+?)\\?raw"`),
    )[1];
  };
  /** Açıklama satırında yerinde anlatılan komutlar. */
  const YERINDE = {
    "ornek:bit-sayma": ["asm8086.a13-adc-sbb"],
    "ornek:xlat": ["asm8086.a12-mantik"],
    "ornek:loop": ["asm8086.a12-mantik"], // XOR ile sıfırlama, satırında açıklanır
  };
  const sorun = [];
  for (const id of Object.keys(ASM_ORNEK_ADLARI)) {
    const son = Object.entries(ASM_DERS_ORNEKLERI)
      .filter(([, l]) => l.includes(id))
      .map(([d]) => d)
      .sort((a, b) => sira.indexOf(b) - sira.indexOf(a))[0];
    const kod = readFileSync(new URL(dosyaOf(id), lab), "utf8").split("\n");
    const ileri = ileriYapilar("asm8086", kod, son).filter(
      (x) => !YERINDE[id]?.includes(x),
    );
    if (ileri.length) sorun.push(`${id} (${son}): ${ileri.join(", ")}`);
  }
  assert.deepEqual(sorun, []);
});

test("her örneğin denemesi uygulanabilir ve anlatılan sonucu verir (eğitim modeli)", () => {
  assert.deepEqual(
    Object.keys(ASM_ORNEK_ANLATIMI)
      .map((k) => `ornek:${k}`)
      .sort(),
    Object.keys(ASM_ORNEK_ADLARI).sort(),
  );
  const sorun = [];
  for (const [k, x] of Object.entries(ASM_ORNEK_ANLATIMI)) {
    const d = liste.match(
      new RegExp(`id: "ornek:${k}",[\\s\\S]*?kaynak: (\\w+)`),
    )[1];
    const dosya = liste.match(
      new RegExp(`import ${d} from "\\./(.+?)\\?raw"`),
    )[1];
    const kod = readFileSync(new URL(dosya, lab), "utf8");
    assert.equal(kod.split(x.eski).length, 2, `${k}: değişecek yer tek olmalı`);
    // Eğitim modeli adres içinde çarpma yazımını tanımaz; boş sanal port gerçek motorda FFh verir.
    const program = kod.replace(x.eski, x.yeni).replaceAll("60h*4", "180h");
    const r = denetle(program, [
      { ad: k, yazmac: x.sonuc, giris: { no: 0x60, degerler: [0xff] } },
    ]);
    if (r.hata) sorun.push(`${k}: satır ${r.hata.satir} ${r.hata.ileti}`);
    for (const y of r.sonuclar)
      if (!y.gecti) sorun.push(`${k}: ${y.beklenen} / ${y.gelen}`);
  }
  assert.deepEqual(sorun, []);
});
