import { cev } from "../dil/index.ts";
/**
 * Hat haritası (0.9.7, K74). Her eğitim bir hat, her durak birkaç modüldür. Aktarma durağı, birden çok
 * eğitimin gerçekten ortak konusudur; o eğitimlerin modülleri aynı durakta buluşur. `benzer`, aynı
 * düşüncenin başka eğitimdeki karşılığıdır. Her modülün tek bir durağı olduğunu birim testi denetler.
 */
import type { OgrenmeDurumu } from "./durum.ts";
import { type EgitimDurumu, egitimDurumu } from "./egitimDurumu.ts";
import { EGITIMLER, type Egitim, type Modul } from "./egitimler.ts";

export interface DurakTanimi {
  id: string;
  ad: string;
  /** Sütun ve satır; ekrandaki yer bunlardan hesaplanır. */
  x: number;
  y: number;
  /** Eğitim kimliği → duraktaki modül kodları. */
  moduller: Record<string, string[]>;
  /** Etiket durağın altına yazılır. */
  alt?: boolean;
}

const t = (
  egitim: string,
  y: number,
  l: [x: number, ad: string, moduller: string][],
): DurakTanimi[] =>
  l.map(([x, ad, m]) => ({
    id: `${egitim}-${m.split(" ")[0]}`,
    ad,
    x,
    y,
    moduller: { [egitim]: m.split(" ") },
  }));

