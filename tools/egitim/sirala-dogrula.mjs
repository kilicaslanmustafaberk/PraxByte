// Satır sıralama sorularını doğrular (0.9.5): satırların BÜTÜN dizilişleri çalıştırılır. İstenen sonucu verenler
// veride kabul edilen sıralarla birebir aynı olmalıdır; yoksa doğru yazan öğrenciye "yanlış" denirdi.
// JavaScript uygulamanın motorunda, Assembly eğitim modelinde, SQL SQLite'ta, C++ ile C WASI derleyicisinde,
// Python gerçek Python'da, Arduino taslakları devre benzetiminde yürür.
// Git ve web parçaları git-web-secim.mjs ile gerçek Git'te ve tarayıcıda yürür.
// Doğru kodu seçme sorularının (sorular/sec.ts) her parçası da aynı yolla çalıştırılıp yazılan sonuçla karşılaştırılır.
// Kullanım: node tools/egitim/sirala-dogrula.mjs [--dok] [cpp|c|python|elektronik|asm8086|tsql|javascript|git|web]
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { sonunaKadar } from "../../apps/desktop/src/jslab/motor/motor.ts";
import { motorYukle } from "../../apps/desktop/src/jslab/motor/yukle.ts";
import { parseNumber, read, run } from "../../apps/desktop/src/lessons/sim8086.ts";
import { TABLOLAR } from "../../apps/desktop/src/lessons/tsql/veri.ts";
import { dizilisKodu, SIRALAMALAR, siraDogru } from "../../apps/desktop/src/sorular/sirala.ts";
import { DEGERLER } from "../../apps/desktop/src/sorular/deger.ts";
import { DURUM_OLCU } from "./durum-olculeri.mjs";
import { gitSonuc, tarayiciyiKapat, webSonuc } from "./git-web-secim.mjs";
import { parcaKodu, SECIMLER } from "../../apps/desktop/src/sorular/sec.ts";

export function* dizilisler(n, bas = []) {
	if (bas.length === n) yield bas;
	else for (let i = 0; i < n; i++) if (!bas.includes(i)) yield* dizilisler(n, [...bas, i]);
}

