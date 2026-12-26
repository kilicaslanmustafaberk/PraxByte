/** 8086 etkileşimli konuları, üçüncü bölüm (0.9.3). Sonuçlar 8086 denetleyicisiyle karşılaştırılır. */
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
  type K,
  kutu,
  NOT,
  temel,
} from "./asm-ek.ts";
import { type Parca, sahneci } from "./parca.ts";
import { type Degerler, hex, sayi } from "./tip.ts";

type Rol = "kaynak" | "hedef";
const yaz16 = (...y: [string, number, Rol?][]): Parca => ({
  t: "yazmac",
  y: y.map(([ad, v, rol]) => ({ ad, v, rol })),
});
const bit = (
  ad: string,
  ...r: [string, number, ("elde" | "sonuc")?][]
): Parca => ({
  t: "bit",
  ad,
  r: r.map(([a, v, tur]) => ({ ad: a, b: bitler(v), tur })),
});
/** 200h’den başlayan bellek baytları. */
const bellek = (
  ad: string,
  v: (number | null)[],
  r: Partial<Record<number, Rol>> = {},
  not: Partial<Record<number, string>> = {},
): Parca => ({
  t: "sira",
  ad,
  o: v.map((x, i) => ({
    v: x === null ? null : h2(x),
    alt: h4(0x200 + i),
    rol: r[i] ?? null,
    not: not[i],
  })),
});
const ilkBellek = (v: number[]) =>
  Object.fromEntries(v.map((x, i) => [`b:${0x200 + i}`, x]));
const tamSayi = (
  id: string,
  ad: string,
  v: number,
  min: number,
  max: number,
) => ({ id, ad, tur: "sayi" as const, v, min, max });

const isaretli: K = {
  ad: "Aynı bitler, iki yorum",
  not: NOT,
  girdiler: [bayt("x", "AL (0-255)", 200)],
  tahmin: (p) => ({
    soru: "Bu bayt işaretli okunursa kaçtır?",
    cevap: String(isr(sayi(p, "x"))),
    neden:
      "En soldaki bit işaretli okumada −128 değerindedir. O bit 1 ise sayıdan 256 çıkarılır.",
  }),
  gorevler: [
    {
      metin: "İki yorum aynı sayıyı versin ve sayı olabildiğince büyük olsun.",
      ipucu: "En soldaki bit 0 kalmalı.",
      tamam: (p) => p.x === 127,
    },
    {
      metin: "İşaretli yorumu −1 olan baytı bul.",
      ipucu: "Bütün bitleri 1’dir.",
      tamam: (p) => p.x === 255,
    },
  ],
  hesapla(p) {
    const x = sayi(p, "x");
    const s = isr(x);
    const ax = s & 0xffff;
    const kod = [`mov al, ${x}`, "cbw"];
    const { ek, bitir } = sahneci();
    const b: Parca = {
      t: "bit",
      ad: "AL’nin bitleri ve işaretli değerleri",
      r: [
        { ad: "işaretsiz", b: [128, 64, 32, 16, 8, 4, 2, 1], tur: "elde" },
        { ad: "işaretli", b: [-128, 64, 32, 16, 8, 4, 2, 1], tur: "elde" },
        { ad: "AL", b: bitler(x) },
      ],
      e: 7,
    };
    ek(
      0,
      "AL’ye sekiz bit yazılır. Bitlerin **işaretli olup olmadığı yazmaçta yazmaz**; bu, bizim nasıl okuduğumuza bağlıdır.",
      [b],
    );
    ek(
      0,
      `İşaretsiz okumada 7. bit +128 sayılır: **${x}**. İşaretli okumada −128 sayılır: **${s}**.`,
      [
        b,
        kutu(
          { ad: "işaretsiz", v: x },
          { ad: "işaretli", v: s, rol: x === s ? null : "hedef" },
        ),
      ],
    );
    ek(
      1,
      `**CBW**, AL’yi işaretli sayıp 16 bite genişletir. 7. bit ${x >> 7} olduğu için AH’nin bütün bitleri ${x >> 7} olur: AX = ${h4(ax)}.`,
      [yaz16(["AX", ax, "hedef"])],
    );
    ek(
      1,
      `Sonuç işaretli okununca yine **${s}**. AH’ye elle 0 yazsaydın ${x} elde ederdin; bu yalnız işaretsiz sayı için doğrudur.`,
      [
        yaz16(["AX", ax]),
        kutu({ ad: "CBW ile", v: s }, { ad: "AH = 0 ile", v: x }),
      ],
    );
    return { kod, adimlar: bitir({ kayit: { AX: ax } }) };
  },
};

const tumleyen: K = {
  ad: "İkinin tümleyeni",
  not: NOT,
  girdiler: [bayt("x", "AL (0-255)", 5)],
  tahmin: (p) => ({
    soru: "Sonda AL kaç olur? (onaltılık, 2 basamak)",
    cevap: hex(-sayi(p, "x") & 255, 2),
    neden:
      "Bütün bitler ters çevrilir, sonra 1 eklenir. Sonuç, sayının eksilisidir.",
  }),
  gorevler: [
    {
      metin: "İşlem sonunda AL değişmemiş olsun ama 0 olmasın.",
      ipucu: "−128’in artısı sekiz bite sığmaz.",
      tamam: (p) => p.x === 128,
    },
    {
      metin: "Sonuç 01h olsun.",
      ipucu: "−1’in eksilisi 1’dir.",
      tamam: (p) => p.x === 255,
    },
  ],
  hesapla(p) {
    const x = sayi(p, "x");
    const n = ~x & 255;
    const r = -x & 255;
    const kod = [
      `mov al, ${x}`,
      "not al",
      "add al, 1",
      `mov bl, ${x}`,
      "neg bl",
    ];
    const { ek, bitir } = sahneci();
    ek(
      0,
      `AL = ${x}. İşlemcide ayrı bir eksi işareti yoktur; eksi sayı da bitlerle yazılır.`,
      [bit("AL", ["AL", x])],
    );
    ek(1, "**NOT** her biti ters çevirir: 0 olan 1, 1 olan 0 olur.", [
      bit("NOT işlemi", ["önce", x], ["NOT", n, "sonuc"]),
    ]);
    ek(
      2,
      `**1 eklenir**: ${h2(n)} + 1 = ${h2(r)}. ${x === 0 ? "Dokuzuncu bit sığmaz, 0 yine 0 kalır." : `İşaretli okununca ${isr(r)}.`}`,
      [
        bit("1 ekleme", ["NOT", n], ["+ 1", r, "sonuc"]),
        kutu(
          { ad: "önce (işaretli)", v: isr(x) },
          { ad: "sonra (işaretli)", v: isr(r), rol: "hedef" },
        ),
      ],
    );
    ek(
      [3, 4],
      `**NEG** iki işi tek komutla yapar: BL = ${h2(r)}. CF = ${x ? 1 : 0}; NEG yalnız sayı 0 iken CF’yi 0 yapar.${x === 128 ? " +128 işaretli bayta sığmadığı için OF = 1 olur." : ""}`,
      [
        kutu(
          { ad: "AL (NOT + 1)", v: h2(r) },
          { ad: "BL (NEG)", v: h2(r), rol: "hedef" },
        ),
        bayrak({ CF: x ? 1 : 0, OF: x === 128 ? 1 : 0, ...temel(r) }, [
          "CF",
          "ZF",
          "SF",
          "OF",
        ]),
      ],
    );
    return {
      kod,
      adimlar: bitir({
        kayit: { AL: r, BL: r, CF: x ? 1 : 0, OF: x === 128 ? 1 : 0 },
      }),
    };
  },
};

