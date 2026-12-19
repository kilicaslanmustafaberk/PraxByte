import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";
const work = mkdtempSync(join(tmpdir(), "pb-tour-"));
const a = await cdpBaslat(resolve(process.argv[2]), {
	env: {
		...process.env,
		PRAXBYTE_AYAR_KLASORU: join(work, "ayar"),
		PRAXBYTE_VERI_KLASORU: join(work, "veri"),
		TEMP: work,
		TMP: work,
	},
	udf: join(work, "web"),
});
const d = async (s) => (await a.deger(s)).ok;
const q = (s) => "document.querySelector(" + JSON.stringify(s) + ")";
async function wait(s) {
	for (let i = 0; i < 100; i++) {
		if (await d("!!(" + s + ")").catch(() => false)) return;
		await sleep(80);
	}
	throw Error(s + " " + (await d("document.body.innerText.slice(-400)")));
}
async function click(s) {
	await wait(q(s) + " && !" + q(s) + ".disabled");
	await d(q(s) + ".click()");
	await sleep(125);
}
const next = ".pb-guide .pb-button-primary";
const size = (width, height) =>
	a.gonder("Emulation.setDeviceMetricsOverride", {
		width,
		height,
		deviceScaleFactor: 1,
		mobile: false,
	});
try {
	await wait(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Deneme" });
	await click("form button[type=submit]");
	await click("#welcome + p + div button:last-child");
	await click('[aria-label="Yardım ve kısayollar"]');
	await click(".pb-help .pb-actions button");
	await size(1024, 650);
	for (let i = 1; i <= 10; i++) {
		await wait(q(".pb-guide small") + "?.innerText.startsWith('" + i + " /')");
		await wait(q(".pb-guide-mark") + "?.offsetWidth>0");
		await wait(q(".pb-guide") + ".getBoundingClientRect().right<=innerWidth");
		if (i === 1) {
			console.log(await d("document.activeElement.outerHTML.slice(0,130)"));
			await d(q(next) + ".focus()");
			for (const type of ["keyDown", "keyUp"])
				await a.gonder("Input.dispatchKeyEvent", {
					type,
					key: " ",
					code: "Space",
					windowsVirtualKeyCode: 32,
				});
		} else await click(next);
	}
	console.log("welcome skip help keyboard tour 10 OK");
	await click('[aria-label="Assembly 8086 laboratuvarı"]');
	await click(next);
	for (const editor of ["codemirror", "monaco"]) {
		if (editor === "monaco") {
			await size(1920, 1080);
			await d(
				'(sessionStorage.setItem("teachLab","1"),sessionStorage.setItem("praxbyte.gorunum", JSON.stringify({screen:"lab",editor:"monaco"})),location.replace("/monaco.html"),true)',
			).catch(() => {});
		}
		await wait(q(editor === "monaco" ? ".monaco-editor" : ".cm-content"));
		for (let i = 1; i <= 13; i++) {
			await wait(
				q(".pb-guide small") + "?.innerText.startsWith('" + i + " /')",
			);
			await click(next);
		}
		await wait(q(".pb-home"));
		console.log(editor, "13 OK");
	}
	const openLab = () => click('[aria-label="Assembly 8086 laboratuvarı"]');
	await openLab();
	await wait(q(".cm-content"));
	await click('[aria-label="Yeni dosya"]');
	await wait(q("#lab-ad-girdi"));
	await d(q("#lab-ad-girdi") + ".select()");
	await a.gonder("Input.insertText", { text: "koru" });
	await click(".lab-ad-form button[type=submit]");
	await wait(q(".lab-sekme-ad") + '?.innerText.includes("koru")');
	await d(q(".cm-content") + ".focus()");
	await a.gonder("Input.insertText", { text: "; KORUNACAK\n" });
	await d(q('[aria-label="Ana sayfa"]') + ".click()");
	await wait(q(".pb-home"));
	await click('[aria-label="Yardım ve kısayollar"]');
	await click(".pb-help .pb-actions button:last-child");
	await wait(q(".lab-sekme-ad") + '?.innerText.includes("İlk toplam")');
	await click('.pb-guide [aria-label="Kapat"]');
	await wait(q(".pb-home"));
	await openLab();
	await wait(q(".cm-content") + '?.innerText.includes("KORUNACAK")');
	await click('[aria-label="Ana sayfa"]');
	await wait(q(".pb-home"));
	console.log("pending draft survived tour OK");
	await a.inv("profile_create", { name: "İkinci", avatar: 2 });
	await click('[aria-label="Yardım ve kısayollar"]');
	await click(".pb-help .pb-actions button");
	await wait(q(".pb-guide"));
	await a.inv("profile_close");
	await d("location.reload()").catch(() => {});
	await wait(q(".pb-profile-card"));
	await click('.pb-profile-card[aria-label^="İkinci"]');
	await wait(q(".pb-home") + " && !" + q(".pb-guide"));
	console.log("profile re-entry OK");
	await click('[aria-label="Yardım ve kısayollar"]');
	await click(".pb-help .pb-actions button");
	await wait(q(".pb-guide"));
} finally {
	console.log("exit ms", await cdpCikis(a));
}
