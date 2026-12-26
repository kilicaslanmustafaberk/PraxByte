// Öğrenci kodunun çevrildiği ortamda (C++ → WebAssembly) hangi konuların çalıştığını ölçer.
// Her konu küçük bir programdır: derlenir, çalıştırılır ve çıktısı beklenenle karşılaştırılır.
// ESDEGER grubundaki programlar aynı işi farklı doğru yazımlarla yapar; çıktıları aynı olmalıdır.
// YOK grubundaki özellikler desteklenmez (derlenmez ya da çalışırken durur); çalışırlarsa betik kalır, belge güncellenmelidir.
// Yalnız bu dosyadaki sabit programlar çalışır. Kullanım: node tools/egitim/cpp-destek.mjs
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { KOSUCU, wasiDerle } from "./wasi-arac.mjs";

const p = (basliklar, govde, ust = "") =>
	`${basliklar.split(" ").map((b) => `#include <${b}>`).join("\n")}\n${ust}\nint main() {\n${govde}\n}\n`;

/** [konu, program, beklenen çıktı, girdi] */
const KONULAR = [
	["iostream, cin ve cout", p("iostream", `int a, b; std::cin >> a >> b; std::cout << a + b << std::endl;`), "12\n", "5 7\n"],
	["string", p("iostream string", `std::string s = "Prax"; s += "Byte"; std::cout << s << " " << s.size() << " " << s.substr(4) << " " << s.find("B");`), "PraxByte 8 Byte 4"],
	["getline", p("iostream string", `std::string s; int y; std::cin >> y; std::getline(std::cin >> std::ws, s); std::cout << y << "|" << s;`), "20|Ayşe Gül", "20\nAyşe Gül\n"],
	["vector", p("iostream vector", `std::vector<int> v{3, 1}; v.push_back(2); for (int x : v) std::cout << x; std::cout << v.at(1) << v.size();`), "31213"],
	["array", p("iostream array", `std::array<int, 3> a{4, 5, 6}; int t = 0; for (int x : a) t += x; std::cout << t << a.size();`), "153"],
	["algorithm", p("iostream vector algorithm", `std::vector<int> v{3, 1, 2}; std::sort(v.begin(), v.end()); std::cout << v[0] << v[2] << *std::max_element(v.begin(), v.end()) << std::count(v.begin(), v.end(), 2);`), "1331"],
	["cmath", p("iostream cmath", `std::cout << std::sqrt(81.0) << " " << std::pow(2, 10) << " " << std::abs(-3.5);`), "9 1024 3.5"],
	["iomanip", p("iostream iomanip", `std::cout << std::fixed << std::setprecision(2) << 3.14159 << "|" << std::setw(5) << 42 << "|" << std::setfill('0') << std::setw(3) << 7;`), "3.14|   42|007"],
	["döngüler", p("iostream", `for (int i = 0; i < 3; i++) for (int j = 0; j <= i; j++) std::cout << '*'; int n = 3; while (n > 0) std::cout << n--; do { std::cout << n; } while (n > 0);`), "******3210"],
	["fonksiyonlar", p("iostream", `std::cout << topla(2) << topla(2, 3) << fakt(5);`, `int topla(int a, int b = 1) { return a + b; }\nint fakt(int n) { return n < 2 ? 1 : n * fakt(n - 1); }`), "35120"],
	["diziler ve iki boyutlu diziler", p("iostream", `int m[2][3] = {{1, 2, 3}, {4, 5, 6}}; int t = 0; for (auto& s : m) for (int x : s) t += x; std::cout << t << m[1][0];`), "214"],
	["işaretçi, referans, new ve delete", p("iostream", `int a = 1; int& r = a; r = 5; int* q = &a; *q += 1; int* d = new int(7); std::cout << a << *d; delete d; int z[]{8, 9}; std::cout << *(z + 1);`), "679"],
	["struct", p("iostream string", `Ogrenci o{"Ali", 90}; auto [ad, n] = o; std::cout << ad << n;`, `struct Ogrenci { std::string ad; int not_; };`), "Ali90"],
	["class, kalıtım ve sanal fonksiyon", p("iostream memory", `{ std::unique_ptr<Sekil> s = std::make_unique<Kare>(3); std::cout << s->alan(); }`, `class Sekil { public: virtual ~Sekil() { std::cout << "~S"; } virtual int alan() const = 0; };\nclass Kare : public Sekil { int k; public: explicit Kare(int x) : k(x) {} ~Kare() override { std::cout << "~K"; } int alan() const override { return k * k; } };`), "9~K~S"],
	["map, set, stack ve queue", p("iostream map set stack queue string", `std::map<std::string, int> m; m["b"]++; m["a"] = 2; for (auto& [k, v] : m) std::cout << k << v; std::set<int> s{2, 1, 2}; std::cout << s.size(); std::stack<int> y; y.push(1); y.push(2); std::queue<int> q; q.push(1); q.push(2); std::cout << y.top() << q.front();`), "a2b1221"],
	["şablonlar", p("iostream", `std::cout << buyuk(3, 5) << buyuk(2.5, 1.5) << Kutu<char>{'x'}.deger;`, `template <typename T> T buyuk(T a, T b) { return a > b ? a : b; }\ntemplate <typename T> struct Kutu { T deger; };`), "52.5x"],
	["lambda ve <functional>", p("iostream functional", `int k = 3; std::function<int(int)> f = [k](int x) { return x * k; }; std::cout << f(4);`), "12"],
	["istisnalar (try, catch)", p("iostream stdexcept", `try { throw std::runtime_error("olmadı"); } catch (const std::exception& e) { std::cout << e.what(); }`), "olmadı"],
	["Türkçe karakter ve UTF-8", p("iostream string", `std::string s = "ğüşiöçİı"; std::cout << s << s.size();`), "ğüşiöçİı15"],
	["<fstream> (geçici dosya)", p("iostream fstream string", `{ std::ofstream d("not.txt"); d << "10 20"; } std::ifstream g("not.txt"); int a, b; g >> a >> b; std::cout << a + b;`), "30"],
	["<sstream>", p("iostream sstream", `std::istringstream s("4 5"); int a, b; s >> a >> b; std::cout << a * b;`), "20"],
	["<random> ve <chrono>", p("iostream random chrono", `std::mt19937 r(1); int x = std::uniform_int_distribution<int>(1, 6)(r); auto t = std::chrono::steady_clock::now(); std::cout << (x >= 1 && x <= 6) << (std::chrono::steady_clock::now() >= t);`), "11"],
	["C++20: concepts", p("iostream concepts", `std::cout << iki(4);`, `template <std::integral T> T iki(T x) { return x * 2; }`), "8"],
	["C++20: ranges", p("iostream vector ranges algorithm", `std::vector<int> v{4, 1, 3}; std::ranges::sort(v); for (int x : v | std::views::filter([](int a) { return a > 1; })) std::cout << x;`), "34"],
	["C++20: <=>", p("iostream compare", `std::cout << (S{1} < S{2}) << (S{2} == S{2});`, `struct S { int a; auto operator<=>(const S&) const = default; };`), "11"],
	["C++20: std::format", p("iostream format", `std::cout << std::format("{:>4}|{:.1f}", 7, 2.55);`), "   7|2.5"],
	["C++20: std::span", p("iostream span", `int a[]{1, 2, 3}; std::span<int> s(a); std::cout << s.size() << s.back();`), "33"],
];
const M = (x) => p("iostream", x);
/** Aynı işi yapan farklı yazımlar: [ad, beklenen, programlar] */
const ESDEGER = [
	["std:: kapsamı", "Merhaba", [
		M(`std::cout << "Merhaba";`),
		`#include <iostream>\nusing namespace std;\nint main() { cout << "Merhaba"; }\n`,
		`#include <iostream>\nusing std::cout;\nint main() { cout << "Merhaba"; }\n`,
		`#include <iostream>\nint main() { using namespace std; cout << "Merhaba"; return 0; }\n`,
	]],
	["sayaç artırma", "6", ["i++", "++i", "i += 1", "i = i + 1", "i = 1 + i"].map((a) => M(`int i = 5; ${a}; std::cout << i;`))],
	["değeri kullanılan ön artırım", "6 6", ["std::cout << ++i", "std::cout << (i += 1)", "std::cout << (i = i + 1)"].map((a) => M(`int i = 5; ${a}; std::cout << ' ' << i;`))],
	["değeri kullanılan son artırım farklıdır", "5 6", [M(`int i = 5; std::cout << i++; std::cout << ' ' << i;`)]],
	["1'den 5'e toplam", "15", [
		M(`int t = 0; for (int i = 1; i <= 5; i++) t += i; std::cout << t;`),
		M(`int t = 0; for (int i = 5; i; --i) { t = t + i; } std::cout << t;`),
		M(`int t = 0, i = 1; while (i < 6) t += i++; std::cout << t;`),
		p("iostream numeric vector", `std::vector<int> v(5); std::iota(v.begin(), v.end(), 1); std::cout << std::accumulate(v.begin(), v.end(), 0);`),
	]],
];
/** Bu ortamda olmayan özellikler. std::thread derlenir ama iş parçacığı başlatınca durur. */
const YOK = [
	["windows.h", p("windows.h", "Sleep(5);")],
	["conio.h", p("conio.h", "getch();")],
	["bits/stdc++.h", p("bits/stdc++.h", "std::cout << 1;")],
	["std::thread", p("iostream thread", "std::thread t([] {}); t.join();")],
	["system()", p("cstdlib", `return std::system("dir");`)],
	["değişken uzunluklu dizi", M("int n; std::cin >> n; int a[n]; std::cout << sizeof a;")],
	["C++23: std::print", p("print", `std::print("a");`)],
];

