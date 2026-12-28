/**
 * C01 İlk program (0.7.1): programın iskeleti, cout ile çıktı ve çalışma sırası.
 * Tam programlar ve beklenen çıktılar tools/egitim/cpp-dogrula.mjs ile MSVC /std:c++20 altında sınanır.
 */
import type { LessonContent } from "../types.ts";
import { generator, int, pick, pickDistinct } from "../types.ts";
import { choice, core, iso, lit, prog, ref } from "./common.ts";

const WORDS = [
  "Merhaba",
  "Günaydın",
  "Hoş geldin",
  "İyi çalışmalar",
  "Başarılar",
];
const NAMES = ["Ada", "Can", "Elif", "Mert", "Zeynep", "Deniz"];

/* ---------------- Ders 3: İlk C++ programı ---------------- */

const FIRST = prog(['std::cout << "Merhaba, PraxByte!\\n";']);

const LINE_ROLE: { line: string; role: string }[] = [
  {
    line: "#include <iostream>",
    role: "Ekrana yazma ve klavyeden okuma araçlarını (std::cout gibi) programa ekler.",
  },
  {
    line: "int main() {",
    role: "Programın başladığı main fonksiyonunu tanımlar ve gövdesini açar.",
  },
  {
    line: 'std::cout << "Merhaba, PraxByte!\\n";',
    role: "Tırnak içindeki metni ekrana yazar ve yeni satıra geçer.",
  },
  {
    line: "return 0;",
    role: "main'i bitirir ve işletim sistemine programın başarıyla sonlandığını bildirir.",
  },
  { line: "}", role: "main fonksiyonunun gövdesini kapatır." },
];

const IF_MISSING: { what: string; result: string; why: string }[] = [
  {
    what: "#include <iostream> satırı silinirse",
    result: "Derleme hatası: std::cout tanınmaz",
    why: "std::cout, <iostream> başlığında tanımlıdır. Başlık eklenmezse derleyici bu adı bilmez.",
  },
  {
    what: "return 0; satırı silinirse",
    result: "Program yine derlenir ve 0 döndürür",
    why: "Yalnız main için özel bir kural vardır: sonuna return yazılmazsa main 0 döndürmüş sayılır. Yine de açıkça yazmak niyeti gösterir.",
  },
  {
    what: "son satırdaki } silinirse",
    result: "Derleme hatası: main'in gövdesi kapanmaz",
    why: "Her açılan süslü parantez kapanmalıdır; derleyici dosyanın sonuna gelip bloğun bitmediğini görür.",
  },
  {
    what: "std::cout yerine yalnız cout yazılırsa",
    result: "Derleme hatası: cout tanınmaz",
    why: "cout, std ad alanının içindedir. using namespace std; yazılmadığı için std:: öneki gerekir.",
  },
];

const ALL_RESULTS = [
  "Derleme hatası: std::cout tanınmaz",
  "Program yine derlenir ve 0 döndürür",
  "Derleme hatası: main'in gövdesi kapanmaz",
  "Derleme hatası: cout tanınmaz",
  "Program derlenir ama ekrana hiçbir şey yazmaz",
];

