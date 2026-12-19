// 0.6C.14C/14D: mevcut 8086 derslerindeki Assembly örneklerini (bölüm, demo, alıştırma
// üreteçleri) değiştirmeden okur. ders-kodlari.mts ve egitim.mts ortak kullanır.
import { readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join, dirname } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
export const DERS_DIZINI = join(here, "../../../../apps/desktop/src/lessons/asm8086");
export const TOHUM = 24;

export interface Ornek {
  ders: string;
  kaynak: string;
  kod?: string[];
  /** sim8086 başlangıç değerleri; yoksa varsayılanlar (yazmaçlar 0, SP = FFFEh). */
  init?: Record<string, number | undefined>;
  /** Örnek bilerek hatalı ya da NASM dışı (alıştırmanın badCode alanı). */
  hatali?: boolean;
  hata?: string;
}

export async function* ornekler(): AsyncGenerator<Ornek> {
  for (const f of readdirSync(DERS_DIZINI).filter((f) => /^[ab]\d/.test(f)).sort()) {
    const mod = await import(pathToFileURL(join(DERS_DIZINI, f)).href);
    for (const [id, l] of Object.entries(mod.LESSONS ?? {}) as [string, any][]) {
      for (const s of [...(l.intro ?? []), ...(l.details ?? [])]) {
        if (s.code?.length) yield { ders: id, kaynak: "bölüm", kod: s.code };
      }
      if (l.demo?.code?.length) yield { ders: id, kaynak: "demo", kod: l.demo.code, init: l.demo.init };
      for (const g of l.exercises ?? []) {
        for (let seed = 0; seed < TOHUM; seed++) {
          let e: any;
          try {
            e = g.make(seed);
          } catch (err) {
            yield { ders: id, kaynak: `${g.id}#${seed}`, hata: String(err) };
            continue;
          }
          const k = `${g.id}#${seed}`;
          if (e.kind === "write") {
            const kod = [...e.code];
            e.blanks.forEach((b: number, i: number) => (kod[b] = e.answer[i] ?? ""));
            const testler: any[] = e.tests ?? [];
            // Çözüm her zaman bir kez; başlangıç değeri koddan bağımsız ilk sınamanınki.
            const ilk = testler.findIndex((t) => !t.code?.length);
            yield { ders: id, kaynak: `${k} çözüm`, kod, init: testler[ilk]?.init, hatali: e.badCode };
            for (const [i, t] of testler.entries()) {
              if (i === ilk) continue;
              const ozel = t.code?.length > 0;
              yield {
                ders: id,
                kaynak: ozel ? `${k} test${i}` : `${k} çözüm/test${i}`,
                kod: ozel ? t.code : kod,
                init: t.init,
                hatali: e.badCode,
              };
            }
          } else if (e.code?.length) {
            yield { ders: id, kaynak: k, kod: e.code, init: e.init, hatali: e.badCode };
          }
        }
      }
    }
  }
}
