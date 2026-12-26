/** C++ etkileşimli konuları, dördüncü bölüm (0.9.4): temel dersler ve sınıflar. Hepsi gerçek derleyiciyle sınanır. */
import { ana, bul, cikti, iostream, kutu, NOT, not } from "./cpp-ek.ts";
import {
  dizi,
  konuYap,
  metinG,
  onay,
  sec,
  tam,
  yigin,
  yollar,
} from "./konuYap.ts";
import { type Degerler, sayi } from "./tip.ts";

const S = sayi;
const uc = (p: Degerler) => [S(p, "a"), S(p, "b"), S(p, "c")] as const;

const enbuyuk = konuYap({
  ad: "Algoritma: üç sayının en büyüğü",
  not: NOT,
  girdiler: [
    tam("a", "a", 12, -99, 99),
    tam("b", "b", 30, -99, 99),
    tam("c", "c", 7, -99, 99),
  ],
  soru: "“enb” değişkenine ilk değerden sonra kaç kez yeni değer yazılır?",
  cevap(p) {
    const [a, b, c] = uc(p);
    return Number(b > a) + Number(c > Math.max(a, b));
  },
  neden:
    "Yazma yalnız “daha büyüğünü buldum” koşulu doğruysa yapılır. Eşit değer daha büyük sayılmaz.",
  gorev: [
    [
      "“enb” hiç değişmesin.",
      "İlk sayı zaten en büyük olmalı.",
      (p) => {
        const [a, b, c] = uc(p);
        return b <= a && c <= a;
      },
    ],
    [
      "“enb” iki kez değişsin.",
      "Her sayı bir öncekinden büyük olsun.",
      (p) => {
        const [a, b, c] = uc(p);
        return a < b && b < c;
      },
    ],
  ],
  kod(p) {
    const [a, b, c] = uc(p);
    return iostream(
      ...ana(
        `int a = ${a}, b = ${b}, c = ${c};`,
        "int degisme = 0;",
        "int enb = a;",
        "if (b > enb) { enb = b; degisme++; }",
        "if (c > enb) { enb = c; degisme++; }",
        "std::cout << enb << ' ' << degisme;",
      ),
    );
  },
  anlat(p, ek) {
    const [a, b, c] = uc(p);
    let [enb, d] = [a, 0];
    const g = (bak: string, yeni = false) =>
      kutu(
        { ad: "a", v: a, rol: bak === "a" ? "kaynak" : null },
        { ad: "b", v: b, rol: bak === "b" ? "kaynak" : null },
        { ad: "c", v: c, rol: bak === "c" ? "kaynak" : null },
        {
          ad: "enb",
          v: enb,
          rol: yeni ? "hedef" : null,
          alt: "şimdilik en büyük",
        },
      );
    ek(
      [3, 5],
      `**Algoritma**, sonucu bulan sıralı adımlardır. İlk adım: henüz başka sayıya bakmadığımız için a’yı (${a}) şimdilik en büyük say.`,
      [g("a", true)],
    );
    for (const [ad, v, satir] of [
      ["b", b, 6],
      ["c", c, 7],
    ] as const) {
      const buyuk = v > enb;
      const once = enb;
      if (buyuk) {
        enb = v;
        d++;
      }
      ek(
        satir,
        `Karar: ${ad} (${v}) şu ana kadarki en büyükten (${once}) büyük mü? ${buyuk ? `**Evet**, enb = ${v} olur.` : "**Hayır**, enb aynı kalır."}`,
        [g(ad, buyuk)],
      );
    }
    ek(
      8,
      `Bütün sayılara birer kez bakıldı, algoritma **bitti**. En büyük ${enb}. Aynı adımlar başka üç sayıda da çalışır.`,
      [g(""), cikti(`${enb} ${d}`)],
    );
    return { cikti: `${enb} ${d}` };
  },
});

const PARA = [50, 20, 5, 1];
const boz = (t: number) => {
  let k = t;
  return PARA.map((b) => {
    const n = Math.floor(k / b);
    k %= b;
    return n;
  });
};
const parabozma = konuYap({
  ad: "Problemi parçalara böl: para üstü",
  not: `${NOT} Kupürler bu örnek için seçildi.`,
  girdiler: [tam("t", "Para üstü (TL)", 78, 0, 199)],
  soru: "Kasiyer toplam kaç parça para verir?",
  cevap: (p) => boz(S(p, "t")).reduce((x, y) => x + y, 0),
  neden:
    "Her kupür için aynı küçük problem çözülür: kaç tane sığar (bölüm), geriye ne kalır (kalan)?",
  gorev: [
    [
      "Yalnız bir parça parayla ödenen, 5’ten büyük bir tutar bul.",
      "Tutar, kupürlerden birinin kendisi olabilir.",
      (p) => p.t === 50 || p.t === 20,
    ],
    [
      "Dört kupürün her birinden tam birer tane verilsin.",
      "Dört kupürün toplamını yaz.",
      (p) => p.t === 76,
    ],
  ],
  kod: (p) =>
    iostream(
      ...ana(
        `int kalan = ${p.t};`,
        "int adet = 0;",
        "for (int kupur : {50, 20, 5, 1}) {",
        "    adet += kalan / kupur;",
        "    kalan = kalan % kupur;",
        "}",
        "std::cout << adet;",
      ),
    ),
  anlat(p, ek) {
    const l = boz(S(p, "t"));
    let [kalan, adet] = [S(p, "t"), 0];
    const g = (n: number) =>
      dizi(
        "Verilen kupür adedi",
        l.map((x, i) => (i < n ? x : null)),
        { [n - 1]: "hedef" },
        Object.fromEntries(PARA.map((b, i) => [i, `${b} TL`])),
      );
    ek(
      [3, 4],
      `Büyük problem: ${kalan} TL’yi en az parçayla ver. Küçük problem: **tek bir kupürden kaç tane sığar?** Bunu dört kupür için yineleriz.`,
      [g(0), kutu({ ad: "kalan", v: kalan }, { ad: "adet", v: 0 })],
    );
    PARA.forEach((b, i) => {
      const once = kalan;
      adet += l[i] ?? 0;
      kalan %= b;
      ek(
        [6, 7],
        `${once} / ${b} = **${l[i]}** tane ${b} TL. ${once} % ${b} = **${kalan}** TL kalır; sıradaki küçük problem bununla başlar.`,
        [
          g(i + 1),
          kutu(
            { ad: "kalan", v: kalan, rol: "hedef" },
            { ad: "adet", v: adet },
          ),
        ],
      );
    });
    ek(9, `Kalan 0 oldu, problem çözüldü: **${adet}** parça.`, [
      g(4),
      cikti(String(adet)),
    ]);
    return { cikti: String(adet) };
  },
});

const ilkprogram = konuYap({
  ad: "İlk programın satırları",
  not: NOT,
  girdiler: [
    metinG(
      "s",
      "Yazılacak ad",
      "Ada",
      10,
      "[A-Za-zÇĞİÖŞÜçğıöşü]+",
      "1-10 harf yaz.",
    ),
    onay("n", "Satır sonu (\\n) ekle", false),
  ],
  soru: "Ekranda hangi yazı görünür?",
  cevap: (p) => `Merhaba ${p.s}`,
  neden:
    "Yalnız tırnak içindeki karakterler yazılır. Tırnaklar, << ve noktalı virgül koda aittir; ekranda görünmez.",
  gorev: [
    [
      "Program “Merhaba Dunya” yazsın.",
      "Ad kutusuna Türkçe karakter kullanmadan yaz.",
      (p) => p.s === "Dunya",
    ],
    [
      "Yazıdan sonra imleç alt satıra geçsin.",
      "\\n, ekranda görünmeyen satır sonu karakteridir.",
      (p) => p.n === true,
    ],
  ],
  kod: (p) => [
    "#include <iostream>",
    "",
    "int main() {",
    `    std::cout << "Merhaba ${p.s}${p.n ? "\\n" : ""}";`,
    "}",
  ],
  anlat(p, ek) {
    const y = `Merhaba ${p.s}`;
    const a = (n: number) =>
      yollar("Satırların görevi", [
        ["#include: araç kutusunu getir", n > 0 ? "gecti" : "etkin"],
        ["main: başlangıç noktası", n > 1 ? "gecti" : n === 1 ? "etkin" : null],
        ["cout: ekrana yaz", n > 2 ? "gecti" : n === 2 ? "etkin" : null],
        ["}: program biter", n === 3 ? "etkin" : null],
      ]);
    ek(
      0,
      "**#include <iostream>**, giriş-çıkış araçlarını programa ekler. Bu satır olmazsa derleyici std::cout adını tanımaz.",
      [a(0)],
    );
    ek(
      2,
      "Program her zaman **main** fonksiyonundan başlar. { ile } arasındaki satırlar onun işidir.",
      [a(1)],
    );
    ek(
      3,
      "**std::cout**, << ile verilen yazıyı ekrana gönderir. Deyim noktalı virgülle biter.",
      [
        a(2),
        dizi("Ekrana giden karakterler", [...y, ...(p.n ? ["⏎"] : [])]),
        cikti(y),
      ],
    );
    ek(
      4,
      `main’in sonuna gelindi ve program **başarıyla** bitti.${p.n ? " İmleç alt satırın başında bekler." : ""} main’de return 0 yazılmazsa derleyici onu kendisi ekler.`,
      [a(3), cikti(y)],
    );
    return { cikti: y + (p.n ? "\n" : "") };
  },
});

