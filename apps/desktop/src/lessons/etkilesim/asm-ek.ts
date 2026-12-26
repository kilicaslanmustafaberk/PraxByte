/** 8086 etkileşimli konuları, ikinci bölüm (0.9.2). Sonuçlar 8086 denetleyicisiyle karşılaştırılır. */
import { nasmHex } from "./asm.ts";
import {
  type Kutucuk,
  type Parca,
  type ParcaDurumu,
  sahneci,
} from "./parca.ts";
import { type Degerler, hex, type Konu, sayi } from "./tip.ts";

export const NOT =
  "Hazır anlatım: değerleri PraxByte 8086 kurallarıyla hesaplar. Gerçek çalıştırma laboratuvardadır.";
export type K = Konu<ParcaDurumu>;
type Bayrak = Record<string, number | null>;

export const bayt = (id: string, ad: string, v: number) => ({
  id,
  ad,
  tur: "sayi" as const,
  v,
  min: 0,
  max: 255,
});
export const hx = (id: string, ad: string, v: number, hane = 4) => ({
  id,
  ad,
  tur: "hex" as const,
  v,
  hane,
});
export const kutu = (...k: Kutucuk[]): Parca => ({ t: "kutu", k });
export const bayrak = (v: Bayrak | null, ad?: string[]): Parca => ({
  t: "bayrak",
  v,
  ad,
});
/** En değerli bit solda. */
export const bitler = (n: number, g = 8) =>
  Array.from({ length: g }, (_, i) => (n >> (g - 1 - i)) & 1);
export const h2 = (n: number) => `${hex(n, 2)}h`;
export const h4 = (n: number) => `${hex(n, 4)}h`;
export const isr = (n: number) => (n > 127 ? n - 256 : n);
const cift = (n: number) =>
  bitler(n & 255).reduce((a, b) => a + b, 0) % 2 === 0 ? 1 : 0;
export const temel = (r: number): Bayrak => ({
  ZF: r === 0 ? 1 : 0,
  SF: r >> 7,
  PF: cift(r),
});
export const cikar = (x: number, y: number): { r: number; b: Bayrak } => {
  const r = (x - y) & 255;
  const fark = isr(x) - isr(y);
  return {
    r,
    b: {
      ...temel(r),
      CF: x < y ? 1 : 0,
      OF: fark < -128 || fark > 127 ? 1 : 0,
      AF: (x & 15) < (y & 15) ? 1 : 0,
    },
  };
};

const parcaliYazmac: K = {
  ad: "AX, AH ve AL",
  not: NOT,
  girdiler: [
    hx("v", "AX’in ilk değeri", 0x1234),
    hx("u", "AH’ye yazılan", 0xab, 2),
    hx("l", "AL’ye yazılan", 0xff, 2),
  ],
  tahmin: (p) => ({
    soru: "Sonda AX kaç olur? (onaltılık, 4 basamak)",
    cevap: hex((sayi(p, "u") << 8) | ((sayi(p, "l") + 1) & 255), 4),
    neden: "AH ve AL, AX’in iki yarısıdır. AL’de oluşan elde AH’ye geçmez.",
  }),
  gorevler: [
    {
      metin: "AX sonunda 0100h olsun.",
      ipucu: "AH = 01h olmalı; AL’ye FFh yazılınca 1 eklemek onu sıfırlar.",
      tamam: (p) => p.u === 1 && p.l === 255,
    },
    {
      metin: "AX sonunda ilk değerine dönsün.",
      ipucu: "AL’ye, eski AL’nin bir eksiğini yaz.",
      tamam: (p) => ((sayi(p, "u") << 8) | ((sayi(p, "l") + 1) & 255)) === p.v,
    },
  ],
  hesapla(p) {
    const [v, u, l] = [sayi(p, "v"), sayi(p, "u"), sayi(p, "l")];
    const kod = [
      `mov ax, ${nasmHex(v)}`,
      `mov ah, ${nasmHex(u, 2)}`,
      `mov al, ${nasmHex(l, 2)}`,
      "add al, 1",
    ];
    const { ek, bitir } = sahneci();
    const g = (n: number, yarim?: "H" | "L"): Parca[] => [
      { t: "yazmac", y: [{ ad: "AX", v: n, rol: "hedef", yarim }] },
      { t: "bit", ad: "AX’in bitleri", r: [{ ad: "AX", b: bitler(n, 16) }] },
    ];
    ek(
      0,
      `AX 16 bittir. ${h4(v)} yazılınca üst yarı **AH = ${h2(v >> 8)}**, alt yarı **AL = ${h2(v & 255)}** olur.`,
      g(v),
    );
    const a = (u << 8) | (v & 255);
    ek(
      1,
      `Yalnız **AH** değişir (bit 15-8). AL aynı kalır, AX artık ${h4(a)}.`,
      g(a, "H"),
    );
    const b = (u << 8) | l;
    ek(2, `Yalnız **AL** değişir (bit 7-0). AX = ${h4(b)}.`, g(b, "L"));
    const c = (u << 8) | ((l + 1) & 255);
    ek(
      3,
      l === 255
        ? "AL FFh idi; 1 eklenince 00h olur. Elde **AH’ye geçmez**, CF bayrağına yazılır."
        : `AL bir artar: ${h2(l + 1)}. AH’ye dokunulmaz.`,
      g(c, "L"),
    );
    return { kod, adimlar: bitir({ kayit: { AX: c, CF: l === 255 ? 1 : 0 } }) };
  },
};

const taban: K = {
  ad: "Aynı sayı, üç yazım",
  not: NOT,
  girdiler: [bayt("v", "Sayı (0-255)", 165)],
  tahmin: (p) => ({
    soru: "Bu sayı onaltılık nasıl yazılır? (2 basamak)",
    cevap: hex(sayi(p, "v"), 2),
    neden:
      "Sekiz bit dörderli ikiye ayrılır; her dörtlü tek bir onaltılık basamaktır.",
  }),
  gorevler: [
    {
      metin: "Yalnız en soldaki biti 1 olan sayıyı bul.",
      ipucu: "7. bitin değeri 2 üzeri 7’dir.",
      tamam: (p) => p.v === 128,
    },
    {
      metin: "Onaltılık yazımı 0F olan sayıyı bul.",
      ipucu: "F basamağı 15 değerindedir.",
      tamam: (p) => p.v === 15,
    },
  ],
  hesapla(p) {
    const v = sayi(p, "v");
    const kod = [
      `mov al, ${v}`,
      `mov bl, ${bitler(v).join("")}b`,
      `mov cl, ${nasmHex(v, 2)}`,
    ];
    const { ek, bitir } = sahneci();
    const b: Parca = {
      t: "bit",
      ad: "Bitler ve değerleri",
      r: [
        { ad: "değeri", b: [128, 64, 32, 16, 8, 4, 2, 1], tur: "elde" },
        { ad: "bit", b: bitler(v) },
      ],
    };
    const y = [
      `al = ${v}`,
      `bl = ${bitler(v).join("")}b`,
      `cl = ${hex(v, 2)}h`,
    ];
    ek(
      0,
      `**Onluk** yazım: ${v}. İşlemci sayıyı bitlerle tutar; onluk yalnız bizim yazışımızdır.`,
      [b],
    );
    const acik = [128, 64, 32, 16, 8, 4, 2, 1].filter((x) => v & x);
    ek(
      1,
      `**İkilik** yazım: 1 olan bitlerin değerleri toplanır. ${acik.length ? `${acik.join(" + ")} = **${v}**` : "Hiç 1 yok, sonuç **0**"}.`,
      [b],
    );
    ek(
      2,
      `**Onaltılık** yazım: soldaki dört bit **${hex(v >> 4, 1)}** (${v >> 4}), sağdaki dört bit **${hex(v & 15, 1)}** (${v & 15}) eder.`,
      [
        b,
        kutu(
          {
            ad: "sol dört bit",
            v: hex(v >> 4, 1),
            alt: bitler(v >> 4, 4).join(""),
          },
          {
            ad: "sağ dört bit",
            v: hex(v & 15, 1),
            alt: bitler(v & 15, 4).join(""),
          },
        ),
      ],
    );
    ek(
      [0, 1, 2],
      `Üç yazmaçta da **aynı değer** vardır. Onaltılık sayı harfle başlıyorsa NASM’de başına 0 konur; yoksa bir ad sanılır.`,
      [
        kutu(
          ...y.map((s) => ({
            ad: s.slice(0, 2).toUpperCase(),
            v: s.slice(5),
            rol: "hedef" as const,
          })),
        ),
      ],
    );
    return { kod, adimlar: bitir({ kayit: { AL: v, BL: v, CL: v } }) };
  },
};

