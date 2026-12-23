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

function denetle(aralik) {
	const liste = git("log", "--no-show-signature", "--format=%H%x00%ae%x00%B%x00", aralik, "--").split("\0");
	for (let i = 0; i + 2 < liste.length; i += 3) {
		if (liste[i + 1] !== ana) continue;
		const hata = sorun(liste[i + 2]);
		if (hata) {
			console.error(liste[i].trim().slice(0, 12), hata);
			process.exitCode = 1;
		}
	}
	if (process.exitCode) console.error("Gönderim durdu. Beklenen satır:\n" + satir);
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
			if (ref !== "refs/heads/main" || /^0+$/.test(yeni)) continue;
			if (!/^[0-9a-f]{40}$/.test(eski) || !/^[0-9a-f]{40}$/.test(yeni)) throw Error("Geçersiz Git kimliği");
			denetle(/^0+$/.test(eski) ? yeni : eski + ".." + yeni);
		}
	} else denetle("origin/main..HEAD");
}
