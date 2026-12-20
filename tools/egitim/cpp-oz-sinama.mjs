// Doğrulayıcının öz-sınaması (0.7.1C): `node tools/egitim/cpp-dogrula.mjs --oz-sinama`.
// mustFail: false olan izlemeler doğrudur ve geçmelidir. mustFail: true olanlara bilerek hata
// eklenmiştir; doğrulayıcı her birinde en az bir hata bildirmelidir. Son çıktılar (out) doğrudur;
// böylece hatanın çıktıdan değil, izleme yolundan ya da değerlerden yakalandığı görülür.

const IF_CODE = [
	"#include <iostream>",
	"",
	"int main() {",
	"    int puan = 72;",
	"    char harf = 'F';",
	"    if (puan >= 85) {",
	"        harf = 'A';",
	"    } else if (puan >= 70) {",
	"        harf = 'B';",
	"    } else if (puan >= 50) {",
	"        harf = 'C';",
	"    }",
	'    std::cout << harf << "\\n";',
	"    return 0;",
	"}",
];

const s = (line, vars, out = []) => ({ line, vars, out, note: "" });
const P = { puan: "72" };
const PF = { puan: "72", harf: "'F'" };

const LOOP_CODE = [
	"#include <iostream>",
	"",
	"int main() {",
	"    int toplam = 0;",
	"    for (int i = 1; i <= 3; i++) {",
	"        toplam += i;",
	"    }",
	'    std::cout << toplam << "\\n";',
	"    return 0;",
	"}",
];

const loop = (rows) => [
	s(null, {}),
	s(3, { toplam: "0" }),
	...rows,
	s(7, { toplam: "6" }, ["6"]),
];

export const SELF_TEST = [
	{
		where: "öz-sınama / tırnak içeren izleme anahtarı",
		mustFail: false,
		trace: {
			code: [
				"#include <iostream>",
				"#include <map>",
				"#include <string>",
				"int main() {",
				'    std::map<std::string,int> stok{{"kalem",2}};',
				"}",
			],
			vars: ['stok.count("kalem")'],
			steps: [s(null, {}), s(4, { 'stok.count("kalem")': "1" })],
		},
	},
	{
		where: "öz-sınama / doğru else if izlemesi",
		mustFail: false,
		trace: {
			code: IF_CODE,
			vars: ["puan", "harf"],
			steps: [
				s(null, {}),
				s(3, P),
				s(4, PF),
				s(5, PF),
				s(7, PF),
				s(8, { puan: "72", harf: "'B'" }),
				s(12, { puan: "72", harf: "'B'" }, ["B"]),
			],
		},
	},
	{
		where: "öz-sınama / kasıtlı hata: yanlış dal (tablo 50 kolunu gösteriyor)",
		mustFail: true,
		trace: {
			code: IF_CODE,
			vars: ["puan", "harf"],
			steps: [
				s(null, {}),
				s(3, P),
				s(4, PF),
				s(5, PF),
				s(7, PF),
				s(9, PF),
				s(10, { puan: "72", harf: "'B'" }),
				s(12, { puan: "72", harf: "'B'" }, ["B"]),
			],
		},
	},
	{
		where: "öz-sınama / kasıtlı hata: girilmeyen bloğa girilmiş gibi (85 kolu)",
		mustFail: true,
		trace: {
			code: IF_CODE,
			vars: ["puan", "harf"],
			steps: [
				s(null, {}),
				s(3, P),
				s(4, PF),
				s(5, PF),
				s(6, { puan: "72", harf: "'B'" }),
				s(12, { puan: "72", harf: "'B'" }, ["B"]),
			],
		},
	},
	{
		where: "öz-sınama / kasıtlı hata: girilen blok atlanmış gibi (70 kolu)",
		mustFail: true,
		trace: {
			code: IF_CODE,
			vars: ["puan", "harf"],
			steps: [
				s(null, {}),
				s(3, P),
				s(4, PF),
				s(5, PF),
				s(7, PF),
				s(12, { puan: "72", harf: "'B'" }, ["B"]),
			],
		},
	},
	{
		where: "öz-sınama / doğru for izlemesi",
		mustFail: false,
		trace: {
			code: LOOP_CODE,
			vars: ["toplam", "i"],
			steps: loop([
				s(4, { toplam: "0", i: "1" }),
				s(5, { toplam: "1", i: "1" }),
				s(4, { toplam: "1", i: "2" }),
				s(5, { toplam: "3", i: "2" }),
				s(4, { toplam: "3", i: "3" }),
				s(5, { toplam: "6", i: "3" }),
				s(4, { toplam: "6", i: "4" }),
			]),
		},
	},
	{
		where: "öz-sınama / kasıtlı hata: eksik tur (tablo 2 tur gösteriyor)",
		mustFail: true,
		trace: {
			code: LOOP_CODE,
			vars: ["toplam", "i"],
			steps: loop([
				s(4, { toplam: "0", i: "1" }),
				s(5, { toplam: "1", i: "1" }),
				s(4, { toplam: "1", i: "2" }),
				s(5, { toplam: "3", i: "2" }),
				s(4, { toplam: "3", i: "3" }),
			]),
		},
	},
	{
		where: "öz-sınama / kasıtlı hata: yanlış ara değer (ilk turda toplam 2)",
		mustFail: true,
		trace: {
			code: LOOP_CODE,
			vars: ["toplam", "i"],
			steps: loop([
				s(4, { toplam: "0", i: "1" }),
				s(5, { toplam: "2", i: "1" }),
				s(4, { toplam: "1", i: "2" }),
				s(5, { toplam: "3", i: "2" }),
				s(4, { toplam: "3", i: "3" }),
				s(5, { toplam: "6", i: "3" }),
				s(4, { toplam: "6", i: "4" }),
			]),
		},
	},
];
