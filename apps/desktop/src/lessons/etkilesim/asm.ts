/** 8086 etkileşimli konuları (0.9.1). Birim testleri sonuçları 8086 simülatörüyle karşılaştırır. */
import { adimlayici, hex, type Konu, sayi } from "./tip.ts";

const NOT =
  "Hazır anlatım: değerleri PraxByte 8086 kurallarıyla hesaplar. Gerçek çalıştırma laboratuvardadır.";

/** NASM yazımı: harfle başlayan onaltılık sayının önüne 0 gelir. */
export const nasmHex = (n: number, hane = 4) => {
  const t = hex(n, hane);
  return `${/^[A-F]/.test(t) ? "0" : ""}${t}h`;
};

export interface MovDurumu {
  ax: number;
  bx: number;
  /** 0200h ve 0201h adresleri. */
  bellek: [number, number];
  kaynak: "AX" | "BX" | "AL" | null;
  hedef: "AX" | "BX" | "BH" | "bellek" | null;
}
const mov: Konu<MovDurumu> = {
  ad: "MOV ve yazmaçlar",
  not: `${NOT} Yazmaçların başta sıfır olduğu kabul edilir.`,
  girdiler: [
    {
      id: "v",
      ad: "AX’e yazılacak değer (onaltılık)",
      tur: "hex",
      v: 0x1234,
      hane: 4,
    },
  ],
  tahmin: (p) => ({
    soru: "Sonda BX kaç olur? (onaltılık, 4 basamak)",
    cevap: hex((sayi(p, "v") & 255) * 257, 4),
    neden:
      "Son komut yalnız BH’yi değiştirir. Oraya AL’nin değeri gelir, BL aynı kalır.",
  }),
  gorevler: [
    {
      metin: "Son komut BX’i değiştirmesin.",
      ipucu: "BH zaten AL ile aynıysa kopyalamak bir şeyi değiştirmez.",
      tamam: (p) => sayi(p, "v") >> 8 === (sayi(p, "v") & 255),
    },
    {
      metin: "AH sıfır olsun, AL sıfır olmasın.",
      ipucu: "AH, dört basamağın soldaki ikisidir.",
      tamam: (p) => sayi(p, "v") > 0 && sayi(p, "v") < 256,
    },
  ],
  hesapla(p) {
    const v = sayi(p, "v");
    const alt = v & 255;
    const ust = v >> 8;
    const [h, al, ah] = [hex(v, 4), hex(alt, 2), hex(ust, 2)];
    const d: MovDurumu = {
      ax: 0,
      bx: 0,
      bellek: [0, 0],
      kaynak: null,
      hedef: null,
    };
    const { adimlar, ek } = adimlayici(d);
    ek(
      [],
      "Yazmaç, işlemcinin içindeki küçük ve çok hızlı bir saklama yeridir. AX 16 bittir; üst yarısı AH, alt yarısı AL’dir.",
    );
    d.ax = v;
    d.hedef = "AX";
    ek(0, `**AX** yazmacına ${h}h yazılır: AH = ${ah}h, AL = ${al}h.`);
    d.bx = v;
    d.kaynak = "AX";
    d.hedef = "BX";
    ek(
      1,
      "Değer AX’ten BX’e **kopyalanır**. Komutun adı “taşı” (move) olsa da kaynak silinmez.",
      { kaynak: "AX", hedef: "BX", yazi: `${h}h` },
    );
    d.bellek = [alt, ust];
    d.kaynak = "BX";
    d.hedef = "bellek";
    ek(
      2,
      `BX belleğe yazılır. 8086 **düşük baytı önce** koyar: 0200h adresine ${al}h, 0201h adresine ${ah}h gider.`,
      { kaynak: "BX", hedef: "bellek", yazi: `${h}h` },
    );
    d.bx = alt * 257;
    d.kaynak = "AL";
    d.hedef = "BH";
    ek(
      3,
      `Yalnız **BH** yazılır ve AL’nin değerini (${al}h) alır. BL’ye dokunulmaz. MOV hiçbir bayrağı değiştirmez.`,
      { kaynak: "AL", hedef: "BH", yazi: `${al}h` },
    );
    return {
      kod: [
        `mov ax, ${nasmHex(v)}`,
        "mov bx, ax",
        "mov [200h], bx",
        "mov bh, al",
      ],
      adimlar,
    };
  },
};

