/** C++ etkileşimli konuları, üçüncü bölüm (0.9.3). Programların hepsi gerçek derleyiciyle sınanır. */
import {
  ana,
  bul,
  cikti,
  dy,
  iostream,
  type K,
  kutu,
  NOT,
  tam,
} from "./cpp-ek.ts";
import { type Parca, type SatirIsareti, sahneci } from "./parca.ts";
import { type Degerler, sayi } from "./tip.ts";

const fakt = (n: number): number => (n <= 1 ? 1 : n * fakt(n - 1));
const ozyineleme: K = {
  ad: "Kendini çağıran fonksiyon",
  not: NOT,
  girdiler: [tam("n", "n", 4, 0, 6)],
  tahmin: (p) => ({
    soru: `fakt(${p.n}) kaç döndürür?`,
    cevap: String(fakt(sayi(p, "n"))),
    neden:
      "Her çağrı bir küçüğünün sonucunu bekler. 1’e gelince beklenen çarpımlar sondan başa tamamlanır.",
  }),
  gorevler: [
    {
      metin: "Fonksiyon kendini hiç çağırmasın.",
      ipucu: "if (n <= 1) koşulu ilk çağrıda doğru olmalı.",
      tamam: (p) => sayi(p, "n") <= 1,
    },
    {
      metin: "Çağrı yığınında aynı anda beş fakt çağrısı bulunsun.",
      ipucu: "Çağrılar n’den 1’e kadar iner.",
      tamam: (p) => p.n === 5,
    },
  ],
  hesapla(p) {
    const n = sayi(p, "n");
    const kod = iostream(
      "int fakt(int n) {",
      "    if (n <= 1) return 1;",
      "    return n * fakt(n - 1);",
      "}",
      "",
      ...ana(`std::cout << fakt(${n});`),
    );
    const { ek, bitir } = sahneci();
    const son = Math.min(n, 1);
    const yigin = (alt: number, donen?: number): Parca => ({
      t: "yigin",
      ad: "Çağrı yığını (en yeni çağrı üstte)",
      o: Array.from({ length: n - alt + 1 }, (_, i) => {
        const k = alt + i;
        return {
          ad: `fakt(${k})`,
          v:
            i === 0
              ? donen === undefined
                ? "çalışıyor"
                : `${donen} döndürüyor`
              : `${k} × fakt(${k - 1}) için bekliyor`,
          d: i === 0 ? ("etkin" as const) : null,
        };
      }),
    });
    for (let k = n; k >= son; k--)
      ek(
        k <= 1 ? 3 : 4,
        k <= 1
          ? `n = ${k}. **Durma koşulu** doğru: artık yeni çağrı yapılmaz, 1 döner. Bu satır olmasaydı çağrılar bitmezdi.`
          : `${k === n ? "main çağırır. " : ""}n = ${k}. Sonucu bulmak için önce **fakt(${k - 1})** gerekir. Bu çağrı bekler, yığına yeni çağrı eklenir.`,
        [yigin(k)],
      );
    for (let k = son + 1; k <= n; k++)
      ek(
        4,
        `fakt(${k - 1}) = ${fakt(k - 1)} geldi. Bekleyen çağrı sürer: ${k} × ${fakt(k - 1)} = **${fakt(k)}**.`,
        [yigin(k, fakt(k))],
      );
    ek(
      bul(kod, "cout"),
      "Bütün çağrılar bitti, yığın boşaldı. Sonuç yazılır.",
      [{ t: "yigin", ad: "Çağrı yığını", o: [] }, cikti(String(fakt(n)))],
    );
    return { kod, adimlar: bitir({ cikti: String(fakt(n)) }) };
  },
};

const M = [
  [4, 7, 1, 3],
  [2, 9, 5, 6],
  [8, 0, 3, 1],
];
const matrisHucre = (p: Degerler): [number, number][] =>
  p.yon === "satir"
    ? [0, 1, 2, 3].map((j) => [sayi(p, "i"), j])
    : [0, 1, 2].map((i) => [i, sayi(p, "i")]);
const matrisDeger = (l: [number, number][]) =>
  l.map(([i, j]) => M[i]?.[j] ?? 0);
const topla = (l: number[]) => l.reduce((a, b) => a + b, 0);
const matris: K = {
  ad: "İki boyutlu dizide gezinme",
  not: NOT,
  girdiler: [
    {
      id: "yon",
      ad: "Toplanacak",
      tur: "sec",
      v: "satir",
      sec: [
        ["satir", "Bir satır"],
        ["sutun", "Bir sütun"],
      ],
    },
    tam("i", "Kaçıncı (0’dan başlar)", 1, 0, 3),
  ],
  denetle: (p) =>
    p.yon === "satir" && sayi(p, "i") > 2
      ? "Üç satır var; son satırın sırası 2’dir."
      : null,
  tahmin: (p) => ({
    soru: "Ekrana hangi toplam yazılır?",
    cevap: String(topla(matrisDeger(matrisHucre(p)))),
    neden:
      p.yon === "satir"
        ? "İlk indis satırdır ve sabit kalır; ikinci indis sütunları dolaşır."
        : "İkinci indis sütundur ve sabit kalır; ilk indis satırları dolaşır.",
  }),
  gorevler: [
    {
      metin: "9 ile 0’ı aynı toplama kat.",
      ipucu: "İkisi aynı sütunda duruyor.",
      tamam: (p) => p.yon === "sutun" && p.i === 1,
    },
    {
      metin: "Son satırı topla.",
      ipucu: "Üç satırın sıraları 0, 1 ve 2’dir.",
      tamam: (p) => p.yon === "satir" && p.i === 2,
    },
  ],
  hesapla(p) {
    const satirMi = p.yon === "satir";
    const s = sayi(p, "i");
    const kod = iostream(
      ...ana(
        "int m[3][4] = {{4, 7, 1, 3}, {2, 9, 5, 6}, {8, 0, 3, 1}};",
        "int toplam = 0;",
        satirMi
          ? "for (int j = 0; j < 4; j++) {"
          : "for (int i = 0; i < 3; i++) {",
        `    toplam += ${satirMi ? `m[${s}][j]` : `m[i][${s}]`};`,
        "}",
        "std::cout << toplam;",
      ),
    );
    const { ek, bitir } = sahneci();
    const h = matrisHucre(p);
    const d = matrisDeger(h);
    const g = (n: number): Parca => ({
      t: "izgara",
      ad: "m: 3 satır, 4 sütun",
      r: M.map((r) => r.map(String)),
      e: h[n] ?? null,
      z: h.slice(0, n),
    });
    let t = 0;
    ek(
      [3, 4],
      "**m[satır][sütun]** biçiminde okunur. İki sıra da 0’dan başlar.",
      [g(-1), kutu({ ad: "toplam", v: 0 })],
    );
    h.forEach(([i, j], n) => {
      t += d[n] ?? 0;
      ek(
        [5, 6],
        `**m[${i}][${j}]** = ${d[n]}. ${satirMi ? "Satır sabit, sütun ilerliyor." : "Sütun sabit, satır ilerliyor."} toplam = **${t}**.`,
        [
          g(n),
          kutu(
            { ad: satirMi ? "j" : "i", v: n },
            { ad: "toplam", v: t, rol: "hedef" },
          ),
        ],
      );
    });
    ek(
      8,
      "Döngü bitince toplam yazılır. Matrisin değerleri değişmedi, yalnız okundu.",
      [g(h.length), cikti(String(t))],
    );
    return { kod, adimlar: bitir({ cikti: String(t) }) };
  },
};

