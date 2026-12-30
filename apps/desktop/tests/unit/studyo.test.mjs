/** Kod Stüdyosu'nun çalışma kaydı, kurtarma ve ağaç işlemleri (0137). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { kayitAdi } from "../../src/profile/ogrenciKaydi.ts";
import * as P from "../../src/studyo/proje.ts";

const depoAc = () => {
  const m = new Map();
  return {
    m,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
};
const proje = () => {
  let c = P.yeniCalisma("python", "proje", "Hesap");
  c = P.dosyaEkle(c, "araclar/topla.py", "def topla(): pass\n");
  return P.dosyaEkle(c, "notlar.txt", "not");
};

test("çalışma sekmeleriyle geri gelir, profiller ayrı kalır, kayıtlar profil dosyasına girer", () => {
  const depo = depoAc();
  const c = proje();
  assert.ok(P.calismaSakla("p1", c, depo));
  assert.deepEqual(P.calismaAc("p1", c.id, depo), c);
  assert.equal(P.calismalar("p2", depo).liste.length, 0);
  P.taslakYaz("p1", c.id, { "main.py": "x" }, depo);
  for (const k of depo.m.keys()) {
    const ad = kayitAdi(k, "p1");
    assert.ok(ad, k);
    // storage/kayit.rs'nin kabul ettiği ad biçimi.
    assert.match(ad, /^[a-z0-9-]+(\/[\w.-]{1,80})?$/);
  }
});

test("yol çalışmanın dışına çıkamaz ve var olanı ezemez", () => {
  for (const y of [
    "../a",
    "a/../b",
    "/a",
    "C:/a",
    "a//b",
    "con.txt",
    "a.",
    " ./a",
    "a\0b",
    "a\\..\\b",
  ])
    assert.deepEqual(P.yolDenetle(y), { sorun: "gecersiz" }, y);
  assert.deepEqual(P.yolDenetle("  "), { sorun: "bos" });
  assert.deepEqual(P.yolDenetle("a/b/c/d/e/f/g"), { sorun: "derin" });
  assert.deepEqual(P.yolDenetle("Main.py", ["main.py"]), { sorun: "var" });
  assert.deepEqual(P.yolDenetle("main.py/x", ["main.py"]), { sorun: "var" });
  assert.deepEqual(P.yolDenetle("kaynak\\ödev 1.py"), {
    yol: "kaynak/ödev 1.py",
  });
});

test("beklenmedik kapanışta kalan metin kurtarılır, kendiliğinden kaydın üzerine yazılmaz", () => {
  const depo = depoAc();
  const c = proje();
  P.calismaSakla("p", c, depo);
  P.taslakYaz(
    "p",
    c.id,
    { "main.py": "yeni", "notlar.txt": "not", "yok.py": "silinmiş" },
    depo,
  );
  assert.equal(P.calismaAc("p", c.id, depo).dosyalar[0].kod, c.dosyalar[0].kod);
  const t = P.kurtarilacak("p", c, depo);
  assert.deepEqual(t, { "main.py": "yeni", "yok.py": "silinmiş" });
  const y = P.metinleriIsle(c, t);
  assert.equal(y.dosyalar[0].kod, "yeni");
  assert.equal(y.dosyalar.at(-1).yol, "yok.py");
  P.taslakYaz("p", c.id, {}, depo);
  assert.deepEqual(P.kurtarilacak("p", c, depo), {});
  depo.m.set(`studyo-kayit-p/${c.id}.taslak`, "{bozuk");
  assert.deepEqual(P.kurtarilacak("p", c, depo), {});
});

test("dolu depo ve bozuk kayıt başarılı sayılmaz, bozuk listenin üzerine yazılmaz", () => {
  const c = proje();
  const dolu = {
    ...depoAc(),
    setItem: () => {
      throw Error("dolu");
    },
  };
  assert.equal(P.calismaSakla("p", c, dolu), false);
  assert.equal(P.taslakYaz("p", c.id, { a: "b" }, dolu), false);
  const depo = depoAc();
  depo.m.set("studyo-kayit-p", "{bozuk");
  assert.equal(P.calismaSakla("p", c, depo), false);
  assert.equal(P.calismalar("p", depo).bozuk, 1);
  assert.equal(depo.m.get("studyo-kayit-p"), "{bozuk");
  const iyi = depoAc();
  P.calismaSakla("p", c, iyi);
  iyi.m.set(`studyo-kayit-p/${c.id}`, '{"ad":"x"}');
  assert.deepEqual(P.calismalar("p", iyi), { liste: [], cop: [], bozuk: 1 });
  assert.equal(
    P.calismaSakla(
      "p",
      { ...c, dosyalar: [{ yol: "a", kod: "x".repeat(P.METIN_EN_COK + 1) }] },
      iyi,
    ),
    false,
  );
});

test("silinen çalışma çöpte durur; kalıcı silme yalnız çöptekini siler", () => {
  const depo = depoAc();
  const c = proje();
  P.calismaSakla("p", c, depo);
  assert.equal(P.kaliciSil("p", c.id, depo), false);
  P.calismaSakla("p", { ...c, silindi: 5 }, depo);
  assert.equal(P.calismalar("p", depo).liste.length, 0);
  assert.equal(P.calismalar("p", depo).cop.length, 1);
  assert.ok(P.kaliciSil("p", c.id, depo));
  assert.deepEqual([...depo.m], [["studyo-kayit-p", "[]"]]);
});

test("klasör taşınınca sekmeler ve giriş birlikte taşınır; giriş dosyası silinemez", () => {
  let c = proje();
  c = P.tasi(c, "araclar", "ortak");
  assert.ok(c.acik.includes("ortak/topla.py"));
  assert.deepEqual(
    P.agac(c).map((x) => [x.yol, x.tur, x.derinlik]),
    [
      ["ortak", "klasor", 0],
      ["ortak/topla.py", "dosya", 1],
      ["main.py", "dosya", 0],
      ["notlar.txt", "dosya", 0],
    ],
  );
  assert.equal(P.agac(c, new Set(["ortak"])).length, 3);
  c = P.tasi(c, "main.py", "ortak/ana.py");
  assert.equal(c.giris, "ortak/ana.py");
  assert.equal(P.cikar(c, "ortak"), null);
  const b = P.cikar(c, "ortak/topla.py");
  assert.deepEqual(
    b.dosyalar.map((d) => d.yol),
    ["ortak/ana.py", "notlar.txt"],
  );
  // Klasör boşalınca ağaçtan düşmez.
  const d = P.cikar(P.tasi(b, "ortak/ana.py", "ana.py"), "notlar.txt");
  assert.deepEqual(
    P.agac(d).map((x) => x.yol),
    ["ortak", "ana.py"],
  );
  assert.equal(
    P.sekmeKapat({ ...d, acik: ["ana.py"] }, "ana.py").acik.length,
    1,
  );
});

test("birden çok kod dosyası yalnız Python'da çalıştırılır", () => {
  assert.ok(P.calisabilir(proje()));
  const c = P.yeniCalisma("cpp", "proje", "x");
  assert.ok(P.calisabilir(P.dosyaEkle(c, "not.txt")));
  assert.equal(P.calisabilir(P.dosyaEkle(c, "sayi.hpp")), false);
});
