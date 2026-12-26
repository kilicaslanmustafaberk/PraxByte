// C++ dersleri masaüstü kabulü (0.7.1): üretim EXE, geçici profil, ağsız kip.
// Kullanım: node tools/acceptance/cpp-lessons.mjs <praxbyte.exe yolu>
// Gerçek kullanıcı profillerine dokunmaz; bütün veriler geçici klasörde tutulur.
// Beklenen kart sayıları elle yazılmaz: ders kataloğundan hesaplanır ve EGITIM_DURUMU.json
// ile karşılaştırılır (0.7.1C). Katalog ile durum kaydı ayrışırsa kabul baştan durur.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { CATALOG, PLANNED } from "../../apps/desktop/src/lessons/catalog.ts";
import { cdpBaslat, cdpCikis, PANEL_AC, sleep } from "./lab-cdp.mjs";

const durum = JSON.parse(
	readFileSync(new URL("../../egitim/EGITIM_DURUMU.json", import.meta.url), "utf8"),
);
const say = (course) => CATALOG.filter((l) => l.course.id === course).length;
const CPP_DERS = say("cpp");
const ASM_DERS = say("asm8086");
const CPP_PLANLI = PLANNED.filter((m) => m.course.id === "cpp").reduce(
	(n, m) => n + m.topics.length,
	0,
);
{
	const konular = Object.values(durum.diller.cpp.konular);
	const hazir = new Set(konular.map((k) => k.uygulamaDersi).filter(Boolean));
	const eksik = konular.filter((k) => !k.uygulamaDersi).length;
	if (hazir.size !== CPP_DERS || eksik !== CPP_PLANLI)
		throw Error(
			`Katalog (${CPP_DERS} ders, ${CPP_PLANLI} planlı) ile EGITIM_DURUMU (${hazir.size} ders, ${eksik} planlı) uyuşmuyor`,
		);
}

const exe = resolve(process.argv[2]);
const work = mkdtempSync(join(tmpdir(), "pb-cpp-"));
const opts = {
	env: {
		...process.env,
		PRAXBYTE_AYAR_KLASORU: join(work, "ayar"),
		PRAXBYTE_VERI_KLASORU: join(work, "veri"),
		TEMP: work,
		TMP: work,
	},
	udf: join(work, "web"),
};
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const CPP = "cpp";
const ASM = "asm8086";
const cards = (sec) =>
	`document.querySelectorAll(${JSON.stringify(`[data-egitim="${sec}"] .pb-seviyeler .pb-ders-satiri`)})`;

// Ders 1 tekrar işaretli, C03 tamamlandı; C12, C19 ve C23 yalnız açıldı (0.8.7C durumları).
const ROZETLER =
	"Kaldığın yer|Tekrar gerekli|Tamamlandı|Devam ediyor|Devam ediyor|Devam ediyor";

