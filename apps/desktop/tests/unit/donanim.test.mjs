/** Sanal donanım laboratuvarının kuralları (0128). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { kayitOku, kayitYaz } from "../../src/donanim/kayit.ts";
import {
  ARIZALAR,
  acilis,
  eksikler,
  PARCALAR,
  toplamWatt,
  uyum,
  YERLER,
} from "../../src/donanim/parcalar.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { HATALAR, TAHMINLER } from "../../src/sorular/donanim.ts";

const IYI = {
  anakart: "ak-atx5",
  islemci: "is-am5",
  ram: "ram-5",
  depolama: "dp-nvme",
  ekran: "ek-buyuk",
  guc: "gk-850",
  kasa: "ks-buyuk",
};
const engeller = (s) => uyum(s).filter((x) => x.tur === "engel");

test("Uyumlu bilgisayar baştan sona açılır", () => {
  assert.deepEqual(uyum(IYI), []);
  assert.deepEqual(eksikler(IYI), []);
  assert.ok(acilis(IYI).every((x) => x.durum === "tamam"));
  assert.equal(toplamWatt(IYI), 50 + 105 + 10 + 10 + 320);
});

test("Her uyumsuzluk kendi parçasını gösterir ve açılış doğru adımda durur", () => {
  for (const [degisen, yerler, adim] of [
    [{ islemci: "is-am4" }, ["anakart", "islemci"], 1],
    [{ ram: "ram-4" }, ["anakart", "ram"], 2],
    [{ kasa: "ks-kucuk" }, ["anakart", "kasa"], null],
    [{ guc: "gk-450" }, ["ekran", "guc"], 0],
  ]) {
    const s = { ...IYI, ...degisen };
    assert.ok(
      engeller(s).some((x) => x.yerler.join() === yerler.join()),
      JSON.stringify(degisen),
    );
    const durdu = acilis(s).findIndex((x) => x.durum === "durdu");
    assert.equal(durdu, adim ?? -1, JSON.stringify(degisen));
  }
  // M.2 yuvası olmayan anakart ve görüntü birimi olmayan işlemci.
  const eski = {
    anakart: "ak-eski",
    islemci: "is-am4",
    ram: "ram-4",
    depolama: "dp-nvme",
    ekran: "ek-yok",
    guc: "gk-450",
    kasa: "ks-buyuk",
  };
  assert.deepEqual(
    engeller(eski).map((x) => x.yerler.join()),
    ["anakart,depolama", "islemci,ekran"],
  );
  assert.equal(
    acilis(eski).findIndex((x) => x.durum === "durdu"),
    3,
  );
  assert.equal(
    acilis({ ...eski, islemci: "is-am4g" }).findIndex(
      (x) => x.durum === "durdu",
    ),
    4,
  );
});

test("Boş seçim ilk adımda durur; bilinmeyen kayıt parça sayılmaz", () => {
  assert.equal(acilis({})[0].durum, "durdu");
  assert.equal(acilis({})[5].durum, "gelmedi");
  assert.equal(eksikler({ anakart: "yok-boyle" }).length, YERLER.length);
  assert.equal(new Set(PARCALAR.map((x) => x.id)).size, PARCALAR.length);
});

test("Arızaların yanıtı, belirleyici denemesi ve gerekçesi vardır", () => {
  for (const a of ARIZALAR) {
    assert.ok(a.secenekler[a.dogru], a.id);
    assert.ok(
      a.denemeler.some((d) => d.belirleyici),
      a.id,
    );
    assert.ok(a.neden.length > 60);
  }
});

test("Donanım kaydı profile göre ayrılır, bozuk ve tanınmayan değerler yok sayılır", () => {
  const m = new Map();
  const depo = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
  };
  const k = { secim: IYI, bulunan: [ARIZALAR[0].id] };
  assert.ok(kayitYaz("a", k, depo));
  assert.deepEqual(kayitOku("a", depo), k);
  assert.deepEqual(kayitOku("b", depo), { secim: {}, bulunan: [] });
  m.set(
    "donanim-kayit-a",
    JSON.stringify({
      secim: { ram: "yok", islemci: "ram-5" },
      bulunan: ["yok"],
    }),
  );
  assert.deepEqual(kayitOku("a", depo), { secim: {}, bulunan: [] });
  m.set("donanim-kayit-a", "{bozuk");
  assert.deepEqual(kayitOku("a", depo), { secim: {}, bulunan: [] });
  const dolu = {
    getItem: () => null,
    setItem: () => {
      throw new Error("dolu");
    },
  };
  assert.equal(kayitYaz("a", k, dolu), false);
});

/** Soru satırındaki “ad : değer” ya da “ad = değer” çiftleri; sayılar Türkçe yazımdan çevrilir. */
const oku = (kod) =>
  Object.fromEntries(
    kod.flatMap((s) => {
      const m = /^(.+?)\s*[:=]\s*(.+)$/.exec(s);
      const n = Number(
        /-?\d+(?:,\d+)?/.exec(m?.[2] ?? "")?.[0].replace(",", "."),
      );
      return m ? [[m[1].trim(), n]] : [];
    }),
  );
