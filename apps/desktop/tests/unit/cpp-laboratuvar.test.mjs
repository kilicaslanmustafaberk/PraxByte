// 0.7.8A C++ laboratuvarı: belge başına girdi defteri, Türkçe arama ve kopya adı.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  calismaDurumu,
  cikisKodu,
  coktu,
  ORNEK_BILGI,
} from "../../src/cpplab/bicim.ts";
import { DERS_ORNEKLERI, PROJE_HAZIRLIK } from "../../src/cpplab/dersBagi.ts";
import { GirdiDefteri, girdiAnahtari } from "../../src/cpplab/girdiler.ts";
import { eslesir, kopyaAdi, ornekEslesir } from "../../src/cpplab/liste.ts";
import { ORNEK_ANLATIMI } from "../../src/cpplab/ornekAnlatim.ts";

const depo = () => {
  const m = new Map();
  return {
    m,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
  };
};

test("return -1 çökme sayılmaz ve yazıldığı gibi gösterilir", () => {
  assert.equal(coktu(0xffffffff), false);
  assert.equal(cikisKodu(0xffffffff), "-1");
  assert.equal(cikisKodu(3), "3");
  for (const k of [0xc0000005, 0xc0000094, 0xc00000fd, 0xc0000409])
    assert.ok(coktu(k));
  assert.equal(cikisKodu(0xc0000005), "0xC0000005");
  const c = { durum: "bitti", cikis: 0xc0000094 };
  assert.match(calismaDurumu(c).metin, /çöktü/);
  assert.match(calismaDurumu({ ...c, cikis: 0xffffffff }).metin, /hata kodu/);
});

test("her belgenin girdisi ayrıdır ve yeniden açılınca durur", () => {
  const d = depo();
  const a = new GirdiDefteri("p1", d);
  assert.equal(a.oku("toplam", "17 25"), "17 25");
  a.yaz("toplam", "1 2");
  a.yaz("cpp-ödev", "Çağrı\n");
  assert.equal(a.oku("faktoriyel", "5"), "5");
  const b = new GirdiDefteri("p1", d);
  assert.equal(b.oku("toplam", "17 25"), "1 2");
  assert.equal(b.oku("cpp-ödev", ""), "Çağrı\n");
  // Bilerek boşaltılan girdi örnek girdiye dönmez.
  b.yaz("toplam", "");
  assert.equal(new GirdiDefteri("p1", d).oku("toplam", "17 25"), "");
  assert.equal(new GirdiDefteri("p2", d).oku("cpp-ödev", ""), "");
});

test("geçmiş belgeye özeldir, yinelenmez ve sınırlıdır", () => {
  const a = new GirdiDefteri("p1", depo());
  for (const x of ["1", "2", "1", "", "3", "4", "5", "6"])
    a.gecmiseEkle("toplam", x);
  assert.deepEqual(a.oncekiler("toplam"), ["6", "5", "4", "3", "1"]);
  assert.deepEqual(a.oncekiler("faktoriyel"), []);
});

test("yeniden adlandırma girdiyi taşır, kalıcı silme kaldırır", () => {
  const a = new GirdiDefteri("p1", depo());
  a.yaz("cpp-eski", "7");
  a.tasi("cpp-eski", "cpp-yeni");
  assert.equal(a.oku("cpp-eski", ""), "");
  assert.equal(a.oku("cpp-yeni", ""), "7");
  a.sil("cpp-yeni");
  assert.equal(a.oku("cpp-yeni", ""), "");
});

test("bozuk, dolu veya olmayan depo laboratuvarı durdurmaz", () => {
  const d = depo();
  d.m.set(girdiAnahtari("p1"), '{"bozuk":');
  assert.equal(new GirdiDefteri("p1", d).oku("a", "x"), "x");
  d.m.set(
    girdiAnahtari("p1"),
    '[["a",{"metin":5}],["b",null],["c",{"metin":"m","onceki":[1,"k"]}]]',
  );
  const b = new GirdiDefteri("p1", d);
  assert.equal(b.oku("a", "x"), "x");
  assert.deepEqual(b.oncekiler("c"), ["k"]);
  const dolu = new GirdiDefteri("p1", {
    getItem: () => null,
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
  });
  dolu.yaz("a", "kalır");
  assert.equal(dolu.oku("a", ""), "kalır");
});

