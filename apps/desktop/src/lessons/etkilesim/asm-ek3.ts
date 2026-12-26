/** 8086 etkileşimli konuları, dördüncü bölüm (0.9.4). Kod 8086 denetleyicisinde ve NASM’de sınanır. */
import { nasmHex } from "./asm.ts";
import {
  bayrak,
  bayt,
  bitler,
  cikar,
  h2,
  h4,
  hx,
  isr,
  kutu,
  NOT,
  temel,
} from "./asm-ek.ts";
import { not } from "./cpp-ek.ts";
import { konuYap, metinG, onay, sec, tam, yigin, yollar } from "./konuYap.ts";
import type { Hucre, Parca, Rol } from "./parca.ts";
import { type Degerler, hex, sayi } from "./tip.ts";

const S = sayi;
const yz = (...y: [string, number, Rol?][]): Parca => ({
  t: "yazmac",
  y: y.map(([ad, v, rol]) => ({ ad, v, rol })),
});
const bitP = (
  ad: string,
  ...r: [string, Hucre[], ("elde" | "sonuc")?][]
): Parca => ({ t: "bit", ad, r: r.map(([a, b, tur]) => ({ ad: a, b, tur })) });
const bel = (
  ad: string,
  bas: number,
  v: (number | null)[],
  rol: Partial<Record<number, Rol>> = {},
  n: Partial<Record<number, string>> = {},
): Parca => ({
  t: "sira",
  ad,
  o: v.map((x, i) => ({
    v: x === null ? "··" : h2(x),
    alt: h4(bas + i),
    rol: rol[i] ?? null,
    not: n[i],
  })),
});
const eh = (b: boolean) => (b ? "evet" : "hayır");
const topla8 = (x: number, y: number) => {
  const r = (x + y) & 255;
  const t = isr(x) + isr(y);
  return {
    r,
    b: {
      ZF: r === 0 ? 1 : 0,
      SF: r >> 7,
      PF: temel(r).PF ?? 0,
      CF: x + y > 255 ? 1 : 0,
      OF: t > 127 || t < -128 ? 1 : 0,
      AF: (x & 15) + (y & 15) > 15 ? 1 : 0,
    },
  };
};

const islemci = konuYap({
  ad: "İşlemci ile bellek arasında bir bayt",
  not: NOT,
  girdiler: [bayt("m", "Bellekteki sayı", 40), bayt("b", "Eklenen sayı", 2)],
  soru: "202h adresine hangi sayı yazılır? (onluk)",
  cevap: (p) => (S(p, "m") + S(p, "b")) & 255,
  neden:
    "Toplama bellekte değil işlemcide yapılır. Sonuç bir bayta sığmazsa 256 çıkarılmış hâli kalır.",
  gorev: [
    [
      "Bellekteki sayı değişmeden 202h’ye kopyalansın.",
      "Ekleme hiçbir şeyi değiştirmemeli.",
      (p) => p.b === 0,
    ],
    [
      "202h’ye 100 yazılsın.",
      "İki sayının toplamı 100 olmalı.",
      (p) => ((S(p, "m") + S(p, "b")) & 255) === 100,
    ],
  ],
  kod: (p) => ["mov al, [200h]", `add al, ${p.b}`, "mov [202h], al"],
  anlat(p, ek) {
    const [m, b] = [S(p, "m"), S(p, "b")];
    const r = (m + b) & 255;
    const g = (
      al: number | null,
      son: number | null,
      yol: string,
      k: string,
      h: string,
    ) => [
      yollar(
        "Veri şu an nerede?",
        ["bellek", "veri yolu", "yazmaç", "aritmetik birim"].map((x) => [
          x,
          x === yol ? "etkin" : null,
        ]),
      ),
      kutu({
        ad: "AL (işlemcide)",
        v: al,
        u: "al",
        rol: k === "al" ? "kaynak" : h === "al" ? "hedef" : null,
      }),
      bel("Bellek", 0x200, [m, null, son], {
        0: k === "m" ? "kaynak" : undefined,
        2: h === "s" ? "hedef" : undefined,
      }),
    ];
    ek(
      0,
      "**Bellek** programı ve veriyi saklar ama hesap yapmaz. **İşlemci** hesap yapar ama içinde çok az yer vardır.",
      g(null, null, "bellek", "", ""),
    );
    ek(
      0,
      `Sayı, **veri yolundan** geçip AL yazmacına gelir: ${m}. Bellekteki asıl yerinde durur; bu bir kopyadır.`,
      g(m, null, "veri yolu", "m", "al"),
    );
    ek(
      1,
      `Toplama işlemcinin **aritmetik biriminde** yapılır: ${m} + ${b} = ${m + b}.${m + b > 255 ? ` 8 bite sığmadı, AL’de ${r} kaldı.` : ""}`,
      g(r, null, "aritmetik birim", "", "al"),
    );
    ek(
      2,
      `Sonuç belleğe geri yazılır. Üç **komut**, yani küçük bir **program** çalıştı.`,
      g(r, r, "bellek", "al", "s"),
    );
    return { kayit: { AL: r, "b:514": r }, ilk: { "b:200h": m } };
  },
});

const yurutme = konuYap({
  ad: "IP sıradaki komutu gösterir",
  not: `${NOT} Programın 0100h adresine yerleştiği kabul edilir.`,
  girdiler: [
    tam("a", "AX’e yazılan", 7, 0, 99),
    onay("j", "INC’i JMP ile atla", false),
  ],
  soru: "Son komut bitince BX kaç olur?",
  cevap: (p) => S(p, "a") + (p.j ? 0 : 1),
  neden: (p) =>
    p.j
      ? "JMP, IP’yi doğrudan değiştirdi; INC hiç getirilmedi."
      : "Her komut bitince IP, komutun uzunluğu kadar artar ve sıradakini gösterir.",
  gorev: [
    [
      "BX, AX’e ilk yazılan sayıyla aynı olsun.",
      "INC çalışmamalı.",
      (p) => p.j === true,
    ],
    [
      "Bütün komutlar çalışsın ve BX 50 olsun.",
      "INC bir artıracak.",
      (p) => p.j === false && p.a === 49,
    ],
  ],
  kod: (p) => [
    `mov ax, ${p.a}`,
    ...(p.j ? ["jmp short devam"] : []),
    "inc ax",
    "devam:",
    "mov bx, ax",
  ],
  anlat(p, ek) {
    const a = S(p, "a");
    const kom: [string, number][] = [
      ["mov ax", 3],
      ...(p.j ? ([["jmp", 2]] as [string, number][]) : []),
      ["inc ax", 1],
      ["mov bx, ax", 2],
    ];
    let adr = 0x100;
    const l = kom.map(([k, n]) => {
      const x = { k, n, adr };
      adr += n;
      return x;
    });
    const g = (ip: number, ax: number, bx: number): Parca[] => [
      {
        t: "tablo",
        l: [
          {
            ad: "Bellekteki program",
            s: ["Adres", "Komut", "Bayt"],
            r: l.map((x) => [h4(x.adr), x.k, x.n]),
            d: l.map((x) =>
              x.adr === ip ? "etkin" : x.adr < ip ? "gecti" : null,
            ),
          },
        ],
      },
      yz(["IP", ip, "hedef"], ["AX", ax], ["BX", bx]),
    ];
    ek(
      0,
      "Program başlarken **IP = 0100h**: ilk komutun adresi. İşlemci her komutta aynı turu yapar: **getir, çöz, yürüt**.",
      g(0x100, 0, 0),
    );
    ek(
      0,
      "mov ax komutu 3 bayttır. Getirilince IP 3 artar; yürütme biterken IP zaten **sıradaki** komutu gösterir.",
      g(0x103, a, 0),
    );
    const s = p.j ? 0x106 : 0x104;
    if (p.j)
      ek(
        1,
        "**JMP** hesap yapmaz. IP’ye devam etiketinin adresini yazar: 0106h. Aradaki INC **getirilmez**.",
        g(0x106, a, 0),
      );
    else ek(1, "inc ax tek bayttır: IP bir artar.", g(0x104, a + 1, 0));
    const r = a + (p.j ? 0 : 1);
    ek(
      p.j ? 4 : 3,
      `mov bx, ax çalışır: BX = **${r}**. devam: etiketi bir komut değildir, yer kaplamaz.`,
      g(s + 2, r, r),
    );
    return { kayit: { AX: r, BX: r } };
  },
});

const SATIR: Record<
  string,
  { s: string; e: string; k: string; i: string[]; y: string; n: string }
> = {
  tam: {
    s: "bekle: mov ax, 5 ; baslangic",
    e: "bekle:",
    k: "mov",
    i: ["ax", "5"],
    y: "; baslangic",
    n: "Dört parçanın dördü de var.",
  },
  tek: {
    s: "inc cx",
    e: "",
    k: "inc",
    i: ["cx"],
    y: "",
    n: "INC tek işlenen alır.",
  },
  hic: {
    s: "cbw ; isareti yay",
    e: "",
    k: "cbw",
    i: [],
    y: "; isareti yay",
    n: "CBW’nin çalıştığı yazmaçlar bellidir (AL ve AX); işlenen yazılmaz.",
  },
  bellek: {
    s: "topla: add al, [bx+2]",
    e: "topla:",
    k: "add",
    i: ["al", "[bx+2]"],
    y: "",
    n: "[bx+2] tek işlenendir; içindeki + yeni işlenen başlatmaz.",
  },
};
const satirparca = konuYap({
  ad: "Satırı parçalarına ayır",
  not: NOT,
  girdiler: [
    sec(
      "s",
      "Satır",
      "tam",
      ...Object.entries(SATIR).map(([k, v]) => [k, v.s] as [string, string]),
    ),
  ],
  soru: "Bu komutun kaç işleneni var?",
  cevap: (p) => SATIR[String(p.s)]?.i.length ?? 0,
  neden: (p) => SATIR[String(p.s)]?.n ?? "",
  gorev: [
    [
      "İşleneni olmayan komutu bul.",
      "Komut adından sonra yalnız yorum var.",
      (p) => p.s === "hic",
    ],
    [
      "Etiketi olan ama yorumu olmayan satırı bul.",
      "İki nokta var, noktalı virgül yok.",
      (p) => p.s === "bellek",
    ],
  ],
  kod: (p) => [SATIR[String(p.s)]?.s ?? ""],
  anlat(p, ek) {
    const x = SATIR[String(p.s)] as (typeof SATIR)[string];
    const l: [string, string][] = [
      ["Etiket", x.e],
      ["Komut adı", x.k],
      ["İşlenenler", x.i.join("  ve  ")],
      ["Yorum", x.y],
    ];
    const g = (n: number) =>
      yollar(
        "Parçalar",
        l.map(([a, v], i) => [
          a,
          i < n ? (v ? "gecti" : "elendi") : i === n ? "etkin" : null,
          i <= n ? v || "yok" : undefined,
        ]),
      );
    ek(
      0,
      x.e
        ? `**${x.e}** bir etikettir. Bu satırın adresine ad verir; işlemci için komut değildir.`
        : "Baştaki sözcüğün ardında iki nokta yok: bu satırda **etiket yok**.",
      [g(0)],
    );
    ek(
      0,
      `**${x.k.toUpperCase()}** yapılacak işi söyler. Büyük ya da küçük harf fark etmez.`,
      [g(1)],
    );
    ek(
      0,
      x.i.length === 2
        ? `İşlenenler virgülle ayrılır. Önce **hedef** (${x.i[0]}), sonra **kaynak** (${x.i[1]}).`
        : x.n,
      [
        g(2),
        ...(x.i.length === 2
          ? [
              kutu(
                { ad: "hedef", v: x.i[0] ?? "", rol: "hedef" },
                { ad: "kaynak", v: x.i[1] ?? "", rol: "kaynak" },
              ),
            ]
          : []),
      ],
    );
    ek(
      0,
      x.y
        ? "Noktalı virgülden sonrası **yorumdur**; çevirici okumaz, makine koduna girmez."
        : "Yorum yok. Neden yazdığını sonradan hatırlamak için kısa bir yorum iyi olur.",
      [g(3)],
    );
    return {};
  },
});

