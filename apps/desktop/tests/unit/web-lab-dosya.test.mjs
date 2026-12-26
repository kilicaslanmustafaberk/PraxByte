// Web laboratuvarı (0.9.6): çok sayfalı site ve biçimlendirme. Biçimlendirici bütün ders ve proje kodlarında sınanır.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as K from "../../src/jslab/kayit.ts";
import { sonunaKadar } from "../../src/jslab/motor/motor.ts";
import { motorYukle } from "../../src/jslab/motor/yukle.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import {
  bicimle,
  cssBicimle,
  htmlBicimle,
  jsBicimle,
} from "../../src/weblab/bicimle.ts";
import { cssDenetle, htmlDenetle } from "../../src/weblab/denetle.ts";
import { PROJELER } from "../../src/weblab/projeler.ts";
import {
  hedefSayfa,
  kirikBaglantilar,
  SITE,
  sayfaAdi,
  sayfaHtml,
  sayfayiYaz,
} from "../../src/weblab/sayfalar.ts";

const kaynaklar = async () => {
  const l = [];
  for (const m of CATALOG.filter((c) => /^(web|js)$/.test(c.course.id))) {
    const d = await m.load();
    for (const b of [...d.intro, ...d.details])
      if (b.web) l.push([m.id, b.web]);
    JSON.stringify(d, (k, v) => {
      if (k === "js" && typeof v?.kod === "string")
        l.push([m.id, { js: v.kod, html: v.html }]);
      return v;
    });
  }
  for (const p of PROJELER)
    l.push([p.id, p.baslangic], [`${p.id}-cozum`, p.cozum ?? {}]);
  l.push(["site", SITE], ...SITE.sayfalar.map((s) => [s.ad, s]));
  return l;
};
test("biçimlendirici hiçbir ders ve proje kodunun anlamını değiştirmez", async () => {
  const bosluksuz = (s) => s.replace(/\s+/g, "");
  const satirlar = (s) =>
    s
      .split("\n")
      .map((x) => x.trim())
      .join("\n")
      .trim();
  let n = 0;
  for (const [ad, k] of await kaynaklar()) {
    for (const [dil, kod] of [
      ["html", k.html],
      ["css", k.css],
      ["js", k.js],
    ]) {
      if (typeof kod !== "string" || !kod.trim()) continue;
      n++;
      const y = bicimle(dil, kod);
      assert.equal(
        bicimle(dil, y),
        y,
        `${ad} ${dil}: ikinci biçimlendirme değiştirdi`,
      );
      if (dil === "css")
        assert.equal(
          bosluksuz(y).replaceAll(";}", "}"),
          bosluksuz(kod).replaceAll(";}", "}"),
          `${ad} css`,
        );
      else
        assert.equal(
          satirlar(y),
          satirlar(kod.replace(/\r/g, "")),
          `${ad} ${dil}`,
        );
    }
  }
  assert.ok(n > 150, `${n} kod`);
});
test("biçimlendirici girintiyi kurar", () => {
  assert.equal(
    htmlBicimle(
      "<ul>\n<li>A\n<b>x</b></li>\n      <li>B</li>\n</ul>\n<pre>\n   a\n b\n</pre>\n<img src='x'>\n<p>\nson\n</p>",
    ),
    "<ul>\n  <li>A\n    <b>x</b></li>\n  <li>B</li>\n</ul>\n<pre>\n   a\n b\n</pre>\n<img src='x'>\n<p>\n  son\n</p>\n",
  );
  assert.equal(
    cssBicimle(
      '.a,.b{color:red;margin:0 auto}\n@media (min-width:600px){.a:hover{content:"a  ;b"}}/* son */',
    ),
    '.a, .b {\n  color: red;\n  margin: 0 auto;\n}\n\n@media (min-width:600px) {\n  .a:hover {\n    content: "a  ;b";\n  }\n} /* son */\n',
  );
  assert.equal(
    jsBicimle(
      "function f(a) {\nif (/[({]/.test(a)) {\nreturn `x\n   ${a}\n y`;\n}\n}\nliste.forEach((x) => {\nf(x);\n});\nfetch('/a')\n.then((r) => r.json());",
    ),
    "function f(a) {\n  if (/[({]/.test(a)) {\n    return `x\n   ${a}\n y`;\n  }\n}\nliste.forEach((x) => {\n  f(x);\n});\nfetch('/a')\n  .then((r) => r.json());\n",
  );
  for (const d of ["html", "css", "js"]) assert.equal(bicimle(d, " \n\n"), "");
});
test("sayfa adı, bağlantı ve kırık bağlantı", () => {
  assert.equal(sayfaAdi("  Hakkımızda "), "hakkimizda.html");
  assert.equal(sayfaAdi("İletişim Formu.HTML"), "iletisim-formu.html");
  assert.equal(sayfaAdi("../../etc"), "etc.html");
  assert.equal(sayfaAdi("!!"), null);
  assert.deepEqual(hedefSayfa("./iletisim.html#adres"), {
    ad: "iletisim.html",
    capa: "adres",
  });
  for (const x of [
    "#a",
    "https://a.com/x.html",
    "../x.html",
    "//a/x.html",
    "mailto:a@b.c",
    "javascript:x.html",
  ])
    assert.equal(hedefSayfa(x), null, x);
  const k = kirikBaglantilar(
    '<!-- <a href="yok.html"> -->\n<a href="Index.html">a</a>\n<a class="x" href="olmaz.html#b">b</a><a href="index.html">c</a>',
    ["index.html"],
  );
  assert.deepEqual(k, [
    { href: "Index.html", satir: 2, benzer: "index.html" },
    { href: "olmaz.html#b", satir: 3 },
  ]);
});
test("örnek site: yazımı temiz, bağlantıları sağlam", () => {
  const adlar = ["index.html", ...SITE.sayfalar.map((s) => s.ad)];
  for (const a of adlar) {
    const h = sayfaHtml(SITE, a);
    assert.deepEqual(htmlDenetle(h), [], a);
    assert.deepEqual(kirikBaglantilar(h, adlar), []);
  }
  assert.deepEqual(
    cssDenetle(SITE.css, () => true),
    [],
  );
});
test("ek sayfalar kaydedilir; bozuk kayıt ayıklanır", () => {
  const m = new Map();
  const depo = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
    removeItem: (k) => m.delete(k),
  };
  const d = {
    id: "a",
    ad: "site",
    kod: "",
    html: "x",
    css: "",
    girdi: "",
    yerel: {},
    zaman: 1,
    sayfalar: [{ ad: "b.html", html: "B" }],
  };
  assert.ok(K.sakla("p", d, depo, "web-kayit"));
  assert.deepEqual(K.dosyalar("p", depo, "web-kayit")[0].sayfalar, d.sayfalar);
  const y = sayfayiYaz(d, "b.html", "yeni");
  assert.equal(sayfaHtml(y, "b.html"), "yeni");
  assert.equal(y.html, "x");
  m.set(
    "web-kayit-p/a",
    JSON.stringify({
      ...d,
      sayfalar: [
        { ad: "../x.html", html: "" },
        null,
        { ad: "c.html", html: 5 },
        { ad: "ok.html", html: "1" },
      ],
    }),
  );
  assert.deepEqual(K.dosyalar("p", depo, "web-kayit")[0].sayfalar, [
    { ad: "ok.html", html: "1" },
  ]);
});
test("çalışan sayfada site bağlantısı bildirilir; preventDefault durdurur", async () => {
  const html =
    '<a id="a" href="iletisim.html#adres">x</a><a id="b" href="iletisim.html">y</a><a id="c" href="https://a.com/x.html">z</a>';
  const s = sonunaKadar(await motorYukle(), {
    html,
    kod: `document.querySelector('#b').addEventListener('click', (e) => e.preventDefault()); for (const i of ['a','b','c']) document.getElementById(i).click();`,
  });
  const u = s.satirlar
    .filter((x) => x.metin.includes("Bağlantı açılıyor"))
    .map((x) => x.metin);
  assert.deepEqual(u, ["[tarayıcı] Bağlantı açılıyor: iletisim.html#adres"]);
});
