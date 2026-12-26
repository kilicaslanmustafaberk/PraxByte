/** 8086 etkileşimli konuları, beşinci bölüm (0.9.4): eskiden komşu dersin anlatımını paylaşan dersler. */
import { bayrak, bayt, bitler, h2, h4, hx, isr, NOT, temel } from "./asm-ek.ts";
import { konuYap, sec, tam, yollar } from "./konuYap.ts";
import type { Parca, Rol } from "./parca.ts";
import { type Degerler, hex, sayi as S } from "./tip.ts";

const yz = (...y: [string, number, Rol?][]): Parca => ({
  t: "yazmac",
  y: y.map(([ad, v, rol]) => ({ ad, v, rol })),
});
const ALTI = ["ZF", "SF", "PF", "CF", "OF", "AF"];
/** ADD sonucunun altı bayrağı. */
export const bayrakHesap = (p: Degerler) => {
  const [x, y] = [S(p, "x"), S(p, "y")];
  const r = (x + y) & 255;
  const b: Record<string, number> = {
    ZF: r === 0 ? 1 : 0,
    SF: r >> 7,
    PF: temel(r).PF ?? 0,
    CF: x + y > 255 ? 1 : 0,
    OF: ((x ^ r) & (y ^ r)) >> 7,
    AF: (x & 15) + (y & 15) > 15 ? 1 : 0,
  };
  return { r, b };
};
const bayraksor = konuYap({
  ad: "Her bayrak ayrı bir soru sorar",
  not: NOT,
  girdiler: [bayt("x", "AL", 60), bayt("y", "Eklenen sayı", 20)],
  soru: "Altı bayraktan (ZF, SF, PF, CF, OF, AF) kaçı 1 olur?",
  cevap: (p) => Object.values(bayrakHesap(p).b).reduce((a, b) => a + b, 0),
  neden:
    "Bayraklar birbirinden bağımsızdır. Her biri aynı toplama başka bir soru sorar; adımlarda tek tek görebilirsin.",
  gorev: [
    [
      "ZF ve CF birlikte 1 olsun.",
      "Toplamı tam 256 olan iki sayı seç.",
      (p) => bayrakHesap(p).b.ZF === 1 && bayrakHesap(p).b.CF === 1,
    ],
    [
      "OF 1 olsun ama CF 0 kalsın.",
      "127’den küçük iki sayının toplamı 128 ile 255 arasında olsun.",
      (p) => bayrakHesap(p).b.OF === 1 && bayrakHesap(p).b.CF === 0,
    ],
  ],
  kod: (p) => [`mov al, ${p.x}`, `add al, ${p.y}`],
  anlat(p, ek) {
    const [x, y] = [S(p, "x"), S(p, "y")];
    const { r, b } = bayrakHesap(p);
    const bit = (e: number | null): Parca => ({
      t: "bit",
      ad: "Sonucun bitleri",
      r: [{ ad: "AL", b: bitler(r), tur: "sonuc" }],
      e,
    });
    // Sorulmamış bayrak henüz gösterilmez.
    const g = (n: number): Parca =>
      bayrak(
        Object.fromEntries(ALTI.slice(0, n + 1).map((k) => [k, b[k] ?? 0])),
        ALTI.slice(0, n + 1),
      );
    ek(0, `AL = **${x}** (${h2(x)}). MOV hiçbir bayrağı değiştirmez.`, [
      yz(["AX", x]),
    ]);
    ek(
      1,
      `${x} + ${y} toplanır. AL’de **${r}** (${h2(r)}) kalır. Şimdi işlemci bu toplama altı ayrı soru sorar.`,
      [bit(null)],
    );
    const im = isr(x) + isr(y);
    const biri = bitler(r).filter((v) => Number(v) === 1).length;
    const sorular: [string, number | null][] = [
      [`**ZF**: Sonuç sıfır mı? ${b.ZF ? "Evet." : "Hayır."}`, null],
      ["**SF**: En üst bit 1 mi? Sonucun 7. bitinin kopyasıdır.", 7],
      [
        `**PF**: Sonuçtaki 1 bitlerinin sayısı çift mi? Burada ${biri} tane var.`,
        null,
      ],
      [
        `**CF**: Sayılar işaretsiz okunursa toplam 255’i aştı mı? Gerçek toplam ${x + y}.`,
        null,
      ],
      [
        `**OF**: Aynı bitler işaretli okunursa ${isr(x)} + ${isr(y) < 0 ? `(${isr(y)})` : isr(y)} = ${im}. Bu, −128 ile 127 arasın${im < -128 || im > 127 ? "da **değil**" : "da"}.`,
        null,
      ],
      [
        `**AF**: Alt dört bitlerin toplamı 15’i aştı mı? ${x & 15} + ${y & 15} = ${(x & 15) + (y & 15)}. Ondalık düzeltme komutları kullanır.`,
        null,
      ],
    ];
    sorular.forEach(([m, e], i) => {
      ek(1, `${m} ${ALTI[i]} = **${b[ALTI[i] ?? ""]}**.`, [bit(e), g(i)]);
    });
    return { kayit: { AL: r, ...b } };
  },
});

