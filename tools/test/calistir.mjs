// Toplu test komutu. Varsayılan: yalnız kullanıcıyı rahatsız etmeyen testler (arka + görünmez).
//   node tools/test/calistir.mjs [arka|gorunmez|gizli|hepsi|masaustu|liste] [--yalniz=ad,ad]
//        [--exe=<praxbyte.exe>] [--eski=<önceki praxbyte.exe>] [--ogrenci=<ogrenci-sinama EXE>] [--izin]
// "hepsi" = arka + gorunmez + gizli. "masaustu" yalnız --izin ile, kullanıcı açıkça istediğinde çalışır.
import { spawn } from "node:child_process";
import { closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, rmSync } from "node:fs";
import { constants, cpus, setPriority, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { GORUNUR_TEKRAR, TESTLER } from "./katalog.mjs";
import { sonucKlasoru } from "./sonuc-klasoru.mjs";
import { ogrenciYolu } from "./wasi-yolu.mjs";

const arg = process.argv.slice(2);
const deger = (ad) => arg.find((a) => a.startsWith(`--${ad}=`))?.slice(ad.length + 3);
const istek = arg.find((a) => !a.startsWith("--")) ?? "varsayilan";
const GRUPLAR = { varsayilan: ["arka", "gorunmez"], hepsi: ["arka", "gorunmez", "gizli"], arka: ["arka"], gorunmez: ["gorunmez"], gizli: ["gizli"], masaustu: ["masaustu"], liste: [] };
if (!GRUPLAR[istek]) { console.error(`Bilinmeyen grup: ${istek}. Seçenekler: ${Object.keys(GRUPLAR).join(", ")}`); process.exit(2); }
if (istek === "liste") { for (const t of TESTLER) console.log(`${t.grup.padEnd(9)} ${t.ad}${t.neden ? `  (${t.neden})` : ""}`); process.exit(0); }

const kok = resolve(import.meta.dirname, "../..");
process.chdir(kok);
const izin = istek === "masaustu" && arg.includes("--izin");
if (istek === "masaustu" && !izin) {
	console.error("İZİN BEKLİYOR: Görünür masaüstü testleri pencere açar ve odağı alır. Kullanıcı açıkça izin verirse --izin eklenir. Hiçbiri çalıştırılmadı.");
	process.exit(3);
}
// Görünür izin kabuktan sızmış olsa bile diğer gruplara geçmez.
const ortam = { ...process.env, CARGO_BUILD_JOBS: String(Math.max(2, Math.floor(cpus().length / 3))) };
delete ortam.PRAXBYTE_GORUNUR_TEST;
if (izin) ortam.PRAXBYTE_GORUNUR_TEST = "izin";
// Alt süreçler düşük önceliği devralır; kullanıcının işi yavaşlamaz.
try { setPriority(constants.priority.PRIORITY_BELOW_NORMAL); } catch {}

const adlar = deger("yalniz")?.split(",");
if (arg.some(a => a.startsWith("--") && a !== "--izin" && !/^--(yalniz|exe|eski|ogrenci)=/.test(a)) || arg.filter(a => a.startsWith("--yalniz=")).length > 1) {
	console.error("Geçersiz seçenek. Test seçimi için --yalniz=ad,ad kullanın.");
	process.exit(2);
}
const secili = TESTLER.filter((t) => (adlar ? adlar.includes(t.ad) && GRUPLAR[istek === "varsayilan" ? "hepsi" : istek].includes(t.grup) : GRUPLAR[istek].includes(t.grup) || (izin && GORUNUR_TEKRAR.includes(t.ad))));
const eksikler = adlar?.filter(ad => !secili.some(t => t.ad === ad && t.komut));
if (eksikler?.length) {
	console.error("Bu grupta çalıştırılamayan test", eksikler.join(", "));
	process.exit(2);
}
const cikti = sonucKlasoru(join(tmpdir(), "praxbyte-test-sonuc"));
const yer = { exe: deger("exe"), eski: deger("eski"), ogrenci: deger("ogrenci") };
const sonuc = [];
const yaz = (durum, t, ek = "") => { sonuc.push({ durum, t }); console.log(`${durum.padEnd(12)} ${t.grup.padEnd(9)} ${t.ad}${ek && `  ${ek}`}`); };

async function kos(t) {
	const metin = t.komut.join(" ");
	const eksik = ["exe", "eski", "ogrenci"].find((k) => metin.includes(`{${k}}`) && !(yer[k] && existsSync(yer[k])));
	if (eksik) return yaz("ÇALIŞMADI", t, `--${eksik}= verilmedi ya da dosya yok`);
	const yok = t.gerek?.find((g) => !existsSync(g));
	if (yok) return yaz("ÇALIŞMADI", t, `yerel araç yok: ${yok}`);
	const gecici = mkdtempSync(join(tmpdir(), "pb-test-"));
	const ekran = join(cikti, t.ad);
	mkdirSync(ekran);
	const [k, ...a] = t.komut.map((x) => x.replace("{exe}", yer.exe).replace("{eski}", yer.eski).replace("{ogrenci}", yer.ogrenci).replace("{is}", gecici).replace("{ekran}", ekran));
	const gunluk = join(cikti, `${t.ad}.txt`);
	const f = openSync(gunluk, "w");
	const t0 = Date.now();
	const npmMi = k === "npm";
	const calistir = async (env) => {
		const p = spawn(npmMi ? process.env.ComSpec : k, npmMi ? ["/d", "/c", "npm", ...a] : a, { cwd: t.cwd ?? kok, env, stdio: ["ignore", f, f], windowsHide: true });
		const sayac = setTimeout(() => p.kill(), 15 * 60_000);
		try { return await new Promise((r) => { p.on("exit", r); p.on("error", () => r(-1)); }); }
		finally { clearTimeout(sayac); }
	};
	let kod;
	try {
		kod = t.ad === "cpp-ogrenci-sinama" && istek === "gizli" ? await ogrenciYolu(kok, ortam, calistir) : await calistir(ortam);
	} catch (e) {
		console.error(e.message);
		kod = 1;
	} finally {
		closeSync(f);
	}
	try { rmSync(gecici, { recursive: true, force: true }); } catch {}
	const sn = `${Math.round((Date.now() - t0) / 1000)} sn`;
	if (kod === 0) return yaz("GEÇTİ", t, sn);
	yaz(kod === 3 ? "İZİN BEKLİYOR" : "KALDI", t, `çıkış ${kod}, ${sn}, ${gunluk}`);
	console.log(readFileSync(gunluk, "utf8").trimEnd().split("\n").slice(-6).map((x) => `    ${x.slice(0, 200)}`).join("\n"));
}

const sira = secili.filter((t) => t.komut && (adlar || !t.adla));
for (const t of secili) if (!sira.includes(t)) yaz("ELLE", t, t.neden);
const hafif = sira.filter((t) => !t.tek && !t.agir);
await Promise.all([0, 1, 2].slice(0, istek === "masaustu" ? 1 : 3).map(async () => { while (hafif.length) await kos(hafif.shift()); }));
for (const t of sira.filter((t) => t.agir || t.tek)) await kos(t);

const say = (d) => sonuc.filter((s) => s.durum === d).length;
console.log(`\nSonuç klasörü: ${cikti}`);
console.log(`Geçti ${say("GEÇTİ")} · kaldı ${say("KALDI")} · çalışmadı ${say("ÇALIŞMADI")}`);
if (istek !== "masaustu") {
	const disarida = TESTLER.filter((t) => t.grup === "masaustu").length;
	console.log(`Kullanıcı izni bekleyen görünür masaüstü testi: ${disarida} (geçti sayılmaz). Liste: node tools/test/calistir.mjs liste`);
	if (!GRUPLAR[istek].includes("gizli") && !adlar) console.log("Gerçek EXE'nin görünmez testleri bu komutta yok: node tools/test/calistir.mjs gizli --exe=… --eski=…");
}
process.exit(say("KALDI") || say("İZİN BEKLİYOR") || sonuc.some((s) => s.durum === "ÇALIŞMADI" && (adlar || !s.t.istege)) || !say("GEÇTİ") ? 1 : 0);
