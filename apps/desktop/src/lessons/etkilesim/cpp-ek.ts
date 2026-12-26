/** C++ etkileşimli konuları, ikinci bölüm (0.9.2). Programların hepsi gerçek derleyiciyle sınanır. */
import {
  type Kutucuk,
  type Parca,
  type ParcaDurumu,
  sahneci,
} from "./parca.ts";
import { type Degerler, type Konu, sayi } from "./tip.ts";

export const NOT =
  "Hazır anlatım: değerleri PraxByte hesaplar, bu ekranda kod derlenmez.";
export type K = Konu<ParcaDurumu>;

export const ana = (...govde: string[]) => [
  "int main() {",
  ...govde.map((s) => `    ${s}`),
  "}",
];
export const iostream = (...k: string[]) => ["#include <iostream>", "", ...k];
/** Metni içeren ilk satırın sırası; kod değişince vurgu kaymaz. */
export const bul = (kod: string[], parca: string) => {
  const i = kod.findIndex((s) => s.includes(parca));
  if (i < 0) throw new Error(`Satır yok: ${parca}`);
  return i;
};
export const kutu = (...k: Kutucuk[]): Parca => ({ t: "kutu", k });
export const cikti = (v: string): Parca => ({ t: "cikti", v });
export const not = (v: string): Parca => ({ t: "not", v });
export const tam = (
  id: string,
  ad: string,
  v: number,
  min: number,
  max: number,
) => ({
  id,
  ad,
  tur: "sayi" as const,
  v,
  min,
  max,
});
export const dy = (b: boolean) => (b ? "doğru" : "yanlış");

const cin: K = {
  ad: "cin ile girdi",
  not: NOT,
  girdiler: [
    {
      id: "g",
      ad: "Klavyeden yazılan",
      tur: "metin",
      v: "12 30",
      enCok: 12,
      izin: "[ \\w]*",
      kural: "en çok 12 harf, rakam ya da boşluk yaz.",
    },
  ],
  klavye: (p) => `${p.g}\n`,
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır?",
    cevap: cinSonucu(String(p.g)).yazi,
    neden:
      "cin boşlukları atlar ve sıradaki sayıyı sıradaki değişkene koyar. Sayı bulamazsa okuma başarısız olur.",
  }),
  gorevler: [
    {
      metin: "Program “Okunamadı” yazsın.",
      ipucu: "İkinci değer sayı olmazsa ne olur?",
      tamam: (p) => !cinSonucu(String(p.g)).tamam,
    },
    {
      metin: "Araya birden çok boşluk koy ama toplam yine 42 olsun.",
      ipucu: "cin, sayının önündeki boşlukların sayısına bakmaz.",
      tamam: (p) =>
        /\d {2,}\d/.test(String(p.g)) && cinSonucu(String(p.g)).yazi === "42",
    },
  ],
  hesapla(p) {
    const yazi = String(p.g);
    const s = cinSonucu(yazi);
    const kod = iostream(
      ...ana(
        "int a = 0;",
        "int b = 0;",
        "if (std::cin >> a >> b) {",
        "    std::cout << a + b;",
        "} else {",
        '    std::cout << "Okunamadı";',
        "}",
      ),
    );
    const { ek, bitir } = sahneci();
    const kalan = (n: number, vurgu: number[] = []): Parca => ({
      t: "sira",
      ad: "Okunmayı bekleyen karakterler",
      o: [...yazi.slice(n), "⏎"].map((v, i) => ({
        v: v === " " ? "␣" : v,
        rol: vurgu.includes(i) ? ("kaynak" as const) : null,
        u: vurgu[0] === i ? "tampon" : undefined,
      })),
    });
    const k = (a: number, b: number, h?: "a" | "b") =>
      kutu(
        { ad: "int a", v: a, u: "a", rol: h === "a" ? "hedef" : null },
        { ad: "int b", v: b, u: "b", rol: h === "b" ? "hedef" : null },
      );
    const satir = bul(kod, "std::cin");
    ek(
      [2, 3, 4],
      "İki değişken 0 ile başlar. Klavyeden yazılanlar Enter’a basınca sırada bekler.",
      [kalan(0), k(0, 0)],
    );
    let [a, b] = [0, 0];
    let konum = 0;
    s.okunan.forEach((o, i) => {
      const ad = i ? "b" : "a";
      const bas = o.bas - konum;
      if (i) b = o.v;
      else a = o.v;
      ek(
        satir,
        o.tamam
          ? `cin varsa boşlukları atlar ve **${o.v}** sayısını okur. Değer **${ad}** değişkenine yazılır.`
          : `cin burada bir sayı bekler ama bulamaz. Okuma **başarısız** olur ve **${ad}** 0 olur. Sonraki okumalar da çalışmaz.`,
        [
          kalan(
            konum,
            o.tamam
              ? Array.from({ length: o.son - o.bas }, (_, n) => bas + n)
              : [bas],
          ),
          k(a, b, ad),
        ],
        o.tamam
          ? { kaynak: "tampon", hedef: ad, yazi: String(o.v) }
          : undefined,
      );
      konum = o.son;
    });
    ek(
      satir,
      s.tamam
        ? "İki okuma da başarılı. Koşul **doğru** olur."
        : "Okuma başarısız olduğu için koşul **yanlış** olur. Bu denetim yazılmasaydı program yanlış değerle sürerdi.",
      [kalan(konum), k(a, b)],
    );
    ek(
      bul(kod, s.tamam ? "a + b" : "Okunamadı"),
      s.tamam
        ? `Toplam yazılır: ${a} + ${b} = **${s.yazi}**.`
        : "Öğrenciye ne olduğu söylenir.",
      [k(a, b), cikti(s.yazi)],
    );
    return { kod, adimlar: bitir({ cikti: s.yazi }) };
  },
};
/** `std::cin >> a >> b` okumasının sonucu; yalnız harf, rakam, alt çizgi ve boşluk gelir. */
function cinSonucu(g: string) {
  const okunan: { v: number; bas: number; son: number; tamam: boolean }[] = [];
  let konum = 0;
  for (let n = 0; n < 2; n++) {
    while (g[konum] === " ") konum++;
    const m = /^\d+/.exec(g.slice(konum));
    const v = Number(m?.[0] ?? 0);
    const tamam = !!m && v <= 2147483647;
    okunan.push({
      v: m && !tamam ? 2147483647 : v,
      bas: konum,
      son: konum + (m?.[0].length ?? 0),
      tamam,
    });
    konum += m?.[0].length ?? 0;
    if (!tamam) break;
  }
  const tamam = okunan.length === 2 && okunan.every((o) => o.tamam);
  // Toplam int sınırını aşmasın diye girdi en çok 12 karakterdir; yine de denetlenir.
  return {
    okunan,
    tamam,
    yazi: tamam
      ? String((okunan[0]?.v ?? 0) + (okunan[1]?.v ?? 0))
      : "Okunamadı",
  };
}
cin.denetle = (p) =>
  cinSonucu(String(p.g)).tamam &&
  Number(cinSonucu(String(p.g)).yazi) > 2147483647
    ? "Toplam int türüne sığmaz. Daha küçük sayılar yaz."
    : null;

