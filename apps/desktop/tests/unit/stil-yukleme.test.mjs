/** Ekranlar ayrı ayrı yüklenir (lazy). Bir ekranın kullandığı sınıf yalnız başka bir ekranın stil dosyasında tanımlıysa,
 *  o ekran hiç açılmadığında öğe biçimsiz kalır. Bu denetim sınıfı ve eksik dosyayı söyler. */
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";

const KOK = join(import.meta.dirname, "../../src");
const oku = new Map();
const metin = (f) => {
  if (!oku.has(f)) oku.set(f, readFileSync(f, "utf8"));
  return oku.get(f);
};
const coz = (f, yol) =>
  [yol, `${yol}.ts`, `${yol}.tsx`, `${yol}/index.ts`, `${yol}/index.tsx`]
    .map((x) => join(dirname(f), x))
    .find((x) => existsSync(x) && statSync(x).isFile());
/** Bir dosyanın durağan içe aktarmalarla ulaştığı bütün dosyalar. */
const kapanis = (kok) => {
  const gorulen = new Set();
  const yigin = [kok];
  while (yigin.length) {
    const f = yigin.pop();
    if (gorulen.has(f)) continue;
    gorulen.add(f);
    if (!/\.tsx?$/.test(f)) continue;
    for (const m of metin(f).matchAll(
      /^(?:import|export)\s(?!type\b)(?:[^;"']*?from\s*)?["'](\.[^"']+)["']/gm,
    )) {
      const h = coz(f, m[1]);
      if (h) yigin.push(h);
    }
  }
  return gorulen;
};
const lazyler = (dosyalar) =>
  [...dosyalar]
    .filter((f) => /\.tsx?$/.test(f))
    .flatMap((f) =>
      [...metin(f).matchAll(/import\(\s*["'](\.[^"']+)["']\s*\)/g)]
        .map((m) => coz(f, m[1]))
        .filter((h) => h?.endsWith(".tsx")),
    );
const siniflar = (css) =>
  new Set(
    [
      ...metin(css)
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .matchAll(/\.([a-z][\w-]*)/g),
    ].map((m) => m[1]),
  );

/** Üst öğeye bağlı olmayan, tek başına yazılmış sınıf tanımları (".pb-x", ".pb-x:hover" …). */
const bagimsiz = (css) =>
  new Set(
    [
      ...metin(css)
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .matchAll(
          /(?:^|[,{}])\s*\.([a-z][\w-]*)(?:::?[\w-]+|\[[^\]]*\])*\s*(?=[,{])/g,
        ),
    ].map((m) => m[1]),
  );

test("her ekran, kullandığı sınıfın stil dosyasını kendisi ya da ana paket üzerinden yükler", () => {
  const ana = kapanis(join(KOK, "main.tsx"));
  const kokler = new Set();
  const yigin = lazyler(ana);
  while (yigin.length) {
    const k = yigin.pop();
    if (kokler.has(k)) continue;
    kokler.add(k);
    yigin.push(...lazyler(kapanis(k)));
  }
  assert.ok(kokler.size >= 5, [...kokler].join("\n"));
  const paketler = [...kokler].map((k) => [k, kapanis(k)]);
  const css = new Set(
    [ana, ...paketler.map((p) => p[1])].flatMap((p) =>
      [...p].filter((f) => f.endsWith(".css")),
    ),
  );
  const tanim = new Map([...css].map((c) => [c, siniflar(c)]));
  const tek = new Map([...css].map((c) => [c, bagimsiz(c)]));
  const eksik = new Set();
  for (const [kok, paket] of paketler) {
    const var_ = new Set(
      [...ana, ...paket]
        .filter((f) => f.endsWith(".css"))
        .flatMap((c) => [...tanim.get(c)]),
    );
    for (const f of paket) {
      if (!f.endsWith(".tsx") || ana.has(f)) continue;
      for (const m of metin(f).matchAll(/className=(?:"([^"]*)"|\{([^}]*)\})/g))
        for (const s of (m[1] ?? m[2]).match(/\b(?:pb|lab|cpp)-[\w-]+/g) ??
          []) {
          if (var_.has(s)) continue;
          const yer = [...css].find((c) => tek.get(c).has(s));
          if (yer)
            eksik.add(
              `${relative(KOK, f)}: .${s} yalnız ${relative(KOK, yer)} içinde (${relative(KOK, kok)})`,
            );
        }
    }
  }
  assert.deepEqual([...eksik].sort(), []);
});