const pointerdizi: K = {
  ad: "Pointer ile dizide ilerleme",
  not: `${NOT} Adresler örnektir; int 4 bayt kabul edilir.`,
  girdiler: [
    tam("k", "p kaç ilerlesin", 2, 0, 3),
    tam("y", "Yazılan değer", 99, -99, 99),
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır? (iki sayı)",
    cevap: `${p.y} ${p.k}`,
    neden:
      "p += k, k bayt değil k eleman ilerletir. p - d de aradaki eleman sayısını verir.",
  }),
  gorevler: [
    {
      metin: "Dizinin son elemanını değiştir.",
      ipucu: "Dört elemanlı dizide son sıra 3’tür.",
      tamam: (p) => p.k === 3,
    },
    {
      metin: "p hiç ilerlemeden ilk elemana 0 yaz.",
      ipucu: "p başlangıçta zaten d[0]’ı gösterir.",
      tamam: (p) => p.k === 0 && p.y === 0,
    },
  ],
  hesapla(p) {
    const [k, y] = [sayi(p, "k"), sayi(p, "y")];
    const kod = iostream(
      ...ana(
        "int d[4] = {10, 20, 30, 40};",
        "int* p = d;",
        `p += ${k};`,
        `*p = ${y};`,
        `std::cout << d[${k}] << ' ' << p - d;`,
      ),
    );
    const v = [10, 20, 30, 40];
    const { ek, bitir } = sahneci();
    const g = (
      ok: number | null,
      rol: "kaynak" | "hedef" | null = null,
    ): Parca[] => [
      {
        t: "sira",
        ad: "d dizisi ve adresleri",
        o: v.map((x, i) => ({
          v: x,
          alt: `${1000 + i * 4}`,
          not: i === ok ? "↑ p" : undefined,
          rol: i === ok ? rol : null,
        })),
      },
      kutu({ ad: "p (adres)", v: ok === null ? null : 1000 + ok * 4 }),
    ];
    ek(
      3,
      "Dizi elemanları bellekte **yan yana** durur. Her int 4 bayt olduğundan adresler dörder artar.",
      g(null),
    );
    ek(
      4,
      "Dizinin adı burada ilk elemanın adresine dönüşür. p artık **d[0]**’ı gösterir.",
      g(0),
    );
    ek(
      5,
      k
        ? `p **${k} eleman** ilerler. Adres ${k} değil ${k * 4} artar: 1000 + ${k} × 4 = ${1000 + k * 4}.`
        : "0 eklemek p’yi ilerletmez.",
      g(k),
    );
    v[k] = y;
    ek(
      6,
      `***p**, p’nin gösterdiği elemandır. Oraya ${y} yazılınca **d[${k}]** değişir.`,
      g(k, "hedef"),
    );
    ek(
      7,
      `d[${k}] ile *(d + ${k}) aynı elemandır. **p - d** aradaki eleman sayısıdır: ${k}. p dizinin dışına çıkarılırsa *p yazmak tanımsız davranıştır.`,
      [...g(k), cikti(`${y} ${k}`)],
    );
    return { kod, adimlar: bitir({ cikti: `${y} ${k}` }) };
  },
};

const yasamYazi = (p: Degerler) =>
  `+A+B${p.blok ? "-B" : ""}${p.c ? "+C-C" : ""}${p.blok ? "" : "-B"}-A`;
const yasam: K = {
  ad: "Nesne ne zaman doğar, ne zaman biter?",
  not: NOT,
  girdiler: [
    { id: "blok", ad: "B ayrı bir { } bloğunda", tur: "kutu", v: true },
    { id: "c", ad: "C nesnesi de oluşsun", tur: "kutu", v: true },
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır? (+ oluştu, - silindi)",
    cevap: yasamYazi(p),
    neden:
      "Nesne tanımlandığı satırda oluşur, içinde bulunduğu { } bitince silinir. Aynı bloktakiler oluşma sırasının tersine silinir.",
  }),
  gorevler: [
    {
      metin: "B, C’den sonra silinsin.",
      ipucu: "B ile C aynı blokta olursa son oluşan önce silinir.",
      tamam: (p) => p.blok === false && p.c === true,
    },
    {
      metin: "Yalnız A ve B oluşsun; B silinirken main hâlâ sürsün.",
      ipucu: "B’nin bloğu main’in içinde daha önce kapanmalı.",
      tamam: (p) => p.blok === true && p.c === false,
    },
  ],
  hesapla(p) {
    const kod = iostream(
      "struct Oda {",
      "    char ad;",
      "    Oda(char a) : ad(a) { std::cout << '+' << ad; }",
      "    ~Oda() { std::cout << '-' << ad; }",
      "};",
      "",
      ...ana(
        "Oda a('A');",
        ...(p.blok ? ["{", "    Oda b('B');", "}"] : ["Oda b('B');"]),
        ...(p.c ? ["Oda c('C');"] : []),
      ),
    );
    const { ek, bitir } = sahneci();
    let yazi = "";
    const canli: string[] = [];
    const g = (d?: string): Parca[] => [
      {
        t: "yigin",
        ad: "Yaşayan nesneler (son oluşan üstte)",
        o: [...canli].reverse().map((x) => ({
          ad: x,
          v: "yaşıyor",
          d: x === d ? ("etkin" as const) : null,
        })),
      },
      cikti(yazi),
    ];
    const olus = (x: string) => {
      canli.push(x);
      yazi += `+${x}`;
      ek(
        [bul(kod, `('${x}')`), 4],
        `**${x}** oluşur; **constructor** kendiliğinden çalışır ve +${x} yazar.`,
        g(x),
      );
    };
    const sil = (x: string, satir: number, neden: string) => {
      canli.pop();
      yazi += `-${x}`;
      ek(
        [satir, 5],
        `${neden} **${x}** silinir; **destructor** çalışır ve -${x} yazar.`,
        g(),
      );
    };
    olus("A");
    olus("B");
    if (p.blok) sil("B", bul(kod, "('B')") + 1, "İçteki blok bitti.");
    if (p.c) olus("C");
    const son = kod.length - 1;
    if (p.c) sil("C", son, "main bitiyor. Son oluşan önce silinir.");
    if (!p.blok) sil("B", son, "Sıradaki.");
    sil("A", son, "En son, ilk oluşan nesne.");
    return { kod, adimlar: bitir({ cikti: yasamYazi(p) }) };
  },
};

