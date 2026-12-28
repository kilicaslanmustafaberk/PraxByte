/** Parçaların uçları, ölçüleri ve değer aralıkları. Uç konumları parçanın sol üst köşesine göredir. */
import { cev } from "../dil/index.ts";
import type { LedRengi, ParcaTuru } from "./tip.ts";

export interface UcBilgisi {
  ad: string;
  x: number;
  y: number;
  /** Uzun ad: ekran okuyucu ve açıklamalar için. */
  uzun: string;
}
export interface ParcaBilgisi {
  ad: string;
  /** Kimliklerin ilk harfi: r1, d2 … */
  on: string;
  w: number;
  h: number;
  uclar: UcBilgisi[];
  deger?: {
    ad: string;
    birim: string;
    ilk: number;
    enAz: number;
    enCok: number;
    /** Değer yalnız bu listeden seçilir. */
    secenek?: number[];
    adim?: number;
  };
  ne: string;
}
const u = (ad: string, x: number, y: number, uzun: string): UcBilgisi => ({
  ad,
  x,
  y,
  uzun,
});
const ikili = (a: string, b: string, w = 80, y = 20) => [
  u("a", 0, y, a),
  u("b", w, y, b),
];

const dijital = Array.from({ length: 14 }, (_, i) => 13 - i);
export const ARDUINO_BACAKLARI: UcBilgisi[] = [
  u("gnd2", 60, 0, cev("GND (toprak)")),
  ...dijital.map((n, i) =>
    u(
      String(n),
      80 + i * 20,
      0,
      n < 2
        ? cev("{0} numaralı bacak (seri iletişim)", n)
        : cev("{0} numaralı bacak", n),
    ),
  ),
  u("33", 100, 160, cev("3,3 V çıkışı")),
  u("5v", 120, 160, cev("5 V çıkışı")),
  u("gnd", 140, 160, cev("GND (toprak)")),
  u("gnd3", 160, 160, cev("GND (toprak)")),
  ...[0, 1, 2, 3, 4, 5].map((n) =>
    u(`A${n}`, 220 + n * 20, 160, cev("A{0} analog girişi", n)),
  ),
];

