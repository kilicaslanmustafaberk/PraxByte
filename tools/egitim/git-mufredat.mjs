// Git ve GitHub müfredatını ve üretim durumunu derslerden üretir (0.9.6). Hedefler, ön bilgi, süre ve kaynaklar
// ders dosyalarında bir kez yazılır; müfredat onlardan geri kalamaz. Çalıştırma: node tools/egitim/git-mufredat.mjs
// Ardından node tools/egitim/dizin.mjs çalıştırılır.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const al = (p) => import(pathToFileURL(join(ROOT, "apps/desktop/src", p)).href);
const { CATALOG } = await al("lessons/catalog.ts");
const { GOREVLER } = await al("gitdepo/gorevler.ts");
const { BILGI } = await al("lessons/git/ortak.ts");

const AMAC = {
  G00: "Git'in ve GitHub'ın ne olduğunu, komut satırının nasıl kullanıldığını öğrenmek.",
  G01: "Depo kurup değişiklikleri seçerek kaydetmek ve geçmişi okumak.",
  G02: "Yanlış değişikliği ya da commit'i doğru komutla geri almak.",
  G03: "Ayrı dalda çalışıp dalları birleştirmek ve çakışmayı çözmek.",
  G04: "Uzak depoya göndermek, oradan almak ve reddedilen push'u düzeltmek.",
  G06: "Projeyi sürüm, README ve lisansla yayına hazırlayıp sunmak.",
  G05: "Fork, pull request, ortak yazarlık ve gizli bilgi kurallarıyla birlikte çalışmak.",
};
const SINIR = {
  Temel: "Tek bilgisayarda, tek dalda çalışma. Uzak depo yalnız tanıtılır.",
  Orta: "Geri alma, dallar, birleştirme stash, rebase kavramı ve tek uzak depo. Etkileşimli rebase yok.",
  İleri: "GitHub üzerinde ortak çalışma. Actions ve kuruluş yönetimi yok.",
};
const sade = (s) =>
  s
    .toLocaleLowerCase("tr")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const dersler = CATALOG.filter((m) => m.course.id === "git");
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
      id: `git.${sade(m.level).replace("i̇", "i")}`,
      baslik: m.level,
      sinir: SINIR[m.level],
      moduller: [],
    };
    seviyeler.push(s);
  }
  let mod = s.moduller.find((x) => x.kod === m.module.code);
  if (!mod) {
    mod = {
      id: `git.${m.module.code}`,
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
      kaynak: k.url.includes("/book/") ? "pro-git" : k.url.includes("git-scm") ? "git-docs" : "github-docs",
      bolum: k.url.replace(/^https:\/\/(git-scm\.com|docs\.github\.com\/en)\//, ""),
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
    teknikDogrulama: "gercek-git-sinandi",
    alistirma: "hazir",
    uygulamaDersi: m.id,
    sonDegisiklik: "2026-12-26",
  };
}
const belge = {
  bicim: 1,
  dil: { id: "git", baslik: "Git ve GitHub", oncelikGrubu: 6 },
  kapsam:
    "Git'i hiç kullanmamış kişi için Türkçe başlangıç eğitimi. Derslerdeki bütün komutlar ve çıktılar sanal depoda üretilir; aynı komutlar gerçek Git'te çalıştırılıp çıktılar ve dosyalar karşılaştırılır.",
  standart: {
    ana: "Git 2.x komut satırı",
    ek: "GitHub'ın web arayüzü yalnız anlatılır; ekran yerleri zamanla değişebilir",
    derleyiciNotu:
      "Öğrencinin komutları uygulamanın içindeki sanal depoda çalışır; bilgisayardaki dosyalara, gerçek depolara ve internete ulaşmaz.",
  },
  zorlukOlcegi: { 1: "Giriş", 2: "Kolay", 3: "Orta", 4: "Zor", 5: "İleri" },
  uygulamaTurleri: {
    kavram: "Kavram sorusu",
    olcu: "Komutun sonucunu bulma",
    "eksik-kod": "Eksik kodu tamamlama",
  },
  seviyeler,
  birlesikUygulamalar: [],
  projeler: GOREVLER.map((g, i) => ({
    id: `git.gorev.${g.id}`,
    baslik: g.ad,
    duzey: i < 4 ? "Temel" : "Orta",
    gorev: g.hikaye,
    kabul: `Deponun son hâli ${g.kosullar.length} koşulun hepsini sağlar.`,
    gerekli: [konuId.get(g.ders)],
    durum: "hazir",
    laboratuvar: true,
  })),
  degisiklikler: [
    { tarih: "2026-12-26", aciklama: "0.9.6: ilk müfredat; 17 ders." },
    { tarih: "2026-12-26", aciklama: `0.9.8: terminal mantığı, commit düzeni, reset kipleri, stash, rebase, issue, inceleme ve yayın konuları; toplam ${dersler.length} ders.` },
  ],
};
writeFileSync(
  join(ROOT, "egitim/mufredat/git.json"),
  `${JSON.stringify(belge, null, 1)}\n`,
);

const durumYolu = join(ROOT, "egitim/EGITIM_DURUMU.json");
const ham = readFileSync(durumYolu, "utf8");
const durum = JSON.parse(ham);
durum.dogrulamaDurumlari["gercek-git-sinandi"] =
  "Örneklerin ve soruların komutları gerçek Git'te çalıştırılıp sonucu karşılaştırıldı; bağımsız insan incelemesi yok";
durum.diller.git = { mufredat: "egitim/mufredat/git.json", konular };
durum.guncelleme = "2026-12-26";
durum.aktifGorev = {
  asama: "0.9.6",
  durum: "test-ediliyor",
  dil: "git",
  konu: "git.G00-G06",
  aciklama: `Git ve GitHub eğitimi yazıldı: ${dersler.length} ders ve Git laboratuvarında ${GOREVLER.length} görev. Bağımsız insan incelemesi bekliyor.`,
};
const metin = `${JSON.stringify(durum, null, 1)}\n`;
writeFileSync(
  durumYolu,
  ham.includes("\r\n") ? metin.replaceAll("\n", "\r\n") : metin,
);
console.log(`${dersler.length} ders yazıldı.`);