const AYRAC: Record<string, string> = {
  yok: "",
  bosluk: " ",
  satir: "\n",
  sekme: "\t",
};
const ayracKod: Record<string, string> = {
  yok: "",
  bosluk: " << ' '",
  satir: " << '\\n'",
  sekme: " << '\\t'",
};
const coutYazi = (p: Degerler) => `${p.a}${AYRAC[String(p.x)]}${p.b}`;
const coutakis = konuYap({
  ad: "cout akışına giren karakterler",
  not: NOT,
  girdiler: [
    tam("a", "Birinci sayı", 12, -999, 999),
    sec(
      "x",
      "Araya konan",
      "yok",
      ["yok", "Hiçbir şey"],
      ["bosluk", "Boşluk ' '"],
      ["satir", "Yeni satır '\\n'"],
      ["sekme", "Sekme '\\t'"],
    ),
    tam("b", "İkinci sayı", 34, -999, 999),
  ],
  soru: "Ekrana toplam kaç karakter gönderilir? (boşluk, sekme ve satır sonu da sayılır)",
  cevap: (p) => coutYazi(p).length,
  neden:
    "cout sayıların arasına kendiliğinden boşluk koymaz. '\\n' ve '\\t' kodda iki işaretle yazılsa da tek karakterdir.",
  gorev: [
    [
      "Ekranda tek sayı gibi görünen 100 yazsın.",
      "Araya bir şey konmazsa sayılar bitişik yazılır.",
      (p) => coutYazi(p) === "100",
    ],
    [
      "İki sayı alt alta yazılsın.",
      "Satır sonu karakterini seç.",
      (p) => p.x === "satir",
    ],
  ],
  kod: (p) =>
    iostream(...ana(`std::cout << ${p.a}${ayracKod[String(p.x)]} << ${p.b};`)),
  anlat(p, ek) {
    const [a, b] = [String(p.a), String(p.b)];
    const x = AYRAC[String(p.x)] ?? "";
    const g = (s: string, yeni: number) =>
      dizi(
        "Akıştaki karakterler",
        [...s].map((c) =>
          c === " " ? "␣" : c === "\n" ? "\\n" : c === "\t" ? "\\t" : c,
        ),
        Object.fromEntries(
          [...s].map((_, i) => [i, i >= yeni ? "hedef" : undefined]),
        ),
      );
    ek(3, `<< işlemleri **soldan sağa** çalışır. Önce ${a} yazılır.`, [
      g(a, 0),
      cikti(a),
    ]);
    ek(
      3,
      x
        ? `Sonra tek bir **${p.x === "bosluk" ? "boşluk" : p.x === "satir" ? "satır sonu" : "sekme"}** karakteri gider. Ekranda çizilmez ama yer açar.`
        : "Araya bir şey koymadık. cout bunu **senin yerine yapmaz**.",
      [g(a + x, a.length), cikti(a + x)],
    );
    ek(
      3,
      x
        ? `Son olarak ${b} yazılır. Toplam **${coutYazi(p).length}** karakter.`
        : `${b} hemen ardına yazılır. İki ayrı sayı, ekranda **${a}${b}** gibi bitişik görünür.`,
      [g(a + x + b, (a + x).length), cikti(a + x + b)],
    );
    return { cikti: coutYazi(p) };
  },
});

const siraSonuc = (p: Degerler) =>
  p.s === "topla"
    ? (S(p, "x") + 3) * 2
    : p.s === "carp"
      ? S(p, "x") * 2 + 3
      : S(p, "x") * 2;
const calismasira = konuYap({
  ad: "Satırların çalışma sırası",
  not: NOT,
  girdiler: [
    tam("x", "x’in ilk değeri", 5, -99, 99),
    sec(
      "s",
      "Satırların sırası",
      "topla",
      ["topla", "Önce topla, sonra çarp"],
      ["carp", "Önce çarp, sonra topla"],
      ["yorum", "Toplama satırı yorumda"],
    ),
  ],
  soru: "Ekrana ne yazılır?",
  cevap: siraSonuc,
  neden:
    "Deyimler yukarıdan aşağı, birer birer çalışır. Her satır, x’in o andaki değerini kullanır. Yorum satırı çalışmaz.",
  gorev: [
    [
      "Toplama önce yapılırken sonuç 0 olsun.",
      "x + 3 sıfır olmalı.",
      (p) => p.s === "topla" && siraSonuc(p) === 0,
    ],
    [
      "x = 5 iken 13 yazdır.",
      "Aynı iki satırın yerini değiştir.",
      (p) => p.x === 5 && siraSonuc(p) === 13,
    ],
  ],
  kod: (p) =>
    iostream(
      ...ana(
        `int x = ${p.x};`,
        ...(p.s === "carp"
          ? ["x = x * 2;", "x = x + 3;"]
          : [p.s === "yorum" ? "// x = x + 3;" : "x = x + 3;", "x = x * 2;"]),
        "std::cout << x;",
      ),
    ),
  anlat(p, ek, kod) {
    let x = S(p, "x");
    ek(3, `Çalışma main’in ilk satırından başlar. x = **${x}**.`, [
      kutu({ ad: "x", v: x, rol: "hedef" }),
    ]);
    for (const i of [4, 5]) {
      const s = (kod[i] ?? "").trim();
      const once = x;
      if (s.startsWith("//")) {
        ek(
          i,
          "// ile başlayan satır **yorumdur**: insan için yazılır, derleyici onu atlar. x değişmez.",
          [kutu({ ad: "x", v: x })],
        );
        continue;
      }
      x = s.includes("+") ? x + 3 : x * 2;
      ek(
        i,
        `Önce sağ taraf, x’in **şimdiki** değeriyle hesaplanır: ${once} ${s.includes("+") ? "+ 3" : "× 2"} = ${x}. Sonuç yine x’e yazılır; eski ${once} kaybolur.`,
        [kutu({ ad: "x", v: x, rol: "hedef" })],
      );
    }
    ek(
      6,
      `En son satır x’in son değerini yazar: **${x}**. Aynı satırların sırası değişseydi sonuç da değişebilirdi.`,
      [kutu({ ad: "x", v: x, rol: "kaynak" }), cikti(String(x))],
    );
    return { cikti: String(x) };
  },
});

const TUR: Record<string, [string, (n: number) => number]> = {
  uchar: ["unsigned char", (n) => ((n % 256) + 256) % 256],
  schar: ["signed char", (n) => ((((n + 128) % 256) + 256) % 256) - 128],
  bool: ["bool", (n) => (n ? 1 : 0)],
};
const turSonuc = (p: Degerler) => TUR[String(p.t)]?.[1](S(p, "n")) ?? 0;
const turaralik = konuYap({
  ad: "Değer türe sığmazsa",
  not: `${NOT} char türlerinin 8 bit olduğu yaygın durum gösterilir.`,
  girdiler: [
    tam("n", "Saklanacak sayı", 300, -600, 600),
    sec(
      "t",
      "Hedef tür",
      "uchar",
      ["uchar", "unsigned char (0…255)"],
      ["schar", "signed char (−128…127)"],
      ["bool", "bool (false/true)"],
    ),
  ],
  soru: "Dönüştürülen değer sayı olarak kaçtır?",
  cevap: turSonuc,
  neden: (p) =>
    p.t === "bool"
      ? "bool’a dönüşümde 0 false, 0 dışındaki her sayı true olur; true sayı olarak 1’dir."
      : "Bu dönüşümde yalnız en sağdaki 8 bit kalır. Aralığın dışındaki sayı 256’nın katları kadar kayar.",
  gorev: [
    [
      "0’dan farklı bir sayı, unsigned char’da 0 olsun.",
      "Sayaç kaçta bir başa döner?",
      (p) => p.t === "uchar" && p.n !== 0 && turSonuc(p) === 0,
    ],
    [
      "Pozitif bir sayı signed char’da negatif görünsün.",
      "127’yi biraz aş.",
      (p) => p.t === "schar" && S(p, "n") > 0 && turSonuc(p) < 0,
    ],
  ],
  kod: (p) =>
    iostream(
      ...ana(
        `int n = ${p.n};`,
        `auto kucuk = static_cast<${TUR[String(p.t)]?.[0]}>(n);`,
        "std::cout << static_cast<int>(kucuk);",
      ),
    ),
  anlat(p, ek) {
    const n = S(p, "n");
    const r = turSonuc(p);
    const b16 = Array.from({ length: 16 }, (_, i) => (n >> (15 - i)) & 1);
    const bit = (kes: boolean) => ({
      t: "bit" as const,
      ad: "Son 16 bit (en sağdaki 8 bit hedefe sığar)",
      r: [
        { ad: "n", b: b16 },
        ...(kes
          ? [
              {
                ad: "kalan",
                b: b16.map((x, i) => (i < 8 ? null : x)),
                tur: "sonuc" as const,
              },
            ]
          : []),
      ],
    });
    ek(
      3,
      `n bir int’tir ve ${n} rahatça sığar. Hedef tür ise daha **küçüktür**.`,
      [kutu({ ad: "int n", v: n }), bit(false)],
    );
    if (p.t === "bool")
      ek(
        4,
        `bool yalnız iki değer tutar. ${n} ${n ? "sıfırdan farklı olduğu için **true**" : "olduğu için **false**"} olur; burada bit kesilmez.`,
        [
          kutu(
            { ad: "int n", v: n, rol: "kaynak" },
            { ad: "kucuk", v: n ? "true" : "false", rol: "hedef" },
          ),
        ],
      );
    else
      ek(
        4,
        n === r
          ? `${n} hedef türün aralığında. Bitler kesilse de değer **değişmez**.`
          : `Üstteki bitler atılır. ${n}, aralığa girene kadar 256 ${n > r ? "çıkarılmış" : "eklenmiş"} gibi olur: **${r}**.`,
        [bit(true), kutu({ ad: "kucuk", v: r, rol: "hedef" })],
      );
    ek(
      5,
      p.t === "bool"
        ? `true yazdırılırken sayıya çevrilirse 1, false 0 olur: **${r}**.`
        : `Ekrana ${r} yazılır. **Dikkat:** int gibi işaretli bir türde hesap sırasında taşma ise tanımsız davranıştır; oradan böyle bir sonuç bekleme.`,
      [kutu({ ad: "kucuk", v: r }), cikti(String(r))],
    );
    return { cikti: String(r) };
  },
});