const sub: K = {
  ad: "SUB ve ödünç",
  not: NOT,
  girdiler: [bayt("x", "AL (0-255)", 5), bayt("y", "BL (0-255)", 9)],
  tahmin: (p) => ({
    soru: "Çıkarmadan sonra AL kaç olur? (onluk)",
    cevap: String((sayi(p, "x") - sayi(p, "y")) & 255),
    neden:
      "AL 8 bittir. Sonuç eksiye düşerse 256 eklenmiş gibi görünür ve ödünç CF’ye yazılır.",
  }),
  gorevler: [
    {
      metin: "Sonuç sıfır olsun, ZF 1 olsun.",
      ipucu: "Bir sayıdan kendisini çıkar.",
      tamam: (p) => p.x === p.y,
    },
    {
      metin: "Ödünç olmasın ama işaretli taşma olsun (CF = 0, OF = 1).",
      ipucu:
        "128, işaretli okunursa −128’dir. Ondan küçük bir artı sayı çıkar.",
      tamam: (p) => {
        const { b } = cikar(sayi(p, "x"), sayi(p, "y"));
        return b.CF === 0 && b.OF === 1;
      },
    },
  ],
  hesapla(p) {
    const [x, y] = [sayi(p, "x"), sayi(p, "y")];
    const { r, b } = cikar(x, y);
    const kod = [`mov al, ${x}`, `mov bl, ${y}`, "sub al, bl"];
    const { ek, bitir } = sahneci();
    const od: (number | null)[] = Array(9).fill(null);
    const so: (number | null)[] = Array(8).fill(null);
    od[0] = 0;
    const g = (i: number | null): Parca => ({
      t: "bit",
      ad: "Bit bit çıkarma",
      r: [
        { ad: "ödünç", b: od.slice(0, 8).reverse(), tur: "elde" },
        { ad: `AL ${x}`, b: bitler(x) },
        { ad: `BL ${y}`, b: bitler(y) },
        { ad: "Sonuç", b: [...so].reverse(), tur: "sonuc" },
      ],
      e: i,
    });
    ek([0, 1], `AL = ${x}, BL = ${y}. Çıkarma sağdaki bitten başlar.`, [
      g(null),
      bayrak(null),
    ]);
    let o = 0;
    for (let i = 0; i < 8; i++) {
      const [a, c] = [(x >> i) & 1, (y >> i) & 1];
      const f = a - c - o;
      const yeni = f < 0 ? 1 : 0;
      so[i] = f & 1;
      od[i + 1] = yeni;
      ek(
        2,
        `${i}. bit: ${a} − ${c} − ödünç ${o}. ${yeni ? `Yetmez; soldan **1 ödünç** alınır (2 eklenir) ve ${f & 1} yazılır.` : `Sonuç ${f}, ödünç gerekmez.`}`,
        [g(i), bayrak(null)],
      );
      o = yeni;
    }
    ek(
      2,
      `AL = ${r} (${h2(r)}). ${b.CF ? `${x}, ${y} değerinden küçük: ödünç kaldı, **CF = 1**.` : "Ödünç kalmadı: **CF = 0**."} İşaretli okursan ${isr(x)} − ${isr(y) < 0 ? `(${isr(y)})` : isr(y)} = ${isr(x) - isr(y)}; −128 ile 127 arasına ${b.OF ? "sığmaz, **OF = 1**." : "sığar, **OF = 0**."}`,
      [g(null), bayrak(b)],
    );
    return { kod, adimlar: bitir({ kayit: { AL: r, ...b } }) };
  },
};

const incDec: K = {
  ad: "INC, DEC ve CF",
  not: NOT,
  girdiler: [
    bayt("x", "AL (0-255)", 255),
    {
      id: "op",
      ad: "Komut",
      tur: "sec",
      v: "inc",
      sec: [
        ["inc", "INC (bir artır)"],
        ["dec", "DEC (bir azalt)"],
      ],
    },
    { id: "cf", ad: "CF önceden 1 olsun", tur: "kutu", v: false },
  ],
  tahmin: (p) => ({
    soru: "Komuttan sonra CF kaç olur?",
    cevap: p.cf ? "1" : "0",
    neden: "INC ve DEC, CF bayrağına dokunmaz. ADD AL, 1 ise CF’yi değiştirir.",
  }),
  gorevler: [
    {
      metin: "DEC ile AL sıfır olsun.",
      ipucu: "Sıfırdan bir sonraki sayı kaç?",
      tamam: (p) => p.op === "dec" && p.x === 1,
    },
    {
      metin: "INC ile işaretli taşma oluştur (OF = 1).",
      ipucu: "En büyük işaretli bayt 127’dir.",
      tamam: (p) => p.op === "inc" && p.x === 127,
    },
  ],
  hesapla(p) {
    const x = sayi(p, "x");
    const inc = p.op === "inc";
    const cf = p.cf ? 1 : 0;
    const r = (x + (inc ? 1 : -1)) & 255;
    const b: Bayrak = {
      CF: cf,
      ...temel(r),
      OF: x === (inc ? 127 : 128) ? 1 : 0,
      AF: (x & 15) === (inc ? 15 : 0) ? 1 : 0,
    };
    const kod = [`mov al, ${x}`, cf ? "stc" : "clc", `${p.op} al`];
    const { ek, bitir } = sahneci();
    ek(0, `AL = ${x}.`, [
      kutu({ ad: "AL", v: x, alt: h2(x), rol: "hedef" }),
      bayrak(null),
    ]);
    ek(
      1,
      cf
        ? "**STC** komutu CF bayrağını 1 yapar."
        : "**CLC** komutu CF bayrağını 0 yapar.",
      [kutu({ ad: "AL", v: x, alt: h2(x) }), bayrak({ CF: cf }, ["CF"])],
    );
    ek(
      2,
      `AL ${inc ? "bir artar" : "bir azalır"}: ${x} → **${r}**. ${inc && x === 255 ? "255’ten sonra 0’a döner." : !inc && x === 0 ? "0’dan önce 255’e döner." : ""}`.trim(),
      [
        kutu({ ad: "AL", v: r, alt: h2(r), rol: "hedef" }),
        bayrak({ CF: cf }, ["CF"]),
      ],
    );
    ek(
      2,
      `ZF, SF, OF, AF ve PF sonuca göre yazılır. **CF ${cf} olarak kalır**. Taşmayı CF ile yakalayacaksan INC yerine ADD kullan.`,
      [kutu({ ad: "AL", v: r, alt: h2(r) }), bayrak(b)],
    );
    return { kod, adimlar: bitir({ kayit: { AL: r, ...b } }) };
  },
};

const cmp: K = {
  ad: "CMP ne yapar?",
  not: NOT,
  girdiler: [bayt("x", "AL (0-255)", 5), bayt("y", "BL (0-255)", 200)],
  tahmin: (p) => ({
    soru: "CMP komutundan sonra AL kaç olur?",
    cevap: String(p.x),
    neden:
      "CMP çıkarmayı yapar ama sonucu hiçbir yere yazmaz; yalnız bayraklar değişir.",
  }),
  gorevler: [
    {
      metin: "İki sayı eşit çıksın.",
      ipucu: "ZF = 1, fark sıfır demektir.",
      tamam: (p) => p.x === p.y,
    },
    {
      metin: "AL işaretsiz okununca büyük, işaretli okununca küçük olsun.",
      ipucu: "127’den büyük baytlar işaretli okununca eksi olur.",
      tamam: (p) =>
        sayi(p, "x") > sayi(p, "y") && isr(sayi(p, "x")) < isr(sayi(p, "y")),
    },
  ],
  hesapla(p) {
    const [x, y] = [sayi(p, "x"), sayi(p, "y")];
    const { r, b } = cikar(x, y);
    const kod = [`mov al, ${x}`, `mov bl, ${y}`, "cmp al, bl"];
    const { ek, bitir } = sahneci();
    const k: Parca = kutu(
      { ad: "AL", v: x, alt: `işaretli ${isr(x)}` },
      { ad: "BL", v: y, alt: `işaretli ${isr(y)}` },
    );
    ek(
      [0, 1],
      "Karşılaştırılacak iki değer hazır. Aynı bayt işaretsiz ve işaretli okunabilir.",
      [k],
    );
    ek(
      2,
      `İşlemci içinden AL − BL hesaplar: ${h2(r)}. Bu sonuç **saklanmaz**; AL ve BL aynı kalır.`,
      [k, kutu({ ad: "geçici fark", v: h2(r), rol: "kaynak" })],
    );
    ek(
      2,
      `Bayraklar yazılır. **ZF = ${b.ZF}**: sayılar ${b.ZF ? "eşit" : "farklı"}. **CF = ${b.CF}**: işaretsiz okununca AL ${b.CF ? "küçük" : "küçük değil"}.`,
      [k, bayrak(b)],
    );
    const kucuk = b.SF !== b.OF;
    ek(
      2,
      `İşaretli karşılaştırmada **SF ile OF** birlikte okunur. ${kucuk ? "Farklılar: işaretli AL **küçük**." : "Aynılar: işaretli AL **küçük değil**."}`,
      [
        {
          t: "tablo",
          l: [
            {
              ad: "Sonuç nasıl okunur?",
              s: ["Okuma", "AL", "BL", "AL küçük mü?"],
              r: [
                ["işaretsiz (CF)", x, y, b.CF ? "evet" : "hayır"],
                ["işaretli (SF, OF)", isr(x), isr(y), kucuk ? "evet" : "hayır"],
              ],
            },
          ],
        },
        bayrak(b),
      ],
    );
    return { kod, adimlar: bitir({ kayit: { AL: x, BL: y, ...b } }) };
  },
};