test("defter büyümez: en eski belge atılır, son yazılan kalır", () => {
  const d = depo();
  const a = new GirdiDefteri("p1", d);
  for (let i = 0; i < 60; i++) a.yaz(`b${i}`, String(i).padEnd(16000, "x"));
  assert.ok(d.m.get(girdiAnahtari("p1")).length <= 400_000);
  assert.ok(new GirdiDefteri("p1", d).oku("b59", "").startsWith("59"));
  assert.equal(new GirdiDefteri("p1", d).oku("b0", "yok"), "yok");
});

test("arama Türkçe harf ve büyüklük farkına takılmaz", () => {
  for (const x of ["sicaklik", "SICAKLIK", "Sıcaklık", "SİCAKLİK"])
    assert.ok(eslesir("Sıcaklık dönüşümü", x), x);
  assert.ok(eslesir("Ödev_İKİ", "odev iki"));
  assert.ok(eslesir("her şey", "  "));
  assert.ok(!eslesir("Faktöriyel", "fibonacci"));
  const bul = (a) => Object.keys(ORNEK_BILGI).filter((k) => ornekEslesir(k, a));
  assert.ok(bul("döngü").includes("faktoriyel"));
  assert.deepEqual(bul("carpim tablosu"), ["carpim-tablosu"]);
  assert.deepEqual(bul("zzz"), []);
});

test("kopya adı boş bir ad bulur ve 40 karakteri aşmaz", () => {
  assert.equal(kopyaAdi("toplam", []), "toplam");
  assert.equal(kopyaAdi("toplam", ["cpp-TOPLAM", "cpp-toplam-2"]), "toplam-3");
  const uzun = "a".repeat(50);
  assert.ok(kopyaAdi(uzun, [`cpp-${"a".repeat(36)}`]).length <= 40);
});

test("0.7.8B: her eğitim örneğinin anlatımı var, denemeler ayrı ve sonuçlu", () => {
  const egitim = Object.entries(ORNEK_BILGI)
    .filter(
      ([, b]) =>
        b.grup !== "Proje çözümleri" && b.grup !== "Laboratuvar denemeleri",
    )
    .map(([ad]) => ad);
  assert.deepEqual(Object.keys(ORNEK_ANLATIMI).sort(), egitim.sort());
  for (const [ad, a] of Object.entries(ORNEK_ANLATIMI)) {
    assert.ok(a.kullanim.length > 15, ad);
    assert.ok(a.adimlar.length >= 3 && a.hatalar.length >= 1, ad);
    assert.equal(new Set(a.dene.map((x) => x.girdi)).size, a.dene.length, ad);
    for (const x of a.dene) assert.ok(x.gorev && x.sonuc.length > 0, ad);
  }
});

test("0.7.8B: güvenli programlama konuları derslere, hazırlık örnekleri projeye bağlı", () => {
  assert.ok(DERS_ORNEKLERI["cpp.c02-veri-turleri"].includes("tasma-denetimi"));
  assert.ok(DERS_ORNEKLERI["cpp.c10-bellek-hatalari"].includes("dizi-siniri"));
  assert.ok(
    DERS_ORNEKLERI["cpp.c15-hata-stratejileri"].includes("guvenli-okuma"),
  );
  for (const adlar of Object.values(PROJE_HAZIRLIK))
    for (const ad of adlar) assert.ok(ORNEK_ANLATIMI[ad], ad);
  assert.equal(PROJE_HAZIRLIK["cpp.proje.market-fisi"].length, 3);
});

test("canlı çıktının geç kalan son parçası sonuçtan tamamlanır, yinelenmez", async () => {
  const { eksikKuyruk } = await import("../../src/cpplab/bicim.ts");
  assert.equal(eksikKuyruk("Adınız: ", "Adınız: Merhaba Öz\n"), "Merhaba Öz\n");
  assert.equal(eksikKuyruk("tam", "tam"), "");
  assert.equal(eksikKuyruk("", "x"), "x");
  assert.equal(eksikKuyruk("uzun akış", "kesik"), "");
});
