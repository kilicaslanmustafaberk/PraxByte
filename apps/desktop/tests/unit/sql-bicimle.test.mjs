import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import {
  ayniMi,
  degisiklikler,
  komutlar,
  sorguAdimlari,
  sqlBicimle,
} from "../../src/sqlortam/bicimle.ts";
import { ORTAM_VT } from "../../src/sqlortam/vt/index.ts";

test("biçimlendirme yalnız boşluğu ve anahtar sözcüğün harfini değiştirir", () => {
  assert.equal(
    sqlBicimle(
      "select u.Ad, count(*) as Adet from Urun u left join Satis s on s.UrunId=u.Id where u.Fiyat between 5 and 10 and u.Ad<>'select from' group by u.Ad having count(*)>1 order by Adet desc limit 3;",
    ),
    `SELECT u.Ad, COUNT(*) AS Adet
FROM Urun u
LEFT JOIN Satis s ON s.UrunId=u.Id
WHERE u.Fiyat BETWEEN 5 AND 10
  AND u.Ad<>'select from'
GROUP BY u.Ad
HAVING COUNT(*)>1
ORDER BY Adet DESC
LIMIT 3;
`,
  );
  assert.equal(
    sqlBicimle("select Ad from Urun where Id in (select UrunId from Satis)"),
    `SELECT Ad
FROM Urun
WHERE Id IN (
  SELECT UrunId
  FROM Satis
)
`,
  );
  assert.equal(sqlBicimle("-- not\nselect 1"), "-- not\nSELECT 1\n");
});

test("bütün görev çözümleri biçimlendirilince aynı sonucu verir ve ikinci kez değişmez", () => {
  let n = 0;
  for (const vt of ORTAM_VT)
    for (const g of vt.gorevler) {
      const y = sqlBicimle(g.cevap);
      assert.ok(ayniMi(g.cevap, y), g.id);
      assert.equal(sqlBicimle(y), y, `${g.id} ikinci biçimlendirme`);
      if (g.kontrol) continue;
      const kos = (s) => {
        const d = new DatabaseSync(":memory:");
        d.exec(vt.kurulum);
        return JSON.stringify(d.prepare(s).all());
      };
      assert.equal(kos(y), kos(g.cevap), g.id);
      n++;
    }
  assert.ok(n > 40, String(n));
});

test("UPDATE ve DELETE: koşulsuz olan bulunur, önizleme tam etkilenecek satırları okur", () => {
  assert.deepEqual(
    degisiklikler(
      "DELETE FROM Urun; UPDATE Urun SET Ad='where' ;\nSELECT 1;",
    ).map((x) => [x.tur, x.kosulsuz, x.satir]),
    [
      ["DELETE", true, 1],
      ["UPDATE", true, 1],
    ],
  );
  assert.equal(
    degisiklikler("UPDATE Urun SET Fiyat=(SELECT 1 WHERE 1) ")[0].kosulsuz,
    true,
  );
  for (const vt of ORTAM_VT)
    for (const g of vt.gorevler.filter((x) => x.kontrol))
      for (const x of degisiklikler(g.cevap)) {
        const d = new DatabaseSync(":memory:");
        d.exec(vt.kurulum);
        const once = d.prepare(x.onizleme).all().length;
        const k = komutlar(g.cevap).filter((y) =>
          /^(UPDATE|DELETE)/i.test(y.sql),
        );
        if (k.length !== 1) continue;
        assert.equal(d.prepare(k[0].sql).run().changes, once, g.id);
      }
});

test("sorgu, anlamının oluştuğu sırayla açıklanır", () => {
  assert.deepEqual(
    sorguAdimlari(
      "SELECT Ad FROM Urun WHERE Id IN (SELECT UrunId FROM Satis ORDER BY 1) ORDER BY Ad LIMIT 2;",
    ).map((x) => x.ad),
    ["FROM", "WHERE", "SELECT", "ORDER BY", "LIMIT"],
  );
  assert.deepEqual(sorguAdimlari("DELETE FROM Urun"), []);
});
