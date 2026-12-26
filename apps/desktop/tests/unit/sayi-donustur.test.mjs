import assert from "node:assert/strict";
import { test } from "node:test";
import { adresHesapla, sozcukBaytlari } from "../../src/lessons/adresHesabi.ts";
import { donustur, sayiOku } from "../../src/lessons/sayiDonustur.ts";
import { parseNumber } from "../../src/lessons/sim8086.ts";

test("yazımlar okunur; belirsiz ya da bozuk yazım tahmin edilmez", () => {
  for (const [y, n] of [
    ["25", 25],
    [" -5 ", -5],
    ["1010b", 10],
    ["0b1111_0000", 240],
    ["0FFh", 255],
    ["0xff", 255],
    ["'A'", 65],
    ["' '", 32],
  ])
    assert.equal(sayiOku(y), n, y);
  for (const y of ["", "FF", "12b", "0x", "1.5", "'AB'", "'ş'", "--5"])
    assert.equal(sayiOku(y), null, y);
});

test("bütün 8 ve 16 bitlik değerler doğru dönüşür ve geri okunur", () => {
  for (const g of [8, 16]) {
    const tam = new (g === 8 ? Int8Array : Int16Array)(1);
    for (let n = 0; n < 2 ** g; n++) {
      const d = donustur(n, g);
      tam[0] = n;
      if (
        d.isaretli !== tam[0] ||
        Number.parseInt(d.tumleyen.sonuc, 2) !== (2 ** g - n) % 2 ** g ||
        donustur(d.isaretli, g).deger !== n ||
        sayiOku(d.nasm) !== n ||
        sayiOku(`${d.ikilik}b`) !== n ||
        parseNumber(d.nasm) !== n
      )
        assert.fail(`${g} bit: ${n}`);
    }
  }
  assert.deepEqual(donustur(0x1234, 16).baytlar, ["34", "12"]);
  assert.equal(donustur(65, 8).karakter, "A");
});

test("sığmayan sayı kırpılmaz", () => {
  assert.equal(donustur(256, 8), null);
  assert.equal(donustur(-129, 8), null);
  assert.equal(donustur(-128, 8).deger, 128);
  assert.equal(donustur(65536, 16), null);
});

test("8086 adresi: 20 bitte döner, çift sayısı kaba kuvvetle aynıdır", () => {
  assert.equal(adresHesapla(0x1000, 0x0200).fiziksel, 0x10200);
  assert.equal(adresHesapla(0xb800, 0).fiziksel, 0xb8000);
  const son = adresHesapla(0xffff, 0xffff);
  assert.deepEqual(
    [son.toplam, son.fiziksel, son.tasti],
    [0x10ffef, 0xffef, true],
  );
  assert.equal(adresHesapla(0x10000, 0), null);
  assert.equal(adresHesapla(-1, 0), null);
  for (const [s, o] of [
    [0x1000, 0x0200],
    [0, 5],
    [0xffff, 0xffff],
    [0xf000, 0xfff0],
  ]) {
    const a = adresHesapla(s, o);
    assert.equal(adresHesapla(...a.sade).fiziksel, a.fiziksel);
    let n = 0;
    for (let x = 0; x <= 0xffff; x++) {
      const of = (((a.fiziksel - x * 16) % 0x100000) + 0x100000) % 0x100000;
      if (of <= 0xffff) n++;
    }
    assert.equal(a.ciftSayisi, n);
  }
  assert.deepEqual(sozcukBaytlari(0x1000, 0xffff, 0x1234), [
    { ofset: 0xffff, fiziksel: 0x1ffff, bayt: 0x34 },
    { ofset: 0, fiziksel: 0x10000, bayt: 0x12 },
  ]);
});
