// 0.7.7C: C++ proje değerlendirmesi. Beklenen sonuçlar burada görev metninden yazılmış ayrı bir
// hesapla (oracle) doğrulanır; örnek çözüm ve bozuk kopyaları gerçek derleyiciyle
// tools/egitim/cpp-degerlendirme.mjs dener. Buradaki çalıştırıcılar sahtedir.
import assert from "node:assert/strict";
import { test } from "node:test";
import { loadProject, PROJECTS } from "../../src/projects/catalog.ts";
import {
  CppDegerlendirici,
  SURE_ASIMI_EN_COK,
} from "../../src/projects/cpp/degerlendir.ts";
import {
  GOSTERILEN_SATIR,
  ilkFark,
  satirFarklari,
} from "../../src/projects/cpp/karsilastir.ts";
import { CPP_DEGERLENDIRME } from "../../src/projects/cpp/senaryolar.ts";

// ------------------------------------------------------------------ bağımsız hesap
/** Para BigInt kesirle hesaplanır; yuvarlama yalnız tanımdan (yarım yukarı) gelir. */
const yuvarla = (pay, payda) => {
  const t = pay / payda;
  return (pay % payda) * 2n >= payda ? t + 1n : t;
};
const tl = (k) => `${k / 100n}.${String(k % 100n).padStart(2, "0")} TL`;

function market(girdi) {
  const p = girdi.split(/\s+/).filter(Boolean);
  if (!/^-?\d+$/.test(p[0] ?? "")) return [null, 1];
  const n = Number(p[0]);
  if (n < 1 || n > 50) return [["Ürün sayısı 1 ile 50 arasında olmalı."], 1];
  const y = [];
  let ara = 0n;
  for (let i = 0; i < n; i++) {
    const [ad, adet, fiyat] = p.slice(1 + i * 3, 4 + i * 3);
    if (fiyat === undefined) {
      y.push(`Eksik ürün satırı: ${i + 1}. ürün okunamadı.`);
      break;
    }
    if (!/^\d+$/.test(adet) || Number(adet) < 1 || Number(adet) > 1000) {
      y.push(`Geçersiz adet: ${ad}`);
      continue;
    }
    const f = /^(\d+)(?:\.(\d{1,2}))?$/.exec(fiyat);
    const k = f
      ? BigInt(f[1]) * 100n + BigInt((f[2] ?? "").padEnd(2, "0"))
      : 0n;
    if (k < 1n || k > 10_000_000n) {
      y.push(`Geçersiz fiyat: ${ad}`);
      continue;
    }
    ara += k * BigInt(adet);
    y.push(`${ad} x${adet} = ${tl(k * BigInt(adet))}`);
  }
  const ind = ara >= 50_000n ? yuvarla(ara, 10n) : 0n;
  const kdv = yuvarla(ara - ind, 5n);
  y.push(`Ara toplam: ${tl(ara)}`, `İndirim: ${tl(ind)}`);
  y.push(`KDV (%20): ${tl(kdv)}`, `Genel toplam: ${tl(ara - ind + kdv)}`);
  return [y, 0];
}

function notlar(girdi) {
  const p = girdi.split(/\s+/).filter(Boolean);
  const n = Number(p[0] ?? "x");
  if (!Number.isInteger(n) || n < 1 || n > 100) return [null, 1];
  const y = [];
  const iyi = [];
  for (let i = 0; i < n; i++) {
    const [ad, v, f] = p.slice(1 + i * 3, 4 + i * 3);
    if (f === undefined) return [[...y, `${i + 1}. öğrenci okunamadı.`], 1];
    if ([v, f].some((x) => Number(x) < 0 || Number(x) > 100))
      y.push(`${ad}: notlar 0 ile 100 arasında olmalı, kayıt atlandı.`);
    else iyi.push([ad, (Number(v) * 40 + Number(f) * 60) / 100]);
  }
  if (!iyi.length) return [[...y, "Geçerli öğrenci yok."], 1];
  const harf = (o) =>
    [
      [85, "A"],
      [70, "B"],
      [55, "C"],
      [45, "D"],
      [0, "F"],
    ].find(([e]) => o >= e)[1];
  for (const [ad, o] of iyi)
    y.push(`${ad}: ortalama ${o.toFixed(1)}, harf ${harf(o)}`);
  const onda = iyi.reduce((t, [, o]) => t + BigInt(Math.round(o * 10)), 0n);
  const s = yuvarla(onda, BigInt(iyi.length));
  y.push(`Sınıf ortalaması: ${s / 10n}.${s % 10n}`);
  y.push(`Kayıt yazıldı: ${iyi.length} öğrenci`);
  y.push(`Geri okundu: ${iyi.length} öğrenci, veriler aynı`);
  y.push(
    `Bozuk kayıt denemesi: kayıt 2 okunamadı; önceki ${iyi.length} kayıt korunuyor`,
  );
  return [y, 0];
}

