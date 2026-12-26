/** C++ etkileşimli konuları, beşinci bölüm (0.9.4): standart kitaplık, şablonlar, kaynak yönetimi ve algoritmalar. */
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
import type { Parca } from "./parca.ts";
import { type Degerler, sayi } from "./tip.ts";

const S = sayi;
const baslik = (l: string[], ...k: string[]) => [
  ...l.map((x) => `#include <${x}>`),
  "",
  ...k,
];
const beslik = (ad: string[], v: number[]) =>
  ad.map((a, i) => tam(a, `${i + 1}. değer`, v[i] ?? 0, -99, 99));
const DB = ["d0", "d1", "d2", "d3", "d4"];
const besi = (p: Degerler) => DB.map((k) => S(p, k));

const algoritmalar = konuYap({
  ad: "Hazır algoritmayı bir aralığa uygula",
  not: NOT,
  girdiler: [
    sec(
      "f",
      "Algoritma",
      "count",
      ["count", "count (kaç tane 3 var?)"],
      ["accumulate", "accumulate (topla)"],
      ["max", "max_element (en büyük)"],
      ["sort", "sort (sırala)"],
    ),
    ...beslik(DB, [3, 8, 3, 1, 6]),
  ],
  soru: "Ekrana ne yazılır? (birden çok sayıyı boşlukla ayır)",
  cevap(p) {
    const v = besi(p);
    return p.f === "count"
      ? v.filter((x) => x === 3).length
      : p.f === "accumulate"
        ? v.reduce((a, b) => a + b, 0)
        : p.f === "max"
          ? Math.max(...v)
          : [...v].sort((a, b) => a - b).join(" ");
  },
  neden:
    "begin ilk elemanı, end son elemanın bir sonrasını gösterir. Algoritma bu aralıktaki her elemana uğrar.",
  gorev: [
    [
      "count 5 döndürsün.",
      "Bütün değerleri aranan sayı yap.",
      (p) => p.f === "count" && besi(p).every((x) => x === 3),
    ],
    [
      "max_element negatif bir sayı bulsun.",
      "Listede hiç pozitif sayı ve 0 kalmasın.",
      (p) => p.f === "max" && besi(p).every((x) => x < 0),
    ],
  ],
  kod(p) {
    const s: Record<string, string[]> = {
      count: ["std::cout << std::count(v.begin(), v.end(), 3);"],
      accumulate: ["std::cout << std::accumulate(v.begin(), v.end(), 0);"],
      max: ["std::cout << *std::max_element(v.begin(), v.end());"],
      sort: [
        "std::sort(v.begin(), v.end());",
        "for (std::size_t i = 0; i < v.size(); i++)",
        '    std::cout << (i ? " " : "") << v[i];',
      ],
    };
    return baslik(
      ["algorithm", "iostream", "numeric", "vector"],
      ...ana(
        `std::vector<int> v = {${besi(p).join(", ")}};`,
        ...(s[String(p.f)] ?? []),
      ),
    );
  },
  anlat(p, ek) {
    const v = besi(p);
    const f = String(p.f);
    const g = (i: number, l = v) =>
      dizi(
        "v",
        l,
        i >= 0 ? { [i]: "kaynak" } : {},
        { 0: "begin", 4: "son eleman" },
        (k) => f !== "sort" && k < i,
      );
    ek(
      6,
      "**[begin, end)** yarı açık bir aralıktır: begin dahil, end hariç. end’in gösterdiği yerde eleman yoktur.",
      [g(-1)],
    );
    if (f === "sort") {
      const l = [...v].sort((a, b) => a - b);
      ek(
        7,
        "**sort** elemanları yerinde yer değiştirerek sıralar. Hangi sırayla karşılaştırdığı kitaplığa bağlıdır; yalnız sonucu garanti edilir.",
        [
          g(-1),
          dizi("v (sıralandıktan sonra)", l, {
            0: "hedef",
            1: "hedef",
            2: "hedef",
            3: "hedef",
            4: "hedef",
          }),
        ],
      );
      ek([8, 9], "Eski sıra kayboldu; aynı değerler küçükten büyüğe duruyor.", [
        g(-1, l),
        cikti(l.join(" ")),
      ]);
      return { cikti: l.join(" ") };
    }
    let t = f === "max" ? (v[0] ?? 0) : 0;
    v.forEach((x, i) => {
      const once = t;
      if (f === "count") t += x === 3 ? 1 : 0;
      else if (f === "accumulate") t += x;
      else t = Math.max(t, x);
      ek(
        7,
        f === "count"
          ? `${x} ${x === 3 ? "= 3. Sayaç **bir artar**" : "≠ 3. Sayaç değişmez"}.`
          : f === "accumulate"
            ? `${once} + ${x} = **${t}**. Toplama, üçüncü argümandaki 0’dan başlamıştı.`
            : i === 0
              ? `İlk eleman ${x}, şimdilik en büyük.`
              : `${x} > ${once} ${x > once ? "doğru: yeni en büyük" : "yanlış: değişmez"}.`,
        [
          g(i),
          kutu({
            ad:
              f === "count"
                ? "sayaç"
                : f === "accumulate"
                  ? "toplam"
                  : "en büyük",
            v: t,
            rol: "hedef",
          }),
        ],
      );
    });
    ek(
      7,
      f === "max"
        ? "max_element değeri değil, elemanın **yerini** (iterator) döndürür. Değeri almak için başına ***** konur."
        : "Döngüyü elle yazmadık; ne istediğimizi adıyla söyledik.",
      [g(-1), cikti(String(t))],
    );
    return { cikti: String(t) };
  },
});

const iterator = konuYap({
  ad: "Iterator ile gez ve sil",
  not: NOT,
  girdiler: [tam("k", "Silinecek elemanın sırası", 1, 0, 3)],
  soru: "Silmeden sonra it hangi değeri gösterir? (son eleman silindiyse: end)",
  cevap: (p) => [20, 30, 40, "end"][S(p, "k")] ?? "",
  neden:
    "erase, silinen elemanın ardından gelen elemanı gösteren yeni bir iterator döndürür.",
  gorev: [
    [
      "it silmeden sonra end’e eşit olsun.",
      "Ardında eleman kalmayan sırayı sil.",
      (p) => p.k === 3,
    ],
    ["İlk elemanı sil.", "Sıra 0’dan başlar.", (p) => p.k === 0],
  ],
  kod: (p) =>
    baslik(
      ["iostream", "vector"],
      ...ana(
        "std::vector<int> v = {10, 20, 30, 40};",
        `auto it = v.begin() + ${p.k};`,
        "it = v.erase(it);",
        'if (it == v.end()) std::cout << "end";',
        "else std::cout << *it;",
      ),
    ),
  anlat(p, ek) {
    const k = S(p, "k");
    const v = [10, 20, 30, 40];
    const g = (l: number[], i: number): Parca =>
      dizi(
        "v",
        [...l, "end"],
        { [i]: "kaynak" },
        { [i]: "↑ it" },
        (n) => n === l.length,
      );
    ek(
      [4, 5],
      `v.begin() ilk elemanı gösterir; **+ ${k}** ile ${k} eleman ilerledik. *it = ${v[k]}.`,
      [g(v, k)],
    );
    const l = v.filter((_, i) => i !== k);
    ek(
      6,
      `erase ${v[k]} değerini çıkarır, sağdakiler **birer sola kayar**. Silinen yeri ve sonrasını gösteren eski iterator’lar artık **geçersizdir**.`,
      [dizi("v (silindikten sonra)", l)],
    );
    ek(6, "Bu yüzden dönen yeni iterator’ı saklarız: **it = v.erase(it)**.", [
      g(l, k),
    ]);
    const c = k === 3 ? "end" : String(l[k]);
    ek(
      k === 3 ? 7 : 8,
      k === 3
        ? "Ardında eleman yoktu, it end oldu. **\\*end okunmaz**; önce karşılaştırılır."
        : `it, silinenin yerine gelen **${c}** değerini gösterir. Döngüde bir de it++ yapsaydın bu elemanı atlardın.`,
      [g(l, k), cikti(c)],
    );
    return { cikti: c };
  },
});

const kume = konuYap({
  ad: "set: tekrar yok, hep sıralı",
  not: NOT,
  girdiler: beslik(DB, [7, 3, 7, 9, 3]),
  soru: "Kümede kaç eleman kalır?",
  cevap: (p) => new Set(besi(p)).size,
  neden: "set aynı değeri ikinci kez almaz.",
  gorev: [
    [
      "Kümede tek eleman kalsın.",
      "Hep aynı değeri ekle.",
      (p) => new Set(besi(p)).size === 1,
    ],
    [
      "Hiçbir ekleme reddedilmesin.",
      "Beş farklı değer yaz.",
      (p) => new Set(besi(p)).size === 5,
    ],
  ],
  kod: (p) =>
    baslik(
      ["iostream", "set"],
      ...ana(
        "std::set<int> s;",
        `for (int x : {${besi(p).join(", ")}})`,
        "    s.insert(x);",
        "std::cout << s.size() << ':';",
        "for (int x : s) std::cout << ' ' << x;",
      ),
    ),
  anlat(p, ek) {
    const v = besi(p);
    let l: number[] = [];
    ek(4, "Küme boş başlar.", [dizi("Eklenecekler", v), dizi("s", l)]);
    v.forEach((x, i) => {
      const var_ = l.includes(x);
      if (!var_) l = [...l, x].sort((a, b) => a - b);
      ek(
        [5, 6],
        var_
          ? `${x} zaten kümede. insert **hiçbir şey eklemez**, hata da vermez.`
          : `${x} yeni. Sona değil, **sırasına** yerleşir.`,
        [
          dizi("Eklenecekler", v, { [i]: "kaynak" }, {}, (k) => k < i),
          dizi("s", l, { [l.indexOf(x)]: var_ ? "kaynak" : "hedef" }),
        ],
      );
    });
    const c = `${l.length}: ${l.join(" ")}`;
    ek(
      [7, 8],
      "Gezince değerler **küçükten büyüğe** gelir; ekleme sırası saklanmaz.",
      [dizi("s", l), cikti(c)],
    );
    return { cikti: c };
  },
});