export const PARCALAR: Record<ParcaTuru, ParcaBilgisi> = {
  pil: {
    ad: cev("Pil"),
    on: "p",
    w: 80,
    h: 40,
    uclar: ikili(cev("artı kutup"), cev("eksi kutup")),
    deger: {
      ad: cev("Gerilim"),
      birim: "V",
      ilk: 9,
      enAz: 1.5,
      enCok: 12,
      secenek: [1.5, 3, 4.5, 5, 6, 9, 12],
    },
    ne: cev("Devreye enerji veren kaynak."),
  },
  direnc: {
    ad: cev("Direnç"),
    on: "r",
    w: 80,
    h: 40,
    uclar: ikili(cev("birinci uç"), cev("ikinci uç")),
    deger: {
      ad: cev("Direnç"),
      birim: "Ω",
      ilk: 220,
      enAz: 10,
      enCok: 1_000_000,
      secenek: [
        10, 47, 100, 150, 220, 330, 470, 680, 1000, 2200, 4700, 10_000, 47_000,
        100_000, 1_000_000,
      ],
    },
    ne: cev("Akımı sınırlar."),
  },
  led: {
    ad: "LED",
    on: "d",
    w: 60,
    h: 40,
    uclar: ikili(
      cev("artı bacak (anot, uzun)"),
      cev("eksi bacak (katot, kısa)"),
      60,
    ),
    ne: cev("Üzerinden doğru yönde akım geçince ışık verir."),
  },
  anahtar: {
    ad: cev("Anahtar"),
    on: "s",
    w: 80,
    h: 40,
    uclar: ikili(cev("birinci uç"), cev("ikinci uç")),
    ne: cev("Bıraktığın konumda kalır; devreyi açar ya da kapatır."),
  },
  buton: {
    ad: cev("Buton"),
    on: "b",
    w: 80,
    h: 40,
    uclar: ikili(cev("birinci uç"), cev("ikinci uç")),
    ne: cev("Yalnız basılı tutulduğu sürece iki ucunu birleştirir."),
  },
  pot: {
    ad: cev("Potansiyometre"),
    on: "v",
    w: 80,
    h: 60,
    uclar: [
      u("a", 0, 40, cev("birinci uç")),
      u("o", 40, 60, cev("orta uç")),
      u("b", 80, 40, cev("ikinci uç")),
    ],
    deger: {
      ad: cev("Düğmenin konumu"),
      birim: "%",
      ilk: 50,
      enAz: 0,
      enCok: 100,
      adim: 1,
    },
    ne: cev("Düğmesi çevrilen ayarlı direnç (10 kΩ)."),
  },
  ldr: {
    ad: cev("Işık sensörü (LDR)"),
    on: "l",
    w: 80,
    h: 40,
    uclar: ikili(cev("birinci uç"), cev("ikinci uç")),
    deger: {
      ad: cev("Ortam ışığı"),
      birim: "%",
      ilk: 60,
      enAz: 0,
      enCok: 100,
      adim: 1,
    },
    ne: cev("Işık arttıkça direnci azalır."),
  },
  sicaklik: {
    ad: cev("Sıcaklık sensörü (TMP36)"),
    on: "t",
    w: 80,
    h: 60,
    uclar: [
      u("a", 20, 60, cev("besleme (+)")),
      u("o", 40, 60, cev("ölçüm çıkışı")),
      u("b", 60, 60, cev("toprak (−)")),
    ],
    deger: {
      ad: cev("Ortam sıcaklığı"),
      birim: "°C",
      ilk: 24,
      enAz: -10,
      enCok: 60,
      adim: 1,
    },
    ne: cev("Sıcaklığı gerilime çevirir: 0,5 V + derece başına 10 mV."),
  },
  kondansator: {
    ad: cev("Kondansatör"),
    on: "c",
    w: 60,
    h: 40,
    uclar: ikili(cev("artı bacak"), cev("eksi bacak"), 60),
    deger: {
      ad: cev("Sığa"),
      birim: "µF",
      ilk: 1000,
      enAz: 10,
      enCok: 4700,
      secenek: [10, 47, 100, 220, 470, 1000, 2200, 4700],
    },
    ne: cev("Yükü kısa süre saklar; yavaş dolar, yavaş boşalır."),
  },
  diyot: {
    ad: cev("Diyot"),
    on: "y",
    w: 80,
    h: 40,
    uclar: ikili(cev("anot"), cev("katot (çizgili uç)")),
    ne: cev("Akımı yalnız tek yönde geçirir."),
  },
  transistor: {
    ad: cev("Transistör (NPN)"),
    on: "q",
    w: 60,
    h: 60,
    uclar: [
      u("b", 0, 40, cev("beyz")),
      u("k", 40, 0, cev("kolektör")),
      u("e", 40, 60, cev("emiter")),
    ],
    ne: cev("Küçük bir akımla büyük bir akımı açıp kapatır."),
  },
  servo: {
    ad: cev("Servo motor"),
    on: "m",
    w: 100,
    h: 100,
    uclar: [
      u("s", 20, 100, cev("sinyal")),
      u("a", 40, 100, cev("besleme (+)")),
      u("b", 60, 100, cev("toprak (−)")),
    ],
    ne: cev("Kolunu istenen açıya getirir ve orada tutar."),
  },
  zil: {
    ad: cev("Buzzer (zil)"),
    on: "z",
    w: 60,
    h: 60,
    uclar: [
      u("a", 20, 60, cev("artı bacak")),
      u("b", 40, 60, cev("eksi bacak")),
    ],
    ne: cev(
      "tone ile verilen sıklıkta ses çıkarır; burada sıklığı yazıyla görürsün.",
    ),
  },
  rgb: {
    ad: cev("RGB LED"),
    on: "g",
    w: 80,
    h: 60,
    uclar: [
      u("r", 10, 60, cev("kırmızı (anot)")),
      u("k", 30, 60, cev("ortak eksi (katot, en uzun)")),
      u("g", 50, 60, cev("yeşil (anot)")),
      u("b", 70, 60, cev("mavi (anot)")),
    ],
    ne: cev(
      "Tek gövdede kırmızı, yeşil ve mavi LED vardır; parlaklıkları karışınca öteki renkler oluşur.",
    ),
  },
  gosterge: {
    ad: cev("Yedi parçalı gösterge"),
    on: "h",
    w: 180,
    h: 120,
    uclar: [
      ...["a", "b", "c", "d", "e", "f", "g"].map((n, i) =>
        u(n, 10 + i * 20, 120, cev("{0} parçası (anot)", n)),
      ),
      u("dp", 150, 120, cev("nokta (anot)")),
      u("k", 170, 120, cev("ortak eksi (katot)")),
    ],
    ne: cev(
      "Yedi LED parçası ve bir nokta ile rakam gösterir. Bu model ortak katotludur: ortak uç GND’ye, parçalar HIGH ile yanar.",
    ),
  },
  motor: {
    ad: cev("DC motor"),
    on: "n",
    w: 80,
    h: 60,
    uclar: [u("a", 0, 30, cev("birinci uç")), u("b", 80, 30, cev("ikinci uç"))],
    ne: cev(
      "Gerilim verilince döner; uçları yer değiştirince ters yöne döner. Burada 30 Ω’luk sabit bir yük sayılır.",
    ),
  },
  role: {
    ad: cev("Röle (5 V)"),
    on: "k",
    w: 120,
    h: 80,
    uclar: [
      u("a", 20, 80, cev("bobin, birinci uç")),
      u("b", 100, 80, cev("bobin, ikinci uç")),
      u("nk", 20, 0, cev("normalde kapalı uç (NC)")),
      u("o", 60, 0, cev("ortak uç (COM)")),
      u("no", 100, 0, cev("normalde açık uç (NO)")),
    ],
    ne: cev(
      "Bobininden akım geçince içindeki anahtarı çeker. Küçük bir devre, ondan ayrı duran başka bir devreyi açıp kapatır.",
    ),
  },
  pir: {
    ad: cev("Hareket sensörü (PIR)"),
    on: "i",
    w: 80,
    h: 60,
    uclar: [
      u("a", 20, 60, cev("besleme (+)")),
      u("o", 40, 60, cev("hareket çıkışı")),
      u("b", 60, 60, cev("toprak (−)")),
    ],
    deger: {
      ad: cev("Önünde hareket var"),
      birim: "",
      ilk: 0,
      enAz: 0,
      enCok: 1,
      adim: 1,
    },
    ne: cev("Önünde sıcak bir cisim hareket edince çıkışını HIGH yapar."),
  },
  mesafe: {
    ad: cev("Mesafe sensörü (HC-SR04)"),
    on: "e",
    w: 100,
    h: 60,
    uclar: [
      u("a", 20, 60, cev("besleme (Vcc)")),
      u("t", 40, 60, cev("tetik (Trig)")),
      u("e", 60, 60, cev("yankı (Echo)")),
      u("b", 80, 60, cev("toprak (Gnd)")),
    ],
    deger: {
      ad: cev("Engelin uzaklığı"),
      birim: "cm",
      ilk: 60,
      enAz: 2,
      enCok: 400,
      adim: 1,
    },
    ne: cev(
      "Duyulmayan bir ses gönderir; sesin engelden dönmesi ne kadar sürdüyse yankı ucunu o kadar süre HIGH tutar.",
    ),
  },
  arduino: {
    ad: "Arduino Uno",
    on: "u",
    w: 360,
    h: 160,
    uclar: ARDUINO_BACAKLARI,
    ne: cev("Yazdığın programı çalıştıran geliştirme kartı."),
  },
};

