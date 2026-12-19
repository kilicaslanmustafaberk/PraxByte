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
try {
	await wait(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Deneme" });
	await click("form button[type=submit]");
	await click("#welcome + p + div button:last-child");
	await a.gonder("Network.enable", {});
	await a.gonder("Network.emulateNetworkConditions", {
		offline: true,
		latency: 0,
		downloadThroughput: 0,
		uploadThroughput: 0,
	});
	await click('[aria-label="Eğitimler"]');
	// 0.7.1 sonrası C++ kartları da listede; Assembly dersleri kendi bölümünde sayılır.
	const asmCards =
		"document.querySelectorAll('section[aria-label=\"Assembly 8086\"] button.pb-lesson-card')";
	await wait(asmCards + ".length===67");
	await d(asmCards + "[14].click()");
	await click(".pb-lesson-marks button");
	await wait(q('.pb-lesson-marks button[aria-pressed="true"]'));
	await wait(q(".pb-ex"));
	await d('document.querySelector(".pb-demo").scrollIntoView()');
	await d(
		'(window.demoNode=document.querySelector(".pb-ex"),window.pos=document.querySelector(".pb-lessons").scrollTop,true)',
	);
	await click(".pb-demo .pb-button-primary");
	await wait(q(".lesson-lab textarea"));
	await d('document.querySelector(".lesson-lab textarea").focus()');
	await a.gonder("Input.insertText", { text: "; deneme\n" });
	await click(".lesson-lab button:nth-child(1)");
	await click(".lesson-lab button:nth-child(2)");
	await wait(q(".lesson-lab code") + '?.textContent.includes("AX 0005h")');
	await click(".lesson-lab button:nth-child(3)");
	await wait(q(".lesson-lab code") + '?.textContent.includes("AX 0016h")');
	await click(".lesson-lab button:nth-child(4)");
	await wait(
		'window.demoNode===document.querySelector(".pb-ex") && Math.abs(window.pos-document.querySelector(".pb-lessons").scrollTop)<2',
	);
	console.log(
		"67, progress, edited ADD, step, continue, AX=22, retained lesson OK",
	);
	await click('[aria-label="Not defterim"]');
	await click(".pb-note-side-head button");
	await wait(q(".pb-note-body"));
	await d('document.querySelector(".pb-note-body").focus()');
	await a.gonder("Input.insertText", { text: "AX 22" });
	await sleep(1400);
	await click('[aria-label="Ana sayfa"]');
	await click(".pb-home .pb-actions button");
	await wait(q('.pb-lesson-marks button[aria-pressed="true"]'));
	await click('[aria-label="Not defterim"]');
	await click(".pb-note-item");
	await wait(q(".pb-note-body") + '?.value.includes("AX 22")');
	console.log("offline note and resume OK");
} finally {
	console.log("exit ms", await cdpCikis(a));
}
