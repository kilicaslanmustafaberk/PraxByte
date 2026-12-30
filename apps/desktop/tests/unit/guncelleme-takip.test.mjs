/** Güncelleme tercihi, geçmişi ve yarım kalan kurulum (0137 prototipi). Ağ ve disk kullanılmaz. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { bilgiCoz, denetle } from "../../src/guncelleme/akis.ts";
import {
  acilista,
  denetimZamani,
  GUN,
  gosterilir,
  kurulumBasliyor,
  olayEkle,
  takipCoz,
  varsayilan,
} from "../../src/guncelleme/takip.ts";

const yayin = (surum, dosya = `PraxByte_${surum}_x64-setup.exe`) =>
  JSON.stringify({
    version: surum,
    notes: "",
    pub_date: "2027-01-10T10:00:00Z",
    platforms: {
      "windows-x86_64": {
        url: `https://github.com/kilicaslanmustafaberk/PraxByte/releases/download/v${surum}/${dosya}`,
        signature: "x",
      },
    },
  });
const s = new AbortController().signal;
const bul = (surum, yuklu, kanal) =>
  denetle({ bilgiAl: async () => yayin(surum) }, yuklu, s, kanal);

test("kararlı kanal deneme sürümünü önermez, beta kanalı ikisini de önerir", async () => {
  assert.equal((await bul("1.1.0-beta.1", "1.0.0")).ad, "guncel");
  assert.equal((await bul("1.1.0-beta.1", "1.0.0", "beta")).ad, "yeni");
  assert.equal((await bul("1.1.0", "1.1.0-beta.1", "kararli")).ad, "yeni");
  assert.equal((await bul("1.1.0", "1.0.0", "beta")).ad, "yeni");
});

test("derleyici paketi ve başka sürümün dosyası uygulama güncellemesi sanılmaz", () => {
  assert.ok(bilgiCoz(yayin("1.1.0")));
  for (const d of [
    "praxbyte-cpp-paketi-1.1.0.zip",
    "PraxByte-Derleyici_1.1.0_x64-setup.exe",
    "PraxByte_1.0.0_x64-setup.exe",
    "alt/PraxByte_1.1.0_x64-setup.exe",
  ])
    assert.equal(bilgiCoz(yayin("1.1.0", d)), null, d);
});

test("varsayılan ağa çıkmaz; otomatik denetim günde en çok birdir", () => {
  const t = varsayilan();
  assert.equal(denetimZamani(t, 10 * GUN), false);
  const o = { ...t, kip: "otomatik", sonDenetim: 5 * GUN };
  assert.equal(denetimZamani(o, 5 * GUN + 1000), false);
  assert.equal(denetimZamani(o, 6 * GUN), true);
  assert.equal(denetimZamani(o, GUN), true, "saat geri alınınca kilitlenmez");
});

test("otomatik denetim çevrimdışıyken sessizdir, elle denetim nedeni söyler", () => {
  for (const neden of ["cevrimdisi", "bilgi-bozuk"]) {
    assert.equal(gosterilir({ ad: "hata", neden }, false), false);
    assert.equal(gosterilir({ ad: "hata", neden }, true), true);
  }
  assert.equal(gosterilir({ ad: "guncel" }, false), false);
  assert.equal(gosterilir({ ad: "yeni", bilgi: {} }, false), true);
});

test("bozuk kayıt varsayılana döner, tek bozuk alan ötekileri silmez", () => {
  for (const m of [null, "", "{", "null", "3", "[]", '"x"'])
    assert.deepEqual(takipCoz(m), varsayilan(), String(m));
  const iyi = { surum: "1.0.0", zaman: 5, sonuc: "kuruldu" };
  const t = takipCoz(
    JSON.stringify({
      kip: "otomatik",
      kanal: "gizli",
      sonDenetim: -1,
      bekleyen: { surum: "son", onceki: "1.0.0", zaman: 1 },
      gecmis: [null, iyi, { ...iyi, sonuc: "?" }, { ...iyi, surum: "x" }],
    }),
  );
  assert.deepEqual(t, { ...varsayilan(), kip: "otomatik", gecmis: [iyi] });
  assert.deepEqual(takipCoz(JSON.stringify(t)), t);
});

test("yarıda kalan kurulum açılışta anlaşılır ve kendiliğinden yinelenmez", () => {
  const b = kurulumBasliyor(varsayilan(), "1.1.0", "1.0.0", 1);
  const kaldi = acilista(takipCoz(JSON.stringify(b)), "1.0.0", 2);
  assert.equal(kaldi.sonuc, "kurulamadi");
  assert.equal(kaldi.takip.bekleyen, null);
  assert.equal(acilista(kaldi.takip, "1.0.0", 3).sonuc, null);
  assert.equal(acilista(b, "1.1.0", 2).sonuc, "kuruldu");
  assert.equal(acilista(b, "1.2.0", 2).sonuc, "kuruldu");
  assert.equal(acilista(b, "okunamadı", 2).sonuc, "kurulamadi");
});

test("geçmiş yeniden eskiye sıralı ve sınırlıdır", () => {
  let t = varsayilan();
  for (let i = 0; i < 25; i++)
    t = olayEkle(t, { surum: `1.0.${i}`, zaman: i, sonuc: "kuruldu" });
  assert.equal(t.gecmis.length, 20);
  assert.equal(t.gecmis[0].surum, "1.0.24");
});