let motor;
async function jsSonuc(kodlar) {
	motor ??= await motorYukle();
	return kodlar.map((k) => {
		const r = sonunaKadar(motor, { kod: k.join("\n") });
		return r.hata ? null : r.satirlar.map((s) => s.metin).join("\n");
	});
}
const asmSonuc = (kodlar, q) => kodlar.map((k) => {
	const r = run(k, {}, { stepLimit: 2_000, trace: false });
	if (r.error) return null;
	const yazmaclar = q.sonuc.split(", ").map((x) => x.split(" = "));
	if (yazmaclar.every(([a, v]) => read(r.state, a) === parseNumber(v))) return q.sonuc;
	return yazmaclar.map(([a]) => `${a} = ${read(r.state, a)}`).join(", ");
});
function sqlSonuc(kodlar) {
	const db = new DatabaseSync(":memory:");
	for (const t of TABLOLAR) {
		db.exec(`CREATE TABLE ${t.ad} (${t.sutunlar.map((s) => `${s.ad} ${/int/.test(s.tur) ? "INTEGER" : /decimal/.test(s.tur) ? "REAL" : "TEXT"}`).join(", ")})`);
		const e = db.prepare(`INSERT INTO ${t.ad} VALUES (${t.sutunlar.map(() => "?").join(",")})`);
		for (const r of t.satirlar) e.run(...r);
	}
	return kodlar.map((k) => {
		const m = k.join("\n").replaceAll("N'", "'");
		// Noktalı virgül yalnız sonda olabilir; SQLite arkasında kalanı yok sayar, SQL Server saymaz.
		if (!/^[^;]*;\s*$/.test(m)) return null;
		try { const q = db.prepare(m); q.setReturnArrays(true); return q.all().map((r) => r.join(", ")).join(" | "); } catch { return null; }
	});
}
/** Bütün dizilişler tek dosyada ayrı fonksiyonlardır: önce hangilerinin derlendiği, sonra çıktıları bulunur. */
async function cppSonuc(kodlar, _q, c = false) {
	const { C_FLAGS, DENETIM, KOSUCU, WASI_DIR, WASI_FLAGS, WASI_LINK } = await import("./wasi-arac.mjs");
	const BAYRAK = c ? C_FLAGS : WASI_FLAGS;
	const BAS = c ? "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n" : "#include <iostream>\n#include <algorithm>\n#include <memory>\n#include <string>\n#include <vector>\n";
	const d = mkdtempSync(join(tmpdir(), "pb-sirala-"));
	const kos = (exe, a, girdi = "", timeout = 60_000) => new Promise((r, red) => {
		const s = spawn(exe, a, { windowsHide: true, timeout });
		let o = "";
		s.on("error", red);
		for (const y of [s.stdout, s.stderr]) y.setEncoding("utf8").on("data", (x) => { o += x; if (girdi && o.length > 200_000) s.kill(); });
		s.on("close", (c, sinyal) => r({ c, o, sinyal }));
		s.stdin.on("error", () => {});
		s.stdin.end(girdi);
	});
	try {
		// Ayraçlar dengesizse fonksiyon sınırı kayar; bu dizilişler zaten derlenmez.
		const denge = kodlar.map((k) => { let n = 0; for (const c of k.join("\n").replace(/"[^"]*"/g, "")) { if (c === "{") n++; if (c === "}" && --n < 0) return false; } return n === 0; });
		const parca = (i) => `#line 1 "d${i}"\nvoid f${i}(${c ? "void" : ""}) {\n${kodlar[i].join("\n")}\n}\n`;
		let kalan = kodlar.map((_, i) => i).filter((i) => denge[i]);
		writeFileSync(join(d, "t.cpp"), `${BAS}${kalan.map(parca).join("")}int main(${c ? "void" : ""}) { return 0; }\n`);
		const { c: donus, o } = await kos(`${WASI_DIR}/bin/clang.exe`, [...BAYRAK.filter((x) => !/^-(o|c)$/.test(x) && !x.includes("{")), "-fsyntax-only", "-ferror-limit=0", "-Wuninitialized", "-Werror=uninitialized", join(d, "t.cpp")]);
		const bozuk = new Set([...o.matchAll(/^d(\d+):\d+:\d+: (?:fatal )?error/gm)].map((m) => +m[1]));
		if (donus !== 0 && !bozuk.size) throw Error(`derleyici beklenen iletileri vermedi: ${o.slice(0, 300)}`);
		kalan = kalan.filter((i) => !bozuk.has(i));
		// Bitmeyen ya da çöken diziliş, çıktıdaki son işaretten anlaşılır; sonraki çalıştırma onun ardından sürer.
		const govde = c
			? `int main(void) {\nint ilk = 0;\nif (scanf("%d", &ilk) != 1) return 1;\n${kalan.map((i) => `if (${i} >= ilk) { printf("\\n@${i}@"); fflush(stdout); f${i}(); printf("@"); fflush(stdout); }`).join("\n")}\nreturn 0;\n}\n`
			: `int main() {\nint ilk = 0;\nstd::cin >> ilk;\n${kalan.map((i) => `if (${i} >= ilk) { std::cout << "\\n@${i}@" << std::flush; f${i}(); std::cout << "@" << std::flush; }`).join("\n")}\n}\n`;
		writeFileSync(join(d, "main.cpp"), `${BAS}${kalan.map(parca).join("")}${govde}`);
		writeFileSync(join(d, "izinli.txt"), DENETIM.join("\n"));
		const w = join(d, "main.wasm");
		const derle = await kos(`${WASI_DIR}/bin/clang.exe`, [...BAYRAK, join(d, "main.cpp"), "-o", join(d, "main.o")]);
		const bagla = await kos(`${WASI_DIR}/bin/wasm-ld.exe`, WASI_LINK.map((x) => x.replace("{izinli}", join(d, "izinli.txt")).replace("{obj}", join(d, "main.o")).replace("{wasm}", w)));
		if (derle.c || bagla.c) throw Error(`derlenmedi: ${(derle.o + bagla.o).slice(0, 400)}`);
		const s = new Map();
		for (let ilk = 0; ; ) {
			const { o: cikti, sinyal } = await kos(KOSUCU, [w, "--bellek", "64"], `${ilk}\n`, 5_000);
			const p = [...cikti.matchAll(/\n@(\d+)@([^@]*)(@?)/g)];
			for (const [, i, v, son] of p) s.set(+i, son ? v.trimEnd() : null);
			const [, i, , son] = p.at(-1) ?? [];
			// Hiç işaret yazmadan süre dolduysa sonuç yoktur; bunu "boş çıktı" saymak yanlış uyuşmazlık üretir (0128).
			if (i === undefined && sinyal) throw Error("program 5 saniyede başlayamadı; bilgisayar yoğun olabilir, denetimi yeniden çalıştır");
			if (i === undefined || son) break;
			ilk = +i + 1;
		}
		return kodlar.map((_, i) => s.get(i) ?? null);
	} finally { rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}
/** Tek Python sürecinde, her program kendi ad alanında. */
async function pythonSonuc(kodlar) {
	const { spawnSync } = await import("node:child_process");
	const p = spawnSync("python", ["-X", "utf8", fileURLToPath(new URL("python-calistir.py", import.meta.url))], { input: JSON.stringify(kodlar.map((k) => ({ kod: k.join("\n") }))), encoding: "utf8", windowsHide: true, maxBuffer: 1 << 26 });
	if (p.status !== 0) throw Error(p.error?.message ?? p.stderr);
	return JSON.parse(p.stdout).sonuclar.map((r) => (r.hata ? null : r.cikti.trimEnd()));
}
/** Arduino taslakları tek tek derlenir; benzetim yarım saniyeden uzun sürmez. */
async function arduinoSonuc(kodlar) {
	const { arduinoCalistir } = await import("./arduino-arac.mjs");
	const { SAHNELER } = await import("../../apps/desktop/src/devre/sahneler.ts");
	const devre = SAHNELER.find((x) => x.id === "led-yak").devre;
	return (await arduinoCalistir(kodlar.map((k) => ({ kod: k.join("\n"), devre, sure: 1200 })))).map((r) => (r.derlendi && !r.tuzak && !r.tanilar.length ? r.seri.trimEnd() : null));
}
const MOTOR = { javascript: jsSonuc, asm8086: asmSonuc, tsql: sqlSonuc, cpp: cppSonuc, c: (k, q) => cppSonuc(k, q, true), python: pythonSonuc, elektronik: arduinoSonuc, git: gitSonuc, web: webSonuc };

/** Uyuşmazlıkları ve gerçekten çalışan sıraları döndürür. */
export async function siralamaDenetle(q, dil) {
	const l = [...dizilisler(q.satirlar.length)];
	const s = await MOTOR[dil](l.map((d) => dizilisKodu(q, d)), q);
	const calisan = l.filter((_, i) => s[i] === q.sonuc && q.sonuc !== "").map((d) => d.join(""));
	const hatalar = l.filter((d, i) => (s[i] === q.sonuc) !== siraDogru(q, d)).map((d) => `${q.id}: ${d.join("")}`);
	return { hatalar, calisan, asil: s[0], say: l.length };
}

/** Her parçanın gerçek sonucu yazılanla aynı, doğru sonuç yalnız ilk parçada olmalıdır. */
export async function secimDenetle(q, dil) {
	const s = await MOTOR[dil](q.parcalar.map((p) => parcaKodu(q, p)), q);
	return q.parcalar.flatMap((p, i) => [
		...(s[i] === p.sonuc ? [] : [`${q.id} ${i + 1}. parça: yazılan ${JSON.stringify(p.sonuc)}, çıkan ${JSON.stringify(s[i])}`]),
		...(i && p.sonuc === q.sonuc ? [`${q.id} ${i + 1}. parça da doğru sonucu veriyor`] : []),
	]);
}

const YAZDIR = { cpp: (x) => `std::cout << ${x};`, c: (x) => `printf("%d", (int)${x});`, python: (x) => `print(${x})`, javascript: (x) => `console.log(${x});` };
/** Son durum soruları: her sorunun ölçüsü durum-olculeri.mjs içindedir. */
async function durumDenetle(l, dil) {
	const olcu = l.map((q) => DURUM_OLCU[q.id.split(".").at(-1)]);
	const eksik = l.filter((_, i) => !olcu[i]).map((q) => `${q.id}: ölçüsü yok`);
	if (eksik.length) return eksik;
	let s;
	if (dil === "asm8086")
		s = l.map((q, i) => {
			const r = run(q.kod, {}, { stepLimit: 2_000, trace: false });
			if (r.error) return `hata: ${r.error}`;
			const oku = (y) => y === "tepe" ? read(r.state, `w:0x${read(r.state, "SP").toString(16)}`) : read(r.state, y);
			return olcu[i][0].split(" ").map((y) => Number(oku(y))).join(" ");
		});
	else if (dil === "web") s = await webSonuc(l.map((q) => q.kod), null, olcu.map(([x]) => x));
	else if (dil === "git") s = await gitSonuc(l.map((q) => q.kod), { olcu });
	else
		s = await arduinoSonuc(l.map((q, i) => {
			const k = [...q.kod], son = k.indexOf("}", k.indexOf("void setup() {"));
			k.splice(son, 0, ...olcu[i][0].map((x, j) => `Serial.print(${x}); Serial.print("${j < olcu[i][0].length - 1 ? " " : ""}");`));
			k.splice(k.indexOf("void setup() {") + 1, 0, "Serial.begin(9600);");
			return k;
		}));
	return l.flatMap((q, i) => {
		const bek = olcu[i][1] ?? (dil === "asm8086" ? String(parseNumber(q.secenekler[0])) : q.secenekler[0]);
		return s[i] === bek && new Set(q.secenekler).size === 4 ? [] : [`${q.id}: beklenen ${bek}, çıkan ${s[i]}`];
	});
}
/** Son değer soruları: kodun sonuna yazdırma eklenir; SQL'de dönen satırlar sayılır. Yanlış seçenekler doğruyla aynı olamaz. */
export async function degerDenetle(l, dil) {
	if (["asm8086", "web", "git", "elektronik"].includes(dil)) return durumDenetle(l, dil);
	const s = await MOTOR[dil](l.map((q) => (dil === "tsql" ? q.kod : [...q.kod, YAZDIR[dil](q.degisken)])), {});
	return l.flatMap((q, i) => {
		const c = dil === "tsql" && s[i] !== null ? String(s[i] ? s[i].split(" | ").length : 0) : s[i];
		return c === q.secenekler[0] && new Set(q.secenekler).size === 4 ? [] : [`${q.id}: yazılan ${q.secenekler[0]}, çıkan ${c}`];
	});
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
	const dok = process.argv.includes("--dok");
	const istenen = process.argv.slice(2).filter((x) => x in MOTOR);
	const isler = Object.entries(SIRALAMALAR).filter(([d]) => !istenen.length || istenen.includes(d)).flatMap(([d, l]) => l.map((q) => [d, q]));
	// Arduino taslakları zaten kendi içinde koşut derlenir; bu yüzden onlar sırayla denetlenir.
	const sirali = isler.filter(([d]) => d === "elektronik");
	const r = await Promise.all(isler.filter(([d]) => d !== "elektronik").map(async ([d, q]) => [q, await siralamaDenetle(q, d)]));
	for (const [d, q] of sirali) r.push([q, await siralamaDenetle(q, d)]);
	if (dok) for (const [q, x] of r) console.log(q.id, JSON.stringify(x.asil), x.calisan.join(" "));
	const h = r.flatMap(([, x]) => x.hatalar);
	console.log(`${r.length} soru, ${r.reduce((n, [, x]) => n + x.say, 0)} diziliş, ${h.length} uyuşmazlık`);
	if (!dok) for (const x of h.slice(0, 40)) console.log(x);
	const secim = Object.entries(SECIMLER).filter(([d]) => !istenen.length || istenen.includes(d)).flatMap(([d, l]) => l.map((q) => [d, q]));
	const sh = (await Promise.all(secim.map(([d, q]) => secimDenetle(q, d)))).flat();
	console.log(`${secim.length} seçme sorusu, ${secim.reduce((n, [, q]) => n + q.parcalar.length, 0)} parça, ${sh.length} uyuşmazlık`);
	for (const x of sh) console.log(x);
	const dh = [];
	let ds = 0;
	for (const [d, l] of Object.entries(DEGERLER)) {
		if (!l.length || (istenen.length && !istenen.includes(d))) continue;
		ds += l.length;
		dh.push(...(await degerDenetle(l, d)));
	}
	console.log(`${ds} son değer sorusu, ${dh.length} uyuşmazlık`);
	for (const x of dh) console.log(x);
	await tarayiciyiKapat();
	process.exitCode = h.length || sh.length || dh.length ? 1 : 0;
}