const ilkProgram: LessonContent = {
  id: "cpp.c01-ilk-program",
  topic: "cpp.C01.ilk-program",
  why: "Her C++ programı aynı temel iskeletle başlar. Bu iskeletteki her satırın ne işe yaradığını bilirsen, sonraki derslerde yalnız yeni eklenen kısma odaklanabilirsin.",
  use: "En büyük C++ uygulaması da bir main fonksiyonuyla başlar ve kütüphaneleri #include ile ekler. Ekrana yazma, programın ne yaptığını görmenin en temel yoludur.",
  intro: [
    {
      heading: "Tam program",
      paragraphs: [
        "Aşağıdaki program ekrana tek satırlık bir selam yazar. Altı satırın her biri bir iş görür; şimdi sırayla bakacağız.",
      ],
      code: FIRST,
      output: ["Merhaba, PraxByte!"],
    },
    {
      heading: "1. satır: #include <iostream>",
      paragraphs: [
        "# ile başlayan satır, derlemeden önce çalışan ön işlemciye (preprocessor) verilen bir yönergedir. #include, adı verilen başlık dosyasının (header) içeriğini programa ekler.",
        "<iostream> (input/output stream, giriş/çıkış akışı) başlığı, ekrana yazmak için std::cout'u ve klavyeden okumak için std::cin'i getirir. Bu satır olmadan std::cout tanınmaz.",
      ],
    },
    {
      heading: "3. satır: int main()",
      paragraphs: [
        "Fonksiyon (function), adı olan ve çağrıldığında çalışan bir kod bloğudur. main özel bir fonksiyondur: program çalıştırıldığında işletim sistemi önce main'i çağırır. Her programda tam olarak bir main bulunur.",
        "Baştaki int, main'in iş bitince işletim sistemine bir tamsayı (integer) döndüreceğini söyler. Adın arkasındaki boş () ise main'in burada dışarıdan veri almadığını gösterir.",
      ],
    },
    {
      heading: "Süslü parantezler { }",
      paragraphs: [
        "{ ile } arası bir bloktur (block). main'in gövdesi (body), yani program çalışınca yapılacak işler bu bloğun içindedir.",
        "Her açılan süslü parantez kapanmalıdır. Bloğun içindeki satırları dört boşlukla içeri yazmak (girinti, indentation) derleyici için gerekmez ama okumayı çok kolaylaştırır.",
      ],
    },
    {
      heading: '4. satır: std::cout << "...";',
      paragraphs: [
        'std::cout (character output) ekrana yazmayı sağlayan çıkış akışıdır. << işleci (operator), sağındaki değeri soldaki akışa gönderir: "bunu ekrana yaz".',
        "std:: öneki, cout'un standart kütüphanenin ad alanında (namespace) olduğunu söyler. :: işlecine kapsam çözümleme işleci (scope resolution operator) denir. Ad alanları, farklı kütüphanelerdeki aynı adların karışmasını önler.",
        'Çift tırnak içindeki metin bir dize sabitidir (string literal); tırnaklar ekrana yazılmaz. \\n iki karakter gibi görünür ama tek bir "yeni satır" karakteridir. Satırın sonundaki noktalı virgül, deyimin (statement) bittiğini gösterir.',
      ],
    },
    {
      heading: "5. satır: return 0;",
      paragraphs: [
        'return, fonksiyonu bitirir ve bir değer döndürür. main\'in döndürdüğü 0, geleneksel olarak "program başarıyla bitti" anlamına gelir; başka bir değer bir sorunu bildirmek için kullanılabilir.',
        "main için özel bir kural vardır: sona return yazılmazsa main 0 döndürmüş sayılır. Bu derslerde niyeti açıkça göstermek için yine de yazıyoruz.",
      ],
    },
  ],
  details: [
    {
      heading: "Neden using namespace std; yazmıyoruz?",
      paragraphs: [
        "Birçok kaynakta programın başına using namespace std; yazılır; böylece std::cout yerine yalnız cout yazılabilir. Bu, std ad alanındaki yüzlerce adı programa açar ve kendi koyduğun adlarla çakışma riskini artırır.",
        "Bu derslerde std:: önekini açıkça yazıyoruz. Biraz daha uzundur ama her adın nereden geldiğini gösterir. C++ Core Guidelines da başlık dosyalarında using namespace kullanılmamasını önerir (SF.7).",
      ],
    },
    {
      heading: "Büyük-küçük harf ve boşluklar",
      paragraphs: [
        "C++ büyük-küçük harfe duyarlıdır: main, Main ve MAIN üç farklı addır. Program yalnız küçük harfle yazılmış main'den başlar.",
        'Adların ve işleçlerin arasındaki boşluk ve satır sonlarının çoğu derleyici için önemsizdir. Ama bir adın ya da dize sabitinin içindeki boşluk önemlidir: std::co ut yazılamaz, "Mer haba" ise ekrana boşlukla yazılır.',
      ],
    },
    {
      heading: "main'in başka biçimi",
      paragraphs: [
        "main komut satırı bağımsız değişkenlerini almak için int main(int argc, char* argv[]) biçiminde de yazılabilir. Bu biçim, pointer ve diziler öğrenildikten sonra anlam kazanır; şimdilik int main() yeterlidir.",
      ],
    },
    {
      heading: "C++23 notu: std::print",
      paragraphs: [
        'C++23 standardı <print> başlığıyla std::print fonksiyonunu getirdi: std::print("Merhaba\\n"); Biçimlendirme açısından daha kullanışlıdır.',
        "Bu eğitimin ana standardı C++20 olduğu için std::cout kullanıyoruz. std::print her derleyicide henüz varsayılan olarak açık değildir; C++23 özellikleri ileri seviyede ayrıca işlenecek.",
      ],
    },
  ],
  trace: {
    code: FIRST,
    vars: [],
    steps: [
      {
        line: null,
        vars: {},
        out: [],
        note: "Program başlatıldı. İşletim sistemi main fonksiyonunu çağırır; henüz ekranda bir şey yok.",
      },
      {
        line: 3,
        vars: {},
        out: ["Merhaba, PraxByte!"],
        note: "std::cout metni ekrana yazar. \\n yeni satıra geçirir; tırnaklar yazılmaz.",
      },
      {
        line: 4,
        vars: {},
        out: ["Merhaba, PraxByte!"],
        note: "return 0; main'i bitirir. Program 0 değeriyle, yani başarıyla sonlanır.",
      },
    ],
  },
  terms: [
    {
      tr: "Ön işlemci yönergesi",
      en: "preprocessor directive",
      meaning: "# ile başlayan, derlemeden önce işlenen satır (ör. #include).",
    },
    {
      tr: "Başlık dosyası",
      en: "header",
      meaning:
        "#include ile eklenen ve hazır tanımlar içeren dosya (ör. <iostream>).",
    },
    {
      tr: "Fonksiyon",
      en: "function",
      meaning: "Adı olan ve çağrıldığında çalışan kod bloğu.",
    },
    { tr: "Blok", en: "block", meaning: "{ ile } arasındaki deyimler." },
    {
      tr: "Ad alanı",
      en: "namespace",
      meaning:
        "Adları gruplayan kapsam; standart kütüphane std ad alanındadır.",
    },
    {
      tr: "Dize sabiti",
      en: "string literal",
      meaning: "Çift tırnak içinde yazılan sabit metin.",
    },
    {
      tr: "Deyim",
      en: "statement",
      meaning: "Programın tek bir adımı; çoğu deyim noktalı virgülle biter.",
    },
    {
      tr: "Dönüş değeri",
      en: "return value",
      meaning: "Fonksiyonun bitince çağırana verdiği değer.",
    },
  ],
  mistakes: [
    {
      mistake: "std:: önekini unutmak",
      why: "cout std ad alanının içindedir; önek ya da using bildirimi olmadan tanınmaz.",
      fix: "std::cout yaz.",
    },
    {
      mistake: "Deyimin sonundaki noktalı virgülü unutmak",
      why: "Derleyici deyimin nerede bittiğini anlayamaz. Clang (PraxByte’taki derleyici) o satırın sonunu, MSVC bir sonraki satırı gösterir.",
      fix: "Her deyimi noktalı virgülle bitir. #include satırının sonuna ve fonksiyonu kapatan } işaretinden sonra noktalı virgül konmaz.",
    },
    {
      mistake: "Tırnak yerine farklı işaret kullanmak",
      why: "Metin çift tırnakla (\") yazılır. Kelime işlemciden kopyalanan “ ” tırnakları C++ için geçersizdir; tek tırnak (') ise tek karakter içindir.",
      fix: 'Metni düz çift tırnakla yaz: "Merhaba".',
    },
    {
      mistake: "Main ya da MAIN yazmak",
      why: "C++ büyük-küçük harfe duyarlıdır; program yalnız main'den başlar.",
      fix: "Fonksiyon adını küçük harfle main yaz.",
    },
  ],
  realWorld: [
    "Komut satırı araçları (ör. derleyicinin kendisi) işi bitince işletim sistemine bir çıkış kodu döndürür. Betikler bu kodu okuyup bir sonraki adıma geçip geçmeyeceğine karar verir; 0 başarı demektir.",
    "Büyük projelerde de main kısadır: çoğu zaman yalnız ayarları okur ve asıl işi yapan fonksiyonları çağırır.",
  ],
  exercises: [
    generator("kolay-satir-gorevi", 1, "Kolay", [
      {
        name: "satırın görevi",
        make: (r) => {
          const item = pick(r, LINE_ROLE);
          const wrong = Object.fromEntries(
            pickDistinct(
              r,
              LINE_ROLE.filter((x) => x !== item),
              3,
            ).map((x) => [x.role, `Bu, "${x.line}" satırının görevidir.`]),
          );
          return {
            kind: "choice",
            title: "Bu satır ne yapar?",
            prompt: "İlk programımızdaki bir satıra bak.",
            code: [item.line],
            badCode: true,
            questions: [choice(r, "Bu satırın görevi", item.role, wrong)],
            hints: [
              "Programı satır satır yeniden oku: ekleme, başlama, yazma, bitirme, kapatma.",
            ],
            solution: [`${item.line} → ${item.role}`],
          };
        },
      },
      {
        name: "silinirse ne olur",
        make: (r) => {
          const item = pick(r, IF_MISSING);
          const wrong = Object.fromEntries(
            pickDistinct(
              r,
              ALL_RESULTS.filter((x) => x !== item.result),
              3,
            ).map((x) => [x, item.why]),
          );
          return {
            kind: "choice",
            title: "Bir parça eksik olursa",
            prompt: `İlk programda ${item.what} ne olur?`,
            code: FIRST,
            questions: [choice(r, "Sonuç", item.result, wrong)],
            hints: [
              "Derleyicinin bir adı tanıması için o adın tanımı #include ile eklenmiş olmalı; main ise özel kurallara sahiptir.",
            ],
            solution: [`${item.result}. ${item.why}`],
          };
        },
      },
      {
        name: "ekranda ne görünür",
        make: (r) => {
          const w = pick(r, WORDS);
          const right = w;
          return {
            kind: "choice",
            title: "Ekranda ne görünür?",
            prompt: "Program çalışınca ekranda tam olarak ne görünür?",
            code: prog([`std::cout << ${lit(w)} << "\\n";`]),
            questions: [
              choice(r, "Ekran", right, {
                [`"${w}"`]:
                  "Çift tırnaklar metnin başını ve sonunu gösterir; ekrana yazılmaz.",
                [`${w}\\n`]:
                  "\\n ekrana yazılmaz; imleci yeni satıra geçiren tek bir karakterdir.",
                [`std::cout << ${w}`]:
                  "Kodun kendisi ekrana yazılmaz; yalnız << ile gönderilen değer yazılır.",
              }),
            ],
            hints: [
              "Tırnaklar ve \\n metnin parçası değildir; ne olduklarını hatırla.",
            ],
            solution: [`Ekranda yalnız ${w} yazar ve imleç yeni satıra geçer.`],
          };
        },
      },
    ]),
    generator("orta-tamamla", 1, "Orta", [
      {
        name: "cout",
        make: (r, first) => {
          const w = first ? "Merhaba" : pick(r, WORDS);
          return {
            kind: "fill",
            title: "Eksik parçayı yaz",
            prompt: `Program ekrana ${w} yazmalı. Boşluğa ne gelmeli?`,
            code: prog([`___ << ${lit(w)} << "\\n";`]),
            accept: [["std::cout"]],
            answer: ["std::cout"],
            expected: [w],
            traps: [
              {
                blank: 0,
                values: ["cout"],
                message:
                  "cout, std ad alanındadır. Bu programda using namespace std; olmadığı için std:: öneki gerekir.",
              },
              {
                blank: 0,
                values: ["std::cin", "cin"],
                message:
                  "std::cin klavyeden okumak içindir; ekrana yazmak için std::cout kullanılır.",
              },
              {
                blank: 0,
                values: ["std::Cout", "Std::cout", "STD::COUT"],
                message:
                  "C++ büyük-küçük harfe duyarlıdır; std::cout tamamen küçük harfle yazılır.",
              },
            ],
            hints: [
              "Ekrana yazan çıkış akışının tam adı, ad alanı önekiyle birlikte.",
            ],
            solution: [
              "Boşluğa std::cout gelir: std ad alanındaki çıkış akışı.",
              `std::cout << ${lit(w)} << "\\n"; satırı metni ve yeni satır karakterini sırayla ekrana gönderir.`,
            ],
          };
        },
      },
      {
        name: "main",
        make: (r) => {
          const w = pick(r, WORDS);
          const code = prog([`std::cout << ${lit(w)} << "\\n";`]);
          code[2] = "int ___() {";
          return {
            kind: "fill",
            title: "Fonksiyonun adı",
            prompt: "Programın başlayabilmesi için fonksiyonun adı ne olmalı?",
            code,
            accept: [["main"]],
            answer: ["main"],
            expected: [w],
            traps: [
              {
                blank: 0,
                values: ["Main", "MAIN"],
                message:
                  "C++ büyük-küçük harfe duyarlıdır. Bu adla program derlenir ama bağlayıcı başlangıç noktası olan main'i bulamaz.",
              },
              {
                blank: 0,
                values: ["start", "baslat", "program"],
                message:
                  "Fonksiyonun adı serbest değildir; işletim sistemi programı yalnız main adlı fonksiyondan başlatır.",
              },
            ],
            hints: [
              "Her C++ programında tam olarak bir tane bulunan özel fonksiyon.",
            ],
            solution: [
              "Boşluğa main gelir. İşletim sistemi programı main fonksiyonunu çağırarak başlatır.",
            ],
          };
        },
      },
      {
        name: "işleç ve return",
        make: (r) => {
          const w = pick(r, WORDS);
          const code = prog([`std::cout ___ ${lit(w)} << "\\n";`]);
          code[4] = "    ___ 0;";
          return {
            kind: "fill",
            title: "İki boşluğu doldur",
            prompt: `Program ekrana ${w} yazıp başarıyla bitmeli.`,
            code,
            accept: [["<<"], ["return"]],
            answer: ["<<", "return"],
            expected: [w],
            traps: [
              {
                blank: 0,
                values: [">>"],
                message:
                  ">> okuma işlecidir (std::cin ile kullanılır). Ekrana göndermek için << kullanılır.",
              },
              {
                blank: 0,
                values: ["<", "="],
                message:
                  "Bu bir karşılaştırma ya da atama işleci olur; akışa göndermek için << gerekir.",
              },
              {
                blank: 1,
                values: ["exit", "end", "Return"],
                message:
                  "Fonksiyonu bitirip değer döndüren anahtar sözcük küçük harfle return'dür.",
              },
            ],
            hints: [
              "Ok yönü, verinin cout'a doğru aktığını gösterir. Fonksiyonu bitiren anahtar sözcüğü hatırla.",
            ],
            solution: [
              "1. boşluk: << (değeri çıkış akışına gönderir).",
              "2. boşluk: return (main'i bitirir; 0 başarı anlamına gelir).",
            ],
          };
        },
      },
    ]),
    generator("zor-derleme-hatasi", 1, "Zor", [
      {
        name: "std eksik",
        make: (r) => {
          const [a, b] = pickDistinct(r, WORDS, 2) as [string, string];
          const row = int(r, 0, 1);
          const body = [
            `std::cout << ${lit(a)} << "\\n";`,
            `std::cout << ${lit(b)} << "\\n";`,
          ];
          body[row] = (body[row] as string).replace("std::cout", "cout");
          const n = row + 4;
          return {
            kind: "choice",
            title: "Derleme hatasını bul",
            prompt: "Bu program derlenmiyor. Hata hangi satırda ve neden?",
            code: prog(body),
            badCode: true,
            compileError: true,
            questions: [
              choice(r, "Hata", `${n}. satır: cout'un önünde std:: yok`, {
                [`${n === 4 ? 5 : 4}. satır: cout'un önünde std:: yok`]:
                  "Bu satırda std::cout doğru yazılmış.",
                "1. satır: <iostream> yerine <cout> olmalı":
                  "<iostream> doğru başlıktır; <cout> diye bir başlık yoktur.",
                "6. satır: return 0; gereksiz":
                  "return 0; gereksiz olsa bile hata vermez.",
              }),
            ],
            hints: ["İki çıktı satırını harf harf karşılaştır."],
            solution: [
              `${n}. satırda yalnız cout yazılmış. using namespace std; olmadığı için ad tanınmaz; std::cout yazılmalı.`,
            ],
          };
        },
      },
      {
        name: "ters ok",
        make: (r) => {
          const w = pick(r, WORDS);
          return {
            kind: "choice",
            title: "Derleme hatasını bul",
            prompt: "Bu program derlenmiyor. Neden?",
            code: prog([`std::cout >> ${lit(w)};`]),
            badCode: true,
            compileError: true,
            questions: [
              choice(r, "Neden", ">> yerine << olmalı", {
                "Metin tek tırnakla yazılmalı":
                  "Metin çift tırnakla yazılır; tek tırnak tek karakter içindir.",
                "Satır sonunda \\n olmadığı için":
                  "\\n olmadan da program derlenir; yalnız imleç aynı satırda kalır.",
                "return 0; satırı fazla":
                  "return 0; main'i başarıyla bitirir; hata vermez.",
              }),
            ],
            hints: [
              "Verinin hangi yöne aktığını düşün: ekrana gönderirken ok cout'tan mı, cout'a mı bakar?",
            ],
            solution: [
              "std::cout ile << kullanılır; değer cout'a doğru akar. >> okuma işlecidir ve std::cin ile kullanılır.",
              `Doğrusu: std::cout << ${lit(w)};`,
            ],
          };
        },
      },
      {
        name: "kapanmayan blok",
        make: (r) => {
          const [a, b] = pickDistinct(r, NAMES, 2) as [string, string];
          const code = prog([
            `std::cout << ${lit(a)} << "\\n";`,
            `std::cout << ${lit(b)} << "\\n";`,
          ]);
          code.pop();
          return {
            kind: "choice",
            title: "Derleme hatasını bul",
            prompt: "Bu program derlenmiyor. Ne eksik?",
            code,
            badCode: true,
            compileError: true,
            questions: [
              choice(r, "Eksik", "main'in gövdesini kapatan }", {
                "6. satırdaki return 0; sonrasında noktalı virgül":
                  "return 0; zaten noktalı virgülle bitiyor.",
                "1. satırın sonunda noktalı virgül":
                  "#include bir ön işlemci yönergesidir; noktalı virgül almaz.",
                "3. satırdaki { işareti fazla":
                  "{ main'in gövdesini açar; gereklidir. Asıl sorun kapanışın olmaması.",
              }),
            ],
            hints: ["Açılan ve kapanan süslü parantezleri say."],
            solution: [
              "3. satırda açılan { hiç kapanmamış. Derleyici dosyanın sonuna gelir ve main'in gövdesinin bitmediğini bildirir.",
              "Düzeltme: son satıra } ekle.",
            ],
          };
        },
      },
    ]),
  ],
  labLater: [
    "Kendi adını ve sınıfını iki ayrı satıra yazan programı yaz, derle ve çalıştır.",
    "return 0; satırını return 3; yapıp programın çıkış kodunu komut satırından gözlemle.",
  ],
  sources: [
    ref("language/main_function", "main fonksiyonu"),
    ref("preprocessor/include", "Kaynak dosya ekleme (#include)"),
    ref("io/cout", "std::cout"),
    iso("[basic.start.main]", "main fonksiyonu"),
    core("SF.7", "Başlık dosyasında genel kapsamda using namespace yazma"),
  ],
};

