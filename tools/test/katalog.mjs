// Test kataloğu. Her test betiği tam bir gruba yazılır; altyapi.test.mjs eksik kaydı yakalar.
//   arka     : pencere ve tarayıcı yok
//   gorunmez : başsız (headless) Edge, taklit arka uç
//   gizli    : gerçek EXE, görünmez ayrı Windows masaüstünde
//   masaustu : gerçek ekran, odak, tuş ya da ölçüm gerekir; yalnız kullanıcı izniyle
// {exe}, {eski}, {ogrenci}, {is} (geçici klasör) ve {ekran} çalıştırıcı tarafından doldurulur.
const D = "apps/desktop";
/// Depoda bulunmayan yerel araçlar; yoksa test "çalışmadı" yazılır (BASLA.md).
const LLVM = "research/cpp-lab/arac";
/// Yönetici onayıyla kurulan öğrenci paketi (crates/cpplab/kur/Kur-CppPaketi.ps1 -Tur Wasi).
const OGRENCI_PAKETI = `${process.env.ProgramFiles}/PraxByte/Toolchains/cpp-wasi-35/praxbyte-paket.txt`;
/**
 * Kullanıcının kurulu modeli ve MySQL verisi kullanılmaz. Klasör verilmezse sınama çalışmadı sayılır; verilen
 * klasörün sınama alanı olduğunu calistir.mjs ve uygulama ayrıca denetler (koruma.mjs).
 */
