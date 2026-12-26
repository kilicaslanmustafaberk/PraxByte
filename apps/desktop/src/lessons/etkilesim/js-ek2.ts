/**
 * JavaScript etkileşimli konuları, üçüncü bölüm (0.9.5): J06–J11'de kalan dersler. Çıktılar js.ts ile aynı
 * biçimde, uygulamanın JavaScript motoruyla karşılaştırılır.
 */
import { bul, cikti, kutu, not } from "./cpp-ek.ts";
import { dizi, type K, konuYap, onay, sec, tam, yollar } from "./konuYap.ts";
import type { Parca } from "./parca.ts";
import { type Degerler, sayi as S } from "./tip.ts";

const NOT =
  "Hazır anlatım: adımları PraxByte hesaplar. Kodu değiştirip çalıştırmak için dersteki örneği ya da laboratuvarı kullan.";
const SAYFA =
  "Hazır anlatım: sayfa bu ekranda çizilir. Derste ve laboratuvarda aynı kodu gerçekten çalıştırabilirsin.";
const secenekler = (o: Record<string, [string, ...unknown[]]>) =>
  Object.entries(o).map(([k, [m]]): [string, string] => [k, m]);
const temiz = (s: string) => s.replaceAll("**", "");

const ERISIM: Record<string, [string, string, string]> = {
  nokta: [
    "urun.ad",
    "Kalem",
    "Noktadan sonraki sözcük **özelliğin adıdır**: ad.",
  ],
  tirnak: [
    "urun['ad']",
    "Kalem",
    "Köşeli ayraçta tırnaklı metin de aynı özelliği verir.",
  ],
  degisken: [
    "urun[ad]",
    "20",
    "Tırnak yok: önce **ad değişkeni** okunur. Değeri 'fiyat' olduğu için urun['fiyat'] alınır.",
  ],
  yok: [
    "urun.stok",
    "undefined",
    "Olmayan özelliği okumak hata değildir; **undefined** verir.",
  ],
  derin: [
    "urun.stok.adet",
    "TypeError",
    "urun.stok undefined'dır. **undefined'ın özelliği okunamaz**; program hata verir.",
  ],
  guvenli: [
    "urun.stok?.adet",
    "undefined",
    "**?.** solundaki değer null ya da undefined ise durur ve undefined verir.",
  ],
};
const eris = (p: Degerler) => ERISIM[String(p.y)] ?? ["", "", ""];
const jserisim = konuYap({
  ad: "Nesnenin özelliğine ulaşmanın yolları",
  not: NOT,
  girdiler: [sec("y", "Yazım", "degisken", ...secenekler(ERISIM))],
  soru: "Konsola ne yazılır?",
  cevap: (p) => eris(p)[1],
  neden: (p) => temiz(eris(p)[2]),
  gorev: [
    [
      "Olmayan stok bilgisinin içindeki adet'i hata almadan oku.",
      "Soru işaretli erişimi seç.",
      (p) => p.y === "guvenli",
    ],
    [
      "Hataya yol açan yazımı bul.",
      "İki kez üst üste okunan yola bak.",
      (p) => p.y === "derin",
    ],
  ],
  kod: (p) => [
    "const urun = { ad: 'Kalem', fiyat: 20 };",
    "const ad = 'fiyat';",
    "let s;",
    "try {",
    `  s = ${eris(p)[0]};`,
    "} catch (e) {",
    "  s = e.name;",
    "}",
    "console.log(s);",
  ],
  anlat(p, ek) {
    const [yol, s, neden] = eris(p);
    const g = (o: string | null) => [
      yollar("urun nesnesi", [
        ["ad: 'Kalem'", o === "ad" ? "etkin" : null],
        ["fiyat: 20", o === "fiyat" ? "etkin" : null],
        ["stok yok", o === "stok" ? "elendi" : null],
      ]),
      kutu({ ad: "ad değişkeni", v: "'fiyat'" }),
    ];
    ek(
      [0, 1],
      "Nesnede iki özellik var. Dışarıda da **ad** adında bir değişken duruyor.",
      g(null),
    );
    const o = p.y === "degisken" ? "fiyat" : s === "Kalem" ? "ad" : "stok";
    ek(p.y === "derin" ? [4, 6] : 4, `\`${yol}\`: ${neden}`, g(o));
    ek(8, `Konsola **${s}** yazılır.`, [...g(o), cikti(s)]);
    return { cikti: s };
  },
});

const YASLAR: Record<string, [string, string, boolean]> = {
  var: ["{ ad: 'Ada', yas: 25 }", "25", false],
  yok: ["{ ad: 'Ada' }", "18", true],
  tanimsiz: ["{ ad: 'Ada', yas: undefined }", "18", true],
  bos: ["{ ad: 'Ada', yas: null }", "null", false],
  sifir: ["{ ad: 'Ada', yas: 0 }", "0", false],
};
const yasi = (p: Degerler) => YASLAR[String(p.k)] ?? ["", "", false];
const jsparcala = konuYap({
  ad: "Varsayılan değer ne zaman kullanılır?",
  not: NOT,
  girdiler: [sec("k", "Gelen kayıt", "bos", ...secenekler(YASLAR))],
  soru: "Konsola ne yazılır? (ad, boşluk, yaş)",
  cevap: (p) => `Ada ${yasi(p)[1]}`,
  neden:
    "Parçalamadaki varsayılan yalnız değer undefined ise (ya da özellik hiç yoksa) kullanılır. null ve 0 birer değerdir.",
  gorev: [
    [
      "Varsayılan değer kullanılsın ama yas özelliği nesnede yazılı olsun.",
      "Özelliğin değeri undefined olabilir.",
      (p) => p.k === "tanimsiz",
    ],
    ["Yaş 0 olarak kalsın.", "0 boş sayılmaz.", (p) => p.k === "sifir"],
  ],
  kod: (p) => [
    `const kisi = ${yasi(p)[0]};`,
    "const { ad, yas = 18 } = kisi;",
    "console.log(ad, yas);",
  ],
  anlat(p, ek) {
    const [k, y, varsayilan] = yasi(p);
    const kayit = kutu({ ad: "kisi", v: k });
    ek(0, "Kayıt geldi.", [kayit]);
    ek(1, "**ad** özelliği aynı adlı değişkene alınır.", [
      kayit,
      kutu({ ad: "ad", v: "Ada", rol: "hedef" }),
    ]);
    ek(
      1,
      varsayilan
        ? `yas ${p.k === "yok" ? "özelliği yok" : "değeri undefined"}; **varsayılan 18** kullanılır.`
        : `yas için bir değer var (**${y}**); varsayılana bakılmaz.${p.k === "bos" ? " null “bilerek boş” demektir ve değer sayılır." : ""}`,
      [
        kayit,
        yollar("yas değeri", [
          ["Nesnedeki değer", varsayilan ? "elendi" : "etkin"],
          ["Varsayılan 18", varsayilan ? "etkin" : "elendi"],
        ]),
        kutu({ ad: "ad", v: "Ada" }, { ad: "yas", v: y, rol: "hedef" }),
      ],
    );
    const c = `Ada ${y}`;
    ek(2, `Konsola **${c}** yazılır.`, [cikti(c)]);
    return { cikti: c };
  },
});

