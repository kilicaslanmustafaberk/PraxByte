/**
 * C13 Kalıtım ve çok biçimlilik (0.7.1D): kalıtım, sanal fonksiyonlar, soyut sınıflar.
 * Kurulum ve yıkım sırası program çıktısıyla ölçülür. Taban pointer'ı üzerinden sanal olmayan
 * destructor ile silme tanımsız davranış olduğundan yalnız çalıştırılmayan parça olarak gösterilir.
 */
import type { LessonContent, TraceStep } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import type { Q } from "./common.ts";
import {
  at,
  choice,
  concept,
  core,
  fprog,
  outEx,
  ref,
  STR,
  st,
} from "./common.ts";

/* ================= Ders: Kalıtım ================= */

const ARAC = [
  "class Arac {",
  "public:",
  "    std::string plaka;",
  "",
  "    Arac(const std::string& p) : plaka(p) {",
  '        std::cout << "Arac kuruldu\\n";',
  "    }",
  "",
  "    ~Arac() {",
  '        std::cout << "Arac yikildi\\n";',
  "    }",
  "};",
  "",
  "class Otomobil : public Arac {",
  "public:",
  "    int koltuk;",
  "",
  "    Otomobil(const std::string& p, int k) : Arac(p), koltuk(k) {",
  '        std::cout << "Otomobil kuruldu\\n";',
  "    }",
  "",
  "    ~Otomobil() {",
  '        std::cout << "Otomobil yikildi\\n";',
  "    }",
  "};",
];

const KAL_TRACE = fprog(
  ARAC,
  [
    'Otomobil o("34AB12", 5);',
    'std::cout << o.plaka << " " << o.koltuk << "\\n";',
  ],
  STR,
);

const kalSteps = (): TraceStep[] => {
  const c = KAL_TRACE;
  const o1 = ["Arac kuruldu"];
  const o2 = [...o1, "Otomobil kuruldu"];
  const o3 = [...o2, "34AB12 5"];
  const o4 = [...o3, "Otomobil yikildi"];
  return [
    st(
      null,
      {},
      [],
      "Otomobil bir Arac'tır: plaka üyesini Arac'tan devralır, koltuk üyesini kendisi ekler. Kurucu ve yıkıcılar ne zaman çalıştıklarını ekrana yazar.",
    ),
    st(
      at(c, 'std::cout << "Arac kuruldu\\n";'),
      { plaka: '"34AB12"' },
      o1,
      "Otomobil oluşturulurken önce taban sınıf (Arac) kurulur. Başlatma listesindeki Arac(p) bu kurucuyu çağırır.",
    ),
    st(
      at(c, 'std::cout << "Otomobil kuruldu\\n";'),
      { plaka: '"34AB12"', koltuk: "5" },
      o2,
      "Taban hazır olduktan sonra türetilmiş sınıfın üyeleri kurulur ve gövdesi çalışır.",
    ),
    st(
      at(c, 'Otomobil o("34AB12", 5);'),
      { "o.plaka": '"34AB12"', "o.koltuk": "5" },
      o2,
      "Nesne tamamlandı. o.plaka, Arac'tan devralınan üyedir.",
    ),
    st(
      at(c, 'std::cout << o.plaka << " " << o.koltuk << "\\n";'),
      { "o.koltuk": "5" },
      o3,
      "İki üye de aynı nesnede.",
    ),
    st(
      at(c, 'std::cout << "Otomobil yikildi\\n";'),
      { koltuk: "5" },
      o4,
      "main biterken yıkım ters sırada başlar: önce türetilmiş sınıfın yıkıcısı.",
    ),
    st(
      at(c, 'std::cout << "Arac yikildi\\n";'),
      { plaka: '"34AB12"' },
      [...o4, "Arac yikildi"],
      "Sonra taban sınıfın yıkıcısı. Kurulum: taban → türetilmiş; yıkım: türetilmiş → taban.",
    ),
  ];
};

