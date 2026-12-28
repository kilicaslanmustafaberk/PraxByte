// 0.9.3 uygulamalı çalışmalar: içerik bütünlüğü, Assembly çözümlerinin eğitim modelinde, SQL çözümlerinin
// SQLite'ta yürütülmesi. C++ çözümleri tools/egitim/uygulama-dogrula.mjs ile gerçek derleyicide çalışır.

import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { calistir, veritabani } from "../../../../tools/egitim/sql-betik.mjs";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { TABLOLAR } from "../../src/lessons/tsql/veri.ts";
import { kullanilan } from "../../src/uygulamalar/araclar.ts";
import { UYGULAMALAR as ASM } from "../../src/uygulamalar/asm.ts";
import { UYGULAMALAR as C } from "../../src/uygulamalar/c.ts";
import { UYGULAMALAR as CPP } from "../../src/uygulamalar/cpp.ts";
import { denetle } from "../../src/uygulamalar/denetle.ts";
import { UYGULAMALAR as JS } from "../../src/uygulamalar/js.ts";
import { UYGULAMALAR as PYTHON } from "../../src/uygulamalar/python.ts";
import { UYGULAMALAR as SQL } from "../../src/uygulamalar/sql.ts";
import {
  kurulum,
  siraliCalismalar,
  sonDers,
} from "../../src/uygulamalar/tip.ts";
import { ileriYapilar } from "./konu-sirasi.mjs";

const HEPSI = [...ASM, ...CPP, ...SQL, ...PYTHON, ...C];
const dersler = new Set(CATALOG.map((d) => d.id));

test("her eğitimde en az on iki uygulama var ve bütün bölümleri dolu", () => {
  for (const l of [ASM, CPP, SQL]) assert.ok(l.length >= 12, String(l.length));
  for (const l of [PYTHON, C]) {
    assert.ok(l.length >= 6, String(l.length));
    for (const u of l)
      assert.ok(u.uclar.length >= 3 && u.sinirlar.length >= 3, u.id);
  }
  // İlk üç çalışmanın kimliği ve sırası 0.9.3 ile aynıdır.
  assert.equal(CPP[0].id, "cpp.uygulama.sinav-analizi");
  assert.equal(new Set(HEPSI.map((u) => u.id)).size, HEPSI.length);
  for (const u of HEPSI) {
    for (const [id] of u.dersler) assert.ok(dersler.has(id), `${u.id} → ${id}`);
    assert.ok(
      u.hedefler.length >= 3 && u.oz.length >= 3 && u.hatalar.length >= 3,
      u.id,
    );
    assert.ok(u.adimlar.length >= 3 && u.ornekler.length >= 1, u.id);
    assert.ok(
      u.adimlar.every((a) => a.ipuclari.length >= 1),
      u.id,
    );
    const c = u.cozum.join("\n");
    assert.notEqual(c, u.alternatif.kod.join("\n"));
    // Çözüm; başlangıç kodunda ve ipuçlarında bütün olarak verilmez.
    assert.ok(!u.baslangic.join("\n").includes(c));
    assert.ok(!u.adimlar.some((a) => a.ipuclari.some((i) => i.includes(c))));
  }
});