const ayar = (p: Degerler) => {
  const v = { tema: "açık", boyut: 14 };
  const s = {
    ...(p.t ? { tema: "koyu" } : {}),
    ...(p.b ? { boyut: 20 } : {}),
  };
  return p.y === "dogru" ? { ...v, ...s } : { ...s, ...v };
};
const jsyayma = konuYap({
  ad: "Yaymada sıra neden önemli?",
  not: NOT,
  girdiler: [
    onay("t", "Öğrenci koyu temayı seçti", true),
    onay("b", "Öğrenci 20 punto seçti", false),
    sec(
      "y",
      "Birleştirme",
      "ters",
      ["dogru", "{ ...varsayilan, ...secim }"],
      ["ters", "{ ...secim, ...varsayilan }"],
    ),
  ],
  soru: "Konsola ne yazılır? (tema, boşluk, boyut)",
  cevap: (p) => Object.values(ayarSirali(p)).join(" "),
  neden:
    "Aynı özellik iki kez yazılırsa sonraki kazanır. Öğrencinin seçimi varsayılandan sonra yayılmalıdır.",
  gorev: [
    [
      "Koyu tema gerçekten uygulansın.",
      "Seçim en sonda yayılsın.",
      (p) => ayar(p).tema === "koyu",
    ],
    [
      "Hem koyu tema hem 20 punto uygulansın.",
      "İki kutuyu da işaretle.",
      (p) => ayar(p).tema === "koyu" && ayar(p).boyut === 20,
    ],
  ],
  kod: (p) => {
    const s = [p.t ? "tema: 'koyu'" : "", p.b ? "boyut: 20" : ""].filter(
      Boolean,
    );
    return [
      "const varsayilan = { tema: 'açık', boyut: 14 };",
      `const secim = {${s.length ? ` ${s.join(", ")} ` : ""}};`,
      `const ayar = ${p.y === "dogru" ? "{ ...varsayilan, ...secim }" : "{ ...secim, ...varsayilan }"};`,
      "console.log(ayar.tema, ayar.boyut);",
    ];
  },
  anlat(p, ek) {
    const v = { tema: "açık", boyut: 14 };
    const s: Record<string, string | number> = {
      ...(p.t ? { tema: "koyu" } : {}),
      ...(p.b ? { boyut: 20 } : {}),
    };
    const sira: [string, Record<string, string | number>][] =
      p.y === "dogru"
        ? [
            ["varsayilan", v],
            ["secim", s],
          ]
        : [
            ["secim", s],
            ["varsayilan", v],
          ];
    let ara: Record<string, string | number> = {};
    const g = (yeni: string[]) =>
      kutu(
        ...["tema", "boyut"].map((k) => ({
          ad: `ayar.${k}`,
          v: ara[k] ?? null,
          rol: yeni.includes(k) ? ("hedef" as const) : null,
        })),
      );
    ek([0, 1], "İki nesne hazır: varsayılanlar ve öğrencinin seçtikleri.", [
      kutu(
        { ad: "varsayilan", v: "açık, 14" },
        { ad: "secim", v: Object.values(s).join(", ") || "(boş)" },
      ),
    ]);
    for (const [i, [ad, n]] of sira.entries()) {
      const ezilen = Object.keys(n).filter((k) => k in ara && ara[k] !== n[k]);
      ara = { ...ara, ...n };
      ek(
        2,
        Object.keys(n).length
          ? `${i ? "Sonra" : "Önce"} **...${ad}** kopyalanır.${ezilen.length ? ` **${ezilen.join(" ve ")}** ikinci kez yazıldı; sonraki değer kazandı.` : ""}`
          : `**...${ad}** boş; hiçbir şey eklemez.`,
        [g(Object.keys(n))],
      );
    }
    const c = Object.values(ayarSirali(p)).join(" ");
    ek(3, `Konsola **${c}** yazılır.`, [g([]), cikti(c)]);
    return { cikti: c };
  },
});
const ayarSirali = (p: Degerler) => {
  const a = ayar(p);
  return { tema: a.tema, boyut: a.boyut };
};

const ADRES: [string, string][] = [
  ["ada@ornek.com", "ada@ornek.com"],
  ["ada.ornek.com", "ada.ornek.com (@ yok)"],
  ["@ornek.com", "@ornek.com (ad yok)"],
  ["a@b@c", "a@b@c (iki @)"],
];
const adresBol = (p: Degerler) => {
  const e = String(p.e);
  const i = e.indexOf("@");
  if (p.d && i < 1) return { i, s: "geçersiz" };
  return { i, s: e.slice(0, i) || "boş" };
};
const jsmetin = konuYap({
  ad: "indexOf ile metni bölmek",
  not: NOT,
  girdiler: [
    sec("e", "E-posta", "ada.ornek.com", ...ADRES),
    onay("d", "Önce @ var mı diye bak", false),
  ],
  soru: "Konsola ne yazılır?",
  cevap: (p) => adresBol(p).s,
  neden:
    "indexOf bulamazsa -1 verir. slice(0, -1) ise “son karakter hariç hepsi” demektir; hata sessizce geçer.",
  gorev: [
    [
      "@ olmayan adreste “geçersiz” yazdır.",
      "Denetimi aç.",
      (p) => p.e === "ada.ornek.com" && p.d === true,
    ],
    [
      "Doğru adresten kullanıcı adını al.",
      "@ işaretinden önce en az bir harf olmalı.",
      (p) => adresBol(p).s === "ada",
    ],
  ],
  kod: (p) => [
    `const e = '${p.e}';`,
    "const i = e.indexOf('@');",
    ...(p.d ? ["if (i < 1) {", "  console.log('geçersiz');", "} else {"] : []),
    `${p.d ? "  " : ""}console.log(e.slice(0, i) || 'boş');`,
    ...(p.d ? ["}"] : []),
  ],
  anlat(p, ek, kod) {
    const e = String(p.e);
    const { i, s } = adresBol(p);
    const g = (kes: boolean) =>
      dizi(
        "e",
        [...e],
        i >= 0 ? { [i]: "hedef" } : {},
        {},
        kes ? (k) => k >= (i < 0 ? e.length - 1 : i) : undefined,
      );
    ek(0, "Metin, karakterlerin sıralı dizisi gibidir; ilk sıra 0.", [
      dizi("e", [...e]),
    ]);
    ek(
      1,
      i < 0
        ? "**indexOf** @ işaretini bulamadı ve **-1** verdi. Bu bir sıra değil, “yok” demektir."
        : `**indexOf** ilk @ işaretini **${i}**. sırada buldu.${e.lastIndexOf("@") > i ? " İkincisine bakmaz." : ""}`,
      [g(false), kutu({ ad: "i", v: i, rol: "hedef" })],
    );
    if (p.d)
      ek(
        2,
        i < 1
          ? `${i} < 1 **doğru**: ad bölümü yok; adres geri çevrilir.`
          : `${i} < 1 **yanlış**: devam edilir.`,
        [kutu({ ad: "i", v: i })],
      );
    if (!p.d || i >= 1)
      ek(
        bul(kod, "slice"),
        i < 0
          ? "slice(0, **-1**) son karakteri atar, kalan her şeyi verir. Program hata vermez ama sonuç **yanlıştır**."
          : `slice(0, ${i}) @ işaretinden öncesini verir${i === 0 ? "; burada hiçbir şey yok, metin **boş**" : ""}.`,
        [g(true), kutu({ ad: "sonuç", v: s, rol: "hedef" })],
      );
    ek(
      bul(kod, s === "geçersiz" ? "geçersiz" : "slice"),
      `Konsola **${s}** yazılır.`,
      [cikti(s)],
    );
    return { cikti: s };
  },
});