/** 16 bitlik işlemi iki 8 bitlik adımda anlatır. */
function genis(p: Degerler, topla: boolean) {
  const [x, y] = [sayi(p, "x"), sayi(p, "y")];
  const alt = topla ? (x & 255) + (y & 255) : (x & 255) - (y & 255);
  const c = alt > 255 || alt < 0 ? 1 : 0;
  const ust = topla ? (x >> 8) + (y >> 8) + c : (x >> 8) - (y >> 8) - c;
  return {
    x,
    y,
    al: alt & 255,
    c,
    ah: ust & 255,
    cf: ust > 255 || ust < 0 ? 1 : 0,
    r: (topla ? x + y : x - y) & 0xffff,
  };
}
function genisKonu(topla: boolean): K {
  const [k1, k2, im] = topla ? ["add", "adc", "+"] : ["sub", "sbb", "−"];
  const [ad, elde] = topla
    ? ["ADC: eldeyle toplama", "elde"]
    : ["SBB: ödünçle çıkarma", "ödünç"];
  return {
    ad,
    not: NOT,
    girdiler: topla
      ? [hx("x", "Birinci sayı", 0x12f0), hx("y", "İkinci sayı", 0x0120)]
      : [hx("x", "Birinci sayı", 0x3010), hx("y", "İkinci sayı", 0x0120)],
    tahmin: (p) => ({
      soru: "Sonda AX kaç olur? (onaltılık, 4 basamak)",
      cevap: hex(genis(p, topla).r, 4),
      neden: `Önce alt baytlar işlenir. Oluşan ${elde} CF’de durur ve üst baytlara ${k2.toUpperCase()} ile katılır.`,
    }),
    gorevler: [
      {
        metin: `Alt baytlarda ${elde} oluşmasın.`,
        ipucu: topla
          ? "Alt baytların toplamı FFh’yi geçmemeli."
          : "Birinci sayının alt baytı daha küçük olmamalı.",
        tamam: (p) => genis(p, topla).c === 0,
      },
      topla
        ? {
            metin: "Sonuç 0000h olsun ama sayılar 0 olmasın.",
            ipucu: "Toplam 10000h olmalı.",
            tamam: (p) => p.x !== 0 && genis(p, true).r === 0,
          }
        : {
            metin: "Sonuç FFFFh olsun.",
            ipucu: "Bir sayıdan, kendisinin bir fazlasını çıkar.",
            tamam: (p) => genis(p, false).r === 0xffff,
          },
    ],
    hesapla(p) {
      const g = genis(p, topla);
      const kod = [
        `mov ax, ${nasmHex(g.x)}`,
        `mov bx, ${nasmHex(g.y)}`,
        `${k1} al, bl`,
        `${k2} ah, bh`,
      ];
      const { ek, bitir } = sahneci();
      const cf = (v: number | null) =>
        bayrak(v === null ? null : { CF: v }, ["CF"]);
      ek(
        [0, 1],
        "İki 16 bitlik sayı, 8 bitlik parçalarla işlenecek. Elle yaptığın hesapta olduğu gibi **sağdan**, alt bayttan başlanır.",
        [yaz16(["AX", g.x], ["BX", g.y])],
      );
      ek(
        2,
        `Alt baytlar: ${h2(g.x & 255)} ${im} ${h2(g.y & 255)} → **${h2(g.al)}**. ${g.c ? (topla ? "Sonuç 8 bite sığmadı; elde" : "Yetmedi, yukarıdan ödünç alındı; ödünç") : topla ? "Sığdı; elde" : "Yetti; ödünç"} **CF = ${g.c}**.`,
        [
          yaz16(["AX", (g.x & 0xff00) | g.al, "hedef"], ["BX", g.y, "kaynak"]),
          cf(g.c),
        ],
      );
      ek(
        3,
        `**${k2.toUpperCase()}** CF’yi de katar: ${h2(g.x >> 8)} ${im} ${h2(g.y >> 8)} ${im} ${g.c} → **${h2(g.ah)}**.`,
        [
          kutu(
            { ad: "AH", v: h2(g.x >> 8) },
            { ad: "BH", v: h2(g.y >> 8) },
            { ad: "CF", v: g.c, rol: "kaynak" },
            { ad: "yeni AH", v: h2(g.ah), rol: "hedef" },
          ),
          cf(g.cf),
        ],
      );
      const yanlis = ((g.ah + (topla ? -g.c : g.c)) << 8) & 0xff00;
      ek(
        3,
        g.c
          ? `AX = **${h4(g.r)}**. ${k2.toUpperCase()} yerine ${k1.toUpperCase()} yazılsaydı ${elde} kaybolur, AX ${h4(yanlis | g.al)} çıkardı.`
          : `AX = **${h4(g.r)}**. CF 0 olduğu için burada ${k1.toUpperCase()} de aynı sonucu verirdi; program her sayıda doğru olsun diye ${k2.toUpperCase()} yazılır.`,
        [yaz16(["AX", g.r, "hedef"]), cf(g.cf)],
      );
      return { kod, adimlar: bitir({ kayit: { AX: g.r, BX: g.y, CF: g.cf } }) };
    },
  };
}