function helpers(a) {
	const d = async (s) => (await a.deger(s)).ok;
	async function wait(s) {
		for (let i = 0; i < 120; i++) {
			if (await d(`!!(${s})`).catch(() => false)) return;
			await sleep(80);
		}
		throw Error(`${s} ${await d("document.body.innerText.slice(-400)")}`);
	}
	async function click(s) {
		await wait(`${q(s)} && !${q(s)}.disabled`);
		await d(`${q(s)}.click()`);
		await sleep(125);
	}
	async function button(text, scope = "document") {
		const expr = `Array.from(${scope}.querySelectorAll("button")).find((b)=>b.textContent.trim()===${JSON.stringify(text)})`;
		await wait(expr);
		await d(`${expr}.click()`);
		await sleep(125);
	}
	async function offline() {
		await a.gonder("Network.enable", {});
		await a.gonder("Network.emulateNetworkConditions", {
			offline: true,
			latency: 0,
			downloadThroughput: 0,
			uploadThroughput: 0,
		});
	}
	/** Eğitimler ana sayfasından ilgili merkezin "Bütün dersler" sekmesini açar. */
	async function catalog(sec = CPP) {
		for (let i = 0; i < 4 && !(await d(`!!${q(`.pb-egitim-karti[data-egitim="${sec}"] h2 button`)}`)); i++)
			await click('.pb-rail [aria-label="Eğitimler"]');
		await click(`.pb-egitim-karti[data-egitim="${sec}"] h2 button`);
		await click("#pb-sekme-dersler");
		await wait(`${cards(sec)}.length===${sec === CPP ? CPP_DERS : ASM_DERS}`);
	}
	// Başlanmış derslerin durumu ve ek etiketleri, ders sırasıyla.
	const badges = (sec) =>
		d(
			`Array.from(${cards(sec)}).flatMap((b)=>{const s=b.querySelector(".pb-im");const e=b.querySelector(".pb-ders-satiri-etiket")?.textContent.split(" · ").filter((x)=>x!=="Kaldığın yer")??[];return s.dataset.durum==="yok"?e:[s.title,...e]}).join("|")`,
		);
	async function enterProfile(name) {
		await wait(`${q(".pb-profile-card")} || ${q(".pb-home")}`);
		if (await d(`!!${q(".pb-profile-card")}`))
			await click(`.pb-profile-card[aria-label^="${name}"]`);
		await wait(q(".pb-home"));
	}
	// İlerleme profil veritabanından eşzamansız gelir; beklenen işaretler görünene dek beklenir.
	async function badgesBe(sec, want) {
		for (let i = 0; i < 60; i++) {
			if ((await badges(sec)) === want) return;
			await sleep(100);
		}
		throw Error(`${sec} işaretleri "${await badges(sec)}", beklenen "${want}"`);
	}
	return {
		d,
		wait,
		click,
		button,
		offline,
		catalog,
		badges,
		badgesBe,
		enterProfile,
	};
}