const JSONLAR: Record<string, [string, string, string]> = {
  sayi: ["5", '{"v":5}', "Sayı olduğu gibi yazılır."],
  metin: [
    "'5'",
    '{"v":"5"}',
    "Metin **çift tırnak** içinde yazılır; türü korunur.",
  ],
  yok: [
    "undefined",
    "{}",
    "JSON'da undefined yoktur; özellik **tamamen atılır**.",
  ],
  fonk: ["() => 1", "{}", "Fonksiyon JSON'a yazılamaz; özellik **atılır**."],
  nan: ["NaN", '{"v":null}', "JSON'da NaN yoktur; yerine **null** yazılır."],
  bos: ["null", '{"v":null}', "null JSON'da vardır."],
  dizi: [
    "[1, undefined]",
    '{"v":[1,null]}',
    "Dizide sıra bozulmasın diye undefined yerine **null** konur.",
  ],
};
const jsonu = (p: Degerler) => JSONLAR[String(p.v)] ?? ["", "", ""];
const jsjson = konuYap({
  ad: "Nesne JSON'a çevrilince ne kaybolur?",
  not: NOT,
  girdiler: [sec("v", "v değeri", "nan", ...secenekler(JSONLAR))],
  soru: "Konsola ne yazılır? (JSON metni, boşluksuz)",
  cevap: (p) => jsonu(p)[1],
  neden: (p) => temiz(jsonu(p)[2]),
  gorev: [
    [
      "Sonuç boş nesne {} olsun.",
      "JSON'da karşılığı olmayan bir değer seç.",
      (p) => jsonu(p)[1] === "{}",
    ],
    [
      "Tırnak içinde 5 görünsün.",
      "Sayı değil, metin ver.",
      (p) => p.v === "metin",
    ],
  ],
  kod: (p) => [
    `const kayit = { v: ${jsonu(p)[0]} };`,
    "const metin = JSON.stringify(kayit);",
    "console.log(metin);",
  ],
  anlat(p, ek) {
    const [v, s, neden] = jsonu(p);
    const n = kutu({ ad: "kayit.v", v });
    ek(
      0,
      "Nesne bellekte duruyor. Diske ya da ağa ancak **metin** gönderilebilir.",
      [n],
    );
    ek(1, neden, [n, kutu({ ad: "metin", v: s, rol: "hedef" })]);
    ek(2, `Konsola **${s}** yazılır.`, [
      not("Bu metni JSON.parse ile geri okursan yalnız yazılanlar döner."),
      cikti(s),
    ]);
    return { cikti: s };
  },
});

const DOMIS: Record<string, [string, string[], string]> = {
  sona: [
    "ul.append(yeni);",
    ["Ekmek", "Süt", "Çay"],
    "**append** yeni öğeyi son çocuk yapar.",
  ],
  basa: [
    "ul.prepend(yeni);",
    ["Çay", "Ekmek", "Süt"],
    "**prepend** yeni öğeyi ilk çocuk yapar.",
  ],
  tasi: [
    "ul.append(ul.firstElementChild);",
    ["Süt", "Ekmek"],
    "Öğe zaten sayfada. append onu **kopyalamaz, taşır**; eski yerinden kalkar.",
  ],
  sil: [
    "ul.firstElementChild.remove();",
    ["Süt"],
    "**remove** öğeyi sayfadan çıkarır; kalanlar yukarı kayar.",
  ],
  unut: [
    "// yeni öğe eklenmedi",
    ["Ekmek", "Süt"],
    "createElement yalnız öğeyi **oluşturur**. Sayfaya eklenmedikçe kimse göremez.",
  ],
};
const domIs = (p: Degerler) => DOMIS[String(p.i)] ?? ["", [], ""];
const jsdom = konuYap({
  ad: "Öğe sayfaya nasıl eklenir, taşınır, silinir?",
  not: SAYFA,
  girdiler: [sec("i", "Üçüncü satır", "tasi", ...secenekler(DOMIS))],
  soru: "Listede sırayla ne görünür? (boşlukla ayır)",
  cevap: (p) => domIs(p)[1].join(" "),
  neden: (p) => temiz(domIs(p)[2]),
  gorev: [
    [
      "Çay listenin başında olsun.",
      "Başa ekleyen metodu seç.",
      (p) => p.i === "basa",
    ],
    [
      "Listede tek öğe kalsın.",
      "Birini sayfadan çıkar.",
      (p) => domIs(p)[1].length === 1,
    ],
  ],
  kod: (p) => [
    "document.body.innerHTML = '<ul><li>Ekmek</li><li>Süt</li></ul>';",
    "const ul = document.querySelector('ul');",
    "const yeni = document.createElement('li');",
    "yeni.textContent = 'Çay';",
    domIs(p)[0],
    "console.log([...ul.children].map((x) => x.textContent).join(' '));",
  ],
  anlat(p, ek) {
    const [, l, neden] = domIs(p);
    const sayfa = (o: string[], e?: string): Parca => ({
      t: "agac",
      ad: "Sayfadaki liste",
      o: [
        { v: "ul", x: 50, y: 0 },
        ...o.map((v, i) => ({
          v: `li: ${v}`,
          x: o.length === 1 ? 50 : 15 + (70 * i) / (o.length - 1),
          y: 1,
          ust: 0,
          d: v === e ? ("etkin" as const) : null,
          w: 110,
        })),
      ],
    });
    const eldeki = (ekli: boolean) =>
      kutu({
        ad: "yeni",
        v: "li: Çay",
        alt: ekli ? "sayfada" : "sayfada değil",
      });
    ek([0, 1], "Sayfada iki maddeli bir liste var.", [sayfa(["Ekmek", "Süt"])]);
    ek(
      [2, 3],
      "Yeni bir **li** oluşturuldu ve yazısı kondu. Henüz sayfada değil.",
      [sayfa(["Ekmek", "Süt"]), eldeki(false)],
    );
    const ekli = l.includes("Çay");
    ek(4, neden, [
      sayfa(l, ekli ? "Çay" : p.i === "tasi" ? "Ekmek" : undefined),
      eldeki(ekli),
    ]);
    const c = l.join(" ");
    ek(5, `Listede sırayla **${c}** görünür.`, [sayfa(l), cikti(c)]);
    return { cikti: c };
  },
});