test("Assembly çözümü ve alternatifi denetimden geçer; başlangıç ve yaygın hatalar geçmez", () => {
  for (const u of ASM) {
    for (const k of [u.cozum, u.alternatif.kod]) {
      const r = denetle(k.join("\n"), u.denetim);
      assert.ok(!r.hata, `${u.id} ${r.hata?.ileti}`);
      assert.ok(
        r.sonuclar.every((x) => x.gecti),
        `${u.id} ${JSON.stringify(r.sonuclar)}`,
      );
    }
    assert.ok(
      !denetle(u.baslangic.join("\n"), u.denetim).sonuclar.every(
        (x) => x.gecti,
      ),
    );
  }
  const [sayac, buyuk, led] = ASM;
  const boz = (u, a, b) => {
    const s = u.cozum.join("\n");
    assert.ok(s.includes(a), a);
    const r = denetle(s.replace(a, b), u.denetim);
    return !r.hata && r.sonuclar.every((x) => x.gecti);
  };
  assert.equal(boz(sayac, "xlat", "nop"), false);
  assert.equal(boz(buyuk, "jbe", "jle"), false);
  assert.equal(boz(buyuk, "jbe", "jb"), false);
  assert.equal(boz(led, "shl al, 1", "add al, 1"), false);
  const calisma = (ad) => ASM.find((x) => x.id === `asm8086.uygulama.${ad}`);
  assert.equal(boz(calisma("kod-denetimi"), "repe", "repne"), false);
  assert.equal(boz(calisma("saat"), "cmp al, 60h", "cmp al, 60"), false);
  assert.equal(boz(calisma("saat"), "daa", "nop"), false);
  assert.equal(boz(calisma("ortalama"), "adc ah, 0", "nop"), false);
  assert.equal(boz(calisma("ortalama"), "div bh", "div cl"), false);
  assert.equal(boz(calisma("depo"), "add ax, cx", "add al, cl"), false);
  assert.equal(boz(calisma("depo"), "add ax, cx", "add bx, cx"), false);
  assert.equal(boz(calisma("asansor"), "jmp say", "nop"), false);
  assert.equal(boz(calisma("asansor"), "jb yukari", "jmp yukari"), false);
  const makine = calisma("makine-kodu");
  assert.equal(boz(makine, "and bl, 0F0h", "nop"), false);
  assert.equal(boz(makine, "shr cl, 1", "nop"), false);
  assert.equal(boz(calisma("kelime-sayma"), "mov bl, ' '", "mov bl, 0"), false);
  assert.equal(boz(calisma("karo"), "mov dx, 0", "nop"), false);
  const koltuk = calisma("koltuk-satisi");
  assert.equal(boz(koltuk, "lea di,", "mov di,"), false);
  assert.equal(boz(koltuk, "mov cl, 3", "mov cl, 2"), false);
  const menu = calisma("dil-secimi");
  assert.equal(boz(menu, "lds si, [etkin]", "lds si, [etkin+2]"), false);
  assert.equal(boz(calisma("boy-siniri"), "jb son", "jl son"), false);
  assert.equal(boz(calisma("tribun"), "jcxz son", "nop"), false);
  assert.equal(boz(calisma("sicaklik-farki"), "jge", "jae"), false);
  assert.equal(boz(calisma("sicaklik-farki"), "neg ax", "not ax"), false);
  const ekran = calisma("ekran-bellegi");
  assert.equal(boz(ekran, "shl ax, 1", "nop"), false);
  assert.equal(boz(ekran, "stosw", "stosb"), false);
  assert.equal(boz(ekran, "[es:bx]", "[bx]"), false);
  const kasa = calisma("kasa-hizmeti");
  assert.equal(boz(kasa, "        iret\ntoplam", "        ret\ntoplam"), false);
  assert.equal(boz(kasa, "add [toplam], bx", "add [toplam], bl"), false);
  const dizilis = calisma("siralanis");
  assert.equal(boz(dizilis, "ret 2", "ret"), false);
  assert.equal(boz(dizilis, "jbe taban", "je taban"), false);
  const tus = calisma("tus-hesabi");
  assert.equal(
    boz(tus, "pop bx              ; son", "pop ax              ; son"),
    false,
  );
  assert.equal(boz(tus, "sub ax, bx", "sub bx, ax"), false);
  const depo = calisma("is-soguk-depo");
  assert.equal(boz(depo, "jg sicak", "ja sicak"), false);
  assert.equal(boz(depo, "jg sicak", "jge sicak"), false);
  assert.equal(
    boz(depo, "jg sicak\n        mov bl, 0", "jg sicak\n        nop"),
    false,
  );
  const kesintisiz = calisma("kesintisiz");
  assert.equal(
    boz(kesintisiz, "        popf ", "        pop bp\n        sti\n"),
    false,
  );
  assert.equal(
    boz(kesintisiz, "add word [sayac], 1", "inc word [sayac]"),
    false,
  );
});

test("bozuk ve sonsuz Assembly kodu anlaşılır bir hatayla biter", () => {
  const [u] = ASM;
  assert.equal(denetle("mov ax", u.denetim).hata.satir, 1);
  assert.ok(denetle("dur: jmp dur", u.denetim).hata.ileti);
});

