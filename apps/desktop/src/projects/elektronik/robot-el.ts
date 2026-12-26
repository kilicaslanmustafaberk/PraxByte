/** Bitirme projesi Elektronik 3 · İki servolu robot el · Zor (0.9.8). Eğitim amaçlı mekanik benzetimdir. */
import { dil, ornek } from "../../lessons/elektronik/ortak.ts";
import { dersler, satirlar } from "../kosu/kur.ts";
import type { ArduinoDegerlendirme, Kontrol } from "../kosu/tanim.ts";
import type { ProjectContent } from "../types.ts";

const aci = (
  ms: number,
  yer: 9 | 10,
  deger: number,
  gereksinim: string,
  pay = 3,
): Kontrol => ({
  ms,
  yer,
  alan: "aci",
  deger: [deger - pay, deger + pay],
  gereksinim,
  ad: `${yer === 9 ? "Parmaklar" : "Başparmak"} ${deger} derecede olmalıydı`,
});
const parmak = (ms: number, deger: number) => ({ ms, parca: "v1", deger });
const bas = (ms: number, deger: number) => ({ ms, parca: "v2", deger });
const acil = (ms: number, basili: boolean) => ({ ms, parca: "b1", basili });
const yumusak = { yerler: [9, 10], enCok: 4, sonra: 150, gereksinim: "g3" };

const evaluation: ArduinoDegerlendirme = {
  tur: "arduino",
  sahne: "proje-robot-el",
  senaryolar: [
    {
      id: "tut-birak",
      baslik: "Tut ve bırak",
      grup: "normal",
      gizli: false,
      olan: "0,5. saniyede iki düğme sonuna kadar açılır; 4. saniyede sıfırlanır.",
      sure: 7000,
      olaylar: [parmak(500, 100), bas(500, 100), parmak(4000, 0), bas(4000, 0)],
      kontroller: [
        aci(400, 9, 20, "g1"),
        aci(400, 10, 30, "g1"),
        aci(3800, 9, 120, "g1"),
        aci(3800, 10, 100, "g1"),
        aci(6900, 9, 20, "g1"),
        aci(6900, 10, 30, "g1"),
      ],
      yumusak,
    },
    {
      id: "ayri-girisler",
      baslik: "Yalnız parmaklar hareket ediyor",
      grup: "normal",
      gizli: false,
      olan: "0,5. saniyede yalnız A0’daki düğme yarıya getirilir.",
      sure: 3000,
      olaylar: [parmak(500, 50)],
      kontroller: [aci(2800, 9, 70, "g2"), aci(2800, 10, 30, "g2")],
      yumusak,
      seri: [
        { metin: "Parmaklar: 20, Basparmak: 30", gereksinim: "g5" },
        { metin: "Basparmak: 30", gereksinim: "g5" },
      ],
    },
    {
      id: "acil-durum",
      baslik: "Acil butonu",
      grup: "sınır",
      gizli: false,
      olan: "El kapanır. 3. saniyede acil butonuna basılır, 6. saniyede bırakılır.",
      sure: 9000,
      olaylar: [
        parmak(300, 100),
        bas(300, 100),
        acil(3000, true),
        acil(6000, false),
      ],
      kontroller: [
        aci(2900, 9, 120, "g4"),
        aci(5900, 9, 20, "g4"),
        aci(5900, 10, 30, "g4"),
        aci(8800, 9, 120, "g4"),
      ],
      yumusak,
      seri: [{ metin: "ACIL", gereksinim: "g5" }],
    },
    {
      id: "hareket-sirasinda-acil",
      baslik: "Hareket sürerken acil durum",
      grup: "sınır",
      gizli: true,
      olan: "",
      sure: 4000,
      olaylar: [parmak(300, 100), bas(300, 100), acil(700, true)],
      kontroller: [aci(3700, 9, 20, "g4"), aci(3700, 10, 30, "g4")],
      yumusak: { ...yumusak, gereksinim: "g4" },
    },
    {
      id: "yon-degistirme",
      baslik: "Yolun ortasında yön değişimi",
      grup: "sınır",
      gizli: true,
      olan: "",
      sure: 4500,
      olaylar: [parmak(300, 100), parmak(800, 0), bas(800, 100), bas(2500, 50)],
      kontroller: [aci(4300, 9, 20, "g3"), aci(4300, 10, 65, "g3")],
      yumusak,
    },
    {
      id: "rapor-sikligi",
      baslik: "Raporun sıklığı",
      grup: "normal",
      gizli: true,
      olan: "",
      sure: 2200,
      seri: Array.from({ length: 4 }, () => ({
        metin: "Parmaklar: 20, Basparmak: 30\n",
        gereksinim: "g5",
      })),
      seriYok: [
        {
          metin: "ACIL",
          gereksinim: "g5",
          neden: "Butona basılmadan ACIL yazıldı.",
        },
      ],
    },
  ],
};