const kaplar = konuYap({
  ad: "Öne ekleme: vector mü, deque mi, list mi?",
  not: `${NOT} Kayma sayısı, kapsayıcının çalışma ilkesine göre anlatılır; ölçüm değildir.`,
  girdiler: [
    sec(
      "t",
      "Kapsayıcı",
      "vector",
      ["vector", "std::vector"],
      ["deque", "std::deque"],
      ["list", "std::list"],
    ),
    tam("n", "Öne eklenen sayı adedi", 2, 1, 4),
  ],
  soru: "Son durumda en öndeki değer kaçtır?",
  cevap: (p) => S(p, "n") * 10,
  neden:
    "Her yeni değer öncekilerin önüne geçer; en son eklenen en önde kalır.",
  gorev: [
    [
      "Elemanlar yer değiştirmeden öne ekleme yap; değerler ayrı düğümlerde dursun.",
      "Düğümleri bağlarla tutan kapsayıcıyı seç.",
      (p) => p.t === "list",
    ],
    [
      "vector ile dört ekleme yap ve kaymaları izle.",
      "Her ekleme, var olan bütün elemanları kaydırır.",
      (p) => p.t === "vector" && p.n === 4,
    ],
  ],
  kod: (p) =>
    baslik(
      ["iostream", String(p.t)],
      ...ana(
        `std::${p.t}<int> k = {1, 2, 3};`,
        `for (int i = 1; i <= ${p.n}; i++)`,
        p.t === "vector"
          ? "    k.insert(k.begin(), i * 10);"
          : "    k.push_front(i * 10);",
        "for (int x : k) std::cout << x << ' ';",
      ),
    ),
  anlat(p, ek) {
    const t = String(p.t);
    let l = [1, 2, 3];
    let kay = 0;
    const g = (yeni: boolean): Parca =>
      t === "list"
        ? {
            t: "bag",
            ad: "list: ayrı düğümler",
            o: l.map((v, i) => ({
              ad: `düğüm`,
              v,
              rol: yeni && i === 0 ? "hedef" : null,
              ok: "→",
            })),
            son: "son",
          }
        : dizi(
            t === "vector"
              ? "vector: bitişik bellek"
              : "deque: parçalı bellek, iki ucu açık",
            l,
            yeni ? { 0: "hedef" } : {},
            yeni && t === "vector"
              ? Object.fromEntries(l.slice(1).map((_, i) => [i + 1, "→ kaydı"]))
              : {},
          );
    ek(
      4,
      t === "vector"
        ? "vector elemanları **yan yana** tutar. Önde boş yer yoktur."
        : t === "deque"
          ? "deque iki uçtan da büyüyebilir; elemanlar tek bir bitişik blokta olmak zorunda değildir."
          : "list’te her değer kendi **düğümünde** durur ve komşularını bağlarla bilir.",
      [g(false)],
    );
    for (let i = 1; i <= S(p, "n"); i++) {
      kay += t === "vector" ? l.length : 0;
      l = [i * 10, ...l];
      ek(
        [5, 6],
        t === "vector"
          ? `${i * 10} öne girsin diye **${l.length - 1} eleman** birer sağa kaydı.`
          : t === "deque"
            ? `${i * 10} öne yazılır; diğerleri **yerinde kalır**.`
            : `Yeni düğüm oluşur ve eski ilk düğüme bağlanır. Hiçbir değer taşınmaz.`,
        [g(true), kutu({ ad: "toplam kayma", v: kay })],
      );
    }
    const c = `${l.join(" ")} `;
    ek(
      7,
      `Sonuç üçünde de aynıdır; fark **maliyettedir**. ${t === "list" ? "list’te k[2] gibi sırayla erişim yoktur." : t === "deque" ? "deque, k[2] erişimini de destekler." : "Sona ekleme ve sırayla erişimde vector genellikle ilk seçimdir."}`,
      [g(false), cikti(c)],
    );
    return { cikti: c };
  },
});

const lambda = konuYap({
  ad: "Lambda neyi yakalar?",
  not: NOT,
  girdiler: [
    sec(
      "y",
      "Yakalama",
      "deger",
      ["deger", "[k]  değerle"],
      ["ref", "[&k]  referansla"],
    ),
    tam("k", "k’nin ilk değeri", 2, 0, 9),
    tam("s", "k’nin sonraki değeri", 5, 0, 9),
  ],
  soru: "carp(10) kaç döndürür?",
  cevap: (p) => 10 * S(p, p.y === "ref" ? "s" : "k"),
  neden: (p) =>
    p.y === "ref"
      ? "Lambda k’nin kendisine bakar; çağrıldığı andaki değeri kullanır."
      : "Lambda, yazıldığı anda k’nin kopyasını aldı; sonraki değişikliği görmez.",
  gorev: [
    [
      "k değişse de sonuç 30 kalsın.",
      "Kopya alan yakalamayı seç; ilk değer 3 olsun.",
      (p) => p.y === "deger" && p.k === 3 && p.s !== 3,
    ],
    [
      "Lambda, k’nin yeni değerini görsün ve 70 döndürsün.",
      "Referansla yakala.",
      (p) => p.y === "ref" && p.s === 7,
    ],
  ],
  kod: (p) =>
    iostream(
      ...ana(
        `int k = ${p.k};`,
        `auto carp = [${p.y === "ref" ? "&" : ""}k](int x) { return x * k; };`,
        `k = ${p.s};`,
        "std::cout << carp(10) << ' ' << k;",
      ),
    ),
  anlat(p, ek) {
    const r = p.y === "ref";
    const [a, b] = [S(p, "k"), S(p, "s")];
    const g = (k: number) =>
      kutu(
        { ad: "k (main)", v: k, rol: r ? "kaynak" : null },
        {
          ad: "carp içindeki k",
          v: r ? "→ main’deki k" : a,
          rol: r ? null : "hedef",
          alt: r ? "aynı değişken" : "kopya",
        },
      );
    ek(3, `main’de bir değişken var: k = ${a}.`, [
      kutu({ ad: "k (main)", v: a }),
    ]);
    ek(
      4,
      r
        ? "**[&k]**: lambda kopya almaz, k’nin kendisine bağlanır."
        : `**[k]**: lambda, yazıldığı anda k’nin **kopyasını** (${a}) içine koyar. Gövde henüz çalışmadı.`,
      [g(a)],
    );
    ek(
      5,
      `main’deki k ${b} oldu. ${r ? "Lambda da aynı değişkene baktığı için bunu görecek." : "Lambda’daki kopya **değişmedi**."}`,
      [g(b)],
    );
    const s = 10 * (r ? b : a);
    ek(
      6,
      `Şimdi gövde çalışır: 10 × ${r ? b : a} = **${s}**.${r ? " Lambda k’den uzun yaşasaydı bu referans geçersiz kalırdı; öyle durumda değerle yakala." : ""}`,
      [g(b), cikti(`${s} ${b}`)],
    );
    return { cikti: `${s} ${b}` };
  },
});

const ranges = konuYap({
  ad: "Görünüm zinciri: süz, dönüştür",
  not: NOT,
  girdiler: [
    sec(
      "f",
      "Süzgeç",
      "cift",
      ["cift", "çift olanlar"],
      ["buyuk", "3’ten büyükler"],
    ),
    tam("k", "Çarpan", 10, 1, 20),
  ],
  soru: "Kaç sayı yazılır?",
  cevap: () => 3,
  neden:
    "Süzgeçten geçmeyen eleman ikinci aşamaya hiç ulaşmaz. 1…6 arasında koşulu üç sayı sağlar.",
  gorev: [
    [
      "Zincir 4, 5 ve 6’yı değiştirmeden geçirsin.",
      "Çarpan bir şeyi değiştirmemeli.",
      (p) => p.f === "buyuk" && p.k === 1,
    ],
    [
      "Yazılan ilk sayı 6 olsun.",
      "Süzgeçten geçen ilk çift sayı 2’dir.",
      (p) => p.f === "cift" && p.k === 3,
    ],
  ],
  kod: (p) =>
    baslik(
      ["iostream", "ranges", "vector"],
      ...ana(
        "std::vector<int> v = {1, 2, 3, 4, 5, 6};",
        `auto g = v | std::views::filter([](int x) { return ${p.f === "cift" ? "x % 2 == 0" : "x > 3"}; })`,
        `           | std::views::transform([](int x) { return x * ${p.k}; });`,
        "for (int x : g) std::cout << x << ' ';",
      ),
    ),
  anlat(p, ek) {
    const v = [1, 2, 3, 4, 5, 6];
    const son: number[] = [];
    const g = (i: number, gecti: boolean | null) => [
      dizi("v (değişmez)", v, i < 0 ? {} : { [i]: "kaynak" }, {}, (k) => k < i),
      yollar("Boru hattı", [
        ["filter", gecti === null ? null : gecti ? "gecti" : "elendi"],
        ["transform", gecti ? "gecti" : null],
      ]),
      dizi("Döngünün aldıkları", son),
    ];
    ek(
      [6, 7],
      "Bu satırlarda **hiçbir hesap yapılmaz**. g yalnız tariftir; sayılar istenince üretilir (tembel değerlendirme).",
      g(-1, null),
    );
    v.forEach((x, i) => {
      const ok = p.f === "cift" ? x % 2 === 0 : x > 3;
      if (ok) son.push(x * S(p, "k"));
      ek(
        8,
        ok
          ? `${x} süzgeçten geçti, hemen dönüştürüldü: ${x} × ${p.k} = **${x * S(p, "k")}**.`
          : `${x} süzgece takıldı. Dönüşüm bu sayı için **hiç çalışmaz**.`,
        g(i, ok),
      );
    });
    const c = `${son.join(" ")} `;
    ek(
      8,
      "Ara liste oluşturulmadı. v silinirse g de geçersiz olur, çünkü g veriyi saklamaz.",
      [dizi("v (değişmez)", v), cikti(c)],
    );
    return { cikti: c };
  },
});

const SAB: Record<string, [string, string, string]> = {
  int: ["7", "4", "int"],
  double: ["2.5", "9.25", "double"],
  char: ["'k'", "'b'", "char"],
};
const sablon = konuYap({
  ad: "Şablondan fonksiyon üret",
  not: NOT,
  girdiler: [
    sec(
      "t",
      "Verilen değerler",
      "int",
      ["int", "7 ve 4"],
      ["double", "2.5 ve 9.25"],
      ["char", "'k' ve 'b'"],
    ),
    onay("d", "Çağrıyı buyuk<double> ile yaz", false),
  ],
  denetle: (p) =>
    p.d && p.t === "char"
      ? "Karakterleri double’a çevirmek bu örnekte anlamlı değil; başka değer seç."
      : null,
  soru: "Derleyici hangi tür için sürüm üretir? (int, double ya da char)",
  cevap: (p) => (p.d ? "double" : String(p.t)),
  neden: (p) =>
    p.d
      ? "< > içinde türü açıkça yazdın; çıkarım yapılmaz."
      : "Tür yazılmadı; derleyici T’yi verilen değerlerin türünden çıkarır.",
  gorev: [
    [
      "int değerlerle double sürümünü çağır.",
      "Türü çağrıda açıkça belirt.",
      (p) => p.t === "int" && p.d === true,
    ],
    [
      "char sürümü üretilsin.",
      "Karakter değerleri ver.",
      (p) => p.t === "char",
    ],
  ],
  kod: (p) => {
    const [a, b] = SAB[String(p.t)] as [string, string, string];
    return iostream(
      "template <typename T>",
      "T buyuk(T a, T b) {",
      "    return a > b ? a : b;",
      "}",
      "",
      ...ana(`std::cout << buyuk${p.d ? "<double>" : ""}(${a}, ${b});`),
    );
  },
  anlat(p, ek) {
    const [a, b, t0] = SAB[String(p.t)] as [string, string, string];
    const t = p.d ? "double" : t0;
    ek(
      [2, 3],
      "Şablon henüz bir fonksiyon değildir; **T** yazan yer boş bir kalıptır.",
      [kutu({ ad: "T", v: null, alt: "henüz belli değil" })],
    );
    ek(
      8,
      p.d
        ? "Çağrı türü açıkça söylüyor: **T = double**."
        : `${a} ve ${b} birer ${t}. Derleyici **T = ${t}** çıkarır. İkisi farklı türde olsaydı (7 ve 2.5) karar veremez, derlemezdi.`,
      [kutu({ ad: "T", v: t, rol: "hedef" })],
    );
    ek(
      [3, 4],
      "Derleyici kalıptan gerçek bir fonksiyon üretir. Kullanılmayan türler için kod üretilmez.",
      [
        kutu(
          { ad: "Kalıp", v: "T buyuk(T a, T b)", rol: "kaynak" },
          {
            ad: `T = ${t} için üretilen`,
            v: `${t} buyuk(${t} a, ${t} b)`,
            rol: "hedef",
          },
        ),
      ],
    );
    const c = t0 === "int" ? "7" : t0 === "double" ? "9.25" : "k";
    ek(8, `Üretilen sürüm çalışır: büyük olan **${c}**.`, [cikti(c)]);
    return { cikti: c };
  },
});