const ATLAMALAR: Record<
  string,
  { ad: string; kosul: string; f: (b: Bayrak) => boolean }
> = {
  je: { ad: "JE (eşitse)", kosul: "ZF = 1", f: (b) => b.ZF === 1 },
  jne: { ad: "JNE (eşit değilse)", kosul: "ZF = 0", f: (b) => b.ZF === 0 },
  ja: {
    ad: "JA (işaretsiz büyükse)",
    kosul: "CF = 0 ve ZF = 0",
    f: (b) => b.CF === 0 && b.ZF === 0,
  },
  jb: { ad: "JB (işaretsiz küçükse)", kosul: "CF = 1", f: (b) => b.CF === 1 },
  jg: {
    ad: "JG (işaretli büyükse)",
    kosul: "ZF = 0 ve SF = OF",
    f: (b) => b.ZF === 0 && b.SF === b.OF,
  },
  jl: {
    ad: "JL (işaretli küçükse)",
    kosul: "SF ile OF farklı",
    f: (b) => b.SF !== b.OF,
  },
};
const atlar = (p: Degerler) =>
  ATLAMALAR[String(p.j)]?.f(cikar(sayi(p, "x"), sayi(p, "y")).b) ?? false;
const atlama: K = {
  ad: "Koşullu atlama",
  not: NOT,
  girdiler: [
    bayt("x", "AL (0-255)", 200),
    bayt("y", "BL (0-255)", 100),
    {
      id: "j",
      ad: "Atlama komutu",
      tur: "sec",
      v: "ja",
      sec: Object.entries(ATLAMALAR).map(
        ([k, a]) => [k, a.ad] as [string, string],
      ),
    },
  ],
  tahmin: (p) => ({
    soru: "Sonda DL kaç olur?",
    cevap: atlar(p) ? "1" : "0",
    neden: `${String(p.j).toUpperCase()} komutu ${ATLAMALAR[String(p.j)]?.kosul} ise atlar. Atlarsa DL’yi sıfırlayan satır çalışmaz.`,
  }),
  gorevler: [
    {
      metin: "AL = 200 ve BL = 100 iken JG kullan; atlama neden olmaz, izle.",
      ipucu: "200, işaretli okununca kaçtır?",
      tamam: (p) => p.j === "jg" && p.x === 200 && p.y === 100,
    },
    {
      metin: "JE ile atlama gerçekleşsin.",
      ipucu: "ZF, fark sıfır olunca 1 olur.",
      tamam: (p) => p.j === "je" && p.x === p.y,
    },
  ],
  hesapla(p) {
    const [x, y] = [sayi(p, "x"), sayi(p, "y")];
    const j = String(p.j);
    const a = ATLAMALAR[j] as (typeof ATLAMALAR)[string];
    const { b } = cikar(x, y);
    const git = a.f(b);
    const isaretli = j === "jg" || j === "jl";
    const kod = [
      `mov al, ${x}`,
      `mov bl, ${y}`,
      "mov dl, 1",
      "cmp al, bl",
      `${j} son`,
      "mov dl, 0",
      "son:",
      "nop",
    ];
    const { ek, bitir } = sahneci();
    const k = (dl: number): Parca =>
      kutu(
        { ad: "AL", v: x, alt: isaretli ? `işaretli ${isr(x)}` : undefined },
        { ad: "BL", v: y, alt: isaretli ? `işaretli ${isr(y)}` : undefined },
        { ad: "DL", v: dl },
      );
    const yol = (
      d1: "etkin" | "gecti" | "elendi" | null,
      d2: "etkin" | "gecti" | "elendi" | null,
    ): Parca => ({
      t: "yol",
      ad: "Program hangi yoldan gider?",
      o: [
        { m: `${j} son`, d: d1 },
        { m: "mov dl, 0", d: d2 },
        { m: "son:", d: d1 === "gecti" ? "etkin" : null },
      ],
    });
    ek(
      [0, 1, 2],
      "DL başta 1’dir. Atlama olmazsa sıradaki satır onu 0 yapacak.",
      [k(1), yol(null, null)],
    );
    ek(
      3,
      "CMP yalnız bayrakları yazar. Atlama kararını sonraki komut bu bayraklardan verir.",
      [k(1), bayrak(b, ["CF", "ZF", "SF", "OF"])],
    );
    ek(
      4,
      `**${j.toUpperCase()}** şuna bakar: ${a.kosul}. ${isaretli ? "Bu komut sayıları **işaretli** okur." : j === "ja" || j === "jb" ? "Bu komut sayıları **işaretsiz** okur." : ""} Koşul **${git ? "doğru, atlar" : "yanlış, atlamaz"}**.`,
      [yol("etkin", null), bayrak(b, ["CF", "ZF", "SF", "OF"])],
    );
    if (!git)
      ek(5, "Atlama olmadı; sıradaki komut çalıştı ve DL **0** oldu.", [
        k(0),
        yol("gecti", "gecti"),
      ]);
    ek(
      [6, 7],
      git
        ? "Program doğrudan **son** etiketine geldi. DL hâlâ **1**."
        : "İki yol da **son** etiketinde birleşir.",
      [k(git ? 1 : 0), yol("gecti", git ? "elendi" : "gecti")],
    );
    return {
      kod,
      adimlar: bitir({ kayit: { DL: git ? 1 : 0, AL: x, BL: y } }),
    };
  },
};

const loop: K = {
  ad: "LOOP ve CX",
  not: NOT,
  girdiler: [{ id: "n", ad: "CX (0-6)", tur: "sayi", v: 3, min: 0, max: 6 }],
  tahmin: (p) => ({
    soru: "Gövde kaç kez çalışır?",
    cevap: String(p.n === 0 ? 65536 : p.n),
    neden:
      "LOOP önce CX’i azaltır, sonra sıfır mı diye bakar. CX 0 ile başlarsa ilk azaltma onu FFFFh yapar.",
  }),
  gorevler: [
    {
      metin: "AX sonunda 10 olsun.",
      ipucu: "Her tur AX’e 2 ekliyor.",
      tamam: (p) => p.n === 5,
    },
    {
      metin: "Döngünün 65.536 kez döndüğü tuzağı bul.",
      ipucu: "Hiç tur atmasın diye yazılan değer ne yapar?",
      tamam: (p) => p.n === 0,
    },
  ],
  hesapla(p) {
    const n = sayi(p, "n");
    const kod = [
      `mov cx, ${n}`,
      "mov ax, 0",
      "tekrar:",
      "add ax, 2",
      "loop tekrar",
    ];
    const { ek, bitir } = sahneci();
    const g = (
      cx: number,
      ax: number,
      tur: number | string,
      h?: "AX" | "CX",
    ): Parca[] => [
      {
        t: "yazmac",
        y: [
          { ad: "CX", v: cx, rol: h === "CX" ? "hedef" : null },
          { ad: "AX", v: ax, rol: h === "AX" ? "hedef" : null },
        ],
      },
      kutu({ ad: "biten tur", v: tur }),
    ];
    ek([0, 1], `**CX** tur sayacıdır: ${n}. AX toplamı tutar.`, g(n, 0, 0));
    if (n === 0) {
      ek(
        3,
        "Gövde, CX’e bakılmadan **bir kez çalışır**: AX = 2.",
        g(0, 2, 0, "AX"),
      );
      ek(
        4,
        "LOOP önce CX’i bir azaltır: 0000h → **FFFFh**. Sıfır değil, başa döner.",
        g(0xffff, 2, 1, "CX"),
      );
      ek(
        [3, 4],
        "Aradaki 65.534 tur burada tek adımda özetlendi. CX tek tek 1’e kadar iner. AX, 16 bite sığmadığı için baştan sayar.",
        g(1, 0xfffe, "65.535"),
      );
      ek(
        4,
        "Son turda CX sıfır olur ve döngü biter. Gövde **65.536 kez** çalıştı. Bunu önlemek için döngüden önce **JCXZ** ile CX’in 0 olup olmadığına bakılır.",
        g(0, 0, "65.536", "CX"),
      );
    } else
      for (let i = 1; i <= n; i++) {
        ek(
          3,
          `${i}. tur: AX’e 2 eklenir, **${i * 2}** olur.`,
          g(n - i + 1, i * 2, i - 1, "AX"),
        );
        ek(
          4,
          `LOOP, CX’i ${n - i} yapar. ${n - i ? "Sıfır değil: **tekrar** etiketine döner." : "**Sıfır oldu**: döngü biter, program aşağı devam eder."}`,
          g(n - i, i * 2, i, "CX"),
        );
      }
    return {
      kod,
      adimlar: bitir({ kayit: { CX: 0, AX: ((n || 65536) * 2) & 0xffff } }),
    };
  },
};

