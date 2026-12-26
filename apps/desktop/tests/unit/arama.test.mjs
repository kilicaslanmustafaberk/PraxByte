// Sözlük ve eğitim araması (0.8.8). Gerçek katalog, dizin ve terim verisiyle çalışır.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import {
  aramaDizini,
  dersAra,
  sade,
  terimAra,
} from "../../src/lessons/arama.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { parseNumber, read, run } from "../../src/lessons/sim8086.ts";
import { ASM_TERIMLERI } from "../../src/lessons/terimAsm.ts";
import { AYRINTILAR } from "../../src/lessons/terimAyrintilari.ts";
import { CPP_TERIMLERI } from "../../src/lessons/terimCpp.ts";
import { TERIM_EKLERI } from "../../src/lessons/terimEkleri.ts";
import { JS_TERIMLERI } from "../../src/lessons/terimJs.ts";
import { EKLER, sozluk } from "../../src/lessons/terimler.ts";
import { SQL_TERIMLERI } from "../../src/lessons/terimSql.ts";
import { WEB_TERIMLERI } from "../../src/lessons/terimWeb.ts";
import { TABLOLAR } from "../../src/lessons/tsql/veri.ts";

const DIZIN = JSON.parse(
  readFileSync(
    new URL("../../src/lessons/dizin.json", import.meta.url),
    "utf8",
  ),
);
const TERIMLER = sozluk(DIZIN);
const KAYITLAR = aramaDizini(CATALOG, DIZIN, TERIMLER);
const ADLAR = new Map(TERIMLER.map((t) => [t.anahtar, t]));
const dersler = (q) => dersAra(KAYITLAR, q).map((l) => l.id);
const terimler = (q, dil = "", sira = "tr") =>
  terimAra(TERIMLER, q, dil, sira).map((t) => t.anahtar);

test("sözlük ekleri ve karıştırılan terimler var olan kayıtları gösterir", () => {
  assert.equal(ADLAR.size, TERIMLER.length, "anahtarlar tekildir");
  const dersKimlikleri = new Set(CATALOG.map((l) => l.id));
  for (const [anahtar, ek] of [
    ...Object.entries(EKLER),
    ...Object.entries(AYRINTILAR),
    ...Object.entries(TERIM_EKLERI),
  ]) {
    assert.ok(ADLAR.has(anahtar), anahtar);
    for (const [hedef, fark] of ek.karisan ?? []) {
      assert.ok(ADLAR.has(hedef), `${anahtar} → ${hedef}`);
      assert.notEqual(hedef, anahtar);
      assert.ok(fark.endsWith("."), `${anahtar}: ${fark}`);
    }
  }
  for (const t of TERIMLER) {
    assert.ok(t.en && t.tr && t.anlam, t.anahtar);
    assert.ok(t.dersler.length, `${t.anahtar} bir derse bağlı`);
    for (const d of t.dersler) assert.ok(dersKimlikleri.has(d), d);
  }
});

test("istenen temel terimler kendi dilinde bulunur ve örneklidir", () => {
  const istenen = {
    asm8086:
      "Register Flag Stack Heap Interrupt Segment Offset Opcode Carry Overflow",
    cpp: "Pointer Reference Constructor Destructor Compiler Linker Runtime Template RAII Polymorphism Encapsulation Namespace",
    tsql: "Primary_Key Foreign_Key Join Index Transaction Trigger View Schema Constraint Query Stored_Procedure Reference",
  };
  for (const [dil, adlar] of Object.entries(istenen))
    for (const ad of adlar.split(" ")) {
      const ilk = ADLAR.get(terimler(ad.replace("_", " "), dil)[0]);
      assert.ok(ilk, `${dil} ${ad}`);
      assert.ok(ilk.ornek || ilk.ayrinti, `${dil} ${ad} → ${ilk.anahtar}`);
    }
});

