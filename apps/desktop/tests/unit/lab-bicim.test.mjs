import assert from "node:assert/strict";
import { test } from "node:test";
import {
  adresCoz,
  BAYRAKLAR,
  bayrakDegisimi,
  dugmeler,
  durumMetni,
  komutAyir,
  sayi,
  sonIslem,
} from "../../src/lab/bicim.ts";

const y = (o = {}) => ({
  ax: 0,
  bx: 0,
  cx: 0,
  dx: 0,
  sp: 0xfffe,
  bp: 0,
  si: 0,
  di: 0,
  cs: 0x1000,
  ds: 0x1000,
  es: 0x1000,
  ss: 0x1000,
  ip: 0x100,
  flags: 2,
  ...o,
});

test("sayı biçimleri", () => {
  assert.equal(sayi(10, 16, "hex"), "000Ah");
  assert.equal(sayi(10, 16, "dec"), "10");
  assert.equal(sayi(10, 16, "bin"), "0000 0000 0000 1010");
  assert.equal(sayi(0x1ff, 8, "hex"), "FFh");
  assert.equal(sayi(5, 8, "bin"), "0000 0101");
});

test("adres çözümü", () => {
  assert.deepEqual(adresCoz("1234:0100", 0), { segment: 0x1234, ofset: 0x100 });
  assert.deepEqual(adresCoz("100h", 0x1000), { segment: 0x1000, ofset: 0x100 });
  assert.equal(adresCoz("xyz", 0), null);
  assert.equal(adresCoz("12345", 0), null);
});

test("bayrak değişimi: tanımsız kesin değer gibi gösterilmez", () => {
  const of = BAYRAKLAR.find((b) => b.ad === "OF");
  const cf = BAYRAKLAR.find((b) => b.ad === "CF");
  const etki = { belirlenen: ["CF"], tanimsiz: ["OF"], degismeyen: [] };
  assert.equal(bayrakDegisimi(of, 0, 0x800, etki), "tanimsiz");
  assert.equal(bayrakDegisimi(cf, 0, 1, etki), "degisti");
  assert.equal(bayrakDegisimi(cf, 1, 1, etki), "belirlendi");
});

test("düğmeler duruma göre etkin ve nedenli", () => {
  const b = {
    asama: "hazir",
    kullanilamaz: null,
    bekliyor: false,
    eskimis: false,
    geriVar: false,
    imlecKomutta: true,
  };
  let d = dugmeler(b);
  assert.ok(d.calistir.etkin && d.adim.etkin && d.derle.etkin);
  assert.ok(!d.duraklat.etkin && !d.geri.etkin && !d.devam.etkin);
  d = dugmeler({ ...b, eskimis: true });
  assert.ok(!d.calistir.etkin);
  assert.match(d.calistir.neden, /derleyin/);
  assert.ok(d.derle.etkin, "eskimiş kaynakta derleme açık");
  d = dugmeler({ ...b, asama: "bitti", eskimis: true, geriVar: true });
  assert.match(d.geri.neden, /derleyin/, "eskimiş kaynakta neden önce derlemedir");
  d = dugmeler({ ...b, asama: "calisiyor" });
  assert.ok(
    d.duraklat.etkin && d.durdur.etkin && !d.derle.etkin && !d.adim.etkin,
  );
  d = dugmeler({ ...b, asama: "duraklatildi", geriVar: true });
  assert.ok(d.devam.etkin && d.geri.etkin && !d.calistir.etkin);
  d = dugmeler({ ...b, asama: null, kullanilamaz: "NASM bulunamadı." });
  assert.ok(
    Object.values(d).every((x) => !x.etkin && x.neden === "NASM bulunamadı."),
  );
});

test("durum metinleri", () => {
  assert.equal(
    durumMetni(
      "duraklatildi",
      { tur: "kesmeNoktasi", aciklama: "", satir: 4 },
      false,
    ).metin,
    "Kesme noktasında (4. satır)",
  );
  assert.equal(
    durumMetni("bitti", { tur: "islemci", aciklama: "", durum: "durdu" }, false)
      .tur,
    "islemciDurdu",
  );
  assert.equal(durumMetni("bos", null, true).tur, "hata");
});

test("komut ayrıştırma", () => {
  assert.deepEqual(komutAyir("dongu:  add ax, bx ; topla"), {
    komut: "ADD",
    islenenler: ["ax", "bx"],
  });
  assert.equal(komutAyir("; yalnız yorum"), null);
});

test("son işlem: MOV, ADD, taşma ve doğrulanamayan durum", () => {
  let a = sonIslem(
    "mov bx, ax",
    y({ ax: 10 }),
    y({ ax: 10, bx: 10, ip: 0x102 }),
    [],
    2,
  );
  assert.ok(a.dogrulandi);
  assert.match(
    a.satirlar.join("\n"),
    /AX'teki 10 \(000Ah\) değeri BX'e kopyalandı\. AX değişmedi\./,
  );
  a = sonIslem("add ax, bx", y({ ax: 10, bx: 5 }), y({ ax: 15, bx: 5 }), [], 2);
  assert.ok(a.dogrulandi);
  assert.ok(a.satirlar.includes("İşlem: 10 (000Ah) + 5 = 15 (000Fh)"));
  assert.deepEqual(a.degisenler, [{ ad: "AX", eski: 10, yeni: 15 }]);
  a = sonIslem("add cx, 1", y({ cx: 0xffff }), y({ cx: 0 }), [], 3);
  assert.ok(a.satirlar.some((s) => s.includes("sığmadı")));
  // Gerçek sonuç beklenenle uyuşmazsa açıklama uydurulmaz, yalnız ham değişiklik kalır.
  a = sonIslem("add ax, bx", y({ ax: 10, bx: 5 }), y({ ax: 99, bx: 5 }), [], 2);
  assert.equal(a.dogrulandi, false);
  assert.deepEqual(a.satirlar, []);
  assert.equal(a.degisenler.length, 1);
  // Desteklenmeyen komut: ham değişiklik.
  a = sonIslem("mul ax", y({ ax: 3 }), y({ ax: 9 }), [], 2);
  assert.equal(a.dogrulandi, false);
});

test("son işlem: LOOP ve koşullu atlama", () => {
  let a = sonIslem(
    "loop topla",
    y({ cx: 3, ip: 0x106 }),
    y({ cx: 2, ip: 0x104 }),
    [],
    2,
  );
  assert.ok(a.dogrulandi && a.satirlar[1].includes("etikete"));
  a = sonIslem(
    "loop topla",
    y({ cx: 1, ip: 0x106 }),
    y({ cx: 0, ip: 0x108 }),
    [],
    2,
  );
  assert.ok(a.dogrulandi && a.satirlar[1].includes("çıkıldı"));
  a = sonIslem("jl kucuk", y({ ip: 0x108 }), y({ ip: 0x10a }), [], 2);
  assert.match(a.satirlar[0], /atlanmadı/);
});