export const ARAC: Record<string, { k: string[]; nerede: string; n: string }> =
  {
    yok: {
      k: ["mov al, 5", "add al, 3"],
      nerede: "yok",
      n: "AL = 8. Kod çevrildi ve beklenen sonucu verdi.",
    },
    yazim: {
      k: ["mvo al, 5", "add al, 3"],
      nerede: "cevirici",
      n: "MVO diye bir komut yok. Çevirici makine kodu üretmeden durur.",
    },
    boy: {
      k: ["mov al, bx", "add al, 3"],
      nerede: "cevirici",
      n: "8 bitlik hedefe 16 bitlik kaynak sığmaz. Bunu da çevirici söyler.",
    },
    mantik: {
      k: ["mov al, 5", "sub al, 3"],
      nerede: "izleme",
      n: "Kod geçerli ama toplama yerine çıkarma yazılmış. Yalnız sonucu izleyen biri fark eder.",
    },
  };
const iskelet = konuYap({
  ad: "Hatayı hangi araç gösterir?",
  not: `${NOT} Amaç: 5 ile 3’ü toplamak.`,
  girdiler: [
    sec(
      "h",
      "Kod",
      "boy",
      ["yok", "Hatasız"],
      ["yazim", "Yanlış komut adı"],
      ["boy", "Boyutlar uyuşmuyor"],
      ["mantik", "Yanlış işlem seçilmiş"],
    ),
  ],
  soru: "Hata nerede ortaya çıkar? (cevirici, izleme ya da yok)",
  cevap: (p) => ARAC[String(p.h)]?.nerede ?? "",
  neden: (p) => ARAC[String(p.h)]?.n ?? "",
  gorev: [
    [
      "Çeviricinin sorunsuz kabul ettiği yanlış programı bul.",
      "Sonuç yanlış ama yazım doğru.",
      (p) => p.h === "mantik",
    ],
    [
      "Komut adı yanlış olan kodu bul.",
      "MOV’un harfleri karışmış.",
      (p) => p.h === "yazim",
    ],
  ],
  kod: (p) => ARAC[String(p.h)]?.k ?? [],
  anlat(p, ek) {
    const a = ARAC[String(p.h)] as (typeof ARAC)[string];
    const dur = a.nerede === "cevirici";
    const g = (n: number) =>
      yollar("Koddan sonuca", [
        [
          "çevirici (NASM): metin → makine kodu",
          n > 0 && dur
            ? "elendi"
            : n > 1
              ? "gecti"
              : n === 1
                ? "gecti"
                : "etkin",
        ],
        [
          "çalıştırma: komutlar yürür",
          dur || n < 1 ? null : n === 1 ? "etkin" : "gecti",
        ],
        [
          "izleme: yazmaçlara bak",
          dur || n < 2 ? null : a.nerede === "izleme" ? "elendi" : "gecti",
        ],
      ]);
    ek(
      [0, 1],
      "Yazdığın metni işlemci anlamaz. **Çevirici** onu makine koduna dönüştürür ve yazım kurallarını denetler.",
      [g(0)],
    );
    const r = a.nerede === "izleme" ? 2 : 8;
    ek(
      p.h === "yok" || p.h === "mantik" ? [0, 1] : 0,
      dur
        ? `**Çevirici durdu.** ${a.n}`
        : "Çevirici hata bulmadı. Bu yalnız **yazımın** doğru olduğunu gösterir.",
      [g(1)],
    );
    ek(
      1,
      dur
        ? "Makine kodu oluşmadığı için çalıştırılacak bir şey yok. Önce iletiyi oku, satırı düzelt."
        : `Adım adım izle: AL = **${r}**, beklenen 8. ${r === 8 ? "Doğru." : a.n}`,
      [g(2), ...(dur ? [] : [yz(["AX", r])])],
    );
    return dur ? {} : { kayit: { AL: r } };
  },
});

const enAz = (v: number) => Math.max(1, v.toString(2).length);
const birim = konuYap({
  ad: "Bu değer kaç bite sığar?",
  not: NOT,
  girdiler: [tam("v", "Değer", 300, 0, 65535)],
  soru: "Değeri yazmak için en az kaç bit gerekir?",
  cevap: (p) => enAz(S(p, "v")),
  neden:
    "n bit ile 0’dan 2ⁿ − 1’e kadar sayılar yazılır. En soldaki 1’e kadar olan bitler gerekir.",
  gorev: [
    ["Bir bayta sığan en büyük değeri yaz.", "2⁸ − 1.", (p) => p.v === 255],
    [
      "Tam 9 bit gerektiren en küçük değeri bul.",
      "255’in bir fazlası.",
      (p) => p.v === 256,
    ],
  ],
  kod: (p) => [`mov ax, ${p.v}`],
  anlat(p, ek) {
    const v = S(p, "v");
    const n = enAz(v);
    const b = bitler(v, 16);
    ek(
      0,
      "**Bit** yalnız 0 ya da 1’dir. 16 bit bir **sözcük** eder; AX bir sözcük tutar.",
      [bitP("AX", ["AX", b])],
    );
    ek(
      0,
      `Baştaki sıfırlar değeri değiştirmez. En soldaki 1’den sağa **${n} bit** kalır.`,
      [
        bitP(
          "Gereken bitler",
          ["AX", b],
          ["gerekli", b.map((x, i) => (i >= 16 - n ? x : null)), "sonuc"],
        ),
      ],
    );
    ek(
      0,
      `${v <= 15 ? "4 bitlik **yarım bayta** (tek onaltılık basamak) bile sığar." : v <= 255 ? "Bir **bayta** (8 bit) sığar; AL yeterdi." : "Bir bayta **sığmaz** (en çok 255). Sözcük gerekir."}`,
      [
        yollar("Sığdığı birimler", [
          ["yarım bayt: 0-15", v <= 15 ? "gecti" : "elendi"],
          ["bayt: 0-255", v <= 255 ? "gecti" : "elendi"],
          ["sözcük: 0-65535", "gecti"],
        ]),
      ],
    );
    ek(0, "Sözcük iki bayttır: **AH** soldaki, **AL** sağdaki sekiz bit.", [
      bitP("İki bayt", ["AH", b.slice(0, 8)], ["AL", b.slice(8)]),
      kutu({ ad: "AH", v: h2(v >> 8) }, { ad: "AL", v: h2(v & 255) }),
    ]);
    return { kayit: { AX: v } };
  },
});

const MIS: Record<
  string,
  {
    op: string;
    m: (k: number) => number;
    f: (x: number, m: number) => number;
    a: string;
  }
> = {
  ac: {
    op: "or",
    m: (k) => 1 << k,
    f: (x, m) => x | m,
    a: "OR: maskede 1 olan bit **1 olur**, diğerleri aynı kalır.",
  },
  kapat: {
    op: "and",
    m: (k) => 255 ^ (1 << k),
    f: (x, m) => x & m,
    a: "AND: maskede 0 olan bit **0 olur**, diğerleri aynı kalır.",
  },
  cevir: {
    op: "xor",
    m: (k) => 1 << k,
    f: (x, m) => x ^ m,
    a: "XOR: maskede 1 olan bit **tersine döner**.",
  },
  oku: {
    op: "and",
    m: (k) => 1 << k,
    f: (x, m) => x & m,
    a: "AND: yalnız maskede 1 olan bit geçer; diğerleri 0 olur.",
  },
};
const maskeSon = (p: Degerler) => {
  const o = MIS[String(p.i)] as (typeof MIS)[string];
  return o.f(S(p, "x"), o.m(S(p, "k")));
};
const maske = konuYap({
  ad: "Tek bit için maske kur",
  not: NOT,
  girdiler: [
    hx("x", "AL", 0x5a, 2),
    tam("k", "Bit numarası (0 en sağda)", 2, 0, 7),
    sec(
      "i",
      "İstenen",
      "ac",
      ["ac", "Biti aç (1 yap)"],
      ["kapat", "Biti kapat (0 yap)"],
      ["cevir", "Biti çevir"],
      ["oku", "Yalnız biti oku"],
    ),
  ],
  soru: "AL kaç olur? (onaltılık, 2 basamak)",
  cevap: (p) => hex(maskeSon(p), 2),
  neden: (p) => (MIS[String(p.i)]?.a ?? "").replaceAll("**", ""),
  gorev: [
    [
      "Açma işlemi hiçbir şeyi değiştirmesin.",
      "Zaten 1 olan bir biti seç.",
      (p) => p.i === "ac" && maskeSon(p) === p.x,
    ],
    [
      "AL = FFh iken yalnız 7. biti kapat.",
      "Sonuç 7Fh olmalı.",
      (p) => p.x === 255 && p.i === "kapat" && p.k === 7,
    ],
  ],
  kod: (p) => {
    const o = MIS[String(p.i)] as (typeof MIS)[string];
    return [
      `mov al, ${nasmHex(S(p, "x"), 2)}`,
      `${o.op} al, ${nasmHex(o.m(S(p, "k")), 2)}`,
    ];
  },
  anlat(p, ek) {
    const o = MIS[String(p.i)] as (typeof MIS)[string];
    const [x, k] = [S(p, "x"), S(p, "k")];
    const m = o.m(k);
    const r = maskeSon(p);
    ek(0, `Hedef yalnız **${k}. bit**. Diğer yedi bite dokunmak istemiyoruz.`, [
      { ...bitP("AL", ["AL", bitler(x)]), e: k } as Parca,
    ]);
    ek(
      1,
      `Maske kur: ${p.i === "kapat" ? `hepsi 1, yalnız ${k}. bit 0` : `yalnız ${k}. bit 1`} → **${h2(m)}**.${p.i === "kapat" ? " Bu, açma maskesinin tersidir." : ` 2 üzeri ${k} = ${1 << k}.`}`,
      [
        {
          ...bitP("Maske", ["AL", bitler(x)], ["maske", bitler(m)]),
          e: k,
        } as Parca,
      ],
    );
    ek(1, o.a, [
      {
        ...bitP(
          o.op.toUpperCase(),
          ["AL", bitler(x)],
          ["maske", bitler(m)],
          ["sonuç", bitler(r), "sonuc"],
        ),
        e: k,
      } as Parca,
      ...(p.i === "oku"
        ? [
            bayrak({ ZF: r ? 0 : 1 }, ["ZF"]),
            not(r ? "Sonuç 0 değil: bit 1’miş." : "Sonuç 0: bit 0’mış."),
          ]
        : []),
    ]);
    return { kayit: { AL: r, ZF: r ? 0 : 1 } };
  },
});