const sinifsablon = konuYap({
  ad: "Boyu türün parçası olan kutu",
  not: NOT,
  girdiler: [
    tam("n", "Kapasite (N)", 3, 1, 5),
    tam("k", "Eklenmek istenen", 5, 1, 6),
  ],
  soru: "Kaç ekleme reddedilir?",
  cevap: (p) => Math.max(0, S(p, "k") - S(p, "n")),
  neden:
    "N derleme sırasında bellidir ve değişmez. Dolu kutuya ekleme false döndürür.",
  gorev: [
    [
      "Kutu tam dolsun, hiçbir ekleme reddedilmesin.",
      "İki sayıyı eşitle.",
      (p) => p.n === p.k,
    ],
    [
      "Dört ekleme reddedilsin.",
      "Eklenen, kapasiteden dört fazla olmalı.",
      (p) => S(p, "k") - S(p, "n") === 4,
    ],
  ],
  kod: (p) =>
    iostream(
      "template <typename T, int N>",
      "class Kutu {",
      "    T v[N]{};",
      "    int n = 0;",
      "public:",
      "    bool ekle(T x) { if (n == N) return false; v[n++] = x; return true; }",
      "    int adet() const { return n; }",
      "};",
      "",
      ...ana(
        `Kutu<int, ${p.n}> k;`,
        "int ret = 0;",
        `for (int i = 1; i <= ${p.k}; i++)`,
        "    if (!k.ekle(i * 10)) ret++;",
        "std::cout << k.adet() << ' ' << ret;",
      ),
    ),
  anlat(p, ek) {
    const [n, k] = [S(p, "n"), S(p, "k")];
    let [a, r] = [0, 0];
    const g = (i = -1) => [
      dizi(
        `Kutu<int, ${n}>`,
        Array.from({ length: n }, (_, j) => (j < a ? (j + 1) * 10 : null)),
        i >= 0 ? { [i]: "hedef" } : {},
      ),
      kutu({ ad: "n", v: a }, { ad: "ret", v: r }),
    ];
    ek(
      [2, 12],
      `**T = int**, **N = ${n}**. Kutu<int, ${n}> ile Kutu<int, ${n + 1}> **iki ayrı türdür**; birbirine atanamaz.`,
      g(),
    );
    for (let i = 1; i <= k; i++) {
      const ok = a < n;
      if (ok) a++;
      else r++;
      ek(
        [7, 15],
        ok
          ? `${i * 10} eklendi. Dolu yer: ${a}/${n}.`
          : `Kutu dolu: ekle(${i * 10}) **false** döndürür, dizinin dışına yazılmaz.`,
        g(ok ? a - 1 : -1),
      );
    }
    ek(
      16,
      "Şablon parametresi yalnız tür değil, sayı da olabilir. std::array de böyle çalışır.",
      [...g(), cikti(`${a} ${r}`)],
    );
    return { cikti: `${a} ${r}` };
  },
});

const CON: Record<string, [string, string, boolean | null]> = {
  int: ["42", "int", true],
  char: ["'A'", "char", true],
  dbl: ["2.5", "double", false],
  bol: ["true", "bool", true],
};
const conceptK = konuYap({
  ad: "Concept hangi türü kabul eder?",
  not: NOT,
  girdiler: [
    sec(
      "t",
      "Verilen değer",
      "dbl",
      ["int", "42"],
      ["char", "'A'"],
      ["dbl", "2.5"],
      ["bol", "true"],
    ),
  ],
  soru: "Hangi sürüm çalışır? (tam ya da kesirli)",
  cevap: (p) => (CON[String(p.t)]?.[2] ? "tam" : "kesirli"),
  neden:
    "std::integral tam sayı türlerini, std::floating_point kesirli türleri kabul eder. char ve bool da tam sayı türü sayılır.",
  gorev: [
    [
      "Sayı gibi görünmeyen ama “tam” sürümü çalıştıran bir değer seç.",
      "char ya da bool dene.",
      (p) => p.t === "char" || p.t === "bol",
    ],
    [
      "“tam” sürümünü 42 ile çalıştır.",
      "int bir tam sayı türüdür.",
      (p) => p.t === "int",
    ],
  ],
  kod: (p) =>
    baslik(
      ["concepts", "iostream"],
      'void yaz(std::integral auto) { std::cout << "tam"; }',
      'void yaz(std::floating_point auto) { std::cout << "kesirli"; }',
      "",
      ...ana(`yaz(${CON[String(p.t)]?.[0]});`),
    ),
  anlat(p, ek) {
    const [d, t, tamMi] = CON[String(p.t)] as [string, string, boolean];
    const c = tamMi ? "tam" : "kesirli";
    ek(
      [3, 4],
      "**Concept**, şablonun kabul ettiği türlere konan adlı bir koşuldur.",
      [yollar("Kısıtlar", [["std::integral"], ["std::floating_point"]])],
    );
    ek(
      7,
      `${d} değerinin türü **${t}**. Her sürümün koşulu bu tür için denenir.`,
      [
        yollar("Kısıtlar", [
          [
            `std::integral<${t}>`,
            tamMi ? "gecti" : "elendi",
            tamMi ? "doğru" : "yanlış",
          ],
          [
            `std::floating_point<${t}>`,
            tamMi ? "elendi" : "gecti",
            tamMi ? "yanlış" : "doğru",
          ],
        ]),
      ],
    );
    ek(
      tamMi ? 3 : 4,
      `Koşulu sağlayan tek sürüm seçilir. yaz("metin") yazsaydın ikisi de elenir, derleyici **hangi koşulun sağlanmadığını** söylerdi.`,
      [cikti(c)],
    );
    return { cikti: c };
  },
});

const raiiYazi = (p: Degerler) =>
  `ac ${p.r === "elle" ? (p.e ? "" : "is kapat ") : p.e ? "kapat " : "is kapat "}`;
const raii = konuYap({
  ad: "Erken dönüşte dosya kapanır mı?",
  not: `${NOT} Dosya yerine yalnız yazı yazan bir sınıf kullanılır.`,
  girdiler: [
    sec(
      "r",
      "Kapatma",
      "elle",
      ["elle", "Elle kapat() çağrısı"],
      ["raii", "Nesnenin yıkıcısı (RAII)"],
    ),
    onay("e", "Hata var: erken dön", true),
  ],
  soru: "“kapat” yazılır mı? (evet/hayır)",
  cevap: (p) => (raiiYazi(p).includes("kapat") ? "evet" : "hayır"),
  neden: (p) =>
    p.r === "raii"
      ? "Fonksiyondan hangi yolla çıkılırsa çıkılsın yerel nesnenin yıkıcısı çalışır."
      : "kapat() yalnız o satıra ulaşılırsa çalışır. Erken return onu atlar.",
  gorev: [
    [
      "Hata olsa da kapansın.",
      "Kapatmayı nesnenin ömrüne bağla.",
      (p) => p.r === "raii" && p.e === true,
    ],
    [
      "Elle kapatmanın sorunsuz göründüğü durumu bul.",
      "Hata olmadığında her satıra ulaşılır.",
      (p) => p.r === "elle" && p.e === false,
    ],
  ],
  kod: (p) =>
    iostream(
      "struct Dosya {",
      '    Dosya() { std::cout << "ac "; }',
      p.r === "raii" ? "    ~Dosya() { kapat(); }" : "    // yıkıcı yazılmadı",
      '    void kapat() { std::cout << "kapat "; }',
      "};",
      "",
      "void calis(bool hata) {",
      "    Dosya d;",
      "    if (hata) return;",
      '    std::cout << "is ";',
      p.r === "raii" ? "    // kapatmayı yıkıcı yapar" : "    d.kapat();",
      "}",
      "",
      ...ana(`calis(${p.e ? "true" : "false"});`),
    ),
  anlat(p, ek) {
    const r = p.r === "raii";
    let y = "ac ";
    const g = (d: boolean, acik: boolean) => [
      yigin(
        "calis içindeki nesneler",
        d ? [["d", acik ? "dosya açık" : "dosya kapalı", "etkin"]] : [],
      ),
      kutu({ ad: "dosya", v: acik ? "açık" : "kapalı" }),
    ];
    ek([9, 3], "d oluşur, kurucu dosyayı açar.", [...g(true, true), cikti(y)]);
    if (p.e)
      ek(
        10,
        "Hata var: fonksiyon **hemen** döner. Aşağıdaki satırlar çalışmaz.",
        [...g(true, true), cikti(y)],
      );
    else {
      y += "is ";
      ek([10, 11], "Hata yok, iş yapılır.", [...g(true, true), cikti(y)]);
      if (!r) {
        y += "kapat ";
        ek(12, "Sıra d.kapat() satırına geldi ve dosya kapandı.", [
          ...g(true, false),
          cikti(y),
        ]);
      }
    }
    if (r) y += "kapat ";
    const acik = !r && p.e === true;
    ek(
      r ? [13, 4] : 13,
      r
        ? "d’nin ömrü bitti. **Yıkıcı kendiliğinden çalıştı** ve dosyayı kapattı. Hangi return’den çıktığın fark etmez."
        : acik
          ? "d yok oldu ama dosya **açık kaldı**. Kapatmayı her çıkış yoluna yazmayı hatırlaman gerekirdi."
          : "Bu yolda sorun yok. Araya bir return daha eklenirse kapatma unutulabilir.",
      [...g(false, acik), cikti(y)],
    );
    return { cikti: y };
  },
});

