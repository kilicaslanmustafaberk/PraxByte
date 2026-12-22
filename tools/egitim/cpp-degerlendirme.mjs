// 0.7.7C: C++ proje değerlendirmesinin gerçek derleyiciyle sınanması. Üç örnek çözüm bütün
// senaryolardan geçmeli; örnek çözümün bilerek bozulmuş her kopyası ilgili gereksinimde
// yakalanmalı. Öğrenci kodu çalıştırılmaz: kaynaklar yalnız depodaki örnek çözümlerdir.
// Hazırlık: cargo build --features gelistirme (crates/cpplab; release bilerek engellidir), kurulu C++ dil paketi.
// Kullanım: node tools/egitim/cpp-degerlendirme.mjs <cpplab-sinama.exe> [--wasi <paket>]
// --wasi (0.7.10): aynı kaynaklar öğrenci kodunun hattında (WebAssembly) çalışır.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { CppDegerlendirici } from "../../apps/desktop/src/projects/cpp/degerlendir.ts";
import { CPP_DEGERLENDIRME } from "../../apps/desktop/src/projects/cpp/senaryolar.ts";

const exe = resolve(process.argv[2]);
const wasi = process.argv.indexOf("--wasi");
const paket = join(
	process.env.ProgramFiles,
	"PraxByte/Paketler/cpp-llvm-mingw-20261215",
);

/** [kısa ad, aranan metin, yerine, yakalanması gereken gereksinim ya da senaryo] */
const PROJELER = {
	"cpp.proje.market-fisi": [
		"proje-market-fisi",
		[
			["yuvarlama-yok", "yuzde + 50) / 100", "yuzde) / 100", "g5"],
			["esik-haric", "araToplam >= INDIRIM", "araToplam > INDIRIM", "g5"],
			["kdv-brut", "yuzdesi(net, KDV", "yuzdesi(araToplam, KDV", "g5"],
			["adet-siniri", "adet < 1 || ", "adet < 0 || ", "g2"],
			["12-nokta", "if (ondalik == 0) return -1;", "", "g3"],
			["12.5-hatasi", "if (ondalik == 1) kurus *= 10;", "", "g3"],
			["cikis-kodu", "return 1;", "return 0;", "g1"],
			["tasma", "Kurus satir = fiyat * adet;", "int satir = static_cast<int>(static_cast<unsigned>(fiyat) * static_cast<unsigned>(adet));", "g5"],
		],
	],
	"cpp.proje.ogrenci-notlari": [
		"proje-ogrenci-notlari",
		[
			["a-esigi", "ortOnda >= 850", "ortOnda > 850", "g3"],
			["d-esigi", "ortOnda >= 450", "ortOnda >= 440", "g3"],
			["ortalama-keser", "(toplam * 2 + adet) / (adet * 2)", "toplam / adet", "g2"],
			["agirlik-ters", "o.vize * 4 + o.final * 6", "o.vize * 6 + o.final * 4", "g2"],
			["yuz-gecersiz", "n >= 0 && n <= 100", "n >= 0 && n < 100", "g1"],
			["hedef-bozulur", "return i + 1;", "{ hedef.clear(); return i + 1; }", "g5"],
			["geri-okuma-eksik", "hedef.swap(gecici);", "gecici.pop_back(); hedef.swap(gecici);", "g4"],
			["bos-sinif", "if (sinif.empty())", "if (false)", "g1"],
		],
	],
	"cpp.proje.envanter": [
		"proje-envanter",
		[
			["eksiye-duser", "if (miktar > adet_)", "if (false)", "g1"],
			["once-cikarir", "if (miktar > adet_) {", "adet_ -= miktar; if (adet_ < 0) {", "g1"],
			["sinir-haric", "adet_ + miktar > EN_COK_STOK", "adet_ + miktar >= EN_COK_STOK", "g1"],
			["sifir-gecerli", "m < 1 || ", "m < 0 || ", "g2"],
			["once-urun", "envanter.ekle(ad, miktarOku(miktar));", "envanter.ekle(ad, 0); envanter.ekle(ad, miktarOku(miktar));", "g2"],
			["komut-sessiz", 'std::cout << "Hata: bilinmeyen komut: " << komut << \'\\n\';', "", "g4"],
			["ters-sira", "std::map<std::string, std::unique_ptr<Urun>> urunler_", "std::map<std::string, std::unique_ptr<Urun>, std::greater<std::string>> urunler_", "g5"],
			["satir-siniri", "sayac < 200 && ", "", "satir-siniri"],
			["donmez", "++sayac;", "++sayac; if (sayac == 2) for (volatile int d = 0;; d = d + 1) {}", "timeout"],
		],
	],
};