const SES: Record<string, string> = {
  Kedi: "miyav",
  Kopek: "hav",
  Hayvan: "...",
};
const cokbicim: K = {
  ad: "Kalıtım ve virtual",
  not: NOT,
  girdiler: [
    {
      id: "n",
      ad: "Oluşan nesne",
      tur: "sec",
      v: "Kedi",
      sec: [
        ["Kedi", "Kedi"],
        ["Kopek", "Köpek"],
        ["Hayvan", "Hayvan"],
      ],
    },
    { id: "v", ad: "ses() virtual olsun", tur: "kutu", v: true },
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır?",
    cevap: p.v ? (SES[String(p.n)] ?? "") : "...",
    neden: p.v
      ? "virtual fonksiyonda nesnenin gerçek türüne bakılır."
      : "virtual yoksa referansın türüne bakılır; h bir Hayvan referansıdır.",
  }),
  gorevler: [
    {
      metin: "Nesne Köpek olduğu hâlde “...” yazılsın.",
      ipucu: "virtual olmazsa seçim referansın türüne göre yapılır.",
      tamam: (p) => p.n === "Kopek" && p.v === false,
    },
    {
      metin: "“hav” yazdır.",
      ipucu: "Hem nesne hem virtual önemli.",
      tamam: (p) => p.n === "Kopek" && p.v === true,
    },
  ],
  hesapla(p) {
    const n = String(p.n);
    const v = p.v === true;
    const alt = (ad: string) => [
      `class ${ad} : public Hayvan {`,
      "public:",
      `    void ses() const ${v ? "override " : ""}{ std::cout << "${SES[ad]}"; }`,
      "};",
    ];
    const kod = iostream(
      "class Hayvan {",
      "public:",
      ...(v ? ["    virtual ~Hayvan() = default;"] : []),
      `    ${v ? "virtual " : ""}void ses() const { std::cout << "..."; }`,
      "};",
      ...alt("Kedi"),
      ...alt("Kopek"),
      ...ana(`${n} nesne;`, "Hayvan& h = nesne;", "h.ses();"),
    );
    const y = v ? (SES[n] ?? "") : "...";
    const { ek, bitir } = sahneci();
    const agac = (e: string | null): Parca => ({
      t: "agac",
      ad: "Türeme: üstte Hayvan, altta ondan türeyenler. Kutuda ses() ne yazar",
      o: ["Hayvan", "Kedi", "Kopek"].map((x, k) => ({
        v: x,
        alt: `${SES[x]}${x === e ? " (çalışan)" : ""}`,
        x: [50, 27, 73][k] ?? 0,
        y: k ? 1 : 0,
        ust: k ? 0 : undefined,
        w: 230,
        d: e === null ? null : x === e ? "gecti" : "elendi",
      })),
    });
    ek(
      [2, bul(kod, "class Kedi"), bul(kod, "class Kopek")],
      "Kedi ve Kopek, Hayvan’dan **türer**: her Kedi aynı zamanda bir Hayvan’dır. İkisi de ses() fonksiyonunu kendine göre yazar.",
      [agac(null)],
    );
    ek(bul(kod, "nesne;"), `Bir **${n}** nesnesi oluşur.`, [
      kutu({ ad: "nesne", v: n, alt: "gerçek türü" }),
    ]);
    ek(
      bul(kod, "Hayvan& h"),
      "h yeni nesne değildir; aynı nesnenin **Hayvan** diye tutulan adıdır.",
      [
        kutu(
          { ad: "h", v: "Hayvan&", alt: "referansın türü" },
          { ad: "nesne", v: n, alt: "gerçek türü", rol: "kaynak" },
        ),
      ],
    );
    ek(
      [bul(kod, "h.ses()"), bul(kod, "void ses()")],
      v
        ? `ses() **virtual** olduğu için program çalışırken nesnenin gerçek türüne bakar: **${n}**.`
        : "ses() virtual **değil**. Seçim derlenirken, referansın türü olan **Hayvan**’a göre yapılır.",
      [agac(v ? n : "Hayvan")],
    );
    ek(
      bul(kod, "h.ses()"),
      v
        ? "**override**, üst sınıftaki virtual fonksiyonun yerine yazıldığını belirtir. Adı yanlış yazarsan derleyici uyarır."
        : "Türeyen sınıfın davranışını istiyorsan üst sınıfta **virtual** yazmalısın.",
      [agac(v ? n : "Hayvan"), cikti(y)],
    );
    return { kod, adimlar: bitir({ cikti: y }) };
  },
};

const SIRALI = [3, 8, 12, 19, 25, 31, 40, 52];
function ikili(x: number) {
  const adim: { sol: number; sag: number; orta: number }[] = [];
  let [sol, sag] = [0, SIRALI.length - 1];
  while (sol <= sag) {
    const orta = Math.floor((sol + sag) / 2);
    adim.push({ sol, sag, orta });
    const v = SIRALI[orta] ?? 0;
    if (v === x) return { adim, yer: orta };
    if (v < x) sol = orta + 1;
    else sag = orta - 1;
  }
  return { adim, yer: -1 };
}
const ikiliarama: K = {
  ad: "İkili arama",
  not: NOT,
  girdiler: [tam("x", "Aranan sayı", 31, 0, 60)],
  tahmin: (p) => ({
    soru: "Kaç eleman denenir?",
    cevap: String(ikili(sayi(p, "x")).adim.length),
    neden:
      "Her denemede kalan alanın yarısı elenir. Sekiz elemanda en çok dört deneme yeter.",
  }),
  gorevler: [
    {
      metin: "Sayıyı ilk denemede bul.",
      ipucu: "İlk denenen eleman 3. sıradadır.",
      tamam: (p) => ikili(sayi(p, "x")).adim.length === 1,
    },
    {
      metin: "Dört deneme yaptır.",
      ipucu: "En sağdaki elemanları ya da daha büyük bir sayıyı dene.",
      tamam: (p) => ikili(sayi(p, "x")).adim.length === 4,
    },
  ],
  hesapla(p) {
    const x = sayi(p, "x");
    const { adim, yer } = ikili(x);
    const kod = iostream(
      ...ana(
        `int d[8] = {${SIRALI.join(", ")}};`,
        `int x = ${x}, sol = 0, sag = 7, yer = -1, deneme = 0;`,
        "while (sol <= sag && yer < 0) {",
        "    int orta = (sol + sag) / 2;",
        "    deneme++;",
        "    if (d[orta] == x) yer = orta;",
        "    else if (d[orta] < x) sol = orta + 1;",
        "    else sag = orta - 1;",
        "}",
        "std::cout << yer << ' ' << deneme;",
      ),
    );
    const { ek, bitir } = sahneci();
    const g = (sol: number, sag: number, orta = -1): Parca[] => [
      {
        t: "sira",
        ad: "Sıralı dizi; üstü çizili elemanlara artık bakılmaz",
        o: SIRALI.map((v, i) => ({
          v,
          alt: `[${i}]`,
          soluk: i < sol || i > sag,
          rol: i === orta ? "kaynak" : null,
        })),
      },
      kutu(
        { ad: "sol", v: sol },
        { ad: "orta", v: orta < 0 ? null : orta },
        { ad: "sag", v: sag },
      ),
    ];
    ek(
      [3, 4],
      `${x} aranıyor. Dizi **küçükten büyüğe sıralı** olmalı; ikili arama ancak o zaman çalışır.`,
      g(0, 7),
    );
    for (const a of adim) {
      const v = SIRALI[a.orta] ?? 0;
      ek(
        6,
        `Kalan alanın ortasına bakılır: (${a.sol} + ${a.sag}) / 2 = **${a.orta}**, d[${a.orta}] = ${v}.`,
        g(a.sol, a.sag, a.orta),
      );
      if (v === x)
        ek(
          8,
          `${v} aranan sayı. **Bulundu**, sırası ${a.orta}.`,
          g(a.orta, a.orta, a.orta),
        );
      else
        ek(
          v < x ? 9 : 10,
          v < x
            ? `${v} < ${x}. Dizi sıralı olduğu için solundakiler daha da küçüktür; **sol yarı elenir**.`
            : `${v} > ${x}. Sağındakiler daha da büyüktür; **sağ yarı elenir**.`,
          v < x ? g(a.orta + 1, a.sag) : g(a.sol, a.orta - 1),
        );
    }
    ek(
      12,
      yer < 0
        ? `sol, sag’ı geçti: bakılacak eleman kalmadı. ${x} dizide **yok**, yer -1 kalır.`
        : `${adim.length} denemede bulundu. Baştan sona bakılsaydı ${yer + 1} deneme gerekirdi.`,
      [cikti(`${yer} ${adim.length}`)],
    );
    return { kod, adimlar: bitir({ cikti: `${yer} ${adim.length}` }) };
  },
};