const jcxz: K = {
  ad: "JCXZ: boş döngüyü atla",
  not: NOT,
  girdiler: [
    tamSayi("n", "CX", 0, 0, 5),
    { id: "k", ad: "JCXZ kullan", tur: "kutu", v: true },
  ],
  tahmin: (p) => ({
    soru: "Döngü gövdesi kaç kez çalışır?",
    cevap: String(p.n === 0 ? (p.k ? 0 : 65536) : p.n),
    neden:
      p.n === 0
        ? p.k
          ? "JCXZ, CX sıfırsa döngüye hiç girmeden atlar."
          : "LOOP önce CX’i azaltır: 0 − 1 = FFFFh. Sıfıra inmesi 65536 tur sürer."
        : "CX sıfır değilse JCXZ atlamaz; LOOP, CX kadar tur yapar.",
  }),
  gorevler: [
    {
      metin: "Döngüyü 65536 kez çalıştır.",
      ipucu: "Korumayı kaldır ve CX’i en küçük değere getir.",
      tamam: (p) => p.n === 0 && p.k === false,
    },
    {
      metin: "JCXZ açıkken gövde üç kez çalışsın.",
      ipucu: "CX tur sayısıdır.",
      tamam: (p) => p.n === 3 && p.k === true,
    },
  ],
  hesapla(p) {
    const n = sayi(p, "n");
    const k = p.k === true;
    const kod = [
      "mov dx, 0",
      `mov cx, ${n}`,
      ...(k ? ["jcxz son"] : []),
      "tur:",
      "inc dx",
      "loop tur",
      "son:",
      "nop",
    ];
    const s = (x: string) => kod.indexOf(x);
    const { ek, bitir } = sahneci();
    const g = (cx: number, dx: number | string): Parca =>
      kutu(
        { ad: "CX (kalan)", v: h4(cx) },
        { ad: "DX (gövde sayısı)", v: dx, rol: "hedef" },
      );
    ek([0, 1], `CX = ${n}. DX, gövdenin kaç kez çalıştığını sayacak.`, [
      g(n, 0),
    ]);
    if (k)
      ek(
        s("jcxz son"),
        n === 0
          ? "**JCXZ** yalnız CX’e bakar, bayraklara değil. CX = 0: doğrudan **son** etiketine atlar."
          : "CX sıfır değil; JCXZ atlamaz, döngüye girilir.",
        [g(n, 0)],
      );
    const atla = n === 0 && k;
    if (n === 0 && !k) {
      ek(
        s("inc dx"),
        "Koruma yok: CX 0 olduğu hâlde gövde **bir kez çalıştı** bile.",
        [g(0, 1)],
      );
      ek(
        s("loop tur"),
        "**LOOP önce azaltır, sonra bakar.** 0 − 1 = FFFFh sıfır değildir; döngü sürer.",
        [g(0xffff, 1)],
      );
      ek(
        s("loop tur"),
        "CX, FFFFh’den 0’a inene kadar gövde toplam **65536** kez çalışır. DX 16 bit olduğu için bu sayıyı tutamaz ve 0’a döner.",
        [g(0, "0000h")],
      );
    } else
      for (let i = 1; i <= n; i++)
        ek(
          [s("inc dx"), s("loop tur")],
          `${i}. tur. LOOP, CX’i ${n - i} yapar; ${n - i ? "sıfır olmadığı için **tur** etiketine döner" : "sıfır olduğu için döngü **biter**"}.`,
          [g(n - i, i)],
        );
    ek(
      s("nop"),
      atla
        ? "Gövde hiç çalışmadı; sıfır elemanlı bir dizide istenen budur."
        : n === 0
          ? "Sıfır eleman istenmişti, 65536 tur yapıldı. CX dışarıdan geliyorsa döngünün önüne **JCXZ** koy."
          : "Döngü CX kadar döndü.",
      [g(0, atla ? 0 : n === 0 ? "0000h" : n)],
    );
    return { kod, adimlar: bitir({ kayit: { CX: 0, DX: n } }) };
  },
};

const iciceasm: K = {
  ad: "İç içe döngü ve CX’i korumak",
  not: NOT,
  girdiler: [tamSayi("d", "Dış tur", 3, 1, 4), tamSayi("i", "İç tur", 2, 1, 4)],
  tahmin: (p) => ({
    soru: "AL sonunda kaç olur?",
    cevap: String(sayi(p, "d") * sayi(p, "i")),
    neden:
      "İç döngü, her dış turda baştan sona çalışır. İki tur sayısı çarpılır.",
  }),
  gorevler: [
    {
      metin: "AL sonunda 12 olsun.",
      ipucu: "3 × 4.",
      tamam: (p) => sayi(p, "d") * sayi(p, "i") === 12,
    },
    {
      metin: "İç döngü her dış turda yalnız bir kez çalışsın ve AL 4 olsun.",
      ipucu: "Dış tur sayısını büyüt.",
      tamam: (p) => p.i === 1 && p.d === 4,
    },
  ],
  hesapla(p) {
    const [d, i] = [sayi(p, "d"), sayi(p, "i")];
    const kod = [
      "mov al, 0",
      `mov cx, ${d}`,
      "dis:",
      "push cx",
      `mov cx, ${i}`,
      "ic:",
      "inc al",
      "loop ic",
      "pop cx",
      "loop dis",
    ];
    const { ek, bitir } = sahneci();
    const g = (cx: number, al: number, y: number | null): Parca[] => [
      kutu({ ad: "CX", v: cx, rol: "hedef" }, { ad: "AL (sayaç)", v: al }),
      {
        t: "yigin",
        ad: "Yığın",
        o:
          y === null ? [] : [{ ad: h4(y), v: "dış döngünün CX’i", d: "etkin" }],
      },
    ];
    let al = 0;
    ek(
      [0, 1],
      "LOOP her zaman **CX** kullanır. İki döngünün de aynı yazmacı istemesi bu programın sorunudur.",
      g(d, 0, null),
    );
    for (let k = d; k > 0; k--) {
      ek(
        [3, 4],
        `${d - k + 1}. dış tur. Dış sayaç (${k}) **yığına** konur, sonra CX iç döngü için ${i} yapılır.`,
        g(i, al, k),
      );
      al += i;
      ek(
        [6, 7],
        `İç döngü ${i} kez döner. AL = **${al}**, CX = 0.`,
        g(0, al, k),
      );
      ek(
        [8, 9],
        `**POP CX** dış sayacı (${k}) geri getirir. LOOP onu ${k - 1} yapar${k > 1 ? " ve dis etiketine döner" : "; döngü biter"}.`,
        g(k - 1, al, null),
      );
    }
    ek(
      9,
      "PUSH ve POP olmasaydı iç döngüden sonra CX hep 0 kalırdı. Dıştaki LOOP onu FFFFh yapar ve döngü beklenen turda bitmezdi.",
      g(0, al, null),
    );
    return { kod, adimlar: bitir({ kayit: { AL: al, CX: 0, SP: 0xfffe } }) };
  },
};