const MANTIK: Record<
  string,
  { f: (a: number, b: number) => number; kural: string; is: string }
> = {
  and: {
    f: (a, b) => a & b,
    kural: "İki bit de 1 ise 1",
    is: "BL’de 0 olan yerler **silinir**, 1 olan yerler korunur.",
  },
  or: {
    f: (a, b) => a | b,
    kural: "En az biri 1 ise 1",
    is: "BL’de 1 olan yerler **1 yapılır**, diğerleri korunur.",
  },
  xor: {
    f: (a, b) => a ^ b,
    kural: "İki bit farklıysa 1",
    is: "BL’de 1 olan yerler **ters çevrilir**, diğerleri korunur.",
  },
  not: {
    f: (a) => ~a & 255,
    kural: "0 ise 1, 1 ise 0",
    is: "Bütün bitler ters çevrilir.",
  },
};
const mantikSonuc = (p: Degerler) =>
  MANTIK[String(p.op)]?.f(sayi(p, "x"), sayi(p, "y")) ?? 0;
const bitMantik: K = {
  ad: "AND, OR, XOR ve NOT",
  not: NOT,
  girdiler: [
    hx("x", "AL (onaltılık)", 0x6b, 2),
    hx("y", "BL (onaltılık)", 0x0f, 2),
    {
      id: "op",
      ad: "Komut",
      tur: "sec",
      v: "and",
      sec: [
        ["and", "AND"],
        ["or", "OR"],
        ["xor", "XOR"],
        ["not", "NOT (yalnız AL)"],
      ],
    },
  ],
  tahmin: (p) => ({
    soru: "Sonda AL kaç olur? (onaltılık, 2 basamak)",
    cevap: hex(mantikSonuc(p), 2),
    neden: `${MANTIK[String(p.op)]?.kural}. Her sütun kendi başına hesaplanır, elde yoktur.`,
  }),
  gorevler: [
    {
      metin: "XOR ile AL’yi sıfırla; AL başta sıfır olmasın.",
      ipucu: "Aynı iki bitin XOR’u 0’dır.",
      tamam: (p) => p.op === "xor" && p.x === p.y && p.x !== 0,
    },
    {
      metin: "AL = 6Bh iken yalnız üst dört biti bırak: sonuç 60h.",
      ipucu: "AND kullan; BL’de korunacak yerler 1 olmalı.",
      tamam: (p) => p.op === "and" && p.x === 0x6b && mantikSonuc(p) === 0x60,
    },
  ],
  hesapla(p) {
    const [x, y] = [sayi(p, "x"), sayi(p, "y")];
    const op = String(p.op);
    const tek = op === "not";
    const m = MANTIK[op] as (typeof MANTIK)[string];
    const r = m.f(x, y);
    const kod = tek
      ? [`mov al, ${nasmHex(x, 2)}`, "not al"]
      : [
          `mov al, ${nasmHex(x, 2)}`,
          `mov bl, ${nasmHex(y, 2)}`,
          `${op} al, bl`,
        ];
    const son = kod.length - 1;
    const { ek, bitir } = sahneci();
    const so: (number | null)[] = Array(8).fill(null);
    const g = (i: number | null): Parca => ({
      t: "bit",
      ad: `${op.toUpperCase()} işlemi`,
      r: [
        { ad: "AL", b: bitler(x) },
        ...(tek ? [] : [{ ad: "BL", b: bitler(y) }]),
        { ad: "Sonuç", b: [...so].reverse(), tur: "sonuc" as const },
      ],
      e: i,
    });
    ek(tek ? 0 : [0, 1], `Bitler alt alta yazılır. Kural: **${m.kural}**.`, [
      g(null),
    ]);
    for (let i = 7; i >= 0; i--) {
      const [a, b] = [(x >> i) & 1, (y >> i) & 1];
      so[i] = (r >> i) & 1;
      ek(
        son,
        tek
          ? `${i}. bit: ${a} ters çevrilir, **${so[i]}** olur.`
          : `${i}. bit: ${a} ${op.toUpperCase()} ${b} = **${so[i]}**.`,
        [g(i)],
      );
    }
    const b: Bayrak = tek ? {} : { CF: 0, OF: 0, AF: null, ...temel(r) };
    ek(
      son,
      `AL = ${h2(r)}. ${m.is} ${tek ? "NOT hiçbir bayrağı değiştirmez." : "CF ve OF her zaman 0 olur; AF tanımsızdır, yani değerine güvenilmez."}`,
      [g(null), ...(tek ? [] : [bayrak(b)])],
    );
    return { kod, adimlar: bitir({ kayit: { AL: r, ...b } }) };
  },
};

const kaydirma: K = {
  ad: "SHL ve SHR",
  not: `${NOT} 8086’da kaydırma sayısı yalnız 1 ya da CL olabilir; burada her seferinde 1 kullanılır.`,
  girdiler: [
    bayt("x", "AL (0-255)", 13),
    {
      id: "op",
      ad: "Komut",
      tur: "sec",
      v: "shl",
      sec: [
        ["shl", "SHL (sola)"],
        ["shr", "SHR (sağa)"],
      ],
    },
    { id: "n", ad: "Kaç kez (1-4)", tur: "sayi", v: 2, min: 1, max: 4 },
  ],
  tahmin: (p) => ({
    soru: "Sonda AL kaç olur? (onluk)",
    cevap: String(
      p.op === "shl"
        ? (sayi(p, "x") << sayi(p, "n")) & 255
        : sayi(p, "x") >> sayi(p, "n"),
    ),
    neden:
      "Sola her kaydırma ikiyle çarpar, sağa her kaydırma ikiye böler. Dışarı düşen bit CF’ye gider.",
  }),
  gorevler: [
    {
      metin: "Bir kaydırmada CF = 1 olsun ve AL sıfırlansın.",
      ipucu: "Tek 1 biti olan ve o biti dışarı düşen sayıyı seç.",
      tamam: (p) =>
        p.n === 1 &&
        ((p.op === "shl" && p.x === 128) || (p.op === "shr" && p.x === 1)),
    },
    {
      metin: "5’i kaydırarak 40 yap.",
      ipucu: "40 = 5 × 2 × 2 × 2.",
      tamam: (p) => p.op === "shl" && p.x === 5 && p.n === 3,
    },
  ],
  hesapla(p) {
    const n = sayi(p, "n");
    const sol = p.op === "shl";
    let v = sayi(p, "x");
    const kod = [
      `mov al, ${v}`,
      ...Array.from({ length: n }, () => `${p.op} al, 1`),
    ];
    const { ek, bitir } = sahneci();
    const g = (cf: number | null): Parca[] => [
      { t: "bit", ad: "AL’nin bitleri", r: [{ ad: "AL", b: bitler(v) }] },
      kutu({ ad: "AL (onluk)", v }, { ad: "CF", v: cf === null ? "–" : cf }),
    ];
    ek(0, `AL = ${v}. Bitler ${sol ? "sola" : "sağa"} kayacak.`, g(null));
    let b: Bayrak = {};
    for (let i = 1; i <= n; i++) {
      const e = v;
      const cf = sol ? e >> 7 : e & 1;
      v = sol ? (e << 1) & 255 : e >> 1;
      b = { CF: cf, OF: sol ? cf ^ (v >> 7) : e >> 7, AF: null, ...temel(v) };
      ek(
        i,
        `${sol ? "En soldaki" : "En sağdaki"} bit (${cf}) **CF**’ye düşer, ${sol ? "sağdan" : "soldan"} 0 girer. ${e} → **${v}**. ${sol ? (cf ? "2 katı 255’i aştığı için 256 eksildi." : "Sayı iki katına çıktı.") : e & 1 ? "Sayı ikiye bölündü; kalan 1, CF’de durur." : "Sayı ikiye bölündü."}`,
        g(cf),
      );
    }
    ek(n, "Bayraklar son kaydırmaya göre yazılır. AF tanımsızdır.", [
      ...g(b.CF ?? null),
      bayrak(b),
    ]);
    return { kod, adimlar: bitir({ kayit: { AL: v, ...b } }) };
  },
};

