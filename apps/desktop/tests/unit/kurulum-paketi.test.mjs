/** Kurulum paketi ayarı (0131): yalnız durağan denetim. Paket üretilmez ve kurulmaz. */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  belgeler,
  denetle,
  yalnizTanim,
  yolGizle,
  yolVar,
} from "../../../../tools/surum/paket.mjs";

const { paket, ana, sema } = belgeler();
const degis = (f) => {
  const k = structuredClone(paket);
  f(k);
  return denetle(k, ana, sema).join(" | ");
};

test("kurulum ayarı kurallara uyar", () =>
  assert.deepEqual(denetle(paket, ana, sema), []));

test("riskli ayar değişiklikleri yakalanır", () => {
  const n = (k) => k.bundle.windows.nsis;
  for (const [f, desen] of [
    [(k) => (n(k).installMode = "perMachine"), /yönetici/],
    [(k) => (n(k).languages = ["English"]), /Türkçe/],
    [(k) => (k.bundle.windows.allowDowngrades = true), /eski sürüm/],
    [
      (k) => delete k.bundle.resources["kurulum/DAHILI-DENEME.txt"],
      /DAHILI-DENEME/,
    ],
    [
      (k) => {
        for (const [a, h] of Object.entries(k.bundle.resources))
          if (h === "nasm/nasm.exe") delete k.bundle.resources[a];
      },
      /nasm\.exe/,
    ],
    [(k) => (k.bundle.resources["C:/Users/x/a.txt"] = "a.txt"), /sabit/],
    [(k) => (k.app = { security: { csp: null } }), /izinlerini/],
    [(k) => (n(k).installerHooks = "a.nsh"), /betiği/],
    [(k) => (n(k).instalMode = "x"), /şemasında yok/],
    [(k) => (k.bundle.licenseFile = "LICENSE"), /lisansı seçilmeden/],
  ])
    assert.match(degis(f), desen);
});

test("kurulum dil dosyaları yalnız metin tanımlar", () => {
  assert.ok(yalnizTanim('; not\nLangString a ${LANG_TURKISH} "Kur"\n'));
  for (const s of [
    'ExecWait "x.exe"',
    "!macro NSIS_HOOK_PREINSTALL",
    'LangString a ${LANG_TURKISH} "x" ; "y',
  ])
    assert.ok(!yalnizTanim(s), s);
});

test("kişisel klasör yolu derlemeden çıkarılır ve kalırsa yakalanır", () => {
  assert.deepEqual(yolGizle("C:\\Ev", "C:\\Ev\\Depo").split("\x1f"), [
    "--remap-path-prefix=C:\\Ev=~",
    "--remap-path-prefix=C:\\Ev\\Depo=praxbyte",
  ]);
  for (const b of [
    Buffer.from("xx C:\\Ev\\a.rs"),
    Buffer.from("C:/Ev/a.c"),
    Buffer.from("C:\\Ev\\a", "utf16le"),
  ])
    assert.ok(yolVar(b, "C:\\Ev"));
  assert.ok(!yolVar(Buffer.from("praxbyte\\src\\main.rs"), "C:\\Ev"));
});
