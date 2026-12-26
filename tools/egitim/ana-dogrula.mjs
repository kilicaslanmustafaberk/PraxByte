// C19–C23 derslerinin ana örneklerini (0.9.5) WASI derleyicisiyle derler, çalıştırır ve çıktıyı karşılaştırır.
// Kullanım: node tools/egitim/ana-dogrula.mjs
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ANA } from "../../apps/desktop/src/lessons/cpp/anaOrnekler.ts";
import { KOSUCU, wasiDerle } from "./wasi-arac.mjs";

const is = mkdtempSync(join(tmpdir(), "pb-ana-"));
const hatalar = [];
await Promise.all(
  Object.entries(ANA).map(async ([id, s]) => {
    const d = join(is, id);
    mkdirSync(d);
    writeFileSync(join(d, "main.cpp"), `${s.code.join("\n")}\n`);
    try {
      const w = await wasiDerle(d, "main");
      const r = spawnSync(KOSUCU, [w, "--bellek", "64"], {
        encoding: "utf8",
        windowsHide: true,
        timeout: 10_000,
      });
      if (r.status !== 0 || r.stdout !== `${s.output.join("\n")}\n`)
        hatalar.push(`${id}: çıkış ${r.status} ${JSON.stringify(r.stdout)}`);
    } catch (e) {
      hatalar.push(`${id}: ${String(e.message ?? e).slice(0, 600)}`);
    }
  }),
);
rmSync(is, { recursive: true, force: true });
for (const h of hatalar) console.log("KALDI", h);
console.log(`${Object.keys(ANA).length} ana örnek, ${hatalar.length} hata`);
process.exitCode = hatalar.length ? 1 : 0;