const akilli = konuYap({
  ad: "shared_ptr: son sahip gidince",
  not: NOT,
  girdiler: [
    tam("n", "Ek sahip sayısı", 2, 0, 3),
    tam("b", "Bırakan ek sahip", 1, 0, 3),
    onay("i", "İlk sahip de bıraksın", false),
  ],
  denetle: (p) =>
    S(p, "b") > S(p, "n") ? "Bırakan sayısı, ek sahip sayısını aşamaz." : null,
  soru: "Nesne silindi mi? (evet/hayır)",
  cevap: (p) => (p.i && p.b === p.n ? "evet" : "hayır"),
  neden:
    "Nesne, onu gösteren son shared_ptr bırakınca silinir. Bir sahip bile kalsa yaşar.",
  gorev: [
    [
      "Üç ek sahip varken nesne silinsin.",
      "Herkes bırakmalı.",
      (p) => p.n === 3 && p.b === 3 && p.i === true,
    ],
    [
      "İlk sahip bıraktığı hâlde nesne yaşasın.",
      "En az bir ek sahip kalmalı.",
      (p) => p.i === true && S(p, "b") < S(p, "n"),
    ],
  ],
  kod: (p) =>
    baslik(
      ["iostream", "memory", "vector"],
      'struct Oda { ~Oda() { std::cout << "silindi "; } };',
      "",
      ...ana(
        "auto ilk = std::make_shared<Oda>();",
        `std::vector<std::shared_ptr<Oda>> ek(${p.n}, ilk);`,
        "std::cout << ilk.use_count() << ' ';",
        `for (int i = 0; i < ${p.b}; i++) ek.pop_back();`,
        p.i ? "ilk.reset();" : "// ilk sahip bırakmıyor",
        'std::cout << "son ";',
      ),
    ),
  anlat(p, ek) {
    const [n, b] = [S(p, "n"), S(p, "b")];
    const g = (e: number, ilk: boolean) => [
      kutu(
        { ad: "ilk", v: ilk ? "→ Oda" : null, rol: ilk ? "kaynak" : null },
        ...Array.from({ length: n }, (_, i) => ({
          ad: `ek[${i}]`,
          v: i < e ? "→ Oda" : null,
          rol: i < e ? ("kaynak" as const) : null,
        })),
      ),
      kutu(
        { ad: "sahip sayısı", v: e + (ilk ? 1 : 0), rol: "hedef" },
        { ad: "Oda", v: e + (ilk ? 1 : 0) ? "yaşıyor" : "silindi" },
      ),
    ];
    let y = "";
    ek(
      7,
      "make_shared nesneyi oluşturur. Şimdilik **tek sahibi** var.",
      g(0, true),
    );
    y = `${n + 1} `;
    ek(
      [8, 9],
      `Kopyalar aynı nesneyi paylaşır; nesne kopyalanmaz, **sayaç ${n + 1}** olur.`,
      [...g(n, true), cikti(y)],
    );
    ek(
      10,
      b
        ? `${b} ek sahip bıraktı. Sayaç ${n + 1 - b}. Nesne hâlâ gösteriliyor.`
        : "Kimse bırakmadı.",
      [...g(n - b, true), cikti(y)],
    );
    const sil = p.i === true && n === b;
    if (sil) y += "silindi ";
    if (p.i)
      ek(
        11,
        sil
          ? "Son sahip de bıraktı: sayaç 0, nesne **o anda** silindi."
          : `İlk sahip bıraktı ama ${n - b} sahip daha var. Nesne yaşıyor.`,
        [...g(n - b, false), cikti(y)],
      );
    y += "son ";
    const ekran = y + (sil ? "" : "silindi ");
    ek(
      [12, 13],
      sil
        ? "Program sonunda silinecek bir şey kalmadı."
        : "main bitince kalan sahipler de yok olur ve nesne **o zaman** silinir. Paylaşma gerekmiyorsa daha basit olan unique_ptr’ı seç.",
      [cikti(ekran)],
    );
    return { cikti: ekran };
  },
});

const tasima = konuYap({
  ad: "Kopyala ya da taşı",
  not: NOT,
  girdiler: [
    sec(
      "y",
      "b nasıl kurulsun?",
      "kopya",
      ["kopya", "b = a (kopya)"],
      ["tasi", "b = std::move(a) (taşı)"],
    ),
    tam("n", "Eleman sayısı", 4, 1, 6),
  ],
  soru: "İşlemden sonra a’da kaç eleman var?",
  cevap: (p) => (p.y === "tasi" ? 0 : S(p, "n")),
  neden: (p) =>
    p.y === "tasi"
      ? "Vector taşıyarak kurulunca kaynak vector boş kalır; elemanların bulunduğu depo b’ye geçer."
      : "Kopyada iki ayrı depo olur; a aynen kalır.",
  gorev: [
    [
      "Altı elemanı ikinci bir depo ayırmadan b’ye ver.",
      "Taşımayı seç.",
      (p) => p.y === "tasi" && p.n === 6,
    ],
    [
      "Hem a’da hem b’de üç eleman olsun.",
      "İki ayrı depo gerekir.",
      (p) => p.y === "kopya" && p.n === 3,
    ],
  ],
  kod: (p) =>
    baslik(
      ["iostream", "utility", "vector"],
      ...ana(
        `std::vector<int> a(${p.n}, 7);`,
        `std::vector<int> b = ${p.y === "tasi" ? "std::move(a)" : "a"};`,
        "std::cout << a.size() << ' ' << b.size();",
      ),
    ),
  anlat(p, ek) {
    const n = S(p, "n");
    const t = p.y === "tasi";
    const d = (ad: string, r?: "hedef" | "kaynak") =>
      dizi(
        ad,
        Array(n).fill(7),
        r
          ? Object.fromEntries(Array.from({ length: n }, (_, i) => [i, r]))
          : {},
      );
    ek(
      5,
      `a, öbekteki bir depoda ${n} eleman tutar. a’nın kendisi yalnız deponun adresini ve boyunu bilir.`,
      [kutu({ ad: "a", v: "→ depo 1" }), d("depo 1")],
    );
    if (t) {
      ek(
        6,
        "**std::move tek başına hiçbir şey taşımaz**; “a’nın içi alınabilir” der. Taşımayı vector’ün taşıma kurucusu yapar.",
        [
          kutu({ ad: "a", v: "→ depo 1", rol: "kaynak" }, { ad: "b", v: null }),
          d("depo 1"),
        ],
      );
      ek(
        6,
        "Deponun **adresi** b’ye geçer. Elemanlar kıpırdamaz, yeni depo ayrılmaz.",
        [
          kutu({ ad: "a", v: "boş" }, { ad: "b", v: "→ depo 1", rol: "hedef" }),
          d("depo 1"),
        ],
      );
    } else {
      ek(
        6,
        `Aynı boyda **yeni bir depo** ayrılır ve ${n} eleman tek tek kopyalanır.`,
        [
          kutu(
            { ad: "a", v: "→ depo 1" },
            { ad: "b", v: "→ depo 2", rol: "hedef" },
          ),
          d("depo 1", "kaynak"),
          d("depo 2", "hedef"),
        ],
      );
      ek(
        6,
        "Artık birbirinden bağımsızlar: b[0] = 1 yazmak a’yı değiştirmez.",
        [d("depo 1"), d("depo 2")],
      );
    }
    const c = `${t ? 0 : n} ${n}`;
    ek(
      7,
      t
        ? "a hâlâ geçerli bir nesnedir; yeniden değer verip kullanabilirsin."
        : "Eleman çoksa kopya pahalıdır. a’ya artık ihtiyacın yoksa taşı.",
      [cikti(c)],
    );
    return { cikti: c };
  },
});

const BES: Record<string, [string, string, string, string]> = {
  kk: ["Izci b = a;", "KK", "kopya kurucusu", "b yeni oluşuyor ve kaynağı a"],
  tk: [
    "Izci b = std::move(a);",
    "TK",
    "taşıma kurucusu",
    "b yeni oluşuyor ve a’nın içi alınabilir",
  ],
  ka: ["Izci b; b = a;", "KA", "kopya ataması", "b zaten vardı"],
  ta: [
    "Izci b; b = std::move(a);",
    "TA",
    "taşıma ataması",
    "b zaten vardı ve a’nın içi alınabilir",
  ],
};
const besozel = konuYap({
  ad: "Hangi özel fonksiyon çalışır?",
  not: NOT,
  girdiler: [
    sec(
      "i",
      "Yazılan satır",
      "kk",
      ...Object.entries(BES).map(([k, v]) => [k, v[0]] as [string, string]),
    ),
  ],
  soru: "Hangisi çalışır? (KK, TK, KA ya da TA)",
  cevap: (p) => BES[String(p.i)]?.[1] ?? "",
  neden: (p) =>
    `${BES[String(p.i)]?.[3]}. Yeni nesnede kurucu, var olan nesnede atama çalışır.`,
  gorev: [
    [
      "Var olan b’ye, a’yı bozmadan değer ver.",
      "Atama gerekir, move gerekmez.",
      (p) => p.i === "ka",
    ],
    [
      "b’yi, a’nın içini alarak yeni oluştur.",
      "Tanım satırında move kullan.",
      (p) => p.i === "tk",
    ],
  ],
  kod: (p) =>
    baslik(
      ["iostream", "utility"],
      "struct Izci {",
      "    Izci() = default;",
      '    Izci(const Izci&) { std::cout << "KK"; }',
      '    Izci(Izci&&) noexcept { std::cout << "TK"; }',
      '    Izci& operator=(const Izci&) { std::cout << "KA"; return *this; }',
      '    Izci& operator=(Izci&&) noexcept { std::cout << "TA"; return *this; }',
      "    ~Izci() = default;",
      "};",
      "",
      ...ana("Izci a;", BES[String(p.i)]?.[0] ?? ""),
    ),
  anlat(p, ek) {
    const i = String(p.i);
    const b = BES[i] as [string, string, string, string];
    const yeni = i[1] === "k";
    const tasi = i[0] === "t";
    const l: [string, string][] = [
      ["kk", "KK kopya kurucusu"],
      ["tk", "TK taşıma kurucusu"],
      ["ka", "KA kopya ataması"],
      ["ta", "TA taşıma ataması"],
    ];
    const g = (f: (k: string) => boolean) =>
      yollar(
        "Dört özel fonksiyon (beşincisi yıkıcı)",
        l.map(([k, a]) => [a, f(k) ? "etkin" : "elendi"]),
      );
    ek(
      [5, 6, 7, 8, 9],
      "Bir sınıf kaynağı elle yönetiyorsa bu beş fonksiyonun **hepsi** birlikte düşünülür: **beş kuralı**. Hiçbirine gerek kalmaması en iyisidir: **sıfır kuralı**.",
      [g(() => true)],
    );
    ek(
      14,
      yeni
        ? "b bu satırda **ilk kez** oluşuyor. = işareti olsa da bu atama değil, **kurucu** çağrısıdır."
        : "b bu satırdan önce oluşmuştu. Bu gerçek bir **atamadır**.",
      [g((k) => (k[1] === "k") === yeni)],
    );
    ek(
      14,
      tasi
        ? "std::move(a), a’nın içinin alınabileceğini söyler: **taşıma** sürümü seçilir."
        : "a adıyla verildi ve korunmalı: **kopya** sürümü seçilir.",
      [g((k) => k === i)],
    );
    ek({ kk: 5, tk: 6, ka: 7, ta: 8 }[i] ?? 5, `Çalışan: **${b[2]}**.`, [
      cikti(b[1]),
    ]);
    return { cikti: b[1] };
  },
});