const bpsp = konuYap({
  ad: "SP tepeyi, BP içini gösterir",
  not: NOT,
  girdiler: [
    hx("a", "İlk itilen (AX)", 0x1111),
    hx("b", "İkinci itilen (BX)", 0x2222),
    sec("o", "Okunan yer", "2", ["0", "[bp]"], ["2", "[bp+2]"]),
  ],
  soru: "DX kaç olur? (onaltılık, 4 basamak)",
  cevap: (p) => hex(S(p, p.o === "0" ? "b" : "a"), 4),
  neden:
    "Yığın aşağı doğru büyür. Son itilen [bp], bir önceki iki bayt yukarıda, [bp+2] adresindedir.",
  gorev: [
    [
      "Son itilen değeri oku.",
      "Tepedeki değerin uzaklığı 0’dır.",
      (p) => p.o === "0",
    ],
    [
      "İlk itilen değer 0ABCh olsun ve DX’e gelsin.",
      "İlk itilen daha yüksek adrestedir.",
      (p) => p.a === 0xabc && p.o === "2",
    ],
  ],
  kod: (p) => [
    `mov ax, ${nasmHex(S(p, "a"))}`,
    `mov bx, ${nasmHex(S(p, "b"))}`,
    "push ax",
    "push bx",
    "mov bp, sp",
    `mov dx, [bp${p.o === "0" ? "" : "+2"}]`,
  ],
  anlat(p, ek) {
    const [a, b] = [S(p, "a"), S(p, "b")];
    const g = (n: number, r = -1): Parca => ({
      t: "tablo",
      l: [
        {
          ad: "Yığın (yukarısı yüksek adres)",
          s: ["Adres", "Değer", ""],
          r: [
            ["FFFEh", "··", n === 0 ? "← SP" : ""],
            [
              "FFFCh",
              n > 0 ? h4(a) : "··",
              n === 1 ? "← SP" : r >= 0 ? "bp+2" : "",
            ],
            [
              "FFFAh",
              n > 1 ? h4(b) : "··",
              n === 2 ? (r >= 0 ? "← SP, BP" : "← SP") : "",
            ],
          ],
          d: [null, r === 2 ? "etkin" : null, r === 0 ? "etkin" : null],
        },
      ],
    });
    ek(
      [0, 1],
      "**SP** her zaman yığının tepesini gösterir. Yığın **aşağı** doğru büyür.",
      [g(0), yz(["SP", 0xfffe])],
    );
    ek(2, "PUSH önce SP’yi 2 azaltır, sonra değeri oraya yazar.", [
      g(1),
      yz(["SP", 0xfffc, "hedef"]),
    ]);
    ek(3, "İkinci değer daha düşük adrese gider.", [
      g(2),
      yz(["SP", 0xfffa, "hedef"]),
    ]);
    ek(
      4,
      "8086’da [sp] yazılamaz. Bu yüzden tepe adresi **BP**’ye kopyalanır.",
      [g(2, 9), yz(["SP", 0xfffa], ["BP", 0xfffa, "hedef"])],
    );
    const o = S(p, "o");
    const r = o ? a : b;
    ek(
      5,
      `[bp${o ? "+2" : ""}] = ${h4(0xfffa + o)} adresi okunur: **${h4(r)}**. POP’tan farkı: değer **yığında kalır**, SP değişmez.`,
      [g(2, o), yz(["DX", r, "hedef"], ["SP", 0xfffa])],
    );
    return { kayit: { DX: r, SP: 0xfffa, BP: 0xfffa } };
  },
});

const SEGM: Record<string, [string, string, number, string]> = {
  bx: ["mov al, [bx]", "DS", 0x11, "BX ile kurulan adres **DS** kullanır."],
  bp: [
    "mov al, [bp]",
    "SS",
    0x22,
    "BP ile kurulan adres **SS** kullanır; BP yığın için düşünülmüştür.",
  ],
  es: [
    "mov al, [es:bx]",
    "ES",
    0x33,
    "Önek, varsayılan segmentin yerine **ES** kullandırır.",
  ],
};
const segsec = konuYap({
  ad: "Hangi segment kullanılır?",
  not: `${NOT} Bellekte DS:0010h’de 11h, SS:0010h’de 22h, ES:0010h’de 33h durduğu kabul edilir.`,
  girdiler: [
    sec(
      "e",
      "Erişim",
      "bp",
      ...Object.entries(SEGM).map(([k, v]) => [k, v[0]] as [string, string]),
    ),
  ],
  soru: "AL kaç olur? (onaltılık, 2 basamak)",
  cevap: (p) => hex(SEGM[String(p.e)]?.[2] ?? 0, 2),
  neden: (p) => (SEGM[String(p.e)]?.[3] ?? "").replaceAll("**", ""),
  gorev: [
    [
      "Veri segmentinden oku.",
      "Varsayılanı DS olan yazmacı seç.",
      (p) => p.e === "bx",
    ],
    [
      "Varsayılanı değiştirerek 33h oku.",
      "Segment öneki kullan.",
      (p) => p.e === "es",
    ],
  ],
  kod: (p) => [
    "mov ax, 100h",
    "mov ds, ax",
    "mov ax, 200h",
    "mov ss, ax",
    "mov ax, 300h",
    "mov es, ax",
    "mov bx, 10h",
    "mov bp, 10h",
    SEGM[String(p.e)]?.[0] ?? "",
  ],
  anlat(p, ek) {
    const [k, sg, v, n] = SEGM[String(p.e)] as [string, string, number, string];
    const l: [string, number, number][] = [
      ["DS", 0x100, 0x11],
      ["SS", 0x200, 0x22],
      ["ES", 0x300, 0x33],
    ];
    const g = (e: string): Parca => ({
      t: "tablo",
      l: [
        {
          ad: "Aynı ofset, üç ayrı yer",
          s: ["Segment", "Değeri", "Fiziksel adres", "İçerik"],
          r: l.map(([a, s, c]) => [
            a,
            h4(s),
            `${hex(s * 16 + 0x10, 5)}h`,
            h2(c),
          ]),
          d: l.map(([a]) => (a === e ? "etkin" : null)),
        },
      ],
    });
    ek(
      [0, 1, 2, 3, 4, 5],
      "Üç segment yazmacına ayrı başlangıçlar yazıldı. Segmentlere doğrudan sayı yazılamadığı için AX aracı oldu.",
      [g("")],
    );
    ek(
      [6, 7],
      "BX ve BP’de **aynı ofset** var: 0010h. Yine de aynı yeri göstermeyebilirler.",
      [g(""), yz(["BX", 0x10], ["BP", 0x10])],
    );
    ek(8, n, [g(sg)]);
    ek(
      8,
      `Fiziksel adres = ${sg} × 10h + 10h. Oradan **${h2(v)}** okundu. Komutların kendisi ise her zaman **CS:IP**’den getirilir.`,
      [g(sg), kutu({ ad: k, v: h2(v), rol: "hedef" })],
    );
    return {
      kayit: { AL: v },
      ilk: { "b:1010h": 0x11, "b:2010h": 0x22, "b:3010h": 0x33 },
    };
  },
});

const BOY: Record<string, (v: number) => number> = {
  AL: (v) => 0x1200 | (v & 255),
  AH: (v) => ((v & 255) << 8) | 0x34,
  AX: (v) => v,
};
const boyaktar = konuYap({
  ad: "Yarıya mı, bütüne mi yazıyorsun?",
  not: NOT,
  girdiler: [
    sec(
      "h",
      "Hedef",
      "AL",
      ["AL", "AL (sağ bayt)"],
      ["AH", "AH (sol bayt)"],
      ["AX", "AX (iki bayt)"],
    ),
    bayt("v", "Yazılan", 9),
  ],
  soru: "AX kaç olur? (onaltılık, 4 basamak)",
  cevap: (p) => hex(BOY[String(p.h)]?.(S(p, "v")) ?? 0, 4),
  neden: (p) =>
    p.h === "AX"
      ? "AX’e yazmak 16 biti birden değiştirir; küçük sayının solu sıfırla dolar."
      : "Yalnız yazılan bayt değişir, öbür yarı eski değerini korur.",
  gorev: [
    [
      "AX tam 1200h olsun.",
      "Sağ baytı sıfırla.",
      (p) => p.h === "AL" && p.v === 0,
    ],
    [
      "AX = 0034h olsun.",
      "Yalnız sol bayt sıfırlanmalı (ya da bütüne 34h yaz).",
      (p) => BOY[String(p.h)]?.(S(p, "v")) === 0x34,
    ],
  ],
  kod: (p) => ["mov ax, 1234h", `mov ${String(p.h).toLowerCase()}, ${p.v}`],
  anlat(p, ek) {
    const [h, v] = [String(p.h), S(p, "v")];
    const r = BOY[h]?.(v) ?? 0;
    const g = (x: number, b: string[]) => [
      kutu(
        { ad: "AH", v: h2(x >> 8), rol: b.includes("AH") ? "hedef" : null },
        { ad: "AL", v: h2(x & 255), rol: b.includes("AL") ? "hedef" : null },
      ),
      bitP("AX", ["AX", bitler(x, 16)]),
    ];
    ek(
      0,
      "AX = 1234h. Sol yarısı AH = 12h, sağ yarısı AL = 34h. Bunlar üç ayrı yazmaç değil, **aynı 16 bitin** adlarıdır.",
      g(0x1234, []),
    );
    ek(
      1,
      h === "AX"
        ? `Hedef 16 bit. ${v} sayısı **${h4(v)}** olarak yazılır; soldaki sıfırlar da yazılır.`
        : `Hedef 8 bit. Yalnız **${h}** değişir.`,
      g(r, h === "AX" ? ["AH", "AL"] : [h]),
    );
    ek(
      1,
      h === "AX"
        ? "Eski 12h kayboldu."
        : `Diğer yarı (${h === "AL" ? "12h" : "34h"}) **korundu**. AX’in tamamını temizlemek istiyorsan yalnız AL’ye yazmak yetmez.`,
      [...g(r, []), yz(["AX", r])],
    );
    return { kayit: { AX: r } };
  },
});

export const MOVB: Record<
  string,
  { s: string; g: boolean; k: number; n: string; d: string }
> = {
  sabit: {
    s: "mov 5, ax",
    g: false,
    k: 0,
    n: "Sayı bir yer değildir; içine yazılamaz.",
    d: "mov ax, 5",
  },
  boy: {
    s: "mov ax, bl",
    g: false,
    k: 1,
    n: "Hedef 16, kaynak 8 bit.",
    d: "mov al, bl",
  },
  bellek: {
    s: "mov [200h], [202h]",
    g: false,
    k: 2,
    n: "Bir MOV en çok bir bellek işleneni alır.",
    d: "mov ax, [202h]  sonra  mov [200h], ax",
  },
  seg: {
    s: "mov ds, 100h",
    g: false,
    k: 3,
    n: "Segment yazmacına doğrudan sayı yazılamaz.",
    d: "mov ax, 100h  sonra  mov ds, ax",
  },
  ip: {
    s: "mov ip, ax",
    g: false,
    k: 4,
    n: "IP’yi MOV değil, atlama, çağrı ve dönüş komutları değiştirir.",
    d: "jmp ax",
  },
  gecerli: {
    s: "mov ds, ax",
    g: true,
    k: 5,
    n: "Yazmaçtan segment yazmacına aktarım geçerlidir.",
    d: "",
  },
};
const KURAL = [
  "Hedef bir yer mi?",
  "Boyutlar uyuşuyor mu?",
  "En çok bir bellek işleneni mi?",
  "Segmente sabit yazılmıyor mu?",
  "Hedef MOV ile yazılabilen bir yazmaç ya da bellek mi?",
];
const gecersizmov = konuYap({
  ad: "Bu MOV geçerli mi?",
  not: NOT,
  girdiler: [
    sec(
      "m",
      "Komut",
      "bellek",
      ...Object.entries(MOVB).map(([k, v]) => [k, v.s] as [string, string]),
    ),
  ],
  soru: "Bu komut geçerli mi? (evet/hayır)",
  cevap: (p) => eh(MOVB[String(p.m)]?.g ?? false),
  neden: (p) => MOVB[String(p.m)]?.n ?? "",
  gorev: [
    [
      "Beş sorudan da geçen komutu bul.",
      "Segment yazmacına yazmaçtan aktarım.",
      (p) => p.m === "gecerli",
    ],
    [
      "Sıradaki komutun adresini değiştirmeye çalışan satırı bul.",
      "IP bu adresi tutar.",
      (p) => p.m === "ip",
    ],
  ],
  kod: (p) => [MOVB[String(p.m)]?.s ?? ""],
  anlat(p, ek) {
    const m = MOVB[String(p.m)] as (typeof MOVB)[string];
    const g = (n: number) =>
      yollar(
        "Sırayla sor",
        KURAL.map((k, i) => [
          k,
          i < n ? "gecti" : i === n ? (i === m.k ? "elendi" : "etkin") : null,
          i < n ? "evet" : i === n && i === m.k ? "hayır" : undefined,
        ]),
      );
    const son = Math.min(m.k, 4);
    ek(0, "Çevirici bir MOV’u kabul etmeden önce bu beş soruyu sorar.", [
      g(-1),
    ]);
    for (let i = 0; i <= son; i++)
      ek(
        0,
        i === m.k ? `**${KURAL[i]}** Hayır. ${m.n}` : `**${KURAL[i]}** Evet.`,
        [g(i)],
      );
    ek(
      0,
      m.g
        ? "Bütün sorular geçti: komut **geçerli**."
        : `Komut geçersiz; çevirici makine kodu üretmez. Doğrusu: **${m.d}**`,
      [g(m.g ? 5 : son), ...(m.g ? [] : [not(m.d)])],
    );
    return {};
  },
});

