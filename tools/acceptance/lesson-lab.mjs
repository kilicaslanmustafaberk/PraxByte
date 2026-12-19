import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";
import { labSource } from "../../apps/desktop/src/lessons/labSource.ts";
import { demoSteps } from "../../apps/desktop/src/lessons/types.ts";
import { read } from "../../apps/desktop/src/lessons/sim8086.ts";
const work = mkdtempSync(join(tmpdir(), "pb-lesson-"));
const a = await cdpBaslat(resolve(process.argv[2]), {
	env: {
		...process.env,
		PRAXBYTE_AYAR_KLASORU: join(work, "ayar"),
		PRAXBYTE_VERI_KLASORU: join(work, "veri"),
		TEMP: work,
		TMP: work,
	},
	udf: join(work, "web"),
});
try {
	const p = (await a.inv("profile_create", { name: "Ders", avatar: 1 })).ok;
	const { session } = (await a.inv("profile_open", { id: p.id })).ok;
	const { oturum } = (await a.inv("lab_open", { session })).ok;
	const k = async (komut) => {
		const v = await a.inv("lab_command", { session, oturum, komut });
		if (!v.ok) throw Error(JSON.stringify(v.hata));
		return v.ok;
	};
	let surum = 0,
		errors = 0;
	for (const m of CATALOG) {
		const l = await m.load(),
			kaynak = labSource(l);
		if (!kaynak) continue;
		try {
			await k({ tur: "assemble", kaynak, surum: ++surum });
			await k({ tur: "run" });
			let y;
			for (let i = 0; i < 60; i++) {
				await sleep(45);
				y = await k({ tur: "registers" });
				if (y.asama !== "calisiyor") break;
			}
			assert.equal(y.neden?.durum, "durdu", JSON.stringify(y.neden));
			const model = demoSteps(l.demo).final;
			for (const reg of l.demo.show.filter((r) =>
				/^[ABCD]X$|^[ABCD][LH]$/.test(r),
			)) {
				const x = y.veri.yazmaclar[reg[0].toLowerCase() + "x"];
				const actual = reg[1] === "X" ? x : reg[1] === "L" ? x & 255 : x >> 8;
				// sim8086 veriyi 0200h adresine koyar. NASM veriyi komutların ve HLT baytının sonuna yerleştirir.
				const lengths = {
					"asm8086.a11-adresleme-modlari": [3, 3, 2, 2, 3, 1],
					"asm8086.a11-lea": [4, 3, 3, 3, 1],
					"asm8086.a11-xlat": [4, 2, 1, 1],
				};
				const sizes = lengths[l.id];
				const expected =
					reg === "BX" && sizes
						? 0x100 + sizes.reduce((a, b) => a + b)
						: read(model, reg);
				assert.equal(actual, expected, reg + " " + actual + " / " + expected);
			}
			console.log("OK", l.id);
		} catch (e) {
			console.log("FAIL", l.id, e.message);
			errors++;
		}
	}
	console.log({ surum, errors });
	assert.equal(errors, 0);
	assert.equal(surum, 40);
} finally {
	await cdpCikis(a);
}
