import assert from "node:assert/strict";
import { test } from "node:test";
import { dosyayiDerle, KaynakTakibi } from "../../src/cpplab/kaynakTakibi.ts";

const sonuc = (belge, revizyon) => ({
  oturum: 1,
  istek: 1,
  basarili: true,
  durum: "bitti",
  tanilar: [],
  hamTani: "",
  sureMs: 1,
  belge,
  revizyon,
});

/** Yalnız arayüz akışını sınayan sahte çalıştırıcı; gerçek derleme yapmaz. */
function kur(ek = {}) {
  const takip = new KaynakTakibi();
  takip.ac("cpp-ödev");
  const cagri = [];
  return {
    takip,
    cagri,
    a: {
      takip,
      kaydet: async () => {
        cagri.push("kaydet");
        return true;
      },
      surum: () => 7,
      derle: async (b, r) => {
        cagri.push(`derle ${b} ${r}`);
        return sonuc(b, r);
      },
      ...ek,
    },
  };
}

test("kaynak takibi: metin veya belge değişince damga eskir", () => {
  const t = new KaynakTakibi();
  assert.equal(t.guncel(null), false);
  t.ac("cpp-a");
  const d = t.damga();
  assert.equal(t.guncel(d), true);
  t.degisti();
  assert.equal(t.guncel(d), false);
  const e = t.damga();
  t.ac("cpp-b");
  t.ac("cpp-a");
  assert.equal(t.guncel(e), false, "aynı dosya yeniden açılsa da eskidir");
});

test("yeniden adlandırılan dosya yeni adıyla derlenir", async () => {
  const k = kur();
  k.takip.adlandir("cpp-ödev", "cpp-ödev-2");
  k.takip.adlandir("cpp-başka", "cpp-x");
  await dosyayiDerle(k.a);
  assert.deepEqual(k.cagri, ["kaydet", "derle cpp-ödev-2 7"]);
});

test("dosyadan derleme önce kaydeder, sonra kaydedilen sürümü derler", async () => {
  const k = kur();
  const { sonuc: s, damga } = await dosyayiDerle(k.a);
  assert.deepEqual(k.cagri, ["kaydet", "derle cpp-ödev 7"]);
  assert.equal(s.revizyon, 7);
  assert.equal(k.takip.guncel(damga), true);
});

test("kayıt başarısızsa derleme başlamaz", async () => {
  const k = kur({ kaydet: async () => false });
  await assert.rejects(dosyayiDerle(k.a), (e) => e.tur === "kayit");
  assert.deepEqual(k.cagri, []);
});

test("kayıt sırasında yazılan kod derlenmez; eski metin de derlenmez", async () => {
  const k = kur();
  k.a.kaydet = async () => {
    k.takip.degisti();
    return true;
  };
  await assert.rejects(dosyayiDerle(k.a), (e) => e.tur === "eskiSurum");
  assert.deepEqual(k.cagri, []);
});

test("derleme sürerken değişen kodun sonucu güncel sayılmaz", async () => {
  const k = kur();
  k.a.derle = async (b, r) => {
    k.takip.degisti();
    return sonuc(b, r);
  };
  const { damga } = await dosyayiDerle(k.a);
  assert.equal(k.takip.guncel(damga), false);
});

test("başka sürümün yanıtı atılır, dosya açık değilse istek gitmez", async () => {
  const k = kur({ derle: async (b) => sonuc(b, 6) });
  await assert.rejects(dosyayiDerle(k.a), (e) => e.tur === "eskiSonuc");
  k.takip.ac(null);
  await assert.rejects(dosyayiDerle(k.a), (e) => e.tur === "dosyaYok");
});
