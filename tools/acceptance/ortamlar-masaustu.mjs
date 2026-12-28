// 0.9.7 gerçek EXE kabulü: Python, C, Arduino benzetimi ve gerçek MySQL uygulamanın kendi izinleriyle çalışır.
// Taklit arka uç bu komutların izin listesinde olup olmadığını göremez; Arduino derlemesinde bu eksik burada aranır.
// Profil, ayar ve geçici klasörler yapaydır. MySQL kurulu değilse o bölüm atlanır ve yazılır.
//   node tools/test/calistir.mjs gizli --yalniz=ortamlar-masaustu --exe=<praxbyte.exe>
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-ortam-"));
// Öğrencinin MySQL klasörü kullanılmaz; verilen klasör cdpBaslat içinde denetlenir (tools/test/koruma.mjs).
const sql = process.env.PRAXBYTE_SQL_KLASORU ?? join(work, "sql");
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const metin = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
const a = await cdpBaslat(exe, {
	env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), PRAXBYTE_SQL_KLASORU: sql, TEMP: work, TMP: work },
	udf: join(work, "web"),
});
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
async function bekle(s, ms = 20000) { for (const son = Date.now() + ms; Date.now() < son; await sleep(60)) if (await d(`!!(${s})`).catch(() => false)) return; throw Error(`Beklenen durum yok: ${s}\n${await d("document.querySelector('main')?.innerText.slice(0, 2500)").catch(() => "")}`); }
async function tikla(s, ms) { await bekle(`${s} && !${s}.disabled`, ms); await d(`(${s}.click(), true)`); await sleep(120); }
async function cek(ad) { await sleep(300); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); }
async function git(g) { await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(g))}), location.reload(), true)`).catch(() => {}); await bekle("!window.__eski && document.readyState === 'complete'"); }
async function yaz(kod) {
	await bekle(q(".cm-content"));
	await d(`(${q(".cm-content")}.focus(), true)`);
	for (const type of ["keyDown", "keyUp"]) await a.gonder("Input.dispatchKeyEvent", { type, key: "a", code: "KeyA", windowsVirtualKeyCode: 65, modifiers: 2, ...(type === "keyDown" ? { commands: ["selectAll"] } : {}) });
	await a.gonder("Input.insertText", { text: kod });
	await sleep(150);
}
const konsol = `(${q(".pb-js-konsol")}?.innerText ?? "")`;
const calistir = async (beklenen, ms = 60000) => {
	const t = performance.now();
	await tikla(metin("Çalıştır"), 60000);
	await bekle(`${beklenen}.test(${konsol})`, ms);
	return Math.round(performance.now() - t);
};
const olcum = {};
const PROJELER = [["python.proje.stok", "python/stok"], ["c.proje.kutuphane", "c/kutuphane"], ["elektronik.proje.trafik", "elektronik/trafik"]];
try {
	await a.gonder("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
	await bekle(q("form .pb-input"));
	await d(`${q("form .pb-input")}.focus()`);
	await a.gonder("Input.insertText", { text: "Deneme" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));

	await git({ screen: "pylab" });
	await yaz("print('Merhaba', 6 * 7)");
	olcum.pythonIlk = await calistir("/Merhaba 42/");
	await yaz("print('ikinci', sum(range(11)))");
	olcum.pythonIkinci = await calistir("/ikinci 55/");
	await yaz("ad = input('Adın: ')\nprint('Selam', ad)");
	await tikla(metin("Çalıştır"));
	await bekle(q(".pb-term-yanit input"));
	await d(`(${q(".pb-term-yanit input")}.focus(), true)`);
	await a.gonder("Input.insertText", { text: "Ayşe" });
	await tikla(q(".pb-term-yanit button[type=submit]"));
	await bekle(`/Selam Ayşe/.test(${konsol})`);
	await cek("python");
	gecti(`Python çalışır (ilk ${olcum.pythonIlk} ms, ikinci ${olcum.pythonIkinci} ms) ve klavyeden yanıt alır`);
	for (const kod of ["import js", "import socket; socket.create_connection(('127.0.0.1', 9), 1)", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:9/', timeout=1)", "import subprocess; subprocess.run(['cmd', '/c', 'ver'])", "import os; os.listdir('C:/Users')",  "open(r'C:\\Windows\\win.ini')", "import pyodide_js", "import pyodide.http"]) {
		await yaz(`try:\n    ${kod}\n    print('ACILDI')\nexcept BaseException as e:\n    print('KAPALI', type(e).__name__)`);
		await calistir("/ACILDI|KAPALI/");
		assert.match(await d(konsol), /KAPALI/, kod);
	}
	gecti("Python köprüye, ağa, süreçlere ve bilgisayarın dosyalarına ulaşamaz");
	await yaz("while True:\n    pass");
	await tikla(metin("Çalıştır"));
	await sleep(1500);
	assert.equal(await d("1 + 1"), 2);
	await tikla(metin("Durdur"));
	await bekle(`${metin("Durdur")}.disabled`);
	gecti("bitmeyen Python döngüsü arayüzü dondurmaz ve durdurulur");
	// Editörde kod seçilince düğme belirir; seçim yalnız düğmeye basılınca yardımcıya taşınır.
	await yaz("toplam = 0\nfor i in range(3):\n    toplam += i");
	await d(`(${q(".cm-content")}.focus(), true)`);
	for (const type of ["keyDown", "keyUp"]) await a.gonder("Input.dispatchKeyEvent", { type, key: "a", code: "KeyA", windowsVirtualKeyCode: 65, modifiers: 2, ...(type === "keyDown" ? { commands: ["selectAll"] } : {}) });
	await bekle(q(".pb-secim-sor"));
	await cek("secim-dugmesi");
	await tikla(q(".pb-secim-sor"));
	await bekle(`/toplam \\+= i|satır/.test(${q("#pb-ogretmen")}?.innerText ?? "")`);
	await cek("secim-yardimci");
	gecti("seçilen kod düğmeyle yardımcıya taşınır");

	await git({ screen: "clab" });
	await yaz('#include <stdio.h>\nint main(void) { int n; printf("Sayi: "); scanf("%d", &n); printf("Karesi %d\\n", n * n); return 0; }');
	await tikla(metin("Çalıştır"));
	await bekle(q(".pb-term-yanit input"), 60000);
	await d(`(${q(".pb-term-yanit input")}.focus(), true)`);
	await a.gonder("Input.insertText", { text: "12" });
	await tikla(q(".pb-term-yanit button[type=submit]"));
	await bekle(`/Karesi 144/.test(${konsol})`);
	await yaz('#include <stdio.h>\nint main(void) { int d[3] = {1, 2, 3}; int i = 5; d[i] = 9; printf("%d\\n", d[i]); return 0; }');
	await tikla(metin("Çalıştır"));
	await bekle(`/sınır|dizi/i.test(${q(".pb-js-iki")}?.innerText ?? "") && !${metin("Çalıştır")}.disabled`, 60000);
	await cek("c");
	await yaz('#include <iostream>\nint main() { std::cout << 1; }');
	await tikla(metin("Çalıştır"));
	await bekle(`/iostream/.test(${q(".pb-js-iki")}?.innerText ?? "") && ${q(".pb-js-hata")}`, 60000);
	gecti("C gerçek derleyiciyle çalışır, girdi alır, dizi sınırını anlatır ve C++ kodunu kabul etmez");

	await git({ screen: "devrelab" });
	await bekle(q(".pb-dv-orta"));
	await d(`(() => { const s = [...document.querySelectorAll("select")].find((x) => [...x.options].some((o) => o.value === "s:led-yak")); s.value = "s:led-yak"; s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
	await yaz('void setup() {\n  pinMode(13, OUTPUT);\n  Serial.begin(9600);\n}\nvoid loop() {\n  digitalWrite(13, HIGH);\n  Serial.println("acik");\n  delay(500);\n  digitalWrite(13, LOW);\n  Serial.println("kapali");\n  delay(500);\n}');
	const t = performance.now();
	await tikla(metin("Derle ve çalıştır"));
	await bekle(`/acik\\s+kapali/.test(${q(".pb-dv-seri .pb-term")}?.innerText ?? "") && [...document.querySelectorAll(".pb-dv-orta [aria-label]")].some((x) => /LED.*yan/i.test(x.getAttribute("aria-label")))`, 60000);
	olcum.arduino = Math.round(performance.now() - t);
	await cek("arduino");
	await tikla(metin("Durdur"));
	// 0128: osiloskop gerçek derlenmiş programın PWM ve delay sinyalini ölçer.
	await yaz("void setup() {\n  pinMode(13, OUTPUT);\n  analogWrite(9, 128);\n}\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(100);\n  digitalWrite(13, LOW);\n  delay(100);\n}");
	await tikla(metin("Derle ve çalıştır"));
	await tikla(metin("Osiloskop"));
	await bekle(q(".pb-dv-osilo select"), 60000);
	const olc = async (bacak, zaman, kalip, ad) => {
		await bekle(`[...document.querySelectorAll(".pb-dv-osilo select")[0].options].some((o) => new RegExp("(^|D|\\D)${bacak}$").test(o.textContent.trim()))`, 60000);
		await d(`(() => { const s = document.querySelectorAll(".pb-dv-osilo select"), sec = (e, v) => { Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(e, v); e.dispatchEvent(new Event("change", { bubbles: true })); }; sec(s[0], [...s[0].options].find((o) => new RegExp("(^|D|\\D)${bacak}$").test(o.textContent.trim())).value); sec(s[2], "${zaman}"); })()`);
		await bekle(`${kalip}.test(document.querySelector(".pb-dv-osilo ul")?.innerText ?? "")`, 30000);
		await cek(ad);
	};
	await olc(9, 1, /frekans 49\d.* Hz.*görev döngüsü %50/s, "osiloskop-pwm");
	await olc(13, 100, /frekans (4,9|5).*Hz.*görev döngüsü %(49|50|51)/s, "osiloskop-delay");
	gecti("Osiloskop derlenmiş programda PWM'i yaklaşık 490 Hz, delay(100) döngüsünü yaklaşık 5 Hz ölçer");
	await tikla(metin("Durdur"));
	await yaz("void setup() {\n  pinMode(13, OUTPUT)\n}\nvoid loop() {}");
	await tikla(metin("Derle ve çalıştır"));
	await bekle(`${q(".pb-js-hata")} && /satır/.test(${q(".pb-js-hata")}.innerText)`, 60000);
	gecti(`Arduino programı uygulamanın içinde derlenir ve benzetimde çalışır (${olcum.arduino} ms); hata satırı gösterilir`);

	// 0.9.8: üretim EXE'sinde stil dosyalarının sırası değişince proje düğmeleri görünmez oluyordu. Düğme boyu ölçülür
	// ve çözüm gerçek ortamda değerlendirilir.
	for (const [kimlik, dosya] of PROJELER) {
		const { PROJECT } = await import(pathToFileURL(resolve(`apps/desktop/src/projects/${dosya}.ts`)).href);
		await git({ screen: "project", projectId: kimlik, editor: "codemirror" });
		const degerlendir = metin("Projeyi değerlendir");
		await bekle(`${degerlendir} && !${degerlendir}.disabled && ${q(".cm-content")}`, 60000);
		await sleep(400);
		const boy = await d(`${degerlendir}.getBoundingClientRect().height`);
		assert.ok(boy >= 24 && boy <= 48, `${kimlik}: düğme boyu ${boy}`);
		assert.ok(await d(`(() => { const e = ${degerlendir}, r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); })()`), `${kimlik}: düğmeye basılamıyor`);
		await yaz(`${PROJECT.help.solution.join("\n")}\n`);
		const t4 = performance.now();
		await tikla(degerlendir);
		await bekle(`/\\d+\\/\\d+ sınama/.test(document.body.innerText)`, 120000);
		olcum[kimlik] = Math.round(performance.now() - t4);
		const [, gecen, toplam] = (await d("document.body.innerText")).match(/(\d+)\/(\d+) sınama/);
		assert.equal(gecen, toplam, kimlik);
		await cek(`proje-${kimlik}`);
		gecti(`${kimlik} çözümü ${gecen}/${toplam} sınamayı geçer (${olcum[kimlik]} ms)`);
	}

	if (!existsSync(join(sql, "mysql"))) console.log("ATLANDI  MySQL: PRAXBYTE_SQL_KLASORU verilmedi ya da kurulu değil");
	else {
		await git({ screen: "sqlmotor" });
		await bekle(`/kurulu|çalışıyor/.test(${q(".pb-mot-motor")}?.innerText ?? "")`);
		const t2 = performance.now();
		await tikla(metin("Motoru başlat"));
		await bekle(`${metin("Motoru kapat")}`, 90000);
		olcum.mysqlAc = Math.round(performance.now() - t2);
		await yaz("SELECT VERSION() AS surum, DATABASE() AS vt;");
		await tikla(metin("Çalıştır"));
		await bekle(`/8\\.4\\.\\d+/.test(${q(".pb-mot-sag")}?.innerText ?? "")`);
		await cek("mysql");
		const t3 = performance.now();
		await tikla(metin("Motoru kapat"));
		await bekle(metin("Motoru başlat"), 30000);
		olcum.mysqlKapat = Math.round(performance.now() - t3);
		gecti(`gerçek MySQL uygulamadan açılır, sorgu çalışır ve kapanır (${olcum.mysqlAc} / ${olcum.mysqlKapat} ms)`);
	}
	console.log(`ölçüm ${JSON.stringify(olcum)}`);
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	await cdpCikis(a);
	for (let i = 0; i < 20; i++) { try { rmSync(work, { recursive: true, force: true }); break; } catch { await sleep(250); } }
}