const karar: K = {
  ad: "CMP ile en büyüğü seçme",
  not: NOT,
  girdiler: [
    bayt("a", "AL", 200),
    bayt("b", "BL", 100),
    {
      id: "k",
      ad: "Karşılaştırma",
      tur: "sec",
      v: "jae",
      sec: [
        ["jae", "JAE (işaretsiz)"],
        ["jge", "JGE (işaretli)"],
      ],
    },
  ],
  tahmin: (p) => ({
    soru: "AL sonunda kaç olur? (0-255)",
    cevap: String(kararSonuc(p)),
    neden:
      p.k === "jae"
        ? "JAE sayıları işaretsiz sayar; 200, 100’den büyüktür."
        : "JGE sayıları işaretli sayar; 128 ve üstü baytlar eksidir.",
  }),
  gorevler: [
    {
      metin:
        "Aynı iki sayıda JAE ile JGE’nin farklı seçim yapacağı değerlerle JGE’yi dene.",
      ipucu: "Sayılardan yalnız biri 128 ya da daha büyük olmalı.",
      tamam: (p) => p.k === "jge" && sayi(p, "a") > 127 !== sayi(p, "b") > 127,
    },
    {
      metin: "JAE seçiliyken MOV çalışsın.",
      ipucu: "BL daha büyük olmalı.",
      tamam: (p) => p.k === "jae" && sayi(p, "b") > sayi(p, "a"),
    },
  ],
  hesapla(p) {
    const [a, b] = [sayi(p, "a"), sayi(p, "b")];
    const u = p.k === "jae";
    const { b: f } = cikar(a, b);
    const atla = kararAtla(p);
    const kod = [
      `mov al, ${a}`,
      `mov bl, ${b}`,
      "cmp al, bl",
      `${p.k} tamam`,
      "mov al, bl",
      "tamam:",
      "nop",
    ];
    const { ek, bitir } = sahneci();
    const g = kutu(
      { ad: "AL", v: a, alt: `işaretli: ${isr(a)}` },
      { ad: "BL", v: b, alt: `işaretli: ${isr(b)}` },
    );
    const B = bayrak(f, ["CF", "ZF", "SF", "OF"]);
    ek(
      [0, 1],
      "Amaç: iki sayının büyüğünü AL’de bırakmak. AL zaten büyükse yapılacak iş yok.",
      [g],
    );
    ek(
      2,
      "**CMP** AL − BL hesabını yapar ama sonucu saklamaz; yalnız bayrakları değiştirir.",
      [g, B],
    );
    ek(
      3,
      u
        ? `**JAE** işaretsiz karşılaştırır ve CF’ye bakar. CF = ${f.CF}: AL ${atla ? "büyük ya da eşit, **atlanır**" : "küçük, **atlanmaz**"}.`
        : `**JGE** işaretli karşılaştırır ve SF = OF mi diye bakar. SF = ${f.SF}, OF = ${f.OF}: AL ${atla ? "büyük ya da eşit, **atlanır**" : "küçük, **atlanmaz**"}.`,
      [
        B,
        {
          t: "yol",
          ad: "İki yol",
          o: [
            { m: "Atla: AL olduğu gibi kalır", d: atla ? "gecti" : "elendi" },
            { m: "Sürdür: MOV AL, BL çalışır", d: atla ? "elendi" : "gecti" },
          ],
        },
      ],
    );
    const r = kararSonuc(p);
    if (!atla)
      ek(4, `MOV çalışır: AL = **${b}**.`, [
        kutu(
          { ad: "AL", v: b, rol: "hedef" },
          { ad: "BL", v: b, rol: "kaynak" },
        ),
      ]);
    ek(
      6,
      `AL = **${r}**. ${a > 127 !== b > 127 ? `Bu iki baytta işaretli ve işaretsiz sıralama terstir; ${u ? "JGE" : "JAE"} öbürünü seçerdi.` : "Bu iki sayıda işaretli ve işaretsiz karar aynıdır."}`,
      [kutu({ ad: "AL", v: r, alt: `işaretli: ${isr(r)}` })],
    );
    return {
      kod,
      adimlar: bitir({
        kayit: {
          AL: r,
          CF: f.CF ?? 0,
          ZF: f.ZF ?? 0,
          SF: f.SF ?? 0,
          OF: f.OF ?? 0,
        },
      }),
    };
  },
};
function kararAtla(p: Degerler) {
  const [a, b] = [sayi(p, "a"), sayi(p, "b")];
  return p.k === "jae" ? a >= b : isr(a) >= isr(b);
}
function kararSonuc(p: Degerler) {
  return kararAtla(p) ? sayi(p, "a") : sayi(p, "b");
}

const lea: K = {
  ad: "LEA adresi, MOV içeriği alır",
  not: NOT,
  girdiler: [
    {
      id: "k",
      ad: "Komut",
      tur: "sec",
      v: "lea",
      sec: [
        ["lea", "LEA"],
        ["mov", "MOV"],
      ],
    },
    tamSayi("s", "SI", 2, 0, 4),
  ],
  tahmin: (p) => ({
    soru: "AX kaç olur? (onaltılık, 4 basamak)",
    cevap: hex(leaSonuc(p), 4),
    neden:
      p.k === "lea"
        ? "LEA köşeli parantezin içindeki toplamı yazar; belleğe gitmez."
        : "MOV o adresteki iki baytı okur; düşük adresteki bayt AL’ye gelir.",
  }),
  gorevler: [
    {
      metin: "AX’e 0204h adresini koy.",
      ipucu: "BX + SI = 0204h olmalı ve bellek okunmamalı.",
      tamam: (p) => p.k === "lea" && p.s === 4,
    },
    {
      metin: "AX’e 2211h değerini oku.",
      ipucu: "11h ilk baytta duruyor.",
      tamam: (p) => p.k === "mov" && p.s === 0,
    },
  ],
  hesapla(p) {
    const s = sayi(p, "s");
    const l = p.k === "lea";
    const r = leaSonuc(p);
    const kod = ["mov bx, 200h", `mov si, ${s}`, `${p.k} ax, [bx+si]`];
    const { ek, bitir } = sahneci();
    const m = (oku: boolean) =>
      bellek(
        "Bellek",
        LEA_BELLEK,
        oku ? { [s]: "kaynak", [s + 1]: "kaynak" } : {},
        { [s]: "↑ BX+SI" },
      );
    ek([0, 1], "BX bir başlangıç adresi, SI ise ondan uzaklıktır.", [
      yaz16(["BX", 0x200], ["SI", s]),
    ]);
    ek(
      2,
      `Adres hesaplanır: 0200h + ${h4(s)} = **${h4(0x200 + s)}**. Buraya kadar iki komut aynıdır.`,
      [m(false), kutu({ ad: "hesaplanan adres", v: h4(0x200 + s) })],
    );
    ek(
      2,
      l
        ? "**LEA** burada durur ve adresin kendisini AX’e yazar. Köşeli parantez olsa da bellek **okunmaz**."
        : `**MOV** o adrese gider ve iki bayt okur: ${h2(LEA_BELLEK[s] ?? 0)} AL’ye, ${h2(LEA_BELLEK[s + 1] ?? 0)} AH’ye.`,
      [m(!l), yaz16(["AX", r, "hedef"])],
    );
    ek(
      2,
      l
        ? "LEA bayrakları da değiştirmez. Adresi bir kez hesaplayıp saklamak için kullanılır."
        : "Adres gerekiyorsa LEA, o adresteki değer gerekiyorsa MOV yazılır.",
      [yaz16(["AX", r])],
    );
    return {
      kod,
      adimlar: bitir({
        ilk: ilkBellek(LEA_BELLEK),
        kayit: { AX: r, BX: 0x200, SI: s },
      }),
    };
  },
};
const LEA_BELLEK = [0x11, 0x22, 0x33, 0x44, 0x55, 0x66];
function leaSonuc(p: Degerler) {
  const s = sayi(p, "s");
  return p.k === "lea"
    ? 0x200 + s
    : (LEA_BELLEK[s] ?? 0) | ((LEA_BELLEK[s + 1] ?? 0) << 8);
}

