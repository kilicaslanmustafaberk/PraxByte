/**
 * C16 STL kapsayıcıları (0.7.1D): vector, array, deque, list, map, unordered_map, set, stack, queue.
 * unordered_map ve unordered_set'in dolaşma sırası belirsiz olduğundan bu kapsayıcılarda yalnız
 * arama ve sayma sonuçları yazdırılır. Geçersiz kalan referans örneği tanımsız davranış olduğu için
 * çalıştırılmayan parçadır. Boyutlar /W4 uyarısı vermesin diye std::size_t ile tutulur.
 */
import type { LessonContent } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import type { Q } from "./common.ts";
import { at, concept, core, outEx, prog, ref, st } from "./common.ts";
import { oncelikliKuyruk } from "./ekDersler.ts";

const VEC = ["#include <iostream>", "#include <vector>"];
const VECS = ["#include <iostream>", "#include <string>", "#include <vector>"];

/* ================= Ders: vector ================= */

const VEC_TRACE = prog(
  [
    "std::vector<int> notlar;",
    "notlar.push_back(70);",
    "notlar.push_back(85);",
    "notlar.push_back(90);",
    "int toplam = 0;",
    "for (int n : notlar) {",
    "    toplam += n;",
    "}",
    'std::cout << notlar.size() << " not, toplam " << toplam << "\\n";',
  ],
  VEC,
);