/** cout varsayılan olarak 6 anlamlı basamak yazar. */
const coutDouble = (x: number) => String(Number(x.toPrecision(6)));
const bolme: K = {
  ad: "Tam sayı ve ondalıklı bölme",
  not: NOT,
  girdiler: [tam("a", "Bölünen", 5, -99, 99), tam("b", "Bölen", 2, -99, 99)],
  denetle: (p) =>
    p.b === 0
      ? "Tam sayıyı sıfıra bölmek tanımsız davranıştır. Bölen 0 olamaz."
      : null,
  tahmin: (p) => ({
    soru: `${p.a} / ${p.b} sonucu kaçtır? (iki int)`,
    cevap: String(Math.trunc(sayi(p, "a") / sayi(p, "b"))),
    neden:
      "İki int bölününce sonuç da int olur; kesirli kısım atılır, yuvarlanmaz.",
  }),
  gorevler: [
    {
      metin: "Tam sayı bölmesi ile ondalıklı bölme aynı sonucu versin.",
      ipucu: "Kalan 0 olmalı.",
      tamam: (p) => sayi(p, "a") % sayi(p, "b") === 0,
    },
    {
      metin: "Bölünen 0 olmasın ama tam sayı bölmesi 0 versin.",
      ipucu: "Bölen, bölünenden büyük olabilir.",
      tamam: (p) => p.a !== 0 && Math.trunc(sayi(p, "a") / sayi(p, "b")) === 0,
    },
  ],
  hesapla(p) {
    const a = sayi(p, "a");
    const b = sayi(p, "b");
    const q = Math.trunc(a / b) + 0;
    const r = (a % b) + 0;
    const d = coutDouble(a / b);
    const kod = iostream(
      ...ana(
        `int a = ${a};`,
        `int b = ${b};`,
        "std::cout << a / b << '\\n';",
        "std::cout << a % b << '\\n';",
        "std::cout << static_cast<double>(a) / b;",
      ),
    );
    const { ek, bitir } = sahneci();
    const g = [
      { ad: "int a", v: a, u: "a" },
      { ad: "int b", v: b },
    ];
    ek([3, 4], "İki sayı da **int**, yani kesirsiz sayı türündedir.", [
      kutu(...g),
    ]);
    ek(
      5,
      a % b
        ? `İki int bölünür. Gerçek sonuç ${d}, ama int kesir tutamaz: kesir **atılır** ve **${q}** kalır.`
        : `İki int bölünür ve tam bölünür: **${q}**.`,
      [kutu(...g, { ad: "a / b (int)", v: q, rol: "hedef" }), cikti(`${q}`)],
    );
    ek(
      6,
      `**%** kalanı verir: ${b} × ${q} = ${b * q}, geriye **${r}** kalır. ${r < 0 ? "Kalanın işareti bölünenin işaretidir." : ""}`.trim(),
      [kutu(...g, { ad: "a % b", v: r, rol: "hedef" }), cikti(`${q}\n${r}`)],
    );
    ek(
      7,
      "**static_cast<double>(a)**, a’nın ondalıklı bir kopyasını verir. İki taraftan biri double olunca bölme de ondalıklı yapılır. a’nın kendisi değişmez.",
      [kutu(...g, { ad: "double kopya", v: `${a}.0`, rol: "kaynak" })],
    );
    ek(
      7,
      `Şimdi sonuç **${d}**. Fark sayılarda değil, sayıların **türündedir**.`,
      [
        kutu(
          { ad: "int / int", v: q },
          { ad: "double / int", v: d, rol: "hedef" },
        ),
        cikti(`${q}\n${r}\n${d}`),
      ],
    );
    return { kod, adimlar: bitir({ cikti: `${q}\n${r}\n${d}` }) };
  },
};

const mantik: K = {
  ad: "&& ve || ile kısa devre",
  not: NOT,
  girdiler: [
    tam("yas", "Yaş", 20, 0, 99),
    { id: "bilet", ad: "Bileti var", tur: "kutu", v: false },
    { id: "davet", ad: "Davetli", tur: "kutu", v: true },
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır? (Girebilir ya da Giremez)",
    cevap:
      sayi(p, "yas") >= 18 && (p.bilet || p.davet) ? "Girebilir" : "Giremez",
    neden:
      "&& için iki taraf da doğru olmalı. || için bir tarafın doğru olması yeter.",
  }),
  gorevler: [
    {
      metin: "Bileti ve daveti olan biri yine de giremesin.",
      ipucu: "&& işaretinin sol tarafını yanlış yap.",
      tamam: (p) => sayi(p, "yas") < 18 && p.bilet === true && p.davet === true,
    },
    {
      metin: "Davetli olmayan biri girebilsin.",
      ipucu: "|| için diğer taraf doğru olmalı.",
      tamam: (p) =>
        sayi(p, "yas") >= 18 && p.bilet === true && p.davet === false,
    },
  ],
  hesapla(p) {
    const yas = sayi(p, "yas");
    const [bilet, davet] = [p.bilet === true, p.davet === true];
    const sol = yas >= 18;
    const ic = bilet || davet;
    const y = sol && ic ? "Girebilir" : "Giremez";
    const kod = iostream(
      ...ana(
        `int yas = ${yas};`,
        `bool bilet = ${bilet};`,
        `bool davet = ${davet};`,
        "if (yas >= 18 && (bilet || davet)) {",
        '    std::cout << "Girebilir";',
        "} else {",
        '    std::cout << "Giremez";',
        "}",
      ),
    );
    const { ek, bitir } = sahneci();
    type S = "etkin" | "gecti" | "elendi" | null;
    const yol = (a: S, b: S, c: S): Parca => ({
      t: "yol",
      ad: "Koşulun parçaları, soldan sağa",
      o: [
        {
          m: `yas >= 18  →  ${a ? dy(sol) : "?"}`,
          d: a,
          yazi: a === "gecti" ? "bakıldı" : undefined,
        },
        {
          m: `bilet  →  ${b === "etkin" || b === "gecti" ? dy(bilet) : b ? "bakılmadı" : "?"}`,
          d: b,
        },
        {
          m: `davet  →  ${c === "etkin" || c === "gecti" ? dy(davet) : c ? "bakılmadı" : "?"}`,
          d: c,
        },
      ],
    });
    ek([3, 4, 5], "**bool** yalnız doğru (true) ya da yanlış (false) tutar.", [
      yol(null, null, null),
    ]);
    ek(6, `Önce && işaretinin soluna bakılır: ${yas} >= 18 **${dy(sol)}**.`, [
      yol("etkin", null, null),
    ]);
    let son: Parca;
    if (!sol) {
      son = yol("gecti", "elendi", "elendi");
      ek(
        6,
        "Sol taraf yanlışsa && hiçbir durumda doğru olamaz. Parantezin içine **hiç bakılmaz**. Buna kısa devre denir.",
        [son],
      );
    } else {
      ek(6, `Sol taraf doğru, sıra parantezde. bilet **${dy(bilet)}**.`, [
        yol("gecti", "etkin", null),
      ]);
      if (bilet) {
        son = yol("gecti", "gecti", "elendi");
        ek(6, "|| için bir doğru yeter. davet değişkenine **bakılmaz**.", [
          son,
        ]);
      } else {
        son = yol("gecti", "gecti", "gecti");
        ek(
          6,
          `bilet yanlış olduğu için || sağ tarafa da bakar: davet **${dy(davet)}**.`,
          [yol("gecti", "gecti", "etkin")],
        );
      }
    }
    ek(
      bul(kod, `"${y}"`),
      `Koşulun tamamı **${dy(sol && ic)}**. “${y}” yazılır.`,
      [son, cikti(y)],
    );
    return { kod, adimlar: bitir({ cikti: y }) };
  },
};

const GUNLER = ["Pazartesi", "Salı", "Çarşamba"];
const secim: K = {
  ad: "switch ve break",
  not: NOT,
  girdiler: [
    tam("gun", "Gün numarası", 1, 0, 9),
    { id: "br", ad: "case 1 sonunda break olsun", tur: "kutu", v: true },
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır? (birden çoksa arada boşluk)",
    cevap: switchYazi(p).trim(),
    neden:
      "switch eşleşen case satırına atlar ve break görene kadar aşağı doğru sürer.",
  }),
  gorevler: [
    {
      metin: "“Bilinmiyor” yazdır.",
      ipucu: "Hiçbir case ile eşleşmeyen bir sayı seç.",
      tamam: (p) => sayi(p, "gun") < 1 || sayi(p, "gun") > 3,
    },
    {
      metin: "Tek sayı için iki gün birden yazdır.",
      ipucu: "break olmazsa bir sonraki case de çalışır.",
      tamam: (p) => p.gun === 1 && p.br === false,
    },
  ],
  hesapla(p) {
    const gun = sayi(p, "gun");
    const br = p.br === true;
    const kod = iostream(
      ...ana(
        `int gun = ${gun};`,
        "switch (gun) {",
        "case 1:",
        `    std::cout << "Pazartesi ";`,
        br ? "    break;" : "    [[fallthrough]];",
        "case 2:",
        `    std::cout << "Salı ";`,
        "    break;",
        "case 3:",
        `    std::cout << "Çarşamba ";`,
        "    break;",
        "default:",
        `    std::cout << "Bilinmiyor ";`,
        "}",
      ),
    );
    const { ek, bitir } = sahneci();
    const adlar = ["case 1", "case 2", "case 3", "default"];
    const i0 = gun >= 1 && gun <= 3 ? gun - 1 : 3;
    const yol = (i: number | null, gecen: number[] = []): Parca => ({
      t: "yol",
      ad: `switch (${gun})`,
      o: adlar.map((m, n) => ({
        m,
        d:
          n === i
            ? "etkin"
            : gecen.includes(n)
              ? "gecti"
              : i !== null
                ? "elendi"
                : null,
      })),
    });
    ek([3, 4], `**switch**, gun değişkeninin değerine bakar: ${gun}.`, [
      yol(null),
    ]);
    let c = "";
    ek(
      bul(kod, `${adlar[i0]}:`),
      i0 === 3
        ? "Eşleşen case yok. Program doğrudan **default** bölümüne atlar."
        : `Program doğrudan **case ${gun}** satırına atlar. Üstteki satırlar çalışmaz.`,
      [yol(i0), cikti(c)],
    );
    const gecen: number[] = [];
    for (let i = i0; i < 4; i++) {
      const y = GUNLER[i] ?? "Bilinmiyor";
      c += `${y} `;
      ek(bul(kod, `"${y} "`), `“${y}” yazılır.`, [yol(i, gecen), cikti(c)]);
      gecen.push(i);
      if (i === 3) break;
      const dur = i !== 0 || br;
      ek(
        bul(kod, `"${y} "`) + 1,
        dur
          ? "**break** switch’ten çıkarır."
          : "Burada break yok. **[[fallthrough]]** bunun bilerek yapıldığını derleyiciye söyler; program case 2’nin içine **devam eder**.",
        [yol(i, gecen), cikti(c)],
      );
      if (dur) break;
    }
    ek(
      bul(kod, "default") + 2,
      "switch bitti, program sonraki satırdan sürer.",
      [cikti(c)],
    );
    return { kod, adimlar: bitir({ cikti: c }) };
  },
};
function switchYazi(p: Degerler) {
  const g = sayi(p, "gun");
  if (g < 1 || g > 3) return "Bilinmiyor ";
  return g === 1 && p.br !== true ? "Pazartesi Salı " : `${GUNLER[g - 1]} `;
}

