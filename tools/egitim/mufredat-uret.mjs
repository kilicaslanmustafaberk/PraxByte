// Python ve C müfredatını, üretim durumunu derslerden üretir (0.9.7). Hedefler, ön bilgi, süre ve kaynaklar
// ders dosyalarında bir kez yazılır; müfredat onlardan geri kalamaz. Çalıştırma: node tools/egitim/mufredat-uret.mjs <eğitim>
// Ardından node tools/egitim/dizin.mjs çalıştırılır.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const al = (p) => import(pathToFileURL(join(ROOT, "apps/desktop/src", p)).href);
const { CATALOG } = await al("lessons/catalog.ts");

/** Eğitime özgü metinler. Bölüm amacı ve sınırı burada, geri kalan her şey ders dosyalarındadır. */
const EGITIMLER = {
	python: {
		ortak: "lessons/python/ortak.ts",
		baslik: "Python",
		grup: 7,
		kaynak: () => "python-docs",
		dogrulama: [
			"gercek-python-sinandi",
			"Örnekler ve sorular gerçek Python'da çalıştırılıp sonucu karşılaştırıldı; bağımsız insan incelemesi yok",
		],
		amac: {
			P00: "Python'un ne olduğunu, bir programın nasıl çalıştığını ve hata iletisinin nasıl okunduğunu öğrenmek.",
			P01: "Sayı ve metinle çalışmak, kullanıcıdan alınan değeri doğru türe çevirmek.",
			P02: "Koşulla karar vermek ve döngüyle tekrar etmek.",
			P03: "Liste, demet, küme ve sözlük arasında doğru seçimi yapmak.",
			P04: "Kodu fonksiyonlara bölmek ve beklenen hataları karşılamak.",
			P05: "Metni ve listeyi kısa, okunur kodla işlemek; veriyi istenen ölçüte göre sıralamak.",
			P06: "Programı modüllere ayırmak, standart kitaplığı kullanmak ve hataları anlamlı biçimde yönetmek.",
			P07: "Veriyi metin, CSV ve JSON dosyalarında saklayıp geri okumak.",
			P08: "Veriyi ve davranışı sınıflarda toplamak; kalıtımı ve birleştirmeyi yerinde kullanmak.",
			P09: "Yineleyici ve üreteçle büyük veriyi parça parça işlemek.",
			P10: "Programı test etmek, hatayı sistemli biçimde bulmak ve kodu okunur yazmak.",
			P11: "Arama, sıralama ve sayma problemlerini uygun yöntemle çözmek, tekrarlanan işi otomatikleştirmek.",
		},
		sinir: {
			Temel: "Tek dosyalık programlar. Modül, dosya işlemi ve sınıf yok.",
			Orta: "Veri yapıları, fonksiyonlar, modüller, dosyalar ve hata yönetimi. Yalnız standart kitaplık kullanılır.",
			İleri:
				"Sınıflar, üreteçler, testler ve temel algoritmalar. Ağ, eşzamanlılık ve üçüncü taraf paketler yok.",
		},
		kapsam:
			"Hiç program yazmamış kişiyi kendi araçlarını yazabilecek düzeye getiren Türkçe Python eğitimi. Ağ programlama, eşzamanlılık ve üçüncü taraf paketler kapsam dışıdır.",
		standart: {
			ana: "Python 3.13 ve üstü",
			ek: "Örnekler yalnız standart kitaplığı kullanır; ek paket gerekmez",
			derleyiciNotu:
				"Örnekler gerçek CPython ile sınanır. Uygulamadaki Python laboratuvarı Pyodide ile gelen CPython'u kullanır; ders adımları kaydedilmiş izdir, laboratuvardaki adımlar gerçek yürütmedir.",
		},
		projeler: [
			[
				"not-sistemi",
				"Öğrenci not sistemi",
				"Temel",
				"Notları al, ortalamayı ve harf notunu yazdır.",
				"P02.if-elif-else",
			],
			[
				"sozcuk-sayaci",
				"Metin analizi",
				"Orta",
				"Metindeki sözcükleri say, en sık geçenleri sırala.",
				"P03.sozlukler",
			],
			[
				"harcama-takibi",
				"Harcama takibi",
				"Orta",
				"Harcamaları türüne göre topla, geçersiz girişi yakala.",
				"P04.hata-yakalama",
			],
		],
		kabul:
			"Program örnek girdilerle beklenen çıktıyı verir. Çalışan başlangıç hâli Python laboratuvarındaki hazır programlardadır.",
	},
	c: {
		ortak: "lessons/c/ortak.ts",
		baslik: "C",
		grup: 8,
		kaynak: (k) => (k.title.startsWith("SEI") ? "cert-c" : "cppreference-c"),
		dogrulama: [
			"gercek-c-derleyicisinde-sinandi",
			"Örnekler ve sorular gerçek C derleyicisinde (Clang, C17) derlenip çalıştırıldı, sonucu karşılaştırıldı; bağımsız insan incelemesi yok",
		],
		amac: {
			K00: "C'nin ne olduğunu, C++'tan farkını ve kaynak koddan programa giden adımları öğrenmek.",
			K01: "İlk programı yazmak, değerleri doğru belirteçle yazdırmak ve derleyici iletisini okumak.",
			K02: "Değer türlerini, sınırlarını ve hesap kurallarını bilmek; kullanıcıdan değer almak.",
			K03: "Koşulla karar vermek ve döngüyle tekrar etmek.",
			K04: "Programı fonksiyonlara bölmek, değişkenin nerede ve ne kadar yaşadığını bilmek.",
			K05: "Dizilerle ve karakter dizileriyle sınırı aşmadan çalışmak.",
			K06: "Adres ve işaretçi kavramını kurmak, fonksiyona adres vermek.",
			K07: "struct, enum ve bit işlemleriyle kendi veri düzenini kurmak.",
			K08: "Belleği çalışırken istemek, büyütmek ve eksiksiz geri vermek.",
			K09: "Dosyalarla çalışmak ve programı birden çok dosyaya bölmek.",
			K10: "Tanımsız davranıştan kaçınmak, girdiyi denetlemek ve hataları yönetmek.",
		},
		sinir: {
			Temel: "Tek dosyalık programlar. İşaretçi ve dinamik bellek yok.",
			Orta: "Diziler, metinler, işaretçiler ve kendi türlerin. Dinamik bellek yok.",
			İleri:
				"Dinamik bellek, dosyalar, çok dosyalı düzen ve güvenli C. İş parçacığı ve ağ yok.",
		},
		kapsam:
			"Hiç C bilmeyen kişi için C++'tan bağımsız Türkçe C eğitimi. İş parçacıkları, ağ programlama ve işletim sistemi çağrıları kapsam dışıdır.",
		standart: {
			ana: "C17",
			ek: "Yalnız standart kitaplık",
			derleyiciNotu:
				"Örnekler Clang ile -x c -std=c17 -pedantic-errors seçenekleriyle derlenir ve yalıtılmış WebAssembly ortamında çalıştırılır.",
		},
		projeler: [
			[
				"stok",
				"Stok takibi",
				"Orta",
				"Ürünleri struct dizisinde tut, toplam değeri yazdır.",
				"K07.struct",
			],
			[
				"not-listesi",
				"Büyüyen not listesi",
				"İleri",
				"Kaç not geleceğini bilmeden oku, sırala, ortalamayı yaz.",
				"K08.buyuyen-dizi",
			],
			[
				"kayit-ozeti",
				"Kayıt dosyası özeti",
				"İleri",
				"CSV satırlarını oku, bozuk satırları ayır, toplamı yazdır.",
				"K09.dosya",
			],
		],
		kabul:
			"Program örnek verilerle beklenen çıktıyı verir ve aldığı her kaynağı geri verir.",
	},
	elektronik: {
		ortak: "lessons/elektronik/ortak.ts",
		baslik: "Elektronik ve Arduino",
		grup: 9,
		kaynak: (k) =>
			k.title.startsWith("SparkFun") ? "sparkfun-learn" : "arduino-docs",
		dogrulama: [
			"devre-ve-derleyicide-sinandi",
			"Taslaklar gerçek C++ derleyicisinde derlenip benzetimde çalıştırıldı, devre değerleri çözücüyle karşılaştırıldı; gerçek devrede ölçüm ve bağımsız insan incelemesi yok",
		],
		amac: {
			E00: "Akım, gerilim ve direnci ayırmak; akımın yolunu izleyip kopukluğu bulmak.",
			E01: "Ohm kanunu ve güç hesabını basit devrelerde kullanmak.",
			E02: "Seri ve paralel bağlantıda akım ile gerilimin nasıl paylaşıldığını bulmak.",
			E03: "LED, direnç, kondansatör, diyot, transistör ve sensörleri doğru bağlamak.",
			E04: "Gerilimden dijital bilgiye geçmek; mantık kapılarını ve mikrodenetleyiciyi tanımak.",
			E05: "Arduino taslağı yazmak; dijital, analog ve PWM bacaklarını ve seri monitörü kullanmak.",
			E06: "Sensörü, kararı ve çıkışı birleştirip beklemesiz çalışan uygulamalar kurmak.",
		},
		sinir: {
			Temel:
				"Pil ve dirençle doğru akım devreleri. Alternatif akım ve şebeke gerilimi yok.",
			Orta: "Temel parçalar, dijital ve analog sinyal, Arduino'nun temel komutları.",
			İleri:
				"Birden çok giriş ve çıkışlı uygulamalar. Kesme, EEPROM, I2C, SPI ve kablosuz iletişim yok.",
		},
		kapsam:
			"Hiç elektronik bilmeyen kişi için devre temellerinden iki servolu robot ele uzanan Türkçe eğitim. Yalnız düşük gerilimli doğru akım işlenir; şebeke gerilimi, baskı devre tasarımı ve gerçek karta yükleme kapsam dışıdır.",
		standart: {
			ana: "Arduino Uno R3 (ATmega328P)",
			ek: "Arduino dili (C++); yalnız Servo kitaplığı",
			derleyiciNotu:
				"Taslaklar gerçek karta yüklenmez. Clang ile WebAssembly'ye derlenir, yalıtılmış ortamda çalışır ve bacakları devre benzetimine bağlanır. Benzetimde int 32 bittir, Uno'da 16 bittir.",
		},
		projeler: [
			[
				"trafik",
				"Yaya butonlu trafik lambası",
				"Orta",
				"Işıkları sırayla yak; butona basılınca yayaya yol ver.",
				"E06.trafik-lambasi",
			],
			[
				"gece-lambasi",
				"Ayarlı gece lambası",
				"İleri",
				"Eşiği potansiyometreyle ayarla, lambayı ışığa göre yak.",
				"E06.gece-lambasi",
			],
			[
				"robot-el",
				"İki servolu robot el",
				"İleri",
				"Butonla tut ve bırak; açılar yumuşak değişsin.",
				"E06.robot-el",
			],
		],
		kabul:
			"Devrede hata uyarısı çıkmaz ve program benzetimde istenen davranışı gösterir.",
	},
	donanim: {
		ortak: "lessons/donanim/ortak.ts",
		baslik: "Bilgisayar Donanımı",
		grup: 10,
		surum: "0133",
		tarih: "2026-12-28",
		kaynak: (k) =>
			k.title.startsWith("Intel")
				? "intel-pc-rehberi"
				: k.title.startsWith("Kingston")
					? "kingston-pc-rehberi"
					: "microsoft-acilis",
		dogrulama: [
			"hesap-ve-kural-sinandi",
			"Sayısal yanıtlar ve uyum kuralları birim testinde ayrıca hesaplandı, temel bilgiler üretici belgeleriyle karşılaştırıldı; gerçek donanımda deneme ve bağımsız insan incelemesi yok",
		],
		amac: {
			D00: "Yedi parçanın görevini ve bir program açılırken verinin izlediği yolu tanımak.",
			D01: "Çekirdek, iş parçacığı, saat hızı ve önbelleği ayırmak.",
			D02: "Belleğin neden geçici olduğunu, dolunca ne olduğunu ve hangi modülün uyduğunu bilmek.",
			D03: "Depolama türlerini ve bağlantılarını ayırmak, gerçek yedeği tanımak.",
			D04: "Uyumlu parça listesi hazırlamak ve güç payını hesaplamak.",
			D05: "Açılış adımlarını izleyip belirtiden arızalı adımı bulmak.",
		},
		sinir: {
			Temel: "Parçaların görevi ve temel ölçüleri. Hız aşırtma ve sunucu donanımı yok.",
			Orta: "Uyum, güç hesabı, açılış ve arıza arama. Güç kaynağı içi onarım ve lehim yok.",
		},
		kapsam:
			"Bilgisayarın içini hiç görmemiş kişiye parçaları, uyumu ve arıza aramayı öğreten Türkçe eğitim. Ağ, çevre birimi ve sunucu donanımı ileride ele alınacaktır.",
		standart: {
			ana: "Masaüstü x64 bilgisayar",
			ek: "DDR4 ve DDR5 bellek, SATA ve NVMe depolama, UEFI",
			derleyiciNotu: "Bu eğitimde derlenen program yoktur.",
		},
		projeler: [
			[
				"parca-listesi",
				"Üç bütçeye üç bilgisayar",
				"Orta",
				"Ders çalışma, oyun ve video işleme için uyumlu üç parça listesi hazırla; güç payını hesapla.",
				"D04.uyum",
			],
			[
				"ariza-gunlugu",
				"Arıza günlüğü",
				"Orta",
				"Dört arızada belirtiyi, denemeleri ve nedeni sırayla yaz.",
				"D05.acilis",
			],
			[
				"yedek-plani",
				"Ailenin yedek planı",
				"Temel",
				"Hangi dosyanın nerede, ne sıklıkla kopyalanacağını ve geri yüklemenin nasıl deneneceğini yaz.",
				"D03.depolama",
			],
		],
		kabul:
			"Her seçim dersteki bir denetime ya da hesaba dayandırılır ve laboratuvarda uyumsuzluk çıkmaz.",
	},
};
const ad = process.argv[2];
const E = EGITIMLER[ad];
if (!E) {
	console.log(
		`Kullanım: node tools/egitim/mufredat-uret.mjs <${Object.keys(EGITIMLER).join("|")}>`,
	);
	process.exit(2);
}
const { BILGI } = await al(E.ortak);

