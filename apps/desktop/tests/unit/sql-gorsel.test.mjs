import assert from "node:assert/strict";
import { test } from "node:test";
import { calistir, veritabani } from "../../../../tools/egitim/sql-betik.mjs";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { SQL_DERS_ORNEKLERI } from "../../src/sqlgorsel/dersBagi.ts";
import { SQL_SORULARI } from "../../src/sqlgorsel/sorular.ts";
import {
  iliskiler,
  katmanlar,
  konulara,
  VERITABANLARI,
} from "../../src/sqlgorsel/veritabanlari.ts";

test("dört veritabanı var; yabancı anahtarlar veritabanı içinde var olan satırı gösterir", () => {
  assert.deepEqual(
    VERITABANLARI.map((v) => v.id),
    ["universite", "market", "kutuphane", "personel"],
  );
  for (const v of VERITABANLARI) {
    const bul = (ad) => v.tablolar.find((t) => t.ad === ad);
    for (const x of iliskiler(v.tablolar)) {
      const c = bul(x.cocuk);
      const a = bul(x.ana);
      assert.ok(a, `${v.id}: ${x.ana} tablosu şemada yok`);
      const cn = c.sutunlar.findIndex((s) => s.ad === x.fk);
      const an = a.sutunlar.findIndex((s) => s.ad === x.pk);
      assert.equal(a.sutunlar[an].anahtar, "PK");
      for (const r of c.satirlar) {
        if (r[cn] === null) assert.ok(x.bos, `${x.cocuk}.${x.fk} boş olamaz`);
        else assert.ok(a.satirlar.some((y) => y[an] === r[cn]));
      }
    }
    for (const t of v.araTablolar.flat()) assert.ok(bul(t), t);
    // Şemada her tablo, gösterdiği tablonun sağındadır.
    const k = katmanlar(v.tablolar);
    const yer = (ad) => k.findIndex((x) => x.some((t) => t.ad === ad));
    for (const x of iliskiler(v.tablolar))
      if (x.ana !== x.cocuk) assert.ok(yer(x.cocuk) > yer(x.ana));
  }
});

test("her örneğin dersi, adımları ve boş olmayan sonucu var", () => {
  const dersler = new Set(CATALOG.map((l) => l.id));
  for (const v of VERITABANLARI)
    for (const x of v.ornekler) {
      const yer = `${v.id}/${x.id}`;
      assert.ok(dersler.has(x.ders), `${yer}: ${x.ders} dersi yok`);
      const b = x.betik();
      // Yalnız SELECT ve FROM içeren sorgunun gerçekten iki aşaması vardır.
      assert.ok(b.adimlar.length >= Math.min(3, b.sql.length), yer);
      assert.ok(b.sonuc ? b.sonuc.satirlar.length : b.degisen, yer);
      for (const a of b.adimlar) {
        assert.ok(a.not && a.tablolar.length, `${yer}: ${a.asama}`);
        for (const n of a.satir) assert.ok(b.sql[n], `${yer}: satır ${n}`);
      }
    }
});

test("bölüm ortalaması örneği FROM'dan ORDER BY'a mantıksal sırayı ve eleme nedenini gösterir", () => {
  const b = VERITABANLARI[0].ornekler[0].betik();
  const asama = b.adimlar
    .map((a) => a.asama)
    .filter((x, i, l) => x !== l[i - 1]);
  assert.deepEqual(asama, [
    "FROM",
    "WHERE",
    "GROUP BY",
    "Özetleme",
    "HAVING",
    "SELECT",
    "ORDER BY",
  ]);
  const w = b.adimlar.filter((a) => a.asama === "WHERE").at(-1).tablolar[0];
  assert.deepEqual(w.sutunVurgu, ["Sinif"]);
  w.durum.forEach((d, i) => {
    assert.match(w.neden[i], d === "elendi" ? /yanlış/ : /doğru/);
  });
  const h = b.adimlar.filter((a) => a.asama === "HAVING").at(-1).tablolar[0];
  assert.ok(h.durum.includes("elendi") && h.neden.every(Boolean));
});

