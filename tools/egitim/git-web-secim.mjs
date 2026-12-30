// Doğru kodu seçme sorularının Git ve web parçaları (0.9.7): komutlar gerçek Git'te geçici bir klasörde,
// sayfalar gerçek tarayıcıda çalışır. Kullanıcının Git ayarı ve depoları kullanılmaz. sirala-dogrula.mjs çağırır.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { GIT_SIRA_OLCU, WEB_SIRA_OLCU } from "./durum-olculeri.mjs";

const BASH = ["C:/Program Files/Git/usr/bin/bash.exe", "C:/Program Files/Git/bin/bash.exe", "/bin/bash"].find(existsSync);

function betikKur(satirlar, q, i) {
	const ad = q.id?.split(".").at(-1);
	// Sıralama ve son durum soruları: önceki komutlar ve satırlar sessiz, yalnız ölçen komut yazar.
	const olcu = q.olcu ? [q.olcu[i][2], q.olcu[i][0]] : !q.parcalar && GIT_SIRA_OLCU[ad];
	if (olcu) return `set -e\n{ ${[...olcu[0], ...satirlar.filter((x) => !x.startsWith("#"))].join("\n")}\n} >/dev/null\n${olcu[1]}`;
	const parca = q.parcalar[i].kod.join("\n");
	return `set -e\n${q.bas.join("\n")}\n${q.son.length ? `{ ${parca}\n} >/dev/null\n${q.son.join("\n")}` : parca}`;
}
/** Bütün satırlar sırayla yürür; biri hata verirse sonuç null, yoksa ölçen son satırların yazdığıdır. En çok altısı koşut. */
export async function gitSonuc(kodlar, q) {
	const son = new Array(kodlar.length);
	let sira = 0;
	const isci = async () => {
		for (let i = sira++; i < kodlar.length; i = sira++) {
			// Git'in bash'i bazen hiç ilerlemeden asılı kalıyor (0137; nedeni kanıtlanmadı). Temiz klasörde bir kez
			// yinelenir ve bu yazılır; ikinci kez kalırsa sınama kalır.
			for (let deneme = 1; ; deneme++) try { son[i] = await calistir(i); break; } catch (e) {
				if (deneme === 2 || !e.asili) throw e;
				console.warn(`UYARI: ${e.message}; bir kez yinelendi`);
			}
		}
	};
	const calistir = async (i) => {
		const kok = mkdtempSync(join(tmpdir(), "pb-git-sec-"));
		try {
			mkdirSync(join(kok, "is"));
			writeFileSync(join(kok, "ayar"), "[init]\n\tdefaultBranch = main\n[core]\n\tautocrlf = false\n[user]\n\tname = Ada\n\temail = ada@ornek.com\n[safe]\n\tdirectory = *\n");
			const p = spawn(BASH, ["--noprofile", "--norc", "-c", betikKur(kodlar[i], q, i)], { cwd: join(kok, "is"), windowsHide: true, timeout: 30_000, env: { SystemRoot: process.env.SystemRoot, PATH: `C:/Program Files/Git/mingw64/bin;C:/Program Files/Git/usr/bin;${process.env.PATH}`, HOME: kok, TEMP: kok, TMP: kok, GIT_CEILING_DIRECTORIES: kok.replaceAll("\\", "/"), GIT_CONFIG_GLOBAL: join(kok, "ayar"), GIT_CONFIG_NOSYSTEM: "1", GIT_EDITOR: "true", GIT_TERMINAL_PROMPT: "0" } });
			let o = "";
			p.stdout.setEncoding("utf8").on("data", (x) => { o += x; });
			let hata = "";
			p.stderr.setEncoding("utf8").on("data", (x) => { hata = (hata + x).slice(-300); });
			const kodu = await new Promise((r, red) => { p.on("error", red); p.on("close", (c, sinyal) => sinyal ? red(Object.assign(Error(`${q?.id ?? "git"}: 30 saniyede bitmedi. Hata çıktısı: ${hata.trim() || "yok"}`), { asili: true })) : r(c)); });
			return kodu !== 0 ? null : o.replaceAll("\r", "").trimEnd();
		} finally {
			rmSync(kok, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
		}
	};
	await Promise.all(Array.from({ length: 6 }, isci));
	return son;
}

/** Sayfanın ölçülen sonucu; `b` çerçevenin belgesi, `w` penceresidir. */
const OLCU = {
	"bos-gonderme": 'b.querySelector("form").checkValidity() ? "Boş form gönderilir" : "Boş form gönderilmez"',
	"etiket-bagi": '(b.querySelector("label, p").click(), b.activeElement === b.querySelector("input") ? "Kutu seçilir" : "Kutu seçilmez")',
	ozgulluk: '({ "rgb(0, 128, 0)": "Yeşil", "rgb(255, 0, 0)": "Kırmızı" })[w.getComputedStyle(b.querySelector("p")).color]',
	"rem-ve-em": 'parseFloat(w.getComputedStyle(b.querySelector("h2")).fontSize) + " piksel"',
	"toplam-genislik": 'b.querySelector(".kutu").offsetWidth + " piksel"',
	"yerini-koru": '(() => { const u = b.querySelector(".uyari"), s = w.getComputedStyle(u); return (s.display === "none" || s.visibility === "hidden" ? "Görünmez" : s.opacity < 1 ? "Yarı saydam" : "Görünür") + (u.offsetHeight ? ", yeri durur" : ", yeri kapanır"); })()',
	"ayni-satir": 'new Set([...b.querySelectorAll("p")].map((p) => p.offsetTop)).size + " satır"',
	"kalan-yer": '[...b.querySelectorAll(".izgara > div")].map((x) => x.offsetWidth).join(" ve ") + " piksel"',
};
let tarayici;
export async function webSonuc(kodlar, q, olculer) {
	tarayici ??= import("../acceptance/cpp-taklit.mjs").then((m) => m.taklitAc({ gorunum: { screen: "start" } }));
	const t = await tarayici;
	const ad = q?.id.split(".").at(-1);
	const ortak = OLCU[ad] ?? WEB_SIRA_OLCU[ad];
	if (!ortak && !olculer) throw Error(`${q.id}: ölçüsü yok`);
	const l = [];
	for (const [i, k] of kodlar.entries()) {
		const olcu = olculer?.[i] ?? ortak;
		l.push(await t.d(`(async () => { const c = document.createElement("iframe"); c.style.cssText = "width:800px;height:600px"; c.srcdoc = ${JSON.stringify(`<!doctype html>\n${k.join("\n")}`)}; const y = new Promise((r) => { c.onload = r; }); document.body.append(c); await y; const w = c.contentWindow, b = c.contentDocument; try { return ${olcu}; } finally { c.remove(); } })()`));
	}
	return l;
}
export const tarayiciyiKapat = async () => tarayici && (await tarayici).kapat();