/** Parça listesinin bölümleri; her parça tam bir bölümdedir. */
export const PARCA_GRUPLARI: [ad: string, ParcaTuru[]][] = [
  [cev("Kaynak ve kart"), ["pil", "arduino"]],
  [
    cev("Temel parçalar"),
    ["direnc", "pot", "kondansator", "diyot", "transistor"],
  ],
  [
    cev("Düğme ve sensör"),
    ["anahtar", "buton", "ldr", "sicaklik", "pir", "mesafe"],
  ],
  [cev("Işık ve ses"), ["led", "rgb", "gosterge", "zil"]],
  [cev("Hareket ve anahtarlama"), ["servo", "motor", "role"]],
];

export const LED_RENKLERI: Record<LedRengi, { ad: string; gerilim: number }> = {
  kirmizi: { ad: cev("Kırmızı"), gerilim: 1.9 },
  sari: { ad: cev("Sarı"), gerilim: 2 },
  yesil: { ad: cev("Yeşil"), gerilim: 2.2 },
  mavi: { ad: cev("Mavi"), gerilim: 3 },
};
/** Işık yüzdesinden LDR direnci: karanlıkta 100 kΩ, tam ışıkta 500 Ω. */
export const ldrDirenci = (isik: number) => 100_000 * 0.005 ** (isik / 100);
/**
 * Sesin gidip dönme süresi, mikrosaniye: santimetre başına yaklaşık 58 µs. 400 cm menzilin sonudur; dönen ses
 * duyulmayınca HC-SR04 yankı ucunu 38 ms HIGH tutar.
 */
export const yankiSuresi = (cm: number) =>
  cm >= 400 ? 38_000 : Math.round(cm * 58.3);
/** Rölenin anahtarı çektiği bobin gerilimi ve bobin direnci. */
export const ROLE_ESIGI = 3.5;
export const ROLE_BOBINI = 70;
export const MOTOR_DIRENCI = 30;
/** Motorun hızı, 6 volttaki hızın yüzdesi; eksi değer ters yöndür. */
export const motorHizi = (volt: number) =>
  Math.abs(volt) < 0.5 ? 0 : Math.round((volt / 6) * 100);
/** 1500 → "1,5 k". */
export function buyukSayi(n: number): string {
  const [b, ek] =
    Math.abs(n) >= 1e6
      ? [1e6, " M"]
      : Math.abs(n) >= 1000
        ? [1000, " k"]
        : [1, " "];
  return `${sayiYaz(n / b)}${ek}`;
}
export const sayiYaz = (n: number, basamak = 2) =>
  n.toLocaleString("tr-TR", { maximumFractionDigits: basamak });
export function akimYaz(a: number): string {
  const m = Math.abs(a);
  if (m < 5e-7) return "0 mA";
  if (m < 1e-4) return `${sayiYaz(a * 1e6, 1)} µA`;
  return m >= 1 ? `${sayiYaz(a)} A` : `${sayiYaz(a * 1000)} mA`;
}
/** İçinde birden çok LED bulunan parçalar: [uç, renk]. Hepsinin eksi ucu `k` ortaktır. */
export const COKLU_LED: Partial<Record<ParcaTuru, [uc: string, LedRengi][]>> = {
  rgb: [
    ["r", "kirmizi"],
    ["g", "yesil"],
    ["b", "mavi"],
  ],
  gosterge: ["a", "b", "c", "d", "e", "f", "g", "dp"].map((n) => [
    n,
    "kirmizi",
  ]),
};
