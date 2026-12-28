// Çalışma sonu (K86): denetle, main'e gönder, günlük sürümü geçir, kapanış bilgilerini yaz.
//   node tools/surum/bitir.mjs                            deneme: yalnız denetler, hiçbir şeyi değiştirmez
//   node tools/surum/bitir.mjs --uygula                   main dalını gönderir
//   node tools/surum/bitir.mjs --uygula --gunluk=<aday klasörü> [--onceki=<kurulu sürümün adı>]
// Yalnız elle, yetkili bir çalışmanın sonunda çalıştırılır. Commit oluşturmaz, Release yayımlamaz, uygulamayı kapatmaz.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir, tmpdir, userInfo } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { dosyaOzeti, git, kaynakIzi, uygulamaDosyasi } from "./kaynak.mjs";

const DEPO = "kilicaslanmustafaberk/PraxByte";
const YASAK_AD = /^(DEVIR\.md|Raporlar|Gorseller)(\/|$)|(^|\/)(Profil-Yedekleri|node_modules|target|dist)(\/|$)|\.(exe|dll|pdb|msi|sqlite3?|db|gguf|safetensors|pfx|pem|key|p12|env|log|dmp)$|(^|\/)(settings\.local\.json|\.env(\..+)?|ayarlar\.json)$/i;
const SIR = /gh[pousr]_[A-Za-z0-9]{30}|github_pat_\w{30}|sk-[A-Za-z0-9_-]{24}|AKIA[0-9A-Z]{16}|AIza[\w-]{35}|xox[abp]-\w{10}|BEGIN (?:[A-Z]+ )*PRIVATE KEY/;
const EPOSTA = /[\w.+-]+@(?:gmail|hotmail|outlook|yahoo|icloud|yandex)\.[a-z.]+/i;

/** Paylaşılması sakıncalı içeriği bulur; boş liste sorun olmadığını gösterir. */
export function hassas(ad, veri, kullanici = userInfo().username) {
	const s = [];
	if (ad.startsWith("Mufredat/")) s.push("yerel müfredat arşivi");
	if (YASAK_AD.test(ad)) s.push("paylaşılmayacak dosya türü ya da klasörü");
	if (veri.length > 5 * 1024 * 1024) s.push("5 MB üzerinde");
	if (veri.subarray(0, 8000).includes(0)) return s;
	const m = veri.toString("utf8");
	if (SIR.test(m)) s.push("anahtar ya da erişim belirteci");
	if (EPOSTA.test(m)) s.push("kişisel e-posta");
	if (new RegExp(`[\\\\/]Users[\\\\/]+${kullanici.replace(/[^\w]/g, "\\$&")}\\b`, "i").test(m)) s.push("kişisel klasör yolu");
	return s;
}