const autoref = konuYap({
  ad: "auto mu, auto& mi?",
  not: NOT,
  girdiler: [
    sec("t", "Döngü değişkeni", "auto", ["auto", "auto x"], ["ref", "auto& x"]),
    tam("k", "Çarpan", 2, -5, 9),
  ],
  soru: "Döngüden sonra v’nin ilk elemanı kaçtır? (başta 3)",
  cevap: (p) => (p.t === "ref" ? 3 * S(p, "k") : 3),
  neden: (p) =>
    p.t === "ref"
      ? "auto& x, elemanın kendisidir; x’e yazmak v’yi değiştirir."
      : "auto x, elemanın kopyasıdır; kopyayı değiştirmek v’ye dokunmaz.",
  gorev: [
    [
      "Bütün elemanlar 0 olsun.",
      "Elemanların kendisine erişmelisin.",
      (p) => p.t === "ref" && p.k === 0,
    ],
    [
      "Çarpan 5 olsun ama v değişmesin.",
      "Kopya üzerinde çalış.",
      (p) => p.t === "auto" && p.k === 5,
    ],
  ],
  kod: (p) =>
    baslik(
      ["iostream", "vector"],
      ...ana(
        "std::vector<int> v = {3, 4, 5};",
        "int toplam = 0;",
        `for (auto${p.t === "ref" ? "&" : ""} x : v) {`,
        `    x *= ${p.k};`,
        "    toplam += x;",
        "}",
        "std::cout << v[0] << ' ' << v[1] << ' ' << v[2] << ' ' << toplam;",
      ),
    ),
  anlat(p, ek) {
    const v = [3, 4, 5];
    const r = p.t === "ref";
    const k = S(p, "k");
    let t = 0;
    ek(
      [4, 5],
      "auto, türü başlangıç değerinden çıkarır; burada **int**. Ama & işaretini kendiliğinden **eklemez**.",
      [dizi("v", v)],
    );
    for (let i = 0; i < 3; i++) {
      const once = v[i] ?? 0;
      const y = once * k;
      if (r) v[i] = y;
      t += y;
      ek(
        [6, 7, 8],
        r
          ? `x, **v[${i}]’nin öbür adı**. ${once} × ${k} = ${y} doğrudan v’ye yazıldı.`
          : `x, v[${i}]’nin **kopyası**. Kopya ${y} oldu; v[${i}] hâlâ ${once}.`,
        [
          dizi("v", v, { [i]: r ? "hedef" : "kaynak" }),
          kutu(
            {
              ad: "x",
              v: y,
              alt: r ? `= v[${i}]` : "kopya",
              rol: r ? null : "hedef",
            },
            { ad: "toplam", v: t },
          ),
        ],
      );
    }
    const c = `${v.join(" ")} ${t}`;
    ek(
      10,
      r
        ? "v değişti."
        : "toplam iki durumda da aynı çıkar; bu yüzden hata kolayca gözden kaçar. Yalnız okuyacaksan **const auto&** kullan.",
      [dizi("v", v), cikti(c)],
    );
    return { cikti: c };
  },
});

const yapisal = konuYap({
  ad: "İki sonucu iki ada ayır",
  not: NOT,
  girdiler: [
    tam("d", "Dakika", 135, 0, 999),
    tam("b", "Bir gruptaki dakika", 60, 1, 99),
  ],
  soru: "Ekrana ne yazılır? (bölüm ve kalan, arada boşluk)",
  cevap: (p) => `${Math.floor(S(p, "d") / S(p, "b"))} ${S(p, "d") % S(p, "b")}`,
  neden:
    "Köşeli ayraçtaki adlar, yapının üyelerine yazıldıkları sırayla bağlanır.",
  gorev: [
    [
      "Kalan 0, bölüm 3 olsun.",
      "Dakika, grubun tam 3 katı olmalı.",
      (p) => S(p, "d") === 3 * S(p, "b"),
    ],
    [
      "Bölüm 0 olsun, kalan 0 olmasın.",
      "Dakika gruptan küçük olmalı.",
      (p) => S(p, "d") > 0 && S(p, "d") < S(p, "b"),
    ],
  ],
  kod: (p) =>
    iostream(
      "struct Sonuc { int bolum; int kalan; };",
      "",
      "Sonuc ayir(int n, int b) { return {n / b, n % b}; }",
      "",
      ...ana(
        `auto [saat, dakika] = ayir(${p.d}, ${p.b});`,
        "std::cout << saat << ' ' << dakika;",
      ),
    ),
  anlat(p, ek) {
    const [q, r] = [Math.floor(S(p, "d") / S(p, "b")), S(p, "d") % S(p, "b")];
    ek(
      [2, 4],
      `Fonksiyon tek değer döndürür, ama o değer **iki üyeli** bir yapıdır: ${p.d} / ${p.b} = ${q}, kalan ${r}.`,
      [
        kutu(
          { ad: ".bolum", v: q, rol: "hedef" },
          { ad: ".kalan", v: r, rol: "hedef" },
        ),
      ],
    );
    ek(
      7,
      "**auto [saat, dakika]** yapıyı parçalar. İlk ad ilk üyeye, ikinci ad ikinci üyeye bağlanır. Eşleşme **ada göre değil sıraya göredir**.",
      [
        kutu(
          { ad: "saat ← .bolum", v: q, rol: "kaynak" },
          { ad: "dakika ← .kalan", v: r, rol: "kaynak" },
        ),
      ],
    );
    ek(
      8,
      "s.bolum yerine, bu işe uygun adları kullandık. Adların yerini değiştirirsen program derlenir ama **yanlış** sonucu yazar.",
      [cikti(`${q} ${r}`)],
    );
    return { cikti: `${q} ${r}` };
  },
});

const derlemesabiti = konuYap({
  ad: "Hesap ne zaman yapılır?",
  not: NOT,
  girdiler: [
    tam("n", "n", 3, 1, 5),
    sec(
      "z",
      "Sonucun kullanımı",
      "boyut",
      ["boyut", "Dizi boyutu (constexpr)"],
      ["calisma", "Klavyeden gelen sayı"],
    ),
  ],
  klavye: (p) => `${p.n}\n`,
  soru: "kare(n) derlenirken mi, çalışırken mi hesaplanır? (derlenirken/çalışırken)",
  cevap: (p) => (p.z === "boyut" ? "derlenirken" : "çalışırken"),
  neden: (p) =>
    p.z === "boyut"
      ? "Dizi boyutu derleme sırasında bilinmek zorundadır."
      : "n’nin değeri program çalışana kadar belli değildir.",
  gorev: [
    [
      "25 elemanlı bir dizi derlenirken kurulsun.",
      "5 × 5.",
      (p) => p.z === "boyut" && p.n === 5,
    ],
    [
      "Aynı fonksiyonu çalışma anında kullan.",
      "Değer klavyeden gelsin.",
      (p) => p.z === "calisma",
    ],
  ],
  kod: (p) =>
    baslik(
      ["array", "iostream"],
      "constexpr int kare(int x) { return x * x; }",
      "",
      ...ana(
        ...(p.z === "boyut"
          ? [`std::array<int, kare(${p.n})> d{};`, "std::cout << d.size();"]
          : ["int n = 0;", "std::cin >> n;", "std::cout << kare(n);"]),
      ),
    ),
  anlat(p, ek) {
    const n = S(p, "n");
    const b = p.z === "boyut";
    const g = (i: number) =>
      yollar("Zaman çizgisi", [
        [
          "derleme",
          i === 0 ? "etkin" : "gecti",
          b ? `kare(${n}) = ${n * n}` : "n bilinmiyor",
        ],
        [
          "çalışma",
          i === 1 ? "etkin" : null,
          i === 1 ? (b ? "sonuç hazır" : `kare(${n}) = ${n * n}`) : undefined,
        ],
      ]);
    ek(
      3,
      "**constexpr** fonksiyon, derleme sırasında **da** çalışabilir. Her zaman öyle olacağını söylemez.",
      [yollar("Zaman çizgisi", [["derleme"], ["çalışma"]])],
    );
    ek(
      b ? 6 : [6, 7],
      b
        ? `Dizi boyutu derlenirken bilinmeli. Derleyici kare(${n}) sonucunu **kendisi** hesaplar: ${n * n}.`
        : `Derleyici n’yi bilemez; sayı **klavyeden** gelecek. Hesap programa bırakılır.`,
      [g(0)],
    );
    ek(
      b ? 7 : 8,
      b
        ? "Program başladığında boyut hazırdır, çarpma yapılmaz."
        : "Aynı fonksiyon şimdi sıradan bir fonksiyon gibi çalışır. **consteval** yazsaydık bu satır derlenmezdi.",
      [
        g(1),
        ...(b ? [dizi("d", Array(n * n).fill(0))] : [kutu({ ad: "n", v: n })]),
        cikti(String(n * n)),
      ],
    );
    return { cikti: String(n * n) };
  },
});