/** `while (oku >> n)` ile okunan sayılar ve durduran yazı. */
function dosyaOku(s: string) {
  const sayilar: { v: number; bas: number; son: number }[] = [];
  let k = 0;
  for (;;) {
    while (s[k] === " ") k++;
    const m = /^\d+/.exec(s.slice(k));
    if (!m) return { sayilar, bitti: k >= s.length, konum: k };
    sayilar.push({ v: Number(m[0]), bas: k, son: k + m[0].length });
    k += m[0].length;
  }
}
const dosyaToplam = (s: string) => topla(dosyaOku(s).sayilar.map((x) => x.v));
const dosya: K = {
  ad: "Dosyadan okuma",
  not: `${NOT} Bilgisayarında dosya oluşmaz.`,
  girdiler: [
    {
      id: "s",
      ad: "Dosyanın içeriği",
      tur: "metin",
      v: "70 85 x 90",
      enCok: 14,
      izin: "[ 0-9a-z]*",
      kural: "en çok 14 karakter; rakam, küçük İngilizce harf ve boşluk yaz.",
    },
  ],
  denetle: (p) =>
    dosyaToplam(String(p.s)) > 2147483647
      ? "Sayılar int türüne sığmıyor. Daha küçük sayılar yaz."
      : null,
  tahmin: (p) => ({
    soru: "Ekrana hangi toplam yazılır?",
    cevap: String(dosyaToplam(String(p.s))),
    neden:
      "oku >> n, sayı okuyabildiği sürece döngü sürer. Sayı olmayan ilk yazıda ya da dosya bitince durur.",
  }),
  gorevler: [
    {
      metin: "Dosyada sayı olduğu hâlde toplam 0 olsun.",
      ipucu: "Okumayı en başta durdur.",
      tamam: (p) =>
        /\d/.test(String(p.s)) && dosyaOku(String(p.s)).sayilar.length === 0,
    },
    {
      metin: "En az üç sayının hepsi okunsun.",
      ipucu: "Araya harf koyma.",
      tamam: (p) =>
        dosyaOku(String(p.s)).bitti &&
        dosyaOku(String(p.s)).sayilar.length >= 3,
    },
  ],
  hesapla(p) {
    const s = String(p.s);
    const kod = [
      "#include <fstream>",
      ...iostream(
        ...ana(
          'std::ofstream yaz("notlar.txt");',
          `yaz << "${s}";`,
          "yaz.close();",
          'std::ifstream oku("notlar.txt");',
          "int n, toplam = 0;",
          "while (oku >> n) toplam += n;",
          "std::cout << toplam;",
        ),
      ),
    ];
    const { ek, bitir } = sahneci();
    const { sayilar, bitti, konum } = dosyaOku(s);
    const g = (bas: number, son: number): Parca => ({
      t: "sira",
      ad: "notlar.txt; çizili karakterler okundu",
      o: s
        ? [...s].map((v, i) => ({
            v: v === " " ? "␣" : v,
            soluk: i < bas,
            rol: i >= bas && i < son ? ("kaynak" as const) : null,
          }))
        : [{ v: null, alt: "boş dosya" }],
    });
    ek(
      [4, 5, 6],
      "**ofstream** dosyaya yazar. close() yazılanları tamamlar ve dosyayı kapatır.",
      [g(0, 0)],
    );
    ek(
      7,
      "**ifstream** dosyayı okumak için açar. Okuma yeri dosyanın başındadır.",
      [g(0, 0), kutu({ ad: "toplam", v: 0 })],
    );
    let t = 0;
    for (const x of sayilar) {
      t += x.v;
      ek(
        9,
        `**${x.v}** okundu, koşul doğru. toplam = ${t}. Okuma yeri sayının sonuna geçti.`,
        [
          g(x.bas, x.son),
          kutu({ ad: "n", v: x.v, rol: "hedef" }, { ad: "toplam", v: t }),
        ],
      );
    }
    ek(
      9,
      bitti
        ? "Dosyanın **sonuna** gelindi. Okuma başarısız olur, koşul yanlış olur ve döngü biter."
        : `Sırada sayı değil **${s[konum]}** var. Okuma başarısız olur ve döngü biter; kalanlar okunmaz.`,
      [g(konum, konum + 1), kutu({ ad: "toplam", v: t })],
    );
    ek(
      10,
      "Dosya açılamasaydı da ilk okuma başarısız olur, toplam 0 kalırdı. Gerçek programda önce if (!oku) ile açıldığını denetle.",
      [cikti(String(t))],
    );
    return { kod, adimlar: bitir({ cikti: String(t) }) };
  },
};

const KALIP: Record<
  string,
  { ilk: string; govde: string; ad: string; f: (l: number[]) => number }
> = {
  topla: { ad: "toplam", ilk: "0", govde: "sonuc += d[i];", f: topla },
  say: {
    ad: "çift sayısı",
    ilk: "0",
    govde: "if (d[i] % 2 == 0) sonuc++;",
    f: (l) => l.filter((x) => x % 2 === 0).length,
  },
  enb: {
    ad: "en büyük",
    ilk: "d[0]",
    govde: "if (d[i] > sonuc) sonuc = d[i];",
    f: (l) => Math.max(...l),
  },
};
const dortlu = (p: Degerler) => [0, 1, 2, 3].map((i) => sayi(p, `d${i}`));
const kalip = (p: Degerler) =>
  KALIP[String(p.k)] ?? (KALIP.topla as (typeof KALIP)[string]);
const dongukalip: K = {
  ad: "Üç döngü kalıbı: topla, say, en büyüğü bul",
  not: NOT,
  girdiler: [
    {
      id: "k",
      ad: "Kalıp",
      tur: "sec",
      v: "enb",
      sec: [
        ["topla", "Topla"],
        ["say", "Çiftleri say"],
        ["enb", "En büyüğü bul"],
      ],
    },
    ...[4, 9, 2, 7].map((v, i) => tam(`d${i}`, `d[${i}]`, v, -99, 99)),
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır?",
    cevap: String(kalip(p).f(dortlu(p))),
    neden:
      "Üç kalıpta da döngü aynıdır. Değişen, sonucun başlangıcı ve her elemanda yapılan iştir.",
  }),
  gorevler: [
    {
      metin: "En büyük sayı eksi olsun.",
      ipucu:
        "Dört sayının hepsi eksi olmalı. Bu yüzden başlangıç 0 değil d[0]’dır.",
      tamam: (p) => p.k === "enb" && Math.max(...dortlu(p)) < 0,
    },
    {
      metin: "Çift sayısı 4 olsun.",
      ipucu: "0 da çift sayıdır.",
      tamam: (p) => p.k === "say" && kalip(p).f(dortlu(p)) === 4,
    },
  ],
  hesapla(p) {
    const l = dortlu(p);
    const k = kalip(p);
    const kod = iostream(
      ...ana(
        `int d[4] = {${l.join(", ")}};`,
        `int sonuc = ${k.ilk};`,
        `for (int i = ${p.k === "enb" ? 1 : 0}; i < 4; i++) {`,
        `    ${k.govde}`,
        "}",
        "std::cout << sonuc;",
      ),
    );
    const { ek, bitir } = sahneci();
    let s = p.k === "enb" ? (l[0] ?? 0) : 0;
    const g = (n: number, hedef = false): Parca[] => [
      {
        t: "sira",
        ad: "d dizisi",
        o: l.map((v, i) => ({
          v,
          alt: `[${i}]`,
          rol: i === n ? "kaynak" : null,
        })),
      },
      kutu({ ad: `sonuc (${k.ad})`, v: s, rol: hedef ? "hedef" : null }),
    ];
    ek(
      [3, 4],
      p.k === "enb"
        ? "Başlangıçta en büyük, **ilk eleman** sayılır. 0 ile başlansaydı bütün sayılar eksi olduğunda sonuç yanlış çıkardı."
        : "Sonuç **0** ile başlar; henüz hiçbir eleman katılmadı.",
      g(-1, true),
    );
    for (let i = p.k === "enb" ? 1 : 0; i < 4; i++) {
      const v = l[i] ?? 0;
      const once = s;
      if (p.k === "topla") s += v;
      else if (p.k === "say") s += v % 2 === 0 ? 1 : 0;
      else s = Math.max(s, v);
      ek(
        6,
        p.k === "topla"
          ? `${once} + ${v} = **${s}**.`
          : p.k === "say"
            ? `${v} ${v % 2 === 0 ? "ikiye tam bölünür; sayaç **bir artar**" : "tek sayıdır; sayaç değişmez"}.`
            : `${v} > ${once} ${v > once ? "**doğru**; yeni en büyük " + v : "yanlış; en büyük değişmez"}.`,
        g(i, s !== once || p.k === "topla"),
      );
    }
    ek(8, "Bütün elemanlara bakıldı; sonuç yazılır.", [
      ...g(-1),
      cikti(String(s)),
    ]);
    return { kod, adimlar: bitir({ cikti: String(s) }) };
  },
};

