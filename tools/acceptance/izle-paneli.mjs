// C ve C++ adım adım izleme ekranı (0.9.9, taklit arka uç, görünmez Edge). Kayıtlar taklit değildir: programlar
// ürünün derleyicisi ve koşucusuyla önceden gerçekten çalıştırılır, çıktıları ekrana aynen verilir.
// Kullanım: node tools/acceptance/izle-paneli.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { izliC } from "../../apps/desktop/src/bellek/cIzle.ts";
import { izliCpp } from "../../apps/desktop/src/bellek/cppIzle.ts";
import { cCalistir } from "../egitim/c-arac.mjs";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const C = `#include <stdio.h>
#include <stdlib.h>

int topla(const int *d, int n) {
    int t = 0;
    for (int i = 0; i < n; i++)
        t += d[i];
    return t;
}

int main(void) {
    int notlar[3] = {70, 85, 90};
    int *p = malloc(2 * sizeof *p);
    p[0] = topla(notlar, 3);
    printf("%d\\n", p[0]);
    free(p);
    free(p);
    return 0;
}
`;
const CPP = `#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Hesap {
    std::string sahip;
    double bakiye = 0;
public:
    Hesap(std::string s) : sahip(s) {}
    void yatir(double t) {
        bakiye += t;
    }
};

int main() {
    std::vector<int> v{3, 5};
    Hesap h("Ada");
    h.yatir(50);
    auto p = std::make_unique<int>(v[1]);
    int &ilk = v[0];
    ilk = *p;
    std::cout << ilk;
}
`;
const isler = [{ kod: izliC(C) }, { kod: izliCpp(CPP), dil: "cpp" }];
const { sonuclar } = await cCalistir(isler);
const [c, cpp] = sonuclar;
assert.ok(c.derlendi && cpp.derlendi, `${c.ham}${cpp.ham}`);
const t = await taklitAc({ izin: true, gorunum: { screen: "clab" }, w: 1366, h: 768, dosyalar: {} });
const yer = `document.querySelector(".pb-izle-yer")?.innerText`;
const git = (n) => t.d(`(() => { const e = document.querySelector('.pb-izle-kumanda input[type=range]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, ${n} < 0 ? e.max : ${n}); e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
const govde = `document.querySelector(".pb-izle-kumanda").parentElement.innerText`;
const kaynakYaz = (m) => t.d(`(() => { const e = document.querySelector(".cm-content"); e.focus(); getSelection().selectAllChildren(e); document.execCommand("insertText", false, ${JSON.stringify(m)}); })()`);
const program = (r) => t.d(`__taklit.program = () => (${JSON.stringify({ cikis: r.kod, stdout: r.cikti })})`);
try {
	await t.bekle(`document.querySelector(".cm-content")`);
	await program(c);
	await kaynakYaz(C);
	await t.tikla(t.metin("Adım adım izle"));
	await t.bekle(yer);
	assert.match(await t.d(yer), /Şimdi 11\. satır|Şimdi 12\. satır/);
	const son = await t.d(`Number(document.querySelector('.pb-izle-kumanda input[type=range]').max)`);
	let dondu = false;
	let ciftFree = false;
	for (let i = 0; i <= son; i++) {
		await git(i);
		const m = await t.d(govde);
		dondu ||= m.includes("topla fonksiyonu 245 döndürüyor.");
		if (m.includes("ikinci kez free ile bırakıldı") && !ciftFree) {
			ciftFree = true;
			await t.cek(join(ekran, "izle-c-cift-free.png"));
		}
		if (i === 8) await t.cek(join(ekran, "izle-c-fonksiyon.png"));
	}
	assert.ok(dondu, "dönüş değeri yazılmadı");
	assert.ok(ciftFree, "çift free söylenmedi");
	assert.match(await t.d(govde), /Bu ana kadarki çıktı\s+245/);
	console.log("GEÇTİ  C: dönüş değeri, çift free ve gerçek çıktı");
	await kaynakYaz("int main(void) {\n    goto son;\nson:\n    return 0;\n}\n");
	await t.tikla(t.metin("Adım adım izle"));
	await t.bekle(`document.body.innerText.includes("goto ve etiketli atlamalar")`);
	assert.ok(await t.d(`document.body.innerText.includes("satır 2: goto")`));
	console.log("GEÇTİ  C: izlenemeyen yazımın satırı ve nedeni söylenir");

	await t.git({ screen: "cpplab", editor: "codemirror" });
	await t.bekle(t.q("#cpp-sekme-konsol"));
	await t.tikla(t.metin("Yeni dosya"));
	await t.deger("#cpp-ad", "izle");
	await t.tikla(t.metin("Oluştur"));
	await t.bekle(`document.body.innerText.includes("izle.cpp") && document.querySelector(".cm-content")?.getAttribute("contenteditable") === "true"`);
	await program(cpp);
	await kaynakYaz(CPP);
	await t.tikla(`document.querySelector("#cpp-sekme-adim")`);
	await t.tikla(t.metin("Adım adım izle"));
	await t.bekle(yer);
	const cppSon = await t.d(`Number(document.querySelector('.pb-izle-kumanda input[type=range]').max)`);
	let alan = false;
	for (let i = 0; i <= cppSon; i++) {
		await git(i);
		const m = await t.d(govde);
		if (!alan && /yatir\(\)[\s\S]*bakiye[\s\S]*50/.test(m)) alan = true;
	}
	assert.ok(alan, "sınıfın özel alanı görünmedi");
	assert.match(await t.d(govde), /Ada[\s\S]*heap, 4 bayt/);
	await t.cek(join(ekran, "izle-cpp.png"));
	await t.boyut(1920, 1080);
	await t.cek(join(ekran, "izle-cpp-1920.png"));
	console.log("GEÇTİ  C++: sınıf alanları, akıllı işaretçi ve heap");
	assert.deepEqual(t.hatalar, []);
} finally {
	await t.kapat();
}
