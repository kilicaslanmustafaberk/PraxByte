/** HTML ve CSS denetiminin bulguları (0.9.5): doğru yazıma ses çıkarmaz, yanlışın satırını ve nedenini söyler. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { EGITIMLER } from "../../src/lessons/egitimler.ts";
import { cssTemizle } from "../../src/weblab/belge.ts";
import { cssDenetle, htmlDenetle } from "../../src/weblab/denetle.ts";
import { PROJELER } from "../../src/weblab/projeler.ts";

const html = (s) => htmlDenetle(s).map((b) => `${b.satir} ${b.onem}`);
const ilk = (s) => htmlDenetle(s)[0]?.metin ?? "";

test("doğru HTML için bulgu yok", () => {
  for (const s of [
    "<h1>Merhaba</h1>\n<p>Bir <strong>önemli</strong> söz.</p>",
    "<ul>\n<li>bir\n<li>iki\n</ul>",
    '<img src="a.svg" alt="Tekne"><br><hr>',
    '<label for="ad">Ad</label><input id="ad">',
    "<label>Ad <input></label>",
    '<button aria-label="Kapat">×</button>',
    "<!-- <b> --><p>1 &lt; 2</p>",
    '<p title="a > b">x</p>',
  ])
    assert.deepEqual(html(s), [], s);
});

test("HTML yanlışlarının satırı ve nedeni", () => {
  assert.deepEqual(html("<h1>a</h1>\n<div>\n<p>b</p>"), ["2 hata"]);
  assert.match(ilk("<strong><em>a</strong></em>"), /İçteki öğe önce kapanır/);
  assert.match(ilk("<p>a</p></div>"), /açık bir <div> yok/);
  assert.match(ilk("<p>a</p\n"), /> eksik/);
  assert.match(ilk("<metin>a</metin>"), /bilinen bir HTML öğesi değil/);
  assert.match(ilk('<p id="a"></p>\n<p id="a"></p>'), /1\. satırda da var/);
  assert.match(ilk('<img src="a.svg">'), /alt metni yok/);
  assert.match(ilk("<input>"), /etiketi yok/);
  assert.match(ilk("<h1>a</h1><h3>b</h3>"), /<h1> başlığından <h3>/);
  assert.match(ilk("<html><body></body></html>"), /dili belirtilmemiş/);
  assert.match(ilk("<!-- açık\n<p>a</p>"), /--> ile kapatılmamış/);
});

/** Tarayıcının kararı yerine sınanan özellikleri bilen küçük bir liste. */
const DESTEK = {
  color: /^(red|#[0-9a-f]{3,6})$/,
  width: /^(0|\d+(px|%))$/,
  background: /./,
};
const destek = (o, d) =>
  o.startsWith("--") || (o in DESTEK && (d === undefined || DESTEK[o].test(d)));
const css = (s) => cssDenetle(s, destek);

test("doğru CSS için bulgu yok", () => {
  for (const s of [
    "p { color: red; width: 10px }",
    "/* { */\n:root { --renk: #fff; }\np { color: var(--renk); }",
    "@media (min-width: 600px) {\n  .a { width: 50%; }\n}",
    "p { color: red !important; width: 0; }",
  ])
    assert.deepEqual(css(s), [], s);
});

test("CSS yanlışlarının satırı ve nedeni", () => {
  const bak = (s, satir, metin) => {
    const [b] = css(s);
    assert.equal(b?.satir, satir, s);
    assert.match(b.metin, metin);
  };
  bak("p {\n  color: red\n  width: 10px;\n}", 2, /noktalı virgül eksik/);
  bak("p {\n  width: 10;\n}", 2, /birimi eksik\. Örneğin 10px/);
  bak("p {\n  colour: red;\n}", 2, /bilinen bir CSS özelliği değil/);
  bak("p {\n  color: kirmizi;\n}", 2, /değerini kabul etmez/);
  bak("p {\n  color: red;", 1, /kapatılmamış/);
  bak("p { color: red; }\n}", 2, /Fazladan }/);
  bak("p {\n  color;\n}", 2, /okunamadı/);
  bak("{ color: red; }", 1, /seçici yok/);
});

test("önizlemeye giden CSS dışarıdan dosya istemez", () => {
  const notlar = [];
  const s = cssTemizle(
    '@import "https://ornek.com/a.css";\np { background: url(https://ornek.com/a.png); color: red; }',
    (n) => notlar.push(n),
  );
  assert.doesNotMatch(s, /ornek\.com/);
  assert.match(s, /color: red/);
  assert.ok(notlar.length >= 1);
});

test("eğitim kartındaki proje sayısı gerçek proje sayısıdır", () => {
  const web = EGITIMLER.find((e) => e.id === "web");
  assert.equal(web.projeSayisi, PROJELER.length);
  const dersler = new Set(web.dersler.map((l) => l.id));
  for (const p of PROJELER)
    for (const d of p.dersler) assert.ok(dersler.has(d), `${p.id}: ${d}`);
});

test("uzun sayfada satır numarası doğru ve denetim takılmadan biter", () => {
  const n = 20_000;
  const t0 = performance.now();
  const l = htmlDenetle(`${"<p>Satır</p>\n".repeat(n)}<img src="deniz.svg">`);
  const sure = performance.now() - t0;
  assert.equal(l.find((b) => /alt/.test(b.metin))?.satir, n + 1);
  // Baştan sayan eski yöntem bu sayfada 10 saniyeyi geçiyordu.
  assert.ok(sure < 3000, `${Math.round(sure)} ms`);
});

test("sessizce yok sayılan yazımlar bildirilir, doğru yazım bildirilmez", () => {
  const metin = (s) =>
    (s.startsWith("<") ? htmlDenetle(s) : css(s)).map((b) => b.metin).join();
  for (const [s, desen] of [
    ['<a herf="#x">a</a>', /"href" yazmak/],
    ['<img scr="a.svg" alt="a">', /"src" yazmak/],
    ['<p class="a" class="b">a</p>', /iki kez/],
    ["<p class=“a”>a</p>", /Kıvrık tırnak/],
    ["<ul><p>a</p></ul>", /<li> içinde/],
    ["// renk\np { color: red; }", /açıklama başlatmaz/],
    ["p { color: red; // renk\n}", /açıklama başlatmaz/],
    ["p: hover { color: red; }", /seçicisi bozuk/],
    [".a, { color: red; }", /seçicisi bozuk/],
    ["kart { color: red; }", /\.kart/],
    ["@media (max-width 600px) { p { color: red; } }", /: eksik/],
  ])
    assert.match(metin(s), desen, s);
  for (const s of [
    '<p title="herf = scr class class">a</p>',
    '<p data-scr="1" aria-hidden="true" class="scr class">a</p>',
    '<svg viewBox="0 0 1 1"><rect x="0" y="0" rx="1"/></svg>',
    "<ul>\n<li>bir\n<li><p>iki</p>\n</ul>",
    "a:hover, li:nth-child(2n + 1) > p::before { color: red; }",
    'a[href="https://a.com"] { background: url(https://a.com/b.png); }',
    "@keyframes don { from { color: red; } 50% { color: red; } to { color: red; } }",
    "@font-face { color: red; }",
    ".a .b, #c > * + p { color: red; }",
  ])
    assert.equal(metin(s), "", s);
});
