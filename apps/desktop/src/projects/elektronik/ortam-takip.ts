/** Bitirme projesi Elektronik 2 · Sensörlü ortam takip sistemi · Orta (0.9.8). */
import { dil, ornek } from "../../lessons/elektronik/ortak.ts";
import { dersler, satirlar } from "../kosu/kur.ts";
import type { ArduinoDegerlendirme, Kontrol } from "../kosu/tanim.ts";
import type { ProjectContent } from "../types.ts";

/** Alarm açıkken: kırmızı LED ve zil; kapalıyken yeşil LED. */
const alarm = (ms: number, acik: boolean, gereksinim: string): Kontrol[] => [
  {
    ms,
    yer: "d1",
    alan: "yanik",
    deger: acik ? 1 : 0,
    gereksinim,
    ad: `Alarm LED’i ${acik ? "yanmalıydı" : "sönük olmalıydı"}`,
  },
  {
    ms,
    yer: "d2",
    alan: "yanik",
    deger: acik ? 0 : 1,
    gereksinim,
    ad: `Yeşil LED ${acik ? "sönük olmalıydı" : "yanmalıydı"}`,
  },
  {
    ms,
    yer: 8,
    alan: "ses",
    deger: acik ? [900, 1100] : 0,
    gereksinim,
    ad: acik ? "Zil 1000 Hz çalmalıydı" : "Zil susmalıydı",
  },
];
const lamba = (ms: number, acik: boolean): Kontrol => ({
  ms,
  yer: "d3",
  alan: "yanik",
  deger: acik ? 1 : 0,
  gereksinim: "g4",
  ad: `Lamba ${acik ? "yanmalıydı" : "sönük olmalıydı"}`,
});
const sicak = (ms: number, deger: number) => ({ ms, parca: "t1", deger });
const isik = (ms: number, deger: number) => ({ ms, parca: "l1", deger });
const s = (metin: string) => ({ metin, gereksinim: "g1" });

const evaluation: ArduinoDegerlendirme = {
  tur: "arduino",
  sahne: "proje-ortam",
  senaryolar: [
    {
      id: "normal-gun",
      baslik: "Normal bir gün",
      grup: "normal",
      gizli: false,
      olan: "Ortam 24 °C ve aydınlık. Üç saniye izlenir.",
      sure: 3300,
      kontroller: [...alarm(1500, false, "g2"), lamba(1500, false)],
      seri: [
        s("Sicaklik: 24 C, Isik: aydinlik"),
        s("Sicaklik: 24 C, Isik: aydinlik"),
        s("Sicaklik: 24 C, Isik: aydinlik"),
      ],
    },
    {
      id: "isinma",
      baslik: "Ortam ısınıyor",
      grup: "normal",
      gizli: false,
      olan: "1,5. saniyede sıcaklık 35 °C olur, 4. saniyede 22 °C’ye iner.",
      sure: 5500,
      olaylar: [sicak(1500, 35), sicak(4000, 22)],
      kontroller: [
        ...alarm(1300, false, "g2"),
        ...alarm(1900, true, "g2"),
        ...alarm(3800, true, "g2"),
        ...alarm(4500, false, "g2"),
      ],
      seri: [s("Sicaklik: 24 C"), s("Sicaklik: 35 C"), s("Sicaklik: 22 C")],
    },
    {
      id: "aksam",
      baslik: "Akşam oluyor",
      grup: "normal",
      gizli: false,
      olan: "1,5. saniyede ortam ışığı %10’a düşer.",
      sure: 3300,
      olaylar: [isik(1500, 10)],
      kontroller: [lamba(1300, false), lamba(1900, true)],
      seri: [s("Isik: aydinlik"), s("Isik: karanlik")],
    },
    {
      id: "esikte-gezinme",
      baslik: "Eşik çevresinde gezinen sıcaklık",
      grup: "sınır",
      gizli: true,
      olan: "",
      sure: 7000,
      olaylar: [
        sicak(1000, 29),
        sicak(2000, 31),
        sicak(3000, 29),
        sicak(4500, 26),
        sicak(5500, 29),
      ],
      kontroller: [
        ...alarm(1800, false, "g3"),
        ...alarm(2600, true, "g3"),
        ...alarm(4200, true, "g3"),
        ...alarm(5200, false, "g3"),
        ...alarm(6500, false, "g3"),
      ],
    },
    {
      id: "hizli-tepki",
      baslik: "Rapor arasında gelen alarm",
      grup: "sınır",
      gizli: true,
      olan: "",
      sure: 3300,
      olaylar: [sicak(2100, 40), isik(2100, 5)],
      kontroller: [
        ...alarm(2450, true, "g5"),
        { ...lamba(2450, true), gereksinim: "g5" },
      ],
    },
    {
      id: "soguk",
      baslik: "Sıfırın altı",
      grup: "sınır",
      gizli: true,
      olan: "",
      sure: 2300,
      olaylar: [sicak(300, -5)],
      kontroller: alarm(1800, false, "g2"),
      seri: [s("Sicaklik: -5 C")],
    },
  ],
};

