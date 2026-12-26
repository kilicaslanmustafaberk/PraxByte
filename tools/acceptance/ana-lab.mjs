// 0.9.1 kabulü (taklit arka uç): ana sayfa, sol menü, laboratuvar merkezi ve etkileşimli dersler.
// Kullanım: node tools/acceptance/ana-lab.mjs [ekran klasörü] [--bolum=ana|cpp|asm8086|tsql|javascript|etkilesim]
import assert from "node:assert/strict";
import { join } from "node:path";
import { ETKILESIMLI } from "../../apps/desktop/src/lessons/etkilesim/dersler.ts";
import { KONULAR } from "../../apps/desktop/src/lessons/etkilesim/konular.ts";
import { varsayilanlar } from "../../apps/desktop/src/lessons/etkilesim/tip.ts";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

const klasor = process.argv.slice(2).find((a) => !a.startsWith("--"));
const bolum = process.argv.find((a) => a.startsWith("--bolum="))?.slice(8);
const t = await taklitAc({ gorunum: { screen: "start" } });
const { q } = t;
const adim = async (ad, f) => {
  await f();
  console.log(`GEÇTİ  ${ad}`);
};
const cek = (ad) => klasor && t.cek(join(klasor, `${ad}.png`));
const yazi = (s) => t.d(`${q(s)}?.textContent.replace(/\\s+/g, " ") ?? ""`);
const dugme = (kap, ad) =>
  `[...document.querySelectorAll(${JSON.stringify(`${kap} button`)})].find((b) => b.innerText.replace(/\\s+/g, " ").includes(${JSON.stringify(ad)}))`;
const kayitYaz = () =>
  t.d(`(() => {
	const d = JSON.parse(sessionStorage.getItem("taklit")), z = (g) => new Date(Date.now() - g * 864e5).toISOString();
	d.ogrenme = { progress: ["cpp.c00-program-ve-algoritma", "cpp.c02-degiskenler"].map((lessonId) => ({ lessonId, completed: true, review: false })), history: [],
		activity: [{ lessonId: "cpp.c05-for-dongusu", lastAt: z(0), section: null, seen: false, bookmark: false }] };
	sessionStorage.setItem("taklit", JSON.stringify(d));
})()`);
const tekBaslik = async () => {
  assert.equal(
    await t.d(`document.querySelectorAll("h1").length`),
    1,
    "sayfada tek ana başlık",
  );
  assert.ok(
    await t.d(
      `document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight`,
    ),
    "pencere taşmaz",
  );
};

