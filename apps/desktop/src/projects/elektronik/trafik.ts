/** Bitirme projesi Elektronik 1 · Akıllı trafik lambası · Kolay (0.9.8). */
import { dil, ornek } from "../../lessons/elektronik/ortak.ts";
import { dersler, satirlar } from "../kosu/kur.ts";
import type { ArduinoDegerlendirme, Kontrol } from "../kosu/tanim.ts";
import type { ProjectContent } from "../types.ts";

const L = { ak: "d1", as: "d2", ay: "d3", yk: "d4", yy: "d5" } as const;
const AD: Record<string, string> = {
  d1: "Araç kırmızısı",
  d2: "Araç sarısı",
  d3: "Araç yeşili",
  d4: "Yaya kırmızısı",
  d5: "Yaya yeşili",
};
/** O anda yalnız verilen lambalar yanmalı. */
const yanan = (ms: number, gereksinim: string, ...l: string[]): Kontrol[] =>
  Object.values(L).map((yer) => ({
    ms,
    yer,
    alan: "yanik",
    deger: l.includes(yer) ? 1 : 0,
    gereksinim,
    ad: `${AD[yer]} ${l.includes(yer) ? "yanmalıydı" : "sönük olmalıydı"}`,
  }));
const bas = (ms: number, sure = 200) => [
  { ms, parca: "b1", basili: true },
  { ms: ms + sure, parca: "b1", basili: false },
];

const evaluation: ArduinoDegerlendirme = {
  tur: "arduino",
  sahne: "proje-trafik",
  senaryolar: [
    {
      id: "bekleme",
      baslik: "Butona basılmıyor",
      grup: "normal",
      gizli: false,
      olan: "Altı saniye boyunca hiçbir şeye dokunulmaz.",
      sure: 6000,
      kontroller: [
        ...yanan(500, "g1", L.ay, L.yk),
        ...yanan(5500, "g1", L.ay, L.yk),
      ],
    },
    {
      id: "gecis",
      baslik: "Bir yaya geçiyor",
      grup: "normal",
      gizli: false,
      olan: "1. saniyede butona kısaca basılır.",
      sure: 9000,
      olaylar: bas(1000),
      kontroller: [
        ...yanan(800, "g1", L.ay, L.yk),
        ...yanan(1300, "g2", L.as, L.yk),
        ...yanan(2700, "g2", L.as, L.yk),
        ...yanan(3500, "g3", L.ak, L.yy),
        ...yanan(6500, "g3", L.ak, L.yy),
        ...yanan(7600, "g4", L.ay, L.yk),
      ],
    },
    {
      id: "iki-yaya",
      baslik: "İkinci yaya",
      grup: "normal",
      gizli: true,
      olan: "",
      sure: 17000,
      olaylar: [...bas(500), ...bas(9000)],
      kontroller: [
        ...yanan(8500, "g4", L.ay, L.yk),
        ...yanan(10000, "g5", L.as, L.yk),
        ...yanan(13000, "g5", L.ak, L.yy),
        ...yanan(16000, "g5", L.ay, L.yk),
      ],
    },
    {
      id: "cok-kisa-basis",
      baslik: "Çok kısa basış",
      grup: "sınır",
      gizli: true,
      olan: "",
      sure: 5000,
      olaylar: bas(2000, 60),
      kontroller: [
        ...yanan(3000, "g5", L.as, L.yk),
        ...yanan(4600, "g3", L.ak, L.yy),
      ],
    },
    {
      id: "basili-tutma",
      baslik: "Buton basılı kalıyor",
      grup: "sınır",
      gizli: true,
      olan: "",
      sure: 5000,
      olaylar: bas(500, 4400),
      kontroller: [
        ...yanan(1500, "g2", L.as, L.yk),
        ...yanan(4500, "g3", L.ak, L.yy),
      ],
    },
  ],
};

