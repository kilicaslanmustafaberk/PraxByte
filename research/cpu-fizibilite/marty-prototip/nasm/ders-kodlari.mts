// 0.6C.14C: mevcut 8086 derslerindeki Assembly örneklerini (bölüm, demo, alıştırma üreteçleri)
// değiştirmeden okur ve JSON satırları olarak yazar. Yalnız uyumluluk denetimi içindir.
// Kullanım (prototip klasöründe): node nasm/ders-kodlari.mts > ext/ders-kodlari.txt
// Biçim: "### ders | kaynak" başlığı, ardından kod satırları; kayıtlar boş "###" ile biter.
import { readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join, dirname } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "../../../../apps/desktop/src/lessons/asm8086");
const TOHUM = 24;
const out = (o: { ders: string; kaynak: string; kod?: string[]; hata?: string }) => {
  if (o.hata) {
    process.stderr.write(`${o.ders} ${o.kaynak}: ${o.hata}\n`);
    return;
  }
  process.stdout.write(`### ${o.ders} | ${o.kaynak}\n${o.kod!.join("\n")}\n###\n`);
};

for (const f of readdirSync(dir).filter((f) => /^[ab]\d/.test(f)).sort()) {
  const mod = await import(pathToFileURL(join(dir, f)).href);
  for (const [id, l] of Object.entries(mod.LESSONS ?? {}) as [string, any][]) {
    for (const s of [...(l.intro ?? []), ...(l.details ?? [])]) {
      if (s.code?.length) out({ ders: id, kaynak: "bölüm", kod: s.code });
    }
    if (l.demo?.code?.length) out({ ders: id, kaynak: "demo", kod: l.demo.code });
    for (const g of l.exercises ?? []) {
      for (let seed = 0; seed < TOHUM; seed++) {
        let e: any;
        try {
          e = g.make(seed);
        } catch (err) {
          out({ ders: id, kaynak: `${g.id}#${seed}`, hata: String(err) });
          continue;
        }
        const k = `${g.id}#${seed}`;
        if (e.kind === "write") {
          const kod = [...e.code];
          e.blanks.forEach((b: number, i: number) => (kod[b] = e.answer[i] ?? ""));
          out({ ders: id, kaynak: `${k} çözüm`, kod });
          for (const t of e.tests ?? []) if (t.code?.length) out({ ders: id, kaynak: `${k} test`, kod: t.code });
        } else if (e.code?.length) {
          out({ ders: id, kaynak: k, kod: e.code });
        }
      }
    }
  }
}
