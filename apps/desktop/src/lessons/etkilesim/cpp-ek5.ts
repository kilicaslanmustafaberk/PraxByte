/** C++ etkileşimli konuları, altıncı bölüm (0.9.4): eskiden komşu dersin anlatımını paylaşan dersler. */
import { ana, cikti, kutu, NOT } from "./cpp-ek.ts";
import { konuYap, onay, tam, yollar } from "./konuYap.ts";
import type { Hucre } from "./parca.ts";
import { type Degerler, sayi as S } from "./tip.ts";

const ondalik = (n: number) => (n / 10).toFixed(1);
const donusum = (p: Degerler) => {
  const n = S(p, "n");
  const t = Math.trunc(n / 10) + 0;
  return { t, bayt: ((t % 256) + 256) % 256, var: n === 0 ? 0 : 1 };
};
const turdonus = konuYap({
  ad: "Bir değer, üç dönüşüm",
  not: NOT,
  girdiler: [
    tam("n", "Ölçümün 10 katı (127 yazarsan 12.7 olur)", 127, -9999, 9999),
  ],
  soru: "bayt değişkeninde hangi sayı kalır?",
  cevap: (p) => donusum(p).bayt,
  neden:
    "int’e geçerken kesir atılır. unsigned char 0–255 arasını tutar; sığmayan değer 256’ya göre başa sarar.",
  gorev: [
    [
      "tam 0 olsun ama var true kalsın.",
      "Sıfır olmayan ama 1’den küçük bir ölçüm seç.",
      (p) => donusum(p).t === 0 && p.n !== 0,
    ],
    [
      "tam 256 olsun ve bayt 0 çıksın.",
      "256.0 ölçümü için 2560 yaz.",
      (p) => donusum(p).t === 256,
    ],
  ],
  kod: (p) => [
    "#include <iostream>",
    "",
    ...ana(
      `double olcum = ${ondalik(S(p, "n"))};`,
      "int tam = static_cast<int>(olcum);",
      "unsigned char bayt = static_cast<unsigned char>(tam);",
      "bool var = static_cast<bool>(olcum);",
      "std::cout << tam << ' ' << static_cast<int>(bayt) << ' ' << var;",
    ),
  ],
  anlat(p, ek, kod) {
    const { t, bayt, var: v } = donusum(p);
    const o = ondalik(S(p, "n"));
    const i = kod.findIndex((s) => s.includes("double olcum"));
    const g = (a: Hucre, b: Hucre, c: Hucre, hedef: number, kaynak = 0) =>
      kutu(
        ...(
          [
            ["olcum", o, "double"],
            ["tam", a, "int"],
            ["bayt", b, "unsigned char"],
            ["var", c, "bool"],
          ] as [string, Hucre, string][]
        ).map(([ad, x, alt], n) => ({
          ad,
          v: x,
          alt,
          u: ad,
          rol:
            n === hedef
              ? ("hedef" as const)
              : hedef && n === kaynak
                ? ("kaynak" as const)
                : null,
        })),
      );
    ek(i, `olcum kesirli bir sayı tutar: **${o}**.`, [g(null, null, null, 0)]);
    ek(
      i + 1,
      `static_cast<int> kesri **atar**, yuvarlamaz: **${t}**. ${S(p, "n") < 0 ? "Eksi sayıda da sıfıra doğru kesilir." : "12.9 da 12 olurdu."}`,
      [g(t, null, null, 1)],
      { kaynak: "olcum", hedef: "tam", yazi: String(t) },
    );
    ek(
      i + 2,
      t >= 0 && t <= 255
        ? `unsigned char 0–255 arasını tutar. ${t} bu aralıkta olduğu için **aynı kalır**.`
        : `${t}, 0–255 aralığının **dışındadır**. 256 ${t < 0 ? "eklene eklene" : "çıkarıla çıkarıla"} aralığa getirilir: **${bayt}**. Derleyici, static_cast yazdığın için uyarmaz.`,
      [g(t, bayt, null, 2, 1)],
      { kaynak: "tam", hedef: "bayt", yazi: String(bayt) },
    );
    ek(
      i + 3,
      `bool’a çevrilirken tek soru “sıfır mı?”dır. Kaynak olcum olduğu için kesir de sayılır: **${v ? "true" : "false"}**.`,
      [g(t, bayt, v, 3)],
      { kaynak: "olcum", hedef: "var", yazi: String(v) },
    );
    const yazi = `${t} ${bayt} ${v}`;
    ek(
      i + 4,
      "bayt sayıya çevrilmeden yazdırılsaydı ekranda sayı değil **karakter** görünürdü. bool ise 1 ya da 0 yazılır.",
      [g(t, bayt, v, 0), cikti(yazi)],
    );
    return { cikti: yazi };
  },
});

