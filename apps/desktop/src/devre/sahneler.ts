/**
 * Hazır devreler (0.9.7). Dersler ile laboratuvar aynı kaydı kullanır. Programlı olanlar tools/egitim/arduino-dogrula.mjs
 * ile gerçek derleyicide, bu devreye bağlı olarak çalıştırılır; `dene` o koşunun olaylarını ve beklenen sonucunu yazar.
 */
import { cev } from "../dil/index.ts";
import type { Devre, LedRengi, Parca, ParcaTuru } from "./tip.ts";

export interface Olay {
  ms: number;
  parca?: string;
  basili?: boolean;
  deger?: number;
  seri?: string;
}
export interface Sahne {
  id: string;
  ad: string;
  /** Ne yapacağını söyleyen kısa yönerge. */
  gorev: string;
  /** `proje`: bitirme projelerinin sabit devreleri; programı başlangıç iskeletidir. */
  grup: "temel" | "arduino" | "proje";
  devre: Devre;
  kod?: string;
  ders?: string;
  dene?: {
    sure: number;
    olaylar?: Olay[];
    /** Seri monitörde bu sırayla geçmesi gereken metinler. */
    seri?: string[];
    /** [ms, bacak, alan, değer]: o andaki bacak durumu. */
    bacak?: [
      ms: number,
      no: number,
      alan: "oran" | "aci" | "ses",
      deger: number,
    ][];
  };
}

/** "r1 direnc 240 100 470" biçimindeki satırlardan ve "p1.a-r1.a" kablolarından devre kurar. */
export function kur(parcalar: string, kablolar: string): Devre {
  return {
    parcalar: parcalar
      .trim()
      .split("\n")
      .map((s): Parca => {
        const [id = "", tur, x, y, deger = "0", renk] = s.trim().split(/\s+/);
        return {
          id,
          tur: tur as ParcaTuru,
          x: Number(x),
          y: Number(y),
          deger: Number(deger),
          ...(renk ? { renk: renk as LedRengi } : {}),
        };
      }),
    kablolar: kablolar
      .trim()
      .split(/\s+/)
      .map((k) => {
        const [a = "", b = ""] = k.split("-");
        return { a, b };
      }),
  };
}
const KART = "u1 arduino 180 220";
const kod = (s: string) => `${s.trim()}\n`;