const hatlar = `[...document.querySelectorAll(".pb-hat")]`;
async function anaVeLab() {
  await adim(
    "yeni kullanıcı: karşılama ve ilk ders; hızlı soru sorulmaz",
    async () => {
      await t.bekle(q(".pb-hero button"));
      // 0.9.7: ana sayfada kart yerine metro hatları vardır; her eğitim bir satırdır.
      await t.bekle(`${hatlar}.length >= 3`);
      assert.match(await yazi("h1"), /^Merhaba, Taklit Öğrenci$/);
      assert.match(
        await yazi(".pb-content"),
        /İlk derse başla.*Bir ders nasıl ilerler\?/,
      );
      assert.doesNotMatch(
        await yazi(".pb-content"),
        /Hızlı pratik|Sistem durumu|WebView|CodeMirror/,
      );
      await tekBaslik();
      await cek("ana-yeni");
    },
  );
  await adim(
    "devam eden kullanıcı: kaldığı ders açılır; soru yalnız öğrenilen konudandır",
    async () => {
      await kayitYaz();
      await t.git({ screen: "start" });
      await t.bekle(dugme(".pb-hero", "Derse devam et"));
      assert.match(await yazi(".pb-hero"), /for döngüsü/);
      await t.bekle(
        `document.querySelector(".pb-content").innerText.includes("Hızlı pratik")`,
      );
      const adlar = await t.d(
        `${hatlar}.map((k) => k.querySelector("h3").innerText.trim())`,
      );
      assert.equal(new Set(adlar).size, adlar.length, "her eğitim bir kez");
      // Uzun kod satırı hızlı pratik kutusunu ve sayfayı genişletmez.
      const tasan = await t.d(`(() => { const k = ${q(".pb-ana-pratik")}; const p = document.createElement("pre"); p.textContent = "x".repeat(400); p.style.overflow = "auto"; k.append(p); const r = k.scrollWidth - k.clientWidth + document.querySelector("main").scrollWidth - document.querySelector("main").clientWidth; p.remove(); return r; })()`);
      assert.ok(tasan <= 2, `ana sayfa taşıyor: ${tasan}`);
      await cek("ana-devam");
      await t.tikla(dugme(".pb-hero", "Derse devam et"));
      await t.bekle(
        `document.querySelector("h1")?.innerText.includes("for döngüsü")`,
      );
      await t.tikla(
        `document.querySelector('.pb-rail [aria-label="Ana sayfa"]')`,
      );
    },
  );
  await adim("seviye soruları başlangıç dersi önerir", async () => {
    await t.git({ screen: "lessons", egitim: "tsql", sekme: "genel" });
    await t.bekle(dugme(".pb-seviye", "Seviyeni bul"));
    await t.tikla(dugme(".pb-seviye", "Seviyeni bul"));
    await t.bekle(dugme(".pb-seviye-soru", "Bilmiyorum"));
    await cek("seviye-soru");
    for (const no of [2, 3, 4, 5, 0]) {
      await t.tikla(dugme(".pb-seviye-soru", "Bilmiyorum"));
      if (no)
        await t.bekle(
          `${q(".pb-seviye-soru h2")}.innerText.startsWith("Soru ${no} /")`,
        );
    }
    await t.bekle(dugme(".pb-seviye-soru", "Dersi aç"));
    assert.equal(
      await t.d(`document.activeElement?.id`),
      "pb-seviye",
      "odak sonuç başlığında",
    );
    await tekBaslik();
    await cek("seviye-sonuc");
    await t.tikla(dugme(".pb-seviye-soru", "Dersi aç"));
    await t.bekle(
      `/DBMS/.test(document.querySelector("h1")?.innerText ?? "")`,
    );
    await t.tikla(`document.querySelector('.pb-rail [aria-label="Ana sayfa"]')`);
  });
  await adim(
    "bugünkü öneriler kayda dayanır; uygulama satırı o çalışmayı açar",
    async () => {
      // Beş ders bitmiş; biri 12 gündür açılmamış, bir soru yanlış kalmış.
      await t.d(`(() => {
	const d = JSON.parse(sessionStorage.getItem("taklit")), z = (g) => new Date(Date.now() - g * 864e5).toISOString();
	const biten = ["cpp.c00-program-ve-algoritma", "cpp.c02-degiskenler", "cpp.c01-ilk-program", "cpp.c01-calisma-sirasi", "cpp.c01-cout"];
	d.ogrenme.progress = biten.map((lessonId) => ({ lessonId, completed: true, review: false }));
	d.ogrenme.activity.push({ lessonId: biten[1], lastAt: z(12), section: null, seen: true, bookmark: false });
	d.ogrenme.history = [{ lessonId: biten[1], exerciseId: "x", seed: 1, generator: 1, digest: null, attempts: 1, wrongCount: 1, firstOk: false, lastOk: false, helped: false, reason: null, lastAt: z(12) }];
	sessionStorage.setItem("taklit", JSON.stringify(d));
})()`);
      await t.git({ screen: "start" });
      await t.bekle(q("#pb-bugun-baslik"));
      const liste = '[aria-labelledby="pb-bugun-baslik"]';
      assert.match(await yazi(liste), /yeniden çöz1 soru bekliyor/);
      assert.match(await yazi(liste), /Tekrar · 12 gündür açmadın/);
      assert.match(
        await yazi('[aria-labelledby="pb-lab-baslik"]'),
        /JavaScript kodu çalıştır/,
      );
      await tekBaslik();
      // Süreye göre plan: kayda göre dört adım, toplamı 60 dakika.
      const plan = '[aria-labelledby="pb-plan-baslik"]';
      await t.tikla(dugme(plan, "1 saat"));
      await t.bekle(`${q(".pb-plan")}?.children.length === 4`);
      await t.d(`${q(plan)}.scrollIntoView({ block: "center" })`);
      await cek("plan");
      assert.match(
        await yazi(".pb-plan"),
        /yeniden çöz10 dk.*Dersi çalış: .*30 dk.*Mola ver5 dk.*Uygula: .*15 dk/,
      );
      await cek("ana-oneri");
      const uygulama = await t.d(
        `[...document.querySelectorAll('${liste} button')].at(-1).querySelector("span").innerText`,
      );
      await t.tikla(dugme(liste, uygulama));
      await t.bekle(
        `[...document.querySelectorAll("h2, h3")].some((h) => h.innerText.includes(${JSON.stringify(uygulama)}))`,
      );
      await cek("ana-oneri-uygulama");
      await t.tikla(
        `document.querySelector('.pb-rail [aria-label="Ana sayfa"]')`,
      );
      await t.bekle(dugme(liste, "yeniden çöz"));
      await t.tikla(dugme(liste, "yeniden çöz"));
      await t.bekle(
        `/Yanlış/.test(document.querySelector("h1")?.innerText ?? "")`,
      );
      await t.tikla(
        `document.querySelector('.pb-rail [aria-label="Ana sayfa"]')`,
      );
      await t.tikla(dugme('[aria-labelledby="pb-lab-baslik"]', "JavaScript"));
      await t.bekle(
        `/JavaScript laboratuvarı/.test(document.querySelector(".pb-trail").innerText)`,
      );
    },
  );
  await adim(
    "menü daralır, adlar kaybolmaz ve seçim yeniden açılışta korunur",
    async () => {
      const olcu = () =>
        t.d(
          `[document.querySelector("[data-menu]").dataset.menu, [...document.querySelectorAll(".pb-rail-item .pb-rail-ad")].filter((x) => x.offsetWidth).length > 5, document.querySelector(".pb-rail").offsetWidth === innerWidth]`,
        );
      assert.deepEqual(await olcu(), ["genis", true, true]);
      await t.tikla(
        `document.querySelector('.pb-rail [aria-label="Menüyü daralt"]')`,
      );
      assert.deepEqual(await olcu(), ["dar", false, false]);
      const adsiz = await t.d(
        `[...document.querySelectorAll(".pb-rail button")].filter((b) => !b.getAttribute("aria-label") || !b.title).length`,
      );
      assert.equal(adsiz, 0, "simge düğmelerinin adı ve ipucu var");
      await sleep(900);
      await t.git({ screen: "start" });
      await t.bekle(q("[data-menu]"));
      assert.equal((await olcu())[0], "dar");
      await t.tikla(
        `document.querySelector('.pb-rail [aria-label="Menüyü genişlet"]')`,
      );
      assert.equal((await olcu())[0], "genis");
    },
  );
  await adim(
    "laboratuvar merkezi: dokuz ortam, önizleme ve açılan bilgi",
    async () => {
      await t.tikla(
        `document.querySelector('.pb-rail [aria-label="Laboratuvarlar"]')`,
      );
      await t.bekle(
        `document.querySelector("h1")?.innerText === "Laboratuvarlar"`,
      );
      await t.bekle(dugme(".pb-content", "Örnekle başla"));
      assert.equal(
        await t.d(
          `[...document.querySelectorAll(".pb-content button")].filter((b) => b.innerText.includes("Laboratuvarı aç")).length`,
        ),
        9,
      );
      assert.equal(
        await t.d(`document.querySelector(".pb-content details").open`),
        false,
      );
      assert.match(await yazi(".pb-content"), /SQLite/);
      await tekBaslik();
      await cek("laboratuvarlar");
    },
  );
  await adim(
    "“Örnekle başla” C++ örneğini açar; geri tuşu merkeze döner",
    async () => {
      await t.tikla(
        `[...document.querySelectorAll(".pb-content button")].filter((b) => b.innerText.includes("Örnekle başla"))[1]`,
      );
      await t.bekle(
        `document.querySelector('.pb-rail [aria-label="Laboratuvarlar"]')?.getAttribute("aria-current") === "true" && document.querySelector("h1")?.innerText !== "Laboratuvarlar"`,
      );
      await t.bekle(
        `document.body.innerText.includes("İki sayı") || document.body.innerText.includes("iki sayı")`,
      );
      await cek("cpp-ornek");
      await t.tikla(`document.querySelector('[aria-label^="Geri"]')`);
      await t.bekle(
        `document.querySelector("h1")?.innerText === "Laboratuvarlar"`,
      );
    },
  );
  await adim("sistem durumu Ayarlar içindeki yardım bölümündedir", async () => {
    await t.tikla(`document.querySelector('.pb-rail [aria-label="Ayarlar"]')`);
    await t.tikla(
      `[...document.querySelectorAll('[role="dialog"] button, dialog button')].find((b) => b.innerText.includes("Yardım ve tanılama"))`,
    );
    await t.bekle(`document.querySelector(".pb-tanilama")`);
    await cek("tanilama");
  });
}

