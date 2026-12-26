// HTML ve CSS müfredatını ve üretim durumunu derslerden üretir (0.9.5). Hedefler, ön bilgi, süre ve kaynaklar
// ders dosyalarında bir kez yazılır; müfredat onlardan geri kalamaz. Çalıştırma: node tools/egitim/web-mufredat.mjs
// Ardından node tools/egitim/dizin.mjs çalıştırılır.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const al = (p) => import(pathToFileURL(join(ROOT, "apps/desktop/src", p)).href);
const { CATALOG } = await al("lessons/catalog.ts");
const { BILGI } = await al("lessons/web/ortak.ts");
const { PROJELER } = await al("weblab/projeler.ts");

const AMAC = {
  W00: "Bir sayfanın iskeletini, metnini, bağlantılarını ve resimlerini yazmak.",
  W01: "Bilgiyi listeye ve tabloya koymak, sayfanın bölümlerine anlam vermek.",
  W02: "Kullanıcıdan bilgi almak ve yanlış bilgiyi anlaşılır biçimde bildirmek.",
  W03: "Öğeleri seçip biçimlendirmek ve çakışan kurallardan hangisinin uygulandığını bilmek.",
  W04: "Kutunun kapladığı yeri hesaplamak ve gösterim biçimini seçmek.",
  W05: "Öğeleri satır, sütun ve katman olarak yerleştirmek.",
  W06: "Sayfayı her genişliğe uydurmak ve hareketi ölçülü kullanmak.",
  W07: "Üç dili birlikte kullanmak ve sonucu denetlemek.",
  W10: "Sayfanın tarayıcıya nasıl ulaştığını, belge bilgilerini ve dosya yollarını anlamak.",
  W11: "Metin parçalarına, listelere ve tablo hücrelerine doğru anlamı vermek.",
  W12: "Her bilgi için uygun form denetimini seçmek ve veriyi doğru göndermek.",
  W13: "Açılır bölüm, pencere, medya, çizim ve uyarlanan resim eklemek.",
  W14: "Sayfayı herkes için kullanılır, bulunur ve düzenli dosyalı hâle getirmek.",
  W20: "Öğeleri ilişkisine, niteliğine ve durumuna göre seçip kural önceliğini hesaplamak.",
  W21: "Renk, arka plan, yazı ve birimleri okunabilirliği koruyarak kullanmak.",
  W22: "Kutunun sınırlarını, çerçevesini, taşmasını ve görünürlüğünü denetlemek.",
  W23: "Flexbox ve grid'de boşluğun nasıl dağıldığını hesaplamak, katman sorununu çözmek.",
  W24: "Dar ekrandan başlayıp ekrana ve kapsayıcıya göre genişleyen yerleşim yazmak.",
  W25: "Değişken, dönüşüm, animasyon ve temayla bütün bir sayfayı erişilebilir kurmak.",
};
const SINIR = {
  Temel:
    "Sayfa yapısı, metin, form, seçiciler, renk ve yazı. Yerleşim ve betik yok.",
  Orta: "Medya ve çizim öğeleri, kutu modeli, flexbox, grid, konumlandırma ve duyarlı tasarım.",
  İleri:
    "Erişilebilir ve bütün sayfalar, değişkenler, animasyon, tema; üç dilin birlikte kullanımı.",
};
/** 0.9.6 ile eklenen modüller. */
const YENI = /^W[12]/;
const sade = (s) =>
  s
    .toLocaleLowerCase("tr")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const dersler = CATALOG.filter((m) => m.course.id === "web");