const YAZILAN: Record<string, [string, string]> = {
  "12": ["12", "12"],
  "": ["(boş)", ""],
  " 7 ": ["7 (iki yanında boşluk)", " 7 "],
  "on iki": ["on iki", "on iki"],
  "-3": ["-3", "-3"],
  "2.5": ["2.5", "2.5"],
};
const denetim = (p: Degerler) => {
  const ham = String(p.v);
  const l: [string, boolean, string][] = [
    ["Boş mu?", ham.trim() === "", "adet yaz"],
    ["Sayı değil mi?", Number.isNaN(Number(ham)), "sayı yaz"],
    [
      "Tam sayı değil ya da 1'den küçük mü?",
      !Number.isInteger(Number(ham)) || Number(ham) < 1,
      "en az 1",
    ],
  ];
  const kullanilan = p.b ? l : l.slice(1);
  const i = kullanilan.findIndex(([, x]) => x);
  return { l: kullanilan, i, s: i < 0 ? "tamam" : (kullanilan[i]?.[2] ?? "") };
};
const jsform = konuYap({
  ad: "Form alanındaki yazı hangi denetime takılır?",
  not: SAYFA,
  girdiler: [
    sec("v", "Kutuya yazılan", "", ...secenekler(YAZILAN)),
    onay("b", "Boş alan ayrıca denetlensin", false),
  ],
  soru: "Konsola hangi ileti yazılır?",
  cevap: (p) => denetim(p).s,
  neden:
    "Alanın value değeri her zaman metindir. Boş metin sayıya çevrilince 0 olur; bu yüzden boşluk ayrıca ve önce denetlenir.",
  gorev: [
    [
      "Boş alanda “adet yaz” iletisi çıksın.",
      "Boş alan denetimini aç.",
      (p) => p.v === "" && p.b === true,
    ],
    [
      "Yazılan değer kabul edilsin.",
      "1 ya da daha büyük bir tam sayı seç.",
      (p) => denetim(p).s === "tamam",
    ],
  ],
  kod: (p) => [
    "document.body.innerHTML = '<input id=\"adet\">';",
    `document.querySelector('#adet').value = '${p.v}';`,
    "const ham = document.querySelector('#adet').value;",
    "const n = Number(ham);",
    "let s = 'tamam';",
    ...(p.b ? ["if (ham.trim() === '') s = 'adet yaz';"] : []),
    `${p.b ? "else " : ""}if (Number.isNaN(n)) s = 'sayı yaz';`,
    "else if (!Number.isInteger(n) || n < 1) s = 'en az 1';",
    "console.log(s);",
  ],
  anlat(p, ek, kod) {
    const ham = String(p.v);
    const { l, i, s } = denetim(p);
    const alan = kutu(
      { ad: "ham", v: `'${ham}'`, alt: "metin" },
      { ad: "n", v: String(Number(ham)), alt: "sayı" },
    );
    ek(2, `Alandan okunan değer **metindir**: '${ham}'.`, [
      kutu({ ad: "ham", v: `'${ham}'`, alt: "metin", rol: "hedef" }),
    ]);
    ek(
      3,
      `Number('${ham}') sonucu **${Number(ham)}**.${ham === "" ? " Boş metin hata değil, 0 verir!" : ham.trim() !== ham ? " Baştaki ve sondaki boşluk önemsenmez." : ""}`,
      [alan],
    );
    const g = (k: number): Parca[] => [
      alan,
      yollar(
        "Denetimler",
        l.map(([m, x], j) => [
          m,
          j < k ? "gecti" : j === k ? (x ? "elendi" : "gecti") : null,
          j > k ? "" : x ? "evet" : "hayır",
        ]),
      ),
    ];
    for (const [k, [m, x, ileti]] of l.entries()) {
      ek(
        bul(kod, `'${ileti}'`),
        x
          ? `${m} **Evet.** İleti: ${ileti}.`
          : `${m} **Hayır.** Sonraki denetime geç.`,
        g(k),
      );
      if (x) break;
    }
    ek(
      kod.length - 1,
      `Konsola **${s}** yazılır.${ham === "" && !p.b ? " İleti yanıltıcı: öğrenci hiçbir şey yazmadı." : ""}`,
      [...g(i < 0 ? l.length : i), cikti(s)],
    );
    return { cikti: s };
  },
});

const KAYIT: Record<string, [string, string, string, string]> = {
  sayi: ["5", "5", "number 5", "string 5"],
  dogru: ["false", "false", "boolean false", "string false"],
  dizi: ["[1, 2]", "1,2", "object 1,2", "string 1,2"],
  nesne: [
    "{ a: 1 }",
    "[object Object]",
    "object [object Object]",
    "string [object Object]",
  ],
};
const JSONMETIN: Record<string, string> = {
  sayi: "5",
  dogru: "false",
  dizi: "[1,2]",
  nesne: '{"a":1}',
};
const kaydi = (p: Degerler) => KAYIT[String(p.v)] ?? ["", "", "", ""];
const jskayit = konuYap({
  ad: "localStorage neyi nasıl saklar?",
  not: SAYFA,
  girdiler: [
    sec("v", "Saklanan değer", "dogru", ...secenekler(KAYIT)),
    onay("j", "JSON ile yaz ve oku", false),
  ],
  soru: "Konsola ne yazılır? (tür, boşluk, değer)",
  cevap: (p) => kaydi(p)[p.j ? 2 : 3],
  neden:
    "localStorage yalnız metin saklar. JSON.stringify ile yazıp JSON.parse ile okuyunca tür geri gelir.",
  gorev: [
    [
      "Saklanan false yine boolean olarak dönsün.",
      "JSON kullan. Yoksa 'false' metni if içinde doğru sayılır.",
      (p) => p.v === "dogru" && p.j === true,
    ],
    [
      "Nesnenin içeriği kaybolsun ve “[object Object]” saklansın.",
      "Nesneyi JSON'a çevirmeden yaz.",
      (p) => p.v === "nesne" && !p.j,
    ],
  ],
  kod: (p) => [
    `const v = ${kaydi(p)[0]};`,
    `localStorage.setItem('k', ${p.j ? "JSON.stringify(v)" : "v"});`,
    `const o = ${p.j ? "JSON.parse(localStorage.getItem('k'))" : "localStorage.getItem('k')"};`,
    "console.log(`${typeof o} ${o}`);",
  ],
  anlat(p, ek) {
    const [v, duz] = kaydi(p);
    const saklanan = p.j ? (JSONMETIN[String(p.v)] ?? "") : duz;
    const depo = kutu({
      ad: "localStorage k",
      v: `'${saklanan}'`,
      alt: "metin",
      rol: "hedef",
    });
    const c = kaydi(p)[p.j ? 2 : 3];
    ek(0, `Saklanacak değer: ${v}.`, [kutu({ ad: "v", v })]);
    ek(
      1,
      p.j
        ? `**JSON.stringify** değeri geri çevrilebilir bir metne yazdı: ${saklanan}`
        : `Depo yalnız metin alır; değer kendiliğinden metne çevrildi: ${saklanan}`,
      [kutu({ ad: "v", v }), depo],
    );
    const tur = c.split(" ")[0] ?? "";
    ek(
      2,
      p.j
        ? `**JSON.parse** metinden değeri yeniden kurdu; türü **${tur}**.`
        : `Okunan değer metin; türü **string**.${p.v === "dogru" ? " Dolu bir metin olduğu için if içinde **doğru** sayılır!" : p.v === "nesne" ? " a: 1 bilgisi kayboldu." : ""}`,
      [depo, kutu({ ad: "o", v: c.slice(tur.length + 1), alt: tur })],
    );
    ek(3, `Konsola **${c}** yazılır.`, [
      not("Sayfa yenilense de depodaki metin kalır."),
      cikti(c),
    ]);
    return { cikti: c };
  },
});

