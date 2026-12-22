// SQL Server hazırlığı: betikler, koruma ve karşılaştırma. Gerçek SQL Server'a bağlanılmaz;
// karşılaştırıcı, SQLite'tan alınan ham çıktıyla ve bozulmuş kopyalarıyla sınanır.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  calistir,
  Desteklenmiyor,
  veritabani,
} from "../../../../tools/egitim/sql-betik.mjs";
import {
  betikler,
  fark,
  sirala,
  TABLOLAR,
  tabloBetigi,
  VERITABANLARI,
  veriBetigi,
} from "../../../../tools/sqlserver/ortak.mjs";
import * as tanim from "../../src/projects/sql/tanim.ts";

const yol = (x) =>
  fileURLToPath(new URL(`../../../../tools/sqlserver/${x}`, import.meta.url));

test("oluşturma betiği ders verisini eksiksiz taşır, bağlı tablo önce gelir", () => {
  const db = new DatabaseSync(":memory:");
  const sade = (s) => s.replace(/dbo\./g, "").replace(/\bN'/g, "'");
  for (const t of sirala(TABLOLAR)) {
    db.exec(sade(tabloBetigi(t)).replace(/ IDENTITY\(\d+,1\)/g, ""));
    db.exec(sade(veriBetigi(t)).replace(/SET IDENTITY_INSERT.*/g, ""));
    const p = db.prepare(`SELECT * FROM ${t.ad}`);
    p.setReturnArrays(true);
    assert.deepEqual(p.all(), t.satirlar, t.ad);
  }
});

test("değiştiren her betik veritabanı adını ve PraxByte işaretini denetler", () => {
  for (const v of VERITABANLARI) {
    const b = betikler(v);
    assert.match(b.olustur, /COLLATE Turkish_CI_AS/);
    assert.ok(
      b.olustur.indexOf("SET NOEXEC ON") < b.olustur.indexOf("CREATE DATABASE"),
    );
    assert.doesNotMatch(b.olustur, /DROP /);
    for (const s of [b.sifirla, b.kaldir]) {
      const k = s.indexOf("SET NOEXEC ON");
      assert.ok(k > 0 && k < s.indexOf("DROP "), v.kimlik);
      assert.ok(s.includes(`DB_NAME() <> N'${v.kimlik}'`));
    }
  }
  const ps = readFileSync(yol("sina.ps1"), "utf8");
  assert.equal(ps.charCodeAt(0), 0xfeff);
  assert.match(ps, /\(localdb\)\\\$ornek/);
  // Sunucu adı dışarıdan verilemez.
  assert.doesNotMatch(/param\(.*\)/.exec(ps)[0], /sunucu|server|ornek/i);
});

test("karşılaştırıcı doğru çıktıyı kabul eder, bozulmuş çıktıyı reddeder", () => {
  const klasor = mkdtempSync(join(tmpdir(), "pb-sunucu-"));
  try {
    const c = join(klasor, "c");
    execFileSync(process.execPath, [yol("uret.mjs"), c, "6"]);
    const liste = readFileSync(join(c, "sinamalar.jsonl"), "utf8")
      .trim()
      .split("\n")
      .map((x) => JSON.parse(x));
    let tuttu = 0;
    const farklar = [];
    let db = veritabani(TABLOLAR);
    const metinSirali = /ORDER BY [^;]*\b(Ad|AdSoyad|Sehir|Kod)\b/;
    for (const s of liste) {
      if (s.tur !== "otomatik" || /Türkçe sıra|LIKE aralığı/.test(s.neden))
        continue;
      let r;
      try {
        r = calistir(db, s.yiginlar.join("\nGO\n").split("\n"));
      } catch (e) {
        db = veritabani(TABLOLAR);
        if (
          e instanceof Desteklenmiyor ||
          s.neden !== "SQLite ile karşılaştırıldı"
        )
          continue;
        throw e;
      }
      const tablolar = Object.fromEntries(
        s.oku.map((t) => {
          const p = db.prepare(`SELECT * FROM ${t}`);
          p.setReturnArrays(true);
          return [t, p.all()];
        }),
      );
      if (s.degisir || /#| TABLE/.test(s.yiginlar.join()))
        db = veritabani(TABLOLAR);
      // SQLite Türkçe harf sırasını bilmez; metne göre sıralama yalnız gerçek sunucuda sınanır.
      if (metinSirali.test(s.yiginlar.at(-1))) continue;
      const NO = {
        "NOT NULL": 515,
        CHECK: 547,
        "FOREIGN KEY": 547,
        UNIQUE: 2627,
      };
      const h = r.durdu
        ? [{ no: r.durdu.no, ileti: r.durdu.ileti }]
        : r.hata
          ? [{ no: NO[r.hata], ileti: "" }]
          : [];
      const ham = {
        ...r,
        sonuclar: r.sonuclar.map((x) => ({
          ...x,
          sutunlar: x.sutunlar.map((y) => y.split(".").at(-1)),
        })),
        hatalar: h,
        tablolar,
      };
      const f = fark(s, ham, tanim);
      if (f)
        farklar.push(
          `${s.no} ${s.yerler[0]} [${s.neden}]: ${f}\n${s.yiginlar.join("\nGO\n")}`,
        );
      else tuttu++;
      if (s.beklenti.ayniMi !== false && !s.beklenti.hata)
        assert.ok(
          fark(s, { ...ham, hatalar: [{ no: 102, ileti: "x" }] }, tanim),
          s.yerler[0],
        );
      if (s.beklenti.sonuc && s.beklenti.ayniMi && !s.beklenti.sonHal)
        assert.ok(
          fark(
            s,
            { ...ham, sonuclar: [{ ...ham.sonuclar.at(-1), satirlar: [] }] },
            tanim,
          ),
        );
    }
    assert.deepEqual(farklar.slice(0, 5), [], `${farklar.length} fark`);
    assert.ok(tuttu > 500, String(tuttu));
  } finally {
    rmSync(klasor, { recursive: true, force: true });
  }
});