const xchg: K = {
  ad: "XCHG ile takas",
  not: NOT,
  girdiler: [
    hx("a", "AX", 0x1111),
    hx("b", "BX", 0x2222),
    {
      id: "y",
      ad: "Yöntem",
      tur: "sec",
      v: "mov",
      sec: [
        ["mov", "İki MOV"],
        ["xchg", "XCHG"],
      ],
    },
  ],
  tahmin: (p) => ({
    soru: "Sonda BX kaç olur? (onaltılık, 4 basamak)",
    cevap: hex(p.y === "xchg" ? sayi(p, "a") : sayi(p, "b"), 4),
    neden:
      p.y === "xchg"
        ? "XCHG iki değeri aynı anda değiştirir; hiçbiri kaybolmaz."
        : "İlk MOV, AX’in eski değerini siler. İkinci MOV’un geri alacağı bir şey kalmaz.",
  }),
  gorevler: [
    {
      metin: "Değerler gerçekten yer değiştirsin.",
      ipucu: "Tek komut yeter.",
      tamam: (p) => p.y === "xchg" && p.a !== p.b,
    },
    {
      metin: "İki MOV kullan ama sonuç doğru takas gibi görünsün.",
      ipucu: "Hangi iki sayının takası görünmez?",
      tamam: (p) => p.y === "mov" && p.a === p.b,
    },
  ],
  hesapla(p) {
    const [a, b] = [sayi(p, "a"), sayi(p, "b")];
    const x = p.y === "xchg";
    const kod = [
      `mov ax, ${nasmHex(a)}`,
      `mov bx, ${nasmHex(b)}`,
      ...(x ? ["xchg ax, bx"] : ["mov ax, bx", "mov bx, ax"]),
    ];
    const { ek, bitir } = sahneci();
    ek([0, 1], "Hedef: AX ile BX’in değerlerini **takas etmek**.", [
      yaz16(["AX", a], ["BX", b]),
    ]);
    if (x) {
      ek(2, "**XCHG** iki değeri tek komutta değiştirir. Ara yer gerekmez.", [
        yaz16(["AX", b, "hedef"], ["BX", a, "hedef"]),
      ]);
      ek(
        2,
        "Bayraklar değişmez. İşlenenlerden biri bellek olabilir ama ikisi birden olamaz.",
        [yaz16(["AX", b], ["BX", a])],
      );
    } else {
      ek(
        2,
        `AX’e BX’in değeri yazılır. AX’in eski değeri (${h4(a)}) **silindi**, hiçbir yerde kopyası yok.`,
        [yaz16(["AX", b, "hedef"], ["BX", b, "kaynak"])],
      );
      ek(
        3,
        a === b
          ? "İki sayı zaten eşitti; bu yüzden hata görünmez. Farklı sayılarla dene."
          : `BX’e AX yazılır, ama AX artık ${h4(b)}. İkisi de aynı oldu: **takas bozuldu**. Üçüncü bir yazmaç ya da XCHG gerekirdi.`,
        [yaz16(["AX", b, "kaynak"], ["BX", b, "hedef"])],
      );
    }
    return { kod, adimlar: bitir({ kayit: { AX: b, BX: x ? a : b } }) };
  },
};

const KARE = [0, 1, 4, 9, 16, 25, 36, 49];
const xlat: K = {
  ad: "XLAT ile tablodan okuma",
  not: NOT,
  girdiler: [tamSayi("n", "AL (kaçıncı)", 5, 0, 7)],
  tahmin: (p) => ({
    soru: "XLAT’tan sonra AL kaç olur? (onluk)",
    cevap: String(KARE[sayi(p, "n")]),
    neden:
      "XLAT, BX + AL adresindeki baytı AL’ye koyar. Tabloda sayıların kareleri duruyor.",
  }),
  gorevler: [
    {
      metin: "AL sonunda 49 olsun.",
      ipucu: "Hangi sayının karesi 49’dur?",
      tamam: (p) => p.n === 7,
    },
    {
      metin: "AL komuttan önce ve sonra aynı kalsın ama 0 olmasın.",
      ipucu: "Karesi kendisine eşit olan sayı.",
      tamam: (p) => p.n === 1,
    },
  ],
  hesapla(p) {
    const n = sayi(p, "n");
    const r = KARE[n] ?? 0;
    const kod = ["mov bx, 200h", `mov al, ${n}`, "xlat"];
    const { ek, bitir } = sahneci();
    const b = (e?: number) =>
      bellek("Kareler tablosu", KARE, e === undefined ? {} : { [e]: "kaynak" });
    ek(
      0,
      "Sonuçlar önceden hesaplanıp belleğe dizildi. **BX** tablonun başını gösterir.",
      [b()],
    );
    ek(1, `AL, tablonun kaçıncı baytını istediğimizi söyler: **${n}**.`, [
      b(),
      kutu({ ad: "BX", v: "0200h" }, { ad: "AL", v: n }),
    ]);
    ek(
      2,
      `**XLAT** adresi kendisi hesaplar: 0200h + ${n} = ${h4(0x200 + n)}. Oradaki ${h2(r)} (onluk ${r}) AL’ye yazılır.`,
      [b(n), kutu({ ad: "AL", v: r, alt: h2(r), rol: "hedef" })],
    );
    ek(
      2,
      "Çarpma yapılmadı, hazır sonuç okundu. Bu yöntem harf çevirmede ve rakam göstergelerinde kullanılır. AL tablo boyunu aşarsa ilgisiz bir bayt okunur.",
      [kutu({ ad: "önceki AL", v: n }, { ad: "yeni AL", v: r })],
    );
    return {
      kod,
      adimlar: bitir({ ilk: ilkBellek(KARE), kayit: { AL: r, BX: 0x200 } }),
    };
  },
};