const arama = (p: Degerler) => {
  const ara = S(p, "a");
  const bekle = S(p, "b");
  const tus = [0, 1, 2, 3].map((i) => (i + 1) * ara);
  return tus.map((t, i) => {
    const sonraki = tus[i + 1];
    return {
      t,
      calisti: !p.d || sonraki === undefined || sonraki - t > bekle,
      an: p.d ? t + bekle : t,
    };
  });
};
const jsbekle = konuYap({
  ad: "Yazma bitince ara (bekletme)",
  not: "Hazır anlatım: tuşlar kodda zamanlayıcıyla taklit edilir. Süreler milisaniyedir.",
  girdiler: [
    tam("a", "Tuşlar arası (ms)", 100, 50, 600),
    tam("b", "Bekleme (ms)", 300, 100, 500),
    onay("d", "clearTimeout ile beklet", true),
  ],
  denetle: (p) =>
    S(p, "a") === S(p, "b")
      ? "Tuş aralığı ile beklemeyi farklı seç; eşit olunca sıra yalnız zamanlayıcıların kuruluş sırasına kalır."
      : null,
  soru: "Kutuya art arda dört harf yazılınca kaç arama yapılır?",
  cevap: (p) => arama(p).filter((x) => x.calisti).length,
  neden:
    "Her tuş önceki zamanlayıcıyı siler ve yenisini kurar. Tuşlar beklemeden hızlı gelirse yalnız sonuncusu çalışır.",
  gorev: [
    [
      "Bekletme açıkken dört arama yapılsın.",
      "Tuşlar bekleme süresinden daha seyrek gelsin.",
      (p) => p.d === true && arama(p).every((x) => x.calisti),
    ],
    [
      "Bekletmeyi kapat ve farkı gör.",
      "Kutunun işaretini kaldır.",
      (p) => !p.d,
    ],
  ],
  kod: (p) => [
    "let arama = 0, no;",
    "function tus() {",
    ...(p.d
      ? [
          "  clearTimeout(no);",
          `  no = setTimeout(() => { arama++; }, ${S(p, "b")});`,
        ]
      : ["  arama++;"]),
    "}",
    `for (let i = 1; i <= 4; i++) setTimeout(tus, i * ${S(p, "a")});`,
    "setTimeout(() => console.log(arama), 5000);",
  ],
  anlat(p, ek, kod) {
    const l = arama(p);
    const g = (n: number, bitti = false): Parca[] => [
      {
        t: "tablo",
        l: [
          {
            ad: "Tuşlar",
            s: ["Tuş", "Basıldığı an", "Arama"],
            r: l
              .slice(0, n)
              .map((x, i) => [
                i + 1,
                `${x.t} ms`,
                i === n - 1 && !bitti && p.d
                  ? "bekliyor"
                  : x.calisti
                    ? `${x.an} ms`
                    : "silindi",
              ]),
            d: l
              .slice(0, n)
              .map((x, i) =>
                i === n - 1 && !bitti
                  ? "etkin"
                  : x.calisti
                    ? "gecti"
                    : "elendi",
              ),
          },
        ],
      },
    ];
    ek(0, "Henüz tuşa basılmadı; arama sayısı 0.", [
      kutu({ ad: "arama", v: 0 }),
    ]);
    l.forEach((x, i) => {
      const once = l[i - 1];
      ek(
        p.d ? [2, 3] : 2,
        !p.d
          ? `${x.t}. ms: tuşa basıldı ve **hemen** arama yapıldı.`
          : i === 0
            ? `${x.t}. ms: zamanlayıcı kuruldu; ${x.an}. ms'de çalışacak.`
            : once?.calisti
              ? `${x.t}. ms: önceki arama ${once.an}. ms'de yapılmıştı; silinecek zamanlayıcı kalmadı. Yenisi kuruldu.`
              : `${x.t}. ms: önceki zamanlayıcı çalışmadan **silindi**, yenisi kuruldu.`,
        g(i + 1),
      );
    });
    const n = l.filter((x) => x.calisti).length;
    ek(kod.length - 1, `Toplam **${n}** arama yapıldı.`, [
      ...g(4, true),
      cikti(String(n)),
    ]);
    return { cikti: String(n) };
  },
});

const isSira = (p: Degerler) => {
  const a = S(p, "a");
  const b = S(p, "b");
  const l: [number, string][] =
    p.y === "sira"
      ? [
          [0, "A"],
          [a, "a"],
          [a, "B"],
          [a + b, "b"],
        ]
      : a <= b
        ? [
            [0, "A"],
            [0, "B"],
            [a, "a"],
            [b, "b"],
          ]
        : [
            [0, "A"],
            [0, "B"],
            [b, "b"],
            [a, "a"],
          ];
  return { l, sure: p.y === "sira" ? a + b : Math.max(a, b) };
};
const jsasync = konuYap({
  ad: "Sırayla mı bekle, birlikte mi?",
  not: "Hazır anlatım: süreler zamanlayıcıyla taklit edilir; gerçek ağ isteği yapılmaz.",
  girdiler: [
    tam("a", "A işinin süresi (ms)", 300, 10, 900),
    tam("b", "B işinin süresi (ms)", 200, 10, 900),
    sec(
      "y",
      "Bekleme",
      "sira",
      ["sira", "await is A; await is B"],
      ["birlikte", "await Promise.all([A, B])"],
    ),
  ],
  soru: "Büyük harf başlangıç, küçük harf bitiş. Sıra ne olur? (boşluksuz)",
  cevap: (p) =>
    isSira(p)
      .l.map(([, h]) => h)
      .join(""),
  neden:
    "Arka arkaya await yazılırsa B, A bitmeden başlamaz. Promise.all iki işi birlikte başlatır ve ikisini de bekler.",
  gorev: [
    [
      "İki iş aynı anda başlasın.",
      "Promise.all'ı seç.",
      (p) => p.y === "birlikte",
    ],
    [
      "Birlikte başlasınlar ama B önce bitsin.",
      "B'nin süresi daha kısa olsun.",
      (p) => p.y === "birlikte" && S(p, "b") < S(p, "a"),
    ],
  ],
  kod: (p) => [
    "let s = '';",
    "const is = (ad, ms) => new Promise((bitti) => {",
    "  s += ad;",
    "  setTimeout(() => { s += ad.toLowerCase(); bitti(); }, ms);",
    "});",
    "async function calis() {",
    ...(p.y === "sira"
      ? [`  await is('A', ${S(p, "a")});`, `  await is('B', ${S(p, "b")});`]
      : [
          `  await Promise.all([is('A', ${S(p, "a")}), is('B', ${S(p, "b")})]);`,
        ]),
    "  console.log(s);",
    "}",
    "calis();",
  ],
  anlat(p, ek, kod) {
    const { l, sure } = isSira(p);
    const satirA = bul(kod, "is('A'");
    const satirB = bul(kod, "is('B'");
    const g = (n: number): Parca[] => [
      {
        t: "tablo",
        l: [
          {
            ad: "Zaman çizgisi",
            s: ["An", "Olay"],
            r: l
              .slice(0, n)
              .map(([t, h]) => [
                `${t} ms`,
                `${h.toUpperCase()} ${h === h.toUpperCase() ? "başladı" : "bitti"}`,
              ]),
            d: l.slice(0, n).map((_, i) => (i === n - 1 ? "etkin" : "gecti")),
          },
        ],
      },
      kutu({
        ad: "s",
        v: l
          .slice(0, n)
          .map(([, h]) => h)
          .join(""),
      }),
    ];
    l.forEach(([t, h], i) => {
      const buyuk = h === h.toUpperCase();
      ek(
        h.toUpperCase() === "A" ? satirA : satirB,
        buyuk
          ? `**${h}** ${t}. ms'de başladı.${p.y === "sira" && h === "B" ? " await A'nın bitmesini beklediği için daha önce başlayamadı." : p.y !== "sira" && h === "B" ? " A bitmeden, onunla birlikte." : ""}`
          : `**${h.toUpperCase()}** ${t}. ms'de bitti.`,
        g(i + 1),
      );
    });
    const c = l.map(([, h]) => h).join("");
    ek(
      bul(kod, "console.log"),
      `İki iş de bitti; toplam yaklaşık **${sure} ms**. Konsola **${c}** yazılır.`,
      [...g(4), cikti(c)],
    );
    return { cikti: c };
  },
});

