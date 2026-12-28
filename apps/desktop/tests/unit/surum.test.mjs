// Sürüm bilgisi tek kaynaktan gelir (0.8.8D).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { surumYazisi } from "../../src/app/surum.ts";

const oku = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const { version } = JSON.parse(oku("package.json"));

test("paket, Tauri ve Rust sürümleri aynıdır", () => {
  const kilit = JSON.parse(oku("package-lock.json"));
  assert.equal(kilit.version, version);
  assert.equal(kilit.packages[""].version, version);
  assert.equal(
    JSON.parse(oku("src-tauri/tauri.conf.json")).version,
    "../package.json",
  );
  const surum = (metin, desen) => metin.match(desen)?.[1];
  assert.equal(
    surum(oku("src-tauri/Cargo.toml"), /^version = "(.+)"/m),
    version,
  );
  assert.equal(
    surum(
      oku("src-tauri/Cargo.lock"),
      /name = "praxbyte"\r?\nversion = "(.+)"/,
    ),
    version,
  );
});

test("aday derleme kararlı sürüm gibi gösterilmez", () => {
  assert.equal(surumYazisi("0.8.15-aday"), "v0.8.15 · aday (deneme) sürümü");
  assert.equal(surumYazisi("0.9.9-aday.7"), "v0.9.9 · aday 7 (deneme) sürümü");
  assert.equal(surumYazisi("1.0.0"), "v1.0.0");
});
