// Yanlışlıkla görünür pencere açılmasını önleyen kurallar.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import test from "node:test";
import { TESTLER, YARDIMCILAR } from "./katalog.mjs";
import { ISARET, isaretle, sinamaMi, sinamaOrtami } from "./koruma.mjs";
import { sonucKlasoru } from "./sonuc-klasoru.mjs";

const kok = resolve(import.meta.dirname, "../..");
const oku = (p) => readFileSync(join(kok, p), "utf8");
const dosyalar = (k, re) => readdirSync(join(kok, k)).filter((f) => re.test(f)).map((f) => `${k}/${f}`);
const hepsi = [...dosyalar("tools/acceptance", /\.(mjs|ps1)$/), ...dosyalar("tools/performance", /\.(mjs|ps1)$/)];
const izinsiz = { ...process.env };
delete izinsiz.PRAXBYTE_GORUNUR_TEST;
/// Çalıştırıcı TEMP'i işaretli bir klasöre bağlar; işaretsiz örnek için onun dışına çıkılır (0134).
const isaretsizTemp = () => { let k = tmpdir(); while (existsSync(join(k, ISARET))) k = dirname(k); return k; };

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

test("yalnız işaretli sınama alanı kullanılır; gerçek klasör, kopya işaret ve bağlantı reddedilir", () => {
	const ust = mkdtempSync(join(isaretsizTemp(), "pb-koruma-"));
	// Gerçek uygulama klasörü yerine yapay bir APPDATA denenir.
	const eski = process.env.APPDATA;
	try {
		const a = isaretle(join(ust, "a"));
		assert.ok(sinamaMi(a) && sinamaMi(join(a, "yeni", "alt")));
		const dolu = join(ust, "dolu");
		mkdirSync(dolu);
		writeFileSync(join(dolu, "ogrenci.db"), "x");
		assert.throws(() => isaretle(dolu), /Dolu klasör/);
		writeFileSync(join(dolu, ISARET), a);
		assert.ok(!sinamaMi(dolu), "kopya işaret");
		symlinkSync(dolu, join(a, "bag"), "junction");
		assert.ok(!sinamaMi(join(a, "bag")), "dışarıyı gösteren bağlantı");
		process.env.APPDATA = a;
		const kimlik = JSON.parse(oku("apps/desktop/src-tauri/tauri.conf.json")).identifier;
		assert.ok(!sinamaMi(join(a, kimlik)) || !existsSync(join(a, kimlik)));
		mkdirSync(join(a, kimlik));
		assert.ok(!sinamaMi(join(a, kimlik)), "uygulamanın gerçek klasörü");
		const o = sinamaOrtami({ PRAXBYTE_VERI_KLASORU: join(a, "veri") }, a);
		assert.equal(o.PRAXBYTE_SINAMA, "1");
		assert.ok([o.PRAXBYTE_MODEL_KLASORU, o.PRAXBYTE_SQL_KLASORU, o.PRAXBYTE_AYAR_KLASORU].every((k) => k.startsWith(a) && !existsSync(k)));
		assert.throws(() => sinamaOrtami({ PRAXBYTE_SQL_KLASORU: dolu }, a), /SQL_KLASORU bir sınama alanı değil/);
		assert.throws(() => sinamaOrtami({}, ust), /Sınama alanı değil/);
	} finally {
		process.env.APPDATA = eski;
		rmSync(join(ust, "a", "bag"), { force: true });
		rmSync(ust, { recursive: true, force: true });
	}
});

test("kabuktaki işaretsiz depo klasörüyle hiçbir test başlamaz", () => {
	const k = mkdtempSync(join(isaretsizTemp(), "pb-depo-"));
	try {
		for (const ad of ["PRAXBYTE_SQL_KLASORU", "PRAXBYTE_MODEL_KLASORU"]) {
			const r = spawnSync("node", [join(import.meta.dirname, "calistir.mjs"), "arka", "--yalniz=kalite"], { env: { ...process.env, [ad]: k }, encoding: "utf8", windowsHide: true });
			assert.equal(r.status, 2, ad);
			assert.match(r.stderr, /sınama alanı değil/);
		}
	} finally { rmSync(k, { recursive: true, force: true }); }
});

test("EXE açan ortak kapı korumadan geçer", () => {
	assert.match(oku("tools/acceptance/lab-cdp.mjs"), /\.\.\.sinamaOrtami\(env,/);
	assert.match(oku("tools/test/calistir.mjs"), /ortam\.PRAXBYTE_SINAMA = "1"/);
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

test("PowerShell kabulünde yalnız dışarıdan çalışma dizini alanlara yeni yol verilir", () => {
	for (const t of TESTLER.filter(t => t.komut?.some(x => /Accept-.*\.ps1$/.test(x)))) {
		const betik = t.komut.find(x => /Accept-.*\.ps1$/.test(x));
		const kendi = /\$WorkDir = Join-Path \(\[IO.Path\]::GetTempPath/.test(oku(betik));
		const i = t.komut.indexOf("-WorkDir");
		assert.equal(i < 0, kendi, betik);
		if (!kendi) assert.equal(t.komut[i+1], "{is}-yeni");
	}
});

test("hiçbir test ya da ölçüm betiği uygulamanın gerçek klasörünü adıyla açmaz", () => {
	// Öğrencinin kendi çalıştırdığı kurulum, önkoşul ve yedek betikleri dışında kimse bu adı bilmemeli (0133).
	const izinli = ["test/koruma.mjs", "test/altyapi.test.mjs", "surum/OnKosullar.ps1", "surum/Profil-Yedegi.ps1", "surum/Sina-Profil-Yedegi.ps1", "yerel-model/Kur-YerelModel.ps1"];
	const kok = new URL("../", import.meta.url);
	const l = readdirSync(kok, { recursive: true }).map((x) => x.replaceAll("\\", "/")).filter((x) => /\.(mjs|ps1|py)$/.test(x) && !x.includes("node_modules/"));
	assert.ok(l.length > 50);
	assert.deepEqual(l.filter((x) => !izinli.includes(x) && readFileSync(new URL(x, kok), "utf8").includes("app.praxbyte.desktop")), []);
});
