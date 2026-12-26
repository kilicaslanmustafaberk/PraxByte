// 0.9.4 Assembly konuları. Kod 8086 cevap denetleyicisinde yürütülür; yazmaç, bellek, bayrak ve port
// sonuçları anlatımın söylediğiyle karşılaştırılır. Makine kodu tablosu ayrıca NASM ile sınanır
// (tools/egitim/nasm-dogrula.mjs).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ARAC,
  ASM_EK3,
  MOVB,
  SONRA,
} from "../../src/lessons/etkilesim/asm-ek3.ts";
import { check, read, run } from "../../src/lessons/sim8086.ts";
import { durumlar } from "./etkilesim-durum.mjs";

const TAHMIN = {
  islemci: ["b:514", 10],
  yurutme: ["BX", 10],
  maske: ["AL", 16],
  bpsp: ["DX", 16],
  segsec: ["AL", 16],
  boyaktar: ["AX", 16],
  zincir: ["AL", 16],
  obeb: ["AX", 10],
  bellekmov: ["b:514", 16],
  ozyasm: ["AX", 10],
  harfsay: ["CX", 10],
  hizmet: ["BX", 10],
  duzelt: ["AX", 16],
  lahf: ["CF", 10],
  semafor: ["b:512", 10],
  kasa: ["o:61h", 0],
};
// Bu konular geçersiz ya da çalıştırılmayan satırlar gösterir; aşağıda ayrı sınanır.
const AYRI = ["satirparca", "gecersizmov"];

test("0.9.4 Assembly konuları 8086 denetleyicisiyle aynı sonucu ve tahmini verir", () => {
  for (const [id, k] of Object.entries(ASM_EK3)) {
    if (AYRI.includes(id)) continue;
    for (const p of durumlar(k)) {
      const ad = `${id} ${JSON.stringify(p)}`;
      const { kod, adimlar } = k.hesapla(p);
      const { kayit, ilk } = adimlar.at(-1).durum;
      // Denetleyici LOCK önekini çalıştırmaz; tek işlemcide sonucu değiştirmez.
      const r = run(
        kod.map((s) => s.replace(/^lock /, "")),
        ilk,
        { stepLimit: 300000, trace: false },
      );
      if (id === "iskelet" && ARAC[p.h].nerede === "cevirici") {
        assert.ok(r.error, ad);
        continue;
      }
      assert.equal(r.error ?? null, null, `${ad} ${r.error?.message}`);
      for (const [x, v] of Object.entries(kayit ?? {}))
        assert.equal(read(r.state, x), v, `${ad} ${x}`);
      const cevap = k.tahmin(p).cevap;
      const t = TAHMIN[id];
      if (t)
        assert.equal(
          t[1] ? Number.parseInt(cevap, t[1]) : Number.parseInt(cevap, 16),
          read(r.state, t[0]),
          `${ad} tahmin`,
        );
      if (id === "uzak")
        assert.equal(
          Number.parseInt(cevap, 16),
          read(r.state, p.k === "lds" ? "DS" : "ES"),
        );
      if (id === "into")
        assert.equal(cevap, read(r.state, "BL") ? "evet" : "hayır", ad);
      if (id === "veriyer")
        assert.equal(Number.parseInt(cevap, 16), r.labels.son, ad);
      if (id === "birim") {
        const n = Number(cevap);
        assert.ok(p.v < 2 ** n && (n === 1 || p.v >= 2 ** (n - 1)), ad);
      }
    }
  }
});

test("geçerli ve geçersiz satırlar denetleyicinin kararıyla uyuşur", () => {
  for (const m of Object.values(MOVB)) {
    // Denetleyici yazmaçtan atlamayı desteklemez; bu satır NASM ile sınanır (nasm-dogrula.mjs).
    if (m.d === "jmp ax") {
      assert.ok(check([m.s]));
      continue;
    }
    assert.equal(check([m.s]) === null, m.g, m.s);
    if (m.d) assert.equal(check(m.d.split("  sonra  ")), null, m.d);
  }
  for (const p of durumlar(ASM_EK3.satirparca))
    assert.equal(
      check(["bekle2:", ...ASM_EK3.satirparca.hesapla(p).kod]),
      null,
    );
  for (const s of Object.values(SONRA))
    assert.equal(check([s.y])?.kind, "not8086", s.y);
});
