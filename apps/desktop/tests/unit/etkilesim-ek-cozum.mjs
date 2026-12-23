// 0.9.2 konularının görev çözümleri: her konu için iki görevin birer çözümü (başlangıç değerlerine eklenir).
export const EK_COZUM = {
  cin: [{ g: "12 ab" }, { g: "12   30" }],
  bolme: [
    { a: 10, b: 5 },
    { a: 2, b: 5 },
  ],
  mantik: [
    { yas: 15, bilet: true, davet: true },
    { yas: 20, bilet: true, davet: false },
  ],
  switch: [{ gun: 5 }, { gun: 1, br: false }],
  while: [{ n: 2 }, { n: -3 }],
  icice: [
    { sekil: "orta", n: 5 },
    { sekil: "dik", n: 4 },
  ],
  kesme: [
    { atla: 2, dur: 4 },
    { atla: 9, dur: 9 },
  ],
  fonksiyon: [
    { x: 9, y: 3 },
    { x: 4, y: 4 },
  ],
  parametre: [
    { tur: "ref", x: 25 },
    { tur: "ref", x: 0 },
  ],
  referans: [
    { a: 5, y: 5 },
    { a: 5, y: 0 },
  ],
  isaretci: [
    { hedef: "a", a: 1, b: 2, y: 9 },
    { hedef: "a", a: 1, b: 2, y: 1 },
  ],
  metin: [
    { s: "kasa", i: 0 },
    { s: "kalem", i: 4 },
  ],
  vektor: [{ n: 3 }, { n: 0, e: -30 }],
  siralama: [
    { d0: 1, d1: 2, d2: 3, d3: 4 },
    { d0: 4, d1: 3, d2: 2, d3: 1 },
  ],
  sinif: [
    { y: 10, c: 20 },
    { y: 20, c: 20 },
  ],
  axahal: [
    { u: 1, l: 255 },
    { v: 0x1234, u: 0x12, l: 0x33 },
  ],
  taban: [{ v: 128 }, { v: 15 }],
  sub: [
    { x: 7, y: 7 },
    { x: 128, y: 1 },
  ],
  incdec: [
    { op: "dec", x: 1 },
    { op: "inc", x: 127 },
  ],
  cmp: [
    { x: 5, y: 5 },
    { x: 200, y: 5 },
  ],
  atlama: [
    { j: "jg", x: 200, y: 100 },
    { j: "je", x: 5, y: 5 },
  ],
  loop: [{ n: 5 }, { n: 0 }],
  bitmantik: [
    { op: "xor", x: 5, y: 5 },
    { op: "and", x: 0x6b, y: 0xf0 },
  ],
  kaydirma: [
    { op: "shl", x: 128, n: 1 },
    { op: "shl", x: 5, n: 3 },
  ],
  adres: [{ b: 0x200, s: 0x10, d: 0 }, { b: 0xffff }],
  segment: [
    { s: 0x1235, o: 0 },
    { s: 0xffff, o: 0x10 },
  ],
  cagri: [{ a: 0x32 }, { a: 0x8000 }],
  gezinme: [
    { d0: 25, d1: 25, d2: 25, d3: 25 },
    { d0: 0, d1: 0, d2: 0 },
  ],
  carpma: [
    { x: 21, y: 10 },
    { x: 16, y: 16 },
  ],
  bolen: [
    { x: 70, y: 7 },
    { x: 255, y: 1 },
  ],
  port: [
    { g: 255, m: 4 },
    { g: 5, m: 2 },
  ],
  orderby: [
    { s: "Ortalama", y: "DESC" },
    { s: "Ortalama", y: "ASC" },
  ],
  distinct: [{ s: "Ad" }, { s: "ikisi" }],
  sqlmantik: [{ op: "OR" }, { n: 2 }],
  like: [{ k: "___" }, { k: "Z%" }],
  aralik: [
    { t: "IN", a: 1, b: 4 },
    { a: 3, b: 1 },
  ],
  ozet: [{ f: "yildiz" }, { f: "sum", sehir: "Konya" }],
  groupby: [{ min: 3 }, { min: 4 }],
  having: [{ n: 3 }, { min: 4, n: 2 }],
  disbirlesim: [{ tur: "FULL" }, { tur: "INNER" }],
  altsorgu: [{ f: "MAX" }, { f: "MAX", kap: "satis" }],
  insert: [{ id: 1 }, { id: 7, ad: "Fizik" }],
  update: [{ w: "bos", n: 20 }, { w: "hepsi" }],
  delete: [{ w: "bos" }, { w: "hepsi" }],
  anahtar: [{ b: 4 }, { no: 101, b: 1 }],
  islem: [
    { son: "COMMIT", t: 200 },
    { son: "ROLLBACK", t: 500 },
  ],
  yapi: [{ tur: "ref", z: 50 }, { z: 3 }],
  dinamik: [{ sil: false }, { v: 5, e: -5 }],
  yiginkuyruk: [{ tur: "queue" }, { a: 3, b: 2, c: 1 }],
  blok: [{ n: 0 }, { y: "std", n: 4 }],
  tara: [{ a: 99 }, { a: 10 }],
  durum: [{ x: "COALESCE(Ortalama, 0)" }, { e: 2 }],
  sirano: [{ f: "DENSE_RANK" }, { f: "ROW_NUMBER", min: 3 }],
  aratoplam: [{ b: true }, { n: 2 }],
};
