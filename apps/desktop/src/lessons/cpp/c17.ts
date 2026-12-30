/**
 * C17 Iterator, algoritmalar ve lambda (0.7.1D). Iterator farkları ve std::count sonuçları
 * /W4 uyarısı vermesin diye static_cast<int> ile int'e çevrilir. Silme sırasında geçersiz kalan
 * iterator ve sallanan (dangling) lambda yakalaması tanımsız davranış olduğu için yalnız
 * çalıştırılmayan parça olarak gösterilir.
 */
import type { LessonContent } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import type { Q } from "./common.ts";
import { at, concept, ek, outEx, prog, ref, st } from "./common.ts";
import { fonksiyonNesneleri } from "./ekDersler.ts";

const VEC = ["#include <iostream>", "#include <vector>"];
const ALG = [
  "#include <algorithm>",
  "#include <iostream>",
  "#include <numeric>",
  "#include <vector>",
];
const RNG = [
  "#include <algorithm>",
  "#include <iostream>",
  "#include <ranges>",
  "#include <vector>",
];
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const list = (xs: number[]) => `${xs.join(" ")} `;
const vals = (r: () => number, n: number, lo: number, hi: number) =>
  Array.from({ length: n }, () => int(r, lo, hi));
const printLoop = (v: string) => [
  `for (int x : ${v}) {`,
  '    std::cout << x << " ";',
  "}",
  'std::cout << "\\n";',
];

/* ================= Ders: Iterator ================= */

const IT_TRACE = prog(
  [
    "std::vector<int> v = {4, 7, 1};",
    "int toplam = 0;",
    "for (auto it = v.begin(); it != v.end(); ++it) {",
    "    toplam += *it;",
    "}",
    'std::cout << toplam << "\\n";',
  ],
  VEC,
);