test("SQL çözümü ve alternatifi gösterilen sonucu verir; anlatılan yanlışlar vermez", () => {
  const db = new DatabaseSync(":memory:");
  const gun = (a, b) =>
    Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
  db.function("DATEDIFF", (_, a, b) => gun(a, b));
  db.function("YEAR", (a) => Number(a.slice(0, 4)));
  db.function("MONTH", (a) => Number(a.slice(5, 7)));
  db.function("CHARINDEX", (a, b) => b.indexOf(a) + 1);
  db.function("LEN", (a) => a.trimEnd().length);
  const doldur = (db) => {
    for (const t of new Set([...TABLOLAR, ...SQL.flatMap((u) => u.tablolar)])) {
      db.exec(
        `CREATE TABLE ${t.ad} (${t.sutunlar.map((s) => `${s.ad} ${/int/.test(s.tur) ? "INTEGER" : /decimal/.test(s.tur) ? "REAL" : "TEXT"}`).join(", ")})`,
      );
      const e = db.prepare(
        `INSERT INTO ${t.ad} VALUES (${t.sutunlar.map(() => "?").join(",")})`,
      );
      for (const r of t.satirlar) e.run(...r);
    }
  };
  doldur(db);
  const kopya = () => {
    const y = new DatabaseSync(":memory:");
    doldur(y);
    return y;
  };
  // Değişken, yordam ya da TRY kullanan betikler T-SQL betik yürütücüsünde sınanır; SQL Server değildir.
  const betikte = (s, tablolar) => {
    const c = calistir(veritabani(tablolar), s.split("\n"));
    const son = c.sonuclar.at(-1);
    return {
      ad: son?.sutunlar.map((x) => x.ad ?? x),
      durdu: c.durdu,
      acik: c.acik,
      iletiler: c.iletiler,
      r: son?.satirlar.map((x) =>
        x.map((v) =>
          typeof v === "bigint"
            ? Number(v)
            : v !== null && /^-?\d+(\.\d+)?$/.test(v)
              ? Number(Number(v).toFixed(2))
              : v,
        ),
      ),
    };
  };
  const sor = (s, tablolar) => {
    if (/DECLARE @|CREATE (PROCEDURE|FUNCTION)|WITH TaksitSirasi/.test(s))
      return betikte(s, tablolar);
    const komutlar = s
      .replaceAll("N'", "'")
      .replace(/^GO$/gm, "") // yığın ayırıcı; SQLite'ta karşılığı yok
      .replace(/decimal\(\d+,\d+\)/g, "REAL")
      .replaceAll("DATEDIFF(day,", "DATEDIFF('day',")
      .replace(
        /OFFSET (\d+) ROWS FETCH NEXT (\d+) ROWS ONLY/g,
        "LIMIT $2 OFFSET $1",
      )
      .split(/;\s*(?:\n|$)/)
      .filter((x) => x.trim())
      .map((x) =>
        x.replace(/^\s*SELECT TOP \((\d+)\)([\s\S]*)$/, "SELECT$2 LIMIT $1"),
      );
    // Veriyi değiştiren çalışmalarda önceki komutlar geçici bir kopyada yürür; sonraki deneme etkilenmez.
    const hedef = komutlar.length > 1 ? kopya() : db;
    for (const k of komutlar.slice(0, -1)) hedef.exec(k);
    assert.ok(!hedef.isTransaction, "işlem açık kaldı");
    const q = hedef.prepare(komutlar.at(-1));
    const ad = q.columns().map((c) => c.name);
    q.setReturnArrays(true);
    return {
      ad,
      r: q
        .all()
        .map((r) =>
          r.map((v) => (typeof v === "number" ? Number(v.toFixed(2)) : v)),
        ),
    };
  };
  for (const u of SQL) {
    for (const k of [u.cozum, u.alternatif.kod]) {
      const { ad, r } = sor(k.join("\n"), u.tablolar);
      assert.deepEqual(ad, u.sonuc.sutunlar, u.id);
      // Kesirli değer taşıyan sütun ondalık diye işaretlenmiş olmalı; işaretli ad da gerçek sütun olmalı.
      assert.ok(
        u.sonuc.ondalik.every((x) => ad.includes(x)),
        u.id,
      );
      for (const s of r)
        s.forEach((v, i) => {
          if (typeof v === "number" && !Number.isInteger(v))
            assert.ok(u.sonuc.ondalik.includes(ad[i]), `${u.id} ${ad[i]}`);
        });
      assert.deepEqual(r, u.sonuc.satirlar, u.id);
    }
  }
  const boz = (u, a, b) => {
    const s = u.cozum.join("\n");
    assert.ok(s.includes(a), a);
    assert.notDeepEqual(
      sor(s.replace(a, b), u.tablolar).r,
      u.sonuc.satirlar,
      `${u.id}: ${b}`,
    );
  };
  boz(SQL[0], "LEFT JOIN", "INNER JOIN");
  boz(SQL[0], "COUNT(k.KayitId)", "COUNT(*)");
  boz(SQL[1], "COUNT(DISTINCT s.SiparisId)", "COUNT(s.SiparisId)");
  boz(SQL[1], "GROUP BY m.MusteriId, m.AdSoyad", "GROUP BY m.AdSoyad");
  boz(SQL[1], "AND s.Durum <> N'İptal'", "");
  boz(SQL[2], "LEFT JOIN", "INNER JOIN");
  // 0.9.4 çalışmaları: anlatılan yanlışlar gerçekten başka sonuç verir.
  const u = (ad) => SQL.find((x) => x.id === `tsql.uygulama.${ad}`);
  boz(u("kutuphane"), "o.IadeTarihi IS NULL", "o.IadeTarihi = NULL");
  boz(u("kutuphane"), "WHERE o.IadeTarihi IS NULL", "");
  boz(u("restoran"), "AND a.Kapanis IS NOT NULL", "");
  boz(u("restoran"), "GROUP BY AdisyonId", "GROUP BY AdisyonId, KalemId");
  boz(u("otel"), "r.Cikis > ", "r.Cikis >= ");
  boz(u("otel"), "AND r.Durum <> N'İptal'", "");
  boz(u("kargo"), "AND s.Sira = 1", "");
  boz(u("kargo"), "HareketId DESC", "HareketId");
  boz(u("hastane"), "100.0 *", "100 *");
  boz(u("hastane"), "LEFT JOIN", "INNER JOIN");
  boz(u("tedarik"), "LEFT JOIN", "INNER JOIN");
  boz(u("tedarik"), "COALESCE(SUM(h.Miktar), 0) <> 0", "SUM(h.Miktar) <> 0");
  boz(u("arac"), "ELSE Alis END", "ELSE '2026-12-01' END");
  boz(u("arac"), "THEN '2027-01-01'", "THEN '2026-12-31'");
  boz(u("aylik-satis"), "COUNT(DISTINCT s.SiparisId)", "COUNT(*)");
  boz(
    u("aylik-satis"),
    "ORDER BY Ay\n                       ROWS UNBOUNDED PRECEDING",
    "",
  );
  boz(u("kurs"), "PARTITION BY y.KursId", "");
  boz(u("kurs"), "ORDER BY y.Zaman, y.KayitNo", "ORDER BY y.KayitNo");
  boz(u("kurs"), "Sira <= Kontenjan", "Sira < Kontenjan");
  boz(u("enerji"), "PARTITION BY SayacId", "");
  boz(u("enerji"), "o.Onceki IS NOT NULL", "o.Deger - o.Onceki > 0");
  boz(u("devamsizlik"), "AND t.OturumId = o.OturumId", "");
  boz(u("fiyat-gecmisi"), "AND g.Sira = 1", "WHERE g.Sira = 1");
  boz(u("fiyat-gecmisi"), "WHERE Baslangic <= '2026-12-15'", "");
  boz(
    u("sayim"),
    "\nWHERE UrunKodu IN (SELECT UrunKodu FROM StokSayimi);",
    ";",
  );
  boz(u("sayim"), "DELETE FROM RafStok\nWHERE Adet = 0;", "");
  boz(u("havale"), "\nWHERE HesapNo = 2", "");
  boz(u("havale"), "COMMIT", "ROLLBACK");
  boz(u("rehber"), "WHERE Eposta LIKE '%_@_%'", "WHERE Eposta IS NOT NULL");
  boz(u("ekip"), "LEFT JOIN Ekip AS y", "JOIN Ekip AS y");
  boz(u("ekip"), "y.KisiId = k.UstId", "y.UstId = k.KisiId");
  boz(u("ekip"), "COUNT(b.KisiId)", "COUNT(*)");
  boz(u("bulten"), " WHERE Eposta IS NOT NULL", "");
  boz(
    u("bulten"),
    u("bulten").cozum.join("\n"),
    "SELECT Eposta FROM BultenUyesi EXCEPT SELECT Eposta FROM ListedenCikan UNION SELECT Eposta FROM MagazaSiparisi WHERE Eposta IS NOT NULL ORDER BY Eposta;",
  );
  boz(u("haber"), ", HaberId DESC", "");
  boz(u("haber"), "OFFSET 3", "OFFSET 2");
  // Kısıtlar gerçekten durdurur: süzülmeyen satırlar tabloya giremez.
  const kupon = u("kupon").cozum.join("\n");
  for (const [a, b, ileti] of [
    ["WHERE k.Yuzde BETWEEN 5 AND 50", "WHERE k.Yuzde >= 5", /CHECK/],
    ["WHERE k.Yuzde BETWEEN 5 AND 50", "WHERE k.SatirNo <> 3", /NOT NULL/],
    ["o.SatirNo < k.SatirNo", "o.SatirNo < 0", /UNIQUE/],
  ]) {
    assert.ok(kupon.includes(a), a);
    assert.throws(() => sor(kupon.replace(a, b)), ileti);
  }
  boz(
    u("kitapci"),
    "(Ad LIKE N'%deniz%' OR Konu LIKE N'%deniz%')",
    "Ad LIKE N'%deniz%' OR Konu LIKE N'%deniz%'",
  );
  boz(u("sinema-bileti"), "WHEN Yas < 7 THEN 0", "WHEN Yas < 0 THEN 0");
  boz(u("spor-salonu"), "COUNT(*) AS Giris", "COUNT(UyeNo) AS Giris");
  boz(u("spor-salonu"), "COUNT(DISTINCT UyeNo)", "COUNT(UyeNo)");
  boz(u("kargo-fonksiyonu"), "(@Desi - 5)", "@Desi");
  boz(u("kargo-fonksiyonu"), "<= 5", "< 3");
  boz(u("taksit-plani"), "@Tutar - @Taksit * (@Sayi - 1)", "@Taksit");
  boz(
    u("taksit-plani"),
    "DECLARE @Taksit decimal(10,2)",
    "DECLARE @Taksit int",
  );
  boz(u("ya-hep-ya-hic"), "Stok < 0", "Stok < -99");
  {
    // İşlem başlatılmazsa hatadan önceki UPDATE kalıcı olur: anlatılan −5 gerçekten çıkar.
    const x = u("ya-hep-ya-hic");
    const s = x.cozum
      .filter((k) => !/BEGIN TRANSACTION|COMMIT/.test(k))
      .join("\n");
    assert.deepEqual(sor(s, x.tablolar).r, [
      ["Defter", 2],
      ["Kalem", 4],
      ["Silgi", -5],
    ]);
  }
  // Yetersiz siparişte ileti yazılır ve açık işlem kalmaz.
  for (const k of ["cozum", "alternatif"]) {
    const x = u("ya-hep-ya-hic");
    const c = betikte((x[k].kod ?? x[k]).join("\n"), x.tablolar);
    assert.deepEqual(c.iletiler, ["Stok yetersiz"]);
    assert.ok(!c.acik && !c.durdu);
  }
  const sessiz = u("is-sessiz-musteri");
  assert.deepEqual(
    sor(sessiz.baslangic.join("\n"), sessiz.tablolar).r,
    [],
    "eski sorgu gerçekten boş döner",
  );
  boz(sessiz, "    AND k.Tarih < '2026-12-01'\n", "");
  boz(sessiz, "    AND k.Durum <> N'İptal'\n", "");
  boz(sessiz, "  AND s.Durum <> N'İptal'\n", "");
  boz(u("servis-duraklari"), "DISTINCT ", "");
  boz(u("servis-duraklari"), "IS NOT NULL", "<> NULL");
  boz(u("sadakat"), "Ziyaret >= 30", "Ziyaret >= 10");
  boz(u("eksik-beden"), "COALESCE(s.Adet, 0) = 0", "s.Adet = 0");
  boz(u("eksik-beden"), " AND s.Beden = b.Beden", "");
  boz(u("dahili"), "WHERE Ayrilis IS NULL", "WHERE 1 = 1");
  boz(u("hesap-bolme"), "/ 100.0", "/ 100");
  boz(u("bekleme"), "AVG(BeklemeDk * 1.0)", "AVG(COALESCE(BeklemeDk, 0))");
  boz(
    u("yavas-rapor"),
    "Baslama >= '2026-10-01'\n  AND Baslama < '2026-11-01'",
    "Baslama BETWEEN '2026-10-01' AND '2026-10-31'",
  );
  // Başlangıçtaki yavaş sorgu ile çözüm aynı sonucu verir.
  assert.deepEqual(
    sor(u("yavas-rapor").baslangic.join("\n")).r,
    u("yavas-rapor").sonuc.satirlar,
  );
  boz(
    u("servis"),
    "ON f.Telefon = m.Telefon",
    "ON f.Telefon = (SELECT MIN(x.Telefon) FROM ServisMusterisi AS x WHERE x.AdSoyad = m.AdSoyad)",
  );
  boz(u("indirim"), "ORDER BY SonFiyat", "ORDER BY Fiyat");
  boz(u("indirim"), "ORDER BY SonFiyat, Ad", "ORDER BY SonFiyat");
  boz(
    u("indirim"),
    "Kategori IN (N'Kahvaltı', N'İçecek')",
    "Kategori = N'Kahvaltı' OR Kategori = N'İçecek'",
  );
  db.close();
});