const TANIMLAR: DurakTanimi[] = [
  ...t("web", 0, [
    [0, cev("İlk sayfa"), "W00 W10"],
    [1, cev("Metin ve tablo"), "W01 W11"],
    [2, cev("Formlar"), "W02 W12"],
    [3.2, cev("Medya ve erişim"), "W13 W14"],
    [4.4, cev("CSS temelleri"), "W03 W20"],
    [5.5, cev("Renk ve kutu"), "W21 W04 W22"],
    [6.6, cev("Flexbox ve Grid"), "W05 W23"],
    [7.6, cev("Her ekran"), "W06 W24"],
    [8.6, cev("Çağdaş CSS"), "W25"],
  ]),
  ...t("javascript", 1, [
    [0, cev("İlk satırlar"), "J00"],
    [1.3, cev("Değerler ve işleçler"), "J01 J02"],
    [5.2, cev("Fonksiyonlar"), "J04"],
    [6.2, cev("Diziler"), "J05"],
    [7.2, cev("Nesneler"), "J06"],
    [8.2, cev("Metin ve hata"), "J07"],
    [11, cev("Asenkron"), "J09"],
    [12.4, cev("Modül ve sınıf"), "J10"],
    [14, cev("Uygulama"), "J11"],
  ]),
  {
    id: "sayfa",
    ad: cev("Sayfayı değiştirmek"),
    x: 9.7,
    y: 1,
    moduller: { web: ["W07"], javascript: ["J08"] },
    alt: true,
  },
  ...t("cpp", 2, [
    [0, cev("İlk program"), "C00 C01"],
    [1.3, cev("Değişkenler"), "C02 C03"],
    [4.3, cev("Diziler"), "C06"],
    [5.5, cev("Fonksiyonlar"), "C07"],
    [6.7, cev("Hata ayıklama"), "C08"],
    [9.6, cev("Sınıflar"), "C11 C12 C13 C14"],
    [10.7, cev("Dosya ve hata"), "C15"],
    [11.8, cev("Kapsayıcılar"), "C16 C17"],
    [12.9, cev("Modern C++"), "C18 C19 C20"],
    [14, cev("Veri yapıları"), "C21 C22 C23"],
  ]),
  {
    id: "dongu",
    ad: cev("Karar ve döngü"),
    x: 2.9,
    y: 2,
    moduller: { javascript: ["J03"], cpp: ["C04", "C05"] },
    alt: true,
  },
  ...t("c", 3, [
    [0, cev("İlk program"), "K00 K01"],
    [1.6, cev("Değerler"), "K02"],
    [3.2, cev("Karar ve döngü"), "K03"],
    [4.6, cev("Fonksiyonlar"), "K04"],
    [6, cev("Dizi ve metin"), "K05"],
    [9.6, cev("Kendi türün"), "K07"],
    [11, cev("Dinamik bellek"), "K08"],
    [12.4, cev("Dosya ve modül"), "K09"],
    [14, cev("Güvenli C"), "K10"],
  ]),
  {
    id: "bellek",
    ad: cev("Bellek ve adres"),
    x: 8,
    y: 3,
    moduller: {
      cpp: ["C09", "C10"],
      c: ["K06"],
      asm8086: ["A10", "A11", "B3"],
    },
    alt: true,
  },
  ...t("asm8086", 4, [
    [0, cev("İşlemci"), "A00 A01"],
    [1.6, cev("Yazmaçlar"), "A02 A03"],
    [3.4, cev("Aritmetik"), "A04 A05 A06 A07 B1"],
    [5.4, cev("Koşul ve döngü"), "A08 A09 B2"],
    [9.6, cev("Bit işlemleri"), "A12 A13 B4"],
    [10.9, cev("Yığın ve yordam"), "A14 A15 B5"],
    [14, cev("İşlemci denetimi"), "A17 A18 A19 B6"],
  ]),
  {
    id: "port",
    ad: cev("Giriş ve çıkış"),
    x: 12.4,
    y: 5,
    moduller: { asm8086: ["A16"], elektronik: ["E05"] },
    alt: true,
  },
  ...t("elektronik", 5, [
    [0, cev("Elektrik"), "E00"],
    [2, cev("Ohm kanunu"), "E01"],
    [4, cev("Seri ve paralel"), "E02"],
    [6.4, cev("Parçalar"), "E03"],
    [9, cev("Dijital ve analog"), "E04"],
    [14, cev("Arduino uygulama"), "E06"],
  ]),
  ...t("python", 6, [
    [0, cev("İlk satırlar"), "P00"],
    [1.3, cev("Değerler"), "P01"],
    [2.6, cev("Karar ve döngü"), "P02"],
    [3.9, cev("Veri yapıları"), "P03"],
    [5.2, cev("Fonksiyonlar"), "P04"],
    [6.6, cev("Modül ve hata"), "P05 P06"],
    [10.9, cev("Sınıflar"), "P08"],
    [12.4, cev("Üreteçler"), "P09"],
    [14, cev("Test ve algoritma"), "P10 P11"],
  ]),
  ...t("tsql", 7, [
    [0, cev("Veritabanı"), "T00"],
    [1.2, "SELECT", "T01"],
    [2.4, cev("Süzme ve sıra"), "T02 T03"],
    [3.7, cev("Hazır fonksiyon"), "T04"],
    [5, cev("Gruplama"), "T05"],
    [6.1, "JOIN", "T06"],
    [7.4, cev("Alt sorgu ve pencere"), "T07 T08"],
    [10.6, cev("Tablo tasarımı"), "T10"],
    [11.7, cev("İşlemler"), "T11"],
    [12.8, cev("T-SQL programı"), "T12"],
    [14, cev("Dizin ve hata"), "T13 T14"],
  ]),
  {
    id: "veri",
    ad: cev("Kalıcı veri"),
    x: 9.2,
    y: 6,
    moduller: { python: ["P07"], tsql: ["T09"] },
    alt: true,
  },
  ...t("donanim", 9, [
    [0, cev("Parçalar ve görevleri"), "D00"],
    [2.6, cev("İşlemci seçimi"), "D01"],
    [5, cev("RAM"), "D02"],
    [7.4, cev("Depolama"), "D03"],
    [10, cev("Uyum ve güç"), "D04"],
    [13, cev("Açılış ve arıza"), "D05"],
  ]),
  ...t("git", 8, [
    [0, cev("Neden Git?"), "G00"],
    [2.2, cev("İlk depo"), "G01"],
    [4.4, cev("Geri dönüş"), "G02"],
    [6.6, cev("Dallar"), "G03"],
    [8.8, cev("Uzak depo"), "G04"],
    [11, cev("Birlikte çalışma"), "G05"],
    [13.2, cev("Yayın ve sunum"), "G06"],
  ]),
];