function envanter(girdi) {
  const y = [];
  const stok = {};
  for (const s of girdi.split("\n").slice(0, 200)) {
    const [k, ad, m] = s.split(/\s+/).filter(Boolean);
    if (!k) continue;
    if (k === "rapor") {
      const adlar = Object.keys(stok).sort((a, b) =>
        Buffer.compare(Buffer.from(a), Buffer.from(b)),
      );
      y.push("Rapor:", ...adlar.map((a) => `${a}: ${stok[a]}`));
      y.push(
        `Toplam ürün çeşidi: ${adlar.length}, toplam adet: ${adlar.reduce((t, a) => t + stok[a], 0)}`,
      );
    } else if (!ad) y.push("Hata: ürün adı eksik");
    else if (k === "ara")
      y.push(ad in stok ? `${ad}: ${stok[ad]}` : `Bulunamadı: ${ad}`);
    else if (k !== "ekle" && k !== "cikar")
      y.push(`Hata: bilinmeyen komut: ${k}`);
    else if (!/^\d{1,6}$/.test(m ?? "") || +m < 1 || +m > 100_000)
      y.push(`Hata: ${ad} için geçersiz miktar`);
    else if (k === "ekle") {
      const yeni = (stok[ad] ?? 0) + +m;
      if (yeni > 1_000_000) y.push(`Hata: ${ad} için stok üst sınırı aşılır`);
      else {
        stok[ad] = yeni;
        y.push(`Eklendi: ${ad} (${m})`);
      }
    } else if (!(ad in stok)) y.push(`Hata: ${ad} envanterde yok`);
    else if (+m > stok[ad])
      y.push(`Hata: ${ad} için stok yetersiz (${stok[ad]} var, ${m} istendi)`);
    else {
      stok[ad] -= +m;
      y.push(`Çıkarıldı: ${ad} (${m}), kalan ${stok[ad]}`);
    }
  }
  return [y, 0];
}

const HESAP = {
  "cpp.proje.market-fisi": market,
  "cpp.proje.ogrenci-notlari": notlar,
  "cpp.proje.envanter": envanter,
};

test("C++ senaryoları: beklenen sonuçlar bağımsız hesapla aynı", () => {
  for (const [id, d] of Object.entries(CPP_DEGERLENDIRME))
    for (const s of d.senaryolar) {
      const [y, kod] = HESAP[id](s.girdi);
      assert.equal(s.cikis, kod, `${id} ${s.id}`);
      if (s.cikti === null) assert.equal(y, null, `${id} ${s.id}`);
      else
        assert.equal(s.cikti, y.map((x) => `${x}\n`).join(""), `${id} ${s.id}`);
    }
});

test("C++ senaryoları: her proje, tür ve gereksinim kapsanır", async () => {
  const cpp = PROJECTS.filter((p) => p.language === "cpp");
  for (const meta of cpp) {
    const p = await loadProject(meta.id);
    const d = CPP_DEGERLENDIRME[meta.id];
    assert.ok(d, meta.id);
    const ids = d.senaryolar.map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const t of ["normal", "sınır", "geçersiz", "eksik", "türkçe"])
      assert.ok(
        d.senaryolar.some((s) => s.tur === t),
        `${meta.id} ${t}`,
      );
    assert.ok(d.senaryolar.some((s) => s.gizli));
    assert.ok(d.senaryolar.some((s) => !s.gizli));
    const gercek = p.requirements.map((r) => r.id);
    const kapsanan = new Set([
      ...d.senaryolar.flatMap((s) => s.gereksinimler),
      ...d.insan.map((i) => i.gereksinim),
    ]);
    assert.deepEqual([...kapsanan].sort(), gercek);
    for (const s of d.senaryolar) {
      assert.ok(s.ipuclari.length >= 1, s.id);
      // İpucu çözüm satırı içermez.
      for (const i of s.ipuclari) assert.ok(!/[;{}]\s*$/.test(i), i);
    }
  }
});

// ------------------------------------------------------------------ karşılaştırma
test("karşılaştırma: satır sonu biçimi önemsiz, içerik farkı açıklanır", () => {
  const b = { cikti: "Çay: 5\nSon\n" };
  assert.equal(ilkFark(b, "Çay: 5\r\nSon\r\n"), null);
  assert.equal(ilkFark(b, "Çay: 5\nSon"), null);
  assert.equal(ilkFark(b, "C\u0327ay: 5\nSon\n"), null, "ayrık ç");
  const neden = (g) => ilkFark(b, g);
  assert.match(neden("Çay: 5 \nSon\n").neden, /sonunda fazladan boşluk/);
  assert.match(neden("Çay:5\nSon\n").neden, /boşluklar/);
  assert.match(neden("ÇAY: 5\nSon\n").neden, /büyük-küçük/);
  assert.match(neden("Çay: 6\nSon\n").neden, /sayı farklı/);
  assert.match(neden("\uFFFDay: 5\nSon\n").neden, /UTF-8/);
  assert.deepEqual(
    [neden("Çay: 5\n").satir, neden("Çay: 5\n").gercek],
    [2, null],
  );
  assert.equal(neden("Çay: 5\nSon\n\n").beklenen, null);
  assert.equal(neden("").satir, 1);
  assert.equal(ilkFark({ cikti: "" }, ""), null);
});