const pencere = konuYap({
  ad: "string_view: kopyasız pencere",
  not: NOT,
  girdiler: [
    metinG(
      "s",
      "Metin",
      "kitaplik",
      10,
      "[a-z]{3,10}",
      "3-10 küçük harf (Türkçe karaktersiz) yaz.",
    ),
    tam("b", "Başlangıç", 2, 0, 9),
    tam("n", "Uzunluk", 3, 1, 9),
  ],
  denetle: (p) =>
    S(p, "b") > String(p.s).length
      ? "Başlangıç metnin dışında; substr burada istisna oluştururdu."
      : null,
  soru: "Pencerede kaç karakter görünür?",
  cevap: (p) => String(p.s).slice(S(p, "b"), S(p, "b") + S(p, "n")).length,
  neden:
    "substr(b, n) en çok n karakter gösterir. Metin daha önce biterse pencere orada kesilir.",
  gorev: [
    [
      "Pencere bütün metni göstersin.",
      "Baştan başla, uzunluk metin kadar ya da daha büyük olsun.",
      (p) => p.b === 0 && S(p, "n") >= String(p.s).length,
    ],
    [
      "İstenen uzunluktan daha az karakter görünsün.",
      "Metnin sonuna yakın başla.",
      (p) => S(p, "b") + S(p, "n") > String(p.s).length,
    ],
  ],
  kod: (p) =>
    baslik(
      ["iostream", "string", "string_view"],
      ...ana(
        `std::string s = "${p.s}";`,
        "std::string_view g = s;",
        `g = g.substr(${p.b}, ${p.n});`,
        "std::cout << g << ' ' << g.size();",
      ),
    ),
  anlat(p, ek) {
    const s = String(p.s);
    const [b, n] = [S(p, "b"), S(p, "n")];
    const y = s.slice(b, b + n);
    const g = (a: number, z: number) =>
      dizi(
        "s’nin karakterleri",
        [...s],
        Object.fromEntries(
          [...s].map((_, i) => [i, i >= a && i < z ? "kaynak" : undefined]),
        ),
        {},
        (i) => i < a || i >= z,
      );
    ek(5, "Karakterlerin **sahibi** s’dir.", [g(0, s.length)]);
    ek(
      6,
      "g karakterleri kopyalamaz. Yalnız **nereden başladığını ve kaç karakter** olduğunu bilir.",
      [
        g(0, s.length),
        kutu({ ad: "g başlangıç", v: 0 }, { ad: "g uzunluk", v: s.length }),
      ],
    );
    ek(
      7,
      `Pencere kaydırıldı: ${b}. sıradan ${y.length} karakter.${y.length < n ? ` ${n} istendi ama metin bitti.` : ""} Yine **kopya yok**.`,
      [
        g(b, b + n),
        kutu(
          { ad: "g başlangıç", v: b, rol: "hedef" },
          { ad: "g uzunluk", v: y.length, rol: "hedef" },
        ),
      ],
    );
    ek(
      8,
      "s silinirse ya da yeniden yer ayırırsa g **geçersiz** kalır. Pencere, sahibinden uzun yaşamamalıdır. std::span da diziler için aynı işi yapar.",
      [cikti(`${y} ${y.length}`)],
    );
    return { cikti: `${y} ${y.length}` };
  },
});

const AGAC = [50, 30, 70, 20, 40, 60, 80];
const agacYol = (x: number) => {
  const l: number[] = [];
  let i = 0;
  while (AGAC[i] !== undefined) {
    const v = AGAC[i] as number;
    l.push(v);
    if (v === x) break;
    i = i * 2 + (x < v ? 1 : 2);
  }
  return l;
};
const agac = konuYap({
  ad: "İkili arama ağacında arama",
  not: NOT,
  girdiler: [tam("x", "Aranan", 60, 0, 99)],
  soru: "Kaç düğüme bakılır?",
  cevap: (p) => agacYol(S(p, "x")).length,
  neden:
    "Her düğümde küçükse sola, büyükse sağa gidilir. Diğer yarıya hiç bakılmaz.",
  gorev: [
    ["Tek bakışta bul.", "Kökteki değeri ara.", (p) => p.x === 50],
    [
      "Ağaçta olmayan bir değeri 80’in altında ara.",
      "80’e ulaşıp onu bulamayan bir sayı seç.",
      (p) => S(p, "x") > 70 && p.x !== 80,
    ],
  ],
  kod: (p) =>
    iostream(
      "struct Dugum { int v; Dugum* sol; Dugum* sag; };",
      "",
      ...ana(
        "Dugum a{20, nullptr, nullptr}, b{40, nullptr, nullptr};",
        "Dugum c{60, nullptr, nullptr}, d{80, nullptr, nullptr};",
        "Dugum e{30, &a, &b}, f{70, &c, &d}, kok{50, &e, &f};",
        "int bakilan = 0;",
        "const Dugum* p = &kok;",
        "while (p) {",
        "    bakilan++;",
        `    if (p->v == ${p.x}) break;`,
        `    p = ${p.x} < p->v ? p->sol : p->sag;`,
        "}",
        'std::cout << bakilan << (p ? " var" : " yok");',
      ),
    ),
  anlat(p, ek) {
    const x = S(p, "x");
    const l = agacYol(x);
    const var_ = l.at(-1) === x;
    // Seviye sırasıyla dizili tam ağaç: i. düğümün üstü (i - 1) / 2'dir.
    const cizim = (n: number): Parca => ({
      t: "agac",
      ad: "Ağaç: solda küçükler, sağda büyükler",
      o: AGAC.map((v, i) => ({
        v: String(v),
        x: [50, 27, 73, 14, 40, 60, 86][i] ?? 0,
        y: i === 0 ? 0 : i < 3 ? 1 : 2,
        ust: i ? (i - 1) >> 1 : undefined,
        d: l[n] === v ? "etkin" : l.slice(0, n).includes(v) ? "gecti" : null,
      })),
    });
    ek(
      [5, 6, 8],
      "**Kural:** her düğümün solundakiler ondan küçük, sağındakiler büyüktür. Aramaya kökten başlanır.",
      [cizim(-1)],
    );
    l.forEach((v, i) => {
      ek(
        v === x ? [10, 11] : [10, 11, 12],
        v === x
          ? `${v} = ${x}. **Bulundu.**`
          : `${x} ${x < v ? "<" : ">"} ${v}: **${x < v ? "sola" : "sağa"}** git. Öbür taraftaki düğümlerin hiçbirine bakmak gerekmez.`,
        [cizim(i), kutu({ ad: "bakilan", v: i + 1, rol: "hedef" })],
      );
    });
    const c = `${l.length} ${var_ ? "var" : "yok"}`;
    ek(
      14,
      var_
        ? "Yedi değerden en çok üçüne bakıldı."
        : "Gidilecek düğüm kalmadı (nullptr): değer ağaçta **yok**. Ağaç tek yana uzarsa bu kazanç kaybolur.",
      [cizim(-1), cikti(c)],
    );
    return { cikti: c };
  },
});

const KK = ["k0", "k1", "k2", "k3"];
const anahtarlar = (p: Degerler) => KK.map((k) => S(p, k));
const karma = konuYap({
  ad: "Karma tabloda kova ve çakışma",
  not: `${NOT} std::unordered_map’in gerçek karma fonksiyonu farklıdır; burada kalan (% 5) kullanılır.`,
  girdiler: KK.map((k, i) =>
    tam(k, `${i + 1}. ürün kodu`, [12, 7, 33, 20][i] ?? 0, 0, 99),
  ),
  soru: "En kalabalık kovada kaç kod var?",
  cevap: (p) =>
    Math.max(
      ...[0, 1, 2, 3, 4].map(
        (b) => anahtarlar(p).filter((x) => x % 5 === b).length,
      ),
    ),
  neden:
    "Kova, kodun 5’e bölümünden kalandır. Kalanı aynı olan kodlar aynı kovaya düşer.",
  gorev: [
    [
      "Hiç çakışma olmasın.",
      "Dört kodun kalanı da farklı olmalı.",
      (p) => new Set(anahtarlar(p).map((x) => x % 5)).size === 4,
    ],
    [
      "Bütün kodlar 0. kovaya düşsün.",
      "5’in katlarını yaz.",
      (p) => anahtarlar(p).every((x) => x % 5 === 0),
    ],
  ],
  kod: (p) =>
    baslik(
      ["algorithm", "array", "iostream", "vector"],
      ...ana(
        "std::array<std::vector<int>, 5> kova;",
        `for (int kod : {${anahtarlar(p).join(", ")}})`,
        "    kova[static_cast<std::size_t>(kod % 5)].push_back(kod);",
        "std::size_t enb = 0;",
        "for (const auto& k : kova) enb = std::max(enb, k.size());",
        "std::cout << enb;",
      ),
    ),
  anlat(p, ek) {
    const l = anahtarlar(p);
    const kv: number[][] = [[], [], [], [], []];
    const g = (i = -1) =>
      yollar(
        "Kovalar",
        kv.map((k, b) => [
          `${b}: ${k.join(" → ") || "boş"}`,
          b === i ? "etkin" : null,
          k.length > 1 ? "çakışma" : undefined,
        ]),
      );
    ek(
      6,
      "Beş kova var. Kodun hangi kovaya gideceğini **aramadan, hesapla** bulacağız.",
      [g()],
    );
    for (const x of l) {
      const b = x % 5;
      kv[b]?.push(x);
      ek(
        [7, 8],
        `${x} % 5 = **${b}**. Doğrudan ${b}. kovaya git.${(kv[b]?.length ?? 0) > 1 ? " Kova dolu: **çakışma**. Kod, kovadakilerin ardına eklenir." : ""}`,
        [g(b)],
      );
    }
    const c = String(Math.max(...kv.map((k) => k.length)));
    ek(
      [9, 10, 11],
      `Ararken de yalnız bir kovaya bakılır. En kötü durumda orada **${c}** karşılaştırma yapılır. Kodlar iyi dağılırsa bu sayı küçük kalır.`,
      [g(), cikti(c)],
    );
    return { cikti: c };
  },
});

const isSay = (t: string, n: number) =>
  t === "tek" ? n : t === "cift" ? n * n : Math.floor(Math.log2(n)) + 1;
