import assert from "node:assert/strict";
import { test } from "node:test";
import {
  HATA_REHBERI,
  HATIRLA,
  hataMaddesi,
} from "../../src/cpplab/hataRehberi.ts";
import { GIT_HATALARI } from "../../src/gitdepo/hataRehberi.ts";
import {
  ASM_HATALARI,
  asmCalismaYardimi,
  asmHatasi,
} from "../../src/lab/hataRehberi.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { hataAra } from "../../src/lessons/hataArama.ts";
import { PY_HATALARI } from "../../src/lessons/python/hataRehberi.ts";
import { SQL_HATALARI, sqlHatasi } from "../../src/lessons/tsql/hataRehberi.ts";
import { cssDenetle, htmlDenetle } from "../../src/weblab/denetle.ts";
import { WEB_HATALARI, webHatasi } from "../../src/weblab/hataRehberi.ts";

const dersler = new Set(CATALOG.map((l) => l.id));

test("her dilin maddeleri tam ve tekil; ders bağlantıları kendi dilinde", () => {
  for (const [dil, l] of [
    ["cpp", HATA_REHBERI],
    ["asm8086", ASM_HATALARI],
    ["tsql", SQL_HATALARI],
    ["web", WEB_HATALARI],
    ["git", GIT_HATALARI],
    ["python", PY_HATALARI],
  ]) {
    assert.equal(new Set(l.map((m) => m.id)).size, l.length, dil);
    for (const m of l) {
      assert.ok(dersler.has(m.ders) && m.ders.startsWith(`${dil}.`), m.id);
      for (const a of ["ad", "anlam", "neden", "yanlis", "dogru"])
        assert.ok(m[a], `${m.id}: ${a}`);
      if (dil === "cpp" && HATIRLA[m.id])
        assert.equal(typeof HATIRLA[m.id], "string", m.id);
      assert.notEqual(m.yanlis, m.dogru, m.id);
    }
  }
});

test("SQL Server iletisi metniyle de numarasıyla da doğru maddeyi bulur", () => {
  for (const m of SQL_HATALARI) {
    assert.equal(sqlHatasi(m.ileti)?.id, m.id, m.ileti);
    for (const n of m.no)
      assert.equal(
        sqlHatasi(`Msg ${n}, Level 16, State 1, Line 3`)?.id,
        m.id,
        String(n),
      );
  }
  for (const s of ["Msg 99999, Level 1", "her şey yolunda", "", "2026"])
    assert.equal(sqlHatasi(s), undefined, s);
});

test("rehberde olmayan ileti için benzer bir madde doğru diye gösterilmez", () => {
  const ara = (q) => hataAra([...SQL_HATALARI], sqlHatasi, q).map((m) => m.id);
  assert.equal(ara("").length, SQL_HATALARI.length);
  assert.deepEqual(ara("Kubernetes pod failed"), []);
  assert.deepEqual(
    ara("Msg 207, Level 16, State 1, Line 1\nInvalid column name 'x'."),
    ["sql-207"],
  );
  assert.ok(ara("sıfıra bölme").includes("sql-8134"));
  assert.ok(ara("GROUP BY").includes("sql-8120"));
});

test("genel C++ iletileri yeni maddelere kaymaz", () => {
  for (const [ileti, id] of [
    ["expected ';' after expression", "noktali-virgul"],
    ["use of undeclared identifier 'x'", "tanimsiz-ad"],
    ["no matching function for call to 'f'", "arguman"],
    [
      "called object type 'int' is not a function or function pointer",
      "carpma-isareti",
    ],
  ])
    assert.equal(hataMaddesi(ileti)?.id, id, ileti);
  assert.equal(asmHatasi("error: something new"), undefined);
});

test("Assembly programı durunca neden, durma türüne göre ve kesin olmayan dille anlatılır", () => {
  const y = (n, kaynak = []) =>
    asmCalismaYardimi({ aciklama: "", ...n }, kaynak);
  const bolme = { tur: "bosKesme", kaynak: "bolmeHatasi", vektor: 0 };
  assert.match(y({ ...bolme, satir: 1 }, ["div bl ; x"]).neden, /AL'ye/);
  assert.match(y({ ...bolme, satir: 1 }, ["div bx"]).neden, /DX/);
  assert.match(y({ ...bolme }).neden, /DX/);
  assert.match(
    y({ tur: "bosKesme", kaynak: "int", vektor: 0x21 }).neden,
    /DOS/,
  );
  assert.doesNotMatch(
    y({ tur: "bosKesme", kaynak: "int", vektor: 0x60 }).neden,
    /DOS/,
  );
  assert.match(y({ tur: "adimSiniri" }).neden, /olabilir/);
  // Olağan duruşlarda açıklama çıkmaz.
  for (const tur of ["adim", "duraklat", "kesmeNoktasi", "islemci"])
    assert.equal(y({ tur }), null, tur);
  assert.equal(asmCalismaYardimi(null, []), null);
  for (const n of [
    bolme,
    { tur: "adimSiniri" },
    { tur: "bosKesme", kaynak: "int", vektor: 1 },
  ])
    assert.ok(dersler.has(y(n).ders));
});

test("web rehberindeki yanlış örnek kendi bulgusunu verir, doğrusu temizdir", () => {
  const birimli = /^(padding|font-size|width|height)$/;
  const destek = (o, v) =>
    o !== "colour" &&
    v !== "lacivert" &&
    !(birimli.test(o) && /^\d+$/.test(v ?? ""));
  const denetle = (k) =>
    (k.trimStart().startsWith("<")
      ? htmlDenetle(k)
      : cssDenetle(k, destek)
    ).map((b) => b.metin);
  const aranan = WEB_HATALARI.filter((m) => m.kalip.source !== "(?!)");
  assert.equal(aranan.length, 31);
  for (const m of aranan) {
    const l = denetle(m.yanlis);
    assert.ok(
      l.some((x) => webHatasi(x)?.id === m.id),
      `${m.id}: ${l}`,
    );
    assert.deepEqual(denetle(m.dogru), [], m.id);
  }
  // Denetimin göremediği belirtilerin örneklerinde yazım hatası olmaz.
  for (const m of WEB_HATALARI.filter((x) => !aranan.includes(x)))
    if (!m.yanlis.startsWith("form."))
      for (const k of [m.yanlis, m.dogru])
        assert.deepEqual(
          denetle(k).filter((x) => !/^Sayfanın dili/.test(x)),
          [],
          m.id,
        );
  const ara = (q) => hataAra(WEB_HATALARI, webHatasi, q).map((m) => m.id);
  assert.ok(ara("ortalanmıyor").includes("ortalanmiyor"));
  assert.ok(ara("z-index").includes("zindex"));
});
