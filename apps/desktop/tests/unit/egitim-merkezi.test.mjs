// 0.9.0: eğitim kayıt listesi, ilerleme özeti, öğrenme haritası, ders paneli hesapları ve örnekler.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { sayfa } from "../../src/app/gecmis.ts";
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  toDocument,
} from "../../src/app/settings.ts";
import {
  akisAdimi,
  akisCikar,
  degiskenDurumu,
} from "../../src/lessons/akis.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { IZ_ADLARI } from "../../src/lessons/cpp/izAdlari.ts";
import {
  DERS_OLCU,
  dersDuzeni,
  dersinUstu,
} from "../../src/lessons/dersDuzeni.ts";
import { egitimDurumu, sonEgitim } from "../../src/lessons/egitimDurumu.ts";
import { EGITIMLER, egitimBul } from "../../src/lessons/egitimler.ts";
import {
  dersBaglari,
  eksikOnDersler,
  komsuModul,
  kullananlar,
  modulBaglari,
  yerlestir,
} from "../../src/lessons/harita.ts";
import { izBilgisi } from "../../src/lessons/izBilgisi.ts";
import { KAPAKLAR } from "../../src/lessons/kapaklar/index.ts";
import { kodParcalari } from "../../src/lessons/kodRengi.ts";
import {
  bolumIzi,
  dersOrnekleri,
  ilkOrnek,
} from "../../src/lessons/ornekler.ts";

const ders = (id) => CATALOG.find((l) => l.id === id);
const FOR = ders("cpp.c05-for-dongusu");
const cpp = egitimBul("cpp");
const harita = JSON.parse(
  readFileSync(new URL("../../src/lessons/harita.json", import.meta.url)),
);
const acildi = (lessonId, dk) => ({
  lessonId,
  lastAt: new Date(Date.UTC(2026, 0, 1, 0, dk)).toISOString(),
  section: null,
  seen: true,
  bookmark: false,
});
const kayit = (tamam = [], acilan = []) => ({
  progress: tamam.map((lessonId) => ({
    lessonId,
    completed: true,
    review: false,
  })),
  history: [],
  activity: acilan.map((id, i) => acildi(id, i)),
});

test("her ders tam olarak bir eğitimde ve bir modüldedir; kapak dosyaları vardır", () => {
  const hepsi = EGITIMLER.flatMap((e) => e.dersler.map((l) => l.id));
  assert.deepEqual(hepsi.toSorted(), CATALOG.map((l) => l.id).toSorted());
  for (const e of EGITIMLER) {
    assert.deepEqual(
      e.moduller.flatMap((m) => m.dersler),
      e.dersler,
    );
    // Kapak iki boydadır; açıklamaları görselin içinde değil, gerçek metindedir (0.9.1).
    const kapak = KAPAKLAR[e.id];
    for (const [yol, sinir] of [
      [fileURLToPath(kapak.buyuk), 200_000],
      [fileURLToPath(kapak.kucuk), 80_000],
    ]) {
      const dosya = readFileSync(yol);
      assert.equal(dosya.toString("latin1", 8, 12), "WEBP", yol);
      assert.ok(dosya.length < sinir, `${yol}: ${dosya.length} bayt`);
    }
    assert.ok(kapak.anlatim.length > 30 && kapak.etiketler.length > 0);
  }
});