const sabitSonuc = (p: Degerler) => {
  const o = S(p, "o");
  const o2 = p.k ? o : 20;
  return [100 + o, 200 + 2 * o2];
};
const sabit = konuYap({
  ad: "Aynı kural kaç yerde yazıyor?",
  not: `${NOT} Vergi oranı bu örnek için uydurulmuştur.`,
  girdiler: [
    tam("o", "Yeni oran (%)", 25, 0, 50),
    onay("k", "Oranı adlı sabitte tut", false),
  ],
  soru: "İkinci fiyat (200 TL’lik ürün) kaç yazılır?",
  cevap: (p) => sabitSonuc(p)[1] ?? 0,
  neden: (p) =>
    p.k
      ? "Oran tek yerde yazıyor. Orayı değiştirmek iki hesabı da günceller."
      : "Oran iki yere sayı olarak yazılmıştı ve yalnız birincisi değiştirildi. İkinci satır hâlâ 20 kullanıyor.",
  gorev: [
    [
      "Oran 30 olsun ve iki fiyat da doğru hesaplansın.",
      "Sayıyı tek yerde tut.",
      (p) => p.o === 30 && p.k === true,
    ],
    [
      "Sabit kullanmadan iki fiyat da doğru çıksın.",
      "Unutulan satırdaki oranla aynı oranı seç.",
      (p) => p.o === 20 && p.k === false,
    ],
  ],
  kod: (p) =>
    iostream(
      ...ana(
        p.k
          ? `constexpr int kOran = ${p.o};`
          : "// oran iki satırda da sayı olarak yazılı",
        `std::cout << 100 + 100 * ${p.k ? "kOran" : p.o} / 100 << ' ';`,
        `std::cout << 200 + 200 * ${p.k ? "kOran" : "20"} / 100;`,
      ),
    ),
  anlat(p, ek) {
    const [x, y] = sabitSonuc(p) as [number, number];
    const o = S(p, "o");
    const k = (n: number) =>
      p.k
        ? kutu({
            ad: "kOran",
            v: o,
            alt: "değiştirilemez",
            rol: n ? "kaynak" : "hedef",
          })
        : kutu(
            { ad: "4. satırdaki sayı", v: o, rol: n === 1 ? "kaynak" : null },
            {
              ad: "5. satırdaki sayı",
              v: 20,
              rol: n === 2 ? "kaynak" : null,
              alt: o === 20 ? undefined : "unutuldu",
            },
          );
    ek(
      3,
      p.k
        ? `**constexpr**, derleme sırasında bilinen ve sonradan değişmeyen bir değer tanımlar. kOran = 5 yazmaya kalkarsan program derlenmez.`
        : `Oran 20’den ${o}’e değişti. Programcı birinci satırı düzeltti. Kodda başka 20 var mı? Hangisinin oran olduğunu anlamak zor.`,
      [k(0)],
    );
    ek(4, `100 TL’lik ürün: 100 + ${o} = **${x}**.`, [k(1), cikti(`${x} `)]);
    ek(
      5,
      p.k || o === 20
        ? `200 TL’lik ürün aynı oranı kullanır: **${y}**.`
        : `İkinci satır eski oranla hesaplar: **${y}**. Doğrusu ${200 + 2 * o} olmalıydı. Program derlendi, çalıştı, ama **yanlış**.`,
      [k(2), cikti(`${x} ${y}`)],
    );
    return { cikti: `${x} ${y}` };
  },
});

const getlineK = konuYap({
  ad: ">> sonrasında getline",
  not: NOT,
  girdiler: [
    metinG(
      "s",
      "İkinci satıra yazılan ad",
      "Ali Can",
      10,
      "[A-Za-z][A-Za-z ]*",
      "harfle başlayan en çok 10 harf ya da boşluk yaz.",
    ),
    onay("w", "std::ws ile boşlukları atla", false),
  ],
  klavye: (p) => `20\n${p.s}\n`,
  soru: "Köşeli ayraçların içinde ne yazar? (boşsa: boş)",
  cevap: (p) => (p.w ? String(p.s).trimEnd() || "boş" : "boş"),
  neden: (p) =>
    p.w
      ? "std::ws, 20’den sonra kalan satır sonunu atlar. getline adın bulunduğu satırı okur."
      : ">> sayıyı alır ama ardındaki satır sonunu bırakır. getline ilk gördüğü satır sonunda durduğu için boş metin okur.",
  gorev: [
    [
      "Ad doğru okunsun.",
      "getline’dan önce kalan satır sonu atlanmalı.",
      (p) => p.w === true,
    ],
    [
      "“Su” adını yazıp hatayı gör: ayraçların içi boş kalsın.",
      "Atlama seçeneğini kapat.",
      (p) => p.s === "Su" && p.w === false,
    ],
  ],
  kod: (p) => [
    "#include <iostream>",
    "#include <string>",
    "",
    ...ana(
      "int yas = 0;",
      "std::string ad;",
      "std::cin >> yas;",
      `std::getline(std::cin${p.w ? " >> std::ws" : ""}, ad);`,
      "std::cout << '[' << ad << ']';",
    ),
  ],
  anlat(p, ek) {
    const s = String(p.s);
    const ham = [
      "2",
      "0",
      "⏎",
      ...[...s].map((c) => (c === " " ? "␣" : c)),
      "⏎",
    ];
    const g = (n: number, r: number[]) =>
      dizi(
        "Klavyeden gelen, okunmayı bekleyen karakterler",
        ham,
        Object.fromEntries(r.map((i) => [i, "kaynak"])),
        {},
        (i) => i < n,
      );
    ek(
      [4, 5],
      "Kullanıcı 20 yazıp Enter’a, sonra adı yazıp Enter’a bastı. **Enter da bir karakterdir** (⏎).",
      [g(0, [])],
    );
    ek(
      6,
      ">> 20’yi okur ve sayı olmayan ilk karakterde durur. Satır sonu **sırada kalır**.",
      [g(2, [0, 1]), kutu({ ad: "yas", v: 20, rol: "hedef" })],
    );
    const okunan = p.w ? s : "";
    if (p.w)
      ek(7, "**std::ws**, sıradaki boşlukları ve satır sonlarını atlar.", [
        g(3, [2]),
      ]);
    ek(
      7,
      p.w
        ? "getline satır sonuna kadar her şeyi okur; aradaki boşluk da ada dahildir."
        : "getline satır sonuna kadar okur. İlk karakter zaten satır sonu! Okuma **hemen biter** ve ad boş kalır.",
      [
        g(p.w ? ham.length : 3, p.w ? [...s].map((_, i) => i + 3) : [2]),
        kutu({ ad: "ad", v: `"${okunan}"`, rol: "hedef" }),
      ],
    );
    ek(
      8,
      p.w
        ? "Ad doğru yazıldı."
        : "Ayraçların içi boş. Ad hâlâ sırada bekliyor.",
      [g(p.w ? ham.length : 3, []), cikti(`[${okunan}]`)],
    );
    return { cikti: `[${okunan}]` };
  },
});

const CAGRI: Record<
  string,
  { y: string; s: string; neden: string; tur: string }
> = {
  int: { y: "yaz(5)", s: "int", tur: "int", neden: "Tür tam uyuyor." },
  dbl: {
    y: "yaz(5.0)",
    s: "double",
    tur: "double",
    neden: "5.0 bir double’dır; tam uyuyor.",
  },
  chr: {
    y: "yaz('A')",
    s: "int",
    tur: "char",
    neden:
      "char alan sürüm yok. char, int’e **yükseltilir**; bu, double’a çevirmekten daha iyi bir eştir.",
  },
  flt: {
    y: "yaz(1.5f)",
    s: "double",
    tur: "float",
    neden: "float, double’a **yükseltilir**; int’e çevirmekten iyidir.",
  },
  str: {
    y: 'yaz("A")',
    s: "metin",
    tur: "metin sabiti",
    neden: "Metin sabiti sayıya dönüşmez ama std::string’e dönüşebilir.",
  },
  bol: {
    y: "yaz(true)",
    s: "int",
    tur: "bool",
    neden: "bool, int’e yükseltilir.",
  },
};
const asiri = konuYap({
  ad: "Hangi fonksiyon seçilir?",
  not: NOT,
  girdiler: [
    sec(
      "c",
      "Çağrı",
      "chr",
      ...Object.entries(CAGRI).map(([k, v]) => [k, v.y] as [string, string]),
    ),
  ],
  soru: "Hangi sürüm çalışır? (int, double ya da metin)",
  cevap: (p) => CAGRI[String(p.c)]?.s ?? "",
  neden: (p) => (CAGRI[String(p.c)]?.neden ?? "").replaceAll("**", ""),
  gorev: [
    [
      "double sürümünü, double olmayan bir değerle çalıştır.",
      "Sonunda f olan sayı float’tır.",
      (p) => p.c === "flt",
    ],
    [
      "Metin sürümünü çalıştır.",
      "Çift tırnak metin, tek tırnak karakterdir.",
      (p) => p.c === "str",
    ],
  ],
  kod: (p) => [
    "#include <iostream>",
    "#include <string>",
    "",
    'void yaz(int) { std::cout << "int"; }',
    'void yaz(double) { std::cout << "double"; }',
    'void yaz(const std::string&) { std::cout << "metin"; }',
    "",
    ...ana(`${CAGRI[String(p.c)]?.y};`),
  ],
  anlat(p, ek) {
    const c = CAGRI[String(p.c)] as (typeof CAGRI)[string];
    const ad = ["int", "double", "metin"];
    const uygun = ad.map((a) =>
      c.tur === "metin sabiti" ? a === "metin" : a !== "metin",
    );
    const g = (n: number) =>
      yollar(
        "yaz adlı üç aday",
        ad.map((a, i) =>
          n === 0
            ? [`yaz(${a})`]
            : !uygun[i]
              ? [`yaz(${a})`, "elendi", "dönüşemez"]
              : n === 1
                ? [`yaz(${a})`, "etkin", "çağrılabilir"]
                : a === c.s
                  ? [`yaz(${a})`, "gecti", "seçildi"]
                  : [`yaz(${a})`, "elendi", "daha zayıf eş"],
        ),
      );
    ek(
      8,
      `Üç fonksiyonun adı aynı, parametresi farklı. Verilen değerin türü: **${c.tur}**.`,
      [g(0)],
    );
    ek(
      8,
      "Derleyici önce bu değeri **kabul edebilen** adayları bulur. Seçim çalışma anında değil, derlerken yapılır.",
      [g(1)],
    );
    ek(8, `Sonra en iyi eşi seçer. ${c.neden}`, [g(2)]);
    ek(
      3 + ad.indexOf(c.s),
      "Seçilen fonksiyon çalışır. İki aday eşit derecede iyi olsaydı program **derlenmezdi**.",
      [g(2), cikti(c.s)],
    );
    return { cikti: c.s };
  },
});