const sade = (s) =>
	s
		.toLocaleLowerCase("tr")
		.replace(/[^\p{L}\p{N}]+/gu, " ")
		.trim();
const dersler = CATALOG.filter((m) => m.course.id === ad);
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
			id: `${ad}.${sade(m.level).replace("i̇", "i")}`,
			baslik: m.level,
			sinir: E.sinir[m.level],
			moduller: [],
		};
		seviyeler.push(s);
	}
	let mod = s.moduller.find((x) => x.kod === m.module.code);
	if (!mod) {
		mod = {
			id: `${ad}.${m.module.code}`,
			kod: m.module.code,
			baslik: m.module.title,
			amac: E.amac[m.module.code],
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
			kaynak: E.kaynak(k),
			bolum: k.where,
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
		teknikDogrulama: E.dogrulama[0],
		alistirma: "hazir",
		uygulamaDersi: m.id,
		sonDegisiklik: E.tarih ?? "2026-12-26",
	};
}
const belge = {
	bicim: 1,
	dil: { id: ad, baslik: E.baslik, oncelikGrubu: E.grup },
	kapsam: E.kapsam,
	standart: E.standart,
	zorlukOlcegi: { 1: "Giriş", 2: "Kolay", 3: "Orta", 4: "Zor", 5: "İleri" },
	uygulamaTurleri: {
		kavram: "Kavram sorusu",
		olcu: "Çıktıyı bulma",
		"eksik-kod": "Eksik kodu tamamlama",
	},
	seviyeler,
	birlesikUygulamalar: [],
	projeler: E.projeler.map(([id, baslik, duzey, gorev, konu]) => ({
		id: `${ad}.proje.${id}`,
		baslik,
		duzey,
		gorev,
		kabul: E.kabul,
		gerekli: [`${ad}.${konu}`],
		durum: "planlandi",
	})),
	degisiklikler: [
		{ tarih: E.tarih ?? "2026-12-26", aciklama: `${E.surum ?? "0.9.7"}: ${dersler.length} ders.` },
	],
};
writeFileSync(
	join(ROOT, `egitim/mufredat/${ad}.json`),
	`${JSON.stringify(belge, null, 1)}\n`,
);

const durumYolu = join(ROOT, "egitim/EGITIM_DURUMU.json");
const ham = readFileSync(durumYolu, "utf8");
const durum = JSON.parse(ham);
durum.dogrulamaDurumlari[E.dogrulama[0]] = E.dogrulama[1];
durum.diller[ad] = { mufredat: `egitim/mufredat/${ad}.json`, konular };
durum.guncelleme = E.tarih ?? "2026-12-26";
durum.aktifGorev = {
	asama: E.surum ?? "0.9.7",
	durum: "test-ediliyor",
	dil: ad,
	konu: ad,
	aciklama: `${E.baslik} eğitimi: ${dersler.length} ders. Bağımsız insan incelemesi bekliyor.`,
};
const metin = `${JSON.stringify(durum, null, 1)}\n`;
writeFileSync(
	durumYolu,
	ham.includes("\r\n") ? metin.replaceAll("\n", "\r\n") : metin,
);
console.log(`${dersler.length} ders yazıldı.`);
