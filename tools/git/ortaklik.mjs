// K56 için salt okunur denetim. Commit üretmez, değiştirmez veya göndermez.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ana = "262134040+kilicaslanmustafaberk@users.noreply.github.com";
export const satir = "Co-authored-by: efebafrali <265383638+efebafrali@users.noreply.github.com>";
const git = (...args) => execFileSync("git", args, { encoding: "utf8", windowsHide: true }).trimEnd();

export function sorun(ileti) {
	const satirlar = ileti.trimEnd().split(/\r?\n/);
	const ortak = satirlar.filter(s => /^\s*co-authored-by\s*:/i.test(s) && /efebafrali/i.test(s));
	if (ortak.length > 1) return "Ortak yazar yinelenmiş.";
	if (ortak[0] !== satir) return "Ortak yazar eksik veya hatalı.";
	const i = satirlar.indexOf(satir);
	if (i < 2 || satirlar[i - 1].trim() || !satirlar.slice(i + 1).every(s => /^[\w-]+: .+/.test(s)))
		return "Ortak yazar açıklamadan boş satırla ayrılmalı ve son bölümde olmalı.";
}

// Yapay zekâ araçları yazar, gönderen veya ortak yazar olamaz (K61). İletide adlarının geçmesi serbesttir.
const arac = /@(?:[\w-]+\.)*(?:anthropic|openai|cursor)\.com\b|\b(?:claude|anthropic|codex|chatgpt|openai|copilot|gemini|devin|cursoragent)\b/i;

export function aracAtfi(kimlikler, ileti) {
	const bulunan = kimlikler.find(k => arac.test(k)) ??
		ileti.split(/\r?\n/).find(s => /^\s*(?:co-authored-by|co-committed-by|signed-off-by|generated-by|assisted-by)\s*:/i.test(s) && arac.test(s)) ??
		ileti.split(/\r?\n/).find(s => /^\W*generated with \[?(?:claude|codex)/i.test(s));
	if (bulunan) return "Yapay zekâ aracı katkıcı olarak eklenmiş: " + bulunan.trim();
}

function denetle(aralik) {
	const liste = git("log", "--no-show-signature", "--format=%H%x00%ae%x00%an <%ae>%x00%cn <%ce>%x00%B%x00", aralik, "--").split("\0");
	for (let i = 0; i + 4 < liste.length; i += 5) {
		const hata = aracAtfi([liste[i + 2], liste[i + 3]], liste[i + 4]) ?? (liste[i + 1] === ana ? sorun(liste[i + 4]) : undefined);
		if (hata) {
			console.error(liste[i].trim().slice(0, 12), hata);
			process.exitCode = 1;
		}
	}
	if (process.exitCode) console.error("Gönderim durdu. Beklenen ortak yazar satırı:\n" + satir);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	if (process.argv[2] === "--kur") {
		const yol = resolve(git("rev-parse", "--git-path", "hooks/pre-push"));
		if (yol !== resolve(git("rev-parse", "--git-common-dir"), "hooks/pre-push"))
			throw Error("Özel hook dizinine dokunulmadı.");
		writeFileSync(yol, '#!/bin/sh\nexec node tools/git/ortaklik.mjs --push\n', { flag: "wx", mode: 0o755 });
	} else if (process.argv[2] === "--push") {
		for (const girdi of readFileSync(0, "utf8").trim().split("\n").filter(Boolean)) {
			const [, yeni, ref, eski] = girdi.split(/\s+/);
			if (/^0+$/.test(yeni)) continue;
			if (ref !== "refs/heads/main") throw Error("Yalnız main gönderilir: " + ref);
			if (!/^[0-9a-f]{40}$/.test(eski) || !/^[0-9a-f]{40}$/.test(yeni)) throw Error("Geçersiz Git kimliği");
			denetle(/^0+$/.test(eski) ? yeni : eski + ".." + yeni);
		}
	} else denetle("origin/main..HEAD");
}
