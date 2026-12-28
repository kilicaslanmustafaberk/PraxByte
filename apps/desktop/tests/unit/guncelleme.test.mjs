/** Güncelleme prototipi (0131): sahte yayın ve yalnız bellekte duran geçici test anahtarı. Ağ kullanılmaz. */
import assert from "node:assert/strict";
import { generateKeyPairSync, sign, verify } from "node:crypto";
import { test } from "node:test";
import {
  bilgiCoz,
  denetle,
  GUNCELLEME_ACIK,
  indir,
  kapanistaKur,
  kur,
  surumKarsilastir,
} from "../../src/guncelleme/akis.ts";

const anahtar = generateKeyPairSync("ed25519");
const yabanci = generateKeyPairSync("ed25519");
const paket = new Uint8Array(5000).map((_, i) => i * 7);
const imzala = (v, k = anahtar) =>
  sign(null, v, k.privateKey).toString("base64");
const adres =
  "https://github.com/kilicaslanmustafaberk/PraxByte/releases/download/v1.1.0/PraxByte_1.1.0_x64-setup.exe";
const yayin = (ek = {}, platform = {}) =>
  JSON.stringify({
    version: "1.1.0",
    notes: "Düzeltmeler",
    pub_date: "2027-01-10T10:00:00Z",
    platforms: {
      "windows-x86_64": { url: adres, signature: imzala(paket), ...platform },
    },
    ...ek,
  });
function sahte(ek = {}) {
  const kayit = [];
  const b = {
    kayit,
    bilgiAl: async () => yayin(),
    bosAlan: async () => 1e9,
    indir: async () => ({
      toplam: paket.length,
      parcalar: (async function* () {
        for (let i = 0; i < paket.length; i += 1000)
          yield paket.slice(i, i + 1000);
      })(),
    }),
    imzaDogru: async (v, i) =>
      verify(null, v, anahtar.publicKey, Buffer.from(i, "base64")),
    kayitlariBitir: async () => (kayit.push("kayit"), true),
    yedekAl: async () => (kayit.push("yedek"), true),
    kur: async () => void kayit.push("kur"),
    ...ek,
  };
  return b;
}
const s = () => new AbortController().signal;
const bilgi = bilgiCoz(yayin());

test("güncelleme, yayın hazır olmadan kapalıdır", () =>
  assert.equal(GUNCELLEME_ACIK, false));

test("sürümler doğru sıralanır; aday sürüm asıl sürümden eskidir", () => {
  const sira = [
    "0.9.6",
    "0.9.9-aday",
    "0.9.9-aday.2",
    "0.9.9-aday.10",
    "0.9.9",
    "0.10.0",
    "1.0.0-1",
    "1.0.0-a",
    "1.0.0",
    "1.10.0",
  ];
  for (let i = 0; i < sira.length; i++)
    for (let j = 0; j < sira.length; j++)
      assert.equal(
        Math.sign(surumKarsilastir(sira[i], sira[j])),
        Math.sign(i - j),
        `${sira[i]} ${sira[j]}`,
      );
  for (const k of ["1.0", "v1.0.0", "01.0.0", "", "1.0.0-"])
    assert.equal(surumKarsilastir(k, "1.0.0"), null, k);
});

test("yeni, güncel ve eski yayın ayrılır; eskiye düşürme önerilmez", async () => {
  assert.equal((await denetle(sahte(), "0.9.9-aday", s())).ad, "yeni");
  assert.equal((await denetle(sahte(), "1.1.0", s())).ad, "guncel");
  assert.equal((await denetle(sahte(), "1.2.0", s())).ad, "guncel");
  assert.equal((await denetle(sahte(), "bozuk", s())).neden, "surum-okunamadi");
});

test("bozuk bilgi ve yabancı adres kabul edilmez", () => {
  const u = (url) => yayin({}, { url });
  for (const m of [
    "",
    "null",
    "[]",
    "{",
    "x".repeat(100_001),
    yayin({ version: "son" }),
    yayin({ pub_date: "dün" }),
    yayin({ platforms: {} }),
    yayin({}, { signature: " " }),
    u(adres.replace("https", "http")),
    u(adres.replace("github.com", "github.com.ornek.invalid")),
    u(adres.replace("https://", "https://a@")),
    u(adres.replace("download/", "download/../../../../baska/depo/")),
    u(adres.replace("-setup.exe", ".zip")),
    u("bozuk"),
  ])
    assert.equal(bilgiCoz(m), null, m.slice(0, 200));
});

