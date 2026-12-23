// Test kataloğu. Her test betiği tam bir gruba yazılır; altyapi.test.mjs eksik kaydı yakalar.
//   arka     : pencere ve tarayıcı yok
//   gorunmez : başsız (headless) Edge, taklit arka uç
//   gizli    : gerçek EXE, görünmez ayrı Windows masaüstünde
//   masaustu : gerçek ekran, odak, tuş ya da ölçüm gerekir; yalnız kullanıcı izniyle
// {exe}, {eski}, {ogrenci}, {is} (geçici klasör) ve {ekran} çalıştırıcı tarafından doldurulur.
const D = "apps/desktop";
/// Depoda bulunmayan yerel araçlar; yoksa test "çalışmadı" yazılır (BASLA.md).
const LLVM = "research/cpp-lab/arac";
const NASM = `${D}/src-tauri/target/release/nasm/nasm.exe`;
const node = (grup, betik, arg = "", ek = {}) => ({
	ad: betik.split("/").at(-1).replace(".mjs", "") + (ek.ek ?? ""),
	grup, komut: ["node", betik, ...arg.split(" ").filter(Boolean)], betik, ...ek,
});
const kabul = (grup, ad, arg, ek) => node(grup, `tools/acceptance/${ad}.mjs`, arg, ek);
const npm = (ad, betik, ek) => ({ ad, grup: "arka", komut: ["npm", "run", betik], cwd: D, ...ek });
const cargo = (ad, ...arg) => ({ ad, grup: "arka", komut: ["cargo", ...arg], cwd: `${D}/src-tauri`, agir: true });
const ps = (yol, neden) => ({ ad: yol.split("/").at(-1), grup: "masaustu", betik: yol, neden });