const seviyeler = [];
const konular = {};
const konuId = new Map();
for (const m of dersler) {
  const c = await m.load();
  konuId.set(m.id, c.topic);
  const b = BILGI[m.id];
  let s = seviyeler.find((x) => x.baslik === m.level);
  if (!s) {
    s = {
      id: `web.${sade(m.level).replace("i̇", "i")}`,
      baslik: m.level,
      sinir: SINIR[m.level],
      moduller: [],
    };
    seviyeler.push(s);
  }
  let mod = s.moduller.find((x) => x.kod === m.module.code);
  if (!mod) {
    mod = {
      id: `web.${m.module.code}`,
      kod: m.module.code,
      baslik: m.module.title,
      amac: AMAC[m.module.code],
      konular: [],
    };
    s.moduller.push(mod);
  }
  mod.konular.push({
    id: c.topic,
    baslik: m.title,
    hedefler: b.hedefler,
    onBilgi: b.onBilgi.map((x) => konuId.get(x) ?? x),
    ilgiliOnceki: [],
    zorluk: b.zorluk,
    sureDk: b.sure,
    uygulamaTurleri: ["kavram", "olcu", "eksik-kod"],
    kaynaklar: c.sources.map((k) => ({
      kaynak: "mdn-web",
      bolum: k.url.replace("https://developer.mozilla.org/en-US/docs/", ""),
    })),
    altBasliklar: [...c.intro, ...c.details].map((x, i) => ({
      id: `${c.topic}.${String(i + 1).padStart(2, "0")}`,
      baslik: x.heading,
    })),
    uygulamaDersi: m.id,
  });
  konular[c.topic] = {
    asama: "test-ediliyor",
    icerikSurumu: 1,
    teknikDogrulama: "tarayicida-olculdu",
    alistirma: "hazir",
    uygulamaDersi: m.id,
    sonDegisiklik: YENI.test(m.module.code) ? "2026-12-26" : "2026-12-25",
  };
}
const projeler = PROJELER.map((p) => ({
  id: `web.proje.${p.id}`,
  baslik: p.ad,
  duzey: p.duzey,
  gorev: p.senaryo,
  kabul: `${p.gorevler.length} görevin hepsi gerçek önizlemede ölçülerek sağlanır.`,
  gerekli: p.dersler.map((x) => konuId.get(x)),
  durum: "hazir",
  laboratuvar: true,
}));
const belge = {
  bicim: 1,
  dil: { id: "web", baslik: "HTML ve CSS", oncelikGrubu: 5 },
  kapsam:
    "Daha önce sayfa yazmamış kişi için HTML ve CSS temelleri. Örneklerdeki ve sorulardaki ölçü, renk ve öğe sayıları gerçek tarayıcıda (Edge) ölçülüp yazılanla karşılaştırılır.",
  standart: {
    ana: "HTML Living Standard ve CSS",
    ek: "Yalnız yaygın tarayıcıların hepsinde bulunan özellikler",
    derleyiciNotu:
      "Öğrencinin sayfası betik çalıştırmayan kısıtlı bir çerçevede gösterilir; JavaScript ayrı motorda çalışır.",
  },
  zorlukOlcegi: { 1: "Giriş", 2: "Kolay", 3: "Orta", 4: "Zor", 5: "İleri" },
  uygulamaTurleri: {
    kavram: "Kavram sorusu",
    olcu: "Tarayıcının sonucunu bulma",
    "eksik-kod": "Eksik kodu tamamlama",
  },
  seviyeler,
  birlesikUygulamalar: [],
  projeler,
  degisiklikler: [
    { tarih: "2026-12-25", aciklama: "0.9.5: ilk müfredat; 24 ders." },
    {
      tarih: "2026-12-26",
      aciklama: `0.9.6: HTML ve CSS ayrı yollara ayrıldı, ${dersler.filter((m) => YENI.test(m.module.code)).length} ders eklendi; toplam ${dersler.length}.`,
    },
  ],
};
writeFileSync(
  join(ROOT, "egitim/mufredat/web.json"),
  `${JSON.stringify(belge, null, 1)}\n`,
);

const durumYolu = join(ROOT, "egitim/EGITIM_DURUMU.json");
const ham = readFileSync(durumYolu, "utf8");
const durum = JSON.parse(ham);
durum.dogrulamaDurumlari["tarayicida-olculdu"] =
  "Örneklerin ve soruların ölçüleri gerçek tarayıcıda ölçüldü; bağımsız insan incelemesi yok";
durum.diller.web = { mufredat: "egitim/mufredat/web.json", konular };
durum.guncelleme = "2026-12-26";
durum.aktifGorev = {
  asama: "0.9.6",
  durum: "test-ediliyor",
  dil: "web",
  konu: "web.W10-W25",
  aciklama: `HTML ve CSS eğitimi yazıldı: ${dersler.length} ders ve web laboratuvarında ${projeler.length} proje. Bağımsız insan incelemesi bekliyor.`,
};
const metin = `${JSON.stringify(durum, null, 1)}\n`;
writeFileSync(
  durumYolu,
  ham.includes("\r\n") ? metin.replaceAll("\n", "\r\n") : metin,
);
console.log(`${dersler.length} ders, ${projeler.length} proje yazıldı.`);
