import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { calismaDurumu, ortamBilgisi } from "../../src/cpplab/bicim.ts";
import {
  TUZAK_NEDENLERI,
  tuzakAciklamasi,
  tuzakBasligi,
} from "../../src/cpplab/tuzak.ts";
import type { CalismaSonucu } from "../../src/cpplab/types.ts";

const calisma = (ek: Partial<CalismaSonucu>): CalismaSonucu => ({
  oturum: 1,
  istek: 1,
  durum: "bitti",
  cikis: 0,
  stdout: "",
  stderr: "",
  sureMs: 1,
  tepeBellek: 1,
  tuzak: null,
  ...ek,
});

test("koşucunun bildirdiği her nedenin Türkçe açıklaması var", () => {
  const kosucu = readFileSync(
    new URL("../../../../crates/wasi-kosucu/src/main.rs", import.meta.url),
    "utf8",
  );
  for (const n of TUZAK_NEDENLERI)
    assert.ok(kosucu.includes(`"${n}"`), `koşucuda yok: ${n}`);
  const bilinen = new Set([...TUZAK_NEDENLERI, "diger"]);
  const bildirilen = [...kosucu.matchAll(/=> "([a-z][a-zA-Z]+)"/g)].map(
    (m) => m[1] ?? "",
  );
  assert.ok(bildirilen.length >= 5);
  for (const n of bildirilen) assert.ok(bilinen.has(n), `açıklaması yok: ${n}`);
});

test("durma nedeni çıkış kodunun yerine geçer ve satırını söyler", () => {
  const t = { neden: "sifiraBolme", satir: 5 };
  assert.equal(tuzakBasligi(t), "Sıfıra bölme (5. satır)");
  assert.deepEqual(calismaDurumu(calisma({ cikis: 201, tuzak: t })), {
    asama: "hata",
    metin: "Program durduruldu: Sıfıra bölme (5. satır).",
  });
  assert.equal(
    calismaDurumu(calisma({ tuzak: { neden: "bellekSiniri", satir: null } }))
      .metin,
    "Program durduruldu: Bellek sınırı aşıldı.",
  );
  // 201 döndüren sıradan program tuzak sayılmaz.
  assert.match(calismaDurumu(calisma({ cikis: 201 })).metin, /hata koduyla/);
  // Tanınmayan neden kesin bilgi gibi sunulmaz.
  assert.equal(
    tuzakAciklamasi({ neden: "yeni", satir: null }).ad,
    "Program durduruldu",
  );
});

test("kütüphane denetiminin iletisi daha açık bir ada çevrilir", () => {
  const t = { neden: "durduruldu", satir: 8 };
  const ileti = (m: string) =>
    `vector.h:414: libc++ Hardening assertion x failed: ${m}\n`;
  assert.match(
    tuzakBasligi(t, ileti("vector[] index out of bounds")),
    /^Dizi sınırının dışına çıkıldı/,
  );
  assert.match(
    tuzakBasligi(t, ileti("vector::back() called on an empty vector")),
    /^Standart kütüphane/,
  );
  assert.match(tuzakBasligi(t, "out of bounds"), /^abort/);
});

test("çalışma ortamı belge türüne göre adlandırılır", () => {
  assert.match(ortamBilgisi(false).ad, /Yerel derleyici/);
  assert.match(ortamBilgisi(true).ad, /WebAssembly/);
});
