// C++ ders örneklerini kullanım biçimine göre sayar (0137). Yalnız sayar; doğruluğu cpp-dogrula.mjs sınar.
// Çalıştırma: node tools/egitim/cpp-siniflama.mjs [--liste]
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";

const metin = (k) => k.join("\n");
const tamMi = (k) => /\bint\s+main\s*\(/.test(metin(k));
const TUZAK = /tanımsız davranış|sınır dışı|sallanan|çift silme/i;
const say = {};
const liste = [];
const ekle = (tur, kim) => {
	say[tur] = (say[tur] ?? 0) + 1;
	liste.push(`${tur}\t${kim}`);
};
let calisanDers = 0;
const calismayan = [];
for (const m of CATALOG.filter((x) => x.course.id === "cpp")) {
	const d = await m.load();
	let var_ = false;
	for (const s of [...d.intro, ...d.details]) {
		if (!s.code) continue;
		const kim = `${m.id} / ${s.heading}`;
		if (!tamMi(s.code)) {
			ekle(/^#include|^\/\//.test(s.code[0]) || s.code.some((x) => /[;{]\s*$/.test(x)) ? "kod parçası" : "komut ya da ileti", kim);
			continue;
		}
		if (s.compileError) ekle("bilerek derlenmeyen program", kim);
		else {
			var_ = true;
			ekle(s.input ? "çalışan program (girdi ister)" : "çalışan program", kim);
			if (TUZAK.test(s.paragraphs.join(" "))) ekle("  bunlardan tehlikeli davranışı anlatan bölümde", kim);
			if (/__cpp_lib_|std::expected|c\+\+23/i.test(metin(s.code))) ekle("  bunlardan C++23 özelliğine bakan", kim);
		}
	}
	ekle("adım adım izlenen program", m.id);
	if (var_) calisanDers++;
	else calismayan.push(m.id);
}
for (const [k, v] of Object.entries(say)) console.log(`${String(v).padStart(4)}  ${k}`);
console.log(`Anlatımında çalışan program bulunan ders: ${calisanDers}; bulunmayan: ${calismayan.join(", ") || "yok"}`);
if (process.argv.includes("--liste")) console.log(liste.join("\n"));
