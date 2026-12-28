/** Devre kaydının eski ve yeni sürümler arasında korunması (0128). */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  devreCoz,
  KOPYA_ADI,
  kayipDevre,
  kopyaEkle,
  tanimadigi,
} from "../../src/devre/surum.ts";
import * as K from "../../src/jslab/kayit.ts";

const depo = () => {
  const m = new Map();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
};
const devre = (...turler) =>
  JSON.stringify({
    parcalar: turler.map((tur, i) => ({
      id: `m${i + 1}`,
      tur,
      x: 40,
      y: 40,
      deger: 5,
    })),
    kablolar: [],
  });
const kayit = (html) => ({
  id: "d1",
  ad: "Motorum",
  kod: "void setup() {}",
  html,
  ...kopyaEkle(html),
  girdi: "",
  yerel: {},
  zaman: 1,
});
const BOS = JSON.stringify({ parcalar: [], kablolar: [] });

test("Eski sürüm yeni parçalı devreyi boş yazsa da özgün devre geri gelir", () => {
  for (const tur of ["motor", "role", "pir", "mesafe"]) {
    const d = depo();
    const html = devre("arduino", tur);
    assert.ok(K.sakla("p", kayit(html), d, "devre-kayit"));
    // 0.9.8: kaydı okur, tanımadığı parça yüzünden boş açar ve kod değişince boş devreyi yazar.
    const eski = K.dosyalar("p", d, "devre-kayit")[0];
    K.sakla(
      "p",
      { ...eski, kod: "// eski sürümde", html: BOS },
      d,
      "devre-kayit",
    );
    const donen = K.dosyalar("p", d, "devre-kayit")[0];
    assert.equal(donen.kod, "// eski sürümde");
    assert.equal(kayipDevre(donen), html, tur);
  }
});

test("Yalnız eski parçalı devre kopya taşımaz, sağlam kayıt uyarı vermez", () => {
  const eski = devre("arduino", "led", "servo");
  assert.equal(kopyaEkle(eski).sayfalar, undefined);
  assert.equal(kayipDevre(kayit(eski)), null);
  const yeni = devre("motor");
  assert.equal(kayipDevre(kayit(yeni)), null);
  // Parça silinince eski kopya da bırakılır.
  assert.equal(kopyaEkle(eski, kayit(yeni).sayfalar).sayfalar, undefined);
});

test("Kopya, web sayfalarının kayıt kurallarına uyar", () => {
  assert.match(KOPYA_ADI, /^[\w-]{1,50}\.html$/);
});

test("Daha yeni sürümün parçası tanınmaz ama kaydın bozuk olduğu sanılmaz", () => {
  const html = devre("led", "lazer");
  assert.deepEqual(tanimadigi(html), ["lazer"]);
  assert.equal(devreCoz(html), null);
  assert.deepEqual(tanimadigi("{bozuk"), []);
  assert.deepEqual(tanimadigi(devre("led", "motor")), []);
  assert.deepEqual(tanimadigi(devre("constructor")), ["constructor"]);
});

test("bozuk parça veya kablo kurtarma kopyasının okunmasını engellemez", () => {
  const html = devre("motor");
  for (const bozuk of [
    { parcalar: [null], kablolar: [] },
    { parcalar: [], kablolar: [null] },
  ]) {
    assert.equal(devreCoz(JSON.stringify(bozuk)), null);
    assert.equal(
      kayipDevre({ ...kayit(html), html: JSON.stringify(bozuk) }),
      html,
    );
  }
});

test("kopyalı devre 1 MiB sınırını aşarsa önceki geçerli kayıt kalır", () => {
  const d = depo();
  const once = kayit(devre("motor"));
  assert.ok(K.sakla("p", once, d, "devre-kayit"));
  const html = JSON.stringify({
    ...JSON.parse(once.html),
    ek: "漢".repeat(99000),
  });
  const buyuk = { ...kayit(html), kod: "\u0001".repeat(99000) };
  assert.ok(Buffer.byteLength(JSON.stringify(buyuk)) > 2 ** 20);
  assert.equal(K.sakla("p", buyuk, d, "devre-kayit"), false);
  assert.equal(K.dosyalar("p", d, "devre-kayit")[0].html, once.html);
});