const vector: LessonContent = {
  id: "cpp.c16-vector",
  topic: "cpp.C16.vector",
  why: "Bir sınıfın kaç öğrencisi olacağını ya da bir sepete kaç ürün ekleneceğini program yazılırken bilemeyiz. C dizisinin boyutu sabittir; std::vector ise gerektikçe büyüyen bir dizidir. Elemanlar yine yan yana durur, ama boyut çalışırken değişebilir ve vector kendi belleğini kendisi yönetir.",
  use: "C++'ta \"bir liste değer\" gerektiğinde ilk seçim vector'dür: alışveriş sepeti, ölçüm kayıtları, bir dosyadan okunan satırlar, oyundaki nesneler. C++ Core Guidelines SL.con.2: başka bir nedenin yoksa vector kullan.",
  intro: [
    {
      heading: "Tanım ve başlatma",
      paragraphs: [
        "#include <vector> ile gelir. std::vector<int> v; boş bir int vektörü, std::vector<int> v = {3, 1, 4}; üç elemanlı, std::vector<int> v(5, 0); beş tane 0 içeren bir vektör oluşturur. Köşeli parantez içindeki tür, elemanların türüdür.",
      ],
      code: prog(
        [
          "std::vector<int> a = {3, 1, 4};",
          "std::vector<int> b(5, 0);",
          "std::vector<std::string> c;",
          'std::cout << a.size() << " " << b.size() << " " << c.size() << "\\n";',
        ],
        VECS,
      ),
      output: ["3 5 0"],
    },
    {
      heading: "push_back ve size",
      paragraphs: [
        "v.push_back(x) sona bir eleman ekler, v.size() eleman sayısını verir. v.back() son elemanı, v.front() ilk elemanı döndürür; v.pop_back() son elemanı siler. Adım adım izleme üç notu ekleyip aralık tabanlı for ile topluyor.",
      ],
    },
    {
      heading: "[] ve at",
      paragraphs: [
        "v[i] ve v.at(i) i. elemana erişir. Fark sınır dışında ortaya çıkar: v.at(10) std::out_of_range istisnası fırlatır, v[10] ise denetim yapmaz ve tanımsız davranıştır. Güvenlik gerektiğinde at kullanılır.",
      ],
      code: prog(
        [
          "std::vector<int> v = {10, 20, 30};",
          "try {",
          "    v.at(5) = 1;",
          "} catch (const std::out_of_range&) {",
          '    std::cout << "sinir disi\\n";',
          "}",
          'std::cout << v[1] << "\\n";',
        ],
        [...VEC, "#include <stdexcept>"],
      ),
      output: ["sinir disi", "20"],
    },
  ],
  details: [
    {
      heading: "Kapasite",
      paragraphs: [
        "vector, her eklemede yeniden bellek ayırmamak için gerekenden biraz fazla yer ayırır: capacity() her zaman size()'dan büyük ya da ona eşittir. Yer dolunca daha büyük bir bellek bloğu ayrılır, elemanlar oraya taşınır, eskisi bırakılır. Kaç eleman geleceği biliniyorsa v.reserve(n) ile yer önceden ayrılabilir. Kapasitenin tam değeri derleyiciye göre değişir; bu yüzden aşağıda yalnız ilişki yazdırılıyor.",
      ],
      code: prog(
        [
          "std::vector<int> v;",
          "v.reserve(100);",
          "for (int i = 0; i < 10; i++) {",
          "    v.push_back(i);",
          "}",
          'std::cout << v.size() << " " << (v.capacity() >= 100) << "\\n";',
        ],
        VEC,
      ),
      output: ["10 1"],
    },
    {
      heading: "Geçersiz kalan referanslar",
      paragraphs: [
        "Yeniden bellek ayrıldığında elemanlar başka adrese taşınır. Daha önce bir elemana alınmış referans ya da pointer eski adresi gösterir; onu kullanmak tanımsız davranıştır. Aşağıdaki parça bu yüzden çalıştırılmaz. Güvenli yol, eleman yerine indisi saklamak ya da referansı ekleme bittikten sonra almaktır.",
      ],
      code: [
        "std::vector<int> v = {1, 2, 3};",
        "int& ilk = v[0];          // v'nin şu anki belleğine referans",
        "v.push_back(4);           // yeniden bellek ayrılabilir",
        "std::cout << ilk;         // tanımsız davranış: ilk geçersiz kalmış olabilir",
      ],
    },
  ],
  trace: {
    code: VEC_TRACE,
    vars: ["notlar.size()", "notlar.back()", "n", "toplam"],
    steps: [
      st(
        at(VEC_TRACE, "std::vector<int> notlar;"),
        { "notlar.size()": "0" },
        [],
        "Boş bir vektör: hiç eleman yok.",
      ),
      st(
        at(VEC_TRACE, "notlar.push_back(70);"),
        { "notlar.size()": "1", "notlar.back()": "70" },
        [],
        "70 sona eklendi.",
      ),
      st(
        at(VEC_TRACE, "notlar.push_back(85);"),
        { "notlar.size()": "2", "notlar.back()": "85" },
        [],
        "Boyut kendiliğinden büyüdü.",
      ),
      st(
        at(VEC_TRACE, "notlar.push_back(90);"),
        { "notlar.size()": "3", "notlar.back()": "90" },
        [],
        "Üç not var.",
      ),
      st(
        at(VEC_TRACE, "for (int n : notlar) {"),
        { n: "70", "notlar.size()": "3" },
        [],
        "Aralık tabanlı for, elemanları sırayla n'ye kopyalar.",
      ),
      st(
        at(VEC_TRACE, "toplam += n;"),
        { n: "70", toplam: "70" },
        [],
        "toplam = 70.",
      ),
      st(
        at(VEC_TRACE, "for (int n : notlar) {"),
        { n: "85", toplam: "70" },
        [],
        "İkinci eleman.",
      ),
      st(
        at(VEC_TRACE, "toplam += n;"),
        { n: "85", toplam: "155" },
        [],
        "toplam = 155.",
      ),
      st(
        at(VEC_TRACE, "for (int n : notlar) {"),
        { n: "90", toplam: "155" },
        [],
        "Son eleman.",
      ),
      st(
        at(VEC_TRACE, "toplam += n;"),
        { n: "90", toplam: "245" },
        [],
        "toplam = 245; eleman kalmadı, döngü biter.",
      ),
      st(
        at(
          VEC_TRACE,
          'std::cout << notlar.size() << " not, toplam " << toplam << "\\n";',
        ),
        { "notlar.size()": "3", toplam: "245" },
        ["3 not, toplam 245"],
        "Eleman sayısı hiçbir yerde elle tutulmadı; vector biliyor.",
      ),
    ],
  },
  terms: [
    {
      tr: "Kapsayıcı",
      en: "container",
      meaning: "Birden çok değeri tutan ve yöneten standart kütüphane türü.",
    },
    {
      tr: "Vektör",
      en: "std::vector",
      meaning: "Elemanları yan yana tutan, büyüyebilen dizi.",
    },
    {
      tr: "Kapasite",
      en: "capacity",
      meaning: "Yeniden bellek ayırmadan tutulabilecek eleman sayısı.",
    },
    {
      tr: "Geçersizleşme",
      en: "invalidation",
      meaning:
        "Kapsayıcı değişince eski referans, pointer ya da iterator'ın kullanılamaz hâle gelmesi.",
    },
  ],
  mistakes: [
    {
      mistake: "Sınır dışı indisle [] kullanmak",
      why: "Denetim yoktur; tanımsız davranış başka bir değişkeni bozabilir.",
      fix: "İndisi size() ile denetle ya da at() kullan.",
    },
    {
      mistake: "int i ile i < v.size() karşılaştırmak",
      why: "size() işaretsiz (std::size_t) döndürür; derleyici işaretli/işaretsiz karşılaştırma uyarısı verir, negatif değerler yanlış sonuç üretir.",
      fix: "Aralık tabanlı for ya da std::size_t i kullan.",
    },
    {
      mistake: "Ekleme yaparken önceki elemanlara referans tutmak",
      why: "push_back yeniden bellek ayırırsa referanslar geçersiz kalır.",
      fix: "İndis sakla ya da referansı eklemeler bittikten sonra al.",
    },
    {
      mistake: "Boş vektörde back() ya da front() çağırmak",
      why: "Tanımsız davranıştır.",
      fix: "Önce empty() ile denetle.",
    },
  ],
  realWorld: [
    "E-ticaret uygulamalarında alışveriş sepeti, ürün kayıtlarını tutan bir std::vector'dür; ürün ekledikçe büyür.",
    "Sensör yazılımları bir dakikalık ölçümleri vector'de biriktirip ortalamayı hesaplar.",
  ],
  exercises: [
    generator("kolay-vector", 1, "Kolay", [
      {
        name: "ekle ve say",
        make: (r, first) => {
          const xs = first
            ? [4, 8, 15]
            : Array.from({ length: int(r, 2, 5) }, () => int(r, 1, 30));
          return outEx(
            "push_back",
            prog(
              [
                "std::vector<int> v;",
                ...xs.map((x) => `v.push_back(${x});`),
                'std::cout << v.size() << " " << v.front() << " " << v.back() << "\\n";',
              ],
              VEC,
            ),
            [`${xs.length} ${xs[0]} ${xs[xs.length - 1]}`],
            [
              `${xs.length} eleman eklendi; front ilk eklenen, back son eklenendir.`,
            ],
            ["push_back sona ekler."],
            [
              {
                output: [`${xs.length} ${xs[xs.length - 1]} ${xs[0]}`],
                message: "push_back sona ekler; ilk eklenen önde kalır.",
              },
            ],
          );
        },
      },
      {
        name: "[] ve at",
        make: (r) =>
          concept(
            r,
            "Erişim",
            [
              {
                p: "std::vector<int> v = {1, 2, 3}; için v.at(7) ne yapar?",
                a: "std::out_of_range istisnası fırlatır",
                w: {
                  "0 döndürür": "Sınır denetimi yapar ve istisna fırlatır.",
                  "Vektörü 8 elemana büyütür": "at boyutu değiştirmez.",
                  "Tanımsız davranış": "Bu v[7] için geçerlidir.",
                },
              },
              {
                p: "std::vector<int> v = {1, 2, 3}; için v[7] ne yapar?",
                a: "Tanımsız davranış: sınır denetimi yoktur",
                w: {
                  "std::out_of_range fırlatır": "Yalnız at() denetler.",
                  "Derleme hatası": "İndis çalışırken bilinir.",
                  "Son elemanı döndürür": "Böyle bir kural yoktur.",
                },
              },
              {
                p: "std::vector<int> v(4, 7); kaç eleman içerir?",
                a: "4 tane, hepsi 7",
                w: {
                  "7 tane, hepsi 4": "Önce sayı, sonra değer.",
                  "2 tane: 4 ve 7":
                    "Normal parantez sayı ve değer alır; {4, 7} iki eleman olurdu.",
                  Hiç: "Parantez içindeki 4 eleman sayısıdır.",
                },
              },
            ],
            "at denetler, [] denetlemez.",
          ),
      },
      {
        name: "push_back yaz",
        make: (r) => {
          const a = int(r, 1, 9);
          const b = int(r, 10, 99);
          return {
            kind: "fill",
            title: "Sona ekle",
            prompt: "b değerini vektörün sonuna ekle.",
            code: prog(
              [
                `std::vector<int> v = {${a}};`,
                `v.___(${b});`,
                'std::cout << v.size() << " " << v[1] << "\\n";',
              ],
              VEC,
            ),
            accept: [["push_back", "emplace_back"]],
            answer: ["push_back"],
            expected: [`2 ${b}`],
            traps: [
              {
                blank: 0,
                values: ["push_front"],
                message:
                  "vector'ün push_front işlemi yoktur; sona ekleme push_back ile yapılır.",
              },
            ],
            hints: ["push + back"],
            solution: [`push_back(${b}): boyut 2, v[1] = ${b}.`],
          };
        },
      },
    ]),
    generator("orta-vector", 1, "Orta", [
      {
        name: "çiftlerin toplamı",
        make: (r) => {
          const xs = Array.from({ length: 6 }, () => int(r, 1, 20));
          const ev = xs.filter((x) => x % 2 === 0);
          return {
            kind: "predict",
            title: "Filtreli toplam",
            prompt: "Program sonunda toplam ve adet kaç olur?",
            code: prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "int toplam = 0;",
                "int adet = 0;",
                "for (int x : v) {",
                "    if (x % 2 == 0) {",
                "        toplam += x;",
                "        adet++;",
                "    }",
                "}",
              ],
              VEC,
            ),
            fields: [
              {
                key: "toplam",
                label: "toplam",
                answer: ev.reduce((a, b) => a + b, 0),
                format: "signed",
              },
              {
                key: "adet",
                label: "adet",
                answer: ev.length,
                format: "signed",
              },
            ],
            traps: [],
            hints: ["Yalnız çift sayılar."],
            solution: [`Çiftler: ${ev.join(", ") || "yok"}.`],
          };
        },
      },
      {
        name: "pop_back",
        make: (r) => {
          const xs = Array.from({ length: 5 }, () => int(r, 1, 50));
          const k = int(r, 1, 3);
          const rest = xs.slice(0, 5 - k);
          return outEx(
            "Sondan silme",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `for (int i = 0; i < ${k}; i++) {`,
                "    v.pop_back();",
                "}",
                "v.push_back(0);",
                "for (int x : v) {",
                '    std::cout << x << " ";',
                "}",
                'std::cout << "\\n";',
              ],
              VEC,
            ),
            [`${[...rest, 0].join(" ")} `],
            [
              `pop_back ${k} kez çağrıldı ve her seferinde sondaki elemanı sildi; ardından 0 sona eklendi.`,
            ],
            ["pop_back her seferinde sondaki elemanı siler."],
          );
        },
      },
      {
        name: "iki boyut",
        make: (r) => {
          const rows = int(r, 2, 4);
          const cols = int(r, 2, 4);
          const ri = int(r, 0, rows - 1);
          const ci = int(r, 0, cols - 1);
          return outEx(
            "Vektörlerin vektörü",
            prog(
              [
                `std::vector<std::vector<int>> tablo(${rows}, std::vector<int>(${cols}, 0));`,
                "for (std::size_t i = 0; i < tablo.size(); i++) {",
                "    for (std::size_t j = 0; j < tablo[i].size(); j++) {",
                "        tablo[i][j] = static_cast<int>(i * 10 + j);",
                "    }",
                "}",
                `std::cout << tablo.size() << " " << tablo[0].size() << " " << tablo[${ri}][${ci}] << "\\n";`,
              ],
              VEC,
            ),
            [`${rows} ${cols} ${ri * 10 + ci}`],
            [
              `${rows} satır, her biri ${cols} elemanlı vektör. tablo[${ri}][${ci}] = ${ri} × 10 + ${ci}.`,
            ],
            ["Dış vektörün her elemanı bir satırdır."],
          );
        },
      },
    ]),
    generator("zor-vector", 1, "Zor", [
      {
        name: "geçersizleşme",
        make: (r) => {
          const q: Q[] = [
            {
              p: "int& ilk = v[0]; v.push_back(9); std::cout << ilk; neden tehlikelidir?",
              a: "push_back yeniden bellek ayırırsa ilk eski adresi gösterir; tanımsız davranış",
              w: {
                "Tehlikeli değil; ilk hep v[0]'dır":
                  "Referans adrese bağlıdır, indise değil.",
                "Derleme hatası verir": "Derlenir; hata çalışırken olur.",
                "ilk 9 olur":
                  "Referans eski elemanı (ya da geçersiz belleği) gösterir.",
              },
            },
            {
              p: "Elemanlara güvenle geri dönebilmek için eklemeler sırasında ne saklanmalı?",
              a: "Elemanın indisi",
              w: {
                "Elemanın adresi": "Adres yeniden ayırmada değişir.",
                "Elemana referans": "Referans da geçersiz kalabilir.",
                "capacity() değeri": "Elemanı bulmaya yaramaz.",
              },
            },
            {
              p: "capacity() ile size() arasındaki ilişki nedir?",
              a: "capacity() her zaman size()'dan büyük ya da eşittir",
              w: {
                "Her zaman eşittirler": "Fazladan yer ayrılabilir.",
                "capacity() daha küçüktür":
                  "Eleman sayısı ayrılan yeri aşamaz.",
                İlişkisizdir: "Kapasite eleman sayısını kapsar.",
              },
            },
          ];
          return concept(
            r,
            "Bellek ve vector",
            q,
            "push_back belleği yeniden ayırabilir.",
          );
        },
      },
      {
        name: "filtreleyerek kopyala",
        make: (r) => {
          const xs = Array.from({ length: 7 }, () => int(r, 1, 99));
          const esik = int(r, 30, 70);
          const keep = xs.filter((x) => x >= esik);
          return outEx(
            "Eşiği geçenler",
            prog(
              [
                `std::vector<int> olcum = {${xs.join(", ")}};`,
                "std::vector<int> yuksek;",
                "for (int x : olcum) {",
                `    if (x >= ${esik}) {`,
                "        yuksek.push_back(x);",
                "    }",
                "}",
                'std::cout << yuksek.size() << ":";',
                "for (int x : yuksek) {",
                '    std::cout << " " << x;',
                "}",
                'std::cout << "\\n";',
              ],
              VEC,
            ),
            [`${keep.length}:${keep.map((x) => ` ${x}`).join("")}`],
            [
              `${esik} ve üstü değerler yeni vektöre sırayla kopyalandı; asıl vektör değişmedi.`,
            ],
            ["Sıra korunur."],
          );
        },
      },
      {
        name: "sepet",
        make: (r) => {
          const fiyat = [int(r, 10, 99), int(r, 10, 99), int(r, 10, 99)];
          const adet = [int(r, 1, 4), int(r, 1, 4), int(r, 1, 4)];
          const total = fiyat.reduce(
            (s, f, i) => s + (i === 2 ? 0 : f * (adet[i] as number)),
            0,
          );
          return {
            kind: "predict",
            title: "Sepet toplamı",
            prompt: "Program sonunda tutar kaç olur?",
            code: prog(
              [
                `std::vector<int> fiyat = {${fiyat.join(", ")}};`,
                `std::vector<int> adet = {${adet.join(", ")}};`,
                "fiyat.pop_back();",
                "adet.pop_back();",
                "int tutar = 0;",
                "for (std::size_t i = 0; i < fiyat.size(); i++) {",
                "    tutar += fiyat[i] * adet[i];",
                "}",
              ],
              VEC,
            ),
            fields: [
              { key: "tutar", label: "tutar", answer: total, format: "signed" },
            ],
            traps: [
              {
                values: {
                  tutar: total + (fiyat[2] as number) * (adet[2] as number),
                },
                message: "Son ürün pop_back ile sepetten çıkarıldı.",
              },
            ],
            hints: ["pop_back son ürünü siler."],
            solution: [
              `${fiyat[0]} × ${adet[0]} + ${fiyat[1]} × ${adet[1]} = ${total}.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("container/vector", "std::vector"),
    core("SL.con.2", "Başka nedenin yoksa vector kullan"),
  ],
};

/* ================= Ders: array, deque, list ================= */

const DQ = ["#include <deque>", "#include <iostream>"];
const DQ_TRACE = prog(
  [
    "std::deque<int> sira;",
    "sira.push_back(2);",
    "sira.push_back(3);",
    "sira.push_front(1);",
    "sira.pop_back();",
    'std::cout << sira.front() << " " << sira.back() << " " << sira.size() << "\\n";',
  ],
  DQ,
);

const arrayDequeList: LessonContent = {
  id: "cpp.c16-array-deque-list",
  topic: "cpp.C16.array-deque-list",
  why: "vector her işe yarar ama her işte en iyisi değildir. Boyutu hiç değişmeyecek veriler için std::array, iki uçtan da ekleme ve silme yapılacaksa std::deque, ortadan sık ekleme ve silme yapılıp öğelerin yerinin hiç değişmemesi gerekiyorsa std::list daha uygundur. Doğru kapsayıcıyı seçmek hem kodu açıklar hem performansı etkiler.",
  use: "Haftanın yedi günü için std::array, bir yazıcı kuyruğu ya da son N ölçümü tutan kayan pencere için std::deque, çok sık yeniden düzenlenen bir çalma listesi için std::list kullanılabilir.",
  intro: [
    {
      heading: "std::array",
      paragraphs: [
        "std::array<int, 7> boyutu derleme sırasında sabit olan bir dizidir (C06'da tanıştık). Elemanları vector gibi yan yana durur ama büyüyemez; ek bellek ayırmaz. size() ve at() vardır, başka bir array'e atamayla kopyalanır.",
      ],
      code: prog(
        [
          "std::array<int, 3> a = {1, 2, 3};",
          "std::array<int, 3> b = a;",
          "b[0] = 99;",
          'std::cout << a[0] << " " << b[0] << " " << b.size() << "\\n";',
        ],
        ["#include <array>", "#include <iostream>"],
      ),
      output: ["1 99 3"],
    },
    {
      heading: "std::deque",
      paragraphs: [
        "std::deque (double-ended queue, çift uçlu kuyruk) hem başa (push_front, pop_front) hem sona (push_back, pop_back) hızla ekleyip siler; [] ile indisle de erişilir. Adım adım izleme bir deque'nin iki ucunu kullanıyor.",
      ],
    },
    {
      heading: "std::list",
      paragraphs: [
        "std::list her elemanı ayrı bir düğümde tutan çift bağlı listedir. Bir elemanın yanına ekleme ve silme, diğer elemanları taşımadan yapılır; elemanlara referanslar geçerli kalır. Buna karşılık [] ile indis erişimi yoktur ve elemanlar bellekte dağınık durduğu için sırayla dolaşmak vector'den yavaştır.",
      ],
      code: prog(
        [
          "std::list<std::string> calma;",
          'calma.push_back("B");',
          'calma.push_front("A");',
          'calma.push_back("C");',
          "for (const std::string& s : calma) {",
          '    std::cout << s << " ";',
          "}",
          'std::cout << calma.size() << "\\n";',
        ],
        ["#include <iostream>", "#include <list>", "#include <string>"],
      ),
      output: ["A B C 3"],
    },
  ],
  details: [
    {
      heading: "Seçim ölçütleri",
      paragraphs: [
        "Şüphede vector ile başla; ölçüm ya da gereksinim başka bir kapsayıcıyı gösterirse değiştir.",
      ],
      table: {
        head: ["Kapsayıcı", "Boyut", "Hızlı ekleme/silme", "İndisle erişim"],
        rows: [
          ["std::array", "Sabit", "Yok", "Var"],
          ["std::vector", "Büyür", "Sonda", "Var"],
          ["std::deque", "Büyür", "Başta ve sonda", "Var"],
          ["std::list", "Büyür", "Her yerde (konum biliniyorsa)", "Yok"],
        ],
      },
    },
    {
      heading: "list'te indis yok",
      paragraphs: [
        "std::list'in [] işleci olmadığından aşağıdaki program derlenmez.",
      ],
      code: prog(
        ["std::list<int> l = {1, 2, 3};", 'std::cout << l[1] << "\\n";'],
        ["#include <iostream>", "#include <list>"],
      ),
      compileError: true,
    },
  ],
  trace: {
    code: DQ_TRACE,
    vars: ["sira.size()", "sira.front()", "sira.back()"],
    steps: [
      st(
        at(DQ_TRACE, "std::deque<int> sira;"),
        { "sira.size()": "0" },
        [],
        "Boş bir deque.",
      ),
      st(
        at(DQ_TRACE, "sira.push_back(2);"),
        { "sira.size()": "1", "sira.front()": "2", "sira.back()": "2" },
        [],
        "Tek eleman: hem önde hem arkada 2.",
      ),
      st(
        at(DQ_TRACE, "sira.push_back(3);"),
        { "sira.size()": "2", "sira.front()": "2", "sira.back()": "3" },
        [],
        "3 sona eklendi: [2, 3].",
      ),
      st(
        at(DQ_TRACE, "sira.push_front(1);"),
        { "sira.size()": "3", "sira.front()": "1", "sira.back()": "3" },
        [],
        "1 başa eklendi: [1, 2, 3]. vector'de push_front yoktur.",
      ),
      st(
        at(DQ_TRACE, "sira.pop_back();"),
        { "sira.size()": "2", "sira.front()": "1", "sira.back()": "2" },
        [],
        "Sondaki 3 silindi: [1, 2].",
      ),
      st(
        at(
          DQ_TRACE,
          'std::cout << sira.front() << " " << sira.back() << " " << sira.size() << "\\n";',
        ),
        { "sira.size()": "2" },
        ["1 2 2"],
        "front 1, back 2, boyut 2.",
      ),
    ],
  },
  terms: [
    {
      tr: "Sabit boyutlu dizi",
      en: "std::array",
      meaning: "Boyutu derlemede belli olan, büyümeyen kapsayıcı.",
    },
    {
      tr: "Çift uçlu kuyruk",
      en: "std::deque",
      meaning: "Başa ve sona hızlı ekleme ve silme yapılan kapsayıcı.",
    },
    {
      tr: "Bağlı liste",
      en: "std::list",
      meaning:
        "Her elemanı ayrı düğümde tutan, indis erişimi olmayan kapsayıcı.",
    },
    {
      tr: "Düğüm",
      en: "node",
      meaning:
        "Bağlı listede eleman ile önceki ve sonraki düğüm bağlantılarını tutan parça.",
    },
  ],
  mistakes: [
    {
      mistake: 'list\'i her durumda "ekleme hızlıdır" diye seçmek',
      why: "Eklenecek konumu bulmak için listeyi baştan dolaşmak gerekir; dağınık bellek yüzünden çoğu iş yükünde vector daha hızlıdır.",
      fix: "Varsayılan olarak vector kullan; list'i ölçüm ya da referans kararlılığı gerektirdiğinde seç.",
    },
    {
      mistake: "Boyutu sabit veri için vector kullanmak",
      why: "Gereksiz dinamik bellek ve büyüme olasılığı; niyet açık değil.",
      fix: "std::array kullan.",
    },
    {
      mistake: "Boş deque'de front() ya da pop_front() çağırmak",
      why: "Tanımsız davranıştır.",
      fix: "Önce empty() ile denetle.",
    },
  ],
  realWorld: [
    "Sensör yazılımları son N ölçümün ortalamasını almak için deque'yi kayan pencere olarak kullanır: yeni ölçüm sona eklenir, en eskisi baştan silinir.",
    "Haftalık mesai çizelgelerinde yedi günlük sabit veriler std::array<int, 7> ile tutulur.",
  ],
  exercises: [
    generator("kolay-dql", 1, "Kolay", [
      {
        name: "iki uç",
        make: (r, first) => {
          const ops = first
            ? ["b5", "f3", "b8"]
            : Array.from(
                { length: 4 },
                () => `${pick(r, ["b", "f"])}${int(r, 1, 9)}`,
              );
          const d: number[] = [];
          for (const o of ops) {
            const v = Number(o.slice(1));
            if (o[0] === "b") d.push(v);
            else d.unshift(v);
          }
          return outEx(
            "push_front ve push_back",
            prog(
              [
                "std::deque<int> d;",
                ...ops.map(
                  (o) =>
                    `d.push_${o[0] === "b" ? "back" : "front"}(${o.slice(1)});`,
                ),
                "for (int x : d) {",
                '    std::cout << x << " ";',
                "}",
                'std::cout << "\\n";',
              ],
              DQ,
            ),
            [`${d.join(" ")} `],
            ["push_front başa, push_back sona ekler."],
            ["İşlemleri sırayla uygula."],
          );
        },
      },
      {
        name: "hangi kapsayıcı",
        make: (r) =>
          concept(
            r,
            "Doğru seçim",
            [
              {
                p: "Yılın 12 ayının yağış miktarları tutulacak; sayı hiç değişmeyecek. En uygun kapsayıcı?",
                a: "std::array<double, 12>",
                w: {
                  "std::list<double>": "İndis erişimi yok; gereksiz düğümler.",
                  "std::deque<double>": "Büyüme gerekmez.",
                  "std::vector<double>":
                    "Çalışır ama boyutun sabit olduğu niyeti kaybolur.",
                },
              },
              {
                p: "Bir yazıcı kuyruğuna işler sona eklenir, öndeki iş alınıp silinir. vector yerine hangisi?",
                a: "std::deque",
                w: {
                  "std::array": "Boyut değişiyor.",
                  "std::vector": "Baştan silmek bütün elemanları kaydırır.",
                  "Hiçbiri; dizi yeter": "Boyut belli değil.",
                },
              },
              {
                p: "std::list'in vector'e göre bir eksiği nedir?",
                a: "[] ile indis erişimi yoktur",
                w: {
                  "Sona ekleyemez": "push_back vardır.",
                  "Eleman sayısını bilmez": "size() vardır.",
                  "Yalnız int tutabilir": "Her türü tutabilir.",
                },
              },
            ],
            "Boyut sabit mi, hangi uçtan ekleniyor?",
          ),
      },
      {
        name: "push_front yaz",
        make: (r) => {
          const a = int(r, 1, 9);
          const b = int(r, 10, 99);
          return {
            kind: "fill",
            title: "Başa ekle",
            prompt: "b'yi deque'nin başına ekle.",
            code: prog(
              [
                `std::deque<int> d = {${a}};`,
                `d.___(${b});`,
                'std::cout << d.front() << " " << d.back() << "\\n";',
              ],
              DQ,
            ),
            accept: [["push_front", "emplace_front"]],
            answer: ["push_front"],
            expected: [`${b} ${a}`],
            traps: [
              {
                blank: 0,
                values: ["push_back"],
                message: "push_back sona ekler; front değişmezdi.",
              },
            ],
            hints: ["push + front"],
            solution: [`push_front: ${b} öne geçer.`],
          };
        },
      },
    ]),
    generator("orta-dql", 1, "Orta", [
      {
        name: "kayan pencere",
        make: (r) => {
          const xs = Array.from({ length: 6 }, () => int(r, 10, 40));
          const n = 3;
          const out: string[] = [];
          const w: number[] = [];
          for (const x of xs) {
            w.push(x);
            if (w.length > n) w.shift();
            out.push(`${w.reduce((a, b) => a + b, 0)}`);
          }
          return outEx(
            "Son üç ölçüm",
            prog(
              [
                `int olcum[6] = {${xs.join(", ")}};`,
                "std::deque<int> pencere;",
                "int toplam = 0;",
                "for (int x : olcum) {",
                "    pencere.push_back(x);",
                "    toplam += x;",
                "    if (pencere.size() > 3) {",
                "        toplam -= pencere.front();",
                "        pencere.pop_front();",
                "    }",
                '    std::cout << toplam << " ";',
                "}",
                'std::cout << "\\n";',
              ],
              DQ,
            ),
            [`${out.join(" ")} `],
            [
              "Her yeni ölçüm sona eklenir; pencere üçü aşınca en eski ölçüm baştan çıkarılır ve toplamdan düşülür.",
            ],
            ["Pencerede en fazla 3 ölçüm kalır."],
          );
        },
      },
      {
        name: "array toplamı",
        make: (r) => {
          const xs = Array.from({ length: 7 }, () => int(r, 0, 12));
          return {
            kind: "predict",
            title: "Haftalık mesai",
            prompt: "Program sonunda toplam ve gun kaç olur?",
            code: prog(
              [
                `std::array<int, 7> mesai = {${xs.join(", ")}};`,
                "int toplam = 0;",
                "for (int saat : mesai) {",
                "    toplam += saat;",
                "}",
                "int gun = static_cast<int>(mesai.size());",
              ],
              ["#include <array>", "#include <iostream>"],
            ),
            fields: [
              {
                key: "toplam",
                label: "toplam",
                answer: xs.reduce((a, b) => a + b, 0),
                format: "signed",
              },
              { key: "gun", label: "gun", answer: 7, format: "signed" },
            ],
            traps: [],
            hints: ["size() array'in sabit boyutudur."],
            solution: [
              `${xs.join(" + ")} = ${xs.reduce((a, b) => a + b, 0)}; gun = 7.`,
            ],
          };
        },
      },
      {
        name: "list sırası",
        make: (r) => {
          const items = pick(r, [
            ["ekmek", "sut", "peynir"],
            ["roman", "dergi", "atlas"],
            ["vida", "civata", "somun"],
          ]);
          const front = int(r, 0, 2);
          const l = items.filter((_, i) => i !== front);
          l.unshift(items[front] as string);
          return outEx(
            "Liste düzeni",
            prog(
              [
                "std::list<std::string> l;",
                ...items
                  .map((x, i) => (i === front ? null : `l.push_back("${x}");`))
                  .filter((x): x is string => x !== null),
                `l.push_front("${items[front]}");`,
                "for (const std::string& s : l) {",
                '    std::cout << s << " ";',
                "}",
                'std::cout << "\\n";',
              ],
              ["#include <iostream>", "#include <list>", "#include <string>"],
            ),
            [`${l.join(" ")} `],
            ["push_front ile eklenen öğe listenin başına geçer."],
            ["Son satırdaki push_front'a dikkat."],
          );
        },
      },
    ]),
    generator("zor-dql", 1, "Zor", [
      {
        name: "array kopyası",
        make: (r) => {
          const xs = [int(r, 1, 9), int(r, 1, 9), int(r, 1, 9)];
          const k = int(r, 10, 50);
          return outEx(
            "Atama kopyalar",
            prog(
              [
                `std::array<int, 3> asil = {${xs.join(", ")}};`,
                "std::array<int, 3> yedek = asil;",
                `asil[1] = ${k};`,
                'std::cout << asil[1] << " " << yedek[1] << " " << (asil == yedek) << "\\n";',
              ],
              ["#include <array>", "#include <iostream>"],
            ),
            [`${k} ${xs[1]} 0`],
            [
              "std::array atamayla bütün elemanlarını kopyalar; yedek, asil'in değişmesinden etkilenmez. == elemanları karşılaştırır.",
            ],
            [
              "C dizisinden farklı olarak array kopyalanabilir ve karşılaştırılabilir.",
            ],
          );
        },
      },
      {
        name: "list sıralama",
        make: (r) => {
          const xs = Array.from({ length: 6 }, () => int(r, 1, 9));
          const sorted = [...new Set(xs)].sort((a, b) => a - b);
          return outEx(
            "Üye fonksiyonlar",
            prog(
              [
                `std::list<int> l = {${xs.join(", ")}};`,
                "l.sort();",
                "l.unique();",
                "for (int x : l) {",
                '    std::cout << x << " ";',
                "}",
                'std::cout << l.size() << "\\n";',
              ],
              ["#include <iostream>", "#include <list>"],
            ),
            [`${sorted.join(" ")} ${sorted.length}`],
            [
              "list kendi sort üye fonksiyonunu taşır; sıralandıktan sonra unique ardışık tekrarları siler.",
            ],
            ["Önce sırala, sonra yan yana tekrarları sil."],
          );
        },
      },
      {
        name: "bağlı liste",
        make: (r) => {
          const q: Q[] = [
            {
              p: "list'e çok eleman eklense bile önceden alınan bir elemana referans neden geçerli kalır?",
              a: "Her eleman kendi düğümünde durur; ekleme diğer düğümleri taşımaz",
              w: {
                "list hiç bellek ayırmaz": "Her düğüm için bellek ayırır.",
                "Referanslar kopyalanır": "Referans aynı düğümü gösterir.",
                "Geçerli kalmaz":
                  "list'te ekleme var olan referansları bozmaz.",
              },
            },
            {
              p: "Sırayla dolaşmada vector neden çoğu zaman list'ten hızlıdır?",
              a: "Elemanlar bellekte yan yana durur; işlemci önbelleği iyi kullanılır",
              w: {
                "vector'de daha az eleman vardır":
                  "Eleman sayısı aynı olabilir.",
                "list'te for kullanılamaz": "Aralık tabanlı for çalışır.",
                "vector sıralıdır": "Sıralı olmak zorunda değildir.",
              },
            },
            {
              p: "deque'nin başından eleman silmek vector'e göre neden daha uygundur?",
              a: "deque pop_front ile sabit sürede siler; vector'de diğer elemanların kaydırılması gerekir",
              w: {
                "vector baştan silemez": "erase ile silebilir ama yavaştır.",
                "deque elemanları sıralar": "Sıralamaz.",
                "Fark yoktur": "Kaydırma maliyeti farktır.",
              },
            },
          ];
          return concept(r, "Bellek düzeni", q, "Yan yana mı, düğüm düğüm mü?");
        },
      },
    ]),
  ],
  sources: [
    ref("container/array", "std::array"),
    ref("container/deque", "std::deque"),
    ref("container/list", "std::list"),
  ],
};

/* ================= Ders: map ================= */

const MAP = ["#include <iostream>", "#include <map>", "#include <string>"];
const UMAP = [
  "#include <iostream>",
  "#include <string>",
  "#include <unordered_map>",
];
const MAP_TRACE = prog(
  [
    "std::map<std::string, int> stok;",
    'stok["kalem"] = 10;',
    'stok["silgi"] = 4;',
    'stok["kalem"] += 5;',
    'bool varMi = stok.contains("defter");',
    "for (const auto& kayit : stok) {",
    '    std::cout << kayit.first << " " << kayit.second << "\\n";',
    "}",
    'std::cout << stok.size() << " " << varMi << "\\n";',
  ],
  MAP,
);

const map: LessonContent = {
  id: "cpp.c16-map",
  topic: "cpp.C16.map",
  why: 'Bir telefon rehberinde numarayı ada göre ararız, sırasına göre değil. Bir sözlükte kelimeye göre anlamı buluruz. std::map, her değeri bir anahtarla (key) eşleştirir: rehber["Ece"] Ece\'nin numarasını verir. Böylece değeri bulmak için listenin tamamını dolaşmak gerekmez.',
  use: "Ürün koduna göre stok, öğrenci numarasına göre kayıt, kelimeye göre tekrar sayısı ve ayar adına göre değer tutmak için kullanılır.",
  intro: [
    {
      heading: "std::map",
      paragraphs: [
        "std::map<std::string, int> anahtarı string, değeri int olan bir eşlemedir. Anahtarlar benzersizdir ve map onları her zaman sıralı (küçükten büyüğe, metinlerde karakter kodu sırasıyla) tutar. Bu sıra küçük İngilizce harflerde alfabetiktir; büyük harfler küçüklerden önce, ç ve ş gibi harfler z'den sonra gelir. Her kayıt bir çifttir (std::pair): first anahtar, second değerdir.",
      ],
    },
    {
      heading: "Ekleme ve arama",
      paragraphs: [
        'stok["kalem"] = 10; anahtar yoksa ekler, varsa değeri değiştirir. stok.contains("defter") (C++20) anahtarın olup olmadığını söyler; stok.count("defter") da 0 ya da 1 döndürür. stok.at("kalem") değeri verir ve anahtar yoksa std::out_of_range fırlatır.',
        "Adım adım izleme küçük bir stok tablosu kuruyor; dolaşırken anahtarların alfabetik geldiğine dikkat et. for (const auto& kayit : stok) satırında auto, kaydın türünü (std::pair<const std::string, int>) derleyicinin belirlemesi demektir; const & ise kaydı kopyalamadan yalnız okur.",
      ],
    },
    {
      heading: "[] işlecinin yan etkisi",
      paragraphs: [
        "map[] okumak için kullanıldığında bile anahtar yoksa onu varsayılan değerle (int için 0) ekler. Yalnız bakmak istiyorsan contains, count ya da at kullan.",
      ],
      code: prog(
        [
          "std::map<std::string, int> rehber;",
          'rehber["Ece"] = 5551234;',
          'if (rehber["Can"] == 0) {',
          '    std::cout << "Can yok\\n";',
          "}",
          'std::cout << rehber.size() << "\\n";',
        ],
        MAP,
      ),
      output: ["Can yok", "2"],
    },
  ],
  details: [
    {
      heading: "std::unordered_map",
      paragraphs: [
        "std::unordered_map aynı işi karma tablosuyla (hash table) yapar: arama ortalamada sabit sürede biter, map'te ise eleman sayısının logaritmasıyla orantılıdır. Karşılığında anahtarlar sırasızdır; dolaşma sırası belirsizdir ve programdan programa değişebilir. Sıra gerekmiyorsa ve çok arama yapılıyorsa unordered_map seçilir.",
      ],
      code: prog(
        [
          "std::unordered_map<std::string, int> fiyat;",
          'fiyat["elma"] = 30;',
          'fiyat["armut"] = 45;',
          'std::cout << fiyat.at("armut") << " " << fiyat.count("muz") << "\\n";',
        ],
        UMAP,
      ),
      output: ["45 0"],
    },
    {
      heading: "Silme",
      paragraphs: [
        "erase(anahtar) kaydı siler ve silinen kayıt sayısını (0 ya da 1) döndürür.",
      ],
      code: prog(
        [
          'std::map<int, std::string> ogrenci = {{101, "Ece"}, {102, "Mert"}};',
          "std::size_t a = ogrenci.erase(102);",
          "std::size_t b = ogrenci.erase(999);",
          'std::cout << a << " " << b << " " << ogrenci.size() << "\\n";',
        ],
        MAP,
      ),
      output: ["1 0 1"],
    },
  ],
  trace: {
    code: MAP_TRACE,
    vars: ["stok.size()", "varMi", "kayit.second"],
    steps: [
      st(
        at(MAP_TRACE, "std::map<std::string, int> stok;"),
        { "stok.size()": "0" },
        [],
        "Boş eşleme.",
      ),
      st(
        at(MAP_TRACE, 'stok["kalem"] = 10;'),
        { "stok.size()": "1" },
        [],
        '"kalem" anahtarı yoktu; 10 değeriyle eklendi.',
      ),
      st(
        at(MAP_TRACE, 'stok["silgi"] = 4;'),
        { "stok.size()": "2" },
        [],
        "İkinci anahtar.",
      ),
      st(
        at(MAP_TRACE, 'stok["kalem"] += 5;'),
        { "stok.size()": "2" },
        [],
        "Anahtar zaten var: yeni kayıt eklenmedi, değer 15 oldu.",
      ),
      st(
        at(MAP_TRACE, 'bool varMi = stok.contains("defter");'),
        { "stok.size()": "2", varMi: "false" },
        [],
        'contains yalnız bakar; "defter" eklenmedi, boyut 2 kaldı.',
      ),
      st(
        at(MAP_TRACE, "for (const auto& kayit : stok) {"),
        { "kayit.second": "15" },
        [],
        'Döngü ilk kaydı aldı: anahtar sırasıyla önce "kalem".',
      ),
      st(
        at(
          MAP_TRACE,
          'std::cout << kayit.first << " " << kayit.second << "\\n";',
        ),
        {},
        ["kalem 15"],
        "Kayıt yazdırıldı: first anahtar, second değer.",
      ),
      st(
        at(MAP_TRACE, "for (const auto& kayit : stok) {"),
        { "kayit.second": "4" },
        ["kalem 15"],
        'Sıradaki kayıt "silgi" (alfabetik).',
      ),
      st(
        at(
          MAP_TRACE,
          'std::cout << kayit.first << " " << kayit.second << "\\n";',
        ),
        {},
        ["kalem 15", "silgi 4"],
        "Kayıt kalmadı; döngü biter.",
      ),
      st(
        at(MAP_TRACE, 'std::cout << stok.size() << " " << varMi << "\\n";'),
        { "stok.size()": "2", varMi: "false" },
        ["kalem 15", "silgi 4", "2 0"],
        "İki kayıt; defter yok.",
      ),
    ],
  },
  terms: [
    {
      tr: "Eşleme",
      en: "std::map",
      meaning:
        "Benzersiz anahtarları değerlerle eşleyen, anahtara göre sıralı kapsayıcı.",
    },
    {
      tr: "Anahtar",
      en: "key",
      meaning: "Değeri bulmak için kullanılan benzersiz bilgi.",
    },
    {
      tr: "Çift",
      en: "std::pair",
      meaning: "first ve second adlı iki değeri bir arada tutan tür.",
    },
    {
      tr: "Karma tablosu",
      en: "hash table",
      meaning:
        "Anahtardan hesaplanan sayıyla doğrudan konuma ulaşan yapı; unordered_map bunu kullanır.",
    },
  ],
  mistakes: [
    {
      mistake: "Var olup olmadığını öğrenmek için map[] kullanmak",
      why: "Anahtar yoksa varsayılan değerle eklenir; tablo sessizce büyür.",
      fix: "contains, count ya da at kullan.",
    },
    {
      mistake: "unordered_map'in dolaşma sırasına güvenmek",
      why: "Sıra belirtilmemiştir; derleyiciye, ekleme sırasına ve boyuta göre değişebilir.",
      fix: "Sıralı çıktı gerekiyorsa std::map kullan.",
    },
    {
      mistake: "const bir map'te [] kullanmaya çalışmak",
      why: "[] ekleme yapabildiği için const map'te yoktur; derlenmez.",
      fix: "at() kullan.",
    },
  ],
  realWorld: [
    "Depo yönetim sistemleri ürün kodundan stok miktarına bir eşleme tutar.",
    "Üniversite öğrenci sistemleri öğrenci numarasından öğrenci kaydına hızlı erişim için karma tabloları kullanır.",
  ],
  exercises: [
    generator("kolay-map", 1, "Kolay", [
      {
        name: "kelime sayma",
        make: (r, first) => {
          const pool = ["elma", "armut", "kiraz"];
          const ws = first
            ? ["elma", "kiraz", "elma"]
            : Array.from({ length: 5 }, () => pick(r, pool));
          const cnt = new Map<string, number>();
          for (const w of ws) cnt.set(w, (cnt.get(w) ?? 0) + 1);
          const keys = [...cnt.keys()].sort();
          return outEx(
            "Tekrar sayısı",
            prog(
              [
                `const std::string sepet[${ws.length}] = {"${ws.join('", "')}"};`,
                "std::map<std::string, int> sayi;",
                "for (const std::string& m : sepet) {",
                "    sayi[m]++;",
                "}",
                "for (const auto& k : sayi) {",
                '    std::cout << k.first << "=" << k.second << " ";',
                "}",
                'std::cout << "\\n";',
              ],
              MAP,
            ),
            [`${keys.map((k) => `${k}=${cnt.get(k)}`).join(" ")} `],
            [
              "sayi[m]++ anahtar yoksa 0 ile ekler, sonra 1 artırır. map anahtarları alfabetik sıralar.",
            ],
            ["Dolaşma alfabetik."],
          );
        },
      },
      {
        name: "[] yan etkisi",
        make: (r) =>
          concept(
            r,
            "map erişimi",
            [
              {
                p: 'std::map<std::string, int> m; boşken std::cout << m["x"]; sonrasında m.size() kaçtır?',
                a: "1",
                w: {
                  "0": "[] eksik anahtarı ekler.",
                  Derlenmez: "Derlenir.",
                  "std::out_of_range fırlatılır": "Bu at() için geçerlidir.",
                },
              },
              {
                p: "Anahtarın var olup olmadığını tabloyu değiştirmeden öğrenmenin C++20 yolu?",
                a: "m.contains(anahtar)",
                w: {
                  "m[anahtar] != 0": "Ekleme yapar; değer 0 da olabilir.",
                  "m.at(anahtar)": "Yoksa istisna fırlatır.",
                  "m.size()": "Belirli anahtarı söylemez.",
                },
              },
              {
                p: "std::map dolaşılırken kayıtlar hangi sırayla gelir?",
                a: "Anahtarlara göre küçükten büyüğe",
                w: {
                  "Ekleme sırasıyla": "map ekleme sırasını tutmaz.",
                  Rastgele: "Bu unordered_map için geçerlidir.",
                  "Değerlere göre": "Sıralama anahtara göredir.",
                },
              },
            ],
            "[] ekler, contains bakar.",
          ),
      },
      {
        name: "contains yaz",
        make: (r) => {
          const ara = pick(r, ["Ece", "Can"]);
          return {
            kind: "fill",
            title: "Var mı?",
            prompt: "Rehberi değiştirmeden adın kayıtlı olup olmadığına bak.",
            code: prog(
              [
                "std::map<std::string, int> rehber;",
                'rehber["Ece"] = 5551234;',
                `if (rehber.___("${ara}")) {`,
                '    std::cout << "kayitli ";',
                "}",
                'std::cout << rehber.size() << "\\n";',
              ],
              MAP,
            ),
            accept: [["contains", "count"]],
            answer: ["contains"],
            expected: [ara === "Ece" ? "kayitli 1" : "1"],
            traps: [],
            hints: ["C++20'de gelen üye fonksiyon."],
            solution: [
              `contains yalnız bakar; boyut 1 kalır.${ara === "Ece" ? " Ece kayıtlı." : ""}`,
            ],
          };
        },
      },
    ]),
    generator("orta-map", 1, "Orta", [
      {
        name: "boyut tahmini",
        make: (r) => {
          const ops = Array.from({ length: 5 }, () =>
            pick(r, ["w:a", "w:b", "r:c", "r:a", "k:d", "w:e"]),
          );
          const set = new Set<string>();
          const lines: string[] = [];
          for (const o of ops) {
            const [k, key] = o.split(":") as [string, string];
            if (k === "w") {
              set.add(key);
              lines.push(`m["${key}"] = 1;`);
            } else if (k === "r") {
              set.add(key);
              lines.push(`okunan += m["${key}"];`);
            } else lines.push(`okunan += static_cast<int>(m.count("${key}"));`);
          }
          return {
            kind: "predict",
            title: "Kaç anahtar oluştu?",
            prompt: "Program sonunda boyut kaç olur?",
            code: prog(
              [
                "std::map<std::string, int> m;",
                "int okunan = 0;",
                ...lines,
                "int boyut = static_cast<int>(m.size());",
              ],
              MAP,
            ),
            fields: [
              {
                key: "boyut",
                label: "boyut",
                answer: set.size,
                format: "signed",
              },
            ],
            traps: [
              {
                values: {
                  boyut: new Set(
                    ops.filter((o) => o.startsWith("w")).map((o) => o.slice(2)),
                  ).size,
                },
                message: "[] ile okumak da eksik anahtarı ekler.",
              },
            ],
            hints: ["count eklemez; [] ekler."],
            solution: [`Oluşan anahtarlar: ${[...set].sort().join(", ")}.`],
          };
        },
      },
      {
        name: "at ve istisna",
        make: (r) => {
          const ara = pick(r, ["elma", "armut", "muz", "kivi"]);
          const f: Record<string, number> = { elma: 30, armut: 45 };
          return outEx(
            "Fiyat sorgusu",
            prog(
              [
                "std::unordered_map<std::string, int> fiyat;",
                'fiyat["elma"] = 30;',
                'fiyat["armut"] = 45;',
                "try {",
                `    std::cout << fiyat.at("${ara}") << "\\n";`,
                "} catch (const std::out_of_range&) {",
                '    std::cout << "fiyat yok\\n";',
                "}",
                'std::cout << fiyat.size() << "\\n";',
              ],
              [...UMAP, "#include <stdexcept>"],
            ),
            [f[ara] !== undefined ? `${f[ara]}` : "fiyat yok", "2"],
            [
              f[ara] !== undefined
                ? "Anahtar var; at değeri verir."
                : "Anahtar yok; at istisna fırlatır ve tabloya ekleme yapmaz.",
            ],
            ["at hiçbir zaman ekleme yapmaz."],
          );
        },
      },
      {
        name: "sıralı not listesi",
        make: (r) => {
          const nos = [int(r, 100, 199), int(r, 100, 199), int(r, 100, 199)];
          if (new Set(nos).size < 3) nos[2] = (nos[0] as number) + 200;
          const names = pick(r, [
            ["Ada", "Bora", "Cem"],
            ["Ela", "Firat", "Gul"],
          ]);
          const pairs = nos
            .map((n, i) => [n, names[i]] as [number, string])
            .sort((a, b) => a[0] - b[0]);
          return outEx(
            "Anahtar sırası",
            prog(
              [
                "std::map<int, std::string> ogr;",
                ...nos.map((n, i) => `ogr[${n}] = "${names[i]}";`),
                "for (const auto& k : ogr) {",
                '    std::cout << k.second << " ";',
                "}",
                'std::cout << "\\n";',
              ],
              MAP,
            ),
            [`${pairs.map((p) => p[1]).join(" ")} `],
            [
              `Anahtarlar (numaralar) küçükten büyüğe: ${pairs.map((p) => p[0]).join(", ")}.`,
            ],
            ["Ekleme sırası önemli değil."],
          );
        },
      },
    ]),
    generator("zor-map", 1, "Zor", [
      {
        name: "map mi unordered_map mı",
        make: (r) => {
          const q: Q[] = [
            {
              p: "Rapor, ürünleri kod sırasıyla listelemeli. Hangisi?",
              a: "std::map",
              w: {
                "std::unordered_map": "Dolaşma sırası belirsizdir.",
                "std::vector<int>": "Kodla değere eşleme yapmaz.",
                "Fark etmez": "Sıra gerektiği için fark eder.",
              },
            },
            {
              p: "Milyonlarca aramanın yapıldığı, sıranın önemsiz olduğu bir önbellek için hangisi genelde daha hızlıdır?",
              a: "std::unordered_map",
              w: {
                "std::map":
                  "Arama logaritmik; karma tablosu ortalamada sabit süre.",
                "std::list": "Arama doğrusal.",
                "std::deque": "Anahtarla arama yapmaz.",
              },
            },
            {
              p: "std::map'te aynı anahtar iki kez eklenirse?",
              a: "Tek kayıt kalır; [] ile atama değeri değiştirir",
              w: {
                "İki kayıt olur": "Anahtarlar benzersizdir.",
                "Derleme hatası": "Çalışma sırasında olur ve hata değildir.",
                "İstisna fırlatılır": "[] atama yapar.",
              },
            },
          ];
          return concept(r, "Doğru eşleme", q, "Sıra gerekli mi?");
        },
      },
      {
        name: "harf notları",
        make: (r) => {
          const ns = Array.from({ length: 6 }, () => int(r, 30, 100));
          const harf = (n: number) =>
            n >= 85 ? "A" : n >= 70 ? "B" : n >= 50 ? "C" : "F";
          const cnt = new Map<string, number>();
          for (const n of ns) cnt.set(harf(n), (cnt.get(harf(n)) ?? 0) + 1);
          const ks = [...cnt.keys()].sort();
          return outEx(
            "Harf dağılımı",
            prog(
              [
                `const int puan[6] = {${ns.join(", ")}};`,
                "std::map<char, int> dagilim;",
                "for (int p : puan) {",
                "    char h = 'F';",
                "    if (p >= 85) {",
                "        h = 'A';",
                "    } else if (p >= 70) {",
                "        h = 'B';",
                "    } else if (p >= 50) {",
                "        h = 'C';",
                "    }",
                "    dagilim[h]++;",
                "}",
                "for (const auto& k : dagilim) {",
                '    std::cout << k.first << ":" << k.second << " ";',
                "}",
                'std::cout << "\\n";',
              ],
              MAP,
            ),
            [`${ks.map((k) => `${k}:${cnt.get(k)}`).join(" ")} `],
            [
              "Yalnız gerçekten görülen harfler anahtar olur; char anahtarlar A, B, C, F sırasıyla gelir.",
            ],
            [`Puanlar: ${ns.join(", ")}.`],
          );
        },
      },
      {
        name: "erase",
        make: (r) => {
          const sil = [
            pick(r, [101, 102, 103, 999]),
            pick(r, [101, 102, 103, 998]),
          ];
          const keys = new Set([101, 102, 103]);
          const ret = sil.map((k) => (keys.delete(k) ? 1 : 0));
          return {
            kind: "predict",
            title: "Silinen kayıtlar",
            prompt: "Program sonunda silinen ve kalan kaç olur?",
            code: prog(
              [
                'std::map<int, std::string> ogr = {{101, "Ece"}, {102, "Mert"}, {103, "Ada"}};',
                "int silinen = 0;",
                `silinen += static_cast<int>(ogr.erase(${sil[0]}));`,
                `silinen += static_cast<int>(ogr.erase(${sil[1]}));`,
                "int kalan = static_cast<int>(ogr.size());",
              ],
              MAP,
            ),
            fields: [
              {
                key: "silinen",
                label: "silinen",
                answer: (ret[0] as number) + (ret[1] as number),
                format: "signed",
              },
              {
                key: "kalan",
                label: "kalan",
                answer: keys.size,
                format: "signed",
              },
            ],
            traps: [],
            hints: ["erase olmayan anahtar için 0 döndürür."],
            solution: [
              `erase(${sil[0]}) → ${ret[0]}, erase(${sil[1]}) → ${ret[1]}. Kalan ${keys.size}.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("container/map", "std::map"),
    ref("container/unordered_map", "std::unordered_map"),
  ],
};

/* ================= Ders: set ve diğer kapsayıcılar ================= */

const SET = ["#include <iostream>", "#include <set>"];
const STK = ["#include <iostream>", "#include <stack>", "#include <string>"];
const QUE = ["#include <iostream>", "#include <queue>", "#include <string>"];
const SET_TRACE = prog(
  [
    "std::set<int> s;",
    "s.insert(5);",
    "s.insert(3);",
    "s.insert(5);",
    "s.insert(1);",
    "for (int x : s) {",
    '    std::cout << x << " ";',
    "}",
    'std::cout << s.size() << "\\n";',
  ],
  SET,
);

const setLesson: LessonContent = {
  id: "cpp.c16-set",
  topic: "cpp.C16.set",
  why: "Bir etkinliğe kayıt olan öğrenci numaralarında tekrar istemeyiz; bir bekleme sırasında ilk gelen ilk hizmet almalıdır; geri al (undo) özelliğinde en son yapılan iş ilk geri alınır. std::set, std::stack ve std::queue bu kuralları kapsayıcının kendisine taşır; kural kodun her yerinde ayrıca denetlenmez.",
  use: "Benzersiz ziyaretçiler ya da etiketler için set, banka ve çağrı merkezi sıraları için queue, metin düzenleyicilerdeki geri al ve parantez denetimi için stack kullanılır.",
  intro: [
    {
      heading: "std::set",
      paragraphs: [
        "std::set her değeri en fazla bir kez ve sıralı tutar. insert var olan bir değeri ikinci kez eklemez. contains (C++20) ya da count ile üyelik denetlenir. std::unordered_set aynı işi sırasız ve ortalamada daha hızlı yapar.",
        "Adım adım izleme 5'i iki kez eklemeye çalışıyor.",
      ],
    },
    {
      heading: "std::stack",
      paragraphs: [
        "std::stack son giren ilk çıkar (LIFO, last in first out) kuralıyla çalışır: push üste koyar, top üsttekini gösterir, pop üsttekini siler. Tabak yığını gibi düşünülebilir.",
      ],
      code: prog(
        [
          "std::stack<std::string> geriAl;",
          'geriAl.push("yaz");',
          'geriAl.push("sil");',
          'geriAl.push("kalin");',
          'std::cout << geriAl.top() << " ";',
          "geriAl.pop();",
          'std::cout << geriAl.top() << " " << geriAl.size() << "\\n";',
        ],
        STK,
      ),
      output: ["kalin sil 2"],
    },
    {
      heading: "std::queue",
      paragraphs: [
        "std::queue ilk giren ilk çıkar (FIFO, first in first out) kuralıyla çalışır: push sona ekler, front öndekini gösterir, pop öndekini siler. Gişe sırası gibidir.",
      ],
      code: prog(
        [
          "std::queue<std::string> sira;",
          'sira.push("Ece");',
          'sira.push("Mert");',
          'sira.push("Ada");',
          'std::cout << sira.front() << " ";',
          "sira.pop();",
          'std::cout << sira.front() << " " << sira.size() << "\\n";',
        ],
        QUE,
      ),
      output: ["Ece Mert 2"],
    },
  ],
  details: [
    {
      heading: "Kapsayıcı seçimi",
      paragraphs: [
        "stack ve queue aslında başka bir kapsayıcının (varsayılan olarak deque) üzerine kurulmuş sarmalayıcılardır (container adaptor); yalnız kurala uyan işlemleri açarlar. Aşağıdaki tablo bu modüldeki seçimleri özetler.",
      ],
      table: {
        head: ["Gereksinim", "Kapsayıcı"],
        rows: [
          ["Sıralı liste, indisle erişim", "std::vector"],
          ["Sabit boyut", "std::array"],
          ["İki uçtan ekleme ve silme", "std::deque"],
          ["Anahtara göre değer, sıralı", "std::map"],
          ["Anahtara göre değer, en hızlı arama", "std::unordered_map"],
          ["Benzersiz değerler", "std::set / std::unordered_set"],
          ["Son giren ilk çıkar", "std::stack"],
          ["İlk giren ilk çıkar", "std::queue"],
        ],
      },
    },
    {
      heading: "stack'te dolaşma yok",
      paragraphs: [
        "stack yalnız üstteki elemanı gösterir; aralık tabanlı for ile dolaşılamaz. Bu kısıt bilinçlidir: kural bozulmasın diye.",
      ],
      code: prog(
        [
          "std::stack<int> y;",
          "y.push(1);",
          "for (int x : y) {",
          '    std::cout << x << "\\n";',
          "}",
        ],
        STK,
      ),
      compileError: true,
    },
  ],
  trace: {
    code: SET_TRACE,
    vars: ["s.size()", "s.contains(5)"],
    steps: [
      st(
        at(SET_TRACE, "std::set<int> s;"),
        { "s.size()": "0", "s.contains(5)": "false" },
        [],
        "Boş küme.",
      ),
      st(
        at(SET_TRACE, "s.insert(5);"),
        { "s.size()": "1", "s.contains(5)": "true" },
        [],
        "5 eklendi.",
      ),
      st(
        at(SET_TRACE, "s.insert(3);"),
        { "s.size()": "2" },
        [],
        "3 eklendi; küme kendini sıralı tutar: {3, 5}.",
      ),
      st(
        at(SET_TRACE, "s.insert(5);", 1),
        { "s.size()": "2" },
        [],
        "5 zaten var: hiçbir şey değişmedi, boyut 2 kaldı.",
      ),
      st(at(SET_TRACE, "s.insert(1);"), { "s.size()": "3" }, [], "{1, 3, 5}."),
      st(
        at(SET_TRACE, 'std::cout << s.size() << "\\n";'),
        { "s.size()": "3" },
        ["1 3 5 3"],
        "Dolaşma küçükten büyüğe; dört eklemeden üç eleman kaldı.",
      ),
    ],
  },
  terms: [
    {
      tr: "Küme",
      en: "std::set",
      meaning: "Benzersiz değerleri sıralı tutan kapsayıcı.",
    },
    {
      tr: "Yığın",
      en: "std::stack",
      meaning: "Son giren ilk çıkar (LIFO) kuralıyla çalışan sarmalayıcı.",
    },
    {
      tr: "Kuyruk",
      en: "std::queue",
      meaning: "İlk giren ilk çıkar (FIFO) kuralıyla çalışan sarmalayıcı.",
    },
    {
      tr: "Kapsayıcı sarmalayıcı",
      en: "container adaptor",
      meaning:
        "Başka bir kapsayıcının üzerine kurulan, işlemleri kısıtlayan tür.",
    },
  ],
  mistakes: [
    {
      mistake: "Boş stack'te top() ya da pop() çağırmak",
      why: "Tanımsız davranıştır.",
      fix: "Önce empty() ile denetle.",
    },
    {
      mistake: "pop()'un sildiği değeri döndürdüğünü sanmak",
      why: "stack ve queue'da pop() void'dir; değer top()/front() ile önceden okunmalıdır.",
      fix: "int x = y.top(); y.pop();",
    },
    {
      mistake:
        "Tekrar kaydını önlemek için vector'de her eklemede tüm listeyi aramak",
      why: "Kod uzar ve büyük listelerde yavaşlar.",
      fix: "std::set ya da std::unordered_set kullan.",
    },
  ],
  realWorld: [
    "Metin düzenleyicilerin geri al özelliği, yapılan işlemleri bir yığında tutar.",
    "Çağrı merkezi yazılımları bekleyen aramaları bir kuyrukta sırayla operatörlere dağıtır.",
  ],
  exercises: [
    generator("kolay-set", 1, "Kolay", [
      {
        name: "tekrarsız",
        make: (r, first) => {
          const xs = first
            ? [4, 2, 4, 9, 2]
            : Array.from({ length: 6 }, () => int(r, 1, 9));
          const u = [...new Set(xs)].sort((a, b) => a - b);
          return outEx(
            "Benzersiz değerler",
            prog(
              [
                `const int ziyaret[${xs.length}] = {${xs.join(", ")}};`,
                "std::set<int> tekil;",
                "for (int z : ziyaret) {",
                "    tekil.insert(z);",
                "}",
                "for (int x : tekil) {",
                '    std::cout << x << " ";',
                "}",
                'std::cout << tekil.size() << "\\n";',
              ],
              SET,
            ),
            [`${u.join(" ")} ${u.length}`],
            ["set tekrarları eklemez ve küçükten büyüğe sıralar."],
            ["Tekrarları at, sırala."],
          );
        },
      },
      {
        name: "LIFO FIFO",
        make: (r) =>
          concept(
            r,
            "Kurallar",
            [
              {
                p: "1, 2, 3 sırasıyla push edilen bir std::stack'te top() nedir?",
                a: "3",
                w: {
                  "1": "stack'te son giren üsttedir.",
                  "2": "Ortadaki üstte değildir.",
                  Hepsi: "top tek eleman gösterir.",
                },
              },
              {
                p: "1, 2, 3 sırasıyla push edilen bir std::queue'da front() nedir?",
                a: "1",
                w: {
                  "3": "queue'da ilk giren öndedir.",
                  "2": "Ortadaki önde değildir.",
                  Boş: "Üç eleman var.",
                },
              },
              {
                p: "std::stack<int> y; için y.pop() ne döndürür?",
                a: "Hiçbir şey (void); değer önce top() ile okunur",
                w: {
                  "Silinen değeri": "pop void'dir.",
                  "Kalan eleman sayısını": "size() bunu verir.",
                  "true/false": "void'dir.",
                },
              },
            ],
            "Stack: tabak yığını, queue: gişe sırası.",
          ),
      },
      {
        name: "insert yaz",
        make: (r) => {
          const a = int(r, 1, 9);
          const dup = r() < 0.5;
          const b = dup ? a : a + 10;
          return {
            kind: "fill",
            title: "Kümeye ekle",
            prompt: "b'yi kümeye ekle.",
            code: prog(
              [
                `std::set<int> s = {${a}};`,
                `s.___(${b});`,
                'std::cout << s.size() << "\\n";',
              ],
              SET,
            ),
            accept: [["insert", "emplace"]],
            answer: ["insert"],
            expected: [dup ? "1" : "2"],
            traps: [
              {
                blank: 0,
                values: ["push_back"],
                message:
                  "set'te sıra kapsayıcı tarafından belirlenir; push_back yoktur, insert kullanılır.",
              },
            ],
            hints: ["insert"],
            solution: [
              dup ? `${b} zaten kümede; boyut 1 kalır.` : `${b} yeni; boyut 2.`,
            ],
          };
        },
      },
    ]),
    generator("orta-set", 1, "Orta", [
      {
        name: "ters çevir",
        make: (r) => {
          const w = pick(r, ["kitap", "radar", "masa", "PraxByte", "kalem"]);
          return outEx(
            "Yığınla tersine",
            prog(
              [
                `std::string kelime = "${w}";`,
                "std::stack<char> y;",
                "for (char c : kelime) {",
                "    y.push(c);",
                "}",
                "std::string ters;",
                "while (!y.empty()) {",
                "    ters += y.top();",
                "    y.pop();",
                "}",
                'std::cout << ters << "\\n";',
              ],
              STK,
            ),
            [[...w].reverse().join("")],
            [
              "Harfler sırayla yığına kondu; son konan ilk çıktığı için kelime tersine döndü.",
            ],
            ["LIFO."],
          );
        },
      },
      {
        name: "gişe sırası",
        make: (r) => {
          const names = pick(r, [
            ["Ece", "Mert", "Ada", "Can"],
            ["Zeynep", "Kerem", "Deniz", "Bora"],
          ]);
          const k = int(r, 1, 3);
          const yeni = pick(r, ["Elif", "Arda"]);
          const q = [...names.slice(k), yeni];
          return outEx(
            "Kuyruk",
            prog(
              [
                "std::queue<std::string> sira;",
                ...names.map((n) => `sira.push("${n}");`),
                `for (int i = 0; i < ${k}; i++) {`,
                "    sira.pop();",
                "}",
                `sira.push("${yeni}");`,
                'std::cout << sira.front() << " " << sira.back() << " " << sira.size() << "\\n";',
              ],
              QUE,
            ),
            [`${q[0]} ${yeni} ${q.length}`],
            [`İlk ${k} kişi hizmet aldı (önden çıktı); ${yeni} sona eklendi.`],
            ["pop öndekini siler."],
          );
        },
      },
      {
        name: "farklı ziyaretçi",
        make: (r) => {
          const xs = Array.from({ length: 8 }, () => int(r, 100, 106));
          return {
            kind: "predict",
            title: "Benzersiz kullanıcı",
            prompt: "Program sonunda farkli ve tekrar kaç olur?",
            code: prog(
              [
                `const int giris[8] = {${xs.join(", ")}};`,
                "std::unordered_set<int> gorulen;",
                "int tekrar = 0;",
                "for (int id : giris) {",
                "    if (gorulen.contains(id)) {",
                "        tekrar++;",
                "    } else {",
                "        gorulen.insert(id);",
                "    }",
                "}",
                "int farkli = static_cast<int>(gorulen.size());",
              ],
              ["#include <iostream>", "#include <unordered_set>"],
            ),
            fields: [
              {
                key: "farkli",
                label: "farkli",
                answer: new Set(xs).size,
                format: "signed",
              },
              {
                key: "tekrar",
                label: "tekrar",
                answer: 8 - new Set(xs).size,
                format: "signed",
              },
            ],
            traps: [],
            hints: ["Her kimlik ilk görüldüğünde eklenir."],
            solution: [
              `Girişler: ${xs.join(", ")}. Farklı ${new Set(xs).size}, tekrar ${8 - new Set(xs).size}.`,
            ],
          };
        },
      },
    ]),
    generator("zor-set", 1, "Zor", [
      {
        name: "parantez denetimi",
        make: (r) => {
          const s = pick(r, [
            "(a[b]{c})",
            "(a[b)]",
            "{[()]}",
            "((x)",
            "[x]{y}(z)",
            "}{",
          ]);
          const pairs: Record<string, string> = {
            ")": "(",
            "]": "[",
            "}": "{",
          };
          const stack: string[] = [];
          let ok = true;
          for (const c of s) {
            if ("([{".includes(c)) stack.push(c);
            else if (pairs[c]) {
              if (stack.pop() !== pairs[c]) ok = false;
            }
          }
          if (stack.length) ok = false;
          return outEx(
            "Dengeli mi?",
            prog(
              [
                `std::string ifade = "${s}";`,
                "std::stack<char> y;",
                "bool dengeli = true;",
                "for (char c : ifade) {",
                "    if (c == '(' || c == '[' || c == '{') {",
                "        y.push(c);",
                "    } else if (c == ')' || c == ']' || c == '}') {",
                "        char bekle = c == ')' ? '(' : c == ']' ? '[' : '{';",
                "        if (y.empty() || y.top() != bekle) {",
                "            dengeli = false;",
                "        } else {",
                "            y.pop();",
                "        }",
                "    }",
                "}",
                "if (!y.empty()) {",
                "    dengeli = false;",
                "}",
                'std::cout << (dengeli ? "dengeli" : "hatali") << "\\n";',
              ],
              STK,
            ),
            [ok ? "dengeli" : "hatali"],
            [
              "Her açılış yığına konur; her kapanış üstteki açılışla eşleşmelidir. Sonunda yığın boş kalmalıdır.",
            ],
            [`İfade: ${s}`],
          );
        },
      },
      {
        name: "sırayla hizmet",
        make: (r) => {
          const is = [int(r, 2, 6), int(r, 2, 6), int(r, 2, 6)];
          const dilim = int(r, 2, 3);
          const q = is.map((x, i) => [i, x] as [number, number]);
          const done: string[] = [];
          let t = 0;
          while (q.length) {
            const [id, rem] = q.shift() as [number, number];
            const u = Math.min(dilim, rem);
            t += u;
            if (rem - u > 0) q.push([id, rem - u]);
            else done.push(`${id}@${t}`);
          }
          return outEx(
            "Zaman dilimli kuyruk",
            prog(
              [
                `int kalan[3] = {${is.join(", ")}};`,
                "std::queue<int> sira;",
                "for (int i = 0; i < 3; i++) {",
                "    sira.push(i);",
                "}",
                "int zaman = 0;",
                "while (!sira.empty()) {",
                "    int id = sira.front();",
                "    sira.pop();",
                `    int calis = kalan[id] < ${dilim} ? kalan[id] : ${dilim};`,
                "    kalan[id] -= calis;",
                "    zaman += calis;",
                "    if (kalan[id] > 0) {",
                "        sira.push(id);",
                "    } else {",
                '        std::cout << id << "@" << zaman << " ";',
                "    }",
                "}",
                'std::cout << "\\n";',
              ],
              QUE,
            ),
            [`${done.join(" ")} `],
            [
              "Her iş en fazla dilim kadar çalışır; bitmezse kuyruğun sonuna döner.",
            ],
            [`Dilim ${dilim}, iş süreleri ${is.join(", ")}.`],
          );
        },
      },
      {
        name: "seçim",
        make: (r) => {
          const q: Q[] = [
            {
              p: 'Bir web tarayıcısının "geri" düğmesi için ziyaret edilen sayfalar hangi kapsayıcıda tutulmalı?',
              a: "std::stack",
              w: {
                "std::queue":
                  "Geri gelince en son sayfaya dönülür; LIFO gerekir.",
                "std::set": "Sıra ve tekrar önemlidir.",
                "std::map": "Anahtar gerekmez.",
              },
            },
            {
              p: "Bir yazıcıya gönderilen belgeler geliş sırasıyla basılacak. Hangisi?",
              a: "std::queue",
              w: {
                "std::stack": "En son gelen önce basılırdı.",
                "std::set":
                  "Aynı belge iki kez gönderilebilir ve sıra kaybolur.",
                "std::array": "Belge sayısı değişir.",
              },
            },
            {
              p: "Bir etkinliğe katılan farklı öğrenci numaralarının sayısı isteniyor. Hangisi?",
              a: "std::set ya da std::unordered_set",
              w: {
                "std::stack": "Tekrarları ayıklamaz.",
                "std::queue": "Tekrarları ayıklamaz.",
                "std::deque": "Tekrarları ayıklamaz.",
              },
            },
          ];
          return concept(
            r,
            "Kapsayıcı seçimi",
            q,
            "Kural: tekrar yok mu, LIFO mu, FIFO mu?",
          );
        },
      },
    ]),
  ],
  sources: [
    ref("container/set", "std::set"),
    ref("container/stack", "std::stack"),
    ref("container/queue", "std::queue"),
    ref("container", "Kapsayıcılar kütüphanesi"),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [vector.id]: vector,
  [arrayDequeList.id]: arrayDequeList,
  [map.id]: map,
  [setLesson.id]: setLesson,
  [oncelikliKuyruk.id]: oncelikliKuyruk,
};