const adres: K = {
  ad: "Bellek adresi nasıl kurulur?",
  not: NOT,
  girdiler: [
    hx("b", "BX (taban)", 0x0200),
    hx("s", "SI (indis)", 0x0003),
    { id: "d", ad: "Sabit (0-9)", tur: "sayi", v: 4, min: 0, max: 9 },
  ],
  tahmin: (p) => ({
    soru: "Hangi ofsete erişilir? (onaltılık, 4 basamak)",
    cevap: hex(sayi(p, "b") + sayi(p, "s") + sayi(p, "d"), 4),
    neden:
      "Köşeli parantezin içi toplanır: BX + SI + sabit. Sonuç 16 bitte tutulur.",
  }),
  gorevler: [
    {
      metin: "0210h ofsetine eriş.",
      ipucu: "0210h − 0200h = 10h, onluk 16.",
      tamam: (p) =>
        ((sayi(p, "b") + sayi(p, "s") + sayi(p, "d")) & 0xffff) === 0x210,
    },
    {
      metin: "Toplam FFFFh’yi aşsın ve başa dönsün.",
      ipucu: "BX’i FFFFh yap.",
      tamam: (p) => sayi(p, "b") + sayi(p, "s") + sayi(p, "d") > 0xffff,
    },
  ],
  hesapla(p) {
    const [b, s, d] = [sayi(p, "b"), sayi(p, "s"), sayi(p, "d")];
    const e = (b + s + d) & 0xffff;
    const kod = [
      `mov bx, ${nasmHex(b)}`,
      `mov si, ${nasmHex(s)}`,
      `mov byte [bx+si+${d}], 7`,
      `mov al, [bx+si+${d}]`,
    ];
    const { ek, bitir } = sahneci();
    const y = (rol?: "kaynak"): Parca => ({
      t: "yazmac",
      y: [
        { ad: "BX", v: b, rol },
        { ad: "SI", v: s, rol },
      ],
    });
    ek(
      [0, 1],
      "BX bir başlangıç yerini, SI o yerden uzaklığı tutar. Şu an bunlar yalnız sayıdır.",
      [y()],
    );
    ek(
      2,
      `Köşeli parantez “**bu adresteki yer**” demektir. Adres toplanarak bulunur: ${h4(b)} + ${h4(s)} + ${d}.`,
      [y("kaynak"), kutu({ ad: "ofset", v: h4(e), rol: "hedef" })],
    );
    if (b + s + d > 0xffff)
      ek(
        2,
        "Toplam FFFFh’yi aştı. Ofset 16 bittir; fazlası atılır ve adres **başa döner**.",
        [kutu({ ad: "ofset", v: h4(e), rol: "hedef" })],
      );
    ek(
      2,
      `7 sayısı DS:${h4(e)} adresindeki **bir bayta** yazılır. “byte” sözcüğü boyutu söyler; 7 sayısı tek başına kaç bayt yazılacağını belirtmez. Yazmazsan NASM 3.02 sormadan bayt sayar, PraxByte ise bu satırı kabul etmez.`,
      [kutu({ ad: `bellek [${h4(e)}]`, v: "07h", rol: "hedef", u: "m" })],
    );
    ek(
      3,
      "Aynı adresten okunur ve AL’ye kopyalanır. BX ve SI hiç değişmedi.",
      [
        y(),
        kutu(
          { ad: `bellek [${h4(e)}]`, v: "07h", rol: "kaynak", u: "m" },
          { ad: "AL", v: "07h", rol: "hedef", u: "al" },
        ),
      ],
      { kaynak: "m", hedef: "al", yazi: "07h" },
    );
    return {
      kod,
      adimlar: bitir({ kayit: { AL: 7, BX: b, SI: s, [`b:${e}`]: 7 } }),
    };
  },
};

export const fizikselAdres = (s: number, o: number) => (s * 16 + o) & 0xfffff;
const segment: K = {
  ad: "Segment ve ofset",
  not: NOT,
  girdiler: [hx("s", "DS (segment)", 0x1234), hx("o", "SI (ofset)", 0x0010)],
  tahmin: (p) => ({
    soru: "Fiziksel adres nedir? (onaltılık, 5 basamak)",
    cevap: hex(fizikselAdres(sayi(p, "s"), sayi(p, "o")), 5),
    neden: "Segment 16 ile çarpılır (sona bir 0 eklenir) ve ofset eklenir.",
  }),
  gorevler: [
    {
      metin: "DS’yi 1235h yap ama yine 12350h adresine eriş.",
      ipucu: "Segment bir artınca adres 16 artar; ofseti 16 azalt.",
      tamam: (p) => p.s === 0x1235 && p.o === 0,
    },
    {
      metin: "Adres 1 MB’yi aşıp başa dönsün.",
      ipucu: "En büyük segmentle 10h ya da daha büyük bir ofset dene.",
      tamam: (p) => sayi(p, "s") * 16 + sayi(p, "o") > 0xfffff,
    },
  ],
  hesapla(p) {
    const [s, o] = [sayi(p, "s"), sayi(p, "o")];
    const f = fizikselAdres(s, o);
    const kod = [
      `mov ax, ${nasmHex(s)}`,
      "mov ds, ax",
      `mov si, ${nasmHex(o)}`,
      "mov byte [si], 41h",
    ];
    const { ek, bitir } = sahneci();
    const y: Parca = kutu(
      { ad: "DS (segment)", v: h4(s) },
      { ad: "SI (ofset)", v: h4(o) },
    );
    ek(
      [0, 1],
      "Segment yazmacına doğrudan sayı yazılamaz; değer önce **AX**’e konur.",
      [
        kutu(
          { ad: "AX", v: h4(s), rol: "kaynak" },
          { ad: "DS", v: h4(s), rol: "hedef" },
        ),
      ],
    );
    ek(
      2,
      "8086’nın 20 adres çizgisi vardır ama yazmaçları 16 bittir. Bu yüzden adres iki parçadan kurulur.",
      [y],
    );
    ek(
      3,
      `Önce segment **16 ile çarpılır**. Onaltılık yazımda bu, sona bir 0 eklemektir: ${h4(s)} → ${hex(s * 16, 5)}h.`,
      [y, kutu({ ad: "segment × 16", v: `${hex(s * 16, 5)}h`, rol: "hedef" })],
    );
    ek(
      3,
      `Ofset eklenir: ${hex(s * 16, 5)}h + ${h4(o)} = **${hex(f, 5)}h**. ${s * 16 + o > 0xfffff ? "Toplam 20 biti aştı; 8086’da adres **başa döner**." : ""}`.trim(),
      [
        kutu(
          { ad: "segment × 16", v: `${hex(s * 16, 5)}h` },
          { ad: "ofset", v: h4(o) },
          { ad: "fiziksel adres", v: `${hex(f, 5)}h`, rol: "hedef" },
        ),
      ],
    );
    ek(
      3,
      "41h baytı bu adrese yazılır. Aynı fiziksel adrese **farklı segment ve ofset** çiftleriyle de ulaşılabilir.",
      [kutu({ ad: `bellek ${hex(f, 5)}h`, v: "41h", rol: "hedef" })],
    );
    return {
      kod,
      adimlar: bitir({ kayit: { DS: s, SI: o, [`b:${o}`]: 0x41 } }),
    };
  },
};