export const CONST_TUR: Record<string, [string, boolean, boolean]> = {
  duz: ["int* p", true, true],
  veri: ["const int* p", false, true],
  adres: ["int* const p", true, false],
  iki: ["const int* const p", false, false],
};
const constIzin = (p: Degerler) =>
  CONST_TUR[String(p.t)]?.[p.i === "deger" ? 1 : 2] ?? false;
const constp = konuYap({
  ad: "const neyi kilitler?",
  not: NOT,
  girdiler: [
    sec(
      "t",
      "Pointer tanımı",
      "veri",
      ...Object.entries(CONST_TUR).map(
        ([k, v]) => [k, v[0]] as [string, string],
      ),
    ),
    sec(
      "i",
      "Denenen işlem",
      "deger",
      ["deger", "*p = 9  (değeri değiştir)"],
      ["adres", "p = &b  (başka yeri göster)"],
    ),
  ],
  soru: "Denenen satır derlenir mi? (evet/hayır)",
  cevap: (p) => (constIzin(p) ? "evet" : "hayır"),
  neden:
    "Yıldızın solundaki const, gösterilen değeri korur. Yıldızın sağındaki const, pointer’ın kendisini korur.",
  gorev: [
    [
      "Değer değişebilsin ama p başka yeri gösteremesin; ikinci işlemi dene.",
      "const, yıldızın sağında olmalı.",
      (p) => p.t === "adres" && p.i === "adres",
    ],
    [
      "Hem değerin hem adresin korunduğu tanımı seç.",
      "İki tarafta da const olmalı.",
      (p) => p.t === "iki",
    ],
  ],
  kod: (p) => {
    const s = p.i === "deger" ? "*p = 9;" : "p = &b;";
    return iostream(
      ...ana(
        "int a = 5;",
        "int b = 7;",
        `${CONST_TUR[String(p.t)]?.[0]} = &a;`,
        constIzin(p) ? s : `// ${s}   derlenmez`,
        "std::cout << *p << ' ' << b;",
      ),
    );
  },
  anlat(p, ek) {
    const [, deg, adr] = CONST_TUR[String(p.t)] as [string, boolean, boolean];
    const izin = constIzin(p);
    let [a, hedef] = [5, "a"];
    const g = () => [
      kutu(
        {
          ad: "a",
          v: a,
          alt: hedef === "a" ? "← p" : undefined,
          rol: hedef === "a" ? "kaynak" : null,
        },
        {
          ad: "b",
          v: 7,
          alt: hedef === "b" ? "← p" : undefined,
          rol: hedef === "b" ? "kaynak" : null,
        },
      ),
      yollar("p üzerinden izinler", [
        [
          "*p ile değeri değiştirmek",
          deg ? "gecti" : "elendi",
          deg ? "serbest" : "kilitli",
        ],
        [
          "p’ye başka adres yazmak",
          adr ? "gecti" : "elendi",
          adr ? "serbest" : "kilitli",
        ],
      ]),
    ];
    ek([3, 4], "a ve b sıradan değişkenlerdir; kendileri const değildir.", [
      kutu({ ad: "a", v: 5 }, { ad: "b", v: 7 }),
    ]);
    ek(
      5,
      "Tanımı **sağdan sola** oku. const hangi tarafın yanındaysa orayı kilitler. a’nın kendisi hâlâ değiştirilebilir; kilit yalnız **p üzerinden** yapılan işleme uygulanır.",
      g(),
    );
    if (izin && p.i === "deger") a = 9;
    if (izin && p.i === "adres") hedef = "b";
    ek(
      6,
      izin
        ? p.i === "deger"
          ? "Bu yön kilitli değil: a’nın değeri **9** oldu."
          : "Bu yön kilitli değil: p artık **b**’yi gösterir."
        : "Bu yön kilitli. Derleyici satırı **reddeder**; hata program çalışmadan yakalanır. Burada satır yoruma alındı.",
      g(),
    );
    const c = `${hedef === "a" ? a : 7} 7`;
    ek(7, "Okumak her durumda serbesttir.", [...g(), cikti(c)]);
    return { cikti: c };
  },
});

const statikYazi = (p: Degerler) =>
  Array.from({ length: S(p, "n") }, (_, i) => (p.s ? i + 1 : 1)).join(" ");
const statikyerel = konuYap({
  ad: "static yerel değişken",
  not: NOT,
  girdiler: [
    onay("s", "sayac static olsun", true),
    tam("n", "Çağrı sayısı", 3, 1, 5),
  ],
  soru: "Son çağrı hangi sayıyı yazar?",
  cevap: (p) => (p.s ? S(p, "n") : 1),
  neden: (p) =>
    p.s
      ? "static değişken bir kez başlatılır ve program bitene kadar yaşar; çağrılar arasında değerini korur."
      : "Sıradan yerel değişken her çağrıda yeniden oluşur ve 0’dan başlar.",
  gorev: [
    [
      "Beş çağrının hepsi 1 yazsın.",
      "Değişken her çağrıda yeniden oluşmalı.",
      (p) => p.n === 5 && p.s === false,
    ],
    [
      "Son çağrı 4 yazsın.",
      "Değer çağrılar arasında korunmalı.",
      (p) => p.n === 4 && p.s === true,
    ],
  ],
  kod: (p) =>
    iostream(
      "void say() {",
      `    ${p.s ? "static " : ""}int sayac = 0;`,
      "    sayac++;",
      "    std::cout << sayac << ' ';",
      "}",
      "",
      ...ana(`for (int i = 0; i < ${p.n}; i++) say();`),
    ),
  anlat(p, ek) {
    const n = S(p, "n");
    let c = "";
    const g = (v: number | null, r?: "hedef") =>
      p.s
        ? [
            kutu({
              ad: "Statik bölge: sayac",
              v: v ?? 0,
              rol: r,
              alt: "program boyunca durur",
            }),
            yigin(
              "Çağrı yığını",
              v === null ? [] : [["say()", "çalışıyor", "etkin"]],
            ),
          ]
        : [
            yigin(
              "Çağrı yığını",
              v === null ? [] : [["say()", `sayac = ${v}`, "etkin"]],
            ),
          ];
    ek(
      9,
      p.s
        ? "**static** sayac, yığında değil statik bölgededir ve yalnız bir kez 0 yapılır."
        : "sayac, say() her çağrıldığında **yığında** oluşur.",
      g(null),
    );
    for (let i = 1; i <= n; i++) {
      const v = p.s ? i : 1;
      c += `${v} `;
      ek(
        p.s && i > 1 ? [5, 6] : [4, 5, 6],
        p.s
          ? i > 1
            ? `${i}. çağrı: başlatma satırı **atlanır**. Önceki ${v - 1} duruyordu, ${v} oldu.`
            : "1. çağrı: sayac 0’dan 1’e çıkar."
          : `${i}. çağrı: yeni bir sayac 0’dan başlar ve 1 olur. Fonksiyon bitince **yok olur**.`,
        [...g(v, "hedef"), cikti(c)],
      );
    }
    ek(
      9,
      p.s
        ? "Çağrılar bitti; sayac hâlâ yaşıyor ama adı yalnız say() içinde kullanılabilir."
        : "Çağrılar bitti; hiçbir sayac kalmadı.",
      [...g(p.s ? n : null), cikti(c)],
    );
    return { cikti: `${statikYazi(p)} ` };
  },
});