/** Aynı kaynağın koşularında her testin en son sonucu esas alınır. */
export function testDurumu(ozetler, iz, gruplar, exe) {
	const son = new Map();
	for (const o of ozetler.filter((x) => x.iz === iz).sort((a, b) => a.bitis.localeCompare(b.bitis)))
		for (const t of o.testler) if (t.grup !== "gizli" || o.exe === exe) son.set(t.ad, t);
	const l = [...son.values()].filter((t) => gruplar.includes(t.grup));
	const sorunlar = gruplar.filter((g) => !l.some((t) => t.grup === g && t.durum === "GEÇTİ")).map((g) => `${g} grubu bu kaynakla koşulmadı`);
	for (const t of l) if (t.durum === "KALDI" || t.durum === "İZİN BEKLİYOR") sorunlar.push(`${t.ad}: ${t.durum}`);
	return { sorunlar, gecti: l.filter((t) => t.durum === "GEÇTİ").length, calismadi: l.filter((t) => t.durum === "ÇALIŞMADI").map((t) => t.ad) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const kok = resolve(import.meta.dirname, "../..");
	const uygula = process.argv.includes("--uygula");
	const deger = (ad) => process.argv.find((a) => a.startsWith(`--${ad}=`))?.slice(ad.length + 3);
	const taninmayan = process.argv.slice(2).filter((a) => a !== "--uygula" && !/^--(gunluk|onceki)=./.test(a));
	if (taninmayan.length) throw Error(`Bilinmeyen seçenek: ${taninmayan.join(" ")}`);
	const g = (...a) => git(kok, ...a);
	const dur = [], uyari = [];

	// 1. Depo, dal, hesap ve uzak durum
	if (!new RegExp(`github\\.com[/:]${DEPO}(\\.git)?$`).test(g("remote", "get-url", "--push", "origin"))) dur.push("origin beklenen depo değil");
	if (g("branch", "--show-current") !== "main") dur.push("etkin dal main değil");
	g("fetch", "--quiet", "origin", "main");
	const [uzakta, yerelde] = g("rev-list", "--left-right", "--count", "origin/main...HEAD").split(/\s+/).map(Number);
	if (uzakta) dur.push(`uzakta ${uzakta} yeni commit var; önce incelenip birleştirilmeli`);
	const kirli = g("status", "--porcelain").split("\n").filter(Boolean);
	for (const k of kirli) (k.endsWith("crates/lab8086/Cargo.lock") ? uyari : dur).push(`commit edilmemiş: ${k.trim()}`);

	// 2. Gönderilecek dosyalar ve atıf
	const degisen = g("diff", "--name-only", "--diff-filter=d", "origin/main", "HEAD").split("\n").filter(Boolean);
	for (const f of degisen) {
		const veri = execFileSync("git", ["cat-file", "blob", `HEAD:${f}`], { cwd: kok, maxBuffer: 1 << 28, windowsHide: true });
		for (const s of hassas(f, veri)) dur.push(`${f}: ${s}`);
	}
	try { execFileSync(process.execPath, ["tools/git/ortaklik.mjs"], { cwd: kok, stdio: "pipe", windowsHide: true }); }
	catch (e) { dur.push(`atıf denetimi: ${e.stderr}`.trim()); }

	// 3. Testler ve aday
	const iz = kaynakIzi(kok), aday = deger("gunluk") && resolve(deger("gunluk"));
	const uygulama = degisen.some(uygulamaDosyasi);
	const kimlik = aday && JSON.parse(readFileSync(join(aday, "kaynak.json"), "utf8"));
	const exe = aday && dosyaOzeti(join(aday, "praxbyte.exe"));
	if (aday && kimlik.kaynakIzi !== iz) dur.push("aday son kaynakla eşleşmiyor");
	if (aday && kimlik.exe !== exe) dur.push("aday EXE özeti kaydıyla uyuşmuyor");
	const sonuclar = join(tmpdir(), "praxbyte-test-sonuc");
	const ozetler = existsSync(sonuclar) ? readdirSync(sonuclar).map((k) => join(sonuclar, k, "ozet.json")).filter(existsSync).map((f) => JSON.parse(readFileSync(f, "utf8"))) : [];
	const testler = testDurumu(ozetler, iz, aday ? ["arka", "gorunmez", "gizli"] : ["arka", "gorunmez"], exe);
	if (uygulama || aday) dur.push(...testler.sorunlar);
	if (uygulama && !aday) uyari.push("uygulama değişti; günlük sürüm için --gunluk=<aday klasörü> gerekir");
	for (const t of testler.calismadi) uyari.push(`çalışmayan test: ${t}`);

	console.log(`${uygula ? "UYGULAMA" : "DENEME"} · gönderilecek ${yerelde} commit, ${degisen.length} dosya · kaynak ${iz.slice(0, 12)} · geçen test ${testler.gecti}`);
	for (const u of uyari) console.log(`uyarı: ${u}`);
	if (dur.length) { console.error(`DURDU, hiçbir şey değişmedi:\n- ${dur.join("\n- ")}`); process.exit(1); }

	// 4. Gönderim: kancayla birlikte, yalnız ileri alma
	const bas = g("rev-parse", "HEAD");
	if (uygula && yerelde) execFileSync("git", ["push", "origin", "HEAD:refs/heads/main"], { cwd: kok, stdio: "inherit", windowsHide: true });
	const uzak = g("ls-remote", "origin", "refs/heads/main").split(/\s/)[0];
	if (uygula && uzak !== bas) throw Error(`Uzak main yerelle eşleşmiyor: ${uzak}`);

	// 5. Günlük sürüm: betik açık uygulamada durur, yedek alır, hata olursa eskisini geri koyar
	const kurulum = join(homedir(), "Desktop/PraxByte-Yerel");
	const kurulu = () => existsSync(join(kurulum, "kaynak.json")) ? JSON.parse(readFileSync(join(kurulum, "kaynak.json"), "utf8")).ad : deger("onceki") ?? "bilinmiyor";
	let gunluk = "değişmedi", geri = "değişmedi";
	if (aday && dosyaOzeti(join(kurulum, "praxbyte.exe")) !== exe) {
		const onceki = kurulu();
		if (onceki === "bilinmiyor") throw Error("Kurulu sürümün adı bilinmiyor; --onceki=<ad> ver.");
		if (uygula) {
			execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(import.meta.dirname, "Gunluk-Surum.ps1"), "-Aday", aday, "-OncekiAd", onceki], { stdio: "inherit", windowsHide: true });
			if (dosyaOzeti(join(kurulum, "praxbyte.exe")) !== exe) throw Error("Günlük EXE adayla eşleşmiyor.");
			geri = `Onceki-Surum-${onceki}`;
			gunluk = "geçirildi";
		} else gunluk = `${onceki} yerine ${kimlik.ad} kurulacak`;
	}
	console.log([
		"", "| Bilgi | Değer |", "|---|---|",
		`| Günlük sürüm | ${kurulu()} (${gunluk}) |`,
		`| Günlük EXE SHA-256 | ${existsSync(join(kurulum, "praxbyte.exe")) ? dosyaOzeti(join(kurulum, "praxbyte.exe")) : "yok"} |`,
		`| Son commit | https://github.com/${DEPO}/commit/${uzak} |`,
		`| Yerel ve uzak eşleşmesi | ${uzak === bas ? "eşleşiyor" : `eşleşmiyor (yerel ${bas.slice(0, 7)})`} |`,
		`| Testler | ${testler.gecti} geçti, ${testler.sorunlar.length} sorun, ${testler.calismadi.length} çalışmadı |`,
		`| Geri dönüş sürümü | ${geri} |`,
	].join("\n"));
}