const karakterYazi = (p: Degerler) => {
  const k = String(p.c).charCodeAt(0);
  return `${k} ${String.fromCharCode(k - 32)} ${String.fromCharCode(k + 1)}`;
};
const karakter: K = {
  ad: "char aslında bir sayıdır",
  not: `${NOT} Sayılar ASCII tablosundandır. Türkçe harfler tek char’a sığmaz.`,
  girdiler: [
    {
      id: "c",
      ad: "Küçük harf",
      tur: "metin",
      v: "k",
      enCok: 1,
      izin: "[a-z]",
      kural: "a ile z arasında tek bir İngilizce harf yaz.",
    },
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır? (sayı, harf, harf)",
    cevap: karakterYazi(p),
    neden:
      "Harfler ardışık sayılarla tutulur. Büyük harf, küçük harfin 32 eksiğidir.",
  }),
  gorevler: [
    {
      metin: "Yazılan sayı 97 olsun.",
      ipucu: "Alfabenin ilk harfi.",
      tamam: (p) => p.c === "a",
    },
    {
      metin: "Son yazılan karakter harf olmasın.",
      ipucu: "z’den sonra harf yoktur.",
      tamam: (p) => p.c === "z",
    },
  ],
  hesapla(p) {
    const c = String(p.c);
    const k = c.charCodeAt(0);
    const [B, S] = [String.fromCharCode(k - 32), String.fromCharCode(k + 1)];
    const kod = iostream(
      ...ana(
        `char c = '${c}';`,
        "std::cout << static_cast<int>(c) << ' ';",
        "std::cout << static_cast<char>(c - 'a' + 'A') << ' ';",
        "std::cout << static_cast<char>(c + 1);",
      ),
    );
    const { ek, bitir } = sahneci();
    const komsu = (r: number): Parca => ({
      t: "sira",
      ad: "Karakter tablosundan bir parça",
      o: [k - 1, k, k + 1].map((x) => ({
        v: String.fromCharCode(x),
        alt: String(x),
        rol: x === r ? "kaynak" : null,
      })),
    });
    ek(
      3,
      `Tek tırnak tek bir karakterdir. Bellekte harfin kendisi değil **${k}** sayısı durur.`,
      [
        {
          t: "bit",
          ad: "c’nin bitleri",
          r: [
            {
              ad: c,
              b: Array.from({ length: 8 }, (_, i) => (k >> (7 - i)) & 1),
            },
          ],
        },
      ],
    );
    ek(4, `**static_cast<int>** aynı değeri sayı olarak yazdırır: ${k}.`, [
      komsu(k),
      cikti(`${k} `),
    ]);
    ek(
      5,
      `c - 'a' harfin sırasıdır: ${k} − 97 = **${k - 97}**. Buna 'A' (65) eklenince ${k - 32}, yani **${B}** olur.`,
      [
        kutu(
          { ad: "c - 'a'", v: k - 97 },
          { ad: "+ 'A'", v: k - 32, alt: B, rol: "hedef" },
        ),
        cikti(`${k} ${B} `),
      ],
    );
    ek(
      6,
      `c + 1 tam sayıdır (${k + 1}); char’a çevrilince **${S}** yazılır.${c === "z" ? " z’den sonraki karakter harf değildir." : ""}`,
      [komsu(k + 1), cikti(karakterYazi(p))],
    );
    return { kod, adimlar: bitir({ cikti: karakterYazi(p) }) };
  },
};

const IFADE: Record<
  string,
  (a: number, b: number, c: number) => [string, number, string, number]
> = {
  "a + b * c": (a, b, c) => [
    `b * c = ${b} * ${c}`,
    b * c,
    `a + ${b * c}`,
    a + b * c,
  ],
  "(a + b) * c": (a, b, c) => [
    `a + b = ${a} + ${b}`,
    a + b,
    `${a + b} * c`,
    (a + b) * c,
  ],
  "a - b - c": (a, b, c) => [
    `a - b = ${a} - ${b}`,
    a - b,
    `${a - b} - c`,
    a - b - c,
  ],
  "a - (b - c)": (a, b, c) => [
    `b - c = ${b} - ${c}`,
    b - c,
    `a - ${b - c}`,
    a - (b - c),
  ],
  "a + b % c": (a, b, c) => [
    `b % c = ${b} % ${c}`,
    b % c,
    `a + ${b % c}`,
    a + (b % c),
  ],
};
const IFADE_NEDENI: Record<string, string> = {
  "a + b * c": "Çarpma, toplamadan önce yapılır.",
  "(a + b) * c": "Parantez içi her zaman önce hesaplanır.",
  "a - b - c": "Öncelik eşitse çıkarma **soldan sağa** yapılır.",
  "a - (b - c)": "Parantez, soldan sağa kuralının önüne geçer.",
  "a + b % c": "%, * ve / ile aynı önceliktedir; +’dan önce yapılır.",
};
const ifade = (p: Degerler) =>
  (IFADE[String(p.i)] as (typeof IFADE)[string])(
    sayi(p, "a"),
    sayi(p, "b"),
    sayi(p, "c"),
  );