const zincir = konuYap({
  ad: "Dört komut, dört bayrak sonucu",
  not: NOT,
  girdiler: [bayt("a", "a", 20), bayt("b", "b", 50)],
  soru: "AL sonunda kaç olur? (onaltılık, 2 basamak)",
  cevap: (p) => hex((S(p, "b") - S(p, "a") + 1) & 255, 2),
  neden:
    "SUB a − b’yi, NEG onun ters işaretlisi olan b − a’yı bulur. INC bir ekler.",
  gorev: [
    [
      "SUB’dan sonra ZF 1 olsun.",
      "Farkın sıfır olması gerekir.",
      (p) => p.a === p.b,
    ],
    [
      "Sonuç 0Bh (11) olsun.",
      "b, a’dan 10 büyük olmalı.",
      (p) => ((S(p, "b") - S(p, "a")) & 255) === 10,
    ],
  ],
  kod: (p) => [`mov al, ${p.a}`, `sub al, ${p.b}`, "neg al", "inc al"],
  anlat(p, ek) {
    const [a, b] = [S(p, "a"), S(p, "b")];
    const AD = ["CF", "ZF", "SF", "OF"];
    const s = cikar(a, b);
    const n = cikar(0, s.r);
    const i = topla8(n.r, 1);
    const ib = { ...i.b, CF: n.b.CF ?? 0 };
    const g = (al: number, f: Record<string, number | null> | null) => [
      kutu({ ad: "AL", v: h2(al), rol: "hedef", alt: `işaretli: ${isr(al)}` }),
      bayrak(f, AD),
    ];
    ek(
      0,
      "**MOV** hiçbir bayrağı değiştirmez. Bayraklar önceki işlemden nasıl kaldıysa öyledir.",
      g(a, null),
    );
    ek(
      1,
      `**SUB**: ${a} − ${b}. ${a < b ? "Çıkan daha büyük: ödünç alındı, **CF = 1**." : "Ödünç gerekmedi, CF = 0."}`,
      g(s.r, s.b),
    );
    ek(
      2,
      `**NEG**: 0 − ${h2(s.r)}. ${s.r ? "Değer 0 değildi, **CF = 1** olur." : "Değer 0’dı, CF = 0."}`,
      g(n.r, n.b),
    );
    ek(
      3,
      `**INC** bir ekler ama **CF’ye dokunmaz**: CF hâlâ NEG’den kalan ${n.b.CF}. ADD al, 1 yazsaydık CF yeniden hesaplanırdı.`,
      g(i.r, ib),
    );
    return { kayit: { AL: i.r, CF: ib.CF, ZF: ib.ZF, SF: ib.SF, OF: ib.OF } };
  },
});

const obebAdim = (a: number, b: number) => {
  const l: [number, number][] = [[a, b]];
  let [x, y] = [a, b];
  while (x !== y) {
    if (x > y) x -= y;
    else y -= x;
    l.push([x, y]);
  }
  return l;
};
const obeb = konuYap({
  ad: "Çıkararak ortak bölen bul",
  not: NOT,
  girdiler: [tam("a", "AX", 24, 1, 24), tam("b", "BX", 18, 1, 24)],
  soru: "En büyük ortak bölen kaçtır?",
  cevap: (p) => obebAdim(S(p, "a"), S(p, "b")).at(-1)?.[0] ?? 0,
  neden:
    "Büyükten küçüğü çıkarmak ortak bölenleri değiştirmez. İki sayı eşitlenince kalan, aranan sayıdır.",
  gorev: [
    [
      "Döngü hiç çıkarma yapmadan bitsin.",
      "İlk karşılaştırmada JE atlamalı.",
      (p) => p.a === p.b,
    ],
    [
      "İkisi de 1’den büyük olsun ama ortak bölen 1 çıksın.",
      "Aralarında asal iki sayı seç (8 ve 9 gibi).",
      (p) =>
        S(p, "a") > 1 &&
        S(p, "b") > 1 &&
        obebAdim(S(p, "a"), S(p, "b")).at(-1)?.[0] === 1,
    ],
  ],
  kod: (p) => [
    `mov ax, ${p.a}`,
    `mov bx, ${p.b}`,
    "tekrar:",
    "cmp ax, bx",
    "je bitti",
    "ja buyuk",
    "sub bx, ax",
    "jmp tekrar",
    "buyuk:",
    "sub ax, bx",
    "jmp tekrar",
    "bitti:",
    "nop",
  ],
  anlat(p, ek) {
    const l = obebAdim(S(p, "a"), S(p, "b"));
    ek(
      [0, 1],
      "Karar ve döngü birlikte çalışacak: **CMP** karşılaştırır, atlamalar yolu seçer.",
      [yz(["AX", S(p, "a")], ["BX", S(p, "b")])],
    );
    l.forEach(([x, y], i) => {
      const yol = yollar("CMP’den sonra", [
        ["eşit: bitti", x === y ? "gecti" : "elendi"],
        ["AX büyük: AX’ten çıkar", x > y ? "gecti" : x === y ? null : "elendi"],
        ["BX büyük: BX’ten çıkar", x < y ? "gecti" : null],
      ]);
      if (x === y)
        ek(
          [3, 4, 11],
          `${x} = ${y}: **JE** döngüden çıkarır. Ortak bölen **${x}**.`,
          [yz(["AX", x], ["BX", y]), yol],
        );
      else {
        const [nx, ny] = l[i + 1] as [number, number];
        ek(
          x > y ? [3, 5, 9, 10] : [3, 6, 7],
          x > y
            ? `${x} > ${y}: AX = ${x} − ${y} = **${nx}**, başa dön.`
            : `${x} < ${y}: BX = ${y} − ${x} = **${ny}**, başa dön.`,
          [
            yz(
              ["AX", nx, x > y ? "hedef" : undefined],
              ["BX", ny, x < y ? "hedef" : undefined],
            ),
            yol,
          ],
        );
      }
    });
    ek(
      12,
      `${l.length - 1} çıkarmada bitti. JA işaretsiz karşılaştırmadır; negatif sayı beklenseydi JG gerekirdi.`,
      [kutu({ ad: "ortak bölen", v: l.at(-1)?.[0] ?? 0, rol: "hedef" })],
    );
    return { kayit: { AX: l.at(-1)?.[0] ?? 0, BX: l.at(-1)?.[0] ?? 0 } };
  },
});

const veriyer = konuYap({
  ad: "Veriler bellekte nereye düşer?",
  not: `${NOT} İlk verinin 0200h’ye geldiği kabul edilir.`,
  girdiler: [
    hx("w", "kelime (DW)", 0x1234),
    tam("n", "bos: kaç bayt (TIMES)", 3, 0, 6),
  ],
  soru: "“son” etiketinin adresi nedir? (onaltılık, 4 basamak)",
  cevap: (p) => hex(0x203 + S(p, "n"), 4),
  neden:
    "DB bir, DW iki, TIMES n DB ise n bayt yer ayırır. Her etiket, kendinden öncekiler kadar ileridedir.",
  gorev: [
    [
      "“son” tam 0208h’ye gelsin.",
      "sayi 1, kelime 2 bayt tutuyor.",
      (p) => p.n === 5,
    ],
    [
      "202h adresindeki bayt FFh olsun.",
      "Sözcüğün büyük baytı daha yüksek adrestedir.",
      (p) => S(p, "w") >> 8 === 0xff,
    ],
  ],
  kod: (p) => [
    "mov al, [son]",
    "jmp bitti",
    "sayi db 5",
    `kelime dw ${nasmHex(S(p, "w"))}`,
    ...(p.n ? [`bos times ${p.n} db 0`] : ["; bos: yer ayrılmadı"]),
    "son db 7",
    "bitti:",
    "nop",
  ],
  anlat(p, ek) {
    const [w, n] = [S(p, "w"), S(p, "n")];
    const tum = [5, w & 255, w >> 8, ...Array(n).fill(0), 7];
    const g = (k: number, yeni: number[]) =>
      bel(
        "Bellek",
        0x200,
        tum.map((x, i) => (i < k ? x : null)),
        Object.fromEntries(yeni.map((i) => [i, "hedef"])),
        { 0: "sayi", 1: "kelime", ...(n ? { 3: "bos" } : {}), [3 + n]: "son" },
      );
    ek(
      2,
      "**DB** bir bayt ayırır ve içine 5 yazar. Etiket (sayi) bu baytın adresidir, değeri değil.",
      [g(1, [0])],
    );
    ek(
      3,
      `**DW** iki bayt ayırır. ${h4(w)} ters sırada durur: önce küçük bayt ${h2(w & 255)}, sonra ${h2(w >> 8)}.`,
      [g(3, [1, 2])],
    );
    ek(
      4,
      n
        ? `**TIMES ${n} DB 0**, aynı baytı ${n} kez yazar. Dizi için yer ayırmanın kısa yoludur.`
        : "0 bayt: hiç yer ayrılmadı.",
      [
        g(
          3 + n,
          Array.from({ length: n }, (_, i) => i + 3),
        ),
      ],
    );
    ek(
      [5, 0],
      `son = 0200h + 1 + 2 + ${n} = **${h4(0x203 + n)}**. [son] yazınca oradaki 7 okunur.`,
      [g(4 + n, [3 + n]), kutu({ ad: "AL", v: 7, rol: "hedef" })],
    );
    ek(
      1,
      "JMP, verilerin üzerinden atlar. Yoksa işlemci 5 baytını da **komut sanıp** yürütmeye çalışırdı.",
      [g(4 + n, [])],
    );
    return {
      kayit: {
        AL: 7,
        "b:513": w & 255,
        "b:514": w >> 8,
        [`b:${0x203 + n}`]: 7,
      },
    };
  },
});

const bellekmov = konuYap({
  ad: "byte mı, word mü?",
  not: `${NOT} Dört baytın başta FFh olduğu kabul edilir.`,
  girdiler: [
    sec("b", "Boyut", "word", ["byte", "byte"], ["word", "word"]),
    bayt("v", "Yazılan sayı", 5),
  ],
  soru: "202h adresindeki bayt kaç olur? (onaltılık, 2 basamak)",
  cevap: (p) => (p.b === "word" ? "00" : "FF"),
  neden:
    "word iki bayt yazar: küçük bayt 201h’ye, büyük bayt (küçük sayılarda 0) 202h’ye. byte yalnız 201h’yi değiştirir.",
  gorev: [
    [
      "Yanındaki bayta dokunmadan 201h’yi 0 yap.",
      "Yalnız bir bayt yaz.",
      (p) => p.b === "byte" && p.v === 0,
    ],
    [
      "İki bayt da değişsin, 201h’de 7 olsun.",
      "word seç.",
      (p) => p.b === "word" && p.v === 7,
    ],
  ],
  kod: (p) => [`mov ${p.b} [201h], ${p.v}`, "mov ax, [201h]", "mov [203h], al"],
  anlat(p, ek) {
    const v = S(p, "v");
    const w = p.b === "word";
    const m = [255, 255, 255, 255];
    ek(
      0,
      "Köşeli ayraç “bu **adresteki** yer” demektir. 5 sayısı tek başına boyutunu söylemez; bu yüzden **byte** ya da **word** yazılır.",
      [bel("Bellek", 0x200, m)],
    );
    m[1] = v;
    if (w) m[2] = 0;
    ek(
      0,
      w
        ? `İki bayt yazıldı. ${v} = ${h4(v)}: küçük bayt 201h’ye, **büyük bayt 00h 202h’ye**. Eski FFh kayboldu.`
        : "Tek bayt yazıldı; 202h **korundu**.",
      [
        bel(
          "Bellek",
          0x200,
          m,
          w ? { 1: "hedef", 2: "hedef" } : { 1: "hedef" },
        ),
      ],
    );
    const ax = ((m[2] ?? 0) << 8) | v;
    ek(
      1,
      `Burada boyut yazmaya gerek yok: **AX 16 bit** olduğundan iki bayt okunur. AX = ${h4(ax)}.`,
      [
        bel("Bellek", 0x200, m, { 1: "kaynak", 2: "kaynak" }),
        yz(["AX", ax, "hedef"]),
      ],
    );
    m[3] = v;
    ek(
      2,
      "Bellekten belleğe doğrudan MOV yoktur. Değer önce yazmaca geldi, şimdi **AL’den** 203h’ye gidiyor.",
      [bel("Bellek", 0x200, m, { 3: "hedef" }), yz(["AX", ax, "kaynak"])],
    );
    return {
      kayit: { AX: ax, "b:513": v, "b:514": m[2] ?? 0, "b:515": v },
      ilk: { "b:200h": 255, "b:201h": 255, "b:202h": 255, "b:203h": 255 },
    };
  },
});