test("internet yokken ve vazgeçince sürüm değişmez", async () => {
  const yok = sahte({
    bilgiAl: async () => {
      throw Error("ağ yok");
    },
  });
  assert.equal((await denetle(yok, "1.0.0", s())).neden, "cevrimdisi");
  const c = new AbortController();
  const b = sahte();
  const r = await indir(b, bilgi, c.signal, (d) => {
    if (d.alinan >= 2000) c.abort();
  });
  assert.deepEqual([r.durum.ad, r.veri], ["iptal", null]);
  assert.deepEqual(b.kayit, []);
});

test("kesilen, eksik, fazla ve sığmayan indirme kurulmaz", async () => {
  const akis = (dizi, toplam = paket.length, son) =>
    sahte({
      indir: async () => ({
        toplam,
        parcalar: (async function* () {
          yield* dizi;
          if (son) throw Error("bağlantı koptu");
        })(),
      }),
    });
  for (const b of [
    akis([paket.slice(0, 900)], paket.length, true),
    akis([paket.slice(0, 900)]),
    akis([paket, paket.slice(0, 1)]),
    akis([], 0),
    akis([], Number.NaN),
  ]) {
    const r = await indir(b, bilgi, s());
    assert.deepEqual([r.durum.neden, r.veri], ["yarida-kaldi", null]);
  }
  const r = await indir(sahte({ bosAlan: async () => 100 }), bilgi, s());
  assert.equal(r.durum.neden, "yer-yok");
});

test("imza yanlışsa, başka anahtarlaysa ya da doğrulama çökerse veri verilmez", async () => {
  const degisen = paket.slice();
  degisen[10] ^= 1;
  for (const [b, i] of [
    [sahte(), { ...bilgi, imza: imzala(paket, yabanci) }],
    [sahte(), { ...bilgi, imza: imzala(degisen) }],
    [
      sahte({
        imzaDogru: async () => {
          throw Error("okunamadı");
        },
      }),
      bilgi,
    ],
  ]) {
    const r = await indir(b, i, s());
    assert.deepEqual([r.durum.neden, r.veri], ["imza-gecersiz", null]);
  }
});

test("kurmadan önce kayıtlar biter ve yedek alınır; biri olmazsa kurulmaz", async () => {
  const b = sahte();
  const { durum, veri } = await indir(b, bilgi, s());
  assert.equal(durum.ad, "hazir");
  assert.deepEqual(b.kayit, [], "indirme kendiliğinden kurdu");
  assert.equal((await kur(b, bilgi, veri)).ad, "kuruluyor");
  assert.deepEqual(b.kayit, ["kayit", "yedek", "kur"]);
  for (const ek of [
    { kayitlariBitir: async () => false },
    { yedekAl: async () => false },
    {
      kayitlariBitir: async () => {
        throw Error("disk");
      },
    },
  ]) {
    const k = sahte(ek);
    assert.equal((await kur(k, bilgi, veri)).neden, "kayit-bekliyor");
    assert.ok(!k.kayit.includes("kur"));
  }
  const degisen = veri.slice();
  degisen[0] ^= 1;
  const d = sahte();
  assert.equal((await kur(d, bilgi, degisen)).neden, "imza-gecersiz");
  assert.ok(!d.kayit.includes("kur"));
  const bozulan = sahte({
    kur: async () => {
      throw Error("başlatılamadı");
    },
  });
  assert.equal((await kur(bozulan, bilgi, veri)).neden, "kurulamadi");
});

test("kapanırken kurma: yalnız planlanan güncelleme bir kez kurulur; vazgeçilen ve bozulan kurulmaz", async () => {
  const b = sahte();
  const { veri } = await indir(b, bilgi, s());
  const k = kapanistaKur(b);
  assert.equal(await k.kapanirken(), null);
  k.planla(bilgi, veri);
  k.vazgec();
  assert.equal(await k.kapanirken(), null);
  assert.deepEqual(b.kayit, []);
  k.planla(bilgi, veri);
  assert.equal(k.bekleyen().surum, bilgi.surum);
  assert.equal((await k.kapanirken()).ad, "kuruluyor");
  assert.equal(await k.kapanirken(), null);
  assert.deepEqual(b.kayit, ["kayit", "yedek", "kur"]);
  const c = sahte({ yedekAl: async () => false });
  const l = kapanistaKur(c);
  l.planla(bilgi, veri);
  assert.equal((await l.kapanirken()).neden, "kayit-bekliyor");
  assert.ok(!c.kayit.includes("kur"));
});