test("0.9.4 örnekleri: kimlikler tekil, sonuçlar sorunun cevabıdır", () => {
  const hepsi = VERITABANLARI.flatMap((v) => v.ornekler);
  assert.equal(new Set(hepsi.map((x) => x.id)).size, hepsi.length);
  for (const v of VERITABANLARI) assert.ok(v.ornekler.length >= 7, v.id);
  const sonuc = (id) =>
    hepsi
      .find((x) => x.id === id)
      .betik()
      .sonuc.satirlar.map((r) => r[0]);
  assert.deepEqual(sonuc("dersi-olmayan-ogrenci"), [106]);
  // Finali NULL olan 3. kayıt vize koşuluyla gelir; NULL tek başına satırı getirmez.
  assert.deepEqual(sonuc("vize-veya-final"), [3, 8]);
  assert.deepEqual(sonuc("yeni-uye"), [2, 4]);
  assert.deepEqual(sonuc("izin-kullanan"), [1, 3]);
  assert.deepEqual(sonuc("iki-kategori"), [1, 2, 5, 6, 7]);
  assert.deepEqual(sonuc("adinda-deniz"), [1, 4]);
  // Eşit fiyatlı 3 ve 6 numaralı ürünler ikinci ölçüte göre dizilir.
  assert.deepEqual(sonuc("fiyata-gore"), [3, 6, 5, 7, 8, 4, 1, 2]);
  const tam = (id) =>
    hepsi
      .find((x) => x.id === id)
      .betik()
      .sonuc.satirlar.map((r) => r.at(-1));
  assert.deepEqual(tam("not-durumu"), [
    "Geçti",
    "Not yok",
    "Geçti",
    "Kaldı",
    "Geçti",
    "Not yok",
    "Geçti",
  ]);
  assert.deepEqual(tam("kac-gun-kaldi"), [14, 19, 7, null, null, null]);
  assert.deepEqual(tam("koli-hesabi"), [4, 0, 1, 0, 0, 0, 0, 5]);
});

test("örnek listesi konulara eksiksiz ve tekrarsız ayrılır", () => {
  for (const v of VERITABANLARI)
    assert.deepEqual(
      konulara(v.ornekler)
        .flatMap(([, l]) => l.map((x) => x.id))
        .sort(),
      v.ornekler.map((x) => x.id).sort(),
    );
});

test("ders bağları örnek listesiyle aynıdır", () => {
  const beklenen = {};
  for (const v of VERITABANLARI)
    for (const x of v.ornekler) {
      beklenen[x.ders] ??= [];
      beklenen[x.ders].push({ vt: v.id, ornek: x.id, ad: x.ad });
    }
  assert.deepEqual(SQL_DERS_ORNEKLERI, beklenen);
});

test("tahmin soruları: değişmiş sorgu SQLite'ta yanıttaki satır sayısını ve değeri verir", () => {
  const kalan = new Set(Object.keys(SQL_SORULARI));
  for (const v of VERITABANLARI)
    for (const x of v.ornekler) {
      const s = SQL_SORULARI[x.id];
      assert.ok(s, `${x.id}: tahmin sorusu yok`);
      kalan.delete(x.id);
      const sql = x
        .betik()
        .sql.join("\n")
        .replace(/\s*\n\s*/g, " ");
      assert.equal(sql.split(s.eski).length, 2, `${x.id}: değişecek yer`);
      const yeni = sql
        .replace(s.eski, s.yeni)
        // SQLite eşitleri eklemeyi bilmez: son değere eşit olanlar RANK ile aynı anlamda alınır.
        .replace(
          /^SELECT TOP \((\d)\) WITH TIES (.+?) FROM (\w+) ORDER BY (.+);$/,
          "SELECT $2 FROM (SELECT *, RANK() OVER (ORDER BY $4) AS Sr FROM $3) AS t WHERE Sr <= $1 ORDER BY $4;",
        );
      const db = veritabani(v.tablolar);
      const c = calistir(db, yeni.split(/(?<=;) /)).sonuclar.at(-1);
      const [, hedef] = yeni.match(/^(?:UPDATE|DELETE FROM) (\w+)/) ?? [];
      if (hedef) {
        // Değiştiren komutta satır sayısı, komuttan etkilenen satırlardır.
        const son = db.prepare(`SELECT * FROM ${hedef}`);
        son.setReturnArrays(true);
        const kalanlar = new Set(son.all().map((r) => JSON.stringify(r)));
        const once = v.tablolar.find((t) => t.ad === hedef).satirlar;
        const etkilenen = once.filter((r) => !kalanlar.has(JSON.stringify(r)));
        assert.equal(etkilenen.length, s.satir, x.id);
        continue;
      }
      assert.equal(c.satirlar.length, s.satir, x.id);
      if (s.hucre) {
        const [r, k, d] = s.hucre;
        assert.equal(c.satirlar[r][k], d, `${x.id}: hücre`);
      }
    }
  assert.deepEqual([...kalan], []);
});
