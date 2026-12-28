// Temiz Windows denemesi (0134): Windows Sandbox'ı açar ve içindeki ajana komut verir. Görünür pencere açar; kullanıcı izni ister.
//   node tools/kurulum-deneme/sandbox.mjs ac <çalışma klasörü> [--agsiz] <kurulum.exe>...
//   node tools/kurulum-deneme/sandbox.mjs kos <çalışma klasörü> <komut.ps1> [saniye]
// Sandbox yalnız <çalışma>/girdi (salt okunur) ve <çalışma>/cikti klasörlerini görür. Proje klasörü paylaşılmaz.
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

const [islem, klasor, ...ek] = process.argv.slice(2);
const is = resolve(klasor), girdi = join(is, "girdi"), cikti = join(is, "cikti");
const bekle = async (yol, sn) => { for (let i = 0; i < sn * 5; i++) { if (existsSync(yol)) return true; await new Promise((r) => setTimeout(r, 200)); } return false; };
/// PowerShell 5.1 imzasız UTF-8 dosyayı yanlış okur; Türkçe harfler için BOM gerekir.
const ps = (kaynak, hedef) => { const m = readFileSync(kaynak, "utf8"); writeFileSync(`${hedef}.tmp`, m.startsWith("\ufeff") ? m : `\ufeff${m}`); renameSync(`${hedef}.tmp`, hedef); };

if (islem === "ac") {
	if (existsSync(is)) throw Error(`Klasör zaten var: ${is}`);
	mkdirSync(join(girdi, "komut"), { recursive: true });
	mkdirSync(cikti);
	for (const f of ["ajan.ps1", "yardimci.ps1"]) ps(join(import.meta.dirname, f), join(girdi, f));
	copyFileSync(join(import.meta.dirname, "ogrenci.mjs"), join(girdi, "ogrenci.mjs"));
	// Node yalnız sınama aracıdır; kurulmaz, uygulama kullanmaz.
	copyFileSync(process.execPath, join(girdi, "node.exe"));
	for (const f of ek.filter((x) => x !== "--agsiz")) copyFileSync(f, join(girdi, basename(f)));
	const k = (ev, ic, salt) => `<MappedFolder><HostFolder>${ev}</HostFolder><SandboxFolder>${ic}</SandboxFolder><ReadOnly>${salt}</ReadOnly></MappedFolder>`;
	writeFileSync(join(is, "deneme.wsb"), `<Configuration><Networking>${ek.includes("--agsiz") ? "Disable" : "Default"}</Networking><AudioInput>Disable</AudioInput><VideoInput>Disable</VideoInput><PrinterRedirection>Disable</PrinterRedirection><ClipboardRedirection>Disable</ClipboardRedirection><MemoryInMB>8192</MemoryInMB><MappedFolders>${k(girdi, "C:\\girdi", true)}${k(cikti, "C:\\cikti", false)}</MappedFolders><LogonCommand><Command>powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File C:\\girdi\\ajan.ps1</Command></LogonCommand></Configuration>`);
	spawn(join(process.env.windir, "System32/WindowsSandbox.exe"), [join(is, "deneme.wsb")], { detached: true, stdio: "ignore" }).unref();
	const v = await bekle(join(cikti, "sonuc/hazir.txt"), 110);
	console.log(v ? readFileSync(join(cikti, "sonuc/hazir.txt"), "utf8") : "Ajan 110 saniyede hazır olmadı.");
	process.exit(v ? 0 : 1);
} else if (islem === "kos") {
	const ad = basename(ek[0], ".ps1");
	if (existsSync(join(girdi, "komut", `${ad}.ps1`))) throw Error(`Bu komut adı kullanıldı: ${ad}`);
	ps(ek[0], join(girdi, "komut", `${ad}.ps1`));
	const v = await bekle(join(cikti, "sonuc", `${ad}.txt`), Number(ek[1] ?? 100));
	console.log(v ? readFileSync(join(cikti, "sonuc", `${ad}.txt`), "utf8") : `Yanıt gelmedi: ${ad}`);
	process.exit(v ? 0 : 1);
} else throw Error("İşlem: ac ya da kos");
