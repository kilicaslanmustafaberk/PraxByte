// 0.9.2 etkileşimli Assembly ve SQL konuları. Ekranda gösterilen kod olduğu gibi çalıştırılır:
// Assembly 8086 cevap denetleyicisinde, SQL ise Node içindeki SQLite'ta. SQLite, SQL Server değildir;
// burada yalnız iki sistemde aynı anlama gelen sorguların sonucu karşılaştırılır.
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { ASM_EK } from "../../src/lessons/etkilesim/asm-ek.ts";
import { CPP_EK } from "../../src/lessons/etkilesim/cpp-ek.ts";
import { likeUyar, SQL_EK } from "../../src/lessons/etkilesim/sql-ek.ts";
import { varsayilanlar } from "../../src/lessons/etkilesim/tip.ts";
import { read, run } from "../../src/lessons/sim8086.ts";
import { Bolum, Calisan, Ogrenci } from "../../src/lessons/tsql/veri.ts";
import { EK_COZUM } from "./etkilesim-ek-cozum.mjs";

const SAYI = [0, 1, 2, 5, 15, 16, 20, 99, 127, 128, 200, 240, 254, 255];
const ONALTI = [
  0, 1, 0x7f, 0x80, 0xff, 0x100, 0x200, 0x1234, 0x7fff, 0x8000, 0xfff0, 0xffff,
];
/** Girdilerin sınır değerlerinden oluşan sınırlı birleşim. */
function birlesimler(k, ek = {}) {
  let l = [{}];
  for (const g of k.girdiler) {
    const v =
      ek[g.id] ??
      (g.tur === "kutu"
        ? [false, true]
        : g.tur === "sec"
          ? g.sec.map((x) => x[0])
          : g.tur === "hex"
            ? g.hane === 2
              ? SAYI
              : ONALTI
            : g.max - g.min < 11
              ? Array.from({ length: g.max - g.min + 1 }, (_, i) => i + g.min)
              : [...SAYI.filter((x) => x >= g.min && x <= g.max), g.max]);
    l = l.flatMap((p) => v.map((x) => ({ ...p, [g.id]: x })));
    const bol = Math.ceil(l.length / 1500);
    l = l.filter((_, i) => i % bol === 0);
  }
  return [varsayilanlar(k), ...l].filter((p) => !k.denetle?.(p));
}

test("yeni Assembly konuları 8086 denetleyicisiyle aynı sonucu verir", () => {
  for (const [id, k] of Object.entries(ASM_EK)) {
    const cozumler = EK_COZUM[id].map((c) => ({ ...varsayilanlar(k), ...c }));
    for (const p of [...birlesimler(k), ...cozumler]) {
      const { kod, adimlar } = k.hesapla(p);
      const { kayit, ilk } = adimlar.at(-1).durum;
      const r = run(kod, ilk, { stepLimit: 300000, trace: false });
      const ad = `${id} ${JSON.stringify(p)}`;
      assert.equal(r.error ?? null, null, `${ad} ${r.error?.message}`);
      assert.deepEqual(
        Object.fromEntries(
          Object.keys(kayit).map((x) => [x, read(r.state, x)]),
        ),
        kayit,
        ad,
      );
    }
  }
});

test("yeni Assembly konularında tahmin cevabı gerçek sonuçla uyuşur", () => {
  const oku = {
    axahal: ["AX", 16],
    taban: ["AL", 16],
    sub: ["AL", 10],
    incdec: ["CF", 10],
    cmp: ["AL", 10],
    atlama: ["DL", 10],
    bitmantik: ["AL", 16],
    kaydirma: ["AL", 10],
    cagri: ["AX", 16],
    gezinme: ["AL", 10],
    carpma: ["AX", 10],
    bolen: ["AH", 10],
    port: ["o:61h", 16],
    blok: ["DI", 16],
  };
  for (const [id, [yer, taban]] of Object.entries(oku))
    for (const p of birlesimler(ASM_EK[id])) {
      const { kod, adimlar } = ASM_EK[id].hesapla(p);
      const r = run(kod, adimlar.at(-1).durum.ilk, { trace: false });
      assert.equal(
        Number.parseInt(ASM_EK[id].tahmin(p).cevap, taban),
        read(r.state, yer),
        `${id} ${JSON.stringify(p)}`,
      );
    }
});