const kurulus = konuYap({
  ad: "Türetilmiş nesne hangi sırayla kurulur?",
  not: NOT,
  girdiler: [
    onay("d", "Taksi’nin içinde bir de Motor üyesi olsun", false),
    tam("k", "Arac’a verilen kapı sayısı", 4, 2, 5),
  ],
  soru: "Taksi’nin kurucu gövdesi kaçıncı sırada çalışır?",
  cevap: (p) => (p.d ? 3 : 2),
  neden:
    "Önce temel sınıf bölümü, sonra üyeler, en son türetilmiş sınıfın kendi gövdesi kurulur. Yıkılma tam tersidir.",
  gorev: [
    [
      "Taksi yazılmadan önce iki kurucu çalışsın.",
      "Taksi’ye bir üye nesne ekle.",
      (p) => p.d === true,
    ],
    [
      "Taksi, temel bölümünde 2 kapı saklasın.",
      "Kapı sayısı Arac’ın kurucusuna gider.",
      (p) => p.k === 2,
    ],
  ],
  kod: (p) => [
    "#include <iostream>",
    "",
    "struct Arac {",
    "    int kapi;",
    '    explicit Arac(int k) : kapi(k) { std::cout << "Arac "; }',
    '    ~Arac() { std::cout << " ~Arac"; }',
    "};",
    ...(p.d
      ? [
          "struct Motor {",
          '    Motor() { std::cout << "Motor "; }',
          '    ~Motor() { std::cout << " ~Motor"; }',
          "};",
        ]
      : []),
    "struct Taksi : Arac {",
    ...(p.d ? ["    Motor motor;"] : []),
    `    Taksi() : Arac(${p.k}) { std::cout << "Taksi |"; }`,
    '    ~Taksi() { std::cout << " ~Taksi"; }',
    "};",
    "",
    ...ana("Taksi t;"),
  ],
  anlat(p, ek, kod) {
    const bul = (x: string) => kod.findIndex((s) => s.includes(x));
    const d = p.d === true;
    const bol = (n: number, yikim = false) => {
      const l: [string, string][] = [
        ["Arac bölümü", `kapi = ${p.k}`],
        ...(d ? [["motor üyesi", "Motor"] as [string, string]] : []),
        ["Taksi’nin kendisi", "kurucu gövdesi"],
      ];
      return yollar(
        yikim ? "Yıkılma: aşağıdan yukarıya" : "Kurulma: yukarıdan aşağıya",
        l.map(([a, b], i) => [
          `${a}: ${b}`,
          yikim
            ? i > n
              ? "elendi"
              : i === n
                ? "etkin"
                : null
            : i < n
              ? "gecti"
              : i === n
                ? "etkin"
                : null,
        ]),
      );
    };
    const son = d ? 2 : 1;
    let yazi = "Arac ";
    ek(
      [bul("Taksi t;"), bul("Taksi() :")],
      `Taksi, Arac’tan **türemiştir**: her Taksi’nin içinde bir Arac bölümü vardır. Kurucu satırı önce **Arac(${p.k})** çağrısını yapar.`,
      [bol(-1)],
    );
    ek(
      bul("explicit Arac"),
      `Önce **temel bölüm** kurulur ve kapi ${p.k} olur. Türetilmiş sınıf ancak temel hazır olduktan sonra ona güvenebilir.`,
      [bol(0), cikti(yazi)],
    );
    if (d) {
      yazi += "Motor ";
      ek(
        bul("    Motor()"),
        "Sonra **üye nesneler**, sınıfta yazıldıkları sırayla kurulur.",
        [bol(1), cikti(yazi)],
      );
    }
    yazi += "Taksi |";
    ek(
      bul("Taksi() :"),
      "En son Taksi’nin **kendi kurucu gövdesi** çalışır. Bu noktada kapi ve bütün üyeler kullanıma hazırdır.",
      [bol(son), cikti(yazi)],
    );
    yazi += " ~Taksi";
    ek(
      bul("    ~Taksi()"),
      "main biterken nesne yıkılır. Sıra **tersine döner**: önce Taksi’nin yıkıcı gövdesi çalışır.",
      [bol(son, true), cikti(yazi)],
    );
    if (d) yazi += " ~Motor";
    yazi += " ~Arac";
    ek(
      d ? [bul("    ~Motor()"), bul("    ~Arac()")] : bul("    ~Arac()"),
      `${d ? "Ardından üye, en son da" : "En son"} **temel bölüm** yıkılır. İlk kurulan en son gider.`,
      [bol(0, true), cikti(yazi)],
    );
    return { cikti: yazi };
  },
});

export const CPP_EK5 = { turdonus, kurulus };