const iterator: LessonContent = {
  id: "cpp.c17-iterator",
  topic: "cpp.C17.iterator",
  why: "vector, list, set ve map elemanlarını bellekte çok farklı biçimlerde tutar. Yine de hepsini aynı biçimde dolaşabilmek ve aynı algoritmaları (sıralama, arama, sayma) hepsine uygulayabilmek isteriz. Iterator, bir kapsayıcıdaki bir konumu gösteren ve bir sonrakine ilerleyebilen nesnedir; kapsayıcıların ortak dilidir.",
  use: "Bütün standart algoritmalar (std::sort, std::find, std::count) iterator alır. Aralık tabanlı for döngüsü de arka planda begin() ve end() iterator'larını kullanır. Kapsayıcıdan seçici silme ve ekleme de iterator ile yapılır.",
  intro: [
    {
      heading: "begin ve end",
      paragraphs: [
        'v.begin() ilk elemanı gösteren iterator\'dır. v.end() ise son elemanın bir sonrasını gösterir; orada eleman yoktur, yalnız "bitti" işaretidir. *it gösterilen elemana erişir, ++it bir sonrakine ilerler. auto it = v.begin(); yazmak türü derleyiciye bırakır (std::vector<int>::iterator).',
        "Adım adım izleme bir vektörü iterator ile dolaşıyor. Iterator'ın konumu it - v.begin() ile indis olarak gösteriliyor.",
      ],
    },
    {
      heading: "Yarı açık aralık",
      paragraphs: [
        "[begin, end) aralığı yarı açıktır: begin dahil, end hariç. Bu kuralın yararları: boş aralıkta begin == end olur; eleman sayısı end - begin'dir; döngü koşulu her zaman it != end biçimindedir.",
      ],
      code: prog(
        [
          "std::vector<int> bos;",
          "std::vector<int> v = {5, 6, 7};",
          'std::cout << (bos.begin() == bos.end()) << " " << (v.end() - v.begin()) << "\\n";',
        ],
        VEC,
      ),
      output: ["1 3"],
    },
  ],
  details: [
    {
      heading: "Iterator türleri",
      paragraphs: [
        "Her kapsayıcının iterator'ı aynı işlemleri desteklemez. vector ve deque iterator'ları rastgele erişimlidir (random access): it + 3 ile atlanabilir. list ve set iterator'ları çift yönlüdür (bidirectional): yalnız ++ ve -- vardır. Algoritmalar ihtiyaç duydukları türü ister; std::sort rastgele erişim ister, bu yüzden std::list ile çalışmaz.",
      ],
      table: {
        head: ["Tür", "İşlemler", "Örnek kapsayıcı"],
        rows: [
          [
            "Girdi / ileri (input / forward)",
            "++, *",
            "std::forward_list, akışlar",
          ],
          [
            "Çift yönlü (bidirectional)",
            "++, --, *",
            "std::list, std::set, std::map",
          ],
          [
            "Rastgele erişimli (random access)",
            "++, --, +n, -n, [], <",
            "std::vector, std::deque, std::array",
          ],
        ],
      },
      code: prog(
        [
          "std::list<int> l = {1, 2, 3};",
          "auto it = l.begin() + 2;",
          'std::cout << *it << "\\n";',
        ],
        ["#include <iostream>", "#include <list>"],
      ),
      compileError: true,
    },
    {
      heading: "Geçersizleşme",
      paragraphs: [
        "vector'den eleman silinince silinen ve sonraki konumları gösteren iterator'lar geçersiz kalır. Eleman eklemek de tehlikelidir: push_back daha büyük bir yer ayırırsa vector'ün bütün iterator'ları geçersiz kalır. Döngü içinde v.erase(it) yapıp sonra ++it yazmak tanımsız davranıştır (parça çalıştırılmaz). Doğru yol, erase'in döndürdüğü yeni iterator'ı kullanmaktır.",
      ],
      code: [
        "for (auto it = v.begin(); it != v.end(); ++it)",
        "    if (*it % 2 == 0)",
        "        v.erase(it);      // HATALI: it geçersiz kaldı, ++it tanımsız davranış",
      ],
    },
    {
      heading: "Doğru silme",
      paragraphs: [
        "erase silinen elemandan sonraki elemanı gösteren geçerli bir iterator döndürür; silme olunca ++ yapılmaz. C++20'de aynı işi std::erase_if(v, kosul) tek satırda yapar; koşul, silinecek elemanlar için true döndüren bir fonksiyondur.",
      ],
      code: prog(
        [
          "std::vector<int> v = {1, 2, 4, 5, 6};",
          "for (auto it = v.begin(); it != v.end();) {",
          "    if (*it % 2 == 0) {",
          "        it = v.erase(it);",
          "    } else {",
          "        ++it;",
          "    }",
          "}",
          ...printLoop("v"),
        ],
        VEC,
      ),
      output: ["1 5 "],
    },
  ],
  trace: {
    code: IT_TRACE,
    vars: ["it-v.begin()", "*it", "toplam"],
    steps: [
      st(
        at(IT_TRACE, "int toplam = 0;"),
        { toplam: "0" },
        [],
        "v = {4, 7, 1}.",
      ),
      st(
        at(IT_TRACE, "for (auto it = v.begin(); it != v.end(); ++it) {"),
        { "it-v.begin()": "0", "*it": "4", toplam: "0" },
        [],
        "it, v.begin()'den başlar: ilk eleman 4.",
      ),
      st(
        at(IT_TRACE, "toplam += *it;"),
        { "it-v.begin()": "0", toplam: "4" },
        [],
        "*it ile gösterilen eleman okundu.",
      ),
      st(
        at(IT_TRACE, "for (auto it = v.begin(); it != v.end(); ++it) {"),
        { "it-v.begin()": "1", "*it": "7", toplam: "4" },
        [],
        "++it bir sonraki elemana geçti.",
      ),
      st(
        at(IT_TRACE, "toplam += *it;"),
        { "it-v.begin()": "1", toplam: "11" },
        [],
        "toplam = 11.",
      ),
      st(
        at(IT_TRACE, "for (auto it = v.begin(); it != v.end(); ++it) {"),
        { "it-v.begin()": "2", "*it": "1", toplam: "11" },
        [],
        "Son eleman.",
      ),
      st(
        at(IT_TRACE, "toplam += *it;"),
        { "it-v.begin()": "2", toplam: "12" },
        [],
        "toplam = 12.",
      ),
      st(
        null,
        { toplam: "12" },
        [],
        "++it sonrası it == v.end(): koşul yanlış, döngü biter. end'de eleman olmadığı için *it artık okunmaz.",
      ),
      st(
        at(IT_TRACE, 'std::cout << toplam << "\\n";'),
        { toplam: "12" },
        ["12"],
        "Aralık tabanlı for da aynı işi arka planda yapar.",
      ),
    ],
  },
  terms: [
    {
      tr: "Yineleyici",
      en: "iterator",
      meaning: "Kapsayıcıda bir konumu gösteren ve ilerleyebilen nesne.",
    },
    {
      tr: "Yarı açık aralık",
      en: "half-open range",
      meaning: "Başı dahil, sonu hariç [begin, end) aralık.",
    },
    {
      tr: "Rastgele erişimli iterator",
      en: "random access iterator",
      meaning: "+n ile atlayabilen iterator.",
    },
    {
      tr: "Geçersiz iterator",
      en: "invalidated iterator",
      meaning: "Kapsayıcı değiştiği için artık kullanılamayan iterator.",
    },
  ],
  mistakes: [
    {
      mistake: "*v.end() okumak",
      why: "end son elemanın bir sonrasıdır; orada eleman yoktur. Tanımsız davranıştır.",
      fix: "Son eleman için *(v.end() - 1) ya da v.back() kullan; önce boş olmadığını denetle.",
    },
    {
      mistake: "Döngüde erase sonrası ++it yapmak",
      why: "Silinen konumun iterator'ı geçersizdir.",
      fix: "it = v.erase(it); kullan ve o turda ilerleme.",
    },
    {
      mistake: "Farklı kapsayıcıların iterator'larını karşılaştırmak",
      why: "İki iterator farklı kapsayıcılara ait olduğunda karşılaştırma tanımsız davranıştır. a.begin() ile başlayıp b.end() bekleyen döngü yanlış yerde durabilir ya da hiç durmayabilir.",
      fix: "Aralığın iki ucu aynı kapsayıcıdan gelmeli.",
    },
  ],
  realWorld: [
    "Depo yazılımları stoğu biten ürünleri listeden iterator ile dolaşıp erase ile siler.",
    "Standart algoritma kütüphanesinin tamamı iterator aralıklarıyla çalışır; aynı std::find hem vector'de hem list'te kullanılır.",
  ],
  exercises: [
    generator("kolay-iterator", 1, "Kolay", [
      {
        name: "ters dolaşma",
        make: (r, first) => {
          const xs = first ? [3, 8, 2] : vals(r, 4, 1, 20);
          return outEx(
            "rbegin ve rend",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "for (auto it = v.rbegin(); it != v.rend(); ++it) {",
                '    std::cout << *it << " ";',
                "}",
                'std::cout << "\\n";',
              ],
              VEC,
            ),
            [list([...xs].reverse())],
            [
              "rbegin son elemandan başlayan ters iterator'dır; ++ geriye doğru ilerler.",
            ],
            ["r: reverse."],
          );
        },
      },
      {
        name: "yarı açık",
        make: (r) =>
          concept(
            r,
            "begin ve end",
            [
              {
                p: "v.end() neyi gösterir?",
                a: "Son elemanın bir sonrasını; orada eleman yoktur",
                w: {
                  "Son elemanı": "Son eleman end() - 1'dedir.",
                  "İlk elemanı": "Bu begin()'dir.",
                  "Boş bir elemanı": "Orada hiç eleman yoktur.",
                },
              },
              {
                p: "Boş bir vektörde begin() ile end() arasındaki ilişki?",
                a: "Eşittirler",
                w: {
                  "end() bir ileridedir": "Eleman yokken aralık boştur.",
                  "begin() geçersizdir": "Geçerlidir ve end()'e eşittir.",
                  Karşılaştırılamazlar:
                    "Aynı kapsayıcının iterator'ları karşılaştırılabilir.",
                },
              },
              {
                p: "std::vector<int> v(6); için v.end() - v.begin() kaçtır?",
                a: "6",
                w: {
                  "5": "Yarı açık aralıkta fark eleman sayısıdır.",
                  "7": "end son elemanın yalnız bir sonrasıdır.",
                  "0": "Eleman var.",
                },
              },
            ],
            "[begin, end)",
          ),
      },
      {
        name: "begin yaz",
        make: (r) => {
          const xs = vals(r, 3, 1, 9);
          return {
            kind: "fill",
            title: "Başlangıç iterator'ı",
            prompt: "İlk elemanı gösteren iterator'ı al.",
            code: prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "auto it = v.___();",
                'std::cout << *it << "\\n";',
              ],
              VEC,
            ),
            accept: [["begin", "cbegin"]],
            answer: ["begin"],
            expected: [`${xs[0]}`],
            traps: [
              {
                blank: 0,
                values: ["end"],
                message: "end'de eleman yoktur; *v.end() tanımsız davranıştır.",
              },
            ],
            hints: ["Başlangıç."],
            solution: [
              `begin ilk eleman olan ${ek(xs[0] as number, "i")} gösterir.`,
            ],
          };
        },
      },
    ]),
    generator("orta-iterator", 1, "Orta", [
      {
        name: "iki katına",
        make: (r) => {
          const xs = vals(r, 4, 1, 15);
          return outEx(
            "Iterator ile değiştirme",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "for (auto it = v.begin() + 1; it != v.end(); ++it) {",
                "    *it *= 2;",
                "}",
                ...printLoop("v"),
              ],
              VEC,
            ),
            [list(xs.map((x, i) => (i === 0 ? x : x * 2)))],
            [
              "Döngü begin() + 1'den başladığı için ilk eleman değişmedi; *it yazılabilir bir erişimdir.",
            ],
            ["Başlangıç konumuna bak."],
          );
        },
      },
      {
        name: "seçici silme",
        make: (r) => {
          const xs = vals(r, 6, 1, 20);
          const esik = int(r, 5, 15);
          const kalan = xs.filter((x) => x >= esik);
          return outEx(
            "erase ile filtrele",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "for (auto it = v.begin(); it != v.end();) {",
                `    if (*it < ${esik}) {`,
                "        it = v.erase(it);",
                "    } else {",
                "        ++it;",
                "    }",
                "}",
                'std::cout << v.size() << ": ";',
                ...printLoop("v"),
              ],
              VEC,
            ),
            [`${kalan.length}: ${list(kalan)}`],
            [
              `${ek(esik, "den")} küçükler silindi; erase'in döndürdüğü iterator ile döngü güvenle sürdü.`,
            ],
            ["Silme olunca ++it yapılmaz."],
          );
        },
      },
      {
        name: "konum",
        make: (r) => {
          const xs = vals(r, 5, 1, 9);
          const k = int(r, 1, 3);
          return {
            kind: "predict",
            title: "Iterator aritmetiği",
            prompt: "Program sonunda deger ve indis kaç olur?",
            code: prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `auto it = v.begin() + ${k};`,
                "++it;",
                "int deger = *it;",
                "int indis = static_cast<int>(it - v.begin());",
              ],
              VEC,
            ),
            fields: [
              {
                key: "deger",
                label: "deger",
                answer: xs[k + 1] as number,
                format: "signed",
              },
              { key: "indis", label: "indis", answer: k + 1, format: "signed" },
            ],
            traps: [
              {
                values: { deger: xs[k] as number, indis: k },
                message: "++it bir adım daha ilerletti.",
              },
            ],
            hints: ["begin() + k, k. indisi gösterir."],
            solution: [
              `begin() + ${k}, sonra ++: indis ${k + 1}, değer ${xs[k + 1]}.`,
            ],
          };
        },
      },
    ]),
    generator("zor-iterator", 1, "Zor", [
      {
        name: "geçersizleşme",
        make: (r) => {
          const q: Q[] = [
            {
              p: "for (auto it = v.begin(); it != v.end(); ++it) if (*it == 0) v.erase(it); döngüsünün sorunu?",
              a: "erase sonrası it geçersiz; ++it tanımsız davranış",
              w: {
                "Sorun yok": "Silinen konumun iterator'ı geçersizdir.",
                "Yalnız ilk sıfır silinir": "Sorun tanımsız davranıştır.",
                Derlenmez: "Derlenir.",
              },
            },
            {
              p: "vector'e push_back yapıldıktan sonra önceden alınmış begin() iterator'ı?",
              a: "Yeniden bellek ayrıldıysa geçersizdir",
              w: {
                "Her zaman geçerlidir": "Bellek taşınabilir.",
                "Otomatik güncellenir": "Iterator kendini güncellemez.",
                "end()'e dönüşür": "Böyle bir kural yoktur.",
              },
            },
            {
              p: "std::sort neden std::list ile kullanılamaz?",
              a: "Rastgele erişimli iterator ister; list'in iterator'ı çift yönlüdür",
              w: {
                "list sıralanamaz": "list'in kendi sort üye fonksiyonu vardır.",
                "list çok büyüktür": "Boyutla ilgisi yoktur.",
                "list'te begin() yoktur": "Vardır.",
              },
            },
          ];
          return concept(
            r,
            "Iterator güvenliği",
            q,
            "Kapsayıcı değişince iterator'lar ne olur?",
          );
        },
      },
      {
        name: "list iterator",
        make: (r) => {
          const xs = vals(r, 5, 1, 30);
          return outEx(
            "İleri ve geri",
            prog(
              [
                `std::list<int> l = {${xs.join(", ")}};`,
                "auto it = l.end();",
                "--it;",
                'std::cout << *it << " ";',
                "--it;",
                "--it;",
                'std::cout << *it << " ";',
                "++it;",
                'std::cout << *it << "\\n";',
              ],
              ["#include <iostream>", "#include <list>"],
            ),
            [`${xs[4]} ${xs[2]} ${xs[3]}`],
            [
              "list çift yönlüdür: -- ile geri gidilebilir ama + 2 ile atlanamaz. end()'den bir geri son elemandır.",
            ],
            ["end'in bir öncesi son elemandır."],
          );
        },
      },
      {
        name: "map dolaşma",
        make: (r) => {
          const ks = [int(r, 1, 30), int(r, 31, 60), int(r, 61, 99)];
          const vs = vals(r, 3, 1, 9);
          const order = [2, 0, 1];
          return outEx(
            "map iterator'ı",
            prog(
              [
                "std::map<int, int> stok;",
                ...order.map((i) => `stok[${ks[i]}] = ${vs[i]};`),
                "int toplam = 0;",
                "for (auto it = stok.begin(); it != stok.end(); ++it) {",
                '    std::cout << it->first << " ";',
                "    toplam += it->second;",
                "}",
                'std::cout << toplam << "\\n";',
              ],
              ["#include <iostream>", "#include <map>"],
            ),
            [`${ks.join(" ")} ${sum(vs)}`],
            [
              "map iterator'ı bir çifti (pair) gösterir: it->first anahtar, it->second değer. Dolaşma anahtar sırasıyla.",
            ],
            ["-> pointer'daki gibi üyeye erişir."],
          );
        },
      },
    ]),
  ],
  sources: [ref("iterator", "Iterator kütüphanesi")],
};

