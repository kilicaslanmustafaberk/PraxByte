/** Ders içinde yazılan denemenin kendiliğinden saklanması ve C++ örneklerinin türü (0137). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { izliCpp } from "../../src/bellek/cppIzle.ts";
import {
  TASLAK_EN_COK,
  taslakOku,
  taslakSil,
  taslakYaz,
} from "../../src/kodlab/dersTaslagi.ts";
import { bosAd } from "../../src/lab/dosyalar.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { ornekTuru } from "../../src/lessons/cpp/ornekTuru.ts";
import { kayitAdi } from "../../src/profile/ogrenciKaydi.ts";

const depoAc = () => {
  const m = new Map();
  return {
    m,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
};

test("taslak saklanır, profiller ayrı kalır, silinince iz bırakmaz", () => {
  const depo = depoAc();
  assert.ok(taslakYaz("p1", "ders-a", "int x;", depo));
  assert.ok(taslakYaz("p1", "ders-a", "int y;", depo));
  assert.equal(taslakOku("p1", "ders-a", depo), "int y;");
  assert.equal(taslakOku("p2", "ders-a", depo), null);
  assert.equal(taslakYaz("", "ders-a", "x", depo), false);
  // Bu kayıtlar profil dosyasına da yazılan ailelerdendir.
  for (const k of depo.m.keys()) assert.ok(kayitAdi(k, "p1"), k);
  taslakSil("p1", "ders-a", depo);
  assert.equal(taslakOku("p1", "ders-a", depo), null);
  assert.deepEqual([...depo.m.values()], ["[]"]);
});

test("yer dolunca en eski taslak bırakılır; bozuk kayıt ve dolu depo dersi bozmaz", () => {
  const depo = depoAc();
  for (let i = 0; i <= TASLAK_EN_COK; i++)
    taslakYaz("p", `d${i}`, `${i}`, depo);
  assert.equal(taslakOku("p", "d0", depo), null);
  assert.equal(taslakOku("p", "d1", depo), "1");
  assert.equal(depo.m.size, TASLAK_EN_COK + 1);
  depo.m.set("ders-deneme-p/d1", "{bozuk");
  depo.m.set("ders-deneme-p", "null");
  assert.equal(taslakOku("p", "d1", depo), null);
  assert.ok(taslakYaz("p", "d1", "yeni", depo));
  const dolu = {
    ...depoAc(),
    setItem: () => {
      throw new Error("dolu");
    },
  };
  assert.equal(taslakYaz("p", "d", "x", dolu), false);
});

test("C++ örneklerinin çoğu yerinde çalışır; main'siz parçaya düğme konmaz", async () => {
  const say = { calisir: 0, derlenmez: 0, parca: 0 };
  for (const m of CATALOG.filter((x) => x.course.id === "cpp")) {
    const d = await m.load();
    for (const s of [...d.intro, ...d.details]) {
      if (!s.code) continue;
      const tur = ornekTuru(s);
      say[tur]++;
      if (tur === "parca") assert.equal(s.output, undefined, s.heading);
    }
  }
  assert.ok(say.calisir > 290 && say.derlenmez > 30 && say.parca > 0);
});

test("izleyici ad alanındaki değişkeni yalın adıyla kaydetmez", () => {
  const k = izliCpp(
    "#include <iostream>\nint dis = 1;\nnamespace a::b {\nint ic = 5;\n}\nint son = 2;\nint main() {\n    std::cout << a::b::ic;\n}\n",
  );
  assert.match(k, /pbiz::var\(0, "dis"/);
  assert.match(k, /pbiz::var\(1, "son"/);
  assert.doesNotMatch(k, /pbiz::var\(\d+, "ic"/);
});

test("yeni laboratuvar dosyası büyük harfli eski dosyanın üstüne yazılmaz", () => {
  assert.equal(bosAd("Döngü örneği", ["lab-Döngü-örneği"]), "Döngü-örneği-2");
  assert.equal(bosAd("Toplam", ["lab-toplam", "lab-TOPLAM-2"]), "Toplam-3");
  assert.equal(bosAd("std::multiset", []), "std-multiset");
});