const YANITLAR: Record<string, [string, number | null]> = {
  iyi: ["200 (bulundu)", 200],
  yok: ["404 (kayıt yok)", 404],
  coktu: ["500 (sunucu hatası)", 500],
  ag: ["ağ bağlantısı yok", null],
};
const istek = (p: Degerler) => {
  const d = YANITLAR[String(p.d)]?.[1] ?? null;
  if (d === null) return "bağlantı yok";
  if (d === 200) return "Ada";
  return p.ok ? `hata ${d}` : "undefined";
};
const jsistek = konuYap({
  ad: "fetch 404'ü hata sayar mı?",
  not: "Hazır anlatım: gerçek ağ isteği yapılmaz. getir, fetch gibi davranan küçük bir taklittir.",
  girdiler: [
    sec("d", "Sunucunun yanıtı", "yok", ...secenekler(YANITLAR)),
    onay("ok", "yanit.ok denetlensin", false),
  ],
  soru: "Konsola ne yazılır?",
  cevap: istek,
  neden:
    "fetch yalnız sunucuya ulaşılamazsa reddedilir. 404 ve 500 de birer yanıttır; yanit.ok ile senin bakman gerekir.",
  gorev: [
    [
      "404 yanıtında “hata 404” yazılsın.",
      "ok denetimini aç.",
      (p) => p.d === "yok" && p.ok === true,
    ],
    [
      "catch bölümü çalışsın ama yanit.ok denetimi yüzünden değil.",
      "Sunucuya hiç ulaşılamasın.",
      (p) => p.d === "ag",
    ],
  ],
  kod: (p) => {
    const d = YANITLAR[String(p.d)]?.[1] ?? null;
    return [
      "async function getir() {",
      ...(d === null
        ? ["  throw new Error('bağlantı yok');"]
        : [
            `  return { ok: ${d === 200}, status: ${d}, json: async () => (${d === 200 ? "{ ad: 'Ada' }" : "{}"}) };`,
          ]),
      "}",
      "async function goster() {",
      "  try {",
      "    const yanit = await getir();",
      ...(p.ok
        ? ["    if (!yanit.ok) throw new Error(`hata ${yanit.status}`);"]
        : []),
      "    const kisi = await yanit.json();",
      "    console.log(kisi.ad);",
      "  } catch (e) {",
      "    console.log(e.message);",
      "  }",
      "}",
      "goster();",
    ];
  },
  anlat(p, ek, kod) {
    const d = YANITLAR[String(p.d)]?.[1] ?? null;
    const s = istek(p);
    const durum = kutu(
      { ad: "status", v: d === null ? "(yanıt yok)" : d },
      { ad: "ok", v: d === null ? "(yanıt yok)" : String(d === 200) },
    );
    const g = (n: number): Parca[] => [
      durum,
      yollar("Yol", [
        [
          "Yanıt geldi",
          d === null ? "elendi" : n > 0 ? "gecti" : "etkin",
          d === null ? "hayır" : "evet",
        ],
        [
          "ok denetimi",
          n < 1
            ? null
            : p.ok && d !== null
              ? d === 200
                ? "gecti"
                : "elendi"
              : null,
          p.ok ? "" : "yazılmadı",
        ],
        [
          "catch",
          d === null || (p.ok && d !== 200) ? (n > 0 ? "etkin" : null) : null,
        ],
      ]),
    ];
    ek(
      bul(kod, "await getir"),
      d === null
        ? "Sunucuya ulaşılamadı: Promise **reddedildi**, await hatayı fırlattı."
        : `Sunucudan **${d}** kodlu yanıt geldi. Yanıt geldiği için Promise **başarılıdır**.`,
      g(0),
    );
    if (d !== null) {
      if (p.ok)
        ek(
          bul(kod, "yanit.ok"),
          d === 200
            ? "yanit.ok **true** (200–299 arası); devam edilir."
            : "yanit.ok **false**; hatayı **sen** fırlattın.",
          g(1),
        );
      else if (d !== 200)
        ek(
          bul(kod, "yanit.json"),
          "Denetim yok: hata yanıtının gövdesi kişi sanılarak okundu. İçinde **ad** yok.",
          g(1),
        );
    }
    ek(
      s === "Ada" || s === "undefined"
        ? bul(kod, "kisi.ad")
        : bul(kod, "e.message"),
      `Konsola **${s}** yazılır.${s === "undefined" ? " Kullanıcı neyin ters gittiğini anlayamaz." : ""}`,
      [...g(1), cikti(s)],
    );
    return { cikti: s };
  },
});

const jssinif = konuYap({
  ad: "Her nesnenin kendi alanı, sınıfın ortak alanı",
  not: NOT,
  girdiler: [
    tam("a", "a.artir() kaç kez?", 3, 0, 4),
    tam("b", "b.artir() kaç kez?", 1, 0, 4),
  ],
  soru: "Konsola ne yazılır? (a.n, b.n, Sayac.toplam; boşlukla)",
  cevap: (p) => `${S(p, "a")} ${S(p, "b")} ${S(p, "a") + S(p, "b")}`,
  neden:
    "n her nesnede ayrıdır; static alan sınıfa aittir ve bütün nesneler aynı kutuyu değiştirir.",
  gorev: [
    [
      "Toplam 6 olsun ama iki nesnenin sayısı eşit olsun.",
      "6'yı ikiye böl.",
      (p) => S(p, "a") === 3 && S(p, "b") === 3,
    ],
    [
      "b hiç değişmesin, toplam 4 olsun.",
      "Yalnız a'yı artır.",
      (p) => S(p, "a") === 4 && S(p, "b") === 0,
    ],
  ],
  kod: (p) => [
    "class Sayac {",
    "  static toplam = 0;",
    "  n = 0;",
    "  artir() {",
    "    this.n++;",
    "    Sayac.toplam++;",
    "  }",
    "}",
    "const a = new Sayac();",
    "const b = new Sayac();",
    `for (let i = 0; i < ${S(p, "a")}; i++) a.artir();`,
    `for (let i = 0; i < ${S(p, "b")}; i++) b.artir();`,
    "console.log(a.n, b.n, Sayac.toplam);",
  ],
  anlat(p, ek) {
    const v = { a: 0, b: 0 };
    const g = (e: "a" | "b" | null) => [
      kutu(
        { ad: "a.n", v: v.a, rol: e === "a" ? "hedef" : null },
        { ad: "b.n", v: v.b, rol: e === "b" ? "hedef" : null },
        {
          ad: "Sayac.toplam",
          v: v.a + v.b,
          alt: "ortak",
          rol: e ? "hedef" : null,
        },
      ),
    ];
    ek(
      [8, 9],
      "**new** iki ayrı nesne kurdu; her birinin kendi **n** alanı var. **static** toplam ise tektir.",
      g(null),
    );
    for (const ad of ["a", "b"] as const)
      for (let i = 0; i < S(p, ad); i++) {
        v[ad]++;
        ek(
          [ad === "a" ? 10 : 11, 4, 5],
          `${ad}.artir(): **this** burada **${ad}**. ${ad}.n = ${v[ad]}, ortak toplam = ${v.a + v.b}.`,
          g(ad),
        );
      }
    const c = `${v.a} ${v.b} ${v.a + v.b}`;
    ek(12, `Konsola **${c}** yazılır.`, [...g(null), cikti(c)]);
    return { cikti: c };
  },
});