export const PROJECT: ProjectContent = {
  id: "elektronik.proje.trafik",
  version: 1,
  language: "arduino",
  duration: "60–90 dakika",
  scenario:
    "Bir okulun önünden geçen yolda sabit süreli bir trafik lambası var. Yaya olmasa da araçları durduruyor, bu yüzden sürücüler ışığa uymamaya başlamış. Belediye, yalnız butona basılınca araçları durduran bir lamba denemek istiyor. Sen önce benzetimdeki örneğini yapacaksın.",
  problem: [
    "Devre hazır: üç LED araçlar, iki LED yayalar için. Buton 2 numaralı bacakla GND arasında, dirençsiz bağlı.",
    "Kimse basmadıkça araçlara yeşil, yayalara kırmızı yanar.",
    "Butona basılınca araçlara 2 saniye sarı, sonra 4 saniye kırmızı yak. Yayaya yalnız araçlara kırmızı yanarken yeşil ver. Sonra başa dön.",
  ],
  goals: [
    "Durumları fonksiyonla kurmak",
    "Çekme dirençli girişi doğru okumak",
    "Güvenlik kuralını kodla sağlamak",
  ],
  io: {
    inputs: ["Buton (2): INPUT_PULLUP ile basılıyken LOW okunur."],
    outputs: [
      "Araç: kırmızı 12, sarı 11, yeşil 10",
      "Yaya: kırmızı 7, yeşil 6",
    ],
  },
  layoutTitle: "Işık sırası",
  layout: {
    head: ["Durum", "Araç", "Yaya", "Süre"],
    rows: [
      ["Bekleme", "yeşil", "kırmızı", "butona basılana kadar"],
      ["Uyarı", "sarı", "kırmızı", "2 saniye"],
      ["Geçiş", "kırmızı", "yeşil", "4 saniye"],
    ],
  },
  allowed: [
    "Devrenin bağlantıları değişmez; denetim bu devreyle yapılır.",
    "delay kullanabilirsin. Geçiş sırasında yapılan ikinci basış dikkate alınmayabilir.",
  ],
  finish: "Program durmaz; loop aynı döngüyü sürdürür.",
  starter: satirlar(`
const int ARAC_KIRMIZI = 12;
const int ARAC_SARI = 11;
const int ARAC_YESIL = 10;
const int YAYA_KIRMIZI = 7;
const int YAYA_YESIL = 6;
const int BUTON = 2;

void setup() {
  pinMode(ARAC_KIRMIZI, OUTPUT);
  pinMode(ARAC_SARI, OUTPUT);
  pinMode(ARAC_YESIL, OUTPUT);
  pinMode(YAYA_KIRMIZI, OUTPUT);
  pinMode(YAYA_YESIL, OUTPUT);
  // Butonun bacağını da ayarla.
}

void loop() {
  digitalWrite(ARAC_YESIL, HIGH);
  // Butona basılınca sırayı başlat.
}
`),
  requirements: [
    {
      id: "g1",
      text: "Butona basılmadıkça araç yeşili ve yaya kırmızısı yanar.",
    },
    {
      id: "g2",
      text: "Basınca araçlara 2 saniye sarı yanar; yaya hâlâ kırmızı görür.",
    },
    {
      id: "g3",
      text: "Yayaya yeşil, yalnız araçlara kırmızı yanarken ve 4 saniye boyunca yanar.",
    },
    { id: "g4", text: "Geçişten sonra lamba ilk durumuna döner." },
    {
      id: "g5",
      text: "Kısa basış da algılanır ve sıra her basışta yeniden çalışır.",
    },
  ],
  milestones: [
    {
      title: "1. Bekleme",
      text: "Doğru iki LED’i yak, ötekileri söndür.",
      requirements: ["g1"],
    },
    {
      title: "2. Sıra",
      text: "Üç durumu art arda göster.",
      requirements: ["g2", "g3", "g4"],
    },
    {
      title: "3. Buton",
      text: "Sırayı yalnız basınca başlat.",
      requirements: ["g5"],
    },
  ],
  examples: [
    {
      title: "Örnek: 1. saniyede basış",
      table: {
        head: ["Zaman", "Araç", "Yaya"],
        rows: [
          ["0 – 1 sn", "yeşil", "kırmızı"],
          ["1 – 3 sn", "sarı", "kırmızı"],
          ["3 – 7 sn", "kırmızı", "yeşil"],
          ["7 sn sonrası", "yeşil", "kırmızı"],
        ],
      },
    },
  ],
  related: dersler(
    ["elektronik.e05-dijital-cikis", "Dijital çıkış"],
    ["elektronik.e05-dijital-giris", "Dijital giriş"],
    ["elektronik.e06-trafik-lambasi", "Trafik lambası ve ses"],
    ["elektronik.e06-millis", "millis ile beklemeden çalışma"],
  ),
  mistakes: [
    {
      wrong: "pinMode(BUTON, INPUT);",
      why: "Buton bırakılınca bacak boşta kalır ve rastgele değer okur; lamba kendi kendine çalışır. INPUT_PULLUP kullan.",
    },
    {
      wrong: "if (digitalRead(BUTON) == HIGH)",
      why: "Çekme direnciyle mantık terstir: basılıyken LOW okunur.",
    },
    {
      wrong: "Yeni LED’i yakıp eskisini söndürmemek",
      why: "digitalWrite bacağı öyle bırakır. Her durumda beş LED’in hepsini belirle.",
    },
    {
      wrong: "Döngüye delay(1000) koyup butonu bir kez okumak",
      why: "Bekleme sırasındaki kısa basış kaçar. Beklemede kısa aralıklarla oku.",
    },
  ],
  help: {
    hint: "Beş LED’i birden ayarlayan tek bir fonksiyon yaz. loop, o fonksiyonu üç kez çağıran kısa bir sıraya dönüşür.",
    concept: [
      "Her durum, beş LED’in tam bir tarifidir. Fonksiyona araç ve yaya için yanacak bacağı verirsen ötekiler kendiliğinden söner.",
      "INPUT_PULLUP, bacağı kartın içinden 5 V’a bağlar. Buton GND’ye değdirince değer LOW olur.",
    ],
    lessonsNote:
      "Buton için dijital giriş, sıra için trafik lambası dersine bak.",
    algorithm: [
      "setup içinde beş çıkışı ve butonu ayarla, bekleme durumunu göster.",
      "loop içinde butonu oku; basılı değilse hiçbir şey yapma.",
      "Basılıysa sarıyı göster, 2 saniye bekle.",
      "Araç kırmızısı ile yaya yeşilini göster, 4 saniye bekle.",
      "Bekleme durumuna dön.",
    ],
    pseudocode: [
      "goster(arac, yaya): beş LED için: LED == arac ya da LED == yaya ise yak, değilse söndür",
      "setup: bacaklar; goster(ARAC_YESIL, YAYA_KIRMIZI)",
      "loop: buton LOW ise",
      "  goster(ARAC_SARI, YAYA_KIRMIZI); 2 sn",
      "  goster(ARAC_KIRMIZI, YAYA_YESIL); 4 sn",
      "  goster(ARAC_YESIL, YAYA_KIRMIZI)",
    ],
    solution: satirlar(`
const int ARAC_KIRMIZI = 12;
const int ARAC_SARI = 11;
const int ARAC_YESIL = 10;
const int YAYA_KIRMIZI = 7;
const int YAYA_YESIL = 6;
const int BUTON = 2;

const int LEDLER[] = {ARAC_KIRMIZI, ARAC_SARI, ARAC_YESIL, YAYA_KIRMIZI, YAYA_YESIL};

// Yalnız verilen iki lambayı yakar, ötekileri söndürür.
void goster(int arac, int yaya) {
  for (int led : LEDLER) {
    digitalWrite(led, led == arac || led == yaya);
  }
}

void setup() {
  for (int led : LEDLER) {
    pinMode(led, OUTPUT);
  }
  pinMode(BUTON, INPUT_PULLUP);
  goster(ARAC_YESIL, YAYA_KIRMIZI);
}

void loop() {
  if (digitalRead(BUTON) == LOW) {
    goster(ARAC_SARI, YAYA_KIRMIZI);
    delay(2000);
    goster(ARAC_KIRMIZI, YAYA_YESIL);
    delay(4000);
    goster(ARAC_YESIL, YAYA_KIRMIZI);
  }
}
`),
    explained: [
      {
        line: 8,
        text: "Lambalar bir dizide durduğu için hepsine aynı işi döngüyle yaparsın.",
      },
      {
        line: 11,
        text: "Fonksiyon iki lamba alır; araç ve yaya için birer tane yanması böylece kuraldır.",
      },
      {
        line: 13,
        text: "Karşılaştırma doğruysa 1 (HIGH), yanlışsa 0 (LOW) yazılır.",
      },
      {
        line: 21,
        text: "Kartın içindeki direnç bacağı 5 V’ta tutar; buton basılınca GND’ye çeker.",
      },
      {
        line: 26,
        text: "Beklemede loop saniyede binlerce kez döner, bu yüzden çok kısa basış da yakalanır.",
      },
      {
        line: 29,
        text: "Yaya yeşili yalnız araç kırmızısıyla birlikte istenir; ikisinin çakışacağı bir satır yoktur.",
      },
    ],
  },
  sources: [
    dil("functions/digital-io/pinMode", "pinMode"),
    dil("functions/digital-io/digitalRead", "digitalRead"),
    ornek("digital/InputPullupSerial", "INPUT_PULLUP"),
  ],
  evaluation,
};
