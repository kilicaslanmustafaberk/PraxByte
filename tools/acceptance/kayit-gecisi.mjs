// 0.8.10C: yeni sürümün tablolarını tanımayan eski sürümle gidiş-dönüş (yeni → eski → yeni) ve
// otomatik kayıt sırasında zorla kapatma. İki gerçek EXE, geçici klasördeki yapay profille açılır.
// Kullanım: node tools/acceptance/kayit-gecisi.mjs <yeni.exe> <eski.exe>
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const [yeni, eski] = process.argv.slice(2, 4).map((p) => resolve(p));
const work = mkdtempSync(join(tmpdir(), "pb-gecis-"));
const env = {
	...process.env, TEMP: work, TMP: work,
	PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"),
};
const DERS = "cpp.c03-aritmetik";
const JOIN = "tsql.t06-inner-join";
let a;
let s;
const inv = async (k, args = {}) => {
	const r = await a.inv(k, args);
	if (r.hata !== undefined) throw Error(`${k}: ${JSON.stringify(r.hata)}`);
	return r.ok;
};
const ac = async (exe, id) => {
	a = await cdpBaslat(exe, { env, udf: join(work, "web") });
	if (id) s = (await inv("profile_open", { id })).session;
};
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
const not = async (lesson, body) => {
	const n = await inv("note_create", { session: s, lesson });
	await inv("note_save", { session: s, id: n.id, revision: 0, title: "Not", body });
	return n.id;
};
const deneme = (seed, ok, ek = {}) => inv("exercise_attempt", {
	session: s,
	attempt: { lessonId: DERS, exerciseId: "kolay-a", seed, generator: 2, digest: "0a1b2c3d", ok, helped: false, reason: ok ? null : "Açıklama ğüş", ...ek },
	practice: null,
});
const soru = (seed) => ({ ders: DERS, soru: "kolay-a", surum: 2, seed, ozet: "0a1b2c3d" });
const pratik = {
	secim: { dil: "cpp", moduller: ["C03"], zorluk: "", turler: [], adet: 5, kaynak: "tum" },
	sorular: [soru(1), soru(2), soru(3)], yanitlar: [{ ilk: "yanlis", duzeldi: false }, null, null], bitti: false,
};
const taslak = (id, code) => ({ id, code, context: { language: "cpp", step: 0, view: { anchor: { line: 1, column: 1 }, head: { line: 1, column: 1 }, scrollTop: 0 } } });
const PROJE = "tsql.proje.satis-ve-stok";

