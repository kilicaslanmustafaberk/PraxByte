// Git soru bankasının denetimi (0.9.6): her sorunun başlangıç deposu ve cevabın depodan hesaplanan karşılığı.
// Hata sorusunda hatalı komut ile iki yanlış düzeltme amacı sağlamamalı, yalnız ilk düzeltme sağlamalıdır.
// Kullananlar: tests/unit/git.test.mjs ve git-dogrula.mjs.
import { adimIsle, ADRES, agacAl, atalar, basCommit, basDali, durum, isle } from "../../apps/desktop/src/gitdepo/depo.ts";

const yaz = (y, m) => `echo '${m}' > ${y}`;
const kaydet = (m) => ["git add .", `git commit -m '${m}'`];
const kur = (...d) => ["git init", ...d.map(([y, m]) => yaz(y, m)), ...kaydet("İlk")];
const UZAK = [`git remote add origin ${ADRES}`, "git push -u origin main"];
const tatli = ["git switch -c tatli", yaz("tatli.txt", "Sütlaç"), ...kaydet("Tatlı")];
const zam = [...kur(["fiyat.txt", "Çay: 20"]), "git switch -c zam", yaz("fiyat.txt", "Çay: 30"), "git commit -am Zam", "git switch main", yaz("fiyat.txt", "Çay: 25"), "git commit -am İndirim"];
const deniz = (y = "tatli.txt") => ({ arkadas: [y, "Deniz\n", "Deniz'in işi"] });

const son = (d) => agacAl(d, basCommit(d));
const dal = (d, a) => agacAl(d, d.dallar[a] ?? null);
const sunucu = (d, a = "main") => agacAl(d, d.sunucu?.dallar[a] ?? null);
const say = (d) => String(atalar(d, basCommit(d)).size);
const ileti = (d) => d.commitler[basCommit(d)]?.mesaj ?? "";
const ORTAK = /\n\n(?:.*\n)*Co-authored-by: .+ <[^<>\s]+@[^<>\s]+>\s*$/;