const SESLER: [string, string, string][] = [
  ["nesne", "nesnenin kendisi", "nesne"],
  ["alt", "Kopek sınıfı", "alt sınıf"],
  ["ust", "Hayvan sınıfı", "üst sınıf"],
];
const kalitimSesi = (p: Degerler) => {
  const i = SESLER.findIndex(([k]) => p[k]);
  const s = i < 0 ? "TypeError" : (SESLER[i]?.[2] ?? "");
  return { i, s };
};
const jszincirara = konuYap({
  ad: "Metot hangi halkada bulunur?",
  not: NOT,
  girdiler: [
    onay("nesne", "Nesnenin kendisinde ses olsun", false),
    onay("alt", "Kopek sınıfında ses olsun", true),
    onay("ust", "Hayvan sınıfında ses olsun", true),
  ],
  soru: "Konsola ne yazılır?",
  cevap: (p) => kalitimSesi(p).s,
  neden:
    "Metot önce nesnede, sonra sınıfının prototipinde, sonra üst sınıfınkinde aranır. İlk bulunan çalışır.",
  gorev: [
    [
      "Üst sınıftaki metot çalışsın.",
      "Daha yakındaki halkalarda aynı ad olmasın.",
      (p) => kalitimSesi(p).s === "üst sınıf",
    ],
    [
      "Metot hiç bulunamasın.",
      "Üç kutuyu da kapat.",
      (p) => kalitimSesi(p).i < 0,
    ],
  ],
  kod: (p) => [
    `class Hayvan {${p.ust ? " ses() { return 'üst sınıf'; } " : ""}}`,
    `class Kopek extends Hayvan {${p.alt ? " ses() { return 'alt sınıf'; } " : ""}}`,
    "const k = new Kopek();",
    ...(p.nesne ? ["k.ses = () => 'nesne';"] : []),
    "try {",
    "  console.log(k.ses());",
    "} catch (e) {",
    "  console.log(e.name);",
    "}",
  ],
  anlat(p, ek, kod) {
    const { i, s } = kalitimSesi(p);
    const son = i < 0 ? 3 : i;
    const g = (e: number): Parca => ({
      t: "bag",
      ad: "Arama yolu",
      o: ["k", "Kopek.prototype", "Hayvan.prototype", "Object.prototype"].map(
        (ad, j) => ({
          ad,
          v: j < 3 && p[SESLER[j]?.[0] ?? ""] ? "ses var" : "ses yok",
          rol: j === e ? ("hedef" as const) : null,
          ...(j < 3 ? { ok: j < e ? "yok, yukarı" : "" } : {}),
        }),
      ),
      son: "null",
    });
    const cagri = bul(kod, "k.ses()");
    ek(2, "Nesne kuruldu. Her halka bir üsttekine bağlı.", [g(-1)]);
    for (let j = 0; j <= son; j++)
      ek(
        cagri,
        j === i
          ? `**${SESLER[j]?.[1]}**: ses bulundu. Arama burada biter.${j < 2 && p.ust ? " Daha yukarıdaki aynı adlı metot gizlenir." : ""}`
          : j === 3
            ? "Son halkada da yok; k.ses **undefined** kalır."
            : `**${SESLER[j]?.[1]}**: ses yok; bir üst halkaya çıkılır.`,
        [g(j)],
      );
    ek(
      i < 0 ? [cagri, bul(kod, "e.name")] : cagri,
      i < 0
        ? "undefined çağrılamaz. Konsola **TypeError** yazılır."
        : `Konsola **${s}** yazılır.`,
      [g(son), cikti(s)],
    );
    return { cikti: s };
  },
});

const jsavci = konuYap({
  ad: "Hatayı iz tablosuyla bul",
  not: NOT,
  girdiler: [
    sec(
      "k",
      "Döngü koşulu",
      "<=",
      ["<=", "i <= l.length"],
      ["<", "i < l.length"],
    ),
    sec("b", "Başlangıç", "0", ["0", "let t = 0;"], ["yok", "let t;"]),
  ],
  soru: "Konsola ne yazılır? (doğru toplam 60 olmalı)",
  cevap: (p) => (p.k === "<" && p.b === "0" ? "60" : "NaN"),
  neden:
    "Dizinin dışındaki öğe undefined'dır. undefined ile toplama NaN verir ve NaN bir daha düzelmez.",
  gorev: [
    [
      "Programı düzelt; 60 yazsın.",
      "Son geçerli sıra uzunluğun bir eksiğidir; toplam 0'dan başlar.",
      (p) => p.k === "<" && p.b === "0",
    ],
    [
      "Döngü doğruyken NaN'ın ilk turda oluştuğu hatayı bul.",
      "Başlangıç değerine bak.",
      (p) => p.k === "<" && p.b === "yok",
    ],
  ],
  kod: (p) => [
    "const l = [10, 20, 30];",
    p.b === "0" ? "let t = 0;" : "let t;",
    `for (let i = 0; i ${p.k} l.length; i++) {`,
    "  t += l[i];",
    "}",
    "console.log(t);",
  ],
  anlat(p, ek) {
    const l = [10, 20, 30];
    const satirlar: string[][] = [];
    const bozuk: (null | "elendi" | "etkin")[] = [];
    let t = p.b === "0" ? 0 : Number.NaN;
    const yaz0 = p.b === "0" ? "0" : "undefined";
    const g = (): Parca[] => [
      dizi("l", l),
      {
        t: "tablo",
        l: [
          {
            ad: "İz tablosu",
            s: ["i", "l[i]", "önceki t", "yeni t"],
            r: satirlar,
            d: bozuk,
            bos: "Henüz tur yok",
          },
        ],
      },
    ];
    ek(
      [0, 1],
      `Beklenen 10 + 20 + 30 = 60. t şu an **${yaz0}**. Her turu tabloya yaz.`,
      g(),
    );
    let ilk = true;
    for (let i = 0; i < (p.k === "<" ? 3 : 4); i++) {
      const once = i === 0 ? yaz0 : String(t);
      const x = l[i];
      t += x ?? Number.NaN;
      const kotu = Number.isNaN(t);
      satirlar.push([String(i), String(x), once, String(t)]);
      bozuk.fill(null, 0, ilk ? i : bozuk.indexOf("elendi"));
      bozuk.push(kotu ? "elendi" : "etkin");
      ek(
        [2, 3],
        kotu && ilk
          ? x === undefined
            ? `i = ${i}: l[${i}] **yok**. ${once} + undefined = **NaN**. Hatanın yeri burası: koşul bir tur fazla döndürüyor.`
            : `i = ${i}: t'nin başlangıcı yok. undefined + ${x} = **NaN**. Hatanın yeri başlangıç satırı.`
          : kotu
            ? "NaN'a ne eklenirse eklensin sonuç **NaN** kalır."
            : `i = ${i}: ${once} + ${x} = **${t}**.`,
        g(),
      );
      if (kotu) ilk = false;
    }
    const c = String(t);
    ek(
      5,
      `Konsola **${c}** yazılır.${c === "60" ? " Beklenen sonuç bu." : " İz tablosunda ilk bozulan satır nedeni gösterir."}`,
      [...g(), cikti(c)],
    );
    return { cikti: c };
  },
});