export const BAYRAKLAR = ["CF", "ZF", "SF", "OF", "AF", "PF"] as const;
export interface AddDurumu {
  x: number;
  y: number;
  /** elde[i]: i. bite giren elde. */
  elde: number[];
  sonuc: number[];
  bit: number | null;
  bayrak: Record<(typeof BAYRAKLAR)[number], number> | null;
}
const isaretli = (n: number) => (n > 127 ? n - 256 : n);
const add: Konu<AddDurumu> = {
  ad: "ADD ve bayraklar",
  not: NOT,
  girdiler: [
    { id: "x", ad: "AL (0-255)", tur: "sayi", v: 200, min: 0, max: 255 },
    { id: "y", ad: "BL (0-255)", tur: "sayi", v: 100, min: 0, max: 255 },
  ],
  tahmin: (p) => ({
    soru: "Toplamdan sonra AL kaç olur? (onluk)",
    cevap: String((sayi(p, "x") + sayi(p, "y")) & 255),
    neden:
      "AL yalnız 8 bit tutar. Toplam 255’i aşarsa 256 düşer ve elde, CF bayrağına yazılır.",
  }),
  gorevler: [
    {
      metin: "Sonuç sıfır olsun ama elde taşsın (ZF = 1, CF = 1).",
      ipucu: "İki sayının toplamı tam 256 olmalı.",
      tamam: (p) => sayi(p, "x") + sayi(p, "y") === 256,
    },
    {
      metin: "Elde taşmasın ama işaretli taşma olsun (CF = 0, OF = 1).",
      ipucu: "İki pozitif işaretli sayının toplamı 127’yi aşmalı.",
      tamam: (p) =>
        sayi(p, "x") < 128 &&
        sayi(p, "y") < 128 &&
        sayi(p, "x") + sayi(p, "y") > 127,
    },
  ],
  hesapla(p) {
    const x = sayi(p, "x");
    const y = sayi(p, "y");
    const d: AddDurumu = {
      x,
      y,
      elde: [0],
      sonuc: [],
      bit: null,
      bayrak: null,
    };
    const { adimlar, ek } = adimlayici(d);
    ek(
      [0, 1],
      `AL = ${x} ve BL = ${y}. İşlemci bu sayıları sekizer bit olarak tutar.`,
    );
    let elde = 0;
    let uste = 0;
    let r = 0;
    for (let i = 0; i < 8; i++) {
      const a = (x >> i) & 1;
      const b = (y >> i) & 1;
      const t = a + b + elde;
      if (i === 7) uste = elde;
      d.bit = i;
      d.sonuc[i] = t & 1;
      r |= (t & 1) << i;
      ek(
        2,
        `${i}. bit: ${a} + ${b} + elde ${elde} = ${t}. Sonuca **${t & 1}** yazılır, ${t > 1 ? "**1 elde** kalır" : "elde kalmaz"}.`,
      );
      elde = t >> 1;
      d.elde[i + 1] = elde;
    }
    let bir = 0;
    for (let i = 0; i < 8; i++) bir += (r >> i) & 1;
    d.bit = null;
    const b = {
      CF: elde,
      ZF: r === 0 ? 1 : 0,
      SF: r >> 7,
      OF: elde ^ uste,
      AF: d.elde[4] ?? 0,
      PF: bir % 2 === 0 ? 1 : 0,
    };
    d.bayrak = b;
    ek(
      2,
      `AL = ${r} (${hex(r, 2)}h). ${b.CF ? `Gerçek toplam ${x + y}, 8 bite sığmadı: **CF = 1**.` : "Toplam 8 bite sığdı: **CF = 0**."} İşaretli okursan ${isaretli(x)} + ${isaretli(y)} = ${isaretli(x) + isaretli(y)}; bu değer −128 ile 127 arasına ${b.OF ? "sığmaz: **OF = 1**." : "sığar: **OF = 0**."}`,
    );
    return { kod: [`mov al, ${x}`, `mov bl, ${y}`, "add al, bl"], adimlar };
  },
};