try {
	await ac(yeni);
	const p1 = (await inv("profile_create", { name: "Yapay Çığır", avatar: 1 })).id;
	const p2 = (await inv("profile_create", { name: "Yapay İki", avatar: 2 })).id;
	s = (await inv("profile_open", { id: p1 })).session;
	const n1 = await not(DERS, "İlk ders notu ğüşiöç");
	const n2 = await not(JOIN, "Birleştirme notu");
	const n3 = await not("cpp.c05-for-dongusu", "Eski sürümde silinecek");
	const n4 = await not(null, "Derse bağlı olmayan not");
	for (const x of [1, 2, 3]) await deneme(x, false);
	await inv("practice_save", { session: s, practice: pratik });
	await inv("lesson_mark", { session: s, lessonId: DERS, completed: true, review: false });
	await inv("lesson_mark", { session: s, lessonId: JOIN, completed: false, review: true });
	for (const l of [DERS, JOIN]) await inv("lesson_bookmark", { session: s, lessonId: l, on: true });
	await inv("lesson_visit", { session: s, lessonId: DERS, section: "Dört işlem", seen: true });
	let rev = (await inv("workspace_load", { session: s })).revision;
	rev = await inv("draft_save", { session: s, revision: rev, draft: taslak("cpp-ödev", "int main() {} // ığ") });
	await inv("project_save", { session: s, projectId: PROJE, contentVersion: 1, revision: 0, code: "SELECT N'ığ';" });
	await cdpCikis(a);

	// Eski sürüm: ortak kayıtları okur, değiştirir; bağlı notlardan birini kalıcı siler.
	await ac(eski, p1);
	const eskiNotlar = (await inv("note_list", { session: s, trash: false, query: null })).notes;
	assert.equal(eskiNotlar.length, 4, "eski sürüm notları sıradan not olarak görür");
	await inv("note_save", { session: s, id: n1, revision: 1, title: "Not", body: "Eski sürümde düzenlendi" });
	await inv("note_action", { session: s, id: n3, action: "trash" });
	await inv("note_action", { session: s, id: n3, action: "purge" });
	const { practice: _, ...x } = { session: s, attempt: { lessonId: DERS, exerciseId: "kolay-a", seed: 1, generator: 2, digest: "0a1b2c3d", ok: true, helped: false, reason: null } };
	// Soru geçmişi 0.8.7A ile geldi; daha eski sürümde bu komut yoktur ve kayıt olduğu gibi kalmalıdır.
	const cevap = await a.inv("exercise_attempt", x);
	const eskideSoru = cevap.hata === undefined;
	if (!eskideSoru) assert.match(JSON.stringify(cevap.hata), /not allowed by ACL|not found/);
	await inv("lesson_mark", { session: s, lessonId: "asm8086.01-mov", completed: true, review: false });
	assert.ok((await inv("workspace_load", { session: s })).drafts.some((d) => d.id === "cpp-ödev"));
	assert.equal((await inv("project_open", { session: s, projectId: PROJE })).code, "SELECT N'ığ';");
	await cdpCikis(a);
	gecti("eski sürüm ortak kayıtları okudu ve değiştirdi");

	await ac(yeni, p1);
	const { notes } = await inv("note_list", { session: s, trash: false, query: null });
	const bag = Object.fromEntries(notes.map((n) => [n.id, n.lessonId]));
	assert.deepEqual(bag, { [n1]: DERS, [n2]: JOIN, [n4]: null }, "bağlar durur, silinen notun bağı kalmaz");
	assert.equal((await inv("note_open", { session: s, id: n1 })).body, "Eski sürümde düzenlendi");
	gecti("ders notu bağları korundu; eski sürümdeki düzenleme ve silme doğru yansıdı");
	const k = await inv("practice_load", { session: s });
	assert.deepEqual(k.oturum, pratik);
	gecti("yarım pratik eski sürümden geçince değişmedi");
	const d = await inv("learning_state", { session: s });
	const h = Object.fromEntries(d.history.map((y) => [y.seed, [y.attempts, y.wrongCount, y.lastOk]]));
	assert.deepEqual(h, { 1: eskideSoru ? [2, 1, true] : [1, 1, false], 2: [1, 1, false], 3: [1, 1, false] });
	assert.equal(d.progress.length, 3);
	assert.equal(d.activity.filter((y) => y.bookmark).length, 2);
	assert.equal(d.activity.find((y) => y.lessonId === DERS).section, "Dört işlem");
	assert.ok((await inv("workspace_load", { session: s })).drafts.some((y) => y.code === "int main() {} // ığ"));
	assert.equal((await inv("project_open", { session: s, projectId: PROJE })).code, "SELECT N'ığ';");
	gecti("yanlışlar, işaretler, yer imleri, C++ dosyası ve SQL projesi doğru");

	const bas = s;
	s = (await inv("profile_open", { id: p2 })).session;
	assert.equal((await inv("note_list", { session: s, trash: false, query: null })).notes.length, 0);
	assert.equal(await inv("practice_load", { session: s }), null);
	assert.ok((await a.inv("practice_load", { session: bas })).hata !== undefined, "eski oturum anahtarı reddedilir");
	gecti("ikinci profil birincinin not ve pratiğini görmüyor");

	// Kayıt sürerken zorla kapatma: onaylanan son kayıt durur, yarım kayıt oluşmaz.
	for (let tur = 0; tur < 5; tur++) {
		s = (await inv("profile_open", { id: p1 })).session;
		let r = (await inv("note_open", { session: s, id: n2 })).revision;
		const govde = (i) => `${tur}-${i} `.repeat(2000);
		let onay = -1;
		const yaz = (async () => { for (let i = 0; ; i++) { r = (await inv("note_save", { session: s, id: n2, revision: r, title: "Not", body: govde(i) })).revision; onay = i; } })().catch(() => {});
		await sleep(250 + tur * 37);
		a.proc.kill("SIGKILL");
		await Promise.race([yaz, sleep(1500)]);
		assert.ok(onay >= 0, "en az bir kayıt onaylanmalı");
		await ac(yeni, p1);
		const { body } = await inv("note_open", { session: s, id: n2 });
		assert.ok([govde(onay), govde(onay + 1)].includes(body), "son onaylanan ya da bir sonraki tam kayıt");
	}
	gecti("kayıt sürerken 5 kez zorla kapatıldı; onaylanan kayıt kaybolmadı, metin bozulmadı");
	await cdpCikis(a);
} catch (e) {
	console.log(`KALDI  ${e.message}`);
	process.exitCode = 1;
	a?.proc.kill();
} finally {
	await sleep(500);
	rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
process.exit();
