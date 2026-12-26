import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { pencereBekle } from "../../src/app/pencereBekle.ts";

function dene(durum) {
  mock.timers.enable({ apis: ["setInterval"] });
  let gecen = 0;
  let yok = 0;
  pencereBekle(
    () => durum(gecen),
    () => yok++,
  );
  for (; gecen < 2000; gecen += 10) mock.timers.tick(10);
  mock.timers.reset();
  return yok;
}

test("hemen kapatılan çıkış penceresi yeniden açılmaz", () => {
  // 0.9.8 gerilemesi: pencere 60-300 ms arasında görünüyor, 700 ms'de kapalı.
  assert.equal(
    dene((t) => t >= 60 && t < 300),
    0,
  );
});

test("hiç açılmayan pencere tam bir kez bildirilir", () => {
  assert.equal(
    dene(() => false),
    1,
  );
  assert.equal(
    dene(() => true),
    0,
  );
});

test("iki yoklama arasında açılıp kapatılan panel yeniden açılmaz", async (t) => {
  const { cikisAcildi } = await import("../../src/app/pencereBekle.ts");
  t.mock.timers.enable({ apis: ["setInterval"] });
  let tekrar = 0;
  pencereBekle(
    () => false,
    () => tekrar++,
  );
  t.mock.timers.tick(10);
  cikisAcildi();
  t.mock.timers.tick(900);
  assert.equal(tekrar, 0);
});