const oncelik: K = {
  ad: "Hangi işlem önce?",
  not: NOT,
  girdiler: [
    {
      id: "i",
      ad: "İfade",
      tur: "sec",
      v: "a + b * c",
      sec: Object.keys(IFADE).map((x) => [x, x]),
    },
    tam("a", "a", 2, 1, 9),
    tam("b", "b", 3, 1, 9),
    tam("c", "c", 4, 1, 9),
  ],
  tahmin: (p) => ({
    soru: `${p.i} sonucu kaçtır?`,
    cevap: String(ifade(p)[3]),
    neden: (IFADE_NEDENI[String(p.i)] ?? "").replaceAll("**", ""),
  }),
  gorevler: [
    {
      metin: "a + b * c 100’e en az 90 olsun ama 100’ü geçmesin.",
      ipucu: "b ve c’yi büyüt.",
      tamam: (p) =>
        p.i === "a + b * c" && ifade(p)[3] >= 90 && ifade(p)[3] <= 100,
    },
    {
      metin: "a - (b - c) sonucu a’dan büyük olsun.",
      ipucu: "Eksi bir sayıyı çıkarmak, eklemek demektir.",
      tamam: (p) => p.i === "a - (b - c)" && ifade(p)[3] > sayi(p, "a"),
    },
  ],
  hesapla(p) {
    const [ilk, x, sonra, y] = ifade(p);
    const i = String(p.i);
    const kod = iostream(
      ...ana(`int a = ${p.a}, b = ${p.b}, c = ${p.c};`, `std::cout << (${i});`),
    );
    const { ek, bitir } = sahneci();
    const g = (n: number): Parca => ({
      t: "yol",
      ad: "Hesap sırası",
      o: [
        { m: i, d: "gecti", yazi: "ifade" },
        ...(n > 0
          ? [
              {
                m: `${ilk} = ${x}`,
                d: n === 1 ? ("etkin" as const) : ("gecti" as const),
                yazi: "önce",
              },
            ]
          : []),
        ...(n > 1
          ? [{ m: `${sonra} = ${y}`, d: "etkin" as const, yazi: "sonra" }]
          : []),
      ],
    });
    ek(3, "İfadede iki işlem var. İkisi aynı anda yapılmaz; bir sıra vardır.", [
      kutu(
        { ad: "a", v: sayi(p, "a") },
        { ad: "b", v: sayi(p, "b") },
        { ad: "c", v: sayi(p, "c") },
      ),
      g(0),
    ]);
    ek(4, `${IFADE_NEDENI[i]} İlk sonuç **${x}**.`, [g(1)]);
    ek(4, `Bulunan değer yerine konur: ${sonra} = **${y}**.`, [
      g(2),
      cikti(String(y)),
    ]);
    ek(
      4,
      "Emin değilsen parantez kullan. Parantez sonucu bozmaz, okuyana sırayı gösterir. cout satırındaki dış parantez de bunun içindir.",
      [cikti(String(y))],
    );
    return { kod, adimlar: bitir({ cikti: String(y) }) };
  },
};

const kapsam: K = {
  ad: "Aynı ad, iki değişken",
  not: NOT,
  girdiler: [
    { id: "yeni", ad: "İç blokta int yaz", tur: "kutu", v: true },
    tam("x", "Dıştaki x", 1, -99, 99),
    tam("y", "İçerideki değer", 7, -99, 99),
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır? (iki sayı)",
    cevap: `${p.y} ${p.yeni ? p.x : p.y}`,
    neden: p.yeni
      ? "int x yeni bir değişken oluşturur. Blok bitince o silinir, dıştaki x hiç değişmemiştir."
      : "int olmadan x = … yazmak var olan değişkeni değiştirir.",
  }),
  gorevler: [
    {
      metin: "Dıştaki x gerçekten değişsin ve 5 olsun.",
      ipucu: "İç blokta yeni değişken tanımlama.",
      tamam: (p) => p.yeni === false && p.y === 5,
    },
    {
      metin: "İki ayrı x olduğu hâlde aynı sayı iki kez yazılsın.",
      ipucu: "İki değişkene aynı değeri ver.",
      tamam: (p) => p.yeni === true && p.x === p.y,
    },
  ],
  hesapla(p) {
    const [x, y] = [sayi(p, "x"), sayi(p, "y")];
    const kod = iostream(
      ...ana(
        `int x = ${x};`,
        "{",
        `    ${p.yeni ? "int " : ""}x = ${y};`,
        "    std::cout << x << ' ';",
        "}",
        "std::cout << x;",
      ),
    );
    const { ek, bitir } = sahneci();
    const dis = p.yeni ? x : y;
    const g = (d: number, ic?: number, h?: "d" | "i"): Parca => ({
      t: "yigin",
      ad: "Yaşayan değişkenler (içteki blok üstte)",
      o: [
        ...(ic === undefined
          ? []
          : [
              {
                ad: "iç blok: x",
                v: String(ic),
                d: h === "i" ? ("etkin" as const) : null,
              },
            ]),
        {
          ad: "main: x",
          v: String(d),
          d: h === "d" ? ("etkin" as const) : null,
        },
      ],
    });
    ek(
      3,
      "main içinde bir **x** oluşur. Kapsamı main’in kapanan süslü parantezine kadardır.",
      [g(x, undefined, "d")],
    );
    ek(
      5,
      p.yeni
        ? "Başta tür yazıldığı için **ikinci bir x** oluşur. İçerideki ad, dıştakini gizler; dıştaki bellekte durmaya devam eder."
        : "Tür yazılmadı: yeni değişken yok. Var olan x **değiştirilir**.",
      [p.yeni ? g(x, y, "i") : g(y, undefined, "d")],
    );
    ek(
      6,
      "x adı önce en içteki blokta aranır, bulunamazsa dışarı doğru bakılır.",
      [p.yeni ? g(x, y) : g(y), cikti(`${y} `)],
    );
    ek(
      7,
      p.yeni
        ? "Blok bitti; içerideki x **silindi**."
        : "Blok bitti. İçeride yeni değişken oluşmadığı için silinen de yok.",
      [g(dis)],
    );
    ek(
      8,
      `Burada görünen tek x, main’dekidir: **${dis}**. Aynı adı iki kez kullanmak karıştırır; farklı ad seçmek daha okunaklıdır.`,
      [g(dis), cikti(`${y} ${dis}`)],
    );
    return { kod, adimlar: bitir({ cikti: `${y} ${dis}` }) };
  },
};

const biletFiyat = (p: Degerler) => (sayi(p, "yas") < 18 || p.o ? 50 : 80);
const uclu: K = {
  ad: "Koşul işleci ?:",
  not: NOT,
  girdiler: [
    tam("yas", "Yaş", 20, 0, 99),
    { id: "o", ad: "Öğrenci", tur: "kutu", v: false },
  ],
  tahmin: (p) => ({
    soru: "Bilet kaç lira?",
    cevap: String(biletFiyat(p)),
    neden:
      "Soru işaretinden önceki koşul doğruysa ilk değer, yanlışsa iki noktadan sonraki değer seçilir.",
  }),
  gorevler: [
    {
      metin: "18 yaşından büyük biri 50 lira ödesin.",
      ipucu: "|| için bir tarafın doğru olması yeter.",
      tamam: (p) => sayi(p, "yas") > 18 && p.o === true,
    },
    {
      metin: "Öğrenci olmadan 50 lira ödeyen en büyük yaşı bul.",
      ipucu: "yas < 18 koşulunda 18 dahil değildir.",
      tamam: (p) => p.yas === 17 && p.o === false,
    },
  ],
  hesapla(p) {
    const yas = sayi(p, "yas");
    const o = p.o === true;
    const f = biletFiyat(p);
    const kod = iostream(
      ...ana(
        `int yas = ${yas};`,
        `bool ogrenci = ${o};`,
        "int fiyat = (yas < 18 || ogrenci) ? 50 : 80;",
        "std::cout << fiyat;",
      ),
    );
    const { ek, bitir } = sahneci();
    const yol = (secim: number | null): Parca => ({
      t: "yol",
      ad: "Koşul ve iki değer",
      o: [
        { m: `yas < 18  →  ${dy(yas < 18)}`, d: "gecti", yazi: "bakıldı" },
        {
          m: `ogrenci  →  ${yas < 18 ? "bakılmadı" : dy(o)}`,
          d: yas < 18 ? "elendi" : "gecti",
          yazi: yas < 18 ? undefined : "bakıldı",
        },
        ...[50, 80].map((v) => ({
          m: v === 50 ? "?  50" : ":  80",
          d: (secim === null
            ? null
            : v === secim
              ? "gecti"
              : "elendi") as SatirIsareti | null,
        })),
      ],
    });
    ek(
      [3, 4],
      "Fiyat iki değerden biri olacak. Hangisi olduğunu koşul belirler.",
      [kutu({ ad: "yas", v: yas }, { ad: "ogrenci", v: String(o) })],
    );
    ek(5, `Önce koşul hesaplanır: sonuç **${dy(f === 50)}**.`, [yol(null)]);
    ek(
      5,
      `Koşul ${dy(f === 50)} olduğu için **${f === 50 ? "?" : ":"}** işaretinden sonraki değer seçilir: ${f}. Diğer değer hesaplanmaz.`,
      [yol(f), kutu({ ad: "fiyat", v: f, rol: "hedef" })],
    );
    ek(
      6,
      "Aynı iş if ve else ile de yazılır. ?: kısa değer seçimleri içindir; uzun işlerde if daha okunaklıdır.",
      [cikti(String(f))],
    );
    return { kod, adimlar: bitir({ cikti: String(f) }) };
  },
};