test("ilerleme yalnız gerçek kayıtlardan hesaplanır", () => {
  assert.equal(egitimDurumu(cpp, null).durum, "yeni");
  assert.equal(egitimDurumu(cpp, null).siradaki, cpp.dersler[0]);
  // Yalnız açmak dersi tamamlamaz (K34); eğitim devam ediyor sayılır.
  const d = egitimDurumu(cpp, kayit([], [FOR.id]));
  assert.deepEqual([d.durum, d.biten.size, d.kaldigi], ["devam", 0, true]);
  assert.equal(d.siradaki, FOR);
  // Son açılan ders bittiyse ondan sonraki eksik ders önerilir.
  const b = egitimDurumu(cpp, kayit([FOR.id], [FOR.id]));
  assert.equal(b.siradaki, cpp.dersler[cpp.dersler.indexOf(FOR) + 1]);
  assert.equal(b.kaldigi, false);
  const t = egitimDurumu(cpp, kayit(cpp.dersler.map((l) => l.id)));
  assert.equal(t.durum, "tamam");
  // Başka eğitimin ya da artık bulunmayan bir dersin kaydı sayılmaz.
  assert.equal(
    egitimDurumu(cpp, kayit(["asm8086.a04-add", "cpp.eski"])).durum,
    "yeni",
  );
  assert.equal(
    sonEgitim(EGITIMLER, kayit([], [FOR.id, "asm8086.a04-add"])).id,
    "asm8086",
  );
  assert.equal(sonEgitim(EGITIMLER, null), null);
});

test("harita bağları müfredattandır ve bütün modüller yerleşir", () => {
  const kimlikler = new Set(CATALOG.map((l) => l.id));
  for (const [id, on] of Object.entries(harita))
    for (const x of [id, ...on]) assert.ok(kimlikler.has(x), x);
  for (const e of EGITIMLER)
    for (const g of [300, 700, 1150, 1600]) {
      const y = yerlestir(e.moduller, g);
      assert.equal(y.yerler.length, e.moduller.length);
      for (const p of y.yerler)
        assert.ok(p.x >= 0 && p.x + y.en <= g + 0.5, `${e.id} ${g}`);
      const dolu = new Set(y.yerler.map((p) => `${p.satir}|${p.sutun}`));
      assert.equal(dolu.size, e.moduller.length);
      // Ok tuşlarıyla her modüle ulaşılır.
      const gorulen = new Set([e.moduller[0].kod]);
      for (const kod of gorulen)
        for (const t of ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"]) {
          const k = komsuModul(y, kod, t);
          if (k) gorulen.add(k.kod);
        }
      assert.equal(gorulen.size, e.moduller.length);
    }
  const m = FOR.module.code;
  const { once } = modulBaglari(
    cpp,
    cpp.moduller.find((x) => x.kod === m),
    harita,
  );
  assert.ok(once.length > 0);
});

test("ders panelleri anlatım sütununu 480 pikselin altına sıkıştırmaz", () => {
  const p = { sol: 0, sag: 0, solAcik: true, sagAcik: true };
  const buyuk = { ...p, sol: 420, sag: 760 };
  for (const duzen of [p, buyuk])
    for (let g = 320; g <= 3840; g += 17) {
      const d = dersDuzeni(g, duzen, true, false);
      if (d.tur === "genis" || d.sag > 0)
        assert.ok(g - d.sol - d.sag >= DERS_OLCU.orta, `${g}`);
      if (d.sol) assert.ok(d.sol <= d.solEnCok && d.sol >= DERS_OLCU.sol.enAz);
      if (d.sag) assert.ok(d.sag <= d.sagEnCok && d.sag >= DERS_OLCU.sag.enAz);
    }
  assert.equal(dersDuzeni(1864, p, true, false).tur, "genis");
  const odak = dersDuzeni(1864, p, true, true);
  assert.deepEqual([odak.sol, odak.sag], [0, 0]);
  assert.equal(dersDuzeni(1864, p, false, false).sag, 0);
});

test("dersten geri dönüş, geldiğin bölüme ya da eğitim merkezinedir", () => {
  const merkez = { egitim: "cpp", bolum: "dersler" };
  assert.deepEqual(dersinUstu(FOR, {}), merkez);
  assert.deepEqual(
    dersinUstu(FOR, { egitim: "tsql", bolum: "pratik" }),
    merkez,
  );
  assert.deepEqual(dersinUstu(FOR, { bolum: "yanlislar" }), {
    bolum: "yanlislar",
  });
  assert.deepEqual(dersinUstu(FOR, { egitim: "cpp", bolum: "yanlislar" }), {
    egitim: "cpp",
    bolum: "yanlislar",
  });
});