/** Yanıtı elle yazılan dersler; diğerlerinin yanıtı birim testlerde bağımsız araçla denetlenen hesaptan gelir. */
const ELLE = [
  ["cpp.c02-degiskenler", "300 7"],
  ["cpp.c04-if-else", "Geçti"],
  ["cpp.c05-for-dongusu", "3"],
  ["cpp.c06-diziler", "66"],
  ["asm8086.01-mov", "3434"],
  ["asm8086.a04-add", "44"],
  ["asm8086.a14-yigin", "2222"],
  ["tsql.t01-select-from", "7"],
  ["tsql.t02-where", "3"],
  ["tsql.t02-is-null", "2"],
  ["tsql.t06-inner-join", "7"],
  ["tsql.t06-left-join", "2"], // koşul WHERE’de: eşi olmayan müşteriler düşer
];
const elle = new Map(ELLE);
const DERSLER = Object.entries(ETKILESIMLI).map(
  ([ders, { konu, baslangic }]) => [
    ders,
    elle.get(ders) ??
      KONULAR[konu].tahmin({ ...varsayilanlar(KONULAR[konu]), ...baslangic })
        .cevap,
  ],
);
const sayac = () =>
  t.d(
    `document.querySelector(".pb-et-sayac").innerText.match(/\\d+/g).map(Number)`,
  );