test("REPNE SCASB tahmini, işlemcinin yaptığı karşılaştırma sayısıdır", () => {
  const k = ASM_EK.tara;
  for (const p of birlesimler(k)) {
    const { kod, adimlar } = k.hesapla(p);
    const r = run(kod, adimlar.at(-1).durum.ilk, { trace: false });
    assert.equal(k.tahmin(p).cevap, String(4 - read(r.state, "CX")));
  }
});

const tur = (v) => (typeof v === "string" ? "TEXT" : "NUMERIC");
function kur(db, ad, sutunlar, satirlar, anahtar = "") {
  const s = sutunlar.map((x, i) => {
    const o = satirlar.find((r) => r[i] !== null);
    return `${x} ${tur(o?.[i])}${i === 0 ? " PRIMARY KEY" : ""}`;
  });
  db.exec(`CREATE TABLE ${ad} (${s.join(", ")}${anahtar})`);
  const ekle = db.prepare(
    `INSERT INTO ${ad} VALUES (${sutunlar.map(() => "?").join(",")})`,
  );
  for (const r of satirlar) ekle.run(...r);
}
const kaynak = (db, t, ek = []) =>
  kur(
    db,
    t.ad,
    t.sutunlar.map((s) => s.ad),
    [...t.satirlar, ...ek],
  );
const metinler = (l) => l.map((x) => JSON.stringify(x));

test("yeni SQL konuları gösterilen sorgunun gerçek sonucunu anlatır", () => {
  const okuma = new DatabaseSync(":memory:");
  kaynak(okuma, Ogrenci);
  kaynak(okuma, Calisan);
  // Dış birleştirme örneği: çalışanı olmayan bir departman.
  kur(
    okuma,
    "Departman",
    ["DepartmanId", "Ad"],
    [
      [1, "Satış"],
      [2, "Yazılım"],
      [3, "İnsan Kaynakları"],
      [4, "Hukuk"],
    ],
  );
  const KALIP = [
    "%",
    "_",
    "___",
    "%e%",
    "A%",
    "a%",
    "%n",
    "_e%",
    "Can",
    "E_i%",
    "%_n",
    "Z%",
    "%%",
    "__%f",
  ];
  for (const id of [
    "orderby",
    "distinct",
    "sqlmantik",
    "like",
    "aralik",
    "ozet",
    "groupby",
    "having",
    "disbirlesim",
    "altsorgu",
    "durum",
    "sirano",
    "aratoplam",
  ])
    for (const p of birlesimler(SQL_EK[id], { k: KALIP })) {
      const { kod, adimlar } = SQL_EK[id].hesapla(p);
      const son = adimlar.at(-1).durum.sonuc;
      const s = okuma.prepare(kod.join("\n").replaceAll("N'", "'"));
      s.setReturnArrays(true);
      let gercek = metinler(s.all().map((r) => r.map(yuvarla)));
      let bizim = metinler(son.map((r) => r.map(yuvarla)));
      const ad = `${id} ${JSON.stringify(p)}`;
      if (id !== "orderby")
        [gercek, bizim] = [gercek.toSorted(), bizim.toSorted()];
      assert.deepEqual(bizim, gercek, ad);
      const satirlar = gercek.map((x) => JSON.parse(x));
      const beklenen = {
        durum: () => satirlar.filter((r) => r[1] === "Kaldı").length,
        sirano: () => Math.max(...satirlar.map((r) => r[2])),
        aratoplam: () => Math.max(...satirlar.map((r) => r[3])),
      }[id];
      if (beklenen)
        assert.equal(SQL_EK[id].tahmin(p).cevap, String(beklenen()), ad);
      else if (id !== "ozet" && id !== "orderby")
        assert.equal(SQL_EK[id].tahmin(p).cevap, String(gercek.length), ad);
    }
  okuma.close();
});
const yuvarla = (v) => (typeof v === "number" ? Number(v.toFixed(6)) : v);