function dondur(p: Degerler) {
  let v = sayi(p, "x");
  let c = 0;
  const l = [{ v, c: null as number | null }];
  for (let i = 0; i < sayi(p, "n"); i++) {
    if (p.k === "rol") {
      c = v >> 7;
      v = ((v << 1) | c) & 255;
    } else if (p.k === "ror") {
      c = v & 1;
      v = (v >> 1) | (c << 7);
    } else {
      const e = v >> 7;
      v = ((v << 1) | c) & 255;
      c = e;
    }
    l.push({ v, c });
  }
  return l;
}
const dondurme: K = {
  ad: "ROL, ROR ve RCL",
  not: NOT,
  girdiler: [
    bayt("x", "AL (0-255)", 0b10010110),
    {
      id: "k",
      ad: "Komut",
      tur: "sec",
      v: "rol",
      sec: [
        ["rol", "ROL (sola)"],
        ["ror", "ROR (sağa)"],
        ["rcl", "RCL (CF üzerinden sola)"],
      ],
    },
    tamSayi("n", "Kaç kez", 3, 1, 8),
  ],
  tahmin: (p) => ({
    soru: "AL sonunda kaç olur? (onaltılık, 2 basamak)",
    cevap: hex(dondur(p).at(-1)?.v ?? 0, 2),
    neden:
      p.k === "rcl"
        ? "RCL’de çıkan bit CF’ye, CF’deki eski bit boş yere gider; dokuz bit birlikte döner."
        : "Döndürmede bir uçtan çıkan bit öbür uçtan girer. Hiçbir bit kaybolmaz.",
  }),
  gorevler: [
    {
      metin:
        "ROL ile AL’nin iki yarısı yer değiştirsin (iki basamak takas olsun).",
      ipucu: "Bir onaltılık basamak dört bittir.",
      tamam: (p) => p.k === "rol" && p.n === 4,
    },
    {
      metin: "Döndürme sonunda AL ilk değerine dönsün.",
      ipucu: "Sekiz bit, sekiz adımda yerine gelir.",
      tamam: (p) => p.k !== "rcl" && p.n === 8,
    },
  ],
  hesapla(p) {
    const l = dondur(p);
    const k = String(p.k);
    const kod = [
      `mov al, ${bitler(sayi(p, "x")).join("")}b`,
      "clc",
      ...l.slice(1).map(() => `${k} al, 1`),
    ];
    const { ek, bitir } = sahneci();
    ek([0, 1], "Başlangıç değeri. **CLC**, CF’yi 0 yapar.", [
      bit("AL", ["AL", l[0]?.v ?? 0]),
      bayrak({ CF: 0 }, ["CF"]),
    ]);
    l.slice(1).forEach(({ v, c }, i) => {
      const once = l[i]?.v ?? 0;
      ek(
        i + 2,
        k === "rol"
          ? `Bitler bir sola kayar. Soldan çıkan **${c}** sağdan girer ve CF’ye kopyalanır.`
          : k === "ror"
            ? `Bitler bir sağa kayar. Sağdan çıkan **${c}** soldan girer ve CF’ye kopyalanır.`
            : `Soldan çıkan **${c}** CF’ye gider. Sağdaki boş yere CF’nin **eski** değeri (${l[i]?.c ?? 0}) girer.`,
        [
          {
            t: "bit",
            ad: "Döndürme",
            r: [
              { ad: "önce", b: bitler(once) },
              { ad: "sonra", b: bitler(v), tur: "sonuc" },
            ],
            e: k === "ror" ? 7 : 0,
          },
          bayrak({ CF: c }, ["CF"]),
        ],
      );
    });
    const s = l.at(-1) ?? { v: 0, c: 0 };
    ek(
      kod.length - 1,
      `AL = **${h2(s.v)}**. SHL ve SHR’de dışarı çıkan bit AL’den silinirdi; döndürmede bitler korunur.`,
      [bit("Sonuç", ["ilk", l[0]?.v ?? 0], ["son", s.v, "sonuc"])],
    );
    return { kod, adimlar: bitir({ kayit: { AL: s.v, CF: s.c } }) };
  },
};