async function dersler(dil) {
  await adim(
    `${dil}: her etkileşimli ders sonuna kadar ilerler; tahmin sonda karşılaştırılır`,
    async () => {
      for (const [ders, yanit] of DERSLER.filter(([d]) =>
        d.startsWith(`${dil}.`),
      )) {
        await t.git({ screen: "lessons", lesson: ders });
        await t.bekle(q(".pb-et-tahmin input"));
        assert.equal((await sayac())[0], 1);
        // Kutu tek satırdır; çok satırlı çıktı aralarına boşluk konarak yazılır.
        await t.deger(".pb-et-tahmin input", yanit.replace(/\n/g, " "));
        await t.tikla(dugme(".pb-et-tahmin", "sakla"));
        assert.doesNotMatch(
          await yazi(".pb-et-tahmin p"),
          /Tahminin doğru/,
          `${ders}: yanıt erken söylenmez`,
        );
        const [, son] = await sayac();
        for (let i = 1; i < son; i++) {
          await t.d(`${dugme(".pb-et-kumanda", "İleri")}.click()`);
          await sleep(20);
          if (klasor && i === Math.floor(son / 2)) await cek(`ders-${ders}`);
        }
        assert.deepEqual(await sayac(), [son, son], ders);
        assert.match(await yazi(".pb-et-tahmin p"), /^Tahminin doğru/, ders);
        assert.equal(
          await t.d(
            `${q(".pb-et-sahne")}.scrollWidth - ${q(".pb-et-sahne")}.clientWidth`,
          ),
          0,
          `${ders}: görsel taşmaz`,
        );
        const kucuk = await t.d(
          `Math.min(...[...document.querySelectorAll(".pb-et .pb-code li, .pb-et-metin")].map((e) => parseFloat(getComputedStyle(e).fontSize)))`,
        );
        assert.ok(kucuk >= 14, `${ders}: ${kucuk}px`);
      }
    },
  );
}
async function etkilesim() {
  await t.git({ screen: "lessons", lesson: "cpp.c05-for-dongusu" });
  await t.bekle(q(".pb-et-girdiler input"));
  await adim(
    "anlatım kendiliğinden oynamaz; Oynat ilerletir, Duraklat ve ekrandan çıkış durdurur",
    async () => {
      await sleep(1500);
      assert.equal((await sayac())[0], 1);
      await t.d(`${q(".pb-et")}.scrollIntoView()`);
      await t.deger(".pb-et-kumanda select", "2");
      await t.tikla(dugme(".pb-et-kumanda", "Oynat"));
      await t.bekle(
        `document.querySelector(".pb-et-sayac").innerText.startsWith("Adım 2 ")`,
      );
      await t.tikla(dugme(".pb-et-kumanda", "Duraklat"));
      const [n] = await sayac();
      await sleep(1500);
      assert.equal((await sayac())[0], n);
      await t.tikla(dugme(".pb-et-kumanda", "Oynat"));
      await t.d(`document.querySelector(".pb-lessons").scrollTop = 1e6`);
      await t.bekle(dugme(".pb-et-kumanda", "Oynat"));
    },
  );
  await adim(
    "değer değişince kod, görsel ve açıklama birlikte değişir; geçersiz değer açıklanır",
    async () => {
      await t.deger(".pb-et-girdiler label:nth-child(2) input", "5");
      await sleep(80);
      assert.deepEqual(await sayac(), [1, 18]);
      assert.match(await yazi(".pb-et .pb-code"), /i <= 5/);
      assert.match(await yazi(".pb-et-akis"), /1 <= 5 \?/);
      assert.match(
        await yazi(".pb-et-gorevler [data-tamam]"),
        /tam 5 kez.*Başardın/,
      );
      for (const [v, ileti] of [
        ["20", /En çok 10 tur/],
        ["99", /-20 ile 20 arasında/],
        ["x", /tam sayı yaz/],
      ]) {
        await t.deger(".pb-et-girdiler label:nth-child(2) input", v);
        await sleep(60);
        assert.match(await yazi(".pb-et-hata"), ileti);
        assert.match(
          await yazi(".pb-et .pb-code"),
          /i <= 5/,
          "son geçerli değer korunur",
        );
      }
      await t.deger(".pb-et-girdiler label:nth-child(2) input", "3");
      await sleep(60);
      assert.equal(await yazi(".pb-et-hata"), "");
    },
  );
  await adim(
    "hareketi azalt seçiliyken uçan değer yoktur; bilgi aynıdır",
    async () => {
      await t.git({ screen: "lessons", lesson: "cpp.c02-degiskenler" });
      await t.bekle(q(".pb-et-kumanda input"));
      const kopyala = async () => {
        for (let i = 0; i < 2; i++)
          await t.tikla(dugme(".pb-et-kumanda", "İleri"));
        return [
          await t.d(`document.querySelectorAll(".pb-et-ucan").length`),
          await yazi(".pb-et-metin"),
          await yazi(".pb-et-sahne > .pb-et-sira"),
        ];
      };
      const acik = await kopyala();
      assert.equal(acik[0], 1);
      await t.tikla(dugme(".pb-et-kumanda", "Baştan"));
      await t.tikla(q(".pb-et-kumanda input"));
      assert.deepEqual(await kopyala(), [0, ...acik.slice(1)]);
    },
  );
  await adim("etkileşimi sonradan eklenen derste de bölüm açılır", async () => {
    await t.git({ screen: "lessons", lesson: "cpp.c00-program-ve-algoritma" });
    await t.bekle(q(".pb-et-kumanda"));
  });
}

try {
  if (!bolum || bolum === "ana") await anaVeLab();
  for (const dil of ["cpp", "asm8086", "tsql", "javascript"])
    if (!bolum || bolum === dil) await dersler(dil);
  if (!bolum || bolum === "etkilesim") await etkilesim();
  assert.deepEqual(t.hatalar, []);
  console.log("Kabul geçti.");
} catch (e) {
  if (klasor) await cek("hata").catch(() => {});
  throw e;
} finally {
  await t.kapat();
}
