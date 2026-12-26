// 0.9.6: sanal Git deposunu gerçek Git ile karşılaştırır. Her senaryo yeni bir geçici klasörde, yalıtılmış
// ayarlarla çalışır; kullanıcının Git ayarı, depoları ve internet kullanılmaz. Örnek adres yerel çıplak depoya
// yönlendirilir. Her komuttan sonra çıktı, başarı, dosyalar ve commit kimliği birebir aynı olmalıdır.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { agacKimligi } from "../../apps/desktop/src/gitdepo/nesne.ts";
import { ADRES, adimIsle, basCommit, bosDepo } from "../../apps/desktop/src/gitdepo/depo.ts";

const BASH = ["C:/Program Files/Git/usr/bin/bash.exe", "C:/Program Files/Git/bin/bash.exe", "/bin/bash"].find(existsSync);
const GIT_YOLU = "C:/Program Files/Git/mingw64/bin;C:/Program Files/Git/usr/bin";
export const bashVar = () => Boolean(BASH);

/** Bir senaryoyu iki tarafta da çalıştırır; farkların listesini döner. `sonda`: yalnız son durumda bak (hızlı). */
export function karsilastir(adimlar, { bas = bosDepo(), kur = [], ad = "" } = {}) {
	const kok = mkdtempSync(join(tmpdir(), "pb-git-"));
	const is = join(kok, "proje");
	const uzak = join(kok, "uzak.git").replaceAll("\\", "/");
	const deniz = join(kok, "deniz");
	mkdirSync(is);
	writeFileSync(join(kok, "ayar"), `[init]\n\tdefaultBranch = main\n[core]\n\tautocrlf = false\n[log]\n\tdecorate = short\n[user]\n\tname = Ada\n\temail = ada@ornek.com\n[safe]\n\tdirectory = *\n[url "file:///${uzak}"]\n\tinsteadOf = ${ADRES}\n`);
	const env = { SystemRoot: process.env.SystemRoot, PATH: `${GIT_YOLU};${process.env.PATH}`, HOME: kok, TEMP: kok, TMP: kok, GIT_CEILING_DIRECTORIES: kok.replaceAll("\\", "/"), GIT_CONFIG_GLOBAL: join(kok, "ayar"), GIT_CONFIG_NOSYSTEM: "1", GIT_EDITOR: "true", LC_ALL: "C.UTF-8", GIT_TERMINAL_PROMPT: "0" };
	let yer = is;
	const bash = (komut, saat, cwd = yer, ek = {}) => {
		const r = spawnSync(BASH, ["--noprofile", "--norc", "-c", `exec 2>&1\n${komut}`], { cwd, env: { ...env, ...ek, GIT_AUTHOR_DATE: `${saat} +0300`, GIT_COMMITTER_DATE: `${saat} +0300` }, encoding: "utf8", windowsHide: true });
		return { kod: r.status, metin: (r.stdout ?? "").replaceAll("\r", "") };
	};
	const arkadas = ([yol, icerik, mesaj, dal = "main"], saat) => {
		if (!existsSync(uzak)) bash(`git init -q --bare "${uzak}"`, saat, kok);
		rmSync(deniz, { recursive: true, force: true });
		bash(`git clone -q "${uzak}" deniz`, saat, kok);
		bash(`git switch -q ${dal} 2>/dev/null || git switch -q -c ${dal}`, saat, deniz);
		mkdirSync(join(deniz, yol, ".."), { recursive: true });
		writeFileSync(join(deniz, yol), icerik);
		writeFileSync(join(kok, "ileti"), mesaj);
		const r = bash(`git add -A && git commit -q -F ../ileti && git push -q origin ${dal}`, saat, deniz, { GIT_AUTHOR_NAME: "Deniz", GIT_AUTHOR_EMAIL: "deniz@ornek.com", GIT_COMMITTER_NAME: "Deniz", GIT_COMMITTER_EMAIL: "deniz@ornek.com" });
		if (r.kod) throw Error(`arkadaş adımı: ${r.metin}`);
	};
	const agac = (k, on = "") => (existsSync(k) ? readdirSync(k, { withFileTypes: true }).flatMap((x) => (x.name === ".git" ? [] : x.isDirectory() ? agac(join(k, x.name), `${on}${x.name}/`) : [[on + x.name, readFileSync(join(k, x.name), "utf8")]])) : []);
	const es = [];
	const sade = (s) => {
		let t = s;
		for (const [g, y] of es) t = t.replaceAll(g, y).replaceAll(g.slice(0, 7), y.slice(0, 7));
		t = t.replaceAll(`file:///${uzak}`, ADRES).replaceAll(uzak, ADRES).replaceAll(`file:///${uzak.replace(/\.git$/, "")}`, ADRES.replace(/\.git$/, ""));
		t = t.replace(/Git repository in .*\/\.git\/$/m, "Git repository in C:/Users/Ada/proje/.git/").replace(/Rebasing \(\d+\/\d+\)/g, "").replace(/worktree at '.*'/, "worktree at '/c/Users/Ada/proje'");
		return t.replace(/^(?:.*bash.*: line \d+: |bash: line \d+: )/gm, "bash: ").trimEnd().split("\n").map((x) => x.trimEnd()).filter((x, i, l) => l.length > 1 || x);
	};
	let d = bas;
	const fark = [];
	try {
		if (d.sunucu && !Object.keys(d.commitler).length) bash(`git init -q --bare "${uzak}"`, d.saat, kok);
		for (const [i, a] of [...kur, ...adimlar].entries()) {
			const once = d;
			const s = adimIsle(d, a);
			d = s.depo;
			if (typeof a !== "string") { arkadas(a.arkadas, once.saat); continue; }
			if (s.bilgi) continue; // Uygulamanın kendi açıklaması; gerçek Git'te karşılığı aranmaz.
			if (/^git remote add origin/.test(a) && !existsSync(uzak)) bash(`git init -q --bare "${uzak}"`, once.saat, kok);
			let komut = a;
			if (/^cd /.test(a) && once.kopya) { yer = join(is, once.kopya); continue; }
			if (/^echo .*>/.test(a)) { const y = />\s*(\S+)\s*$/.exec(a)?.[1]; if (y?.includes("/")) mkdirSync(join(yer, y, ".."), { recursive: true }); }
			if (a === "pwd") komut = "echo /c/Users/Ada/proje"; // Geçici klasörün yolu yerine örnek yol.
			if (/^ls\b/.test(a)) komut = a.replace("ls", "ls -F").replace(" -a", " -A");
			const g = bash(komut, once.saat);
			// Kimliği yerel yol yüzünden ayrışan commit'in ardılları da ayrışır; içerik ve ileti aynıysa eşlenir.
			if (es.length && d.kurulu) {
				const h = bash("git rev-parse -q --verify HEAD", once.saat).metin.trim();
				const san = basCommit(d);
				if (h && san && h !== san && !es.some(([g]) => g === h) && sade(bash("git log -1 --format=%B", once.saat).metin).join("\n").trim() === d.commitler[san].mesaj.trim() && bash("git log -1 --format=%T", once.saat).metin.trim() === agacKimligi(d.commitler[san].agac)) es.push([h, san]);
			}
			const x = sade(g.metin);
			const y = s.cikti.map((z) => z.trimEnd());
			while (y.at(-1) === "") y.pop();
			// "M dosya" gibi satırlar ekranda iletiden önce, boruya yazılınca sonra gelir.
			const duz = (l) => (/^ls\b/.test(a) ? [...l].sort() : [...l.filter((z) => /^([UMAD]\t|Updating |branch .* set up to track)/.test(z)), ...l.filter((z) => !/^([UMAD]\t|Updating |branch .* set up to track)/.test(z))]).join("\n");
			const yaz = (tur, ger, san) => fark.push(`${ad} #${i} ${a}  ← ${[...kur, ...adimlar].slice(Math.max(0, i - 9), i).map((z) => JSON.stringify(z)).join(" ; ")}\n  [${tur}]\n  gerçek: ${ger.replaceAll("\n", "\n          ")}\n  sanal : ${san.replaceAll("\n", "\n          ")}`);
			if (duz(x) !== duz(y)) yaz("çıktı", duz(x), duz(y));
			if ((g.kod !== 0) !== s.hata) yaz("başarı", String(g.kod), String(s.hata));
			const f1 = JSON.stringify(Object.fromEntries(agac(yer).sort((p, q) => (p[0] < q[0] ? -1 : 1))));
			const f2 = JSON.stringify(Object.fromEntries(Object.entries(d.dosyalar).sort((p, q) => (p[0] < q[0] ? -1 : 1))));
			if (d.kurulu || !d.kopya) if (f1 !== f2) yaz("dosyalar", f1, f2);
			if (d.kurulu && /^git (commit|merge|revert|reset|pull|switch|checkout|rebase|stash)/.test(a)) {
				const h = bash("git rev-parse -q --verify HEAD", once.saat).metin.trim();
				const san = basCommit(d) ?? "";
				// `git pull` birleştirme iletisine deponun adresini yazar; gerçek denemede bu yerel yoldur. İleti ve
				// içerik aynıysa kimlik farkı yalnız bundandır, sonraki çıktılarda karşılığıyla değiştirilir.
				if (es.some(([g, y]) => g === h && y === san)) continue;
				if (/^git pull/.test(a) && h !== san && san && sade(bash("git log -1 --format=%s", once.saat).metin)[0] === d.commitler[san].mesaj.split("\n")[0] && bash("git log -1 --format=%T", once.saat).metin.trim() === agacKimligi(d.commitler[san].agac)) es.push([h, san]);
				else if (h !== san) yaz("HEAD", h, san);
			}
			if (fark.length) break; // Sonraki farklar ilkinin sonucudur.
		}
	} finally {
		rmSync(kok, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
	}
	return { fark, depo: d };
}
