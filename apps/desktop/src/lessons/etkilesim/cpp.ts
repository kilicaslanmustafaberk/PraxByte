/** C++ etkileşimli konuları (0.9.1). `tools/egitim/etkilesim-dogrula.mjs` programları gerçekten derler. */
import { adimlayici, type Konu, sayi } from "./tip.ts";

const program = (...govde: string[]) => [
  "#include <iostream>",
  "",
  "int main() {",
  ...govde.map((s) => `    ${s}`),
  "}",
];
const NOT =
  "Hazır anlatım: değerleri PraxByte hesaplar, bu ekranda kod derlenmez.";

export interface DegiskenDurumu {
  a: number | null;
  b: number | null;
  kaynak: "a" | null;
  hedef: "a" | "b" | null;
  cikti: string;
}
const degisken: Konu<DegiskenDurumu> = {
  ad: "Değişken ve bellek",
  not: `${NOT} Adresler örnektir.`,
  girdiler: [
    {
      id: "a",
      ad: "a’nın ilk değeri",
      tur: "sayi",
      v: 7,
      min: -9999,
      max: 9999,
    },
    {
      id: "y",
      ad: "a’nın yeni değeri",
      tur: "sayi",
      v: 300,
      min: -9999,
      max: 9999,
    },
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır? (iki sayı, arada boşluk)",
    cevap: `${p.y} ${p.a}`,
    neden:
      "b, a’nın o andaki değerinin kopyasını aldı. a sonra değişince b etkilenmedi.",
  }),
  gorevler: [
    {
      metin: "Program iki aynı sayıyı yazsın.",
      ipucu: "a’nın yeni değeri, b’ye kopyalanan ilk değerle aynı olmalı.",
      tamam: (p) => p.a === p.y,
    },
    {
      metin: "a negatif olsun ama b pozitif kalsın.",
      ipucu: "b, a’nın ilk değerini saklar.",
      tamam: (p) => sayi(p, "y") < 0 && sayi(p, "a") > 0,
    },
  ],
  hesapla(p) {
    const a = sayi(p, "a");
    const y = sayi(p, "y");
    const d: DegiskenDurumu = {
      a: null,
      b: null,
      kaynak: null,
      hedef: null,
      cikti: "",
    };
    const { adimlar, ek } = adimlayici(d);
    ek(
      2,
      "Değişken, bellekte adı ve türü olan bir yerdir. Program henüz bir değişken oluşturmadı.",
    );
    d.a = a;
    d.hedef = "a";
    ek(
      3,
      `Bellekte **a** için dört baytlık yer ayrılır ve içine ${a} yazılır.`,
    );
    d.b = a;
    d.kaynak = "a";
    d.hedef = "b";
    ek(
      4,
      "**b** için ayrı bir yer ayrılır. a’nın değeri buraya **kopyalanır**; a olduğu gibi kalır.",
      { kaynak: "a", hedef: "b", yazi: String(a) },
    );
    d.a = y;
    d.kaynak = null;
    d.hedef = "a";
    ek(
      5,
      `Yalnız **a** değişir ve ${y} olur. b ayrı bir yerde durduğu için hâlâ ${a}.`,
    );
    d.hedef = null;
    d.cikti = `${y} ${a}`;
    ek(
      6,
      "İki değer ekrana yazılır. Sonuç, b’nin a’ya bağlı olmadığını gösterir.",
    );
    return {
      kod: program(
        `int a = ${a};`,
        "int b = a;",
        `a = ${y};`,
        "std::cout << a << ' ' << b;",
      ),
      adimlar,
    };
  },
};