const karmasiklik = konuYap({
  ad: "Veri iki katına çıkınca iş ne olur?",
  not: NOT,
  girdiler: [
    sec(
      "t",
      "Kod kalıbı",
      "cift",
      ["tek", "Tek döngü"],
      ["cift", "İç içe iki döngü"],
      ["yari", "Her adımda yarıya bölme"],
    ),
    sec(
      "n",
      "Veri sayısı (n)",
      "4",
      ["2", "2"],
      ["4", "4"],
      ["8", "8"],
      ["16", "16"],
    ),
  ],
  soru: "Sayaç kaç olur?",
  cevap: (p) => isSay(String(p.t), S(p, "n")),
  neden: (p) =>
    p.t === "tek"
      ? "Her veri için bir iş: n."
      : p.t === "cift"
        ? "Her veri için n iş daha: n × n."
        : "n her turda yarıya iner; 1’e kadar inmek az sayıda tur sürer.",
  gorev: [
    [
      "Yarıya bölme kalıbında sayaç 5 olsun.",
      "16 → 8 → 4 → 2 → 1.",
      (p) => p.t === "yari" && p.n === "16",
    ],
    [
      "İç içe döngüde sayaç 64 olsun.",
      "Karesi 64 olan sayı.",
      (p) => p.t === "cift" && p.n === "8",
    ],
  ],
  kod(p) {
    const g: Record<string, string[]> = {
      tek: ["for (int i = 0; i < n; i++)", "    sayac++;"],
      cift: [
        "for (int i = 0; i < n; i++)",
        "    for (int j = 0; j < n; j++) sayac++;",
      ],
      yari: ["for (int k = n; k > 0; k /= 2)", "    sayac++;"],
    };
    return iostream(
      ...ana(
        `int n = ${p.n};`,
        "int sayac = 0;",
        ...(g[String(p.t)] ?? []),
        "std::cout << sayac;",
      ),
    );
  },
  anlat(p, ek) {
    const t = String(p.t);
    const n = S(p, "n");
    const s = isSay(t, n);
    const o: Record<string, string> = {
      tek: "O(n)",
      cift: "O(n²)",
      yari: "O(log n)",
    };
    ek(
      [5, 6],
      t === "tek"
        ? `Döngü ${n} kez döner, her turda bir iş yapar.`
        : t === "cift"
          ? `Dıştaki her tur için içteki döngü **baştan** ${n} kez döner.`
          : `k her turda yarıya iner: ${Array.from({ length: s }, (_, i) => n >> i).join(" → ")}.`,
      [
        t === "cift"
          ? {
              t: "izgara",
              ad: "Her hücre bir iş",
              r: Array.from({ length: Math.min(n, 8) }, () =>
                Array(Math.min(n, 8)).fill("•"),
              ),
            }
          : dizi(
              "Yapılan işler",
              t === "tek"
                ? Array(n).fill("•")
                : Array.from({ length: s }, (_, i) => n >> i),
            ),
        ...(t === "cift" && n > 8
          ? [
              not(
                "Yer kalmadığı için 16 × 16’nın yalnız 8 × 8’lik köşesi çizildi.",
              ),
            ]
          : []),
      ],
    );
    ek(7, `Toplam iş: **${s}**.`, [
      kutu({ ad: "n", v: n }, { ad: "sayac", v: s, rol: "hedef" }),
      cikti(String(s)),
    ]);
    const N = [2, 4, 8, 16, 32];
    ek(
      [5, 6],
      `n iki katına çıkınca iş ${t === "tek" ? "**iki katına**" : t === "cift" ? "**dört katına**" : "yalnız **bir artar**"}. Buna **${o[t]}** denir. Süreyi değil, büyüme biçimini anlatır.`,
      [
        {
          t: "cubuk",
          ad: "n büyüdükçe yapılan iş",
          o: N.map((x) => ({ ad: `n = ${x}`, v: isSay(t, x), e: x === n })),
        },
      ],
    );
    return { cikti: String(s) };
  },
});

const guvenli = konuYap({
  ad: "Dizi sınırını kim denetler?",
  not: `${NOT} v[i] ile sınır dışına çıkmak tanımsız davranıştır; bu yüzden çalıştırılmaz.`,
  girdiler: [
    tam("i", "İstenen sıra", 5, 0, 9),
    sec("y", "Erişim", "at", ["at", "v.at(i)"], ["if", "if ile denetle"]),
  ],
  soru: "Ekrana ne yazılır? (değer ya da: yok)",
  cevap: (p) => [10, 20, 30][S(p, "i")] ?? "yok",
  neden:
    "Üç elemanda geçerli sıralar 0, 1 ve 2’dir. Dışına çıkan istek denetimde yakalanır.",
  gorev: [
    [
      "Geçerli en büyük sırayı oku.",
      "Üç elemanlı dizide son sıra 3 değildir.",
      (p) => p.i === 2,
    ],
    [
      "Sınır hatasını istisnayla değil koşulla yakala.",
      "if seçeneği ve geçersiz bir sıra.",
      (p) => p.y === "if" && S(p, "i") > 2,
    ],
  ],
  kod: (p) =>
    baslik(
      ["iostream", "stdexcept", "vector"],
      ...ana(
        "std::vector<int> v = {10, 20, 30};",
        `std::size_t i = ${p.i};`,
        ...(p.y === "at"
          ? [
              "try {",
              "    std::cout << v.at(i);",
              "} catch (const std::out_of_range&) {",
              '    std::cout << "yok";',
              "}",
            ]
          : [
              "if (i < v.size()) {",
              "    std::cout << v[i];",
              "} else {",
              '    std::cout << "yok";',
              "}",
            ]),
      ),
    ),
  anlat(p, ek) {
    const i = S(p, "i");
    const v = [10, 20, 30];
    const ok = i < 3;
    const g = dizi(
      "v ve dışındaki bellek",
      [...v, "?", "?"],
      ok ? { [i]: "kaynak" } : { [Math.min(i, 4)]: "hedef" },
      { 3: "v’ye ait değil", 4: "v’ye ait değil" },
      (k) => k > 2,
    );
    ek(
      [5, 6],
      `İstenen sıra **${i}**. ${ok ? "Dizinin içinde." : "Dizinin **dışında**."}`,
      [g],
    );
    ek(
      p.y === "at" ? 8 : 7,
      p.y === "at"
        ? `**at()** önce sırayı denetler. ${ok ? "Geçerli, değeri verir." : "Geçersiz: out_of_range istisnası oluşur, bellek okunmaz."}`
        : `Önce **biz** sorarız: ${i} < 3 ${ok ? "doğru" : "yanlış"}.`,
      [g, yollar("Denetim", [[`${i} < 3`, ok ? "gecti" : "elendi"]])],
    );
    const c = ok ? String(v[i]) : "yok";
    ek(
      ok ? 8 : 10,
      ok
        ? "Güvenle okundu."
        : "Denetimsiz v[i] yazsaydık program çökebilir, rastgele değer verebilir ya da **doğruymuş gibi** görünebilirdi. Bir kez çalışması doğru olduğunu göstermez.",
      [cikti(c)],
    );
    return { cikti: c };
  },
});

export const ASAMA: Record<
  string,
  { kod: string[]; asama: number; metin: string }
> = {
  yok: {
    asama: 4,
    metin: "Dört aşama da geçti ve sonuç doğru.",
    kod: ["int kare(int x) { return x * x; }"],
  },
  include: {
    asama: 0,
    metin: "Ön işlemci yok.h dosyasını bulamadı ve durdu.",
    kod: ['#include "yok.h"', "int kare(int x) { return x * x; }"],
  },
  yazim: {
    asama: 1,
    metin: "Derleyici sözdizimi hatası buldu: noktalı virgül eksik.",
    kod: ["int kare(int x) { return x * x }"],
  },
  bag: {
    asama: 2,
    metin:
      "Derleyici bildirime güvendi; bağlayıcı kare’nin gövdesini hiçbir yerde bulamadı.",
    kod: ["int kare(int x);"],
  },
  mantik: {
    asama: 3,
    metin:
      "Program derlendi, bağlandı, çalıştı; ama 9 yerine 6 yazdı. Bunu hiçbir araç senin yerine fark etmez.",
    kod: ["int kare(int x) { return x + x; }"],
  },
};
const ASAMA_AD = ["ön işleme", "derleme", "bağlama", "çalışma"];
const derlemeasama = konuYap({
  ad: "Hata hangi aşamada çıkar?",
  not: "Hazır anlatım: her seçenek gerçek derleyiciyle denendi.",
  girdiler: [
    sec(
      "h",
      "Koddaki hata",
      "yazim",
      ["yok", "Hata yok"],
      ["include", "Olmayan başlık dosyası"],
      ["yazim", "Eksik noktalı virgül"],
      ["bag", "Gövdesi yazılmamış fonksiyon"],
      ["mantik", "Yanlış işlem (x + x)"],
    ),
  ],
  soru: "Hangi aşamada sorun görülür? (on isleme, derleme, baglama, calisma ya da yok)",
  cevap: (p) =>
    ["on isleme", "derleme", "baglama", "calisma", "yok"][
      ASAMA[String(p.h)]?.asama ?? 4
    ] ?? "",
  neden: (p) => ASAMA[String(p.h)]?.metin ?? "",
  gorev: [
    [
      "Derleyicinin fark etmediği, bağlayıcının yakaladığı hatayı bul.",
      "Bildirim var, gövde yok.",
      (p) => p.h === "bag",
    ],
    [
      "Hiçbir aracın hata vermediği yanlış programı bul.",
      "Yalnız sonucu denetleyen biri fark eder.",
      (p) => p.h === "mantik",
    ],
  ],
  denetle: () => null,
  kod: (p) => [
    "#include <iostream>",
    "",
    ...(ASAMA[String(p.h)]?.kod ?? []),
    "",
    ...ana("std::cout << kare(3);"),
  ],
  anlat(p, ek, kod) {
    const a = ASAMA[String(p.h)] as (typeof ASAMA)[string];
    const g = (n: number) =>
      yollar(
        "Kaynaktan programa",
        ASAMA_AD.map((x, i) => [
          x,
          i < n
            ? "gecti"
            : i === n
              ? i === a.asama
                ? "elendi"
                : "etkin"
              : null,
          i === n && i === a.asama
            ? i === 3
              ? "sonuç yanlış"
              : "durdu"
            : i < n
              ? "tamam"
              : undefined,
        ]),
      );
    const NE = [
      "**Ön işlemci** #include satırlarının yerine dosyaların içeriğini koyar.",
      "**Derleyici** kodu denetler ve makine koduna çevirir. Çıktısı nesne dosyasıdır.",
      "**Bağlayıcı** nesne dosyalarını birleştirir ve her çağrının gövdesini bulur.",
      "Program **çalışır**. Artık yalnız davranışa bakabiliriz.",
    ];
    const satir = [
      p.h === "include" ? [0, 2] : [0],
      [2],
      [bul(kod, "kare(3)")],
      [bul(kod, "kare(3)")],
    ];
    for (let i = 0; i <= Math.min(a.asama, 3); i++)
      ek(satir[i] ?? [0], `${NE[i]}${i === a.asama ? ` ${a.metin}` : ""}`, [
        g(i),
      ]);
    if (a.asama < 3)
      ek(
        satir[a.asama] ?? [0],
        "Sonraki aşamalara **geçilemez**; çalışacak program oluşmadı.",
        [g(a.asama)],
      );
    if (a.asama < 2)
      ek([bul(kod, "kare(3)")], "Hatayı düzeltince süreç baştan başlar.", [
        g(a.asama),
      ]);
    if (a.asama === 4)
      ek(bul(kod, "kare(3)"), "Sonuç 9. Doğru olduğunu **biz** denetledik.", [
        g(4),
        cikti("9"),
      ]);
    if (a.asama === 3)
      ek(2, "Beklenen 9, gözlenen 6. Bu bir **mantık hatasıdır**.", [
        g(3),
        cikti("6"),
      ]);
    return {};
  },
});