const dongu: K = {
  ad: "while ile do-while farkı",
  not: NOT,
  girdiler: [tam("n", "Başlangıç değeri", 0, -5, 5)],
  tahmin: (p) => ({
    soru: "do-while gövdesi kaç kez çalışır?",
    cevap: String(Math.max(1, sayi(p, "n"))),
    neden:
      "do-while önce gövdeyi çalıştırır, koşulu sonra sorar. Bu yüzden en az bir kez çalışır.",
  }),
  gorevler: [
    {
      metin: "İki döngü de aynı sayıda çalışsın.",
      ipucu: "Koşul ilk soruda doğru olursa ikisi de aynı davranır.",
      tamam: (p) => sayi(p, "n") >= 1,
    },
    {
      metin: "do-while bir kez çalışsın ve ekrana −3 yazsın.",
      ipucu: "Gövde, koşul sorulmadan önce sayıyı yazar.",
      tamam: (p) => p.n === -3,
    },
  ],
  hesapla(p) {
    const n0 = sayi(p, "n");
    const kod = iostream(
      ...ana(
        `int a = ${n0};`,
        "while (a > 0) {",
        "    std::cout << a << ' ';",
        "    a--;",
        "}",
        "std::cout << '|';",
        `int b = ${n0};`,
        "do {",
        "    std::cout << b << ' ';",
        "    b--;",
        "} while (b > 0);",
      ),
    );
    const { ek, bitir } = sahneci();
    let c = "";
    let [ta, tb] = [0, 0];
    const g = (a: number | null, b: number | null) => [
      kutu(
        { ad: "a (while)", v: a, alt: `gövde ${ta} kez` },
        { ad: "b (do-while)", v: b, alt: `gövde ${tb} kez` },
      ),
      cikti(c),
    ];
    let a = n0;
    ek(3, `**while** önce koşula bakar. a = ${a}.`, g(a, null));
    while (a > 0) {
      c += `${a} `;
      ta++;
      a--;
      ek(
        [4, 5, 6],
        `${a + 1} > 0 doğru. Gövde çalışır, ${a + 1} yazılır ve a **${a}** olur.`,
        g(a, null),
      );
    }
    ek(
      4,
      `${a} > 0 **yanlış**. ${ta ? "Döngü biter." : "Gövde **hiç çalışmadan** atlanır."}`,
      g(a, null),
    );
    c += "|";
    let b = n0;
    ek(
      [8, 9, 10],
      `**do-while** aynı değerle başlar: b = ${b}. Koşul sorulmadan gövdeye girilir.`,
      g(a, b),
    );
    for (;;) {
      c += `${b} `;
      tb++;
      b--;
      ek(
        [11, 12, 13],
        `${b + 1} yazılır ve b **${b}** olur. Koşul **şimdi** sorulur: ${b} > 0 ${dy(b > 0)}.`,
        g(a, b),
      );
      if (b <= 0) break;
    }
    ek(
      13,
      ta === tb
        ? `Koşul baştan doğruydu, iki döngü de ${ta} kez çalıştı.`
        : "Koşul baştan yanlıştı. while hiç, do-while **bir kez** çalıştı.",
      g(a, b),
    );
    return { kod, adimlar: bitir({ cikti: c }) };
  },
};

const icIce: K = {
  ad: "İç içe döngü ile şekil",
  not: NOT,
  girdiler: [
    tam("n", "Satır sayısı", 3, 1, 5),
    {
      id: "sekil",
      ad: "Şekil",
      tur: "sec",
      v: "dik",
      sec: [
        ["dik", "Dik üçgen"],
        ["orta", "Ortalı üçgen"],
        ["tablo", "Çarpım tablosu"],
      ],
    },
  ],
  tahmin: (p) => {
    const n = sayi(p, "n");
    return {
      soru:
        p.sekil === "tablo"
          ? "Toplam kaç sayı yazılır?"
          : "Toplam kaç yıldız yazılır?",
      cevap: String(p.sekil === "dik" ? (n * (n + 1)) / 2 : n * n),
      neden:
        p.sekil === "dik"
          ? "Her satırda bir yıldız fazla vardır: 1 + 2 + 3 + …"
          : p.sekil === "orta"
            ? "Satırlarda 1, 3, 5, … yıldız vardır; toplamları satır sayısının karesidir."
            : "Dış döngünün her turunda iç döngü baştan sona çalışır.",
    };
  },
  gorevler: [
    {
      metin: "Son satırında 9 yıldız olan ortalı üçgen çiz.",
      ipucu: "r. satırda 2 × r − 1 yıldız vardır.",
      tamam: (p) => p.sekil === "orta" && p.n === 5,
    },
    {
      metin: "Tam 10 yıldızlık dik üçgen çiz.",
      ipucu: "1 + 2 + 3 + 4 kaç eder?",
      tamam: (p) => p.sekil === "dik" && p.n === 4,
    },
  ],
  hesapla(p) {
    const n = sayi(p, "n");
    const tur = String(p.sekil);
    const govde =
      tur === "dik"
        ? [
            "    for (int s = 1; s <= r; s++) {",
            "        std::cout << '*';",
            "    }",
          ]
        : tur === "orta"
          ? [
              "    for (int b = 1; b <= n - r; b++) {",
              "        std::cout << ' ';",
              "    }",
              "    for (int s = 1; s <= 2 * r - 1; s++) {",
              "        std::cout << '*';",
              "    }",
            ]
          : [
              "    for (int s = 1; s <= n; s++) {",
              "        std::cout << r * s << ' ';",
              "    }",
            ];
    const kod = iostream(
      ...ana(
        `int n = ${n};`,
        "for (int r = 1; r <= n; r++) {",
        ...govde,
        "    std::cout << '\\n';",
        "}",
      ),
    );
    const ic = bul(kod, "int s = 1");
    const { ek, bitir } = sahneci();
    const satirlar: string[][] = [];
    let c = "";
    const g = (r: number, s: number | null, e?: [number, number]): Parca[] => [
      kutu(
        { ad: "satır r", v: r, rol: s === null ? "hedef" : null },
        { ad: "sütun s", v: s, rol: s === null ? null : "hedef" },
      ),
      { t: "izgara", ad: "Ekran", r: satirlar, e },
    ];
    ek(
      [3, 4],
      "**Dış döngü** satırları, **iç döngü** o satırdaki sütunları sayar.",
      g(1, null),
    );
    // Küçük şekilde her hücre, büyükte her satır bir adımdır; anlatım uzamaz.
    const hucreHucre = n <= 3;
    for (let r = 1; r <= n; r++) {
      const satir: string[] = [];
      satirlar.push(satir);
      if (tur === "orta") {
        for (let b = 1; b <= n - r; b++) satir.push(" ");
        c += " ".repeat(n - r);
        if (n > r)
          ek(
            [ic - 3, ic - 2],
            `r = ${r}: önce ${n} − ${r} = **${n - r} boşluk** yazılır; yıldızlar ortaya kayar.`,
            g(r, null, [r - 1, 0]),
          );
      }
      const son = tur === "dik" ? r : tur === "orta" ? 2 * r - 1 : n;
      for (let s = 1; s <= son; s++) {
        const y = tur === "tablo" ? `${r * s}` : "*";
        satir.push(y);
        c += tur === "tablo" ? `${y} ` : y;
        if (hucreHucre || s === son)
          ek(
            [ic, ic + 1],
            hucreHucre
              ? tur === "tablo"
                ? `r = ${r}, s = ${s}: ${r} × ${s} = **${y}** yazılır.`
                : `r = ${r}, s = ${s}: bir yıldız yazılır. Bu satırda ${son} yıldız olacak.`
              : `r = ${r}: iç döngü **${son} kez** çalışır ve satır dolar.`,
            g(r, s, [r - 1, satir.length - 1]),
          );
      }
      c += "\n";
    }
    ek(
      bul(kod, "'\\n'"),
      "Her satırın sonunda alt satıra geçilir. Dış döngü bitince şekil tamamlanır.",
      [{ t: "izgara", ad: "Ekran", r: satirlar }, cikti(c)],
    );
    return { kod, adimlar: bitir({ cikti: c }) };
  },
};