/* ================= Ders: Standart algoritmalar ================= */

const ALG_TRACE = prog(
  [
    "std::vector<int> satis = {30, 10, 50, 20};",
    "std::sort(satis.begin(), satis.end());",
    "auto it = std::find(satis.begin(), satis.end(), 50);",
    "int konum = static_cast<int>(it - satis.begin());",
    "int toplam = std::accumulate(satis.begin(), satis.end(), 0);",
    'std::cout << satis[0] << " " << konum << " " << toplam << "\\n";',
  ],
  ALG,
);

const algoritmalar: LessonContent = {
  id: "cpp.c17-algoritmalar",
  topic: "cpp.C17.algoritmalar",
  why: "Sıralama, arama, sayma ve toplama neredeyse her programda gerekir. Bunları her seferinde döngüyle elle yazmak hem zaman alır hem hata riski taşır. <algorithm> ve <numeric> başlıklarındaki standart algoritmalar sınanmış, hızlı ve adı yaptığı işi anlatan hazır çözümlerdir.",
  use: "Satış raporlarında sıralama ve toplama, öğrenci listesinde arama, sensör verilerinde en büyük ve en küçük değeri bulma gibi işlerde kullanılır.",
  intro: [
    {
      heading: "<algorithm>",
      paragraphs: [
        "Algoritmalar bir iterator aralığı alır: std::sort(v.begin(), v.end()) bütün vektörü küçükten büyüğe sıralar. std::find(b, e, x) x'i arar ve bulduğu konumun iterator'ını, bulamazsa e'yi döndürür. std::count(b, e, x) x'in kaç kez geçtiğini sayar. std::min_element ve std::max_element en küçük ve en büyük elemanın iterator'ını verir.",
      ],
    },
    {
      heading: "std::accumulate",
      paragraphs: [
        "<numeric> başlığındaki std::accumulate(b, e, baslangic) elemanları başlangıç değerine ekler. Sonucun türü başlangıç değerinin türüdür: 0 verilirse int, 0.0 verilirse double toplanır.",
        "Adım adım izleme satışları sıralıyor, 50'yi arıyor ve topluyor.",
      ],
    },
  ],
  details: [
    {
      heading: "Aralık sınırları",
      paragraphs: [
        "Algoritmalar yalnız verilen aralıkta çalışır. std::sort(v.begin(), v.begin() + 3) yalnız ilk üç elemanı sıralar. Aralığın sonu her zaman dahil değildir (yarı açık).",
      ],
      code: prog(
        [
          "std::vector<int> v = {9, 4, 7, 1, 3};",
          "std::sort(v.begin(), v.begin() + 3);",
          ...printLoop("v"),
        ],
        ALG,
      ),
      output: ["4 7 9 1 3 "],
    },
    {
      heading: "Bulunamayan değer",
      paragraphs: [
        "find bulamazsa end'i döndürür; sonucu kullanmadan önce end ile karşılaştırılmalıdır.",
      ],
      code: prog(
        [
          "std::vector<int> v = {2, 4, 6};",
          "auto it = std::find(v.begin(), v.end(), 5);",
          "if (it == v.end()) {",
          '    std::cout << "yok\\n";',
          "}",
        ],
        ALG,
      ),
      output: ["yok"],
    },
  ],
  trace: {
    code: ALG_TRACE,
    vars: ["satis[0]", "satis[3]", "konum", "toplam"],
    steps: [
      st(
        at(ALG_TRACE, "std::vector<int> satis = {30, 10, 50, 20};"),
        { "satis[0]": "30", "satis[3]": "20" },
        [],
        "Sırasız satış rakamları.",
      ),
      st(
        at(ALG_TRACE, "std::sort(satis.begin(), satis.end());"),
        { "satis[0]": "10", "satis[3]": "50" },
        [],
        "sort bütün aralığı küçükten büyüğe dizdi: 10 20 30 50.",
      ),
      st(
        at(ALG_TRACE, "int konum = static_cast<int>(it - satis.begin());"),
        { konum: "3" },
        [],
        "find 50'yi buldu; iterator'dan begin çıkarılınca indis: 3.",
      ),
      st(
        at(
          ALG_TRACE,
          "int toplam = std::accumulate(satis.begin(), satis.end(), 0);",
        ),
        { konum: "3", toplam: "110" },
        [],
        "0'dan başlayarak hepsi toplandı.",
      ),
      st(
        at(
          ALG_TRACE,
          'std::cout << satis[0] << " " << konum << " " << toplam << "\\n";',
        ),
        { "satis[0]": "10" },
        ["10 3 110"],
        "Üç işin hiçbiri için döngü yazılmadı.",
      ),
    ],
  },
  terms: [
    {
      tr: "Algoritma",
      en: "algorithm",
      meaning:
        "Iterator aralığı üzerinde çalışan hazır fonksiyon (sort, find, count).",
    },
    {
      tr: "Biriktirme",
      en: "std::accumulate",
      meaning: "Aralıktaki değerleri başlangıç değerine ekleyen algoritma.",
    },
    {
      tr: "Karşılaştırıcı",
      en: "comparator",
      meaning: "Sıralama düzenini belirleyen fonksiyon ya da nesne.",
    },
  ],
  mistakes: [
    {
      mistake: "find sonucunu end ile denetlemeden kullanmak",
      why: "Bulunamadıysa *it tanımsız davranıştır.",
      fix: "if (it != v.end()) ile denetle.",
    },
    {
      mistake: "double toplamak için accumulate'e 0 vermek",
      why: "Başlangıç değeri int olduğu için her adımda kesirler atılır.",
      fix: "Başlangıcı double yaz: accumulate(v.begin(), v.end(), 0.0).",
    },
    {
      mistake: "Aralığın sonunu dahil sanmak",
      why: "sort(b, b + 3) dört değil üç eleman sıralar.",
      fix: "Yarı açık aralığı hatırla: [b, e).",
    },
  ],
  realWorld: [
    "E-ticaret siteleri ürün listesini fiyata göre std::sort ile, puanı en yüksek ürünü std::max_element ile bulur.",
    "Muhasebe raporları aylık tutarları std::accumulate ile toplar.",
  ],
  exercises: [
    generator("kolay-algoritma", 1, "Kolay", [
      {
        name: "sırala",
        make: (r, first) => {
          const xs = first ? [5, 1, 4] : vals(r, 5, 1, 40);
          return outEx(
            "std::sort",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "std::sort(v.begin(), v.end());",
                ...printLoop("v"),
              ],
              ALG,
            ),
            [list([...xs].sort((a, b) => a - b))],
            ["sort varsayılan olarak < ile küçükten büyüğe sıralar."],
            ["Küçükten büyüğe."],
          );
        },
      },
      {
        name: "accumulate türü",
        make: (r) =>
          concept(
            r,
            "Algoritma kuralları",
            [
              {
                p: "std::vector<double> v = {0.5, 0.5}; için std::accumulate(v.begin(), v.end(), 0) kaç döner?",
                a: "0 (int toplanır; her adımda kesir atılır)",
                w: {
                  "1.0": "Başlangıç int olduğu için toplam int'tir.",
                  "1": "0 + 0.5 → 0, 0 + 0.5 → 0.",
                  Derlenmez: "Derlenir; dönüşüm sessizdir.",
                },
              },
              {
                p: "std::find aradığı değeri bulamazsa ne döndürür?",
                h: "Arama aralığın hangi ucunda biter?",
                a: "Aralığın sonunu (end)",
                w: {
                  "-1": "find iterator döndürür.",
                  begin: "begin ilk elemandır.",
                  "İstisna fırlatır": "Fırlatmaz.",
                },
              },
              {
                p: "std::count(v.begin(), v.end(), 3) ne yapar?",
                h: "count: say. Üçüncü argüman aranan değerdir.",
                a: "3 değerinin kaç kez geçtiğini sayar",
                w: {
                  "İlk 3 elemanı sayar": "Üçüncü argüman aranan değerdir.",
                  "3'ten büyükleri sayar": "Eşitlik sayar.",
                  "Eleman sayısını verir": "Bu size()'dır.",
                },
              },
            ],
            "Başlangıç değerinin türü sonucu belirler.",
          ),
      },
      {
        name: "sort yaz",
        make: (r) => {
          const xs = vals(r, 4, 1, 50);
          return {
            kind: "fill",
            title: "Sırala",
            prompt: "Vektörü küçükten büyüğe sırala.",
            code: prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "std::___(v.begin(), v.end());",
                'std::cout << v.front() << " " << v.back() << "\\n";',
              ],
              ALG,
            ),
            accept: [["sort", "stable_sort", "ranges::sort"]],
            answer: ["sort"],
            expected: [`${Math.min(...xs)} ${Math.max(...xs)}`],
            traps: [],
            hints: ["<algorithm>'deki sıralama."],
            solution: ["sort: en küçük öne, en büyük sona."],
          };
        },
      },
    ]),
    generator("orta-algoritma", 1, "Orta", [
      {
        name: "say ve bul",
        make: (r) => {
          const xs = vals(r, 8, 1, 5);
          const x = int(r, 1, 6);
          const idx = xs.indexOf(x);
          return {
            kind: "predict",
            title: "count ve find",
            prompt: "Program sonunda adet ve konum kaç olur?",
            code: prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `int adet = static_cast<int>(std::count(v.begin(), v.end(), ${x}));`,
                `auto it = std::find(v.begin(), v.end(), ${x});`,
                "int konum = static_cast<int>(it - v.begin());",
              ],
              ALG,
            ),
            fields: [
              {
                key: "adet",
                label: "adet",
                answer: xs.filter((y) => y === x).length,
                format: "signed",
              },
              {
                key: "konum",
                label: "konum",
                answer: idx < 0 ? xs.length : idx,
                format: "signed",
              },
            ],
            traps: [],
            hints: [
              "Bulunamazsa find end'i döndürür; end - begin eleman sayısıdır.",
            ],
            solution: [
              idx < 0
                ? `${x} yok: adet 0, konum ${xs.length} (end).`
                : `${x} ilk kez ${idx}. indiste.`,
            ],
          };
        },
      },
      {
        name: "büyükten küçüğe",
        make: (r) => {
          const xs = vals(r, 5, 1, 99);
          return outEx(
            "std::greater",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "std::sort(v.begin(), v.end(), std::greater<int>());",
                ...printLoop("v"),
              ],
              [...ALG, "#include <functional>"],
            ),
            [list([...xs].sort((a, b) => b - a))],
            [
              "Üçüncü argüman karşılaştırıcıdır; std::greater<int>() > ile karşılaştırır ve büyükten küçüğe sıralar.",
            ],
            ["greater: büyük olan önce."],
          );
        },
      },
      {
        name: "kısmi aralık",
        make: (r) => {
          const xs = vals(r, 6, 1, 30);
          const k = int(r, 2, 4);
          const s = [...xs.slice(0, k)]
            .sort((a, b) => a - b)
            .concat(xs.slice(k));
          return outEx(
            "Yalnız baştaki elemanlar",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `std::sort(v.begin(), v.begin() + ${k});`,
                ...printLoop("v"),
              ],
              ALG,
            ),
            [list(s)],
            [
              `Yalnız ilk ${k} eleman sıralandı; [begin, begin + ${k}) dışındakiler yerinde kaldı.`,
            ],
            ["Aralığın sonu dahil değil."],
          );
        },
      },
    ]),
    generator("zor-algoritma", 1, "Zor", [
      {
        name: "en yüksek",
        make: (r) => {
          let xs = vals(r, 6, 10, 99);
          xs = [...new Set(xs)];
          while (xs.length < 4) xs.push(xs.length + 1);
          const mi = xs.indexOf(Math.max(...xs));
          const ni = xs.indexOf(Math.min(...xs));
          return outEx(
            "min_element ve max_element",
            prog(
              [
                `std::vector<int> sicaklik = {${xs.join(", ")}};`,
                "auto enBuyuk = std::max_element(sicaklik.begin(), sicaklik.end());",
                "auto enKucuk = std::min_element(sicaklik.begin(), sicaklik.end());",
                'std::cout << *enBuyuk << "@" << (enBuyuk - sicaklik.begin()) << " ";',
                'std::cout << *enKucuk << "@" << (enKucuk - sicaklik.begin()) << "\\n";',
              ],
              ALG,
            ),
            [`${xs[mi]}@${mi} ${xs[ni]}@${ni}`],
            [
              "İkisi de değeri değil iterator'ı döndürür; değer * ile, indis begin farkıyla bulunur.",
            ],
            ["İndis = iterator - begin."],
          );
        },
      },
      {
        name: "kısmi toplam",
        make: (r) => {
          const xs = vals(r, 6, 1, 20);
          const a = int(r, 0, 2);
          const b = int(r, a + 2, 6);
          const bas = int(r, 0, 100);
          return {
            kind: "predict",
            title: "Aralıklı accumulate",
            prompt: "Program sonunda t kaç olur?",
            code: prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `int t = std::accumulate(v.begin() + ${a}, v.begin() + ${b}, ${bas});`,
              ],
              ALG,
            ),
            fields: [
              {
                key: "t",
                label: "t",
                answer: bas + sum(xs.slice(a, b)),
                format: "signed",
              },
            ],
            traps: [
              {
                values: { t: bas + sum(xs.slice(a, b + 1)) },
                message: "Aralığın sonu dahil değil.",
              },
            ],
            hints: [
              `İndis ${a} ile ${b - 1} arası (ikisi de dahil); başlangıç değeri ${bas}.`,
            ],
            solution: [
              `${bas} + ${xs.slice(a, b).join(" + ")} = ${bas + sum(xs.slice(a, b))}.`,
            ],
          };
        },
      },
      {
        name: "algoritma seçimi",
        make: (r) => {
          const q: Q[] = [
            {
              p: "Sıralı olmayan bir vektörde bir değerin var olup olmadığını bulmak için?",
              a: "std::find (ya da std::count)",
              w: {
                "std::sort": "Sıralama aramaz.",
                "std::accumulate": "Toplar.",
                "std::max_element": "En büyüğü bulur.",
              },
            },
            {
              p: "Algoritma kullanmanın elle döngüye göre bir yararı?",
              a: "Adı ne yapıldığını anlatır ve sınanmış koddur",
              w: {
                "Her zaman daha az bellek kullanır":
                  "Asıl yarar okunurluk ve doğruluktur.",
                "Derleme hatası vermez": "Yanlış kullanım hata verebilir.",
                "Iterator gerekmez": "Iterator aralığı alır.",
              },
            },
            {
              p: "std::sort(v.begin(), v.end()) sonrasında eşit elemanların göreli sırası korunur mu?",
              a: "Garanti edilmez; korunması gerekiyorsa std::stable_sort kullanılır",
              w: {
                "Her zaman korunur": "sort kararlı (stable) değildir.",
                "Her zaman ters çevrilir": "Böyle bir kural yoktur.",
                "Eşit elemanlar silinir": "Silinmez.",
              },
            },
          ];
          return concept(
            r,
            "Doğru algoritma",
            q,
            "Ne yapmak istiyorsun: sıralamak, aramak, toplamak?",
          );
        },
      },
    ]),
  ],
  sources: [
    ref("algorithm", "Algoritmalar kütüphanesi"),
    ref("algorithm/sort", "std::sort"),
  ],
};

