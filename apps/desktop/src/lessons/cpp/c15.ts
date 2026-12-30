/**
 * C15 Dosya ve hata yönetimi (0.7.1D): dosya akışları, istisnalar ve hata bildirme yolları.
 * Dosya örnekleri doğrulayıcının geçici klasöründe çalışır. Programlar paralel çalıştığı için her
 * program kendi parametrelerinden türeyen ayrı bir dosya adı kullanır. std::expected C++23
 * olduğundan (/std:c++20 ile derlenmez) yalnız çalıştırılmayan parça olarak gösterilir.
 */
import type { LessonContent } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import type { Q } from "./common.ts";
import { at, concept, ek, fprog, outEx, prog, ref, st } from "./common.ts";

const FS = ["#include <fstream>", "#include <iostream>", "#include <string>"];
const EX = ["#include <iostream>", "#include <stdexcept>", "#include <string>"];
const OPT = ["#include <iostream>", "#include <optional>", "#include <string>"];

/* ================= Ders: Dosya işlemleri ================= */

const DOSYA_TRACE = prog(
  [
    "{",
    '    std::ofstream yaz("notlar_izleme.txt");',
    '    yaz << 70 << "\\n" << 85 << "\\n" << 90 << "\\n";',
    "}",
    'std::ifstream oku("notlar_izleme.txt");',
    "if (!oku) {",
    '    std::cout << "dosya acilamadi\\n";',
    "    return 1;",
    "}",
    "int puan = 0;",
    "int toplam = 0;",
    "int adet = 0;",
    "while (oku >> puan) {",
    "    toplam += puan;",
    "    adet++;",
    "}",
    'std::cout << adet << " not, ortalama " << toplam / adet << "\\n";',
  ],
  FS,
);