const kesme: K = {
  ad: "break ve continue",
  not: NOT,
  girdiler: [
    tam("atla", "Atlanacak sayı (continue)", 2, 0, 9),
    tam("dur", "Durulacak sayı (break)", 5, 0, 9),
  ],
  tahmin: (p) => ({
    soru: "Ekrana kaç sayı yazılır?",
    cevap: String(kesmeListe(p).length),
    neden: "continue yalnız o turu atlar. break döngüyü tamamen bitirir.",
  }),
  gorevler: [
    {
      metin: "Ekranda yalnız 1 ve 3 görünsün.",
      ipucu: "Biri atlanmalı, biri döngüyü bitirmeli.",
      tamam: (p) => kesmeListe(p).join() === "1,3",
    },
    {
      metin: "1’den 6’ya kadar bütün sayılar yazılsın.",
      ipucu: "Döngünün hiç uğramadığı sayıları seç.",
      tamam: (p) => kesmeListe(p).length === 6,
    },
  ],
  hesapla(p) {
    const atla = sayi(p, "atla");
    const dur = sayi(p, "dur");
    const kod = iostream(
      ...ana(
        "for (int i = 1; i <= 6; i++) {",
        `    if (i == ${dur}) break;`,
        `    if (i == ${atla}) continue;`,
        "    std::cout << i << ' ';",
        "}",
      ),
    );
    const { ek, bitir } = sahneci();
    const durum = Array.from({ length: 6 }, () => "");
    let c = "";
    const g = (i: number | null): Parca[] => [
      {
        t: "sira",
        ad: "i değerleri",
        o: durum.map((d, n) => ({
          v: n + 1,
          alt: d || "bekliyor",
          rol: n + 1 === i ? "kaynak" : null,
        })),
      },
      cikti(c),
    ];
    ek(3, "Döngü 1’den 6’ya kadar dönmek ister.", g(null));
    for (let i = 1; i <= 6; i++) {
      if (i === dur) {
        durum.fill("uğranmadı", i - 1);
        durum[i - 1] = "break";
        ek(
          4,
          `i = ${i}: koşul doğru. **break** döngüyü bitirir; ${i < 6 ? "sonraki sayılara hiç bakılmaz." : "zaten son turdu."}`,
          g(i),
        );
        break;
      }
      if (i === atla) {
        durum[i - 1] = "atlandı";
        ek(
          5,
          `i = ${i}: **continue** bu turun kalanını atlar. Yazdırma satırı çalışmaz ama döngü i++ ile sürer.`,
          g(i),
        );
        continue;
      }
      c += `${i} `;
      durum[i - 1] = "yazıldı";
      ek(6, `i = ${i}: iki koşul da yanlış. ${i} yazılır.`, g(i));
    }
    ek(7, "Döngüden çıkıldı.", g(null));
    return { kod, adimlar: bitir({ cikti: c }) };
  },
};
function kesmeListe(p: Degerler) {
  const l: number[] = [];
  for (let i = 1; i <= 6 && i !== p.dur; i++) if (i !== p.atla) l.push(i);
  return l;
}

const fonksiyon: K = {
  ad: "Fonksiyon çağrısı",
  not: NOT,
  girdiler: [
    tam("x", "Birinci sayı", 4, -99, 99),
    tam("y", "İkinci sayı", 9, -99, 99),
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır?",
    cevap: String(Math.max(sayi(p, "x"), sayi(p, "y"))),
    neden:
      "Fonksiyon iki değeri karşılaştırır ve return ile büyük olanı çağrıldığı yere gönderir.",
  }),
  gorevler: [
    {
      metin: "Fonksiyon ilk return satırından dönsün.",
      ipucu: "a > b doğru olmalı.",
      tamam: (p) => sayi(p, "x") > sayi(p, "y"),
    },
    {
      metin: "İki sayı eşit olsun; hangi return çalışır, izle.",
      ipucu: "a > b eşitlikte doğru mudur?",
      tamam: (p) => p.x === p.y,
    },
  ],
  hesapla(p) {
    const x = sayi(p, "x");
    const y = sayi(p, "y");
    const r = Math.max(x, y);
    const kod = iostream(
      "int buyuk(int a, int b) {",
      "    if (a > b) return a;",
      "    return b;",
      "}",
      "",
      ...ana(
        `int x = ${x};`,
        `int y = ${y};`,
        "int sonuc = buyuk(x, y);",
        "std::cout << sonuc;",
      ),
    );
    const { ek, bitir } = sahneci();
    const m = (s: number | null, rol?: boolean) => [
      not("main fonksiyonunun değişkenleri"),
      kutu(
        { ad: "x", v: x, u: "x" },
        { ad: "y", v: y, u: "y" },
        { ad: "sonuc", v: s, u: "sonuc", rol: rol ? "hedef" : null },
      ),
    ];
    const f = (a: number | null, donen: number | null) => [
      not("buyuk fonksiyonunun değişkenleri"),
      kutu(
        { ad: "a", v: a, u: "pa" },
        { ad: "b", v: a === null ? null : y, u: "pb" },
        {
          ad: "return",
          v: donen,
          u: "don",
          rol: donen === null ? null : "kaynak",
        },
      ),
    ];
    const cagri = bul(kod, "buyuk(x, y)");
    ek(
      [8, 9],
      "Bu örnekte ilk adım **main** içindedir. buyuk fonksiyonu yalnız çağrılınca çalışır.",
      [...m(null)],
    );
    ek(
      [cagri, 2],
      `Çağrı anında x ve y’nin değerleri **a** ve **b** parametrelerine kopyalanır. main bekler.`,
      [...m(null), ...f(x, null)],
      { kaynak: "x", hedef: "pa", yazi: String(x) },
    );
    ek(
      3,
      `${x} > ${y} **${dy(x > y)}**. ${x > y ? "Fonksiyon burada biter." : "Bu return çalışmaz, sıradaki satıra geçilir."}`,
      [...m(null), ...f(x, x > y ? x : null)],
    );
    if (x <= y)
      ek(4, `**return b** ile ${y} değeri gönderilir.`, [
        ...m(null),
        ...f(x, y),
      ]);
    ek(
      cagri,
      `Çağrının yerine **${r}** gelir ve sonuc değişkenine yazılır. a ve b artık yoktur.`,
      [...m(r, true)],
    );
    ek(cagri + 1, "Sonuç ekrana yazılır.", [...m(r), cikti(String(r))]);
    return { kod, adimlar: bitir({ cikti: String(r) }) };
  },
};

