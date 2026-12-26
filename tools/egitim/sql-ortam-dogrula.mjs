// SQLite çalışma ortamı görevlerinin denetimi (0.9.5). Çalıştırma: node tools/egitim/sql-ortam-dogrula.mjs
//
// Görevler, uygulamanın gerçek motorunda (src-tauri/src/sqlortam.rs) sınanır: bütün yazımlar JSON dosyasına
// aktarılır, Rust testi `degerlendir` ile çalıştırır. Her görevde: örnek çözüm ve farklı doğru yazımlar kabul
// edilir; sık yapılan yanlışlar ile görünen sonucu elle yazan çözüm reddedilir.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ORNEKLER } from "./sql-ortam-ornekleri.mjs";

const KOK = join(dirname(fileURLToPath(import.meta.url)), "../../apps/desktop");
const al = (p) => import(pathToFileURL(join(KOK, "src", p)).href);
const { ORTAM_VT } = await al("sqlortam/vt/index.ts");
const { CATALOG } = await al("lessons/catalog.ts");
const dersler = new Set(CATALOG.map((d) => d.id));

const gorevler = ORTAM_VT.flatMap((v) => v.gorevler.map((g) => ({ v, g })));
assert.equal(new Set(ORTAM_VT.map((v) => v.id)).size, ORTAM_VT.length);
assert.equal(new Set(gorevler.map((x) => x.g.id)).size, gorevler.length, "görev kimliği yinelenmiş");
assert.deepEqual(Object.keys(ORNEKLER).sort(), gorevler.map((x) => x.g.id).sort(), "her görevin sınama çözümü olmalı");
const belge = gorevler.map(({ v, g }) => {
	const o = ORNEKLER[g.id];
	assert.ok(dersler.has(g.ders), `${g.id}: ders yok: ${g.ders}`);
	assert.ok(o.dogru.length && o.yanlis.length, `${g.id}: doğru ve yanlış örnek gerekli`);
	if (g.hedef) assert.match(g.cevap, g.hedef.desen, `${g.id}: örnek çözüm hedeflenen yapıyı kullanmıyor`);
	return {
		id: g.id, kurulum: v.kurulum, degisiklikler: [...v.degisiklikler, ...(g.degisiklik ? [g.degisiklik] : [])],
		cevap: g.cevap, kontrol: g.kontrol ?? null, sirali: !!g.sirali, dogru: [g.cevap, ...o.dogru], yanlis: o.yanlis,
	};
});
const d = mkdtempSync(join(tmpdir(), "praxbyte-sql-"));
try {
	const dosya = join(d, "gorevler.json");
	writeFileSync(dosya, JSON.stringify(belge));
	const r = spawnSync("cargo", ["test", "--locked", "--offline", "sqlortam::tests::gorevler_dogru_degerlendirilir", "--", "--ignored", "--nocapture"], {
		cwd: join(KOK, "src-tauri"), env: { ...process.env, PRAXBYTE_SQL_GOREVLER: dosya }, encoding: "utf8",
	});
	const satirlar = (r.stdout ?? "").split(/\r?\n/).filter((s) => /^(HATA|SONUC)/.test(s));
	for (const s of satirlar) console.log(s);
	assert.equal(r.status, 0, satirlar.length ? "görev denetimi kaldı" : r.stderr?.slice(-3000));
	assert.ok(satirlar.some((s) => s.startsWith("SONUC")), "Rust testi çalışmadı");
} finally {
	rmSync(d, { recursive: true, force: true });
}
console.log(`${ORTAM_VT.length} veritabanı, ${gorevler.length} görev denetlendi.`);
