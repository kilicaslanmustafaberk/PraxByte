// Altı ana ekranın her çifti, gerçek işaretçi isabeti ve geçmiş (başsız Edge).
import assert from "node:assert/strict";
import { taklitAc } from "./cpp-taklit.mjs";

const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 900 });
const ad = ["Ana sayfa", "Eğitimler", "Harita", "Laboratuvarlar", "Kod editörü", "Not defterim"];
const baslik = [...ad];
baslik[2] = "Öğrenme haritası";
baslik[4] = "Kod editörü";
const kok = [".pb-home", ".pb-lessons", ".pb-hs", ".pb-lablar", ".pb-editor", ".pb-notes"];
const menu = (i) => t.q(`.pb-rail-item[aria-label="${ad[i]}"]`);
const dugme = (ad) => t.q(`.pb-header button[aria-label^="${ad}:"]`);
const kod = "kod0129";
const not = "not0129";
const beklet = (ms) => new Promise((r) => setTimeout(r, ms));
async function kontrol(i) {
	await t.bekle(`${t.q(kok[i])} && ${menu(i)}?.getAttribute("aria-current")==="page" && document.querySelector(".pb-trail")?.innerText.startsWith("${baslik[i]}")`);
	await t.bekle(`document.querySelectorAll(".pb-rail-item[aria-current]").length===1 && !document.querySelector("dialog[open]") &&
		document.querySelectorAll("${kok.join(",")}").length===1 &&
		[...document.querySelectorAll(".pb-rail-item")].slice(0,6).every(b=>{
			const r=b.getBoundingClientRect();
			return !b.disabled && b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
		})`);
	assert.deepEqual(t.hatalar, []);
}
async function git(b, i) {
	await t.bekle(`${b} && !${b}.disabled`);
	const [x,y] = await t.d(`(() => {const r=${b}.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]})()`);
	for (const type of ["mousePressed","mouseReleased"])
		await t.gonder("Input.dispatchMouseEvent", {type,x,y,button:"left",clickCount:1});
	await kontrol(i);
}
async function yaz(secici, metin) {
	await t.bekle(t.q(secici));
	await t.d(`${t.q(secici)}.focus()`);
	await t.gonder("Input.insertText", {text:metin});
}
try {
	await kontrol(0);
	for (let i=0; i<6; ++i) {
		if (i) await git(menu(i),i);
		if (i===2) {
			await t.d('document.querySelector(".pb-metro-durak").dispatchEvent(new MouseEvent("click",{bubbles:true}))');
			await t.bekle(t.q(".pb-metro-durak[aria-pressed=true]"));
			await yaz(".pb-hs-ara input","Python");
		}
		if (i===5) await t.tikla(t.metin("Yeni not"));
		for (let j=0; j<6; ++j) {
			if (i===j) continue;
			const alan = i===4 ? ".cm-content" : ".pb-note-body";
			const isaret = (i===4 ? kod : not)+j;
			if (i===5 && j===2) await t.d("__taklit.notGecikmesi = 500");
			if (i>=4) await yaz(alan,isaret);
			if (i===5 && j===2) await t.bekle("__taklit.notYaziliyor");
			await git(menu(j),j);
			await git(dugme("Geri"),i);
			if (i>=4) await t.bekle(`(${t.q(alan)}?.value ?? ${t.q(alan)}?.textContent)?.includes("${isaret}")`);
			await git(dugme("İleri"),j);
			console.log("GEÇTİ",ad[i],"→",ad[j]);
			await git(dugme("Geri"),i);
		}
	}
	// Not yazılamadıysa menü etkinliği değişmemeli. Vazgeçince metin kalmalı.
	await t.d('__taklit.notGecikmesi = 0; __taklit.notHatasi = "dolu"');
	await yaz(".pb-note-body","iptal0129");
	await t.tikla(menu(2));
	await t.bekle(t.q("#pb-draft-title"));
	await t.tikla(`[...document.querySelectorAll("dialog[open] button")].find(b=>b.innerText.trim()==="Vazgeç")`);
	await kontrol(5);
	assert.ok(await t.d('document.querySelector(".pb-note-body").value.includes("iptal0129")'));
	await t.d("__taklit.notHatasi = null");
	await t.tikla(t.q(".pb-rail-dugme"));
	await git(menu(2),2);
	await t.d(`${menu(1)}.click(); ${menu(3)}.click()`);
	await kontrol(3);
	await t.git({screen:"pylab"});
	await t.bekle(t.q(".cm-content"));
	await git(menu(0),0);
	await t.git({screen:"lessons",lesson:"cpp.c05-for-dongusu"});
	await t.tikla(t.metin("Odak modu"));
	await t.bekle(`document.querySelector(".pb-rail").hidden`);
	await t.tikla(t.metin("Odak modundan çık"));
	await t.tikla(t.q(".pb-og-dugme"));
	await t.bekle(t.q(".pb-og-secenekler"));
	await git(menu(2),2);
	await beklet(150);
	assert.deepEqual(t.hatalar, []);
} finally {
	await t.kapat();
}