const cagri: K = {
  ad: "CALL ve RET",
  not: `${NOT} Programın 0100h adresinden, SP’nin FFFEh’den başladığı kabul edilir.`,
  girdiler: [hx("a", "AX (onaltılık)", 0x0005)],
  tahmin: (p) => ({
    soru: "Sonda AX kaç olur? (onaltılık, 4 basamak)",
    cevap: hex(sayi(p, "a") * 2 + 1, 4),
    neden: "Yordam AX’i ikiye katlar, RET geri döner, sonraki komut 1 ekler.",
  }),
  gorevler: [
    {
      metin: "AX sonunda 0065h olsun.",
      ipucu: "65h = 101. Önce 1 çıkar, sonra ikiye böl.",
      tamam: (p) => ((sayi(p, "a") * 2 + 1) & 0xffff) === 0x65,
    },
    {
      metin: "AX sonunda 0001h olsun ama 0 ile başlamasın.",
      ipucu: "İkiye katlanınca 16 bitten taşıp 0 olan sayı hangisi?",
      tamam: (p) => p.a === 0x8000,
    },
  ],
  hesapla(p) {
    const a = sayi(p, "a");
    const iki = (a * 2) & 0xffff;
    const son = (iki + 1) & 0xffff;
    const kod = [
      `mov ax, ${nasmHex(a)}`,
      "call ikikat",
      "inc ax",
      "jmp son",
      "ikikat:",
      "add ax, ax",
      "ret",
      "son:",
      "nop",
    ];
    const { ek, bitir } = sahneci();
    const g = (
      ax: number,
      sp: number,
      yigin: boolean,
      h?: "yaz" | "oku",
    ): Parca[] => [
      {
        t: "yazmac",
        y: [
          { ad: "AX", v: ax },
          { ad: "SP", v: sp },
        ],
      },
      {
        t: "tablo",
        l: [
          {
            ad: "Yığın",
            s: ["Adres", "Değer", "Durum"],
            r: [
              ["FFFEh", "··", sp === 0xfffe ? "SP burada" : "başlangıç"],
              [
                "FFFCh",
                yigin ? "0106h" : "··",
                h === "yaz"
                  ? "dönüş adresi yazıldı"
                  : h === "oku"
                    ? "okundu, artık yığında değil"
                    : sp === 0xfffc
                      ? "SP burada"
                      : "boş",
              ],
            ],
            d: [sp === 0xfffe ? "etkin" : null, sp === 0xfffc ? "etkin" : null],
          },
        ],
      },
    ];
    ek(0, "AX hazırlanır. Yığın boştur.", g(a, 0xfffe, false));
    ek(
      1,
      "**CALL** iki iş yapar. Önce sıradaki komutun (inc ax) adresini, **0106h**’yi yığına koyar.",
      g(a, 0xfffc, true, "yaz"),
    );
    ek(
      [1, 4],
      "Sonra **ikikat** etiketine atlar. JMP’den farkı budur: nereye döneceğini bilir.",
      g(a, 0xfffc, true),
    );
    ek(
      5,
      `Yordam çalışır: AX kendisiyle toplanır, ${h4(iki)} olur.`,
      g(iki, 0xfffc, true),
    );
    ek(
      6,
      "**RET**, yığının tepesindeki 0106h’yi okuyup oraya döner. SP iki artar.",
      g(iki, 0xfffe, true, "oku"),
    );
    ek(
      2,
      `CALL’dan sonraki komut çalışır: AX = **${h4(son)}**.`,
      g(son, 0xfffe, true, "oku"),
    );
    ek(
      [3, 7],
      "**JMP son**, programın yordamın içine bir daha düşmesini önler. O zaman RET, yığında olmayan bir adres arardı.",
      g(son, 0xfffe, true, "oku"),
    );
    return { kod, adimlar: bitir({ kayit: { AX: son, SP: 0xfffe } }) };
  },
};

const gezinme: K = {
  ad: "Dizide gezinme",
  not: NOT,
  girdiler: [5, 12, 7, 20].map((v, i) => ({
    id: `d${i}`,
    ad: `${i}. eleman`,
    tur: "sayi" as const,
    v,
    min: 0,
    max: 60,
  })),
  tahmin: (p) => ({
    soru: "Sonda AL kaç olur? (onluk)",
    cevap: String([0, 1, 2, 3].reduce((t, i) => t + sayi(p, `d${i}`), 0)),
    neden: "SI her turda bir sonraki bayta geçer; dört eleman AL’de toplanır.",
  }),
  gorevler: [
    {
      metin: "Toplam 100 olsun.",
      ipucu: "Şu anki toplam 44.",
      tamam: (p) =>
        [0, 1, 2, 3].reduce((t, i) => t + sayi(p, `d${i}`), 0) === 100,
    },
    {
      metin:
        "Yalnız son eleman sıfırdan farklı olsun; toplam onun değeri olsun.",
      ipucu: "İlk üç elemanı 0 yap.",
      tamam: (p) => p.d0 === 0 && p.d1 === 0 && p.d2 === 0 && p.d3 !== 0,
    },
  ],
  hesapla(p) {
    const v = [0, 1, 2, 3].map((i) => sayi(p, `d${i}`));
    const kod = [
      "mov si, dizi",
      "mov cx, 4",
      "mov al, 0",
      "topla:",
      "add al, [si]",
      "inc si",
      "loop topla",
      "jmp son",
      `dizi: db ${v.join(", ")}`,
      "son:",
      "nop",
    ];
    const { ek, bitir } = sahneci();
    let t = 0;
    const g = (i: number, cx: number, oku = false): Parca[] => [
      {
        t: "sira",
        ad: "Bellekteki dizi (her eleman 1 bayt)",
        o: v.map((x, n) => ({
          v: x,
          alt: `dizi+${n}`,
          u: `e${n}`,
          rol: oku && n === i ? "kaynak" : null,
          not: n === i ? "SI" : undefined,
        })),
      },
      kutu(
        { ad: "SI", v: i ? `dizi+${i}` : "dizi" },
        { ad: "CX", v: cx },
        { ad: "AL", v: t, u: "al", rol: oku ? "hedef" : null },
      ),
    ];
    ek(
      [0, 1, 2, 8],
      "**dizi** etiketi ilk baytın adresidir. SI bu adresi, CX kalan eleman sayısını tutar.",
      g(0, 4),
    );
    v.forEach((x, i) => {
      t += x;
      ek(4, `**[si]** okunur: ${x}. AL = ${t}.`, g(i, 4 - i, true), {
        kaynak: `e${i}`,
        hedef: "al",
        yazi: String(x),
      });
      ek(
        [5, 6],
        i < 3
          ? "SI bir artar ve **sonraki baytı** gösterir. LOOP, CX’i azaltıp başa döner."
          : "SI dizinin **sonrasını** gösterir ama CX sıfır olduğu için okuma yapılmaz.",
        g(i + 1, 3 - i),
      );
    });
    ek(
      [7, 9],
      "**JMP son**, dizideki baytların komut sanılıp çalıştırılmasını önler. Eleman 2 bayt olsaydı SI her turda 2 artardı.",
      g(4, 0),
    );
    return { kod, adimlar: bitir({ kayit: { AL: t, CX: 0 } }) };
  },
};

const carpma: K = {
  ad: "MUL: 8 bitlik çarpma",
  not: NOT,
  girdiler: [bayt("x", "AL (0-255)", 25), bayt("y", "BL (0-255)", 20)],
  tahmin: (p) => ({
    soru: "Sonda AX kaç olur? (onluk)",
    cevap: String(sayi(p, "x") * sayi(p, "y")),
    neden:
      "MUL BL, AL ile BL’yi işaretsiz çarpar. Sonuç AX’e sığar. AL’ye sığmazsa CF ve OF 1 olur.",
  }),
  gorevler: [
    {
      metin: "Sonuç AL’ye sığsın (CF = 0) ama 200’den büyük olsun.",
      ipucu: "Çarpım 201 ile 255 arasında olmalı.",
      tamam: (p) =>
        sayi(p, "x") * sayi(p, "y") > 200 && sayi(p, "x") * sayi(p, "y") < 256,
    },
    {
      metin: "Sonuç tam 0100h olsun.",
      ipucu: "0100h = 256 = 16 × 16.",
      tamam: (p) => sayi(p, "x") * sayi(p, "y") === 256,
    },
  ],
  hesapla(p) {
    const [x, y] = [sayi(p, "x"), sayi(p, "y")];
    const r = x * y;
    const c = r > 255 ? 1 : 0;
    const b: Bayrak = { CF: c, OF: c, SF: null, ZF: null, AF: null, PF: null };
    const kod = [`mov al, ${x}`, `mov bl, ${y}`, "mul bl"];
    const { ek, bitir } = sahneci();
    ek(
      [0, 1],
      "MUL BL komutunda BL 8 bitlik olduğu için diğer çarpan **AL**’dir.",
      [
        kutu(
          { ad: "AL", v: x, rol: "kaynak" },
          { ad: "BL", v: y, rol: "kaynak" },
        ),
      ],
    );
    ek(
      2,
      `${x} × ${y} = **${r}**. İki baytın çarpımı 16 bite kadar çıkabilir; bu yüzden sonuç **AX**’e yazılır.`,
      [
        { t: "yazmac", y: [{ ad: "AX", v: r, rol: "hedef" }] },
        kutu({ ad: "AX (onluk)", v: r }),
      ],
    );
    ek(
      2,
      c
        ? "AH sıfır değil: sonuç AL’ye **sığmadı**. CF ve OF 1 olur."
        : "AH = 00h: sonuç AL’ye **sığdı**. CF ve OF 0 olur.",
      [
        { t: "yazmac", y: [{ ad: "AX", v: r, rol: "kaynak", yarim: "H" }] },
        bayrak(b),
      ],
    );
    ek(
      2,
      "Diğer bayraklar **tanımsızdır**. MUL’dan sonra sıfır mı diye bakmak için ZF’ye güvenme, ayrıca karşılaştır.",
      [bayrak(b)],
    );
    return { kod, adimlar: bitir({ kayit: { AX: r, ...b } }) };
  },
};

