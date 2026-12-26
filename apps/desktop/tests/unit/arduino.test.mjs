// Arduino taslağının C++ programına çevrilmesi ve laboratuvarla konuşma biçimi (0.9.7). Derleme ve çalıştırma
// tools/egitim/arduino-dogrula.mjs içinde sınanır.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  arduinoProgrami,
  bildirimler,
  IletiCozucu,
  yanit,
} from "../../src/devre/arduinoKaynak.ts";

test("aşağıda tanımlanan fonksiyonlar bildirilir; çağrı, yorum ve metin sayılmaz", () => {
  const taslak = `void setup() { yak(13); }
void loop() { if (oku(2)) { yak(13); } }
// void yorumda(int a) { }
const char *metin = "int sahte() {";
void yak(int bacak) { digitalWrite(bacak, HIGH); }
unsigned long gecen(unsigned long son) { return millis() - son; }
int topla(int l[], int n) { return l[0] + n; }`;
  assert.deepEqual(bildirimler(taslak), [
    "void yak(int bacak);",
    "unsigned long gecen(unsigned long son);",
    "int topla(int l[], int n);",
  ]);
});

test("öğrencinin satır numaraları korunur; Servo yalnız istenince eklenir", () => {
  const taslak =
    "#include <Servo.h>\nServo s;\nvoid setup() {}\nvoid loop() {}";
  const p = arduinoProgrami(taslak);
  const ilk = p.split('#line 1 "main.cpp"\n')[1].split("\n");
  assert.equal(ilk[1], "Servo s;");
  assert.ok(p.startsWith("#define PB_SERVO"));
  assert.ok(!arduinoProgrami("void setup() {}").includes("#define PB_SERVO"));
});

test("çıktı parça parça gelse de seri metin ile bacak iletisi karışmaz", () => {
  const tam =
    "Merhaba\n\u000110 13O 13=1 #4 %0 &0\nson\u000120 13=0 9~128 5@90 #7 %2 &15 !\n";
  const oku = (parcalar) => {
    const c = new IletiCozucu();
    let seri = "";
    const l = [];
    for (const p of parcalar)
      c.ver(
        p,
        (s) => {
          seri += s;
        },
        (i) => l.push(i),
      );
    return { seri, l };
  };
  const bir = oku([tam]);
  assert.equal(bir.seri, "Merhaba\nson");
  assert.deepEqual(oku([...tam]), bir);
  assert.deepEqual(bir.l[0], {
    ms: 10,
    bacaklar: { 13: { kip: "cikis", oran: 1 } },
    seriYok: false,
    satir: 4,
    tur: 0,
    bekleme: 0,
  });
  assert.deepEqual(
    [bir.l[1].satir, bir.l[1].tur, bir.l[1].bekleme],
    [7, 2, 15],
  );
  assert.equal(bir.l[1].bacaklar[13].oran, 0);
  assert.equal(bir.l[1].bacaklar[9].oran, 128 / 255);
  assert.equal(bir.l[1].bacaklar[5].aci, 90);
  assert.equal(bir.l[1].seriYok, true);
});

test("yanıtta yalnız değişen girişler vardır; çıkış okunmaz, boştaki uç işaretlenir", () => {
  const onceki = {};
  const v = { "u.2": 5, "u.A0": 2.5, "u.13": 5 };
  const b = { 13: { kip: "cikis", oran: 1 } };
  assert.equal(
    yanit("u", b, v, new Set(["u.3"]), onceki).includes("13:"),
    false,
  );
  assert.equal(yanit("u", b, v, new Set(["u.3"]), onceki), "\n");
  assert.equal(
    yanit("u", b, { ...v, "u.2": 0 }, new Set(["u.3"]), onceki),
    "2:0\n",
  );
  assert.equal(
    yanit("u", b, { ...v, "u.2": 0 }, new Set(["u.3"]), onceki, "1\n"),
    "|1\u0001\n",
  );
  assert.equal(onceki[14], "512");
  assert.equal(onceki[3], "n");
});