const dosyaIslemleri: LessonContent = {
  id: "cpp.c15-dosya-islemleri",
  topic: "cpp.C15.dosya-islemleri",
  why: "Program kapandığında değişkenlerdeki her şey kaybolur. Notları, stok kayıtlarını ya da ayarları bir sonraki çalıştırmada geri bulmak için verinin dosyaya yazılması gerekir. C++'ta dosyalar, std::cout ve std::cin ile aynı biçimde kullanılan akışlarla (stream) okunur ve yazılır.",
  use: "Not defterleri, oyun kayıtları, sensör ölçüm günlükleri (log), ayar dosyaları ve basit CSV tablolarının okunup yazılması dosya akışlarıyla yapılır.",
  intro: [
    {
      heading: "ofstream ile yazma",
      paragraphs: [
        '#include <fstream> ile gelen std::ofstream (output file stream) bir dosyaya yazar. std::ofstream yaz("notlar.txt"); dosyayı açar (yoksa oluşturur, varsa içeriğini siler). Sonra yaz << 70 << "\\n"; tıpkı std::cout gibi kullanılır.',
      ],
    },
    {
      heading: "ifstream ile okuma ve açılma denetimi",
      paragraphs: [
        "std::ifstream (input file stream) dosyadan okur ve std::cin gibi kullanılır: oku >> puan bir sayı okur. Dosya bulunamazsa ya da açılamazsa akış hatalı duruma geçer; bu yüzden açtıktan hemen sonra if (!oku) ile denetlenmelidir.",
        "while (oku >> puan) döngüsü, okuma başarılı olduğu sürece devam eder; dosya bitince ya da sayı olmayan bir şey gelince durur. Adım adım izleme üç notu yazıp geri okuyor.",
      ],
    },
    {
      heading: "Kapanış ve RAII",
      paragraphs: [
        "Akış nesnesi kapsamından çıkınca destructor'ı dosyayı kendiliğinden kapatır ve tampondaki veriyi diske yazar. Kaynağın nesnenin ömrüne bağlanmasına RAII (Resource Acquisition Is Initialization) denir. İzlemedeki { } bloğu, yazma akışını okumadan önce kapatmak için kullanıldı. Gerekirse yaz.close() ile erken de kapatılabilir.",
      ],
    },
  ],
  details: [
    {
      heading: "Satır satır okuma",
      paragraphs: [
        "std::getline(akış, metin) boşlukları korur ve akışı döndürür. Koşulda başarısız okuma false sayılır. Son satırda satır sonu yoksa çıkarılan metin yine işlenir. Akış zaten başarısızsa yeni okuma başlamaz ve metin korunur. Okuma başlar ama hemen dosya sonuna ulaşılırsa metin temizlenmiş olur. Döngüden sonra metnin boş olduğunu varsayma.",
        "Örnekler yazılabilir, boş bir çalışma klasörü ve başarılı dosya işlemleri varsayar. Gerçek programda açma, yazma ve kapatma sonuçlarını denetle. Metin kipinde satır sonlarının diskteki gösterimi işletim sistemine göre değişebilir.",
      ],
      code: prog(
        [
          "{",
          '    std::ofstream yaz("liste_getline.txt");',
          '    yaz << "Suc ve Ceza\\n" << "Kuyucakli Yusuf\\n";',
          "}",
          'std::ifstream oku("liste_getline.txt");',
          "std::string satir;",
          "int no = 1;",
          "while (std::getline(oku, satir)) {",
          '    std::cout << no << ". " << satir << "\\n";',
          "    no++;",
          "}",
        ],
        FS,
      ),
      output: ["1. Suc ve Ceza", "2. Kuyucakli Yusuf"],
    },
    {
      heading: "Sonuna ekleme",
      paragraphs: [
        'std::ofstream varsayılan olarak dosyayı sıfırdan yazar. Var olan içeriğin sonuna eklemek için std::ios::app kipi verilir: std::ofstream ek("gunluk.txt", std::ios::app);',
      ],
      code: prog(
        [
          "{",
          '    std::ofstream yaz("gunluk_app.txt");',
          '    yaz << "acildi\\n";',
          "}",
          "{",
          '    std::ofstream ek("gunluk_app.txt", std::ios::app);',
          '    ek << "kaydedildi\\n";',
          "}",
          'std::ifstream oku("gunluk_app.txt");',
          "std::string satir;",
          "while (std::getline(oku, satir)) {",
          '    std::cout << satir << "\\n";',
          "}",
        ],
        FS,
      ),
      output: ["acildi", "kaydedildi"],
    },
    {
      heading: "Olmayan dosya",
      paragraphs: [
        "Açılamayan dosyadan okumaya çalışmak hata vermez ama hiçbir şey okunmaz; denetim yapılmazsa program sessizce yanlış sonuç üretir.",
      ],
      code: prog(
        [
          'std::ifstream oku("boyle_bir_dosya_yok.txt");',
          "if (!oku) {",
          '    std::cout << "dosya acilamadi\\n";',
          "}",
        ],
        FS,
      ),
      output: ["dosya acilamadi"],
    },
  ],
  trace: {
    code: DOSYA_TRACE,
    vars: ["puan", "toplam", "adet"],
    steps: [
      st(
        null,
        {},
        [],
        "Önce bir blok içinde dosyaya üç not yazılır; blok bitince yazma akışı kapanır. Sonra aynı dosya okunur.",
      ),
      st(
        at(DOSYA_TRACE, 'yaz << 70 << "\\n" << 85 << "\\n" << 90 << "\\n";'),
        {},
        [],
        "Notlar ekrana değil dosyaya yazılır; ekranda bir şey görünmez.",
      ),
      st(
        null,
        {},
        [],
        "Blok bitti: yaz'ın destructor'ı dosyayı kapattı (RAII).",
      ),
      st(
        at(DOSYA_TRACE, "int adet = 0;"),
        { puan: "0", toplam: "0", adet: "0" },
        [],
        "Dosya açıldı, if (!oku) denetimi geçti.",
      ),
      st(
        at(DOSYA_TRACE, "while (oku >> puan) {"),
        { puan: "70", toplam: "0", adet: "0" },
        [],
        "İlk sayı okundu: 70.",
      ),
      st(
        at(DOSYA_TRACE, "toplam += puan;"),
        { puan: "70", toplam: "70", adet: "0" },
        [],
        "Toplama eklendi.",
      ),
      st(
        at(DOSYA_TRACE, "while (oku >> puan) {"),
        { puan: "85", toplam: "70", adet: "1" },
        [],
        "İkinci sayı: 85.",
      ),
      st(
        at(DOSYA_TRACE, "toplam += puan;"),
        { puan: "85", toplam: "155", adet: "1" },
        [],
        "toplam = 155.",
      ),
      st(
        at(DOSYA_TRACE, "while (oku >> puan) {"),
        { puan: "90", toplam: "155", adet: "2" },
        [],
        "Üçüncü sayı: 90.",
      ),
      st(
        at(DOSYA_TRACE, "toplam += puan;"),
        { puan: "90", toplam: "245", adet: "2" },
        [],
        "toplam = 245.",
      ),
      st(
        null,
        { toplam: "245", adet: "3" },
        [],
        "Dördüncü okuma dosya sonuna çarptı; oku >> puan false oldu, döngü bitti.",
      ),
      st(
        at(
          DOSYA_TRACE,
          'std::cout << adet << " not, ortalama " << toplam / adet << "\\n";',
        ),
        { toplam: "245", adet: "3" },
        ["3 not, ortalama 81"],
        "245 / 3 = 81 (tamsayı bölmesi).",
      ),
    ],
  },
  terms: [
    {
      tr: "Akış",
      en: "stream",
      meaning:
        "Verinin sırayla okunduğu ya da yazıldığı kanal; std::cout, std::cin ve dosya akışları.",
    },
    {
      tr: "Çıkış dosya akışı",
      en: "std::ofstream",
      meaning: "Dosyaya yazmak için kullanılan akış.",
    },
    {
      tr: "Giriş dosya akışı",
      en: "std::ifstream",
      meaning: "Dosyadan okumak için kullanılan akış.",
    },
    {
      tr: "Ekleme kipi",
      en: "std::ios::app",
      meaning: "Dosyanın sonuna ekleyerek yazma.",
    },
    {
      tr: "RAII",
      en: "Resource Acquisition Is Initialization",
      meaning: "Kaynağın nesneyle alınıp destructor'da bırakılması.",
    },
  ],
  mistakes: [
    {
      mistake: "Dosyanın açıldığını denetlememek",
      why: "Yanlış ad ya da yetki sorunu olduğunda okuma sessizce başarısız olur; sonuçlar sıfır ya da eski kalır.",
      fix: "Açtıktan hemen sonra if (!akis) ile denetle ve kullanıcıya bildir.",
    },
    {
      mistake: "while (!oku.eof()) ile okumak",
      why: "eof ancak okuma başarısız olduktan sonra true olur; son değer iki kez işlenebilir.",
      fix: "while (oku >> x) ya da while (std::getline(oku, satir)) kullan.",
    },
    {
      mistake:
        "Var olan dosyaya eklemek isterken ofstream'i varsayılan kipte açmak",
      why: "Varsayılan kip dosyayı boşaltır; eski kayıtlar silinir.",
      fix: "std::ios::app kipini kullan.",
    },
    {
      mistake:
        "Yazdıktan hemen sonra aynı dosyayı açık yazma akışıyla okumaya çalışmak",
      why: "Veri tamponda bekleyebilir; okuma eksik içerik görebilir.",
      fix: "Yazma akışını kapat (kapsamı bitir ya da close() çağır), sonra oku.",
    },
  ],
  realWorld: [
    "Depo yazılımları stok kayıtlarını her satırda bir ürün olacak biçimde metin dosyalarına yazar ve açılışta okur.",
    "Sensör kartları ölçümleri zaman damgasıyla bir günlük dosyasının sonuna (ios::app) ekler.",
  ],
  exercises: [
    generator("kolay-dosya", 1, "Kolay", [
      {
        name: "yaz ve topla",
        make: (r, first) => {
          const xs = first
            ? [12, 30, 8]
            : [int(r, 1, 50), int(r, 1, 50), int(r, 1, 50)];
          const ad = `sayilar_${xs.join("_")}.txt`;
          return outEx(
            "Dosyadan toplam",
            prog(
              [
                "{",
                `    std::ofstream yaz("${ad}");`,
                `    yaz << ${xs.join(' << " " << ')};`,
                "}",
                `std::ifstream oku("${ad}");`,
                "int x = 0;",
                "int toplam = 0;",
                "while (oku >> x) {",
                "    toplam += x;",
                "}",
                'std::cout << toplam << "\\n";',
              ],
              FS,
            ),
            [`${xs.reduce((a, b) => a + b, 0)}`],
            [
              "Sayılar boşlukla ayrılarak yazıldı; >> boşlukları atlayarak her sayıyı okur.",
            ],
            [`Dosya içeriği: ${xs.join(" ")}`],
          );
        },
      },
      {
        name: "akış türleri",
        make: (r) =>
          concept(
            r,
            "Hangi akış?",
            [
              {
                p: "Bir dosyaya yazmak için hangi tür kullanılır?",
                a: "std::ofstream",
                w: {
                  "std::ifstream": "ifstream okumak içindir.",
                  "std::cin": "cin klavyeden okur.",
                  "std::string": "string bir metin türüdür, akış değildir.",
                },
              },
              {
                p: 'std::ofstream yaz("kayit.txt"); satırı, kayit.txt zaten varsa ne yapar?',
                a: "İçeriğini siler ve baştan yazar",
                w: {
                  "Sonuna ekler": "Eklemek için std::ios::app gerekir.",
                  "Hata verir": "Var olan dosya açılabilir.",
                  "Dosyayı okur": "ofstream yazmak içindir.",
                },
              },
              {
                p: "Akış nesnesi kapsamından çıkınca dosyaya ne olur?",
                a: "Destructor dosyayı kapatır ve tamponu diske yazar",
                w: {
                  "Dosya silinir": "Dosya silinmez.",
                  "Açık kalır; close() zorunludur":
                    "RAII sayesinde kendiliğinden kapanır.",
                  "Program çöker": "Bu olağan bir durumdur.",
                },
              },
            ],
            "o: output (yaz), i: input (oku).",
          ),
      },
      {
        name: "akış adı",
        make: (r) => {
          const v = int(r, 10, 99);
          const ad = `deger_${v}.txt`;
          return {
            kind: "fill",
            title: "Yazma akışı",
            prompt: "Dosyaya yazacak akışın türünü yaz.",
            code: prog(
              [
                "{",
                `    std::___ yaz("${ad}");`,
                `    yaz << ${v};`,
                "}",
                `std::ifstream oku("${ad}");`,
                "int x = 0;",
                "oku >> x;",
                'std::cout << x + 1 << "\\n";',
              ],
              FS,
            ),
            accept: [["ofstream"]],
            answer: ["ofstream"],
            expected: [`${v + 1}`],
            traps: [
              {
                blank: 0,
                values: ["ifstream"],
                message:
                  "ifstream okumak içindir; yazmak için ofstream gerekir.",
              },
            ],
            hints: ["output file stream"],
            solution: [
              `ofstream ile ${v} yazılır, geri okunur ve 1 eklenir: ${v + 1}.`,
            ],
          };
        },
      },
    ]),
    generator("orta-dosya", 1, "Orta", [
      {
        name: "satır say",
        make: (r) => {
          const lines = pick(r, [
            ["Ankara Kalesi", "Anitkabir", "Kugulu Park"],
            ["kalem 3", "silgi 10", "defter 4", "cetvel 2"],
            ["Ece 90", "Ali 75"],
            ["sicaklik 21.5", "nem 40", "basinc 1012", "ruzgar 12", "isik 300"],
          ]);
          const ad = `satirlar_${lines.length}_${lines[0]?.length}.txt`;
          return {
            kind: "predict",
            title: "Kaç satır?",
            prompt: "Program sonunda sayac kaç olur?",
            code: prog(
              [
                "{",
                `    std::ofstream yaz("${ad}");`,
                ...lines.map((l) => `    yaz << "${l}\\n";`),
                "}",
                `std::ifstream oku("${ad}");`,
                "std::string satir;",
                "int sayac = 0;",
                "while (std::getline(oku, satir)) {",
                "    sayac++;",
                "}",
              ],
              FS,
            ),
            fields: [
              {
                key: "sayac",
                label: "sayac",
                answer: lines.length,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { sayac: lines.length * 2 },
                message:
                  "getline bir seferde bütün satırı (boşluklarıyla) okur.",
              },
            ],
            hints: ["getline her çağrıda bir satır okur."],
            solution: [
              `${lines.length} satır yazıldı ve getline ile ${lines.length} kez okundu.`,
            ],
          };
        },
      },
      {
        name: "app ya da değil",
        make: (r) => {
          const app = r() < 0.5;
          const k = int(r, 2, 4);
          const ad = `gunluk_${app ? "a" : "b"}${k}.txt`;
          return outEx(
            "Ekleme kipi",
            prog(
              [
                "{",
                `    std::ofstream yaz("${ad}");`,
                ...Array.from(
                  { length: k },
                  (_, i) => `    yaz << "kayit ${i + 1}\\n";`,
                ),
                "}",
                "{",
                `    std::ofstream ek("${ad}"${app ? ", std::ios::app" : ""});`,
                '    ek << "son\\n";',
                "}",
                `std::ifstream oku("${ad}");`,
                "std::string satir;",
                "std::string son;",
                "int n = 0;",
                "while (std::getline(oku, satir)) {",
                "    n++;",
                "    son = satir;",
                "}",
                'std::cout << n << " " << son << "\\n";',
              ],
              FS,
            ),
            [`${app ? k + 1 : 1} son`],
            [
              app
                ? "std::ios::app ile açıldı: eski kayıtlar kaldı, son sona eklendi."
                : "Kip verilmedi: ikinci açılış dosyayı boşalttı, yalnız son kaldı.",
            ],
            ["İkinci ofstream hangi kipte açıldı?"],
            [
              {
                output: [`${app ? 1 : k + 1} son`],
                message: app
                  ? "app kipi eski içeriği korur."
                  : "Varsayılan kip dosyayı boşaltır.",
              },
            ],
          );
        },
      },
      {
        name: "açılmayan dosya",
        make: (r) => {
          const kontrol = r() < 0.5;
          const ad = `olmayan_dosya_${int(r, 100, 999)}.txt`;
          return outEx(
            "Denetim",
            prog(
              [
                `std::ifstream oku("${ad}");`,
                "int x = -1;",
                ...(kontrol
                  ? ["if (!oku) {", '    std::cout << "hata\\n";', "}"]
                  : []),
                "oku >> x;",
                'std::cout << x << "\\n";',
              ],
              FS,
            ),
            kontrol ? ["hata", "-1"] : ["-1"],
            [
              `Dosya yok; akış açılışta hatalı duruma geçti. Hatalı akıştan okuma hiç yapılmaz, x eski değeri -1'de kalır.${kontrol ? " Denetim hatayı önceden bildirdi." : " Denetim olmadığından program bunu fark etmedi."}`,
            ],
            ["Hatalı akış okumayı atlar."],
          );
        },
      },
    ]),
    generator("zor-dosya", 1, "Zor", [
      {
        name: "kayıt dosyası",
        make: (r) => {
          const names = pick(r, [
            ["Ece", "Mert", "Ada"],
            ["Kerem", "Zeynep", "Deniz"],
            ["Can", "Elif", "Bora"],
          ]);
          const ps = names.map(() => int(r, 40, 100));
          const best = ps.indexOf(Math.max(...ps));
          const ad = `kayitlar_${names[0]}_${ps.join("_")}.txt`;
          return outEx(
            "En yüksek puan",
            prog(
              [
                "{",
                `    std::ofstream yaz("${ad}");`,
                ...names.map((n, i) => `    yaz << "${n} ${ps[i]}\\n";`),
                "}",
                `std::ifstream oku("${ad}");`,
                "std::string ad;",
                "std::string enIyi;",
                "int puan = 0;",
                "int enYuksek = -1;",
                "while (oku >> ad >> puan) {",
                "    if (puan > enYuksek) {",
                "        enYuksek = puan;",
                "        enIyi = ad;",
                "    }",
                "}",
                'std::cout << enIyi << " " << enYuksek << "\\n";',
              ],
              FS,
            ),
            [`${names[best]} ${ps[best]}`],
            [
              "Her satırda bir ad ve bir puan var; oku >> ad >> puan ikisini birlikte okur. En yüksek puanlı kayıt tutulur.",
            ],
            [`Puanlar: ${ps.join(", ")}`],
          );
        },
      },
      {
        name: "stok değeri",
        make: (r) => {
          const items = [0, 1, 2].map(() => [int(r, 1, 20), int(r, 5, 50)]);
          const total = items.reduce(
            (s, [a, f]) => s + (a as number) * (f as number),
            0,
          );
          const ad = `stok_${items.flat().join("_")}.txt`;
          return {
            kind: "predict",
            title: "Depo değeri",
            prompt: "Program sonunda deger kaç olur?",
            code: prog(
              [
                "{",
                `    std::ofstream yaz("${ad}");`,
                ...items.map(
                  ([a, f]) => `    yaz << ${a} << " " << ${f} << "\\n";`,
                ),
                "}",
                `std::ifstream oku("${ad}");`,
                "int adet = 0;",
                "int fiyat = 0;",
                "int deger = 0;",
                "while (oku >> adet >> fiyat) {",
                "    deger += adet * fiyat;",
                "}",
              ],
              FS,
            ),
            fields: [
              { key: "deger", label: "deger", answer: total, format: "signed" },
            ],
            traps: [],
            hints: ["Her satır: adet fiyat."],
            solution: [
              `${items.map(([a, f]) => `${a} × ${f}`).join(" + ")} = ${total}.`,
            ],
          };
        },
      },
      {
        name: "RAII ve tampon",
        make: (r) => {
          const q: Q[] = [
            {
              p: "Bir fonksiyon dosyayı std::ofstream ile açıp yazıyor ve close() çağırmadan dönüyor. Dosyaya ne olur?",
              a: "Akışın destructor'ı çalışır; dosya kapanır ve veri yazılır",
              w: {
                "Veri kaybolur": "Destructor tamponu boşaltır.",
                "Dosya açık kalır ve kilitlenir":
                  "Nesne yok olunca dosya kapanır.",
                "Derleme hatası olur": "close() zorunlu değildir.",
              },
            },
            {
              p: "while (!oku.eof()) { oku >> x; toplam += x; } döngüsünün sorunu nedir?",
              a: "Son okuma başarısız olduğunda x yine toplama eklenir",
              w: {
                "Hiç sorun yok":
                  "eof ancak başarısız okumadan sonra true olur.",
                "İlk sayı atlanır": "İlk sayı okunur.",
                "Sonsuz döngü olur":
                  "eof sonunda true olur; sorun çift sayımdır.",
              },
            },
            {
              p: "Programın her çalışmada eski kayıtları koruyarak yeni kayıt eklemesi için dosya nasıl açılmalı?",
              a: "std::ofstream f(ad, std::ios::app);",
              w: {
                "std::ofstream f(ad);": "Varsayılan kip dosyayı boşaltır.",
                "std::ifstream f(ad);": "ifstream yazamaz.",
                "Her seferinde farklı adla": "Kayıtlar dağılır.",
              },
            },
          ];
          return concept(
            r,
            "Doğru dosya kullanımı",
            q,
            "Destructor'ı ve okuma denetimini düşün.",
          );
        },
      },
    ]),
  ],
  sources: [ref("io/basic_fstream", "Dosya akışları")],
};