const sizinti = konuYap({
  ad: "Bellek sızıntısını say",
  not: `${NOT} Sızıntı gösterilir; silinmiş belleğe erişen kod çalıştırılmaz.`,
  girdiler: [
    tam("n", "Tur sayısı", 3, 1, 5),
    onay("d", "Her turda delete yap", false),
  ],
  soru: "Program biterken silinmemiş kaç nesne kalır?",
  cevap: (p) => (p.d ? 0 : S(p, "n")),
  neden: (p) =>
    p.d
      ? "Her new’in bir delete’i var; geriye nesne kalmaz."
      : "p her turda yok olur ama gösterdiği nesne öbekte kalır. Adresi bilen kimse kalmadığı için artık silinemez.",
  gorev: [
    [
      "Beş turda hiç sızıntı olmasın.",
      "Her new’e bir delete düşmeli.",
      (p) => p.n === 5 && p.d === true,
    ],
    [
      "Tam iki nesne sızsın.",
      "Silmeden iki tur çalıştır.",
      (p) => p.n === 2 && p.d === false,
    ],
  ],
  kod: (p) =>
    iostream(
      "int canli = 0;",
      "struct Kayit {",
      "    Kayit() { canli++; }",
      "    ~Kayit() { canli--; }",
      "};",
      "",
      ...ana(
        `for (int i = 0; i < ${p.n}; i++) {`,
        "    Kayit* p = new Kayit;",
        p.d ? "    delete p;" : "    (void)p;  // delete unutuldu",
        "}",
        "std::cout << canli;",
      ),
    ),
  anlat(p, ek) {
    const n = S(p, "n");
    const kayip: string[] = [];
    const g = (yeni: string | null) => [
      dizi(
        "Öbek (heap)",
        [...kayip.map(() => "Kayit"), ...(yeni ? ["Kayit"] : [])],
        yeni ? { [kayip.length]: "hedef" } : {},
        {
          ...Object.fromEntries(kayip.map((_, i) => [i, "adresi kayıp"])),
          ...(yeni ? { [kayip.length]: "↑ p" } : {}),
        },
      ),
      kutu({ ad: "canli", v: kayip.length + (yeni ? 1 : 0) }),
    ];
    ek(3, "canli, henüz silinmemiş nesneleri sayar. Başta 0.", g(null));
    for (let i = 0; i < n; i++) {
      ek(
        11,
        `${i + 1}. tur: **new** öbekte bir Kayit oluşturur, p onun adresini tutar.`,
        g("p"),
      );
      if (!p.d) kayip.push("x");
      ek(
        12,
        p.d
          ? "**delete p** nesneyi siler. Bundan sonra p’nin gösterdiği yere erişmek tanımsız davranış olurdu."
          : "Tur biter, **p yok olur ama nesne kalır**. Adresi başka yerde yazmadığı için ona bir daha ulaşılamaz: sızıntı.",
        g(null),
      );
    }
    const c = String(kayip.length);
    ek(
      14,
      `Kalan nesne: **${c}**. new/delete yerine std::unique_ptr kullanılsa silme unutulamazdı.`,
      [...g(null), cikti(c)],
    );
    return { cikti: c };
  },
});

const ISIK = ["Kirmizi", "Yesil", "Sari"];
const isik = (p: Degerler) =>
  ISIK[(ISIK.indexOf(String(p.b)) + S(p, "n")) % 3] ?? "";
const durummak = konuYap({
  ad: "enum class ile durum makinesi",
  not: NOT,
  girdiler: [
    sec(
      "b",
      "Başlangıç",
      "Kirmizi",
      ["Kirmizi", "Kırmızı"],
      ["Yesil", "Yeşil"],
      ["Sari", "Sarı"],
    ),
    tam("n", "Geçiş sayısı", 2, 1, 6),
  ],
  soru: "Son durum hangisi? (Kirmizi, Yesil ya da Sari)",
  cevap: isik,
  neden:
    "Her geçiş switch’teki tek bir satıra gider. Üç geçişte bir başlangıca dönülür.",
  gorev: [
    [
      "Kırmızıdan başlayıp yine kırmızıda bitir.",
      "Üçün katı kadar geçiş yap.",
      (p) => p.b === "Kirmizi" && S(p, "n") % 3 === 0,
    ],
    [
      "Sarıda başlayıp dört geçiş yap.",
      "Başlangıcı ve sayıyı ayarla.",
      (p) => p.b === "Sari" && p.n === 4,
    ],
  ],
  kod: (p) =>
    iostream(
      "enum class Isik { Kirmizi, Yesil, Sari };",
      "",
      "Isik sonraki(Isik i) {",
      "    switch (i) {",
      "        case Isik::Kirmizi: return Isik::Yesil;",
      "        case Isik::Yesil:   return Isik::Sari;",
      "        case Isik::Sari:    return Isik::Kirmizi;",
      "    }",
      "    return Isik::Kirmizi;",
      "}",
      "",
      ...ana(
        `Isik i = Isik::${p.b};`,
        `for (int k = 0; k < ${p.n}; k++) i = sonraki(i);`,
        "std::cout << static_cast<int>(i);",
      ),
    ),
  anlat(p, ek) {
    let i = ISIK.indexOf(String(p.b));
    const g = (o: number, y: number) =>
      yollar(
        "Trafik ışığı",
        ISIK.map((a, k) => [
          `${a} (${k})`,
          k === y ? "etkin" : k === o ? "gecti" : null,
          k === y ? "şimdi" : k === o ? "az önce" : undefined,
        ]),
      );
    ek(
      [2, 14],
      `Işık yalnız üç durumdan birinde olabilir. Başlangıç **${ISIK[i]}**. Arka planda ${i} sayısı durur, ama kodda ad kullanırız.`,
      [g(-1, i)],
    );
    for (let k = 0; k < S(p, "n"); k++) {
      const o = i;
      i = (i + 1) % 3;
      ek(
        [15, 6 + o],
        `${k + 1}. geçiş: ${ISIK[o]} satırı seçilir ve **${ISIK[i]}** döner.`,
        [g(o, i)],
      );
    }
    ek(
      16,
      "enum class kendiliğinden sayıya dönüşmez; numarasını görmek için **static_cast** gerekir. Bu, i = 7 gibi anlamsız atamaları da engeller.",
      [g(-1, i), cikti(String(i))],
    );
    return { cikti: String(i) };
  },
});

const VAR: Record<string, [string, number, string, string]> = {
  int: ["42", 0, "42", "int"],
  dbl: ["2.5", 1, "2.5", "double"],
  str: ['std::string("kedi")', 2, "kedi", "std::string"],
};
const varyant = konuYap({
  ad: "std::variant: aynı anda tek tür",
  not: NOT,
  girdiler: [
    sec(
      "a",
      "İlk değer",
      "int",
      ["int", "42"],
      ["dbl", "2.5"],
      ["str", "kedi"],
    ),
    sec(
      "b",
      "Sonra atanan",
      "str",
      ["int", "42"],
      ["dbl", "2.5"],
      ["str", "kedi"],
    ),
  ],
  soru: "Atamadan sonra v.index() kaçtır?",
  cevap: (p) => VAR[String(p.b)]?.[1] ?? 0,
  neden: "index, şu an saklanan türün listedeki sırasıdır ve 0’dan başlar.",
  gorev: [
    [
      "İki atamada da aynı tür saklansın.",
      "İki seçimi eşitle.",
      (p) => p.a === p.b,
    ],
    [
      "index 1 olsun.",
      "Sıra 0’dan başlar: listedeki ikinci tür.",
      (p) => p.b === "dbl",
    ],
  ],
  kod: (p) => [
    "#include <iostream>",
    "#include <string>",
    "#include <variant>",
    "",
    ...ana(
      `std::variant<int, double, std::string> v = ${VAR[String(p.a)]?.[0]};`,
      `v = ${VAR[String(p.b)]?.[0]};`,
      "std::cout << v.index() << ' ';",
      "std::visit([](const auto& x) { std::cout << x; }, v);",
    ),
  ],
  anlat(p, ek) {
    const g = (k: string) =>
      kutu(
        ...Object.entries(VAR).map(([a, v]) => ({
          ad: `${v[1]}: ${v[3]}`,
          v: a === k ? v[2] : null,
          rol: a === k ? ("hedef" as const) : null,
          alt: a === k ? "etkin" : "boş",
        })),
      );
    const [a, b] = [String(p.a), String(p.b)];
    const son = VAR[b] as [string, number, string, string];
    ek(
      5,
      `variant, listedeki türlerden **yalnız birini** saklar. Şimdi ${VAR[a]?.[3]} etkin.`,
      [g(a)],
    );
    ek(
      6,
      a === b
        ? "Aynı türden yeni değer yazılır; etkin tür değişmez."
        : `Yeni değer gelince eski ${VAR[a]?.[3]} yok edilir ve **${son[3]}** etkin olur.`,
      [g(b)],
    );
    ek(
      7,
      `index() etkin türün sırasını verir: **${son[1]}**. Düz union bunu bilmez; yanlış üyeyi okumanı da engellemez.`,
      [g(b), cikti(`${son[1]} `)],
    );
    ek(
      8,
      "**std::visit**, etkin türe uygun kodu çalıştırır. Yanlış türle std::get çağırsaydın istisna oluşurdu.",
      [g(b), cikti(`${son[1]} ${son[2]}`)],
    );
    return { cikti: `${son[1]} ${son[2]}` };
  },
});

const kapsul = konuYap({
  ad: "private veri ve kural",
  not: `${NOT} Gerçek bir banka kuralı değildir.`,
  girdiler: [
    tam("y", "Yatırılan", 100, -50, 500),
    tam("c", "Çekilen", 150, -50, 500),
  ],
  soru: "Sonunda bakiye kaç olur?",
  cevap(p) {
    const y = Math.max(0, S(p, "y"));
    const c = S(p, "c");
    return c > 0 && c <= y ? y - c : y;
  },
  neden:
    "Kuralı bozan istek reddedilir ve bakiye değişmez. bakiye private olduğu için kuralı atlayan bir yol yoktur.",
  gorev: [
    [
      "Bakiyeyi tam sıfırla.",
      "Yatırdığın kadar çek (0’dan büyük).",
      (p) => S(p, "y") > 0 && p.y === p.c,
    ],
    [
      "Yatırma işlemi reddedilsin.",
      "Kural: tutar 0’dan büyük olmalı.",
      (p) => S(p, "y") <= 0,
    ],
  ],
  kod: (p) =>
    iostream(
      "class Hesap {",
      "public:",
      "    bool yatir(int t) { if (t <= 0) return false; bakiye += t; return true; }",
      "    bool cek(int t) { if (t <= 0 || t > bakiye) return false; bakiye -= t; return true; }",
      "    int oku() const { return bakiye; }",
      "private:",
      "    int bakiye = 0;",
      "};",
      "",
      ...ana(
        "Hesap h;",
        `h.yatir(${p.y});`,
        `h.cek(${p.c});`,
        "std::cout << h.oku();",
      ),
    ),
  anlat(p, ek) {
    const [y, c] = [S(p, "y"), S(p, "c")];
    let b = 0;
    const g = (r?: "hedef") =>
      kutu({
        ad: "bakiye (private)",
        v: b,
        rol: r,
        alt: "dışarıdan yazılamaz",
      });
    ek(
      [8, 12],
      "bakiye **private**: main içinde h.bakiye = −1000 yazmak derlenmez. Tek yol, sınıfın sunduğu fonksiyonlardır.",
      [g()],
    );
    const y1 = y > 0;
    if (y1) b += y;
    ek(
      [13, 4],
      y1
        ? `yatir(${y}): tutar 0’dan büyük, kural sağlandı. bakiye **${b}**.`
        : `yatir(${y}): tutar 0’dan büyük değil. **Reddedildi**, bakiye aynı.`,
      [
        g(y1 ? "hedef" : undefined),
        yollar("Kural", [["tutar > 0", y1 ? "gecti" : "elendi"]]),
      ],
    );
    const once = b;
    const c1 = c > 0 && c <= b;
    if (c1) b -= c;
    ek(
      [14, 5],
      c1
        ? `cek(${c}): bakiye (${once}) yeterli. Yeni bakiye **${b}**.`
        : `cek(${c}): ${c <= 0 ? "tutar 0’dan büyük değil" : `bakiye (${once}) yetmiyor`}. **Reddedildi**.`,
      [
        g(c1 ? "hedef" : undefined),
        yollar("Kurallar", [
          ["tutar > 0", c > 0 ? "gecti" : "elendi"],
          ["tutar ≤ bakiye", c <= once ? "gecti" : "elendi"],
        ]),
      ],
    );
    ek(
      [15, 6],
      "oku() yalnız okur; sonundaki **const** nesneyi değiştirmeyeceğine söz verir. Hangi istek gelirse gelsin bakiye eksiye düşmedi.",
      [g(), cikti(String(b))],
    );
    return { cikti: String(b) };
  },
});

