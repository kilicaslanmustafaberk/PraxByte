// Yanlışlıkla görünür pencere açılmasını önleyen kurallar.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import test from "node:test";
import { TESTLER, YARDIMCILAR } from "./katalog.mjs";
import { sonucKlasoru } from "./sonuc-klasoru.mjs";

const kok = resolve(import.meta.dirname, "../..");
const oku = (p) => readFileSync(join(kok, p), "utf8");
const dosyalar = (k, re) => readdirSync(join(kok, k)).filter((f) => re.test(f)).map((f) => `${k}/${f}`);
const hepsi = [...dosyalar("tools/acceptance", /\.(mjs|ps1)$/), ...dosyalar("tools/performance", /\.(mjs|ps1)$/)];
const izinsiz = { ...process.env };
delete izinsiz.PRAXBYTE_GORUNUR_TEST;

test("her test betiği katalogda; adlar benzersiz", () => {
	const kayitli = new Set(TESTLER.map((t) => t.betik).filter(Boolean));
	assert.deepEqual(hepsi.filter((f) => !kayitli.has(f) && !YARDIMCILAR.includes(basename(f))), []);
	const adlar = TESTLER.map((t) => t.ad);
	assert.equal(new Set(adlar).size, adlar.length);
});

test("pencere açan PowerShell betikleri izin kapısından geçer", () => {
	const acan = hepsi.filter((f) => f.endsWith(".ps1") && /Start-Process|AcceptLib|SendInput|keybd_event|SetForegroundWindow/.test(oku(f)));
	assert.ok(acan.length > 10);
	for (const f of acan) {
		const satirlar = oku(f).split(/\r?\n/);
		const kapi = satirlar.findIndex((s) => s.includes("test\\Izin.ps1"));
		const ilk = satirlar.findIndex((s, i) => i > 0 && /^\s*(Add-Type|Start-Process|New-Item|\. )/.test(s) && !s.includes("Izin.ps1"));
		assert.ok(kapi > 0 && (ilk < 0 || kapi < ilk), f);
	}
});

test("izin yokken kapı, çağıran betiği gerçekten durdurur", () => {
	const k = mkdtempSync(join(tmpdir(), "pb-kapi-"));
	const b = join(k, "dene.ps1");
	writeFileSync(b, `. '${join(import.meta.dirname, "Izin.ps1")}'\n'DEVAM-ETTI'\n`);
	const r = spawnSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", b], { env: izinsiz, encoding: "utf8", windowsHide: true });
	rmSync(k, { recursive: true, force: true });
	assert.notEqual(r.status, 0);
	assert.ok(!r.stdout.includes("DEVAM-ETTI"));
});

test("EXE yalnız ortak kapıdan, Edge yalnız başsız açılır", () => {
	for (const f of hepsi.filter((f) => f.endsWith(".mjs"))) {
		const s = oku(f);
		if (!f.endsWith("lab-cdp.mjs")) assert.ok(!/spawn(Sync)?\(\s*exe\b/.test(s), f);
		for (const m of s.matchAll(/spawn\(\s*edge\b/g)) assert.ok(s.slice(m.index, m.index + 200).includes("--headless"), f);
	}
	assert.match(oku("apps/desktop/tests/browser/run.mjs"), /--headless=new/);
	assert.match(oku("tools/acceptance/lab-cdp.mjs"), /gorunur\s*\?\s*spawn\(exe/);
});

test("izinsiz masaüstü komutu 3 ile durur; varsayılan komut görünür test içermez", () => {
	const r = spawnSync("node", [join(import.meta.dirname, "calistir.mjs"), "masaustu"], { env: izinsiz, encoding: "utf8", windowsHide: true });
	assert.equal(r.status, 3);
	assert.match(r.stderr, /İZİN BEKLİYOR/);
	assert.match(oku("tools/test/calistir.mjs"), /varsayilan: \["arka", "gorunmez"\]/);
	const gorunmez = TESTLER.filter((t) => t.grup !== "masaustu");
	assert.ok(gorunmez.every((t) => !/\.ps1/.test(t.komut.join(" "))));
});

test("her koşunun kendi sonuç klasörü vardır; yalnız eski ve bitmiş koşular silinir", () => {
	const ust = mkdtempSync(join(tmpdir(), "pb-sonuc-"));
	try {
		const olu = 4294967; // Windows süreç numarası dörtle bölünür; bu numara çalışan bir süreç olamaz.
		const an = (n) => new Date(Date.UTC(2026, 0, 1, 0, 0, n));
		const a = sonucKlasoru(ust, an(1));
		const b = sonucKlasoru(ust, an(2), olu, 3);
		assert.notEqual(a, b);
		mkdirSync(join(ust, "baska"));
		const bitenler = [3, 4, 5, 6].map((n) => sonucKlasoru(ust, an(n), olu, 3));
		assert.ok(existsSync(a), "çalışan koşunun klasörü durur");
		assert.ok(existsSync(join(ust, "baska")), "tanınmayan klasör durur");
		assert.deepEqual([b, ...bitenler].map((k) => existsSync(k)), [false, false, true, true, true]);
	} finally {
		rmSync(ust, { recursive: true, force: true });
	}
});

test("eksik, başka grupta veya yanlış yazılmış test sessizce atlanmaz", () => {
	for (const secim of ["--yalniz=kalite,olmayan-test", "--yalniz=kalite,daily", "--yalniz", "--yalniz="]) {
		const r = spawnSync("node", [join(import.meta.dirname, "calistir.mjs"), "arka", secim], { encoding: "utf8", windowsHide: true });
		assert.equal(r.status, 2, secim);
	}
});

test("açıkça seçilen özel sınama EXE olmadan başarı bildirmez", () => {
	const r = spawnSync("node", [join(import.meta.dirname, "calistir.mjs"), "gizli", "--yalniz=cpp-ogrenci-sinama"], { encoding: "utf8", windowsHide: true });
	assert.equal(r.status, 1);
	assert.match(r.stdout, /ÇALIŞMADI/);
});
