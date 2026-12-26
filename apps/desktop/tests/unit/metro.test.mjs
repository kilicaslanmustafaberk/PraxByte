// Metro biçimindeki öğrenme haritası (0.9.7): her modül haritadadır, durumlar yalnız kayıttan çıkar.
import assert from "node:assert/strict";
import { test } from "node:test";
import { EGITIMLER } from "../../src/lessons/egitimler.ts";
import {
  benzerler,
  DURAKLAR,
  durakSayisi,
  haritaDurumu,
  hat,
  hatKomsulari,
  komsuDurak,
  suzgeceUyar,
  yer,
} from "../../src/lessons/metro.ts";

const BOS = { progress: [], history: [], activity: [] };

test("her eğitimin her modülü tam bir durakta yer alır; duraklar üst üste gelmez", () => {
  for (const e of EGITIMLER)
    for (const m of e.moduller)
      assert.equal(
        DURAKLAR.filter((d) =>
          d.icerik.some((i) => i.egitim === e && i.moduller.includes(m)),
        ).length,
        1,
        `${e.id} ${m.kod}`,
      );
  const yerler = DURAKLAR.map((d) => `${yer(d).x},${yer(d).y}`);
  assert.equal(new Set(yerler).size, yerler.length);
  assert.equal(new Set(DURAKLAR.map((d) => d.id)).size, DURAKLAR.length);
});

test("kayıt yoksa hiçbir durak başlamış görünmez", () => {
  const h = haritaDurumu(BOS, null);
  assert.deepEqual([...new Set(h.durak.values())], ["yok"]);
  assert.equal(h.burada, null);
});

test("durak ancak bütün dersleri bitince tamamdır; yanlış soru tekrar ister", () => {
  const e = EGITIMLER.find((x) => x.id === "cpp");
  const ilk = hat("cpp").find((d) => !d.aktarma);
  const dersler = ilk.icerik.flatMap((i) =>
    i.moduller.flatMap((m) => m.dersler),
  );
  const bitti = (l) => ({ lessonId: l.id, completed: true, review: false });
  const durum = (k) => haritaDurumu({ ...BOS, ...k }, null).durak.get(ilk.id);
  assert.equal(durum({ progress: dersler.map(bitti) }), "tamam");
  if (dersler.length > 1)
    assert.equal(durum({ progress: [bitti(dersler[0])] }), "basladi");
  assert.equal(
    durum({
      progress: dersler.map(bitti),
      history: [{ lessonId: dersler[0].id, lastOk: false }],
    }),
    "tekrar",
  );
  const h = haritaDurumu({ ...BOS, progress: [bitti(e.dersler[0])] }, e);
  assert.ok(h.burada && h.onerilen);
});

test("klavyeyle bütün hat gezilir ve benzer konular karşılıklıdır", () => {
  for (const e of EGITIMLER) {
    const h = hat(e.id);
    assert.ok(h.length >= 4, e.id);
    let d = h[0];
    for (let i = 1; i < h.length; i++) {
      d = komsuDurak(d, "ArrowRight", e.id);
      assert.equal(d, h[i]);
    }
    assert.equal(komsuDurak(d, "ArrowRight", e.id), null);
    assert.equal(komsuDurak(d, "Home", e.id), h[0]);
  }
  for (const d of DURAKLAR)
    for (const b of benzerler(d))
      assert.ok(benzerler(b.durak).some((x) => x.durak === d));
});

test("durak sayıları kalan süreyi yalnız bitmemiş derslerden toplar; süzgeç buna uyar", () => {
  const [ilk, ikinci] = hat("cpp").filter((d) => !d.aktarma);
  const dersler = ilk.icerik.flatMap((i) =>
    i.moduller.flatMap((m) => m.dersler),
  );
  const sure = Object.fromEntries(dersler.map((l) => [l.id, 10]));
  const h = haritaDurumu(
    {
      ...BOS,
      progress: dersler.map((l) => ({ lessonId: l.id, completed: true })),
    },
    null,
  );
  assert.deepEqual(durakSayisi(ilk, haritaDurumu(BOS, null), sure), {
    ders: dersler.length,
    biten: 0,
    dakika: 10 * dersler.length,
  });
  const n = durakSayisi(ilk, h, sure);
  assert.equal(n.dakika, 0);
  assert.deepEqual(
    ["hepsi", "eksik", "tamam", "tekrar"].map((s) =>
      suzgeceUyar(s, h.durak.get(ilk.id), n),
    ),
    [true, false, true, false],
  );
  assert.ok(suzgeceUyar("eksik", "yok", durakSayisi(ikinci, h, sure)));
});

test("önceki ve sonraki durak karşılıklıdır; hattın iki ucunda durur", () => {
  for (const e of EGITIMLER) {
    const l = hat(e.id);
    assert.equal(hatKomsulari(l[0], e.id).once, undefined);
    assert.equal(hatKomsulari(l.at(-1), e.id).sonra, undefined);
    for (const d of l.slice(1))
      assert.equal(hatKomsulari(hatKomsulari(d, e.id).once, e.id).sonra, d);
  }
  assert.deepEqual(hatKomsulari(hat("cpp")[0], "yok"), {});
});
