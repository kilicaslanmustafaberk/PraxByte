/** JavaScript laboratuvarının motoru, dosyaları ve hata açıklamaları (0.9.5). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { JS_HATALARI, jsHatasi } from "../../src/jslab/hataAciklama.ts";
import * as K from "../../src/jslab/kayit.ts";
import { sonunaKadar } from "../../src/jslab/motor/motor.ts";
import { motorYukle } from "../../src/jslab/motor/yukle.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";

let motor = await motorYukle();
const calistir = (kod, ek = {}, olay) => {
  const r = sonunaKadar(motor, { kod, ...ek }, olay);
  return {
    ...r,
    yazi: r.satirlar
      .filter((s) => s.tur === "log")
      .map((s) => s.metin)
      .join("\n"),
  };
};

test("1'den 5'e kadar toplam gerçekten hesaplanır", () => {
  const r = calistir(
    "let toplam = 0;\nfor (let i = 1; i <= 5; i++) toplam += i;\nconsole.log(toplam);",
  );
  assert.equal(r.yazi, "15");
  assert.equal(r.bitis, "bitti");
});

test("motor uygulamaya, dosyalara, sürece ve ağa ulaşamaz", () => {
  const adlar = [
    "process",
    "require",
    "module",
    "XMLHttpRequest",
    "WebSocket",
    "postMessage",
    "importScripts",
    "WebAssembly",
    "indexedDB",
    "__TAURI__",
    "__TAURI_INTERNALS__",
    "std",
    "os",
  ];
  const r = calistir(
    `console.log(${adlar.map((a) => `typeof ${a}`).join(", ")});
console.log(new Function("return typeof process + typeof __TAURI_INTERNALS__")());`,
  );
  assert.equal(
    r.yazi,
    `${adlar.map(() => "undefined").join(" ")}\nundefinedundefined`,
  );
  // Örnek sunucuda olmayan adrese gerçek istek gitmez; ağ hatası gibi reddedilir.
  const ag = calistir(
    "fetch('https://example.com/').then(() => console.log('gitti'), (e) => console.log(e.name));",
  );
  assert.equal(ag.yazi, "TypeError");
});

test("sonsuz döngü, sınırsız bellek ve sınırsız çıktı durdurulur; motor sonra yine çalışır", async () => {
  assert.equal(calistir("while (true) {}").bitis, "sure");
  assert.equal(calistir("while (true) console.log(1);").bitis, "cikti");
  // Yoğun bilgisayarda bellek dolmadan süre bitmesin: saat durdurulur, yalnız bellek sınırı sınanır.
  const saat = Date.now;
  const an = saat();
  Date.now = () => an;
  try {
    assert.equal(
      calistir("const a = []; while (true) a.push({ x: a.length });").bitis,
      "bellek",
    );
  } finally {
    Date.now = saat;
  }
  motor = await motorYukle();
  assert.equal(calistir("console.log('sürüyor');").yazi, "sürüyor");
});

test("yazım hatası ile çalışırken oluşan SyntaxError ayrılır", () => {
  const y = calistir("let a = 5;\nlet b = ;");
  assert.deepEqual([y.hata.yazim, y.hata.satir], [true, 2]);
  // JSON.parse da SyntaxError fırlatır; kodun yazımı doğrudur.
  const c = calistir("const m = '{bozuk';\nJSON.parse(m);");
  assert.deepEqual([c.hata.yazim, c.hata.satir], [false, 2]);
});

test("zamanlayıcı atlanınca Date de ilerler", () => {
  const r = calistir(
    "const b = Date.now(), y = +new Date();\nsetTimeout(() => console.log(Date.now() - b >= 5000, new Date() - y >= 5000, new Date(0).getTime(), new Date() instanceof Date), 5000);",
  );
  assert.equal(r.yazi, "true true 0 true");
});

test("modül yolu ./ ile başlamalıdır", () => {
  const kod = (yol) =>
    `// === veri.js ===\nexport const x = 1;\n// === ana.js ===\nimport { x } from '${yol}';\nconsole.log(x);`;
  assert.equal(calistir(kod("./veri.js")).yazi, "1");
  assert.match(
    calistir(kod("veri.js")).hata.ileti,
    /Failed to resolve module specifier/,
  );
});

test("sayfa olayları işlenir ve kullanıcı metni HTML olarak yorumlanmaz", () => {
  const r = calistir(
    "const a = document.querySelector('input'), u = document.querySelector('ul');\ndocument.querySelector('button').addEventListener('click', () => {\n  const li = document.createElement('li');\n  li.textContent = a.value;\n  u.append(li);\n  console.log(u.innerHTML);\n});",
    { html: "<input><button>Ekle</button><ul></ul>" },
    (o) => {
      const [alan, dugme] = o.sayfa();
      o.olay({ no: alan.n, tur: "yaz", deger: "<b>Süt</b>" });
      o.olay({ no: dugme.n, tur: "tikla" });
    },
  );
  assert.equal(r.yazi, "<li>&lt;b&gt;Süt&lt;/b&gt;</li>");
});

test("hata açıklamaları gerçek motor iletisinde çıkar ve var olan derse bağlanır", () => {
  const dersler = new Set(CATALOG.map((l) => l.id));
  assert.equal(new Set(JS_HATALARI.map((h) => h.id)).size, JS_HATALARI.length);
  for (const h of JS_HATALARI) {
    assert.ok(dersler.has(h.ders), h.ders);
    const r = calistir(h.yanlis);
    if (r.hata) {
      const ileti = `${r.hata.ileti} ${r.hata.yazim ? "SyntaxError" : ""}`;
      assert.equal(jsHatasi(ileti)?.id, h.id, `${h.id}: ${ileti}`);
    }
    assert.equal(calistir(h.dogru).hata, null, `${h.id}: düzeltilmiş örnek`);
  }
  assert.equal(jsHatasi("bilinmeyen bir ileti"), undefined);
});

test("dosyalar profile göre ayrı saklanır; sınır aşılınca veri kaybolmadan bildirilir", () => {
  const m = new Map();
  const depo = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
  };
  const d = (id, ek = {}) => ({
    id,
    ad: id,
    kod: "1",
    html: "",
    girdi: "",
    yerel: { a: "1" },
    zaman: 1,
    ...ek,
  });
  assert.ok(K.sakla("p1", d("a"), depo));
  assert.ok(K.sakla("p1", d("b"), depo));
  assert.deepEqual(
    K.dosyalar("p1", depo).map((x) => x.id),
    ["b", "a"],
  );
  assert.deepEqual(K.dosyalar("p2", depo), []);
  assert.equal(
    K.sakla("p1", d("a", { kod: "x".repeat(K.METIN_EN_COK + 1) }), depo),
    false,
  );
  assert.equal(K.dosyalar("p1", depo).find((x) => x.id === "a").kod, "1");
  for (let i = 2; i < K.DOSYA_EN_COK; i++)
    assert.ok(K.sakla("p1", d(`d${i}`), depo));
  assert.equal(K.sakla("p1", d("fazla"), depo), false);
  K.sil("p1", "a", depo);
  assert.ok(!K.dosyalar("p1", depo).some((x) => x.id === "a"));
  assert.notEqual(K.bosAd("deneme", ["deneme"]), "deneme");
});

test("binlerce öğe hızlı eklenir; ekrana en çok 3000 öğe ve 100 kat gider", () => {
  const say = (l) =>
    l.reduce((a, d) => a + 1 + (typeof d === "string" ? 0 : say(d.k)), 0);
  const dongu = (n) =>
    calistir(
      `for (let i = 0; i < ${n}; i++) document.body.append(document.createElement("p"));\nconsole.log(document.querySelectorAll("p").length, document.getElementById("yok"));`,
    );
  // document.body her okunuşta bütün sayfayı gezerse 5000 öğe üç saniyelik sınırı aşar.
  const cok = dongu(5000);
  assert.equal(cok.bitis, "bitti");
  assert.equal(cok.yazi, "5000 null");
  assert.equal(say(cok.sayfa), 3000);
  assert.equal(cok.satirlar.filter((s) => s.tur === "uyari").length, 1);
  assert.ok(!dongu(50).satirlar.some((s) => s.tur === "uyari"));

  const derin = calistir(
    "let d = document.body;\nfor (let i = 0; i < 2000; i++) { const y = document.createElement('div'); d.append(y); d = y; }",
  );
  assert.equal(derin.bitis, "bitti");
  assert.equal(say(derin.sayfa), 101);
});

test("querySelector belge sırasındaki ilk öğeyi verir", () => {
  const r = calistir(
    "const d = document;\nconsole.log(d.querySelector('b').id, d.querySelector('div > b, body > b')?.id, d.querySelector('i'), d.getElementById('c').textContent);",
    {
      html: '<div><p><b id="a">1</b><b id="c">2</b></p></div><b id="e">3</b>',
    },
  );
  assert.equal(r.yazi, "a e null 2");
});

test("undefined üstünden okunan özelliğin hatası kendi satırında gösterilir", () => {
  const { hata } = sonunaKadar(motor, {
    kod: "const a = {};\nlet c = 1;\nconst b = a.x.y;",
  });
  assert.equal(hata.satir, 3);
});

test("liste okunamıyorsa kayıt ve silme mevcut dizini değiştirmez", () => {
  const d = {
    id: "b",
    ad: "b",
    kod: "2",
    html: "",
    girdi: "",
    yerel: {},
    zaman: 1,
  };
  for (const raw of ["{", "{}", '["a",null]', new Error("okuma")]) {
    const depo = {
      getItem() {
        if (raw instanceof Error) throw raw;
        return raw;
      },
      setItem: assert.fail,
      removeItem: assert.fail,
    };
    assert.equal(K.sakla("p", d, depo), false);
    K.sil("p", "a", depo);
  }
});
