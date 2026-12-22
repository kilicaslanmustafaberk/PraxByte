import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";

test("T-SQL sorularında sıralama, NULL ve satır seçimi tutarlı", async () => {
	const dersler = CATALOG.filter(m => m.course.id === "tsql");
	assert.ok(dersler.length >= 17);
	for (const ders of dersler) {
		for (const g of (await ders.load()).exercises) {
			for (let i = 0; i < 200; i++) {
				const e = g.make(i);
				const yer = `${ders.id}/${g.id}/${i}`;
				const sql = e.code.join(" ").replace(/'(?:[^']|'')*'/g, "''"); // N'Top' bir ürün adıdır
				// DELETE TOP söz diziminde ORDER BY yazılamaz; parti parti silmede hangi satırların önce gittiği önemsizdir.
				if (/(?<!DELETE )\bTOP\b/i.test(sql) && !/\bORDER\s+BY\b/i.test(sql)) {
					// Hatalı sorguyu teşhis eden soruda doğru yanıt eksik sıralamayı açıklamalı.
					assert.equal(e.kind, "choice", yer);
					assert.match(e.questions[0].answer, /ORDER BY/i, yer);
				}
				if (e.kind === "rows") {
					assert.ok(e.answer.length > 0 && e.answer.length < e.tablo.satirlar.length, yer);
					assert.ok(e.answer.every(x => !e.unknown.includes(x)), yer);
				}
				for (const q of e.questions ?? []) {
					if (q.options?.length) {
						assert.equal(new Set(q.options).size, q.options.length, yer);
						assert.ok(q.options.includes(q.answer), yer);
					}
				}
			}
		}
	}
});

test("SQL Server envanteri çevrilmemiş sorguları ve beklenen sonuçları taşır", () => {
	const klasor = mkdtempSync(join(tmpdir(), "pb-sql-"));
	try {
		const yol = join(klasor, "denetim.json");
		const arac = fileURLToPath(new URL("./sql-dogrula.mjs", import.meta.url));
		execFileSync(process.execPath, [arac, "--seeds", "200", "--envanter", yol]);
		const { tablolar, sorgular } = JSON.parse(readFileSync(yol, "utf8"));
		assert.ok(tablolar.length);
		assert.ok(sorgular.some(x => x.sql.includes("WITH TIES")));
		assert.ok(sorgular.some(x => x.neden === "Türkçe sıra"));
		assert.ok(sorgular.some(x => x.neden === "LIKE aralığı"));
		for (const x of sorgular) {
			assert.doesNotMatch(x.sql, /___|\bLIMIT\b/);
			assert.ok(x.yerler.length && Object.keys(x.beklenti).length);
		}
	} finally {
		rmSync(klasor, { recursive: true, force: true });
	}
});
