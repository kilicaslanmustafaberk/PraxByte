import assert from "node:assert/strict";
import { test } from "node:test";
import { explainLine } from "../../src/explain/index.ts";

test("ADD AX, CX kısa açıklaması beklenen cümleyle aynı", () => {
  const e = explainLine("asm8086", "        ADD AX, CX");
  assert.equal(e?.short, "CX değerini AX'e ekler ve sonucu AX'e yazar.");
  assert.equal(e?.name, "ADD");
  assert.deepEqual(e?.preserves, ["CX (kaynak)"]);
  assert.ok(e?.changes.includes("AX (hedef)"));
  assert.ok(e?.mistake && e.more && e.english && e.meaning);
});

test("açıklama satır numarasına değil içeriğe bağlı", () => {
  // Aynı komut yorum, etiket ve büyük-küçük harf farkıyla da tanınır.
  const e = explainLine("asm8086", "DONGU: add ax, cx ; topla");
  assert.equal(e?.short, "CX değerini AX'e ekler ve sonucu AX'e yazar.");
  // İçerik değişince açıklama da değişir.
  assert.equal(
    explainLine("asm8086", "ADD AX, BX")?.short,
    "BX değerini AX'e ekler ve sonucu AX'e yazar.",
  );
  assert.equal(explainLine("asm8086", "; yalnız yorum")?.name, "Yorum");
  assert.equal(explainLine("asm8086", "BILINMEYEN AX"), null);
});

test("adim.asm satırlarının hepsi açıklanır", () => {
  const lines = [
    "MOV AX, 10",
    "MOV CX, 5",
    "ADD AX, CX",
    "INC AX",
    "SUB AX, CX",
    "DEC AX",
  ];
  const shorts = lines.map((l) => explainLine("asm8086", l)?.short);
  assert.deepEqual(shorts, [
    "10 değerini AX'e kopyalar.",
    "5 değerini CX'e kopyalar.",
    "CX değerini AX'e ekler ve sonucu AX'e yazar.",
    "AX'i 1 artırır.",
    "CX değerini AX'ten çıkarır ve sonucu AX'e yazar.",
    "AX'i 1 azaltır.",
  ]);
});

test("8086 yazmaç dışı işlenenler doğal cümle üretir", () => {
  assert.equal(
    explainLine("asm8086", "MOV  BL, [SI]")?.short,
    "[SI] adresindeki değeri BL yazmacına kopyalar.",
  );
  assert.equal(explainLine("asm8086", "XOR AX, AX")?.short, "AX'i sıfırlar.");
  assert.equal(
    explainLine("asm8086", "LOOP DONGU")?.short,
    "CX'i 1 azaltır; CX sıfır değilse DONGU etiketine atlar.",
  );
  assert.match(
    explainLine("asm8086", "JE BITTI")?.short ?? "",
    /^Karşılaştırılan/,
  );
  assert.match(explainLine("asm8086", "JA BITTI")?.short ?? "", /^İşaretsiz/);
});

test("ornek.cpp satırları kalıplara göre açıklanır", () => {
  const cases = [
    ["#include <iostream>", /iostream/],
    [
      "    const int turSayisi = 5;   // Toplam tur",
      /turSayisi adında tam sayı \(int\) türünde bir sabit/,
    ],
    [
      "    for (int i = 1; i <= turSayisi; i++) {",
      /i <= turSayisi doğru olduğu sürece/,
    ],
    ["        toplam += turBasina;", /toplam = toplam \+ turBasina/],
    [
      "        kayitlar.push_back({i, turBasina});",
      /kayitlar vektörünün sonuna/,
    ],
    [
      "    for (const UretimTuru& tur : kayitlar) {",
      /kayitlar içindeki her eleman/,
    ],
    ["    return 0;", /hatasız bittiğini/],
    ["struct UretimTuru {", /yapı \(struct\)/],
  ];
  for (const [line, pattern] of cases) {
    assert.match(explainLine("cpp", line)?.short ?? "(yok)", pattern, line);
  }
  assert.equal(explainLine("cpp", "}"), null);
  assert.equal(explainLine("cpp", "// yalnız yorum")?.name, "Yorum");
});

test("açıklayıcısı olmayan dilde açıklama yok", () => {
  assert.equal(explainLine("python", "print(1)"), null);
});

test("yorum satırı her iki dilde açıklanır, kod satırına karışmaz", () => {
  assert.equal(explainLine("cpp", "  // Tek bir tur")?.name, "Yorum");
  assert.equal(explainLine("asm8086", "; sayaç")?.name, "Yorum");
  assert.notEqual(explainLine("asm8086", "ADD AX, CX ; topla")?.name, "Yorum");
  assert.equal(explainLine("python", "# not"), null);
});