const parametre: K = {
  ad: "Değerle ve referansla parametre",
  not: NOT,
  girdiler: [
    tam("x", "x’in değeri", 10, -99, 99),
    {
      id: "tur",
      ad: "Parametre",
      tur: "sec",
      v: "deger",
      sec: [
        ["deger", "int n (değer)"],
        ["ref", "int& n (referans)"],
      ],
    },
  ],
  tahmin: (p) => ({
    soru: "Çağrıdan sonra x kaç olur?",
    cevap: String(p.tur === "ref" ? sayi(p, "x") * 2 : p.x),
    neden:
      p.tur === "ref"
        ? "Referans, x’in diğer adıdır; n değişince x değişir."
        : "Değerle geçişte fonksiyon yalnız kendi kopyasını değiştirir.",
  }),
  gorevler: [
    {
      metin: "Fonksiyon x’i gerçekten 50 yapsın.",
      ipucu: "Parametre referans olmalı ve sayı iki katına çıkıyor.",
      tamam: (p) => p.tur === "ref" && p.x === 25,
    },
    {
      metin: "Referans kullan ama x yine de değişmesin.",
      ipucu: "Hangi sayının iki katı kendisidir?",
      tamam: (p) => p.tur === "ref" && p.x === 0,
    },
  ],
  hesapla(p) {
    const x = sayi(p, "x");
    const ref = p.tur === "ref";
    const son = ref ? x * 2 : x;
    const kod = iostream(
      `int ikiKat(int${ref ? "&" : ""} n) {`,
      "    n = n * 2;",
      "    return n;",
      "}",
      "",
      ...ana(
        `int x = ${x};`,
        "int y = ikiKat(x);",
        "std::cout << x << ' ' << y;",
      ),
    );
    const { ek, bitir } = sahneci();
    const g = (vx: number, n: number | null, h?: "x" | "n"): Parca[] => [
      ref
        ? kutu({
            ad: n === null ? "x" : "x, diğer adı n",
            v: vx,
            u: "x",
            rol: h ? "hedef" : null,
          })
        : kutu(
            { ad: "x (main)", v: vx, u: "x" },
            { ad: "n (ikiKat)", v: n, u: "n", rol: h ? "hedef" : null },
          ),
    ];
    ek(8, `main içinde x = ${x}.`, g(x, null));
    ek(
      [9, 2],
      ref
        ? "Parametre **int&**. Kopya oluşmaz; **n**, x’in ikinci adı olur."
        : "Parametre **int**. x’in değeri **n** adlı yeni bir değişkene kopyalanır.",
      g(x, x),
      ref ? undefined : { kaynak: "x", hedef: "n", yazi: String(x) },
    );
    ek(
      3,
      ref
        ? `n değişince aynı yerdeki **x de ${x * 2}** olur.`
        : `Yalnız **n** ${x * 2} olur. x yerinde ${x} olarak durur.`,
      g(son, x * 2, "n"),
    );
    ek(
      [4, 9],
      `Fonksiyon ${x * 2} döndürür ve bu değer y’ye yazılır. ${ref ? "" : "n yok olur."}`.trim(),
      [kutu({ ad: "x", v: son }, { ad: "y", v: x * 2, rol: "hedef" })],
    );
    ek(
      10,
      ref
        ? "x de değişti. Çağrı satırına bakınca bunu görmek zordur; bu yüzden referans yalnız gerektiğinde kullanılır."
        : "x değişmedi. Sonucu almak için **return** değeri kullanıldı.",
      [
        kutu({ ad: "x", v: son }, { ad: "y", v: x * 2 }),
        cikti(`${son} ${x * 2}`),
      ],
    );
    return { kod, adimlar: bitir({ cikti: `${son} ${x * 2}` }) };
  },
};

const referans: K = {
  ad: "Kopya ve referans",
  not: NOT,
  girdiler: [
    tam("a", "a’nın ilk değeri", 5, -99, 99),
    tam("y", "r’ye yazılan değer", 8, -99, 99),
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır? (a ve kopya, arada boşluk)",
    cevap: `${p.y} ${p.a}`,
    neden:
      "r, a’nın diğer adıdır. r’ye yazmak a’yı değiştirir; kopya ayrı bir değişkendir.",
  }),
  gorevler: [
    {
      metin: "a ile kopya sonunda aynı olsun.",
      ipucu: "r’ye hangi değer yazılırsa a eski hâlinde kalır?",
      tamam: (p) => p.a === p.y,
    },
    {
      metin: "a, r üzerinden 0 olsun; kopya 0 olmasın.",
      ipucu: "r’ye yazılan değer a’nın son değeridir.",
      tamam: (p) => p.y === 0 && p.a !== 0,
    },
  ],
  hesapla(p) {
    const a = sayi(p, "a");
    const y = sayi(p, "y");
    const kod = iostream(
      ...ana(
        `int a = ${a};`,
        "int kopya = a;",
        "int& r = a;",
        `r = ${y};`,
        "std::cout << a << ' ' << kopya;",
      ),
    );
    const { ek, bitir } = sahneci();
    ek(3, `**a** için bellekte bir yer ayrılır: ${a}.`, [
      kutu({ ad: "a", v: a, u: "a", rol: "hedef" }),
    ]);
    ek(
      4,
      "**kopya** ayrı bir yerdir. a’nın o andaki değerini alır.",
      [
        kutu(
          { ad: "a", v: a, u: "a", rol: "kaynak" },
          { ad: "kopya", v: a, u: "k", rol: "hedef" },
        ),
      ],
      { kaynak: "a", hedef: "k", yazi: String(a) },
    );
    ek(
      5,
      "**int& r = a** yeni bir int oluşturmaz. **r**, aynı yerin ikinci adıdır.",
      [kutu({ ad: "a, diğer adı r", v: a }, { ad: "kopya", v: a })],
    );
    ek(
      6,
      `r’ye ${y} yazılır. Yer aynı olduğu için **a da ${y}** olur. kopya etkilenmez.`,
      [
        kutu(
          { ad: "a, diğer adı r", v: y, rol: "hedef" },
          { ad: "kopya", v: a },
        ),
      ],
    );
    ek(7, "Sonuç: referans aynı değişken, kopya ayrı değişkendir.", [
      kutu({ ad: "a, diğer adı r", v: y }, { ad: "kopya", v: a }),
      cikti(`${y} ${a}`),
    ]);
    return { kod, adimlar: bitir({ cikti: `${y} ${a}` }) };
  },
};

const isaretci: K = {
  ad: "Pointer: adres ve değer",
  not: `${NOT} Adresler temsilîdir; gerçek adres her çalıştırmada değişebilir.`,
  girdiler: [
    tam("a", "a", 5, -99, 99),
    tam("b", "b", 9, -99, 99),
    tam("y", "*p ile yazılan", 20, -99, 99),
    {
      id: "hedef",
      ad: "p sonra neyi göstersin?",
      tur: "sec",
      v: "b",
      sec: [
        ["a", "a (&a)"],
        ["b", "b (&b)"],
      ],
    },
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır? (a ve b, arada boşluk)",
    cevap: p.hedef === "b" ? `${p.a} ${p.y}` : `${p.y} ${p.b}`,
    neden:
      "*p, p’de adresi duran değişkendir. Yazma, p o anda neyi gösteriyorsa ona yapılır.",
  }),
  gorevler: [
    {
      metin: "a, *p üzerinden değişsin; b aynı kalsın.",
      ipucu: "p son olarak a’nın adresini tutmalı.",
      tamam: (p) => p.hedef === "a" && p.y !== p.a,
    },
    {
      metin: "Yazma işlemi olsun ama hiçbir değer değişmiş görünmesin.",
      ipucu: "Gösterilen değişkende zaten duran sayıyı yaz.",
      tamam: (p) => p.y === (p.hedef === "a" ? p.a : p.b),
    },
  ],
  hesapla(p) {
    const y = sayi(p, "y");
    let [a, b] = [sayi(p, "a"), sayi(p, "b")];
    const h = p.hedef === "b" ? "b" : "a";
    const kod = iostream(
      ...ana(
        `int a = ${a};`,
        `int b = ${b};`,
        "int* p = &a;",
        `p = &${h};`,
        `*p = ${y};`,
        "std::cout << a << ' ' << b;",
      ),
    );
    const { ek, bitir } = sahneci();
    const [A, B] = ["1000", "1004"];
    const g = (ptr: string | null, rol?: "a" | "b" | "p", kaynak?: "a" | "b") =>
      kutu(
        {
          ad: "a",
          v: a,
          u: "a",
          alt: `adres ${A}${ptr === A ? " ← p" : ""}`,
          rol: rol === "a" ? "hedef" : kaynak === "a" ? "kaynak" : null,
        },
        {
          ad: "b",
          v: b,
          u: "b",
          alt: `adres ${B}${ptr === B ? " ← p" : ""}`,
          rol: rol === "b" ? "hedef" : kaynak === "b" ? "kaynak" : null,
        },
        {
          ad: "p (adres tutar)",
          v: ptr,
          u: "p",
          rol: rol === "p" ? "hedef" : null,
        },
      );
    ek(
      [3, 4],
      "Her değişkenin bellekte bir **adresi** vardır. Buradaki adresler örnektir.",
      [g(null)],
    );
    ek(
      5,
      `**&a** “a’nın adresi” demektir. p, a’nın değerini değil **adresini** (${A}) tutar.`,
      [g(A, "p")],
    );
    const ptr = h === "b" ? B : A;
    ek(
      6,
      h === "b"
        ? `p’ye b’nin adresi yazılır. Değişen yalnız **p’dir**; a ve b aynı kalır.`
        : "p’ye yine a’nın adresi yazılır; bir şey değişmez.",
      [g(ptr, "p")],
    );
    if (h === "b") b = y;
    else a = y;
    ek(
      7,
      `Tanımdan sonra p’nin önüne konan yıldız “p’nin gösterdiği yer” demektir. p, ${ptr} adresini tuttuğu için ${y} değeri **${h}** değişkenine yazılır.`,
      [g(ptr, h)],
    );
    ek(
      8,
      "a ve b yazdırılır. Hangi değişkenin değiştiğini p’nin tuttuğu adres belirledi.",
      [g(ptr), cikti(`${a} ${b}`)],
    );
    return { kod, adimlar: bitir({ cikti: `${a} ${b}` }) };
  },
};

