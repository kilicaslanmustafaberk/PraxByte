// 0.9.5 meslek görevleri (taklit arka uç; SQL, JavaScript ve Assembly gerçekten çalışır). Talep, kabul koşulları, eski kodun
// kalması, çözümün geçmesi, rapor ve teslim notunun saklanması denetlenir. Kullanım: node tools/acceptance/meslek-gorevi.mjs <ekran>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { UYGULAMALAR as ASM } from "../../apps/desktop/src/uygulamalar/asm.ts";
import { UYGULAMALAR as CPP } from "../../apps/desktop/src/uygulamalar/cpp.ts";
import { UYGULAMALAR as JS } from "../../apps/desktop/src/uygulamalar/js.ts";
import { UYGULAMALAR as SQL } from "../../apps/desktop/src/uygulamalar/sql.ts";
import { taklitAc } from "./cpp-taklit.mjs";
import { sqlSunucusu } from "./sql-motor.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const sunucu = await sqlSunucusu();
const DENE = { cpp: "Örneklerle çalıştır", asm8086: "Çalıştır ve denetle", tsql: "Örnek tablolarda dene", javascript: "Kodumu denetle" };

async function gorev(e, liste) {
	const u = liste.find((x) => x.is);
	const t = await taklitAc({ gorunum: { screen: "start" }, sqlAdres: sunucu.adres, izin: e === "cpp", w: 1366, h: 768 });
	const rapor = () => t.d(`document.querySelector(".pb-is-teslim dl").innerText`);
	try {
		if (e === "cpp") await t.d(`__taklit.dogru = {}; 1`);
		await t.git({ screen: "lessons", egitim: e, sekme: "uygulamalar" });
		await t.bekle(t.q(`[data-uygulama="${u.id}"]`));
		const ilk = await t.d(`document.querySelector("[data-uygulama]").dataset.uygulama`);
		assert.ok(liste.find((x) => x.id === ilk)?.is, `listenin başında meslek görevi yerine ${ilk} var`);
		await t.cek(join(ekran, `is-liste-${e}.png`));
		await t.tikla(`document.querySelector('[data-uygulama="${u.id}"] button')`);
		await t.bekle(t.q(".pb-is blockquote"));
		assert.equal(await t.d(`document.querySelectorAll(".pb-is li").length`), u.is.kabul.length);
		assert.match(await rapor(), /Henüz denenmedi/);
		await t.cek(join(ekran, `is-${e}.png`));
		const dene = async (kod, durum) => {
			await t.deger(".pb-uyg-alan", kod);
			await t.tikla(t.metin(DENE[e]));
			await t.bekle(`${t.q(".pb-is-teslim dl")}.innerText.includes(${JSON.stringify(durum)})`);
		};
		if (e !== "cpp") {
			await dene(`${u.baslangic.join("\n")}\n`, "bütün denetimlerden geçmedi");
			await dene(u.alternatif.kod.join("\n"), "Bütün denetimlerden geçti");
			assert.match(await rapor(), /Deneme sayısı\s+2/);
			// Kod değişince eski başarı yeni koda aitmiş gibi durmaz.
			await t.deger(".pb-uyg-alan", `${u.cozum.join("\n")}\n`);
			assert.match(await rapor(), /Son denemeden sonra değişti/);
		}
		await t.d(`[...document.querySelectorAll(".pb-uyg summary")].find((x) => x.innerText.includes("Örnek çözümü göster")).click()`);
		await t.bekle(`${t.q(".pb-is-teslim dl")}.innerText.includes("geçmeden önce açtın")`);
		await t.deger("#pb-is-not", "Hata bulundu ve düzeltildi.");
		await t.d(`${t.q(".pb-is-teslim")}.scrollIntoView({ block: "center" }); 1`);
		await t.cek(join(ekran, `is-rapor-${e}.png`));
		await t.git({ screen: "start" });
		await t.git({ screen: "lessons", egitim: e, sekme: "uygulamalar" });
		await t.bekle(`${t.q(".pb-uyg")} || ${t.q("[data-uygulama]")}`);
		if (!(await t.d(`!!${t.q(".pb-uyg")}`))) await t.tikla(`document.querySelector('[data-uygulama="${u.id}"] button')`);
		await t.bekle(t.q("#pb-is-not"));
		assert.equal(await t.d(`${t.q("#pb-is-not")}.value`), "Hata bulundu ve düzeltildi.");
		for (const [w, h] of [[1024, 640], [1920, 1080]]) {
			await t.boyut(w, h);
			assert.ok((await t.d("document.documentElement.scrollWidth - innerWidth")) <= 0, `${w} taşma`);
		}
		assert.deepEqual(t.hatalar, []);
		console.log(`geçti: ${u.id}`);
	} finally { await t.kapat(); }
}
const r = await Promise.allSettled([gorev("cpp", CPP), gorev("asm8086", ASM), gorev("tsql", SQL), gorev("javascript", JS)]);
await sunucu.kapat?.();
for (const x of r) if (x.status === "rejected") console.error(x.reason);
process.exit(r.some((x) => x.status === "rejected") ? 1 : 0);