const uzak = konuYap({
  ad: "LDS ve LES ile uzak işaretçi",
  not: NOT,
  girdiler: [
    sec(
      "k",
      "Komut",
      "les",
      ["lds", "LDS SI, [200h]"],
      ["les", "LES DI, [200h]"],
    ),
    hx("o", "Bellekteki ofset", 0x0010),
    hx("s", "Bellekteki segment", 0x2000),
  ],
  soru: (p) =>
    `${p.k === "lds" ? "DS" : "ES"} kaç olur? (onaltılık, 4 basamak)`,
  cevap: (p) => hex(S(p, "s"), 4),
  neden:
    "İlk sözcük ofsettir ve genel yazmaca, ikinci sözcük segmenttir ve segment yazmacına gider.",
  gorev: [
    [
      "Dizi komutlarının hedefi için ES:DI çiftini yükle; ofset 0 olsun.",
      "LES kullan.",
      (p) => p.k === "les" && p.o === 0,
    ],
    [
      "DS’yi de değiştiren komutu seç.",
      "Komutun ikinci harfine bak.",
      (p) => p.k === "lds",
    ],
  ],
  kod: (p) => [
    `mov word [200h], ${nasmHex(S(p, "o"))}`,
    `mov word [202h], ${nasmHex(S(p, "s"))}`,
    p.k === "lds" ? "lds si, [200h]" : "les di, [200h]",
  ],
  anlat(p, ek) {
    const [o, s] = [S(p, "o"), S(p, "s")];
    const [r, sg] = p.k === "lds" ? ["SI", "DS"] : ["DI", "ES"];
    const m = [o & 255, o >> 8, s & 255, s >> 8];
    const n = { 0: "ofset", 2: "segment" };
    ek(
      0,
      "Başka bir segmentteki veriyi göstermek için 16 bit yetmez. **Uzak işaretçi** dört bayttır; önce ofset yazılır.",
      [
        bel(
          "İşaretçi",
          0x200,
          [m[0] ?? 0, m[1] ?? 0, null, null],
          { 0: "hedef", 1: "hedef" },
          n,
        ),
      ],
    );
    ek(1, "Ardından segment yazılır.", [
      bel("İşaretçi", 0x200, m, { 2: "hedef", 3: "hedef" }, n),
    ]);
    ek(2, `Tek komut iki yazmaç doldurur. İlk sözcük: **${r} = ${h4(o)}**.`, [
      bel("İşaretçi", 0x200, m, { 0: "kaynak", 1: "kaynak" }, n),
      yz([r, o, "hedef"]),
    ]);
    ek(
      2,
      `İkinci sözcük: **${sg} = ${h4(s)}**. Artık ${sg}:${r}, ${hex((s * 16 + o) & 0xfffff, 5)}h fiziksel adresini gösterir.${sg === "DS" ? " Dikkat: DS değiştiği için [200h] artık **başka yeri** gösterir." : ""}`,
      [
        bel("İşaretçi", 0x200, m, { 2: "kaynak", 3: "kaynak" }, n),
        yz([r, o], [sg, s, "hedef"]),
      ],
    );
    return { kayit: { [r]: o, [sg]: s } };
  },
});

const ozyasm = konuYap({
  ad: "Kendini çağıran yordam ve yığın",
  not: NOT,
  girdiler: [tam("n", "BX (n)", 3, 0, 5)],
  soru: "AX kaç olur? (n + (n−1) + … + 1)",
  cevap: (p) => (S(p, "n") * (S(p, "n") + 1)) / 2,
  neden:
    "Her çağrı kendi BX değerini yığında saklar. Dönerken değerler tersten alınıp toplanır.",
  gorev: [
    [
      "Yordam kendini hiç çağırmasın.",
      "Durma koşulu ilk çağrıda sağlanmalı.",
      (p) => p.n === 0,
    ],
    ["AX 10 olsun.", "1 + 2 + 3 + 4.", (p) => p.n === 4],
  ],
  kod: (p) => [
    `mov bx, ${p.n}`,
    "mov ax, 0",
    "call topla",
    "jmp son",
    "topla:",
    "cmp bx, 0",
    "je don",
    "push bx",
    "dec bx",
    "call topla",
    "pop bx",
    "add ax, bx",
    "don:",
    "ret",
    "son:",
    "nop",
  ],
  anlat(p, ek) {
    const n = S(p, "n");
    const g = (k: number, ax: number, bx: number) => [
      yigin(
        "Saklanan BX değerleri (tepe üstte)",
        Array.from({ length: k }, (_, i) => [
          `BX`,
          String(n - k + 1 + i),
          i === 0 ? "etkin" : null,
        ]),
      ),
      yz(["AX", ax], ["BX", bx]),
    ];
    ek(
      [0, 1, 2],
      "Ana program yordamı bir kez çağırır. (Dönüş adresleri de yığındadır; burada yalnız saklanan BX’ler çizildi.)",
      g(0, 0, n),
    );
    for (let k = 1; k <= n; k++)
      ek(
        [5, 7, 8, 9],
        `BX = ${n - k + 1}, 0 değil. **PUSH** ile sakla, bir azalt, kendini yeniden çağır.`,
        g(k, 0, n - k),
      );
    ek(
      [5, 6, 13],
      "BX = 0: **durma koşulu**. Bu olmasaydı yığın dolana kadar çağrı sürerdi. İlk RET çalışır.",
      g(n, 0, 0),
    );
    let ax = 0;
    for (let k = n; k > 0; k--) {
      const v = n - k + 1;
      ax += v;
      ek(
        [10, 11, 13],
        `**POP** bu çağrının değerini geri verir: ${v}. AX = **${ax}**.`,
        g(k - 1, ax, v),
      );
    }
    ek(
      [3, 14],
      "Her PUSH’un bir POP’u vardı; yığın başlangıçtaki hâline döndü.",
      g(0, ax, n),
    );
    return { kayit: { AX: ax, BX: n, SP: 0xfffe } };
  },
});

const ALFABE = "[a-z]{1,8}";
const harfsay = konuYap({
  ad: "Yordam içinde metin tara",
  not: `${NOT} Metin 0200h’de durur ve 0 baytıyla biter.`,
  girdiler: [
    metinG(
      "m",
      "Metin",
      "kavak",
      8,
      ALFABE,
      "1-8 küçük harf (Türkçe karaktersiz) yaz.",
    ),
    sec("h", "Aranan harf", "a", ["a", "a"], ["k", "k"], ["e", "e"]),
  ],
  soru: "Harf kaç kez geçer? (CX)",
  cevap: (p) => [...String(p.m)].filter((c) => c === p.h).length,
  neden:
    "LODSB her turda bir baytı AL’ye alır. Eşitse CX artar; 0 baytı gelince döngü biter.",
  gorev: [
    [
      "Aranan harf hiç bulunmasın.",
      "Metinde olmayan bir harf seç.",
      (p) => !String(p.m).includes(String(p.h)),
    ],
    [
      "CX 4 olsun.",
      "Aynı harften dört tane yaz.",
      (p) => [...String(p.m)].filter((c) => c === p.h).length === 4,
    ],
  ],
  kod: (p) => [
    "cld",
    "mov si, 200h",
    "call say",
    "jmp son",
    "say:",
    "push si",
    "mov cx, 0",
    "sonraki:",
    "lodsb",
    "cmp al, 0",
    "je bitti",
    `cmp al, ${nasmHex(String(p.h).charCodeAt(0), 2)}`,
    "jne sonraki",
    "inc cx",
    "jmp sonraki",
    "bitti:",
    "pop si",
    "ret",
    "son:",
    "nop",
  ],
  anlat(p, ek) {
    const m = [...String(p.m)];
    const h = String(p.h);
    let cx = 0;
    const g = (i: number, si: number): Parca[] => [
      {
        t: "sira",
        ad: "Metin",
        o: [...m, "0"].map((v, k) => ({
          v,
          alt: h4(0x200 + k),
          rol: k === i ? ("kaynak" as const) : null,
          soluk: k < i,
        })),
      },
      yz(["SI", si], ["CX", cx, "hedef"]),
    ];
    ek(
      [0, 1, 2],
      "CLD ile yön ileri seçilir. SI metnin başını gösterir. İş **say** yordamındadır.",
      g(-1, 0x200),
    );
    ek(
      [5, 6],
      "Yordam SI’yı değiştirecek. Çağıranın değeri bozulmasın diye önce **yığına saklar**.",
      g(-1, 0x200),
    );
    m.forEach((c, i) => {
      const e = c === h;
      if (e) cx++;
      ek(
        e ? [8, 11, 13] : [8, 11, 12],
        `LODSB: AL = '${c}', SI bir artar. ${e ? `Aranan harf: CX = **${cx}**.` : "Aranan harf değil."}`,
        g(i, 0x201 + i),
      );
    });
    ek(
      [8, 9, 10],
      "AL = 0: metin bitti, döngüden çıkılır.",
      g(m.length, 0x201 + m.length),
    );
    ek(
      [16, 17],
      `**POP SI**: çağıran, SI’yı bıraktığı gibi bulur (0200h). Sonuç CX = **${cx}**.`,
      g(-1, 0x200),
    );
    return {
      kayit: { CX: cx, SI: 0x200, SP: 0xfffe },
      ilk: Object.fromEntries(
        [...m.map((c) => c.charCodeAt(0)), 0].map((v, i) => [
          `b:${0x200 + i}`,
          v,
        ]),
      ),
    };
  },
});