test("SQL kurulum betiği tek başına çalışır ve tabloları doldurur", () => {
  for (const u of SQL) {
    assert.ok(u.tablolar.length > 0, u.id);
    const db = new DatabaseSync(":memory:");
    db.exec("PRAGMA foreign_keys = ON");
    db.exec(kurulum(u.tablolar).join("\n").replaceAll("N'", "'"));
    for (const t of u.tablolar)
      assert.equal(
        db.prepare(`SELECT COUNT(*) AS n FROM ${t.ad}`).get().n,
        t.satirlar.length,
        `${u.id} ${t.ad}`,
      );
    db.close();
  }
});

test("C++ çalışmalarındaki kitaplık araçları ya derste geçer ya da sayfada açıklanır", async () => {
  const dersMetni = (
    await Promise.all(
      CATALOG.filter((d) => d.course.id === "cpp").map((d) => d.load()),
    )
  )
    .map((d) => JSON.stringify(d))
    .join("\n");
  const eksik = [];
  for (const u of CPP) {
    const kod = [...u.cozum, ...u.baslangic, ...u.alternatif.kod];
    const acik = new Set(kullanilan(kod).map((a) => a.ad));
    for (const [ad] of kod.join("\n").matchAll(/std::\w+/g))
      if (!acik.has(ad) && !dersMetni.includes(ad.slice(5)))
        eksik.push(`${u.id}: ${ad}`);
  }
  assert.deepEqual([...new Set(eksik)], []);
});