/** Aynı düşünce, başka dil: iki durak ve ortak yan. */
const BENZER: [string, string, string][] = [
  [
    "donanim-D01",
    "asm8086-A02",
    cev("Donanım dersi işlemciyi dışından, yazmaçlar dersi içinden anlatır."),
  ],
  [
    "donanim-D02",
    "bellek",
    cev(
      "RAM’deki numaralı kutular, C ve C++’ta işaretçinin tuttuğu adreslerdir.",
    ),
  ],
  [
    "cpp-C06",
    "python-P03",
    cev(
      "Dizi de liste de sıralı değer tutar; Python listesi kendiliğinden büyür.",
    ),
  ],
  [
    "c-K05",
    "python-P03",
    cev(
      "C dizisinin boyu sabittir ve sınırı denetlenmez; Python listesi büyür ve sınır aşılınca hata verir.",
    ),
  ],
  [
    "port",
    "cpp-C07",
    cev("Arduino taslağı C++’tır: setup ve loop birer fonksiyondur."),
  ],
  [
    "veri",
    "c-K09",
    cev(
      "Dosya da tablo da veriyi program kapanınca saklar; aramayı ve kuralları veritabanı üstlenir.",
    ),
  ],
  [
    "javascript-J05",
    "python-P03",
    cev("İki dilde de liste büyüyebilir ve ilk sıra numarası 0’dır."),
  ],
  [
    "c-K05",
    "cpp-C06",
    cev("C dizisi yalın bellektir; C++ buna vector ve string’i ekler."),
  ],
  [
    "cpp-C07",
    "javascript-J04",
    cev("Parametre ve dönüş değeri aynıdır; JavaScript’te tür yazılmaz."),
  ],
  [
    "cpp-C07",
    "python-P04",
    cev(
      "Parametre ve dönüş değeri aynıdır; Python’da gövde girintiyle belirlenir.",
    ),
  ],
  [
    "asm8086-A14",
    "cpp-C07",
    cev("C++ fonksiyonu işlemcide CALL, RET ve yığınla çalışır."),
  ],
  [
    "dongu",
    "asm8086-A08",
    cev("if ve while, işlemcide karşılaştırma ve atlama komutlarına dönüşür."),
  ],
  [
    "dongu",
    "python-P02",
    cev("Koşul ve tekrar düşüncesi aynıdır; yalnız yazım değişir."),
  ],
  [
    "dongu",
    "c-K03",
    cev("if, for ve while C’den C++ ve JavaScript’e geçmiştir."),
  ],
  [
    "cpp-C11",
    "python-P08",
    cev(
      "Sınıf düşüncesi ortaktır; Python’da nesnenin kendisi self ile yazılır.",
    ),
  ],
  [
    "cpp-C11",
    "c-K07",
    cev("struct C’de yalnız veri tutar; C++ ona davranış da ekler."),
  ],
  [
    "cpp-C15",
    "python-P05",
    cev("Hata yakalama aynı fikirdir: C++’ta try/catch, Python’da try/except."),
  ],
  [
    "tsql-T05",
    "python-P03",
    cev("Gruplayıp saymayı SQL’de GROUP BY, Python’da sözlükle yaparsın."),
  ],
  [
    "git-G05",
    "javascript-J11",
    cev("Uygulamanı geliştirirken her adımı Git ile kaydedebilirsin."),
  ],
  [
    "git-G05",
    "cpp-C21",
    cev(
      "Büyüyen programlarda değişiklikleri Git ile izlemek işi kolaylaştırır.",
    ),
  ],
];

export interface Durak extends DurakTanimi {
  /** Yayımlanmış modüller; dersi olmayan modül haritaya girmez. */
  icerik: { egitim: Egitim; moduller: Modul[] }[];
  aktarma: boolean;
}