export const DOSYALAR = {
  baslik: ["#pragma once", "int topla(int a, int b);"],
  topla: ['#include "topla.h"', "int topla(int a, int b) { return a + b; }"],
};
const cokluMain = (p: Degerler) => [
  "#include <iostream>",
  ...(p.b ? ['#include "topla.h"'] : ["// topla.h eklenmedi"]),
  "int main() { std::cout << topla(2, 3); }",
];
const cokludosya = konuYap({
  ad: "Üç dosyadan tek program",
  not: "Hazır anlatım: dört durum da gerçek derleyiciyle denendi.",
  girdiler: [
    onay("b", "main.cpp, topla.h dosyasını eklesin", true),
    onay("l", "topla.cpp de derlenip bağlansın", false),
  ],
  soru: "Sonuç ne olur? (5, derlenmez ya da baglanmaz)",
  cevap: (p) => (!p.b ? "derlenmez" : p.l ? "5" : "baglanmaz"),
  neden:
    "Derleyici her .cpp dosyasına ayrı bakar ve bildirime ihtiyaç duyar. Gövdeyi bulmak bağlayıcının işidir.",
  gorev: [
    [
      "Program çalışıp 5 yazsın.",
      "Hem bildirim hem gövde gerekli.",
      (p) => p.b === true && p.l === true,
    ],
    ["main.cpp derlenemesin.", "topla adını tanımamalı.", (p) => p.b === false],
  ],
  kod: (p) => [
    "// topla.h",
    ...DOSYALAR.baslik,
    "",
    "// topla.cpp",
    ...DOSYALAR.topla,
    "",
    "// main.cpp",
    ...cokluMain(p),
  ],
  anlat(p, ek) {
    const g = (n: number) =>
      yollar("Dosyaların yolu", [
        [
          "main.cpp → main.o",
          n < 1 ? null : p.b ? "gecti" : "elendi",
          n < 1 ? undefined : p.b ? "bildirim var" : "topla tanınmıyor",
        ],
        [
          "topla.cpp → topla.o",
          n < 2 ? null : p.l ? "gecti" : "elendi",
          n < 2 ? undefined : p.l ? "gövde burada" : "derlenmedi",
        ],
        ["bağlama → program", n < 3 ? null : p.b && p.l ? "gecti" : "elendi"],
      ]);
    ek(
      [1, 2],
      "Başlık dosyası yalnız **bildirimi** taşır: adı, parametreleri ve dönüş türü. **#pragma once**, aynı başlığın bir dosyaya iki kez girmesini önler.",
      [g(0)],
    );
    ek(
      [10, 11],
      p.b
        ? "main.cpp tek başına derlenir. Derleyici topla’nın nasıl çağrılacağını başlıktan öğrenir; gövdesini görmez."
        : "Başlık eklenmedi. Derleyici topla adını tanımaz: **derleme hatası**.",
      [g(1)],
    );
    ek(
      6,
      p.l
        ? "topla.cpp ayrı derlenir. Gövde onun nesne dosyasındadır."
        : "topla.cpp derlemeye katılmadı; gövde **hiçbir nesne dosyasında yok**.",
      [g(2)],
    );
    const c = !p.b ? "derlenmez" : p.l ? "5" : "baglanmaz";
    ek(
      11,
      c === "5"
        ? "Bağlayıcı çağrıyı gövdeyle eşleştirdi. Yalnız topla.cpp değişirse main.cpp’yi **yeniden derlemek gerekmez**."
        : c === "baglanmaz"
          ? "Bağlayıcı topla’yı arar, bulamaz: **undefined symbol**. Kod yazımın doğru; eksik olan dosya."
          : "main.o oluşmadığı için bağlamaya geçilemez.",
      [g(3), ...(c === "5" ? [cikti("5")] : [])],
    );
    return {};
  },
});

export { cokluMain };

const kuraladi = konuYap({
  ad: "Aynı iş, iki yazım",
  not: `${NOT} Eşik değeri bu örnek için seçildi.`,
  girdiler: [
    onay("a", "Kuralı adlı fonksiyona taşı", false),
    tam("t", "Sepet tutarı", 480, 0, 999),
    onay("u", "Kişi üye", true),
  ],
  soru: "Ekrana ne yazılır? (evet ya da hayir)",
  cevap: (p) => (S(p, "t") >= (p.u ? 300 : 500) ? "evet" : "hayir"),
  neden:
    "Kural: 500 ve üstü herkese, 300 ve üstü üyelere ücretsiz. Yazım biçimi sonucu değiştirmez.",
  gorev: [
    [
      "Üye olmayan biri için sınırdaki tutarı bul: ücretsiz olan en küçük sepet.",
      ">= sınırı da kapsar.",
      (p) => p.u === false && p.t === 500,
    ],
    [
      "Kuralı tek ve adlı bir yerde topla.",
      "Fonksiyon seçeneğini aç.",
      (p) => p.a === true,
    ],
  ],
  kod: (p) =>
    p.a
      ? iostream(
          "constexpr int kGenelEsik = 500;",
          "constexpr int kUyeEsik = 300;",
          "",
          "bool kargoUcretsiz(int tutar, bool uye) {",
          "    return tutar >= (uye ? kUyeEsik : kGenelEsik);",
          "}",
          "",
          ...ana(
            `std::cout << (kargoUcretsiz(${p.t}, ${p.u}) ? "evet" : "hayir");`,
          ),
        )
      : iostream(
          ...ana(
            `int t = ${p.t};`,
            `bool f = ${p.u};`,
            'if (t >= 500 || (f && t >= 300)) std::cout << "evet";',
            'else std::cout << "hayir";',
          ),
        ),
  anlat(p, ek, kod) {
    const t = S(p, "t");
    const e = p.u ? 300 : 500;
    const c = t >= e ? "evet" : "hayir";
    if (p.a) {
      ek(
        [2, 3],
        "Sayıların **adı var**. Okuyan, 300’ün ne olduğunu tahmin etmez.",
        [kutu({ ad: "kGenelEsik", v: 500 }, { ad: "kUyeEsik", v: 300 })],
      );
      ek(
        [5, 6],
        `Kural tek yerde. ${p.u ? "Üye" : "Üye değil"}: eşik **${e}**. ${t} >= ${e} ${t >= e ? "doğru" : "yanlış"}.`,
        [kutu({ ad: "tutar", v: t }, { ad: "eşik", v: e, rol: "kaynak" })],
      );
    } else {
      ek(
        [3, 4],
        "t ve f neyi anlatıyor? 500 ve 300 nereden geldi? Kod çalışır ama okuyan **çözmek** zorunda kalır.",
        [kutu({ ad: "t", v: t }, { ad: "f", v: String(p.u) })],
      );
      ek(
        5,
        `Koşul: ${t} >= 500 ${t >= 500 ? "doğru" : "yanlış"}; f && ${t} >= 300 ${p.u && t >= 300 ? "doğru" : "yanlış"}. Kural başka bir ekranda da gerekirse **kopyalanır** ve zamanla farklılaşır.`,
        [
          yollar("VEYA’nın iki yanı", [
            ["t >= 500", t >= 500 ? "gecti" : "elendi"],
            ["f && t >= 300", p.u && t >= 300 ? "gecti" : "elendi"],
          ]),
        ],
      );
    }
    ek(
      p.a ? bul(kod, "std::cout") : c === "evet" ? 5 : 6,
      "Derleyici için iki yazım aynı işi yapar. Fark, bir sonraki **okuyan insan** içindir. Core Guidelines da anlamı kodda açıkça göstermeyi önerir.",
      [cikti(c)],
    );
    return { cikti: c };
  },
});

/** C++23: std::expected. Bölme başarısızsa neden metni taşınır. */
const bolum = (p: Degerler) =>
  p.b === 0 ? null : Math.trunc(S(p, "a") / S(p, "b"));
const beklenen = konuYap({
  ad: "Sonuç ya da neden: std::expected (C++23)",
  not: NOT,
  girdiler: [
    tam("a", "Toplam", 20, 0, 99),
    tam("b", "Kişi", 4, 0, 9),
    onay("d", "Sonucu iki katına çıkar (transform)", false),
  ],
  soru: "Ekrana ne yazılır?",
  cevap: (p) => {
    const x = bolum(p);
    return x === null ? "kişi yok" : x * (p.d ? 2 : 1);
  },
  neden:
    "expected ya sonucu ya da hata nedenini taşır. transform yalnız sonuç varsa çalışır; neden olduğu gibi kalır.",
  gorev: [
    [
      "Sonuç yerine hata nedeni yazılsın.",
      "Kaç kişiye bölünemez?",
      (p) => p.b === 0,
    ],
    [
      "transform kullan ve ekrana 10 yazdır.",
      "Bölümün 5 olmalı.",
      (p) => p.d === true && bolum(p) === 5,
    ],
  ],
  kod: (p) => [
    "#include <expected>",
    "#include <iostream>",
    "#include <string>",
    "",
    "std::expected<int, std::string> payEt(int toplam, int kisi) {",
    '    if (kisi == 0) return std::unexpected("kişi yok");',
    "    return toplam / kisi;",
    "}",
    "",
    "int main() {",
    `    auto s = payEt(${p.a}, ${p.b})${p.d ? ".transform([](int x) { return x * 2; })" : ""};`,
    "    if (s) std::cout << *s;",
    "    else std::cout << s.error();",
    "}",
  ],
  anlat(p, ek) {
    const x = bolum(p);
    const y = x === null ? null : x * (p.d ? 2 : 1);
    const g = (v: number | null, neden: string | null) =>
      kutu(
        { ad: "sonuç", v, rol: v === null ? null : "hedef" },
        { ad: "neden", v: neden, rol: neden === null ? null : "hedef" },
      );
    ek(
      [4, 10],
      `payEt(${p.a}, ${p.b}) çağrılır. Dönüş türü iki olasılığı da söyler: **int** ya da **neden metni**.`,
      [g(null, null)],
    );
    ek(
      x === null ? 5 : 6,
      x === null
        ? "Kişi sayısı 0. **unexpected** ile neden döner; bölme hiç yapılmaz."
        : `Bölme yapılabilir: ${p.a} / ${p.b} = **${x}**.`,
      [g(x, x === null ? "kişi yok" : null)],
    );
    if (p.d)
      ek(
        10,
        x === null
          ? "**transform** sonuç olmadığı için çalışmaz; neden aynen taşınır."
          : `**transform** sonuca uygulanır: ${x} × 2 = **${y}**.`,
        [g(y, x === null ? "kişi yok" : null)],
      );
    const c = y === null ? "kişi yok" : String(y);
    ek(
      y === null ? 12 : 11,
      y === null
        ? "s boş sayılır; **error()** nedeni verir. optional yalnız “yok” derdi, expected **niçin** olmadığını da söyler."
        : "s doludur; yıldız işareti ile **sonuç** okunur.",
      [g(y, y === null ? "kişi yok" : null), { t: "cikti", v: c }],
    );
    return { cikti: c };
  },
});

export const CPP_EK4 = {
  beklenen,
  algoritmalar,
  iterator,
  setkume: kume,
  kaplar,
  lambda,
  ranges,
  sablon,
  sinifsablon,
  concept: conceptK,
  raii,
  akilli,
  tasima,
  besozel,
  autoref,
  yapisal,
  derlemesabiti,
  pencere,
  agac,
  karma,
  karmasiklik,
  guvenli,
  derlemeasama,
  cokludosya,
  kuraladi,
};
