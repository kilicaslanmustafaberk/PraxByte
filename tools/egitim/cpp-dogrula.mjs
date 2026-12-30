// C++ ders örneklerini gerçek derleyiciyle sınar (0.7.1). Çalıştırma: node tools/egitim/cpp-dogrula.mjs [--seeds 6]
// 0.7.10A: --derleyici wasi aynı denetimleri öğrenci kodunun hattıyla (C++ → WebAssembly → koşucu) yapar.
// Seçenekler crates/cpplab/src/wasi.rs içinden okunur. Yalnız bu ortamda farklı olan programlar
// tools/egitim/wasi-farklari.mjs listesindedir; listede olup artık farklı olmayan program da hata sayılır.
// Geçen programların sonucu research/cpp-lab/arac/onbellek içinde saklanır; derleyici, seçenekler, kod ve
// beklenen sonuç değişmedikçe yeniden derlenmez. --yeniden saklanan sonuçları kullanmaz.
// 0.7.2C: --derleyici llvm ile LLVM-MinGW (research/cpp-lab/Hazirla-LLVM.ps1 ile hazırlanan paket ya da
// PRAXBYTE_LLVM_MINGW / --llvm <klasör>) kullanılır. Varsayılan MSVC'dir; ikisi aynı denetimleri uygular.
//
// Yalnız uygulamayla gelen, yazarların hazırladığı sabit ders örnekleri derlenir ve çalıştırılır; öğrencinin
// kodu hiçbir zaman buraya gelmez. Derleyici kurulmaz: bilgisayarda MSVC (Visual Studio Build Tools) yoksa
// araç "doğrulama yapılmadı" diyerek 3 koduyla çıkar. Programlar geçici bir klasörde, 5 sn süre sınırıyla
// çalışır; klasör sonunda silinir.
//
// Denetlenenler: anlatımdaki tam programların çıktısı, bilerek hatalı örneklerin derlenmemesi, adım adım
// izlemedeki değişken değerleri (std::cerr ile eklenen ölçüm satırları) ve son çıktı, alıştırmaların her
// tohumdaki beklenen çıktısı, değer cevapları ve eksik kod sorularındaki her kabul edilen yazım.
import { execFile, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { cpus, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkTrace, planTrace, readHits } from "./cpp-izleme.mjs";
import { SELF_TEST } from "./cpp-oz-sinama.mjs";
import {
	DENETIM,
	KOSUCU,
	WASI_DIR,
	WASI_FLAGS,
	WASI_LINK,
} from "./wasi-arac.mjs";
import { WASI_FARKLARI } from "./wasi-farklari.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const args = process.argv.slice(2);
const SEEDS = args.includes("--seeds") ? Number(args[args.indexOf("--seeds") + 1]) : 6;
if (!Number.isSafeInteger(SEEDS) || SEEDS < 1) throw new Error("Tohum sayısı pozitif tam sayı olmalı.");
// --ders <metin>: yalnız kimliğinde bu metin geçen dersler (değişen dersleri hedefli doğrulamak için).
const ONLY = args.includes("--ders") ? args[args.indexOf("--ders") + 1] : null;
// --is <n>: aynı anda en çok n derleme; bilgisayar kullanılırken yük düşük tutulur.
const IS = args.includes("--is")
	? Math.max(1, Number(args[args.indexOf("--is") + 1]) || 1)
	: Math.max(1, Math.min(args.includes("wasi") ? 16 : 8, cpus().length - 4));
// --oz-sinama: kasıtlı hatalı izleme örneklerinin yakalandığını, doğru örneğin geçtiğini gösterir.
const SELF = args.includes("--oz-sinama");
const DERLEYICI = args.includes("--derleyici")
	? args[args.indexOf("--derleyici") + 1]
	: "msvc";
const LLVM = DERLEYICI === "llvm";
const WASI = DERLEYICI === "wasi";
const LLVM_DIR =
	(args.includes("--llvm") && args[args.indexOf("--llvm") + 1]) ||
	process.env.PRAXBYTE_LLVM_MINGW ||
	join(
		dirname(fileURLToPath(import.meta.url)),
		"../../research/cpp-lab/arac/llvm-mingw-20261215-ucrt-x86_64",
	);
// MSVC /W4 /permissive- karşılığı: -Wall -Wextra -pedantic-errors. Statik bağlama: EXE yalnız Windows UCRT'ye bağlı.
const LLVM_FLAGS = [
	"--no-default-config",
	"--driver-mode=g++",
	"--target=x86_64-w64-mingw32",
	"-rtlib=compiler-rt",
	"-unwindlib=libunwind",
	"-stdlib=libc++",
	"-fuse-ld=lld",
	"-static",
	"-std=c++20",
	"-Wall",
	"-Wextra",
	// Standart dışı uzantılar (ör. değişken boyutlu dizi) hata olsun; MSVC /permissive- ile ve
	// derslerdeki "derlenmez" anlatımıyla uyumlu (0053).
	"-pedantic-errors",
	"-finput-charset=UTF-8",
	"-fexec-charset=UTF-8",
	"-fno-color-diagnostics",
	// --ub (0.7.8B): taşma, sıfıra bölme, sınır dışı dizi gibi tanımsız davranışta program durur.
	...(args.includes("--ub")
		? [
				"-fsanitize=signed-integer-overflow,integer-divide-by-zero,shift,float-cast-overflow,bounds,null,return,unreachable,bool,enum,alignment",
				"-fsanitize-trap=all",
				"-ftrivial-auto-var-init=pattern",
			]
		: []),
];
const FLAGS = [
	"/nologo",
	"/std:c++20",
	"/EHsc",
	"/W4",
	"/permissive-",
	"/utf-8",
];

function findVcvars() {
	if (process.env.PRAXBYTE_VCVARS && existsSync(process.env.PRAXBYTE_VCVARS))
		return process.env.PRAXBYTE_VCVARS;
	const vswhere =
		"C:/Program Files (x86)/Microsoft Visual Studio/Installer/vswhere.exe";
	if (!existsSync(vswhere)) return null;
	const dir = execFileSync(
		vswhere,
		["-products", "*", "-latest", "-property", "installationPath"],
		{ encoding: "utf8" },
	).trim();
	const bat = join(dir, "VC/Auxiliary/Build/vcvars64.bat");
	return dir && existsSync(bat) ? bat : null;
}

function msvcEnv(bat) {
	const out = execFileSync(
		"cmd.exe",
		["/d", "/s", "/c", `"call "${bat}" >nul 2>nul && set"`],
		{
			encoding: "utf8",
			windowsVerbatimArguments: true,
		},
	);
	const env = {};
	for (const line of out.split(/\r?\n/)) {
		const i = line.indexOf("=");
		if (i > 0) env[line.slice(0, i)] = line.slice(i + 1);
	}
	env.VSLANG = "1033"; // derleyici iletileri İngilizce: raporda kod sayfası bozulması olmasın
	return env;
}

const hasMain = (code) => code.some((l) => /\bint\s+main\s*\(/.test(l));
const lines = (s) => {
	const a = s
		.replace(/\r\n?/g, "\n")
		.split("\n")
		.map((l) => l.replace(/[ \t]+$/, ""));
	while (a.length && a.at(-1) === "") a.pop();
	return a;
};
const unquote = (v) => String(v).replace(/^(['"])(.*)\1$/, "$2");
const sameValue = (want, got) => {
	const a = unquote(want);
	if (a === got) return true;
	const x = Number(a.replace(",", "."));
	const y = Number(got);
	return (
		Number.isFinite(x) &&
		Number.isFinite(y) &&
		Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x))
	);
};

/** main'in açıldığı satırdan sonra cerr ayarı, istenen satırlardan sonra ölçüm satırı ekler. */
function instrument(code, probes) {
	const out = [];
	for (const [i, l] of code.entries()) {
		out.push(l);
		if (/\bint\s+main\s*\(\s*\)\s*\{/.test(l))
			out.push("std::cerr << std::boolalpha; std::cerr.precision(17);");
		for (const p of probes.get(i) ?? []) out.push(p);
	}
	return out;
}
const probeLine = (tag, names) =>
	`std::cerr << "@@${tag}"${names.map((n) => ` << " " << "${n}=" << (${n})`).join("")} << "\\n";`;

/** Ölçüm çıktısını [{tag, values}] dizisine çevirir. */
const readProbes = (err) =>
	err
		.split(/\r?\n/)
		.filter((l) => l.startsWith("@@"))
		.map((l) => {
			const [tag, ...rest] = l.slice(2).split(" ");
			return {
				tag,
				values: Object.fromEntries(
					rest.map((kv) => [
						kv.slice(0, kv.indexOf("=")),
						kv.slice(kv.indexOf("=") + 1),
					]),
				),
			};
		});

async function main() {
	const clang = join(LLVM_DIR, "bin/clang-23.exe");
	if (WASI && !existsSync(`${WASI_DIR}/bin/clang.exe`)) {
		console.log(
			`C++ doğrulaması yapılmadı: WASI paketi bulunamadı (${WASI_DIR}).`,
		);
		process.exit(3);
	}
	const bat = LLVM || WASI ? null : findVcvars();
	if (LLVM && !existsSync(clang)) {
		console.log(
			`C++ doğrulaması yapılmadı: LLVM-MinGW bulunamadı (${clang}). Derleyici kurulmadı.`,
		);
		process.exit(3);
	}
	if (!LLVM && !WASI && !bat) {
		console.log(
			"C++ doğrulaması yapılmadı: MSVC bulunamadı (PRAXBYTE_VCVARS ile vcvars64.bat yolu verilebilir). Derleyici kurulmadı.",
		);
		process.exit(3);
	}
	// LLVM için asgari ortam: PATH ve kullanıcı değişkenleri verilmez, derleyici mutlak yoldan çağrılır.
	const env =
		LLVM || WASI
			? { SystemRoot: process.env.SystemRoot, TEMP: tmpdir(), TMP: tmpdir() }
			: msvcEnv(bat);
	const url = (p) =>
		pathToFileURL(join(ROOT, "apps/desktop/src/lessons", p)).href;
	const { CATALOG } = await import(url("catalog.ts"));
	const jobs = [];
	const add = (job) => jobs.push(job);
	let skipped = 0;
	const loadErrors = [];
	const metas = SELF
		? []
		: CATALOG.filter(
				(m) => m.course.id === "cpp" && (!ONLY || m.id.includes(ONLY)),
			);
	for (const meta of metas) {
		const l = await meta.load().catch(() => null);
		if (!l) {
			loadErrors.push(`Ders yüklenemedi: ${meta.id}`);
			continue;
		}
		for (const s of [...l.intro, ...l.details]) {
			if (!s.code || !hasMain(s.code)) continue;
			const where = `${meta.id} / ${s.heading}`;
			if (s.compileError) add({ where, code: s.code, expect: "fail" });
			else
				add({
					where,
					code: s.code,
					input: s.input,
					output: s.output,
					expect: s.output ? "run" : "compile",
				});
		}
		const izler = [
			["adım adım izleme", l.trace],
			// Anlatım bölümünün kendi izlemesi (0.9.0): kod ve girdi bölümünkidir.
			...l.intro
				.filter((s) => s.code && s.izleme)
				.map((s) => [
					`izleme: ${s.heading}`,
					{ ...s.izleme, code: s.code, input: s.input },
				]),
		];
		for (const [ad, t] of izler) {
			if (!t || !hasMain(t.code)) continue;
			// Ölçüm sırası denetlenir: tablodaki dal ve tur sayısı gerçek çalışmayla aynı olmalı (cpp-izleme.mjs).
			const plan = planTrace(t);
			add({
				where: `${meta.id} / ${ad}`,
				code: instrument(t.code, plan.probes),
				input: t.input,
				output: t.steps.at(-1).out,
				expect: "run",
				path: plan.expected,
			});
		}
		for (const g of l.exercises)
			for (let seed = 0; seed < SEEDS; seed++) {
				const e = g.make(seed);
				const where = `${meta.id} / ${g.id} / tohum ${seed}`;
				if (e.kind === "fill") {
					let k = 0;
					const fill = (vals) =>
						e.code.map((line) =>
							line.replace(/___/g, () => vals[k++ % vals.length] ?? ""),
						);
					for (const [i, list] of e.accept.entries())
						for (const alt of list) {
							const vals = [...e.answer];
							vals[i] = alt;
							k = 0;
							const code = fill(vals);
							if (!hasMain(code)) {
								skipped++;
								continue;
							}
							add({
								where: `${where} / boşluk ${i + 1}: ${alt}`,
								code,
								input: e.input,
								output: e.expected,
								expect: e.expected ? "run" : "compile",
							});
						}
					continue;
				}
				if (!e.code.length || !hasMain(e.code)) continue;
				if (e.compileError) add({ where, code: e.code, expect: "fail" });
				else if (e.badCode) skipped++;
				else if (e.kind === "output")
					add({
						where,
						code: e.code,
						input: e.input,
						output: e.expected,
						expect: "run",
					});
				else if (e.kind === "predict") {
					const ret = e.code.findLastIndex((x) =>
						/^\s*return\s+0\s*;\s*$/.test(x),
					);
					const probes = new Map([
						[
							ret - 1,
							[
								probeLine(
									"P",
									e.fields.map((f) => f.key),
								),
							],
						],
					]);
					add({
						where,
						code: instrument(e.code, probes),
						input: e.input,
						expect: "run",
						probes: [
							{
								tag: "P",
								vars: Object.fromEntries(
									e.fields.map((f) => [f.key, String(f.answer)]),
								),
							},
						],
					});
				} else add({ where, code: e.code, input: e.input, expect: "compile" });
			}
	}
	if (SELF)
		for (const t of SELF_TEST) {
			const plan = planTrace(t.trace);
			add({
				where: t.where,
				code: instrument(t.trace.code, plan.probes),
				output: t.trace.steps.at(-1).out,
				expect: "run",
				path: plan.expected,
				mustFail: t.mustFail,
			});
		}
	// Aynı program ve girdi bir kez derlenir.
	const unique = new Map();
	for (const j of jobs) {
		const key = JSON.stringify([
			j.code,
			j.input ?? null,
			j.expect,
			j.output ?? null,
			j.probes ?? null,
			j.path ?? null,
		]);
		if (!unique.has(key)) unique.set(key, j);
	}
	const list = [...unique.values()];
	const dir = mkdtempSync(join(tmpdir(), "praxbyte-cpp-"));
	if (WASI) writeFileSync(join(dir, "izinli.txt"), DENETIM.join("\n"));
	// Saklanan sonuçlar: anahtar derleyici, koşucu, seçenekler ve programın bütün beklentisidir.
	const ozet = (...x) =>
		createHash("sha256").update(JSON.stringify(x)).digest("hex");
	// Ortamdan bağımsız olarak kaynak, girdi ve bütün beklentileri karşılaştır.
	console.log(`Envanter: ${metas.length} ders, tohum 0–${SEEDS - 1}, SHA-256 ${ozet([...unique.keys()].sort())}`);
	const kimlik = WASI
		? ozet(
				readFileSync(`${WASI_DIR}/VERSION`, "utf8"),
				WASI_FLAGS,
				WASI_LINK,
				ozet(readFileSync(KOSUCU).toString("base64")),
			)
		: LLVM
			? ozet(LLVM_DIR, LLVM_FLAGS)
			: null;
	const onbellekYolu = join(
		ROOT,
		`research/cpp-lab/arac/onbellek/${DERLEYICI}${args.includes("--ub") ? "-ub" : ""}.json`,
	);
	const eskiler =
		kimlik && !args.includes("--yeniden") && existsSync(onbellekYolu)
			? JSON.parse(readFileSync(onbellekYolu, "utf8"))
			: {};
	const gecenler = {};
	let saklanan = 0;
	const anahtar = (j) =>
		ozet(
			kimlik,
			j.code,
			j.input ?? null,
			j.expect,
			j.output ?? null,
			j.probes ?? null,
			j.path ?? null,
		);
	const farkli = new Map();
	const farkGrubu = (j) => WASI_FARKLARI.find((f) => f.program.test(j.where));
	const errors = [...loadErrors];
	const warned = [];
	const caught = [];
	const exec = (file, argv, opts) =>
		new Promise((res) => {
			const p = execFile(
				file,
				argv,
				{ ...opts, encoding: "utf8", maxBuffer: 1 << 20 },
				(err, stdout, stderr) =>
					res({
						code: err ? (err.code ?? 1) : 0,
						killed: !!err?.killed,
						stdout,
						stderr,
					}),
			);
			if (opts.input !== undefined) p.stdin.end(opts.input);
		});
	let next = 0;
	async function worker() {
		while (next < list.length) {
			const n = next++;
			const j = list[n];
			const errs = [];
			const ak = kimlik && !SELF ? anahtar(j) : null;
			if (ak && eskiler[ak] !== undefined) {
				gecenler[ak] = eskiler[ak];
				if (eskiler[ak]) warned.push(eskiler[ak]);
				saklanan++;
				continue;
			}
			let uyari = "";
			try {
				const base = join(dir, `p${n}`);
				writeFileSync(`${base}.cpp`, `${j.code.join("\n")}\n`, "utf8");
				const c = WASI
					? await exec(
							`${WASI_DIR}/bin/clang.exe`,
							[...WASI_FLAGS, `p${n}.cpp`, "-o", `p${n}.o`],
							{ cwd: dir, env, input: "" },
						)
					: LLVM
						? await exec(
								clang,
								[...LLVM_FLAGS, `p${n}.cpp`, "-o", `p${n}.exe`],
								{
									cwd: dir,
									env,
									input: "",
								},
							)
						: await exec(
								"cl.exe",
								[...FLAGS, `p${n}.cpp`, `/Fe:p${n}.exe`, `/Fo:p${n}.obj`],
								{ cwd: dir, env, input: "" },
							);
				if (LLVM || WASI) c.stdout += c.stderr;
				if (WASI && c.code === 0) {
					const b = await exec(
						`${WASI_DIR}/bin/wasm-ld.exe`,
						WASI_LINK.map((x) =>
							x
								.replace("{izinli}", "izinli.txt")
								.replace("{obj}", `p${n}.o`)
								.replace("{wasm}", `p${n}.wasm`),
						),
						{ cwd: dir, env, input: "" },
					);
					c.code = b.code;
					c.stdout += b.stdout + b.stderr;
				}
				const ok = c.code === 0;
				if (j.expect === "fail") {
					if (ok) errs.push(`Derlenmemesi gereken örnek derlendi: ${j.where}`);
					continue;
				}
				if (!ok) {
					const msg =
						c.stdout.split(/\r?\n/).find((x) => /error/.test(x)) ??
						c.stdout.slice(0, 300);
					errs.push(`Derlenmedi: ${j.where}: ${msg.replace(dir, "").trim()}`);
					continue;
				}
				const WARN = LLVM || WASI ? /warning:/ : /warning C\d+/;
				if (WARN.test(c.stdout)) {
					uyari = `${j.where}: ${c.stdout
						.split(/\r?\n/)
						.find((x) => WARN.test(x))
						.replace(/^.*?warning/, "warning")}`;
					warned.push(uyari);
				}
				if (j.expect !== "run") continue;
				const input = j.input ? `${j.input.join("\n")}\n` : "";
				const cwd = mkdtempSync(join(dir, "run-"));
				const r = await exec(
					WASI ? KOSUCU : `${base}.exe`,
					WASI ? [`${base}.wasm`, "--bellek", "64"] : [],
					{ cwd, env, input, timeout: WASI ? 15000 : 5000 },
				);
				const tuzak = WASI && r.stderr.split("\u0001PB-WASI ")[1]?.trim();
				if (tuzak) errs.push(`Çalışırken durdu: ${j.where}: ${tuzak}`);
				if (r.killed) {
					errs.push(`Süre aşıldı: ${j.where}`);
					continue;
				}
				if (j.output) {
					const got = lines(r.stdout);
					const want = lines(j.output.join("\n"));
					if (JSON.stringify(got) !== JSON.stringify(want))
						errs.push(
							`Çıktı farklı: ${j.where}\n  beklenen: ${JSON.stringify(want)}\n  gözlenen: ${JSON.stringify(got)} (çıkış ${r.code})`,
						);
				}
				if (j.path)
					for (const e of checkTrace(j.path, readHits(r.stderr), sameValue))
						errs.push(`${j.where}: ${e}`);
				if (j.probes) {
					const seen = readProbes(r.stderr);
					for (const p of j.probes) {
						const s = seen.find((x) => x.tag === p.tag);
						if (!s) {
							errs.push(`Ölçüm alınamadı: ${j.where} ${p.tag}`);
							continue;
						}
						for (const [k, v] of Object.entries(p.vars))
							if (!sameValue(v, s.values[k] ?? ""))
								errs.push(
									`Değer farklı: ${j.where} ${p.tag} ${k}: beklenen ${v}, gözlenen ${s.values[k]}`,
								);
					}
				}
			} finally {
				// Öz-sınama: kasıtlı hatalı örnek bir hata üretmeli, doğru örnek hiç üretmemeli.
				if (j.mustFail === true) {
					if (errs.length) caught.push(errs[0]);
					else errors.push(`Kasıtlı hata yakalanmadı: ${j.where}`);
				} else {
					const f = WASI && farkGrubu(j);
					if (f && errs.length) {
						farkli.set(f, [
							...(farkli.get(f) ?? []),
							`${j.where}: ${errs[0].split("\n").slice(-1)[0]}`,
						]);
						errs.length = 0;
					}
					// Yalnız geçen program saklanır; kalan her çalıştırmada yeniden denenir.
					else if (!errs.length && ak) gecenler[ak] = uyari;
					errors.push(...errs);
				}
			}
		}
	}
	const started = Date.now();
	await Promise.all(
		Array.from(
			{ length: IS },
			worker,
		),
	);
	if (kimlik && !SELF) {
		mkdirSync(dirname(onbellekYolu), { recursive: true });
		writeFileSync(
			onbellekYolu,
			JSON.stringify(ONLY ? { ...eskiler, ...gecenler } : gecenler),
		);
	}
	rmSync(dir, { recursive: true, force: true });
	const cl = WASI
		? execFileSync(`${WASI_DIR}/bin/clang.exe`, ["--version"], {
				env,
				encoding: "utf8",
			}).split(/\r?\n/)[0]
		: LLVM
			? execFileSync(clang, ["--version"], { env, encoding: "utf8" }).split(
					/\r?\n/,
				)[0]
			: execFileSync("cmd.exe", ["/d", "/c", "cl.exe 2>&1"], {
					env,
					encoding: "utf8",
				}).split(/\r?\n/)[0];
	console.log(
		`Derleyici: ${cl.trim()} · ${(WASI ? WASI_FLAGS : LLVM ? LLVM_FLAGS : FLAGS).join(" ").replaceAll(WASI_DIR, "{kok}")}`,
	);
	console.log(
		`Sınanan program: ${list.length} (tekrarsız, ${saklanan} saklanan sonuç), atlanan bilerek hatalı/parça: ${skipped}, süre ${Math.round((Date.now() - started) / 1000)} sn`,
	);
	const say = (e) => list.filter((j) => j.expect === e).length;
	console.log(
		`Beklenti: çıktısı ya da değerleri denetlenen ${say("run")}, yalnız derlenen ${say("compile")}, derlenmemesi gereken ${say("fail")}`,
	);
	if (WASI) {
		let t = 0;
		for (const f of WASI_FARKLARI) {
			const l = farkli.get(f) ?? [];
			t += l.length;
			console.log(`Bilinen ortam farkı · ${f.neden}: ${l.length}`);
			for (const x of l) console.log(`  · ${x}`);
			if (!l.length && !ONLY)
				errors.push(`Artık fark görülmüyor, listeden çıkar: ${f.program}`);
		}
		console.log(
			`WASI uyumluluğu: ${list.length - t - errors.length}/${list.length}`,
		);
	}
	console.log(`Uyarı veren program: ${warned.length}`);
	for (const w of warned) console.log(`  · ${w}`);
	if (SELF) {
		console.log(
			`Öz-sınama: ${SELF_TEST.length} örnek, yakalanan kasıtlı hata: ${caught.length}`,
		);
		for (const m of caught) console.log(`  ✓ yakalandı: ${m}`);
	}
	if (errors.length) {
		console.log(`HATA: ${errors.length}`);
		for (const e of errors) console.log(`  ✗ ${e}`);
		process.exit(1);
	}
	console.log("Bütün C++ ders örnekleri beklenen sonucu verdi.");
}

await main();