const parametreasm: K = {
  ad: "Yığından parametre okuma",
  not: `${NOT} Dönüş adresi, kodun 0100h’de başladığı varsayılarak gösterilir.`,
  girdiler: [
    tamSayi("a", "Birinci parametre", 30, 0, 999),
    tamSayi("b", "İkinci parametre", 12, 0, 999),
  ],
  tahmin: (p) => ({
    soru: "Yordam dönünce AX kaç olur? (onluk)",
    cevap: String((sayi(p, "a") - sayi(p, "b")) & 0xffff),
    neden:
      "[BP+6] ilk konan, [BP+4] son konan parametredir. Yordam ilkinden ikincisini çıkarır.",
  }),
  gorevler: [
    {
      metin: "AX sonunda 0 olsun.",
      ipucu: "Eşit iki sayı gönder.",
      tamam: (p) => p.a === p.b,
    },
    {
      metin: "AX sonunda FFFFh, yani 65535 olsun.",
      ipucu: "Bir eksik sayıdan bir fazlasını çıkar.",
      tamam: (p) => sayi(p, "b") - sayi(p, "a") === 1,
    },
  ],
  hesapla(p) {
    const [a, b] = [sayi(p, "a"), sayi(p, "b")];
    const r = (a - b) & 0xffff;
    const kod = [
      `mov ax, ${a}`,
      "push ax",
      `mov ax, ${b}`,
      "push ax",
      "call fark",
      "jmp son",
      "fark:",
      "push bp",
      "mov bp, sp",
      "mov ax, [bp+6]",
      "sub ax, [bp+4]",
      "pop bp",
      "ret 4",
      "son:",
      "nop",
    ];
    const { ek, bitir } = sahneci();
    const kayit = [
      { ad: "[BP+6]", v: `${a} (birinci)` },
      { ad: "[BP+4]", v: `${b} (ikinci)` },
      { ad: "[BP+2]", v: "dönüş adresi 010Bh" },
      { ad: "[BP]", v: "eski BP" },
    ];
    const y = (n: number, e: number[] = [], bp = n === 4): Parca => ({
      t: "yigin",
      ad: `Yığın (son konan üstte) · SP = ${h4(0xfffe - 2 * n)}`,
      o: kayit
        .slice(0, n)
        .map((k, i) => ({
          ad: bp ? k.ad : h4(0xfffc - 2 * i),
          v: k.v,
          d: e.includes(i) ? ("etkin" as const) : null,
        }))
        .reverse(),
    });
    ek(
      [0, 1],
      `Birinci parametre yığına konur. Yığın **aşağı** büyür: SP 2 azalır.`,
      [y(1, [0])],
    );
    ek([2, 3], "İkinci parametre onun üstüne konur.", [y(2, [1])]);
    ek(4, "**CALL** dönüş adresini de yığına koyar ve yordama atlar.", [
      y(3, [2]),
    ]);
    ek(
      [7, 8],
      "Eski BP saklanır, sonra **BP = SP** yapılır. SP değişse de BP aynı yerde kalır; parametreler ona göre sabit uzaklıktadır.",
      [y(4, [3])],
    );
    ek(
      9,
      `Birinci parametre: BP’nin **6** üstü. Araya eski BP, dönüş adresi ve ikinci parametre girdi: 3 × 2 bayt. AX = ${a}.`,
      [y(4, [0]), yaz16(["AX", a, "hedef"])],
    );
    ek(
      10,
      `İkinci parametre **[BP+4]**’tedir: ${a} − ${b} = ${a - b}${a < b ? `, işaretsiz okununca ${r}` : ""}.`,
      [y(4, [1]), yaz16(["AX", r, "hedef"])],
    );
    ek(
      [11, 12],
      "BP geri alınır. **RET 4** önce dönüş adresini alır, sonra SP’ye 4 ekleyerek iki parametreyi yığından atar.",
      [y(0), yaz16(["AX", r])],
    );
    return { kod, adimlar: bitir({ kayit: { AX: r, SP: 0xfffe } }) };
  },
};

const baytsira: K = {
  ad: "Sözcük bellekte hangi sırayla durur?",
  not: NOT,
  girdiler: [hx("v", "AX", 0x1234)],
  tahmin: (p) => ({
    soru: "BL’ye hangi bayt okunur? (onaltılık, 2 basamak)",
    cevap: hex(sayi(p, "v") & 255, 2),
    neden:
      "8086 sözcüğün düşük baytını düşük adrese yazar. 0200h’de AL’nin değeri durur.",
  }),
  gorevler: [
    {
      metin: "BL ile BH aynı olsun ama 0 olmasın.",
      ipucu: "Sözcüğün iki yarısını aynı yaz.",
      tamam: (p) => p.v !== 0 && (sayi(p, "v") & 255) === sayi(p, "v") >> 8,
    },
    {
      metin: "Bellekte sırayla 01h, 00h dursun.",
      ipucu: "Düşük bayt önce yazılır.",
      tamam: (p) => p.v === 1,
    },
  ],
  hesapla(p) {
    const v = sayi(p, "v");
    const [al, ah] = [v & 255, v >> 8];
    const kod = [
      `mov ax, ${nasmHex(v)}`,
      "mov [200h], ax",
      "mov bl, [200h]",
      "mov bh, [201h]",
      "mov cx, [200h]",
    ];
    const { ek, bitir } = sahneci();
    ek(
      0,
      `AX iki bayttan oluşur: AH = ${h2(ah)}, AL = ${h2(al)}. Bellekte her adres **tek bayt** tutar.`,
      [yaz16(["AX", v]), bellek("Bellek", [null, null])],
    );
    ek(
      1,
      `Sözcük iki adrese yayılır. **Düşük bayt düşük adrese** gider: ${h2(al)} → 0200h, ${h2(ah)} → 0201h. Bu sıraya little-endian denir.`,
      [
        yaz16(["AX", v, "kaynak"]),
        bellek(
          "Bellek",
          [al, ah],
          { 0: "hedef", 1: "hedef" },
          { 0: "AL", 1: "AH" },
        ),
      ],
    );
    ek(
      [2, 3],
      `Baytlar tek tek okunur: BL = ${h2(al)}, BH = ${h2(ah)}. Belleğe soldan sağa bakınca sayı **ters** yazılmış gibi görünür.`,
      [
        bellek("Bellek", [al, ah], { 0: "kaynak", 1: "kaynak" }),
        yaz16(["BX", v, "hedef"]),
      ],
    );
    ek(
      4,
      "Sözcük olarak okununca işlemci aynı sırayı kullanır ve sayı **doğru** gelir. Sıra yalnız baytlara tek tek bakınca önemlidir.",
      [yaz16(["CX", v, "hedef"])],
    );
    return {
      kod,
      adimlar: bitir({
        kayit: { AX: v, BX: v, CX: v, "b:512": al, "b:513": ah },
      }),
    };
  },
};