const ivt = konuYap({
  ad: "INT n: tablodan yordama",
  not: `${NOT} CS’nin 0 olduğu kabul edilir; yordam adresi örnektir.`,
  girdiler: [hx("n", "Kesme tipi (20-FF)", 0x60, 2)],
  denetle: (p) =>
    S(p, "n") < 0x20
      ? "00h-1Fh arası Intel’e ayrılmıştır; 20h ve üstünü seç."
      : null,
  soru: "İşlemci yordam adresini hangi ofsette arar? (onaltılık, 4 basamak)",
  cevap: (p) => hex(S(p, "n") * 4, 4),
  neden:
    "Tablodaki her giriş dört bayttır (IP ve CS). Bu yüzden giriş adresi tip × 4 olur.",
  gorev: [
    [
      "Girişi 0200h’de olan kesme tipini bul.",
      "200h ÷ 4.",
      (p) => p.n === 0x80,
    ],
    [
      "Tablonun son girişini kullan.",
      "256 giriş var; sıra 0’dan başlar.",
      (p) => p.n === 0xff,
    ],
  ],
  kod: (p) => [
    `mov word [${nasmHex(S(p, "n") * 4)}], yordam`,
    `mov word [${nasmHex(S(p, "n") * 4 + 2)}], cs`,
    `int ${nasmHex(S(p, "n"), 2)}`,
    "jmp son",
    "yordam:",
    "mov bx, sp",
    "iret",
    "son:",
    "nop",
  ],
  anlat(p, ek) {
    const n = S(p, "n");
    const a = n * 4;
    const tb: Parca = {
      t: "tablo",
      l: [
        {
          ad: "Kesme işaretçi tablosundaki giriş",
          s: ["Adres", "İçerik"],
          r: [
            [h4(a), "yordamın IP’si"],
            [h4(a + 2), "yordamın CS’si"],
          ],
        },
      ],
    };
    const y = (l: string[]) =>
      yigin(
        "Yığın (tepe üstte)",
        l.map((x, i) => [
          x,
          h4(0xfffc - 2 * (l.length - 1 - i)),
          i === 0 ? "etkin" : null,
        ]),
      );
    ek(
      [0, 1],
      `Belleğin ilk 1024 baytı **kesme işaretçi tablosudur**. Tip ${h2(n)} için giriş: ${h2(n)} × 4 = **${h4(a)}**. Önce kendi yordamımızı oraya yazarız.`,
      [tb],
    );
    ek(
      2,
      "**INT** önce FLAGS’i yığına koyar, sonra yeni kesme gelmesin diye IF ve TF’yi 0 yapar.",
      [y(["FLAGS"]), yz(["SP", 0xfffc])],
    );
    ek(
      2,
      "Ardından dönüş yerini saklar: CS ve IP. CALL’dan farkı, **bayrakların da** saklanmasıdır.",
      [y(["dönüş IP", "CS", "FLAGS"]), yz(["SP", 0xfff8])],
    );
    ek(
      [2, 4, 5],
      "Tablodaki adrese atlanır. Yordam çalışırken SP = FFF8h: altı bayt kullanılmış.",
      [tb, yz(["SP", 0xfff8], ["BX", 0xfff8, "hedef"])],
    );
    ek(
      6,
      "**IRET** üç değeri de geri alır. RET kullansaydık CS ve FLAGS yığında kalır, program bozulurdu.",
      [y([]), yz(["SP", 0xfffe])],
    );
    return { kayit: { BX: 0xfff8, SP: 0xfffe } };
  },
});

const into = konuYap({
  ad: "INTO: yalnız taşma varsa",
  not: `${NOT} INTO’nun girişi tip 4’tür: 4 × 4 = 10h.`,
  girdiler: [bayt("x", "AL", 100), bayt("y", "Eklenen", 50)],
  soru: "Taşma yordamı çalışır mı? (evet/hayır)",
  cevap: (p) => eh(topla8(S(p, "x"), S(p, "y")).b.OF === 1),
  neden:
    "INTO, OF bayrağına bakar. OF, sonuç işaretli 8 bitin −128…127 aralığına sığmazsa 1 olur.",
  gorev: [
    [
      "CF 1 olsun ama yordam çalışmasın.",
      "İşaretsiz taşsın, işaretli taşmasın: 255 (yani −1) ve 1 gibi.",
      (p) => {
        const t = topla8(S(p, "x"), S(p, "y")).b;
        return t.CF === 1 && t.OF === 0;
      },
    ],
    [
      "İki negatif sayıyı toplayıp yordamı çalıştır.",
      "128-255 arası baytlar işaretli okumada negatiftir.",
      (p) =>
        S(p, "x") > 127 &&
        S(p, "y") > 127 &&
        topla8(S(p, "x"), S(p, "y")).b.OF === 1,
    ],
  ],
  kod: (p) => [
    "mov word [10h], tasma",
    "mov word [12h], cs",
    "mov bl, 0",
    `mov al, ${p.x}`,
    `add al, ${p.y}`,
    "into",
    "jmp son",
    "tasma:",
    "mov bl, 1",
    "iret",
    "son:",
    "nop",
  ],
  anlat(p, ek) {
    const [x, y] = [S(p, "x"), S(p, "y")];
    const { r, b } = topla8(x, y);
    const o = b.OF === 1;
    ek([0, 1], "Önce taşma yordamının adresi tablonun 4. girişine yazılır.", [
      kutu({ ad: "0010h", v: "tasma" }, { ad: "0012h", v: "CS" }),
    ]);
    ek(
      4,
      `İşaretli okursak: ${isr(x)} + ${isr(y)} = **${isr(x) + isr(y)}**. ${o ? "Bu, −128…127’nin **dışında**: OF = 1." : "Aralıkta: OF = 0."}`,
      [
        kutu({ ad: "AL", v: h2(r), alt: `işaretli: ${isr(r)}`, rol: "hedef" }),
        bayrak(b, ["OF", "CF"]),
      ],
    );
    ek(
      5,
      o
        ? "**INTO**, OF = 1 gördü ve tip 4 kesmesini oluşturdu."
        : `**INTO**, OF = 0 gördü ve **hiçbir şey yapmadı**.${b.CF ? " CF’nin 1 olması onu ilgilendirmez." : ""}`,
      [
        yollar("INTO’nun kararı", [
          ["OF = 1 → tasma yordamı", o ? "gecti" : "elendi"],
          ["OF = 0 → sonraki komut", o ? "elendi" : "gecti"],
        ]),
      ],
    );
    if (o)
      ek(
        [8, 9],
        "Yordam BL’ye 1 yazdı ve IRET ile döndü. INT 4 yazsaydık taşma olmasa da çalışırdı.",
        [kutu({ ad: "BL", v: 1, rol: "hedef" })],
      );
    else
      ek([6, 10], "Program yordama uğramadan sürer. BL 0 kaldı.", [
        kutu({ ad: "BL", v: 0 }),
      ]);
    return { kayit: { AL: r, BL: o ? 1 : 0, SP: 0xfffe } };
  },
});

const HIZ: Record<string, [string, (b: number) => number]> = {
  "1": ["ikiye katla", (b) => (b * 2) & 0xffff],
  "2": ["sıfırla", () => 0],
  "9": ["tanımsız", (b) => b],
};
const hizmet = konuYap({
  ad: "Kendi hizmet kesmeni kur",
  not: `${NOT} 60h numarası ve hizmetler bu örneğe aittir; DOS ya da BIOS değildir.`,
  girdiler: [
    sec(
      "a",
      "AH (hizmet no)",
      "1",
      ["1", "1: BX’i ikiye katla"],
      ["2", "2: BX’i sıfırla"],
      ["9", "9: tanımsız"],
    ),
    tam("b", "BX", 21, 0, 999),
  ],
  soru: "BX kaç olur?",
  cevap: (p) => HIZ[String(p.a)]?.[1](S(p, "b")) ?? 0,
  neden:
    "Yordam AH’ye bakıp işi seçer. Tanımadığı numarada BX’e dokunmaz, yalnız AL’ye hata kodu yazar.",
  gorev: [
    [
      "Yordam “bilmiyorum” desin (AL = FFh).",
      "Tanımsız bir hizmet iste.",
      (p) => p.a === "9",
    ],
    ["BX 100 olsun.", "50’yi ikiye katlat.", (p) => p.a === "1" && p.b === 50],
  ],
  kod: (p) => [
    "mov word [180h], hizmet",
    "mov word [182h], cs",
    `mov ah, ${p.a}`,
    "mov al, 0",
    `mov bx, ${p.b}`,
    "int 60h",
    "jmp son",
    "hizmet:",
    "cmp ah, 1",
    "je katla",
    "cmp ah, 2",
    "je sifirla",
    "mov al, 0FFh",
    "iret",
    "katla:",
    "add bx, bx",
    "iret",
    "sifirla:",
    "mov bx, 0",
    "iret",
    "son:",
    "nop",
  ],
  anlat(p, ek) {
    const [a, b] = [String(p.a), S(p, "b")];
    const h = HIZ[a] as [string, (b: number) => number];
    const r = h[1](b);
    const g = (n: number) =>
      yollar("Yordamın seçimi", [
        ["AH = 1 → katla", n < 1 ? null : a === "1" ? "gecti" : "elendi"],
        [
          "AH = 2 → sıfırla",
          n < 1 || a === "1" ? null : a === "2" ? "gecti" : "elendi",
        ],
        ["hiçbiri → AL = FFh", n < 1 || a !== "9" ? null : "gecti"],
      ]);
    ek(
      [0, 1],
      "**INT** bir işlemci komutudur. Ama “60h ne yapar?” sorusunun yanıtını **o yordamı yazan** verir. DOS’un INT 21h’si de böyledir; bu ortamda DOS yoktur.",
      [kutu({ ad: "0180h", v: "hizmet" })],
    );
    ek(
      [2, 4, 5],
      `Çağıran isteği AH’ye (${a}), veriyi BX’e (${b}) koyar. Bu bir **anlaşmadır**.`,
      [yz(["AX", Number(a) << 8], ["BX", b]), g(0)],
    );
    ek(
      a === "1" ? [8, 9] : a === "2" ? [10, 11] : [8, 10, 12],
      a === "9"
        ? "Numara hiçbirine uymadı. Sessizce geçmek yerine **hata kodu** verilir."
        : `Numara uydu: **${h[0]}**.`,
      [g(1)],
    );
    ek(
      a === "1" ? [15, 16] : a === "2" ? [18, 19] : 13,
      `IRET ile dönülür. BX = **${r}**, AL = ${a === "9" ? "FFh" : "00h"}.`,
      [
        yz(
          ["AX", (Number(a) << 8) | (a === "9" ? 255 : 0)],
          ["BX", r, "hedef"],
        ),
      ],
    );
    return { kayit: { BX: r, AL: a === "9" ? 255 : 0, SP: 0xfffe } };
  },
});

const YK = ["AX", "CX", "DX", "BX", "SP", "BP", "SI", "DI"];
const modrm = (p: Degerler) =>
  0xc0 | (YK.indexOf(String(p.k)) << 3) | YK.indexOf(String(p.h));
const yzSec = (id: string, ad: string, v: string) =>
  sec(
    id,
    ad,
    v,
    ...(["AX", "BX", "CX", "DX", "SI", "DI", "BP"].map((x) => [x, x]) as [
      string,
      string,
    ][]),
  );
const makinekod = konuYap({
  ad: "Komutu iki bayta çevir",
  not: `${NOT} NASM’in seçtiği biçim gösterilir.`,
  girdiler: [
    sec("o", "Komut", "mov", ["mov", "MOV"], ["add", "ADD"]),
    yzSec("h", "Hedef", "AX"),
    yzSec("k", "Kaynak", "BX"),
  ],
  soru: "İkinci bayt (MOD-REG-R/M) kaçtır? (onaltılık, 2 basamak)",
  cevap: (p) => hex(modrm(p), 2),
  neden: "MOD = 11 (iki yazmaç), REG = kaynağın kodu, R/M = hedefin kodu.",
  gorev: [
    [
      "İkinci bayt C0h olsun.",
      "REG ve R/M bitlerinin hepsi 0 olmalı.",
      (p) => modrm(p) === 0xc0,
    ],
    [
      "ADD DI, BP komutunu kodla.",
      "Üç seçimi ayarla.",
      (p) => p.o === "add" && p.h === "DI" && p.k === "BP",
    ],
  ],
  kod: (p) => [
    `${p.o} ${String(p.h).toLowerCase()}, ${String(p.k).toLowerCase()}`,
  ],
  anlat(p, ek) {
    const op = p.o === "mov" ? 0x89 : 0x01;
    const m = modrm(p);
    const [r, rm] = [YK.indexOf(String(p.k)), YK.indexOf(String(p.h))];
    const b3 = (n: number) => bitler(n, 3).join("");
    const g = (n: number) =>
      kutu(
        { ad: "MOD", v: n > 0 ? "11" : null, rol: n === 1 ? "hedef" : null },
        { ad: "REG", v: n > 1 ? b3(r) : null, rol: n === 2 ? "hedef" : null },
        { ad: "R/M", v: n > 2 ? b3(rm) : null, rol: n === 3 ? "hedef" : null },
      );
    ek(
      0,
      `İlk bayt **işlem kodudur**: ${h2(op)}. Son iki biti D = 0 (REG kaynaktır) ve W = 1 (16 bit) anlamına gelir.`,
      [bitP("İlk bayt", ["işlem kodu", bitler(op)])],
    );
    ek(
      0,
      "İkinci baytın ilk iki biti **MOD**. 11, “iki işlenen de yazmaç” demektir; bellek yok.",
      [g(1)],
    );
    ek(
      0,
      `**REG** kaynağı söyler: ${p.k} = ${b3(r)}. Kodlar alfabe sırasında değildir: AX, CX, DX, BX, SP, BP, SI, DI.`,
      [g(2)],
    );
    ek(0, `**R/M** hedefi söyler: ${p.h} = ${b3(rm)}.`, [g(3)]);
    ek(
      0,
      `Birleştir: 11 ${b3(r)} ${b3(rm)} = **${h2(m)}**. İşlemcinin gördüğü: ${hex(op, 2)} ${hex(m, 2)}.`,
      [
        bitP("İkinci bayt", ["MOD-REG-R/M", bitler(m), "sonuc"]),
        not(`${hex(op, 2)} ${hex(m, 2)}`),
      ],
    );
    return {};
  },
});