const kok = mkdtempSync(join(tmpdir(), "pb-cpp-degerlendirme-"));
let hata = 0;
const yaz = (ok, metin) => {
	if (!ok) hata++;
	console.log(`${ok ? "GEÇTİ " : "KALDI "} ${metin}`);
};
try {
	const isler = [];
	for (const [id, [ad, bozuklar]] of Object.entries(PROJELER)) {
		const kaynak = readFileSync(
			new URL(`../../crates/cpplab/ornekler/${ad}.cpp`, import.meta.url),
			"utf8",
		).replace(/\r\n/g, "\n");
		for (const [b, ara, yerine, hedef] of [[null], ...bozuklar]) {
			if (b) assert.ok(kaynak.includes(ara), `${ad} ${b}: metin bulunamadı`);
			const metin = b ? kaynak.replaceAll(ara, () => yerine) : kaynak;
			// Her projenin kendi alt klasörü vardır; üç proje aynı anda derlenir.
			const is = { id, ad: b ? `${ad}--${b}` : ad, hedef, yer: join(kok, ad) };
			mkdirSync(join(is.yer, is.ad), { recursive: true });
			writeFileSync(join(is.yer, `${is.ad}.cpp`), metin);
			CPP_DEGERLENDIRME[id].senaryolar.forEach((s, i) => {
				writeFileSync(
					join(is.yer, is.ad, `${String(i).padStart(2, "0")}.girdi`),
					s.girdi,
				);
			});
			isler.push(is);
		}
	}
	await Promise.all(
		[...new Set(isler.map((i) => i.yer))].map((yer) =>
			promisify(execFile)(exe, [
				"senaryo",
				"--klasor",
				yer,
				...(wasi > 0 ? ["--wasi", process.argv[wasi + 1]] : ["--paket", paket]),
			]),
		),
	);
	for (const { id, ad, hedef, yer } of isler) {
		const tanim = CPP_DEGERLENDIRME[id];
		const [ok, ...tani] = readFileSync(
			join(yer, `${ad}.derleme`),
			"utf8",
		).split("\n");
		// Gerçek çıktılar ürünün değerlendiricisinden, kayıttan okunarak geçirilir.
		let n = 0;
		const r = await new CppDegerlendirici().run(
			id,
			tanim,
			{
				derle: async () => ({
					basarili: ok === "1",
					durum: "bitti",
					tanilar: [],
					hamTani: tani.join("\n"),
				}),
				calistir: async () => {
					const y = join(yer, ad, String(n++).padStart(2, "0"));
					const [durum, cikis] = readFileSync(`${y}.sonuc`, "utf8").split(" ");
					const stdout = readFileSync(`${y}.cikti`, "utf8");
					return { durum, cikis: Number(cikis), stdout, stderr: "" };
				},
				iptal() {},
			},
			"full",
		);
		if (r.status === "error") yaz(false, `${ad}: ${r.message} ${tani.join(" ")}`);
		else if (!hedef)
			yaz(
				r.status === "passed",
				`${ad}: örnek çözüm ${r.passed}/${r.total} ${r.cases
					.filter((c) => !c.passed)
					.map((c) => `${c.id}: ${c.failures[0].message}`)
					.join("; ")}`,
			);
		else {
			const kalan = r.cases.filter((c) => !c.passed).map((c) => c.id);
			const yakalandi =
				r.status === hedef ||
				kalan.includes(hedef) ||
				r.requirements.some((g) => g.id === hedef && !g.passed);
			yaz(yakalandi, `${ad} → ${hedef}: ${r.status} [${kalan.join(", ")}]`);
		}
	}
} finally {
	rmSync(kok, { recursive: true, force: true });
}
console.log(hata ? `${hata} sınama kaldı` : "Bütün sınamalar geçti");
process.exit(hata ? 1 : 0);
