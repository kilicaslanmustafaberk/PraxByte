// Derslerin görsel anlatım kapsaması (0.9.8). Çalıştırma: node tools/egitim/gorsel-envanteri.mjs [--eksik] [--md]
// Her ders, bir türden kaç görseli olursa olsun o türde bir kez sayılır. Türler:
//   etkileşimli  öğrencinin değerini değiştirip adımladığı hazır anlatım (etkilesim, web görseli)
//   sahne        önceden hazırlanmış adımlar; değer değiştirilmez (demo, sorgu sahnesi, C++ izleme tablosu, süreç görseli)
//   iz           gerçek ortamda bir kez çalıştırılıp kaydedilmiş yürütme (Python ve C bellek görselleri)
//   simülasyon   sonucu uygulamanın hesapladığı devre ya da depo benzetimi
//   önizleme     sayfanın canlı görünümü
//   çalıştırma   dersteki örneğin gerçek ortamda yerinde çalışması (C++ ve Assembly'de laboratuvara taşınır, burada sayılmaz)
// Gerçek adım adım yürütme ders içinde değil laboratuvardadır; ayrı yazılır.
import { BELLEK_GORSELLERI } from "../../apps/desktop/src/bellek/konular.ts";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";
import { ETKILESIMLI } from "../../apps/desktop/src/lessons/etkilesim/dersler.ts";
import { SURECLER } from "../../apps/desktop/src/lessons/surecler.ts";
import { WEB_GORSELLERI } from "../../apps/desktop/src/weblab/gorseller.ts";

const TUR = [
  "etkileşimli",
  "sahne",
  "iz",
  "simülasyon",
  "önizleme",
  "çalıştırma",
];
const bellek = new Set(BELLEK_GORSELLERI.map((g) => g.ders));
const surec = new Set(SURECLER.map((s) => s.ders));
const web = new Set(WEB_GORSELLERI.map((g) => g.ders));
const dersler = await Promise.all(
  CATALOG.map(async (m) => [m, await m.load()]),
);
const t = new Map();
const eksik = [];
for (const [m, d] of dersler) {
  const b = [...d.intro, ...d.details];
  const js = m.course.id === "javascript";
  const var_ = {
    etkileşimli: !!ETKILESIMLI[m.id] || web.has(m.id),
    sahne: !!(
      d.demo ||
      d.sahne ||
      d.betik ||
      d.trace ||
      b.some((s) => s.trace) ||
      surec.has(m.id)
    ),
    iz: bellek.has(m.id),
    simülasyon: b.some((s) => s.devre || s.git),
    önizleme: b.some((s) => s.web),
    çalıştırma: b.some((s) => s.code && (js || s.py || s.c)),
  };
  const x = t.get(m.course.title) ?? {
    ders: 0,
    gorsel: 0,
    ...Object.fromEntries(TUR.map((k) => [k, 0])),
  };
  x.ders++;
  for (const k of TUR) if (var_[k]) x[k]++;
  // Yalnız kod çalıştırmak görsel anlatım sayılmaz.
  if (TUR.slice(0, 5).some((k) => var_[k])) x.gorsel++;
  else eksik.push(m.id);
  t.set(m.course.title, x);
}
const top = {
  ders: 0,
  gorsel: 0,
  ...Object.fromEntries(TUR.map((k) => [k, 0])),
};
for (const x of t.values()) for (const k of Object.keys(top)) top[k] += x[k];
t.set("Toplam", top);
const satir = (h) =>
  process.argv.includes("--md")
    ? `| ${h.join(" | ")} |`
    : h.map((x, i) => String(x).padEnd(i ? 13 : 24)).join("");
console.log(satir(["Eğitim", "Ders", "Görselli", "Oran", ...TUR]));
if (process.argv.includes("--md"))
  console.log(`|${" --- |".repeat(4 + TUR.length)}`);
for (const [ad, x] of t)
  console.log(
    satir([
      ad,
      x.ders,
      x.gorsel,
      `%${Math.round((100 * x.gorsel) / x.ders)}`,
      ...TUR.map((k) => x[k]),
    ]),
  );
console.log(
  `\nKayıtlı anlatım: ${new Set(Object.values(ETKILESIMLI).map((x) => x.konu)).size} etkileşimli konu, ${BELLEK_GORSELLERI.length} bellek izi, ${WEB_GORSELLERI.length} web görseli.`,
);
if (process.argv.includes("--eksik"))
  console.log(`\nGörseli olmayan ${eksik.length} ders:\n${eksik.join("\n")}`);