test("çalışmalar öğretim sırasıyla dizilir; hiçbiri kaybolmaz", () => {
  for (const [egitim, l] of Object.entries({
    asm8086: ASM,
    cpp: CPP,
    tsql: SQL,
  })) {
    const sirayla = CATALOG.filter((x) => x.id.startsWith(`${egitim}.`));
    const s = siraliCalismalar(l, sirayla);
    assert.deepEqual(new Set(s), new Set(l));
    const yer = s.map((u) => sirayla.indexOf(sonDers(u, sirayla)));
    assert.ok(
      yer.every((y, i) => y >= 0 && (!i || yer[i - 1] <= y)),
      egitim,
    );
    // Kartta yazan ders gerçekten yeterli: çözüm daha ileride anlatılan bir yapı kullanmaz.
    for (const u of s)
      assert.deepEqual(
        ileriYapilar(egitim, u.cozum, sonDers(u, sirayla).id),
        [],
        u.id,
      );
    for (const u of s)
      for (const [id] of u.dersler)
        assert.ok(
          sirayla.findIndex((x) => x.id === id) <=
            sirayla.indexOf(sonDers(u, sirayla)),
          u.id,
        );
  }
});

test("derste, konuyu kullanan en erken üç çalışma önerilir", async () => {
  const { dersCalismalari } = await import("../../src/uygulamalar/tip.ts");
  const cpp = CATALOG.filter((l) => l.id.startsWith("cpp."));
  const ad = (ders, n) => dersCalismalari(CPP, cpp, ders, n);
  const ilk = ad("cpp.c04-if-else");
  assert.equal(ilk.length, 3);
  assert.equal(ilk[0].u.id, "cpp.uygulama.su-faturasi");
  assert.equal(ilk[0].son.id, "cpp.c04-if-else");
  // Sıra, gereken son dersin müfredattaki yerini izler.
  const hepsi = ad("cpp.c07-parametre-donus", 99).map((x) =>
    cpp.findIndex((l) => l.id === x.son.id),
  );
  assert.deepEqual(
    hepsi,
    [...hepsi].sort((a, b) => a - b),
  );
  assert.deepEqual(ad("cpp.c00-derleme"), []);
});