test("merkez ayrı bir sayfadır; sekme değişikliği adım değildir", () => {
  const v = { screen: "lessons", egitim: "cpp" };
  assert.notEqual(sayfa(v), sayfa({ screen: "lessons" }));
  assert.equal(sayfa({ ...v, sekme: "harita" }), sayfa({ ...v }));
  assert.notEqual(sayfa({ ...v, bolum: "pratik" }), sayfa(v));
  assert.notEqual(sayfa({ screen: "lessons", egitim: "asm8086" }), sayfa(v));
});

test("panel ayarı eski profilde varsayılana döner, bozuk değer atılır", () => {
  const eski = structuredClone(toDocument(DEFAULT_SETTINGS));
  delete eski.layout.ders;
  assert.deepEqual(
    normalizeSettings(eski).layout.ders,
    DEFAULT_SETTINGS.layout.ders,
  );
  const bozuk = structuredClone(toDocument(DEFAULT_SETTINGS));
  bozuk.layout.ders = { sol: "x", sag: -5, solAcik: 1, sagAcik: false };
  const n = normalizeSettings(bozuk).layout.ders;
  assert.deepEqual(n, { ...DEFAULT_SETTINGS.layout.ders, sagAcik: false });
});

test("her C++ izlemesinin adı var ve örnekler dersle tutarlı", async () => {
  for (const m of CATALOG) {
    const l = await m.load();
    const o = dersOrnekleri(l, m);
    assert.equal(new Set(o.map((x) => x.id)).size, o.length, m.id);
    assert.equal(new Set(o.map((x) => x.ad)).size, o.length, m.id);
    if (m.course.id === "cpp" && l.trace) assert.ok(IZ_ADLARI[m.id], m.id);
    if (l.demo || l.trace || l.sahne || l.betik) {
      const i = ilkOrnek(o);
      assert.ok(i.iz || i.demo || i.sorgu || i.betik, m.id);
    }
    for (const s of l.intro.filter((x) => x.izleme)) {
      const iz = bolumIzi(s);
      assert.equal(iz.code, s.code);
      assert.deepEqual(iz.steps.at(-1).out, s.output, s.heading);
      for (const a of iz.steps)
        assert.ok(a.line === null || iz.code[a.line]?.trim(), s.heading);
    }
    for (const x of o.filter((y) => y.iz))
      for (const satir of x.iz.code)
        assert.equal(
          kodParcalari(satir, "cpp")
            .map((p) => p.t)
            .join(""),
          satir,
        );
  }
});

test("for dersi üç turlu örnekle açılır; akış şeması aynı kodu izler", async () => {
  const o = ilkOrnek(dersOrnekleri(await FOR.load(), FOR));
  assert.equal(o.ad, "for satırının üç bölümü");
  const a = akisCikar(o.iz);
  assert.deepEqual(
    [a.tur, a.baslangic, a.kosul, a.guncelleme],
    ["for", "int i = 1", "i <= 3", "i++"],
  );
  const bilgi = izBilgisi(o.iz);
  const adim = (i) => akisAdimi(a, o.iz, bilgi, i);
  assert.deepEqual(adim(0), []);
  assert.deepEqual(adim(1), ["baslangic", "kosul", "evet"]);
  assert.deepEqual(adim(2), ["govde"]);
  assert.deepEqual(adim(3), ["guncelleme", "kosul", "evet"]);
  assert.deepEqual(adim(7), ["guncelleme", "kosul", "hayir"]);
});

test("turu yarıda kesen ya da iç içe döngüde yanıltıcı şema çizilmez", () => {
  const t = (...code) => ({ code, vars: [], steps: [] });
  assert.equal(
    akisCikar(t("while (true) {", "  if (x) break;", "}", "return 0;")),
    null,
  );
  assert.equal(
    akisCikar(
      t(
        "for (int i = 0; i < 2; i++) {",
        "  for (int j = 0; j < 2; j++) {",
        "  }",
        "}",
      ),
    ),
    null,
  );
});