const statikuye = konuYap({
  ad: "Sınıfın ortak sayacı",
  not: NOT,
  girdiler: [
    tam("n", "Kalıcı nesne sayısı", 2, 0, 4),
    onay("b", "Bir nesne de { } bloğunda oluşsun", true),
  ],
  soru: "Ekrana yazılan toplam kaç? (o ana kadar oluşturulan nesne)",
  cevap: (p) => S(p, "n") + (p.b ? 1 : 0),
  neden:
    "Sayaç nesnelerin değil sınıfındır. Her kurucu aynı sayacı artırır; blokta biten nesne de oluşturulmuştu.",
  gorev: [
    [
      "Hiç nesne yokken sayaç okunsun.",
      "static üye için nesne gerekmez.",
      (p) => p.n === 0 && p.b === false,
    ],
    [
      "Toplam 5 olsun.",
      "Dört kalıcı nesne ve bir blok nesnesi.",
      (p) => p.n === 4 && p.b === true,
    ],
  ],
  kod: (p) => [
    "#include <iostream>",
    "#include <vector>",
    "",
    "struct Bilet {",
    "    Bilet() : no(++toplam) {}",
    "    int no;",
    "    inline static int toplam = 0;",
    "};",
    "",
    ...ana(
      `std::vector<Bilet> l(${p.n});`,
      ...(p.b ? ["{ Bilet gecici; std::cout << gecici.no << ' '; }"] : []),
      "std::cout << Bilet::toplam;",
    ),
  ],
  anlat(p, ek, kod) {
    const n = S(p, "n");
    const nes = (k: number) =>
      dizi(
        "Yaşayan nesnelerin no değeri",
        Array.from({ length: k }, (_, i) => i + 1),
      );
    const t = (v: number, r?: "hedef") =>
      kutu({ ad: "Bilet::toplam", v, rol: r, alt: "tek kopya" });
    ek(
      6,
      "**static** üye her nesnede ayrı ayrı bulunmaz. Bütün Bilet nesneleri tek bir toplam’ı paylaşır.",
      [t(0)],
    );
    ek(
      10,
      n
        ? `${n} nesne oluşur. Her kurucu ortak toplam’ı bir artırır ve yeni değeri **kendi** no üyesine yazar.`
        : "Nesne oluşmadı, toplam 0 kaldı.",
      [t(n, "hedef"), nes(n)],
    );
    if (p.b)
      ek(
        11,
        `Blokta bir nesne daha oluştu (no ${n + 1}). } ile **silinir**, ama toplam geri azalmaz; onu azaltan bir yıkıcı yazmadık.`,
        [t(n + 1, "hedef"), nes(n), cikti(`${n + 1} `)],
      );
    const c = `${p.b ? `${n + 1} ` : ""}${n + (p.b ? 1 : 0)}`;
    ek(
      bul(kod, "Bilet::toplam;"),
      "Okurken nesne adı değil **sınıf adı** kullanılır.",
      [t(n + (p.b ? 1 : 0)), nes(n), cikti(c)],
    );
    return { cikti: c };
  },
});

const soyut = konuYap({
  ad: "Arayüze göre program",
  not: NOT,
  girdiler: [
    sec(
      "a",
      "Birinci şekil",
      "Kare",
      ["Kare", "Kare"],
      ["Cift", "Dikdörtgen (2 katı boy)"],
    ),
    sec(
      "b",
      "İkinci şekil",
      "Cift",
      ["Kare", "Kare"],
      ["Cift", "Dikdörtgen (2 katı boy)"],
    ),
    tam("k", "Kenar", 3, 1, 20),
  ],
  soru: "Toplam alan kaç yazılır?",
  cevap: (p) =>
    S(p, "k") ** 2 * ((p.a === "Kare" ? 1 : 2) + (p.b === "Kare" ? 1 : 2)),
  neden:
    "Döngü yalnız “alan() var” bilgisini kullanır. Hangi alan() çalışacağını her nesnenin gerçek türü belirler.",
  gorev: [
    [
      "Toplam alan 2 olsun.",
      "Kenarı 1 olan iki kare.",
      (p) => p.k === 1 && p.a === "Kare" && p.b === "Kare",
    ],
    [
      "Toplam alan 100 olsun.",
      "4 × kenar² = 100.",
      (p) => p.k === 5 && p.a === "Cift" && p.b === "Cift",
    ],
  ],
  kod: (p) =>
    iostream(
      "struct Sekil {",
      "    virtual int alan() const = 0;",
      "    virtual ~Sekil() = default;",
      "};",
      "struct Kare : Sekil {",
      "    int k; explicit Kare(int x) : k(x) {}",
      "    int alan() const override { return k * k; }",
      "};",
      "struct Cift : Sekil {",
      "    int k; explicit Cift(int x) : k(x) {}",
      "    int alan() const override { return k * 2 * k; }",
      "};",
      "",
      ...ana(
        `${p.a} s1(${p.k});`,
        `${p.b} s2(${p.k});`,
        "int toplam = 0;",
        "for (const Sekil* s : {static_cast<Sekil*>(&s1), static_cast<Sekil*>(&s2)})",
        "    toplam += s->alan();",
        "std::cout << toplam;",
      ),
    ),
  anlat(p, ek) {
    const k = S(p, "k");
    ek(
      [2, 3],
      "**= 0** olan fonksiyonun gövdesi yoktur. Sekil bir **sözleşmedir**: “alan() sunacaksın”. Sekil s; yazmak derlenmez, çünkü alan() fonksiyonunun gövdesi henüz yok.",
      [yollar("Sekil sözleşmesi", [["alan() → int", "etkin", "gövdesi yok"]])],
    );
    ek(
      [6, 8, 10, 12],
      "Kare ve Cift sözleşmeyi kendi hesabıyla yerine getirir. alan() yazmasalardı onlar da soyut kalırdı.",
      [
        yollar("Sözleşmeyi yerine getirenler", [
          ["Kare: k × k", "gecti"],
          ["Cift: k × 2k", "gecti"],
        ]),
      ],
    );
    let t = 0;
    [p.a, p.b].forEach((x, i) => {
      const a = k * k * (x === "Kare" ? 1 : 2);
      t += a;
      ek(
        [19, x === "Kare" ? 8 : 12],
        `s şimdi ${i + 1}. nesneyi gösterir; gerçek türü **${x}**. Onun alan() fonksiyonu çalışır: ${a}.`,
        [
          kutu(
            { ad: "s1", v: String(p.a), rol: i === 0 ? "kaynak" : null },
            { ad: "s2", v: String(p.b), rol: i === 1 ? "kaynak" : null },
            { ad: "toplam", v: t, rol: "hedef" },
          ),
        ],
      );
    });
    ek(
      20,
      "Döngüde tür adı geçmedi. Yarın Ucgen eklenirse **döngü değişmez**.",
      [kutu({ ad: "toplam", v: t }), cikti(String(t))],
    );
    return { cikti: String(t) };
  },
});

