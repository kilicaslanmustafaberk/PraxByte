/** Ders örneğindeki denemenin saklanması (0128). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { dosyalar, sakla } from "../../src/jslab/kayit.ts";
import { denemeKimligi, denemeSakla } from "../../src/kodlab/dersDenemesi.ts";

const depoAc = () => {
  const m = new Map();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
};
const ist = (o) => ({
  profil: "p1",
  aile: "py-kayit",
  kimlik: denemeKimligi("Döngü", "for i in range(3): print(i)"),
  ad: "Döngü",
  girdi: "",
  taban: null,
  ...o,
});

test("Deneme saklanır, sürdürülür ve laboratuvarda değişen kaydın üzerine yazılmaz", () => {
  const depo = depoAc();
  const ilk = denemeSakla(ist({ kod: "bir" }), depo);
  assert.equal(ilk.kod, "bir");
  denemeSakla(ist({ kod: "iki", taban: "bir" }), depo);
  assert.deepEqual(
    dosyalar("p1", depo, "py-kayit").map((x) => x.kod),
    ["iki"],
  );
  // Öğrenci aynı dosyayı laboratuvarda değiştirdi; dersteki eski ekran bunu bilmiyor.
  sakla("p1", { ...ilk, kod: "laboratuvardaki çalışma" }, depo, "py-kayit");
  const yeni = denemeSakla(ist({ kod: "üç", taban: "iki" }), depo);
  assert.notEqual(yeni.id, ilk.id);
  assert.equal(yeni.ad, "Döngü 2");
  assert.deepEqual(
    dosyalar("p1", depo, "py-kayit").map((x) => x.kod),
    ["üç", "laboratuvardaki çalışma"],
  );
  // Başka profil görmez, profilsiz kayıt yapılmaz.
  assert.deepEqual(dosyalar("p2", depo, "py-kayit"), []);
  assert.equal(denemeSakla(ist({ kod: "x", profil: "" }), depo), null);
});

test("Deneme kimliği örneğe bağlıdır ve depo kuralına uyar", () => {
  const a = denemeKimligi("Döngü", "x");
  assert.match(a, /^[\w-]{1,40}$/);
  assert.equal(a, denemeKimligi("Döngü", "x"));
  assert.notEqual(a, denemeKimligi("Döngü", "y"));
  assert.notEqual(a, denemeKimligi("Koşul", "x"));
});