export interface KosulDurumu {
  yer: "bas" | "kosul" | "evet" | "hayir" | "son";
  /** Koşul sorulana kadar null. */
  sonuc: boolean | null;
  cikti: string;
}
const kosul: Konu<KosulDurumu> = {
  ad: "if ve else",
  not: NOT,
  girdiler: [
    { id: "puan", ad: "Puan", tur: "sayi", v: 65, min: 0, max: 100 },
    { id: "sinir", ad: "Geçme sınırı", tur: "sayi", v: 50, min: 0, max: 100 },
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır?",
    cevap: sayi(p, "puan") >= sayi(p, "sinir") ? "Geçti" : "Kaldı",
    neden: `Koşul ${p.puan} >= ${p.sinir}. Eşitlik de doğru sayılır.`,
  }),
  gorevler: [
    {
      metin: "Program “Kaldı” yazsın.",
      ipucu: "Puan, sınırdan küçük olmalı.",
      tamam: (p) => sayi(p, "puan") < sayi(p, "sinir"),
    },
    {
      metin: "Puanı, geçmeye yeten en küçük değere getir.",
      ipucu: ">= işaretindeki eşittir ne işe yarar?",
      tamam: (p) => p.puan === p.sinir,
    },
  ],
  hesapla(p) {
    const puan = sayi(p, "puan");
    const sinir = sayi(p, "sinir");
    const dogru = puan >= sinir;
    const yazi = dogru ? "Geçti" : "Kaldı";
    const d: KosulDurumu = { yer: "bas", sonuc: null, cikti: "" };
    const { adimlar, ek } = adimlayici(d);
    ek(3, `**puan** değişkeni ${puan} değeriyle başlar.`);
    d.yer = "kosul";
    ek(
      4,
      `Koşul sorulur: ${puan}, ${sinir} değerinden büyük ya da ona eşit mi?`,
    );
    d.sonuc = dogru;
    ek(
      4,
      `Yanıt **${dogru ? "doğru (true)" : "yanlış (false)"}**. Program yalnız bu yola girer.`,
    );
    d.yer = dogru ? "evet" : "hayir";
    d.cikti = yazi;
    ek(
      dogru ? 5 : 7,
      `“${yazi}” yazılır. Diğer yoldaki satır **hiç çalışmaz**.`,
    );
    d.yer = "son";
    ek(8, "İki yol burada birleşir ve program devam eder.");
    return {
      kod: program(
        `int puan = ${puan};`,
        `if (puan >= ${sinir}) {`,
        '    std::cout << "Geçti";',
        "} else {",
        '    std::cout << "Kaldı";',
        "}",
      ),
      adimlar,
    };
  },
};

export interface DonguDurumu {
  yer: "bas" | "kosul" | "govde" | "artir" | "son";
  i: number | null;
  sonuc: boolean | null;
  tur: number;
  cikti: string;
}
/** Uzun döngü öğretmez, ekranı doldurur; sınır aynı zamanda adım sayısını da sınırlar. */
export const EN_COK_TUR = 10;
const dongu: Konu<DonguDurumu> = {
  ad: "for döngüsü",
  not: NOT,
  girdiler: [
    { id: "bas", ad: "Başlangıç", tur: "sayi", v: 1, min: -20, max: 20 },
    { id: "bit", ad: "Bitiş", tur: "sayi", v: 3, min: -20, max: 20 },
  ],
  denetle: (p) =>
    sayi(p, "bit") - sayi(p, "bas") >= EN_COK_TUR
      ? `En çok ${EN_COK_TUR} tur gösterilir. Başlangıç ile bitişi yaklaştır.`
      : null,
  tahmin: (p) => {
    const n = Math.max(0, sayi(p, "bit") - sayi(p, "bas") + 1);
    return {
      soru: "Gövde kaç kez çalışır?",
      cevap: String(n),
      neden: n
        ? `${p.bas} ile ${p.bit} arasındaki sayılar, iki uç da dahil sayılır.`
        : "Koşul daha ilk soruda yanlış olduğu için gövde hiç çalışmaz.",
    };
  },
  gorevler: [
    {
      metin: "Gövde hiç çalışmasın.",
      ipucu: "Koşul ilk soruda yanlış olmalı.",
      tamam: (p) => sayi(p, "bas") > sayi(p, "bit"),
    },
    {
      metin: "Gövde tam 5 kez çalışsın.",
      ipucu: "<= bitiş değerini de sayar.",
      tamam: (p) => sayi(p, "bit") - sayi(p, "bas") === 4,
    },
  ],
  hesapla(p) {
    const bas = sayi(p, "bas");
    const bit = sayi(p, "bit");
    const d: DonguDurumu = {
      yer: "bas",
      i: bas,
      sonuc: null,
      tur: 0,
      cikti: "",
    };
    const { adimlar, ek } = adimlayici(d);
    ek(3, `Sayaç oluşur: **i = ${bas}**. Bu bölüm yalnız bir kez çalışır.`);
    for (let i = bas; i - bas <= EN_COK_TUR; i++) {
      d.yer = "kosul";
      d.sonuc = i <= bit;
      ek(
        3,
        `Koşul sorulur: ${i} <= ${bit}. Yanıt **${d.sonuc ? "doğru" : "yanlış"}**. ${d.sonuc ? "Gövdeye girilir." : "Döngü biter."}`,
      );
      if (!d.sonuc) break;
      d.yer = "govde";
      d.tur++;
      d.cikti += `${i} `;
      ek(4, `Gövde çalışır ve ekrana **${i}** yazılır.`);
      d.yer = "artir";
      d.sonuc = null;
      d.i = i + 1;
      ek(
        3,
        `Gövde bitti. **i++** sayacı ${i} değerinden ${i + 1} değerine çıkarır.`,
      );
    }
    d.yer = "son";
    d.i = null;
    ek(
      5,
      `Döngüden çıkıldı. Gövde ${d.tur} kez çalıştı. **i** artık yoktur; yalnız döngünün içinde yaşar.`,
    );
    return {
      kod: program(
        `for (int i = ${bas}; i <= ${bit}; i++) {`,
        "    std::cout << i << ' ';",
        "}",
      ),
      adimlar,
    };
  },
};