test("ders stilleri yalnız ortak girişten yüklenir; sıra ekrandan ekrana değişmez", () => {
  const kok = new URL("../../src/", import.meta.url);
  const kacak = readdirSync(kok, { recursive: true })
    .filter((f) => /\.(tsx?|css)$/.test(f) && !f.endsWith("dersler.css"))
    .filter((f) =>
      /import\s+"[^"]*\/(lessons|egitim)\.css"/.test(
        readFileSync(new URL(f.replaceAll("\\", "/"), kok), "utf8"),
      ),
    );
  assert.deepEqual(kacak, []);
  const giris = readFileSync(new URL("lessons/dersler.css", kok), "utf8");
  assert.ok(
    giris.indexOf('@import "./lessons.css"') <
      giris.indexOf('@import "./egitim.css"'),
  );
});

test("izlemede görünmeyen değişken 'henüz yok' ya da 'değişti' diye anlatılmaz", () => {
  const adimlar = [{}, { a: "0" }, { p: "3" }, { a: "0" }, { a: "3" }].map(
    (vars) => ({ vars }),
  );
  const durum = (i, ad) => Object.values(degiskenDurumu(adimlar, i, ad));
  assert.deepEqual(durum(0, "a"), ["–", "henüz yok", false]);
  assert.deepEqual(durum(1, "a"), ["henüz yok", "0", true]);
  assert.deepEqual(durum(2, "a"), ["0", "burada yok", false]);
  assert.deepEqual(durum(2, "p"), ["henüz yok", "3", true]);
  assert.deepEqual(durum(3, "a"), ["burada yok", "0", false]);
  assert.deepEqual(durum(4, "a"), ["0", "3", true]);
});

test("ders bağları iki yönde tutarlıdır; ders kendine bağlanmaz", () => {
  let bagsiz = 0;
  for (const e of EGITIMLER) {
    for (const l of e.dersler) {
      const b = dersBaglari(e.dersler, l.id, harita, Number.POSITIVE_INFINITY);
      assert.ok(![...b.once, ...b.sonra].includes(l), l.id);
      for (const o of b.once)
        assert.ok(
          dersBaglari(e.dersler, o.id, harita, 999).sonra.includes(l),
          `${o.id} -> ${l.id}`,
        );
      if (!b.once.length && !b.sonra.length) bagsiz++;
      assert.ok(dersBaglari(e.dersler, l.id, harita).sonra.length <= 4);
    }
  }
  assert.ok(bagsiz <= 9, `bağsız ders: ${bagsiz}`);
});

test("harita eksik hazırlık derslerini ve kullanıldığı işleri doğru seçer", () => {
  const ders = (...l) => l.map((id) => ({ id }));
  const butun = ders("a", "b", "c", "d", "e");
  const on = { d: ["a", "b", "c"], e: ["d", "b"] };
  const kimlik = (l) => l.map((x) => x.id);
  // Modülün kendi dersi (d) ve tamamlanan ders (a) listede yer almaz; yinelenen ders bir kez yazılır.
  assert.deepEqual(
    kimlik(eksikOnDersler(butun, ders("d", "e"), on, new Set(["a"]))),
    ["b", "c"],
  );
  assert.deepEqual(kimlik(eksikOnDersler(butun, ders("d"), on, new Set(), 2)), [
    "a",
    "b",
  ]);
  assert.deepEqual(eksikOnDersler(butun, ders("a"), on, new Set()), []);
  const isler = [
    { id: "bir", dersler: ["d"] },
    { id: "yok", dersler: ["a"] },
    { id: "iki", dersler: ["d", "e"] },
  ];
  assert.deepEqual(kimlik(kullananlar(isler, ders("d", "e"))), ["iki", "bir"]);
  assert.deepEqual(kimlik(kullananlar(isler, ders("d", "e"), 1)), ["iki"]);
});
