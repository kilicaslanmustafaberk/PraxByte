// 0.9.6: öğrencinin kendi C++ kodu gerçek ürün EXE'sinde, Program Files'a kurulu paketle çalışır.
//   node tools/test/calistir.mjs gizli --yalniz=cpp-ozellikler --exe=<praxbyte.exe>
// Her program arayüzdeki komut yoluyla kaydedilir, derlenir ve çalıştırılır; çıktı birebir karşılaştırılır.
// Programlar bu dosyadaki sabit metinlerdir; profil ve geçici klasör sınamaya özeldir.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const is = mkdtempSync(join(tmpdir(), "pb-ozellik-"));
const a = await cdpBaslat(exe, {
	env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(is, "ayar"), PRAXBYTE_VERI_KLASORU: join(is, "veri"), TEMP: is, TMP: is },
	udf: join(is, "web"),
});
const d = async (s) => {
	const r = await a.deger(s);
	if (r.hata) throw Error(JSON.stringify(r.hata));
	return r.ok;
};
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const dugme = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const bekle = async (s, ms = 25000) => {
	const son = Date.now() + ms;
	while (Date.now() < son) {
		if (await d(`!!(${s})`).catch(() => false)) return;
		await sleep(40);
	}
	throw Error(`Beklenen durum yok: ${s} · ${await d(`document.querySelector("#cpp-alt")?.innerText.slice(0, 600)`)}`);
};
const tikla = async (s) => {
	await bekle(`${s} && !${s}.disabled`);
	await d(`${s}.click()`);
	await sleep(80);
};
const f5 = async (modifiers = 0) => {
	for (const type of ["keyDown", "keyUp"])
		await a.gonder("Input.dispatchKeyEvent", { type, key: "F5", code: "F5", windowsVirtualKeyCode: 116, modifiers });
	await sleep(80);
};
const deger = (s, v) =>
	d(`(() => { const e = ${q(s)}; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
const cek = async (ad) => {
	await sleep(250);
	const r = await a.gonder("Page.captureScreenshot", { format: "png" });
	writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64"));
};
const hazir = q("[data-islem=calistir][aria-disabled=false]");
const ONCEDEN = `document.querySelector("input[value=onceden]:not(:disabled)")?.click()`;

/** [ad, kod, girdi, beklenen çıktı] */
const PROGRAMLAR = [
	["toplam", `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    cout << "Toplam: " << a + b;
    return 0;
}
`, "15 27", "Toplam: 42"],
	["std-cout", `#include <iostream>\nint main() {\n    std::cout << "Merhaba" << std::endl << "Dünya";\n}\n`, "", "Merhaba\nDünya"],
	["using-cout", `#include <iostream>\nusing std::cout;\nusing std::endl;\nint main() {\n    cout << "bir" << endl << "iki" << endl;\n}\n`, "", "bir\niki"],
	["fonksiyon-dizi", `#include <iostream>
using namespace std;
int topla(const int d[], int n) {
    int t = 0;
    for (int i = 0; i < n; i++) t += d[i];
    return t;
}
int main() {
    int notlar[4] = {70, 85, 90, 55};
    cout << "Ortalama " << topla(notlar, 4) / 4.0 << endl;
}
`, "", "Ortalama 75"],
	["pointer-referans", `#include <iostream>
using namespace std;
void degistir(int& x, int& y) { int g = x; x = y; y = g; }
void artir(int* p) { if (p != nullptr) *p += 10; }
int main() {
    int a = 1, b = 2;
    degistir(a, b);
    artir(&a);
    cout << a << " " << b << endl;
}
`, "", "12 1"],
	["vector-string", `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;
int main() {
    vector<string> adlar;
    string ad;
    while (getline(cin, ad)) adlar.push_back(ad);
    sort(adlar.begin(), adlar.end());
    for (const string& s : adlar) cout << s << " (" << s.size() << ")" << endl;
}
`, "Zeynep\nAli\nMehmet", "Ali (3)\nMehmet (6)\nZeynep (6)"],
	["sinif-kalitim", `#include <iostream>
#include <memory>
#include <string>
#include <vector>
using namespace std;
class Sekil {
public:
    virtual ~Sekil() = default;
    virtual double alan() const = 0;
    virtual string ad() const { return "sekil"; }
};
class Kare : public Sekil {
    double k;
public:
    explicit Kare(double x) : k(x) {}
    double alan() const override { return k * k; }
    string ad() const override { return "kare"; }
};
class Daire : public Sekil {
    double r;
public:
    explicit Daire(double x) : r(x) {}
    double alan() const override { return 3.0 * r * r; }
};
int main() {
    vector<unique_ptr<Sekil>> l;
    l.push_back(make_unique<Kare>(4));
    l.push_back(make_unique<Daire>(2));
    for (const auto& s : l) cout << s->ad() << " " << s->alan() << endl;
}
`, "", "kare 16\nsekil 12"],
	["ozyineleme", `#include <iostream>
using namespace std;
long long fakt(int n) { return n <= 1 ? 1 : n * fakt(n - 1); }
int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
int main() { cout << fakt(15) << " " << fib(20); }
`, "", "1307674368000 6765"],
	["sablon-lambda", `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;
template <typename T>
T enBuyuk(const vector<T>& v) { T e = v[0]; for (const T& x : v) if (x > e) e = x; return e; }
int main() {
    vector<int> v{4, 9, 2, 7};
    int sinir = 3;
    auto n = count_if(v.begin(), v.end(), [sinir](int x) { return x > sinir; });
    cout << enBuyuk(v) << " " << enBuyuk(vector<string>{"elma", "muz"}) << " " << n;
}
`, "", "9 muz 3"],
	["istisna", `#include <iostream>
#include <stdexcept>
using namespace std;
double bol(double a, double b) {
    if (b == 0) throw invalid_argument("sıfıra bölünemez");
    return a / b;
}
int main() {
    try {
        cout << bol(9, 2) << endl;
        cout << bol(1, 0) << endl;
    } catch (const exception& e) {
        cout << "Hata: " << e.what() << endl;
    }
    cout << "devam";
}
`, "", "4.5\nHata: sıfıra bölünemez\ndevam"],
	["turkce", `#include <iostream>
#include <string>
int main() {
    std::string s;
    std::getline(std::cin, s);
    std::cout << "ğüşıöçĞÜŞİÖÇ " << s;
}
`, "Çağrı Öğütçü", "ğüşıöçĞÜŞİÖÇ Çağrı Öğütçü"],
];