const YORUM: Record<string, [string, number]> = {
  Merhaba: ["Merhaba", 0],
  "<b>Selam</b>": ["<b>Selam</b>", 1],
  "2 < 3": ["2 < 3", 0],
};
const guvenliCikti = (p: Degerler) =>
  `${p.y === "html" ? (YORUM[String(p.m)]?.[1] ?? 0) : 0} öğe`;
const jsguvenli = konuYap({
  ad: "Kullanıcının yazısı sayfada koda dönüşür mü?",
  not: SAYFA,
  girdiler: [
    sec("m", "Kullanıcının yorumu", "<b>Selam</b>", ...secenekler(YORUM)),
    sec(
      "y",
      "Sayfaya yazma",
      "html",
      ["html", "p.innerHTML = yorum"],
      ["yazi", "p.textContent = yorum"],
    ),
  ],
  soru: "Yorumun içinden kaç öğe oluşur? (“1 öğe” gibi yaz)",
  cevap: guvenliCikti,
  neden:
    "innerHTML metni HTML diye okur; etiketler gerçek öğe olur. textContent her karakteri düz yazı sayar.",
  gorev: [
    [
      "Etiket içeren yorum düz yazı olarak görünsün.",
      "Metni metin olarak yaz.",
      (p) => p.m === "<b>Selam</b>" && p.y === "yazi",
    ],
    [
      "innerHTML seçiliyken öğe oluşmasın.",
      "Etiket içermeyen bir yorum seç. Bu güvenli olduğunu göstermez; sonraki yorum içerebilir.",
      (p) => p.y === "html" && guvenliCikti(p) === "0 öğe",
    ],
  ],
  kod: (p) => [
    `const yorum = '${p.m}';`,
    "const p = document.createElement('p');",
    `p.${p.y === "html" ? "innerHTML" : "textContent"} = yorum;`,
    "console.log(p.children.length + ' öğe');",
  ],
  anlat(p, ek) {
    const s = guvenliCikti(p);
    const etiket = s === "1 öğe";
    const y = kutu({ ad: "yorum", v: String(p.m), alt: "metin" });
    ek(0, "Yorum kullanıcıdan geldi; içinde ne olduğunu **bilemezsin**.", [y]);
    ek(
      2,
      p.y === "html"
        ? etiket
          ? "**innerHTML** metni HTML olarak okudu: etiket gerçek bir **öğe** oldu. Zararlı bir etiket de aynı yoldan girebilirdi."
          : "**innerHTML** metni HTML olarak okudu; bu kez etiket yoktu."
        : "**textContent** bütün karakterleri düz yazı saydı; küçüktür işareti ekranda aynen görünür.",
      [
        y,
        {
          t: "agac",
          ad: "Sayfada oluşan",
          o: [
            { v: "p", x: 50, y: 0 },
            ...(etiket
              ? [
                  { v: "b", x: 50, y: 1, ust: 0, d: "elendi" as const },
                  { v: "yazı: Selam", x: 50, y: 2, ust: 1, w: 130 },
                ]
              : [{ v: `yazı: ${p.m}`, x: 50, y: 1, ust: 0, w: 230 }]),
          ],
        },
      ],
    );
    ek(3, `Konsola **${s}** yazılır.`, [y, cikti(s)]);
    return { cikti: s };
  },
});

const jsdurum = konuYap({
  ad: "Durum değişti, ekran neden değişmedi?",
  not: SAYFA,
  girdiler: [
    tam("n", "Eklenen görev sayısı", 3, 1, 4),
    onay("c", "Her eklemeden sonra ciz() çağır", false),
    onay("t", "ciz() önce listeyi temizlesin", true),
  ],
  soru: "Konsola ne yazılır? (dizideki sayı, boşluk, ekrandaki sayı)",
  cevap: (p) => `${S(p, "n")} ${ekrandaki(p)}`,
  neden:
    "Veri dizide durur, ekran ise ciz() çağrılınca yeniden kurulur. Temizlemeden çizmek eski satırların üstüne ekler.",
  gorev: [
    [
      "Dizi ile ekran aynı sayıyı göstersin.",
      "Hem çiz hem önce temizle.",
      (p) => S(p, "n") === ekrandaki(p),
    ],
    [
      "Üç görev ekle ama ekranda altı satır oluşsun.",
      "Temizlemeyi kapat: 1 + 2 + 3.",
      (p) => S(p, "n") === 3 && ekrandaki(p) === 6,
    ],
  ],
  kod: (p) => [
    "document.body.innerHTML = '<ul></ul>';",
    "const ul = document.querySelector('ul');",
    "const gorevler = [];",
    "function ciz() {",
    ...(p.t ? ["  ul.replaceChildren();"] : []),
    "  for (const g of gorevler) {",
    "    const li = document.createElement('li');",
    "    li.textContent = g;",
    "    ul.append(li);",
    "  }",
    "}",
    `for (let i = 1; i <= ${S(p, "n")}; i++) {`,
    "  gorevler.push('Görev ' + i);",
    ...(p.c ? ["  ciz();"] : []),
    "}",
    "console.log(gorevler.length, ul.children.length);",
  ],
  anlat(p, ek, kod) {
    const veri: string[] = [];
    let ekran: string[] = [];
    const g = (): Parca[] => [
      dizi("gorevler (durum)", veri),
      dizi("Ekrandaki satırlar", ekran),
    ];
    const kos = kod.findIndex((s) => s.includes("gorevler.push"));
    ek(2, "Dizi de ekran da boş.", g());
    for (let i = 1; i <= S(p, "n"); i++) {
      veri.push(`G${i}`);
      if (p.c) ekran = p.t ? [...veri] : [...ekran, ...veri];
      ek(
        p.c ? [kos, kos + 1] : kos,
        p.c
          ? p.t
            ? `Görev ${i} eklendi. **ciz()** listeyi temizleyip diziden yeniden kurdu.`
            : `Görev ${i} eklendi. **ciz()** eskileri silmeden ${veri.length} satır daha ekledi.`
          : `Görev ${i} yalnız **diziye** eklendi. Ekranı kimse yenilemedi.`,
        g(),
      );
    }
    const c = `${veri.length} ${ekran.length}`;
    ek(
      kod.length - 1,
      `Konsola **${c}** yazılır.${veri.length === ekran.length ? " Durum ile ekran uyumlu." : " Durum ile ekran **uyuşmuyor**."}`,
      [...g(), cikti(c)],
    );
    return { cikti: c };
  },
});
const ekrandaki = (p: Degerler) => {
  const n = S(p, "n");
  return !p.c ? 0 : p.t ? n : (n * (n + 1)) / 2;
};

export const JS_EK2 = {
  jserisim,
  jsparcala,
  jsyayma,
  jsmetin,
  jsjson,
  jsdom,
  jsform,
  jskayit,
  jsbekle,
  jsasync,
  jsistek,
  jssinif,
  jszincirara,
  jsavci,
  jsguvenli,
  jsdurum,
} satisfies Record<string, K>;