export const SONRA: Record<
  string,
  { y: string; e: string[]; n: string; k: Record<string, number>; h: string }
> = {
  shl: {
    y: "shl ax, 3",
    e: ["mov ax, 5", "mov cl, 3", "shl ax, cl"],
    n: "8086’da kaydırma sayısı yalnız 1 ya da CL olabilir.",
    k: { AX: 40 },
    h: "80186",
  },
  push: {
    y: "push 5",
    e: ["mov ax, 5", "push ax", "pop bx"],
    n: "8086’da PUSH sabit sayı almaz.",
    k: { AX: 5, BX: 5 },
    h: "80186",
  },
  movzx: {
    y: "movzx ax, bl",
    e: ["mov bl, 200", "mov al, bl", "mov ah, 0"],
    n: "MOVZX yok; üst yarı elle sıfırlanır.",
    k: { AX: 200 },
    h: "80386",
  },
  eax: {
    y: "mov eax, 1",
    e: ["mov dx, 0", "mov ax, 1"],
    n: "32 bitlik yazmaç yok; değer DX:AX çiftinde tutulur.",
    k: { AX: 1, DX: 0 },
    h: "80386",
  },
};
const sonrax86 = konuYap({
  ad: "Yeni komutu 8086’ya çevir",
  not: NOT,
  girdiler: [
    sec(
      "y",
      "Sonraki işlemcinin komutu",
      "shl",
      ...Object.entries(SONRA).map(([k, v]) => [k, v.y] as [string, string]),
    ),
  ],
  soru: "Aynı iş 8086’da kaç komutla yazıldı? (değeri hazırlayan ilk satır dahil)",
  cevap: (p) => SONRA[String(p.y)]?.e.length ?? 0,
  neden: (p) => SONRA[String(p.y)]?.n ?? "",
  gorev: [
    [
      "32 bitlik değerin iki yazmaca bölündüğü örneği bul.",
      "DX:AX çifti.",
      (p) => p.y === "eax",
    ],
    [
      "Üst baytın elle sıfırlandığı örneği bul.",
      "Adı “sıfırla genişlet” anlamına gelir.",
      (p) => p.y === "movzx",
    ],
  ],
  kod: (p) => {
    const s = SONRA[String(p.y)] as (typeof SONRA)[string];
    return [`; ${s.y}   (${s.h} ve sonrası)`, ...s.e];
  },
  anlat(p, ek) {
    const s = SONRA[String(p.y)] as (typeof SONRA)[string];
    ek(
      0,
      `**${s.y}** bugünkü işlemcilerde çalışır ama 8086 1978’de çıktığında yoktu; ${s.h} ile geldi. CPU 8086 yönergesi olunca NASM bunu **reddeder**.`,
      [
        yollar("Hangi işlemci tanır?", [
          ["8086", "elendi", "tanımaz"],
          [`${s.h} ve sonrası`, "gecti", "tanır"],
        ]),
      ],
    );
    ek(
      s.e.map((_, i) => i + 1),
      `${s.n} Aynı iş temel komutlarla yazılır.`,
      [not(s.e.join("\n"))],
    );
    ek(
      s.e.length,
      "Sonuç aynıdır. Fark: kod biraz uzar ve bir yardımcı yazmaç değişebilir.",
      [yz(...Object.entries(s.k).map(([a, v]) => [a, v] as [string, number]))],
    );
    return { kayit: s.k };
  },
});

const equ = konuYap({
  ad: "EQU: yer kaplamayan ad",
  not: NOT,
  girdiler: [
    tam("n", "ADET EQU", 4, 1, 8),
    onay("d", "Bir de “adet DB” tanımla", false),
  ],
  soru: "Tanımlar bellekte toplam kaç bayt yer kaplar?",
  cevap: (p) => (p.d ? 1 : 0),
  neden: (p) =>
    p.d
      ? "DB bir bayt ayırır. EQU ise yer ayırmaz; yalnız çeviri sırasında kullanılır."
      : "EQU yalnız çeviriciye verilen bir addır; makine kodunda sayı olarak görünür, veri olarak yer tutmaz.",
  gorev: [
    ["AX 36 olsun.", "1’den 8’e kadar toplam.", (p) => p.n === 8],
    [
      "Bellekte gerçekten bir bayt ayrılsın.",
      "DB kullan.",
      (p) => p.d === true,
    ],
  ],
  kod: (p) => [
    "org 100h",
    `ADET equ ${p.n}`,
    "mov cx, ADET",
    "mov ax, 0",
    "tekrar:",
    "add ax, cx",
    "loop tekrar",
    ...(p.d ? ["jmp son", `adet db ${p.n}`, "son:", "nop"] : []),
  ],
  anlat(p, ek) {
    const n = S(p, "n");
    const t = (n * (n + 1)) / 2;
    ek(
      0,
      "**ORG 100h** bir komut değildir. Çeviriciye “adresleri 100h’den başlat” der; işlemci onu görmez.",
      [
        yollar("Kim okur?", [
          ["çevirici", "gecti"],
          ["işlemci", "elendi"],
        ]),
      ],
    );
    ek(1, `**EQU** ${n} sayısına ad verir. Bellekte **yer ayrılmaz**.`, [
      kutu({ ad: "ADET", v: n, alt: "yalnız çeviride var" }),
    ]);
    ek(
      2,
      `Çevirici ADET yazan yere ${n} koyar. Makine kodunda komut **mov cx, ${n}** olur. Sayıyı değiştirmek için tek satır yeter.`,
      [yz(["CX", n, "hedef"])],
    );
    ek([5, 6], `Döngü ${n} kez döner: AX = **${t}**.`, [
      yz(["AX", t, "hedef"], ["CX", 0]),
    ]);
    if (p.d)
      ek(
        [7, 8],
        `**DB** ise bellekte gerçek bir bayt ayırır. Program çalışırken **değişebilir**; EQU değişemez. Adlardaki büyük-küçük harf NASM için farklıdır.`,
        [kutu({ ad: "adet (bellekte)", v: n, rol: "hedef" })],
      );
    return { kayit: { AX: t, CX: 0 } };
  },
});

/** Tablo 2-21 saat değerleri (a17 dersindeki kaynakla aynı). */
const SAAT: Record<string, (k: number) => [string[], number]> = {
  tek: (k) => [Array(k).fill("shl ax, 1"), 2 * k],
  cl: (k) => [[`mov cl, ${k}`, "shl ax, cl"], 4 + 8 + 4 * k],
  mul: (k) => [[`mov bx, ${2 ** k}`, "mul bx"], 4 + 118],
};
const sure = konuYap({
  ad: "Aynı çarpma, üç hız",
  not: `${NOT} Saat sayıları Intel’in 8086 tablosundandır (Tablo 2-21); MUL için en iyi durum alındı. Ölçüm değildir.`,
  girdiler: [
    sec(
      "y",
      "Yöntem",
      "mul",
      ["tek", "SHL AX, 1 yinele"],
      ["cl", "SHL AX, CL"],
      ["mul", "MUL BX"],
    ),
    tam("k", "2’nin kuvveti (k)", 3, 1, 5),
  ],
  soru: "Çarpma bölümü toplam kaç saat sürer?",
  cevap: (p) => SAAT[String(p.y)]?.(S(p, "k"))[1] ?? 0,
  neden:
    "SHL yazmaç,1: 2 saat. MOV yazmaç,sabit: 4. SHL yazmaç,CL: 8 + 4k. 16 bitlik MUL: en az 118.",
  gorev: [
    [
      "8 ile çarpmayı 6 saatte yap.",
      "Üç kez 2 saat.",
      (p) => p.y === "tek" && p.k === 3,
    ],
    [
      "CL ile kaydırmayı 32 saatte yap.",
      "4 + 8 + 4k = 32.",
      (p) => p.y === "cl" && p.k === 5,
    ],
  ],
  kod: (p) => ["mov ax, 7", ...(SAAT[String(p.y)]?.(S(p, "k"))[0] ?? [])],
  anlat(p, ek) {
    const k = S(p, "k");
    const [kod, s] = SAAT[String(p.y)]?.(k) ?? [[], 0];
    const r = 7 * 2 ** k;
    const l = Object.entries(SAAT).map(
      ([a, f]) => [a, f(k)[1]] as [string, number],
    );
    ek(0, `Amaç: 7 × ${2 ** k}. Bütün yöntemler aynı sonucu verir.`, [
      yz(["AX", 7]),
    ]);
    ek(
      kod.map((_, i) => i + 1),
      `Bu yöntem **${s} saat** sürer. 5 MHz’te bir saat 200 nanosaniyedir: yaklaşık ${(s * 0.2).toFixed(1)} mikrosaniye.`,
      [yz(["AX", r, "hedef"]), kutu({ ad: "saat", v: s })],
    );
    ek(
      kod.length,
      "Üçünü yan yana koy. Kaydırma yalnız **2’nin kuvvetleri** için çalışır; 10 ile çarpmak için iki kaydırma ve bir toplama gerekir.",
      [
        {
          t: "cubuk",
          ad: "Saat sayısı (kısa olan hızlı)",
          o: l.map(([a, v]) => ({
            ad:
              { tek: "SHL AX, 1", cl: "SHL AX, CL", mul: "MUL BX (en az)" }[
                a
              ] ?? a,
            v,
            e: a === p.y,
          })),
        },
      ],
    );
    return { kayit: { AX: r } };
  },
});