/* ---------------- Ders 4: cout ile çıktı ---------------- */

const COUT_DEMO = prog([
  'std::cout << "Elma: " << 5 << " kg\\n";',
  'std::cout << "Toplam: " << 3 + 4 << "\\n";',
  'std::cout << "3 + 4" << "\\n";',
]);

const coutCikti: LessonContent = {
  id: "cpp.c01-cout",
  topic: "cpp.C01.cout-cikti",
  why: "Program ne hesaplarsa hesaplasın, sonucu görmenin ilk yolu ekrana yazmaktır. Çıktının tam olarak nasıl oluştuğunu bilmek, hem sonucu doğru göstermeyi hem de hatayı izlemeyi sağlar.",
  use: "Komut satırı araçları, sınav çözümleri, hata ayıklama sırasında değer yazdırma ve basit raporlar std::cout ile ekrana yazar.",
  intro: [
    {
      heading: "<< ile sırayla yazdırma",
      paragraphs: [
        "<< işleci aynı satırda birden çok kez kullanılabilir. Değerler soldan sağa, yazıldıkları sırayla ekrana gider. Aralarına kendiliğinden boşluk ya da yeni satır eklenmez.",
        'Bu yüzden "Elma: " metninin sonundaki ve " kg" metninin başındaki boşluklar önemlidir; onlar olmasa çıktı Elma:5kg olurdu.',
      ],
      code: COUT_DEMO,
      output: ["Elma: 5 kg", "Toplam: 7", "3 + 4"],
    },
    {
      heading: "Metin ve sayı",
      paragraphs: [
        'Tırnak içindeki her şey metindir ve harfi harfine yazılır: "3 + 4" ekranda 3 + 4 olarak görünür. Tırnaksız 3 + 4 ise bir ifadedir (expression); önce hesaplanır, sonra sonucu (7) yazılır.',
        'Sayıları tırnaksız yazarız: 5 bir tamsayıdır, "5" ise tek karakterlik bir metindir. Ekranda ikisi aynı görünür ama programın içinde farklı türlerdir; hesap yalnız sayılarla yapılır.',
      ],
    },
    {
      heading: "Yeni satır: \\n ve std::endl",
      paragraphs: [
        "std::cout kendiliğinden yeni satıra geçmez. İki ayrı std::cout deyimi de, arada yeni satır karakteri yoksa, aynı satıra yazar.",
        "Yeni satıra geçmek için ya \\n karakterini ya da std::endl'i gönderirsin. İkisi de yeni satıra geçirir; std::endl ayrıca çıkış tamponunu boşaltır (flush). Bu fazladan iş çoğu zaman gereksizdir ve çok sayıda satır yazarken programı yavaşlatabilir; bu yüzden derslerde \\n kullanıyoruz.",
      ],
      code: prog([
        'std::cout << "Bir";',
        'std::cout << "İki\\n";',
        'std::cout << "Üç" << std::endl;',
      ]),
      output: ["Birİki", "Üç"],
    },
    {
      heading: "Kaçış dizileri",
      paragraphs: [
        "Ters bölü (\\) ile başlayan bazı iki karakterlik yazımlar metnin içinde özel bir karakteri temsil eder. Bunlara kaçış dizisi (escape sequence) denir.",
      ],
      table: {
        head: ["Yazım", "Anlamı", "Örnek", "Ekranda"],
        rows: [
          ["\\n", "Yeni satır", '"a\\nb"', "a ve b ayrı satırlarda"],
          ["\\t", "Sekme (tab)", '"a\\tb"', "a ile b arasında sekme boşluğu"],
          ['\\"', "Çift tırnak", '"\\"Hey\\""', '"Hey"'],
          ["\\\\", "Ters bölü", '"C:\\\\Ders"', "C:\\Ders"],
          ["\\'", "Tek tırnak", "'\\''", "'"],
        ],
      },
    },
  ],
  details: [
    {
      heading: "Ondalıklı sayıların yazılması",
      paragraphs: [
        "Ondalıklı sayılar varsayılan ayarlarla en fazla 6 anlamlı basamakla ve gereksiz sıfırlar atılarak yazılır: 2.50 ekranda 2.5, 7.0 ekranda 7 görünür, 10.0 / 3 ise 3.33333 olarak yazılır.",
        "C++ ondalık ayırıcı olarak nokta kullanır; 2,5 yazmak bir sayı değil, iki ayrı değer anlamına gelir. Basamak sayısını değiştirmek (<iomanip> ile) ileride gösterilecek.",
      ],
      code: prog([
        'std::cout << 2.50 << "\\n";',
        'std::cout << 7.0 << "\\n";',
        'std::cout << 10.0 / 3 << "\\n";',
      ]),
      output: ["2.5", "7", "3.33333"],
    },
    {
      heading: "Çıktı ne zaman ekrana gelir?",
      paragraphs: [
        "std::cout yazılanları önce bir tampona (buffer) koyabilir ve ekrana toplu olarak gönderebilir. Normal bir programda bunu fark etmezsin: program bitince ya da girdi beklenirken tampon boşaltılır.",
        "std::endl tamponu hemen boşaltır. Bu, programın çökebileceği bir noktaya kadar yazılanları görmek istediğinde işe yarar; diğer durumlarda \\n yeterlidir.",
      ],
    },
    {
      heading: "Tek tırnak ve çift tırnak",
      paragraphs: [
        "'A' tek tırnakla yazılmış tek bir karakterdir (char). \"A\" ise çift tırnakla yazılmış bir metindir. std::cout ikisini de ekrana A olarak yazar.",
        "Tek tırnağa birden çok karakter yazmak ('AB') bir hata değil ama tuhaf bir sayı üretir ve derleyici uyarı verir. Metin için her zaman çift tırnak kullan.",
      ],
    },
  ],
  trace: {
    code: COUT_DEMO,
    vars: [],
    steps: [
      { line: null, vars: {}, out: [], note: "Program başladı; ekran boş." },
      {
        line: 3,
        vars: {},
        out: ["Elma: 5 kg"],
        note: 'Üç değer sırayla gönderildi: "Elma: ", 5 ve " kg\\n". Boşluklar metnin içinde olduğu için çıktıda da var.',
      },
      {
        line: 4,
        vars: {},
        out: ["Elma: 5 kg", "Toplam: 7"],
        note: "3 + 4 tırnaksız olduğu için önce hesaplandı; ekrana sonucu (7) gitti.",
      },
      {
        line: 5,
        vars: {},
        out: ["Elma: 5 kg", "Toplam: 7", "3 + 4"],
        note: '"3 + 4" tırnak içinde olduğu için hesaplanmadı; metin olduğu gibi yazıldı.',
      },
      {
        line: 6,
        vars: {},
        out: ["Elma: 5 kg", "Toplam: 7", "3 + 4"],
        note: "return 0; ile program bitti.",
      },
    ],
  },
  terms: [
    {
      tr: "Çıkış akışı",
      en: "output stream",
      meaning: "Verinin gönderildiği hedef; std::cout ekrana yazan akıştır.",
    },
    {
      tr: "Çıktı işleci",
      en: "insertion operator",
      meaning: "<< işleci; sağındaki değeri akışa gönderir.",
    },
    {
      tr: "İfade",
      en: "expression",
      meaning: "Hesaplanıp bir değer üreten yazım (ör. 3 + 4).",
    },
    {
      tr: "Kaçış dizisi",
      en: "escape sequence",
      meaning:
        "\\ ile başlayan, metin içinde özel karakteri temsil eden yazım (ör. \\n).",
    },
    {
      tr: "Tampon",
      en: "buffer",
      meaning: "Çıktının ekrana gönderilmeden önce biriktiği bellek alanı.",
    },
    {
      tr: "Boşaltma",
      en: "flush",
      meaning: "Tampondaki çıktının hemen hedefe gönderilmesi.",
    },
  ],
  mistakes: [
    {
      mistake: "Boşluk unutmak",
      why: "<< değerleri arasına kendiliğinden boşluk koymaz.",
      fix: 'Boşluğu metnin içine yaz: "Yaş: " << yas.',
    },
    {
      mistake: "Yeni satır karakterini unutmak",
      why: "Ayrı std::cout satırları otomatik olarak ayrı ekran satırlarına yazılmaz.",
      fix: 'Satır bitince "\\n" gönder.',
    },
    {
      mistake: "Hesaplanmasını istediğin ifadeyi tırnak içine yazmak",
      why: "Tırnak içindeki her şey metindir; hesaplanmaz.",
      fix: 'Metni ve ifadeyi ayrı gönder: "Toplam: " << 3 + 4.',
    },
    {
      mistake: "Ters bölüyü (\\) tek yazmak",
      why: '\\ bir kaçış dizisi başlatır; "C:\\Ders" içindeki \\D geçersiz bir kaçış dizisidir.',
      fix: "Ters bölüyü ekranda görmek için \\\\ yaz.",
    },
  ],
  realWorld: [
    "Komut satırı programları sonuçlarını satır satır yazar; başka programlar bu çıktıyı satır sonlarına bakarak okur. Bu yüzden boşluk ve satır sonu kuralları önemlidir.",
    "Geliştiriciler hata ararken değişken değerlerini geçici olarak std::cout ile yazdırır; çökme noktasına yakın yazılanları görmek için std::endl ya da std::cerr kullanır.",
  ],
  exercises: [
    generator("kolay-cikti", 1, "Kolay", [
      {
        name: "metin ve sayı",
        make: (r, first) => {
          const name = first ? "Ada" : pick(r, NAMES);
          const n = first ? 12 : int(r, 2, 40);
          return {
            kind: "output",
            title: "Çıktıyı tahmin et",
            prompt: "Program ekrana tam olarak ne yazar? Boşluklara dikkat et.",
            code: prog([
              `std::cout << "Ad: " << ${lit(name)} << "\\n";`,
              `std::cout << "Yaş: " << ${n} << "\\n";`,
            ]),
            expected: [`Ad: ${name}`, `Yaş: ${n}`],
            traps: [
              {
                output: [`"Ad: ""${name}"`, `"Yaş: "${n}`],
                message: "Tırnaklar metnin sınırını gösterir; ekrana yazılmaz.",
              },
            ],
            hints: [
              "Her << ile gönderilen değeri sırayla yan yana yaz; \\n gördüğünde alt satıra geç.",
            ],
            solution: [
              `1. satır: "Ad: " ve ${lit(name)} yan yana: Ad: ${name}`,
              `2. satır: "Yaş: " ve ${n}: Yaş: ${n}`,
            ],
          };
        },
      },
      {
        name: "yeni satır yok",
        make: (r) => {
          const [a, b, c] = pickDistinct(r, NAMES, 3) as [
            string,
            string,
            string,
          ];
          const nl = int(r, 0, 2);
          const body = [a, b, c].map(
            (x, i) => `std::cout << ${lit(x)}${i === nl ? ' << "\\n"' : ""};`,
          );
          const words = [a, b, c];
          const out = [
            words.slice(0, nl + 1).join(""),
            words.slice(nl + 1).join(""),
          ].filter((x) => x);
          return {
            kind: "output",
            title: "Hangi satıra yazılır?",
            prompt:
              "Program ekrana ne yazar? Yeni satır karakteri yalnız bir yerde var.",
            code: prog(body),
            expected: out,
            traps: [
              {
                output: [a, b, c],
                message:
                  "Ayrı std::cout deyimleri ayrı satırlara yazmaz; yalnız \\n yeni satıra geçirir.",
              },
            ],
            hints: ["\\n görene kadar her şey aynı satıra yazılır."],
            solution: [
              `\\n yalnız ${nl + 1}. deyimde var. Ondan önceki adlar aynı satırda bitişik yazılır.`,
              ...out.map((l, i) => `${i + 1}. satır: ${l}`),
            ],
          };
        },
      },
      {
        name: "tırnak içi ifade",
        make: (r) => {
          const a = int(r, 2, 9);
          const b = int(r, 2, 9);
          return {
            kind: "output",
            title: "Hesaplanır mı?",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `std::cout << "${a} * ${b}" << "\\n";`,
              `std::cout << ${a} * ${b} << "\\n";`,
            ]),
            expected: [`${a} * ${b}`, `${a * b}`],
            traps: [
              {
                output: [`${a * b}`, `${a * b}`],
                message:
                  "Tırnak içindeki ifade hesaplanmaz; metin olduğu gibi yazılır.",
              },
              {
                output: [`${a} * ${b}`, `${a} * ${b}`],
                message:
                  "Tırnaksız yazılan ifade önce hesaplanır; ekrana sonucu gider.",
              },
            ],
            hints: ["Hangisi metin, hangisi hesaplanan bir ifade?"],
            solution: [
              `1. satır metindir: ${a} * ${b}`,
              `2. satır ifadedir: ${a} * ${b} = ${a * b}`,
            ],
          };
        },
      },
    ]),
    generator("orta-cikti", 1, "Orta", [
      {
        name: "etiket ve hesap",
        make: (r, first) => {
          const a = first ? 8 : int(r, 3, 30);
          const b = first ? 5 : int(r, 2, 20);
          return {
            kind: "output",
            title: "Hesaplı çıktı",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `std::cout << ${a} << " + " << ${b} << " = " << ${a} + ${b} << "\\n";`,
              `std::cout << ${a} << " - " << ${b} << " = " << ${a} - ${b} << "\\n";`,
            ]),
            expected: [`${a} + ${b} = ${a + b}`, `${a} - ${b} = ${a - b}`],
            traps: [
              {
                output: [
                  `${a} + ${b} = ${a} + ${b}`,
                  `${a} - ${b} = ${a} - ${b}`,
                ],
                message:
                  "Son ifade tırnaksız olduğu için hesaplanır; ekrana sonucu yazılır.",
              },
            ],
            hints: [
              'Tırnak içindeki " + " ve " = " metindir; en sondaki ifade ise hesaplanır.',
            ],
            solution: [
              `Tırnaklı parçalar aynen, tırnaksız ${a} + ${b} ise ${a + b} olarak yazılır.`,
              `Çıktı: ${a} + ${b} = ${a + b} ve ${a} - ${b} = ${a - b}.`,
            ],
          };
        },
      },
      {
        name: "endl ve \\n",
        make: (r) => {
          const [a, b, c] = pickDistinct(r, WORDS, 3) as [
            string,
            string,
            string,
          ];
          return {
            kind: "output",
            title: "Satır sonları",
            prompt: "Program ekrana kaç satır ve ne yazar?",
            code: prog([
              `std::cout << ${lit(a)} << std::endl;`,
              `std::cout << ${lit(b)} << " ";`,
              `std::cout << ${lit(c)} << "\\n";`,
            ]),
            expected: [a, `${b} ${c}`],
            traps: [
              {
                output: [a, b, c],
                message:
                  "İkinci deyimin sonunda yeni satır yok, yalnız bir boşluk var; üçüncü metin aynı satıra devam eder.",
              },
            ],
            hints: [
              'std::endl ve \\n yeni satıra geçirir; " " ise yalnız boşluktur.',
            ],
            solution: [
              `1. satır: ${a} (std::endl yeni satıra geçirdi).`,
              `2. satır: ${b} ${c} (aradaki boşluk metinden geldi, sondaki \\n satırı bitirdi).`,
            ],
          };
        },
      },
      {
        name: "kaçış dizisi",
        make: (r) => {
          const n = pick(r, ["not", "rapor", "odev", "liste"]);
          const d = pick(r, ["Ders", "Belgeler", "Proje"]);
          return {
            kind: "output",
            title: "Kaçış dizileri",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `std::cout << "Dosya: \\"${n}.txt\\"\\n";`,
              `std::cout << "Klasör: C:\\\\${d}\\n";`,
            ]),
            expected: [`Dosya: "${n}.txt"`, `Klasör: C:\\${d}`],
            traps: [
              {
                output: [`Dosya: \\"${n}.txt\\"`, `Klasör: C:\\\\${d}`],
                message:
                  '\\" ekrana tek bir " olarak, \\\\ ise tek bir \\ olarak yazılır.',
              },
            ],
            hints: [
              '\\" bir çift tırnak, \\\\ bir ters bölü, \\n yeni satır demektir.',
            ],
            solution: [
              `\\" kaçış dizisi ekrana " yazar: Dosya: "${n}.txt"`,
              `\\\\ kaçış dizisi ekrana tek \\ yazar: Klasör: C:\\${d}`,
            ],
          };
        },
      },
    ]),
    generator("zor-tamamla", 1, "Zor", [
      {
        name: "hesaplatma",
        make: (r, first) => {
          const a = first ? 4 : int(r, 3, 12);
          const b = first ? 3 : int(r, 2, 9);
          return {
            kind: "fill",
            title: "Alanı programa hesaplat",
            prompt: `Kenarları ${a} ve ${b} olan dikdörtgenin alanını programın hesaplaması isteniyor. Çıktı "Alan: ${a * b}" olmalı. Boşluğa hesabı yapan ifadeyi yaz.`,
            code: prog([`std::cout << "Alan: " << ___ << "\\n";`]),
            accept: [
              [`${a} * ${b}`, `${b} * ${a}`, `(${a} * ${b})`, `(${b} * ${a})`],
            ],
            answer: [`${a} * ${b}`],
            expected: [`Alan: ${a * b}`],
            traps: [
              {
                blank: 0,
                values: [`${a * b}`],
                message:
                  "Sonucu elle hesaplayıp yazdın. Çıktı doğru olur ama soru hesabın programda yapılmasını istiyor; kenarlar değişince program yanlış kalır.",
              },
              {
                blank: 0,
                values: [`"${a} * ${b}"`],
                message:
                  "Tırnak içindeki ifade hesaplanmaz; ekrana olduğu gibi yazılır.",
              },
              {
                blank: 0,
                values: [`${a} x ${b}`, `${a} . ${b}`],
                message: "C++'ta çarpma işleci * işaretidir.",
              },
            ],
            hints: ["Çarpma işleci * ve ifade tırnaksız yazılır."],
            solution: [
              `Boşluğa ${a} * ${b} gelir. İfade tırnaksız olduğu için hesaplanır ve ekrana ${a * b} yazılır.`,
            ],
          };
        },
      },
      {
        name: "satır sonu",
        make: (r) => {
          const [a, b] = pickDistinct(r, WORDS, 2) as [string, string];
          return {
            kind: "fill",
            title: "İki ayrı satır",
            prompt: `Çıktı iki ayrı satırda ${a} ve ${b} olmalı. Birinci satırdaki boşluğu doldur.`,
            code: prog([
              `std::cout << ${lit(a)} ___;`,
              `std::cout << ${lit(b)} << "\\n";`,
            ]),
            accept: [['<< "\\n"', "<< '\\n'", "<< std::endl"]],
            answer: ['<< "\\n"'],
            expected: [a, b],
            traps: [
              {
                blank: 0,
                values: ['"\\n"'],
                message: "Yeni satır karakterini de << ile göndermek gerekir.",
              },
              {
                blank: 0,
                values: ["<< endl"],
                message: "endl de std ad alanındadır: std::endl yaz.",
              },
              {
                blank: 0,
                values: ['<< "/n"'],
                message: "Yeni satırın kaçış dizisi ters bölüyle yazılır: \\n.",
              },
            ],
            hints: [
              "Değeri göndermek için << , yeni satır için \\n ya da std::endl.",
            ],
            solution: [
              "Boşluğa << \"\\n\" gelir (<< '\\n' ya da << std::endl da doğru). Böylece ikinci metin yeni satırdan başlar.",
            ],
          };
        },
      },
      {
        name: "tırnaklı metin",
        make: (r) => {
          const w = pick(r, ["Tamam", "Kaydet", "Gönder", "İptal"]);
          return {
            kind: "fill",
            title: "Tırnakları da yazdır",
            prompt: `Ekranda tırnaklarla birlikte "${w}" görünmeli. Boşluğa ne yazılmalı?`,
            code: prog([`std::cout << "Düğme: " << ___ << "\\n";`]),
            accept: [[`"\\"${w}\\""`]],
            answer: [`"\\"${w}\\""`],
            expected: [`Düğme: "${w}"`],
            traps: [
              {
                blank: 0,
                values: [`""${w}""`],
                message:
                  '"" art arda iki boş metin olur; tırnağı metnin içinde göstermek için \\" kullan.',
              },
              {
                blank: 0,
                values: [`"${w}"`],
                message:
                  "Bu yazım tırnakları ekrana getirmez; dış tırnaklar yalnız metnin sınırıdır.",
              },
            ],
            hints: ["Metnin içindeki çift tırnak, ters bölüyle kaçırılır."],
            solution: [
              `Boşluğa "\\"${w}\\"" gelir. Dıştaki tırnaklar metni sınırlar; içteki \\" ekrana " olarak yazılır.`,
            ],
          };
        },
      },
    ]),
  ],
  labLater: [
    "Kendi kimlik kartını (ad, sınıf, okul) hizalı satırlarla yazdıran programı yaz ve çalıştır.",
    "Aynı 100 000 satırı bir kez \\n, bir kez std::endl ile yazdırıp süreyi karşılaştır.",
  ],
  sources: [
    ref("io/cout", "std::cout"),
    ref("io/manip/endl", "std::endl"),
    ref("language/escape", "Kaçış dizileri"),
    core("SL.io.50", "endl kullanmaktan kaçın"),
  ],
};

