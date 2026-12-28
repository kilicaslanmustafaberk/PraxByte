import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const kok = fileURLToPath(new URL("../../src/", import.meta.url));
const dosyalar = readdirSync(kok, { recursive: true })
  .filter((d) => [".css", ".ts", ".tsx"].includes(extname(d)))
  .map((d) => [d, readFileSync(join(kok, d), "utf8")]);
const css = dosyalar.filter(([d]) => d.endsWith(".css"));

// Tanımsız değişken hata vermez: renk ya da yazı tipi sessizce devralınır (0136, `--mono`).
test("stillerde kullanılan her değişken tanımlıdır", () => {
  const tanimli = new Set();
  // Bazı değişkenleri bileşen satır içi stille verir: style={{ "--x": … }}.
  for (const [d, m] of dosyalar)
    for (const x of m.matchAll(
      d.endsWith(".css") ? /(--[\w-]+)\s*:/g : /["'](--[\w-]+)["']/g,
    ))
      tanimli.add(x[1]);
  const eksik = css.flatMap(([d, m]) =>
    [...m.matchAll(/var\((--[\w-]+)/g)]
      .filter((x) => !tanimli.has(x[1]))
      .map((x) => `${d}:${m.slice(0, x.index).split("\n").length} ${x[1]}`),
  );
  assert.deepEqual(eksik, []);
});

test("sabit genişlikli yazı tek yerden seçilir", () => {
  const ayri = css.flatMap(([d, m]) =>
    [
      ...m.matchAll(/font-family:[^;]*(?:Consolas|Cascadia|monospace)[^;]*;/g),
    ].map((x) => `${d} ${x[0]}`),
  );
  assert.deepEqual(ayri, []);
});
