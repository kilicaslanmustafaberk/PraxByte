import assert from "node:assert/strict";
import { test } from "node:test";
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
} from "../../src/cpplab/bicim.ts";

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

test("C++ arayüzü: Rust'taki üç sabit örneğin Türkçe adı var", () => {
  assert.deepEqual(Object.keys(ORNEK_BILGI).sort(), [
    "derleme-hatasi",
    "merhaba",
    "sonsuz-dongu",
  ]);
});
