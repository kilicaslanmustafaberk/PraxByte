// JavaScript ve web derslerinin sayfalı (DOM) örneklerini gerçek tarayıcıda da çalıştırır (0.9.6). Uygulamanın sayfa modeli
// taklittir; konsol yazıları ve sayfada kalan metin gerçek tarayıcıyla aynı olmalıdır.
// Kullanım: node tools/egitim/js-tarayici.mjs [--goster]
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { taklitAc } from "../acceptance/cpp-taklit.mjs";

const SRC = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../apps/desktop/src",
);
const al = (p) => import(pathToFileURL(join(SRC, p)).href);
const { motorYukle } = await al("jslab/motor/yukle.ts");
const { sonunaKadar } = await al("jslab/motor/motor.ts");
const { ORNEK_SUNUCU } = await al("jslab/sunucu.ts");
const { CATALOG } = await al("lessons/catalog.ts");
const motor = await motorYukle();

const ornekler = new Map();
for (const m of CATALOG) {
  if (!/^(js|javascript|web)$/.test(m.course.id)) continue;
  const gez = (o) => {
    if (!o || typeof o !== "object") return;
    if (
      Array.isArray(o.code) &&
      typeof o.js?.html === "string" &&
      !/^\s*\/\/ dosya:/m.test(o.code.join("\n"))
    )
      ornekler.set(`${o.js.html}\0${o.code.join("\n")}\0${o.js.olaylar}`, {
        ders: m.id,
        html: o.js.html,
        kod: o.code.join("\n"),
        olaylar: o.js.olaylar ?? [],
      });
    if (
      typeof o.html === "string" &&
      (typeof o.kod === "string" || typeof o.js === "string")
    ) {
      const kod = o.kod ?? o.js;
      if (kod.trim() && !/^\s*\/\/ dosya:/m.test(kod))
        ornekler.set(`${o.html}\0${kod}`, {
          ders: m.id,
          html: o.html,
          kod,
          olaylar: o.olaylar ?? [],
        });
    }
    for (const v of Object.values(o)) gez(v);
  };
  gez(await m.load());
}
const bul = (sayfa, secici) => {
  const uyar = (d) =>
    secici
      .split(/(?=[#.])/)
      .every((p) =>
        p[0] === "#"
          ? d.o.id === p.slice(1)
          : p[0] === "."
            ? (d.o.class ?? "").split(" ").includes(p.slice(1))
            : d.e === p,
      );
  const l = [];
  const gez = (d) => {
    if (typeof d === "string") return;
    if (uyar(d)) l.push(d.n);
    d.k.forEach(gez);
  };
  sayfa.forEach(gez);
  return l;
};
const ayir = (x) => {
  const [, tur, hedef, deger = ""] =
    /^(\w+)\s+([^=]+?)(?:=(.*))?$/.exec(x) ?? [];
  const [secici, sira = "1"] = hedef.split(":");
  return { tur, secici, sira: Number(sira) - 1, deger };
};
const metin = (d) =>
  typeof d === "string"
    ? d
    : d.o?.hidden !== undefined
      ? ""
      : /^(script|style)$/.test(d.e)
        ? ""
        : `${(d.k ?? []).map(metin).join("")} `;
const sade = (s) => s.replace(/\s+/g, "");
const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 768 });
let esit = 0;
let atlanan = 0;
const farklar = [];
try {
  const isler = [...ornekler.values()];
  for (const o of isler) {
    // Ağ, rastgelelik ve o anki saat iki koşuda aynı olmaz.
    if (
      /fetch\(|Math\.random|new Date\(\)|Date\.now|performance\.|prompt\(|alert\(|confirm\(|\bimport\b/.test(
        o.kod,
      )
    ) {
      atlanan++;
      continue;
    }
    const b = sonunaKadar(
      motor,
      { kod: o.kod, html: o.html, sunucu: ORNEK_SUNUCU },
      (m) => {
        for (const x of o.olaylar.map(ayir))
          m.olay({
            no: x.secici === "sayfa" ? 0 : bul(m.sayfa(), x.secici)[x.sira],
            tur: x.tur,
            ...(x.tur === "tus"
              ? { tus: x.deger }
              : x.tur === "tikla"
                ? {}
                : { deger: x.deger }),
          });
      },
    );
    const g = await t.d(`(async () => {
			const f = document.createElement("iframe"); f.style.cssText = "position:fixed;left:-9999px;width:800px;height:600px"; document.body.append(f);
			const w = f.contentWindow, d = f.contentDocument, l = [];
			for (const tur of ["log", "info", "warn", "error"]) w.console[tur] = (...a) => l.push(a.every((x) => typeof x !== "object" || x === null) ? a.map(String).join(" ") : null);
			w.onerror = (m) => { l.push("HATA " + m); return true; };
			w.onunhandledrejection = (e) => { l.push("HATA " + e.reason); e.preventDefault(); };
			d.body.innerHTML = ${JSON.stringify(o.html)};
			const depo = new Map(); const sahte = { getItem: (k) => depo.get(String(k)) ?? null, setItem: (k, v) => void depo.set(String(k), String(v)), removeItem: (k) => void depo.delete(String(k)), clear: () => depo.clear(), get length() { return depo.size; }, key: (i) => [...depo.keys()][i] ?? null };
			for (const a of ["localStorage", "sessionStorage"]) Object.defineProperty(w, a, { value: sahte });
			const s = d.createElement("script"); s.type = ${JSON.stringify(/\bawait\b/.test(o.kod) ? "module" : "text/javascript")}; s.textContent = ${JSON.stringify(o.kod)}; d.body.append(s); s.remove();
			for (const x of ${JSON.stringify(o.olaylar.map(ayir))}) {
				const e = x.secici === "sayfa" ? d.body : d.querySelectorAll(x.secici)[x.sira];
				if (x.tur === "tikla") e.click();
				else if (x.tur === "tus") e.dispatchEvent(new w.KeyboardEvent("keydown", { key: x.deger, bubbles: true, cancelable: true }));
				else { e.value = x.deger; e.dispatchEvent(new w.Event("input", { bubbles: true })); if (x.tur !== "yaz") e.dispatchEvent(new w.Event("change", { bubbles: true })); }
			}
			await new Promise((r) => setTimeout(r, ${/setTimeout|setInterval|await|Promise/.test(o.kod) ? 1500 : 5}));
			const gez = (n) => n.nodeType === 3 ? n.data : n.nodeType !== 1 || n.hidden || /^(SCRIPT|STYLE)$/.test(n.tagName) ? "" : [...n.childNodes].map(gez).join("");
			const sonuc = { l, sayfa: gez(d.body) }; f.remove(); return sonuc;
		})()`);
    const bl = b.satirlar.filter((s) => s.tur !== "tablo").map((s) => s.metin);
    const benim = sade((b.sayfa ?? []).map(metin).join(""));
    const nesnesiz =
      !g.l.includes(null) && !g.l.some((x) => /^HATA/.test(x)) && !b.hata;
    const konsolAyni =
      !nesnesiz ||
      JSON.stringify(g.l.map(sade)) === JSON.stringify(bl.map(sade));
    const hataAyni =
      g.l.some((x) => /^HATA/.test(x ?? "")) ===
      (!!b.hata || bl.some((x) => /^Uncaught/.test(x)));
    if (konsolAyni && hataAyni && sade(g.sayfa) === benim) esit++;
    else
      farklar.push({
        ...o,
        tarayici: g,
        motor: { l: bl, sayfa: benim, hata: b.hata?.ileti },
      });
  }
} finally {
  await t.kapat();
}
for (const f of farklar)
  console.log(
    `FARK ${f.ders}\n${process.argv.includes("--goster") ? `${f.html}\n---\n${f.kod}\n` : ""}  tarayıcı: ${JSON.stringify(f.tarayici)}\n  motor:    ${JSON.stringify(f.motor)}`,
  );
console.log(
  `${ornekler.size} sayfalı örnek; ${esit} tanesi gerçek tarayıcıyla aynı, ${farklar.length} fark, ${atlanan} atlandı (ağ, saat ya da rastgelelik).`,
);
process.exitCode = farklar.length ? 1 : 0;
