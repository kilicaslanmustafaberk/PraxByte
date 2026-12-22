import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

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
