/** 0.9.7: seçili kodla soru, kesin hata bilgisi, anlatım tercihleri ve model uygunluğu. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { diziAnlatimi, diziGozlemi } from "../../src/lessons/diziGozlemi.ts";
import { istekKur } from "../../src/ogretmen/saglayici.ts";
import { satirAcikla } from "../../src/ogretmen/satir.ts";
import { C } from "../../src/ogretmen/satir-c.ts";
import {
  SECIM_SORULARI,
  secimAdi,
  secimBul,
  secimDersleri,
  secimGorevi,
} from "../../src/ogretmen/secim.ts";
import { sinirla } from "../../src/ogretmen/tercih.ts";
import { onerilen, uygunluk } from "../../src/ogretmen/yapayZeka.ts";
import { olguYaniti, yanitla } from "../../src/ogretmen/yardimci.ts";
import { mesajlariKur } from "../../src/ogretmen/yerelModel.ts";

const KOD = `#include <vector>
int main() {
    std::vector<int> v{1, 2, 3};
    std::size_t i = 7;
    return v[i];
}`;
const baglam = {
  yer: "cpplab",
  dil: "cpp",
  kod: () => KOD,
  satir: () => 5,
  hata: () => "Dizi sınırının dışına çıkıldı (5. satır)",
  hataSatiri: () => 5,
  olgu: () => diziAnlatimi(diziGozlemi(KOD, 5, "cpp"), "cpp"),
  cikti: () => "gerçek çıktı",
};

test("dizi hatası: satır, gerçek sayılar, geçerli indisler, düzeltme ve ders birlikte gelir", () => {
  const y = olguYaniti(baglam, "cpp");
  const metin = y.parcalar.map((p) => p.kod ?? p.metin).join("\n");
  for (const x of [
    "satır: 5",
    "return v[i];",
    "3 eleman var",
    "0, 1 ve 2",
    "i değişkeni 7 olduğu için",
    "i < 3",
  ])
    assert.ok(metin.includes(x), `${x}\n${metin}`);
  assert.ok(CATALOG.some((l) => l.id === y.dersler[0]));
  assert.deepEqual(
    yanitla("hata", { baglam, ders: null, dil: "cpp", metin: "", sira: 0 }),
    y,
  );
  // Program çalışmadıysa ya da değer bilinmiyorsa cümle kurulmaz.
  assert.equal(olguYaniti({ ...baglam, hata: () => null }, "cpp"), null);
  assert.equal(olguYaniti({ ...baglam, olgu: () => null }, "cpp"), null);
});

test("seçim: yalnız seçilen satırlar ve doğru satır numarası gider", () => {
  const s = secimBul(KOD, "    std::size_t i = 7;\n    return v[i];\n", 4);
  assert.deepEqual([s.bas, s.satirSayisi], [4, 2]);
  const i = istekKur(
    "Bu kod ne yapıyor?",
    [],
    { yer: "", kod: () => s.kod },
    { dil: "C++", secimBasi: s.bas, gorev: secimGorevi("neYapiyor") },
  );
  const m = mesajlariKur(i).at(-1).metin;
  assert.match(m, /yalnız seçtiği bölüm/);
  assert.match(m, /^4: {5}std::size_t/m);
  assert.match(m, /^5: {5}return/m);
  assert.doesNotMatch(m, /vector|DOĞRULANMIŞ|GERÇEK ÇIKTI/);
  // Aynı satır iki yerdeyse imlece yakın olan bulunur.
  assert.equal(secimBul("a;\nb;\na;\n", "a;", 3).bas, 3);
  assert.equal(secimBul("a", "  \n", 1), null);
  assert.equal(new Set(SECIM_SORULARI.map(secimAdi)).size, 6);
});

test("kesin bilgi ve gerçek çıktı modele ayrı bölümlerle gider", () => {
  const m = mesajlariKur(istekKur("", [], baglam, { dil: "C++" })).at(-1).metin;
  assert.match(
    m,
    /DOĞRULANMIŞ BİLGİ[\s\S]*Hata 5\. satırda[\s\S]*GERÇEK ÇIKTI/,
  );
});

test("uzunluk ve düzey yönergeyi değiştirir; önceki yanıt varsa yineleme yasağı eklenir", () => {
  const y = (ek) => mesajlariKur(istekKur("a", [], null, ek))[0].metin;
  assert.match(y({ uzunluk: "kisa" }), /70 sözcük/);
  assert.match(y({ uzunluk: "uzun" }), /günlük hayattan bir örnek/);
  assert.match(y({ seviye: "ileri" }), /temel tanımları atla/);
  assert.doesNotMatch(y({ seviye: "ileri" }), /Öğrenci yeni başlıyor/);
  assert.doesNotMatch(y({}), /yineleme;/);
  assert.match(y({ onceki: [{ soru: "a", yanit: "b" }] }), /10\. Önceki/);
});

test("tekrar sorusu model olmadan, seçimdeki yapılardan ders bulur", () => {
  const y = secimDersleri(
    'for (int i = 0; i < 3; i++)\n  printf("%d", i);',
    "c",
  );
  assert.ok(y.dersler.includes("c.k03-for"), y.dersler.join());
  assert.equal(secimDersleri("???", "c").dayanak, "yok");
});

test("C satır açıklamaları gerçek derslere bağlıdır", () => {
  for (const [, , ders] of C)
    assert.ok(
      CATALOG.some((l) => l.id === ders),
      ders,
    );
  assert.match(satirAcikla("int d[5];", "c").metin, /4 ile biter/);
  assert.match(satirAcikla("int *p = &n;", "c").metin, /adresini tutar/);
  assert.match(satirAcikla("return a + b;", "c").metin, /a \+ b/);
  assert.equal(satirAcikla("@@", "c"), null);
});

test("panel genişliği içeriğe yer bırakır", () => {
  assert.equal(sinirla(2000, 1920), 820);
  assert.equal(sinirla(800, 1366), 746);
  assert.equal(sinirla(100, 1920), 340);
});

test("model önerisi donanıma göredir; 8 GB kartta en büyük model rahat sayılmaz", () => {
  const GB = 1024 ** 3;
  const l = [
    { kimlik: "e2b", boyut: 3, ramMb: 2600, vramMb: 2200 },
    { kimlik: "e4b", boyut: 5, ramMb: 3600, vramMb: 3100 },
    { kimlik: "12b", boyut: 7, ramMb: 1500, vramMb: 8200 },
  ];
  const bu = { ram: 32 * GB, vram: 8 * GB };
  assert.deepEqual(
    l.map((m) => uygunluk(m, bu)),
    ["rahat", "rahat", "sinirda"],
  );
  assert.equal(onerilen(l, bu).kimlik, "e4b");
  assert.equal(uygunluk(l[1], { ram: 16 * GB, vram: null }), "islemci");
  assert.equal(uygunluk(l[2], { ram: 8 * GB, vram: 0 }), "yetersiz");
  assert.equal(onerilen(l, { ram: 8 * GB, vram: 0 }).kimlik, "e2b");
});