export const SAHNELER: Sahne[] = [
  {
    id: "ilk-devre",
    ad: cev("İlk devre: pil, anahtar, LED"),
    gorev: cev(
      "Devreyi çalıştır, sonra anahtara bas. LED yalnız halka kapanınca yanar.",
    ),
    grup: "temel",
    ders: "elektronik.e00-kapali-devre",
    devre: kur(
      `p1 pil 320 380 9
       s1 anahtar 160 180
       r1 direnc 320 180 470
       d1 led 480 180 0 kirmizi`,
      "p1.a-s1.a s1.b-r1.a r1.b-d1.a d1.b-p1.b",
    ),
  },
  {
    id: "ohm",
    ad: cev("Ohm kanunu: pil ve direnç"),
    gorev: cev(
      "Direnci ve pili değiştir. Akımın gerilimle arttığını, dirençle azaldığını gör.",
    ),
    grup: "temel",
    ders: "elektronik.e01-ohm-kanunu",
    devre: kur(
      `p1 pil 320 340 9
       r1 direnc 320 180 1000`,
      "p1.a-r1.a r1.b-p1.b",
    ),
  },
  {
    id: "seri",
    ad: cev("Seri bağlı iki direnç"),
    gorev: cev(
      "İki dirençten aynı akım geçer; gerilim aralarında paylaşılır. Birini değiştirip ikisine de bak.",
    ),
    grup: "temel",
    ders: "elektronik.e02-seri-baglanti",
    devre: kur(
      `p1 pil 320 340 9
       r1 direnc 220 160 1000
       r2 direnc 420 160 2200`,
      "p1.a-r1.a r1.b-r2.a r2.b-p1.b",
    ),
  },
  {
    id: "paralel",
    ad: cev("Paralel bağlı iki LED"),
    gorev: cev(
      "Her kolun kendi yolu vardır. Bir anahtarı aç; öteki LED yanmayı sürdürür.",
    ),
    grup: "temel",
    ders: "elektronik.e02-paralel-baglanti",
    devre: kur(
      `p1 pil 320 420 5
       s1 anahtar 180 120
       r1 direnc 320 120 220
       d1 led 460 120 0 yesil
       s2 anahtar 180 260
       r2 direnc 320 260 220
       d2 led 460 260 0 sari`,
      "p1.a-s1.a s1.b-r1.a r1.b-d1.a d1.b-p1.b p1.a-s2.a s2.b-r2.a r2.b-d2.a d2.b-p1.b",
    ),
  },
  {
    id: "gerilim-bolucu",
    ad: cev("Gerilim bölücü"),
    gorev: cev(
      "Potansiyometreyi çevir ve ölçü aracıyla orta uç ile eksi arasındaki gerilime bak.",
    ),
    grup: "temel",
    ders: "elektronik.e02-gerilim-bolucu",
    devre: kur(
      `p1 pil 320 340 5
       v1 pot 320 140 50
       r1 direnc 500 240 1000000`,
      "p1.a-v1.a v1.b-p1.b v1.o-r1.a r1.b-p1.b",
    ),
  },
  {
    id: "direncsiz-led",
    ad: cev("Hatalı devre: dirençsiz LED"),
    gorev: cev(
      "Devreyi çalıştır, uyarıyı oku. Sonra 470 Ω’luk bir direnç ekleyip düzelt.",
    ),
    grup: "temel",
    ders: "elektronik.e03-led-ve-direnc",
    devre: kur(
      `p1 pil 320 340 9
       d1 led 330 160 0 kirmizi`,
      "p1.a-d1.a d1.b-p1.b",
    ),
  },
  {
    id: "kondansator",
    ad: cev("Kondansatör dolar ve boşalır"),
    gorev: cev(
      "Anahtarı kapat: LED hemen parlar. Aç: kondansatör boşalırken LED yavaşça söner.",
    ),
    grup: "temel",
    ders: "elektronik.e03-kondansator-ve-diyot",
    devre: kur(
      `p1 pil 320 420 9
       s1 anahtar 160 120
       c1 kondansator 330 260 1000
       r1 direnc 320 120 1000
       d1 led 480 120 0 kirmizi`,
      "p1.a-s1.a s1.b-r1.a r1.b-d1.a d1.b-p1.b s1.b-c1.a c1.b-p1.b",
    ),
  },
  {
    id: "diyot",
    ad: cev("Diyot tek yön geçirir"),
    gorev: cev(
      "İki kolda da diyot var; biri ters. Hangi LED’in yanacağını önce tahmin et.",
    ),
    grup: "temel",
    ders: "elektronik.e03-kondansator-ve-diyot",
    devre: kur(
      `p1 pil 320 420 9
       y1 diyot 180 120
       r1 direnc 320 120 470
       d1 led 460 120 0 yesil
       y2 diyot 180 260
       r2 direnc 320 260 470
       d2 led 460 260 0 kirmizi`,
      "p1.a-y1.a y1.b-r1.a r1.b-d1.a d1.b-p1.b p1.a-y2.b y2.a-r2.a r2.b-d2.a d2.b-p1.b",
    ),
  },
  {
    id: "transistor",
    ad: cev("Transistörle açıp kapatma"),
    gorev: cev(
      "Butona bas. Beyzden geçen çok küçük akım, LED kolundaki büyük akımı açar; ikisini karşılaştır.",
    ),
    grup: "temel",
    ders: "elektronik.e03-transistor",
    devre: kur(
      `p1 pil 340 440 9
       b1 buton 120 260
       r1 direnc 260 260 10000
       q1 transistor 420 240
       r2 direnc 260 120 470
       d1 led 380 120 0 mavi`,
      "p1.a-b1.a b1.b-r1.a r1.b-q1.b p1.a-r2.a r2.b-d1.a d1.b-q1.k q1.e-p1.b",
    ),
  },
  {
    id: "mantik-kapilari",
    ad: cev("Anahtarlarla VE ile VEYA"),
    gorev: cev(
      "Yeşil LED iki anahtar da kapalıyken (VE), sarı LED en az biri kapalıyken (VEYA) yanar.",
    ),
    grup: "temel",
    ders: "elektronik.e04-mantik-kapilari",
    devre: kur(
      `p1 pil 340 460 5
       s1 anahtar 100 80
       s2 anahtar 240 80
       r1 direnc 380 80 220
       d1 led 520 80 0 yesil
       s3 anahtar 180 200
       s4 anahtar 180 300
       r2 direnc 380 260 220
       d2 led 520 260 0 sari`,
      "p1.a-s1.a s1.b-s2.a s2.b-r1.a r1.b-d1.a d1.b-p1.b p1.a-s3.a p1.a-s4.a s3.b-r2.a s4.b-r2.a r2.b-d2.a d2.b-p1.b",
    ),
  },
  {
    id: "led-yak",
    ad: cev("LED yakıp söndürme"),
    gorev: cev(
      "Çalıştır, sonra delay içindeki sayıları değiştirip yeniden dene.",
    ),
    grup: "arduino",
    ders: "elektronik.e05-dijital-cikis",
    devre: kur(
      `${KART}
       r1 direnc 280 60 220
       d1 led 420 60 0 kirmizi`,
      "u1.13-r1.a r1.b-d1.a d1.b-u1.gnd2",
    ),
    kod: kod(`
const int LED = 13;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(1000);
  digitalWrite(LED, LOW);
  delay(500);
}`),
    dene: {
      sure: 3200,
      bacak: [
        [500, 13, "oran", 1],
        [1200, 13, "oran", 0],
        [2000, 13, "oran", 1],
      ],
    },
  },
  {
    id: "buton-led",
    ad: cev("Butonla LED kontrolü"),
    gorev: cev(
      "Butona basılı tut. Buton açıkken bacağı 5 V’ta tutan, karttaki çekme direncidir.",
    ),
    grup: "arduino",
    ders: "elektronik.e05-dijital-giris",
    devre: kur(
      `${KART}
       r1 direnc 240 60 220
       d1 led 360 60 0 yesil
       b1 buton 520 100`,
      "u1.13-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.2-b1.a b1.b-u1.gnd",
    ),
    kod: kod(`
const int LED = 13;
const int BUTON = 2;

void setup() {
  pinMode(LED, OUTPUT);
  pinMode(BUTON, INPUT_PULLUP);
}

void loop() {
  // Basılıyken bacak GND'ye bağlanır: LOW okunur.
  if (digitalRead(BUTON) == LOW) {
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
}`),
    dene: {
      sure: 900,
      olaylar: [
        { ms: 300, parca: "b1", basili: true },
        { ms: 600, parca: "b1", basili: false },
      ],
      bacak: [
        [200, 13, "oran", 0],
        [500, 13, "oran", 1],
        [850, 13, "oran", 0],
      ],
    },
  },
  {
    id: "trafik",
    ad: cev("Trafik lambası"),
    gorev: cev(
      "Işıkların sırasını izle. Sarı kısa, kırmızı ile yeşil uzun yanar.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-trafik-lambasi",
    devre: kur(
      `${KART}
       r1 direnc 120 40 220
       d1 led 240 40 0 kirmizi
       r2 direnc 340 100 220
       d2 led 460 100 0 sari
       r3 direnc 520 40 220
       d3 led 640 40 0 yesil`,
      "u1.12-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.11-r2.a r2.b-d2.a d2.b-u1.gnd2 u1.10-r3.a r3.b-d3.a d3.b-u1.gnd",
    ),
    kod: kod(`
const int KIRMIZI = 12;
const int SARI = 11;
const int YESIL = 10;

void setup() {
  pinMode(KIRMIZI, OUTPUT);
  pinMode(SARI, OUTPUT);
  pinMode(YESIL, OUTPUT);
}

// Yalnız verilen lambayı yakar ve bekler.
void yak(int lamba, int sure) {
  digitalWrite(KIRMIZI, lamba == KIRMIZI);
  digitalWrite(SARI, lamba == SARI);
  digitalWrite(YESIL, lamba == YESIL);
  delay(sure);
}

void loop() {
  yak(KIRMIZI, 3000);
  yak(SARI, 1000);
  yak(YESIL, 3000);
  yak(SARI, 1000);
}`),
    dene: {
      sure: 8200,
      bacak: [
        [1000, 12, "oran", 1],
        [1000, 10, "oran", 0],
        [3500, 11, "oran", 1],
        [3500, 12, "oran", 0],
        [5000, 10, "oran", 1],
        [7500, 11, "oran", 1],
      ],
    },
  },
  {
    id: "sirali-led",
    ad: cev("Sıralı LED"),
    gorev: cev(
      "Işık soldan sağa yürür. Dizinin sırasını değiştirip deseni sen belirle.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-sirali-led",
    devre: kur(
      `${KART}
       r1 direnc 60 40 220
       d1 led 160 40 0 mavi
       r2 direnc 60 100 220
       d2 led 160 100 0 mavi
       r3 direnc 580 100 220
       d3 led 680 100 0 mavi
       r4 direnc 580 40 220
       d4 led 680 40 0 mavi`,
      "u1.12-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.11-r2.a r2.b-d2.a d2.b-u1.gnd2 u1.10-r3.a r3.b-d3.a d3.b-u1.gnd u1.9-r4.a r4.b-d4.a d4.b-u1.gnd",
    ),
    kod: kod(`
const int LEDLER[] = {12, 11, 10, 9};
const int SAYI = 4;

void setup() {
  for (int i = 0; i < SAYI; i++) {
    pinMode(LEDLER[i], OUTPUT);
  }
}

void loop() {
  for (int i = 0; i < SAYI; i++) {
    digitalWrite(LEDLER[i], HIGH);
    delay(200);
    digitalWrite(LEDLER[i], LOW);
  }
}`),
    dene: {
      sure: 1000,
      bacak: [
        [100, 12, "oran", 1],
        [300, 11, "oran", 1],
        [300, 12, "oran", 0],
        [700, 9, "oran", 1],
      ],
    },
  },
  {
    id: "buton-sayaci",
    ad: cev("Buton sayacı"),
    gorev: cev(
      "Butona birkaç kez bas ve seri monitördeki sayıya bak. Basılı tutmak sayıyı artırmaz.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-buton-sayaci",
    devre: kur(
      `${KART}
       b1 buton 460 80`,
      "u1.2-b1.a b1.b-u1.gnd",
    ),
    kod: kod(`
const int BUTON = 2;
int sayac = 0;
int onceki = HIGH;

void setup() {
  pinMode(BUTON, INPUT_PULLUP);
  Serial.begin(9600);
  Serial.println("Hazir");
}

void loop() {
  int simdi = digitalRead(BUTON);
  // Yalnız yeni basılınca sayılır.
  if (onceki == HIGH && simdi == LOW) {
    sayac++;
    Serial.print("Basis: ");
    Serial.println(sayac);
    delay(50);
  }
  onceki = simdi;
}`),
    dene: {
      sure: 1500,
      olaylar: [
        { ms: 200, parca: "b1", basili: true },
        { ms: 600, parca: "b1", basili: false },
        { ms: 900, parca: "b1", basili: true },
        { ms: 1100, parca: "b1", basili: false },
      ],
      seri: ["Hazir\nBasis: 1\nBasis: 2\n"],
    },
  },
  {
    id: "pot-parlaklik",
    ad: cev("Potansiyometre ile parlaklık"),
    gorev: cev(
      "Potansiyometreyi seç ve kaydırıcıyı oynat. LED’in ortalama akımı da değişir.",
    ),
    grup: "arduino",
    ders: "elektronik.e05-pwm",
    devre: kur(
      `${KART}
       r1 direnc 300 60 220
       d1 led 440 60 0 sari
       v1 pot 380 440 50`,
      "u1.9-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.gnd-v1.a u1.5v-v1.b v1.o-u1.A0",
    ),
    kod: kod(`
const int LED = 9;   // PWM verebilen bacak
const int POT = A0;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  int okunan = analogRead(POT);                   // 0-1023
  int parlaklik = map(okunan, 0, 1023, 0, 255);   // 0-255
  analogWrite(LED, parlaklik);
  delay(20);
}`),
    dene: {
      sure: 900,
      olaylar: [{ ms: 400, parca: "v1", deger: 100 }],
      bacak: [
        [300, 9, "oran", 0.5],
        [800, 9, "oran", 1],
      ],
    },
  },
  {
    id: "seri-monitor",
    ad: cev("Seri monitörle konuşma"),
    gorev: cev("Seri monitöre 1 yaz ve gönder: LED yanar. 0 söndürür."),
    grup: "arduino",
    ders: "elektronik.e05-seri-monitor",
    devre: kur(
      `${KART}
       r1 direnc 280 60 220
       d1 led 420 60 0 yesil`,
      "u1.13-r1.a r1.b-d1.a d1.b-u1.gnd2",
    ),
    kod: kod(`
void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
  Serial.println("1: yak, 0: sondur");
}

void loop() {
  if (Serial.available() > 0) {
    char gelen = Serial.read();
    if (gelen == '1') {
      digitalWrite(13, HIGH);
      Serial.println("LED acik");
    } else if (gelen == '0') {
      digitalWrite(13, LOW);
      Serial.println("LED kapali");
    }
  }
}`),
    dene: {
      sure: 1200,
      olaylar: [
        { ms: 300, seri: "1\n" },
        { ms: 700, seri: "0\n" },
      ],
      seri: ["1: yak, 0: sondur\nLED acik\nLED kapali\n"],
      bacak: [
        [500, 13, "oran", 1],
        [1000, 13, "oran", 0],
      ],
    },
  },
  {
    id: "sicaklik",
    ad: cev("Sanal sıcaklık sensörü"),
    gorev: cev(
      "Sensörü seç, sıcaklığı 30 derecenin üstüne çıkar ve uyarı LED’ine bak.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-sicaklik",
    devre: kur(
      `${KART}
       r1 direnc 280 60 220
       d1 led 420 60 0 kirmizi
       t1 sicaklik 560 420 24`,
      "u1.13-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.5v-t1.a t1.o-u1.A0 t1.b-u1.gnd3",
    ),
    kod: kod(`
const int SENSOR = A0;
const int UYARI = 13;

void setup() {
  pinMode(UYARI, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int okunan = analogRead(SENSOR);
  float volt = okunan * 5.0 / 1023.0;
  float derece = (volt - 0.5) * 100.0;

  Serial.print("Sicaklik: ");
  Serial.print(derece, 1);
  Serial.println(" C");

  digitalWrite(UYARI, derece > 30.0);
  delay(500);
}`),
    dene: {
      sure: 1800,
      olaylar: [{ ms: 800, parca: "t1", deger: 35 }],
      seri: ["Sicaklik: 23.8 C\n", "Sicaklik: 35.0 C\n"],
      bacak: [
        [600, 13, "oran", 0],
        [1600, 13, "oran", 1],
      ],
    },
  },
  {
    id: "servo",
    ad: cev("Servo açısı"),
    gorev: cev("Potansiyometreyi çevir; servonun kolu aynı oranda döner."),
    grup: "arduino",
    ders: "elektronik.e06-servo",
    devre: kur(
      `${KART}
       v1 pot 440 440 50
       m1 servo 320 60`,
      "u1.9-m1.s u1.5v-m1.a u1.gnd2-m1.b u1.gnd-v1.a u1.5v-v1.b v1.o-u1.A0",
    ),
    kod: kod(`
#include <Servo.h>

Servo motor;

void setup() {
  motor.attach(9);
}

void loop() {
  int okunan = analogRead(A0);
  int aci = map(okunan, 0, 1023, 0, 180);
  motor.write(aci);
  delay(20);
}`),
    dene: {
      sure: 1000,
      olaylar: [{ ms: 500, parca: "v1", deger: 100 }],
      bacak: [
        [400, 9, "aci", 90],
        [900, 9, "aci", 180],
      ],
    },
  },
  {
    id: "robot-el",
    ad: cev("İki servolu robot el"),
    gorev: cev(
      "Butona bas: iki parmak kapanır. Bırak: açılır. Açılar programdan gelir.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-robot-el",
    devre: kur(
      `${KART}
       m1 servo 220 60
       m2 servo 400 60
       b1 buton 600 160`,
      "u1.10-m1.s u1.5v-m1.a u1.gnd2-m1.b u1.9-m2.s u1.5v-m2.a u1.gnd-m2.b u1.2-b1.a b1.b-u1.gnd",
    ),
    kod: kod(`
#include <Servo.h>

const int BUTON = 2;
const int ACIK = 20;
const int KAPALI = 120;

Servo basparmak;
Servo parmaklar;
int aci = ACIK;

void setup() {
  basparmak.attach(10);
  parmaklar.attach(9);
  pinMode(BUTON, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  int hedef = digitalRead(BUTON) == LOW ? KAPALI : ACIK;

  // Hedefe birer adım yaklaş; el birden değil, yumuşakça kapanır.
  if (aci < hedef) {
    aci++;
  } else if (aci > hedef) {
    aci--;
  }

  basparmak.write(180 - aci);   // karşı yöne döner
  parmaklar.write(aci);
  delay(10);
}`),
    dene: {
      sure: 3000,
      olaylar: [{ ms: 500, parca: "b1", basili: true }],
      bacak: [
        [400, 9, "aci", 20],
        [400, 10, "aci", 160],
        [2500, 9, "aci", 120],
        [2500, 10, "aci", 60],
      ],
    },
  },
  {
    id: "gece-lambasi",
    ad: cev("Karanlıkta yanan lamba"),
    gorev: cev(
      "Işık sensörünü seç, ortam ışığını azalt. LED karanlıkta kendiliğinden yanar.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-gece-lambasi",
    devre: kur(
      `${KART}
       r1 direnc 280 60 220
       d1 led 420 60 0 mavi
       l1 ldr 300 460 80
       r2 direnc 440 460 10000`,
      "u1.13-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.5v-l1.a l1.b-r2.a r2.b-u1.gnd l1.b-u1.A0",
    ),
    kod: kod(`
const int LED = 13;
int esik = 400;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int isik = analogRead(A0);
  Serial.println(isik);
  digitalWrite(LED, isik < esik);
  delay(200);
}`),
    dene: {
      sure: 1200,
      olaylar: [{ ms: 500, parca: "l1", deger: 10 }],
      bacak: [
        [400, 13, "oran", 0],
        [1100, 13, "oran", 1],
      ],
    },
  },
  {
    id: "millis",
    ad: cev("Beklemeden iki iş: millis"),
    gorev: cev(
      "LED yanıp sönerken butona bas; program delay kullanmadığı için buton hemen yanıt verir.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-millis",
    devre: kur(
      `${KART}
       r1 direnc 120 60 220
       d1 led 240 60 0 kirmizi
       r2 direnc 380 60 220
       d2 led 500 60 0 yesil
       b1 buton 620 160`,
      "u1.13-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.12-r2.a r2.b-d2.a d2.b-u1.gnd u1.2-b1.a b1.b-u1.gnd",
    ),
    kod: kod(`
const unsigned long ARALIK = 500;
unsigned long sonDegisim = 0;
int durum = LOW;

void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  unsigned long simdi = millis();
  if (simdi - sonDegisim >= ARALIK) {
    sonDegisim = simdi;
    durum = !durum;
    digitalWrite(13, durum);
  }
  digitalWrite(12, digitalRead(2) == LOW);
}`),
    dene: {
      sure: 1700,
      olaylar: [{ ms: 700, parca: "b1", basili: true }],
      bacak: [
        [400, 13, "oran", 0],
        [650, 13, "oran", 1],
        [800, 12, "oran", 1],
        [1200, 13, "oran", 0],
      ],
    },
  },
  {
    id: "delay-bekleme",
    ad: cev("Aynı iş delay ile"),
    gorev: cev(
      "Butona kısa kısa bas. Program delay içinde beklerken basışı görmez; zaman çizelgesinde iki bacağı karşılaştır, sonra millis örneğini aç.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-millis",
    devre: kur(
      `${KART}
       r1 direnc 120 60 220
       d1 led 240 60 0 kirmizi
       r2 direnc 380 60 220
       d2 led 500 60 0 yesil
       b1 buton 620 160`,
      "u1.13-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.12-r2.a r2.b-d2.a d2.b-u1.gnd u1.2-b1.a b1.b-u1.gnd",
    ),
    kod: kod(`
void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
  // Butona yalnız iki saniyede bir, bu satırda bakılır.
  digitalWrite(12, digitalRead(2) == LOW);
}`),
    dene: {
      sure: 4300,
      olaylar: [
        { ms: 300, parca: "b1", basili: true },
        { ms: 700, parca: "b1", basili: false },
        { ms: 3000, parca: "b1", basili: true },
      ],
      bacak: [
        [500, 13, "oran", 1],
        [500, 12, "oran", 0],
        [1500, 13, "oran", 0],
        [2200, 12, "oran", 0],
        [4200, 12, "oran", 1],
      ],
    },
  },
  {
    id: "seri-komut",
    ad: cev("Seri monitörden komut"),
    gorev: cev(
      "Karta ac, kapat ya da durum yazıp gönder. Program satırı okur ve yanıt verir.",
    ),
    grup: "arduino",
    ders: "elektronik.e05-seri-monitor",
    devre: kur(
      `${KART}
       r1 direnc 240 60 220
       d1 led 380 60 0 yesil`,
      "u1.8-r1.a r1.b-d1.a d1.b-u1.gnd2",
    ),
    kod: kod(`
const int LED = 8;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
  Serial.println("Komut yaz: ac, kapat, durum");
}

void loop() {
  if (Serial.available() > 0) {
    String komut = Serial.readStringUntil('\\n');
    komut.trim();   // baştaki ve sondaki boşlukları siler

    if (komut == "ac") {
      digitalWrite(LED, HIGH);
      Serial.println("LED yandi");
    } else if (komut == "kapat") {
      digitalWrite(LED, LOW);
      Serial.println("LED sondu");
    } else if (komut == "durum") {
      Serial.println(digitalRead(LED) == HIGH ? "acik" : "kapali");
    } else {
      Serial.println("Bilinmeyen komut: " + komut);
    }
  }
  delay(20);
}`),
    dene: {
      sure: 2200,
      olaylar: [
        { ms: 300, seri: "ac" },
        { ms: 800, seri: "durum" },
        { ms: 1200, seri: "uc" },
        { ms: 1600, seri: "kapat" },
      ],
      seri: [
        "Komut yaz",
        "LED yandi",
        "acik",
        "Bilinmeyen komut: uc",
        "LED sondu",
      ],
      bacak: [
        [600, 8, "oran", 1],
        [2100, 8, "oran", 0],
      ],
    },
  },
  {
    id: "rgb-renk",
    ad: cev("RGB LED ile renk karıştırma"),
    gorev: cev(
      "Üç PWM bacağı üç rengin parlaklığını ayarlar. RENKLER tablosuna kendi rengini ekle.",
    ),
    grup: "arduino",
    ders: "elektronik.e05-pwm",
    devre: kur(
      `${KART}
       r1 direnc 100 60 220
       r2 direnc 380 60 220
       r3 direnc 540 60 220
       g1 rgb 240 40`,
      "u1.11-r1.a r1.b-g1.r u1.10-r2.a r2.b-g1.g u1.9-r3.a r3.b-g1.b g1.k-u1.gnd2",
    ),
    kod: kod(`
const int KIRMIZI = 11;
const int YESIL = 10;
const int MAVI = 9;

// Her satır bir renk: kırmızı, yeşil, mavi (0–255)
const int RENKLER[][3] = {
  {255, 0, 0},
  {0, 255, 0},
  {0, 0, 255},
  {255, 90, 0},
  {120, 0, 160},
};
const int SAYI = 5;

void setup() {
  pinMode(KIRMIZI, OUTPUT);
  pinMode(YESIL, OUTPUT);
  pinMode(MAVI, OUTPUT);
}

void loop() {
  for (int i = 0; i < SAYI; i++) {
    analogWrite(KIRMIZI, RENKLER[i][0]);
    analogWrite(YESIL, RENKLER[i][1]);
    analogWrite(MAVI, RENKLER[i][2]);
    delay(1000);
  }
}`),
    dene: {
      sure: 3600,
      bacak: [
        [500, 11, "oran", 1],
        [500, 10, "oran", 0],
        [1500, 10, "oran", 1],
        [2500, 9, "oran", 1],
        [3500, 10, "oran", 90 / 255],
      ],
    },
  },
  {
    id: "yedi-parca",
    ad: cev("Yedi parçalı gösterge"),
    gorev: cev(
      "Gösterge 0’dan 9’a sayar. Tablodaki bir satırı değiştirip kendi işaretini çiz.",
    ),
    grup: "arduino",
    ders: "elektronik.e05-dijital-cikis",
    devre: kur(
      `${KART}
       r1 direnc 20 20 330
       r2 direnc 20 80 330
       r3 direnc 20 140 330
       r4 direnc 20 200 330
       r5 direnc 660 20 330
       r6 direnc 660 80 330
       r7 direnc 660 140 330
       h1 gosterge 300 20`,
      "u1.2-r1.a r1.b-h1.a u1.3-r2.a r2.b-h1.b u1.4-r3.a r3.b-h1.c u1.5-r4.a r4.b-h1.d u1.6-r5.a r5.b-h1.e u1.7-r6.a r6.b-h1.f u1.8-r7.a r7.b-h1.g h1.k-u1.gnd2",
    ),
    kod: kod(`
// a, b, c, d, e, f, g parçalarının bağlı olduğu bacaklar
const int PARCA[] = {2, 3, 4, 5, 6, 7, 8};

// Her satır bir rakam; 1 yanan parçadır.
const int RAKAM[10][7] = {
  {1, 1, 1, 1, 1, 1, 0},   // 0
  {0, 1, 1, 0, 0, 0, 0},   // 1
  {1, 1, 0, 1, 1, 0, 1},   // 2
  {1, 1, 1, 1, 0, 0, 1},   // 3
  {0, 1, 1, 0, 0, 1, 1},   // 4
  {1, 0, 1, 1, 0, 1, 1},   // 5
  {1, 0, 1, 1, 1, 1, 1},   // 6
  {1, 1, 1, 0, 0, 0, 0},   // 7
  {1, 1, 1, 1, 1, 1, 1},   // 8
  {1, 1, 1, 1, 0, 1, 1},   // 9
};

void goster(int sayi) {
  for (int i = 0; i < 7; i++) {
    digitalWrite(PARCA[i], RAKAM[sayi][i]);
  }
}

void setup() {
  for (int i = 0; i < 7; i++) {
    pinMode(PARCA[i], OUTPUT);
  }
}

void loop() {
  for (int sayi = 0; sayi < 10; sayi++) {
    goster(sayi);
    delay(800);
  }
}`),
    dene: {
      sure: 2300,
      bacak: [
        [400, 2, "oran", 1],
        [400, 8, "oran", 0],
        [1200, 2, "oran", 0],
        [1200, 3, "oran", 1],
        [2000, 8, "oran", 1],
        [2000, 4, "oran", 0],
      ],
    },
  },
  {
    id: "park",
    ad: cev("Park göstergesi"),
    gorev: cev(
      "Potansiyometre uzaklık sensörünün yerine geçer. Çevirdikçe engel yaklaşır: ışık değişir, ses sıklaşır.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-millis",
    devre: kur(
      `${KART}
       r1 direnc 20 40 220
       d1 led 120 40 0 yesil
       r2 direnc 220 100 220
       d2 led 340 100 0 sari
       r3 direnc 440 40 220
       d3 led 560 40 0 kirmizi
       z1 zil 660 120
       v1 pot 440 440 0`,
      "u1.12-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.11-r2.a r2.b-d2.a d2.b-u1.gnd2 u1.10-r3.a r3.b-d3.a d3.b-u1.gnd2 u1.8-z1.a z1.b-u1.gnd2 u1.gnd-v1.a u1.5v-v1.b v1.o-u1.A0",
    ),
    kod: kod(`
const int YESIL = 12;
const int SARI = 11;
const int KIRMIZI = 10;
const int ZIL = 8;

unsigned long sonDegisim = 0;
bool otuyor = false;

void setup() {
  pinMode(YESIL, OUTPUT);
  pinMode(SARI, OUTPUT);
  pinMode(KIRMIZI, OUTPUT);
  pinMode(ZIL, OUTPUT);
}

void loop() {
  // 200 cm uzak, 0 cm engele değiyor
  int uzaklik = map(analogRead(A0), 0, 1023, 200, 0);

  digitalWrite(YESIL, uzaklik >= 100);
  digitalWrite(SARI, uzaklik >= 40 && uzaklik < 100);
  digitalWrite(KIRMIZI, uzaklik < 40);

  if (uzaklik >= 100) {
    noTone(ZIL);
    otuyor = false;
    return;
  }

  // Yaklaştıkça iki bip arasındaki süre kısalır.
  unsigned long aralik = map(uzaklik, 0, 100, 60, 500);
  if (millis() - sonDegisim >= aralik) {
    sonDegisim = millis();
    otuyor = !otuyor;
    if (otuyor) {
      tone(ZIL, 880);
    } else {
      noTone(ZIL);
    }
  }
}`),
    dene: {
      sure: 2600,
      olaylar: [
        { ms: 600, parca: "v1", deger: 65 },
        { ms: 1800, parca: "v1", deger: 95 },
      ],
      bacak: [
        [500, 12, "oran", 1],
        [500, 10, "oran", 0],
        [1500, 11, "oran", 1],
        [1500, 12, "oran", 0],
        [2400, 10, "oran", 1],
      ],
    },
  },
  {
    id: "iki-giris-el",
    ad: cev("Robot el: iki parmak grubu, iki giriş"),
    gorev: cev(
      "Soldaki potansiyometre başparmağı, sağdaki öteki parmakları çevirir. Açıları seri monitörde ve el çiziminde izle.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-robot-el",
    devre: kur(
      `${KART}
       m1 servo 220 60
       m2 servo 400 60
       v1 pot 260 460 0
       v2 pot 480 460 0`,
      "u1.10-m1.s u1.5v-m1.a u1.gnd2-m1.b u1.9-m2.s u1.5v-m2.a u1.gnd-m2.b u1.gnd-v1.a u1.5v-v1.b v1.o-u1.A0 u1.gnd-v2.a u1.5v-v2.b v2.o-u1.A1",
    ),
    kod: kod(`
#include <Servo.h>

Servo basparmak;
Servo parmaklar;
int eskiBas = -1;
int eskiParmak = -1;

void setup() {
  basparmak.attach(10);
  parmaklar.attach(9);
  Serial.begin(9600);
}

void loop() {
  // 0–1023 arası okuma, 0–180 derecelik açıya çevrilir.
  int basAci = map(analogRead(A0), 0, 1023, 0, 180);
  int parmakAci = map(analogRead(A1), 0, 1023, 0, 180);

  basparmak.write(basAci);
  parmaklar.write(parmakAci);

  // Yalnız açı değişince yaz; seri monitör dolmasın.
  if (basAci != eskiBas || parmakAci != eskiParmak) {
    Serial.print("Basparmak: ");
    Serial.print(basAci);
    Serial.print("  Parmaklar: ");
    Serial.println(parmakAci);
    eskiBas = basAci;
    eskiParmak = parmakAci;
  }
  delay(15);
}`),
    dene: {
      sure: 1600,
      olaylar: [
        { ms: 500, parca: "v1", deger: 50 },
        { ms: 1000, parca: "v2", deger: 100 },
      ],
      seri: ["Basparmak: 0  Parmaklar: 0", "Basparmak: 89", "Parmaklar: 179"],
      bacak: [
        [400, 10, "aci", 0],
        [900, 10, "aci", 90],
        [1500, 9, "aci", 180],
      ],
    },
  },
  {
    id: "zil",
    ad: cev("Buzzer ile üç nota"),
    gorev: cev(
      "Çalan notanın sıklığını parçanın üstünde oku. Laboratuvar ses çıkarmaz.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-trafik-lambasi",
    devre: kur(
      `${KART}
       z1 zil 320 60`,
      "u1.8-z1.a z1.b-u1.gnd2",
    ),
    kod: kod(`
const int ZIL = 8;
int notalar[] = {262, 330, 392};   // do, mi, sol

void setup() {
}

void loop() {
  for (int i = 0; i < 3; i++) {
    tone(ZIL, notalar[i]);
    delay(400);
  }
  noTone(ZIL);
  delay(800);
}`),
    dene: {
      sure: 1700,
      bacak: [
        [200, 8, "ses", 262],
        [600, 8, "ses", 330],
        [1000, 8, "ses", 392],
      ],
    },
  },
  {
    id: "proje-trafik",
    ad: cev("Proje: akıllı trafik lambası"),
    gorev: cev(
      "Araç lambası 12, 11 ve 10; yaya lambası 7 ve 6; buton 2 numaralı bacakta. Programı bitirme projesinde yaz.",
    ),
    grup: "proje",
    ders: "elektronik.e06-trafik-lambasi",
    devre: kur(
      `${KART}
       r1 direnc 60 20 220
       d1 led 180 20 0 kirmizi
       r2 direnc 60 80 220
       d2 led 180 80 0 sari
       r3 direnc 60 140 220
       d3 led 180 140 0 yesil
       r4 direnc 400 40 220
       d4 led 520 40 0 kirmizi
       r5 direnc 400 120 220
       d5 led 520 120 0 yesil
       b1 buton 620 220`,
      "u1.12-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.11-r2.a r2.b-d2.a d2.b-u1.gnd2 u1.10-r3.a r3.b-d3.a d3.b-u1.gnd2 u1.7-r4.a r4.b-d4.a d4.b-u1.gnd u1.6-r5.a r5.b-d5.a d5.b-u1.gnd u1.2-b1.a b1.b-u1.gnd",
    ),
    kod: kod(`
void setup() {
  pinMode(10, OUTPUT);
  pinMode(7, OUTPUT);
  digitalWrite(10, HIGH);
  digitalWrite(7, HIGH);
}

void loop() {
}`),
    dene: {
      sure: 500,
      bacak: [
        [300, 10, "oran", 1],
        [300, 7, "oran", 1],
      ],
    },
  },
  {
    id: "proje-ortam",
    ad: cev("Proje: ortam takip sistemi"),
    gorev: cev(
      "Sıcaklık A0, ışık A1; alarm LED’i 13, normal LED’i 12, lamba 9, zil 8 numaralı bacakta. Programı bitirme projesinde yaz.",
    ),
    grup: "proje",
    ders: "elektronik.e06-sicaklik",
    devre: kur(
      `${KART}
       r1 direnc 60 20 220
       d1 led 180 20 0 kirmizi
       r2 direnc 60 100 220
       d2 led 180 100 0 yesil
       r3 direnc 360 20 220
       d3 led 480 20 0 mavi
       z1 zil 600 100
       t1 sicaklik 220 440 24
       l1 ldr 360 460 70
       r4 direnc 500 460 10000`,
      "u1.13-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.12-r2.a r2.b-d2.a d2.b-u1.gnd2 u1.9-r3.a r3.b-d3.a d3.b-u1.gnd2 u1.8-z1.a z1.b-u1.gnd u1.5v-t1.a t1.o-u1.A0 t1.b-u1.gnd3 u1.5v-l1.a l1.b-r4.a r4.b-u1.gnd l1.b-u1.A1",
    ),
    kod: kod(`
void setup() {
  pinMode(12, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(12, HIGH);
  Serial.println(analogRead(A0));
  delay(1000);
}`),
    dene: { sure: 700, bacak: [[300, 12, "oran", 1]] },
  },
  {
    id: "proje-robot-el",
    ad: cev("Proje: iki servolu robot el"),
    gorev: cev(
      "Parmaklar 9, başparmak 10 numaralı bacakta. İki potansiyometre A0 ile A1’de, acil butonu 2 numaralı bacakta. Programı bitirme projesinde yaz.",
    ),
    grup: "proje",
    ders: "elektronik.e06-robot-el",
    devre: kur(
      `${KART}
       m1 servo 400 60
       m2 servo 220 60
       v1 pot 260 460 0
       v2 pot 420 460 0
       b1 buton 620 200`,
      "u1.9-m1.s u1.5v-m1.a u1.gnd-m1.b u1.10-m2.s u1.5v-m2.a u1.gnd2-m2.b u1.gnd-v1.a u1.5v-v1.b v1.o-u1.A0 u1.gnd3-v2.a u1.5v-v2.b v2.o-u1.A1 u1.2-b1.a b1.b-u1.gnd",
    ),
    kod: kod(`
#include <Servo.h>

Servo parmaklar;
Servo basparmak;

void setup() {
  parmaklar.attach(9);
  basparmak.attach(10);
  parmaklar.write(20);
  basparmak.write(30);
}

void loop() {
}`),
    dene: {
      sure: 500,
      bacak: [
        [300, 9, "aci", 20],
        [300, 10, "aci", 30],
      ],
    },
  },
];
export const sahne = (id: string) => SAHNELER.find((s) => s.id === id);