/* ================= Ders: Lambda ================= */

const LAM_TRACE = prog(
  [
    "std::vector<int> puan = {45, 80, 60, 30, 95};",
    "int esik = 50;",
    "auto gecti = [esik](int p) { return p >= esik; };",
    "esik = 90;",
    "int n = static_cast<int>(std::count_if(puan.begin(), puan.end(), gecti));",
    'std::cout << n << " " << esik << "\\n";',
  ],
  ALG,
);

const lambda: LessonContent = {
  id: "cpp.c17-lambda",
  topic: "cpp.C17.lambda",
  why: 'Algoritmalar çoğu zaman küçük bir kurala ihtiyaç duyar: "50\'den büyükleri say", "fiyata göre sırala". Bu kural için ayrı bir fonksiyon yazıp ona ad vermek, kuralı kullanıldığı yerden uzaklaştırır. Lambda ifadesi, kullanıldığı yerde yazılan adsız küçük bir fonksiyondur.',
  use: "std::count_if, std::sort, std::find_if gibi algoritmalara kural vermek, düğme tıklama gibi olaylara tepki tanımlamak ve kısa yardımcı işlemler için kullanılır.",
  intro: [
    {
      heading: "Lambda yazımı",
      paragraphs: [
        "[](int x) { return x * x; } bir lambdadır: köşeli parantez yakalama listesi (capture), normal parantez parametreler, süslü parantez gövdedir. auto kare = [](int x) { return x * x; }; yazınca kare(4) ile çağrılır. Dönüş türü return ifadesinden çıkarılır.",
      ],
      code: prog(
        [
          "auto kare = [](int x) { return x * x; };",
          'std::cout << kare(4) << " " << kare(-3) << "\\n";',
        ],
        ["#include <iostream>"],
      ),
      output: ["16 9"],
    },
    {
      heading: "Yakalama",
      paragraphs: [
        "Lambda gövdesi, çevresindeki yerel değişkenleri ancak yakalarsa kullanabilir. [esik] esik'in o anki değerini kopyalar (değerle yakalama); sonradan esik değişse de lambdanın kopyası değişmez. [&toplam] ise toplam'a referans tutar (referansla yakalama); lambda toplam'ı değiştirebilir. [=] kullanılan her şeyi değerle, [&] referansla yakalar. Değerle yakalanan kopya gövdede değiştirilemez; değiştirmek gerekiyorsa parametrelerden sonra mutable yazılır.",
        "Adım adım izlemede esik, lambda oluşturulduktan sonra 90 yapılıyor; lambda ise hâlâ 50 ile çalışıyor.",
      ],
    },
  ],
  details: [
    {
      heading: "Referansla yakalama",
      paragraphs: [
        "std::for_each her elemana lambdayı uygular; [&toplam] dışarıdaki değişkeni günceller.",
      ],
      code: prog(
        [
          "std::vector<int> v = {3, 5, 7};",
          "int toplam = 0;",
          "std::for_each(v.begin(), v.end(), [&toplam](int x) { toplam += x; });",
          'std::cout << toplam << "\\n";',
        ],
        ALG,
      ),
      output: ["15"],
    },
    {
      heading: "Algoritmayla sıralama kuralı",
      paragraphs: [
        "sort'a verilen lambda, a'nın b'den önce gelmesi gerekiyorsa true döndürmelidir. Eşit elemanlar için false dönmesi zorunludur; < yerine <= yazmak tanımsız davranışa yol açar.",
      ],
      code: prog(
        [
          "std::vector<int> v = {-7, 2, -1, 5};",
          "std::sort(v.begin(), v.end(), [](int a, int b) { return (a < 0 ? -a : a) < (b < 0 ? -b : b); });",
          ...printLoop("v"),
        ],
        ALG,
      ),
      output: ["-1 2 5 -7 "],
    },
    {
      heading: "Sallanan yakalama",
      paragraphs: [
        "Referansla yakalayan bir lambda, yakaladığı değişkenden uzun yaşarsa (ör. fonksiyondan döndürülürse) yok olmuş bir değişkene referans tutar; çağrılması tanımsız davranıştır. Aşağıdaki parça bu yüzden çalıştırılmaz. Lambda kapsamdan çıkacaksa değerle yakala.",
      ],
      code: [
        "auto sayacYap() {",
        "    int sayac = 0;",
        "    return [&sayac]() { return ++sayac; };   // HATALI: sayac fonksiyonla birlikte yok olur",
        "}",
        "auto f = sayacYap();",
        "f();                                          // tanımsız davranış",
      ],
    },
  ],
  trace: {
    code: LAM_TRACE,
    vars: ["esik", "gecti(60)", "n"],
    steps: [
      st(
        at(LAM_TRACE, "int esik = 50;"),
        { esik: "50" },
        [],
        "Geçme eşiği 50.",
      ),
      st(
        at(LAM_TRACE, "auto gecti = [esik](int p) { return p >= esik; };"),
        { esik: "50", "gecti(60)": "true" },
        [],
        "Lambda oluşturuldu ve esik'in değerini (50) kopyaladı. gecti(60) doğru.",
      ),
      st(
        at(LAM_TRACE, "esik = 90;"),
        { esik: "90", "gecti(60)": "true" },
        [],
        "Dışarıdaki esik 90 oldu; lambdanın kopyası hâlâ 50. gecti(60) yine doğru.",
      ),
      st(
        at(
          LAM_TRACE,
          "int n = static_cast<int>(std::count_if(puan.begin(), puan.end(), gecti));",
        ),
        { n: "3" },
        [],
        "count_if lambdayı her puana uyguladı: 80, 60 ve 95 geçti.",
      ),
      st(
        at(LAM_TRACE, 'std::cout << n << " " << esik << "\\n";'),
        { n: "3", esik: "90" },
        ["3 90"],
        "Değerle yakalama, lambda oluşturulduğu andaki değeri saklar.",
      ),
    ],
  },
  terms: [
    {
      tr: "Lambda ifadesi",
      en: "lambda expression",
      meaning: "Kullanıldığı yerde yazılan adsız fonksiyon.",
    },
    {
      tr: "Yakalama listesi",
      en: "capture list",
      meaning: "Lambdanın kullanacağı dış değişkenleri belirten [ ] kısmı.",
    },
    {
      tr: "Değerle yakalama",
      en: "capture by value",
      meaning: "Değişkenin o anki kopyasının lambdada saklanması.",
    },
    {
      tr: "Referansla yakalama",
      en: "capture by reference",
      meaning: "Lambdanın dış değişkene referans tutması.",
    },
    {
      tr: "Sallanan referans",
      en: "dangling reference",
      meaning: "Yok olmuş bir nesneyi gösteren referans.",
    },
  ],
  mistakes: [
    {
      mistake: "Yakalamadan dış değişken kullanmak",
      why: "[](int p) { return p >= esik; } derlenmez; esik görünmez.",
      fix: "[esik] ya da [&esik] ile yakala.",
    },
    {
      mistake: "Değerle yakalanan değişkenin sonradan değişeceğini sanmak",
      why: "Kopya, lambda oluşturulduğu anda alınır.",
      fix: "Güncel değer gerekiyorsa referansla yakala (ömrüne dikkat ederek).",
    },
    {
      mistake: "Referansla yakalayan lambdayı kapsam dışına taşımak",
      why: "Yerel değişken yok olunca referans sallanır; tanımsız davranış.",
      fix: "Kapsamdan çıkacak lambdalarda değerle yakala.",
    },
  ],
  realWorld: [
    "Satış raporlarında \"tutarı 1000 TL'yi aşan siparişler\" gibi filtreler count_if ve find_if'e lambda olarak verilir.",
    "Grafik arayüz kütüphanelerinde bir düğmeye tıklanınca ne olacağı lambda ile tanımlanır.",
  ],
  exercises: [
    generator("kolay-lambda", 1, "Kolay", [
      {
        name: "çağır",
        make: (r, first) => {
          const k = first ? 3 : int(r, 2, 9);
          const x = first ? 5 : int(r, -9, 9);
          return outEx(
            "Lambda çağrısı",
            prog(
              [
                `auto f = [](int a) { return a * ${k} + 1; };`,
                `std::cout << f(${x}) << " " << f(0) << "\\n";`,
              ],
              ["#include <iostream>"],
            ),
            [`${x * k + 1} 1`],
            ["Lambda, değişkene atanmış bir fonksiyon gibi çağrılır."],
            ["a yerine argümanı koy."],
          );
        },
      },
      {
        name: "yakalama türü",
        make: (r) =>
          concept(
            r,
            "Yakalama",
            [
              {
                p: "int x = 1; auto f = [x]() { return x; }; x = 5; f() ne döndürür?",
                a: "1",
                w: {
                  "5": "[x] oluşturma anındaki kopyayı tutar.",
                  Derlenmez: "Derlenir.",
                  Tanımsız: "Kopya güvenlidir.",
                },
              },
              {
                p: "int x = 1; auto f = [&x]() { return x; }; x = 5; f() ne döndürür?",
                a: "5",
                w: {
                  "1": "[&x] referans tutar; güncel değeri görür.",
                  Derlenmez: "Derlenir.",
                  "0": "x'in güncel değeri 5.",
                },
              },
              {
                p: "[=] ne demektir?",
                a: "Gövdede kullanılan dış değişkenler değerle yakalanır",
                w: {
                  "Hiçbir şey yakalanmaz": "Bu [] demektir.",
                  "Hepsi referansla yakalanır": "Bu [&]'dir.",
                  "Lambda sabit döndürür": "Yakalamayla ilgilidir.",
                },
              },
            ],
            "[x] kopya, [&x] referans.",
          ),
      },
      {
        name: "yakalamayı yaz",
        make: (r) => {
          const e = int(r, 10, 50);
          const xs = vals(r, 5, 1, 60);
          return {
            kind: "fill",
            title: "Eşiği yakala",
            prompt: "Lambdanın esik değişkenini kullanabilmesini sağla.",
            code: prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `int esik = ${e};`,
                "int n = static_cast<int>(std::count_if(v.begin(), v.end(), [___](int x) { return x > esik; }));",
                'std::cout << n << "\\n";',
              ],
              ALG,
            ),
            accept: [["esik", "=", "&esik", "&"]],
            answer: ["esik"],
            expected: [`${xs.filter((x) => x > e).length}`],
            traps: [],
            hints: ["Değişkenin adı."],
            solution: [
              `[esik]: ${e} değerinden büyük ${xs.filter((x) => x > e).length} eleman var.`,
            ],
          };
        },
      },
    ]),
    generator("orta-lambda", 1, "Orta", [
      {
        name: "count_if",
        make: (r) => {
          const xs = vals(r, 7, 1, 30);
          const m = int(r, 2, 4);
          return {
            kind: "predict",
            title: "Koşullu sayma",
            prompt: "Program sonunda n kaç olur?",
            code: prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `int n = static_cast<int>(std::count_if(v.begin(), v.end(), [](int x) { return x % ${m} == 0; }));`,
              ],
              ALG,
            ),
            fields: [
              {
                key: "n",
                label: "n",
                answer: xs.filter((x) => x % m === 0).length,
                format: "signed",
              },
            ],
            traps: [],
            hints: [`${m} ile tam bölünenler.`],
            solution: [
              `Bölünenler: ${xs.filter((x) => x % m === 0).join(", ") || "yok"}.`,
            ],
          };
        },
      },
      {
        name: "kurala göre sırala",
        make: (r) => {
          const ws = pick(r, [
            ["kalem", "ip", "defter", "silgi"],
            ["araba", "uc", "otobus", "tren"],
            ["ay", "gunes", "yildiz", "gok"],
          ]);
          const s = [...ws].sort(
            (a, b) => a.length - b.length || (a < b ? -1 : 1),
          );
          return outEx(
            "Uzunluğa göre",
            prog(
              [
                `std::vector<std::string> v = {"${ws.join('", "')}"};`,
                "std::sort(v.begin(), v.end(), [](const std::string& a, const std::string& b) {",
                "    if (a.size() != b.size()) {",
                "        return a.size() < b.size();",
                "    }",
                "    return a < b;",
                "});",
                "for (const std::string& s : v) {",
                '    std::cout << s << " ";',
                "}",
                'std::cout << "\\n";',
              ],
              [...ALG, "#include <string>"],
            ),
            [`${s.join(" ")} `],
            ["Önce uzunluk, uzunluk eşitse alfabetik sıra."],
            ["Kısa olan önce."],
          );
        },
      },
      {
        name: "referansla biriktir",
        make: (r) => {
          const xs = vals(r, 5, 1, 20);
          const e = int(r, 5, 15);
          const big = xs.filter((x) => x > e);
          return outEx(
            "for_each",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "int toplam = 0;",
                "int adet = 0;",
                `std::for_each(v.begin(), v.end(), [&toplam, &adet](int x) {`,
                `    if (x > ${e}) {`,
                "        toplam += x;",
                "        adet++;",
                "    }",
                "});",
                'std::cout << adet << " " << toplam << "\\n";',
              ],
              ALG,
            ),
            [`${big.length} ${sum(big)}`],
            [
              "İki değişken de referansla yakalandığı için lambda onları güncelledi.",
            ],
            [`${e} değerinden büyükler.`],
          );
        },
      },
    ]),
    generator("zor-lambda", 1, "Zor", [
      {
        name: "değer ve referans",
        make: (r) => {
          const a = int(r, 1, 9);
          const b = int(r, 10, 20);
          return outEx(
            "İki yakalama",
            prog(
              [
                `int x = ${a};`,
                "auto kopya = [x]() { return x; };",
                "auto bag = [&x]() { return x; };",
                `x = ${b};`,
                'std::cout << kopya() << " " << bag() << "\\n";',
              ],
              ["#include <iostream>"],
            ),
            [`${a} ${b}`],
            [
              "kopya, oluşturulduğu andaki x'i saklar; bag ise x'in kendisine bağlıdır ve güncel değeri görür.",
            ],
            ["Hangisi referans?"],
          );
        },
      },
      {
        name: "find_if",
        make: (r) => {
          const xs = vals(r, 6, 1, 99);
          const e = int(r, 40, 90);
          const i = xs.findIndex((x) => x > e);
          return outEx(
            "İlk uyan",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `auto it = std::find_if(v.begin(), v.end(), [](int x) { return x > ${e}; });`,
                "if (it != v.end()) {",
                '    std::cout << *it << "@" << (it - v.begin()) << "\\n";',
                "} else {",
                '    std::cout << "yok\\n";',
                "}",
              ],
              ALG,
            ),
            [i < 0 ? "yok" : `${xs[i]}@${i}`],
            ["find_if, koşulu sağlayan ilk elemanı arar; yoksa end döner."],
            [`İlk ${e} değerinden büyük.`],
          );
        },
      },
      {
        name: "sallanan yakalama",
        make: (r) => {
          const q: Q[] = [
            {
              p: "Bir fonksiyon yerel int sayac'ı [&sayac] ile yakalayan lambdayı döndürüyor. Lambda çağrılınca?",
              a: "Tanımsız davranış: sayac artık yok",
              w: {
                "sayac'ı artırır": "Değişkenin ömrü bitmiştir.",
                Derlenmez: "Derlenir; sorun çalışırken çıkar.",
                "0 döner": "Hiçbir şey garanti edilmez.",
              },
            },
            {
              p: "auto sayacYap() { int sayac = 0; return [&sayac]() { return ++sayac; }; } fonksiyonundaki hatayı düzeltmenin en basit yolu?",
              h: "Lambda, sayac'ın kendisine değil kopyasına sahip olmalı.",
              a: "Değerle yakalamak ve lambdayı mutable yapmak: [sayac]() mutable { return ++sayac; }",
              w: {
                "[&] kullanmak": "Yine referanstır.",
                "sayac'ı static yapmamak": "Sorun referansın ömrüdür.",
                "Lambdayı iki kez çağırmak": "Sorunu değiştirmez.",
              },
            },
            {
              p: "Değerle yakalanan bir değişkeni lambda gövdesinde değiştirmek için ne gerekir?",
              h: "Kopya varsayılan olarak salt okunurdur; bunu kaldıran bir sözcük var.",
              a: "mutable anahtar sözcüğü",
              w: {
                "Hiçbir şey; doğrudan değiştirilebilir":
                  "Değerle yakalanan kopyalar varsayılan olarak const'tur.",
                static: "Yakalamayla ilgisi yok.",
                "Mümkün değil": "mutable ile mümkündür.",
              },
            },
          ];
          return concept(
            r,
            "Yakalama ve ömür",
            q,
            "Referans, gösterdiği nesneden uzun yaşamamalı.",
          );
        },
      },
    ]),
  ],
  sources: [ref("language/lambda", "Lambda ifadeleri")],
};

