// Üretim adayıyla geçici profil kabulü. Yalnız uygulamanın kendi sabit örnekleri çalışır.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

/** 0.8.13: bu sınama önceden hazırlanan girdiyi kullanır; konsolun varsayılanı çalışırken yazmaktır. */
const ONCEDEN = `document.querySelector("input[value=onceden]:not(:disabled)")?.click()`;
const exe = resolve(process.argv[2]),
	shots = resolve(process.argv[3]);
mkdirSync(shots, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-cpp-ui-"));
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
const a = await cdpBaslat(exe, opts);
const d = async (s) => (await a.deger(s)).ok;
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const byName = (t) =>
	"Array.from(document.querySelectorAll('button')).find(b=>b.innerText.trim()===" +
	JSON.stringify(t) +
	")";
async function wait(s) {
	for (let i = 0; i < 180; i++) {
		if (await d(`!!(${s})`).catch(() => false)) return;
		await sleep(80);
	}
	throw Error(`${s} ${await d("document.body.innerText.slice(0,160)")}`);
}
async function hit(s) {
	await wait(`${s} && !${s}.disabled`);
	await d(`${s}.click()`).catch(() => {});
	await sleep(110);
}
const click = (s) => hit(q(s)),
	button = (t) => hit(byName(t));
const inv = async (c, args = {}) => {
	const r = await a.inv(c, args);
	if (r.hata) throw Error(JSON.stringify(r.hata));
	return r.ok;
};
async function key(key, code, modifiers = 0) {
	for (const type of ["keyDown", "keyUp"])
		await a.gonder("Input.dispatchKeyEvent", {
			type,
			key,
			code: key.length === 1 ? `Key${key.toUpperCase()}` : key,
			windowsVirtualKeyCode: code,
			modifiers,
		});
	await sleep(85);
}
async function shot(name) {
	await sleep(240);
	const r = await a.gonder("Page.captureScreenshot", { format: "png" });
	writeFileSync(
		join(shots, `${name}.png`),
		Buffer.from(r.result.data, "base64"),
	);
}
async function enter() {
	await wait(q(".pb-home"));
	await click('.pb-home [data-lab="cpp"]');
	await wait(q(".cpp-ekran"));
}
const ready = () => wait(q("[data-islem=derle][aria-disabled=false]"));
const focus = (s) => d(`${q(s)}.focus()`);
const input = (text) => a.gonder("Input.insertText", { text });
async function checkLayout(w, h, ratio) {
	const info = await inv("window_info");
	const monitor = info.monitors.find(
		(m) => m.width === w && m.height === h && Math.abs(m.scale - ratio) < 0.01,
	);
	if (monitor) {
		if (!monitor.current)
			await inv("window_move_to_monitor", { id: monitor.id });
		await sleep(550);
		if ((await inv("window_info")).mode !== "fullscreen")
			await inv("window_set_mode", { mode: "fullscreen" });
		await sleep(650);
	} else
		await a.gonder("Emulation.setDeviceMetricsOverride", {
			width: Math.round(w / ratio),
			height: Math.round(h / ratio),
			deviceScaleFactor: ratio,
			mobile: false,
		});
	const real = await inv("window_info");
	const dims = await d(
		`[innerWidth,innerHeight,devicePixelRatio,document.documentElement.scrollWidth,document.querySelector(".pb-editor-host").clientWidth,document.querySelector("#cpp-alt").clientHeight,Array.from(document.querySelectorAll(".cpp-ekran .lab-dugme,.cpp-ornek,.pb-status,.cpp-ekran .pb-tab")).filter(e=>e.scrollWidth>e.clientWidth+2||e.getBoundingClientRect().right>innerWidth+2).map(e=>e.innerText)]`,
	);
	console.log("layout", w, monitor ? "monitor" : "emulation", dims);
	if (monitor)
		assert.ok(real.monitors.some((m) => m.id === monitor.id && m.current));
	assert.ok(
		Math.abs(dims[0] * dims[2] - w) <= 3 &&
			Math.abs(dims[1] * dims[2] - h) <= 3,
	);
	assert.ok(dims[3] <= dims[0] && dims[4] > 500 && dims[5] >= 120);
	assert.deepEqual(dims[6], []);
	await shot(`ekran-${w}`);
	if (!monitor) await a.gonder("Emulation.clearDeviceMetricsOverride", {});
}
const workspace = async () =>
	inv("workspace_load", { session: (await inv("profile_active")).session });
async function selectFile(name) {
	await d(`${q("#cpp-ad")}.select()`);
	await input(name);
}
const loop = async () => {
	await click("[data-ornek=sonsuz-dongu]");
	// Açık bir dosyadan örneğe geçiş önce kaydı bitirir.
	await ready();
	await d(ONCEDEN);
	await key("F5", 116);
	await wait(
		q(".cpp-durum-calisiyor") +
			" && " +
			q("[data-islem=durdur][aria-disabled=false]"),
	);
};
async function leave() {
	const { x, y } = await d(
		"(()=>{const r=document.querySelector('.pb-profile-button').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()",
	);
	for (const type of ["mousePressed", "mouseReleased"])
		await a.gonder("Input.dispatchMouseEvent", {
			type,
			x,
			y,
			button: "left",
			clickCount: 1,
		});
	await sleep(120);
	console.log(
		"profile",
		await d("document.querySelector('[role=menu]')?.innerText"),
	);
	await hit(
		"Array.from(document.querySelectorAll('[role^=menuitem]')).find(e=>e.textContent.includes('Profil değiştir'))",
	);
	await wait(q(".pb-profile-card"));
}
async function profile(name) {
	await click(`.pb-profile-card[aria-label^="${name}"]`);
	await wait(`${q(".pb-home")} || ${q("#welcome")}`);
	if (await d(`!!${q("#welcome")}`))
		await click("#welcome + p + div button:last-child");
}
async function exitRunning() {
	await loop();
	// WM_SYSKEYDOWN, VK_F4 ve Alt bağlam biti. Yalnız bu testin penceresi.
	if (a.proc.altF4) assert.ok((await a.proc.altF4()) > 0);
	else {
		const command = `$h=(Get-Process -Id ${a.pid}).MainWindowHandle; Add-Type -Name PBWindow -Namespace Test -MemberDefinition '[DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h,uint m,IntPtr w,IntPtr l);'; if(!$h -or ![Test.PBWindow]::PostMessage($h,260,115,540934145)){throw "F4"}`;
		execFileSync("powershell.exe", ["-NoProfile", "-Command", command], {
			windowsHide: true,
		});
	}
	await wait(q("#pb-exit-title"));
	await wait(q(".cpp-durum-calisiyor"));
	await button("Uygulamadan çık");
	for (let n = 0; n < 100 && !a.cikti(); n++) await sleep(50);
	assert.equal(a.cikti()?.kod, 0);
	a.kapat();
	console.log("running exit OK");
}
try {
	await wait(q("form .pb-input"));
	await input("Deneme");
	await click("form button[type=submit]");
	await click("#welcome + p + div button:last-child");
	await enter();
	for (let n = 1; n <= 7; n++) {
		await wait(`${q(".pb-guide small")}?.innerText.startsWith('${n} /')`);
		await wait(`${q(".pb-guide-mark")}?.offsetWidth>0`);
		if (n === 1) await shot("ogretici");
		await click(".pb-guide .pb-button-primary");
	}
	await ready();
	if (process.argv.includes("--derleme")) {
		await d(`${q("[data-islem=derle]")}.click()`);
		await wait(q(".cpp-durum-derleniyor"));
		console.log("compile exit ms", await cdpCikis(a));
		assert.equal(a.cikti()?.kod, 0);
	} else {
		await button("Öğretici");
		await wait(q(".pb-guide"));
		await key("Escape", 27);
		await wait(`!${q(".pb-guide")}`);
		await focus("[data-islem=derle]");
		await key("Tab", 9);
		assert.equal(await d("document.activeElement.dataset.islem"), "calistir");
		await key("Tab", 9, 8);
		assert.equal(await d("document.activeElement.dataset.islem"), "derle");
		const full = (await inv("window_info")).mode === "fullscreen";
		await key("F11", 122);
		await sleep(450);
		assert.notEqual((await inv("window_info")).mode === "fullscreen", full);
		await checkLayout(1920, 1080, 1);
		await checkLayout(2560, 1600, 1.5);
		await click('[aria-label="Dosyalar ve örnekler paneli gizle"]');
		await click('[aria-label="Alt panel gizle"]');
		assert.ok(await d(`!${q("#cpp-sol")}&&!${q("#cpp-alt")}`));
		await shot("dar-panel");
		await click('[aria-label="Dosyalar ve örnekler paneli göster"]');
		await click('[aria-label="Alt panel göster"]');
		await key("F7", 118);
		await wait(q(".cpp-durum-basarili"));
		await d(ONCEDEN);
		await key("F5", 116);
		await wait(`${q(".cpp-stdout")}?.innerText.includes('Merhaba Dünya')`);
		await shot("calisma");
		await click("[data-ornek=derleme-hatasi]");
		await key("F7", 118);
		await wait(q(".cpp-sorun strong"));
		const diag = await d(`${q(".cpp-sorun")}.innerText`);
		console.log("diagnostic", diag);
		assert.match(diag, /Satır 2, Sütun 25/);
		assert.match(diag, /undeclared identifier/);
		await click(".cpp-sorun");
		await wait("document.body.innerText.includes('Satır 2, Sütun 25')");
		await shot("tani");
		await loop();
		await key("F5", 116, 8);
		await wait(q(".cpp-durum-durduruldu"));
		await click("[data-ornek=merhaba]");
		await d(ONCEDEN);
		await key("F5", 116);
		await wait(q(".cpp-stdout"));
		console.log("guide keys compile stop restart OK");
		await button("Kopyala ve düzenle");
		await wait(q(".cpp-dosya"));
		await button("Yeniden adlandır");
		await selectFile("Çalışma");
		await button("Adı değiştir");
		await wait(`${q(".cpp-dosya")}.innerText === "Çalışma.cpp"`);
		await wait(q(".cm-content[contenteditable=true]"));
		await focus(".cm-content");
		await input("// ÖĞRENCİ\n");
		await sleep(1050);
		assert.ok(
			(await workspace()).drafts
				.find((x) => x.id === "cpp-Çalışma")
				.code.includes("ÖĞRENCİ"),
		);
		await d(ONCEDEN);
		await key("F5", 116);
		await key("F7", 118);
		assert.equal(await d(`${q("[data-islem=calistir]")}.ariaDisabled`), "true");
		await focus(".cm-content");
		await input("x".repeat(20001));
		await click("[data-ornek=merhaba]");
		await wait("document.body.innerText.includes('20.000')");
		await wait("document.body.innerText.includes('Sütun 20002')");
		await shot("kayit-koruma");
		await focus(".cm-content");
		await key("z", 90, 2);
		await wait(`${q(".cm-content")}.innerText.includes('ÖĞRENCİ')`);
		console.log("invalid save prevented navigation OK");
		await button("Yeni dosya");
		await selectFile("Çalışma");
		await button("Oluştur");
		await wait("document.body.innerText.includes('zaten var')");
		await selectFile("İkinci");
		await button("Oluştur");
		await wait("document.querySelectorAll('.cpp-dosya').length===2");
		await focus(".cm-content");
		await input("// kayıt");
		await key("s", 83, 2);
		await sleep(220);
		assert.equal(
			(await workspace()).drafts.find((x) => x.id === "cpp-İkinci").code,
			"// kayıt",
		);
		await click(".cpp-dosya");
		await wait(`${q(".cm-content")}?.innerText.includes('ÖĞRENCİ')`);
		console.log("file save, duplicate, autosave OK");
		await inv("profile_create", { name: "Başka", avatar: 2 });
		await leave();
		await profile("Başka");
		await enter();
		await wait(q(".pb-guide"));
		await button("Öğreticiyi geç");
		await ready();
		assert.equal((await workspace()).drafts.length, 0);
		await loop();
		await leave();
		await profile("Deneme");
		await enter();
		// Profile dönünce son kullanılan çalışma dosyası açılır; kullanıcı
		// dosyası derlenmediği için Derle düğmesi kapalı kalır.
		await wait(
			`${q(".cpp-dosya[aria-current=true]")}?.innerText.includes("Çalışma")`,
		);
		assert.equal(await d(`!!${q(".pb-guide")}`), false);
		await wait(q(".cpp-dosya"));
		console.log("profile change OK");
		await exitRunning();
	}
	assert.deepEqual(readdirSync(join(work, "PraxByte-Cpp")), []);
	console.log("temporary jobs empty");
} finally {
	if (!a.cikti()) {
		await shot("hata").catch(() => {});
		console.log("test exit", await cdpCikis(a));
	}
}
