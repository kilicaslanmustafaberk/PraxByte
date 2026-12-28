import assert from "node:assert/strict";
import { test } from "node:test";
import {
  birlestir,
  geriYuklendi,
  gonderilebilir,
  kayitAdi,
  onayla,
  yerelAnahtar,
} from "../../src/profile/ogrenciKaydi.ts";

const depo = (ilk = {}) => {
  const m = new Map(Object.entries(ilk));
  return {
    m,
    get length() {
      return m.size;
    },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
};
const P = "p1";
const kayit = (name, body) => ({ name, body });

test("anahtar yalnız kendi profilinin bilinen kayıtlarını eşler", () => {
  assert.equal(kayitAdi("hedef-p1", P), "hedef");
  assert.equal(kayitAdi("soru-kayit-p1/cpp", P), "soru-kayit/cpp");
  assert.equal(kayitAdi("hedef-p12", P), null);
  assert.equal(kayitAdi("welcome-p1", P), null);
  assert.equal(yerelAnahtar("soru-kayit/cpp", P), "soru-kayit-p1/cpp");
  assert.equal(yerelAnahtar("bilinmeyen/x", P), null);
});

test("ilk geçişte eski yerel kayıtların hepsi profile gider, başka profile dokunulmaz", () => {
  const d = depo({
    "hedef-p1": "1",
    "soru-kayit-p1/cpp": "2",
    "hedef-p2": "9",
  });
  const g = birlestir(P, [], d);
  assert.deepEqual(g, [kayit("hedef", "1"), kayit("soru-kayit/cpp", "2")]);
  onayla(P, g, d);
  assert.deepEqual(birlestir(P, g, d), []);
  assert.equal(d.m.get("hedef-p2"), "9");
});

test("profile yazılamayan değişiklik ve silme sonraki açılışta yazılır", () => {
  const d = depo({ "hedef-p1": "1", "hata-sayac-p1/cpp": "5" });
  const eski = birlestir(P, [], d);
  onayla(P, eski, d);
  d.setItem("hedef-p1", "2");
  d.removeItem("hata-sayac-p1/cpp");
  assert.deepEqual(birlestir(P, eski, d), [
    kayit("hedef", "2"),
    kayit("hata-sayac/cpp", null),
  ]);
});

test("yerel kayıt silinmişse ya da değişmemişse profildeki geçerlidir", () => {
  const bos = depo();
  assert.deepEqual(birlestir(P, [kayit("hedef", "7")], bos), []);
  assert.equal(bos.m.get("hedef-p1"), "7");
  // Profil dosyası değişti, yerel değişmedi.
  assert.deepEqual(birlestir(P, [kayit("hedef", "8")], bos), []);
  assert.equal(bos.m.get("hedef-p1"), "8");
});

test("geri yüklenen yedek yerel kayıtların yerine geçer", () => {
  const d = depo({ "hedef-p1": "yeni", "sql-kayit-p1/x": "sonradan" });
  geriYuklendi(P, d);
  assert.deepEqual(birlestir(P, [kayit("hedef", "eski")], d), []);
  assert.equal(d.m.get("hedef-p1"), "eski");
  assert.equal(d.m.has("sql-kayit-p1/x"), false);
});

test("JSON olmayan kayıt öteki kayıtların profile yazılmasını durdurmaz", () => {
  const l = [
    { name: "sql-kayit/vt", body: "CREATE TABLE A (Id INTEGER);" },
    { name: "hedef", body: '{"a":1}' },
    { name: "devre-kayit/x", body: null },
  ];
  assert.deepEqual(
    gonderilebilir(l).map((k) => k.name),
    ["hedef", "devre-kayit/x"],
  );
});