const decSonuc = (p: Degerler) => {
  const x = S(p, "x");
  return p.h === "ax"
    ? (x - 1) & 0xffff
    : (x & 0xff00) | (((x & 255) - 1) & 255);
};
const decyarim = konuYap({
  ad: "DEC AL ile DEC AX aynı mı?",
  not: NOT,
  girdiler: [
    hx("x", "AX", 0x0305),
    sec("h", "Azaltılan", "al", ["al", "AL (alt bayt)"], ["ax", "AX (bütünü)"]),
  ],
  soru: "AX’te hangi değer kalır? (onaltılık)",
  cevap: (p) => hex(decSonuc(p), 4),
  neden: (p) =>
    p.h === "al"
      ? "Komut yalnız AL’yi değiştirir. AL 00h ise FFh olur ama AH’den ödünç alınmaz."
      : "16 bitlik işlemde alt bayt 00h ise ödünç üst bayttan alınır.",
  gorev: [
    [
      "AX = 0400h iken yalnız AL azalsın; AH’nin değişmediğini gör.",
      "AX’e 0400 yaz, AL’yi seç.",
      (p) => p.x === 0x400 && p.h === "al",
    ],
    [
      "DEC sonunda AX tam 0 olsun; bütün yazmacı azalt.",
      "0’dan bir fazlasından başla.",
      (p) => p.x === 1 && p.h === "ax",
    ],
  ],
  kod: (p) => [`mov ax, 0${hex(S(p, "x"), 4)}h`, `dec ${p.h}`],
  anlat(p, ek) {
    const x = S(p, "x");
    const r = decSonuc(p);
    const al = p.h === "al";
    const alt = x & 255;
    const zf = (al ? r & 255 : r) === 0 ? 1 : 0;
    ek(0, `AX = **${h4(x)}**. AH = ${h2(x >> 8)}, AL = ${h2(alt)}.`, [
      yz(["AX", x]),
    ]);
    ek(
      1,
      al
        ? "Yazmacın adı **AL**: işlem 8 bitliktir. İşlemci yalnız alt bayta bakar."
        : "Yazmacın adı **AX**: işlem 16 bitliktir. İki bayt tek sayı gibi ele alınır.",
      [yz(["AX", x, "kaynak"])],
    );
    ek(
      1,
      alt === 0
        ? al
          ? `AL 00h’dir. 1 azalınca **FFh** olur; AH’den **ödünç alınmaz**, ${h2(x >> 8)} olarak kalır.`
          : `Alt bayt 00h olduğu için ödünç üst bayttan alınır: **${h4(r)}**.`
        : `Alt bayt ${h2(alt)} iken ${h2(alt - 1)} olur. Ödünç gerekmediği için AL ile AX arasında bu değerde fark yoktur.`,
      [yz(["AX", r, "hedef"])],
    );
    ek(
      1,
      `ZF, azaltılan **${al ? "8" : "16"} bitlik** değer 0 olduysa 1 olur: ZF = ${zf}. DEC, CF’ye dokunmaz; bu yüzden sayacın sıfırın altına indiğini CF’den anlayamazsın.`,
      [yz(["AX", r]), bayrak({ ZF: zf }, ["ZF"])],
    );
    return { kayit: { AX: r, ZF: zf } };
  },
});

