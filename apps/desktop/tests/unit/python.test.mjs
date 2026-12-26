/** Python dersleri (0.9.6): adım kaydı eksiksizdir ve hata rehberi iletileri tanır. Programları python-dogrula.mjs çalıştırır. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { kodParcalari } from "../../src/lessons/kodRengi.ts";
import { PY_HATALARI, pyHatasi } from "../../src/lessons/python/hataRehberi.ts";

const IZ = JSON.parse(
  readFileSync(
    new URL("../../src/lessons/python/iz.json", import.meta.url),
    "utf8",
  ),
);

test("her Python örneğinin kaydı vardır; satırlar koda, çıktı derse uyar, artık kayıt kalmaz", async () => {
  const kullanilan = new Set();
  for (const m of CATALOG.filter((x) => x.course.id === "python")) {
    const l = await m.load();
    for (const s of [...l.intro, ...l.details]) {
      if (!s.code) continue;
      const iz = IZ[s.py?.iz];
      assert.ok(iz, `${m.id}: ${s.heading}`);
      kullanilan.add(s.py.iz);
      const duz = (x) => x.replace(/[ \t]+$/gm, "").trimEnd();
      assert.equal(duz(iz.cikti), duz((s.output ?? []).join("\n")), s.py.iz);
      let once = 0;
      for (const a of iz.adimlar) {
        assert.ok(a.s === null || s.code[a.s - 1]?.trim(), s.py.iz);
        assert.ok(a.o >= once && a.o <= iz.cikti.length, s.py.iz);
        once = a.o;
      }
      // Kayıttaki dosya yolu geliştiricinin bilgisayarını göstermez.
      assert.doesNotMatch(iz.hata ?? "", /[A-Z]:\\/, s.py.iz);
    }
  }
  assert.deepEqual(
    Object.keys(IZ).filter((k) => !kullanilan.has(k)),
    [],
  );
});

test("Python hata iletisi son satırından tanınır; bilinmeyen ileti uydurulmaz", () => {
  assert.ok(PY_HATALARI.length >= 15);
  assert.equal(
    pyHatasi(
      "Traceback (most recent call last):\n  File \"a.py\", line 1, in <module>\n    print(x)\nNameError: name 'x' is not defined",
    )?.id,
    "py-tanimsiz",
  );
  assert.equal(pyHatasi("KeyError: 'Can'")?.id, "py-anahtar");
  assert.equal(pyHatasi("OSError: disk dolu"), undefined);
});

test("Python renklendirmesi metni değiştirmez; yorum ve metin içindeki sözcük anahtar sayılmaz", () => {
  const s = 'if ad == "for": # while 3';
  const l = kodParcalari(s, "py");
  assert.equal(l.map((p) => p.t).join(""), s);
  assert.deepEqual(
    l.filter((p) => p.tur).map((p) => [p.t, p.tur]),
    [
      ["if", "anahtar"],
      ['"for"', "metin"],
      ["# while 3", "yorum"],
    ],
  );
});
