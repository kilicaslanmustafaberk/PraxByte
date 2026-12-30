// Ders metnini okunacak düz yazı olarak verir (0137): anlatım, örnek, izleme, hata ve her soru kurgusundan bir örnek.
//   node tools/egitim/ders-metni.mjs cpp.c03-tur-donusumleri [ders…]
//   node tools/egitim/ders-metni.mjs --boyut cpp     bir eğitimdeki derslerin metin uzunluğu
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";

// Her programda yinelenen kalıp satırlar okumayı uzatmasın diye tek satıra sıkıştırılır.
const KALIP = /^(#include <iostream>|int main\(\) \{|\s*return 0;|)$/;
const satirlar = (l) => `    ${(l ?? []).filter((s) => !KALIP.test(s)).map((s) => s.replace(/^( {4})+/, (b) => ">".repeat(b.length / 4))).join(" ¦ ")}`;
function bolum(s) {
	const c = [`## ${s.heading}`, ...(s.paragraphs ?? [])];
	if (s.code) c.push(satirlar(s.code));
	if (s.input) c.push(`  girdi: ${s.input.join(" ⏎ ")}`);
	if (s.compileError) c.push(`  DERLENMEZ: ${s.compileError}`);
	if (s.output) c.push(`  çıktı: ${s.output.join(" ⏎ ")}`);
	if (s.table) c.push([s.table.head, ...s.table.rows].map((r) => `  | ${r.join(" | ")}`).join("\n"));
	if (s.izleme) c.push(`  izleme: ${adimlar(s.izleme.steps)}`);
	return c.join("\n");
}
const adimlar = (l) => l.map((a) => `${a.line === null ? "-" : a.line + 1}: ${a.note}`).join(" / ");
function soru(e) {
	const c = [`? ${e.id.split(".").pop()}/${e.family} [${e.level}, ${e.kind}] ${e.title}: ${e.prompt}`];
	if (e.code?.length) c.push(satirlar(e.code));
	if (e.input) c.push(`  girdi: ${e.input.join(" ⏎ ")}`);
	if (e.compileError) c.push("  (derlenmemeli)");
	if (e.kind === "choice") for (const q of e.questions) c.push(`  ${q.label} → ${q.options.map((o) => (o === q.answer ? `[*${o}]` : `[${o}${q.why?.[o] ? ` ~ ${q.why[o]}` : ""}]`)).join(" ")}`);
	if (e.kind === "predict") c.push(`  yanıt: ${e.fields.map((f) => `${f.label}=${f.answer}`).join("; ")}`);
	if (e.kind === "output") c.push(`  yanıt: ${e.expected.join(" ⏎ ")}`);
	if (e.kind === "fill") c.push(`  kabul: ${JSON.stringify(e.accept)}`);
	if (e.traps) c.push(`  tuzak: ${e.traps.map((t) => t.message).join(" / ")}`);
	c.push(`  ipucu: ${e.hints.join(" / ")}`, `  çözüm: ${e.solution.join(" / ")}`);
	return c.join("\n");
}
export async function metin(m) {
	const d = await m.load();
	const c = [`# ${m.id} | ${m.title} | ${m.summary}`, `Neden: ${d.why}`, `Kullanım: ${d.use}`];
	c.push(...d.intro.map(bolum), ...d.details.map(bolum));
	if (d.trace) c.push(`## İzleme${d.trace.assumption ? ` (${d.trace.assumption})` : ""}\n${satirlar(d.trace.code)}\n  ${adimlar(d.trace.steps)}`);
	c.push(`Terimler: ${d.terms.map((t) => `${t.tr} (${t.en}): ${t.meaning}`).join(" | ")}`);
	c.push(`Hatalar: ${d.mistakes.map((h) => `${h.mistake} → ${h.why} → ${h.fix}`).join(" | ")}`);
	c.push(`Gerçek: ${d.realWorld.join(" | ")}`, `Kaynak: ${d.sources.map((s) => s.url).join(" ")}`);
	for (const g of d.exercises) {
		const gorulen = new Set();
		for (let i = 0; i < 60 && gorulen.size < g.families.length; i++) {
			const e = g.make(i);
			if (gorulen.has(e.family)) continue;
			gorulen.add(e.family);
			c.push(soru(e));
		}
	}
	return c.join("\n");
}
const [ilk, ...diger] = process.argv.slice(2);
if (ilk === "--boyut") {
	let t = 0;
	for (const m of CATALOG.filter((x) => x.course.id === diger[0])) { const n = (await metin(m)).length; t += n; console.log(m.id, n); }
	console.log("toplam", t);
} else for (const id of [ilk, ...diger]) {
	const m = CATALOG.find((x) => x.id === id);
	if (!m) throw Error(`Ders yok: ${id}`);
	console.log(await metin(m));
}