const is = mkdtempSync(join(tmpdir(), "pb-destek-"));
let sira = 0;
let kaldi = 0;
async function kos(kaynak, girdi = "") {
	const d = join(is, String(sira++));
	mkdirSync(d);
	writeFileSync(join(d, "main.cpp"), kaynak);
	const wasm = await wasiDerle(d, "main");
	return new Promise((r) => {
		const s = spawn(KOSUCU, [wasm, "--bellek", "64"], { windowsHide: true, timeout: 10000 });
		const o = [];
		s.stdout.on("data", (x) => o.push(x));
		s.on("close", (kod) => r(kod === 0 ? Buffer.concat(o).toString("utf8") : `çıkış ${kod}`));
		s.stdin.on("error", () => {});
		s.stdin.end(girdi);
	});
}
const dene = (k, g) => kos(k, g).catch((e) => `DERLENMEDİ ${String(e.stderr || e.message).split("\n").find((x) => /error/.test(x)) ?? ""}`);
const isler = [
	...KONULAR.map(([ad, k, b, g]) => async () => [ad, await dene(k, g), b]),
	...ESDEGER.flatMap(([ad, b, l]) => l.map((k, i) => async () => [`eşdeğer: ${ad} ${i + 1}`, await dene(k), b])),
	...YOK.map(([ad, k]) => async () => {
		const s = await dene(k);
		return [`yok: ${ad}`, /^(DERLENMEDİ|çıkış)/.test(s) ? "ÇALIŞMADI" : s, "ÇALIŞMADI"];
	}),
];
try {
	const cikan = new Array(isler.length);
	let n = 0;
	await Promise.all(Array.from({ length: Math.max(2, Math.floor(availableParallelism() / 3)) }, async () => {
		while (n < isler.length) {
			const i = n++;
			cikan[i] = await isler[i]();
		}
	}));
	for (const [ad, s, b] of cikan) {
		if (s !== b) kaldi++;
		console.log(`${s === b ? "GEÇTİ" : "KALDI"}  ${ad}${s === b ? "" : `: ${JSON.stringify(s)} ≠ ${JSON.stringify(b)}`}`);
	}
	console.log(`${isler.length - kaldi}/${isler.length} geçti (${KONULAR.length} konu, ${YOK.length} desteklenmeyen özellik).`);
} finally {
	rmSync(is, { recursive: true, force: true });
}
process.exit(kaldi ? 1 : 0);