/* ================= Ders: İstisnalar ================= */

const BOL = [
  "int bol(int a, int b) {",
  "    if (b == 0) {",
  '        throw std::runtime_error("sifira bolme");',
  "    }",
  "    return a / b;",
  "}",
];

const IST_TRACE = fprog(
  BOL,
  [
    "try {",
    '    std::cout << bol(10, 2) << "\\n";',
    '    std::cout << bol(1, 0) << "\\n";',
    '    std::cout << "bu satir yazilmaz\\n";',
    "} catch (const std::runtime_error& e) {",
    '    std::cout << "hata: " << e.what() << "\\n";',
    "}",
    'std::cout << "devam\\n";',
  ],
  EX,
);

const istisnalar: LessonContent = {
  id: "cpp.c15-istisnalar",
  topic: "cpp.C15.istisnalar",
  why: "Bazı hatalar, hatanın oluştuğu yerde çözülemez: sıfıra bölme, bulunamayan kayıt ya da bozuk dosya. Hatayı yakalayıp ne yapılacağına karar verecek kod çoğu zaman birkaç fonksiyon yukarıdadır. İstisnalar (exceptions), hatayı oluştuğu yerden onu ele alabilecek yere taşır ve aradaki nesnelerin düzgünce yok edilmesini sağlar.",
  use: 'Kütüphaneler geçersiz argümanları (std::invalid_argument), aralık dışı erişimleri (std::out_of_range) ve çalışma sırasındaki hataları (std::runtime_error) istisnayla bildirir. Banka işlemleri, dosya okuma ve ağ iletişimi gibi "yolunda gitmeyebilecek" işlemlerde kullanılır.',
  intro: [
    {
      heading: "throw",
      paragraphs: [
        'throw std::runtime_error("sifira bolme"); bir istisna fırlatır. Fonksiyonun geri kalanı çalışmaz; denetim, istisnayı yakalayabilecek en yakın catch bloğuna atlar.',
      ],
    },
    {
      heading: "try ve catch",
      paragraphs: [
        "İstisna fırlatabilecek kod try bloğuna yazılır. Ardından gelen catch (const std::runtime_error& e) bloğu bu türdeki istisnayı yakalar; e.what() fırlatılırken verilen iletiyi döndürür. try içinde istisnadan sonraki satırlar atlanır, program catch'ten sonra devam eder.",
        'Adım adım izlemede ikinci bölme istisna fırlatıyor ve "bu satir yazilmaz" satırı gerçekten atlanıyor.',
      ],
    },
    {
      heading: "std::exception ailesi",
      paragraphs: [
        "Standart istisnaların hepsi std::exception'dan türer. catch (const std::exception& e) bu ailenin tümünü yakalar. İstisnalar referansla (const&) yakalanmalıdır; değerle yakalamak dilimlemeye (slicing) yol açar.",
      ],
      table: {
        head: ["Tür", "Başlık", "Ne zaman"],
        rows: [
          [
            "std::runtime_error",
            "<stdexcept>",
            "Çalışma sırasında öngörülemeyen hata",
          ],
          [
            "std::invalid_argument",
            "<stdexcept>",
            'Geçersiz argüman (ör. std::stoi("abc"))',
          ],
          [
            "std::out_of_range",
            "<stdexcept>",
            "Aralık dışı erişim (ör. metin.at(100))",
          ],
          [
            "std::exception",
            "<exception>",
            "Bütün standart istisnaların tabanı",
          ],
        ],
      },
    },
  ],
  details: [
    {
      heading: "Yığın çözülmesi",
      paragraphs: [
        "İstisna fonksiyonlardan yukarı doğru ilerlerken çıkılan her kapsamdaki yerel nesnelerin destructor'ları çalışır (stack unwinding). Böylece RAII ile tutulan dosyalar ve bellek istisna olsa bile serbest bırakılır.",
      ],
      code: fprog(
        [
          "struct Kaynak {",
          "    std::string ad;",
          "",
          "    ~Kaynak() {",
          '        std::cout << "~" << ad << "\\n";',
          "    }",
          "};",
          "",
          "void ic() {",
          '    Kaynak k{"dosya"};',
          '    throw std::runtime_error("okuma hatasi");',
          "}",
        ],
        [
          "try {",
          '    Kaynak b{"baglanti"};',
          "    ic();",
          "} catch (const std::exception& e) {",
          '    std::cout << "yakalandi: " << e.what() << "\\n";',
          "}",
        ],
        EX,
      ),
      output: ["~dosya", "~baglanti", "yakalandi: okuma hatasi"],
    },
    {
      heading: "Birden çok catch",
      paragraphs: [
        "catch blokları yukarıdan aşağıya denenir; ilk uyan çalışır. Bu yüzden özel türler genel std::exception'dan önce yazılır. catch (...) ise türü ne olursa olsun her istisnayı yakalar; yazılacaksa en sona konur. Bir catch bloğunda yalnız throw; yazmak, yakalanan istisnayı yukarıdaki kata yeniden fırlatır.",
      ],
      code: prog(
        [
          'std::string ad = "Ece";',
          "try {",
          '    std::cout << ad.at(10) << "\\n";',
          "} catch (const std::out_of_range&) {",
          '    std::cout << "aralik disi\\n";',
          "} catch (const std::exception&) {",
          '    std::cout << "genel hata\\n";',
          "}",
        ],
        EX,
      ),
      output: ["aralik disi"],
    },
    {
      heading: "noexcept",
      paragraphs: [
        "noexcept ile işaretlenen fonksiyon istisna fırlatmayacağına söz verir. Söz bozulur ve bir istisna böyle bir fonksiyondan dışarı çıkmaya çalışırsa program std::terminate ile hemen sonlanır; catch blokları çalışmaz. Bu nedenle noexcept yalnız gerçekten hata fırlatmayan fonksiyonlarda (ör. basit erişim fonksiyonları, destructor'lar) kullanılır.",
      ],
      code: [
        "int kare(int x) noexcept {     // hata fırlatmaz: güvenli",
        "    return x * x;",
        "}",
        "void yanlis() noexcept {",
        '    throw std::runtime_error("x"); // çalıştırılırsa program sonlanır',
        "}",
      ],
    },
  ],
  trace: {
    code: IST_TRACE,
    vars: [],
    steps: [
      st(
        null,
        {},
        [],
        "bol, b sıfırsa std::runtime_error fırlatır. main çağrıları try bloğunda yapıyor.",
      ),
      st(
        at(IST_TRACE, 'std::cout << bol(10, 2) << "\\n";'),
        {},
        ["5"],
        "İlk bölme sorunsuz: 10 / 2 = 5.",
      ),
      st(
        null,
        {},
        ["5"],
        'bol(1, 0) içinde throw çalıştı. return satırına hiç gelinmedi; denetim try bloğundan çıkıp catch\'e atladı. "bu satir yazilmaz" atlandı.',
      ),
      st(
        at(IST_TRACE, 'std::cout << "hata: " << e.what() << "\\n";'),
        {},
        ["5", "hata: sifira bolme"],
        "catch, runtime_error türündeki istisnayı yakaladı; e.what() iletiyi verdi.",
      ),
      st(
        at(IST_TRACE, 'std::cout << "devam\\n";'),
        {},
        ["5", "hata: sifira bolme", "devam"],
        "Hata ele alındı; program catch bloğundan sonra olağan biçimde devam ediyor.",
      ),
    ],
  },
  terms: [
    {
      tr: "İstisna",
      en: "exception",
      meaning: "Olağan akışı kesip hatayı yukarı taşıyan nesne.",
    },
    { tr: "Fırlatma", en: "throw", meaning: "İstisnayı başlatan ifade." },
    {
      tr: "Yakalama",
      en: "catch",
      meaning: "Belirli türdeki istisnayı ele alan blok.",
    },
    {
      tr: "Yığın çözülmesi",
      en: "stack unwinding",
      meaning: "İstisna yukarı giderken yerel nesnelerin yok edilmesi.",
    },
    {
      tr: "noexcept",
      en: "noexcept",
      meaning:
        "Fonksiyonun istisna fırlatmayacağı sözü; bozulursa program sonlanır.",
    },
  ],
  mistakes: [
    {
      mistake: "İstisnayı değerle yakalamak: catch (std::exception e)",
      why: "Türetilmiş istisna taban türüne kopyalanır (dilimleme); özel bilgi kaybolabilir.",
      fix: "catch (const std::exception& e) yaz.",
    },
    {
      mistake: "Genel catch'i özelden önce yazmak",
      why: "İlk uyan blok çalışır; özel blok hiç çalışmaz.",
      fix: "Özel türleri önce, std::exception'ı en sona yaz.",
    },
    {
      mistake: "Olağan durumlar için istisna kullanmak",
      why: "Kullanıcının yanlış seçim yapması gibi sık ve beklenen durumlar için istisna kodu zor okunur yapar.",
      fix: "Beklenen durumları if ya da std::optional ile ele al; istisnayı gerçekten olağandışı hatalara bırak.",
    },
    {
      mistake: "Yakalanan istisnayı sessizce yutmak: catch (...) { }",
      why: "Hata gizlenir; program yanlış verilerle sürer.",
      fix: "En azından bildir ya da kaydet; ele alamıyorsan yakalama.",
    },
  ],
  realWorld: [
    "Bankacılık yazılımlarında yetersiz bakiye ya da kapalı hesap gibi durumlar istisnayla işlem katmanından arayüze taşınır ve kullanıcıya anlamlı bir ileti gösterilir.",
    "Dosya tabanlı kayıt sistemleri bozuk satırları std::runtime_error ile bildirir; üst katman o kaydı atlayıp diğerlerine devam eder.",
  ],
  exercises: [
    generator("kolay-istisna", 1, "Kolay", [
      {
        name: "hangi satırlar",
        make: (r, first) => {
          const a = first ? 12 : int(r, 2, 40);
          const b1 = first ? 3 : int(r, 1, 6);
          const b2 = first ? 0 : r() < 0.6 ? 0 : int(r, 1, 6);
          const out = [`${Math.trunc(a / b1)}`];
          if (b2 === 0) out.push("hata: sifira bolme");
          else out.push(`${Math.trunc(a / b2)}`, "bitti");
          out.push("son");
          return outEx(
            "İstisnadan sonra ne çalışır?",
            fprog(
              BOL,
              [
                "try {",
                `    std::cout << bol(${a}, ${b1}) << "\\n";`,
                `    std::cout << bol(${a}, ${b2}) << "\\n";`,
                '    std::cout << "bitti\\n";',
                "} catch (const std::runtime_error& e) {",
                '    std::cout << "hata: " << e.what() << "\\n";',
                "}",
                'std::cout << "son\\n";',
              ],
              EX,
            ),
            out,
            [
              b2 === 0
                ? "İkinci çağrı istisna fırlattı: try'daki kalan satırlar atlandı, catch çalıştı, sonra program devam etti."
                : "Hiç istisna olmadı; catch bloğu atlandı.",
            ],
            ["b sıfır mı?"],
          );
        },
      },
      {
        name: "kavramlar",
        make: (r) =>
          concept(
            r,
            "try ve catch",
            [
              {
                p: "try bloğunda bir istisna fırlatıldığında aynı bloktaki sonraki satırlar ne olur?",
                a: "Atlanır; denetim uyan catch bloğuna geçer",
                w: {
                  "Çalışmaya devam eder": "throw olağan akışı keser.",
                  "Program her zaman sonlanır":
                    "Uyan catch varsa program devam eder.",
                  "catch'ten sonra geri dönülüp çalıştırılır":
                    "try bloğuna geri dönülmez.",
                },
              },
              {
                p: "e.what() ne döndürür?",
                h: "throw satırında parantez içine ne yazılıyor?",
                a: "İstisna oluşturulurken verilen ileti metnini",
                w: {
                  "Hatanın satır numarasını": "Satır bilgisi taşımaz.",
                  "İstisnanın türünün adını": "Türü değil, iletiyi verir.",
                  'Her zaman "hata"': "Verilen iletiyi döndürür.",
                },
              },
              {
                p: "İstisnalar nasıl yakalanmalıdır?",
                a: "const referansla: catch (const std::exception& e)",
                w: {
                  "Değerle: catch (std::exception e)": "Dilimlemeye yol açar.",
                  "Pointer ile: catch (std::exception* e)":
                    "Standart istisnalar nesne olarak fırlatılır.",
                  "Hiç yakalanmamalı":
                    "Ele alınabilecek hatalar yakalanmalıdır.",
                },
              },
            ],
            "throw sonrası olağan akış kesilir.",
          ),
      },
      {
        name: "catch yaz",
        make: (r) => {
          const n = int(r, 4, 9);
          const ad = pick(r, ["Ankara", "Izmir", "Rize"]);
          return {
            kind: "fill",
            title: "İstisnayı yakala",
            prompt:
              "Aralık dışı erişimi yakalayacak bloğun anahtar sözcüğünü yaz.",
            code: prog(
              [
                `std::string sehir = "${ad}";`,
                "try {",
                `    std::cout << sehir.at(${ad.length + n}) << "\\n";`,
                "} ___ (const std::out_of_range&) {",
                '    std::cout << "gecersiz indis\\n";',
                "}",
              ],
              EX,
            ),
            accept: [["catch"]],
            answer: ["catch"],
            expected: ["gecersiz indis"],
            traps: [
              {
                blank: 0,
                values: ["throw"],
                message: "throw istisnayı fırlatır; yakalayan blok catch'tir.",
              },
            ],
            hints: ["try bloğunun ardından gelen blok."],
            solution: [
              `"${ad}" ${ad.length} karakter; at(${ad.length + n}) std::out_of_range fırlatır ve catch onu yakalar.`,
            ],
          };
        },
      },
    ]),
    generator("orta-istisna", 1, "Orta", [
      {
        name: "hangi catch",
        make: (r) => {
          const kind = int(r, 0, 2);
          const fl = [
            'throw std::out_of_range("indis");',
            'throw std::invalid_argument("bicim");',
            'throw std::runtime_error("baglanti");',
          ][kind] as string;
          const out = ["aralik: indis", "arguman: bicim", "genel: baglanti"][
            kind
          ] as string;
          return outEx(
            "Sırayla denenen catch'ler",
            fprog(
              ["void islem() {", `    ${fl}`, "}"],
              [
                "try {",
                "    islem();",
                "} catch (const std::out_of_range& e) {",
                '    std::cout << "aralik: " << e.what() << "\\n";',
                "} catch (const std::invalid_argument& e) {",
                '    std::cout << "arguman: " << e.what() << "\\n";',
                "} catch (const std::exception& e) {",
                '    std::cout << "genel: " << e.what() << "\\n";',
                "}",
              ],
              EX,
            ),
            [out],
            [
              "catch blokları sırayla denenir; istisnanın türüne uyan ilk blok çalışır. Özel bloğu olmayan bir tür, örneğin runtime_error, std::exception bloğunda yakalanır.",
            ],
            ["Fırlatılan türe bak."],
          );
        },
      },
      {
        name: "at ile güvenli erişim",
        make: (r) => {
          const s = pick(r, ["kitap", "defter", "kalem", "silgi"]);
          const idx = [
            int(r, 0, s.length - 1),
            int(r, s.length, s.length + 4),
            int(r, 0, s.length - 1),
          ];
          const ok = idx.filter((i) => i < s.length).length;
          return {
            kind: "predict",
            title: "Kaç erişim başarılı?",
            prompt: "Program sonunda basarili ve hatali kaç olur?",
            code: prog(
              [
                `std::string urun = "${s}";`,
                `int indis[3] = {${idx.join(", ")}};`,
                "int basarili = 0;",
                "int hatali = 0;",
                "for (int i = 0; i < 3; i++) {",
                "    try {",
                "        char c = urun.at(indis[i]);",
                "        if (c != ' ') {",
                "            basarili++;",
                "        }",
                "    } catch (const std::out_of_range&) {",
                "        hatali++;",
                "    }",
                "}",
              ],
              EX,
            ),
            fields: [
              {
                key: "basarili",
                label: "basarili",
                answer: ok,
                format: "signed",
              },
              {
                key: "hatali",
                label: "hatali",
                answer: 3 - ok,
                format: "signed",
              },
            ],
            traps: [],
            hints: [
              `"${s}" ${s.length} karakter; geçerli indisler 0–${s.length - 1}.`,
            ],
            solution: [
              `İndisler ${idx.join(", ")}: ${ok} geçerli, ${3 - ok} aralık dışı. İstisna yakalandığı için döngü sürer.`,
            ],
          };
        },
      },
      {
        name: "yığın çözülmesi",
        make: (r) => {
          const n = pick(r, [
            ["dosya", "kilit"],
            ["baglanti", "tampon"],
            ["oturum", "sayac"],
          ]);
          const atar = r() < 0.6;
          const out = atar
            ? [`~${n[1]}`, `~${n[0]}`, "yakalandi"]
            : [`~${n[1]}`, "tamam", `~${n[0]}`];
          return outEx(
            "Destructor'lar ne zaman?",
            fprog(
              [
                "struct Kaynak {",
                "    std::string ad;",
                "",
                "    ~Kaynak() {",
                '        std::cout << "~" << ad << "\\n";',
                "    }",
                "};",
                "",
                "void ic(bool hata) {",
                `    Kaynak k{"${n[1]}"};`,
                "    if (hata) {",
                '        throw std::runtime_error("x");',
                "    }",
                "}",
              ],
              [
                "try {",
                `    Kaynak a{"${n[0]}"};`,
                `    ic(${atar});`,
                '    std::cout << "tamam\\n";',
                "} catch (const std::exception&) {",
                '    std::cout << "yakalandi\\n";',
                "}",
              ],
              EX,
            ),
            out,
            [
              atar
                ? "İstisna yukarı çıkarken önce ic'teki, sonra try bloğundaki yerel nesne yıkıldı; catch en son çalıştı."
                : "İstisna yok: ic bitince k yıkıldı, sonra tamam yazıldı, try bloğu bitince a yıkıldı.",
            ],
            ["Kapsamdan çıkış sırası."],
          );
        },
      },
    ]),
    generator("zor-istisna", 1, "Zor", [
      {
        name: "çağrı zinciri",
        make: (r) => {
          const derin = int(r, 0, 2);
          const names = ["kaydet", "dogrula", "yaz"];
          const out: string[] = [];
          for (let i = 0; i <= derin; i++) out.push(`basla ${names[i]}`);
          out.push(`yakalandi: ${names[derin]}`);
          return outEx(
            "İstisna nerede yakalanır?",
            fprog(
              [
                "void yaz(int d) {",
                '    std::cout << "basla yaz\\n";',
                "    if (d == 2) {",
                '        throw std::runtime_error("yaz");',
                "    }",
                '    std::cout << "bitti yaz\\n";',
                "}",
                "",
                "void dogrula(int d) {",
                '    std::cout << "basla dogrula\\n";',
                "    if (d == 1) {",
                '        throw std::runtime_error("dogrula");',
                "    }",
                "    yaz(d);",
                '    std::cout << "bitti dogrula\\n";',
                "}",
                "",
                "void kaydet(int d) {",
                '    std::cout << "basla kaydet\\n";',
                "    if (d == 0) {",
                '        throw std::runtime_error("kaydet");',
                "    }",
                "    dogrula(d);",
                '    std::cout << "bitti kaydet\\n";',
                "}",
              ],
              [
                "try {",
                `    kaydet(${derin});`,
                "} catch (const std::exception& e) {",
                '    std::cout << "yakalandi: " << e.what() << "\\n";',
                "}",
              ],
              EX,
            ),
            out,
            [
              "İstisna fırlatıldığı fonksiyondan main'deki catch'e kadar bütün fonksiyonlardan çıkar; hiçbir \"bitti\" satırı çalışmaz.",
            ],
            [`d = ${derin}: hangi fonksiyon fırlatır?`],
          );
        },
      },
      {
        name: "stoi",
        make: (r) => {
          const girdi = pick(r, ["42", "7", "abc", "-15", "x9", "120"]);
          const n = Number(girdi);
          const ok = Number.isInteger(n);
          return outEx(
            "Metni sayıya çevir",
            prog(
              [
                `std::string girdi = "${girdi}";`,
                "try {",
                "    int x = std::stoi(girdi);",
                '    std::cout << "sayi: " << x * 2 << "\\n";',
                "} catch (const std::invalid_argument&) {",
                '    std::cout << "sayi degil\\n";',
                "}",
              ],
              EX,
            ),
            [ok ? `sayi: ${n * 2}` : "sayi degil"],
            [
              ok
                ? `"${girdi}" bir tamsayı; std::stoi onu çevirir.`
                : `"${girdi}" bir rakamla başlamıyor; std::stoi std::invalid_argument fırlatır.`,
            ],
            ["std::stoi baştaki sayıyı okur; hiç okuyamazsa istisna fırlatır."],
          );
        },
      },
      {
        name: "noexcept ve tasarım",
        make: (r) =>
          concept(
            r,
            "noexcept",
            [
              {
                p: "noexcept işaretli bir fonksiyondan istisna dışarı çıkmaya çalışırsa ne olur?",
                a: "std::terminate çağrılır; program hemen sonlanır",
                w: {
                  "Çağıranın catch bloğu yakalar":
                    "noexcept sınırından istisna geçemez.",
                  "İstisna sessizce yok sayılır": "Program sonlanır.",
                  "Derleme hatası": "Derlenir; sorun çalışırken olur.",
                },
              },
              {
                p: "Destructor'lar neden istisna fırlatmamalıdır?",
                a: "Yığın çözülürken ikinci bir istisna çıkarsa program sonlanır; destructor'lar varsayılan olarak noexcept'tir",
                w: {
                  "Destructor'lar istisna fırlatamaz; derlenmez":
                    "Derlenir ama tehlikelidir.",
                  "Bellek sızar": "Asıl sorun programın sonlanmasıdır.",
                  "Hiçbir sakıncası yok": "Sonlanmaya yol açabilir.",
                },
              },
              {
                p: "Kullanıcının menüde yanlış tuşa basması için hangisi uygundur?",
                h: "Bu durum beklenmedik mi, yoksa sık yaşanan olağan bir durum mu?",
                a: "if ile denetleyip yeniden sormak",
                w: {
                  "throw std::runtime_error":
                    "Beklenen ve sık bir durum; istisna gerekmez.",
                  noexcept: "Hata ele almakla ilgisi yok.",
                  "Programı sonlandırmak": "Kullanıcıya yeniden sorulabilir.",
                },
              },
            ],
            "noexcept sözü bozulursa terminate.",
          ),
      },
    ]),
  ],
  sources: [
    ref("language/exceptions", "İstisnalar"),
    ref("language/try", "try bloğu"),
    ref("error/exception", "std::exception"),
  ],
};

