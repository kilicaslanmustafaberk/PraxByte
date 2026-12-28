import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

const m = new Map();
let dolu = false;
globalThis.localStorage = {
  get length() {
    return m.size;
  },
  key: (i) => [...m.keys()][i] ?? null,
  getItem: (k) => m.get(k) ?? null,
  setItem(k, v) {
    if (dolu && k.includes("-kayit-")) throw new Error("dolu");
    m.set(k, v);
  },
  removeItem: (k) => void m.delete(k),
};
globalThis.document = { addEventListener() {} };
let yazilan = {};
let profilHatasi = false;
globalThis.window = Object.assign(globalThis, {
  addEventListener() {},
  __TAURI_INTERNALS__: {
    invoke: async (k, a) => {
      if (k === "records_load")
        return Object.entries(yazilan).map(([name, body]) => ({ name, body }));
      if (profilHatasi) throw new Error("profil");
      for (const r of a.records)
        if (r.body === null) delete yazilan[r.name];
        else yazilan[r.name] = r.body;
    },
  },
});
const Y = await import("../../src/profile/sonYazim.ts");
const O = await import("../../src/profile/ogrenciKaydi.ts");
const oturum = { profileId: "p1", epoch: 1 };
const K = "py-kayit-p1/a";
const govde = (kod) => JSON.stringify({ ad: "deneme", kod });

beforeEach(async () => {
  m.clear();
  yazilan = {};
  dolu = profilHatasi = false;
  await O.kayitlariEsitle(oturum);
  O.kayitDeposu.setItem(K, govde("eski"));
  assert.deepEqual(await O.kaydiTamamla(), []);
});

test("yerel depo doluysa kayıt profil dosyasına geçer; onaydan önce başarılı sayılmaz", async () => {
  dolu = true;
  assert.throws(() => O.kayitDeposu.setItem(K, govde("yeni")));
  assert.equal(O.kayitDeposu.getItem(K), govde("yeni"));
  assert.equal(O.kaydedilemeyenler()[0].metin, "yeni");
  assert.deepEqual(await O.kaydiTamamla(), []);
  assert.equal(yazilan["py-kayit/a"], govde("yeni"));
  O.kayitDeposu.setItem(K, govde("yeni"));
  // Uygulama yeniden açılınca yereldeki eski metin yenisini ezmez.
  await O.kayitlariEsitle(oturum);
  assert.equal(O.kayitDeposu.getItem(K), govde("yeni"));
  assert.equal(yazilan["py-kayit/a"], govde("yeni"));
  dolu = false;
  await O.kayitlariEsitle(oturum);
  assert.equal(m.get(K), govde("yeni"));
});

test("iki yer de yazamazsa metin adıyla durur, düzelince son sürüm yazılır", async () => {
  dolu = profilHatasi = true;
  for (const s of ["ara", "son ğüş\r\n"])
    assert.throws(() => O.kayitDeposu.setItem(K, govde(s)));
  assert.deepEqual(await O.kaydiTamamla(), [
    { kimlik: K, ad: "deneme", metin: "son ğüş\r\n" },
  ]);
  assert.equal(yazilan["py-kayit/a"], govde("eski"));
  dolu = profilHatasi = false;
  assert.deepEqual(await O.kaydiTamamla(), []);
  assert.equal(yazilan["py-kayit/a"], govde("son ğüş\r\n"));
  assert.equal(m.get(K), govde("son ğüş\r\n"));
});

test("silinen kayıt bekleyen eski metinle geri gelmez", async () => {
  dolu = profilHatasi = true;
  assert.throws(() => O.kayitDeposu.setItem(K, govde("yeni")));
  O.kayitDeposu.removeItem(K);
  dolu = profilHatasi = false;
  assert.deepEqual(await O.kaydiTamamla(), []);
  assert.equal(O.kayitDeposu.getItem(K), null);
  assert.equal(yazilan["py-kayit/a"], undefined);
});

test("kapanan ekranın yazılamayan metni kurtarma listesinde kalır, yeniden yazılmaz", () => {
  let deneme = 0;
  const birak = Y.yaziciEkle(
    () => {
      deneme++;
      return false;
    },
    () => [{ kimlik: "x", ad: "dosya", metin: "metin" }],
  );
  birak();
  assert.equal(Y.bekleyenleriYaz(), true);
  assert.equal(deneme, 1);
  assert.deepEqual(
    Y.yazilamayanlar().map((k) => k.metin),
    ["metin"],
  );
  Y.kayitTamam("x");
  assert.deepEqual(Y.yazilamayanlar(), []);
});

test("veritabanına yazan ekranın sonucu beklenir; hata başarı sayılmaz", async () => {
  const birak = Y.yaziciEkle(async () => {
    throw new Error("yazılamadı");
  });
  assert.equal(await Y.bekleyenleriYazBekle(), false);
  birak();
});

test("birden çok metin adlarıyla tek kurtarma dosyasında durur", () => {
  const k = (ad, metin) => ({ kimlik: ad, ad, metin });
  assert.equal(Y.kurtarmaMetni([k("a", "bir\r\n")]), "bir\r\n");
  assert.match(
    Y.kurtarmaMetni([k("a", "bir"), k("b", "iki")]),
    /===== a =====\nbir\n\n===== b =====\niki/,
  );
});

test("kapanan ekranda süren yazım kaybolmaz, eski hata yeni metni ezmez", async () => {
  let bitir;
  const soz = new Promise((r) => {
    bitir = r;
  });
  const bekle = (metin) => () => [{ kimlik: "gec", ad: "a", metin }];
  Y.yaziciEkle(() => soz, bekle("eski"))();
  const ilk = Y.yazilamayanlar().find((k) => k.kimlik === "gec");
  Y.yaziciEkle(() => false, bekle("yeni"))();
  bitir(false);
  await soz;
  await Promise.resolve();
  const son = Y.yazilamayanlar().find((k) => k.kimlik === "gec");
  Y.kayitTamam("gec");
  assert.equal(son?.metin, "yeni");
  assert.equal(ilk?.metin, "eski");
});

test("yedekten önce veritabanı yazımının sonucu beklenir (0129-C)", async () => {
  let bitti = false;
  const kaldir = Y.yaziciEkle(
    () =>
      new Promise((r) =>
        setTimeout(() => {
          bitti = true;
          r(true);
        }, 30),
      ),
  );
  await O.yedekOncesi();
  assert.equal(bitti, true);
  kaldir();
});

test("profile yazılamayan son kayıt yedeği durdurur, sonraki denemede yazılır (0129-C)", async () => {
  profilHatasi = true;
  O.kayitDeposu.setItem(K, govde("son"));
  await assert.rejects(O.yedekOncesi());
  assert.equal(yazilan["py-kayit/a"], govde("eski"));
  profilHatasi = false;
  await O.yedekOncesi();
  assert.equal(yazilan["py-kayit/a"], govde("son"));
});

test("başka oturuma geçilince eski oturumun başarısız kaydı kuyruğa dönmez (0129-C)", async () => {
  profilHatasi = true;
  O.kayitDeposu.setItem(K, govde("son"));
  const y = O.kayitlariYaz();
  await O.kayitlariEsitle(null);
  await y;
  profilHatasi = false;
  await O.yedekOncesi();
  assert.equal(yazilan["py-kayit/a"], govde("eski"));
});