export const TESTLER = [
	node("arka", "tools/test/ortaklik.test.mjs"),
	node("arka", "tools/test/wasi-yolu.test.mjs"),
	npm("tip-denetimi", "typecheck"),
	npm("biome", "check:hata"),
	npm("birim", "test:unit"),
	{ ad: "test-altyapisi", grup: "arka", komut: ["node", "--test", "tools/test/altyapi.test.mjs", "tools/test/gizli-masaustu.test.mjs", "tools/acceptance/lab-cdp.test.mjs"] },
	node("arka", "tools/egitim/kalite.mjs"),
	node("arka", "tools/egitim/etkilesim-dogrula.mjs", "", { gerek: [LLVM] }),
	node("arka", "tools/egitim/esdeger-dogrula.mjs", "", { gerek: [LLVM] }),
	node("arka", "tools/egitim/terim-dogrula.mjs", NASM, { gerek: [NASM, LLVM] }),
	node("arka", "tools/egitim/sql-dogrula.mjs"),
	node("arka", "tools/egitim/karsilastirma-dogrula.mjs", "", { gerek: [LLVM] }),
	node("arka", "tools/egitim/cpp-dogrula.mjs", "", { agir: true, gerek: [LLVM] }),
	cargo("rust", "test", "--locked"),
	cargo("rust-hata-enjeksiyonu", "test", "--locked", "--features", "lab-hata-enjeksiyonu"),

	{ ad: "editor-sozlesme", grup: "gorunmez", komut: ["npm", "run", "test:browser"], cwd: D },
	kabul("gorunmez", "erisim", "{ekran}"),
	...[1, 2, 3].map((n) => kabul("gorunmez", "erisim", `{ekran} --ayrinti --cozunurluk=${n}`, { ek: `-cozunurluk-${n}` })),
	...["ana", "cpp", "asm8086", "tsql", "etkilesim"].map((b) => kabul("gorunmez", "ana-lab", `{ekran} --bolum=${b}`, { ek: `-${b}` })),
	...["egitim-merkezi", "gezinme-arayuz", "ogrenme-arayuz", "sql-dersleri", "cpp-ders-izleme", "cpp-arayuz", "cpp-uzun-icerik", "cpp-dersten-gelis", "sql-gorsel", "sql-projeler", "yedek-arayuz", "cpp-proje-denetim", "erisim-ayar", "gecisler"].map((a) => kabul("gorunmez", a, "{ekran}")),

	...["daily", "tour", "cpp-lessons", "lesson-lab", "lesson-worked"].map((a) => kabul("gizli", a, "{exe}")),
	...["merkez-masaustu", "ogrenme-masaustu", "erisim-masaustu", "sql-masaustu", "cpp-dosya-ders", "cpp-workspace", "cpp-etkilesim", "cpp-cozunurluk"].map((a) => kabul("gizli", a, "{exe} {ekran}")),
	// Yalnız "ogrenci-sinama" özelliğiyle derlenmiş EXE ile anlamlıdır; üretim EXE'sinde bu yol kapalıdır.
	kabul("gizli", "cpp-ogrenci", "{ogrenci} {ekran}", { istege: true, tek: true }),
	kabul("gizli", "profil-surum", "{exe} {eski}"),
	kabul("gizli", "profil-surum", "{exe} {eski} --hata", { ek: "-hata" }),
	kabul("gizli", "profil-surum", "{exe} {eski} --yedek", { ek: "-yedek", tek: true }),
	kabul("gizli", "kayit-gecisi", "{exe} {eski}"),
	kabul("gizli", "lab-masaustu", "{exe} {is} {eski}"),
	kabul("gizli", "lab-arayuz", "{exe} {is} {ekran}"),

	...["Drafts", "Focus", "Lessons", "Notes", "PraxByte", "Profiles", "ProjectPaths", "Projects", "Reliability"].map((a) => ps(`tools/acceptance/Accept-${a}.ps1`, "Gerçek odak, tuş ve pencere; ayrıca 0.6C'den beri güncel değil")),
	ps("tools/acceptance/Probe-Input.ps1", "Gerçek tuş gönderir"),
	ps("tools/acceptance/Probe-KeyFocus.ps1", "Gerçek pencere odağı"),
	{ ...ps("tools/performance/Measure-PraxByte.ps1", "Ön plan, simge durumu ve bellek ölçümü gerçek ekran ister"), tek: true, komut: ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "tools/performance/Measure-PraxByte.ps1", "-Scenario", "Idle", "-DurationSec", "30", "-WarmupSec", "30", "-ExePath", "{exe}"] },
	...["tools/acceptance/lab-k32.mjs", "tools/acceptance/lab-tasinabilirlik.mjs", "tools/performance/cpp-masaustu-olcum.mjs", "tools/performance/cpp-paket-olcum.mjs"].map((b) => ({ ad: b.split("/").at(-1), grup: "masaustu", betik: b, neden: b.includes("tasinabilirlik") ? "Yayın klasörünü elle hazırlama ister" : "Performans ölçümü; sessiz bilgisayar ister" })),
	...["Fare yan tuşu (gerçek fare)", "F11 ve ESC (gerçek klavye)", "Alt+F4 (gerçek klavye)", "Monitörler arası geçiş", "Gerçek ekran ölçeklendirmesi"].map((ad) => ({ ad, grup: "masaustu", neden: "Elle denenir; betiği yok" })),
];

/// Gerçek ekranda da bir kez görülmesi yararlı olanlar; "masaustu --izin" bunları görünür açar.
export const GORUNUR_TEKRAR = ["erisim-masaustu", "merkez-masaustu", "cpp-workspace", "tour"];

/// Test olmayan ortak dosyalar.
export const YARDIMCILAR = ["AcceptLib.ps1", "cpp-taklit.mjs", "draft-fixture.mjs", "lab-cdp.mjs", "lab-cdp.test.mjs", "notes-fixture.mjs", "projects-fixture.mjs", "Compare-PraxByte.ps1", "Snapshot-PraxByte.ps1"];
