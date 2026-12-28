/**
 * Yeni parçalarla kurulan uygulamalar (0.9.9): mesafe, hareket, motor, röle ve robot el tutuşları. Her program
 * tools/egitim/arduino-dogrula.mjs ile gerçek derleyicide, kendi devresine bağlı olarak çalıştırılır.
 */
import { cev } from "../dil/index.ts";
import { KART, kod, kur } from "./sahneKur.ts";
import type { Sahne } from "./sahneler.ts";

export const EK_SAHNELER: Sahne[] = [
  {
    id: "yaya-gecidi",
    ad: cev("Yaya geçidi (butonlu)"),
    gorev: cev(
      "Yaya butonuna bas. Araç ışığı sarıya, sonra kırmızıya geçer; ancak ondan sonra yayaya yeşil yanar.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-trafik-lambasi",
    devre: kur(
      `${KART}
       r1 direnc 20 40 220
       d1 led 120 40 0 kirmizi
       r2 direnc 20 100 220
       d2 led 120 100 0 sari
       r3 direnc 20 160 220
       d3 led 120 160 0 yesil
       r4 direnc 460 40 220
       d4 led 560 40 0 kirmizi
       r5 direnc 460 100 220
       d5 led 560 100 0 yesil
       b1 buton 600 180`,
      "u1.13-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.12-r2.a r2.b-d2.a d2.b-u1.gnd2 u1.11-r3.a r3.b-d3.a d3.b-u1.gnd2 u1.6-r4.a r4.b-d4.a d4.b-u1.gnd2 u1.5-r5.a r5.b-d5.a d5.b-u1.gnd2 u1.2-b1.a b1.b-u1.gnd",
    ),
    uygulama: {
      olcut: [
        cev("Araçlara yeşil yanarken yayaya kırmızı yanar; tersi de doğrudur."),
        cev("Butona basınca önce sarı, sonra kırmızı yanar."),
        cev("Yaya geçtikten sonra ışıklar kendiliğinden başa döner."),
      ],
      ipuclari: [
        cev(
          "Işıkların birlikte aldığı her görünüme bir sayı ver: 0 araç geçer, 1 sarı, 2 yaya geçer.",
        ),
        cev(
          "Duruma ne zaman girildiğini millis ile sakla; süre dolunca sıradakine geç.",
        ),
      ],
      beklenen: cev(
        "Basıştan sonra 1 saniye sarı, ardından 4 saniye yaya yeşili görünür. O sırada yeniden basmak bir şeyi değiştirmez.",
      ),
    },
    kod: kod(`
const int ARAC_KIRMIZI = 13;
const int ARAC_SARI = 12;
const int ARAC_YESIL = 11;
const int YAYA_KIRMIZI = 6;
const int YAYA_YESIL = 5;
const int BUTON = 2;

// 0: araç geçer, 1: sarı, 2: yaya geçer
int durum = 0;
unsigned long giris = 0;

void isiklar() {
  digitalWrite(ARAC_YESIL, durum == 0);
  digitalWrite(ARAC_SARI, durum == 1);
  digitalWrite(ARAC_KIRMIZI, durum == 2);
  digitalWrite(YAYA_YESIL, durum == 2);
  digitalWrite(YAYA_KIRMIZI, durum != 2);
}

void gec(int yeni) {
  durum = yeni;
  giris = millis();
  isiklar();
}

void setup() {
  pinMode(ARAC_KIRMIZI, OUTPUT);
  pinMode(ARAC_SARI, OUTPUT);
  pinMode(ARAC_YESIL, OUTPUT);
  pinMode(YAYA_KIRMIZI, OUTPUT);
  pinMode(YAYA_YESIL, OUTPUT);
  pinMode(BUTON, INPUT_PULLUP);
  isiklar();
}

void loop() {
  unsigned long gecen = millis() - giris;

  if (durum == 0 && digitalRead(BUTON) == LOW) {
    gec(1);
  } else if (durum == 1 && gecen >= 1000) {
    gec(2);
  } else if (durum == 2 && gecen >= 4000) {
    gec(0);
  }
}`),
    dene: {
      sure: 6500,
      olaylar: [
        { ms: 300, parca: "b1", basili: true },
        { ms: 500, parca: "b1", basili: false },
      ],
      bacak: [
        [200, 11, "oran", 1],
        [200, 6, "oran", 1],
        [800, 12, "oran", 1],
        [800, 5, "oran", 0],
        [2500, 13, "oran", 1],
        [2500, 5, "oran", 1],
        [2500, 11, "oran", 0],
        [6000, 11, "oran", 1],
        [6000, 5, "oran", 0],
      ],
    },
  },
  {
    id: "park-sensoru",
    ad: cev("Park sensörü (HC-SR04)"),
    gorev: cev(
      "Mesafe sensörünü seç ve engelin uzaklığını değiştir. Uzaklık seri monitörde yazar; 50 cm’nin altında uyarı sesi başlar.",
    ),
    grup: "arduino",
    ders: "elektronik.e03-sensorler",
    devre: kur(
      `${KART}
       e1 mesafe 220 40 120
       z1 zil 460 60
       r1 direnc 560 60 220
       d1 led 660 60 0 kirmizi`,
      "u1.5v-e1.a u1.7-e1.t u1.6-e1.e u1.gnd2-e1.b u1.8-z1.a z1.b-u1.gnd2 u1.4-r1.a r1.b-d1.a d1.b-u1.gnd3",
    ),
    uygulama: {
      olcut: [
        cev("Uzaklık santimetre olarak yazılır."),
        cev("50 cm’den uzakta ses yoktur; yaklaştıkça ses sıklaşır."),
        cev("Yankı gelmezse “engel yok” yazılır, 0 cm yazılmaz."),
      ],
      ipuclari: [
        cev(
          "Önce tetik ucuna 10 mikrosaniyelik bir HIGH ver, hemen ardından pulseIn ile yankıyı ölç.",
        ),
        cev(
          "Ses 1 cm’yi yaklaşık 29 mikrosaniyede alır; gidip geldiği için süreyi 58’e böl.",
        ),
      ],
      beklenen: cev(
        "120 cm’de sessizdir. 30 cm’de LED yanar ve kesik ses gelir. 10 cm’de ses belirgin biçimde sıklaşır. 400 cm’de sensör yankı duymaz.",
      ),
    },
    kod: kod(`
const int TETIK = 7;
const int YANKI = 6;
const int ZIL = 8;
const int LED = 4;

unsigned long sonOlcum = 0;
unsigned long sonDegisim = 0;
long uzaklik = 0;
bool otuyor = false;

long olc() {
  digitalWrite(TETIK, LOW);
  delayMicroseconds(2);
  digitalWrite(TETIK, HIGH);
  delayMicroseconds(10);
  digitalWrite(TETIK, LOW);
  // 25 ms içinde yankı gelmezse 0 döner.
  long sure = pulseIn(YANKI, HIGH, 25000);
  return sure / 58;
}

void setup() {
  pinMode(TETIK, OUTPUT);
  pinMode(YANKI, INPUT);
  pinMode(ZIL, OUTPUT);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (millis() - sonOlcum >= 200) {
    sonOlcum = millis();
    uzaklik = olc();
    if (uzaklik == 0) {
      Serial.println("engel yok");
    } else {
      Serial.println(uzaklik);
    }
  }

  bool yakin = uzaklik > 0 && uzaklik < 50;
  digitalWrite(LED, yakin);
  if (!yakin) {
    noTone(ZIL);
    otuyor = false;
    return;
  }

  // Yaklaştıkça iki bip arasındaki süre kısalır.
  unsigned long aralik = map(uzaklik, 0, 50, 60, 400);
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
      sure: 2200,
      olaylar: [
        { ms: 700, parca: "e1", deger: 30 },
        { ms: 1500, parca: "e1", deger: 400 },
      ],
      seri: ["120", "30", "engel yok"],
      bacak: [
        [600, 4, "oran", 0],
        [1300, 4, "oran", 1],
        [2100, 4, "oran", 0],
      ],
    },
  },
  {
    id: "akilli-aydinlatma",
    ad: cev("Akıllı aydınlatma"),
    gorev: cev(
      "Hareket sensörünü seçip hareketi aç, sonra ortam ışığını değiştir. Lamba yalnız karanlıkta ve hareket varken yanar.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-gece-lambasi",
    devre: kur(
      `${KART}
       i1 pir 220 60 0
       r1 direnc 360 60 220
       d1 led 460 60 0 sari
       l1 ldr 460 460 20
       r2 direnc 600 460 10000`,
      "u1.5v-i1.a u1.4-i1.o u1.gnd2-i1.b u1.9-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.5v-l1.a l1.b-r2.a l1.b-u1.A0 r2.b-u1.gnd",
    ),
    uygulama: {
      olcut: [
        cev("Aydınlıkta hareket olsa da lamba yanmaz."),
        cev("Karanlıkta hareket görülünce yanar."),
        cev("Hareket bitince hemen değil, 2 saniye sonra söner."),
      ],
      ipuclari: [
        cev("İki koşul birden gerekir: && kullan."),
        cev("Son hareketin zamanını millis ile sakla ve geçen süreye bak."),
      ],
      beklenen: cev(
        "Işık %20 iken hareket açılınca lamba yanar; kapatınca 2 saniye daha yanar. Işık %90 iken hiç yanmaz.",
      ),
    },
    kod: kod(`
const int HAREKET = 4;
const int LAMBA = 9;
const int KARANLIK = 700;      // bunun altı karanlık sayılır
const unsigned long SURE = 2000;

unsigned long sonHareket = 0;
bool goruldu = false;

void setup() {
  pinMode(HAREKET, INPUT);
  pinMode(LAMBA, OUTPUT);
}

void loop() {
  bool karanlik = analogRead(A0) < KARANLIK;

  if (karanlik && digitalRead(HAREKET) == HIGH) {
    sonHareket = millis();
    goruldu = true;
  }
  if (millis() - sonHareket >= SURE) {
    goruldu = false;
  }

  digitalWrite(LAMBA, goruldu);
  delay(20);
}`),
    dene: {
      sure: 5200,
      olaylar: [
        { ms: 500, parca: "i1", deger: 1 },
        { ms: 1000, parca: "i1", deger: 0 },
        { ms: 3500, parca: "l1", deger: 90 },
        { ms: 4000, parca: "i1", deger: 1 },
      ],
      bacak: [
        [400, 9, "oran", 0],
        [900, 9, "oran", 1],
        [2500, 9, "oran", 1],
        [3400, 9, "oran", 0],
        [5000, 9, "oran", 0],
      ],
    },
  },
  {
    id: "motor-hizi",
    ad: cev("DC motor hız denetimi"),
    gorev: cev(
      "Potansiyometreyi çevir: motorun hızı değişir. Diyodu kaldır ve bulgular bölümünde ne yazdığını oku.",
    ),
    grup: "arduino",
    ders: "elektronik.e03-transistor",
    devre: kur(
      `${KART}
       n1 motor 460 40
       y1 diyot 460 120
       q1 transistor 340 80
       r1 direnc 220 100 1000
       v1 pot 460 460 50`,
      "u1.9-r1.a r1.b-q1.b q1.e-u1.gnd2 q1.k-n1.a n1.b-u1.5v y1.a-q1.k y1.b-u1.5v u1.gnd-v1.a u1.5v-v1.b v1.o-u1.A0",
    ),
    uygulama: {
      olcut: [
        cev("Motor kart bacağından değil, transistör üzerinden beslenir."),
        cev(
          "Potansiyometre sıfırdayken motor durur, sondayken en hızlı döner.",
        ),
      ],
      ipuclari: [
        cev("analogRead 0–1023, analogWrite 0–255 arasındadır; map ile çevir."),
        cev("PWM yalnız 3, 5, 6, 9, 10 ve 11 numaralı bacaklarda vardır."),
      ],
      beklenen: cev(
        "Potansiyometre ortadayken motorun ortalama gerilimi 5 V’un yaklaşık yarısıdır; ölçü aletiyle motorun iki ucundan ölç.",
      ),
    },
    kod: kod(`
const int MOTOR = 9;

void setup() {
  pinMode(MOTOR, OUTPUT);
}

void loop() {
  int okuma = analogRead(A0);
  int hiz = map(okuma, 0, 1023, 0, 255);
  analogWrite(MOTOR, hiz);
  delay(20);
}`),
    dene: {
      sure: 1500,
      olaylar: [
        { ms: 500, parca: "v1", deger: 0 },
        { ms: 1000, parca: "v1", deger: 100 },
      ],
      bacak: [
        [400, 9, "oran", 127 / 255],
        [900, 9, "oran", 0],
        [1400, 9, "oran", 1],
      ],
    },
  },
  {
    id: "role-lamba",
    ad: cev("Röle ile ayrı bir devreyi açmak"),
    gorev: cev(
      "9 voltluk lamba devresinin karta hiç kablosu yok. Butona bas: röle çeker ve lamba yanar.",
    ),
    grup: "arduino",
    ders: "elektronik.e03-transistor",
    devre: kur(
      `${KART}
       k1 role 260 40
       y1 diyot 280 160
       q1 transistor 420 120
       r1 direnc 520 140 1000
       p1 pil 440 40 9
       r2 direnc 540 40 470
       d1 led 660 40 0 sari
       b1 buton 640 240`,
      "u1.8-r1.a r1.b-q1.b q1.e-u1.gnd2 q1.k-k1.b k1.a-u1.5v y1.a-k1.b y1.b-k1.a p1.a-k1.o k1.no-r2.a r2.b-d1.a d1.b-p1.b u1.2-b1.a b1.b-u1.gnd",
    ),
    uygulama: {
      olcut: [
        cev("Lamba devresi ile kart arasında kablo yoktur."),
        cev("Buton basılıyken lamba yanar, bırakınca söner."),
      ],
      ipuclari: [
        cev(
          "Lambayı normalde kapalı uca (NC) taşırsan davranış tersine döner; dene.",
        ),
        cev(
          "Bobin 70 mA kadar ister; kart bacağı bunu veremez, transistör verir.",
        ),
      ],
      beklenen: cev(
        "Basınca röle “çekti” yazar, ortak uç normalde açık uca geçer ve LED’den yaklaşık 15 mA geçer.",
      ),
    },
    kod: kod(`
const int ROLE = 8;
const int BUTON = 2;

void setup() {
  pinMode(ROLE, OUTPUT);
  pinMode(BUTON, INPUT_PULLUP);
}

void loop() {
  bool basili = digitalRead(BUTON) == LOW;
  digitalWrite(ROLE, basili);
  delay(20);
}`),
    dene: {
      sure: 1000,
      olaylar: [{ ms: 400, parca: "b1", basili: true }],
      bacak: [
        [300, 8, "oran", 0],
        [900, 8, "oran", 1],
      ],
    },
  },
  {
    id: "sifreli-kapi",
    ad: cev("Şifreli kapı"),
    gorev: cev(
      "Seri monitöre 2580 yazıp gönder. Doğru şifrede kapı açılır, 3 saniye sonra kapanır. Üç yanlışta sistem 5 saniye beklemeye geçer.",
    ),
    grup: "arduino",
    ders: "elektronik.e05-seri-monitor",
    devre: kur(
      `${KART}
       m1 servo 220 60
       r1 direnc 380 60 220
       d1 led 480 60 0 yesil
       r2 direnc 380 140 220
       d2 led 480 140 0 kirmizi`,
      "u1.9-m1.s u1.5v-m1.a u1.gnd2-m1.b u1.7-r1.a r1.b-d1.a d1.b-u1.gnd2 u1.6-r2.a r2.b-d2.a d2.b-u1.gnd2",
    ),
    uygulama: {
      olcut: [
        cev(
          "Doğru şifre kapıyı açar; kapı süre dolunca kendiliğinden kapanır.",
        ),
        cev("Yanlış şifre kapıyı açmaz ve kalan hak yazılır."),
        cev("Üç yanlıştan sonra doğru şifre de bir süre kabul edilmez."),
      ],
      ipuclari: [
        cev(
          "Gelen satırı Serial.readStringUntil('\\n') ile oku ve trim ile temizle.",
        ),
        cev(
          "Beklemeyi delay ile değil millis ile say; yoksa bu sırada yazılanlar birikir.",
        ),
      ],
      beklenen: cev(
        "Servo kapalıyken 0°, açıkken 90° gösterir. Şifre programın içinde yazılıdır; gerçek bir kilitte bu yeterince güvenli değildir.",
      ),
    },
    kod: kod(`
#include <Servo.h>

const String SIFRE = "2580";
const int YESIL = 7;
const int KIRMIZI = 6;

Servo kilit;
int yanlis = 0;
bool acik = false;
unsigned long acilis = 0;
unsigned long kilitSonu = 0;

void kapi(bool ac) {
  acik = ac;
  acilis = millis();
  kilit.write(ac ? 90 : 0);
  digitalWrite(YESIL, ac);
  digitalWrite(KIRMIZI, !ac);
}

void setup() {
  kilit.attach(9);
  pinMode(YESIL, OUTPUT);
  pinMode(KIRMIZI, OUTPUT);
  Serial.begin(9600);
  kapi(false);
  Serial.println("Sifreyi yaz:");
}

void loop() {
  if (acik && millis() - acilis >= 3000) {
    kapi(false);
    Serial.println("Kapi kapandi");
  }
  if (Serial.available() == 0) {
    return;
  }

  String gelen = Serial.readStringUntil('\\n');
  gelen.trim();
  if (millis() < kilitSonu) {
    Serial.println("Bekle");
  } else if (gelen == SIFRE) {
    yanlis = 0;
    kapi(true);
    Serial.println("Kapi acildi");
  } else {
    yanlis++;
    if (yanlis == 3) {
      yanlis = 0;
      kilitSonu = millis() + 5000;
      Serial.println("Uc yanlis: 5 saniye bekle");
    } else {
      Serial.print("Yanlis, kalan hak: ");
      Serial.println(3 - yanlis);
    }
  }
}`),
    dene: {
      sure: 6500,
      olaylar: [
        { ms: 300, seri: "1111\n" },
        { ms: 600, seri: "2580\n" },
        { ms: 4000, seri: "1\n" },
        { ms: 4300, seri: "2\n" },
        { ms: 4600, seri: "3\n" },
        { ms: 5000, seri: "2580\n" },
      ],
      seri: [
        "Sifreyi yaz:",
        "Yanlis, kalan hak: 2",
        "Kapi acildi",
        "Kapi kapandi",
        "Uc yanlis: 5 saniye bekle",
        "Bekle",
      ],
      bacak: [
        [500, 9, "aci", 0],
        [1500, 9, "aci", 90],
        [3900, 9, "aci", 0],
        [6000, 9, "aci", 0],
      ],
    },
  },
  {
    id: "robot-el-tutus",
    ad: cev("Robot el: tutuş hareketleri"),
    gorev: cev(
      "Seri monitörden bir harf gönder: a açık el, y yumruk, k kıskaç, i işaret (başparmak yukarı). İki servo birbirinden bağımsız gider.",
    ),
    grup: "arduino",
    ders: "elektronik.e06-robot-el",
    devre: kur(
      `${KART}
       m1 servo 220 60
       m2 servo 400 60`,
      "u1.10-m1.s u1.5v-m1.a u1.gnd2-m1.b u1.9-m2.s u1.5v-m2.a u1.gnd-m2.b",
    ),
    uygulama: {
      olcut: [
        cev("Her tutuşta başparmak ve parmaklar kendi açısına gider."),
        cev("El bir tutuştan ötekine birden değil, adım adım geçer."),
        cev("Bilinmeyen bir harf eli hareket ettirmez."),
      ],
      ipuclari: [
        cev("Her servo için bir hedef açı ve bir şimdiki açı sakla."),
        cev(
          "Yeni bir tutuş eklemek için hedefSec içine bir satır yaz: örneğin bardak tutuşu için 110 ve 130.",
        ),
      ],
      beklenen: cev(
        "y gönderince iki kapanma da %100’e yaklaşır; k gönderince başparmak ile parmaklar yarıda buluşur; i gönderince parmaklar kapanır, başparmak açık kalır.",
      ),
    },
    kod: kod(`
#include <Servo.h>

Servo basparmak;
Servo parmaklar;

int basHedef = 0;
int parmakHedef = 0;
int basAci = 0;
int parmakAci = 0;

void hedefSec(char tutus) {
  if (tutus == 'a') {          // açık el
    basHedef = 0;
    parmakHedef = 0;
  } else if (tutus == 'y') {   // yumruk
    basHedef = 180;
    parmakHedef = 180;
  } else if (tutus == 'k') {   // kıskaç: uçlar buluşur
    basHedef = 100;
    parmakHedef = 90;
  } else if (tutus == 'i') {   // işaret: başparmak yukarıda
    basHedef = 0;
    parmakHedef = 180;
  } else {
    return;
  }
  Serial.print("Tutus: ");
  Serial.println(tutus);
}

// Şimdiki açıyı hedefe en çok üç derece yaklaştırır.
int yaklas(int simdi, int hedef) {
  if (simdi < hedef) {
    return min(simdi + 3, hedef);
  }
  return max(simdi - 3, hedef);
}

void setup() {
  basparmak.attach(10);
  parmaklar.attach(9);
  Serial.begin(9600);
}

void loop() {
  if (Serial.available() > 0) {
    hedefSec(Serial.read());
  }
  basAci = yaklas(basAci, basHedef);
  parmakAci = yaklas(parmakAci, parmakHedef);
  basparmak.write(basAci);
  parmaklar.write(parmakAci);
  delay(15);
}`),
    dene: {
      sure: 5000,
      olaylar: [
        { ms: 200, seri: "y" },
        { ms: 1600, seri: "k" },
        { ms: 2700, seri: "i" },
        { ms: 3900, seri: "x" },
      ],
      seri: ["Tutus: y", "Tutus: k", "Tutus: i"],
      bacak: [
        [100, 9, "aci", 0],
        [1500, 9, "aci", 180],
        [1500, 10, "aci", 180],
        [2600, 9, "aci", 90],
        [2600, 10, "aci", 100],
        [3800, 9, "aci", 180],
        [3800, 10, "aci", 0],
        [4900, 10, "aci", 0],
      ],
    },
  },
];