test("veri değiştiren SQL konuları tablonun gerçek son hâlini anlatır", () => {
  const tablolar = {
    insert: ["Bolum"],
    update: ["Urun"],
    delete: ["Urun"],
    anahtar: ["Ogrenci"],
    islem: ["Hesap"],
  };
  for (const [id, [hedef]] of Object.entries(tablolar))
    for (const p of birlesimler(SQL_EK[id], {
      ad: ["Tarih", "Çevre Bilimi"],
    })) {
      const db = new DatabaseSync(":memory:");
      db.exec("PRAGMA foreign_keys = ON");
      if (id === "insert" || id === "anahtar") kaynak(db, Bolum);
      if (id === "update" || id === "delete")
        kur(
          db,
          "Urun",
          ["UrunId", "Ad", "Stok"],
          [
            [1, "Ayran", 40],
            [2, "Maden suyu", 0],
            [3, "Pirinç", 25],
            [4, "Makarna", 60],
          ],
        );
      if (id === "anahtar")
        kur(
          db,
          "Ogrenci",
          ["OgrenciNo", "Ad", "BolumId"],
          [
            [101, "Ayşe", 1],
            [102, "Mehmet", 2],
          ],
          ", FOREIGN KEY (BolumId) REFERENCES Bolum(BolumId)",
        );
      if (id === "islem")
        kur(
          db,
          "Hesap",
          ["HesapNo", "Bakiye"],
          [
            [1, 500],
            [2, 100],
          ],
        );
      const { kod, adimlar } = SQL_EK[id].hesapla(p);
      let hata = null;
      try {
        db.exec(kod.join("\n").replaceAll("N'", "'"));
      } catch (e) {
        hata = e;
      }
      const s = db.prepare(`SELECT * FROM ${hedef} ORDER BY 1`);
      s.setReturnArrays(true);
      const gercek = s.all();
      const ad = `${id} ${JSON.stringify(p)}`;
      assert.deepEqual(
        adimlar.at(-1).durum.sonuc.toSorted((a, b) => a[0] - b[0]),
        gercek,
        ad,
      );
      const t = SQL_EK[id].tahmin(p).cevap;
      if (id === "anahtar") assert.equal(t, hata ? "hayır" : "evet", ad);
      else assert.equal(hata !== null, id === "insert" && p.id <= 4, ad);
      if (id === "insert" || id === "delete")
        assert.equal(t, String(gercek.length), ad);
      if (id === "islem") assert.equal(t, String(gercek[0][1]), ad);
      db.close();
    }
});

test("LIKE kalıbında yüzde ve alt çizgi doğru yorumlanır", () => {
  const d = [
    ["Can", "C%", true],
    ["Can", "C_", false],
    ["Can", "C__", true],
    ["Can", "%", true],
    ["Can", "a", false],
    ["Can", "%a%", true],
    ["Can", "Can_", false],
    ["Can", "Can%", true],
    ["Işık", "ı%", true],
    ["İnci", "i%", true],
  ];
  for (const [m, k, b] of d) assert.equal(likeUyar(m, k), b, `${m} ${k}`);
});

test("Adımlarda bellek ömrü, bayraklar ve pencere değerleri", () => {
  const metin = (k) =>
    k
      .hesapla(varsayilanlar(k))
      .adimlar.map((a) => a.metin)
      .join(" ");
  assert.match(metin(CPP_EK.metin), /char sayısını/);
  assert.match(metin(SQL_EK.like), /_ tam bir karakteri/);
  assert.match(metin(SQL_EK.groupby), /Ad\*\* gruplama sütunu değildir/);
  assert.match(metin(SQL_EK.disbirlesim), /eşleşmeyen kayıt/);
  assert.match(metin(CPP_EK.dinamik), /\*p ile .*tanımsız davranış/);
  assert.match(metin(ASM_EK.bolen), /CF, OF, SF, ZF, AF ve PF tanımsız/);
  assert.match(metin(ASM_EK.carpma), /BL 8 bitlik/);
  assert.match(
    SQL_EK.sirano.tahmin({ ...varsayilanlar(SQL_EK.sirano), f: "RANK" }).neden,
    /iki satır 1.*3\. olur/,
  );
  for (const k of [SQL_EK.sirano, SQL_EK.aratoplam]) {
    const adimlar = k.hesapla(varsayilanlar(k)).adimlar;
    assert.ok(adimlar[0].durum.p[0].l[0].r.every((r) => r.at(-1) === ""));
    assert.ok(
      adimlar.at(-1).durum.sonuc.every((r) => typeof r.at(-1) === "number"),
    );
  }
});