test("her eğitimde en az iki meslek görevi vardır; talep, koşullar ve örnek not doludur", () => {
  for (const l of [ASM, CPP, SQL, JS]) {
    const isler = l.filter((x) => x.is);
    assert.ok(isler.length >= 2);
    for (const { is, id } of isler) {
      assert.ok(is.kabul.length >= 3 && is.ileti.length > 100, id);
      assert.ok(is.teslim.split(". ").length >= 3, id);
      assert.ok(is.rol && is.yer && is.kimden, id);
    }
  }
});

test("dokuz meslek rolünün bütün görevleri vardır ve hiçbir meslek görevi rolsüz kalmaz", async () => {
  const { MESLEKLER } = await import("../../src/uygulamalar/meslekler.ts");
  const { PROJELER } = await import("../../src/weblab/projeler.ts");
  assert.equal(MESLEKLER.length, 9);
  const isler = [ASM, CPP, SQL, JS, PYTHON, C].flat().filter((x) => x.is);
  for (const m of MESLEKLER) {
    assert.ok(m.gorevler.length >= 2, m.id);
    // Bağlı iş, listede aynı sırayla durur.
    if (m.vaka)
      assert.deepEqual(
        m.gorevler.filter((x) => m.vaka.gorevler.includes(x)),
        m.vaka.gorevler,
      );
    for (const id of m.gorevler) {
      if (m.egitim === "web")
        assert.ok(
          PROJELER.some((p) => p.id === id),
          id,
        );
      else {
        assert.ok(id.startsWith(`${m.egitim}.`), id);
        assert.ok(
          isler.some((x) => x.id === id),
          id,
        );
      }
    }
  }
  const bagli = MESLEKLER.flatMap((m) => m.gorevler);
  assert.deepEqual(
    isler.filter((x) => !bagli.includes(x.id)).map((x) => x.id),
    [],
  );
});

test("Bağlı işlerde her görev bir sonrakine götürür ve hepsi aynı işyerindendir", async () => {
  const { MESLEKLER, sonrakiIs } = await import(
    "../../src/uygulamalar/meslekler.ts"
  );
  let zincir = 0;
  for (const m of MESLEKLER) {
    if (!m.vaka) continue;
    zincir++;
    const { UYGULAMALAR } = await import(
      `../../src/uygulamalar/${m.egitim}.ts`
    );
    const yerler = new Set();
    m.vaka.gorevler.forEach((id, i, l) => {
      assert.equal(sonrakiIs(id), l[i + 1] ?? null);
      yerler.add(UYGULAMALAR.find((u) => u.id === id).is.yer);
    });
    assert.equal(yerler.size, 1, m.vaka.ad);
  }
  assert.ok(zincir > 0);
  assert.equal(sonrakiIs("cpp.uygulama.is-desi"), null);
});
