// "Son durumu bul" sorularının ölçüleri (0.9.8): [ölçen ifade, yazmaç dışında beklenen ham sonuç]. Ham sonuç
// verilmediyse sorunun doğru seçeneğiyle karşılaştırılır. sirala-dogrula.mjs kullanır.
const REPO = ["git init", "echo 'Kahve' > menu.txt", "git add menu.txt", "git commit -m 'Menü'"];
/** Deniz'in kopyası `../deniz`, uzak depo `../uzak.git` klasöründedir. */
const UZAK = ["git init --bare ../uzak.git", "git remote add origin ../uzak.git", "git push -u origin main"];
const DENIZ = ["git clone ../uzak.git ../deniz", "( cd ../deniz && echo 'Sütlaç' > tatli.txt && git add . && git commit -m 'Tatlı' && git push )"];

export const DURUM_OLCU = {
	// Assembly: yazmaç, bayrak ya da "tepe".
	"yiginla-takas": ["AX"], "esitlik-bayragi": ["ZF CF SF OF", "1 0 0 0"], "yigin-tepesi": ["tepe"], "carpim-genisligi": ["AX"],
	"bolmenin-kalani": ["AH"], "dusen-bit": ["AL"], "sayac-sonu": ["CX"], "ust-bayt": ["AL"], "ikiye-tumleyen": ["AL"],
	// Web: `b` belge, `w` pencere.
	"kimlik-ve-sinif": ['w.getComputedStyle(b.querySelector("h1")).color', "rgb(0, 0, 255)"],
	"icerik-kutusu": ['String(b.querySelector(".kutu").offsetWidth)'],
	"sinir-kutusu": ['String(b.querySelector(".kutu").clientWidth - 40)'],
	"bilesik-em": ['String(parseFloat(w.getComputedStyle(b.querySelector("span")).fontSize))'],
	"dikey-bosluk": ['String(Math.round(b.querySelector(".iki").getBoundingClientRect().top - b.querySelector(".bir").getBoundingClientRect().bottom))'],
	"esnek-pay": ['String(b.querySelector(".a").offsetWidth)'],
	"en-cok": ['String(b.querySelector(".kart").offsetWidth)'],
	"degisken-kapsami": ['w.getComputedStyle(b.querySelector("p")).color', "rgb(255, 0, 0)"],
	// Git: [ölçen komut, ham sonuç, önceki komutlar].
	"hangi-dal": ["git branch --show-current", null, REPO],
	"hazirdaki-kopya": ["git show :liste.txt | wc -l", null, REPO],
	"hazirda-ne-var": ["git diff --cached --name-only", "a.txt", ["git init", "echo a > a.txt", "echo b > b.txt", "git add .", "git commit -m A"]],
	"amend-sayisi": ["git rev-list --count HEAD", null, []],
	"yumusak-reset": ["git status --short", "A  liste.txt", [...REPO, "echo a > liste.txt", "git add .", "git commit -m Liste"]],
	"stash-ve-yeni-dosya": ["git status --short", "?? not.txt", REPO],
	"etiketten-sonra": ["git rev-list --count v1.0.0..main", null, REPO],
	"fetch-sonrasi": ["ls", "menu.txt", [...REPO, ...UZAK, ...DENIZ]],
	// Arduino: setup sonunda yazdırılan ifadeler.
	"hangi-pin": [["digitalRead(8)", "digitalRead(9)"], "0 1"], "tersine-cevir": [["digitalRead(13)"], "1"], "servo-siniri": [["kol.read()"]],
	olcek: [["parlaklik"]], "bayt-tasmasi": [["parlaklik"]], "bostaki-dugme": [["okunan"], "1"],
	"dizideki-pinler": [["digitalRead(9)", "digitalRead(10)", "digitalRead(11)"], "1 0 1"],
};

/** Git ve web sıralama sorularının ölçüleri: [önceki komutlar, ölçen komut] ya da tarayıcı ifadesi. */
export const GIT_SIRA_OLCU = {
	"ilk-kayit": [[], "git log --format=%s"],
	"dalda-calis": [REPO, "git log --format=%s main..arama"],
	"dali-bitir": [[...REPO, "git switch -c arama", "echo Ara > arama.txt", "git add .", "git commit -m 'Arama ekle'", "echo Bitti >> arama.txt"], "git branch --format='%(refname:short)' && git log -1 --format=%s"],
	"cakismayi-bitir": [["git init", "echo 'Çay: 20' > fiyat.txt", "git add .", "git commit -m Fiyat", "git switch -c zam", "echo 'Çay: 30' > fiyat.txt", "git commit -am Zam", "git switch main", "echo 'Çay: 25' > fiyat.txt", "git commit -am İndirim", "git merge zam || true"], "git show HEAD:fiyat.txt && git branch --format='%(refname:short)'"],
	"gizliyi-disla": [["echo 1234 > .env", "echo Merhaba > sayfa.txt"], "git ls-tree --name-only HEAD"],
	"acil-duzeltme": [["git init", "echo 'Kahve: 0' > fiyat.txt", "echo Kahve > menu.txt", "git add .", "git commit -m Menü", "echo 'Çay (yarım)' >> menu.txt"], "git show HEAD:fiyat.txt && git show HEAD:menu.txt && tail -n 1 menu.txt"],
	"once-al": [[...REPO, ...UZAK, ...DENIZ, "echo Latte >> menu.txt"], "git --git-dir=../uzak.git ls-tree --name-only main && git --git-dir=../uzak.git show main:menu.txt"],
};
export const WEB_SIRA_OLCU = {
	"liste-kur": '[...b.body.children].map((x) => x.localName + (x.children.length ? `(${[...x.children].map((y) => y.localName)})` : "")).join(" ")',
	"tablo-kur": '[...b.querySelectorAll("caption, tr")].map((x) => x.textContent.trim()).join(", ")',
	"form-kur": '[...b.querySelector("form").children].map((x) => x.localName).join(", ")',
	"kisa-yazim": '(() => { const s = w.getComputedStyle(b.querySelector(".kutu")); return `${s.marginTop} ${s.marginLeft} ${s.paddingTop} ${s.paddingLeft}`; })()',
	"mobil-once": '(() => { const o = (en) => { w.frameElement.style.width = `${en}px`; return w.getComputedStyle(b.querySelector("h1")).fontSize; }; return [o(400), o(800), o(1000), o(1300)].join(" "); })()',
};