let oturum;
const kaydetVeAc = async (ad, kod) => {
	await tikla(dugme("Yeni dosya"));
	await deger("#cpp-ad", ad);
	await tikla(dugme("Oluştur"));
	await bekle(`${q(".cpp-dosya[aria-current=true]")}?.innerText === ${JSON.stringify(`${ad}.cpp`)}`);
	await d(`${q(".cm-content")}.focus()`);
	// Yapıştırma gibi tek parça girer; otomatik girinti metni değiştirmesin.
	await a.gonder("Input.insertText", { text: kod });
	await bekle(hazir);
	await d(ONCEDEN);
};

try {
	await bekle(q("form .pb-input"));
	await d(`${q("form .pb-input")}.focus()`);
	await a.gonder("Input.insertText", { text: "Deneme" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));
	await tikla(q('.pb-home [data-lab="cpp"]'));
	await bekle(q(".pb-guide"));
	await tikla(dugme("Öğreticiyi geç"));
	// Paketin ilk denetimi soğuk diskte yirmi saniyeyi aşabilir.
	await bekle(hazir, 90000);
	const paket = (await a.inv("cpp_durum")).ok;
	console.log("paket", JSON.stringify(paket));
	assert.equal(paket.kullaniciKodu, true, "öğrenci kodu bu EXE'de kapalı");
	assert.equal(paket.ogrenciHata, null, "kurulu paket kabul edilmedi");
	oturum = (await a.inv("profile_active")).ok.session;
	assert.ok(oturum);

	for (const [ad, kod, girdi, beklenen] of PROGRAMLAR) {
		await kaydetVeAc(ad, kod);
		await deger("#cpp-girdi", girdi);
		const t = Date.now();
		await f5();
		await bekle(q(".cpp-stdout"));
		await bekle(hazir);
		const gelen = (await d(`${q(".cpp-stdout")}.innerText`)).replaceAll("\r\n", "\n").trimEnd();
		assert.equal(gelen, beklenen, ad);
		console.log(`GEÇTİ  ${ad} (${Date.now() - t} ms)`);
		if (ad === "toplam") await cek("cpp-ogrenci-toplam");
	}

	// Sınırlar: bellek, uzun çıktı, sonsuz döngü; her birinden sonra uygulama çalışmaya devam eder.
	// Bellek tek tek doldurulmaz; yoksa yavaş makinede önce süre sınırı dolar.
	await kaydetVeAc("bellek", `#include <iostream>\nint main() {\n    int n = 0;\n    while (true) { char* p = new char[16 << 20]; p[0] = 'a'; std::cout << ++n << std::endl; }\n}\n`);
	await f5();
	await bekle(`${hazir} && /bellek|tahsis|bad_alloc/i.test(${q("#cpp-alt")}?.innerText ?? "")`, 40000);
	console.log("GEÇTİ  bellek sınırı:", (await d(`${q("#cpp-alt")}.innerText`)).replace(/\s+/g, " ").slice(-260));
	await kaydetVeAc("uzun-cikti", `#include <iostream>\nint main() {\n    while (true) std::cout << "satir satir satir\\n";\n}\n`);
	await f5();
	await bekle(`${hazir} && /çıktı/i.test(${q(".cpp-durum-sinir")}?.innerText ?? "")`, 40000);
	console.log("GEÇTİ  uzun çıktı kesilir");
	await kaydetVeAc("sonsuz", `int main() {\n    volatile int n = 0;\n    while (true) n = n + 1;\n}\n`);
	await f5();
	await bekle(q(".cpp-durum-calisiyor"));
	await f5(8);
	await bekle(q(".cpp-durum-durduruldu"));
	console.log("GEÇTİ  sonsuz döngü iptal edilir");

	await tikla(`[...document.querySelectorAll(".cpp-dosya")].find((b) => b.innerText === "toplam.cpp")`);
	await bekle(hazir);
	await d(ONCEDEN);
	await deger("#cpp-girdi", "-5 5");
	await f5();
	await bekle(`${q(".cpp-stdout")}?.innerText.trim() === "Toplam: 0"`);
	console.log("GEÇTİ  hatalardan sonra ilk program yeniden, başka girdiyle çalışır");
} catch (e) {
	await cek("cpp-ozellik-hata").catch(() => {});
	throw e;
} finally {
	if (!a.cikti()) await cdpCikis(a);
}
