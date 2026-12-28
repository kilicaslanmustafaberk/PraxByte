import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { arizaMetni } from "../../src/bilesen/arizalar.ts";
import { bilesenler } from "../../src/bilesen/liste.ts";

const bul = (o, id) =>
  bilesenler({ cpp: null, motor: null, yz: null, ...o }).find(
    (b) => b.id === id,
  );
const cpp = (e) => ({
  hazir: true,
  surum: "1",
  llvm: "2",
  dosya: 3,
  bayt: 4,
  hata: null,
  kullaniciKodu: true,
  ogrenciHata: null,
  ...e,
});

test("durumu okunamayan bileşen kurulu ya da eksik gösterilmez", () => {
  for (const id of ["wasi", "mysql", "sqlserver", "yapayzeka"])
    assert.equal(bul({}, id).durum, "bilinmiyor", id);
});

test("eksik paket ile bozuk paket ayrılır", () => {
  const h = (tur) => ({ tur, mesaj: "" });
  assert.equal(bul({ cpp: cpp() }, "wasi").durum, "kurulu");
  assert.equal(
    bul({ cpp: cpp({ ogrenciHata: h("wasiYok") }) }, "wasi").durum,
    "eksik",
  );
  assert.equal(
    bul({ cpp: cpp({ ogrenciHata: h("wasiBozuk") }) }, "wasi").durum,
    "bozuk",
  );
});

test("kurulu olmayan MySQL için sürüm ve disk yazılmaz", () => {
  const m = { mysql: "yok", mysqlSurum: "8", mysqlBoyut: 9, sqlserver: "yok" };
  const b = bul({ motor: m }, "mysql");
  assert.deepEqual([b.durum, b.surum, b.disk], ["eksik", null, null]);
  assert.equal(
    bul({ motor: { ...m, indirme: { durum: "iniyor" } } }, "mysql").durum,
    "iniyor",
  );
});

test("yazılan Python ve JavaScript sürümleri paketle aynıdır", () => {
  const { dependencies: d } = JSON.parse(
    readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
  );
  assert.ok(bul({}, "python").surum.includes(` ${d.pyodide} `));
  assert.ok(
    bul({}, "javascript").surum.endsWith(
      ` ${d["@jitl/quickjs-ng-wasmfile-release-sync"]}`,
    ),
  );
});

const KAYNAK = readFileSync(
  new URL("../../src/bilesen/arizalar.ts", import.meta.url),
  "utf8",
);
const KODLAR = [...KAYNAK.matchAll(/case "(\w+)"/g)].map((m) => m[1]);
const metin = (kod) => {
  const { ne, coz } = arizaMetni(kod);
  return [ne, ...coz].join(" ");
};

test("her kurulum hatası ayrı anlatılır ve çözüm önerir", () => {
  assert.ok(KODLAR.length >= 20);
  const gorulen = new Map();
  for (const k of KODLAR) {
    const { ne, coz } = arizaMetni(k);
    assert.ok(ne && coz.length, k);
    if (k !== "indirme" && k !== "baglantiKesildi") {
      assert.ok(!gorulen.has(ne), `${k} ile ${gorulen.get(ne)} aynı`);
      gorulen.set(ne, k);
    }
  }
});

test("nedeni bilinmeyen hatada disk ya da izin sorunu denmez", () => {
  for (const k of [undefined, "bilinmeyen", "yeniBirKod"])
    assert.doesNotMatch(metin(k), /disk|boş yer|izin|izni|yetki/i);
  // curl "yazılamadı" der ama nedenini söylemez.
  assert.doesNotMatch(metin("diskYazma"), /boş yer|izin|izni|yetki/i);
});

test("hiçbir öneri Windows güvenliğini kapatmayı söylemez", () => {
  for (const k of KODLAR)
    assert.doesNotMatch(
      metin(k).replaceAll(/(korumasını|Korumayı) kapatma\b/g, ""),
      /korumayı kapat|korumasını kapat|virüs.*kapat|UAC|yönetici olarak çalıştır/i,
      k,
    );
});

test("yönetici izni gerektiren hatalar okul bilgisayarını anlatır", () => {
  for (const k of ["onayYok", "yetkiYok", "uacKapali", "politika"])
    assert.match(metin(k), /öğretmeninden veya sistem yöneticisinden/, k);
});