/** Hata: [başlangıç, amaç sağlandı mı]. */
export const HATA_DENETIMI = {
	"add-unutuldu": [[], (d) => son(d)["liste.txt"] === "Süt\n"],
	"eski-hal-kaydi": [kur(["menu.txt", "Çay"]), (d) => son(d)["menu.txt"] === "Kahve\nLatte\n"],
	"gizli-dosya": [["git init", yaz("sayfa.txt", "Merhaba"), yaz(".env", "PAROLA=ornek")], (d) => !!son(d)["sayfa.txt"] && !!son(d)[".gitignore"] && !son(d)[".env"]],
	"izlenen-dosya": [kur(["gunluk.log", "satır"], ["a.txt", "a"]), (d) => !son(d)["gunluk.log"] && !!d.dosyalar["gunluk.log"] && !!son(d)[".gitignore"]],
	"hazirliktan-cikar": [kur(["not.txt", "bugün"], ["menu.txt", "Çay"]), (d) => son(d)["not.txt"] === "bugün\n" && d.dosyalar["not.txt"] === "yarın bak\n" && son(d)["menu.txt"] === "Kahve\n"],
	"gonderilmis-commit": [[...kur(["fiyat.txt", "Çay: 20"]), yaz("fiyat.txt", "Çay: 2000"), "git commit -am Boz", ...UZAK], (d) => sunucu(d)["fiyat.txt"] === "Çay: 20\n" && say(d) === "3"],
	"dal-olusturma": [kur(["a.txt", "a"]), (d) => !!dal(d, "arama")["arama.txt"] && !dal(d, "main")["arama.txt"]],
	"yanlis-yon": [[...kur(["a.txt", "a"]), ...tatli], (d) => !!dal(d, "main")["tatli.txt"]],
	"isaret-kaldi": [zam, (d) => !d.birlesme && say(d) === "4" && son(d)["fiyat.txt"] === "Çay: 30\n"],
	"ilk-gonderim": [kur(["a.txt", "a"]), (d) => !!sunucu(d)["a.txt"] && !adimIsle(d, "git push").hata],
	"push-red": [[...kur(["menu.txt", "Çay"]), ...UZAK, deniz(), yaz("menu.txt", "Kahve"), "git commit -am Kahve"], (d) => !!sunucu(d)["tatli.txt"] && sunucu(d)["menu.txt"] === "Kahve\n"],
	"yeni-dosya-am": [kur(["sayfa.txt", "Selam"]), (d) => son(d)["sayfa.txt"] === "Merhaba\n" && son(d)["stil.txt"] === "mavi\n" && !durum(d).izlenmeyen.length],
	"ortak-yazar-satiri": [["git init", yaz("sayfa.txt", "Merhaba"), "git add ."], (d) => ORTAK.test(ileti(d))],
	"uzerine-yazma": [[], (d) => d.dosyalar["liste.txt"] === "Süt\nEkmek\n"],
	"uzaktan-silinen-sir": [kur([".env", "PAROLA=ornek"], ["a.txt", "a"]), (d) => !son(d)[".env"] && !!d.dosyalar[".env"] && !!son(d)[".gitignore"]],
	"etiket-gitmedi": [[...kur(["menu.txt", "Çay"]), ...UZAK], (d) => !!d.sunucu?.etiketler["v1.0.0"]],
	"yanlis-surum": [[...kur(["menu.txt", "Çay"]), "git tag v1.4.2"], (d) => d.etiketler["v1.4.3"]?.commit === basCommit(d) && say(d) === "2"],
	"kenarda-kopya": [kur(["menu.txt", "Kahve"]), (d) => d.dosyalar["menu.txt"].includes("Çay") && !d.zula.length],
	"reset-kipi": [kur(["menu.txt", "Çay"]), (d) => say(d) === "1" && d.dosyalar["menu.txt"].includes("Kahve")],
	"yanlis-pr-dali": [[...kur(["a.txt", "a"]), ...UZAK, "git switch -c duzeltme", yaz("a.txt", "b"), "git commit -am Düzelt"], (d) => sunucu(d, "duzeltme")["a.txt"] === "b\n" && sunucu(d)["a.txt"] === "a\n"],
};
/** Tahmin: [başlangıç, doğru seçenek geçerli mi (depo, son çıktı)]. Sayı ve metin cevabı doğrudan karşılaştırılır. */
export const TAHMIN_DENETIMI = {
	"bos-depo": [[], (d) => durum(d).izlenmeyen.includes("sayfa.txt") && !basCommit(d)],
	"iki-kez-add": [kur(["menu.txt", "Çay"]), (d) => son(d)["menu.txt"].trim()],
	"commit-sayisi": [[], (_, c) => String(c.length)],
	"diff-bos": [kur(["menu.txt", "Çay"]), (d, c) => c.length === 0 && durum(d).hazir.length === 1],
	restore: [kur(["menu.txt", "Çay"]), (_, c) => c.join("\n")],
	"revert-sayisi": [[...kur(["fiyat.txt", "1"]), yaz("fiyat.txt", "2"), "git commit -am İki"], (_, c) => String(c.length)],
	"soft-reset": [[...kur(["a.txt", "a"]), yaz("tatli.txt", "Sütlaç"), ...kaydet("Tatlı")], (d) => say(d) === "1" && durum(d).hazir[0]?.[0] === "tatli.txt"],
	"hard-reset": [[...kur(["menu.txt", "Çay"]), yaz("menu.txt", "Kahve"), "git commit -am Kahve"], (_, c) => c.join("\n")],
	"dal-degistir": [kur(["a.txt", "a"]), (_, c) => c.join(" ").includes("a.txt") && !c.join(" ").includes("tatli")],
	"tasinan-degisiklik": [kur(["menu.txt", "Çay"]), (d) => basDali(d) === "deneme" && durum(d).degisen[0]?.[0] === "menu.txt"],
	"ileri-sarma": [[...kur(["a.txt", "a"]), ...tatli], (_, c) => String(c.length)],
	"birlestirme-commiti": [[...kur(["a.txt", "a"]), ...tatli, "git switch main", yaz("a.txt", "b"), "git commit -am B"], (_, c) => String(c.length)],
	"cakisma-durumu": [zam, (d) => !!d.birlesme && "fiyat.txt" in d.birlesme.acik],
	"fetch-dosya": [[...kur(["a.txt", "a"]), ...UZAK, deniz()], (d, c) => !c.join(" ").includes("tatli") && !!agacAl(d, d.uzakDallar["origin/main"])["tatli.txt"]],
	"commit-gonderilmedi": [[...kur(["menu.txt", "Çay"]), ...UZAK], (_, c) => c.join("\n").includes("ahead of 'origin/main' by 1 commit")],
	"pull-iki-tarafli": [[...kur(["menu.txt", "Çay"]), ...UZAK, deniz(), yaz("menu.txt", "Kahve"), "git commit -am Kahve"], (_, c) => c.join("\n").includes("ahead of 'origin/main' by 2 commits")],
	"clone-gecmis": [[deniz("a.txt"), deniz("b.txt"), deniz("c.txt")], (_, c) => String(c.length)],
	"silinen-dosya": [kur(["parola.txt", "1234"], ["a.txt", "a"]), (_, c) => c.join("\n")],
	"baskasinin-deposu": [[...kur(["a.txt", "a"]), ...UZAK, "git switch -c duzeltme", yaz("a.txt", "b"), "git commit -am Düzelt"], (d) => sunucu(d, "duzeltme")["a.txt"] === "b\n" && sunucu(d)["a.txt"] === "a\n"],
	"revert-dosya": [kur(["menu.txt", "Çay"]), (_, c) => c.join("\n")],
	"ortak-yazar": [["git init", yaz("sayfa.txt", "Merhaba"), "git add ."], (_, c) => String(c.length)],
	"terminal-yazma": [[], (_, c) => c.join("\n")],
	kaydedilmeyen: [[], (_, c) => String(c.length)],
	"etiketin-yeri": [kur(["menu.txt", "Çay"]), (d, c) => c.join() === "v1.0.0" && d.etiketler["v1.0.0"].commit !== basCommit(d)],
};
export const komutlari = (kod) => kod.map((s) => s.trim()).filter((s) => s && !s.startsWith("#"));
export function yurut(once, kod) {
	let depo = isle(once), cikti = [];
	for (const k of komutlari(kod)) {
		const s = adimIsle(depo, k);
		depo = s.depo;
		cikti = s.cikti;
	}
	return { depo, cikti };
}
