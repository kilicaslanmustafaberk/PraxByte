import assert from "node:assert/strict";
import { test } from "node:test";
import { EGITIMLER } from "../../src/lessons/egitimler.ts";
import { OLCU, oklar, yerlestir } from "../../src/lessons/harita.ts";

test("harita: her geçişin bir yön oku vardır ve hiçbiri kutunun altında kalmaz", () => {
  for (const e of EGITIMLER)
    for (const genislik of [320, 700, 1100, 1700]) {
      const y = yerlestir(e.moduller, genislik);
      const l = oklar(y.yerler, y.en, OLCU.boy);
      assert.equal(l.length, y.yerler.length - 1);
      for (const o of l)
        assert.ok(
          !y.yerler.some(
            (k) =>
              o.x > k.x &&
              o.x < k.x + y.en &&
              o.y > k.y &&
              o.y < k.y + OLCU.boy,
          ),
          `${e.id} ${genislik} ${o.kod}`,
        );
    }
});