const islecas = konuYap({
  ad: "Kendi + işlecin: kesir toplama",
  not: NOT,
  girdiler: [
    tam("a", "1. pay", 1, -20, 20),
    tam("b", "1. payda", 4, 1, 12),
    tam("c", "2. pay", 1, -20, 20),
    tam("d", "2. payda", 3, 1, 12),
  ],
  soru: "Ekrana hangi kesir yazılır? (pay/payda, sadeleştirilmeden)",
  cevap: (p) =>
    `${S(p, "a") * S(p, "d") + S(p, "c") * S(p, "b")}/${S(p, "b") * S(p, "d")}`,
  neden: "x + y, operator+(x, y) çağrısıdır. Pay a·d + c·b, payda b·d olur.",
  gorev: [
    [
      "Sonucun payı 0 olsun.",
      "Birbirinin eksi işaretlisi iki kesir topla.",
      (p) => S(p, "a") * S(p, "d") + S(p, "c") * S(p, "b") === 0,
    ],
    [
      "Sonuç 5/6 yazsın.",
      "Yarım ile üçte biri topla.",
      (p) =>
        S(p, "a") * S(p, "d") + S(p, "c") * S(p, "b") === 5 &&
        S(p, "b") * S(p, "d") === 6,
    ],
  ],
  kod: (p) =>
    iostream(
      "struct Kesir { int pay; int payda; };",
      "",
      "Kesir operator+(Kesir x, Kesir y) {",
      "    return {x.pay * y.payda + y.pay * x.payda, x.payda * y.payda};",
      "}",
      "std::ostream& operator<<(std::ostream& o, Kesir k) {",
      "    return o << k.pay << '/' << k.payda;",
      "}",
      "",
      ...ana(
        `Kesir x{${p.a}, ${p.b}};`,
        `Kesir y{${p.c}, ${p.d}};`,
        "std::cout << x + y;",
      ),
    ),
  anlat(p, ek) {
    const [a, b, c, d] = [S(p, "a"), S(p, "b"), S(p, "c"), S(p, "d")];
    const s = `${a * d + c * b}/${b * d}`;
    const g = kutu(
      { ad: "x", v: `${a}/${b}`, rol: "kaynak" },
      { ad: "y", v: `${c}/${d}`, rol: "kaynak" },
    );
    ek(
      [12, 13],
      "C++ kendi yazdığın Kesir türünü toplamayı bilmez. Biz öğretiriz.",
      [g],
    );
    ek(
      [14, 4],
      "**x + y** görülünce derleyici **operator+(x, y)** fonksiyonunu çağırır. İşleç, adı özel olan bir fonksiyondur.",
      [g],
    );
    ek(
      5,
      `Pay: ${a} × ${d} + ${c} × ${b} = **${a * d + c * b}**. Payda: ${b} × ${d} = **${b * d}**.`,
      [g, kutu({ ad: "yeni Kesir", v: s, rol: "hedef" })],
    );
    ek(
      [14, 7, 8],
      "Sonuç bir Kesir’dir. Onu yazdırmayı da **operator<<** öğretir. + işlecine çıkarma yaptırmak derlenirdi ama okuyanı yanıltırdı; alışılmış anlamı koru.",
      [cikti(s)],
    );
    return { cikti: s };
  },
});

const surumFark = (p: Degerler) => {
  const k = [
    S(p, "a") - S(p, "x"),
    S(p, "b") - S(p, "y"),
    S(p, "c") - S(p, "z"),
  ];
  const i = k.findIndex((v) => v !== 0);
  return { i, r: i < 0 ? 0 : Math.sign(k[i] ?? 0) };
};
const uzaygemisi = konuYap({
  ad: "<=> ile sürüm karşılaştırma",
  not: NOT,
  girdiler: [
    tam("a", "1. ana", 1, 0, 20),
    tam("b", "1. ara", 9, 0, 20),
    tam("c", "1. düzeltme", 0, 0, 20),
    tam("x", "2. ana", 1, 0, 20),
    tam("y", "2. ara", 10, 0, 20),
    tam("z", "2. düzeltme", 0, 0, 20),
  ],
  soru: "Birinci sürüm ikinciye göre nedir? (kucuk, esit ya da buyuk)",
  cevap: (p) => ["kucuk", "esit", "buyuk"][surumFark(p).r + 1] ?? "",
  neden:
    "= default olan <=>, üyeleri yazıldıkları sırayla karşılaştırır ve ilk farkta durur.",
  gorev: [
    [
      "Sonucu yalnız düzeltme numarası belirlesin.",
      "Ana ve ara numaralar eşit olmalı.",
      (p) => surumFark(p).i === 2,
    ],
    [
      "Ara numarası küçük olan birinci sürüm yine de büyük çıksın.",
      "Ana numara daha önce karşılaştırılır.",
      (p) => surumFark(p).r === 1 && S(p, "b") < S(p, "y"),
    ],
  ],
  kod: (p) => [
    "#include <compare>",
    "#include <iostream>",
    "",
    "struct Surum {",
    "    int ana, ara, duzeltme;",
    "    auto operator<=>(const Surum&) const = default;",
    "};",
    "",
    ...ana(
      `Surum s1{${p.a}, ${p.b}, ${p.c}};`,
      `Surum s2{${p.x}, ${p.y}, ${p.z}};`,
      'if (s1 < s2) std::cout << "kucuk";',
      'else if (s1 == s2) std::cout << "esit";',
      'else std::cout << "buyuk";',
    ),
  ],
  anlat(p, ek) {
    const l = [S(p, "a"), S(p, "b"), S(p, "c")];
    const r = [S(p, "x"), S(p, "y"), S(p, "z")];
    const f = surumFark(p);
    const ad = ["ana", "ara", "duzeltme"];
    const g = (n: number) => [
      dizi(
        "s1",
        l,
        n < 3 ? { [n]: "kaynak" } : {},
        { 0: "ana", 1: "ara", 2: "düzeltme" },
        (i) => i < n,
      ),
      dizi("s2", r, n < 3 ? { [n]: "kaynak" } : {}, {}, (i) => i < n),
    ];
    ek(
      5,
      "**= default** ile karşılaştırmayı derleyici yazar. <, <=, >, >= ve == hepsi buradan gelir.",
      g(3),
    );
    for (let i = 0; i <= (f.i < 0 ? 2 : f.i); i++)
      ek(
        11,
        `${ad[i]}: ${l[i]} ile ${r[i]}. ${l[i] === r[i] ? "Eşit; sıradaki üyeye geçilir." : `**Farklı**: karar verildi, sonraki üyelere bakılmaz.`}`,
        g(i),
      );
    const c = ["kucuk", "esit", "buyuk"][f.r + 1] ?? "";
    ek(
      f.r < 0 ? 11 : f.r ? 13 : 12,
      "Sayılar metin gibi değil **sayı** gibi karşılaştırılır; bu yüzden 1.9, 1.10’dan küçüktür.",
      [...g(3), cikti(c)],
    );
    return { cikti: c };
  },
});

const secenekli = konuYap({
  ad: "Sonuç olmayabilir: std::optional",
  not: NOT,
  girdiler: [
    tam("x", "Aranan öğrenci no", 103, 100, 110),
    tam("y", "Bulunamazsa kullanılan not", -1, -1, 100),
  ],
  soru: "Ekrana ne yazılır?",
  cevap: (p) => ({ 101: 70, 103: 85, 107: 0 })[S(p, "x")] ?? S(p, "y"),
  neden:
    "Kayıt varsa notu, yoksa value_or içindeki yedek değer kullanılır. 0 da gerçek bir nottur, “yok” demek değildir.",
  gorev: [
    [
      "Kaydı olan ama notu 0 olan öğrenciyi bul.",
      "Listenin son kaydına bak.",
      (p) => p.x === 107,
    ],
    [
      "Kayıtsız bir numara ara ve ekrana 50 yazdır.",
      "Yedek değeri ayarla.",
      (p) => ![101, 103, 107].includes(S(p, "x")) && p.y === 50,
    ],
  ],
  kod: (p) => [
    "#include <iostream>",
    "#include <optional>",
    "",
    "std::optional<int> notBul(int no) {",
    "    if (no == 101) return 70;",
    "    if (no == 103) return 85;",
    "    if (no == 107) return 0;",
    "    return std::nullopt;",
    "}",
    "",
    ...ana(`auto n = notBul(${p.x});`, `std::cout << n.value_or(${p.y});`),
  ],
  anlat(p, ek) {
    const l: [number, number][] = [
      [101, 70],
      [103, 85],
      [107, 0],
    ];
    const x = S(p, "x");
    const j = l.findIndex(([a]) => a === x);
    const g = (n: number) =>
      yollar(
        "Kayıtlar",
        l.map(([a, b], i) => [
          `${a} → ${b}`,
          i < n ? (i === j ? "gecti" : "elendi") : null,
          i < n && i === j ? "bulundu" : undefined,
        ]),
      );
    ek(
      [3, 11],
      `Fonksiyon bir not bulabilir ya da bulamaz. **optional<int>**, “sayı var” ile “sonuç yok” durumlarını ayırır. Aranan: ${x}.`,
      [g(0)],
    );
    ek(
      j < 0 ? 7 : 4 + j,
      j < 0
        ? "Hiçbir kayıt uymadı: **std::nullopt**, yani “değer yok” döner. −1 gibi bir işaret sayısı uydurmak gerekmez."
        : `Kayıt bulundu, **${l[j]?.[1]}** döner.${l[j]?.[1] === 0 ? " Bu 0 gerçek bir nottur." : ""}`,
      [
        g(j < 0 ? 3 : j + 1),
        kutu({
          ad: "n",
          v: j < 0 ? null : (l[j]?.[1] ?? null),
          alt: j < 0 ? "değer yok" : "değer var",
          rol: "hedef",
        }),
      ],
    );
    const c = String(j < 0 ? S(p, "y") : l[j]?.[1]);
    ek(
      12,
      `**value_or**: değer varsa onu, yoksa yedeği verir. Beklenen bir “yok” durumu için optional, olağan dışı hata için istisna uygundur.`,
      [cikti(c)],
    );
    return { cikti: c };
  },
});

const indirimli = (y: number, b: boolean) =>
  b ? y < 18 || y > 65 : y < 18 || y >= 65;