export const PROJECT: ProjectContent = {
  id: "elektronik.proje.robot-el",
  version: 1,
  language: "arduino",
  duration: "3–5 saat",
  scenario:
    "Üniversitede bir öğrenci topluluğu, tanıtım gününde ziyaretçilerin düğmelerle oynatabileceği iki servolu bir robot el sergilemek istiyor. İlk denemede el bir anda kapanıp ipleri kopardı. Senden önce benzetimde yumuşak hareket eden, sınırlarını aşmayan ve tek düğmeyle açılan bir denetim programı istiyorlar. Bu proje eğitim amaçlı bir mekanik benzetimdir; tıbbi bir aygıtı denetlemek için kullanılmaz.",
  problem: [
    "Devre hazır: 9’daki servo dört parmağı, 10’daki servo başparmağı çeker. A0’daki düğme parmakların, A1’deki düğme başparmağın hedefini verir.",
    "Düğmenin bütün aralığını o eklemin izinli açısına çevir. Servo hedefe 20 ms’de en çok 2 derece yaklaşsın.",
    "Acil butonu (2) basılıyken düğmeler dikkate alınmaz ve el aynı yumuşaklıkla açılır. Bırakılınca düğmelere geri dönülür. Her 500 ms’de açıları yaz; acil durum başlarken bir kez ACIL yaz.",
  ],
  goals: [
    "Girişi güvenli bir çıkış aralığına çevirmek",
    "Hedef ile şimdiki değeri ayırmak",
    "Öncelikli bir güvenlik durumu eklemek",
  ],
  io: {
    inputs: [
      "A0 ve A1: 0–1023",
      "Acil butonu (2): INPUT_PULLUP, basılıyken LOW",
    ],
    outputs: [
      "Servo 9 (parmaklar) ve servo 10 (başparmak)",
      "Seri monitör, 9600: Parmaklar: 70, Basparmak: 45",
    ],
  },
  layoutTitle: "Açı sınırları",
  layout: {
    head: ["Eklem", "Açık", "Kapalı", "Hız"],
    rows: [
      ["Parmaklar (9)", "20°", "120°", "20 ms’de en çok 2°"],
      ["Başparmak (10)", "30°", "100°", "20 ms’de en çok 2°"],
    ],
  },
  allowed: [
    "Servo.h kullanılır. Devrenin bağlantıları değişmez.",
    "Program açılırken el açık konumda başlar.",
    "Gerçek servolar kartın 5 V’undan değil, ayrı bir kaynaktan beslenir ve GND’leri birleştirilir. Benzetimde bu akım sınırı uyarı olarak gösterilir.",
  ],
  finish: "Program durmaz; düğmeleri ve butonu izlemeyi sürdürür.",
  starter: satirlar(`
#include <Servo.h>

const int PARMAK_DUGMESI = A0;
const int BAS_DUGMESI = A1;
const int ACIL = 2;

Servo parmaklar;
Servo basparmak;

int parmakAcisi = 20;
int basAcisi = 30;

void setup() {
  parmaklar.attach(9);
  basparmak.attach(10);
  parmaklar.write(parmakAcisi);
  basparmak.write(basAcisi);
  pinMode(ACIL, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  // 1. Düğmeleri oku, hedef açıları bul.
  // 2. Acil butonu basılıysa hedefi değiştir.
  // 3. Şimdiki açıları hedefe birer adım yaklaştır.
  // 4. Yarım saniye dolduysa açıları yaz.
}
`),
  requirements: [
    {
      id: "g1",
      text: "Düğmenin iki ucu, eklemlerin açık ve kapalı sınırına karşılık gelir.",
    },
    { id: "g2", text: "İki servo birbirinden bağımsız hareket eder." },
    {
      id: "g3",
      text: "Hiçbir hareket sıçramaz; yön yolun ortasında değişse de yumuşak kalır.",
    },
    {
      id: "g4",
      text: "Acil butonu öncelikle işler, eli açar ve bırakılınca denetimi geri verir.",
    },
    {
      id: "g5",
      text: "Seri raporda iki açı düzenli yazılır, acil durum bir kez bildirilir.",
    },
  ],
  milestones: [
    {
      title: "1. Aralık",
      text: "map ile düğmeyi açıya çevir.",
      requirements: ["g1", "g2"],
    },
    {
      title: "2. Yumuşaklık",
      text: "Hedef ile şimdiki açıyı ayır.",
      requirements: ["g3"],
    },
    {
      title: "3. Güvenlik ve rapor",
      text: "Acil durumu ve seri raporu ekle.",
      requirements: ["g4", "g5"],
    },
  ],
  examples: [
    {
      title: "Örnek: düğme ile açı",
      table: {
        head: ["A0 düğmesi", "Parmaklar", "A1 düğmesi", "Başparmak"],
        rows: [
          ["%0", "20°", "%0", "30°"],
          ["%50", "yaklaşık 70°", "%50", "yaklaşık 65°"],
          ["%100", "120°", "%100", "100°"],
        ],
      },
    },
  ],
  related: dersler(
    ["elektronik.e06-servo", "Servo motor"],
    ["elektronik.e06-robot-el", "İki servolu robot el"],
    ["elektronik.e05-analog-giris", "Analog giriş ve map"],
    ["elektronik.e06-millis", "millis ile beklemeden çalışma"],
    ["elektronik.e06-buton-sayaci", "Buton sayacı"],
  ),
  mistakes: [
    {
      wrong: "parmaklar.write(map(okunan, 0, 1023, 20, 120));",
      why: "Hedef doğrudan yazılır ve servo sıçrar. Şimdiki açıyı ayrı tut, hedefe adım adım yaklaştır.",
    },
    {
      wrong: "for (int a = 20; a <= 120; a++) { … delay(10); }",
      why: "Hareket bitene kadar acil buton okunmaz. Her loop turunda tek adım at.",
    },
    {
      wrong: "if (hedef > aci) aci += 2;",
      why: "Hedefle arada 1 derece kalınca aşar ve titrer. Adımı kalan farkla sınırla.",
    },
    {
      wrong: "ACIL satırını her turda yazmak",
      why: "Seri monitör dolar ve program yavaşlar. Yalnız durum değişince yaz.",
    },
  ],
  help: {
    hint: "Her eklem için iki sayı tut: şimdiki açı ve hedef. Bütün kararlar hedefi değiştirsin; servoya yalnız şimdiki açı yazılsın.",
    concept: [
      "constrain(hedef - aci, -2, 2) farkı en çok iki dereceye indirir ve hedefe varınca kendiliğinden 0 olur.",
      "Acil durum ayrı bir hareket değildir; yalnız hedefi açık konuma çeker. Aynı adım fonksiyonu işi bitirir.",
      "Bir kez bildirmek için önceki durumu sakla: şimdi basılı, önceden değil.",
    ],
    lessonsNote:
      "map için analog giriş, bir kez bildirme için buton sayacı, rapor için millis dersine bak.",
    algorithm: [
      "Acil butonunu oku. Yeni basıldıysa ACIL yaz.",
      "Basılıysa hedefler açık konumdur; değilse düğmelerden map ile bulunur.",
      "Her eklemin açısını hedefe en çok 2 derece yaklaştır ve servoya yaz.",
      "500 ms dolduysa iki açıyı yaz.",
      "20 ms bekle.",
    ],
    pseudocode: [
      "adim(aci, hedef) = aci + sınırla(hedef - aci, -2, 2)",
      "loop:",
      "  acil = buton LOW",
      "  acil ve önceden değilse: ACIL yaz",
      "  h1 = acil ? 20 : map(A0, 20, 120)",
      "  h2 = acil ? 30 : map(A1, 30, 100)",
      "  açıları adim ile güncelle, servolara yaz",
      "  500 ms dolduysa rapor",
      "  delay(20)",
    ],
    solution: satirlar(`
#include <Servo.h>

const int PARMAK_DUGMESI = A0;
const int BAS_DUGMESI = A1;
const int ACIL = 2;

const int PARMAK_ACIK = 20, PARMAK_KAPALI = 120;
const int BAS_ACIK = 30, BAS_KAPALI = 100;
const int ADIM = 2;                      // 20 ms'de en çok bu kadar derece
const unsigned long RAPOR_ARALIGI = 500;

Servo parmaklar;
Servo basparmak;

int parmakAcisi = PARMAK_ACIK;
int basAcisi = BAS_ACIK;
bool oncekiAcil = false;
unsigned long sonRapor = 0;

// Açıyı hedefe en çok bir adım yaklaştırır.
int yaklas(int aci, int hedef) {
  return aci + constrain(hedef - aci, -ADIM, ADIM);
}

void setup() {
  parmaklar.attach(9);
  basparmak.attach(10);
  parmaklar.write(parmakAcisi);
  basparmak.write(basAcisi);
  pinMode(ACIL, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  bool acil = digitalRead(ACIL) == LOW;
  if (acil && !oncekiAcil) {
    Serial.println("ACIL");
  }
  oncekiAcil = acil;

  int parmakHedefi = PARMAK_ACIK;
  int basHedefi = BAS_ACIK;
  if (!acil) {
    parmakHedefi = map(analogRead(PARMAK_DUGMESI), 0, 1023, PARMAK_ACIK, PARMAK_KAPALI);
    basHedefi = map(analogRead(BAS_DUGMESI), 0, 1023, BAS_ACIK, BAS_KAPALI);
  }

  parmakAcisi = yaklas(parmakAcisi, parmakHedefi);
  basAcisi = yaklas(basAcisi, basHedefi);
  parmaklar.write(parmakAcisi);
  basparmak.write(basAcisi);

  if (millis() - sonRapor >= RAPOR_ARALIGI) {
    sonRapor = millis();
    Serial.print("Parmaklar: ");
    Serial.print(parmakAcisi);
    Serial.print(", Basparmak: ");
    Serial.println(basAcisi);
  }
  delay(20);
}
`),
    explained: [
      {
        line: 7,
        text: "Açı sınırları tek yerde durur; elin mekaniği değişirse yalnız bu iki satır değişir.",
      },
      {
        line: 15,
        text: "Şimdiki açı loop dışında saklanır; hedef ise her turda yeniden hesaplanır.",
      },
      {
        line: 22,
        text: "Fark -2 ile 2 arasına sıkıştırılır. Hedefe varınca fark 0 olur ve servo durur.",
      },
      {
        line: 36,
        text: "Yalnız basılmanın başladığı turda doğrudur; ACIL bu yüzden bir kez yazılır.",
      },
      {
        line: 41,
        text: "Güvenli konum başlangıç değeridir; düğmeler ancak acil durum yokken okunur.",
      },
      {
        line: 44,
        text: "map 0–1023 aralığını eklemin izinli açılarına çevirir; düğmeyle sınır aşılamaz.",
      },
      {
        line: 48,
        text: "Acil durumda da aynı adım kullanılır; el açılırken de sıçramaz.",
      },
      {
        line: 60,
        text: "Her turda tek adım ve 20 ms bekleme: 100 derecelik hareket yaklaşık bir saniye sürer.",
      },
    ],
  },
  sources: [
    dil("functions/math/map", "map"),
    dil("functions/math/constrain", "constrain"),
    {
      title: "Arduino belgeleri: Servo motorlar",
      where: "Servo.write()",
      url: "https://docs.arduino.cc/learn/electronics/servo-motors/",
    },
    ornek("digital/BlinkWithoutDelay", "Beklemeden çalışma"),
  ],
  evaluation,
};