const metin: K = {
  ad: "string: sıra ve uzunluk",
  not: `${NOT} Türkçe harfler UTF-8’de birden çok char tuttuğu için bu örnekte yalnız İngilizce harf kullanılır.`,
  girdiler: [
    {
      id: "s",
      ad: "Sözcük",
      tur: "metin",
      v: "kalem",
      enCok: 8,
      izin: "[A-Za-z]{1,8}",
      kural: "1 ile 8 arasında İngilizce harf yaz.",
    },
    tam("i", "Değişecek sıra", 0, 0, 7),
  ],
  denetle: (p) =>
    sayi(p, "i") >= String(p.s).length
      ? `Bu sözcükte son sıra ${String(p.s).length - 1}. Dışarıdaki sıraya s[i] ile erişilmez.`
      : null,
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır?",
    cevap: `${metinSonucu(p)} ${String(p.s).length + 1}`,
    neden:
      "s[i] tek harfi değiştirir. += sona ekler, bu yüzden uzunluk bir artar.",
  }),
  gorevler: [
    {
      metin: "Sonuçta “Xasa!” yazsın.",
      ipucu: "İlk sıranın numarası 0’dır.",
      tamam: (p) => metinSonucu(p) === "Xasa!",
    },
    {
      metin: "En az 3 harfli bir sözcüğün son harfini değiştir.",
      ipucu: "Son sıra, uzunluğun bir eksiğidir.",
      tamam: (p) =>
        String(p.s).length > 2 && sayi(p, "i") === String(p.s).length - 1,
    },
  ],
  hesapla(p) {
    const s = String(p.s);
    const i = sayi(p, "i");
    const s2 = `${s.slice(0, i)}X${s.slice(i + 1)}`;
    const kod = [
      "#include <iostream>",
      "#include <string>",
      "",
      ...ana(
        `std::string s = "${s}";`,
        `s[${i}] = 'X';`,
        "s += '!';",
        "std::cout << s << ' ' << s.size();",
      ),
    ];
    const { ek, bitir } = sahneci();
    const g = (m: string, r?: number): Parca => ({
      t: "sira",
      ad: `s, uzunluk ${m.length}`,
      o: [...m].map((v, n) => ({
        v,
        alt: `s[${n}]`,
        rol: n === r ? "hedef" : null,
      })),
    });
    ek(
      4,
      `**string** harfleri sırayla tutar. Sıra **0’dan** başlar; ${s.length} harf için son sıra numarası: ${s.length - 1}.`,
      [g(s)],
    );
    ek(
      5,
      `**s[${i}]** tek bir harftir. ${s[i]} yerine X yazılır. Tek harf için tek tırnak kullanılır.`,
      [g(s2, i)],
    );
    ek(6, "**+=** sona ekler. string kendi yerini kendisi büyütür.", [
      g(`${s2}!`, s.length),
    ]);
    ek(
      7,
      "**size()** char sayısını verir. Burada her harf ve ünlem birer char tutar. Son geçerli indis bu sayıdan bir eksiktir.",
      [g(`${s2}!`), cikti(`${s2}! ${s.length + 1}`)],
    );
    return { kod, adimlar: bitir({ cikti: `${s2}! ${s.length + 1}` }) };
  },
};
function metinSonucu(p: Degerler) {
  const s = String(p.s);
  const i = sayi(p, "i");
  return `${s.slice(0, i)}X${s.slice(i + 1)}!`;
}

const vektor: K = {
  ad: "vector: büyüyen dizi",
  not: NOT,
  girdiler: [
    tam("e", "Sona eklenen", 30, -99, 99),
    tam("n", "Kaç kez pop_back()", 1, 0, 3),
  ],
  tahmin: (p) => ({
    soru: "size() sonunda kaç olur?",
    cevap: String(3 - sayi(p, "n")),
    neden: "push_back bir eleman ekler, pop_back sondaki elemanı çıkarır.",
  }),
  gorevler: [
    {
      metin: "vector sonunda boş kalsın.",
      ipucu: "Eklemeden sonra üç eleman var.",
      tamam: (p) => p.n === 3,
    },
    {
      metin: "Toplam 0 olsun ve vector’da üç eleman kalsın.",
      ipucu: "10 + 20 + eklenen = 0.",
      tamam: (p) => p.n === 0 && p.e === -30,
    },
  ],
  hesapla(p) {
    const e = sayi(p, "e");
    const n = sayi(p, "n");
    const kod = [
      "#include <iostream>",
      "#include <vector>",
      "",
      ...ana(
        "std::vector<int> v = {10, 20};",
        `v.push_back(${e});`,
        ...Array.from({ length: n }, () => "v.pop_back();"),
        "int toplam = 0;",
        "for (int x : v) toplam += x;",
        "std::cout << v.size() << ' ' << toplam;",
      ),
    ];
    const { ek, bitir } = sahneci();
    const v = [10, 20];
    const g = (r?: number, rol: "hedef" | "kaynak" = "hedef"): Parca => ({
      t: "sira",
      ad: v.length ? `v, size() = ${v.length}` : "v boş, size() = 0",
      o: v.map((x, i) => ({
        v: x,
        alt: `v[${i}]`,
        rol: i === r ? rol : null,
        u: `v${i}`,
      })),
    });
    ek(
      4,
      "**vector**, boyu program çalışırken değişebilen dizidir. İki elemanla başlar.",
      [g()],
    );
    v.push(e);
    ek(5, `**push_back(${e})** sona ekler. Boyut 3 olur.`, [g(2)]);
    for (let i = 0; i < n; i++) {
      const c = v.pop();
      ek(
        6 + i,
        `**pop_back()** sondaki elemanı (${c}) çıkarır. ${v.length ? "Diğerleri yerinde kalır." : "vector boşaldı; bundan sonra pop_back() çağırmak **tanımsız davranıştır**."}`,
        [g()],
      );
    }
    let t = 0;
    const d = bul(kod, "for (int x");
    v.forEach((x, i) => {
      t += x;
      ek(
        d,
        `x sırayla her elemanın kopyasını alır: ${x}. Toplam **${t}**.`,
        [g(i, "kaynak"), kutu({ ad: "toplam", v: t, u: "t", rol: "hedef" })],
        { kaynak: `v${i}`, hedef: "t", yazi: String(x) },
      );
    });
    const c = `${v.length} ${t}`;
    ek(
      d + 1,
      "Boyut ve toplam yazılır. Döngüde elle sıra numarası tutmak gerekmedi.",
      [g(), cikti(c)],
    );
    return { kod, adimlar: bitir({ cikti: c }) };
  },
};

const siralama: K = {
  ad: "Kabarcık sıralaması",
  not: NOT,
  girdiler: [4, 1, 3, 2].map((v, i) => tam(`d${i}`, `d[${i}]`, v, 0, 99)),
  tahmin: (p) => ({
    soru: "İlk tur bitince en sondaki sayı kaçtır?",
    cevap: String(Math.max(...[0, 1, 2, 3].map((i) => sayi(p, `d${i}`)))),
    neden:
      "Her karşılaştırmada büyük olan sağa geçer. En büyük sayı ilk turda sona ulaşır.",
  }),
  gorevler: [
    {
      metin: "Hiç yer değiştirme olmasın.",
      ipucu: "Sayılar zaten küçükten büyüğe dizili olmalı.",
      tamam: (p) => siralamaTakas(p) === 0,
    },
    {
      metin: "En çok yer değiştirme olan sırayı kur (6 kez).",
      ipucu: "Her çift ters sırada olmalı.",
      tamam: (p) => siralamaTakas(p) === 6,
    },
  ],
  hesapla(p) {
    const v = [0, 1, 2, 3].map((i) => sayi(p, `d${i}`));
    const kod = [
      "#include <iostream>",
      "#include <utility>",
      "",
      ...ana(
        `int d[4] = {${v.join(", ")}};`,
        "for (int tur = 0; tur < 3; tur++) {",
        "    for (int i = 0; i < 3 - tur; i++) {",
        "        if (d[i] > d[i + 1]) {",
        "            std::swap(d[i], d[i + 1]);",
        "        }",
        "    }",
        "}",
        "for (int x : d) std::cout << x << ' ';",
      ),
    ];
    const { ek, bitir } = sahneci();
    let hazir = 0;
    const g = (i?: number, rol: "kaynak" | "hedef" = "kaynak"): Parca => ({
      t: "sira",
      ad: "d dizisi",
      o: v.map((x, n) => ({
        v: x,
        alt: `d[${n}]`,
        u: `d${n}`,
        rol: i !== undefined && (n === i || n === i + 1) ? rol : null,
        not: n >= 4 - hazir ? "yerinde" : undefined,
      })),
    });
    ek(
      [4, 5, 6],
      "Yan yana iki sayı karşılaştırılır. Soldaki büyükse yer değiştirirler. Bu, dizinin sonuna kadar sürer.",
      [g()],
    );
    let takas = 0;
    for (let tur = 0; tur < 3; tur++) {
      for (let i = 0; i < 3 - tur; i++) {
        const [a, b] = [v[i] as number, v[i + 1] as number];
        if (a > b) {
          v[i] = b;
          v[i + 1] = a;
          takas++;
          ek(
            [7, 8],
            `${tur + 1}. tur: ${a} > ${b} doğru. **Yer değiştirirler.**`,
            [g(i, "hedef"), kutu({ ad: "yer değiştirme", v: takas })],
            { kaynak: `d${i}`, hedef: `d${i + 1}`, yazi: String(a) },
          );
        } else
          ek(7, `${tur + 1}. tur: ${a} > ${b} yanlış. Yerlerinde kalırlar.`, [
            g(i),
            kutu({ ad: "yer değiştirme", v: takas }),
          ]);
      }
      hazir++;
      ek(
        6,
        `${tur + 1}. tur bitti. ${v[3 - tur]} kesin yerinde; sonraki tur bir karşılaştırma kısalır.`,
        [g(), kutu({ ad: "yer değiştirme", v: takas })],
      );
    }
    const c = v.map((x) => `${x} `).join("");
    ek(
      12,
      `Dizi sıralandı. ${takas} yer değiştirme oldu. Büyük dizilerde genellikle **std::sort** daha hızlıdır.`,
      [g(), cikti(c)],
    );
    return { kod, adimlar: bitir({ cikti: c }) };
  },
};
function siralamaTakas(p: Degerler) {
  const v = [0, 1, 2, 3].map((i) => sayi(p, `d${i}`));
  let n = 0;
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++) if ((v[i] ?? 0) > (v[j] ?? 0)) n++;
  return n;
}