/** Alıştırmaların yanıtı, sorunun üretecinden bağımsız formülle yeniden bulunur. */
const HESAP = {
  "d00-parcalar": [
    (v) => v.Bellek,
    (v) => v["Boş yer"] - v["Bir dosya"] * v["Dosya sayısı"],
    (v) => v.Bellek - v["İşletim sistemi"] - v.Tarayıcı - v.Oyun,
  ],
  "d01-islemci": [
    (v) => v["Saat hızı"],
    (v) => v["Tek çekirdekte süre"] / v["Çekirdek sayısı"],
    (v) => (100 * v["Dolu olan"]) / v["İş parçacığı sayısı"],
  ],
  "d02-bellek": [
    (v) => v["Modül sayısı"] * v["Bir modül"],
    (v) =>
      Math.floor(
        ((v.Bellek - v["Sistem ve programlar"]) * 1000) / v["Bir sekme"],
      ),
    (v) => v.Sistem + v.Oyun + v.Tarayıcı - v.Bellek,
  ],
  "d03-depolama": [
    (v) => (v.Dosya * 1000) / v.Hız,
    (v) => v.Bağlantı / 8,
    (v) => v["Boş yer"] / v["Günlük video"],
  ],
  "d04-uyum": [
    (v) => v.İşlemci + v["Ekran kartı"] + v.Ötekiler,
    (v) => (v["Güç kaynağı"] * v.Hedef) / 100,
    (v) => v["Kasanın aldığı kart"] - v["Ekran kartı"],
  ],
  "d05-acilis": [
    null,
    (v) => v.UEFI + v["Sistem yükleme"] + v["Oturum hazırlığı"],
    (v) => Math.log2(v["Şüpheli kablo sayısı"]),
  ],
};

test("donanım dersleri: sayısal yanıtlar bağımsız hesapla aynı ve pozitif", async () => {
  const dersler = CATALOG.filter((m) => m.course.id === "donanim");
  assert.equal(dersler.length, Object.keys(HESAP).length);
  for (const m of dersler) {
    const g = (await m.load()).exercises.find((x) => x.id.endsWith("-cikti"));
    const gorulen = new Set();
    for (let tohum = 0; tohum < 400; tohum++) {
      const e = g.make(tohum);
      const i = Number(e.family.at(-1)) - 1;
      gorulen.add(i);
      const f = HESAP[m.id.slice("donanim.".length)][i];
      if (!f) continue;
      const yanit = Number(e.expected.join().replace(",", "."));
      assert.ok(
        Math.abs(f(oku(e.code)) - yanit) < 1e-9 && yanit > 0,
        `${m.id} ${tohum}: ${e.code.join(" | ")} → ${yanit}`,
      );
      for (const t of e.traps)
        assert.notDeepEqual(t.output, e.expected, `${m.id} ${tohum}`);
    }
    assert.equal(gorulen.size, 3, m.id);
  }
});

test("donanım soru bankası: güç, bit ve süre soruları bağımsız hesapla tutarlı", () => {
  const h = (id) => HATALAR.find((x) => x.id === `donanim.hata.${id}`);
  const t = (id) => TAHMINLER.find((x) => x.id === `donanim.tahmin.${id}`);
  const guc = oku(h("yetmeyen-guc").kod);
  const toplam = guc.İşlemci + guc["Ekran kartı"] + guc.Ötekiler;
  const [iyi, ...kotu] = h("yetmeyen-guc").duzeltmeler.map(
    (x) => toplam / oku([x])["Güç kaynağı"],
  );
  assert.ok(iyi <= 0.8 && kotu.every((x) => x > 0.8));
  const bit = oku(h("bit-bayt").kod);
  assert.equal(`${bit.Dosya / (bit.Bağlantı / 8)} saniye`, h("bit-bayt").sonuc);
  const g = oku(t("guc-toplami").kod);
  const oran =
    (100 * (g.İşlemci + g["Ekran kartı"] + g.Ötekiler)) / g["Güç kaynağı"];
  assert.equal(`%${Math.round(oran)}`, t("guc-toplami").secenekler[0]);
  const is = oku(t("bolunen-is").kod);
  assert.equal(
    `${is["Bölünemeyen bölüm"] + is["Bölünebilen bölüm"] / is.Çekirdek} saniye`,
    t("bolunen-is").secenekler[0],
  );
});