/* ================= Ders: Ranges ================= */

const RNG_TRACE = prog(
  [
    "std::vector<int> v = {7, 2, 9, 4, 6};",
    "std::ranges::sort(v);",
    "int sayac = 0;",
    "auto kareler = v | std::views::filter([](int x) { return x % 2 == 0; })",
    "                  | std::views::transform([&sayac](int x) { sayac++; return x * x; });",
    "int ilk = sayac;",
    "for (int k : kareler) {",
    '    std::cout << k << "\\n";',
    "}",
    'std::cout << ilk << " " << sayac << "\\n";',
  ],
  RNG,
);

const ranges: LessonContent = {
  id: "cpp.c17-ranges",
  topic: "cpp.C17.ranges",
  why: 'std::sort(v.begin(), v.end()) yazmak, bütün kapsayıcıyı sıralamak için gereğinden uzundur; begin ile end\'i farklı kapsayıcılardan vermek de yanlışlıkla mümkündür. C++20 Ranges, algoritmalara kapsayıcının kendisini vermeyi ve "filtrele, sonra dönüştür" gibi adımları | ile zincirlemeyi sağlar.',
  use: "Veri işleme hatları (satış kayıtlarından belirli şehri seç, tutarı vergili hale getir, ilk 10'unu al), raporlama ve okunur sorgu benzeri kod yazmak için kullanılır.",
  intro: [
    {
      heading: "ranges algoritmaları",
      paragraphs: [
        "<algorithm> başlığındaki std::ranges ad alanında algoritmaların aralık alan sürümleri bulunur: std::ranges::sort(v), std::ranges::find(v, 50), std::ranges::count(v, 3). Iterator çifti yerine tek bir aralık verildiği için begin/end karışıklığı olmaz.",
      ],
      code: prog(
        [
          "std::vector<int> v = {5, 3, 8};",
          "std::ranges::sort(v);",
          "auto it = std::ranges::find(v, 8);",
          'std::cout << v[0] << " " << (it - v.begin()) << "\\n";',
        ],
        RNG,
      ),
      output: ["3 2"],
    },
    {
      heading: "views::filter ve transform",
      paragraphs: [
        "<ranges> başlığındaki görünümler (view) bir aralığa bakmanın yeni bir yolunu sunar; veriyi kopyalamaz. std::views::filter(kosul) yalnız koşulu sağlayan elemanları, std::views::transform(f) her elemanın f'den geçmiş hâlini gösterir. | işleciyle zincirlenir: v | views::filter(...) | views::transform(...).",
      ],
    },
    {
      heading: "Tembel değerlendirme",
      paragraphs: [
        "Görünümler tembeldir (lazy): zincir kurulduğunda hiçbir hesap yapılmaz; elemanlar ancak dolaşılırken, istendikçe hesaplanır. Adım adım izlemede transform'un kaç kez çalıştığını sayan bir sayaç var: zincir kurulduğunda sayaç 0'dır.",
      ],
    },
  ],
  details: [
    {
      heading: "take ve drop",
      paragraphs: [
        "views::take(n) ilk n elemanı, views::drop(n) ilk n elemandan sonrasını gösterir.",
      ],
      code: prog(
        [
          "std::vector<int> v = {1, 2, 3, 4, 5, 6};",
          "for (int x : v | std::views::drop(1) | std::views::take(3)) {",
          '    std::cout << x << " ";',
          "}",
          'std::cout << "\\n";',
        ],
        RNG,
      ),
      output: ["2 3 4 "],
    },
    {
      heading: "Görünüm veriye sahip değildir",
      paragraphs: [
        "Görünüm yalnız asıl kapsayıcıya bakar; asıl kapsayıcı değişirse görünüm de değişmiş veriyi gösterir, kapsayıcı yok olursa görünüm sallanır. Görünümü, baktığı kapsayıcıdan uzun yaşatma.",
      ],
      code: prog(
        [
          "std::vector<int> v = {1, 2, 3};",
          "auto ikiKat = v | std::views::transform([](int x) { return x * 2; });",
          "v[0] = 10;",
          "for (int x : ikiKat) {",
          '    std::cout << x << " ";',
          "}",
          'std::cout << "\\n";',
        ],
        RNG,
      ),
      output: ["20 4 6 "],
    },
  ],
  trace: {
    code: RNG_TRACE,
    vars: ["sayac", "ilk"],
    steps: [
      st(
        at(RNG_TRACE, "std::ranges::sort(v);"),
        {},
        [],
        "ranges::sort vektörün kendisini aldı: 2 4 6 7 9.",
      ),
      st(
        at(RNG_TRACE, "int sayac = 0;"),
        { sayac: "0" },
        [],
        "transform'un kaç kez çalıştığını sayacağız.",
      ),
      st(
        at(RNG_TRACE, "int ilk = sayac;"),
        { sayac: "0", ilk: "0" },
        [],
        "Zincir kuruldu ama tembel: henüz hiçbir eleman dönüştürülmedi, sayaç 0.",
      ),
      st(
        at(RNG_TRACE, "for (int k : kareler) {"),
        { sayac: "1" },
        [],
        "Dolaşma başladı: filter ilk çift sayıyı (2) buldu, transform onu 4'e çevirdi. Sayaç 1.",
      ),
      st(
        at(RNG_TRACE, 'std::cout << k << "\\n";'),
        { sayac: "1" },
        ["4"],
        "Dolaşma başlayınca ilk çift sayı (2) bulundu ve dönüştürüldü: 4.",
      ),
      st(
        at(RNG_TRACE, "for (int k : kareler) {"),
        { sayac: "2" },
        ["4"],
        "Sıradaki çift sayı 4 dönüştürüldü.",
      ),
      st(
        at(RNG_TRACE, 'std::cout << k << "\\n";'),
        { sayac: "2" },
        ["4", "16"],
        "Sonraki çift: 4 → 16.",
      ),
      st(
        at(RNG_TRACE, "for (int k : kareler) {"),
        { sayac: "3" },
        ["4", "16"],
        "Sıradaki çift 6. Aradaki 7 ve 9 filter'dan geçmeyecek.",
      ),
      st(
        at(RNG_TRACE, 'std::cout << k << "\\n";'),
        { sayac: "3" },
        ["4", "16", "36"],
        "6 → 36. 7 ve 9 filter'dan geçmedi; transform onlar için hiç çalışmadı.",
      ),
      st(
        at(RNG_TRACE, 'std::cout << ilk << " " << sayac << "\\n";'),
        { ilk: "0", sayac: "3" },
        ["4", "16", "36", "0 3"],
        "Hesap, zincir kurulurken değil dolaşılırken yapıldı.",
      ),
    ],
  },
  terms: [
    {
      tr: "Aralık",
      en: "range",
      meaning: "begin ve end'i olan her şey; kapsayıcılar da birer aralıktır.",
    },
    {
      tr: "Görünüm",
      en: "view",
      meaning:
        "Veriyi kopyalamadan bir aralığa farklı bakış sağlayan hafif nesne.",
    },
    {
      tr: "Tembel değerlendirme",
      en: "lazy evaluation",
      meaning: "Hesabın sonuç istendiği ana kadar ertelenmesi.",
    },
    {
      tr: "Boru işleci",
      en: "pipe operator (|)",
      meaning: "Görünümleri zincirlemek için kullanılan işleç.",
    },
  ],
  mistakes: [
    {
      mistake: "Görünümün veriyi kopyaladığını sanmak",
      why: "Görünüm asıl kapsayıcıya bakar; kapsayıcı değişirse sonuç da değişir.",
      fix: "Kalıcı sonuç gerekiyorsa elemanları yeni bir vector'e kopyala.",
    },
    {
      mistake: "Görünümü kapsayıcıdan uzun yaşatmak",
      why: "Kapsayıcı yok olunca görünüm sallanır; tanımsız davranış.",
      fix: "Görünümü kapsayıcının kapsamı içinde kullan.",
    },
    {
      mistake:
        "filter/transform içindeki lambdanın her eleman için bir kez ve hemen çalıştığını sanmak",
      why: "Tembel değerlendirme nedeniyle ancak dolaşılırken ve gerekirse birden çok kez çalışabilir.",
      fix: "Görünüm lambdalarında yan etkiden kaçın.",
    },
  ],
  realWorld: [
    "Satış raporu yazılımları \"İstanbul'daki siparişleri seç, KDV'li tutara çevir\" gibi adımları views zinciriyle okunur biçimde yazar.",
    "Sensör yazılımları geçersiz ölçümleri views::filter ile atlayıp kalanları dönüştürür.",
  ],
  exercises: [
    generator("kolay-ranges", 1, "Kolay", [
      {
        name: "ranges::sort",
        make: (r, first) => {
          const xs = first ? [9, 1, 5] : vals(r, 5, 1, 50);
          return outEx(
            "Aralığı sırala",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "std::ranges::sort(v);",
                ...printLoop("v"),
              ],
              RNG,
            ),
            [list([...xs].sort((a, b) => a - b))],
            [
              "ranges::sort kapsayıcının kendisini alır; sonuç std::sort ile aynıdır.",
            ],
            ["Küçükten büyüğe."],
          );
        },
      },
      {
        name: "kavramlar",
        make: (r) =>
          concept(
            r,
            "Ranges",
            [
              {
                p: "auto g = v | std::views::filter(f); satırı çalıştığında f kaç kez çağrılır?",
                a: "Hiç; görünüm tembeldir",
                w: {
                  "v.size() kez": "Hesap dolaşılırken yapılır.",
                  "Bir kez": "Kurulumda çağrılmaz.",
                  "Derleme sırasında": "Çalışma sırasında, dolaşılırken.",
                },
              },
              {
                p: "std::ranges::sort(v) ile std::sort(v.begin(), v.end()) arasındaki fark?",
                h: "İki çağrıya verilen argümanları karşılaştır.",
                a: "Sonuç aynı; ranges sürümü aralığın kendisini alır",
                w: {
                  "ranges sürümü daha az sıralar":
                    "İkisi de bütün aralığı sıralar.",
                  "ranges sürümü yeni vektör döndürür": "Yerinde sıralar.",
                  "ranges C++11'dedir": "C++20 ile geldi.",
                },
              },
              {
                p: "views::transform veriyi kopyalar mı?",
                a: "Hayır; asıl veriye bakar ve istendikçe dönüştürür",
                w: {
                  "Evet, yeni bir vektör oluşturur":
                    "Görünüm veriye sahip değildir.",
                  "Asıl veriyi değiştirir": "Asıl veri değişmez.",
                  "Yalnız ilk elemanı kopyalar": "Hiçbir şey kopyalanmaz.",
                },
              },
            ],
            "Görünüm = tembel bakış.",
          ),
      },
      {
        name: "filter yaz",
        make: (r) => {
          const xs = vals(r, 6, 1, 20);
          if (!xs.some((x) => x % 2 === 0)) xs[0] = 2 * int(r, 1, 10);
          const ev = xs.filter((x) => x % 2 === 0);
          return {
            kind: "fill",
            title: "Süz",
            prompt: "Yalnız çift sayıları gösteren görünümü kur.",
            code: prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "for (int x : v | std::views::___([](int x) { return x % 2 == 0; })) {",
                '    std::cout << x << " ";',
                "}",
                'std::cout << "\\n";',
              ],
              RNG,
            ),
            accept: [["filter"]],
            answer: ["filter"],
            expected: [list(ev)],
            traps: [
              {
                blank: 0,
                values: ["transform"],
                message:
                  "transform elemanları dönüştürür; burada lambda bool döndürür ve süzme gerekir.",
              },
            ],
            hints: ["Süzgeç."],
            solution: [`filter: ${ev.join(", ") || "çift yok"}.`],
          };
        },
      },
    ]),
    generator("orta-ranges", 1, "Orta", [
      {
        name: "zincir",
        make: (r) => {
          const xs = vals(r, 6, 1, 20);
          xs[int(r, 0, 5)] = int(r, 13, 20);
          const e = int(r, 5, 12);
          const k = int(r, 2, 5);
          const out = xs.filter((x) => x > e).map((x) => x * k);
          return outEx(
            "filter | transform",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `auto sonuc = v | std::views::filter([](int x) { return x > ${e}; })`,
                `             | std::views::transform([](int x) { return x * ${k}; });`,
                ...printLoop("sonuc"),
              ],
              RNG,
            ),
            [list(out)],
            [
              `Önce ${e} değerinden büyükler seçildi, sonra her biri ${k} ile çarpıldı. Sıra korunur.`,
            ],
            ["Soldan sağa uygulanır."],
          );
        },
      },
      {
        name: "ranges::count_if",
        make: (r) => {
          const xs = vals(r, 8, 1, 40);
          const a = int(r, 5, 15);
          const b = int(r, 20, 35);
          return {
            kind: "predict",
            title: "Aralıkta sayma",
            prompt: "Program sonunda n kaç olur?",
            code: prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `int n = static_cast<int>(std::ranges::count_if(v, [](int x) { return x >= ${a} && x <= ${b}; }));`,
              ],
              RNG,
            ),
            fields: [
              {
                key: "n",
                label: "n",
                answer: xs.filter((x) => x >= a && x <= b).length,
                format: "signed",
              },
            ],
            traps: [],
            hints: [`${a} ile ${b} arası (dahil).`],
            solution: [
              `Uyanlar: ${xs.filter((x) => x >= a && x <= b).join(", ") || "yok"}.`,
            ],
          };
        },
      },
      {
        name: "ters ve al",
        make: (r) => {
          const xs = vals(r, 6, 1, 30);
          const k = int(r, 2, 4);
          return outEx(
            "reverse | take",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `for (int x : v | std::views::reverse | std::views::take(${k})) {`,
                '    std::cout << x << " ";',
                "}",
                'std::cout << "\\n";',
              ],
              RNG,
            ),
            [list([...xs].reverse().slice(0, k))],
            [
              `Sondan başa bakılıp ilk ${k} eleman alındı: son ${k} eleman ters sırada.`,
            ],
            ["Önce ters çevir, sonra al."],
          );
        },
      },
    ]),
    generator("zor-ranges", 1, "Zor", [
      {
        name: "tembellik",
        make: (r) => {
          const xs = vals(r, 6, 1, 20);
          const k = int(r, 1, 3);
          const n = Math.min(k, xs.length);
          return outEx(
            "Kaç kez hesaplandı?",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "int cagri = 0;",
                "auto g = v | std::views::transform([&cagri](int x) { cagri++; return x + 1; });",
                "int once = cagri;",
                "int toplam = 0;",
                `for (int x : g | std::views::take(${k})) {`,
                "    toplam += x;",
                "}",
                'std::cout << once << " " << cagri << " " << toplam << "\\n";',
              ],
              RNG,
            ),
            [`0 ${n} ${sum(xs.slice(0, n).map((x) => x + 1))}`],
            [
              `Görünüm kurulurken hiçbir dönüşüm yapılmadı. take(${k}) yalnız ilk ${k} elemanı istediği için transform ${n} kez çalıştı.`,
            ],
            ["Dönüşüm yalnız istenen elemanlar için yapılır."],
          );
        },
      },
      {
        name: "görünüm ve değişiklik",
        make: (r) => {
          const xs = vals(r, 4, 1, 9);
          const y = int(r, 10, 20);
          const i = int(r, 0, 3);
          const v2 = [...xs];
          v2[i] = y;
          return outEx(
            "Görünüm sonradan değişeni görür",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "auto kare = v | std::views::transform([](int x) { return x * x; });",
                `v[${i}] = ${y};`,
                ...printLoop("kare"),
              ],
              RNG,
            ),
            [list(v2.map((x) => x * x))],
            [
              "Görünüm veriyi kopyalamadı; dolaşıldığında v'nin güncel hâline baktı.",
            ],
            ["Görünüm ne zaman hesaplanır?"],
          );
        },
      },
      {
        name: "tasarım",
        make: (r) => {
          const q: Q[] = [
            {
              p: "Bir fonksiyon yerel bir vector oluşturup ona bakan bir görünüm döndürüyor. Sorun?",
              a: "Fonksiyon bitince vector yok olur; görünüm sallanır",
              w: {
                "Sorun yok; görünüm veriyi kopyalar":
                  "Görünüm veriye sahip değildir.",
                Derlenmez: "Bazı durumlarda derlenir; asıl sorun ömürdür.",
                "Görünüm boş olur": "Davranış tanımsızdır.",
              },
            },
            {
              p: "Filtrelenmiş sonucu kalıcı olarak saklamanın yolu?",
              a: "Elemanları yeni bir std::vector'e kopyalamak",
              w: {
                "Görünümü bir değişkende tutmak":
                  "Görünüm yine asıl veriye bağlıdır.",
                "views::take kullanmak": "Yine görünümdür.",
                "static yapmak": "Kopyalama sorununu çözmez.",
              },
            },
          ];
          return concept(
            r,
            "Görünüm ömrü",
            q,
            "Görünüm bir bakıştır, sahip değildir.",
          );
        },
      },
    ]),
  ],
  sources: [ref("ranges", "Ranges kütüphanesi")],
};

export const LESSONS: Record<string, LessonContent> = {
  [iterator.id]: iterator,
  [algoritmalar.id]: algoritmalar,
  [lambda.id]: lambda,
  [ranges.id]: ranges,
  [fonksiyonNesneleri.id]: fonksiyonNesneleri,
};