const kalitim: LessonContent = {
  id: "cpp.c13-kalitim",
  topic: "cpp.C13.kalitim",
  why: "Bir araç kiralama sisteminde otomobil, kamyonet ve motosikletin hepsinin plakası ve günlük ücreti vardır; her birinin kendine özgü bilgileri de vardır. Ortak bilgiyi her sınıfta yeniden yazmak tekrar ve tutarsızlık demektir. Kalıtım, ortak kısmı bir taban sınıfta toplar ve diğer sınıfların onu devralmasını sağlar.",
  use: 'Araç türleri, çalışan türleri (memur, mühendis, yönetici), banka hesabı türleri (vadesiz, vadeli) ve e-ticaret ürün türleri gibi "X bir Y\'dir" ilişkisi olan modellerde kullanılır.',
  intro: [
    {
      heading: "Taban ve türetilmiş sınıf",
      paragraphs: [
        "class Otomobil : public Arac { ... }; satırı, Otomobil'in Arac'tan türetildiğini söyler. Arac taban sınıf (base class), Otomobil türetilmiş sınıftır (derived class). Otomobil nesnesi Arac'ın bütün üyelerini içerir ve kendi üyelerini ekler.",
        'Kalıtımın sorusu şudur: "Otomobil bir Arac mıdır?" Cevap evetse kalıtım uygundur. public kalıtım bu "bir ... dır" (is-a) ilişkisini ifade eder.',
      ],
      code: fprog(
        [
          "class Hesap {",
          "public:",
          "    int bakiye = 0;",
          "",
          "    void yatir(int t) {",
          "        bakiye += t;",
          "    }",
          "};",
          "",
          "class VadeliHesap : public Hesap {",
          "public:",
          "    int faizOrani = 0;",
          "};",
        ],
        [
          "VadeliHesap v;",
          "v.yatir(1000);",
          "v.faizOrani = 40;",
          'std::cout << v.bakiye << " " << v.faizOrani << "\\n";',
        ],
      ),
      output: ["1000 40"],
    },
    {
      heading: "Kurulum sırası",
      paragraphs: [
        "Türetilmiş nesne oluşturulurken önce taban kısmı kurulur, sonra türetilmiş sınıfın üyeleri, en son türetilmiş kurucunun gövdesi çalışır. Taban sınıfın parametreli kurucusu varsa türetilmiş kurucunun başlatma listesinde çağrılır: Otomobil(...) : Arac(p), koltuk(k).",
        "Yıkım tam tersi sırayla olur. Adım adım izleme bu sırayı ekran çıktısıyla gösteriyor.",
      ],
    },
    {
      heading: "protected",
      paragraphs: [
        "private üyelere türetilmiş sınıf bile erişemez. protected üyeler dışarıya kapalıdır ama türetilmiş sınıflar erişebilir. Yine de dikkatli kullanılmalıdır: protected veri, taban sınıfın kuralını türetilmiş sınıfların bozmasına izin verir. Çoğu zaman veriyi private tutup protected ya da public fonksiyonlar sunmak daha güvenlidir.",
      ],
      table: {
        head: ["Erişim", "Sınıfın kendisi", "Türetilmiş sınıf", "Dışarısı"],
        rows: [
          ["public", "Evet", "Evet", "Evet"],
          ["protected", "Evet", "Evet", "Hayır"],
          ["private", "Evet", "Hayır", "Hayır"],
        ],
      },
    },
  ],
  details: [
    {
      heading: "Ne zaman kalıtım, ne zaman bileşim?",
      paragraphs: [
        'Kalıtım "bir ... dır" (is-a), bileşim (composition) "bir ... vardır" (has-a) ilişkisidir. Otomobil bir araçtır: kalıtım. Otomobilin bir motoru vardır: bileşim, yani Motor türünde bir üye. Yalnız kodu yeniden kullanmak için kalıtım seçmek yanlış ilişkiler kurar; şüphede bileşimi tercih et.',
      ],
      code: fprog(
        [
          "class Motor {",
          "public:",
          "    int beygir = 0;",
          "};",
          "",
          "class Kamyon {",
          "public:",
          "    Motor motor;",
          "    int yuk = 0;",
          "};",
        ],
        [
          "Kamyon k;",
          "k.motor.beygir = 450;",
          "k.yuk = 18;",
          'std::cout << k.motor.beygir << " " << k.yuk << "\\n";',
        ],
      ),
      output: ["450 18"],
    },
    {
      heading: "Taban sınıfın private üyesine erişilemez",
      paragraphs: [
        "Aşağıdaki program derlenmez: bakiye Hesap'ta private olduğu için VadeliHesap onu doğrudan değiştiremez.",
      ],
      code: fprog(
        [
          "class Hesap {",
          "private:",
          "    int bakiye = 0;",
          "};",
          "",
          "class VadeliHesap : public Hesap {",
          "public:",
          "    void faizEkle() {",
          "        bakiye += 10;",
          "    }",
          "};",
        ],
        ["VadeliHesap v;", "v.faizEkle();", 'std::cout << "olmaz\\n";'],
      ),
      compileError: true,
    },
  ],
  trace: {
    code: KAL_TRACE,
    vars: ["plaka", "koltuk", "o.plaka", "o.koltuk"],
    steps: kalSteps(),
  },
  terms: [
    {
      tr: "Kalıtım",
      en: "inheritance",
      meaning: "Bir sınıfın başka bir sınıfın üyelerini devralması.",
    },
    {
      tr: "Taban sınıf",
      en: "base class",
      meaning: "Üyeleri devralınan sınıf.",
    },
    {
      tr: "Türetilmiş sınıf",
      en: "derived class",
      meaning: "Taban sınıftan devralan sınıf.",
    },
    {
      tr: "Korumalı erişim",
      en: "protected",
      meaning:
        "Yalnız sınıfın kendisi ve türetilmiş sınıflar için açık erişim.",
    },
    {
      tr: "Bileşim",
      en: "composition",
      meaning: "Bir sınıfın başka bir sınıf türünde üye taşıması (has-a).",
    },
  ],
  mistakes: [
    {
      mistake: "Yalnız kod paylaşmak için kalıtım kullanmak",
      why: '"Yığın bir listedir" gibi yanlış is-a ilişkileri, taban sınıfın her işlemini türetilmiş sınıfa da açar.',
      fix: '"bir ... vardır" ilişkisi için bileşim kullan.',
    },
    {
      mistake: "Taban sınıfın kurucusunu çağırmayı unutmak",
      why: "Taban sınıfın varsayılan kurucusu yoksa türetilmiş kurucu derlenmez.",
      fix: "Başlatma listesinde Taban(...) çağır.",
    },
    {
      mistake: "Kurulum sırasını ters düşünmek",
      why: "Türetilmiş kurucunun gövdesi çalışırken taban zaten hazırdır; yıkımda ise türetilmiş kısım önce gider.",
      fix: "Kurulum taban → türetilmiş, yıkım türetilmiş → taban.",
    },
  ],
  realWorld: [
    "Araç kiralama sistemlerinde Otomobil, Kamyonet ve Motosiklet ortak Arac sınıfından türetilir.",
    "Üniversite sistemlerinde LisansOgrencisi ve YuksekLisansOgrencisi ortak Ogrenci sınıfını devralır.",
  ],
  exercises: [
    generator("kolay-kalitim", 1, "Kolay", [
      {
        name: "devralınan üye",
        make: (r, first) => {
          const a = first ? 100 : int(r, 1, 50) * 10;
          const b = first ? 50 : int(r, 1, 20) * 10;
          return {
            kind: "predict",
            title: "Taban üye",
            prompt: "Program sonunda v.bakiye kaç olur?",
            code: fprog(
              [
                "class Hesap {",
                "public:",
                "    int bakiye = 0;",
                "",
                "    void yatir(int t) {",
                "        bakiye += t;",
                "    }",
                "};",
                "",
                "class Vadeli : public Hesap {",
                "public:",
                "    int vade = 30;",
                "};",
              ],
              ["Vadeli v;", `v.yatir(${a});`, `v.yatir(${b});`],
            ),
            fields: [
              {
                key: "v.bakiye",
                label: "v.bakiye",
                answer: a + b,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { "v.bakiye": 0 },
                message:
                  "Vadeli, yatir fonksiyonunu ve bakiye üyesini Hesap'tan devralır.",
              },
            ],
            hints: ["Türetilmiş nesne taban sınıfın üyelerini içerir."],
            solution: [`${a} + ${b} = ${a + b}.`],
          };
        },
      },
      {
        name: "is-a mı has-a mı",
        make: (r) => {
          const items = [
            { p: "Kamyon ve Arac", a: "Kalıtım: kamyon bir araçtır" },
            { p: "Kamyon ve Motor", a: "Bileşim: kamyonun bir motoru vardır" },
            { p: "Yonetici ve Calisan", a: "Kalıtım: yönetici bir çalışandır" },
            {
              p: "Kutuphane ve Kitap",
              a: "Bileşim: kütüphanenin kitapları vardır",
            },
            {
              p: "VadeliHesap ve Hesap",
              a: "Kalıtım: vadeli hesap bir hesaptır",
            },
          ];
          const it = pick(r, items);
          const opposite = it.a.startsWith("Kalıtım")
            ? `Bileşim: ${it.p.split(" ve ")[0]} içinde bir üye olarak tutulur`
            : `Kalıtım: ${it.p.split(" ve ")[0]} türetilir`;
          return {
            kind: "choice",
            title: "İlişkiyi seç",
            prompt: `${it.p} arasındaki ilişki nasıl modellenmeli?`,
            code: [],
            questions: [
              choice(r, "İlişki", it.a, {
                [opposite]: '"bir ... dır" mı, "bir ... vardır" mı diye sor.',
                "İlişki kurulmaz": "İki kavram açıkça ilişkili.",
              }),
            ],
            hints: ['"X bir Y midir?" sorusunu sor.'],
            solution: [it.a],
          };
        },
      },
      {
        name: "kurulum sırası",
        make: (r) => {
          const n = pick(r, [
            ["Canli", "Hayvan", "Kedi"],
            ["Urun", "Elektronik", "Telefon"],
            ["Kisi", "Calisan", "Muhendis"],
          ]);
          return outEx(
            "Üç katmanlı kalıtım",
            fprog(
              [
                `class ${n[0]} {`,
                "public:",
                `    ${n[0]}() {`,
                `        std::cout << "${n[0]} ";`,
                "    }",
                `    ~${n[0]}() {`,
                `        std::cout << "~${n[0]} ";`,
                "    }",
                "};",
                "",
                `class ${n[1]} : public ${n[0]} {`,
                "public:",
                `    ${n[1]}() {`,
                `        std::cout << "${n[1]} ";`,
                "    }",
                `    ~${n[1]}() {`,
                `        std::cout << "~${n[1]} ";`,
                "    }",
                "};",
                "",
                `class ${n[2]} : public ${n[1]} {`,
                "public:",
                `    ${n[2]}() {`,
                `        std::cout << "${n[2]}\\n";`,
                "    }",
                "};",
              ],
              ["{", `    ${n[2]} x;`, "}", 'std::cout << "\\n";'],
            ),
            [`${n[0]} ${n[1]} ${n[2]}`, `~${n[1]} ~${n[0]} `],
            [
              `Kurulum en tepedeki tabandan başlar: ${n.join(" → ")}. Blok bitince yıkım ters sırayla: ${n[2]}'nin yıkıcısı yazmaz, sonra ~${n[1]}, en son ~${n[0]}.`,
            ],
            ["Önce taban kurulur."],
            [
              {
                output: [`${n[2]} ${n[1]} ${n[0]}`, `~${n[0]} ~${n[1]} `],
                message: "Kurulum tabandan başlar; yıkım tersten.",
              },
            ],
          );
        },
      },
    ]),
    generator("orta-kalitim", 1, "Orta", [
      {
        name: "taban kurucusu",
        make: (r) => {
          const g = int(r, 5, 30) * 100;
          return {
            kind: "fill",
            title: "Taban sınıfı başlat",
            prompt: "Muhendis kurucusu, Calisan kısmını maaşla başlatsın.",
            code: fprog(
              [
                "class Calisan {",
                "public:",
                "    int maas;",
                "",
                "    Calisan(int m) : maas(m) {",
                "    }",
                "};",
                "",
                "class Muhendis : public Calisan {",
                "public:",
                "    int proje;",
                "",
                "    Muhendis(int m, int p) : ___, proje(p) {",
                "    }",
                "};",
              ],
              [
                `Muhendis e(${g}, 3);`,
                'std::cout << e.maas << " " << e.proje << "\\n";',
              ],
            ),
            accept: [["Calisan(m)", "Calisan{m}"]],
            answer: ["Calisan(m)"],
            expected: [`${g} 3`],
            traps: [
              {
                blank: 0,
                values: ["maas(m)"],
                message:
                  "maas taban sınıfın üyesidir; türetilmiş sınıfın başlatma listesinde doğrudan başlatılamaz. Taban kurucusu çağrılmalı.",
              },
            ],
            hints: ["TabanSinif(argüman)"],
            solution: [`: Calisan(m), proje(p) → ${g} 3.`],
          };
        },
      },
      {
        name: "protected",
        make: (r) => {
          const q: Q[] = [
            {
              p: "Taban sınıfta protected olan bir üyeye kim erişebilir?",
              a: "Sınıfın kendisi ve türetilmiş sınıflar",
              w: {
                Herkes: "Bu public'tir.",
                "Yalnız sınıfın kendisi": "Bu private'tır.",
                "Yalnız main": "main dışarıdır; erişemez.",
              },
            },
            {
              p: "Taban sınıfta private olan bakiye'yi türetilmiş sınıf nasıl değiştirmeli?",
              a: "Taban sınıfın sunduğu public ya da protected fonksiyonlarla",
              w: {
                "Doğrudan bakiye += 10 ile":
                  "private üyeye türetilmiş sınıf da erişemez.",
                "Hiçbir yolla": "Tabanın fonksiyonları kullanılabilir.",
                "Kalıtımı private yaparak": "Erişimi açmaz, daraltır.",
              },
            },
          ];
          return concept(
            r,
            "Erişim",
            q,
            "public, protected, private tablosunu hatırla.",
          );
        },
      },
      {
        name: "bileşim",
        make: (r) => {
          const hp = int(r, 90, 400);
          const km = int(r, 1, 9) * 1000;
          return outEx(
            "Bir şeyin parçası",
            fprog(
              [
                "class Motor {",
                "public:",
                "    int beygir;",
                "",
                "    Motor(int b) : beygir(b) {",
                "    }",
                "};",
                "",
                "class Otomobil {",
                "public:",
                "    Motor motor;",
                "    int km;",
                "",
                "    Otomobil(int b, int k) : motor(b), km(k) {",
                "    }",
                "};",
              ],
              [
                `Otomobil o(${hp}, ${km});`,
                "o.km += 500;",
                'std::cout << o.motor.beygir << " " << o.km << "\\n";',
              ],
            ),
            [`${hp} ${km + 500}`],
            [
              "Otomobil'in bir motoru vardır: Motor bir üye olarak tutulur (bileşim). Üye nesne başlatma listesinde kendi kurucusuyla kurulur.",
            ],
            ["o.motor.beygir iki nokta ile ulaşılır."],
          );
        },
      },
    ]),
    generator("zor-kalitim", 1, "Zor", [
      {
        name: "gizlenen fonksiyon",
        make: (r) => {
          const t = int(r, 1, 9) * 100;
          const p = int(r, 1, 9) * 10;
          return outEx(
            "Aynı adlı fonksiyon",
            fprog(
              [
                "class Calisan {",
                "public:",
                "    int taban;",
                "",
                "    Calisan(int t) : taban(t) {",
                "    }",
                "",
                "    int maas() const {",
                "        return taban;",
                "    }",
                "};",
                "",
                "class Yonetici : public Calisan {",
                "public:",
                "    int prim;",
                "",
                "    Yonetici(int t, int pr) : Calisan(t), prim(pr) {",
                "    }",
                "",
                "    int maas() const {",
                "        return Calisan::maas() + prim;",
                "    }",
                "};",
              ],
              [
                `Yonetici y(${t}, ${p});`,
                'std::cout << y.maas() << " " << y.Calisan::maas() << "\\n";',
              ],
            ),
            [`${t + p} ${t}`],
            [
              "Yonetici::maas, tabandaki aynı adlı fonksiyonu gizler. Taban sürümüne Calisan::maas() ile ulaşılır; türetilmiş sürüm onu çağırıp prim ekler.",
            ],
            ["Sınıf adı ve :: hangi sürümün çağrıldığını belirtir."],
          );
        },
      },
      {
        name: "üye sırası",
        make: (r) => {
          const n = pick(r, [
            ["Depo", "Raf"],
            ["Kutuphane", "Katalog"],
            ["Banka", "Kasa"],
          ]);
          return outEx(
            "Taban, üye, gövde",
            fprog(
              [
                `class ${n[1]} {`,
                "public:",
                `    ${n[1]}() {`,
                `        std::cout << "${n[1]} ";`,
                "    }",
                "};",
                "",
                "class Taban {",
                "public:",
                "    Taban() {",
                '        std::cout << "Taban ";',
                "    }",
                "};",
                "",
                `class ${n[0]} : public Taban {`,
                "public:",
                `    ${n[1]} parca;`,
                "",
                `    ${n[0]}() {`,
                `        std::cout << "${n[0]}\\n";`,
                "    }",
                "};",
              ],
              [`${n[0]} x;`],
            ),
            [`Taban ${n[1]} ${n[0]}`],
            [
              "Sıra: önce taban sınıf, sonra üye nesneler (bildirim sırasıyla), en son kurucunun gövdesi.",
            ],
            ["Gövde en son çalışır."],
            [
              {
                output: [`${n[1]} Taban ${n[0]}`],
                message: "Taban sınıf üyelerden önce kurulur.",
              },
            ],
          );
        },
      },
      {
        name: "tasarım",
        make: (r) =>
          concept(
            r,
            "Doğru ilişki",
            [
              {
                p: "Bir Yigin (stack) sınıfı yazmak için std::string'den kalıtım almak neden kötü bir fikirdir?",
                a: "Yığın bir metin değildir; string'in bütün işlemleri yığına da açılır",
                w: {
                  "Kalıtım yavaştır": "Hız sorun değildir; ilişki yanlıştır.",
                  "string'den kalıtım alınamaz":
                    "Teknik olarak alınabilir; tasarım yanlıştır.",
                  "Hiçbir sakıncası yok":
                    "Yığının kuralı (yalnız tepeye erişim) bozulur.",
                },
              },
              {
                p: "Kütüphane yönetiminde Kitap ve Dergi için ortak bilgiler (ad, raf no) nerede durmalı?",
                a: "Ortak bir Yayin taban sınıfında; Kitap ve Dergi ondan türetilir",
                w: {
                  "Her iki sınıfta ayrı ayrı": "Tekrar ve tutarsızlık doğar.",
                  "Kitap'ta; Dergi Kitap'tan türetilir":
                    "Dergi bir kitap değildir.",
                  "Genel değişkenlerde": "Her yayının kendi bilgisi olmalıdır.",
                },
              },
            ],
            '"bir ... dır" sorusunu sor.',
          ),
      },
    ]),
  ],
  sources: [ref("language/derived_class", "Türetilmiş sınıflar")],
};