export const DURAKLAR: Durak[] = TANIMLAR.flatMap((d) => {
  const icerik = Object.entries(d.moduller).flatMap(([id, kodlar]) => {
    const egitim = EGITIMLER.find((e) => e.id === id);
    const moduller = egitim?.moduller.filter((m) => kodlar.includes(m.kod));
    return egitim && moduller?.length ? [{ egitim, moduller }] : [];
  });
  return icerik.length ? [{ ...d, icerik, aktarma: icerik.length > 1 }] : [];
});

/** Eğitimin durakları, öğretim sırasıyla. */
export function hat(egitim: string): Durak[] {
  const e = EGITIMLER.find((x) => x.id === egitim);
  if (!e) return [];
  const sira = (d: Durak) =>
    e.moduller.findIndex((m) => d.moduller[egitim]?.includes(m.kod));
  return DURAKLAR.filter((d) => d.icerik.some((i) => i.egitim === e)).sort(
    (a, b) => a.x - b.x || sira(a) - sira(b),
  );
}

export const HATLAR = EGITIMLER.map((e) => ({
  egitim: e,
  duraklar: hat(e.id),
}));

export const ARALIK = { x: 122, y: 98, sol: 96, ust: 64 };
/** Yayımlanmamış eğitimin satırı boş bırakılmaz. */
const satirlar = [...new Set(HATLAR.map((h) => h.duraklar[0]?.y ?? 0))].sort(
  (a, b) => a - b,
);
export const yer = (d: DurakTanimi) => {
  const alt = satirlar.filter((s) => s < d.y).length;
  return {
    x: ARALIK.sol + d.x * ARALIK.x,
    y: ARALIK.ust + alt * ARALIK.y,
  };
};
export const TUVAL = {
  en: ARALIK.sol * 2 + 14 * ARALIK.x,
  boy: ARALIK.ust * 2 + (satirlar.length - 1) * ARALIK.y,
};

/** Hattın iki durağı arasındaki yol: düz gider, satır değiştirirken 45 derece döner. */
export function yol(a: Durak, b: Durak): string {
  const p = yer(a);
  const r = yer(b);
  const dy = r.y - p.y;
  if (!dy) return `M${p.x} ${p.y}H${r.x}`;
  const e = Math.min(Math.abs(dy), r.x - p.x);
  // Aktarma durağına eğik girilir, oradan eğik çıkılır.
  return b.aktarma
    ? `M${p.x} ${p.y}H${r.x - e}L${r.x} ${r.y}`
    : `M${p.x} ${p.y}L${p.x + e} ${r.y}H${r.x}`;
}

export type DurakDurumu = "tamam" | "burada" | "tekrar" | "basladi" | "yok";

export interface HaritaDurumu {
  durak: Map<string, DurakDurumu>;
  egitim: Map<string, EgitimDurumu>;
  /** Öğrencinin son çalıştığı durak; kayıt yoksa null. */
  burada: Durak | null;
  /** Sıradaki dersin durağı; bulunduğun durakla aynı olabilir. */
  onerilen: Durak | null;
}

const icinde = (d: Durak, ders: string) =>
  d.icerik.some((i) =>
    i.moduller.some((m) => m.dersler.some((l) => l.id === ders)),
  );

/** Bütün durumlar profildeki kayıtlardan hesaplanır; kayıt yoksa hiçbir durak başlamış görünmez. */
export function haritaDurumu(
  kayit: OgrenmeDurumu | null,
  etkin: Egitim | null,
): HaritaDurumu {
  const egitim = new Map(
    EGITIMLER.map((e) => [e.id, egitimDurumu(e, kayit)] as const),
  );
  const tekrar = new Set(
    kayit
      ? [
          ...kayit.history.filter((h) => !h.lastOk).map((h) => h.lessonId),
          ...kayit.progress.filter((p) => p.review).map((p) => p.lessonId),
        ]
      : [],
  );
  const acilan = new Set(kayit?.activity.map((a) => a.lessonId));
  const d = etkin && egitim.get(etkin.id);
  const bul = (ders: string | undefined) =>
    DURAKLAR.find((x) => ders && icinde(x, ders)) ?? null;
  const onerilen = d && d.durum !== "tamam" ? bul(d.siradaki.id) : null;
  const burada = d && d.durum !== "yeni" ? (onerilen ?? bul(d.son?.id)) : null;
  const durak = new Map<string, DurakDurumu>();
  for (const x of DURAKLAR) {
    const dersler = x.icerik.flatMap((i) =>
      i.moduller.flatMap((m) => m.dersler),
    );
    const biten = dersler.filter((l) =>
      egitim.get(l.course.id)?.biten.has(l.id),
    ).length;
    durak.set(
      x.id,
      x === burada
        ? "burada"
        : dersler.some((l) => tekrar.has(l.id))
          ? "tekrar"
          : biten === dersler.length
            ? "tamam"
            : biten || dersler.some((l) => acilan.has(l.id))
              ? "basladi"
              : "yok",
    );
  }
  return { durak, egitim, burada, onerilen };
}