const sinif: K = {
  ad: "Sınıf ve nesne",
  not: NOT,
  girdiler: [
    tam("y", "a hesabına yatırılan", 100, 0, 500),
    tam("c", "a hesabından çekilen", 30, 0, 500),
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır? (a ve b bakiyesi, arada boşluk)",
    cevap: `${sayi(p, "c") > sayi(p, "y") ? p.y : sayi(p, "y") - sayi(p, "c")} 0`,
    neden:
      "a ve b aynı sınıftan üretildi ama her nesnenin kendi bakiyesi vardır.",
  }),
  gorevler: [
    {
      metin: "Çekme işlemi reddedilsin.",
      ipucu: "Bakiyeden fazlasını çekmeyi dene.",
      tamam: (p) => sayi(p, "c") > sayi(p, "y"),
    },
    {
      metin: "a hesabındaki paranın tamamını çek (0’dan fazla olsun).",
      ipucu: "Koşul, eşit tutara izin veriyor mu?",
      tamam: (p) => p.c === p.y && sayi(p, "y") > 0,
    },
  ],
  hesapla(p) {
    const y = sayi(p, "y");
    const c = sayi(p, "c");
    const olur = c <= y;
    const son = olur ? y - c : y;
    const kod = iostream(
      "class Hesap {",
      "public:",
      "    void yatir(int t) { bakiye += t; }",
      "    void cek(int t) {",
      "        if (t <= bakiye) bakiye -= t;",
      "    }",
      "    int goster() const { return bakiye; }",
      "private:",
      "    int bakiye = 0;",
      "};",
      "",
      ...ana(
        "Hesap a;",
        "Hesap b;",
        `a.yatir(${y});`,
        `a.cek(${c});`,
        "std::cout << a.goster() << ' ' << b.goster();",
      ),
    );
    const { ek, bitir } = sahneci();
    const g = (a: number | null, b: number | null, h = false) =>
      kutu(
        { ad: "nesne a", v: a, alt: "bakiye", rol: h ? "hedef" : null },
        { ad: "nesne b", v: b, alt: "bakiye" },
      );
    const m = bul(kod, "Hesap a;");
    ek(
      [2, 10],
      "**class** bir kalıptır: hangi bilgi tutulacak ve ne yapılabilecek, burada yazar. Kalıp tek başına yer tutan bir hesap oluşturmaz.",
      [g(null, null)],
    );
    ek(
      [m, m + 1],
      "Kalıptan iki **nesne** üretilir. İkisinin de **kendi bakiyesi** vardır ve 0 ile başlar.",
      [g(0, 0)],
    );
    ek([m + 2, 4], `**a.yatir(${y})** yalnız a nesnesi üzerinde çalışır.`, [
      g(y, 0, true),
    ]);
    ek(
      [m + 3, 5, 6],
      olur
        ? `${c} <= ${y} doğru. Bakiye **${son}** olur.`
        : `${c} <= ${y} **yanlış**. Bakiye değişmez; sınıf geçersiz işlemi engelledi.`,
      [g(son, 0, olur)],
    );
    ek(
      9,
      "bakiye **private** bölümündedir. main içinden a.bakiye yazılamaz; değişiklik yalnız fonksiyonlarla olur.",
      [g(son, 0)],
    );
    ek(m + 4, "İki bakiye yazılır. b nesnesine hiç dokunulmadı.", [
      g(son, 0),
      cikti(`${son} 0`),
    ]);
    return { kod, adimlar: bitir({ cikti: `${son} 0` }) };
  },
};

const yapi: K = {
  ad: "struct ve kopyası",
  not: NOT,
  girdiler: [
    tam("x", "a noktasının x değeri", 3, -99, 99),
    tam("z", "b.x’e yazılan", 10, -99, 99),
    {
      id: "tur",
      ad: "b nasıl tanımlansın?",
      tur: "sec",
      v: "kopya",
      sec: [
        ["kopya", "Nokta b = a; (kopya)"],
        ["ref", "Nokta& b = a; (takma ad)"],
      ],
    },
  ],
  tahmin: (p) => ({
    soru: "Sonda a.x kaç olur?",
    cevap: String(p.tur === "ref" ? p.z : p.x),
    neden:
      p.tur === "ref"
        ? "b, a’nın takma adıdır. b.x’e yazmak a.x’e yazmaktır."
        : "b ayrı bir nesnedir; a’nın üyeleri ona bir kez kopyalanır.",
  }),
  gorevler: [
    {
      metin: "b üzerinden a.x’i 50 yap.",
      ipucu: "b, a’nın kendisini göstermeli.",
      tamam: (p) => p.tur === "ref" && p.z === 50,
    },
    {
      metin: "b bir kopya olsun ama iki nesnenin x değeri yine eşit çıksın.",
      ipucu: "Kopyaya, a.x ile aynı sayıyı yaz.",
      tamam: (p) => p.tur === "kopya" && p.x === p.z,
    },
  ],
  hesapla(p) {
    const [x, z] = [sayi(p, "x"), sayi(p, "z")];
    const ref = p.tur === "ref";
    const kod = iostream(
      "struct Nokta {",
      "    int x;",
      "    int y;",
      "};",
      "",
      ...ana(
        `Nokta a{${x}, 7};`,
        ref ? "Nokta& b = a;" : "Nokta b = a;",
        `b.x = ${z};`,
        "std::cout << a.x << ' ' << b.x;",
      ),
    );
    const { ek, bitir } = sahneci();
    const m = bul(kod, "Nokta a{");
    const g = (ax: number | null, bx: number | null, yeni = false) =>
      ref
        ? kutu(
            {
              ad: bx === null ? "a.x" : "a.x = b.x",
              v: ax,
              u: "ax",
              rol: yeni ? "hedef" : null,
            },
            {
              ad: bx === null ? "a.y" : "a.y = b.y",
              v: ax === null ? null : 7,
            },
          )
        : kutu(
            { ad: "a.x", v: ax, u: "ax" },
            { ad: "a.y", v: ax === null ? null : 7 },
            { ad: "b.x", v: bx, u: "bx", rol: yeni ? "hedef" : null },
            { ad: "b.y", v: bx === null ? null : 7 },
          );
    ek(
      [2, 3, 4],
      "**struct**, birbirine ait değerleri tek ad altında toplar. Bu satırlar yalnız kalıptır; henüz bir nokta yoktur.",
      [g(null, null)],
    );
    ek(
      m,
      `**a** oluşur. Süslü ayraçtaki değerler üyelere yazılış sırasıyla gider: x = ${x}, y = 7.`,
      [g(x, null)],
    );
    ek(
      m + 1,
      ref
        ? "**&** ile b yeni bir nesne olmaz. Aynı nesnenin ikinci adıdır."
        : "a’nın **bütün üyeleri** b’ye kopyalanır. Artık iki ayrı nesne vardır.",
      [g(x, x)],
      ref ? undefined : { kaynak: "ax", hedef: "bx", yazi: String(x) },
    );
    ek(
      m + 2,
      ref
        ? `b.x’e ${z} yazılır. Tek nesne olduğu için **a.x de ${z}** olur.`
        : `Yalnız b.x ${z} olur. **a.x değişmez**, hâlâ ${x}.`,
      [g(ref ? z : x, z, true)],
    );
    const c = `${ref ? z : x} ${z}`;
    ek(
      m + 3,
      "Üyeye **nokta** ile ulaşılır. Çıktıda önce a.x, sonra b.x yazar.",
      [g(ref ? z : x, z), cikti(c)],
    );
    return { kod, adimlar: bitir({ cikti: c }) };
  },
};

