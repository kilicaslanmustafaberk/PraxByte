// Assembly ile elektronik (0.9.6): her devre çalışır, görevler başta sağlanmaz, çözümleri sağlar.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BIRLER_PORTU,
  DEVRELER,
  devreCalistir,
  GIRIS_PORTU,
  LED_PORTU,
  ONLAR_PORTU,
  portDegeri,
  RAKAMLAR,
} from "../../src/lab/devreler.ts";

const devre = (id) => DEVRELER.find((d) => d.id === id);
const bayt = (kod, giris, port = LED_PORTU) =>
  devreCalistir(kod, giris)
    .yazilan.filter((y) => y.port === port)
    .map((y) => y.deger);

test("dokuz devre hatasız çalışır; yalnız modelin portlarına yazar", () => {
  assert.equal(DEVRELER.length, 9);
  assert.equal(new Set(DEVRELER.map((d) => d.id)).size, 9);
  for (const d of DEVRELER) {
    const r = devreCalistir(
      d.kod,
      d.giris.tur === "yok" ? [0] : [d.giris.ilk].flat(),
    );
    assert.equal(r.hata, null, d.id);
    assert.ok(r.yazilan.length, d.id);
    for (const y of r.yazilan)
      assert.ok([LED_PORTU, BIRLER_PORTU, ONLAR_PORTU].includes(y.port), d.id);
    assert.equal(/in al/.test(d.kod), d.giris.tur !== "yok", d.id);
    if (d.giris.tur !== "yok")
      assert.ok(d.kod.includes(`${GIRIS_PORTU.toString(16)}h`), d.id);
  }
});
test("görevler başlangıç kodunda eksik, çözümde tamamdır", () => {
  for (const d of DEVRELER)
    for (const g of d.gorevler) {
      const dene = (kod) =>
        g.sart((giris = [0]) => {
          const r = devreCalistir(kod, giris);
          assert.equal(r.hata, null, `${d.id}: ${r.hata?.metin}`);
          return r.yazilan;
        });
      assert.notEqual(g.cozum, d.kod, `${d.id}: çözüm başlangıçla aynı`);
      assert.equal(dene(d.kod), false, `${d.id}: ${g.metin}`);
      assert.equal(dene(g.cozum), true, `${d.id}: ${g.metin}`);
    }
});
test("devrelerin anlattığı sonuçlar gerçekten çıkar", () => {
  assert.deepEqual(bayt(devre("tek-led").kod), [1]);
  assert.deepEqual(bayt(devre("sekiz-led").kod), [1, 2, 4, 8, 16, 32, 64, 128]);
  assert.deepEqual(bayt(devre("trafik").kod), [1, 3, 4, 2, 1, 3, 4, 2, 1]);
  assert.deepEqual(bayt(devre("buton").kod, [0, 1, 1, 0, 0, 1, 1, 0]), [2]);
  // Titreyen tek basış iki sayılır; anlatılan sorun budur.
  assert.deepEqual(bayt(devre("buton").kod, [0, 1, 0, 1, 1, 1, 0, 0]), [2]);
  for (let g = 0; g < 256; g++) {
    assert.deepEqual(bayt(devre("anahtar").kod, [g]), [g & 15]);
    assert.deepEqual(bayt(devre("gosterge").kod, [g], BIRLER_PORTU), [
      RAKAMLAR[g & 15] ?? 0x40,
    ]);
    // Motor yalnız başlat açık, kapak kapalı ve acil durdurma kapalıyken çalışır.
    assert.equal(bayt(devre("panel").kod, [g])[0] & 1, (g & 7) === 3 ? 1 : 0);
  }
  const { yazilan } = devreCalistir(devre("sayici").kod);
  assert.equal(portDegeri(yazilan, ONLAR_PORTU), RAKAMLAR[1]);
  assert.equal(portDegeri(yazilan, BIRLER_PORTU), RAKAMLAR[2]);
  assert.equal(portDegeri(yazilan, BIRLER_PORTU, 1), RAKAMLAR[0]);
});
test("bozuk ve bitmeyen program ekranı kilitlemez, satırı söylenir", () => {
  assert.equal(
    devreCalistir("org 100h\n    mov al, 1\n    movv al, 2\n").hata.satir,
    3,
  );
  const t = performance.now();
  assert.match(
    devreCalistir("org 100h\nson:\n    jmp son\n").hata.metin,
    /adım sınırı/,
  );
  assert.ok(performance.now() - t < 1000);
  assert.deepEqual(
    devreCalistir("org 100h\n    mov ax, 0201h\n    out 82h, ax\n").yazilan,
    [
      { port: 0x82, deger: 1 },
      { port: 0x83, deger: 2 },
    ],
  );
});
