// Ders kalite takibi (0136): incelenmemiş ders geçmiş, eski inceleme güncel, yapay zekâ incelemesi insan onayı gibi görünmez.
import assert from "node:assert/strict";
import { test } from "node:test";
import { icerikOzeti, satir } from "./kalite-tablosu.mjs";

const m = { id: "x.a", title: "Ad", summary: "Özet", course: { title: "X" }, module: { code: "A", title: "M" } };
const ders = (metin) => ({ intro: [{ heading: "h", paragraphs: [metin] }], exercises: [{ id: "k", version: 1, make: (s) => ({ kind: "x", s }) }] });
const d = ders("ilk"), ozet = icerikOzeti(m, d);
const durum = (k, icerik = d) => satir(m, icerik, k, []);

test("kaydı olmayan ders incelenmiş görünmez", () => {
	const s = durum(undefined);
	assert.equal(s.durum, "incelenmedi");
	for (const a of ["kaynak", "kod", "soruDenetimi", "gorsel", "insan"]) assert.equal(s[a], "Yapılmadı");
});
test("içerik değişince inceleme eskir ve doğrulamaları gösterilmez", () => {
	const k = { kapsam: "tam", ozet, kaynak: "cppreference" };
	assert.equal(durum(k).durum, "incelendi");
	const s = durum(k, ders("değişti"));
	assert.equal(s.durum, "eskidi");
	assert.equal(s.kaynak, "Yapılmadı");
});
test("özeti olmayan eski kayıt ve bölüm incelemesi tam sayılmaz", () => {
	assert.equal(durum({ kapsam: "tam" }).durum, "eski");
	assert.equal(durum({ ozet }).durum, "kismi");
});
test("insan onayı yalnız kendi alanından ve güncel içerikten gelir", () => {
	const insan = { rol: "C++ eğitmeni", tarih: "2026-12-28", ozet, sonuc: "onaylandi" };
	assert.equal(durum({ kapsam: "tam", ozet, durum: ["insan"] }).durum, "incelendi");
	assert.equal(durum({ kapsam: "tam", ozet, insan }).durum, "insan");
	assert.notEqual(durum({ kapsam: "tam", ozet, insan }, ders("değişti")).durum, "insan");
	assert.notEqual(durum({ kapsam: "tam", ozet, insan: { ...insan, sonuc: "duzeltilecek" } }).durum, "insan");
});
