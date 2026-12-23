import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { ogrenciYolu } from "./wasi-yolu.mjs";

test("Dolu sürücüye dokunulmaz, başarısız testten sonra kendi eşlemesi kalkar", async () => {
	const kok = mkdtempSync(join(tmpdir(), "pb-wasi-yol-"));
	const paket = join(kok, "research/cpp-lab/arac/cpp-wasi-35");
	const env = { PRAXBYTE_WASI_PAKET: paket };
	const silinen = [];
	try {
		mkdirSync(paket, { recursive: true });
		writeFileSync(join(paket, "praxbyte-paket.txt"), "");
		const subst = (harf, yol) => {
			if (!harf) return "V:\\: => " + dirname(paket) + "\r\n";
			if (yol === "/D") silinen.push(harf);
			if (harf === "W:") throw Error("dolu");
		};
		await assert.rejects(ogrenciYolu(kok, env, async (e) => {
			assert.match(e.PRAXBYTE_WASI_PAKET, /^V:/);
			throw Error("sınama");
		}, subst), /sınama/);
		assert.deepEqual(silinen, ["V:"]);
		assert.equal(env.PRAXBYTE_WASI_PAKET, paket);
	} finally {
		rmSync(kok, { recursive: true, force: true });
	}
});
