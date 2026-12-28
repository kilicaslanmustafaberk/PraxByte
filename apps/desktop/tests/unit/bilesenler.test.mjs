import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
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
  for (const id of ["wasi", "llvm", "mysql", "sqlserver", "yapayzeka"])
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
    bul({ cpp: cpp({ hata: h("paketBozuk") }) }, "llvm").durum,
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