test("karşılaştırma: tolerans yalnız istenirse ve yalnız sayılara uygulanır", () => {
  assert.ok(ilkFark({ cikti: "Ort: 3.33\n" }, "Ort: 3.34\n"));
  const t = { cikti: "Ort: 3.33\n", tolerans: 0.01 };
  assert.equal(ilkFark(t, "Ort: 3.34\n"), null);
  assert.ok(ilkFark(t, "Ort: 3.35\n"));
  assert.ok(ilkFark(t, "ort: 3.33\n"));
  assert.ok(ilkFark(t, "Ort: 3.33 4\n"));
});

test("karşılaştırma: belgelenmemiş ileti serbest ama boş olamaz", () => {
  assert.equal(ilkFark({ cikti: null }, "hata\n"), null);
  assert.ok(ilkFark({ cikti: null }, " \n"));
  const s = { cikti: "a\nb\n", serbest: [2] };
  assert.equal(ilkFark(s, "a\nbaşka\n"), null);
  assert.ok(ilkFark(s, "a\n\n"));
});

test("karşılaştırma: ileti std::cerr ile yazılabilir, sonuç satırı yazılamaz", () => {
  assert.equal(ilkFark({ cikti: null }, "", "Sayı okunamadı.\n"), null);
  assert.ok(ilkFark({ cikti: null }, "", " \n"));
  const f = ilkFark({ cikti: "a\nb\n" }, "a\n", "b\r\n");
  assert.equal(f.satir, 2);
  assert.match(f.neden, /std::cerr/);
});

test("satır farkları: eksik satır sonraki doğru satırları kaydırmaz", () => {
  const isaret = (l) => l.map((x) => (x.farkli ? "≠" : "=")).join("");
  const f = satirFarklari({ cikti: "a\nb\nc\nd\n" }, "a\r\nc\nd\ne\n");
  assert.equal(isaret(f.beklenen), "=≠==");
  assert.equal(isaret(f.gercek), "===≠");
  const s = satirFarklari({ cikti: "a\nb\n", serbest: [2] }, "a\nbaşka\n");
  assert.equal(isaret(s.gercek), "==");
  assert.equal(isaret(satirFarklari({ cikti: null }, "x\n").gercek), "=");
  const uzun = satirFarklari({ cikti: "x\n" }, "x\n".repeat(5000));
  assert.equal(uzun.gercek.length, GOSTERILEN_SATIR);
  assert.equal(uzun.kesilen, 5000 - GOSTERILEN_SATIR);
});

// ------------------------------------------------------------------ yönetici
const derleme = (ek = {}) => ({
  oturum: 1,
  istek: 1,
  basarili: true,
  durum: "bitti",
  tanilar: [],
  hamTani: "",
  sureMs: 1,
  ...ek,
});
const calisma = (stdout, ek = {}) => ({
  oturum: 1,
  istek: 2,
  durum: "bitti",
  cikis: 0,
  stdout,
  stderr: "",
  sureMs: 1,
  tepeBellek: 1,
  ...ek,
});
const ID = "cpp.proje.market-fisi";
const T = CPP_DEGERLENDIRME[ID];
/** Doğru cevapları bağımsız hesaptan veren sahte çalıştırıcı. */
const dogru = (ek = {}) => ({
  derle: async () => derleme(),
  calistir: async (g) => {
    const [y, cikis] = market(g);
    return calisma((y ?? ["hata"]).map((x) => `${x}\r\n`).join(""), { cikis });
  },
  iptal() {},
  ...ek,
});

test("değerlendirme: doğru program geçer, insan ölçütü geçti sayılmaz", async () => {
  const adim = [];
  const r = await new CppDegerlendirici().run(ID, T, dogru(), "full", (b, t) =>
    adim.push([b, t]),
  );
  assert.equal(r.status, "passed");
  assert.deepEqual(
    [r.passed, r.total],
    [T.senaryolar.length, T.senaryolar.length],
  );
  assert.ok(r.requirements.every((x) => x.passed));
  assert.ok(!r.requirements.some((x) => x.id === "g4"));
  assert.equal(r.insan[0].gereksinim, "g4");
  assert.match(r.message, /kanıtlamaz/);
  assert.match(r.message, /otomatik doğrulanamaz/);
  assert.deepEqual(adim.at(-1), [r.total, r.total]);
});

