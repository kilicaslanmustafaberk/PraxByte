// Ayrıntılı ders incelemesinin durumu (0128). Kayıt egitim/ders-incelemesi.json içindedir ve ders kimliğiyle tutulur.
// Kullanım: node tools/egitim/inceleme.mjs [eğitim]   → özet ve sıradaki incelenmemiş dersler
import { readFileSync } from "node:fs";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";

const { durumlar, dersler } = JSON.parse(readFileSync(new URL("../../egitim/ders-incelemesi.json", import.meta.url), "utf8"));
const secilen = process.argv[2];
const liste = CATALOG.filter((l) => !secilen || l.course.id === secilen);
const yanlis = Object.keys(dersler).filter((id) => !CATALOG.some((l) => l.id === id));
if (yanlis.length) throw Error(`katalogda olmayan ders: ${yanlis.join(", ")}`);
for (const [d, ad] of Object.entries(durumlar)) console.log(`${String(liste.filter((l) => (dersler[l.id]?.durum ?? ["otomatik"]).includes(d)).length).padStart(4)}  ${ad}`);
for (const e of new Set(liste.map((l) => l.course.id))) {
	const kalan = liste.filter((l) => l.course.id === e && !dersler[l.id]);
	console.log(`${e}: ${kalan.length} ders ayrıntılı okunmadı; sıradakiler: ${kalan.slice(0, 5).map((l) => l.id).join(", ")}`);
}