const harfSay = (s: string) => {
  const m = new Map<string, number>();
  for (const c of s) m.set(c, (m.get(c) ?? 0) + 1);
  return [...m].sort(([a], [b]) => (a < b ? -1 : 1));
};
const harita: K = {
  ad: "map ile sayma",
  not: NOT,
  girdiler: [
    {
      id: "s",
      ad: "Sözcük",
      tur: "metin",
      v: "masal",
      enCok: 8,
      izin: "[a-z]{1,8}",
      kural: "1 ile 8 arasında küçük İngilizce harf yaz.",
    },
  ],
  tahmin: (p) => ({
    soru: "map içinde kaç kayıt oluşur?",
    cevap: String(harfSay(String(p.s)).length),
    neden:
      "Anahtar yinelenmez. Aynı harf yeniden gelince yeni kayıt açılmaz, değeri artar.",
  }),
  gorevler: [
    {
      metin: "En az 4 harfli bir sözcükte tek kayıt oluştur.",
      ipucu: "Hep aynı harfi yaz.",
      tamam: (p) =>
        String(p.s).length >= 4 && harfSay(String(p.s)).length === 1,
    },
    {
      metin: "Bir harf tam üç kez sayılsın.",
      ipucu: "Örneğin a harfi üç kez geçen bir sözcük bul.",
      tamam: (p) => harfSay(String(p.s)).some(([, n]) => n === 3),
    },
  ],
  hesapla(p) {
    const s = String(p.s);
    const kod = [
      "#include <iostream>",
      "#include <map>",
      "#include <string>",
      "",
      ...ana(
        "std::map<char, int> sayac;",
        `for (char c : std::string("${s}")) {`,
        "    sayac[c]++;",
        "}",
        "std::cout << sayac.size();",
        "for (const auto& [harf, adet] : sayac) {",
        "    std::cout << ' ' << harf << adet;",
        "}",
      ),
    ];
    const { ek, bitir } = sahneci();
    const g = (n: number, e?: string): Parca[] => {
      const l = harfSay(s.slice(0, n));
      return [
        {
          t: "sira",
          ad: "Sözcük",
          o: [...s].map((v, i) => ({
            v,
            rol: i === n - 1 && e ? "kaynak" : null,
          })),
        },
        {
          t: "tablo",
          l: [
            {
              ad: "sayac",
              s: ["anahtar", "değer"],
              r: l,
              d: l.map(([h]) => (h === e ? "etkin" : null)),
              bos: "Boş",
            },
          ],
        },
      ];
    };
    ek(
      5,
      "**map** anahtar ve değer çiftleri tutar. Burada anahtar harf, değer kaç kez geçtiğidir.",
      g(0),
    );
    [...s].forEach((c, i) => {
      const once = s.slice(0, i).includes(c);
      ek(
        7,
        once
          ? `**${c}** zaten var. Yeni kayıt açılmaz, değeri bir artar.`
          : `**${c}** ilk kez geldi. sayac[c] kaydı 0 değeriyle oluşturur, ++ onu 1 yapar.`,
        g(i + 1, c),
      );
    });
    const y = `${harfSay(s).length}${harfSay(s)
      .map(([h, n]) => ` ${h}${n}`)
      .join("")}`;
    ek(
      [9, 10, 11],
      "map kayıtları **anahtara göre sıralı** gezer; harflerin geliş sırası önemli değildir.",
      [...g(s.length), cikti(y)],
    );
    return { kod, adimlar: bitir({ cikti: y }) };
  },
};

const listeSira = (p: Degerler) => {
  const y = sayi(p, "y");
  return p.k === "bas"
    ? [y, 10, 20, 30]
    : p.k === "orta"
      ? [10, y, 20, 30]
      : [10, 20, 30, y];
};
const bagliliste: K = {
  ad: "Bağlı listeye düğüm ekleme",
  not: `${NOT} Düğümler basit olsun diye yerel değişkendir; gerçek listede genellikle çalışırken oluşturulur.`,
  girdiler: [
    {
      id: "k",
      ad: "Nereye eklensin",
      tur: "sec",
      v: "orta",
      sec: [
        ["bas", "En başa"],
        ["orta", "10’dan sonra"],
        ["son", "En sona"],
      ],
    },
    tam("y", "Yeni değer", 15, -99, 99),
  ],
  tahmin: (p) => ({
    soru: "Liste hangi sırayla yazılır?",
    cevap: listeSira(p).join(" "),
    neden:
      "Sırayı değerler değil, düğümlerin birbirini gösteren bağları belirler.",
  }),
  gorevler: [
    {
      metin: "Listenin ilk düğümü 5 olsun.",
      ipucu: "bas, yeni düğümü göstermeli.",
      tamam: (p) => p.k === "bas" && p.y === 5,
    },
    {
      metin: "Yeni düğümden sonra düğüm gelmesin.",
      ipucu: "Son düğümün sonraki bağı boştur.",
      tamam: (p) => p.k === "son",
    },
  ],
  hesapla(p) {
    const y = sayi(p, "y");
    const k = String(p.k);
    const bagla =
      k === "bas"
        ? ["yeni.sonraki = bas;", "bas = &yeni;"]
        : k === "orta"
          ? ["yeni.sonraki = a.sonraki;", "a.sonraki = &yeni;"]
          : ["c.sonraki = &yeni;"];
    const kod = iostream(
      "struct Dugum {",
      "    int deger;",
      "    Dugum* sonraki;",
      "};",
      "",
      ...ana(
        "Dugum c{30, nullptr};",
        "Dugum b{20, &c};",
        "Dugum a{10, &b};",
        "Dugum* bas = &a;",
        `Dugum yeni{${y}, nullptr};`,
        ...bagla,
        "for (Dugum* p = bas; p != nullptr; p = p->sonraki) {",
        '    std::cout << (p == bas ? "" : " ") << p->deger;',
        "}",
      ),
    );
    const { ek, bitir } = sahneci();
    type D = [string, number];
    const eski: D[] = [
      ["a", 10],
      ["b", 20],
      ["c", 30],
    ];
    const bag = (ad: string, l: D[], e?: string): Parca => ({
      t: "bag",
      ad,
      o: l.map(([a, v], i) => ({
        ad: a,
        v,
        rol: a === e ? "hedef" : null,
        ok: i < l.length - 1 ? "sonraki" : undefined,
      })),
      son: "→ nullptr",
    });
    const Y: D = ["yeni", y];
    ek(
      [bul(kod, "c{30"), bul(kod, "b{20"), bul(kod, "a{10")],
      "Her düğüm bir değer ve **sonraki düğümün adresini** tutar. Son düğümün bağı nullptr’dır.",
      [bag("Liste, bas’tan başlayarak", eski)],
    );
    ek(
      bul(kod, "yeni{"),
      "Yeni düğüm oluştu ama henüz listeye **bağlı değil**. Listeyi gezen biri onu göremez.",
      [bag("Liste", eski), bag("Bağlanmamış düğüm", [Y], "yeni")],
    );
    const son =
      k === "bas"
        ? [Y, ...eski]
        : k === "orta"
          ? [eski[0] as D, Y, ...eski.slice(1)]
          : [...eski, Y];
    if (k !== "son")
      ek(
        bul(kod, bagla[0] ?? ""),
        `Önce yeni düğüm, kendinden sonra gelecek düğümü göstermeye başlar. Bu iş **ikinci sıraya** kalsaydı ${k === "bas" ? "eski listenin başı" : "20 ve 30’a giden yol"} kaybolurdu.`,
        [
          bag("Liste", eski),
          bag(
            "yeni’den başlayarak",
            k === "bas" ? [Y, ...eski] : [Y, ...eski.slice(1)],
            "yeni",
          ),
        ],
      );
    ek(
      bul(kod, bagla.at(-1) ?? ""),
      k === "bas"
        ? "**bas** artık yeni düğümü gösterir."
        : `**${k === "orta" ? "a" : "c"}.sonraki** artık yeni düğümü gösterir. Hiçbir değer yer değiştirmedi, yalnız bağ değişti.`,
      [bag("Liste", son, "yeni")],
    );
    ek(
      bul(kod, "for (Dugum"),
      "p bağları izleyerek ilerler ve nullptr’a gelince durur.",
      [bag("Liste", son), cikti(listeSira(p).join(" "))],
    );
    return { kod, adimlar: bitir({ cikti: listeSira(p).join(" ") }) };
  },
};