const duzelt = konuYap({
  ad: "AAM ve AAD ile basamak ayır, birleştir",
  not: NOT,
  girdiler: [
    sec(
      "k",
      "Komut",
      "aam",
      ["aam", "AAM (sayıyı basamaklara ayır)"],
      ["aad", "AAD (basamakları birleştir)"],
    ),
    tam("v", "Sayı", 47, 0, 99),
  ],
  soru: "AX kaç olur? (onaltılık, 4 basamak)",
  cevap: (p) => {
    const v = S(p, "v");
    return hex(p.k === "aam" ? (Math.floor(v / 10) << 8) | (v % 10) : v, 4);
  },
  neden: "AAM: AH = AL ÷ 10, AL = kalan. AAD: AL = AH × 10 + AL, AH = 0.",
  gorev: [
    [
      "AAM’den sonra AH ile AL eşit olsun.",
      "İki basamağı aynı olan sayı (0 da olur).",
      (p) => p.k === "aam" && Math.floor(S(p, "v") / 10) === S(p, "v") % 10,
    ],
    ["AAD ile AL = 63h yap.", "63h = 99.", (p) => p.k === "aad" && p.v === 99],
  ],
  kod: (p) => {
    const v = S(p, "v");
    return p.k === "aam"
      ? [`mov ax, ${v}`, "aam"]
      : [`mov ax, ${nasmHex((Math.floor(v / 10) << 8) | (v % 10))}`, "aad"];
  },
  anlat(p, ek) {
    const v = S(p, "v");
    const [o, b] = [Math.floor(v / 10), v % 10];
    const m = p.k === "aam";
    const ik = (o << 8) | b;
    const r = m ? ik : v;
    ek(
      0,
      m
        ? `AL = ${v} (${h2(v)}). Ekrana yazmak için onluk basamakları **ayrı ayrı** gerekir, ama yazmaçta sayı ikilik durur.`
        : `Basamaklar ayrı duruyor: AH = ${o}, AL = ${b}. Hesap yapmak için tek sayı gerekir.`,
      [kutu({ ad: "AH", v: m ? 0 : o }, { ad: "AL", v: m ? v : b })],
    );
    ek(
      1,
      m
        ? `AAM, AL’yi 10’a böler: ${v} ÷ 10 = **${o}**, kalan **${b}**.`
        : `AAD: ${o} × 10 + ${b} = **${v}**.`,
      [
        kutu(
          { ad: "AH", v: m ? o : 0, rol: "hedef" },
          { ad: "AL", v: m ? b : v, rol: "hedef" },
        ),
      ],
    );
    ek(
      1,
      `ZF, SF ve PF sonuca göre ayarlanır. CF, OF ve AF ise **tanımsızdır**; onlara bakan kod yazma. ${m ? "AAM genellikle MUL’dan **sonra**" : "AAD ise DIV’den **önce**"} kullanılır.`,
      [
        yz(["AX", r]),
        bayrak({ ...temel(r & 255), CF: null, OF: null, AF: null }, [
          "ZF",
          "SF",
          "PF",
          "CF",
          "OF",
          "AF",
        ]),
      ],
    );
    return {
      kayit: {
        AX: r,
        ZF: temel(r & 255).ZF ?? 0,
        SF: temel(r & 255).SF ?? 0,
        CF: null,
        OF: null,
        AF: null,
      },
    };
  },
});

const cfSon = (p: Degerler) =>
  ({ clc: 0, stc: 1, cmc: p.c ? 0 : 1 })[String(p.k)] ?? 0;
const lahf = konuYap({
  ad: "CF’yi elle kur, AH’ye taşı",
  not: NOT,
  girdiler: [
    onay("c", "CF başta 1", true),
    sec("k", "Komut", "cmc", ["clc", "CLC"], ["stc", "STC"], ["cmc", "CMC"]),
    bayt("x", "Karşılaştırılan AL (5 ile)", 5),
  ],
  soru: "Komuttan sonra CF kaç olur?",
  cevap: cfSon,
  neden:
    "CLC 0 yapar, STC 1 yapar, CMC tersine çevirir. Üçü de başka bayrağa dokunmaz.",
  gorev: [
    [
      "Başta CF = 0 iken tek komutla 1 yap; ama STC kullanma.",
      "Tersine çevir.",
      (p) => p.c === false && p.k === "cmc",
    ],
    [
      "ZF 0 olsun ve CF 0’da kalsın.",
      "AL, 5’ten farklı olmalı.",
      (p) => p.x !== 5 && cfSon(p) === 0,
    ],
  ],
  kod: (p) => [
    `mov al, ${p.x}`,
    "cmp al, 5",
    p.c ? "stc" : "clc",
    String(p.k),
    "lahf",
  ],
  anlat(p, ek) {
    const f = cikar(S(p, "x"), 5).b;
    const g = (cf: number) =>
      bayrak(
        { SF: f.SF ?? 0, ZF: f.ZF ?? 0, AF: f.AF ?? 0, PF: f.PF ?? 0, CF: cf },
        ["SF", "ZF", "AF", "PF", "CF"],
      );
    const c0 = p.c ? 1 : 0;
    const c = cfSon(p);
    ek([0, 1], "CMP beş bayrağı da ayarladı.", [g(f.CF ?? 0)]);
    ek(2, `Örnek için CF ${c0} yapıldı.`, [g(c0)]);
    ek(
      3,
      `**${String(p.k).toUpperCase()}** yalnız CF’yi etkiler: ${c0} → **${c}**. ZF ve SF **korunur**.`,
      [g(c)],
    );
    const ah =
      ((f.SF ?? 0) << 7) |
      ((f.ZF ?? 0) << 6) |
      ((f.AF ?? 0) << 4) |
      ((f.PF ?? 0) << 2) |
      2 |
      c;
    ek(
      4,
      `**LAHF** beş bayrağı AH’ye dizer. Aradaki boş bitlerin değeri sabittir. OF **taşınmaz**. AH = ${h2(ah)}.`,
      [
        bitP(
          "AH",
          ["yeri", ["SF", "ZF", 0, "AF", 0, "PF", 1, "CF"], "elde"],
          ["AH", bitler(ah), "sonuc"],
        ),
      ],
    );
    return { kayit: { AH: ah, CF: c, ZF: f.ZF ?? 0 } };
  },
});

const semafor = konuYap({
  ad: "Kilidi tek adımda al",
  not: `${NOT} İki işlemcili sistem burada yalnız anlatılır, çalıştırılmaz.`,
  girdiler: [
    sec(
      "k",
      "Kilit başta",
      "1",
      ["0", "0: boş"],
      ["1", "1: başkası kullanıyor"],
    ),
    onay("b", "İş bitince kilidi bırak", true),
  ],
  soru: "Sonunda kilit kaçtır?",
  cevap: (p) => (p.k === "0" && p.b ? 0 : 1),
  neden:
    "XCHG kilide her durumda 1 yazar. Yalnız eski değer 0 ise kilit bizimdir ve onu ancak biz 0 yaparak bırakırız.",
  gorev: [
    [
      "Kilidi al, işini yap ve bırak.",
      "Kilit başta boş olmalı.",
      (p) => p.k === "0" && p.b === true,
    ],
    [
      "Bırakılmayan kilidin sonucunu gör.",
      "Kilidi al ama bırakmayı unut.",
      (p) => p.k === "0" && p.b === false,
    ],
  ],
  kod: (p) => [
    "mov bl, 0",
    "mov al, 1",
    "lock xchg [200h], al",
    "test al, al",
    "jnz dolu",
    "mov bl, 1",
    p.b ? "mov byte [200h], 0" : "nop ; bırakma unutuldu",
    "dolu:",
    "nop",
  ],
  anlat(p, ek) {
    const k = S(p, "k");
    const m = k || !p.b ? 1 : 0;
    const g = (v: number, al: number, r?: Rol) =>
      kutu({ ad: "kilit (0200h)", v, rol: r }, { ad: "AL", v: al, rol: r });
    ek(
      1,
      "Yanlış yol: “önce oku, 0 ise 1 yaz”. İki işlemci **aynı anda** 0 okuyup ikisi birden girebilir.",
      [g(k, 1)],
    );
    ek(
      2,
      `**XCHG** okuma ve yazmayı tek komutta yapar. **LOCK**, o süre boyunca veri yolunu başkasına kapatır. Eski değer ${k} AL’ye geldi, kilide 1 yazıldı.`,
      [g(1, k, "hedef")],
    );
    ek(
      [3, 4],
      k
        ? "AL = 1: kilit zaten doluydu. **Girilmez**. 1’in üstüne 1 yazmak bir şeyi bozmadı."
        : "AL = 0: kilit boştu ve **artık bizim**.",
      [
        g(1, k),
        yollar("Karar", [
          ["eski değer 0 → gir", k ? "elendi" : "gecti"],
          ["eski değer 1 → bekle", k ? "gecti" : "elendi"],
        ]),
      ],
    );
    ek(
      k ? 7 : [5, 6],
      k
        ? "Gerçek programda başa dönüp yeniden denenir. Kilidi **alan** bırakır; biz bırakmayız."
        : p.b
          ? "Ortak veriyle iş yapıldı (BL = 1) ve kilit **0 yazılarak bırakıldı**."
          : "İş yapıldı ama kilit 1 kaldı. Bundan sonra gelen **herkes sonsuza kadar bekler**.",
      [g(m, k), kutu({ ad: "BL (iş yapıldı)", v: k ? 0 : 1 })],
    );
    return { kayit: { BL: k ? 0 : 1, "b:512": m }, ilk: { "b:200h": k } };
  },
});

const bcdG = (n: number) => (Math.floor(n / 10) << 4) | (n % 10);
const kasaSon = (p: Degerler) => (S(p, "a") + S(p, "b")) % 100;
const kasa = konuYap({
  ad: "Kasa: porttan oku, BCD topla, göster",
  not: `${NOT} Portlar sanaldır: 60h fiyat, 61h gösterge, 62h uyarı lambası.`,
  girdiler: [tam("a", "1. fiyat", 38, 0, 99), tam("b", "2. fiyat", 25, 0, 99)],
  soru: "Göstergede hangi iki basamak görünür?",
  cevap: (p) => String(kasaSon(p)).padStart(2, "0"),
  neden:
    "DAA, toplamı onluk basamaklara düzeltir. 100’ü aşan bölüm göstergeye sığmaz, CF’ye gider.",
  gorev: [
    [
      "Uyarı lambası yansın.",
      "Toplam 99’u aşmalı.",
      (p) => S(p, "a") + S(p, "b") > 99,
    ],
    [
      "Gösterge 50 yazsın ve lamba yanmasın.",
      "Toplam tam 50.",
      (p) => S(p, "a") + S(p, "b") === 50,
    ],
  ],
  kod: () => [
    "in al, 60h",
    "mov bl, al",
    "in al, 60h",
    "add al, bl",
    "daa",
    "out 61h, al",
    "mov al, 0",
    "adc al, 0",
    "out 62h, al",
    "hlt",
  ],
  anlat(p, ek) {
    const [a, b] = [bcdG(S(p, "a")), bcdG(S(p, "b"))];
    const r = bcdG(kasaSon(p));
    const cf = S(p, "a") + S(p, "b") > 99 ? 1 : 0;
    const gos = (v: number | null, l: number | null) =>
      kutu(
        { ad: "gösterge (61h)", v: v === null ? null : hex(v, 2) },
        { ad: "lamba (62h)", v: l === null ? null : l ? "yanıyor" : "sönük" },
      );
    ek(
      [0, 1],
      `Fiyat **BCD** gelir: her yarım bayt bir onluk basamak. ${p.a} → ${h2(a)}.`,
      [kutu({ ad: "BL", v: h2(a), rol: "hedef" }), gos(null, null)],
    );
    ek(
      [2, 3],
      `İkinci fiyat ${h2(b)} eklenir: ${hex(a + b, 2)}h. ADD ikilik toplar; bu sonuç onluk gibi **okunamayabilir**.`,
      [kutu({ ad: "AL", v: h2(a + b), rol: "hedef" })],
    );
    ek(4, `**DAA** düzeltir: AL = **${h2(r)}**, CF = ${cf}.`, [
      kutu({ ad: "AL", v: h2(r), rol: "hedef" }),
      bayrak({ CF: cf }, ["CF"]),
    ]);
    ek(5, `Göstergeye gönderilir: **${hex(r, 2)}**.`, [gos(r, null)]);
    ek(
      [6, 7, 8],
      `OUT ve MOV bayrakları **değiştirmez**; CF hâlâ duruyor. ADC onu AL’ye taşır, lamba ${cf ? "**yanar**: toplam 100’ü aştı" : "sönük kalır"}.`,
      [gos(r, cf)],
    );
    ek(
      9,
      "**HLT** işlemciyi durdurur; gerçek cihazda yeni fiyat bir kesmeyle gelir ve işlemciyi uyandırır.",
      [gos(r, cf)],
    );
    return {
      kayit: { AL: cf, "o:61h": r, "o:62h": cf },
      ilk: { "p:60h#0": a, "p:60h#1": b },
    };
  },
});

export const ASM_EK3 = {
  islemci,
  yurutme,
  satirparca,
  iskelet,
  birim,
  maske,
  bpsp,
  segsec,
  boyaktar,
  gecersizmov,
  zincir,
  obeb,
  veriyer,
  bellekmov,
  uzak,
  ozyasm,
  harfsay,
  ivt,
  into,
  hizmet,
  makinekod,
  sonrax86,
  equ,
  sure,
  duzelt,
  lahf,
  semafor,
  kasa,
};
