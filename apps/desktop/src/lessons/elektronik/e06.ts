import { SAHNELER } from "../../devre/sahneler.ts";
import {
  bolum,
  ders,
  dersler,
  dil,
  int,
  ornek,
  pick,
  sparkfun,
  tablo,
  taslak,
  YALNIZ,
} from "./ortak.ts";

const yaz = (govde: string, once = "") =>
  `${once ? `${once}\n\n` : ""}void setup() {\n  Serial.begin(9600);\n${govde
    .split("\n")
    .map((s) => (s ? `  ${s}` : s))
    .join("\n")}\n}\n\nvoid loop() {\n}`;
/** Hazır devrenin programı derste aynen gösterilir ve aynı olaylarla denenir. */
const hazir = (
  id: string,
  baslik: string,
  paragraf: string | string[],
  cikti?: string,
) => {
  const s = SAHNELER.find((x) => x.id === id);
  if (!s?.kod) throw new Error(`Program yok: ${id}`);
  const { sure = 1000, olaylar, bacak } = s.dene ?? {};
  return taslak(baslik, paragraf, s.kod, cikti, {
    sahne: id,
    sure,
    ...(olaylar ? { olaylar } : {}),
    ...(bacak ? { bacak } : {}),
  });
};

export const LESSONS = dersler(
  ders("e06-trafik-lambasi", {
    neden:
      "Birden çok çıkışı sırayla yönetmek, her otomatik makinenin temelidir. Trafik lambası bunu üç LED ile gösterir; aynı düzen çamaşır makinesinin adımlarında da vardır.",
    nerede: "Trafik ışıklarında, yıkama programlarında ve üretim hatlarında.",
    hedefler: [
      "Birden çok LED’i ayrı bacaklardan yönetmek",
      "Tekrarlanan işi fonksiyona ayırmak",
      "Bir durum dizisini süreleriyle planlamak",
    ],
    on: ["e05-dijital-cikis"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "Önce kâğıtta plan",
        "Kod yazmadan önce her adımda hangi ışığın ne kadar yanacağını yaz. Program bu tablonun çevirisidir.",
        tablo(
          ["Adım", "Yanan", "Süre"],
          ["1", "Kırmızı", "3 saniye"],
          ["2", "Sarı", "1 saniye"],
          ["3", "Yeşil", "3 saniye"],
          ["4", "Sarı", "1 saniye"],
        ),
      ),
      hazir("trafik", "Tablodan programa", [
        "`yak` fonksiyonu verilen lambayı yakar, ötekileri söndürür ve bekler. `lamba == KIRMIZI` karşılaştırması 1 ya da 0 verir; bu da HIGH ya da LOW demektir.",
        "loop içindeki dört satır, tablodaki dört adımın aynısıdır.",
      ]),
      bolum("Her LED’e kendi direnci", [
        "Üç LED ayrı bacaklara bağlıdır ve her birinin 220 ohmluk kendi direnci vardır. Aynı anda yalnız biri yandığı için kart yaklaşık 14 mA verir.",
        "Tek ortak direnç burada yine çalışırdı, ama iki ışık birlikte yanınca akım bölüşülür ve ikisi de sönükleşirdi.",
      ]),
    ],
    ayrinti: [
      hazir("zil", "Aynı düzenle ses", [
        "Buzzer, verilen sıklıkta titreşerek ses çıkarır. `tone(bacak, sıklık)` başlatır, `noTone(bacak)` durdurur. Sıklığın birimi hertz’dir: 262 Hz do notasıdır.",
        "Notalar da bir adım tablosudur. Laboratuvar ses çıkarmaz; çalan sıklığı parçanın üstünde yazar.",
      ]),
      bolum("Fonksiyon neyi kazandırır?", [
        "Fonksiyonsuz yazsaydın her adımda üç digitalWrite ve bir delay, toplam 16 satır gerekirdi. Birinde yanlış yaparsan iki ışık birlikte yanar.",
        "Süreyi değiştirmek için tek sayı, yeni adım eklemek için tek satır yeter.",
      ]),
      bolum("Gerçek kavşakta ne farklıdır?", [
        "Gerçek trafik ışığında iki yönün aynı anda yeşil olmaması yalnız programa bırakılmaz; ayrı bir güvenlik devresi de denetler.",
        "Program hatası can güvenliğini etkileyebiliyorsa ikinci, bağımsız bir önlem konur. Bu derste yalnız sıralamayı öğreniyoruz.",
      ]),
    ],
    terimler: [
      [
        "durum",
        "state",
        "Sistemin belirli bir andaki hâli: “kırmızı yanıyor” gibi.",
      ],
      [
        "sıralama",
        "sequence",
        "Durumların belirlenmiş düzende birbirini izlemesi.",
      ],
      ["buzzer", "buzzer", "Elektrik sinyalini sese çeviren küçük parça."],
      [
        "hertz",
        "hertz",
        "Saniyedeki tekrar sayısı; sıklığın birimi, Hz yazılır.",
      ],
    ],
    hatalar: [
      [
        "Yeni ışığı yakıp eskisini söndürmemek",
        "digitalWrite yalnız söylenen bacağı değiştirir; önceki LED yanık kalır.",
        "Geçişte bütün bacakların durumunu yaz.",
      ],
      [
        "Bacak numaralarını kodun içine dağıtmak",
        "Kablo başka bacağa taşınınca sayıyı her satırda değiştirmen gerekir.",
        "En üstte const int KIRMIZI = 12; gibi ad ver.",
      ],
      [
        "Üç LED’i tek ortak dirençle sürmek",
        "Birlikte yandıklarında aynı akımı paylaşırlar, parlaklık değişir.",
        "Her LED’e ayrı direnç koy.",
      ],
    ],
    gercek: [
      "Çamaşır makinesi “su al, yıka, boşalt, sık” adımlarını aynı düzenle yürütür; süre yerine bazen sensör beklenir.",
      "Yaya geçidinde düğmeye basmak tabloya yeni bir adım ekler: araçlara sarı, kırmızı; yayalara yeşil.",
    ],
    kavram: [
      {
        s: "Yeşile geçince kırmızı da yanık kaldı. Neden?",
        d: "Kırmızı bacağa LOW yazılmadı",
        y: {
          "Yeşil LED ters takılı": "Ters olsaydı yeşil yanmazdı.",
          "delay kısa": "Süre kırmızıyı söndürmez.",
          "Kart iki LED’i ayıramaz": "Ayrı bacaklar bağımsızdır.",
        },
        n: "Bacak, yeni bir değer yazılana kadar son durumunu korur.",
        i: "Kırmızı bacağa en son ne yazıldı?",
      },
      {
        s: "digitalWrite(SARI, lamba == SARI) satırı lamba KIRMIZI iken ne yapar?",
        d: "Sarıyı söndürür",
        y: {
          "Sarıyı yakar": "Karşılaştırma yanlış, yani 0’dır.",
          "Kırmızıyı söndürür": "Yalnız SARI bacağına yazar.",
          "Hiçbir şey yazmaz": "LOW da yazılan bir değerdir.",
        },
        n: "lamba == SARI yanlış olduğu için 0, yani LOW yazılır.",
        i: "Karşılaştırmanın sonucu hangi sayıdır?",
      },
      {
        s: "Kırmızının süresini 5 saniye yapmak için kaç yeri değiştirirsin?",
        d: "Bir: yak(KIRMIZI, 5000)",
        y: {
          "Üç digitalWrite satırını": "Onlar hangi ışığın yanacağını belirler.",
          "setup’taki pinMode’ları": "Bunlar yön ayarıdır.",
          "Bütün delay’leri":
            "Tek delay fonksiyonun içinde ve süreyi parametreden alır.",
        },
        n: "Süre fonksiyona parametre olarak verildiği için tek sayı değişir.",
        i: "Süre fonksiyona nereden geliyor?",
      },
    ],
    cikti: [
      (r) => {
        const [k, s, y] = [int(r, 2, 6), int(r, 1, 2), int(r, 2, 6)];
        return {
          s: `Bir tam tur kaç saniye sürer? ${YALNIZ}`,
          k: `yak(KIRMIZI, ${k}000);\nyak(SARI, ${s}000);\nyak(YESIL, ${y}000);\nyak(SARI, ${s}000);`,
          c: String(k + 2 * s + y),
          n: `${k} + ${s} + ${y} + ${s} = ${k + 2 * s + y} saniye.`,
          i: "Sarı iki kez yanıyor.",
          t: [[String(k + s + y), "Sarının ikinci yanışını saymadın."]],
        };
      },
      (r) => {
        const l = pick(r, [10, 11, 12]);
        return {
          k: yaz(
            `int lamba = ${l};\nSerial.print(lamba == 12);\nSerial.print(lamba == 11);\nSerial.println(lamba == 10);`,
          ),
          c: `${Number(l === 12)}${Number(l === 11)}${Number(l === 10)}`,
          n: `Karşılaştırma doğruysa 1, yanlışsa 0 yazılır; yalnız ${l} ile olan doğrudur.`,
          i: "Üç karşılaştırmadan yalnız biri doğru.",
        };
      },
      (r) => {
        const n = int(r, 3, 6);
        return {
          k: yaz(
            `for (int i = 0; i < ${n}; i++) {\n  if (i % 2 == 0) {\n    Serial.println("yan");\n  } else {\n    Serial.println("son");\n  }\n}`,
          ),
          c: Array.from({ length: n }, (_, i) => (i % 2 ? "son" : "yan")).join(
            "\n",
          ),
          n: "Çift sıra numaralarında yan, teklerde son yazılır; sayma 0’dan başlar.",
          i: "0 çift sayıdır.",
        };
      },
    ],
    bosluk: [
      {
        s: "Yalnız verilen lamba yansın.",
        k: "digitalWrite(YESIL, lamba ___ YESIL);",
        a: [["=="]],
        c: "digitalWrite(YESIL, lamba == YESIL);",
        n: "== karşılaştırır ve 1 ya da 0 verir.",
        i: "Eşit mi diye soran işaret.",
        t: [[0, ["="], "Tek = atama yapar; karşılaştırma değildir."]],
      },
      {
        s: "Üç bacağı da çıkış yap (KIRMIZI, SARI, YESIL).",
        k: "pinMode(KIRMIZI, OUTPUT);\npinMode(SARI, ___);\npinMode(___, OUTPUT);",
        a: [["OUTPUT"], ["YESIL"]],
        c: "OUTPUT, YESIL",
        n: "Her çıkış bacağı setup’ta ayrı ayrı ayarlanır.",
        i: "İlk satırdaki kalıbı izle.",
      },
      {
        s: "Buzzer’ı 440 Hz ile çaldır, sonra durdur.",
        k: "___(8, 440);\ndelay(500);\n___(8);",
        a: [["tone"], ["noTone"]],
        c: "tone, noTone",
        n: "tone sesi başlatır; noTone durdurur.",
        i: "“Ton” ve “ton yok”.",
        t: [
          [
            0,
            ["analogWrite"],
            "analogWrite sıklığı değil doluluk oranını ayarlar.",
          ],
        ],
      },
    ],
    kaynaklar: [
      dil("functions/digital-io/digitalwrite", "digitalWrite()"),
      dil("functions/advanced-io/tone", "tone()"),
    ],
  }),
  ders("e06-sirali-led", {
    neden:
      "Dört LED için dört kez aynı satırı yazmak yerine dizi ve döngü kullanırsın. LED sayısı dört de olsa kırk da olsa program aynı kalır.",
    nerede: "Ses göstergelerinde, yürüyen ışıklarda ve doluluk çubuklarında.",
    hedefler: [
      "Bacak numaralarını dizide tutmak",
      "for ile bütün bacakları gezmek",
      "Doluluk göstergesi kurmak",
    ],
    on: ["e06-trafik-lambasi"],
    sure: 20,
    zorluk: 2,
    giris: [
      hazir("sirali-led", "Yürüyen ışık", [
        "Bacak numaraları bir dizide: LEDLER[0] 12, LEDLER[1] 11. Döngü her turda sıradaki LED’i yakar, bekler ve söndürür.",
        "Dizideki sırayı değiştirince ışığın yolu değişir; devreye ya da döngüye dokunman gerekmez.",
      ]),
      bolum("Dizi sıfırdan başlar", [
        "Dört elemanlı dizinin sıra numaraları 0, 1, 2 ve 3’tür. Döngü `i < SAYI` koşuluyla 3’te durur.",
        "`i <= SAYI` yazarsan LEDLER[4] okunur. Böyle bir eleman yoktur; gerçek kartta rastgele bir sayı gelir ve beklenmedik bir bacak oynar. Laboratuvar bu durumda programı durdurup satırı gösterir.",
      ]),
      bolum(
        "Döngünün bir turu",
        "SAYI 4 ve bekleme 200 ms iken.",
        tablo(
          ["i", "LEDLER[i]", "Yandığı süre"],
          ["0", "12", "0–200 ms"],
          ["1", "11", "200–400 ms"],
          ["2", "10", "400–600 ms"],
          ["3", "9", "600–800 ms"],
        ),
      ),
    ],
    ayrinti: [
      taslak(
        "Doluluk çubuğu",
        [
          "Aynı dizi, başka bir iş: ilk `kac` LED yanar, kalanı söner. `i < kac` karşılaştırması her LED’e 1 ya da 0 verir.",
          "`kac` değerini bir sensörden alırsan su seviyesi ya da pil göstergesi olur.",
        ],
        `const int LEDLER[] = {12, 11, 10, 9};
const int SAYI = 4;

void goster(int kac) {
  for (int i = 0; i < SAYI; i++) {
    digitalWrite(LEDLER[i], i < kac);
  }
}

void setup() {
  for (int i = 0; i < SAYI; i++) {
    pinMode(LEDLER[i], OUTPUT);
  }
}

void loop() {
  goster(3);
  delay(500);
  goster(1);
  delay(500);
}`,
        undefined,
        {
          sahne: "sirali-led",
          sure: 900,
          bacak: [
            [300, 10, "oran", 1],
            [300, 9, "oran", 0],
            [800, 11, "oran", 0],
            [800, 12, "oran", 1],
          ],
        },
      ),
      bolum("Gidip gelen ışık", [
        "Işığın geri dönmesi için ikinci bir döngü ekle: `for (int i = SAYI - 2; i > 0; i--)`. Uçlardaki LED’ler iki kez yanmasın diye -2’den başlar ve 0’dan önce durur.",
        "Laboratuvarda dene; önce i’nin alacağı değerleri kâğıda yaz.",
      ]),
      bolum("Bacak yetmeyince", [
        "Uno’da 14 dijital bacak vardır. Daha çok LED için sıra ve sütun hâlinde bağlama ya da ek çipler kullanılır.",
        "Mantık değişmez: yine bir dizi vardır ve döngü onu gezer.",
      ]),
    ],
    terimler: [
      ["dizi", "array", "Aynı türden değerleri sıra numarasıyla tutan yapı."],
      ["sıra numarası", "index", "Dizideki elemanın yeri; 0’dan başlar."],
      [
        "gösterge çubuğu",
        "bar graph",
        "Bir niceliği yanan ışık sayısıyla gösteren düzen.",
      ],
    ],
    hatalar: [
      [
        "Döngüyü i <= SAYI ile yazmak",
        "Son turda dizinin dışındaki eleman okunur.",
        "Koşulu i < SAYI yap.",
      ],
      [
        "pinMode’u yalnız ilk bacak için yazmak",
        "Kalan LED’ler giriş kipinde kalır ve çok sönük yanar.",
        "setup içinde de döngüyle bütün bacakları gez.",
      ],
      [
        "LEDLER[1]’i ilk eleman sanmak",
        "Sayma 0’dan başlar; ilk eleman LEDLER[0]’dır.",
        "Sıra numarasını bir eksik düşün.",
      ],
    ],
    gercek: [
      "Araba park sensörünün ışık çubuğu, uzaklığı kaç LED yakacağına çevirir ve aynı döngüyle gösterir.",
      "Sahnedeki yürüyen ışıklar yüzlerce lambadan oluşur; ışıkçı yalnız sıra dizisini ve hızı değiştirir.",
    ],
    kavram: [
      {
        s: "Işığın sağdan sola yürümesini istiyorsun. En küçük değişiklik nedir?",
        d: "Dizideki bacak sırasını ters çevirmek",
        y: {
          "Bütün kabloları sökmek": "Program tarafında tek satır yeter.",
          "delay süresini artırmak": "Yalnız yavaşlatır.",
          "SAYI’yı küçültmek": "Daha az LED yanar, yön değişmez.",
        },
        n: "Döngü diziyi sırayla gezer; sıra değişince ışığın yolu değişir.",
        i: "Yolu belirleyen veri nerede?",
      },
      {
        s: "Dizide 4 eleman var. LEDLER[4] nedir?",
        d: "Dizinin dışındadır; okunmamalı",
        y: {
          "Son eleman": "Son eleman LEDLER[3]’tür.",
          "0": "C++ diziyi kendiliğinden sıfırla uzatmaz.",
          "İlk eleman": "Dizi başa dönmez.",
        },
        n: "Sıra numaraları 0–3’tür. Dışarısını okumak tanımsız davranıştır.",
        i: "Saymaya kaçtan başlıyorduk?",
      },
      {
        s: "goster(0) çağrılınca ne olur?",
        d: "Bütün LED’ler söner",
        y: {
          "İlk LED yanar": "i < 0 hiçbir i için doğru değildir.",
          "Hepsi yanar": "Bunun için goster(4) gerekir.",
          "Hiçbir şey değişmez": "Bütün bacaklara LOW yazılır.",
        },
        n: "i < 0 her turda yanlış olduğundan her bacağa 0 yazılır.",
        i: "i en az kaç olur?",
      },
    ],
    cikti: [
      (r) => {
        const d = pick(r, [
          [12, 11, 10, 9],
          [3, 5, 6, 9],
          [7, 4, 8, 2],
        ]);
        const i = int(r, 0, 3);
        return {
          k: yaz(
            `Serial.println(LEDLER[${i}]);`,
            `int LEDLER[] = {${d.join(", ")}};`,
          ),
          c: String(d[i]),
          n: `Sayma 0’dan başlar; ${i} numaralı eleman ${d[i]}.`,
          i: "İlk elemanın sıra numarası 0.",
          t:
            i > 0
              ? [
                  [
                    String(d[i - 1]),
                    "Saymaya 1’den başladın; ilk eleman 0 numaradır.",
                  ],
                ]
              : [],
        };
      },
      (r) => {
        const k = int(r, 1, 3);
        return {
          k: yaz(
            `int kac = ${k};\nfor (int i = 0; i < 4; i++) {\n  Serial.print(i < kac);\n}\nSerial.println();`,
          ),
          c: [0, 1, 2, 3].map((i) => Number(i < k)).join(""),
          n: `i ${k}’den küçükken 1, sonra 0 yazılır.`.replace(
            /(\d)’den/,
            "$1 değerinden",
          ),
          i: "Kaç kez doğru çıkar?",
        };
      },
      {
        k: yaz(
          "for (int i = 0; i < 4; i++) {\n  Serial.print(i);\n}\nfor (int i = 2; i > 0; i--) {\n  Serial.print(i);\n}\nSerial.println();",
        ),
        c: "012321",
        n: "İlk döngü 0123, ikincisi 21 yazar; uçlar iki kez yazılmaz.",
        i: "İkinci döngü 0’a ulaşmadan durur.",
        t: [["0123210", "i > 0 koşulu 0’ı dışarıda bırakır."]],
      },
    ],
    bosluk: [
      {
        s: "Bütün bacakları çıkış yap.",
        k: "for (int i = 0; i ___ SAYI; i++) {\n  pinMode(LEDLER[___], OUTPUT);\n}",
        a: [["<", "!="], ["i"]],
        c: "i < SAYI, LEDLER[i]",
        n: "i 0’dan SAYI - 1’e kadar gider ve sıra numarası olur.",
        i: "Dizinin son sıra numarası SAYI - 1.",
        t: [[0, ["<="], "Bir fazla döner ve dizinin dışına çıkar."]],
      },
      {
        s: "İlk 2 LED yansın.",
        k: "digitalWrite(LEDLER[i], i ___ 2);",
        a: [["<"]],
        c: "i < 2",
        n: "0 ve 1 için doğru, 2 ve 3 için yanlıştır.",
        i: "0 ve 1 doğru olmalı.",
        t: [[0, ["<="], "0, 1 ve 2 için doğru olur; üç LED yanar."]],
      },
      {
        s: "Bacakları diziye yaz: 12, 11, 10.",
        k: "const int LEDLER[] = ___12, 11, 10___;",
        a: [["{"], ["}"]],
        c: "{12, 11, 10}",
        n: "C++ dizisinin başlangıç değerleri süslü ayraç içinde verilir.",
        i: "Blokları da bu ayraçlar sarar.",
        t: [[0, ["["], "Köşeli ayraç sıra numarası içindir."]],
      },
    ],
    kaynaklar: [ornek("control-structures/Arrays", "Arrays")],
  }),
  ders("e06-buton-sayaci", {
    neden:
      "Butona bir kez basarsın, program yüzlerce kez basılmış sanır. Basışı saymak için durumu değil değişimi yakalamak gerekir; bu fikir her sensörde işine yarar.",
    nerede: "Tur sayaçlarında, menü düğmelerinde ve üretim bandı sayaçlarında.",
    hedefler: [
      "Durum ile değişimi ayırmak",
      "Önceki değeri saklamak",
      "Buton sıçramasını açıklamak ve önlemek",
    ],
    on: ["e05-dijital-giris", "e05-seri-monitor"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum("Neden doğrudan saymıyoruz?", [
        "loop saniyede binlerce kez döner. “Basılıysa sayacı artır” dersen yarım saniyelik basışta sayaç binlere çıkar.",
        "Aradığımız şey “basılı” durumu değil, “basılı değilken basılı oldu” geçişidir. Bunun için bir önceki turdaki değeri saklarız.",
      ]),
      hazir(
        "buton-sayaci",
        "Geçişi yakala",
        [
          "`onceki` geçen turdaki, `simdi` bu turdaki durumdur. Önceki HIGH, şimdiki LOW ise buton tam şimdi basılmıştır.",
          "Turun sonunda `onceki = simdi;` satırı bir sonraki tura hazırlık yapar. Bu satırı silersen sayaç yine durmadan artar.",
        ],
        "Hazir\nBasis: 1\nBasis: 2",
      ),
      bolum(
        "Dört olasılık",
        "Yalnız biri yeni basıştır.",
        tablo(
          ["Önceki", "Şimdi", "Anlamı"],
          ["HIGH", "HIGH", "Hâlâ bırakılmış"],
          ["HIGH", "LOW", "Yeni basıldı: say"],
          ["LOW", "LOW", "Hâlâ basılı"],
          ["LOW", "HIGH", "Yeni bırakıldı"],
        ),
      ),
    ],
    ayrinti: [
      bolum("Buton sıçraması", [
        "Gerçek butonun metal parçaları kapanırken birkaç milisaniye boyunca açılıp kapanır. Program bunu birkaç basış sayar. Buna sıçrama denir.",
        "Basıştan sonra 50 ms beklemek çoğu buton için yeter. Laboratuvardaki buton sıçramaz; bekleme satırını gerçek devreye hazırlık için koyduk.",
      ]),
      taslak(
        "Her basışta aç ya da kapat",
        "Aynı geçiş, durumu çevirmek için de kullanılır: bas, LED yansın; bir daha bas, sönsün.",
        `int onceki = HIGH;
bool acik = false;

void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  int simdi = digitalRead(2);
  if (onceki == HIGH && simdi == LOW) {
    acik = !acik;
    digitalWrite(13, acik);
    delay(50);
  }
  onceki = simdi;
}`,
        undefined,
        {
          sahne: "buton-led",
          sure: 1500,
          olaylar: [
            { ms: 200, parca: "b1", basili: true },
            { ms: 400, parca: "b1", basili: false },
            { ms: 900, parca: "b1", basili: true },
            { ms: 1100, parca: "b1", basili: false },
          ],
          bacak: [
            [700, 13, "oran", 1],
            [1400, 13, "oran", 0],
          ],
        },
      ),
      bolum("Aynı fikir başka yerde", [
        "“Sıcaklık eşiği aştı” iletisini her turda değil, yalnız aşıldığı anda göndermek istersin. Çözüm aynıdır: önceki durumu sakla, değişince davran.",
        "JavaScript’te click olayı bunu senin yerine yapar; mikrodenetleyicide kendin yazarsın.",
      ]),
    ],
    terimler: [
      [
        "kenar algılama",
        "edge detection",
        "Bir sinyalin değiştiği anı yakalama.",
      ],
      ["sıçrama", "bounce", "Butonun kapanırken kısa süre açılıp kapanması."],
      [
        "sıçrama önleme",
        "debounce",
        "Sıçramayı bekleme ya da ek denetimle tek basış saydırma.",
      ],
    ],
    hatalar: [
      [
        "if (digitalRead(BUTON) == LOW) sayac++; yazmak",
        "Basılı kalındığı sürece her turda artar.",
        "Önceki durumu sakla ve yalnız buton yeni basıldığında artır.",
      ],
      [
        "onceki = simdi satırını if’in içine koymak",
        "Bırakma hiç kaydedilmez; ikinci basış algılanmaz.",
        "Satırı if’in dışına, turun sonuna yaz.",
      ],
      [
        "Bir turda butonu iki kez okumak",
        "İki okuma arasında durum değişebilir ve koşullar çelişir.",
        "Bir kez oku, değişkende tut, hep onu kullan.",
      ],
    ],
    gercek: [
      "Ziyaretçi sayacı ışık demeti kesildiğinde bir artar; önünde duran biri yüzlerce kişi sayılmaz.",
      "Asansör düğmesi basılı tutulsa da çağrıyı bir kez kaydeder.",
    ],
    kavram: [
      {
        s: "Gerçek devrede bir basış 3 sayılıyor, ama laboratuvarda 1. Neden?",
        d: "Gerçek buton kapanırken sıçrar",
        y: {
          "Kart daha hızlı sayar":
            "Hız değil, butonun birden çok açılıp kapanmasıdır.",
          "Program gerçek kartta değişir": "Aynı program çalışır.",
          "Kablo uzun":
            "Uzun kablo gürültü yapabilir ama olağan neden sıçramadır.",
        },
        n: "Metal parçalar birkaç milisaniye titrer; program her birini geçiş görür. Kısa bekleme bunu önler.",
        i: "Butonun içindeki metali düşün.",
      },
      {
        s: "onceki LOW, simdi LOW. Ne oluyor?",
        d: "Buton basılı tutuluyor",
        y: {
          "Yeni basıldı": "Bunun için önceki HIGH olmalıydı.",
          Bırakıldı: "Şimdiki HIGH olurdu.",
          "Buton bozuk": "Basılı tutmak olağan bir durumdur.",
        },
        n: "İki tur üst üste LOW okunması değişim olmadığını gösterir; sayılmaz.",
        i: "LOW, INPUT_PULLUP’ta ne demekti?",
      },
      {
        s: "Butonu bırakınca saymak istiyorsun. Koşul ne olmalı?",
        d: "onceki == LOW && simdi == HIGH",
        y: {
          "onceki == HIGH && simdi == LOW": "Bu, basma anıdır.",
          "simdi == HIGH": "Bırakılmış kaldığı sürece sayar.",
          "onceki == simdi": "Bu, değişim olmadığını söyler.",
        },
        n: "Bırakınca okuma LOW iken HIGH olur.",
        i: "Tablodaki dördüncü satır.",
      },
    ],
    cikti: [
      (r) => {
        const d = pick(r, [
          [1, 1, 0, 0, 1, 0],
          [1, 0, 0, 0, 1, 1],
          [1, 0, 1, 0, 1, 0],
          [1, 1, 1, 0, 0, 0],
        ]);
        let n = 0;
        for (let i = 1; i < d.length; i++)
          if (d[i - 1] === 1 && d[i] === 0) n++;
        return {
          k: yaz(
            `int d[] = {${d.join(", ")}};\nint sayac = 0;\nfor (int i = 1; i < 6; i++) {\n  if (d[i - 1] == 1 && d[i] == 0) sayac++;\n}\nSerial.println(sayac);`,
          ),
          c: String(n),
          n: `1’den 0’a geçişler sayılır; ${n} tane var.`,
          i: "Yan yana “1, 0” ikililerini bul.",
          t: [
            [
              String(d.filter((x) => !x).length),
              "Sıfırları saydın; geçişleri saymalıydın.",
            ],
          ].filter(([x]) => x !== String(n)) as [string, string][],
        };
      },
      (r) => {
        const n = int(r, 2, 6);
        return {
          k: yaz(
            `bool acik = false;\nfor (int basis = 1; basis <= ${n}; basis++) {\n  acik = !acik;\n}\nSerial.println(acik ? "acik" : "kapali");`,
          ),
          c: n % 2 ? "acik" : "kapali",
          n: `${n} basış: her biri durumu çevirir. ${n % 2 ? "Tek sayıda basışta açık" : "Çift sayıda basışta kapalı"} kalır.`,
          i: "Kapalı başlıyor; birinci basışta açılır.",
        };
      },
      {
        s: "Yanlış program: basışta sayaç kaça çıkar? Yalnız sayıyı yaz.",
        k: "// loop her 10 ms'de bir döner\nif (digitalRead(2) == LOW) sayac++;\ndelay(10);\n// buton 300 ms basılı tutuldu",
        c: "30",
        n: "300 / 10 = 30 tur boyunca LOW okunur; tek basış 30 sayılır.",
        i: "300 ms içinde kaç tur döner?",
        t: [["1", "Bu, geçiş yakalansaydı olurdu; burada durum sayılıyor."]],
      },
    ],
    bosluk: [
      {
        s: "Yeni basışı yakala.",
        k: "if (onceki == ___ && simdi == ___) sayac++;",
        a: [
          ["HIGH", "1"],
          ["LOW", "0"],
        ],
        c: "HIGH, LOW",
        n: "Bırakılmışken (HIGH) basıldı (LOW).",
        i: "INPUT_PULLUP’ta basılı olan LOW’dur.",
        t: [[0, ["LOW", "0"], "Bu, bırakma ya da basılı tutma anıdır."]],
      },
      {
        s: "Turu kapat: bir sonraki tur için sakla.",
        k: "onceki = ___;",
        a: [["simdi"]],
        c: "onceki = simdi;",
        n: "Bu turun değeri, sonraki turda önceki olur.",
        i: "Bu turda okuduğun değişken.",
        t: [
          [
            0,
            ["HIGH"],
            "Hep HIGH yazarsan basılı tutmak yine her turda sayılır.",
          ],
        ],
      },
      {
        s: "Sıçramayı kısa beklemeyle geçir (milisaniye).",
        k: "sayac++;\n___(50);",
        a: [["delay"]],
        c: "delay(50);",
        n: "50 ms çoğu butonun sıçramasından uzundur, elle fark edilmez.",
        i: "Programı durduran komut.",
      },
    ],
    kaynaklar: [
      ornek("digital/StateChangeDetection", "State Change Detection"),
      ornek("digital/Debounce", "Debounce"),
    ],
  }),
  ders("e06-sicaklik", {
    neden:
      "Sensör sana derece değil gerilim verir. Üç adımlık bir hesapla sayıyı dereceye çevirip karar vermek, ölçüm yapan her cihazın yaptığı iştir.",
    nerede:
      "Termostatta, soğuk zincir takibinde, 3B yazıcı ucunda ve sera kontrolünde.",
    hedefler: [
      "Sensör okumasını dereceye çevirmek",
      "Eşikle karar vermek",
      "Eşik çevresindeki titremeyi önlemek",
    ],
    on: ["e05-analog-giris", "e05-seri-monitor", "e03-sensorler"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum(
        "Sayıdan dereceye",
        "TMP36’nın veri sayfası iki şey söyler: 0 °C’de 0,5 volt verir ve her derecede 0,01 volt artar.",
        tablo(
          ["Adım", "Hesap", "Okunan 153 için"],
          ["Sayıdan volta", "okunan × 5.0 / 1023.0", "0,748 V"],
          ["0 derece payını çıkar", "volt − 0,5", "0,248 V"],
          ["Dereceye çevir", "× 100", "24,8 °C"],
        ),
      ),
      hazir(
        "sicaklik",
        "Sanal termometre",
        [
          "Sensörü seç ve sıcaklığı değiştir. 30 derecenin üstünde uyarı LED’i yanar.",
          "Sensör 24 derecedeyken ekranda 23.8 görürsün: 10 bitlik okuma yaklaşık yarım derecelik basamaklarla ilerler. Program hatalı değildir; bu, ölçümün inceliğidir.",
        ],
        "Sicaklik: 23.8 C\nSicaklik: 23.8 C\nSicaklik: 35.0 C",
      ),
      bolum("Bu sensör sanaldır", [
        "Laboratuvardaki sıcaklık senin kaydırıcıyla verdiğin değerdir; odanın sıcaklığı ölçülmez.",
        "Gerçek TMP36 aynı formülü kullanır ama birkaç derece sapabilir. Kesin ölçüm gerekiyorsa bilinen bir termometreyle karşılaştırılıp fark programda düzeltilir.",
      ]),
    ],
    ayrinti: [
      taslak(
        "Eşikte titremeyi önlemek",
        [
          "Sıcaklık 29,9 ile 30,1 arasında oynarsa fan sürekli açılıp kapanır. Çözüm iki ayrı eşiktir: 30’da aç, 27’de kapat.",
          "Arada kalan bölgede önceki durum korunur. Buna histerezis denir.",
        ],
        `bool fan = false;
float olcumler[] = {29.0, 30.5, 29.5, 28.0, 26.5, 28.0};

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 6; i++) {
    float d = olcumler[i];
    if (d > 30.0) fan = true;
    if (d < 27.0) fan = false;
    Serial.print(d, 1);
    Serial.println(fan ? " acik" : " kapali");
  }
}

void loop() {
}`,
        "29.0 kapali\n30.5 acik\n29.5 acik\n28.0 acik\n26.5 kapali\n28.0 kapali",
      ),
      bolum("Birkaç ölçümün ortalaması", [
        "Tek okuma gürültüden etkilenebilir. On okuma yapıp toplamı ona bölmek değeri yumuşatır; karşılığında tepki biraz yavaşlar.",
        "Toplamı float ya da long tut. Uno’da int en çok 32.767’dir; 1023’lük okumaları 33 kez toplayınca taşar.",
      ]),
      bolum("Arızayı da düşün", [
        "Besleme kablosu koparsa sensörün çıkışı 0 volta düşebilir ve formül −50 derece verir. Sinyal kablosu koparsa giriş boşta kalır ve okunan sayı rastgele oynar. Kart bu değerleri gerçek sanıp ısıtıcıyı sonuna kadar açabilir.",
        "Olanaksız değerleri ayıkla: −40’tan küçük ya da 125’ten büyükse “sensör arızası” yaz ve güvenli duruma geç.",
      ]),
    ],
    terimler: [
      [
        "histerezis",
        "hysteresis",
        "Açma ve kapama için iki ayrı eşik kullanıp titremeyi önleme.",
      ],
      [
        "ayarlama",
        "calibration",
        "Ölçümü bilinen doğru bir değerle karşılaştırıp düzeltme.",
      ],
      [
        "gürültü",
        "noise",
        "Ölçülen değere karışan istenmeyen küçük oynamalar.",
      ],
    ],
    hatalar: [
      [
        "Hesapta 5 / 1023 yazmak",
        "İki tam sayının bölümü 0’dır; sıcaklık hep −50 çıkar.",
        "okunan * 5.0 / 1023.0 yaz.",
      ],
      [
        "0,5 voltluk payı çıkarmamak",
        "Bütün sonuçlar 50 derece yüksek görünür.",
        "Volttan önce 0.5 çıkar, sonra 100 ile çarp.",
      ],
      [
        "Tek eşikle ısıtıcı ya da motor sürmek",
        "Eşik çevresinde durmadan açılıp kapanır ve röle erken bozulur.",
        "Açma ve kapama için iki eşik kullan.",
      ],
    ],
    gercek: [
      "Aşı taşıyan kutuda ölçüm 8 dereceyi aşınca kart alarm verir ve saati kaydeder; kayıt, aşının kullanılıp kullanılmayacağını belirler.",
      "Ev termostatı 21’e ayarlıyken 20,5’te yakıp 21,5’te kapatır; aradaki bir derece kombiyi dakikada bir çalışmaktan korur.",
    ],
    kavram: [
      {
        s: "Monitörde sürekli −50 görüyorsun. Kablo sağlam. Neye bakarsın?",
        d: "Hesapta tam sayı bölmesi var mı",
        y: {
          "Oda çok mu soğuk": "−50 derecede sensör de sınırındadır.",
          "LED ters mi": "LED hesabı etkilemez.",
          "delay kısa mı": "Bekleme değeri değiştirmez.",
        },
        n: "5 / 1023 tam sayıyla 0’dır; volt 0 olunca (0 − 0,5) × 100 = −50 çıkar.",
        i: "Formülde volt 0 olursa sonuç kaç?",
      },
      {
        s: "30’da açan, 27’de kapatan sistemde sıcaklık 28 derece. Fan ne durumda?",
        d: "Önceki durumunda kalır",
        y: {
          "Her zaman açık": "Aradaki bölge tek başına karar verdirmez.",
          "Her zaman kapalı": "30’dan inerken hâlâ açıktır.",
          "Yarım hızda": "Bu düzende yalnız iki durum var.",
        },
        n: "İki eşik arasında değişiklik yapılmaz; histerezisin amacı budur.",
        i: "28 için iki koşuldan hangisi doğru?",
      },
      {
        s: "Sensör kablosu koptu ve kart ısıtıcıyı sonuna kadar açtı. Programda ne eksikti?",
        d: "Olanaksız değerleri ayıklayan denetim",
        y: {
          "Daha uzun delay": "Yanlış değeri düzeltmez.",
          "Daha hızlı seri iletişim": "Karar verme mantığını değiştirmez.",
          "Daha büyük direnç": "Kopan kabloyu gidermez.",
        },
        n: "Besleme kesilince formül −50 gibi olanaksız bir değer verebilir. Program bunu arıza sayıp ısıtıcıyı kapatmalıydı.",
        i: "Sensör 0 volt verirse formül kaç derece bulur?",
      },
    ],
    cikti: [
      (r) => {
        const d = int(r, 1, 8) * 5;
        return {
          k: yaz(
            `float volt = ${(0.5 + d / 100).toFixed(2)};\nfloat derece = (volt - 0.5) * 100.0;\nSerial.println(derece, 0);`,
          ),
          c: String(d),
          n: `(${(0.5 + d / 100).toFixed(2)} − 0.5) × 100 = ${d}. println’in ikinci değeri basamak sayısıdır.`,
          i: "Önce 0.5 çıkar.",
          t: [[String(50 + d), "0 derecedeki 0,5 voltu çıkarmadın."]],
        };
      },
      (r) => {
        const x = pick(r, [26, 28, 29, 31, 33]);
        const once = pick(r, [true, false]);
        const f = x > 30 ? true : x < 27 ? false : once;
        return {
          k: yaz(
            `bool fan = ${once};\nint d = ${x};\nif (d > 30) fan = true;\nif (d < 27) fan = false;\nSerial.println(fan ? "acik" : "kapali");`,
          ),
          c: f ? "acik" : "kapali",
          n:
            x > 30
              ? "30’un üstünde fan açılır."
              : x < 27
                ? "27’nin altında fan kapanır."
                : `${x} iki eşiğin arasında; fan önceki durumunda (${once ? "açık" : "kapalı"}) kalır.`,
          i: "İki koşuldan hangisi doğru?",
        };
      },
      {
        k: yaz(
          "int okunan = 153;\nSerial.println(okunan * (5 / 1023));\nSerial.println(okunan * 5.0 / 1023.0, 3);",
        ),
        c: "0\n0.748",
        n: "Ayraçtaki 5 / 1023 tam sayı bölmesidir ve 0 verir. Noktalı sayılarla sonuç 0.748 volttur.",
        i: "Önce ayracın içi hesaplanır.",
        t: [
          ["0.748\n0.748", "İlk satırda iki tam sayı bölünüyor; sonuç 0 olur."],
        ],
      },
    ],
    bosluk: [
      {
        s: "TMP36 hesabını tamamla.",
        k: "float volt = okunan * 5.0 / ___;\nfloat derece = (volt - ___) * 100.0;",
        a: [["1023.0", "1023"], ["0.5"]],
        c: "1023.0, 0.5",
        n: "En büyük okuma 1023’tür; 0 derecede 0,5 volt vardır.",
        i: "analogRead’in en büyük değeri ve 0 derecedeki gerilim.",
        t: [
          [1, ["5", "5.0"], "Çıkarılan, 0 derecedeki gerilimdir: yarım volt."],
        ],
      },
      {
        s: "30 derecenin üstünde uyar.",
        k: "digitalWrite(13, derece ___ 30.0);",
        a: [[">"]],
        c: "derece > 30.0",
        n: "Karşılaştırma doğruysa 1, yani HIGH yazılır.",
        i: "Büyükse yanmalı.",
        t: [[0, ["<"], "Böyle soğukta yanar."]],
      },
      {
        s: "İki eşik kullan: 30’da aç, 27’de kapat.",
        k: "if (d > ___) fan = true;\nif (d < ___) fan = false;",
        a: [
          ["30", "30.0"],
          ["27", "27.0"],
        ],
        c: "30, 27",
        n: "Açma eşiği kapama eşiğinden büyüktür; arada durum korunur.",
        i: "Açmak için sıcak, kapatmak için serin olmalı.",
        t: [
          [
            0,
            ["27", "27.0"],
            "Eşikler ters olursa fan arada durmadan açılıp kapanır.",
          ],
        ],
      },
    ],
    kaynaklar: [
      dil("functions/analog-io/analogRead", "analogRead()"),
      {
        title: "Arduino: Analog Input Pins",
        where: "Microcontrollers",
        url: "https://docs.arduino.cc/learn/microcontrollers/analog-input/",
      },
    ],
  }),
  ders("e06-gece-lambasi", {
    neden:
      "Girişi, kararı ve çıkışı birleştiren ilk tam projedir: kart ortamı okur, karar verir ve kendisi davranır. Akıllı ev cihazlarının çoğu bu üç adımın büyütülmüşüdür.",
    nerede:
      "Sokak lambasında, telefonun otomatik parlaklığında ve bahçe ışıklarında.",
    hedefler: [
      "Işık sensörünü bölücüyle okumak",
      "Eşiği ölçerek belirlemek",
      "Projeyi giriş, karar, çıkış diye ayırmak",
    ],
    on: ["e06-sicaklik", "e02-gerilim-bolucu"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum(
        "Projeyi üçe böl",
        "Her otomatik cihaz için bu tabloyu doldurabilirsin. Boş kalan satır, henüz düşünmediğin yerdir.",
        tablo(
          ["Bölüm", "Bu projede"],
          ["Giriş", "LDR ve 10 kΩ bölücü → A0"],
          ["Karar", "isik < esik"],
          ["Çıkış", "13 numaralı bacaktaki LED"],
        ),
      ),
      hazir("gece-lambasi", "Karanlıkta yanan lamba", [
        "LDR üstte, 10 kΩ altta. Karanlıkta LDR’nin direnci büyür, A0’daki gerilim ve okunan sayı küçülür.",
        "Işık sensörünü seçip ortam ışığını azalt. Seri monitörde sayının eşiğin altına indiği anda LED yanar.",
      ]),
      bolum("Eşik nereden gelir?", [
        "400 sayısı bir kural değil, bu devre için ölçülmüş bir değerdir. Kendi devrende önce aydınlıkta, sonra karanlıkta okunan sayıyı yaz; eşiği ikisinin arasına koy.",
        "Örnek: aydınlıkta 800, karanlıkta 100 okunuyorsa 450 iyi bir başlangıçtır.",
      ]),
    ],
    ayrinti: [
      taslak(
        "Eşiği karta öğret",
        [
          "Kart iki ölçümden eşiği kendisi de hesaplayabilir. Aşağıda ortalama kullanılıyor.",
          "Bu yöntemle cihazı başka odaya taşıyınca programı değil ölçümü yenilersin.",
        ],
        `int esikBul(int aydinlik, int karanlik) {
  return (aydinlik + karanlik) / 2;
}

void setup() {
  Serial.begin(9600);
  Serial.println(esikBul(800, 100));
  Serial.println(esikBul(610, 40));
}

void loop() {
}`,
        "450\n325",
      ),
      bolum("Lamba sensörü aydınlatırsa", [
        "LED’in ışığı sensöre düşerse kart “aydınlandı” sanıp söndürür, kararınca yeniden yakar. Lamba yanıp söner.",
        "İki çözüm vardır: sensörü ışığı görmeyecek yere koymak ve iki eşik kullanmak. Gerçek lambalarda ikisi birlikte uygulanır.",
      ]),
      bolum("Gerçek lambaya geçiş", [
        "Uno’nun bacağı küçük LED içindir. 12 voltluk LED şerit için araya transistör konur; program aynı kalır.",
        "230 voltluk lamba bağlamak bu eğitimin konusu değildir. O iş için onaylı hazır ürün kullan ya da yetkili elektrikçiye bırak.",
      ]),
    ],
    terimler: [
      [
        "geri besleme",
        "feedback",
        "Çıkışın girişi etkilemesi; lambanın kendi sensörünü aydınlatması gibi.",
      ],
      [
        "ortam ışığı",
        "ambient light",
        "Sensörün bulunduğu yerdeki genel aydınlık.",
      ],
      [
        "otomatik denetim",
        "automatic control",
        "Cihazın ölçüp karar vererek kendi kendine çalışması.",
      ],
    ],
    hatalar: [
      [
        "Başkasının programındaki eşiği aynen kullanmak",
        "LDR, direnç ve oda farklıdır; lamba hiç yanmaz ya da hiç sönmez.",
        "Kendi devrende iki ölçüm yap ve arasını al.",
      ],
      [
        "LDR ile sabit direnci yer değiştirip kodu değiştirmemek",
        "Okumanın yönü tersine döner; lamba gündüz yanar.",
        "Ya bağlantıyı düzelt ya da < işaretini > yap.",
      ],
      [
        "Sensörü LED’in hemen yanına koymak",
        "Kendi ışığını gündüz sanar ve lamba yanıp söner.",
        "Arasına engel koy, iki eşik kullan.",
      ],
    ],
    gercek: [
      "Telefon, konuşurken kulağa yaklaşınca ekranı ışık ve yakınlık sensörüyle karartır; karar bölümü yine bir eşiktir.",
      "Sera perdesi motoru aynı mantıkla çalışır: ışık eşiği aşınca perde iner, akşam açılır.",
    ],
    kavram: [
      {
        s: "Lamba gündüz yanıyor, gece sönüyor. Program örnektekiyle aynı. Neden?",
        d: "LDR ile sabit direncin yeri değişmiş",
        y: {
          "LED ters takılı": "Ters LED hiç yanmazdı.",
          "Eşik çok büyük": "O zaman hep yanardı.",
          "Serial.begin eksik": "Karar bölümü seri iletişimden etkilenmez.",
        },
        n: "LDR altta olunca aydınlıkta okuma küçülür ve koşul ters sonuç verir.",
        i: "Okuma, ışık artınca ne yöne gidiyor?",
      },
      {
        s: "Aydınlıkta 700, karanlıkta 200 okunuyor. Hangi eşik uygundur?",
        d: "450",
        y: {
          "150": "Karanlıkta bile altına inilmez; lamba hiç yanmaz.",
          "750": "Aydınlıkta da altında kalınır; lamba hep yanar.",
          "200": "Tam sınırda; küçük oynama lambayı titretir.",
        },
        n: "Eşik iki ölçümün arasında ve ikisinden de uzak olmalıdır.",
        i: "İki değerin ortası.",
      },
      {
        s: "Hangi cihaz giriş, karar ve çıkış üçlüsüne uymaz?",
        d: "Duvar anahtarıyla yanan ampul",
        y: {
          Termostat: "Sıcaklık okur, karşılaştırır, ısıtıcıyı yönetir.",
          "Otomatik kapı": "Hareketi okur, karar verir, motoru çalıştırır.",
          "Park sensörü": "Uzaklığı okur, sesi ona göre ayarlar.",
        },
        n: "Anahtar yolu elle tamamlar; ölçen ve karar veren bir bölüm yoktur.",
        i: "Hangisinde karar veren sensin?",
      },
    ],
    cikti: [
      (r) => {
        const [i, e] = [
          pick(r, [120, 250, 380, 520, 700]),
          pick(r, [300, 400, 450]),
        ];
        return {
          k: yaz(
            `int isik = ${i};\nint esik = ${e};\nSerial.println(isik < esik ? "LED yanik" : "LED sonuk");`,
          ),
          c: i < e ? "LED yanik" : "LED sonuk",
          n: `${i} < ${e} ${i < e ? "doğru" : "yanlış"}.`,
          i: "Küçük sayı karanlık demektir.",
        };
      },
      (r) => {
        const [a, k] = [int(r, 60, 95) * 10, int(r, 2, 20) * 10];
        return {
          s: `İki ölçümün ortası kaçtır? ${YALNIZ}`,
          k: `aydınlık = ${a}\nkaranlık = ${k}\neşik = (aydınlık + karanlık) / 2`,
          c: String((a + k) / 2),
          n: `(${a} + ${k}) / 2 = ${(a + k) / 2}.`,
          i: "Topla, ikiye böl.",
        };
      },
      {
        s: "LDR 30 kΩ (karanlık), alt direnç 10 kΩ. analogRead yaklaşık kaç? Kesri at, tam sayı yaz.",
        k: "volt = 5 * 10 / (30 + 10)\nokunan = volt * 1023 / 5",
        c: "255",
        n: "Volt 1,25’tir; 1,25 × 1023 / 5 = 255,75, tam kısmı 255.",
        i: "Çıkış, 5 voltun dörtte biri.",
        t: [["767", "LDR’nin payını hesapladın; çıkış alt dirençtedir."]],
      },
    ],
    bosluk: [
      {
        s: "Karanlıkta yaksın (karanlıkta okuma küçük).",
        k: "digitalWrite(LED, isik ___ esik);",
        a: [["<"]],
        c: "isik < esik",
        n: "Okuma eşiğin altına inince koşul doğru olur.",
        i: "Karanlıkta sayı küçülüyor.",
        t: [[0, [">"], "Böyle gündüz yanar."]],
      },
      {
        s: "Eşiği iki ölçümün ortasına koy.",
        k: "int esik = (aydinlik ___ karanlik) / ___;",
        a: [["+"], ["2"]],
        c: "(aydinlik + karanlik) / 2",
        n: "İki sayının ortalaması tam ortalarındaki değerdir.",
        i: "Ortalama nasıl alınır?",
        t: [[0, ["-"], "Fark, ortayı değil aradaki uzaklığı verir."]],
      },
      {
        s: "Üç bölümü adlandır: giriş, karar, çıkış.",
        k: "analogRead(A0): ___\nisik < esik: ___\ndigitalWrite(13, …): ___",
        a: [["giriş", "giris"], ["karar"], ["çıkış", "cikis"]],
        c: "giriş, karar, çıkış",
        n: "Ortamı okumak giriş, karşılaştırmak karar, LED’i yönetmek çıkıştır.",
        i: "Oku, düşün, davran.",
      },
    ],
    kaynaklar: [
      sparkfun(
        "voltage-dividers",
        "Voltage Dividers: Reading Resistive Sensors",
      ),
      dil("functions/analog-io/analogRead", "analogRead()"),
    ],
  }),
  ders("e06-millis", {
    neden:
      "delay beklerken kart sağır ve kördür. İki işi birlikte yürütmek için beklemek yerine saate bakarsın; oyunlar, robotlar ve bütün gerçek cihazlar böyle çalışır.",
    nerede:
      "Yanıp sönerken buton dinleyen her cihazda, robotlarda ve oyun döngülerinde.",
    hedefler: [
      "millis ile zaman farkı ölçmek",
      "delay kullanmadan yanıp sönmek",
      "Aynı programda iki bağımsız iş yürütmek",
    ],
    on: ["e06-buton-sayaci"],
    sure: 25,
    zorluk: 4,
    giris: [
      bolum("Mutfaktaki saat", [
        "Yumurta haşlarken sekiz dakika tencereye bakmazsın; saate bakıp başka işler yaparsın ve arada “süre doldu mu?” diye sorarsın. delay tencerenin başında beklemek, millis saate bakmaktır.",
        "`millis()` kart açıldığından beri geçen milisaniyeyi döndürür. Şimdiki zamandan son işin zamanını çıkarırsan aradan geçen süreyi bulursun.",
      ]),
      hazir("millis", "İki iş birden", [
        "Kırmızı LED yarım saniyede bir değişir; yeşil LED butona hemen yanıt verir. loop hiçbir yerde beklemez.",
        "Her turda tek soru sorulur: son değişimden beri en az 500 ms geçti mi? Geçtiyse iş yapılır ve `sonDegisim` yenilenir.",
      ]),
      bolum(
        "delay ile karşılaştır",
        "Aynı görünen iki program, butona basınca ayrılır.",
        tablo(
          ["", "delay", "millis"],
          [
            "Bekleme sırasında",
            "Hiçbir satır çalışmaz",
            "loop dönmeyi sürdürür",
          ],
          ["Buton", "En geç bekleme bitince", "Hemen"],
          ["İkinci iş", "Sıraya girer", "Kendi süresiyle yürür"],
          ["Yazımı", "Kısa", "Bir değişken ve bir if ister"],
        ),
      ),
    ],
    ayrinti: [
      taslak(
        "İki ayrı süre",
        "Her işin kendi “son” değişkeni olur. Biri 300, öteki 500 ms’de bir yazar; birbirlerini beklemezler.",
        `unsigned long sonA = 0;
unsigned long sonB = 0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  unsigned long simdi = millis();
  if (simdi - sonA >= 300) {
    sonA = simdi;
    Serial.println("A");
  }
  if (simdi - sonB >= 500) {
    sonB = simdi;
    Serial.println("B");
  }
}`,
        "A\nB\nA\nA\nB",
        { sure: 1100 },
      ),
      bolum("Neden unsigned long?", [
        "millis hızla büyür. Uno’da int en çok 32.767 tutar; bu yalnız 32 saniyedir. `unsigned long` yaklaşık 49 gün yeter.",
        "49 gün sonra sayaç sıfırlanır. `simdi - son >= sure` yazımı bu anda da doğru çalışır; `simdi >= son + sure` yazımı bozulabilir. Bu yüzden çıkarma biçimini alışkanlık edin.",
      ]),
      bolum("delay ne zaman uygundur?", [
        "Kurulumda sensörün ısınmasını beklemek ya da tek iş yapan kısa deneme için delay iyidir; kodu kısa tutar.",
        "Butona, sensöre ya da ikinci LED’e aynı anda yanıt vermen gerekiyorsa millis’e geç.",
      ]),
    ],
    terimler: [
      [
        "millis",
        "millis",
        "Kart açıldığından beri geçen milisaniyeyi döndüren fonksiyon.",
      ],
      [
        "beklemesiz program",
        "non-blocking code",
        "Bir işi beklerken ötekileri durdurmayan program.",
      ],
      [
        "taşma",
        "overflow",
        "Sayının türün tutabileceği en büyük değeri aşıp baştan başlaması.",
      ],
    ],
    hatalar: [
      [
        "Süre dolunca sonDegisim’i yenilememek",
        "Koşul bundan sonra hep doğru kalır; iş her turda yapılır.",
        "if’in ilk satırında sonDegisim = simdi; yaz.",
      ],
      [
        "millis değerini int’te tutmak",
        "Uno’da 32 saniye sonra taşar ve süreler bozulur. Laboratuvarda int 32 bit olduğu için bu hatayı orada göremezsin.",
        "unsigned long kullan.",
      ],
      [
        "millis’li programda bir yere delay bırakmak",
        "O delay süresince iki iş de durur; yöntemin yararı kaybolur.",
        "Bütün beklemeleri zaman karşılaştırmasına çevir.",
      ],
    ],
    gercek: [
      "Elektrikli scooter hızı, freni, ışığı ve ekranı aynı döngüde yönetir; içinde delay olsaydı fren gecikirdi.",
      "Oyun geliştiriciler JavaScript’te aynı işi yapar: iki kare arasında geçen süreyi ölçüp hareketi ona göre ilerletir.",
    ],
    kavram: [
      {
        s: "simdi 5200, sonDegisim 4800, ARALIK 500. if’e girilir mi?",
        d: "Hayır; 400 ms geçmiş",
        y: {
          "Evet; 5200, 500’den büyük":
            "Karşılaştırılan geçen süredir, şimdiki zaman değil.",
          "Evet; sonDegisim büyük": "Fark hesaplanır: 400.",
          "Program durur": "Koşul yanlışsa yalnız o blok atlanır.",
        },
        n: "5200 − 4800 = 400, 500’den küçüktür. Döngü sürer ve az sonra yeniden sorulur.",
        i: "Farkı hesapla.",
      },
      {
        s: "LED bir kez yandıktan sonra titreyerek sürekli değişiyor. Hangi satır eksik?",
        d: "sonDegisim = simdi;",
        y: {
          "pinMode(13, OUTPUT);": "Eksik olsaydı LED sönük kalırdı.",
          "delay(500);": "Amaç delay kullanmamaktı.",
          "Serial.begin(9600);": "LED’i etkilemez.",
        },
        n: "Son zaman yenilenmezse fark hep 500’den büyük kalır ve durum her turda çevrilir.",
        i: "İkinci turda fark kaç olur?",
      },
      {
        s: "Hangi işte delay yeterlidir?",
        d: "setup içinde sensörün açılması için 100 ms beklemek",
        y: {
          "Sayaç gösterirken buton dinlemek": "Buton beklerken kaçar.",
          "İki motoru farklı hızlarda sürmek": "Motorlar birbirini bekler.",
          "Müzik çalarken durdurma düğmesine bakmak":
            "Düğme nota bitene kadar görülmez.",
        },
        n: "Kurulumda başka iş yoktur; kısa bekleme kimseyi geciktirmez.",
        i: "Hangisinde aynı anda yapılacak ikinci iş yok?",
      },
    ],
    cikti: [
      (r) => {
        const son = int(r, 10, 40) * 100;
        const gecen = pick(r, [200, 400, 500, 700, 900]);
        const ara = pick(r, [300, 500, 800]);
        return {
          k: yaz(
            `unsigned long simdi = ${son + gecen};\nunsigned long son = ${son};\nif (simdi - son >= ${ara}) {\n  Serial.println("yap");\n} else {\n  Serial.println("bekle");\n}`,
          ),
          c: gecen >= ara ? "yap" : "bekle",
          n: `Geçen süre ${gecen} ms; ${gecen} >= ${ara} ${gecen >= ara ? "doğru" : "yanlış"}.`,
          i: "Önce çıkar, sonra karşılaştır.",
        };
      },
      (r) => {
        const a = pick(r, [100, 200, 250, 500]);
        return {
          s: `İş 2 saniyede kaç kez yapılır? ${YALNIZ}`,
          k: `if (simdi - son >= ${a}) {\n  son = simdi;\n  isYap();\n}`,
          c: String(2000 / a),
          n: `2 saniye 2000 ms’dir: 2000 / ${a} = ${2000 / a}.`,
          i: "Saniyeyi milisaniyeye çevir.",
        };
      },
      {
        s: "Butona 1200. ms’de basılıp 1300. ms’de bırakıldı. LED yandı mı? “evet” ya da “hayır” yaz.",
        k: "void loop() {\n  digitalWrite(12, digitalRead(2) == LOW);\n  delay(1000);\n}",
        c: "hayır",
        n: "Okuma yaklaşık 0, 1000 ve 2000. ms’de yapılır; basış iki okuma arasında kalır ve görülmez.",
        i: "digitalRead hangi anlarda çalışıyor?",
        t: [["evet", "O sırada program delay içindeydi; butonu okumadı."]],
      },
    ],
    bosluk: [
      {
        s: "Süre doldu mu diye sor.",
        k: "if (simdi ___ son >= ARALIK) {\n  son = ___;\n}",
        a: [["-"], ["simdi"]],
        c: "simdi - son, son = simdi",
        n: "Geçen süre çıkarmayla bulunur; iş yapılınca son zaman yenilenir.",
        i: "Geçen süre iki zamanın farkıdır.",
        t: [[1, ["0"], "0 yazarsan fark hep büyük kalır."]],
      },
      {
        s: "Kartın açılışından beri geçen süreyi al.",
        k: "unsigned long simdi = ___();",
        a: [["millis"]],
        c: "millis()",
        n: "millis milisaniye döndürür.",
        i: "Milisaniye sözcüğünün kısaltması.",
        t: [[0, ["delay"], "delay bekler, zamanı döndürmez."]],
      },
      {
        s: "Uno’da millis için uygun türü yaz (iki sözcük).",
        k: "___ son = 0;",
        a: [["unsigned long", "uint32_t"]],
        c: "unsigned long",
        n: "millis unsigned long döndürür; int 32 saniyede taşar.",
        i: "İşaretsiz ve uzun.",
        t: [[0, ["int"], "Uno’da int en çok 32.767 tutar."]],
      },
    ],
    kaynaklar: [
      dil("functions/time/millis", "millis()"),
      ornek("digital/BlinkWithoutDelay", "Blink Without Delay"),
    ],
  }),
  ders("e06-servo", {
    neden:
      "Işık yakmaktan hareket ettirmeye geçiyoruz. Servo, verdiğin açıya gidip orada durur; robot kolu, model uçak ve kamera kafası onunla yönetilir.",
    nerede:
      "Robot kollarında, model araçların direksiyonunda ve otomatik vanalarda.",
    hedefler: [
      "Servoyu üç kablosuyla bağlamak",
      "Servo kitaplığını kullanmak",
      "Beslemenin neden ayrı olması gerektiğini açıklamak",
    ],
    on: ["e05-pwm", "e05-analog-giris"],
    sure: 20,
    zorluk: 3,
    giris: [
      bolum("Servo nedir?", [
        "Servo içinde motor, dişliler ve konumunu ölçen bir potansiyometre bulunan parçadır. Sen açıyı söylersin; içindeki küçük devre o açıya gelene kadar motoru döndürür.",
        "Üç kablosu vardır: besleme (kırmızı, 5 V), toprak (kahverengi ya da siyah, GND) ve sinyal (turuncu ya da sarı, kart bacağı). Çoğu 0 ile 180 derece arasında döner.",
      ]),
      hazir("servo", "Düğmeyle dönen kol", [
        "`#include <Servo.h>` hazır kitaplığı ekler. `motor.attach(9)` hangi bacakta olduğunu, `motor.write(90)` gideceği açıyı söyler.",
        "Potansiyometrenin 0–1023 değeri map ile 0–180 dereceye çevrilir.",
      ]),
      bolum(
        "Açı nasıl gönderilir?",
        "Kitaplık her 20 milisaniyede bir darbe gönderir. Darbenin uzunluğu açıyı anlatır. Değerler servo modeline göre biraz değişir.",
        tablo(
          ["Darbe", "Açı"],
          ["yaklaşık 0,5 ms", "0°"],
          ["yaklaşık 1,5 ms", "90°"],
          ["yaklaşık 2,4 ms", "180°"],
        ),
      ),
    ],
    ayrinti: [
      taslak(
        "Yavaş hareket",
        [
          "write(180) kolu elinden geldiğince hızlı götürür. Yumuşak hareket için açıyı birer birer artırıp araya kısa bekleme koy.",
          "Adım başına 10 ms, 90 dereceyi yaklaşık 0,9 saniyede tamamlar.",
        ],
        `#include <Servo.h>

Servo motor;

void setup() {
  motor.attach(9);
  for (int aci = 0; aci <= 90; aci++) {
    motor.write(aci);
    delay(10);
  }
}

void loop() {
}`,
        undefined,
        { sahne: "servo", sure: 1200, bacak: [[1150, 9, "aci", 90]] },
      ),
      bolum("Besleme sorunu", [
        "Küçük bir servo hareket ederken 200 mA’den, zorlanınca 500 mA’den çok çekebilir. Karttan beslersen gerilim düşer, kart yeniden başlar ve kol titrer.",
        "Birden çok servoda ayrı bir 5 voltluk kaynak kullan. Kaynağın GND’sini kartın GND’siyle birleştir; yoksa sinyal anlaşılmaz.",
      ]),
      bolum("Benzetimin sınırı", [
        "Laboratuvardaki servo ağırlık taşımaz, titremez ve istenen açıya hemen gider. Gerçek servonun dönmesi zaman alır; 60 derece için 0,1 saniye dolayındadır.",
        "Mekanik sınırlar da vardır: kolu elle zorlamak dişlileri kırar. Gerçek devrede önce 90 dereceye gönderip kolu öyle tak.",
      ]),
    ],
    terimler: [
      [
        "servo motor",
        "servo motor",
        "Verilen açıya gidip orada duran, konumunu kendisi denetleyen motor.",
      ],
      [
        "kitaplık",
        "library",
        "Hazır fonksiyonları bir araya getiren ve #include ile eklenen kod.",
      ],
      ["darbe", "pulse", "Sinyalin kısa süre yükselip düşmesi."],
      [
        "nesne",
        "object",
        "Bir sınıftan üretilen, kendi verisi ve işlevleri olan değişken; Servo motor; gibi.",
      ],
    ],
    hatalar: [
      [
        "attach satırını unutmak",
        "Kitaplık hangi bacağa sinyal vereceğini bilmez; write etkisiz kalır.",
        "setup içinde motor.attach(9); yaz.",
      ],
      [
        "Birkaç servoyu kartın 5V ucundan beslemek",
        "Toplam akım kartın verebileceğini aşar; kart yeniden başlar.",
        "Ayrı 5 V kaynak kullan, GND’leri birleştir.",
      ],
      [
        "Servoyu analogWrite ile yönetmeye çalışmak",
        "analogWrite’ın darbeleri servonun beklediği süre ve sıklıkta değildir.",
        "Servo.h kitaplığını kullan.",
      ],
    ],
    gercek: [
      "Model uçakta kanatçıkları dört küçük servo oynatır; kumandadaki çubuğun potansiyometresi açıya çevrilir.",
      "Otomatik yem makinesi servoyla kapağı 60 derece açar, iki saniye bekler ve kapatır.",
    ],
    kavram: [
      {
        s: "Servo dönerken kart yeniden başlıyor. En olası neden nedir?",
        d: "Servonun çektiği akım kartın beslemesini düşürüyor",
        y: {
          "Program çok uzun":
            "Program uzunluğu hareketle birlikte sorun çıkarmaz.",
          "Açı 180’den küçük": "Küçük açı zararsızdır.",
          "Sinyal kablosu kısa": "Kısa kablo sorun değildir.",
        },
        n: "Besleme gerilimi düşünce mikrodenetleyici sıfırlanır; servoyu ayrı kaynaktan besle.",
        i: "Hareket başlayınca ne artar?",
      },
      {
        s: "Servo ayrı pille besleniyor, sinyal bağlı, ama hareket etmiyor. Ne eksik olabilir?",
        d: "Pilin eksisi ile kartın GND’si arasındaki bağlantı",
        y: {
          "Sinyal kablosuna direnç": "Hareketsizliğin nedeni bu değildir.",
          "İkinci bir pil": "Bir uygun kaynak yeterlidir.",
          "Serial.begin": "Servo seri iletişim kullanmaz.",
        },
        n: "Sinyal, ortak toprağa göre okunur. Ortak GND yoksa darbenin anlamı olmaz.",
        i: "Gerilim hangi iki nokta arasındaydı?",
      },
      {
        s: "map(okunan, 0, 1023, 180, 0) yazarsan servo nasıl davranır?",
        d: "Düğmenin tersine döner",
        y: {
          "Hiç dönmez": "Açı yine 0–180 arasında değişir.",
          "Yarı yolda durur": "Tüm aralık kullanılır.",
          "İki kat hızlı döner": "map hızı değiştirmez.",
        },
        n: "Hedef aralığın uçları yer değiştiği için yön tersine döner.",
        i: "0 okununca açı kaç olur?",
      },
    ],
    cikti: [
      (r) => {
        const x = pick(r, [0, 341, 682, 1023]);
        return {
          k: yaz(`Serial.println(map(${x}, 0, 1023, 0, 180));`),
          c: String(Math.trunc((x * 180) / 1023)),
          n: `${x} × 180 / 1023 = ${Math.trunc((x * 180) / 1023)}${(x * 180) % 1023 ? " (kesir atılır)" : ""}.`,
          i: "x, 1023’ün kaçta kaçı?",
        };
      },
      (r) => {
        const [a, d] = [pick(r, [30, 60, 90, 180]), pick(r, [5, 10, 20])];
        return {
          s: `Kolun yolu kaç milisaniyede bitirir? ${YALNIZ}`,
          k: `for (int i = 0; i < ${a}; i++) {\n  motor.write(i);\n  delay(${d});\n}`,
          c: String(a * d),
          n: `${a} adım × ${d} ms = ${a * d} ms.`,
          i: "Kaç adım var, her biri ne kadar?",
        };
      },
      {
        k: yaz(
          "for (int aci = 0; aci <= 180; aci += 60) {\n  Serial.println(aci);\n}",
        ),
        c: "0\n60\n120\n180",
        n: "Açı 0’dan başlar, 60’ar artar; <= olduğu için 180 de yazılır.",
        i: "Son değer içeride mi?",
        t: [["0\n60\n120", "<= işareti 180’i de içerir."]],
      },
    ],
    bosluk: [
      {
        s: "Servoyu 9 numaralı bacağa bağla ve 45 dereceye gönder.",
        k: "motor.___(9);\nmotor.___(45);",
        a: [["attach"], ["write"]],
        c: "attach, write",
        n: "attach bacağı seçer, write açıyı verir.",
        i: "“Tak” ve “yaz” sözcüklerinin İngilizcesi.",
        t: [[1, ["analogWrite"], "analogWrite bir servo işlevi değildir."]],
      },
      {
        s: "Kitaplığı ekle ve nesneyi oluştur.",
        k: "#include <___.h>\n\n___ motor;",
        a: [["Servo"], ["Servo"]],
        c: "Servo.h, Servo motor;",
        n: "Dosyanın adı da sınıfın adı da Servo’dur; büyük S ile yazılır.",
        i: "Motorun türü, baş harfi büyük.",
        t: [[0, ["servo"], "Büyük küçük harf önemlidir: Servo."]],
      },
      {
        s: "Servonun kablolarını bağla.",
        k: "kırmızı: ___\nkahverengi: ___\nturuncu: bacak 9",
        a: [
          ["5V", "5v", "5 V"],
          ["GND", "gnd"],
        ],
        c: "5V, GND, 9",
        n: "Kırmızı besleme, kahverengi toprak, turuncu sinyaldir.",
        i: "Kırmızı artı tarafı anlatır.",
      },
    ],
    kaynaklar: [
      {
        title: "Arduino: Servo Motors",
        where: "Electronics",
        url: "https://docs.arduino.cc/learn/electronics/servo-motors/",
      },
      sparkfun("hobby-servo-tutorial", "Hobby Servo Tutorial"),
    ],
  }),
  ders("e06-robot-el", {
    neden:
      "Eğitimin son projesi öğrendiklerini birleştirir: buton okuma, iki servo, değişken durum ve yumuşak hareket. Küçük bir robotun içindeki mantığın tamamı buradadır.",
    nerede:
      "Tutucu robotlarda, protez el prototiplerinde ve paketleme makinelerinde.",
    hedefler: [
      "İki servoyu birlikte yönetmek",
      "Hedefe adım adım yaklaşmak",
      "Bir projeyi küçük parçalar hâlinde denemek",
    ],
    on: ["e06-servo", "e06-millis"],
    sure: 30,
    zorluk: 4,
    giris: [
      bolum(
        "Ne kuruyoruz?",
        "Butona basınca iki parmak karşılıklı kapanır, bırakınca açılır. Önce parçaları ve görevlerini yaz.",
        tablo(
          ["Parça", "Bacak", "Görevi"],
          ["Başparmak servosu", "10", "180 − açı: karşı yöne döner"],
          ["Parmaklar servosu", "9", "açı"],
          ["Buton", "2", "Basılıyken hedef: kapalı"],
        ),
      ),
      hazir("robot-el", "Hedefe yumuşakça git", [
        "`hedef` gitmek istediğimiz, `aci` şu anki açıdır. Her turda açı hedefe bir derece yaklaşır. Buton yarı yolda bırakılırsa el hemen geri döner; çünkü hedef her turda yeniden sorulur.",
        "Başparmak karşıda durduğu için aynı hareketin aynasını yapar: 180 − açı.",
      ]),
      bolum("Parça parça dene", [
        "Bütün programı bir kerede yazıp çalışmasını bekleme. Önce tek servoyu 20 ve 120 dereceye gönder, sonra ikincisini ekle, en son butonu bağla.",
        "Her adımda yalnız bir şey değiştiği için sorun çıktığında nereye bakacağını bilirsin.",
      ]),
    ],
    ayrinti: [
      taslak(
        "Hedefe yaklaşma fonksiyonu",
        [
          "Yaklaşma mantığını fonksiyona ayırınca servosuz da denenebilir. Aşağıda açı 20’den 23’e, sonra 21’e gider.",
          "Bu yaklaşım yalnız servoda değil; parlaklık, ses ve ekrandaki hareket için de kullanılır.",
        ],
        `int yaklas(int simdiki, int hedef) {
  if (simdiki < hedef) return simdiki + 1;
  if (simdiki > hedef) return simdiki - 1;
  return simdiki;
}

void setup() {
  Serial.begin(9600);
  int aci = 20;
  for (int i = 0; i < 4; i++) {
    aci = yaklas(aci, 23);
    Serial.println(aci);
  }
  for (int i = 0; i < 2; i++) {
    aci = yaklas(aci, 21);
    Serial.println(aci);
  }
}

void loop() {
}`,
        "21\n22\n23\n23\n22\n21",
      ),
      bolum("Gerçek ele geçerken", [
        "İki servo birlikte 1 amperi aşabilir; ayrı 5 voltluk kaynak gerekir ve GND’ler birleşir. Kapanma açısını önce boşta bul: parmaklar birbirine dayanıp zorlanırsa servo ısınır.",
        "Hareket eden parçaya elini yaklaştırmadan önce beslemeyi kes. Küçük servo canını yakmaz ama büyük robotlarda kural aynıdır.",
      ]),
      bolum("Buradan nereye?", [
        "Projeyi büyüt: seri monitörden açı gönder, potansiyometreyle kapanma miktarını ayarla ya da sıkışınca duracak bir sensör ekle.",
        "Program büyüyünce C++ eğitimindeki sınıf konusu işine yarar: her parmağın açısını, bacağını ve sınırlarını tek nesnede toplayabilirsin.",
      ]),
    ],
    terimler: [
      ["hedef değer", "setpoint", "Sistemin ulaşmaya çalıştığı değer."],
      ["tutucu", "gripper", "Robotun nesneyi kavrayan ucu."],
      [
        "prototip",
        "prototype",
        "Fikri denemek için yapılan ilk çalışan örnek.",
      ],
    ],
    hatalar: [
      [
        "İki servoya aynı açıyı vermek",
        "Karşılıklı duran parmaklar aynı yöne döner; el kapanmaz.",
        "Birine açı, ötekine 180 - açı yaz.",
      ],
      [
        "Kapanmayı for döngüsüyle sonuna kadar beklemek",
        "Döngü bitene kadar buton okunmaz; el yarı yolda durdurulamaz.",
        "Her loop turunda bir adım at ve hedefi yeniden sor.",
      ],
      [
        "Bütün parçaları bağlayıp ilk kez en sonunda denemek",
        "Hata beslemede mi, kabloda mı, programda mı ayırt edilemez.",
        "Her parçayı ekledikten sonra dene.",
      ],
    ],
    gercek: [
      "Paketleme robotu yumurtayı kırmamak için hedef açıya değil, basınç sensörünün verdiği sınıra kadar kapanır.",
      "3B yazıcıyla basılan protez el tasarımlarında her parmağı bir servo çeker; program bu dersteki yaklaşma mantığını kullanır.",
    ],
    kavram: [
      {
        s: "El kapanırken butonu yarıda bıraktın. Bu programda ne olur?",
        d: "El hemen açılmaya başlar",
        y: {
          "Önce tamamen kapanır":
            "Kapanmayı bekleyen bir döngü yok; her turda hedef yenilenir.",
          "Olduğu yerde kalır": "Hedef ACIK olur ve açı ona yürür.",
          "Program yeniden başlar": "Buton yalnız hedefi değiştirir.",
        },
        n: "Her turda buton okunup hedef yeniden belirlenir ve açı bir adım o yöne gider.",
        i: "Hedef ne sıklıkla hesaplanıyor?",
      },
      {
        s: "Kapanmayı iki kat yavaşlatmanın en kolay yolu nedir?",
        d: "delay(10) yerine delay(20) yazmak",
        y: {
          "KAPALI değerini ikiye bölmek": "El yarım kapanır, hızı değişmez.",
          "Butonu iki kez okumak": "Hareketin hızını değiştirmez.",
          "Servoyu 5 volttan ayırmak": "O zaman hiç dönmez.",
        },
        n: "Her adım bir derecedir; adımlar arasındaki süre iki katına çıkınca hareket iki kat uzar.",
        i: "Hızı belirleyen: adım büyüklüğü ve adım süresi.",
      },
      {
        s: "Başparmağa neden 180 - aci yazılıyor?",
        d: "Karşıda durduğu için ters yöne dönmesi gerekir",
        y: {
          "Servo 180’den küçük açı kabul etmediği için":
            "0–180 arasını kabul eder.",
          "Daha hızlı dönsün diye": "Hız aynı kalır.",
          "10 numaralı bacak ters çalıştığı için":
            "Bacağın böyle bir özelliği yoktur.",
        },
        n: "İki parmak birbirine yaklaşmalıdır; biri artarken öteki azalmalıdır.",
        i: "İki elini karşılıklı kapat ve dönüş yönlerine bak.",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 2, 16) * 10;
        return {
          k: yaz(
            `int aci = ${a};\nSerial.println(aci);\nSerial.println(180 - aci);`,
          ),
          c: `${a}\n${180 - a}`,
          n: `Aynadaki açı: 180 − ${a} = ${180 - a}.`,
          i: "İkisinin toplamı 180.",
        };
      },
      (r) => {
        const [a, h] = [int(r, 10, 20), int(r, 22, 30)];
        const n = int(r, 3, 12);
        const c = Math.min(h, a + n);
        return {
          k: yaz(
            `int aci = ${a};\nint hedef = ${h};\nfor (int i = 0; i < ${n}; i++) {\n  if (aci < hedef) aci++;\n}\nSerial.println(aci);`,
          ),
          c: String(c),
          n:
            c === h
              ? `Açı ${h} olunca koşul yanlış olur ve artış durur.`
              : `${n} turda ${n} derece artar: ${a} + ${n} = ${c}.`,
          i: "Hedefe ulaşınca artış sürer mi?",
        };
      },
      {
        s: "Tam kapanma kaç milisaniye sürer? Yalnız sayıyı yaz.",
        k: "ACIK = 20, KAPALI = 120\nher turda 1 derece, delay(10)",
        c: "1000",
        n: "100 derece × 10 ms = 1000 ms, yani 1 saniye.",
        i: "Kaç derece yol var?",
        t: [["1200", "Yol 120 değil, 20’den 120’ye 100 derecedir."]],
      },
    ],
    bosluk: [
      {
        s: "Açıyı hedefe bir adım yaklaştır.",
        k: "if (aci < hedef) {\n  aci___;\n} else if (aci > hedef) {\n  aci___;\n}",
        a: [
          ["++", " += 1", "+=1"],
          ["--", " -= 1", "-=1"],
        ],
        c: "aci++, aci--",
        n: "Küçükse artır, büyükse azalt; eşitse dokunma.",
        i: "Bir artır, bir azalt.",
        t: [[0, ["--"], "Hedeften uzaklaşır."]],
      },
      {
        s: "Hedefi butona göre seç (basılıysa kapalı).",
        k: "int hedef = digitalRead(BUTON) == LOW ? ___ : ___;",
        a: [
          ["KAPALI", "120"],
          ["ACIK", "20"],
        ],
        c: "KAPALI : ACIK",
        n: "Koşul doğruysa ilk değer, yanlışsa ikincisi seçilir. LOW, basılı demektir.",
        i: "Soru işaretinden sonraki, doğru durumdur.",
        t: [[0, ["ACIK", "20"], "Böyle basınca açılır, bırakınca kapanır."]],
      },
      {
        s: "Aynadaki parmağa açı ver.",
        k: "basparmak.write(___ - aci);",
        a: [["180"]],
        c: "180 - aci",
        n: "0 ile 180’in yerini değiştiren işlem 180’den çıkarmaktır.",
        i: "Servonun en büyük açısı.",
        t: [[0, ["90"], "90’dan büyük açılarda eksi değer çıkar."]],
      },
    ],
    kaynaklar: [
      {
        title: "Arduino: Servo Library",
        where: "Servo",
        url: "https://docs.arduino.cc/libraries/servo/",
      },
      sparkfun("hobby-servo-tutorial", "Hobby Servo Tutorial"),
    ],
  }),
);