export interface YiginDurumu {
  ax: number;
  bx: number;
  sp: number;
  bellek: Record<number, number>;
  kaynak: "AX" | "BX" | "yigin" | null;
  hedef: "AX" | "BX" | "yigin" | null;
}
const yigin: Konu<YiginDurumu> = {
  ad: "PUSH ve POP",
  not: `${NOT} SP’nin FFFEh ile başladığı kabul edilir.`,
  girdiler: [
    { id: "a", ad: "AX (onaltılık)", tur: "hex", v: 0x1111, hane: 4 },
    { id: "b", ad: "BX (onaltılık)", tur: "hex", v: 0x2222, hane: 4 },
  ],
  tahmin: (p) => ({
    soru: "Sonda AX kaç olur? (onaltılık, 4 basamak)",
    cevap: hex(sayi(p, "b"), 4),
    neden: "Yığından ilk çıkan, son giren değerdir. Son giren BX idi.",
  }),
  gorevler: [
    {
      metin: "Program bitince AX sıfır olsun, BX sıfır olmasın.",
      ipucu: "İki değer yer değiştiriyor.",
      tamam: (p) => p.b === 0 && p.a !== 0,
    },
    {
      metin: "Yer değiştirme olsa da yazmaçlar aynı görünsün.",
      ipucu: "İki yazmaçta aynı değer varsa ne olur?",
      tamam: (p) => p.a === p.b,
    },
  ],
  hesapla(p) {
    const a = sayi(p, "a");
    const b = sayi(p, "b");
    const [A, B] = [`${hex(a, 4)}h`, `${hex(b, 4)}h`];
    const d: YiginDurumu = {
      ax: a,
      bx: b,
      sp: 0xfffe,
      bellek: {},
      kaynak: null,
      hedef: null,
    };
    const { adimlar, ek } = adimlayici(d);
    ek(
      [0, 1],
      "Yığın (stack) belleğin bir bölümüdür. **SP** yazmacı en üstteki değerin adresini tutar ve yığın **aşağı** doğru büyür.",
    );
    d.sp = 0xfffc;
    d.bellek[d.sp] = a;
    d.kaynak = "AX";
    d.hedef = "yigin";
    ek(2, `SP iki azalır ve FFFCh olur, ${A} oraya yazılır. AX değişmez.`, {
      kaynak: "AX",
      hedef: "m65532",
      yazi: A,
    });
    d.sp = 0xfffa;
    d.bellek[d.sp] = b;
    d.kaynak = "BX";
    ek(
      3,
      `SP yine iki azalır: FFFAh. ${B} en üste konur. Tabak yığınındaki gibi **son konan en üstte** durur.`,
      { kaynak: "BX", hedef: "m65530", yazi: B },
    );
    d.ax = b;
    d.sp = 0xfffc;
    d.kaynak = "yigin";
    d.hedef = "AX";
    ek(
      4,
      `En üstteki ${B} okunup **AX**’e yazılır, sonra SP iki artar. Eski değer bellekte kalabilir ama artık yığının parçası değildir.`,
      { kaynak: "m65530", hedef: "AX", yazi: B },
    );
    d.bx = a;
    d.sp = 0xfffe;
    d.hedef = "BX";
    ek(
      5,
      `Sıradaki ${A} **BX**’e gelir ve SP başa döner. İki yazmacın değerleri **yer değiştirdi**.`,
      { kaynak: "m65532", hedef: "BX", yazi: A },
    );
    return {
      kod: [
        `mov ax, ${nasmHex(a)}`,
        `mov bx, ${nasmHex(b)}`,
        "push ax",
        "push bx",
        "pop ax",
        "pop bx",
      ],
      adimlar,
    };
  },
};

export const ASM_KONULARI = { mov, add, yigin };