test("öncelikli terimlerde neden, örnek, sık hata ve karıştırılan kavram var", () => {
  assert.ok(Object.keys(AYRINTILAR).length >= 60);
  for (const anahtar of Object.keys(AYRINTILAR)) {
    const t = ADLAR.get(anahtar);
    for (const alan of ["neden", "ornek", "hata", "karisan"])
      assert.ok(t?.[alan]?.length, `${anahtar}: ${alan}`);
  }
  for (const [q, dil, beklenen] of [
    ["addressing mode", "asm8086", "asm8086|addressing mode"],
    ["runtime", "cpp", "cpp|runtime"],
    ["CTE", "tsql", "tsql|common table expression"],
    ["collation", "tsql", "tsql|collation"],
  ])
    assert.equal(terimler(q, dil)[0], beklenen);
});

test("Türkçe harf, büyük harf ve boşluk aramayı bozmaz", () => {
  assert.equal(sade("  İŞARETÇİ, Yığın! "), "isaretci yigin");
  assert.equal(sade("C++ std::vector"), "c++ std::vector");
  for (const q of ["işaretçi", "İŞARETÇİ", "isaretci"])
    assert.deepEqual(dersler(q), dersler("işaretçi"), q);
  assert.deepEqual(dersler("INDEX"), dersler("index"));
});

test("ders araması dilleri ve eş anlamlıları bulur", () => {
  const dizi = dersler("dizi");
  assert.ok(dizi.includes("cpp.c06-diziler"));
  assert.ok(dizi.includes("asm8086.a11-dizi-erisimi"));
  assert.ok(!dizi.includes("tsql.t13-dizin-index"), "dizin ayrı kavramdır");
  assert.equal(dersler("pointer")[0], "cpp.c09-pointer-mantigi");
  assert.deepEqual(
    new Set(dersler("pointer")),
    new Set(dersler("işaretçi")),
    "iki dildeki ad aynı dersleri getirir",
  );
  assert.deepEqual(dersler("join").slice(0, 5), [
    "tsql.t06-inner-join",
    "tsql.t06-left-join",
    "tsql.t06-diger-birlestirmeler",
    "tsql.t06-self-join",
    "tsql.t06-coklu-birlestirme",
  ]);
  assert.ok(dersler("c++ dizi").every((id) => id.startsWith("cpp.")));
  assert.ok(
    dersler("polim").includes("cpp.c13-cok-bicimlilik"),
    "kısmi sözcük",
  );
});

test("boş ve karşılıksız aramalar", () => {
  assert.equal(dersler("  ").length, CATALOG.length);
  assert.deepEqual(dersler("xyzq"), []);
  assert.deepEqual(terimler("xyzq"), []);
  assert.equal(dersler("?!").length, CATALOG.length);
});

test("sözlük alfabetik sıralanır ve dile göre süzülür", () => {
  for (const sira of ["tr", "en"]) {
    const adlar = terimAra(TERIMLER, "", "", sira).map((t) => t[sira]);
    assert.equal(adlar.length, TERIMLER.length);
    for (let i = 1; i < adlar.length; i++)
      assert.ok(
        adlar[i - 1].localeCompare(adlar[i], sira, { sensitivity: "base" }) <=
          0,
        `${adlar[i - 1]} / ${adlar[i]}`,
      );
  }
  assert.ok(terimler("", "tsql").every((k) => k.startsWith("tsql|")));
  assert.equal(terimler("index")[0], "tsql|index");
  assert.equal(terimler("pointer", "cpp")[0], "cpp|pointer");
});