const dinamik: K = {
  ad: "new ve delete",
  not: `${NOT} Adresler gösterilmez. Her çalıştırmada değişebilir.`,
  girdiler: [
    tam("v", "Öbekteki ilk değer", 5, -99, 99),
    tam("e", "Eklenen", 3, -99, 99),
    { id: "sil", ad: "delete p; satırı var", tur: "kutu", v: true },
  ],
  tahmin: (p) => ({
    soru: "Ekrana ne yazılır?",
    cevap: String(sayi(p, "v") + sayi(p, "e")),
    neden: "*p, p’nin gösterdiği yerdeki değerdir. Ekleme o yerde yapılır.",
  }),
  gorevler: [
    {
      metin: "Belleği geri vermeyi unut ve sızıntıyı gör.",
      ipucu: "delete satırını kaldır.",
      tamam: (p) => p.sil === false,
    },
    {
      metin: "Ekrana 0 yazılsın ve bellek geri verilsin.",
      ipucu: "Eklenen sayı, ilk değerin ters işaretlisi olmalı.",
      tamam: (p) => p.sil === true && sayi(p, "v") + sayi(p, "e") === 0,
    },
  ],
  hesapla(p) {
    const [v, e] = [sayi(p, "v"), sayi(p, "e")];
    const s = v + e;
    const kod = iostream(
      ...ana(
        `int* p = new int(${v});`,
        `*p += ${e};`,
        "std::cout << *p;",
        ...(p.sil ? ["delete p;"] : []),
        "p = nullptr;",
      ),
    );
    const { ek, bitir } = sahneci();
    const m = bul(kod, "new int");
    const g = (
      ptr: string | null,
      obek: number | null,
      alt: string,
      hedef = false,
    ) =>
      kutu(
        { ad: "p", v: ptr, alt: "yığında" },
        { ad: "adsız int", v: obek, alt, rol: hedef ? "hedef" : null },
      );
    ek(
      m,
      "Eşittirin sağı önce çalışır: **new**, öbekte (heap) bir int’lik yer ayırır. Bu yerin **adı yoktur**.",
      [g(null, v, "öbekte", true)],
    );
    ek(m, "new, ayırdığı yerin **adresini** verir. p bu adresi saklar.", [
      g("adres", v, "öbekte"),
    ]);
    ek(
      m + 1,
      `*p ile adsız int’e ulaşılır: ${v} + (${e}) = **${s}**. p’deki adres değişmez.`,
      [g("adres", s, "öbekte", true)],
    );
    ek(m + 2, "Adres değil, o adresteki değer yazılır.", [
      g("adres", s, "öbekte"),
      cikti(String(s)),
    ]);
    if (p.sil) {
      ek(
        m + 3,
        "**delete** öbekteki yeri geri verir. p kendiliğinden nullptr olmaz. Artık *p ile o yerdeki değeri okumak **tanımsız davranıştır**.",
        [g("eski adres", null, "geri verildi"), cikti(String(s))],
      );
      ek(
        m + 4,
        "p’ye **nullptr** yazılır: hiçbir yeri göstermediği artık açıkça bellidir.",
        [g("nullptr", null, "geri verildi"), cikti(String(s))],
      );
    } else
      ek(
        m + 3,
        "Adres kayboldu ama yer hâlâ ayrılmış durumda. Ona artık kimse ulaşamaz ve onu geri veremez: **bellek sızıntısı**.",
        [g("nullptr", s, "öbekte, sahipsiz"), cikti(String(s))],
      );
    ek(
      m,
      "Yeni kodda bu işi elle yapma: **std::vector** ve **std::unique_ptr** belleği kendiliğinden geri verir.",
      [
        g(
          "nullptr",
          p.sil ? null : s,
          p.sil ? "geri verildi" : "öbekte, sahipsiz",
        ),
        cikti(String(s)),
      ],
    );
    return { kod, adimlar: bitir({ cikti: String(s) }) };
  },
};

const yiginKuyruk: K = {
  ad: "Yığın ve kuyruk",
  not: NOT,
  girdiler: [
    {
      id: "tur",
      ad: "Yapı",
      tur: "sec",
      v: "stack",
      sec: [
        ["stack", "std::stack (yığın)"],
        ["queue", "std::queue (kuyruk)"],
      ],
    },
    tam("a", "1. eklenen", 10, 0, 99),
    tam("b", "2. eklenen", 20, 0, 99),
    tam("c", "3. eklenen", 30, 0, 99),
  ],
  tahmin: (p) => ({
    soru: "İlk çıkan sayı hangisidir?",
    cevap: String(p.tur === "stack" ? p.c : p.a),
    neden:
      p.tur === "stack"
        ? "Yığında son giren ilk çıkar; üst üste konan tabaklar gibi."
        : "Kuyrukta ilk giren ilk çıkar; kasada sıra beklemek gibi.",
  }),
  gorevler: [
    {
      metin: "Sayılar eklendikleri sırayla çıksın (üçü birbirinden farklı).",
      ipucu: "İlk giren ilk çıkmalı.",
      tamam: (p) =>
        p.tur === "queue" && p.a !== p.b && p.b !== p.c && p.a !== p.c,
    },
    {
      metin: "Yığından 1 2 3 sırasıyla çıksın.",
      ipucu: "Yığın sırayı ters çevirir; tersten ekle.",
      tamam: (p) => p.tur === "stack" && p.a === 3 && p.b === 2 && p.c === 1,
    },
  ],
  hesapla(p) {
    const v = ["a", "b", "c"].map((k) => sayi(p, k));
    const s = p.tur === "stack";
    const kod = [
      "#include <iostream>",
      `#include <${p.tur}>`,
      "",
      ...ana(
        `std::${p.tur}<int> s;`,
        ...v.map((x) => `s.push(${x});`),
        "while (!s.empty()) {",
        `    std::cout << s.${s ? "top" : "front"}() << ' ';`,
        "    s.pop();",
        "}",
      ),
    ];
    const { ek, bitir } = sahneci();
    let l: number[] = [];
    let c = "";
    const uc = () => (s ? l.length - 1 : 0);
    const g = (vurgu?: number, rol: "kaynak" | "hedef" = "hedef"): Parca[] => [
      {
        t: "sira",
        ad: l.length ? (s ? "Yığın (üst sağda)" : "Kuyruk (ön solda)") : "Boş",
        o: l.map((x, i) => ({
          v: x,
          rol: i === vurgu ? rol : null,
          not: i === uc() ? (s ? "üst" : "ön") : undefined,
        })),
      },
      cikti(c),
    ];
    ek(
      4,
      s
        ? "**stack** yalnız bir uçtan çalışır: ekleme de çıkarma da **üstten** yapılır."
        : "**queue** iki uçludur: ekleme **arkaya**, çıkarma **önden** yapılır.",
      g(),
    );
    v.forEach((x, i) => {
      l = [...l, x];
      ek(5 + i, `**push(${x})** ${s ? "üste koyar" : "arkaya ekler"}.`, g(i));
    });
    while (l.length) {
      const i = uc();
      const x = l[i] as number;
      c += `${x} `;
      ek(
        [8, 9],
        `**${s ? "top" : "front"}()** ${s ? "üstteki" : "öndeki"} sayıyı okur: ${x}. Okumak onu çıkarmaz.`,
        g(i, "kaynak"),
      );
      l = l.filter((_, n) => n !== i);
      ek(
        10,
        `**pop()** ${x} sayısını çıkarır. ${l.length ? `Sırada ${l[uc()]} var.` : "Yapı boşaldı."}`,
        g(),
      );
    }
    ek(
      8,
      "**empty()** doğru olunca döngü biter. Boş yapıda top(), front() ya da pop() çağırmak tanımsız davranıştır; önce bu yüzden denetlenir.",
      g(),
    );
    return { kod, adimlar: bitir({ cikti: c }) };
  },
};

export const CPP_EK = {
  cin,
  bolme,
  mantik,
  switch: secim,
  while: dongu,
  icice: icIce,
  kesme,
  fonksiyon,
  parametre,
  referans,
  isaretci,
  metin,
  vektor,
  siralama,
  sinif,
  yapi,
  dinamik,
  yiginkuyruk: yiginKuyruk,
};
