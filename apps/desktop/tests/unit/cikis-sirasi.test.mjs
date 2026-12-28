import assert from "node:assert/strict";
import { test } from "node:test";
import { CikisSirasi } from "../../src/app/cikisSirasi.ts";

/** Elle bitirilen kayıt: her çağrı bir söz bekler. */
function kur() {
  const s = new CikisSirasi();
  const g = [];
  const kayit = [];
  const adim = {
    hazirla: () => new Promise((tamam, hata) => kayit.push({ tamam, hata })),
    calistir: async (is) => {
      g.push(is);
      if (is === "patlar") throw Error("x");
    },
    kaydedilemedi: (is, tur) => g.push(`kaldı:${is}:${tur}`),
  };
  const don = () => new Promise((r) => setTimeout(r));
  return {
    s,
    g,
    kayit,
    don,
    iste: (is, tur = "ayrilis") => s.iste(is, tur, adim),
  };
}

test("kayıt sürerken basılan son menü açılır; kayıt bitmeden hiçbiri açılmaz", async () => {
  const { s, g, kayit, don, iste } = kur();
  const p = iste("egitimler");
  void iste("harita");
  void iste("notlar");
  await don();
  assert.deepEqual(g, []);
  assert.ok(s.mesgul);
  kayit[0].tamam();
  await p;
  assert.deepEqual(g, ["notlar"]);
  assert.ok(!s.mesgul);
});

test("kayıt başarısızsa ekranda kalınır; sonraki basış yeniden dener", async () => {
  const { g, kayit, iste } = kur();
  const p = iste("egitimler");
  void iste("harita");
  kayit[0].hata(Error("disk"));
  await p;
  assert.deepEqual(g, ["kaldı:harita:ayrilis"]);
  const q = iste("notlar");
  kayit[1].tamam();
  await q;
  assert.equal(g.at(-1), "notlar");
});

test("çıkış ve profil değişimi menü basışıyla bozulmaz; başarısız olursa kilit açılır", async () => {
  const { s, g, kayit, iste } = kur();
  const p = iste("harita");
  void iste("çıkış", "kesin");
  void iste("notlar");
  kayit[0].tamam();
  await p;
  await iste("harita");
  assert.deepEqual(g, ["çıkış"]);
  assert.ok(s.mesgul);

  const y = kur();
  const q = y.iste("patlar", "kesin");
  y.kayit[0].tamam();
  await assert.rejects(q);
  assert.ok(!y.s.mesgul);
});

test("yerinde iş atlanmaz: silme sürerken menüye basılırsa önce silinir, sonra geçilir", async () => {
  const { g, kayit, don, iste } = kur();
  const p = iste("sil", "yerinde");
  void iste("başka not", "yerinde");
  void iste("harita");
  void iste("ana");
  kayit[0].tamam();
  await don();
  assert.deepEqual(g, ["sil"]);
  kayit[1].tamam();
  await p;
  assert.deepEqual(g, ["sil", "ana"]);
});

test("geç gelen hata, sonradan seçilen ekranı engellemez", async () => {
  const { g, kayit, don, iste } = kur();
  const p = iste("patlar", "yerinde");
  void iste("harita");
  kayit[0].tamam();
  await don();
  kayit[1].tamam();
  await p;
  assert.deepEqual(g, ["patlar", "harita"]);
});