export function benzerler(d: Durak): { durak: Durak; neden: string }[] {
  return BENZER.flatMap(([a, b, neden]) => {
    const oteki = a === d.id ? b : b === d.id ? a : null;
    const durak = DURAKLAR.find((x) => x.id === oteki);
    return durak ? [{ durak, neden }] : [];
  });
}

/** Ok tuşuyla gidilecek durak: yatayda aynı hat, dikeyde en yakın başka hat. */
export function komsuDurak(
  d: Durak,
  tus: string,
  egitim: string,
): Durak | null {
  const h = hat(
    d.icerik.some((i) => i.egitim.id === egitim)
      ? egitim
      : (d.icerik[0]?.egitim.id ?? ""),
  );
  const i = h.indexOf(d);
  if (tus === "ArrowRight") return h[i + 1] ?? null;
  if (tus === "ArrowLeft") return h[i - 1] ?? null;
  if (tus === "Home") return h[0] ?? null;
  if (tus === "End") return h.at(-1) ?? null;
  const yon = tus === "ArrowDown" ? 1 : tus === "ArrowUp" ? -1 : 0;
  if (!yon) return null;
  const p = yer(d);
  return (
    DURAKLAR.filter((x) => (yer(x).y - p.y) * yon > 0)
      .map((x) => ({
        x,
        u: Math.abs(yer(x).y - p.y) * 3 + Math.abs(yer(x).x - p.x),
      }))
      .sort((a, b) => a.u - b.u)[0]?.x ?? null
  );
}

/** Durağın sayıları (0.9.8). Süre, kalan derslerin tahmini çalışma dakikalarının toplamıdır. */
export interface DurakSayisi {
  ders: number;
  biten: number;
  dakika: number;
}
export function durakSayisi(
  d: Durak,
  h: HaritaDurumu,
  sure: Record<string, number>,
): DurakSayisi {
  let ders = 0;
  let biten = 0;
  let dakika = 0;
  for (const { egitim, moduller } of d.icerik)
    for (const l of moduller.flatMap((m) => m.dersler)) {
      ders++;
      if (h.egitim.get(egitim.id)?.biten.has(l.id)) biten++;
      else dakika += sure[l.id] ?? 0;
    }
  return { ders, biten, dakika };
}

export type DurumSuzgeci = "hepsi" | "eksik" | "tamam" | "tekrar";
export const suzgeceUyar = (
  s: DurumSuzgeci,
  durum: DurakDurumu,
  n: DurakSayisi,
): boolean =>
  s === "hepsi" ||
  (s === "eksik" && n.biten < n.ders) ||
  (s === "tamam" && n.biten === n.ders) ||
  (s === "tekrar" && durum === "tekrar");

/** Aynı hattaki önceki ve sonraki durak; aktarma durağında her hat ayrı sorulur. */
export function hatKomsulari(
  d: Durak,
  egitim: string,
): { once?: Durak; sonra?: Durak } {
  const l = HATLAR.find((x) => x.egitim.id === egitim)?.duraklar ?? [];
  const i = l.indexOf(d);
  return i < 0 ? {} : { once: l[i - 1], sonra: l[i + 1] };
}