const sinama = konuYap({
  ad: "Sınır değerini sına",
  not: `${NOT} Kural: 18 yaşından küçükler ile 65 ve üstü indirimli.`,
  girdiler: [
    sec(
      "y",
      "Sınanan yaş",
      "65",
      ["17", "17"],
      ["18", "18"],
      ["40", "40"],
      ["65", "65"],
      ["66", "66"],
    ),
    onay("b", "Kodda >= yerine > yazılmış olsun", true),
  ],
  soru: "Sınama GECTI mi KALDI mı yazar?",
  cevap: (p) =>
    indirimli(S(p, "y"), p.b === true) === indirimli(S(p, "y"), false)
      ? "GECTI"
      : "KALDI",
  neden:
    "> ile >= yalnız sınırın kendisinde farklı sonuç verir. Hatayı yalnız 65’i deneyen sınama yakalar.",
  gorev: [
    [
      "Hatalı kod dururken geçen bir sınama bul.",
      "Sınırın üstünde olmayan bir yaş seç.",
      (p) => p.b === true && p.y !== "65",
    ],
    [
      "65 yaşı için sınama geçsin.",
      "Koddaki hatayı düzelt.",
      (p) => p.b === false && p.y === "65",
    ],
  ],
  kod: (p) =>
    iostream(
      "bool indirimli(int yas) {",
      `    return yas < 18 || yas ${p.b ? ">" : ">="} 65;`,
      "}",
      "",
      ...ana(
        `bool beklenen = ${indirimli(S(p, "y"), false)};`,
        `bool gozlenen = indirimli(${p.y});`,
        'std::cout << (beklenen == gozlenen ? "GECTI" : "KALDI");',
      ),
    ),
  anlat(p, ek) {
    const y = S(p, "y");
    const [be, go] = [indirimli(y, false), indirimli(y, p.b === true)];
    const c = be === go ? "GECTI" : "KALDI";
    const e = (b: boolean) => (b ? "indirimli" : "indirimsiz");
    ek(
      7,
      `**Önce** kurala bakıp doğru yanıtı kendimiz yazarız: ${y} yaş → ${e(be)}. Beklenen sonucu programa hesaplatmak sınama olmaz.`,
      [kutu({ ad: "beklenen", v: e(be) })],
    );
    ek(
      [8, 3],
      `Sonra kodu çalıştırırız: ${y} ${p.b ? ">" : ">="} 65 ${(p.b ? y > 65 : y >= 65) ? "doğru" : "yanlış"}. Gözlenen: ${e(go)}.`,
      [
        kutu(
          { ad: "beklenen", v: e(be) },
          { ad: "gozlenen", v: e(go), rol: "hedef" },
        ),
      ],
    );
    ek(
      9,
      c === "KALDI"
        ? "Uyuşmuyor. Sınama **hatayı yakaladı**: kural 65’i de kapsıyordu."
        : p.b
          ? "Uyuşuyor. Ama kodda hâlâ hata var; bu yaş onu **göstermez**. Sınır değerlerini (17, 18, 64, 65) ayrıca dene."
          : "Uyuşuyor. Sınır değerinde de doğru.",
      [cikti(c)],
    );
    return { cikti: c };
  },
});

const HATA_KOD: Record<
  string,
  {
    s: string;
    satir: number;
    ileti: string;
    tur: "error" | "warning";
    anlam: string;
  }
> = {
  noktali: {
    s: "    int a = 5",
    satir: 4,
    ileti: "expected ';' at end of declaration",
    tur: "error",
    anlam: "Tanımın sonunda ; bekleniyordu.",
  },
  ad: {
    s: "    int a = b;",
    satir: 4,
    ileti: "use of undeclared identifier 'b'",
    tur: "error",
    anlam: "b adı daha önce tanımlanmamış.",
  },
  metin: {
    s: '    int a = "5";',
    satir: 4,
    ileti:
      "cannot initialize a variable of type 'int' with an lvalue of type 'const char[2]'",
    tur: "error",
    anlam: "Metin, int değişkene konamaz. Tırnaklar 5’i metin yapıyor.",
  },
  kullanilmayan: {
    s: "    int a = 5; int c = 1;",
    satir: 4,
    ileti: "unused variable 'c'",
    tur: "warning",
    anlam: "c tanımlandı ama hiç kullanılmadı. Program yine derlenir.",
  },
};

export { HATA_KOD };

const ileti = konuYap({
  ad: "Derleyici iletisini parçala",
  not: "İletiler Clang derleyicisinden alınmıştır. Başka derleyicide sözcükler değişebilir.",
  girdiler: [
    sec(
      "h",
      "Koddaki sorun",
      "noktali",
      ["noktali", "Eksik noktalı virgül"],
      ["ad", "Tanımsız ad"],
      ["metin", "int’e metin"],
      ["kullanilmayan", "Kullanılmayan değişken"],
    ),
  ],
  soru: "Bu ileti yüzünden program derlenmez mi? (derlenmez/derlenir)",
  cevap: (p) =>
    HATA_KOD[String(p.h)]?.tur === "error" ? "derlenmez" : "derlenir",
  neden:
    "error derlemeyi durdurur. warning yalnız uyarır; program oluşur ama uyarı çoğu zaman gerçek bir sorunu gösterir.",
  gorev: [
    [
      "Programın yine de derlendiği durumu bul.",
      "error değil warning yazmalı.",
      (p) => p.h === "kullanilmayan",
    ],
    [
      "Tür uyuşmazlığını anlatan iletiyi bul.",
      "“type” sözcüğünü ara.",
      (p) => p.h === "metin",
    ],
  ],
  kod: (p) => [
    "#include <iostream>",
    "",
    "int main() {",
    HATA_KOD[String(p.h)]?.s ?? "",
    "    std::cout << a;",
    "}",
  ],
  anlat(p, ek) {
    const h = HATA_KOD[String(p.h)] as (typeof HATA_KOD)[string];
    const g = (n: number) =>
      yollar("ornek.cpp:4:…: ileti", [
        ["ornek.cpp → dosya", n === 0 ? "etkin" : "gecti"],
        [`4 → satır`, n < 1 ? null : n === 1 ? "etkin" : "gecti"],
        [
          `${h.tur} → ${h.tur === "error" ? "hata" : "uyarı"}`,
          n < 2 ? null : n === 2 ? "etkin" : "gecti",
        ],
        [h.ileti, n < 3 ? null : "etkin"],
      ]);
    ek(
      3,
      "Uzun iletiyi baştan sona okuma. Önce **hangi dosya** olduğuna bak.",
      [g(0)],
    );
    ek(
      3,
      "Sonra **satır numarasına** git. Sorun bazen bir önceki satırın sonundadır.",
      [g(1)],
    );
    ek(
      3,
      h.tur === "error"
        ? "**error**: derleme durur. Birden çok hata varsa ilkinden başla; diğerleri onun sonucu olabilir."
        : "**warning**: derleme sürer. Yine de okumadan geçme.",
      [g(2)],
    );
    ek(3, `Son olarak nedeni oku: **${h.anlam}**`, [g(3), not(h.ileti)]);
    return {};
  },
});

const ayikla = konuYap({
  ad: "Kesme noktasında değişkenleri izle",
  not: `${NOT} Görünüm bir hata ayıklayıcının nasıl kullanıldığını taklit eder.`,
  girdiler: [
    tam("b", "Döngünün başlangıcı (i)", 1, 0, 2),
    tam("t", "toplam’ın ilk değeri", 0, 0, 5),
  ],
  soru: "Program hangi toplamı yazar? (dizi: 10, 20, 30; doğrusu 60)",
  cevap: (p) =>
    S(p, "t") + [10, 20, 30].slice(S(p, "b")).reduce((a, b) => a + b, 0),
  neden:
    "Toplam, verilen ilk değerden başlar ve yalnız i’nin uğradığı elemanları ekler.",
  gorev: [
    [
      "Hatayı düzelt: 60 yazılsın.",
      "Dizinin ilk elemanının sırası 0’dır.",
      (p) => p.b === 0 && p.t === 0,
    ],
    [
      "Yalnız son eleman toplansın.",
      "i kaçtan başlarsa tek tur döner?",
      (p) => p.b === 2 && p.t === 0,
    ],
  ],
  kod: (p) =>
    iostream(
      ...ana(
        "int d[3] = {10, 20, 30};",
        `int toplam = ${p.t};`,
        `for (int i = ${p.b}; i < 3; i++) {`,
        "    toplam += d[i];",
        "}",
        "std::cout << toplam;",
      ),
    ),
  anlat(p, ek) {
    const d = [10, 20, 30];
    let t = S(p, "t");
    const b = S(p, "b");
    ek(
      6,
      "Sonuç beklenenden farklıysa tahmin yürütme, **bak**. 7. satıra kesme noktası koyduk: program o satır **çalışmadan önce** durur.",
      [dizi("d", d), kutu({ ad: "toplam", v: t })],
    );
    for (let i = b; i < 3; i++) {
      const once = t;
      ek(
        6,
        `Durdu. İzleme: i = ${i}, toplam = ${once}, d[${i}] = ${d[i]}.${i === b && b > 0 ? ` **İpucu burada:** ilk duruşta i ${b}; d[0] atlanmış.` : i === b && once ? " **İpucu burada:** toplam 0’dan başlamıyor." : ""}`,
        [
          dizi("d", d, { [i]: "kaynak" }, {}, (k) => k < b),
          kutu({ ad: "i", v: i }, { ad: "toplam", v: once }),
        ],
      );
      t += d[i] ?? 0;
      ek(6, `Tek adım ilerle: toplam ${once} + ${d[i]} = **${t}**.`, [
        dizi("d", d, { [i]: "kaynak" }, {}, (k) => k < b),
        kutu({ ad: "i", v: i }, { ad: "toplam", v: t, rol: "hedef" }),
      ]);
    }
    ek(
      8,
      t === 60
        ? "Sonuç 60, doğru."
        : `Sonuç **${t}**, beklenen 60. Hatanın yeri gözlemle bulundu; düzeltmeden sonra aynı izlemeyi yinele.`,
      [cikti(String(t))],
    );
    return { cikti: String(t) };
  },
});

export const CPP_EK3 = {
  enbuyuk,
  parabozma,
  ilkprogram,
  coutakis,
  calismasira,
  turaralik,
  sabit,
  getline: getlineK,
  asiri,
  constp,
  statikyerel,
  sizinti,
  durummak,
  varyant,
  kapsul,
  statikuye,
  soyut,
  islecas,
  uzaygemisi,
  secenekli,
  sinama,
  ileti,
  ayikla,
};