const istisnaYazi = (p: Degerler) =>
  p.b === 0
    ? "Başla Bölen 0 olamaz Bitti"
    : `Başla ${Math.trunc(sayi(p, "a") / sayi(p, "b")) + 0} Tamam Bitti`;
const istisna: K = {
  ad: "try, throw ve catch",
  not: NOT,
  girdiler: [tam("a", "Bölünen", 12, -99, 99), tam("b", "Bölen", 0, -9, 9)],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır?",
    cevap: istisnaYazi(p),
    neden:
      p.b === 0
        ? "throw çalışınca try içindeki kalan satırlar atlanır, uygun catch’e geçilir. Program catch’ten sonra sürer."
        : "İstisna fırlatılmadığı için catch hiç çalışmaz.",
  }),
  gorevler: [
    {
      metin: "Program “Tamam” yazsın.",
      ipucu: "İstisna fırlatılmamalı.",
      tamam: (p) => p.b !== 0,
    },
    {
      metin: "Sonuç 0 olsun ama istisna oluşmasın.",
      ipucu: "0’ı bölmek serbesttir, 0’a bölmek değil.",
      tamam: (p) =>
        p.b !== 0 && Math.trunc(sayi(p, "a") / sayi(p, "b")) + 0 === 0,
    },
  ],
  hesapla(p) {
    const [a, b] = [sayi(p, "a"), sayi(p, "b")];
    const q = b === 0 ? 0 : Math.trunc(a / b) + 0;
    const kod = [
      "#include <iostream>",
      "#include <stdexcept>",
      "",
      "int bol(int a, int b) {",
      '    if (b == 0) throw std::runtime_error("Bölen 0 olamaz");',
      "    return a / b;",
      "}",
      "",
      ...ana(
        'std::cout << "Başla ";',
        "try {",
        `    int s = bol(${a}, ${b});`,
        '    std::cout << s << " Tamam ";',
        "} catch (const std::exception& e) {",
        '    std::cout << e.what() << " ";',
        "}",
        'std::cout << "Bitti";',
      ),
    ];
    const { ek, bitir } = sahneci();
    const yol = (l: ("etkin" | "gecti" | "elendi" | null)[]): Parca => ({
      t: "yol",
      ad: "Programın izlediği yol",
      o: [
        "try: bol çağrılır",
        "try: sonuç yazılır",
        "catch çalışır",
        "Program sürer",
      ].map((m, i) => ({
        m,
        d: l[i],
        yazi: l[i] === "gecti" ? "yapıldı" : undefined,
      })),
    });
    ek(bul(kod, "Başla"), "Program olağan sırayla başlar.", [
      yol([null, null, null, null]),
      cikti("Başla "),
    ]);
    ek(
      bul(kod, "int s"),
      `**try**, sorun çıkabilecek satırları kapsar. bol(${a}, ${b}) çağrılır.`,
      [
        yol(["etkin", null, null, null]),
        kutu({ ad: "a", v: a }, { ad: "b", v: b }),
      ],
    );
    if (b === 0) {
      ek(
        4,
        "Bölen 0. **throw** bir hata nesnesi fırlatır. Fonksiyon değer döndürmeden hemen terk edilir.",
        [
          yol(["etkin", null, null, null]),
          kutu({
            ad: "fırlatılan",
            v: "runtime_error",
            alt: "Bölen 0 olamaz",
            rol: "kaynak",
          }),
        ],
      );
      ek(
        bul(kod, "catch"),
        "try’ın kalan satırı **atlanır**. runtime_error da bir exception olduğu için bu catch onu yakalar.",
        [yol(["gecti", "elendi", "etkin", null])],
      );
      ek(bul(kod, "what()"), "**e.what()** hatanın iletisini verir.", [
        yol(["gecti", "elendi", "gecti", null]),
        cikti("Başla Bölen 0 olamaz "),
      ]);
    } else {
      ek([4, 5], `Bölen 0 değil. throw çalışmaz, **${q}** döner.`, [
        yol(["gecti", null, null, null]),
        kutu({ ad: "s", v: q, rol: "hedef" }),
      ]);
      ek(
        bul(kod, "Tamam"),
        "Sonuç yazılır. try sorunsuz bitti, **catch atlanır**.",
        [yol(["gecti", "gecti", "elendi", null]), cikti(`Başla ${q} Tamam `)],
      );
    }
    ek(
      bul(kod, "Bitti"),
      b === 0
        ? "Hata yakalandığı için program çökmedi, kaldığı yerden sürdü. Yakalanmasaydı burada biterdi."
        : "İki yol da bu satırda birleşir.",
      [
        yol(
          b === 0
            ? ["gecti", "elendi", "gecti", "gecti"]
            : ["gecti", "gecti", "elendi", "gecti"],
        ),
        cikti(istisnaYazi(p)),
      ],
    );
    return { kod, adimlar: bitir({ cikti: istisnaYazi(p) }) };
  },
};

export const CPP_EK2 = {
  ozyineleme,
  matris,
  pointerdizi,
  yasam,
  cokbicim,
  ikiliarama,
  dosya,
  dongukalip,
  karakter,
  oncelik,
  kapsam,
  uclu,
  harita,
  bagliliste,
  istisna,
};