test("0.9.4 terim ekleri tam; Assembly ve SQL örnekleri yazıldığı gibi çalışır", () => {
  const l = Object.entries(TERIM_EKLERI);
  assert.ok(l.length >= 75);
  const db = new DatabaseSync(":memory:");
  for (const t of TABLOLAR) {
    db.exec(`CREATE TABLE ${t.ad} (${t.sutunlar.map((s) => s.ad).join(", ")})`);
    const e = db.prepare(
      `INSERT INTO ${t.ad} VALUES (${t.sutunlar.map(() => "?").join(",")})`,
    );
    for (const r of t.satirlar) e.run(...r);
  }
  for (const [k, t] of l) {
    assert.ok(!EKLER[k] && !AYRINTILAR[k], `${k} zaten ayrıntılı`);
    for (const x of [t.neden, t.hata]) assert.match(x, /[.]$/, k);
    if (k.startsWith("asm8086|"))
      assert.equal(
        run(t.ornek.split("\n"), {}, { trace: false }).error,
        null,
        k,
      );
    // DECLARE, SET, TOP ve DATEDIFF yalnız SQL Server'da vardır.
    if (
      k.startsWith("tsql|") &&
      !/DECLARE|SET TRANS|TOP|DATEDIFF/.test(t.ornek)
    )
      assert.doesNotThrow(() => db.exec(t.ornek.replaceAll("N'", "'")), k);
  }
  db.close();
});

test("0.9.5: her JavaScript teriminin örneği var ve yorumda yazan çıktıyı verir", async () => {
  const js = TERIMLER.filter((t) => t.dil === "javascript");
  assert.equal(Object.keys(JS_TERIMLERI).length, js.length);
  const Calistir = (async () => {}).constructor;
  let calisan = 0;
  for (const t of js) {
    assert.ok(t.ornek && t.neden && t.hata, `${t.anahtar}: eksik alan`);
    for (const [k] of t.karisan ?? [])
      assert.ok(ADLAR.has(k), `${t.anahtar}: ${k} yok`);
    // import ve export yalnız modülde geçerlidir; yazımı ad satırları ayıklanarak denetlenir.
    const kod = t.ornek.replace(/^import .*$/gm, "").replace(/^export /gm, "");
    // Katı kip: örnekler modüldeki gibi davranır.
    const f = new Calistir("console", `"use strict";\n${kod}`);
    const beklenen = [
      ...t.ornek.matchAll(/console\.log\(.*\)[;)]* \/\/ (.+)$/gm),
    ].map((m) => m[1]);
    if (!beklenen.length) continue;
    const cikti = [];
    await f({ log: (...a) => cikti.push(a.map(String).join(" ")) });
    await new Promise((r) => setTimeout(r, 5));
    // Asenkron örneklerde yazılma sırası satır sırasından farklıdır.
    assert.deepEqual(cikti.sort(), beklenen.sort(), t.anahtar);
    calisan++;
  }
  assert.ok(calisan >= 95, `yalnız ${calisan} örnek çalıştı`);
});