const kopya: K = {
  ad: "SI ve DI ile dizi kopyalama",
  not: NOT,
  girdiler: [
    {
      id: "y",
      ad: "Yön",
      tur: "sec",
      v: "ters",
      sec: [
        ["ayni", "Aynı sırada"],
        ["ters", "Ters sırada"],
      ],
    },
    ...[10, 20, 30, 40].map((v, i) => bayt(`d${i}`, `${i}. bayt`, v)),
  ],
  tahmin: (p) => ({
    soru: "Hedefin ilk baytı (0210h) kaç olur? (onluk)",
    cevap: String(p.y === "ters" ? p.d3 : p.d0),
    neden:
      p.y === "ters"
        ? "DI hedefin sonundan başlayıp geri gider; kaynağın son baytı hedefin başına düşer."
        : "SI ve DI birlikte ilerler; her bayt kendi sırasına yazılır.",
  }),
  gorevler: [
    {
      metin:
        "Ters kopyalama ile düz kopyalama aynı sonucu versin; ters seçili olsun.",
      ipucu: "Dizi baştan ve sondan aynı okunmalı.",
      tamam: (p) => p.y === "ters" && p.d0 === p.d3 && p.d1 === p.d2,
    },
    {
      metin: "Hedefin ilk baytı 255 olsun, yön aynı sıra olsun.",
      ipucu: "0. baytı değiştir.",
      tamam: (p) => p.y === "ayni" && p.d0 === 255,
    },
  ],
  hesapla(p) {
    const v = [0, 1, 2, 3].map((i) => sayi(p, `d${i}`));
    const ters = p.y === "ters";
    const kod = [
      "mov si, 200h",
      `mov di, ${ters ? "213h" : "210h"}`,
      "mov cx, 4",
      "tur:",
      "mov al, [si]",
      "mov [di], al",
      "inc si",
      `${ters ? "dec" : "inc"} di`,
      "loop tur",
    ];
    const { ek, bitir } = sahneci();
    const h: (number | null)[] = [null, null, null, null];
    const g = (i: number, j: number): Parca[] => [
      bellek("Kaynak", v, i < 4 ? { [i]: "kaynak" } : {}, { [i]: "↑ SI" }),
      {
        t: "sira",
        ad: "Hedef",
        o: h.map((x, k) => ({
          v: x === null ? null : h2(x),
          alt: h4(0x210 + k),
          rol: k === j && x !== null ? "hedef" : null,
          not: k === j ? "↑ DI" : undefined,
        })),
      },
    ];
    const yer = (i: number) => (ters ? 3 - i : i);
    ek(
      [0, 1, 2],
      `SI kaynağın başını, DI hedefin ${ters ? "**sonunu**" : "başını"} gösterir. CX kaç bayt kaldığını tutar.`,
      g(0, yer(0)),
    );
    for (let i = 0; i < 4; i++) {
      h[yer(i)] = v[i] ?? 0;
      ek(
        [4, 5],
        `${h2(v[i] ?? 0)} önce AL’ye, oradan [DI]’ye gider. ${i ? "" : "MOV bellekten belleğe **doğrudan** kopyalayamaz; AL aracıdır. "}Sonra SI artar, DI ${ters ? "azalır" : "artar"}. CX = ${3 - i}.`,
        g(i, yer(i)),
      );
    }
    ek(
      8,
      `Dört bayt kopyalandı. ${ters ? "İki yazmaç ters yönde yürüdüğü için sıra **ters** döndü." : "MOVSB ile REP aynı işi tek satırda yapar; burada her adım görünür."}`,
      g(4, 9),
    );
    return {
      kod,
      adimlar: bitir({
        ilk: ilkBellek(v),
        kayit: {
          SI: 0x204,
          DI: ters ? 0x20f : 0x214,
          CX: 0,
          ...Object.fromEntries(h.map((x, i) => [`b:${0x210 + i}`, x])),
        },
      }),
    };
  },
};

function bcd(p: Degerler) {
  const [a, b] = [sayi(p, "a"), sayi(p, "b")];
  const k = (n: number) => (Math.floor(n / 10) << 4) | (n % 10);
  const ham = k(a) + k(b);
  const altDuz = (k(a) & 15) + (k(b) & 15) > 9;
  const ara = ham + (altDuz ? 6 : 0);
  const cf = a + b > 99 ? 1 : 0;
  return {
    a,
    b,
    ka: k(a),
    kb: k(b),
    ham,
    altDuz,
    ara,
    cf,
    r: k((a + b) % 100),
  };
}
const daa: K = {
  ad: "BCD toplama ve DAA",
  not: NOT,
  girdiler: [
    tamSayi("a", "Birinci sayı", 27, 0, 99),
    tamSayi("b", "İkinci sayı", 35, 0, 99),
  ],
  tahmin: (p) => ({
    soru: "DAA’dan sonra AL kaç görünür? (onaltılık, 2 basamak)",
    cevap: hex(bcd(p).r, 2),
    neden:
      "BCD’de her onluk basamak dört bitte durur. DAA, 9’u aşan basamağı onluk yazıma çevirir.",
  }),
  gorevler: [
    {
      metin: "DAA hiçbir düzeltme yapmasın ve toplam 0 olmasın.",
      ipucu: "Basamakların toplamı 9’u geçmemeli.",
      tamam: (p) => bcd(p).r === bcd(p).ham && sayi(p, "a") + sayi(p, "b") > 0,
    },
    {
      metin: "Toplam 100 olsun: AL = 00h, CF = 1.",
      ipucu: "CF yüzler basamağını taşır.",
      tamam: (p) => sayi(p, "a") + sayi(p, "b") === 100,
    },
  ],
  hesapla(p) {
    const { a, b, ka, kb, ham, altDuz, ara, cf, r } = bcd(p);
    const kod = [
      `mov al, ${nasmHex(ka, 2)}`,
      `add al, ${nasmHex(kb, 2)}`,
      "daa",
    ];
    const { ek, bitir } = sahneci();
    const iki = (n: number) =>
      kutu(
        { ad: "sol basamak", v: hex((n >> 4) & 15, 1) },
        { ad: "sağ basamak", v: hex(n & 15, 1) },
      );
    ek(
      0,
      `**BCD** yazımında onluk ${a}, ${h2(ka)} olarak tutulur: her basamağa dört bit. Bu, onaltılık ${h2(ka)} = ${ka} sayısıyla karıştırılmamalı.`,
      [bit("AL", ["AL", ka]), iki(ka)],
    );
    ek(
      1,
      `ADD onluk düşünmez, düz toplar: ${h2(ka)} + ${h2(kb)} = **${hex(ham, ham > 255 ? 3 : 2)}h**. ${a} + ${b} = ${a + b} olduğuna göre ${h2(r)} beklenirdi.`,
      [iki(ham)],
    );
    ek(
      2,
      altDuz
        ? `**DAA** sağ basamağa bakar: toplam 9’u aştı. 6 eklenir. Dört bit 16’da taşar, onluk basamak ise 10’da; aradaki fark 6’dır. Ara sonuç ${hex(ara, ara > 255 ? 3 : 2)}h.`
        : "**DAA** sağ basamağa bakar: toplam 9’u aşmadı, düzeltme gerekmez.",
      [iki(ara)],
    );
    ek(
      2,
      cf
        ? `Sol basamak da 9’u aştı; oraya da 6 eklenir. AL = **${h2(r)}**, yüzler basamağı **CF = 1** olarak kalır.`
        : `Sol basamak uygun. AL = **${h2(r)}**, onluk ${a + b} okunur. CF = 0.`,
      [iki(r), bayrak({ CF: cf }, ["CF"])],
    );
    return { kod, adimlar: bitir({ kayit: { AL: r, CF: cf } }) };
  },
};

export const ASM_EK2 = {
  isaretli,
  tumleyen,
  adc: genisKonu(true),
  sbb: genisKonu(false),
  jcxz,
  iciceasm,
  karar,
  lea,
  xchg,
  xlat,
  dondurme,
  parametreasm,
  baytsira,
  kopya,
  daa,
};
