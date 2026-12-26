// JavaScript müfredatını ve üretim durumunu derslerden üretir (0.9.5). Hedefler, ön bilgi, süre ve kaynaklar
// ders dosyalarında bir kez yazılır; müfredat onlardan geri kalamaz. Çalıştırma: node tools/egitim/js-mufredat.mjs
// Ardından node tools/egitim/dizin.mjs çalıştırılır.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const al = (p) => import(pathToFileURL(join(ROOT, "apps/desktop/src", p)).href);
const { CATALOG } = await al("lessons/catalog.ts");
const { BILGI } = await al("lessons/javascript/ortak.ts");
const { PROJECTS, loadProject } = await al("projects/catalog.ts");

const AMAC = {
	J00: "İlk programı çalıştırıp dilin, motorun ve konsolun görevini ayırmak.",
	J01: "Değerleri doğru türle saklamak ve türler arasında bilerek geçmek.",
	J02: "Hesap yapmak, karşılaştırmak ve koşulları birleştirmek.",
	J03: "Programın yolunu seçmesini ve işi tekrarlamasını sağlamak.",
	J04: "İşi fonksiyonlara bölmek ve değişkenlerin nerede yaşadığını bilmek.",
	J05: "Listeleri oluşturmak, dönüştürmek, süzmek ve sıralamak.",
	J06: "Kayıtları nesneyle anlatmak ve kopya ile başvuruyu ayırmak.",
	J07: "Metni işlemek, hatayı yönetmek ve veriyi taşınabilir biçime çevirmek.",
	J08: "Sayfayı değiştirmek, kullanıcıya yanıt vermek ve veriyi yerelde saklamak.",
	J09: "Bekleyen işleri sayfayı dondurmadan yönetmek.",
	J10: "Kodu dosyalara ve sınıflara ayırarak büyütmek.",
	J11: "Hatasını bulabildiğin, güvenli ve bitmiş bir uygulama kurmak.",
};
const SINIR = {
	Temel: "Değerler, işleçler, koşullar ve döngüler. Sayfa ve ağ yok.",
	Orta: "Fonksiyonlar, diziler, nesneler, metin, hata yönetimi ve sayfayla çalışma.",
	İleri: "Asenkron kod, modüller, sınıflar, güvenlik ve baştan sona uygulama.",
};
const sade = (s) => s.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const dersler = CATALOG.filter((m) => m.course.id === "javascript");
const seviyeler = [];
const konular = {};
const konuId = new Map();
for (const m of dersler) {
	const c = await m.load();
	konuId.set(m.id, c.topic);
	const b = BILGI[m.id];
	let s = seviyeler.find((x) => x.baslik === m.level);
	if (!s) {
		s = { id: `javascript.${sade(m.level).replace("i̇", "i")}`, baslik: m.level, sinir: SINIR[m.level], moduller: [] };
		seviyeler.push(s);
	}
	let mod = s.moduller.find((x) => x.kod === m.module.code);
	if (!mod) {
		mod = { id: `javascript.${m.module.code}`, kod: m.module.code, baslik: m.module.title, amac: AMAC[m.module.code], konular: [] };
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
		uygulamaTurleri: ["kavram", "cikti-tahmini", "eksik-kod"],
		kaynaklar: c.sources.map((k) => ({ kaynak: "mdn-js", bolum: k.url.replace("https://developer.mozilla.org/en-US/docs/", "") })),
		altBasliklar: [...c.intro, ...c.details].map((x, i) => ({ id: `${c.topic}.${String(i + 1).padStart(2, "0")}`, baslik: x.heading })),
		uygulamaDersi: m.id,
	});
	konular[c.topic] = { asama: "test-ediliyor", icerikSurumu: 1, teknikDogrulama: "motor-sinandi", alistirma: "hazir", uygulamaDersi: m.id, sonDegisiklik: "2026-12-24" };
}
const projeler = [];
for (const p of PROJECTS.filter((x) => x.course.id === "javascript")) {
	const c = await loadProject(p.id);
	projeler.push({ id: p.id, baslik: p.title, duzey: p.level, gorev: p.summary, kabul: c.finish, gerekli: p.prerequisites.map((x) => konuId.get(x.lessonId)), durum: "hazir", laboratuvar: true });
}
const belge = {
	bicim: 1,
	dil: { id: "javascript", baslik: "JavaScript", oncelikGrubu: 4 },
	kapsam: "Daha önce program yazmamış kişi için temelden küçük uygulamaya kadar JavaScript. Örnekler yalıtılmış motorda, sayfa gerektirmeyenler ayrıca Node.js'te çalıştırılıp yazılı çıktıyla karşılaştırılır.",
	standart: { ana: "ECMAScript 2024", ek: "Tarayıcı özelliklerinden yalnız derslerde anlatılanlar", derleyiciNotu: "Öğrenci kodu uygulama içindeki QuickJS-ng motorunda (WebAssembly) çalışır; tarayıcı bölümü derslerin kullandığı öğelerle sınırlı bir modeldir." },
	zorlukOlcegi: { 1: "Giriş", 2: "Kolay", 3: "Orta", 4: "Zor", 5: "İleri" },
	uygulamaTurleri: { kavram: "Kavram sorusu", "cikti-tahmini": "Çıktıyı tahmin etme", "eksik-kod": "Eksik kodu tamamlama" },
	seviyeler,
	birlesikUygulamalar: [],
	projeler,
	degisiklikler: [{ tarih: "2026-12-24", aciklama: "0.9.5: ilk müfredat; 46 ders ve üç bitirme projesi." }],
};
writeFileSync(join(ROOT, "egitim/mufredat/javascript.json"), `${JSON.stringify(belge, null, 1)}\n`);

const durumYolu = join(ROOT, "egitim/EGITIM_DURUMU.json");
const ham = readFileSync(durumYolu, "utf8");
const durum = JSON.parse(ham);
durum.dogrulamaDurumlari["motor-sinandi"] = "Örnekler ve sorular yalıtılmış motorda, sayfa gerektirmeyenler ayrıca Node.js'te çalıştırıldı; bağımsız insan incelemesi yok";
durum.diller.javascript = { mufredat: "egitim/mufredat/javascript.json", konular };
durum.guncelleme = "2026-12-24";
durum.aktifGorev = { asama: "0.9.5", durum: "test-ediliyor", dil: "javascript", konu: "javascript.J00-J11", aciklama: "JavaScript eğitimi yazıldı: 46 ders ve kendiliğinden değerlendirilen üç proje. Bağımsız insan incelemesi bekliyor." };
const metin = `${JSON.stringify(durum, null, 1)}\n`;
writeFileSync(durumYolu, ham.includes("\r\n") ? metin.replaceAll("\n", "\r\n") : metin);
console.log(`${dersler.length} ders, ${projeler.length} proje yazıldı.`);