const KAYNAK = [1, 2, 3, 4, 5];
const ORT_BAS = 0x200;
/** Bellek 200h’den başlar; beş bayt k konum sağa kopyalanır. */
export const ortusenSonuc = (p: Degerler) => {
  const k = S(p, "k");
  const b = [...KAYNAK, ...Array(5).fill(0)] as number[];
  const sira = KAYNAK.map((_, i) => (p.y === "std" ? 4 - i : i));
  const adim = sira.map((i) => {
    b[i + k] = b[i] ?? 0;
    return { i, b: [...b] };
  });
  return { b, adim };
};
const ortusen = konuYap({
  ad: "Üst üste binen kopyada yön",
  not: NOT,
  girdiler: [
    sec("y", "Yön", "cld", ["cld", "CLD (ileri)"], ["std", "STD (geri)"]),
    tam("k", "Kaç bayt sağa kopyalansın?", 1, 1, 5),
  ],
  soru: "Kopyanın son baytında hangi sayı olur?",
  cevap: (p) => ortusenSonuc(p).b[4 + S(p, "k")] ?? 0,
  neden: (p) =>
    p.y === "std"
      ? "Geriye giderken son bayt en başta, henüz bozulmadan kopyalanır."
      : "İleri giderken önce yazılan baytlar, daha okunmamış kaynağın üstüne gelebilir.",
  gorev: [
    [
      "Bir bayt sağa kaydır ve 1, 2, 3, 4, 5 sırası bozulmasın.",
      "Sondan başlamak gerekir.",
      (p) => p.y === "std" && p.k === 1,
    ],
    [
      "CLD ile de doğru sonuç al.",
      "Kaynak ile hedef hiç üst üste binmesin.",
      (p) => p.y === "cld" && p.k === 5,
    ],
  ],
  kod: (p) => {
    const g = p.y === "std" ? 4 : 0;
    return [
      ...KAYNAK.map((v, i) => `mov byte [${hex(ORT_BAS + i, 3)}h], ${v}`),
      `mov si, ${hex(ORT_BAS + g, 3)}h`,
      `mov di, ${hex(ORT_BAS + g + S(p, "k"), 3)}h`,
      "mov cx, 5",
      String(p.y),
      "rep movsb",
      "cld",
    ];
  },
  anlat(p, ek, kod) {
    const k = S(p, "k");
    const { b, adim } = ortusenSonuc(p);
    const dogru = KAYNAK.every((v, i) => b[i + k] === v);
    const i = kod.indexOf("rep movsb");
    const g = (v: number[], kay?: number): Parca => ({
      t: "sira",
      ad: `Bellek (hedef ${h4(ORT_BAS + k)} adresinden başlar)`,
      o: v.map((x, n) => ({
        v: x,
        alt: h4(ORT_BAS + n),
        rol:
          n === kay
            ? "kaynak"
            : kay !== undefined && n === kay + k
              ? "hedef"
              : null,
        not: n === k ? "hedef başı" : n === k + 4 ? "hedef sonu" : undefined,
      })),
    });
    const ilk = [...KAYNAK, ...Array(5).fill(0)] as number[];
    ek(
      [i - 4, i - 3, i - 2],
      `Kaynak 200h–204h, hedef ${h4(ORT_BAS + k)}–${h4(ORT_BAS + k + 4)}. ${k < 5 ? `**${5 - k} bayt ortaktır**: hedefe yazmak kaynağı değiştirir.` : "İki alan **birbirine değmez**."}`,
      [g(ilk)],
    );
    ek(
      i - 1,
      p.y === "std"
        ? "**STD**: SI ve DI her bayttan sonra azalır. Bu yüzden ikisi de alanın **son** baytını göstermelidir."
        : "**CLD**: SI ve DI her bayttan sonra artar. İkisi de alanın **ilk** baytını gösterir.",
      [g(ilk, p.y === "std" ? 4 : 0)],
    );
    for (const a of adim) {
      const asil = KAYNAK[a.i];
      const okunan = a.b[a.i + k];
      ek(
        i,
        `${h4(ORT_BAS + a.i)} okunur, ${h4(ORT_BAS + a.i + k)} yazılır: **${okunan}**.${okunan !== asil ? ` Burada aslında ${asil} vardı; önceki adım üstüne yazdı.` : ""}`,
        [g(a.b, a.i)],
      );
    }
    ek(
      i + 1,
      `${dogru ? "Kopya **doğru**." : "Kopya **bozuldu**: ilk bayt bütün alana yayıldı ya da tekrarlandı."} Hedef sağdaysa ve alanlar ortaksa sondan başlanır. İş bitince **CLD** yazmak, sonraki kodun ileri yön varsaymasını güvenceye alır.`,
      [
        yollar("Kural", [
          ["hedef sağda ve ortak: STD, sondan başla", k < 5 ? "etkin" : null],
          ["alanlar ayrı: CLD yeterli", k === 5 ? "etkin" : null],
        ]),
        g(b),
      ],
    );
    return {
      kayit: Object.fromEntries(b.map((v, n) => [`b:${ORT_BAS + n}`, v])),
    };
  },
});

export const ASM_EK4 = { bayraksor, decyarim, ortusen };