test("0.9.5: her SQL teriminin örneği var; standart SQL olanlar ders tablolarında çalışır", () => {
  const l = TERIMLER.filter((t) => t.dil === "tsql");
  for (const t of l) {
    assert.ok(t.ornek, `${t.anahtar}: örnek yok`);
    for (const [k] of t.karisan ?? [])
      assert.ok(ADLAR.has(k), `${t.anahtar}: ${k} yok`);
  }
  // Yalnız SQL Server'da bulunan yazımlar burada çalıştırılamaz.
  const yalnizTsql =
    /DECLARE|\bSET (TRANS|XACT|STAT|SHOW)|TOP \(|DATE(ADD|DIFF|PART)|CONVERT|ISNULL|IDENTITY|OUTPUT|TRUNCATE|BEGIN|#|CREATE (PROC|FUNC|TRIG)|^GO$|@@|THROW|STATISTICS|tempdb|XACT_|\bLEN\(|FETCH NEXT|CONCAT/m;
  const db = new DatabaseSync(":memory:");
  for (const t of TABLOLAR) {
    db.exec(`CREATE TABLE ${t.ad} (${t.sutunlar.map((s) => s.ad).join(", ")})`);
    const e = db.prepare(
      `INSERT INTO ${t.ad} VALUES (${t.sutunlar.map(() => "?").join(",")})`,
    );
    for (const r of t.satirlar) e.run(...r);
  }
  let calisan = 0;
  for (const [k, t] of Object.entries(SQL_TERIMLERI)) {
    if (yalnizTsql.test(t.ornek)) continue;
    db.exec("SAVEPOINT d");
    assert.doesNotThrow(() => db.exec(t.ornek.replaceAll("N'", "'")), k);
    db.exec("ROLLBACK TO d");
    calisan++;
  }
  db.close();
  assert.ok(calisan >= 60, `yalnız ${calisan} örnek çalıştı`);
});

test("0.9.5: Assembly terim örnekleri çalışır ve yazılan sonucu verir", () => {
  const hatalar = [];
  let sonuclu = 0;
  for (const [k, t] of Object.entries(ASM_TERIMLERI)) {
    if (!ADLAR.has(k)) hatalar.push(`${k}: terim yok`);
    // Yoklama örneği aygıtı bekler; benzetimde aygıt olmadığı için bitmez.
    if (k === "asm8086|polling") continue;
    const s = run(t.ornek.split("\n"), {}, { trace: false });
    if (s.error) {
      hatalar.push(`${k}: ${JSON.stringify(s.error)}`);
      continue;
    }
    for (const [, ad, d] of (
      /^; Sonuç: (.*)$/m.exec(t.ornek)?.[1] ?? ""
    ).matchAll(/(\w+) = ('.'|\w+)/g)) {
      const beklenen = d[0] === "'" ? d.charCodeAt(1) : parseNumber(d);
      const deger = read(s.state, ad);
      if (deger !== beklenen)
        hatalar.push(`${k}: ${ad} = ${deger}, beklenen ${d}`);
      sonuclu++;
    }
  }
  assert.deepEqual(hatalar, []);
  assert.ok(sonuclu >= 120);
});

test("0.9.5: sözlükteki bütün terimlerin örneği vardır", () => {
  for (const [k, t] of Object.entries({
    ...CPP_TERIMLERI,
    ...ASM_TERIMLERI,
    ...WEB_TERIMLERI,
  })) {
    assert.ok(ADLAR.has(k), `${k}: terim yok`);
    for (const x of [t.neden, t.hata]) assert.match(x, /[.!]$/, k);
    for (const [b] of t.karisan ?? [])
      assert.ok(ADLAR.has(b), `${k}: ${b} yok`);
  }
  assert.deepEqual(
    TERIMLER.filter((t) => !t.ornek),
    [],
  );
});

test("gündelik sözcükler ilgili dersi ilk üçte getirir; anlatılmayan konu boş döner", () => {
  for (const [q, ders] of [
    ["buton", "web.w12-dugme-ve-gonderme"],
    ["arka plan", "web.w03-renk-ve-yazi"],
    ["font", "web.w03-renk-ve-yazi"],
    ["telefon", "web.w06-duyarli-tasarim"],
    ["animasyon", "web.w06-gecis-ve-hareket"],
    ["görsel", "web.w00-baglantilar-ve-resimler"],
    ["kullanıcıdan veri alma", "cpp.c02-cin"],
    ["ekrana yazdırma", "cpp.c01-cout"],
    ["setTimeout", "javascript.j09-asenkron"],
    ["internet", "javascript.j09-fetch"],
    ["click", "javascript.j08-olaylar"],
    ["mod alma", "cpp.c03-aritmetik"],
    ["sql injection", "javascript.j11-guvenli-kod"],
    ["performans", "cpp.c22-karmasiklik"],
    ["limit", "tsql.t03-top"],
    ["arduino", "elektronik.e05-karti-taniyalim"],
  ])
    assert.ok(dersler(q).slice(0, 3).includes(ders), `${q}: ${dersler(q)}`);
  assert.deepEqual(dersler("pivot"), []);
});