/* ================= Ders: Çok biçimlilik ================= */

const CALISAN = [
  "class Calisan {",
  "public:",
  "    std::string ad;",
  "    int taban;",
  "",
  "    Calisan(const std::string& a, int t) : ad(a), taban(t) {",
  "    }",
  "",
  "    virtual ~Calisan() = default;",
  "",
  "    virtual int maas() const {",
  "        return taban;",
  "    }",
  "};",
  "",
  "class Yonetici : public Calisan {",
  "public:",
  "    int prim;",
  "",
  "    Yonetici(const std::string& a, int t, int p) : Calisan(a, t), prim(p) {",
  "    }",
  "",
  "    int maas() const override {",
  "        return taban + prim;",
  "    }",
  "};",
];

const POLY_TRACE = fprog(
  CALISAN,
  [
    'Calisan c("Ali", 30000);',
    'Yonetici y("Ece", 40000, 15000);',
    "const Calisan* liste[2] = {&c, &y};",
    "int toplam = 0;",
    "for (int i = 0; i < 2; i++) {",
    "    toplam += liste[i]->maas();",
    "}",
    'std::cout << toplam << "\\n";',
  ],
  STR,
);

const cokBicimlilik: LessonContent = {
  id: "cpp.c13-cok-bicimlilik",
  topic: "cpp.C13.cok-bicimlilik",
  why: "Maaş bordrosu hazırlayan bir program memur, mühendis ve yöneticiyi tek bir listede dolaşmak ister; ama her birinin maaşı farklı hesaplanır. Çok biçimlilik (polymorphism), aynı çağrının (maas()) nesnenin gerçek türüne göre farklı davranmasını sağlar. Böylece yeni bir çalışan türü eklendiğinde bordro kodu değişmez.",
  use: "Bordro sistemleri, farklı ödeme yöntemleri (kart, havale, kapıda ödeme), farklı sensör türlerinden okuma ve oyunlardaki farklı düşman davranışları çok biçimlilikle yazılır.",
  intro: [
    {
      heading: "virtual",
      paragraphs: [
        "Taban sınıftaki fonksiyonun önüne virtual yazılırsa, taban sınıf pointer'ı ya da referansı üzerinden çağrıldığında nesnenin gerçek türündeki sürüm çalışır. liste[i] bir const Calisan* olsa bile gösterdiği nesne Yonetici ise Yonetici::maas çalışır.",
        "virtual olmasaydı çağrı pointer'ın türüne (Calisan) göre seçilirdi ve yöneticinin primi kaybolurdu.",
      ],
    },
    {
      heading: "override",
      paragraphs: [
        "Türetilmiş sınıfta int maas() const override yazmak, bu fonksiyonun tabandaki sanal fonksiyonu geçersiz kıldığını (override) söyler. Ad, parametreler ya da const eşleşmezse derleyici hata verir; böylece yazım hataları sessizce yeni bir fonksiyon oluşturmaz.",
        "Adım adım izleme, iki farklı türdeki çalışanın maaşını aynı döngüyle topluyor.",
      ],
      code: fprog(
        [
          "class Taban {",
          "public:",
          "    virtual ~Taban() = default;",
          "    virtual int deger() const {",
          "        return 1;",
          "    }",
          "};",
          "",
          "class Tureyen : public Taban {",
          "public:",
          "    int deger() override {",
          "        return 2;",
          "    }",
          "};",
        ],
        ["Tureyen t;", 'std::cout << t.deger() << "\\n";'],
      ),
      compileError: true,
    },
    {
      heading: "Sanal destructor",
      paragraphs: [
        "Bir nesne taban sınıf pointer'ı üzerinden delete ile siliniyorsa taban sınıfın destructor'ı virtual olmalıdır. Değilse davranış tanımsızdır; çoğu zaman yalnız taban kısmın destructor'ı çalışır ve türetilmiş kısmın kaynakları temizlenmez. C++ Core Guidelines C.35: taban sınıf destructor'ı ya public ve virtual ya da protected olmalıdır.",
      ],
      code: [
        "class Taban {",
        "public:",
        "    ~Taban() { }              // HATALI: virtual değil",
        "};",
        "class Tureyen : public Taban {",
        "    int* veri = new int[100];",
        "public:",
        "    ~Tureyen() { delete[] veri; }",
        "};",
        "Taban* p = new Tureyen;",
        "delete p;                    // tanımsız davranış: ~Tureyen çalışmayabilir",
      ],
    },
  ],
  details: [
    {
      heading: "Doğru sürüm: sanal destructor",
      paragraphs: [
        "Destructor virtual olunca taban pointer'ı üzerinden silmek her iki yıkıcıyı da doğru sırayla çalıştırır.",
      ],
      code: fprog(
        [
          "class Sensor {",
          "public:",
          "    virtual ~Sensor() {",
          '        std::cout << "~Sensor\\n";',
          "    }",
          "};",
          "",
          "class Sicaklik : public Sensor {",
          "public:",
          "    ~Sicaklik() override {",
          '        std::cout << "~Sicaklik\\n";',
          "    }",
          "};",
        ],
        ["Sensor* s = new Sicaklik;", "delete s;"],
      ),
      output: ["~Sicaklik", "~Sensor"],
    },
    {
      heading: "Nesne dilimleme",
      paragraphs: [
        'Türetilmiş nesne taban türünde bir değişkene değerle kopyalanırsa yalnız taban kısmı kopyalanır; türetilmiş kısım "dilimlenip" atılır (slicing). Kopya artık gerçekten bir Calisan\'dır ve sanal çağrı da Calisan sürümünü çalıştırır. Çok biçimlilik için pointer ya da referans kullanılmalıdır.',
      ],
      code: fprog(
        CALISAN,
        [
          'Yonetici y("Ece", 40000, 15000);',
          "Calisan kopya = y;",
          "const Calisan& ref = y;",
          'std::cout << kopya.maas() << " " << ref.maas() << "\\n";',
        ],
        STR,
      ),
      output: ["40000 55000"],
    },
  ],
  trace: {
    code: POLY_TRACE,
    vars: ["i", "toplam", "liste[i]->maas()"],
    steps: [
      st(
        null,
        {},
        [],
        "Calisan::maas sanal (virtual), Yonetici onu override ediyor. liste iki pointer tutuyor; ikisinin türü de const Calisan*.",
      ),
      st(
        at(POLY_TRACE, "int toplam = 0;"),
        { toplam: "0" },
        [],
        "Liste hazır: biri Calisan'ı, biri Yonetici'yi gösteriyor.",
      ),
      st(
        at(POLY_TRACE, "for (int i = 0; i < 2; i++) {"),
        { i: "0", toplam: "0", "liste[i]->maas()": "30000" },
        [],
        "liste[0] Ali'yi gösteriyor; gerçek türü Calisan.",
      ),
      st(
        at(POLY_TRACE, "toplam += liste[i]->maas();"),
        { i: "0", toplam: "30000" },
        [],
        "Calisan::maas çalıştı: 30000.",
      ),
      st(
        at(POLY_TRACE, "for (int i = 0; i < 2; i++) {"),
        { i: "1", toplam: "30000", "liste[i]->maas()": "55000" },
        [],
        "liste[1] Ece'yi gösteriyor; pointer'ın türü Calisan* ama nesne Yonetici.",
      ),
      st(
        at(POLY_TRACE, "toplam += liste[i]->maas();"),
        { i: "1", toplam: "85000" },
        [],
        "virtual sayesinde Yonetici::maas çalıştı: 40000 + 15000.",
      ),
      st(null, { toplam: "85000" }, [], "i = 2: döngü biter."),
      st(
        at(POLY_TRACE, 'std::cout << toplam << "\\n";'),
        { toplam: "85000" },
        ["85000"],
        "Aynı satır (liste[i]->maas()) iki farklı fonksiyonu çağırdı. virtual olmasaydı toplam 70000 olurdu.",
      ),
    ],
  },
  terms: [
    {
      tr: "Çok biçimlilik",
      en: "polymorphism",
      meaning: "Aynı çağrının nesnenin gerçek türüne göre farklı davranması.",
    },
    {
      tr: "Sanal fonksiyon",
      en: "virtual function",
      meaning:
        "Pointer ya da referans üzerinden çağrılınca gerçek türün sürümü seçilen fonksiyon.",
    },
    {
      tr: "Geçersiz kılma",
      en: "override",
      meaning: "Türetilmiş sınıfın sanal fonksiyonun kendi sürümünü vermesi.",
    },
    {
      tr: "Sanal yıkıcı",
      en: "virtual destructor",
      meaning: "Taban pointer'ı üzerinden silmeyi güvenli yapan destructor.",
    },
    {
      tr: "Dilimleme",
      en: "object slicing",
      meaning:
        "Türetilmiş nesnenin taban türüne değerle kopyalanıp türetilmiş kısmının kaybolması.",
    },
  ],
  mistakes: [
    {
      mistake: "virtual yazmayı unutmak",
      why: "Çağrı pointer'ın türüne göre seçilir; türetilmiş sürüm hiç çalışmaz.",
      fix: "Türetilmiş sınıfların değiştireceği fonksiyonları tabanda virtual yap.",
    },
    {
      mistake: "override yazmamak",
      why: "İmza farklıysa (ör. const unutulmuş) yeni ve ilgisiz bir fonksiyon oluşur; hata sessiz kalır.",
      fix: "Her geçersiz kılmada override yaz.",
    },
    {
      mistake: "Sanal destructor olmadan taban pointer'ıyla silmek",
      why: "Tanımsız davranıştır; türetilmiş kısmın kaynakları sızabilir.",
      fix: "Çok biçimli taban sınıflarda virtual ~Taban() = default; yaz (C.35).",
    },
    {
      mistake: "Nesneyi değerle kopyalamak",
      why: "Dilimleme olur; türetilmiş davranış kaybolur.",
      fix: "Çok biçimli nesneleri pointer ya da referansla taşı.",
    },
  ],
  realWorld: [
    "E-ticaret siteleri kart, havale ve kapıda ödeme yöntemlerini ortak bir Odeme arayüzü üzerinden çağırır.",
    "Endüstriyel izleme yazılımları farklı sensör türlerini ortak bir Sensor tabanı üzerinden tek döngüde okur.",
  ],
  exercises: [
    generator("kolay-sanal", 1, "Kolay", [
      {
        name: "virtual var mı",
        make: (r, first) => {
          const virt = first ? true : r() < 0.5;
          const a = int(r, 1, 9);
          const b = int(r, 10, 19);
          return outEx(
            "Hangi sürüm çalışır?",
            fprog(
              [
                "class Odeme {",
                "public:",
                "    virtual ~Odeme() = default;",
                `    ${virt ? "virtual " : ""}int ucret() const {`,
                `        return ${a};`,
                "    }",
                "};",
                "",
                "class KartliOdeme : public Odeme {",
                "public:",
                `    int ucret() const${virt ? " override" : ""} {`,
                `        return ${b};`,
                "    }",
                "};",
              ],
              [
                "KartliOdeme k;",
                "const Odeme& o = k;",
                'std::cout << o.ucret() << " " << k.ucret() << "\\n";',
              ],
            ),
            [`${virt ? b : a} ${b}`],
            [
              virt
                ? "ucret sanal: referans Odeme türünde olsa da nesne KartliOdeme; onun sürümü çalışır."
                : "ucret sanal değil: referansın türü (Odeme) belirleyicidir; taban sürümü çalışır.",
            ],
            ["Taban fonksiyonda virtual var mı?"],
          );
        },
      },
      {
        name: "override hatası",
        make: (r) =>
          concept(
            r,
            "override",
            [
              {
                p: "Tabanda virtual int maas() const; var. Türetilmişte int maas() override yazıldı (const yok). Ne olur?",
                a: "Derleme hatası: geçersiz kılınacak fonksiyon bulunamadı",
                w: {
                  "Sorunsuz geçersiz kılar":
                    "const farklı olduğu için imza eşleşmez.",
                  "Sessizce yeni fonksiyon oluşur":
                    "override bunu engeller; hata verir.",
                  "Çalışırken çöker": "Hata derleme sırasındadır.",
                },
              },
              {
                p: "override anahtar sözcüğünün yararı nedir?",
                a: "İmza tabandakiyle eşleşmezse derleyiciye hata verdirir",
                w: {
                  "Fonksiyonu hızlandırır": "Hızla ilgisi yoktur.",
                  "Fonksiyonu sanal olmaktan çıkarır":
                    "Tersine, sanal fonksiyonu geçersiz kıldığını belirtir.",
                  Zorunludur: "İsteğe bağlıdır ama şiddetle önerilir.",
                },
              },
            ],
            "override imzayı denetletir.",
          ),
      },
      {
        name: "dilimleme",
        make: (r) => {
          const t = int(r, 2, 9) * 1000;
          const p = int(r, 1, 9) * 500;
          return outEx(
            "Kopya mı referans mı?",
            fprog(
              CALISAN,
              [
                `Yonetici y("Ece", ${t}, ${p});`,
                "Calisan kopya = y;",
                "const Calisan& ref = y;",
                'std::cout << kopya.maas() << " " << ref.maas() << "\\n";',
              ],
              STR,
            ),
            [`${t} ${t + p}`],
            [
              "kopya, Yonetici'nin yalnız Calisan kısmının kopyasıdır (dilimleme); gerçekten bir Calisan'dır. ref ise asıl nesneyi gösterir; sanal çağrı Yonetici sürümünü seçer.",
            ],
            ["Değerle kopyalamada türetilmiş kısım kaybolur."],
            [
              {
                output: [`${t + p} ${t + p}`],
                message:
                  "Calisan kopya = y; dilimleme yapar; prim kopyaya geçmez.",
              },
            ],
          );
        },
      },
    ]),
    generator("orta-sanal", 1, "Orta", [
      {
        name: "bordro",
        make: (r) => {
          const ts = [
            int(r, 2, 6) * 1000,
            int(r, 2, 6) * 1000,
            int(r, 2, 6) * 1000,
          ];
          const p = int(r, 1, 5) * 1000;
          const isY = [r() < 0.5, true, r() < 0.5];
          const total = ts.reduce((s, t, i) => s + t + (isY[i] ? p : 0), 0);
          return {
            kind: "predict",
            title: "Karışık liste",
            prompt: "Program sonunda toplam kaç olur?",
            code: fprog(
              CALISAN,
              [
                ...ts.map((t, i) =>
                  isY[i]
                    ? `Yonetici k${i}("K${i}", ${t}, ${p});`
                    : `Calisan k${i}("K${i}", ${t});`,
                ),
                "const Calisan* liste[3] = {&k0, &k1, &k2};",
                "int toplam = 0;",
                "for (int i = 0; i < 3; i++) {",
                "    toplam += liste[i]->maas();",
                "}",
              ],
              STR,
            ),
            fields: [
              {
                key: "toplam",
                label: "toplam",
                answer: total,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { toplam: ts.reduce((a, b) => a + b, 0) },
                message: "maas sanal: Yonetici nesneleri primlerini ekler.",
              },
            ],
            hints: ["Her nesnenin gerçek türüne bak."],
            solution: [
              `${ts.map((t, i) => (isY[i] ? `${t} + ${p}` : `${t}`)).join(" + ")} = ${total}.`,
            ],
          };
        },
      },
      {
        name: "override yaz",
        make: (r) => {
          const k = int(r, 2, 5);
          return {
            kind: "fill",
            title: "Geçersiz kıl",
            prompt:
              "Daire, taban sınıfın sanal alan fonksiyonunu geçersiz kılsın; derleyici imzayı denetlesin.",
            code: fprog(
              [
                "class Sekil {",
                "public:",
                "    virtual ~Sekil() = default;",
                "    virtual double alan() const {",
                "        return 0.0;",
                "    }",
                "};",
                "",
                "class Daire : public Sekil {",
                "public:",
                "    double r;",
                "",
                "    Daire(double y) : r(y) {",
                "    }",
                "",
                "    double alan() const ___ {",
                "        return 3.0 * r * r;",
                "    }",
                "};",
              ],
              [
                `Daire d(${k});`,
                "const Sekil& s = d;",
                'std::cout << s.alan() << "\\n";',
              ],
            ),
            accept: [["override", "final", "override final"]],
            answer: ["override"],
            expected: [`${3 * k * k}`],
            traps: [],
            hints: ["Geçersiz kılmayı belirten anahtar sözcük."],
            solution: [
              `override: s.alan() Daire sürümünü çalıştırır → ${3 * k * k}.`,
            ],
          };
        },
      },
      {
        name: "yıkıcı sırası",
        make: (r) => {
          const n = pick(r, [
            ["Sensor", "Nem"],
            ["Dosya", "Gunluk"],
            ["Arac", "Kamyon"],
          ]);
          return outEx(
            "Taban pointer'ıyla silme",
            fprog(
              [
                `class ${n[0]} {`,
                "public:",
                `    virtual ~${n[0]}() {`,
                `        std::cout << "~${n[0]}\\n";`,
                "    }",
                "};",
                "",
                `class ${n[1]} : public ${n[0]} {`,
                "public:",
                `    ~${n[1]}() override {`,
                `        std::cout << "~${n[1]}\\n";`,
                "    }",
                "};",
              ],
              [`${n[0]}* p = new ${n[1]};`, "delete p;"],
            ),
            [`~${n[1]}`, `~${n[0]}`],
            [
              "Destructor sanal olduğu için delete önce türetilmiş, sonra taban yıkıcısını çalıştırır.",
            ],
            ["Sanal destructor gerçek türü bulur."],
            [
              {
                output: [`~${n[0]}`],
                message: "Destructor sanal; türetilmiş kısım da yıkılır.",
              },
            ],
          );
        },
      },
    ]),
    generator("zor-sanal", 1, "Zor", [
      {
        name: "sanal destructor yok",
        make: (r) =>
          concept(
            r,
            "C.35",
            [
              {
                p: "Taban sınıfın destructor'ı virtual değil. Taban* p = new Tureyen; delete p; ne yapar?",
                a: "Tanımsız davranış: türetilmiş yıkıcı çalışmayabilir, kaynak sızabilir",
                w: {
                  "İki yıkıcı da doğru çalışır":
                    "Bunun için destructor virtual olmalı.",
                  "Derleme hatası": "Derlenir; sorun çalışırken çıkar.",
                  "Yalnız ~Tureyen çalışır": "Davranış tanımsızdır.",
                },
              },
              {
                p: "Core Guidelines C.35'e göre çok biçimli taban sınıfın destructor'ı nasıl olmalı?",
                a: "public ve virtual ya da protected ve sanal olmayan",
                w: {
                  private: "Nesneler hiç silinemezdi.",
                  "Her zaman = delete": "Nesne yok edilemezdi.",
                  "Fark etmez": "Yanlış seçim tanımsız davranışa yol açar.",
                },
              },
            ],
            "Taban pointer'ıyla silme güvenli mi?",
          ),
      },
      {
        name: "kurucuda sanal çağrı",
        make: (r) => {
          const a = int(r, 1, 9);
          const b = int(r, 10, 19);
          return outEx(
            "Kurulum sırasında hangi sürüm?",
            fprog(
              [
                "class Taban {",
                "public:",
                "    Taban() {",
                '        std::cout << ad() << " ";',
                "    }",
                "    virtual ~Taban() = default;",
                "    virtual int ad() const {",
                `        return ${a};`,
                "    }",
                "};",
                "",
                "class Tureyen : public Taban {",
                "public:",
                "    int ad() const override {",
                `        return ${b};`,
                "    }",
                "};",
              ],
              ["Tureyen t;", 'std::cout << t.ad() << "\\n";'],
            ),
            [`${a} ${b}`],
            [
              "Taban kurucusu çalışırken türetilmiş kısım henüz kurulmadı; bu yüzden kurucu içindeki sanal çağrı taban sürümünü seçer. Nesne tamamlandıktan sonra çağrı Tureyen sürümünü bulur.",
            ],
            ["Kurulum sırasında nesne henüz Tureyen değil."],
            [
              {
                output: [`${b} ${b}`],
                message:
                  "Kurucu içinde nesne henüz türetilmiş tür olarak tamamlanmadı.",
              },
            ],
          );
        },
      },
      {
        name: "sensör listesi",
        make: (r) => {
          const v = [int(r, 10, 40), int(r, 30, 90)];
          const k = int(r, 2, 5);
          return {
            kind: "predict",
            title: "Farklı ölçekler",
            prompt: "Program sonunda toplam kaç olur?",
            code: fprog(
              [
                "class Sensor {",
                "public:",
                "    int ham;",
                "",
                "    Sensor(int h) : ham(h) {",
                "    }",
                "",
                "    virtual ~Sensor() = default;",
                "",
                "    virtual int oku() const {",
                "        return ham;",
                "    }",
                "};",
                "",
                "class Carpanli : public Sensor {",
                "public:",
                "    int carpan;",
                "",
                "    Carpanli(int h, int c) : Sensor(h), carpan(c) {",
                "    }",
                "",
                "    int oku() const override {",
                "        return ham * carpan;",
                "    }",
                "};",
              ],
              [
                `Sensor s(${v[0]});`,
                `Carpanli c(${v[1]}, ${k});`,
                "const Sensor& a = s;",
                "const Sensor& b = c;",
                "int toplam = a.oku() + b.oku();",
              ],
            ),
            fields: [
              {
                key: "toplam",
                label: "toplam",
                answer: (v[0] as number) + (v[1] as number) * k,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { toplam: (v[0] as number) + (v[1] as number) },
                message:
                  "b bir Carpanli nesnesine bağlı; sanal oku çarpanı uygular.",
              },
            ],
            hints: ["Referansın bağlı olduğu nesnenin gerçek türü."],
            solution: [
              `${v[0]} + ${v[1]} × ${k} = ${(v[0] as number) + (v[1] as number) * k}.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/virtual", "virtual fonksiyon belirteci"),
    core(
      "C.35",
      "Taban sınıf destructor'ı public virtual ya da protected olmalı",
    ),
  ],
};

/* ================= Ders: Soyut sınıflar ================= */

const SEKIL = [
  "class Sekil {",
  "public:",
  "    virtual ~Sekil() = default;",
  "    virtual double alan() const = 0;",
  "};",
  "",
  "class Kare : public Sekil {",
  "public:",
  "    double k;",
  "",
  "    Kare(double x) : k(x) {",
  "    }",
  "",
  "    double alan() const override {",
  "        return k * k;",
  "    }",
  "};",
  "",
  "class Daire : public Sekil {",
  "public:",
  "    double r;",
  "",
  "    Daire(double y) : r(y) {",
  "    }",
  "",
  "    double alan() const override {",
  "        return 3.14 * r * r;",
  "    }",
  "};",
];

const AB_TRACE = fprog(SEKIL, [
  "Kare k(3);",
  "Daire d(2);",
  "const Sekil* s[2] = {&k, &d};",
  "double t = 0;",
  "for (int i = 0; i < 2; i++) {",
  "    t += s[i]->alan();",
  "}",
  'std::cout << t << "\\n";',
]);

const soyutSinif: LessonContent = {
  id: "cpp.c13-soyut-sinif",
  topic: "cpp.C13.soyut-sinif",
  why: '"Şekil" diye somut bir şey yoktur; kare ya da daire vardır. Ama her şeklin bir alanı olduğunu söylemek isteriz. Soyut sınıf, alt sınıfların mutlaka sağlaması gereken işlemleri tanımlar ve kendisinden nesne oluşturulmasını engeller. Böylece "her şeklin alan() fonksiyonu vardır" kuralı derleyici tarafından denetlenir.',
  use: "Ödeme yöntemleri, veri kaydetme yolları (dosya, veritabanı), sensör sürücüleri ve eklenti sistemleri ortak bir arayüzü (soyut sınıfı) uygular; program yalnız arayüzü bilir.",
  intro: [
    {
      heading: "Saf sanal fonksiyon",
      paragraphs: [
        "virtual double alan() const = 0; satırındaki = 0 fonksiyonun saf sanal (pure virtual) olduğunu söyler: taban sınıf bir gövde vermez, türetilmiş sınıflar vermek zorundadır.",
      ],
    },
    {
      heading: "Soyut sınıf",
      paragraphs: [
        "En az bir saf sanal fonksiyonu olan sınıf soyuttur (abstract): ondan doğrudan nesne oluşturulamaz. Sekil s; derlenmez. Ama Sekil* ve const Sekil& kullanılabilir; bunlar Kare ya da Daire gibi somut nesneleri gösterir.",
        "Türetilmiş sınıf bütün saf sanal fonksiyonları geçersiz kılmazsa o da soyut kalır.",
      ],
      code: fprog(
        [
          "class Sekil {",
          "public:",
          "    virtual ~Sekil() = default;",
          "    virtual double alan() const = 0;",
          "};",
        ],
        ["Sekil s;", 'std::cout << "olmaz\\n";'],
      ),
      compileError: true,
    },
    {
      heading: "Arayüz tasarımı",
      paragraphs: [
        "Yalnız saf sanal fonksiyonlardan (ve sanal destructor'dan) oluşan sınıf bir arayüz (interface) gibi kullanılır. Program arayüze göre yazılır; yeni bir şekil eklemek için yalnız yeni bir sınıf yazmak yeter, alanları toplayan kod hiç değişmez.",
        "Adım adım izleme, bir kare ile bir dairenin alanlarını aynı döngüde topluyor.",
      ],
    },
  ],
  details: [
    {
      heading: "Eksik geçersiz kılma",
      paragraphs: [
        "Ucgen alan()'ı geçersiz kılmadığı için o da soyuttur; Ucgen u; derlenmez.",
      ],
      code: fprog(
        [
          "class Sekil {",
          "public:",
          "    virtual ~Sekil() = default;",
          "    virtual double alan() const = 0;",
          "};",
          "",
          "class Ucgen : public Sekil {",
          "public:",
          "    double taban = 1.0;",
          "};",
        ],
        ["Ucgen u;", 'std::cout << u.taban << "\\n";'],
      ),
      compileError: true,
    },
    {
      heading: "Fonksiyon parametresi olarak arayüz",
      paragraphs: [
        "const Sekil& alan bir fonksiyon, Sekil'den türeyen her türle çalışır.",
      ],
      code: fprog(
        [
          ...SEKIL,
          "",
          "void yaz(const Sekil& s) {",
          '    std::cout << s.alan() << "\\n";',
          "}",
        ],
        ["Kare k(4);", "Daire d(1);", "yaz(k);", "yaz(d);"],
      ),
      output: ["16", "3.14"],
    },
  ],
  trace: {
    code: AB_TRACE,
    vars: ["i", "t", "s[i]->alan()"],
    steps: [
      st(
        null,
        {},
        [],
        "Sekil soyut: alan() saf sanal. Kare ve Daire onu uygular. s dizisi iki Sekil pointer'ı tutar.",
      ),
      st(
        at(AB_TRACE, "double t = 0;"),
        { t: "0" },
        [],
        "Toplam alan 0'dan başlar.",
      ),
      st(
        at(AB_TRACE, "for (int i = 0; i < 2; i++) {"),
        { i: "0", t: "0", "s[i]->alan()": "9" },
        [],
        "s[0] bir Kare: 3 × 3 = 9.",
      ),
      st(at(AB_TRACE, "t += s[i]->alan();"), { i: "0", t: "9" }, [], "t = 9."),
      st(
        at(AB_TRACE, "for (int i = 0; i < 2; i++) {"),
        { i: "1", t: "9", "s[i]->alan()": "12.56" },
        [],
        "s[1] bir Daire: 3.14 × 2 × 2 = 12.56.",
      ),
      st(
        at(AB_TRACE, "t += s[i]->alan();"),
        { i: "1", t: "21.56" },
        [],
        "t = 21.56.",
      ),
      st(null, { t: "21.56" }, [], "Döngü bitti."),
      st(
        at(AB_TRACE, 'std::cout << t << "\\n";'),
        { t: "21.56" },
        ["21.56"],
        "Döngü hangi şeklin hangi türde olduğunu bilmedi; yalnız Sekil arayüzünü kullandı.",
      ),
    ],
  },
  terms: [
    {
      tr: "Saf sanal fonksiyon",
      en: "pure virtual function",
      meaning:
        "Gövdesi taban sınıfta verilmeyen, = 0 ile işaretlenen sanal fonksiyon.",
    },
    {
      tr: "Soyut sınıf",
      en: "abstract class",
      meaning:
        "En az bir saf sanal fonksiyonu olan, nesnesi oluşturulamayan sınıf.",
    },
    {
      tr: "Somut sınıf",
      en: "concrete class",
      meaning: "Bütün fonksiyonları tanımlı, nesnesi oluşturulabilen sınıf.",
    },
    {
      tr: "Arayüz",
      en: "interface",
      meaning: "Yalnız yapılması gereken işlemleri tanımlayan soyut sınıf.",
    },
  ],
  mistakes: [
    {
      mistake: "Soyut sınıftan nesne oluşturmaya çalışmak",
      why: "Saf sanal fonksiyonun gövdesi yoktur; nesne eksik kalırdı.",
      fix: "Somut bir türetilmiş sınıftan nesne oluştur; soyut türü pointer ya da referans olarak kullan.",
    },
    {
      mistake: "Bir saf sanal fonksiyonu geçersiz kılmayı unutmak",
      why: "Türetilmiş sınıf da soyut kalır ve nesnesi oluşturulamaz.",
      fix: "Bütün saf sanal fonksiyonları override ile uygula.",
    },
    {
      mistake: "Arayüze sanal destructor koymamak",
      why: "Taban pointer'ıyla silmek tanımsız davranış olur.",
      fix: "virtual ~Arayuz() = default; ekle.",
    },
  ],
  realWorld: [
    "Dosya tabanlı kayıt sistemlerinde Kaydedici arayüzü; DosyaKaydedici ve BellekKaydedici bu arayüzü uygular, sınamalarda bellekteki sürüm kullanılır.",
    "Depo yönetim yazılımlarında farklı ürün türleri ortak bir Urun arayüzüyle stok ve fiyat hesaplar.",
  ],
  exercises: [
    generator("kolay-soyut", 1, "Kolay", [
      {
        name: "nesne oluşur mu",
        make: (r, first) =>
          concept(
            first ? () => 0 : r,
            "Soyut mu somut mu?",
            [
              {
                p: "class Odeme { public: virtual ~Odeme() = default; virtual int ucret() const = 0; }; için Odeme o; satırı ne olur?",
                a: "Derlenmez: Odeme soyuttur",
                w: {
                  "Derlenir, ucret 0 döner":
                    "= 0 bir değer değil, saf sanal işaretidir.",
                  "Çalışırken çöker": "Hata derleme sırasındadır.",
                  "Derlenir ama uyarı verir":
                    "Soyut sınıftan nesne oluşturulamaz.",
                },
              },
              {
                p: "Soyut Odeme sınıfı için hangisi geçerlidir?",
                a: "const Odeme& o = kart;  (kart somut bir türetilmiş nesne)",
                w: {
                  "Odeme o;": "Soyut sınıftan nesne oluşturulamaz.",
                  "Odeme o = Odeme();": "Yine nesne oluşturmaya çalışır.",
                  "new Odeme;": "Soyut sınıf new ile de oluşturulamaz.",
                },
              },
            ],
            "= 0 olan fonksiyon sınıfı soyut yapar.",
          ),
      },
      {
        name: "alan toplamı",
        make: (r) => {
          const k = int(r, 1, 6);
          const y = int(r, 1, 4);
          const total = Number((k * k + 3.14 * y * y).toFixed(4));
          return outEx(
            "Arayüz üzerinden",
            fprog(SEKIL, [
              `Kare a(${k});`,
              `Daire b(${y});`,
              "const Sekil& s1 = a;",
              "const Sekil& s2 = b;",
              'std::cout << s1.alan() + s2.alan() << "\\n";',
            ]),
            [`${Number(total.toPrecision(6))}`],
            [
              `Kare: ${k * k}, Daire: 3.14 × ${y} × ${y} = ${Number((3.14 * y * y).toFixed(4))}. Toplam ${Number(total.toPrecision(6))}.`,
            ],
            ["Her referans gerçek türün alan()'ını çağırır."],
          );
        },
      },
      {
        name: "saf sanal yaz",
        make: (r) => {
          const v = int(r, 2, 20);
          return {
            kind: "fill",
            title: "Arayüzü tanımla",
            prompt: "Kaydedici sınıfında kaydet fonksiyonunu saf sanal yap.",
            code: fprog(
              [
                "class Kaydedici {",
                "public:",
                "    virtual ~Kaydedici() = default;",
                "    virtual int kaydet(int kayit) const ___;",
                "};",
                "",
                "class BellekKaydedici : public Kaydedici {",
                "public:",
                "    int kaydet(int kayit) const override {",
                "        return kayit + 1;",
                "    }",
                "};",
              ],
              [
                "BellekKaydedici b;",
                "const Kaydedici& k = b;",
                `std::cout << k.kaydet(${v}) << "\\n";`,
              ],
            ),
            accept: [["= 0", "=0"]],
            answer: ["= 0"],
            expected: [`${v + 1}`],
            traps: [
              {
                blank: 0,
                values: ["override"],
                message:
                  "Taban sınıfta geçersiz kılınacak bir şey yok; saf sanal için = 0 yazılır.",
              },
            ],
            hints: ["Gövdesiz sanal fonksiyon işareti."],
            solution: [`= 0: BellekKaydedici uygular, sonuç ${v + 1}.`],
          };
        },
      },
    ]),
    generator("orta-soyut", 1, "Orta", [
      {
        name: "ödeme yöntemleri",
        make: (r) => {
          const tut = int(r, 1, 9) * 100;
          const kom = int(r, 1, 5);
          const kind = int(r, 0, 1);
          const exp = kind === 0 ? tut + (tut * kom) / 100 : tut;
          return outEx(
            "Aynı arayüz, farklı ücret",
            fprog(
              [
                "class Odeme {",
                "public:",
                "    virtual ~Odeme() = default;",
                "    virtual int tutar(int fiyat) const = 0;",
                "};",
                "",
                "class Kart : public Odeme {",
                "public:",
                "    int komisyon;",
                "",
                "    Kart(int k) : komisyon(k) {",
                "    }",
                "",
                "    int tutar(int fiyat) const override {",
                "        return fiyat + fiyat * komisyon / 100;",
                "    }",
                "};",
                "",
                "class Havale : public Odeme {",
                "public:",
                "    int tutar(int fiyat) const override {",
                "        return fiyat;",
                "    }",
                "};",
                "",
                "int ode(const Odeme& o, int fiyat) {",
                "    return o.tutar(fiyat);",
                "}",
              ],
              [
                `Kart k(${kom});`,
                "Havale h;",
                `std::cout << ode(${kind === 0 ? "k" : "h"}, ${tut}) << "\\n";`,
              ],
            ),
            [`${exp}`],
            [
              kind === 0
                ? `Kart komisyon ekler: ${tut} + ${tut} × ${kom} / 100 = ${exp}.`
                : "Havale komisyonsuzdur.",
            ],
            ["ode fonksiyonu hangi nesneyle çağrıldı?"],
          );
        },
      },
      {
        name: "eksik uygulama",
        make: (r) =>
          concept(
            r,
            "Soyut kalır mı?",
            [
              {
                p: "Sekil'in iki saf sanal fonksiyonu var: alan ve cevre. Kare yalnız alan'ı geçersiz kıldı. Kare k; satırı?",
                a: "Derlenmez: Kare hâlâ soyut (cevre eksik)",
                w: {
                  "Derlenir; cevre 0 döner":
                    "Saf sanal fonksiyonun varsayılan gövdesi yoktur.",
                  "Derlenir; cevre çağrılınca çöker":
                    "Derleyici nesne oluşturmaya izin vermez.",
                  "Derlenir; uyarı verir": "Hatadır.",
                },
              },
              {
                p: "Soyut sınıfın kurucusu olabilir mi?",
                h: "Türetilmiş nesne kurulurken taban kısmını kim başlatır?",
                a: "Evet; türetilmiş nesne kurulurken taban kısmı başlatmak için çalışır",
                w: {
                  "Hayır, soyut sınıfın kurucusu olamaz":
                    "Olabilir; yalnız doğrudan nesne oluşturulamaz.",
                  "Evet, ve Sekil s; böylece derlenir":
                    "Kurucu olsa da soyut sınıftan nesne oluşturulamaz.",
                  "Yalnız static olabilir": "Kurucu static olamaz.",
                },
              },
            ],
            "Bütün saf sanal fonksiyonlar uygulanmalı.",
          ),
      },
      {
        name: "kiralama",
        make: (r) => {
          const g = int(r, 2, 7);
          const o = int(r, 5, 12) * 100;
          const kam = int(r, 8, 20) * 100;
          const ek2 = int(r, 1, 5) * 100;
          return {
            kind: "predict",
            title: "Kiralama ücretleri",
            prompt: "Program sonunda toplam kaç olur?",
            code: fprog(
              [
                "class Arac {",
                "public:",
                "    virtual ~Arac() = default;",
                "    virtual int gunluk() const = 0;",
                "",
                "    int ucret(int gun) const {",
                "        return gunluk() * gun;",
                "    }",
                "};",
                "",
                "class Otomobil : public Arac {",
                "public:",
                "    int gunluk() const override {",
                `        return ${o};`,
                "    }",
                "};",
                "",
                "class Kamyonet : public Arac {",
                "public:",
                "    int gunluk() const override {",
                `        return ${kam} + ${ek2};`,
                "    }",
                "};",
              ],
              [
                "Otomobil a;",
                "Kamyonet b;",
                `int toplam = a.ucret(${g}) + b.ucret(1);`,
              ],
            ),
            fields: [
              {
                key: "toplam",
                label: "toplam",
                answer: o * g + kam + ek2,
                format: "signed",
              },
            ],
            traps: [],
            hints: [
              "ucret sanal olmayan ortak fonksiyon; içinde sanal gunluk() çağrılıyor.",
            ],
            solution: [
              `Otomobil: ${o} × ${g} = ${o * g}; Kamyonet: ${kam + ek2} × 1. Toplam ${o * g + kam + ek2}. Ortak kod tabanda, değişen kısım sanal fonksiyonda.`,
            ],
          };
        },
      },
    ]),
    generator("zor-soyut", 1, "Zor", [
      {
        name: "şablon yöntem",
        make: (r) => {
          const xs = [int(r, 1, 9), int(r, 1, 9), int(r, 1, 9)];
          const kind = int(r, 0, 1);
          const res =
            kind === 0 ? xs.reduce((a, b) => a + b, 0) : Math.max(...xs);
          return outEx(
            "Ortak algoritma, değişen adım",
            fprog(
              [
                "class Rapor {",
                "public:",
                "    virtual ~Rapor() = default;",
                "    virtual int birlestir(int a, int b) const = 0;",
                "",
                "    int hesapla(const int d[], int n) const {",
                "        int s = d[0];",
                "        for (int i = 1; i < n; i++) {",
                "            s = birlestir(s, d[i]);",
                "        }",
                "        return s;",
                "    }",
                "};",
                "",
                "class Toplam : public Rapor {",
                "public:",
                "    int birlestir(int a, int b) const override {",
                "        return a + b;",
                "    }",
                "};",
                "",
                "class EnBuyuk : public Rapor {",
                "public:",
                "    int birlestir(int a, int b) const override {",
                "        return a > b ? a : b;",
                "    }",
                "};",
              ],
              [
                `int satis[3] = {${xs.join(", ")}};`,
                `${kind === 0 ? "Toplam" : "EnBuyuk"} rapor;`,
                'std::cout << rapor.hesapla(satis, 3) << "\\n";',
              ],
            ),
            [`${res}`],
            [
              "hesapla taban sınıfta bir kez yazıldı; yalnız birleştirme adımı türetilmiş sınıflarda değişiyor.",
            ],
            ["rapor hangi sınıftan?"],
          );
        },
      },
      {
        name: "arayüz tasarımı",
        make: (r) =>
          concept(
            r,
            "Tasarım",
            [
              {
                p: "Notları dosyaya ya da belleğe kaydedebilen bir program sınamalarda dosya kullanmak istemiyor. En iyi tasarım?",
                a: "Soyut Kaydedici arayüzü; DosyaKaydedici ve BellekKaydedici onu uygular",
                w: {
                  "Her yerde if (sinama) kontrolü": "Kod dağılır ve unutulur.",
                  "İki ayrı program yazmak": "Tekrar ve tutarsızlık.",
                  "Genel bir bayrak değişkeni":
                    "Arayüz bağımlılığı tek yerde toplar; bayrak her yere sızar.",
                },
              },
              {
                p: "Yeni bir şekil (Ucgen) eklemek için alan toplayan döngüde ne değişmeli?",
                a: "Hiçbir şey; yalnız Sekil'den türeyen yeni bir sınıf yazılır",
                w: {
                  "Döngüye yeni bir if eklenmeli":
                    "Çok biçimlilik bunu gereksiz kılar.",
                  "Sekil sınıfı yeniden yazılmalı": "Arayüz aynı kalır.",
                  "Bütün şekiller yeniden derlenmeli ama kod aynı kalmalı":
                    "Kod değişmez; yalnız yeni sınıf eklenir.",
                },
              },
            ],
            "Program arayüze göre yazılır.",
          ),
      },
      {
        name: "stok değeri",
        make: (r) => {
          const a = int(r, 2, 9);
          const pa = int(r, 10, 50);
          const b = int(r, 2, 9);
          const pb = int(r, 100, 500);
          const kdv = 20;
          const total = a * pa + Math.trunc((b * pb * (100 + kdv)) / 100);
          return {
            kind: "predict",
            title: "Farklı vergiler",
            prompt: "Program sonunda deger kaç olur?",
            code: fprog(
              [
                "class Urun {",
                "public:",
                "    int adet;",
                "    int fiyat;",
                "",
                "    Urun(int a, int f) : adet(a), fiyat(f) {",
                "    }",
                "",
                "    virtual ~Urun() = default;",
                "    virtual int stokDegeri() const = 0;",
                "};",
                "",
                "class Gida : public Urun {",
                "public:",
                "    Gida(int a, int f) : Urun(a, f) {",
                "    }",
                "",
                "    int stokDegeri() const override {",
                "        return adet * fiyat;",
                "    }",
                "};",
                "",
                "class Elektronik : public Urun {",
                "public:",
                "    Elektronik(int a, int f) : Urun(a, f) {",
                "    }",
                "",
                "    int stokDegeri() const override {",
                `        return adet * fiyat * ${100 + kdv} / 100;`,
                "    }",
                "};",
              ],
              [
                `Gida g(${a}, ${pa});`,
                `Elektronik e(${b}, ${pb});`,
                "const Urun* depo[2] = {&g, &e};",
                "int deger = 0;",
                "for (int i = 0; i < 2; i++) {",
                "    deger += depo[i]->stokDegeri();",
                "}",
              ],
            ),
            fields: [
              { key: "deger", label: "deger", answer: total, format: "signed" },
            ],
            traps: [
              {
                values: { deger: a * pa + b * pb },
                message: "Elektronik sürümü KDV ekler.",
              },
            ],
            hints: ["Elektronik değerine %20 eklenir (tamsayı bölmesi)."],
            solution: [
              `Gıda ${a} × ${pa} = ${a * pa}; Elektronik ${b} × ${pb} × 120 / 100 = ${total - a * pa}. Toplam ${total}.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [ref("language/abstract_class", "Soyut sınıflar")],
};

export const LESSONS: Record<string, LessonContent> = {
  [kalitim.id]: kalitim,
  [cokBicimlilik.id]: cokBicimlilik,
  [soyutSinif.id]: soyutSinif,
};