export interface DiziDurumu {
  v: number[];
  /** Okunan sıra; 5 dizinin dışıdır. */
  i: number | null;
  toplam: number | null;
  cikti: string;
}
const dizi: Konu<DiziDurumu> = {
  ad: "Diziler",
  not: NOT,
  girdiler: [4, 8, 15, 16, 23].map((v, i) => ({
    id: `d${i}`,
    ad: `d[${i}]`,
    tur: "sayi" as const,
    v,
    min: -999,
    max: 999,
  })),
  tahmin: (p) => ({
    soru: "Toplam kaç olur?",
    cevap: String([0, 1, 2, 3, 4].reduce((t, i) => t + sayi(p, `d${i}`), 0)),
    neden: "Beş elemanın hepsi toplanır; ilk elemanın sırası 0’dır.",
  }),
  gorevler: [
    {
      metin: "Yalnız d[4] değerini değiştirerek toplamı 50 yap.",
      ipucu: "İlk dört elemanın toplamı 43.",
      tamam: (p) =>
        [4, 8, 15, 16].every((v, i) => p[`d${i}`] === v) && p.d4 === 7,
    },
    {
      metin: "Toplam, dizideki ilk elemana eşit olsun.",
      ipucu: "Diğer dört elemanın toplamı 0 olmalı.",
      tamam: (p) =>
        [1, 2, 3, 4].reduce((t, i) => t + sayi(p, `d${i}`), 0) === 0,
    },
  ],
  hesapla(p) {
    const v = [0, 1, 2, 3, 4].map((i) => sayi(p, `d${i}`));
    const d: DiziDurumu = { v, i: null, toplam: null, cikti: "" };
    const { adimlar, ek } = adimlayici(d);
    ek(
      3,
      "Beş **int** bellekte yan yana durur. Sıra numarası (indis) **0’dan** başlar; son eleman d[4]’tür.",
    );
    let toplam = 0;
    d.toplam = 0;
    ek(
      4,
      "Toplam sıfırdan başlar. Başlangıç değeri verilmeseydi içinde ne olduğu bilinemezdi.",
    );
    v.forEach((x, i) => {
      const once = toplam;
      toplam += x;
      d.i = i;
      d.toplam = toplam;
      ek(
        [5, 6],
        `**d[${i}]** okunur: ${x}. Toplam ${once} + ${x < 0 ? `(${x})` : x} = **${toplam}**. Dizi değişmez.`,
        { kaynak: `e${i}`, hedef: "toplam", yazi: String(x) },
      );
    });
    d.i = 5;
    ek(
      5,
      "i = 5 olunca koşul yanlıştır ve döngü biter. **d[5] diye bir eleman yok**; okunsaydı ne olacağı belirsizdi (tanımsız davranış).",
    );
    d.i = null;
    d.cikti = String(toplam);
    ek(8, "Toplam ekrana yazılır.");
    return {
      kod: program(
        `int d[5] = {${v.join(", ")}};`,
        "int toplam = 0;",
        "for (int i = 0; i < 5; i++) {",
        "    toplam += d[i];",
        "}",
        "std::cout << toplam;",
      ),
      adimlar,
    };
  },
};

export const CPP_KONULARI = { degisken, kosul, for: dongu, dizi };