const MODEL = `${process.env.PRAXBYTE_MODEL_KLASORU ?? "PRAXBYTE_MODEL_KLASORU verilmedi"}/modeller/gemma-4-E4B_q4_0-it.gguf`;
const MYSQL = `${process.env.PRAXBYTE_SQL_KLASORU ?? "PRAXBYTE_SQL_KLASORU verilmedi"}/mysql/bin/mysqld.exe`;
const NASM = `${D}/src-tauri/target/release/nasm/nasm.exe`;
const node = (grup, betik, arg = "", ek = {}) => ({
	ad: betik.split("/").at(-1).replace(".mjs", "") + (ek.ek ?? ""),
	grup, komut: ["node", betik, ...arg.split(" ").filter(Boolean)], betik, ...ek,
});
const kabul = (grup, ad, arg, ek) => node(grup, `tools/acceptance/${ad}.mjs`, arg, ek);
const npm = (ad, betik, ek) => ({ ad, grup: "arka", komut: ["npm", "run", betik], cwd: D, ...ek });
const cargo = (ad, ...arg) => ({ ad, grup: "arka", komut: ["cargo", ...arg], cwd: `${D}/src-tauri`, agir: true });
const ps = (yol, neden) => ({ ad: yol.split("/").at(-1), grup: "masaustu", betik: yol, neden });
/// Yalnız adıyla istenince çalışır (--yalniz); 0.6C'den kalan betikler genel tura girmez.
const psKabul = (yol, neden) => ({ ...ps(yol, neden), adla: true, tek: true, komut: ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", yol, "-Exe", "{exe}", ...(/ProjectPaths|Reliability/.test(yol) ? [] : ["-WorkDir", "{is}-yeni"]), ...(/ProjectPaths|Reliability|KeyFocus/.test(yol) ? [] : ["-ShotDir", "{ekran}"])] });

export const TESTLER = [
	node("arka", "tools/test/ortaklik.test.mjs"),
	node("arka", "tools/surum/bitir.test.mjs"),
	node("arka", "tools/test/wasi-yolu.test.mjs"),
	node("arka", "tools/egitim/kalite-tablosu.test.mjs"),
	node("arka", "tools/egitim/kalite-tablosu.mjs", "--denetle"),
	node("arka", "tools/test/cpp-paket-kurulum.test.mjs", "", { gerek: [LLVM] }),
	npm("tip-denetimi", "typecheck"),
	npm("biome", "check:hata"),
	npm("birim", "test:unit"),
	{ ad: "test-altyapisi", grup: "arka", komut: ["node", "--test", "tools/test/altyapi.test.mjs", "tools/test/gizli-masaustu.test.mjs", "tools/acceptance/lab-cdp.test.mjs"] },
	node("arka", "tools/egitim/kalite.mjs"),
	node("arka", "tools/egitim/icerik-denetimi.mjs"),
	node("arka", "tools/egitim/etkilesim-dogrula.mjs", "", { gerek: [LLVM] }),
	node("arka", "tools/egitim/nasm-dogrula.mjs", "", { gerek: [NASM] }),
	node("arka", "tools/egitim/uygulama-dogrula.mjs", "", { gerek: [LLVM] }),
	node("arka", "tools/egitim/soru-dogrula.mjs", "", { gerek: [LLVM] }),
	// Konular bağımsızdır; ayrı ayrı koşunca toplam süre kısalır (0134).
	...["cpp", "c", "python", "elektronik", "asm8086", "tsql", "javascript", "git", "web"].map((k) => node("arka", "tools/egitim/sirala-dogrula.mjs", k, { ek: `-${k}`, gerek: [LLVM] })),
	node("arka", "tools/egitim/arac-dogrula.mjs", "", { gerek: [OGRENCI_PAKETI] }),
	node("arka", "tools/egitim/ek-dogrula.mjs", "", { gerek: [LLVM] }),
	node("arka", "tools/egitim/hata-dogrula.mjs", "", { gerek: [LLVM, NASM] }),
	node("arka", "tools/egitim/cpp-destek.mjs", "", { gerek: [LLVM] }),
	node("arka", "tools/egitim/cpp-sozluk.mjs", "", { gerek: [LLVM] }),
	node("arka", "tools/egitim/esdeger-dogrula.mjs", "", { gerek: [LLVM] }),
	node("arka", "tools/egitim/terim-dogrula.mjs", NASM, { gerek: [NASM, LLVM] }),
	node("arka", "tools/egitim/sql-dogrula.mjs"),
	node("arka", "tools/egitim/js-dogrula.mjs"),
	node("arka", "tools/egitim/js-tarayici.mjs"),
	node("arka", "tools/egitim/web-dogrula.mjs"),
	node("arka", "tools/egitim/git-dogrula.mjs"),
	node("arka", "tools/egitim/python-dogrula.mjs"),
	node("arka", "tools/egitim/pylab-dogrula.mjs"),
	node("arka", "tools/egitim/ingilizce-dogrula.mjs", "", { gerek: [LLVM] }),
	node("arka", "tools/egitim/bellek-uret.mjs"),
	node("arka", "tools/egitim/calisma-dogrula.mjs", "", { gerek: [OGRENCI_PAKETI] }),
	node("arka", "tools/egitim/c-dogrula.mjs", "", { gerek: [OGRENCI_PAKETI] }),
	// Adım adım izleyici: kayıt çağrısı eklenen program aynı çıktıyı vermeli (0.9.9).
	node("arka", "tools/egitim/c-izle-dogrula.mjs", "", { gerek: [OGRENCI_PAKETI] }),
	...["c0", "c1", "c2"].map((b) => node("arka", "tools/egitim/c-izle-dogrula.mjs", `--dil cpp --ders cpp.${b}`, { ek: `-cpp-${b}`, gerek: [OGRENCI_PAKETI] })),
	node("arka", "tools/egitim/arduino-dogrula.mjs", "", { gerek: [OGRENCI_PAKETI] }),
	node("arka", "tools/egitim/proje-dogrula.mjs", "", { gerek: [OGRENCI_PAKETI] }),
	// Yalnız sınama alanına ayrıca kurulmuş MySQL ile çalışır.
	node("arka", "tools/sql-motor/dene.mjs", "mysql", { gerek: [MYSQL] }),
	node("arka", "tools/egitim/ana-dogrula.mjs", "", { agir: true }),
	node("arka", "tools/egitim/sql-ortam-dogrula.mjs", "", { agir: true }),
	node("arka", "tools/egitim/karsilastirma-dogrula.mjs", "", { gerek: [LLVM] }),
	node("arka", "tools/egitim/cpp-dogrula.mjs", "", { agir: true, gerek: [LLVM] }),
	cargo("rust", "test", "--locked"),
	cargo("rust-hata-enjeksiyonu", "test", "--locked", "--features", "lab-hata-enjeksiyonu"),

	{ ad: "editor-sozlesme", grup: "gorunmez", komut: ["npm", "run", "test:browser"], cwd: D },
	kabul("gorunmez", "erisim", "{ekran}"),
	...[1, 2, 3].map((n) => kabul("gorunmez", "erisim", `{ekran} --ayrinti --cozunurluk=${n}`, { ek: `-cozunurluk-${n}` })),
	...["ana", "cpp", "asm8086", "tsql", "javascript", "etkilesim"].map((b) => kabul("gorunmez", "ana-lab", `{ekran} --bolum=${b}`, { ek: `-${b}` })),
	...["egitim-merkezi", "bilesenler-arayuz", "yeni-icerik", "buyutme", "uygulama-kayit", "uygulama-dene", "meslek-gorevi", "dil-ekranlari", "gorsel-denetim", "yardimci", "js-egitim", "web-lab", "web-araclar", "git-lab", "python-ders", "izle-paneli", "bellek-gorevi", "elektronik", "breadboard", "devre-duzenle", "ders-ici", "donanim", "geri-bildirim", "acilis", "hizli-gezinme", "menu-secimi", "ogretmen-model", "yol-haritasi", "veri-kaybi", "kapanis", "bellek", "web-gorsel", "plan-seviye", "kisayol", "meslekler", "cpp-paket", "soru-sinav", "ders-tarama", "bozuk-kayit", "erken-secim", "harita-klavye", "calisma-python-c", "hata-rehberi", "araclar", "ana-gecisler", "gezinme-arayuz", "ogrenme-arayuz", "sql-dersleri", "cpp-ders-izleme", "cpp-arayuz", "cpp-uzun-icerik", "cpp-dersten-gelis", "cpp-ders-dene", "studyo", "teknik-ingilizce", "sql-gorsel", "sql-ortam", "sql-projeler", "yedek-arayuz", "cpp-proje-denetim", "erisim-ayar", "gecisler"].map((a) => kabul("gorunmez", a, "{ekran}")),
	// Ekranlar dokuz pencere boyunda; iki parça ayrı çalışır (0.9.9).
	kabul("gorunmez", "boyutlar", "{ekran} genel", { ek: "-genel" }),
	kabul("gorunmez", "boyutlar", "{ekran} lab", { ek: "-lab" }),

	...["daily", "tour", "cpp-lessons", "lesson-lab", "lesson-worked"].map((a) => kabul("gizli", a, "{exe}")),
	...["merkez-masaustu", "ogrenme-masaustu", "erisim-masaustu", "sql-masaustu", "sql-kalici", "js-masaustu", "web-masaustu", "ekran-tarama", "calisma-tarama", "pano-masaustu", "uygulama-masaustu", "cpp-dosya-ders", "cpp-workspace", "cpp-etkilesim", "cpp-cozunurluk"].map((a) => kabul("gizli", a, "{exe} {ekran}")),
	// 0.9.6: öğrenci kodu üründe açıktır; ikisi de Program Files'a kurulu WASI paketini kullanır.
	kabul("gizli", "cpp-ogrenci", "{exe} {ekran}", { tek: true, gerek: [OGRENCI_PAKETI] }),
	kabul("gizli", "cpp-ozellikler", "{exe} {ekran}", { tek: true, gerek: [OGRENCI_PAKETI] }),
	kabul("gizli", "model-yonetimi", "{exe} {ekran}", { tek: true, gerek: [MODEL] }),
	kabul("gizli", "ortamlar-masaustu", "{exe} {ekran}", { tek: true, gerek: [OGRENCI_PAKETI] }),
	kabul("gizli", "yapay-zeka", "{exe} {ekran}", { tek: true, gerek: [MODEL] }),
	// Kurulu paket yoksa: "ogrenci-sinama" özelliğiyle derlenmiş EXE araştırma paketini kullanır.
	kabul("gizli", "cpp-ogrenci", "{ogrenci} {ekran}", { ek: "-sinama", istege: true, tek: true }),
	kabul("gizli", "profil-surum", "{exe} {eski}"),
	kabul("gizli", "profil-surum", "{exe} {eski} --hata", { ek: "-hata" }),
	kabul("gizli", "profil-surum", "{exe} {eski} --yedek", { ek: "-yedek", tek: true }),
	kabul("gizli", "kayit-gecisi", "{exe} {eski}"),
	kabul("gizli", "profil-yonetimi", "{exe}", { tek:true }),
	kabul("gizli", "profil-kurtarma", "{exe} {ekran}"),
	kabul("gizli", "ogrenci-akisi", "{exe} {ekran}", { tek: true, gerek: [OGRENCI_PAKETI] }),
	kabul("gizli", "yeni-ekranlar", "{exe} {ekran}", { tek: true, gerek: [OGRENCI_PAKETI] }),
	kabul("gizli", "devre-gecisi", "{exe} {eski} {ekran}"),
	kabul("gizli", "ek-ozellikler", "{exe} {ekran}", { tek: true }),
	kabul("gizli", "lab-masaustu", "{exe} {is} {eski}"),
	kabul("gizli", "lab-arayuz", "{exe} {is} {ekran}"),

	...["Drafts", "Focus", "Lessons", "NewProfileFocus", "Notes", "PraxByte", "Profiles", "ProjectPaths", "Projects", "Reliability"].map((a) => psKabul(`tools/acceptance/Accept-${a}.ps1`, "Gerçek odak, tuş ve pencere")),
	kabul("masaustu", "klavye-masaustu", "{exe} {ekran}", { tek: true }),
	kabul("masaustu", "pencere-masaustu", "{exe} {ekran}", { tek: true }),
	kabul("masaustu", "goruntu-olc", "{exe} {ekran}", { tek: true }),
	kabul("masaustu", "acilis-olc", "{exe}", { tek: true }),
	psKabul("tools/acceptance/Probe-Input.ps1", "Gerçek tuş gönderir"),
	psKabul("tools/acceptance/Probe-KeyFocus.ps1", "Gerçek pencere odağı"),
	{ ...ps("tools/performance/Measure-PraxByte.ps1", "Ön plan, simge durumu ve bellek ölçümü gerçek ekran ister"), tek: true, komut: ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "tools/performance/Measure-PraxByte.ps1", "-Scenario", "Idle", "-DurationSec", "30", "-WarmupSec", "30", "-ExePath", "{exe}"] },
	...["tools/acceptance/lab-k32.mjs", "tools/acceptance/lab-tasinabilirlik.mjs", "tools/performance/cpp-masaustu-olcum.mjs", "tools/performance/cpp-paket-olcum.mjs"].map((b) => ({ ad: b.split("/").at(-1), grup: "masaustu", betik: b, neden: b.includes("tasinabilirlik") ? "Yayın klasörünü elle hazırlama ister" : "Performans ölçümü; sessiz bilgisayar ister" })),
	...["Fare yan tuşu (elde tutulan fare; pencere-masaustu olayı yazılımla gönderir)", "Monitörü takıp çıkarma", "Windows ölçeğini uygulama açıkken değiştirme"].map((ad) => ({ ad, grup: "masaustu", neden: "Elle denenir; betiği yok" })),
];

/// Gerçek ekranda da bir kez görülmesi yararlı olanlar; "masaustu --izin" bunları görünür açar.
export const GORUNUR_TEKRAR = ["erisim-masaustu", "merkez-masaustu", "cpp-workspace", "tour"];

/// Test olmayan ortak dosyalar.
export const YARDIMCILAR = ["AcceptLib.ps1", "cpp-taklit.mjs", "draft-fixture.mjs", "lab-cdp.mjs", "lab-cdp.test.mjs", "notes-fixture.mjs", "projects-fixture.mjs", "sql-motor.mjs", "Compare-PraxByte.ps1", "Snapshot-PraxByte.ps1", "gizli-olcum.mjs", "duzey-olcum.mjs", "ozet-yaz.mjs", "surec-ornek.ps1", "secici-doldur.ps1"];