/* ---------------- Ders 5: Programın çalışma sırası ---------------- */

const ORDER_CODE = [
  "#include <iostream>",
  "",
  "int main() {",
  "    // Selamlama",
  '    std::cout << "1. adım\\n";',
  "    /* Bu iki satır",
  '       std::cout << "yazılmaz\\n"; */',
  '    std::cout << "2. adım\\n"; std::cout << "3. adım\\n";',
  "    return 0;",
  '    std::cout << "Bu da yazılmaz\\n";',
  "}",
];

const calismaSirasi: LessonContent = {
  id: "cpp.c01-calisma-sirasi",
  topic: "cpp.C01.calisma-sirasi",
  why: 'Bir programın ne yapacağını tahmin edebilmek için satırların hangi sırayla çalıştığını bilmek gerekir. Hata ayıklamanın ilk adımı da "program şu anda nerede?" sorusudur.',
  use: "Kodu okurken, yorumlarla açıklama eklerken ve geçici olarak bir satırı devre dışı bırakırken çalışma sırası ve yorum kuralları her gün kullanılır.",
  intro: [
    {
      heading: "Yukarıdan aşağı",
      paragraphs: [
        "main çağrıldığında gövdesindeki deyimler (statements) yukarıdan aşağı, yazıldıkları sırayla çalışır. Bir deyim bitmeden sonraki başlamaz.",
        "Karar ve döngü yapıları (if, while) bu sırayı değiştirebilir; onları ilerideki derslerde göreceğiz. Şimdilik her deyim bir kez ve sırayla çalışır.",
      ],
    },
    {
      heading: "Deyim ve noktalı virgül",
      paragraphs: [
        "Noktalı virgül, bir deyimin bittiğini gösterir; satır sonu değil. Bu yüzden aynı satıra iki deyim yazılabilir, bir deyim de birkaç satıra yayılabilir.",
        "Okunurluk için her satıra bir deyim yazmak iyi bir alışkanlıktır.",
      ],
      code: prog([
        'std::cout << "A\\n"; std::cout << "B\\n";',
        'std::cout << "C"',
        '          << "\\n";',
      ]),
      output: ["A", "B", "C"],
    },
    {
      heading: "Yorumlar",
      paragraphs: [
        "Yorum (comment), derleyicinin yok saydığı, insanlar için yazılan açıklamadır. // işaretinden satırın sonuna kadar olan kısım yorumdur. /* ile */ arasındaki her şey, birden çok satıra yayılsa da yorumdur.",
        "Yorumlar kodun neden öyle yazıldığını açıklamak ya da bir satırı geçici olarak devre dışı bırakmak için kullanılır. Yorumun içindeki kod çalışmaz.",
      ],
    },
    {
      heading: "return 0; sonrasında",
      paragraphs: [
        "return deyimi main'i bitirir. Ondan sonra yazılan deyimlere hiç sıra gelmez. Aşağıdaki adım adım izlemede bunu göreceksin.",
      ],
      code: ORDER_CODE,
      output: ["1. adım", "2. adım", "3. adım"],
    },
  ],
  details: [
    {
      heading: "Metnin içindeki // yorum değildir",
      paragraphs: [
        'Çift tırnak içindeki // ya da /* işaretleri metnin parçasıdır, yorum başlatmaz. std::cout << "http://ornek.com"; satırı adresi tamamen yazar.',
      ],
      code: prog(['std::cout << "http://ornek.com\\n"; // adres']),
      output: ["http://ornek.com"],
    },
    {
      heading: "/* */ iç içe yazılamaz",
      paragraphs: [
        "Bir /* yorumu ilk */ işaretinde biter. İçine ikinci bir /* ... */ yazarsan ilk */ dış yorumu kapatır ve geri kalan metin kod sanılır; derleme hatası çıkar.",
        "Kod bloğunu geçici kapatmak için her satırın başına // koymak daha güvenlidir; çoğu editör bunu tek kısayolla yapar.",
      ],
      code: prog([
        "/* dış yorum /* iç yorum */ kalan */",
        'std::cout << "Merhaba\\n";',
      ]),
      compileError: true,
    },
    {
      heading: "İyi yorum",
      paragraphs: [
        "İyi yorum kodun ne yaptığını tekrar etmez, neden yaptığını söyler. x = x + 1; // x'i bir artır gereksizdir; // Kasadaki ürün sayısını güncelle anlamlıdır.",
        "Kodu açık adlarla yazmak çoğu zaman yorumdan daha iyidir. C++ Core Guidelines: dili konuştur, yorumu niyet için kullan (NL.1, NL.2).",
      ],
    },
  ],
  trace: {
    code: ORDER_CODE,
    vars: [],
    steps: [
      {
        line: null,
        vars: {},
        out: [],
        note: "main başladı. 4. satır bir yorumdur; derleyici onu yok saydığı için çalışan ilk deyim 5. satır.",
      },
      { line: 4, vars: {}, out: ["1. adım"], note: "İlk deyim çalıştı." },
      {
        line: 7,
        vars: {},
        out: ["1. adım", "2. adım"],
        note: "6. ve 7. satırlar /* */ yorumunun içinde; atlandı. 8. satırdaki ilk deyim çalıştı.",
      },
      {
        line: 7,
        vars: {},
        out: ["1. adım", "2. adım", "3. adım"],
        note: "Aynı satırdaki ikinci deyim çalıştı. Noktalı virgül deyimleri ayırır.",
      },
      {
        line: 8,
        vars: {},
        out: ["1. adım", "2. adım", "3. adım"],
        note: "return 0; main'i bitirdi. 10. satıra hiç sıra gelmez.",
      },
    ],
  },
  terms: [
    {
      tr: "Deyim",
      en: "statement",
      meaning: "Programın tek bir adımı; çoğu deyim noktalı virgülle biter.",
    },
    {
      tr: "Yorum",
      en: "comment",
      meaning: "Derleyicinin yok saydığı açıklama metni (// ya da /* */).",
    },
    {
      tr: "Yürütme sırası",
      en: "execution order",
      meaning:
        "Deyimlerin çalıştığı sıra; aksi belirtilmedikçe yukarıdan aşağı.",
    },
    {
      tr: "Girinti",
      en: "indentation",
      meaning:
        "Blok içindeki satırların başına konan boşluk; okunurluk içindir.",
    },
  ],
  mistakes: [
    {
      mistake: "Yorum satırındaki kodun çalışacağını sanmak",
      why: "// ile başlayan satırın tamamı derleyici tarafından yok sayılır.",
      fix: "Çıktıyı tahmin ederken yorum satırlarının üstünü çiz.",
    },
    {
      mistake: "Her satır ayrı bir deyimdir sanmak",
      why: "Deyimi bitiren noktalı virgüldür; bir satırda birden çok deyim, bir deyimde birden çok satır olabilir.",
      fix: "Noktalı virgülleri sayarak deyimleri ayır.",
    },
    {
      mistake: "/* */ yorumlarını iç içe yazmak",
      why: "İlk */ dış yorumu kapatır; kalan metin kod sanılır.",
      fix: "Satırları geçici kapatmak için // kullan.",
    },
  ],
  realWorld: [
    "Ekipler kodu ortak okur; fonksiyonu açıklayan kısa yorumlar ve tutarlı girinti, başkasının yazdığı programı anlamayı hızlandırır.",
    "Bir hata ararken şüpheli satırı geçici olarak yorum içine almak, sorunun o satırdan gelip gelmediğini anlamanın hızlı bir yoludur.",
  ],
  exercises: [
    generator("kolay-sira", 1, "Kolay", [
      {
        name: "yorum satırı",
        make: (r, first) => {
          const [a, b, c] = first
            ? ["Ada", "Can", "Elif"]
            : (pickDistinct(r, NAMES, 3) as [string, string, string]);
          const off = first ? 1 : int(r, 0, 2);
          const body = [a, b, c].map(
            (x, i) =>
              `${i === off ? "// " : ""}std::cout << ${lit(x)} << "\\n";`,
          );
          return {
            kind: "output",
            title: "Hangisi yazılır?",
            prompt: "Program ekrana ne yazar?",
            code: prog(body),
            expected: [a, b, c].filter((_, i) => i !== off),
            traps: [
              {
                output: [a, b, c],
                message:
                  "// ile başlayan satır bir yorumdur; içindeki kod çalışmaz.",
              },
            ],
            hints: ["// ile başlayan satırı yok say."],
            solution: [
              `${off + 4}. satır yorum olduğu için atlanır. Diğer iki satır sırayla yazılır.`,
            ],
          };
        },
      },
      {
        name: "blok yorum",
        make: (r) => {
          const [a, b, c, d] = pickDistinct(r, NAMES, 4) as [
            string,
            string,
            string,
            string,
          ];
          return {
            kind: "output",
            title: "Blok yorum",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `std::cout << ${lit(a)} << "\\n";`,
              `/* std::cout << ${lit(b)} << "\\n";`,
              `   std::cout << ${lit(c)} << "\\n"; */`,
              `std::cout << ${lit(d)} << "\\n";`,
            ]),
            expected: [a, d],
            traps: [
              {
                output: [a, c, d],
                message:
                  "/* yorumu bir sonraki satırda bitmez; */ işaretine kadar sürer.",
              },
              {
                output: [a, b, c, d],
                message: "/* ile */ arasındaki her şey yorumdur.",
              },
            ],
            hints: ["/* nerede başlıyor, */ nerede bitiyor?"],
            solution: [
              `5. ve 6. satırlar /* */ yorumunun içinde. Yalnız ${a} ve ${d} yazılır.`,
            ],
          };
        },
      },
      {
        name: "aynı satırda iki deyim",
        make: (r) => {
          const [a, b, c] = pickDistinct(r, NAMES, 3) as [
            string,
            string,
            string,
          ];
          return {
            kind: "output",
            title: "Aynı satırda iki deyim",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `std::cout << ${lit(a)} << "\\n"; std::cout << ${lit(b)} << "\\n";`,
              `std::cout << ${lit(c)} << "\\n";`,
            ]),
            expected: [a, b, c],
            traps: [
              {
                output: [a, c],
                message:
                  "Aynı satırdaki ikinci deyim de çalışır; deyimleri ayıran noktalı virgüldür, satır değil.",
              },
            ],
            hints: ["Noktalı virgülleri say: kaç deyim var?"],
            solution: [
              "Üç deyim var ve sırayla çalışır. İlk satırdaki iki deyim soldan sağa çalışır.",
            ],
          };
        },
      },
    ]),
    generator("orta-sira", 1, "Orta", [
      {
        name: "erken return",
        make: (r, first) => {
          const [a, b, c] = first
            ? ["Bir", "İki", "Üç"]
            : (pickDistinct(r, WORDS, 3) as [string, string, string]);
          const code = [
            "#include <iostream>",
            "",
            "int main() {",
            `    std::cout << ${lit(a)} << "\\n";`,
            "    return 0;",
            `    std::cout << ${lit(b)} << "\\n";`,
            `    std::cout << ${lit(c)} << "\\n";`,
            "}",
          ];
          return {
            kind: "output",
            title: "return'den sonra",
            prompt: "Program ekrana ne yazar?",
            code,
            expected: [a],
            traps: [
              {
                output: [a, b, c],
                message:
                  "return 0; main'i bitirir; sonraki deyimler hiç çalışmaz.",
              },
            ],
            hints: ["return deyimi fonksiyonu nerede bitirir?"],
            solution: [
              `Yalnız ${a} yazılır. 5. satırdaki return 0; main'i bitirir.`,
            ],
          };
        },
      },
      {
        name: "satır sonu yorumu",
        make: (r) => {
          const [a, b, c] = pickDistinct(r, NAMES, 3) as [
            string,
            string,
            string,
          ];
          return {
            kind: "output",
            title: "Satırın sonundaki yorum",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `std::cout << ${lit(a)}; // std::cout << ${lit(b)};`,
              `std::cout << ${lit(c)} << "\\n";`,
            ]),
            expected: [`${a}${c}`],
            traps: [
              {
                output: [`${a}${b}${c}`],
                message: "// işaretinden sonra satırın geri kalanı yorumdur.",
              },
              {
                output: [a, c],
                message:
                  "İlk deyimde yeni satır karakteri yok; ikinci ad aynı satıra devam eder.",
              },
            ],
            hints: [
              "// satırın ortasında da yorum başlatır. Hangi deyim \\n gönderiyor?",
            ],
            solution: [
              `İlk satırda yalnız ${lit(a)} yazdırılır; // sonrası yorumdur. Yeni satır olmadığı için ${c} hemen yanına yazılır: ${a}${c}`,
            ],
          };
        },
      },
      {
        name: "deyim sayısı",
        make: (r) => {
          const [a, b, c] = pickDistinct(r, NAMES, 3) as [
            string,
            string,
            string,
          ];
          return {
            kind: "output",
            title: "Birden çok satıra yayılan deyim",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `std::cout << ${lit(a)}`,
              `          << " ve "`,
              `          << ${lit(b)} << "\\n";`,
              `std::cout << ${lit(c)} << "\\n";`,
            ]),
            expected: [`${a} ve ${b}`, c],
            traps: [
              {
                output: [a, " ve ", b, c],
                message:
                  "İlk üç satır tek bir deyimdir; noktalı virgül ancak 6. satırın sonunda. Yeni satır yalnız \\n ile oluşur.",
              },
            ],
            hints: ["İlk noktalı virgül nerede?"],
            solution: [
              `4–6. satırlar tek deyimdir ve ${a} ve ${b} yazar. Sonra ${c} ikinci satıra yazılır.`,
            ],
          };
        },
      },
    ]),
    generator("zor-sira", 2, "Zor", [
      {
        name: "metin içinde //",
        make: (r, first) => {
          const site = first
            ? "ornek.com"
            : pick(r, ["ornek.com", "praxbyte.local", "okul.edu.tr"]);
          const n = first ? "Ada" : pick(r, NAMES);
          return {
            kind: "output",
            title: "Yorum mu, metin mi?",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `std::cout << "Adres: http://${site}" << "\\n"; // site`,
              `// std::cout << ${lit(n)} << "\\n";`,
              `std::cout << "/* ${n} */" << "\\n";`,
            ]),
            expected: [`Adres: http://${site}`, `/* ${n} */`],
            traps: [
              {
                output: ["Adres: http:"],
                message:
                  "Tırnak içindeki // yorum başlatmaz; metnin parçasıdır.",
              },
              {
                output: [`Adres: http://${site}`],
                message: "Tırnak içindeki /* */ da metindir ve ekrana yazılır.",
              },
            ],
            hints: [
              "Yorum işaretleri yalnız metnin (tırnakların) dışında geçerlidir.",
            ],
            solution: [
              "1. deyimde // tırnak içinde olduğu için adresin parçasıdır; satırın sonundaki // site ise gerçek yorumdur.",
              "2. gövde satırı tamamen yorumdur. 3. deyimdeki /* */ tırnak içinde olduğu için ekrana yazılır.",
            ],
          };
        },
      },
      {
        name: "yorum ve return",
        make: (r) => {
          const [a, b, c, d] = pickDistinct(r, NAMES, 4) as [
            string,
            string,
            string,
            string,
          ];
          return {
            kind: "output",
            title: "Sıra, yorum ve return",
            prompt: "Program ekrana ne yazar?",
            code: [
              "#include <iostream>",
              "",
              "int main() {",
              `    std::cout << ${lit(a)}; /* return 0; */`,
              `    std::cout << ${lit(b)} << "\\n";`,
              `    // return 0;`,
              `    std::cout << ${lit(c)} << "\\n"; return 0;`,
              `    std::cout << ${lit(d)} << "\\n";`,
              "}",
            ],
            expected: [`${a}${b}`, c],
            traps: [
              {
                output: [a],
                message: "/* return 0; */ bir yorumdur; çalışmaz.",
              },
              {
                output: [`${a}${b}`],
                message:
                  "// return 0; satırı yorum olduğu için program devam eder.",
              },
              {
                output: [`${a}${b}`, c, d],
                message:
                  "7. satırdaki return 0; main'i bitirir; sonraki satır çalışmaz.",
              },
            ],
            hints: ["Üç return yazımından hangisi gerçekten bir deyim?"],
            solution: [
              `4. satırda ${a} yazılır; /* return 0; */ yorumdur. 5. satırda ${b} aynı satıra eklenir ve satır biter.`,
              `6. satır yorumdur. 7. satırda ${c} yazılır, ardından gerçek return 0; main'i bitirir; ${d} yazılmaz.`,
            ],
          };
        },
      },
      {
        name: "istenen çıktıya göre satır çıkarma",
        make: (r) => {
          const [a, b, c, d] = pickDistinct(r, NAMES, 4) as [
            string,
            string,
            string,
            string,
          ];
          // Her satırın ekrana bastığı metin; satır sonu yalnız \n içeren satırlarda.
          const parca = pick(r, [
            [a, `${b}\n`, `${c}\n`, d],
            [`${a}\n`, b, c, `${d}\n`],
            [a, b, `${c}\n`, d],
          ]);
          const yaz = (atla: number) =>
            parca
              .filter((_, i) => i !== atla)
              .join("")
              .replace(/\n$/, "")
              .split("\n");
          const cikan = int(r, 0, 3);
          const hedef = yaz(cikan);
          const ad = (i: number) => `${i + 4}. satır`;
          return {
            kind: "choice",
            title: "Hangi satır yorum yapılmalı?",
            prompt: `Program şu çıktıyı versin istiyoruz: ${hedef
              .map((l, i) => `${i + 1}. satırda “${l}”`)
              .join(
                ", ",
              )}. Hangi satırın başına // koymak yeterlidir? (İlk satır 1. satırdır; boş satır da sayılır.)`,
            code: prog(
              parca.map((m) =>
                m.endsWith("\n")
                  ? `std::cout << ${lit(m.slice(0, -1))} << "\\n";`
                  : `std::cout << ${lit(m)};`,
              ),
            ),
            questions: [
              choice(
                r,
                "Yorum yapılacak satır",
                ad(cikan),
                Object.fromEntries(
                  [0, 1, 2, 3]
                    .filter((i) => i !== cikan)
                    .map((i) => [
                      ad(i),
                      `${ad(i)} çıkarılırsa çıktı ${yaz(i)
                        .map((l) => `“${l}”`)
                        .join(
                          " ve ",
                        )} olur. Satır sonunu hangi deyimin yazdığına da bak.`,
                    ]),
                ),
              ),
            ],
            hints: [
              "İstenen çıktıda hangi ad yok? O adla birlikte bir satır sonu da eksiliyor mu, kontrol et.",
            ],
            solution: [
              `${ad(cikan)} yorum olunca yazdığı “${parca[cikan]?.trim()}” ekrana gelmez${parca[cikan]?.endsWith("\n") ? " ve onun \\n karakteri de çalışmaz; sonraki metin aynı satırda sürer" : "; satır sonları değişmez"}.`,
              `Kalan deyimler yine yukarıdan aşağı çalışır: ${hedef.map((l) => `“${l}”`).join(", ")}.`,
            ],
          };
        },
      },
    ]),
  ],
  labLater: [
    "Bir programın satırlarını sırayla yorum içine alıp çıktının nasıl değiştiğini derleyerek gözlemle.",
  ],
  sources: [
    ref("language/statements", "Deyimler"),
    ref("comment", "Yorumlar"),
    iso("[intro.execution]", "Program yürütme"),
    core("NL.1", "Kodda açıkça söylenebileni yorumda söyleme"),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [ilkProgram.id]: ilkProgram,
  [coutCikti.id]: coutCikti,
  [calismaSirasi.id]: calismaSirasi,
};