export const PROJECT: ProjectContent = {
  id: "elektronik.proje.ortam-takip",
  version: 1,
  language: "arduino",
  duration: "2–3 saat",
  scenario:
    "Küçük bir serada bitkiler iki kez aşırı ısındı ve kimse fark etmedi. Sahibi ucuz bir uyarı düzeneği istiyor: sıcaklık yükselince ses ve ışık versin, hava kararınca küçük lambayı yaksın, ölçümleri de düzenli olarak bilgisayara yazsın.",
  problem: [
    "Devre hazır: sıcaklık sensörü (TMP36) A0’da, ışık sensörü 10 kΩ dirençle A1’de.",
    "Sıcaklık 30 °C’ye ulaşınca alarmı aç: 13’teki kırmızı LED yanar, 8’deki zil 1000 Hz çalar, 12’deki yeşil LED söner. Alarm, sıcaklık 28 °C’nin altına inene kadar sürer.",
    "Işık okuması 300’ün altındaysa 9’daki lambayı yak. Her saniye bir rapor satırı yaz; alarm raporu beklemeden tepki versin.",
  ],
  goals: [
    "Analog okumayı birime çevirmek",
    "Açma ve kapatma için iki ayrı eşik kullanmak",
    "millis ile iki işi birlikte yürütmek",
  ],
  io: {
    inputs: [
      "A0: TMP36. Gerilim = 0,5 V + derece × 0,01 V",
      "A1: ışık arttıkça büyüyen değer",
    ],
    outputs: [
      "Kırmızı LED 13, yeşil LED 12, lamba 9, zil 8",
      "Seri monitör, 9600: Sicaklik: 24 C, Isik: aydinlik ya da karanlik",
    ],
  },
  layoutTitle: "Eşikler",
  layout: {
    head: ["Ölçüm", "Aç", "Kapat"],
    rows: [
      ["Sıcaklık alarmı", "30 °C ve üstü", "28 °C’nin altı"],
      ["Lamba", "A1 < 300", "A1 ≥ 300"],
      ["Rapor", "her 1000 ms", "—"],
    ],
  },
  allowed: [
    "Seri monitöre Türkçe harf yazma; gerçek kartın seri monitörü onları çoğu zaman bozuk gösterir.",
    "Derece en yakın tam sayıya yuvarlanır. İlk rapor ilk saniye içinde gelir.",
  ],
  finish: "Program durmaz; ölçüm ve rapor sürer.",
  starter: satirlar(`
const int SICAKLIK = A0;
const int ISIK = A1;
const int ALARM_LED = 13;
const int NORMAL_LED = 12;
const int LAMBA = 9;
const int ZIL = 8;

float dereceOku() {
  // analogRead değerini önce gerilime, sonra dereceye çevir.
  return 0;
}

void setup() {
  pinMode(ALARM_LED, OUTPUT);
  pinMode(NORMAL_LED, OUTPUT);
  pinMode(LAMBA, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  float derece = dereceOku();
  // 1. Alarm durumunu güncelle ve göster.
  // 2. Işığa göre lambayı yak.
  // 3. Bir saniye dolduysa rapor yaz.
}
`),
  requirements: [
    {
      id: "g1",
      text: "Rapor her saniye, doğru derece ve ışık durumuyla yazılır.",
    },
    {
      id: "g2",
      text: "Alarm 30 °C ve üstünde LED’lerle zili birlikte değiştirir, soğuyunca kapanır.",
    },
    {
      id: "g3",
      text: "Alarm 28–30 °C arasında titremez; önceki durumunu korur.",
    },
    { id: "g4", text: "Lamba karanlıkta yanar, aydınlıkta söner." },
    {
      id: "g5",
      text: "Alarm ve lamba, raporun saniyesini beklemeden tepki verir.",
    },
  ],
  milestones: [
    {
      title: "1. Ölçüm",
      text: "Dereceyi hesapla ve seri monitöre yaz.",
      requirements: ["g1"],
    },
    {
      title: "2. Alarm ve lamba",
      text: "Eşikleri uygula.",
      requirements: ["g2", "g4"],
    },
    {
      title: "3. Dayanıklılık",
      text: "İkinci eşiği ve millis’i ekle.",
      requirements: ["g3", "g5"],
    },
  ],
  examples: [
    {
      title: "Örnek: ısınma",
      table: {
        head: ["Sıcaklık", "Alarm", "Neden"],
        rows: [
          ["24 °C", "kapalı", "30’un altında"],
          ["31 °C", "açık", "30’a ulaştı"],
          ["29 °C", "açık", "28’in altına inmedi"],
          ["26 °C", "kapalı", "28’in altında"],
          ["29 °C", "kapalı", "30’a ulaşmadı"],
        ],
      },
    },
  ],
  related: dersler(
    ["elektronik.e05-analog-giris", "Analog giriş ve map"],
    ["elektronik.e06-sicaklik", "Sanal sıcaklık sensörü"],
    ["elektronik.e06-gece-lambasi", "Karanlıkta yanan lamba"],
    ["elektronik.e06-millis", "millis ile beklemeden çalışma"],
    ["elektronik.e05-seri-monitor", "Seri monitör"],
  ),
  mistakes: [
    {
      wrong: "float volt = okunan * 5 / 1023;",
      why: "okunan ile 5 int’tir; bölme tam sayı yapılır ve gerilim 0, 1, 2… olur. 5.0 yaz.",
    },
    {
      wrong: "alarm = derece >= 30;",
      why: "Sıcaklık 30 çevresinde gezinince alarm sürekli açılıp kapanır. Kapatmak için ayrı eşik gerekir.",
    },
    {
      wrong: "loop sonunda delay(1000)",
      why: "Rapor doğru görünür ama alarm bir saniyeye kadar geç kalır. Rapor zamanını millis ile tut.",
    },
    {
      wrong: "(int)(derece + 0.5)",
      why: "Eksi derecelerde yanlış yuvarlar: -4,6 için -4 verir. round kullan.",
    },
  ],
  help: {
    hint: "Alarmın açık olup olmadığını bir değişkende sakla. Kararı yalnız ölçüme değil, bu değişkene de bakarak ver.",
    concept: [
      "İki eşikli karar (histerezis): açma sınırı kapatma sınırından yüksektir. Aradaki bölgede hiçbir şey değişmez.",
      "millis() - sonRapor >= 1000 bekletmez; süre dolmadıysa loop ölçmeyi sürdürür.",
    ],
    lessonsNote:
      "Derece hesabı için sıcaklık sensörü, zamanlama için millis dersine bak.",
    algorithm: [
      "Gerilimi 5.0 / 1023 ile bul; 0,5 çıkar, 100 ile çarp.",
      "Derece 30 ve üstüyse alarmı aç; 28’in altındaysa kapat; aradaysa dokunma.",
      "LED’leri ve zili alarm değişkenine göre ayarla.",
      "Işık 300’ün altındaysa lambayı yak.",
      "Son rapordan bu yana 1000 ms geçtiyse satırı yaz.",
    ],
    pseudocode: [
      "alarm = yanlış; sonRapor = 0",
      "loop:",
      "  derece = (A0 * 5.0 / 1023 - 0.5) * 100",
      "  derece >= 30: alarm = doğru",
      "  değilse derece < 28: alarm = yanlış",
      "  LED ve zil = alarm",
      "  karanlik = A1 < 300; lamba = karanlik",
      "  millis - sonRapor >= 1000: raporu yaz, sonRapor = millis",
    ],
    solution: satirlar(`
const int SICAKLIK = A0;
const int ISIK = A1;
const int ALARM_LED = 13;
const int NORMAL_LED = 12;
const int LAMBA = 9;
const int ZIL = 8;

const float ALARM_AC = 30.0;
const float ALARM_KAPAT = 28.0;
const int KARANLIK = 300;
const unsigned long RAPOR_ARALIGI = 1000;

bool alarm = false;
unsigned long sonRapor = 0;

float dereceOku() {
  float volt = analogRead(SICAKLIK) * 5.0 / 1023.0;
  return (volt - 0.5) * 100.0;
}

void alarmiGoster() {
  digitalWrite(ALARM_LED, alarm);
  digitalWrite(NORMAL_LED, !alarm);
  if (alarm) {
    tone(ZIL, 1000);
  } else {
    noTone(ZIL);
  }
}

void setup() {
  pinMode(ALARM_LED, OUTPUT);
  pinMode(NORMAL_LED, OUTPUT);
  pinMode(LAMBA, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  float derece = dereceOku();
  if (derece >= ALARM_AC) {
    alarm = true;
  } else if (derece < ALARM_KAPAT) {
    alarm = false;
  }
  alarmiGoster();

  bool karanlik = analogRead(ISIK) < KARANLIK;
  digitalWrite(LAMBA, karanlik);

  if (millis() - sonRapor >= RAPOR_ARALIGI) {
    sonRapor = millis();
    Serial.print("Sicaklik: ");
    Serial.print((int)round(derece));
    Serial.print(" C, Isik: ");
    Serial.println(karanlik ? "karanlik" : "aydinlik");
  }
  delay(20);
}
`),
    explained: [
      {
        line: 8,
        text: "Açma ve kapatma eşiği ayrıdır; aradaki iki derece titremeyi önler.",
      },
      {
        line: 13,
        text: "Alarm durumu loop dışında durur, yoksa her turda unutulurdu.",
      },
      {
        line: 17,
        text: "0–1023 arasındaki okuma 0–5 V’a çevrilir. 5.0 yazmak bölmeyi ondalıklı yapar.",
      },
      {
        line: 18,
        text: "TMP36, 0 °C’de 0,5 V verir ve her derecede 0,01 V artar.",
      },
      { line: 42, text: "İki koşul da tutmazsa alarm önceki değerinde kalır." },
      {
        line: 50,
        text: "Rapor yalnız süresi dolunca yazılır. Ölçüm her turda yapıldığı için alarm beklemez.",
      },
      {
        line: 53,
        text: "round en yakın sayıya yuvarlar; eksi derecede de doğrudur.",
      },
      {
        line: 57,
        text: "Kısa bekleme sensörü saniyede 50 kez okumaya yeter, tepkiyi geciktirmez.",
      },
    ],
  },
  sources: [
    dil("functions/analog-io/analogRead", "analogRead"),
    dil("functions/time/millis", "millis"),
    dil("functions/advanced-io/tone", "tone"),
    ornek("digital/BlinkWithoutDelay", "Beklemeden yanıp sönme"),
  ],
  evaluation,
};