const bolme: K = {
  ad: "DIV: bölüm ve kalan",
  not: NOT,
  girdiler: [
    { id: "x", ad: "AX (0-9999)", tur: "sayi", v: 100, min: 0, max: 9999 },
    bayt("y", "BL (0-255)", 7),
  ],
  denetle: (p) =>
    p.y === 0
      ? "Sıfıra bölmede 8086 bölme hatası verir. Bölen 0 olamaz."
      : Math.floor(sayi(p, "x") / sayi(p, "y")) > 255
        ? "Bölüm 255’i aşıyor ve AL’ye sığmıyor. 8086 bölme hatası verirdi; böleni büyüt."
        : null,
  tahmin: (p) => ({
    soru: "Sonda AH kaç olur? (onluk)",
    cevap: String(sayi(p, "x") % sayi(p, "y")),
    neden: "DIV BL, AX’i BL’ye böler. Bölüm AL’ye, kalan AH’ye yazılır.",
  }),
  gorevler: [
    {
      metin: "Kalan 0 olsun, bölüm 10 olsun.",
      ipucu: "AX, BL’nin tam 10 katı olmalı.",
      tamam: (p) => sayi(p, "x") === sayi(p, "y") * 10,
    },
    {
      metin: "AL’ye sığan en büyük bölümü elde et (255).",
      ipucu: "BL = 1 iken AX kaç olmalı?",
      tamam: (p) => Math.floor(sayi(p, "x") / sayi(p, "y")) === 255,
    },
  ],
  hesapla(p) {
    const [x, y] = [sayi(p, "x"), sayi(p, "y")];
    const [q, r] = [Math.floor(x / y), x % y];
    const kod = [`mov ax, ${x}`, `mov bl, ${y}`, "div bl"];
    const { ek, bitir } = sahneci();
    ek(
      [0, 1],
      "Bölünen **AX**’in tamamıdır. AH’de eski bir değer kalırsa bölünen yanlış olur.",
      [
        { t: "yazmac", y: [{ ad: "AX", v: x, rol: "kaynak" }] },
        kutu({ ad: "AX (onluk)", v: x }, { ad: "BL", v: y }),
      ],
    );
    ek(
      2,
      `${x} ÷ ${y}: bölüm **${q}**, kalan **${r}**. Denetle: ${y} × ${q} + ${r} = ${x}.`,
      [kutu({ ad: "bölüm", v: q }, { ad: "kalan", v: r })],
    );
    ek(
      2,
      `Bölüm **AL**’ye, kalan **AH**’ye yazılır. AX artık bölünen değildir.`,
      [
        { t: "yazmac", y: [{ ad: "AX", v: (r << 8) | q, rol: "hedef" }] },
        kutu({ ad: "AL = bölüm", v: q }, { ad: "AH = kalan", v: r }),
      ],
    );
    ek(
      2,
      "Bölen 0 ise ya da bölüm 255’i aşarsa 8086 işlemi bitirmez, **bölme hatası** kesmesi oluşturur. Başarılı DIV işleminden sonra CF, OF, SF, ZF, AF ve PF tanımsızdır.",
      [bayrak({ CF: null, ZF: null, SF: null, OF: null, AF: null, PF: null })],
    );
    return { kod, adimlar: bitir({ kayit: { AL: q, AH: r, BL: y } }) };
  },
};

const port: K = {
  ad: "IN ve OUT ile sanal port",
  not: `${NOT} Portlar sanaldır; gerçek donanıma bağlanılmaz. Port numaraları bu örnek için seçildi.`,
  girdiler: [
    hx("g", "Düğme portundan (60h) gelen", 0x05, 2),
    hx("m", "Maske", 0x01, 2),
  ],
  tahmin: (p) => ({
    soru: "61h portuna ne gönderilir? (onaltılık, 2 basamak)",
    cevap: hex(sayi(p, "g") & sayi(p, "m"), 2),
    neden:
      "Okunan değer AND ile maskelenir; yalnız maskede 1 olan bitler gönderilir.",
  }),
  gorevler: [
    {
      metin: "Düğmelerin hepsi basılıyken (FFh) yalnız 2. bitin lambasını yak.",
      ipucu: "2. bitin değeri 4’tür.",
      tamam: (p) => p.g === 255 && p.m === 4,
    },
    {
      metin: "Düğme basılı olsa da bütün lambalar sönük kalsın.",
      ipucu: "Maske hangi bitleri geçiriyor?",
      tamam: (p) => p.g !== 0 && (sayi(p, "g") & sayi(p, "m")) === 0,
    },
  ],
  hesapla(p) {
    const [g0, m] = [sayi(p, "g"), sayi(p, "m")];
    const r = g0 & m;
    const kod = ["in al, 60h", `and al, ${nasmHex(m, 2)}`, "out 61h, al"];
    const { ek, bitir } = sahneci();
    const isik = (b: number | null, ad: string): Parca => ({
      t: "bit",
      ad,
      r: [
        {
          ad,
          b: b === null ? Array(8).fill(null) : bitler(b),
          tur: b === null ? "sonuc" : undefined,
        },
      ],
    });
    ek(
      [],
      "Port, işlemcinin dış aygıtlarla konuştuğu numaralı kapıdır. Bellek adresi değildir. Örnekte 60h düğmeleri, 61h lambaları gösterir.",
      [isik(g0, "60h düğme"), isik(null, "61h lamba")],
    );
    ek(
      0,
      `**IN** porttaki baytı AL’ye okur: ${h2(g0)}. IN yalnız AL ya da AX’e yazar.`,
      [isik(g0, "60h düğme"), kutu({ ad: "AL", v: h2(g0), rol: "hedef" })],
    );
    ek(
      1,
      `AND ile ilgilenilen bitler ayrılır: ${h2(g0)} AND ${h2(m)} = **${h2(r)}**.`,
      [
        {
          t: "bit",
          ad: "Maskeleme",
          r: [
            { ad: "AL", b: bitler(g0) },
            { ad: "maske", b: bitler(m) },
            { ad: "Sonuç", b: bitler(r), tur: "sonuc" },
          ],
        },
      ],
    );
    ek(
      2,
      `**OUT**, AL’yi 61h portuna gönderir. ${r ? "1 olan bitlerin lambası yanar." : "Hiçbir lamba yanmaz."} AL değişmez.`,
      [isik(r, "61h lamba"), kutu({ ad: "AL", v: h2(r), rol: "kaynak" })],
    );
    return {
      kod,
      adimlar: bitir({ kayit: { AL: r, "o:61h": r }, ilk: { "p:60h": g0 } }),
    };
  },
};

