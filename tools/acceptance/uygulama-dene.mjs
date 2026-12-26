// 0.9.5 uygulamalı çalışmalarda kod inceleme ve deneme (taklit arka uç + Node SQLite), C++ laboratuvarında
// "Farklı kaydet" ve desteklenmeyen özellik uyarısı.
// Kullanım: node tools/acceptance/uygulama-dene.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { UYGULAMALAR as CPP } from "../../apps/desktop/src/uygulamalar/cpp.ts";
import { SINIR } from "../../apps/desktop/src/uygulamalar/cppSinir.ts";
import { UYGULAMALAR as SQL } from "../../apps/desktop/src/uygulamalar/sql.ts";
import { taklitAc } from "./cpp-taklit.mjs";
import { sqlSunucusu } from "./sql-motor.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const sunucu = await sqlSunucusu();
const merkez = (egitim) => ({
	screen: "lessons",
	egitim,
	sekme: "uygulamalar",
});
const ac = async (t, egitim, id) => {
	await t.git(merkez(egitim));
	await t.bekle(`document.querySelector('[data-uygulama="${id}"]')`);
	await t.tikla(`document.querySelector('[data-uygulama="${id}"] button')`);
	await t.bekle(t.q(".pb-uyg-alan"));
};
const sonuc = (t) =>
	t.d(
		`[...document.querySelectorAll(".pb-uyg-sonuc")].map((x) => x.innerText).join("\\n")`,
	);
const gorunur = (t) =>
	t.d(
		`document.querySelector(".pb-uyg-sonuc").scrollIntoView({ block: "center" }); 1`,
	);
const tasma = (t) => t.d(`document.documentElement.scrollWidth <= innerWidth`);

// Döngü kullanmayı öğreten bir çalışma: örnek çözüm for içerir, denemede while yazılır.
const U = CPP.find((u) => u.id === "cpp.uygulama.sinav-analizi");
const DOGRU = Object.fromEntries([
	...U.ornekler.map((o) => [o.giris, o.cikis]),
	...SINIR[U.id],
]);
const WHILE = `#include <iostream>
using namespace std;
int main() {
		int adet, i = 0;
		cin >> adet;
		while (i < adet) { int n; cin >> n; i++; }
}`;

async function cppKapali() {
	const t = await taklitAc({ gorunum: { screen: "start" }, w: 1024, h: 640 });
	try {
		await ac(t, "cpp", U.id);
		await t.bekle(
			`/kendi C\\+\\+ kodun çalıştırılamıyor/.test(document.body.innerText)`,
		);
		assert.equal(
			await t.d(`!!${t.metin("Örneklerle çalıştır")}`),
			false,
			"kapalı sürümde çalıştırma düğmesi yok",
		);
		await t.deger(".pb-uyg-alan", `#include <bits/stdc++.h>\n${WHILE}`);
		await t.tikla(t.metin("Kodumu incele"));
		const s = await sonuc(t);
		assert.match(s, /Kodun çalıştırılmadı/);
		assert.doesNotMatch(s, /Sonucun doğru/);
		assert.match(s, /1\. satır: bits\/stdc\+\+\.h bulunamaz/);
		assert.match(s, /using namespace std; geçerlidir/);
		assert.equal(await tasma(t), true);
		await gorunur(t);
		await t.cek(join(ekran, "1-incele.png"));
		await t.deger(".pb-uyg-alan", "int main() {}");
		assert.equal(
			(await sonuc(t)).trim(),
			"",
			"kod değişince eski inceleme kalkar",
		);
	} finally {
		await t.kapat();
	}
}