let a = await cdpBaslat(exe, opts);
try {
	const h = helpers(a);
	// Yazı yalnız odaktaki kutuya gider; yoğun bilgisayarda odak kutudan sonra gelir.
	await h.wait(`document.activeElement === ${q("form .pb-input")}`);
	await a.gonder("Input.insertText", { text: "Deneme" });
	await h.wait(`${q("form .pb-input")}.value === "Deneme"`);
	await h.click("form button[type=submit]");
	await h.click("#welcome + p + div button:last-child");
	await h.offline();
	await h.catalog(ASM);
	await h.catalog();
	const planned = await h.d(
		`Array.from(document.querySelectorAll(".pb-seviyeler .pb-modul-sayi")).filter((e)=>e.textContent==="Hazırlanıyor").length`,
	);
	if (planned !== CPP_PLANLI)
		throw Error(`Planlı konu kartı ${planned}, beklenen ${CPP_PLANLI}`);
	console.log(
		`C++ ${CPP_DERS} ders, ${planned} hazırlanıyor kartı, Assembly ${ASM_DERS} ders OK (ağsız)`,
	);

	const cpp = CATALOG.filter((l) => l.course.id === "cpp");
	for (const module of ["c12", "c19", "c23"]) {
		const i =
			module === "c23"
				? cpp.length - 1
				: cpp.findIndex((l) => l.id.startsWith(`cpp.${module}-`));
		await h.d(`${cards(CPP)}[${i}].click()`);
		await h.wait(
			`document.querySelector("#pb-lesson-title")?.innerText===${JSON.stringify(cpp[i].title)} && document.querySelectorAll(".pb-ex").length===3`,
		);
		if (module !== "c12") {
			const exercise = (await cpp[i].load()).exercises[1].make(0);
			const scope = 'document.querySelectorAll(".pb-ex")[1]';
			await h.wait(PANEL_AC);
			await h.button("Sonraki adım");
			for (const [answer, state] of [
				["-999", "wrong"],
				[exercise.expected.join("\n"), "ok"],
			]) {
				await h.d(`${scope}.querySelector("textarea").select()`);
				await a.gonder("Input.insertText", { text: answer });
				await h.button("Kontrol et", scope);
				await h.wait(`${scope}.querySelector(".pb-ex-${state}")`);
			}
			await h.button("Çözümü göster", scope);
			await h.wait(`${scope}.querySelector(".pb-ex-solution")`);
		}
		console.log(cpp[i].id, "OK");
		await h.catalog();
	}
	// Aritmetik dersi: adım adım izleme, işaret ve alıştırma.
	const aritmetik = CATALOG.filter((l) => l.course.id === "cpp").findIndex(
		(l) => l.id === "cpp.c03-aritmetik",
	);
	await h.d(`${cards(CPP)}[${aritmetik}].click()`);
	await h.wait(`${q("#pb-lesson-title")}?.innerText==="Aritmetik işlemler"`);
	await h.wait(PANEL_AC);
	await h.button("Sonraki adım");
	await h.button("Sonraki adım");
	await h.wait(`document.body.innerText.includes("odenen = 50.")`);
	await h.click(".pb-lesson-marks button");
	await h.wait(q('.pb-lesson-marks button[aria-pressed="true"]'));
	const ex = 'document.querySelectorAll(".pb-ex")[1]';
	await h.wait(`${ex}?.querySelector("textarea")`);
	await h.d(`${ex}.querySelector("textarea").focus()`);
	await a.gonder("Input.insertText", { text: "1 dk 0 sn" });
	await h.button("Kontrol et", ex);
	await h.wait(`${ex}.querySelector(".pb-ex-wrong")`);
	await h.d(`${ex}.querySelector("textarea").select()`);
	await a.gonder("Input.insertText", { text: "2 dk 15 sn" });
	await h.button("Kontrol et", ex);
	await h.wait(`${ex}.querySelector(".pb-ex-ok")`);
	await h.button("Çözümü göster", ex);
	await h.wait(`${ex}.querySelector(".pb-ex-solution")`);
	console.log("izleme, Tamamladım, yanlış/doğru çıktı, çözüm OK");

	// İlk C++ dersinde "Tekrar çalışacağım".
	await h.catalog();
	await h.d(`${cards(CPP)}[0].click()`);
	await h.wait(q(".pb-lesson-marks"));
	await h.click(".pb-lesson-marks button:nth-child(2)");
	await h.wait(q('.pb-lesson-marks button:nth-child(2)[aria-pressed="true"]'));
	await h.catalog();
	const b1 = await h.badges(CPP);
	await h.catalog(ASM);
	const asmB = await h.badges(ASM);
	if (b1 !== ROZETLER || asmB !== "")
		throw Error(`İşaretler beklenmedik: C++ "${b1}", Assembly "${asmB}"`);
	console.log("C++ işaretleri Assembly'den ayrı OK");

	// Profil değişimi: ikinci profilde işaret yok, ilk profile dönünce geri gelir.
	await a.inv("profile_create", { name: "İkinci", avatar: 2 });
	await a.inv("profile_close");
	await h.d("location.reload()").catch(() => {});
	await h.enterProfile("İkinci");
	await h.catalog();
	await sleep(1500);
	if ((await h.badges(CPP)) !== "") throw Error("İkinci profilde işaret var");
	await a.inv("profile_close");
	await h.d("location.reload()").catch(() => {});
	await h.enterProfile("Deneme");
	await h.catalog();
	await h.badgesBe(CPP, b1);
	console.log("profil değişimi OK");
} finally {
	console.log("exit ms", await cdpCikis(a));
}

// Kapat ve yeniden aç: işaretler kalıcı.
a = await cdpBaslat(exe, opts);
try {
	const h = helpers(a);
	await h.offline();
	await h.enterProfile("Deneme");
	await h.catalog();
	await h.badgesBe(CPP, ROZETLER);
	console.log("kapat/aç sonrası işaretler OK");
} finally {
	console.log("exit ms", await cdpCikis(a));
}
