import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { aciklama } from "../../src/cpplab/tani.ts";

test("Clang tanıları Türkçe açıklanır, bilinmeyen metin yorumlanmaz", () => {
  for (const m of [
    "use of undeclared identifier 'yok'",
    "expected ';' after expression",
    "expected ')'",
    "cannot initialize a variable of type 'int' with an lvalue of type 'char'",
    "'dosya.h' file not found",
    "no matching function for call to 'f'",
    "non-void function does not return a value",
    "redefinition of 'ad'",
  ])
    assert.ok(aciklama(m), m);
  assert.equal(aciklama("unexpected error"), undefined);
});

import { CppTutarlilik } from "../../src/cpplab/tutarlilik.ts";

test("C++: oturum açılmadan gelen olay ve yanıt atılır", () => {
  const t = new CppTutarlilik();
  assert.equal(t.olay({ oturum: 1, istek: 1, tur: "derleniyor" }), false);
  assert.equal(t.yanit({ oturum: 1, istek: 1 }), false);
});

test("C++: eski oturumun gecikmiş sonucu yeni oturuma ulaşmaz", () => {
  const t = new CppTutarlilik();
  t.oturumAyarla(1);
  assert.equal(t.yanit({ oturum: 1, istek: 1 }), true);
  t.oturumAyarla(2);
  assert.equal(t.olay({ oturum: 1, istek: 5, tur: "bitti" }), false);
  assert.equal(t.yanit({ oturum: 1, istek: 5 }), false);
  assert.equal(t.yanit({ oturum: 2, istek: 1 }), true);
});

test("C++: yeni istek başladıktan sonra eski isteğin yanıtı atılır", () => {
  const t = new CppTutarlilik();
  t.oturumAyarla(3);
  assert.equal(t.olay({ oturum: 3, istek: 1, tur: "derleniyor" }), true);
  assert.equal(t.olay({ oturum: 3, istek: 2, tur: "derleniyor" }), true);
  assert.equal(t.yanit({ oturum: 3, istek: 1 }), false);
  assert.equal(t.yanit({ oturum: 3, istek: 2 }), true);
  t.oturumAyarla(null);
  assert.equal(t.yanit({ oturum: 3, istek: 2 }), false);
});

import {
  calismaDurumu,
  derlemeDurumu,
  eskiYanitMi,
  hataBasligi,
  ORNEK_BILGI,
  ORNEK_GRUPLARI,
} from "../../src/cpplab/bicim.ts";
import { DERS_ORNEKLERI } from "../../src/cpplab/dersBagi.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";

const calisma = (o) => ({
  oturum: 1,
  istek: 2,
  durum: "bitti",
  cikis: 0,
  stdout: "",
  stderr: "",
  sureMs: 5,
  tepeBellek: 0,
  ...o,
});

test("C++ arayüzü: iptalden önce kendiliğinden biten program başarı sayılır", () => {
  assert.equal(calismaDurumu(calisma({})).asama, "basarili");
  assert.equal(calismaDurumu(calisma({ durum: "iptal" })).asama, "durduruldu");
  assert.equal(calismaDurumu(calisma({ cikis: 3 })).asama, "hata");
  assert.match(
    calismaDurumu(calisma({ durum: "cpuSiniri" })).metin,
    /süresi aşıldı/,
  );
  assert.match(
    calismaDurumu(calisma({ durum: "zamanAsimi" })).metin,
    /süresi aşıldı/,
  );
});

test("C++ arayüzü: derleme sonucu ve hata başlıkları Türkçe", () => {
  const d = {
    oturum: 1,
    istek: 1,
    basarili: false,
    durum: "bitti",
    tanilar: [],
    hamTani: "",
    sureMs: 1,
  };
  assert.equal(derlemeDurumu(d).metin, "Derleme başarısız oldu.");
  assert.equal(derlemeDurumu({ ...d, basarili: true }).asama, "basarili");
  assert.equal(derlemeDurumu({ ...d, durum: "iptal" }).asama, "durduruldu");
  assert.equal(
    hataBasligi({ tur: "paketYok", mesaj: "x" }),
    "C++ dil paketi bulunamadı.",
  );
  assert.equal(
    hataBasligi({ tur: "paketBozuk", mesaj: "x" }),
    "Dil paketi doğrulanamadı.",
  );
  assert.equal(eskiYanitMi({ tur: "eskiIstek", mesaj: "" }), true);
  assert.equal(eskiYanitMi({ tur: "paketYok", mesaj: "" }), false);
});

test("C++ arayüzü: Rust'taki her sabit örneğin Türkçe adı ve grubu var", () => {
  const rust = readFileSync(
    new URL("../../../../crates/cpplab/src/sabit.rs", import.meta.url),
    "utf8",
  );
  const adlar = [
    ...[...rust.matchAll(/\("([a-z-]+)", [A-Z_]+\)/g)].map((m) => m[1]),
    ...[
      ...rust.matchAll(/include_str!\("\.\.\/ornekler\/([a-z-]+)\.cpp"\)/g),
    ].map((m) => m[1]),
  ];
  assert.ok(adlar.length >= 23);
  assert.deepEqual(Object.keys(ORNEK_BILGI).sort(), [...adlar].sort());
  for (const b of Object.values(ORNEK_BILGI)) {
    assert.ok(ORNEK_GRUPLARI.includes(b.grup), b.ad);
    assert.ok(b.aciklama.length > 10, b.ad);
  }
});

test("C++ arayüzü: örneklerin bağlı olduğu dersler katalogda var", () => {
  const dersler = new Set(CATALOG.map((m) => m.id));
  const bagli = Object.values(ORNEK_BILGI).filter((b) => b.ders);
  assert.ok(bagli.length >= 20);
  for (const b of bagli) assert.ok(dersler.has(b.ders), `${b.ad} → ${b.ders}`);
  assert.ok(new Set(bagli.map((b) => b.ders)).size >= 20);
});

test("C++ arayüzü: laboratuvar bağlantılı dersler katalogda ve seviyeler karışık", () => {
  const seviye = {};
  for (const [id, adlar] of Object.entries(DERS_ORNEKLERI)) {
    const ders = CATALOG.find((m) => m.id === id);
    assert.ok(ders, id);
    for (const ad of adlar) assert.ok(ORNEK_BILGI[ad], `${id} → ${ad}`);
    seviye[ders.level] = (seviye[ders.level] ?? 0) + 1;
  }
  assert.ok(Object.keys(DERS_ORNEKLERI).length >= 20);
  assert.ok(seviye.Temel && seviye.Orta && seviye["İleri"]);
});
