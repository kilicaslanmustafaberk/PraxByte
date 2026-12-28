// Windows kurulum paketi (0131). Varsayılan işlem yalnız denetler: derlemez, indirmez, kurmaz.
// Kullanım: node tools/surum/paket.mjs [--uret [--indir] [--aday=<ad>]]
// --uret, NSIS araçları bu bilgisayarda hazırsa paketi üretir. Araçlar yoksa durur; --indir verilirse Tauri CLI
// araçları resmî adreslerinden indirir ve içindeki sabit özetlerle doğrular (proje sahibinin izni gerekir).
// Üretilen paket yalnız yalıtılmış bir bilgisayarda kurulur: aynı uygulama kimliğini kullandığı için geliştirme bilgisayarında kurulursa gerçek öğrenci profilini açar.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { dosyaOzeti, kaynakIzi } from "./kaynak.mjs";

const kok = resolve(import.meta.dirname, "../..");
const tauri = join(kok, "apps/desktop/src-tauri");
const oku = (yol) => JSON.parse(readFileSync(yol, "utf8"));

/** Paket ayarındaki sorunları listeler; boş liste ayarın kurallara uyduğunu gösterir. */
export function denetle(paket, ana, sema) {
	const s = [], b = paket.bundle ?? {}, w = b.windows ?? {}, n = w.nsis ?? {};
	const tanimli = (nesne, tur) => { for (const k of Object.keys(nesne)) if (!sema.definitions[tur].properties[k]) s.push(`${tur}.${k} Tauri şemasında yok`); };
	tanimli(b, "BundleConfig");
	tanimli(w, "WindowsConfig");
	tanimli(n, "NsisConfig");
	if (Object.keys(paket).join() !== "bundle") s.push("paket ayarı uygulamanın izinlerini ya da kimliğini değiştiriyor");
	if (ana.bundle.active !== false) s.push("olağan derleme paket üretmemeli");
	if (JSON.stringify(b.targets) !== '["nsis"]') s.push("yalnız NSIS hedefi bekleniyor");
	if (n.installMode !== "currentUser") s.push("kurulum yönetici izni isteyebilir");
	if (n.languages?.join() !== "Turkish,English" || !n.displayLanguageSelector) s.push("Türkçe ve İngilizce seçimi eksik");
	if (w.allowDowngrades !== false) s.push("eski sürüm yenisinin üstüne kurulabilir");
	for (const [kaynak, hedef] of Object.entries(ana.bundle.resources)) if (b.resources?.[kaynak] !== hedef) s.push(`pakette eksik: ${hedef}`);
	for (const h of ["DAHILI-DENEME.txt", "Lisanslar/BILESENLER.md", "Lisanslar/UCUNCU-TARAF-BILDIRIMLERI.txt"]) if (!Object.values(b.resources ?? {}).includes(h)) s.push(`pakette eksik: ${h}`);
	if (/[A-Za-z]:[\\/]|\\\\|%\w+%/.test(JSON.stringify(b.resources))) s.push("sabit bilgisayar yolu var");
	// Tek izinli ek dosya dil penceresinin yazısını tanımlar; komut çalıştıran satır içeremez (0134).
	if (n.template || (n.installerHooks && (n.installerHooks !== "kurulum/dil-secimi.nsh" || !yalnizTanim(readFileSync(join(tauri, n.installerHooks), "utf8"))))) s.push("özel kurulum betiği incelenmeden kullanılamaz");
	for (const f of Object.values(n.customLanguageFiles ?? {})) if (!/^kurulum\/\w+\.nsh$/.test(f) || readFileSync(join(tauri, f))[0] === 0xef || !yalnizTanim(readFileSync(join(tauri, f), "utf8"))) s.push(`dil dosyası BOM'suz olmalı ve yalnız metin tanımlamalı: ${f}`);
	if (b.licenseFile || b.license) s.push("proje lisansı seçilmeden kurulum lisansı gösterilemez");
	if (b.createUpdaterArtifacts || w.certificateThumbprint) s.push("imza ve güncelleme ayarı henüz açılmamalı");
	return s;
}
/** Dosyada yalnız açıklama, `!define` ve `LangString` satırları var mı? */
export const yalnizTanim = (m) => m.replace(/^\ufeff/, "").split(/\r?\n/).every((s) => /^\s*(;.*)?$|^!define MUI_LANGDLL_\w+ "[^"]*"$|^LangString \w+ \$\{LANG_(TURKISH|ENGLISH)\} "(?:[^"]|\$\\")*"$/.test(s));
/** Derleyici, kaynak yollarını hata metinlerine yazar; bu ayar kullanıcı adını taşıyan kısmı çıkarır. */
export const yolGizle = (ev, depo) => [`--remap-path-prefix=${ev}=~`, `--remap-path-prefix=${depo}=praxbyte`].join("\x1f");
/** Dosyada verilen klasör yolu geçiyor mu; ters ve düz bölü ile UTF-16 yazım da aranır. */
export const yolVar = (veri, yol) => [yol, yol.replaceAll("\\", "/")].some((y) => veri.includes(y) || veri.includes(Buffer.from(y, "utf16le")));

export const belgeler = () => ({
	paket: oku(join(tauri, "tauri.paket.conf.json")), ana: oku(join(tauri, "tauri.conf.json")),
	sema: oku(join(kok, "apps/desktop/node_modules/@tauri-apps/cli/config.schema.json")),
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const { paket, ana, sema } = belgeler();
	const sorunlar = denetle(paket, ana, sema);
	if (sorunlar.length) throw Error(`Kurulum ayarı uygun değil:\n- ${sorunlar.join("\n- ")}`);
	console.log("Kurulum ayarı uygun: yönetici istemez, Türkçe ve İngilizce, eski sürüme düşürmez.");
	const arac = join(process.env.LOCALAPPDATA ?? "", "tauri/NSIS-3.13/makensis.exe");
	if (!process.argv.includes("--uret")) process.exit(console.log(`NSIS aracı: ${existsSync(arac) ? "hazır" : "yok"}`) ?? 0);
	if (!existsSync(arac) && !process.argv.includes("--indir")) throw Error("NSIS aracı yok. Paket üretimi indirme gerektirir; önce proje sahibinin izni alınır (docs/installation/KURULUM-PAKETI.md).");
	const aday = process.argv.find((a) => a.startsWith("--aday="))?.slice(7);
	const hedef = aday && join(tauri, "target", `aday-${aday}`);
	if (aday !== undefined && (!/^\d+\.\d+\.\d+(-[a-z0-9]+)?$/.test(aday) || existsSync(hedef))) throw Error(`Aday adı geçersiz ya da kullanılmış: ${aday}`);
	const iz = kaynakIzi(kok);
	const env = { ...process.env, CARGO_ENCODED_RUSTFLAGS: yolGizle(homedir(), kok) };
	const kos = (p, a, cwd = kok) => execFileSync(p, a, { cwd, env, stdio: "inherit", shell: p.endsWith(".cmd") });
	kos(process.execPath, ["tools/surum/lisanslar.mjs", join(tauri, "target/paket-lisanslar")]);
	kos("npm.cmd", ["exec", "--", "tauri", "build", "--bundles", "nsis", "--config", "src-tauri/tauri.paket.conf.json"], join(kok, "apps/desktop"));
	if (yolVar(readFileSync(join(tauri, "target/release/praxbyte.exe")), homedir())) throw Error("EXE içinde kişisel klasör yolu kaldı; paketi dağıtma.");
	if (kaynakIzi(kok) !== iz) throw Error("Kaynak derleme sırasında değişti; bu derleme son kaynakla eşleşmiyor.");
	const cikti = join(tauri, "target/release/bundle/nsis");
	if (aday) {
		const surum = oku(join(kok, "apps/desktop/package.json")).version;
		const kurucu = `PraxByte_${surum}_x64-setup.exe`;
		mkdirSync(join(hedef, "kurulum"), { recursive: true });
		cpSync(join(tauri, "target/release/praxbyte.exe"), join(hedef, "praxbyte.exe"));
		for (const [k, h] of Object.entries(paket.bundle.resources)) if (/^(nasm|Lisanslar)\//.test(h)) cpSync(resolve(tauri, k), join(hedef, h));
		cpSync(join(cikti, kurucu), join(hedef, "kurulum", `PraxByte-${aday}-DAHILI-DENEME-setup.exe`));
		const kurulum = join(hedef, "kurulum", `PraxByte-${aday}-DAHILI-DENEME-setup.exe`);
		writeFileSync(join(hedef, "kaynak.json"), JSON.stringify({ ad: aday, surum, tarih: new Date().toISOString(), kaynakIzi: iz, exe: dosyaOzeti(join(hedef, "praxbyte.exe")), kurulum: dosyaOzeti(kurulum) }, null, 1));
		console.log(readFileSync(join(hedef, "kaynak.json"), "utf8"));
	}
	for (const f of readdirSync(cikti).filter((x) => x.endsWith("-setup.exe")))
		console.log(f, statSync(join(cikti, f)).size, createHash("sha256").update(readFileSync(join(cikti, f))).digest("hex"));
	console.log("Bu paketi yalnız yalıtılmış bir bilgisayarda kur.");
}