const blok: K = {
  ad: "REP MOVSB ile kopyalama",
  not: `${NOT} Adresler bu örnek için seçildi: kaynak 0200h, hedef 0210h.`,
  girdiler: [
    {
      id: "y",
      ad: "Yön",
      tur: "sec",
      v: "cld",
      sec: [
        ["cld", "CLD (ileri)"],
        ["std", "STD (geri)"],
      ],
    },
    { id: "n", ad: "CX (kaç bayt)", tur: "sayi", v: 3, min: 0, max: 4 },
  ],
  tahmin: (p) => ({
    soru: "Sonda DI kaç olur? (onaltılık, 4 basamak)",
    cevap: hex(blokSon(p), 4),
    neden:
      p.y === "cld"
        ? "Her kopyada SI ve DI birer artar; DI son yazılan yerin bir sonrasını gösterir."
        : "DF = 1 iken her kopyada SI ve DI birer azalır.",
  }),
  gorevler: [
    {
      metin: "Hiç bayt kopyalanmasın.",
      ipucu: "REP başlamadan önce neye bakar?",
      tamam: (p) => p.n === 0,
    },
    {
      metin: "Dört baytın hepsini sondan başa doğru kopyala.",
      ipucu: "Yön bayrağı 1, sayaç 4 olmalı.",
      tamam: (p) => p.y === "std" && p.n === 4,
    },
  ],
  hesapla(p) {
    const n = sayi(p, "n");
    const geri = p.y === "std";
    const v = [0x11, 0x22, 0x33, 0x44];
    const h: (number | null)[] = [0, 0, 0, 0];
    const kod = [
      "push ds",
      "pop es",
      `mov si, ${nasmHex(geri ? 0x203 : 0x200)}`,
      `mov di, ${nasmHex(geri ? 0x213 : 0x210)}`,
      `mov cx, ${n}`,
      String(p.y),
      "rep movsb",
    ];
    const { ek, bitir } = sahneci();
    let i = geri ? 3 : 0;
    const adim = geri ? -1 : 1;
    let kalan = n;
    const g = (son?: number): Parca[] => [
      {
        t: "sira",
        ad: "Kaynak (DS:SI)",
        o: v.map((x, k) => ({
          v: h2(x),
          alt: h4(0x200 + k),
          u: `k${k}`,
          rol: k === son ? "kaynak" : null,
          not: k === i ? "SI" : undefined,
        })),
      },
      {
        t: "sira",
        ad: "Hedef (ES:DI)",
        o: h.map((x, k) => ({
          v: x === null ? null : h2(x),
          alt: h4(0x210 + k),
          u: `h${k}`,
          rol: k === son ? "hedef" : null,
          not: k === i ? "DI" : undefined,
        })),
      },
      kutu({ ad: "CX", v: kalan }, { ad: "DF", v: geri ? 1 : 0 }),
    ];
    ek(
      [0, 1],
      "Kaynak **DS:SI**, hedef **ES:DI** ile bulunur. Burada ikisi aynı segmentte olduğu için DS, ES’ye kopyalanır.",
      g(),
    );
    ek(
      [2, 3, 4, 5],
      geri
        ? "**STD** yön bayrağını 1 yapar: kopya sondan başa gider. Bu yüzden SI ve DI **son** baytı gösterir."
        : "**CLD** yön bayrağını 0 yapar: kopya baştan sona gider. SI ve DI **ilk** baytı gösterir.",
      g(),
    );
    if (!n)
      ek(
        6,
        "**REP** önce CX’e bakar. CX zaten 0, bu yüzden hiçbir bayt kopyalanmaz. SI ve DI de değişmez.",
        g(),
      );
    for (; kalan > 0; ) {
      const k = i;
      h[k] = v[k] as number;
      kalan--;
      i += adim;
      ek(
        6,
        `${h2(v[k] as number)} kopyalanır. SI ve DI bir ${geri ? "azalır" : "artar"}, CX **${kalan}** olur.`,
        g(k),
        { kaynak: `k${k}`, hedef: `h${k}`, yazi: h2(v[k] as number) },
      );
    }
    ek(
      6,
      `Bitti: SI = ${h4(0x200 + i)}, DI = ${h4(0x210 + i)}. MOVSB **bayrakları değiştirmez**. ${geri ? "İş bitince **CLD** yazmak, sonraki kodu bu ayardan korur." : "MOVSW kullanılsaydı her adımda 2 bayt ilerlenirdi."}`,
      g(),
    );
    return {
      kod,
      adimlar: bitir({
        ilk: Object.fromEntries(v.map((x, k) => [`b:${0x200 + k}`, x])),
        kayit: {
          CX: 0,
          SI: 0x200 + i,
          DI: 0x210 + i,
          ...Object.fromEntries(h.map((x, k) => [`b:${0x210 + k}`, x])),
        },
      }),
    };
  },
};
function blokSon(p: Degerler) {
  const n = sayi(p, "n");
  return p.y === "std" ? 0x213 - n : 0x210 + n;
}

const tara: K = {
  ad: "REPNE SCASB ile arama",
  not: `${NOT} Dizi 0200h adresinde başlar.`,
  girdiler: [
    { id: "a", ad: "Aranan (AL)", tur: "sayi", v: 30, min: 0, max: 99 },
    ...[10, 20, 30, 40].map((v, i) => ({
      id: `d${i}`,
      ad: `${i}. eleman`,
      tur: "sayi" as const,
      v,
      min: 0,
      max: 99,
    })),
  ],
  tahmin: (p) => ({
    soru: "Kaç eleman karşılaştırılır?",
    cevap: String(taraSay(p)),
    neden: "REPNE, eşitlik bulununca (ZF = 1) ya da CX sıfırlanınca durur.",
  }),
  gorevler: [
    {
      metin: "Aranan sayı dizide olmasın.",
      ipucu: "AL’ye dizide bulunmayan bir sayı yaz.",
      tamam: (p) => [0, 1, 2, 3].every((i) => p[`d${i}`] !== p.a),
    },
    {
      metin: "Arama ilk karşılaştırmada bitsin.",
      ipucu: "Aranan sayı en başta olmalı.",
      tamam: (p) => p.d0 === p.a,
    },
  ],
  hesapla(p) {
    const a = sayi(p, "a");
    const v = [0, 1, 2, 3].map((i) => sayi(p, `d${i}`));
    const kod = [
      "push ds",
      "pop es",
      "mov di, 200h",
      "mov cx, 4",
      `mov al, ${a}`,
      "cld",
      "repne scasb",
    ];
    const { ek, bitir } = sahneci();
    const n = taraSay(p);
    const buldu = v[n - 1] === a;
    const g = (di: number, zf: number | null, bak?: number): Parca[] => [
      {
        t: "sira",
        ad: "Dizi (ES:DI)",
        o: v.map((x, i) => ({
          v: x,
          alt: h4(0x200 + i),
          rol: i === bak ? "kaynak" : null,
          not: i === di ? "DI" : undefined,
        })),
      },
      kutu(
        { ad: "AL (aranan)", v: a },
        { ad: "CX", v: 4 - di },
        { ad: "ZF", v: zf },
      ),
    ];
    ek(
      [0, 1, 2, 3, 4, 5],
      "**SCASB**, AL’yi ES:DI’daki baytla karşılaştırır. DI ilk elemanı, CX bakılacak en çok eleman sayısını tutar.",
      g(0, null),
    );
    for (let i = 0; i < n; i++) {
      const es = v[i] === a;
      ek(
        6,
        `${a} ile ${v[i]} karşılaştırılır: ${es ? "**eşit**, ZF = 1" : "eşit değil, ZF = 0"}. DI yine de bir artar, CX bir azalır.`,
        g(i + 1, es ? 1 : 0, i),
      );
    }
    ek(
      6,
      buldu
        ? `ZF = 1 olduğu için **REPNE durur**. DI bulunan yerin **bir sonrasını** gösterir; bulunan adres DI − 1 = ${h4(0x200 + n - 1)}.`
        : "CX sıfırlandı ve ZF hâlâ 0: sayı dizide **yok**.",
      g(n, buldu ? 1 : 0),
    );
    ek(
      6,
      "Bulundu mu sorusunu **ZF** yanıtlar, CX değil: sayı son elemanda bulunursa da CX sıfırdır. Bu yüzden ardından JE ya da JNE yazılır.",
      g(n, buldu ? 1 : 0),
    );
    return {
      kod,
      adimlar: bitir({
        ilk: Object.fromEntries(v.map((x, i) => [`b:${0x200 + i}`, x])),
        kayit: { AL: a, CX: 4 - n, DI: 0x200 + n, ZF: buldu ? 1 : 0 },
      }),
    };
  },
};
function taraSay(p: Degerler) {
  const i = [0, 1, 2, 3].findIndex((k) => p[`d${k}`] === p.a);
  return i < 0 ? 4 : i + 1;
}

export const ASM_EK = {
  axahal: parcaliYazmac,
  taban,
  sub,
  incdec: incDec,
  cmp,
  atlama,
  loop,
  bitmantik: bitMantik,
  kaydirma,
  adres,
  segment,
  cagri,
  gezinme,
  carpma,
  bolen: bolme,
  port,
  blok,
  tara,
};