/* ================= Ders: Hata bildirme yolları ================= */

const NOT_BUL = [
  "std::optional<int> notBul(const std::string& ad) {",
  '    const std::string adlar[3] = {"Ece", "Mert", "Ada"};',
  "    const int notlar[3] = {85, 70, 92};",
  "    for (int i = 0; i < 3; i++) {",
  "        if (adlar[i] == ad) {",
  "            return notlar[i];",
  "        }",
  "    }",
  "    return std::nullopt;",
  "}",
];

const OPT_TRACE = fprog(
  NOT_BUL,
  [
    'std::optional<int> a = notBul("Ada");',
    'std::optional<int> b = notBul("Can");',
    "int x = a.value_or(-1);",
    "int y = b.value_or(-1);",
    'std::cout << x << " " << y << "\\n";',
  ],
  OPT,
);

const hataStratejileri: LessonContent = {
  id: "cpp.c15-hata-stratejileri",
  topic: "cpp.C15.hata-stratejileri",
  why: "Her başarısızlık aynı değildir. Aranan öğrencinin bulunamaması olağan bir sonuçtur; diskin dolması ise beklenmedik bir hatadır. Hatayı bildirme yolu, çağıranın onu nasıl ele alacağını belirler. Doğru yolu seçmek kodun hem okunur hem güvenilir olmasını sağlar.",
  use: "Arama fonksiyonları sonuç bulamayınca std::optional döndürür; eski C kütüphaneleri ve işletim sistemi çağrıları dönüş kodu kullanır; beklenmedik hatalar istisnayla bildirilir. C++23'teki std::expected hem sonucu hem hata ayrıntısını taşır.",
  intro: [
    {
      heading: "Dönüş kodu",
      paragraphs: [
        "En eski yol: fonksiyon başarılı olup olmadığını bool (ya da hata numarası) olarak döndürür, sonucu bir referans parametreye yazar. Basittir ama çağıran dönüş değerini denetlemeyi unutabilir; fonksiyon [[nodiscard]] ile işaretlenmedikçe derleyici uyarmaz.",
      ],
      code: fprog(
        [
          "bool bol(int a, int b, int& sonuc) {",
          "    if (b == 0) {",
          "        return false;",
          "    }",
          "    sonuc = a / b;",
          "    return true;",
          "}",
        ],
        [
          "int s = 0;",
          "if (bol(17, 5, s)) {",
          '    std::cout << "sonuc " << s << "\\n";',
          "}",
          "if (!bol(4, 0, s)) {",
          '    std::cout << "bolunemedi\\n";',
          "}",
        ],
      ),
      output: ["sonuc 3", "bolunemedi"],
    },
    {
      heading: "std::optional",
      paragraphs: [
        'std::optional<int> (C++17, <optional>) ya bir int taşır ya da boştur. Bulunamayan değer için return std::nullopt; yazılır. Çağıran has_value() ile denetler, *a ile değeri alır ya da a.value_or(-1) ile boşsa yerine kullanılacak değeri verir. Dönüş tipi "sonuç olmayabilir" bilgisini açıkça taşır.',
        "Adım adım izleme var olan ve olmayan iki öğrenciyi arıyor.",
      ],
    },
    {
      heading: "Hangisi ne zaman?",
      paragraphs: [
        "Sonucun bulunmaması olağansa std::optional; hatanın birkaç kat yukarıda ele alınması gerekiyorsa ya da kurucu gibi değer döndüremeyen yerlerde istisna; C kütüphaneleriyle uyum gerekiyorsa dönüş kodu uygundur.",
      ],
      table: {
        head: ["Yol", "Artısı", "Eksisi"],
        rows: [
          [
            "Dönüş kodu",
            "Basit, ek maliyet yok",
            "Denetlemeyi unutmak kolay; hata nedeni kaybolur",
          ],
          [
            "std::optional",
            '"Değer yok" türde görünür',
            "Neden yok olduğunu söylemez",
          ],
          [
            "İstisna",
            "Hata ara katmanlardan kendiliğinden geçer",
            "Akış gözden kaçabilir; olağan durumlar için ağır",
          ],
          [
            "std::expected (C++23)",
            "Değer ya da hata ayrıntısı taşır",
            "C++23 gerektirir",
          ],
        ],
      },
    },
  ],
  details: [
    {
      heading: "C++23: std::expected",
      paragraphs: [
        "std::expected<int, std::string>, ya bir int ya da hatayı açıklayan bir string taşır; optional'ın \"neden yok?\" sorusunu da cevaplar. Bu tür C++23'te geldiği için PraxByte'ın C++20 doğrulamasında derlenmez; aşağıdaki parça yalnız gösterim içindir ve çalıştırılmaz.",
      ],
      code: [
        "#include <expected>      // C++23",
        "std::expected<int, std::string> bol(int a, int b) {",
        "    if (b == 0)",
        '        return std::unexpected("sifira bolme");',
        "    return a / b;",
        "}",
        "auto r = bol(4, 0);",
        "if (!r) std::cout << r.error();   // sifira bolme",
      ],
    },
    {
      heading: "Boş optional'ın değerini okumak",
      paragraphs: [
        "Boş bir optional'da *a tanımsız davranıştır; a.value() ise std::bad_optional_access istisnası fırlatır. Değeri kullanmadan önce has_value() ile denetle ya da value_or kullan.",
      ],
      code: fprog(
        NOT_BUL,
        [
          'std::optional<int> n = notBul("Can");',
          "if (n.has_value()) {",
          '    std::cout << *n << "\\n";',
          "} else {",
          '    std::cout << "kayit yok\\n";',
          "}",
        ],
        OPT,
      ),
      output: ["kayit yok"],
    },
  ],
  trace: {
    code: OPT_TRACE,
    vars: ["a.has_value()", "b.has_value()", "x", "y"],
    steps: [
      st(
        null,
        {},
        [],
        "notBul, adı bulursa notu, bulamazsa std::nullopt döndürür. Dönüş tipi std::optional<int>.",
      ),
      st(
        at(OPT_TRACE, 'std::optional<int> a = notBul("Ada");'),
        { "a.has_value()": "true" },
        [],
        "Ada listede: a, 92 değerini taşıyor.",
      ),
      st(
        at(OPT_TRACE, 'std::optional<int> b = notBul("Can");'),
        { "a.has_value()": "true", "b.has_value()": "false" },
        [],
        "Can listede yok: döngü bitti ve return std::nullopt; çalıştı. b boş.",
      ),
      st(
        at(OPT_TRACE, "int x = a.value_or(-1);"),
        { "a.has_value()": "true", "b.has_value()": "false", x: "92" },
        [],
        "a dolu: value_or içindeki değeri verir.",
      ),
      st(
        at(OPT_TRACE, "int y = b.value_or(-1);"),
        { "b.has_value()": "false", x: "92", y: "-1" },
        [],
        "b boş: value_or yedek değer olan -1'i verir.",
      ),
      st(
        at(OPT_TRACE, 'std::cout << x << " " << y << "\\n";'),
        { x: "92", y: "-1" },
        ["92 -1"],
        "Bulunamama bir hata değil, olası bir sonuç olarak ele alındı.",
      ),
    ],
  },
  terms: [
    {
      tr: "Dönüş kodu",
      en: "return code",
      meaning: "Başarıyı ya da hatayı bildiren dönüş değeri.",
    },
    {
      tr: "İsteğe bağlı değer",
      en: "std::optional",
      meaning: "Bir değer taşıyabilen ya da boş olabilen tür.",
    },
    {
      tr: "Boş değer",
      en: "std::nullopt",
      meaning: "Boş optional'ı belirten değer.",
    },
    {
      tr: "Beklenen sonuç",
      en: "std::expected (C++23)",
      meaning: "Ya değer ya da hata ayrıntısı taşıyan tür.",
    },
  ],
  mistakes: [
    {
      mistake: "Dönüş kodunu denetlememek",
      why: "bol(4, 0, s) başarısız olsa da s eski değeriyle kullanılır.",
      fix: "Dönüş değerini if ile denetle ya da std::optional döndür.",
    },
    {
      mistake: "Boş optional'ı *n ile okumak",
      why: "Tanımsız davranıştır; rastgele bir değer görülebilir.",
      fix: "has_value() ile denetle ya da value_or(yedek) kullan.",
    },
    {
      mistake: '"Bulunamadı" için -1 gibi özel değer döndürmek',
      why: "-1 geçerli bir değer de olabilir (ör. sıcaklık); çağıran ayırt edemez.",
      fix: "Sonucun olmayabileceğini std::optional ile türde göster.",
    },
  ],
  realWorld: [
    "Kütüphane yönetim sistemlerinde barkodla kitap arama std::optional döndürür; kitabın bulunamaması olağan bir sonuçtur.",
    "İşletim sistemi ve C kütüphanesi fonksiyonları (ör. dosya açma) hâlâ dönüş kodlarıyla hata bildirir; C++ sarmalayıcılar bunları istisnaya ya da optional'a çevirir.",
  ],
  exercises: [
    generator("kolay-strateji", 1, "Kolay", [
      {
        name: "value_or",
        make: (r, first) => {
          const ad = first
            ? "Mert"
            : pick(r, ["Ece", "Mert", "Ada", "Can", "Ali"]);
          const notlar: Record<string, number> = { Ece: 85, Mert: 70, Ada: 92 };
          const yedek = first ? 0 : int(r, 0, 50);
          const v = notlar[ad] ?? yedek;
          return outEx(
            "Bulunursa not, yoksa yedek",
            fprog(
              NOT_BUL,
              [
                `std::optional<int> n = notBul("${ad}");`,
                `std::cout << n.has_value() << " " << n.value_or(${yedek}) << "\\n";`,
              ],
              OPT,
            ),
            [`${notlar[ad] !== undefined ? 1 : 0} ${v}`],
            [
              notlar[ad] !== undefined
                ? `${ad} listede; not ${v}.`
                : `${ad} listede yok; optional boş, value_or ${yedek} verir.`,
            ],
            ["Listede Ece, Mert ve Ada var."],
          );
        },
      },
      {
        name: "hangi yol",
        make: (r) =>
          concept(
            r,
            "Doğru bildirim yolu",
            [
              {
                p: "Telefon rehberinde ada göre numara arayan fonksiyon, kişi yoksa ne döndürmeli?",
                a: "Boş bir std::optional",
                w: {
                  "-1": "Özel değerler gerçek değerlerle karışabilir.",
                  "İstisna fırlatmalı": "Bulunamama olağan bir sonuçtur.",
                  "Rastgele bir numara": "Yanlış veri üretir.",
                },
              },
              {
                p: "std::optional hangi bilgiyi taşımaz?",
                a: "Değerin neden olmadığını",
                w: {
                  "Değerin olup olmadığını": "has_value() bunu söyler.",
                  "Değerin kendisini": "Doluysa değeri taşır.",
                  "Değerin türünü": "Tür şablon parametresidir.",
                },
              },
              {
                p: "Kurucu (constructor) başarısız olursa hatayı nasıl bildirebilir?",
                a: "İstisna fırlatarak; kurucunun dönüş değeri yoktur",
                w: {
                  "false döndürerek": "Kurucu değer döndüremez.",
                  "std::nullopt döndürerek": "Kurucu değer döndüremez.",
                  Bildiremez: "İstisna fırlatabilir.",
                },
              },
            ],
            "Olağan sonuç mu, olağandışı hata mı?",
          ),
      },
      {
        name: "nullopt yaz",
        make: (r) => {
          const k = int(r, 2, 9);
          const ara = r() < 0.5 ? k : k + 10;
          return {
            kind: "fill",
            title: "Boş sonuç",
            prompt: "Aranan sayı yoksa boş optional döndür.",
            code: fprog(
              [
                "std::optional<int> sira(int aranan) {",
                `    const int d[3] = {${k - 1}, ${k}, ${k + 1}};`,
                "    for (int i = 0; i < 3; i++) {",
                "        if (d[i] == aranan) {",
                "            return i;",
                "        }",
                "    }",
                "    return std::___;",
                "}",
              ],
              [`std::cout << sira(${ara}).value_or(-1) << "\\n";`],
              OPT,
            ),
            accept: [["nullopt"]],
            answer: ["nullopt"],
            expected: [ara === k ? "1" : "-1"],
            traps: [
              {
                blank: 0,
                values: ["null"],
                message: "C++'ta boş optional std::nullopt ile belirtilir.",
              },
            ],
            hints: ["null + opt"],
            solution: [
              ara === k
                ? `${k} dizinin 1. indisinde.`
                : `${ara} dizide yok: boş optional, value_or -1.`,
            ],
          };
        },
      },
    ]),
    generator("orta-strateji", 1, "Orta", [
      {
        name: "dönüş kodu",
        make: (r) => {
          const a = int(r, 10, 60);
          const b = pick(r, [0, int(r, 2, 9)]);
          const once = int(r, 1, 9);
          return outEx(
            "Denetlenmeyen dönüş kodu",
            fprog(
              [
                "bool bol(int a, int b, int& sonuc) {",
                "    if (b == 0) {",
                "        return false;",
                "    }",
                "    sonuc = a / b;",
                "    return true;",
                "}",
              ],
              [
                `int s = ${once};`,
                `bool tamam = bol(${a}, ${b}, s);`,
                'std::cout << tamam << " " << s << "\\n";',
              ],
            ),
            [`${b === 0 ? 0 : 1} ${b === 0 ? once : Math.trunc(a / b)}`],
            [
              b === 0
                ? `Bölme başarısız: sonuc'a hiç yazılmadı, s eski değeri ${ek(once, "i")} koruyor. tamam denetlenmeden s kullanılsaydı yanlış sonuç çıkardı.`
                : `Başarılı: s = ${a} / ${b}.`,
            ],
            ["b sıfırsa sonuc değişmez."],
          );
        },
      },
      {
        name: "başarılı aramalar",
        make: (r) => {
          const all = ["Ece", "Mert", "Ada", "Can", "Ali", "Ela"];
          const q = [pick(r, all), pick(r, all), pick(r, all), pick(r, all)];
          const map: Record<string, number> = { Ece: 85, Mert: 70, Ada: 92 };
          const bulunan = q.filter((x) => map[x] !== undefined);
          return {
            kind: "predict",
            title: "Toplam not",
            prompt: "Program sonunda bulunan ve toplam kaç olur?",
            code: fprog(
              NOT_BUL,
              [
                `const std::string aranan[4] = {"${q.join('", "')}"};`,
                "int bulunan = 0;",
                "int toplam = 0;",
                "for (int i = 0; i < 4; i++) {",
                "    std::optional<int> n = notBul(aranan[i]);",
                "    if (n) {",
                "        bulunan++;",
                "        toplam += *n;",
                "    }",
                "}",
              ],
              OPT,
            ),
            fields: [
              {
                key: "bulunan",
                label: "bulunan",
                answer: bulunan.length,
                format: "signed",
              },
              {
                key: "toplam",
                label: "toplam",
                answer: bulunan.reduce((s, x) => s + (map[x] as number), 0),
                format: "signed",
              },
            ],
            traps: [],
            hints: [
              "if (n), n.has_value() ile aynıdır. Notlar: Ece 85, Mert 70, Ada 92.",
            ],
            solution: [
              `Aranan: ${q.join(", ")}. Bulunan ${bulunan.length}, toplam ${bulunan.reduce((s, x) => s + (map[x] as number), 0)}.`,
            ],
          };
        },
      },
      {
        name: "karşılaştırma",
        make: (r) =>
          concept(
            r,
            "optional mı istisna mı?",
            [
              {
                p: 'Ayar dosyasında isteğe bağlı "tema" anahtarı yoksa varsayılan tema kullanılacak. Okuma fonksiyonu ne döndürmeli?',
                a: 'std::optional<std::string>; çağıran value_or("acik") kullanır',
                w: {
                  "İstisna fırlatmalı":
                    "Anahtarın olmaması beklenen bir durumdur.",
                  "Boş string": "Boş string geçerli bir değer olabilir.",
                  "Programı sonlandırmalı": "Varsayılanla devam edilebilir.",
                },
              },
              {
                p: "Kayıt dosyası bozuk ve okunamıyor; bunu ancak üç kat yukarıdaki menü kodu kullanıcıya bildirebilir. Uygun yol?",
                a: "İstisna fırlatmak",
                w: {
                  "Her katmanda bool döndürüp elle iletmek":
                    "Çalışır ama her katmanda denetim gerekir ve unutulabilir.",
                  "std::nullopt": "Neden bilgisi kaybolur.",
                  "Hatayı yok saymak": "Bozuk veriyle devam edilir.",
                },
              },
            ],
            "Olağan sonuç: optional; olağandışı ve uzak: istisna.",
          ),
      },
    ]),
    generator("zor-strateji", 1, "Zor", [
      {
        name: "istisnadan optional'a",
        make: (r) => {
          const xs = [
            pick(r, ["12", "abc", "7"]),
            pick(r, ["x", "30", "-4"]),
            pick(r, ["5", "?", "100"]),
          ];
          const vals = xs.map((x) => (/^-?\d+$/.test(x) ? Number(x) : null));
          const toplam = vals.reduce<number>((s, v) => s + (v ?? 0), 0);
          const hatali = vals.filter((v) => v === null).length;
          return outEx(
            "Sarmalayıcı fonksiyon",
            fprog(
              [
                "std::optional<int> sayiyaCevir(const std::string& s) {",
                "    try {",
                "        return std::stoi(s);",
                "    } catch (const std::invalid_argument&) {",
                "        return std::nullopt;",
                "    }",
                "}",
              ],
              [
                `const std::string girdiler[3] = {"${xs.join('", "')}"};`,
                "int toplam = 0;",
                "int hatali = 0;",
                "for (int i = 0; i < 3; i++) {",
                "    std::optional<int> n = sayiyaCevir(girdiler[i]);",
                "    if (n) {",
                "        toplam += *n;",
                "    } else {",
                "        hatali++;",
                "    }",
                "}",
                'std::cout << toplam << " " << hatali << "\\n";',
              ],
              [...OPT, "#include <stdexcept>"],
            ),
            [`${toplam} ${hatali}`],
            [
              "std::stoi'nin fırlattığı istisna sarmalayıcıda yakalanıp boş optional'a çevrildi; döngü istisnayla uğraşmıyor.",
            ],
            ["Sayıya çevrilemeyen girdiler hatalı sayılır."],
          );
        },
      },
      {
        name: "stok düşme",
        make: (r) => {
          const stok = int(r, 5, 20);
          const istek = [int(r, 1, 8), int(r, 1, 8), int(r, 1, 8)];
          let s = stok;
          const out: string[] = [];
          for (const i of istek) {
            if (i <= s) {
              s -= i;
              out.push(`kalan ${s}`);
            } else out.push("yetersiz");
          }
          return outEx(
            "Yetersiz stok",
            fprog(
              [
                "std::optional<int> dus(int stok, int istek) {",
                "    if (istek > stok) {",
                "        return std::nullopt;",
                "    }",
                "    return stok - istek;",
                "}",
              ],
              [
                `int stok = ${stok};`,
                `const int istekler[3] = {${istek.join(", ")}};`,
                "for (int i = 0; i < 3; i++) {",
                "    std::optional<int> yeni = dus(stok, istekler[i]);",
                "    if (yeni) {",
                "        stok = *yeni;",
                '        std::cout << "kalan " << stok << "\\n";',
                "    } else {",
                '        std::cout << "yetersiz\\n";',
                "    }",
                "}",
              ],
              OPT,
            ),
            out,
            [
              "dus, stok yetmezse boş optional döndürür ve stok değişmez; yetiyorsa yeni stok kullanılır.",
            ],
            [`Başlangıç stoğu ${stok}.`],
          );
        },
      },
      {
        name: "expected ve tanımsız davranış",
        make: (r) =>
          concept(
            r,
            "İleri ayrıntılar",
            [
              {
                p: "std::optional<int> n boşken *n okunursa ne olur?",
                a: "Tanımsız davranış",
                w: {
                  "0 döner": "Hiçbir değer garanti edilmez.",
                  "std::bad_optional_access fırlatılır":
                    "Bu, n.value() için geçerlidir.",
                  "Derleme hatası": "Derlenir; sorun çalışırken olur.",
                },
              },
              {
                p: "std::expected<int, std::string>'in optional'dan farkı nedir?",
                a: "Başarısızlıkta hatayı açıklayan bir değer (burada string) de taşır",
                w: {
                  "Hiçbir farkı yok": "optional hata nedeni taşımaz.",
                  "İstisna fırlatır": "Değer olarak taşır, fırlatmaz.",
                  "Yalnız int taşıyabilir":
                    "Her iki tür de şablon parametresidir.",
                },
              },
              {
                p: "std::expected hangi C++ sürümüyle geldi?",
                h: "PraxByte'ın kullandığı C++20 ile derlenmiyor.",
                a: "C++23",
                w: {
                  "C++11": "C++11'de yoktu.",
                  "C++17": "C++17 std::optional'ı getirdi.",
                  "C++20": "C++20'de yoktur.",
                },
              },
            ],
            "value() fırlatır, * denetlemez.",
          ),
      },
    ]),
  ],
  sources: [
    ref("utility/optional", "std::optional"),
    ref("utility/expected", "std::expected"),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [dosyaIslemleri.id]: dosyaIslemleri,
  [istisnalar.id]: istisnalar,
  [hataStratejileri.id]: hataStratejileri,
};