async function cppAcik() {
	const t = await taklitAc({
		gorunum: { screen: "start" },
		izin: true,
		w: 1366,
		h: 768,
	});
	try {
		await ac(t, "cpp", U.id);
		await t.d(
			`__taklit.dogru = ${JSON.stringify(DOGRU)}; __taklit.program = (_k, g) => ({ stdout: __taklit.dogru[g] ?? "", cikis: 0 }); 1`,
		);
		await t.deger(".pb-uyg-alan", WHILE);
		await t.tikla(t.metin("Örneklerle çalıştır"));
		await t.bekle(
			`/Sonucun doğru/.test(document.querySelector(".pb-uyg-sonuc").innerText)`,
		);
		const s = await sonuc(t);
		assert.match(s, /farklı girişte beklenen çıktıyı verdi/);
		assert.match(s, /öğreniyoruz\. Aynı çözümü/);
		await gorunur(t);
		await t.cek(join(ekran, "2-dogru-oneri.png"));
		// Örneğe göre yazılmış çözüm: örnekler geçer, uç durum kalır.
		const sabit = Object.fromEntries(U.ornekler.map((o) => [o.giris, o.cikis]));
		await t.d(`__taklit.dogru = ${JSON.stringify(sabit)}; 1`);
		await t.deger(".pb-uyg-alan", `${WHILE}\n`);
		await t.tikla(t.metin("Örneklerle çalıştır"));
		await t.bekle(
			`/Örnekler tutuyor ama/.test(document.querySelector(".pb-uyg-sonuc").innerText)`,
		);
		assert.doesNotMatch(await sonuc(t), /Sonucun doğru/);
		await gorunur(t);
		await t.cek(join(ekran, "3-yalniz-ornek.png"));
		// Denemeler tek bir dosyayı yeniler; laboratuvarı doldurmaz.
		assert.deepEqual(
			await t.d(
				`Object.keys(__taklit.d.taslaklar).filter((x) => x.includes("deneme"))`,
			),
			["cpp-uygulama-denemesi"],
		);
	} finally {
		await t.kapat();
	}
}

async function sql() {
	const t = await taklitAc({
		gorunum: { screen: "start" },
		sqlAdres: sunucu.adres,
		w: 1366,
		h: 768,
	});
	try {
		const u = SQL.find((x) => x.id === "tsql.uygulama.restoran");
		await ac(t, "tsql", u.id);
		const dene = async (kod) => {
			await t.deger(".pb-uyg-alan", kod);
			await t.tikla(t.metin("Örnek tablolarda dene"));
			await t.bekle(`document.querySelector(".pb-uyg-sonuc li")`);
			return sonuc(t);
		};
		assert.match(await dene(u.alternatif.kod.join("\n")), /Sonucun doğru/);
		await gorunur(t);
		await t.cek(join(ekran, "4-sql-dogru.png"));
		assert.match(
			await dene("SELECT 1 AS Bir;"),
			/Sütun sayısı farklı|Eksik satır var/,
		);
		assert.match(await dene("SELEC 1;"), /Sorgu çalışmadı/);
		await gorunur(t);
		await t.cek(join(ekran, "5-sql-hata.png"));
		await ac(t, "tsql", "tsql.uygulama.kutuphane");
		assert.match(
			await t.d("document.body.innerText"),
			/SQL Server’a özgü bir yazım kullanır: .*DATEDIFF/,
		);
		assert.equal(await t.d(`!!${t.metin("Örnek tablolarda dene")}`), false);
	} finally {
		await t.kapat();
	}
}

async function lab() {
	const kod = "#include <conio.h>\nint main() {}\n";
	const t = await taklitAc({
		gorunum: { screen: "cpplab", editor: "codemirror" },
		izin: true,
		dosyalar: { eski: kod },
		w: 1366,
		h: 768,
	});
	try {
		await t.bekle(t.q(".cpp-dosya"));
		await t.tikla(t.q(".cpp-dosya"));
		await t.bekle(t.q(".cpp-yok"));
		assert.match(
			await t.d(`${t.q(".cpp-yok")}.innerText`),
			/1\. satır: Windows’a özgü başlık bulunamaz/,
		);
		await t.tikla(t.metin("Farklı kaydet"));
		await t.bekle(`document.querySelector("#cpp-ad")?.value === "eski-2"`);
		await t.cek(join(ekran, "6-farkli-kaydet.png"));
		await t.tikla(t.q(".cpp-yeni button[type=submit]"));
		await t.bekle(`document.querySelectorAll(".cpp-dosya").length === 2`);
		assert.equal(await t.d(`__taklit.d.taslaklar["cpp-eski-2"]?.code`), kod);
		assert.equal(await t.d(`__taklit.d.taslaklar["cpp-eski"].code`), kod);
	} finally {
		await t.kapat();
	}
}

try {
	const l = await Promise.allSettled([cppKapali(), cppAcik(), sql(), lab()]);
	const h = l.filter((x) => x.status === "rejected");
	for (const x of h) console.error(x.reason);
	if (h.length) process.exitCode = 1;
	else console.log("uygulama deneme: 4 akış geçti");
} finally {
	await sunucu.kapat?.();
}