test("değerlendirme: yanlış sonuç gereksinime bağlanır, gizli veri sızmaz", async () => {
  const k = dogru();
  const asil = k.calistir;
  k.calistir = async (g) => {
    const c = await asil(g);
    return {
      ...c,
      stdout: c.stdout.replace(/İndirim: .*/, "İndirim: 0.00 TL"),
    };
  };
  const r = await new CppDegerlendirici().run(ID, T, k, "full");
  assert.equal(r.status, "failed");
  assert.equal(r.requirements.find((x) => x.id === "g5").passed, false);
  assert.equal(r.requirements.find((x) => x.id === "g1").passed, true);
  const acik = r.cases.find((c) => c.id === "tam-esik");
  assert.equal(acik.fark.beklenen, "İndirim: 50.00 TL");
  assert.ok(acik.ipuclari.length);
  const gizli = r.cases.find((c) => c.id === "buyuk-tutar");
  assert.equal(gizli.passed, false);
  assert.equal(acik.tur, "cikti");
  assert.ok(acik.gercek.some((x) => x.farkli));
  for (const a of ["fark", "girdi", "beklenen", "gercek", "kesilen"])
    assert.ok(!(a in gizli), a);
  assert.ok(!JSON.stringify(gizli.failures).includes("100000"));
});

test("değerlendirme: çıkış kodu, çökme ve sınırlar ayrı açıklanır", async () => {
  const mesaj = async (ek) => {
    const k = dogru();
    const asil = k.calistir;
    k.calistir = async (g) => ({ ...(await asil(g)), ...ek });
    const r = await new CppDegerlendirici().run(ID, T, k, "examples");
    return `${r.cases[0].tur}: ${r.cases[0].failures[0].message}`;
  };
  assert.match(await mesaj({ cikis: 3 }), /^kod: .*0 yerine 3/);
  assert.match(
    await mesaj({ cikis: 0xc0000005, stdout: "" }),
    /^calisma: .*çöktü/,
  );
  assert.match(
    await mesaj({ durum: "ciktiSiniri" }),
    /^sinir: .*çok fazla çıktı/,
  );
});

test("değerlendirme: süre aşımı kalan durumları durdurur, gereksinim sonucu vermez", async () => {
  let n = 0;
  const k = dogru({
    calistir: async () => {
      n++;
      return calisma("", { durum: "zamanAsimi", cikis: 1 });
    },
  });
  const r = await new CppDegerlendirici().run(ID, T, k, "full");
  assert.equal(r.status, "timeout");
  assert.equal(n, SURE_ASIMI_EN_COK);
  assert.deepEqual(r.requirements, []);
});

test("değerlendirme: derleme hatasında program çalıştırılmaz", async () => {
  const k = dogru({
    derle: async () =>
      derleme({
        basarili: false,
        tanilar: [
          {
            tur: "hata",
            satir: 3,
            sutun: 1,
            ileti: "expected ';' after expression",
            secenek: null,
            kaynak: "derleyici",
          },
        ],
      }),
    calistir: () => assert.fail("çalıştırılmamalı"),
  });
  const r = await new CppDegerlendirici().run(ID, T, k, "full");
  assert.equal(r.status, "error");
  assert.equal(r.problems[0].line, 3);
  assert.match(r.problems[0].message, /Noktalı virgül/);
});

test("değerlendirme: iptal ve yeniden başlatma eski sonucu atar", async () => {
  const e = new CppDegerlendirici();
  let birak;
  let iptal = 0;
  const yavas = dogru({
    calistir: () => new Promise((r) => (birak = r)),
    iptal: () => iptal++,
  });
  const ilk = e.run(ID, T, yavas, "full");
  await new Promise((r) => setTimeout(r, 5));
  const ikinci = e.run(ID, T, dogru(), "full");
  birak(calisma("geç gelen yanıt"));
  const [a, b] = await Promise.all([ilk, ikinci]);
  assert.equal(iptal, 1);
  assert.equal(a.status, "cancelled");
  assert.deepEqual([a.cases, a.requirements], [[], []]);
  assert.equal(b.status, "passed");
  e.cancel();
  assert.equal((await e.run(ID, T, dogru(), "examples")).status, "passed");
});

test("değerlendirme: kapalı kod çalıştırma hatası olduğu gibi gösterilir", async () => {
  const k = dogru({
    derle: async () => {
      throw { tur: "kapali", mesaj: "C++ kod çalıştırma henüz açılmadı." };
    },
  });
  const r = await new CppDegerlendirici().run(ID, T, k, "full");
  assert.deepEqual(
    [r.status, r.message],
    ["error", "C++ kod çalıştırma henüz açılmadı."],
  );
});
