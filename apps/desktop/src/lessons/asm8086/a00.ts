/** A00 Başlangıç: program, yürütme, satır yapısı ve eğitim ortamı. Özgün Türkçe anlatım. */
import { generator, int, type LessonContent, pick, shuffle } from "../types.ts";
import { choose, ek, intel, mcq, nasm } from "./common.ts";

// ---------------------------------------------------------------------------
// A00.program-ve-islemci
// ---------------------------------------------------------------------------

const ROLES = [
  {
    job: "Assembly metnini işlemcinin anlayacağı makine koduna çevirir.",
    answer: "Assembler (çevirici)",
  },
  {
    job: "Makine kodundaki komutları sırayla okuyup yerine getirir.",
    answer: "İşlemci (CPU)",
  },
  {
    job: "Program komutlarını ve verileri numaralı hücrelerde saklar.",
    answer: "Bellek (RAM)",
  },
  {
    job: "İşlemcinin içinde, o an üzerinde çalışılan birkaç değeri çok hızlı tutar.",
    answer: "Yazmaç (register)",
  },
] as const;
const ROLE_WHY: Record<string, string> = {
  "Assembler (çevirici)":
    "Assembler yalnız çeviri yapar; komutları yürütmez ve veri saklamaz.",
  "İşlemci (CPU)":
    "İşlemci komutları yürütür; metni çevirmez ve programı uzun süre saklamaz.",
  "Bellek (RAM)":
    "Bellek saklar ama kendisi hiçbir komutu yürütmez; işlemciden ayrı bir parçadır.",
  "Yazmaç (register)":
    "Yazmaçlar işlemcinin içindeki birkaç küçük alandır; programın tamamını tutmaz.",
};

const LEVELS = [
  {
    text: "B8 0A 00",
    answer: "Makine kodu",
    note: "Sayılardan oluşur; işlemci doğrudan bunu okur.",
  },
  {
    text: "MOV AX, 10",
    answer: "Assembly",
    note: "Komut adı ve işlenenler yazıyla; her satır genellikle tek makine komutuna karşılık gelir.",
  },
  {
    text: "toplam = fiyat * adet",
    answer: "Yüksek seviyeli dil",
    note: "Tek satır birçok makine komutuna dönüşebilir; yazmaç adı geçmez.",
  },
] as const;
const LEVEL_WHY: Record<string, string> = {
  "Makine kodu":
    "Makine kodu yalnız sayılardan (baytlardan) oluşur; okunur komut adları içermez.",
  Assembly:
    "Assembly'de komut adları (MOV, ADD gibi) ve yazmaç adları görünür; değişken adlı formül görünmez.",
  "Yüksek seviyeli dil":
    "Yüksek seviyeli dilde yazmaç ve makine komutu adı görünmez; işlemi bir formül gibi yazarsın.",
};

const USES = [
  {
    s: "Çamaşır makinesinin küçük denetleyicisinde çok az bellek var ve kodun her baytı önemli.",
    a: "Gömülü sistem: bellek ve hız sınırlı donanım",
  },
  {
    s: "Bilgisayar açılırken işletim sisteminden önce çalışan ilk küçük program yazılıyor.",
    a: "Önyükleme: henüz işletim sistemi yok",
  },
  {
    s: "Bir güvenlik uzmanı, kaynak kodu olmayan bir programın ne yaptığını anlamaya çalışıyor.",
    a: "Tersine mühendislik: yalnız makine kodu elde",
  },
  {
    s: "Bir yazıcı sürücüsü, donanımın belirli bir yazmacına doğrudan değer yazmak zorunda.",
    a: "Sürücü: donanıma doğrudan erişim",
  },
] as const;

const P_EASY = generator("kolay-gorevler", 1, "Kolay", [
  {
    name: "parça-görev eşleme",
    make(r, first) {
      const it = choose(r, first, ROLES);
      return {
        kind: "choice",
        title: "Bu işi kim yapar?",
        prompt: "Aşağıdaki işi hangi parça ya da program yapar?",
        code: [],
        questions: [
          mcq(
            r,
            "rol",
            it.job,
            it.answer,
            ROLES.filter((x) => x.answer !== it.answer).map((x) => ({
              text: x.answer,
              why: ROLE_WHY[x.answer] ?? "",
            })),
          ),
        ],
        hints: [
          "Önce işin türüne bak: çeviri mi, yürütme mi, saklama mı?",
          "Program yazıldıktan sonra çalışana kadar üç adım vardır: çevrilir, belleğe konur, işlemci yürütür.",
        ],
        solution: [
          `${it.answer}: ${it.job}`,
          "Assembler çevirir, bellek saklar, işlemci yürütür; yazmaçlar işlemcinin içindeki küçük çalışma alanlarıdır.",
        ],
      };
    },
  },
  {
    name: "kod düzeyi tanıma",
    make(r, first) {
      const it = choose(r, first, LEVELS);
      return {
        kind: "choice",
        title: "Bu satır hangi düzeyde?",
        badCode: true,
        prompt: `"${it.text}" hangi düzeyde yazılmış?`,
        code: [it.text],
        questions: [
          mcq(
            r,
            "duzey",
            "Düzey",
            it.answer,
            LEVELS.filter((x) => x.answer !== it.answer).map((x) => ({
              text: x.answer,
              why: LEVEL_WHY[x.answer] ?? "",
            })),
          ),
        ],
        hints: [
          "Satırda okunur bir komut adı var mı, yoksa yalnız sayılar mı?",
          "Yazmaç adı (AX gibi) görünüyorsa işlemciye yakın bir düzeydesin.",
        ],
        solution: [`${it.answer}. ${it.note}`],
      };
    },
  },
  {
    name: "kullanım alanı",
    make(r, first) {
      const it = choose(r, first, USES);
      return {
        kind: "choice",
        title: "Neden assembly?",
        prompt: it.s,
        code: [],
        questions: [
          mcq(
            r,
            "alan",
            "Bu durumda assembly neden seçilebilir?",
            it.a,
            USES.filter((x) => x.a !== it.a).map((x) => ({
              text: x.a,
              why: "Bu gerekçe başka bir durumu anlatıyor; sorudaki durumun asıl kısıtını bul.",
            })),
          ),
        ],
        hints: [
          "Durumdaki kısıt ne: bellek mi, donanıma erişim mi, işletim sisteminin yokluğu mu, kaynak kodun yokluğu mu?",
        ],
        solution: [it.a],
      };
    },
  },
]);

const P_MEDIUM = generator("orta-zincir", 1, "Orta", [
  {
    name: "yolculuk sırası",
    make(r, first) {
      const right =
        "Metin dosyası → assembler → makine kodu belleğe yüklenir → işlemci yürütür";
      const wrong = [
        {
          text: "Metin dosyası → işlemci yürütür → assembler → makine kodu",
          why: "İşlemci metni okuyamaz; önce çeviri gerekir.",
        },
        {
          text: "Metin dosyası belleğe yüklenir → işlemci satırları harf harf okur",
          why: "İşlemci yazıyla yazılmış komutu değil, makine kodunu yürütür.",
        },
        {
          text: "Makine kodu → assembler → metin dosyası → işlemci",
          why: "Assembler makine kodundan metin üretmez; metinden makine kodu üretir.",
        },
      ];
      return {
        kind: "choice",
        title: "Programın yolculuğu",
        prompt: first
          ? "Assembly ile yazdığın bir programın çalışana kadar izlediği doğru sıra hangisi?"
          : pick(r, [
              "Yazdığın assembly satırları işlemciye hangi sırayla ulaşır?",
              "Bir arkadaşın program dosyasını işlemcinin doğrudan okuduğunu söylüyor. Doğru sıra hangisi?",
            ]),
        code: [],
        questions: [mcq(r, "sira", "Sıra", right, wrong)],
        hints: ["İşlemci yalnız sayılardan oluşan makine kodunu yürütür."],
        solution: [right],
      };
    },
  },
  {
    name: "bir satır kaç komut",
    make(r, first) {
      const n = first ? 4 : int(r, 3, 7);
      return {
        kind: "choice",
        title: "Satır sayısı ve komut sayısı",
        prompt: `Yüksek seviyeli bir dilde "sonuc = (a + b) * c" tek satırdır. Bunu yapan assembly kodu ${n} satır tuttu. Bu durum ne anlatır?`,
        code: [],
        questions: [
          mcq(
            r,
            "anlam",
            "Doğru yorum",
            "Assembly her küçük adımı ayrı komutla yazar",
            [
              {
                text: "Assembly kodu yanlış yazılmış",
                why: "Satır sayısının fazla olması hata değildir; assembly'de her adım ayrı komuttur.",
              },
              {
                text: "İşlemci yüksek seviyeli satırı doğrudan yürütür",
                why: "İşlemci yalnız makine kodunu yürütür; yüksek seviyeli satır önce makine komutlarına çevrilir.",
              },
              {
                text: "Yüksek seviyeli dil daha az işlem yapar",
                why: "İşlem aynıdır; yalnız yazım daha kısadır. Çeviri sonunda yine birçok makine komutu oluşur.",
              },
            ],
          ),
        ],
        hints: [
          "Değerleri almak, toplamak, çarpmak ve sonucu yazmak ayrı adımlardır.",
        ],
        solution: [
          "Assembly'de her küçük adım (değeri al, topla, çarp, sonucu yaz) ayrı bir komuttur. Yüksek seviyeli dil bu adımları tek satırda gizler; çevirici program onları yine ayrı makine komutlarına dönüştürür.",
        ],
      };
    },
  },
  {
    name: "8086 ve bugün",
    make(r, first) {
      const items = [
        {
          q: "Bir örnekte EAX yazmacı görüyorsun. Bu kod 8086'da çalışır mı?",
          a: "Hayır; EAX sonraki işlemcilerde eklendi",
          w: [
            {
              text: "Evet; EAX, AX'in başka adıdır",
              why: "EAX 32 bitliktir ve 8086'dan sonra gelen işlemcilerde eklenmiştir.",
            },
            {
              text: "Evet; işlemci bilmediği yazmacı atlar",
              why: "İşlemci bilmediği yazmacı atlamaz; bu satır 8086 için çevrilemez.",
            },
          ],
        },
        {
          q: "8086'nın genel amaçlı yazmaçları kaç bitliktir?",
          a: "16 bit",
          w: [
            {
              text: "32 bit",
              why: "32 bitlik yazmaçlar sonraki x86 işlemcilerinde geldi.",
            },
            {
              text: "8 bit",
              why: "8 bitlik olanlar yazmaçların yarılarıdır (AH, AL gibi); yazmacın tamamı 16 bittir.",
            },
          ],
        },
      ];
      const it = choose(r, first, items);
      return {
        kind: "choice",
        title: "8086 ve sonraki işlemciler",
        prompt: it.q,
        code: [],
        questions: [mcq(r, "s", "Yanıt", it.a, it.w)],
        hints: ["8086 16 bitlik bir işlemcidir."],
        solution: [it.a],
      };
    },
  },
]);

const P_HARD = generator("zor-akil-yurut", 1, "Zor", [
  {
    name: "makine kodu okuma",
    make(r, first) {
      const n = int(r, 1, 255);
      // 184 = B8h: veri baytı işlem koduyla aynı görünür ve soru belirsizleşir.
      const v = first ? 10 : n === 0xb8 ? 0xb7 : n;
      const hx = v.toString(16).toUpperCase().padStart(2, "0");
      return {
        kind: "choice",
        title: "Baytlar neyi gösteriyor?",
        prompt: `"MOV AX, ${v}" satırı makine koduna çevrilince B8 ${hx} 00 baytları oluşur. B8 baytı "AX yazmacına sabit bir 16 bitlik sayı yükle" anlamına gelir. ${hx} ve 00 baytları neyi gösterir?`,
        code: [`MOV AX, ${v}   ; makine kodu: B8 ${hx} 00`],
        questions: [
          mcq(
            r,
            "bayt",
            "Yanıt",
            `Yüklenecek ${v} sayısını (önce düşük bayt)`,
            [
              {
                text: "Komutun bellekteki adresini",
                why: "Adres bu komutun içinde yer almaz; komut yalnız ne yapılacağını ve sayıyı taşır.",
              },
              {
                text: "AX yazmacının adını",
                why: "Yazmaç seçimi zaten B8 baytının içindedir.",
              },
              {
                text: "Sonraki komutun ne olduğunu",
                why: "Her komut kendi baytlarını taşır; sonraki komut ayrı baytlarla gelir.",
              },
            ],
          ),
        ],
        hints: [
          "Komutta bir sayı var; o sayı da bir yerde saklanmalı.",
          "16 bitlik bir sayı iki bayttır.",
        ],
        solution: [
          `B8 "AX'e 16 bitlik sabit yükle" demektir. Ardından gelen ${hx} 00, ${v} sayısıdır: 8086 çok baytlı sayıyı önce düşük bayt gelecek biçimde saklar. Bunu A01 ve A10'da ayrıntılı göreceğiz.`,
        ],
      };
    },
  },
  {
    name: "neden çevirici gerekir",
    make(r) {
      return {
        kind: "choice",
        title: "Çevirici olmadan",
        prompt: pick(r, [
          "Bir öğrenci assembly dosyasını hiç çevirmeden doğrudan işlemciye vermek istiyor. Ne olur?",
          "Assembly metnini bir metin düzenleyicide yazdın ve kaydettin. İşlemci bu dosyayı olduğu gibi yürütebilir mi?",
        ]),
        code: [],
        questions: [
          mcq(
            r,
            "s",
            "Yanıt",
            "Yürütemez; önce assembler makine koduna çevirmeli",
            [
              {
                text: "Yürütür; assembly işlemcinin dilidir",
                why: "Assembly insanlar için okunur yazımdır; işlemcinin dili sayılardan oluşan makine kodudur.",
              },
              {
                text: "Yürütür ama yavaş çalışır",
                why: "Yavaşlık değil, imkânsızlık söz konusu: işlemci harfleri komut olarak tanımaz.",
              },
            ],
          ),
        ],
        hints: ["İşlemci yazı değil sayı okur."],
        solution: [
          "İşlemci yalnız makine kodunu yürütür. Assembler, assembly metnini makine koduna çevirir.",
        ],
      };
    },
  },
  {
    name: "yazmaç mı bellek mi",
    make(r, first) {
      const items = [
        {
          s: "Bir döngüde aynı sayı binlerce kez artırılıyor ve hız önemli.",
          a: "Yazmaçta",
          why: "Yazmaç işlemcinin içindedir; bellekten okuyup yazmak daha uzun sürer.",
        },
        {
          s: "10.000 öğrencinin not listesi saklanacak.",
          a: "Bellekte",
          why: "8086'da yalnız birkaç yazmaç vardır; büyük veri bellekte durur.",
        },
      ];
      const it = choose(r, first, items);
      return {
        kind: "choice",
        title: "Değer nerede tutulmalı?",
        prompt: it.s,
        code: [],
        questions: [
          mcq(r, "s", "Nerede tutmak uygundur?", it.a, [
            {
              text: it.a === "Yazmaçta" ? "Bellekte" : "Yazmaçta",
              why:
                it.a === "Yazmaçta"
                  ? "Bellek de olur ama her erişim işlemcinin dışına çıkmak demektir; sık kullanılan değer için yazmaç daha uygundur."
                  : "Yazmaç sayısı çok azdır; binlerce değer yazmaçlara sığmaz.",
            },
          ]),
        ],
        hints: ["Yazmaç az ve hızlı, bellek çok ve daha yavaştır."],
        solution: [`${it.a}. ${it.why}`],
      };
    },
  },
]);

const L_PROGRAM: LessonContent = {
  id: "asm8086.a00-program-ve-islemci",
  topic: "asm8086.A00.program-ve-islemci",
  why: "Assembly, işlemcinin gerçekte ne yaptığını görmenin en doğrudan yoludur. Sonraki her derste bu temel üzerine kuracağız.",
  use: "Gömülü cihazlarda, sürücülerde, bilgisayarın açılışında çalışan ilk programlarda ve kaynak kodu olmayan programları inceleyen güvenlik çalışmalarında.",
  intro: [
    {
      heading: "Program ve komut",
      paragraphs: [
        "Program, bilgisayara ne yapacağını adım adım söyleyen komutlar dizisidir. Komut (instruction) tek bir küçük iştir: bir sayıyı bir yere koymak, iki sayıyı toplamak gibi.",
      ],
    },
    {
      heading: "İşlemci, bellek ve yazmaç",
      paragraphs: [
        "İşlemci (processor, CPU) komutları sırayla okuyup yerine getiren parçadır. Bellek (memory, RAM) programı ve verileri numaralı hücrelerde saklar. Yazmaç (register) ise işlemcinin içinde, o an üzerinde çalışılan birkaç değeri çok hızlı tutan küçük alandır.",
        "Kısaca: bellek çok şey saklar ama işlemciden ayrıdır; yazmaç az şey tutar ama işlemcinin içindedir.",
      ],
    },
    {
      heading: "Makine kodu ve assembly",
      paragraphs: [
        "İşlemci yalnız sayılardan oluşan makine kodunu (machine code) yürütür. Assembly, bu komutların insanlar için okunur yazımıdır: her satır genellikle tek bir makine komutuna karşılık gelir.",
        "Assembly metnini makine koduna çeviren programa assembler (çevirici) denir. Bu eğitimde NASM adlı çeviriciyi kullanıyoruz.",
      ],
      table: {
        head: ["Düzey", "Örnek", "Kim okur?"],
        rows: [
          ["Makine kodu", "B8 0A 00", "İşlemci"],
          ["Assembly", "MOV AX, 10", "İnsan; assembler çevirir"],
          [
            "Yüksek seviyeli dil",
            "toplam = fiyat * adet",
            "İnsan; derleyici çevirir",
          ],
        ],
      },
    },
    {
      heading: "Mikroişlemci ile mikrobilgisayar arasındaki fark",
      paragraphs: [
        "Mikroişlemci (microprocessor) komutları işler. Bir mikrobilgisayarda (microcomputer) işlemciye bellek ve giriş/çıkış birimleri eşlik eder. Örneğin bir sıcaklık ölçerde giriş birimi sensör değerini iletir, işlemci sınırı kontrol eder ve çıkış birimi uyarı ışığını yakar.",
        "Bir bellek okumasını izle. İşlemci adres yolunda (address bus) hücreyi seçer. Kontrol hatlarında (control bus) okuma isteğini bildirir. Bellek, veri yolunda (data bus) o hücrenin içeriğini gönderir. Adres ‘nerede’, kontrol ‘hangi işlem’, veri ‘ne taşınıyor’ sorusunu yanıtlar.",
      ],
      table: {
        head: ["Örnek adım", "Ne görürsün?"],
        rows: [
          ["Adres", "100 numaralı hücre seçilir."],
          ["Kontrol", "Okuma istenir, hücreye yazılmaz."],
          ["Veri", "Hücrede 7 varsa işlemciye 7 gelir. 100 yalnızca adrestir."],
        ],
      },
    },
    {
      heading: "Neden 8086?",
      paragraphs: [
        "Intel 8086, 1970'lerin sonunda çıkan 16 bitlik bir işlemcidir. Bugünkü kişisel bilgisayarlarda kullanılan x86 işlemci ailesi onun devamıdır. Az sayıda yazmacı ve sade komut kümesi, işlemcinin temel çalışma biçimini öğrenmek için uygundur.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "İşlemci bellekten 42 numaralı hücreyi okuyor ve 9 geliyor. Hangi bilgi hangi yoldan geçer? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Önce 42 adres yoluyla hücreyi seçer. Okuma isteği kontrol hatlarına gider. Bellekten gelen 9 veri yolundadır. Yazmada verinin yönü tersine döner.",
      ],
    },
    {
      heading: "Adres sayısı ile aktarım genişliği",
      paragraphs: [
        "A01’de bit kavramını gördükten sonra buraya dön. 8086’nın 20 adres biti 2²⁰ = 1.048.576 ayrı bayt seçer. Veri yolu 16 bittir. Çift adresten başlayan iki baytlık sözcük bir veri aktarımında, tek adresten başlayan sözcük iki aktarımda okunur. 8088’in dış veri yolu 8 bittir.",
        "Adres ve veri bazı fiziksel uçları farklı zamanlarda paylaşır. Bu yüzden 20 ile 16’yı toplayarak ayrı uç sayısını bulamazsın.",
      ],
    },
    {
      heading: "Makine kodu örneğinin açıklaması",
      paragraphs: [
        "MOV AX, 10 satırı 3 bayta çevrilir: B8 0A 00. İlk bayt komutun türünü ve hedef yazmacı söyler. Sonraki iki bayt 10 sayısının 16 bitlik hâlidir; düşük bayt (0A) önce gelir. Onaltılık sayıları A01'de öğreneceğiz.",
      ],
    },
    {
      heading: "Yüksek seviyeli diller ile ilişki (isteğe bağlı)",
      paragraphs: [
        "C, C++ veya Python gibi dillerde yazılan bir satır, derleyici (compiler) ya da yorumlayıcı aracılığıyla sonunda birçok makine komutuna dönüşür. Örneğin C dilinde toplam = a + b gibi bir satır; a'yı almak, b'yi eklemek ve sonucu yazmak için ayrı komutlar gerektirir. Bu eğitim herhangi bir dili bildiğini varsaymaz; bu karşılaştırma yalnız merak edenler içindir.",
      ],
    },
    {
      heading: "8086 ve bugünkü işlemciler",
      paragraphs: [
        "Sonraki x86 işlemcileri 32 bitlik (EAX gibi) ve 64 bitlik (RAX gibi) yazmaçlar ve yeni komutlar ekledi. Bunlar 8086'da yoktur. Bu eğitimde yalnız 8086'nın gerçek komutlarını kullanırız; ayrıntılı karşılaştırma ileri seviyededir (A17).",
      ],
    },
  ],
  terms: [
    {
      tr: "Komut",
      en: "instruction",
      meaning: "İşlemciye yaptırılan tek bir iş.",
    },
    {
      tr: "İşlemci",
      en: "processor, CPU",
      meaning: "Komutları okuyup yerine getiren parça.",
    },
    {
      tr: "Bellek",
      en: "memory, RAM",
      meaning: "Program ve verilerin numaralı hücrelerde saklandığı yer.",
    },
    {
      tr: "Yazmaç",
      en: "register",
      meaning: "İşlemcinin içindeki küçük ve çok hızlı saklama alanı.",
    },
    {
      tr: "Makine kodu",
      en: "machine code",
      meaning: "İşlemcinin doğrudan yürüttüğü, sayılardan oluşan komutlar.",
    },
    {
      tr: "Çevirici",
      en: "assembler",
      meaning: "Assembly metnini makine koduna çeviren program.",
    },
    {
      tr: "Gömülü sistem",
      en: "embedded system",
      meaning:
        "Bir cihazın içine yerleştirilmiş, tek bir işe adanmış küçük bilgisayar.",
    },
  ],
  mistakes: [
    {
      mistake: "İşlemcinin assembly metnini doğrudan okuduğunu sanmak",
      why: "Assembly komut adları işlemcinin diline çok yakın olduğu için öyle görünür.",
      fix: "Araya her zaman bir çevirici girer: metin → makine kodu → işlemci.",
    },
    {
      mistake: "Yazmacı bellekteki bir hücre sanmak",
      why: "İkisi de değer saklar.",
      fix: "Yazmaç işlemcinin içindedir ve sayısı azdır; bellek işlemcinin dışındadır ve çok büyüktür.",
    },
  ],
  realWorld: [
    "Bir mikrodalga fırının tuş takımını okuyan küçük denetleyici, sınırlı bellekte çalıştığı için kodun boyutuna dikkat eder. Böyle yerlerde assembly ya da assembly'yi iyi bilen birinin yazdığı kod tercih edilebilir.",
    "Kötü amaçlı yazılım inceleyen güvenlik uzmanları çoğu zaman kaynak koda sahip değildir; programın makine kodunu assembly olarak okuyarak ne yaptığını anlarlar.",
  ],
  exercises: [P_EASY, P_MEDIUM, P_HARD],
  sources: [
    intel(
      'Bölüm 4, 8086/8088 veri ve adres yolları, ayrıca Bölüm 2.1 "Processor Overview", s. 2-1 (PDF s. 24): 8086 ve 8088 merkezi işlem birimlerinin genel tanıtımı.',
    ),
    intel(
      'Bölüm 2.2 "Processor Architecture", s. 2-3 (PDF s. 26): yürütme birimi ve veri yolu arabirim birimi.',
    ),
    intel(
      'Tablo 4-12 "8086 Instruction Encoding", s. 4-22 (PDF s. 261): yazmaca anlık değer yükleyen MOV biçimi 1011 w reg, ardından veri baytları.',
    ),
    nasm(
      'Bölüm 2.2 "Quick Start for MASM Users" ve Bölüm 3.1 "Layout of a NASM Source Line".',
    ),
  ],
};

// ---------------------------------------------------------------------------
// A00.yurutme-sirasi
// ---------------------------------------------------------------------------

const PHASES = ["Getir", "Çöz", "Yürüt"] as const;

const Y_EASY = generator("kolay-dongu", 1, "Kolay", [
  {
    name: "aşama sırası",
    make(r) {
      return {
        kind: "choice",
        title: "Komut döngüsü",
        prompt: "İşlemci her komut için hangi üç adımı bu sırayla yapar?",
        code: [],
        questions: [
          mcq(r, "s", "Sıra", "Getir → Çöz → Yürüt", [
            {
              text: "Çöz → Getir → Yürüt",
              why: "Bir komutu çözmek için önce onu bellekten getirmek gerekir.",
            },
            {
              text: "Yürüt → Getir → Çöz",
              why: "Ne yapacağını bilmeden (çözmeden) yürütemez.",
            },
            {
              text: "Getir → Yürüt → Çöz",
              why: "Komutun anlamı yürütmeden önce anlaşılmalıdır.",
            },
          ]),
        ],
        hints: ["Elinde olmayan bir komutu anlayamazsın."],
        solution: [
          "Getir (fetch): komut baytları bellekten alınır. Çöz (decode): komutun ne istediği anlaşılır. Yürüt (execute): iş yapılır.",
        ],
      };
    },
  },
  {
    name: "aşamayı tanı",
    make(r, first) {
      const items = [
        {
          s: "İşlemci, IP'nin gösterdiği adresteki baytları bellekten alıyor.",
          a: "Getir",
        },
        {
          s: 'İşlemci, aldığı B8 baytının "AX\'e sabit yükle" anlamına geldiğini anlıyor.',
          a: "Çöz",
        },
        { s: "İşlemci, sayıyı AX yazmacına yazıyor.", a: "Yürüt" },
      ];
      const it = choose(r, first, items);
      return {
        kind: "choice",
        title: "Bu hangi adım?",
        prompt: it.s,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Adım",
            it.a,
            PHASES.filter((p) => p !== it.a).map((p) => ({
              text: p,
              why:
                p === "Getir"
                  ? "Getirme yalnız baytları bellekten almaktır."
                  : p === "Çöz"
                    ? "Çözme, alınan baytların ne anlama geldiğini anlamaktır."
                    : "Yürütme, işin gerçekten yapılmasıdır (yazmaca yazmak gibi).",
            })),
          ),
        ],
        hints: ["Baytları almak mı, anlamak mı, işi yapmak mı?"],
        solution: [it.a],
      };
    },
  },
  {
    name: "IP ne gösterir",
    make(r) {
      return {
        kind: "choice",
        title: "Komut göstergesi",
        prompt: "IP (instruction pointer, komut göstergesi) yazmacı ne tutar?",
        code: [],
        questions: [
          mcq(r, "s", "Yanıt", "Getirilecek sonraki komutun adresini", [
            {
              text: "Son hesaplanan sonucu",
              why: "Sonuçlar genel yazmaçlarda ya da bellekte durur; IP yalnız konum tutar.",
            },
            {
              text: "Programdaki komut sayısını",
              why: "IP sayaç değil, konumdur: sıradaki komutun bellekteki yeridir.",
            },
            {
              text: "Şu an yürütülen komutun adını",
              why: "IP bir ad değil, bir adres (sayı) tutar.",
            },
          ]),
        ],
        hints: ["İşlemci sıradaki komutu bulmak için neye bakar?"],
        solution: [
          "IP, getirilecek sonraki komutun adresini tutar. Komut getirildikçe IP ilerler.",
        ],
      };
    },
  },
]);

const Y_MEDIUM = generator("orta-ip", 1, "Orta", [
  {
    name: "IP ilerlemesi",
    make(r, first) {
      const start = first ? 100 : 10 * int(r, 5, 40);
      const sizes = first
        ? [3, 2, 1]
        : [int(r, 1, 4), int(r, 1, 4), int(r, 1, 4)];
      const n = first ? 2 : int(r, 1, 3);
      const end = start + sizes.slice(0, n).reduce((a, b) => a + b, 0);
      return {
        kind: "predict",
        title: "IP nereye gelir?",
        prompt: `Program ${start} numaralı bayttan başlıyor. Komutların boyları sırayla ${sizes.join(", ")} bayt. İlk ${n} komut getirildikten sonra IP hangi adresi gösterir? (Bu soruda adresler onluk sayıdır.)`,
        code: sizes.map((s, i) => `; ${i + 1}. komut: ${s} bayt`),
        fields: [{ key: "IP", label: "IP", answer: end }],
        traps: [
          {
            values: { IP: start + n },
            message:
              "IP her komutta 1 değil, komutun bayt sayısı kadar ilerler.",
          },
          {
            values: {
              IP: start + sizes.slice(0, n + 1).reduce((a, b) => a + b, 0),
            },
            message:
              "Bir komut fazla saydın: yalnız getirilen komutlar sayılır.",
          },
        ],
        hints: [
          "IP, getirilen her komutun boyu kadar ilerler.",
          "Başlangıç adresine ilk komutların bayt sayılarını ekle.",
        ],
        solution: [
          `${start} + ${sizes.slice(0, n).join(" + ")} = ${end}. IP artık ${n + 1}. komutu gösterir.`,
        ],
      };
    },
  },
  {
    name: "kaçıncı komut",
    make(r) {
      const sizes = [int(r, 1, 4), int(r, 1, 4), int(r, 1, 4), int(r, 1, 4)];
      const start = 10 * int(r, 2, 20);
      const k = int(r, 1, 3);
      const ip = start + sizes.slice(0, k).reduce((a, b) => a + b, 0);
      return {
        kind: "choice",
        title: "IP hangi komutu gösteriyor?",
        prompt: `Program ${start} adresinden başlıyor; komut boyları ${sizes.join(", ")} bayt. IP = ${ip}. Sıradaki getirilecek komut kaçıncıdır?`,
        code: [],
        questions: [
          mcq(
            r,
            "k",
            "Komut",
            `${k + 1}. komut`,
            [1, 2, 3, 4]
              .filter((x) => x !== k + 1)
              .map((x) => ({
                text: `${x}. komut`,
                why:
                  x === k
                    ? "IP sıradaki komutu gösterir; az önce getirilmiş olanı değil."
                    : "Başlangıçtan itibaren komut boylarını tek tek toplayarak ilerle.",
              })),
          ),
        ],
        hints: [
          "Başlangıçtan IP'ye kadar hangi komutların boyları toplanıyor?",
        ],
        solution: [
          `${start} + ${sizes.slice(0, k).join(" + ")} = ${ip}: ilk ${k} komut geride kaldı, sıradaki ${k + 1}. komut.`,
        ],
      };
    },
  },
  {
    name: "atlamasız sıra",
    make(r) {
      const order = shuffle(r, ["A", "B", "C"]);
      return {
        kind: "choice",
        title: "Hangi sırayla yürütülür?",
        prompt: `Bellekte üç komut ${order.join(", ")} sırasıyla arka arkaya duruyor. Programda atlama yok. İşlemci bunları hangi sırayla yürütür?`,
        code: order.map((x) => `; komut ${x}`),
        questions: [
          mcq(r, "s", "Sıra", order.join(" → "), [
            {
              text: [...order].reverse().join(" → "),
              why: "İşlemci geriye doğru değil, IP'nin ilerlediği yönde, bellekteki sırayla yürütür.",
            },
            {
              text: [
                `${order[1]} → ${order[0]} → ${order[2]}`,
                `${order[0]} → ${order[2]} → ${order[1]}`,
              ][
                [...order].sort().join("") === order.join("") ? 0 : 1
              ] as string,
              why: "Komutların adı ya da harf sırası önemli değil; bellekteki konumları önemli.",
            },
          ]),
        ],
        hints: ["Atlama yoksa IP hep bir sonraki komuta ilerler."],
        solution: [
          `${order.join(" → ")}. Atlama komutlarını A08'de göreceğiz; onlar IP'yi başka bir yere taşır.`,
        ],
      };
    },
  },
]);

const Y_HARD = generator("zor-birimler", 1, "Zor", [
  {
    name: "BIU ve EU",
    make(r, first) {
      const items = [
        {
          s: "Yürütme birimi bir toplama yaparken başka bir birim sonraki komut baytlarını bellekten getiriyor. Bu birim hangisi?",
          a: "Veri yolu arabirim birimi (BIU)",
          w: "Yürütme birimi (EU)",
          why: "EU komutları yürütür; bellekle bağlantıyı BIU kurar.",
        },
        {
          s: "Toplama işlemini yapan aritmetik birim (ALU) hangi birimin içindedir?",
          a: "Yürütme birimi (EU)",
          w: "Veri yolu arabirim birimi (BIU)",
          why: "BIU bellek ve giriş/çıkış iletişimini yürütür; hesaplama EU'dadır.",
        },
      ];
      const it = choose(r, first, items);
      return {
        kind: "choice",
        title: "8086'nın iki birimi",
        prompt: it.s,
        code: [],
        questions: [mcq(r, "s", "Birim", it.a, [{ text: it.w, why: it.why }])],
        hints: ["Bir birim bellekle konuşur, diğeri hesap yapar."],
        solution: [
          `${it.a}. 8086'da BIU komutları önceden getirip bir kuyrukta (queue) tutar; EU kuyruktaki komutları yürütür. Böylece getirme ve yürütme üst üste binebilir.`,
        ],
      };
    },
  },
  {
    name: "kuyruk boyu",
    make(r) {
      return {
        kind: "choice",
        title: "Komut kuyruğu",
        prompt: pick(r, [
          "8086'nın komut kuyruğu en çok kaç bayt tutabilir?",
          "BIU'nun önceden getirdiği komut baytlarını tuttuğu kuyruk 8086'da kaç bayttır?",
        ]),
        code: [],
        questions: [
          mcq(r, "s", "Yanıt", "6 bayt", [
            {
              text: "4 bayt",
              why: "4 baytlık kuyruk 8088'e aittir; 8086'nın kuyruğu daha uzundur.",
            },
            {
              text: "1 komut",
              why: "Kuyruk komut sayısıyla değil bayt sayısıyla ölçülür; birden çok küçük komut sığabilir.",
            },
          ]),
        ],
        hints: ["8086 ile 8088'in kuyrukları farklı uzunluktadır."],
        solution: [
          "8086'nın kuyruğu en çok 6 bayt, 8088'inki 4 bayt tutar (Intel 9800722-03, Bölüm 2.2).",
        ],
      };
    },
  },
  {
    name: "üst üste binme",
    make(r) {
      return {
        kind: "choice",
        title: "Neden kuyruk?",
        prompt: "BIU'nun komutları önceden getirmesinin yararı nedir?",
        code: [],
        questions: [
          mcq(
            r,
            "s",
            "Yanıt",
            "EU bir komutu yürütürken sonraki komutlar hazır bekler",
            [
              {
                text: "Komutlar birden fazla kez yürütülür",
                why: "Önceden getirmek komutu tekrarlamaz; yalnız beklemeyi azaltır.",
              },
              {
                text: "Program daha az bellek kullanır",
                why: "Bellek kullanımı değişmez; değişen, komutun ne zaman getirildiğidir.",
              },
            ],
          ),
        ],
        hints: ["Getirme ve yürütme aynı anda yapılabilirse ne kazanılır?"],
        solution: [
          "Getirme ve yürütme üst üste biner; EU sıradaki komutu beklemeden kuyruktan alır.",
        ],
      };
    },
  },
]);

const L_YURUTME: LessonContent = {
  id: "asm8086.a00-yurutme-sirasi",
  topic: "asm8086.A00.yurutme-sirasi",
  why: "Bir programın neden yazıldığı sırayla çalıştığını ve atlamaların neyi değiştirdiğini anlamak için işlemcinin komutları nasıl aldığını bilmek gerekir.",
  use: 'Hata ayıklarken "şu an hangi satırdayım" sorusunun yanıtı IP\'dir. Atlama ve döngü konuları bu temele dayanır.',
  intro: [
    {
      heading: "Getir, çöz, yürüt",
      paragraphs: [
        "İşlemci her komut için üç adımı tekrarlar: getir (fetch) – komut baytlarını bellekten al; çöz (decode) – bu baytların hangi komut olduğunu anla; yürüt (execute) – işi yap.",
      ],
      table: {
        head: ["Adım", "Ne olur?"],
        rows: [
          ["Getir", "IP'nin gösterdiği adresteki baytlar alınır"],
          ["Çöz", "Baytların hangi komut olduğu anlaşılır"],
          ["Yürüt", "İş yapılır; sonuç yazmaca ya da belleğe yazılır"],
        ],
      },
    },
    {
      heading: "IP: komut göstergesi",
      paragraphs: [
        "IP (instruction pointer) kod segmenti içindeki ofseti tutar. Bellekteki konum için CS ile birlikte kullanılır. Bir komut getirildikçe IP o komutun bayt sayısı kadar ilerler. Atlama olmadığı sürece komutlar bellekteki sırayla, yani yazıldıkları sırayla yürütülür.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Bir komut 100 numaralı baytta başlıyor ve üç bayt kaplıyor. Atlama yoksa sonraki komut nerede başlar? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "100, 101 ve 102 doludur. Sıradaki başlangıç 103 olur. Komutları saymak yetmez, uzunluklarını bayt olarak toplarsın. BIU önceden getirebildiği için veri yolunda o anda görünen adres farklı olabilir.",
      ],
    },
    {
      heading: "8086'nın iki birimi",
      paragraphs: [
        "8086 iki birimden oluşur. Veri yolu arabirim birimi (bus interface unit, BIU) bellekle iletişimi yürütür ve komutları önceden getirip bir kuyrukta (instruction queue) tutar. 8086'da bu kuyruk en çok 6 bayt, 8088'de 4 bayttır. Yürütme birimi (execution unit, EU) kuyruktaki komutları çözer ve yürütür.",
        "Bu sayede getirme ile yürütme üst üste binebilir: EU bir komutla uğraşırken BIU sonraki baytları getirir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Getirme",
      en: "fetch",
      meaning: "Komut baytlarını bellekten almak.",
    },
    {
      tr: "Çözme",
      en: "decode",
      meaning: "Baytların hangi komut olduğunu anlamak.",
    },
    { tr: "Yürütme", en: "execute", meaning: "Komutun istediği işi yapmak." },
    {
      tr: "Komut göstergesi",
      en: "instruction pointer, IP",
      meaning: "Getirilecek sonraki komutun adresini tutan yazmaç.",
    },
    {
      tr: "Komut kuyruğu",
      en: "instruction queue",
      meaning: "Önceden getirilen komut baytlarının bekletildiği küçük alan.",
    },
  ],
  mistakes: [
    {
      mistake: "IP'nin her komutta 1 arttığını sanmak",
      why: "Komutlar satır satır yazılır, satır sayısıyla düşünmek kolaydır.",
      fix: "IP bayt adresi tutar; komutun boyu kaç baytsa o kadar ilerler.",
    },
    {
      mistake: "IP'nin şu an yürütülen komutu gösterdiğini sanmak",
      why: '"Gösterge" adı yanıltabilir.',
      fix: "IP getirilecek sonraki komutu gösterir.",
    },
  ],
  realWorld: [
    "Bir hata ayıklayıcıda (debugger) programı durdurduğunda ekranda gördüğün işaretli satır, IP'nin gösterdiği yerdir. Program çöktüğünde raporda yazan adres de çoğu zaman IP'nin o anki değeridir.",
  ],
  exercises: [Y_EASY, Y_MEDIUM, Y_HARD],
  sources: [
    intel(
      "Bölüm 2.2 \"Processor Architecture\", s. 2-3–2-5 (PDF s. 26–28): yürütme birimi (EU), veri yolu arabirim birimi (BIU), komut kuyruğu (8086'da altı bayta kadar, 8088'de dört bayt), getirme ve yürütmenin üst üste binmesi (Şekil 2-5).",
    ),
    intel(
      'Bölüm 2.2 "Instruction Pointer", s. 2-7 (PDF s. 30): IP\'nin sonraki komutun ofsetini tutması.',
    ),
  ],
};

// ---------------------------------------------------------------------------
// A00.satir-yapisi
// ---------------------------------------------------------------------------

const LINES = [
  { label: "basla", op: "MOV", args: "AX, 5", comment: "sayacı hazırla" },
  { label: "dongu", op: "ADD", args: "BX, AX", comment: "toplama ekle" },
  { label: "son", op: "MOV", args: "CX, BX", comment: "sonucu sakla" },
  { label: "tekrar", op: "SUB", args: "DX, 1", comment: "bir azalt" },
] as const;

const S_EASY = generator("kolay-parcalar", 1, "Kolay", [
  {
    name: "parçaları ayır",
    make(r, first) {
      const l = choose(r, first, LINES);
      const line = `${l.label}: ${l.op} ${l.args}   ; ${l.comment}`;
      const parts = [l.label, l.op, l.args, `; ${l.comment}`];
      const ask = first
        ? ["Etiket", "Komut adı"]
        : shuffle(r, ["Etiket", "Komut adı", "İşlenenler", "Yorum"]).slice(
            0,
            2,
          );
      const map: Record<string, string> = {
        Etiket: l.label,
        "Komut adı": l.op,
        İşlenenler: l.args,
        Yorum: `; ${l.comment}`,
      };
      const why: Record<string, string> = {
        [l.label]: "Bu etikettir: satıra verilen ad, iki noktayla biter.",
        [l.op]: "Bu komut adıdır (mnemonic): işlemciye ne yapacağını söyler.",
        [l.args]:
          "Bunlar işlenenlerdir (operand): komutun üzerinde çalıştığı değerler.",
        [`; ${l.comment}`]:
          "Bu yorumdur: noktalı virgülden sonrası çeviriciye görünmez.",
      };
      return {
        kind: "choice",
        title: "Satırın parçaları",
        prompt: "Aşağıdaki satırda istenen parçaları seç.",
        code: [line],
        questions: ask.map((a, i) => ({
          id: `p${i}`,
          label: a,
          options: parts,
          answer: map[a] ?? "",
          why: Object.fromEntries(
            Object.entries(why).filter(([k]) => k !== map[a]),
          ),
        })),
        hints: [
          "Etiket iki noktayla biter, yorum noktalı virgülle başlar.",
          "Komut adı etiketten hemen sonra gelen kelimedir; işlenenler virgülle ayrılır.",
        ],
        solution: [
          `Etiket: ${l.label}. Komut adı: ${l.op}. İşlenenler: ${l.args}. Yorum: ; ${l.comment}.`,
        ],
      };
    },
  },
  {
    name: "işlenen sayısı",
    make(r) {
      const items = [
        { line: "MOV AX, BX", n: "2" },
        { line: "INC CX", n: "1" },
        { line: "NOP", n: "0" },
        { line: "ADD DX, 10", n: "2" },
      ];
      const it = pick(r, items);
      return {
        kind: "choice",
        title: "Kaç işlenen var?",
        prompt: `"${it.line}" satırında kaç işlenen var? Komutun ne yaptığını bilmen gerekmez: komut adından sonra virgülle ayrılan öğeleri say.`,
        code: [it.line],
        questions: [
          mcq(
            r,
            "n",
            "İşlenen sayısı",
            it.n,
            ["0", "1", "2", "3"]
              .filter((x) => x !== it.n)
              .map((x) => ({
                text: x,
                why:
                  x === "3"
                    ? "Komut adı işlenen sayılmaz."
                    : "İşlenenleri virgüllere göre say; komut adı (ilk kelime) işlenen değildir.",
              })),
          ),
        ],
        hints: [
          "İlk kelime komut adıdır; geri kalanlar virgülle ayrılmış işlenenlerdir.",
        ],
        solution: [`${it.n} işlenen.`],
      };
    },
  },
  {
    name: "yorum mu kod mu",
    make(r) {
      const items = [
        { line: "; MOV AX, 5", a: "Hiçbir şey; satırın tamamı yorum" },
        { line: "MOV AX, 5 ; BX'e yaz", a: "Yalnız MOV AX, 5" },
      ];
      const it = pick(r, items);
      return {
        kind: "choice",
        title: "Çevirici neyi okur?",
        prompt: `"${it.line}" satırında çevirici hangi kısmı komut olarak okur?`,
        code: [it.line],
        questions: [
          mcq(
            r,
            "s",
            "Yanıt",
            it.a,
            [
              "Hiçbir şey; satırın tamamı yorum",
              "Yalnız MOV AX, 5",
              "Satırın tamamını",
            ]
              .filter((x) => x !== it.a)
              .map((x) => ({
                text: x,
                why: "Noktalı virgülden sonraki her şey yorumdur; yorumdaki kelimeler (BX gibi) komutu etkilemez.",
              })),
          ),
        ],
        hints: ["Noktalı virgül nerede başlıyor?"],
        solution: [
          `${it.a}. Yorum insanlar içindir; çevirici noktalı virgülden satır sonuna kadar olan kısmı atlar.`,
        ],
      };
    },
  },
]);

const S_MEDIUM = generator("orta-yonerge", 1, "Orta", [
  {
    name: "yönerge mi komut mu",
    make(r, first) {
      const items = [
        {
          line: "CPU 8086",
          a: "NASM yönergesi",
          why: "CPU 8086 işlemciye değil çeviriciye söylenir: yalnız 8086 komutlarına izin ver.",
        },
        {
          line: "BITS 16",
          a: "NASM yönergesi",
          why: "BITS 16 çeviriciye 16 bitlik kod üretmesini söyler; makine koduna dönüşmez.",
        },
        {
          line: "MOV AX, 5",
          a: "İşlemci komutu",
          why: "MOV makine koduna çevrilir ve işlemci tarafından yürütülür.",
        },
        {
          line: "sayi dw 25",
          a: "Veri tanımı",
          why: "dw belleğe bir sözcük (16 bit) yerleştirir; yürütülen bir komut değildir.",
        },
      ];
      const it = choose(r, first, items);
      return {
        kind: "choice",
        title: "Bu satır ne?",
        prompt: `"${it.line}" satırı hangisidir?`,
        code: [it.line],
        questions: [
          mcq(
            r,
            "s",
            "Tür",
            it.a,
            ["NASM yönergesi", "İşlemci komutu", "Veri tanımı"]
              .filter((x) => x !== it.a)
              .map((x) => ({
                text: x,
                why:
                  x === "İşlemci komutu"
                    ? "İşlemci komutu makine koduna çevrilip yürütülür; bu satır çeviriciye bilgi verir ya da veri yerleştirir."
                    : x === "NASM yönergesi"
                      ? "Yönerge çeviricinin nasıl çalışacağını ayarlar; bu satır ise yürütülür ya da veri yerleştirir."
                      : "Veri tanımı belleğe değer koyar (db, dw); bu satır öyle değil.",
              })),
          ),
        ],
        hints: [
          "Satır işlemcinin yapacağı bir iş mi, yoksa çeviriciye bir ayar mı?",
        ],
        solution: [it.why],
      };
    },
  },
  {
    name: "MASM'den NASM'e",
    make(r, first) {
      const items = [
        {
          masm: "MOV AX, WORD PTR [BX]",
          a: "MOV AX, word [BX]",
          w: ["MOV AX, WORD PTR BX", "MOV AX, [WORD BX]"],
        },
        {
          masm: "MOV BYTE PTR [SI], 7",
          a: "MOV byte [SI], 7",
          w: ["MOV [SI], BYTE 7 PTR", "MOV BYTE PTR SI, 7"],
        },
      ];
      const it = choose(r, first, items);
      return {
        kind: "choice",
        title: "Başka sözdiziminden NASM'e",
        badCode: true,
        prompt: `Bir kitapta MASM sözdizimiyle "${it.masm}" yazıyor. NASM'deki karşılığı hangisi?`,
        code: [it.masm],
        questions: [
          mcq(
            r,
            "s",
            "NASM",
            it.a,
            it.w.map((w) => ({
              text: w,
              why: "NASM'de PTR yazılmaz; boyut sözcüğü (byte, word) köşeli parantezin önüne gelir ve bellek erişimi her zaman köşeli parantezle yazılır.",
            })),
          ),
        ],
        hints: ["NASM'de PTR kelimesi yoktur."],
        solution: [
          `${it.a}. NASM belgesi (Bölüm 2.2.2–2.2.3): bellek erişimi köşeli parantez ister, boyut byte veya word ile belirtilir.`,
        ],
      };
    },
  },
  {
    name: "AT&T tanıma",
    make(r) {
      return {
        kind: "choice",
        title: "Hangi sözdizimi?",
        badCode: true,
        prompt:
          'Bir örnekte "movw %bx, %ax" yazıyor. Bu satır hakkında hangisi doğru?',
        code: ["movw %bx, %ax"],
        questions: [
          mcq(
            r,
            "s",
            "Yanıt",
            "AT&T sözdizimidir; kaynak solda, hedef sağdadır",
            [
              {
                text: "NASM sözdizimidir; hedef soldadır",
                why: "% işaretli yazmaç adları AT&T sözdizimine aittir; NASM'de yazmaçlar işaretsiz yazılır.",
              },
              {
                text: "AT&T sözdizimidir; hedef soldadır",
                why: "AT&T'de sıra Intel/NASM'in tersidir: önce kaynak, sonra hedef.",
              },
            ],
          ),
        ],
        hints: ["% işareti hangi sözdizimini gösterir?"],
        solution: [
          "Bu AT&T sözdizimidir (GNU as gibi araçlar kullanır): yazmaçlar % ile, kaynak önce, hedef sonra yazılır. NASM karşılığı MOV AX, BX'tir.",
        ],
      };
    },
  },
]);

const S_HARD = generator("zor-hata-bul", 1, "Zor", [
  {
    name: "hatalı satırı bul",
    make(r, first) {
      const sets = [
        {
          code: ["basla: MOV AX, 5", "MOV BX AX", "ADD BX, 1 ; artır"],
          bad: "2. satır",
          why: "İşlenenler virgülle ayrılmalı: MOV BX, AX.",
        },
        {
          code: ["MOV AX, 5", "dongu ADD AX, 1", "MOV CX, AX"],
          bad: "2. satır",
          why: "Komut satırındaki etiket iki noktayla bitmeli: dongu: ADD AX, 1.",
        },
        {
          code: ["MOV AX, 5 ; başlangıç", "MOV CX, AX", "/ sonuç CX'te"],
          bad: "3. satır",
          why: "NASM'de yorum noktalı virgülle başlar; / işareti yorum değildir.",
        },
      ];
      const s = choose(r, first, sets);
      return {
        kind: "choice",
        title: "Yazım hatasını bul",
        badCode: true,
        prompt: "Bu satırlardan hangisi NASM'de yazım hatası verir?",
        code: s.code,
        questions: [
          mcq(
            r,
            "s",
            "Hatalı satır",
            s.bad,
            ["1. satır", "2. satır", "3. satır"]
              .filter((x) => x !== s.bad)
              .map((x) => ({
                text: x,
                why: "Bu satırın parçaları doğru ayrılmış: etiket iki noktayla, işlenenler virgülle, yorum noktalı virgülle.",
              })),
          ),
        ],
        hints: [
          "Her satırda etiket, komut adı, işlenenler ve yorum kurallarını tek tek denetle.",
        ],
        solution: [`${s.bad}: ${s.why}`],
      };
    },
  },
  {
    name: "iskelet sırası",
    make(r) {
      return {
        kind: "choice",
        title: "Program iskeleti",
        prompt:
          "Bir 8086 programının başına hangi iki satırı yazarak NASM'e yalnız 8086 komutlarına izin vermesini ve 16 bitlik kod üretmesini söylersin?",
        code: [],
        questions: [
          mcq(r, "s", "Yanıt", "CPU 8086 ve BITS 16", [
            {
              text: "MOV CPU, 8086 ve MOV BITS, 16",
              why: "Bunlar işlemci komutu değil, çevirici yönergesidir; MOV ile yazılmaz.",
            },
            {
              text: "BITS 8086 ve CPU 16",
              why: "Yönergeler karışmış: CPU işlemciyi, BITS kod genişliğini belirtir.",
            },
            {
              text: "; CPU 8086 ve ; BITS 16",
              why: "Noktalı virgül satırı yoruma çevirir; çevirici bu satırları okumaz.",
            },
          ]),
        ],
        hints: ["Yönergeler işlemciye değil çeviriciye yazılır."],
        solution: [
          "CPU 8086 (NASM belgesi 8.11) yalnız 8086 komut kümesine izin verir; BITS 16 (8.1) 16 bitlik kod üretir.",
        ],
      };
    },
  },
  {
    name: "etiketin görevi",
    make(r) {
      return {
        kind: "choice",
        title: "Etiket ne işe yarar?",
        prompt: pick(r, [
          'Bir satırın başına "dongu:" etiketini yazmanın amacı nedir?',
          "Etiketler makine koduna ayrı bir komut olarak mı çevrilir?",
        ]),
        code: ["dongu: ADD AX, 1"],
        questions: [
          mcq(
            r,
            "s",
            "Yanıt",
            "Satırın adresine bir ad verir; kendisi komut değildir",
            [
              {
                text: "Ayrı bir komut olarak yürütülür",
                why: "Etiket yürütülmez; çevirici onu bir adres değerine çevirir.",
              },
              {
                text: "Satırı yoruma çevirir",
                why: "Yorum noktalı virgülle yapılır; etiketli satırdaki komut yine çalışır.",
              },
            ],
          ),
        ],
        hints: [
          "Atlama komutları bir yere gitmek için o yerin adını kullanır.",
        ],
        solution: [
          "Etiket bir adresin adıdır. Atlama ve döngü komutları (A08, A09) hedefi bu adla gösterir.",
        ],
      };
    },
  },
]);

const L_SATIR: LessonContent = {
  id: "asm8086.a00-satir-yapisi",
  topic: "asm8086.A00.satir-yapisi",
  why: "Her assembly satırı aynı kalıpla yazılır. Kalıbı tanıyan biri, komutların anlamını bilmese bile satırı parçalarına ayırabilir.",
  use: 'Kitaplardaki, ders notlarındaki ve hata mesajlarındaki her satırı okumak için. Hata mesajları çoğu zaman "işlenen" veya "etiket" gibi terimlerle konuşur.',
  intro: [
    {
      heading: "Bir satırın dört parçası",
      paragraphs: [
        "NASM'de bir satır şu kalıptadır: etiket: komut işlenenler ; yorum. Parçaların hepsi isteğe bağlıdır; bir satır yalnız yorumdan ya da yalnız etiketten oluşabilir.",
      ],
      code: ["dongu:  ADD AX, 1     ; AX'i bir artır"],
      table: {
        head: ["Parça", "Örnek", "Görevi"],
        rows: [
          ["Etiket (label)", "dongu:", "Satırın adresine ad verir"],
          ["Komut adı (mnemonic)", "ADD", "Ne yapılacağını söyler"],
          [
            "İşlenenler (operands)",
            "AX, 1",
            "Komutun üzerinde çalıştığı değerler",
          ],
          ["Yorum (comment)", "; AX'i bir artır", "İnsanlar için açıklama"],
        ],
      },
    },
    {
      heading: "Yönerge ile komut farkı",
      paragraphs: [
        "İşlemci komutu (MOV, ADD gibi) makine koduna çevrilir ve işlemci tarafından yürütülür. Yönerge (directive) ise çeviriciye verilen bir ayardır; işlemciye ulaşmaz.",
        "Bu eğitimde her programın başında iki yönerge bulunur: CPU 8086 yalnız 8086 komutlarına izin verir, BITS 16 ise 16 bitlik kod üretilmesini sağlar.",
      ],
      code: [
        "CPU 8086        ; yönerge: yalnız 8086 komutları",
        "BITS 16         ; yönerge: 16 bitlik kod",
        "MOV AX, 5       ; işlemci komutu",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "basla: MOV AX, 7 satırında etiket hangi işi yapar? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "basla konuma ad verir. İki noktadan sonraki MOV işlemci komutudur. AX hedef, 7 kaynaktır. Etiket ayrı bir yürütme adımı eklemez.",
      ],
    },
    {
      heading: "NASM yazım kuralları",
      paragraphs: [
        "Komut ve yazmaç adlarında büyük-küçük harf fark etmez (mov ile MOV aynıdır); etiket adlarında ise fark eder. Etiketten sonraki iki nokta NASM'de isteğe bağlıdır, ama okunurluk için her zaman yazıyoruz. Nokta ile başlayan etiket (örneğin .tekrar) yerel etikettir ve kendinden önceki etikete bağlıdır.",
      ],
    },
    {
      heading: "Diğer sözdizimleri (karşılaştırma)",
      paragraphs: [
        "Üniversitelerde MASM/TASM sözdizimi ve emu8086 gibi araçlar da kullanılır. Bunlarda bellek boyutu WORD PTR [BX] biçiminde yazılır; NASM'de aynı şey word [BX]'tir. NASM'de PTR kelimesi kullanılmaz.",
        "GNU araçlarının AT&T sözdiziminde ise yazmaçlar % ile yazılır ve sıra terstir: movw %bx, %ax, BX'i AX'e kopyalar. Bu eğitimde her zaman Intel sözdizimi kullanılır: hedef solda, kaynak sağda.",
      ],
      table: {
        head: ["Sözdizimi", "Örnek"],
        rows: [
          ["NASM (Intel)", "MOV AX, word [BX]"],
          ["MASM / TASM (Intel)", "MOV AX, WORD PTR [BX]"],
          ["AT&T (GNU as)", "movw (%bx), %ax"],
        ],
      },
    },
  ],
  terms: [
    { tr: "Etiket", en: "label", meaning: "Bir satırın adresine verilen ad." },
    {
      tr: "Komut adı",
      en: "mnemonic",
      meaning: "Komutu anlatan kısa kelime (MOV, ADD).",
    },
    {
      tr: "İşlenen",
      en: "operand",
      meaning: "Komutun üzerinde çalıştığı yazmaç, sayı veya bellek adresi.",
    },
    {
      tr: "Yorum",
      en: "comment",
      meaning: "Noktalı virgülden sonra gelen, çeviricinin atladığı açıklama.",
    },
    {
      tr: "Yönerge",
      en: "directive",
      meaning: "Çeviriciye verilen, makine koduna dönüşmeyen ayar.",
    },
    {
      tr: "Sözdizimi",
      en: "syntax",
      meaning: "Bir dilde satırların nasıl yazılacağını belirleyen kurallar.",
    },
  ],
  mistakes: [
    {
      mistake: "İşlenenler arasındaki virgülü unutmak (MOV AX BX)",
      why: "Konuşma dilinde kelimeler boşlukla ayrılır.",
      fix: "İki işlenen her zaman virgülle ayrılır: MOV AX, BX.",
    },
    {
      mistake: "Yorumdaki yazmaç adının komutu etkilediğini sanmak",
      why: "Yorum kodun hemen yanında durur.",
      fix: "Noktalı virgülden sonrası çeviriciye görünmez.",
    },
    {
      mistake: "MASM'deki WORD PTR yazımını NASM'de kullanmak",
      why: "Kitapların bir kısmı MASM sözdizimiyle yazılmıştır.",
      fix: "NASM'de word [BX] yaz; PTR kelimesini kaldır.",
    },
  ],
  realWorld: [
    "Büyük projelerde assembly dosyaları yüzlerce satırdır. İyi seçilmiş etiket adları ve kısa yorumlar, bir yıl sonra koda dönen kişinin (çoğu zaman yazarın kendisinin) kodu anlamasını sağlar.",
  ],
  exercises: [S_EASY, S_MEDIUM, S_HARD],
  sources: [
    nasm(
      'Bölüm 3.1 "Layout of a NASM Source Line": etiket, komut, işlenenler ve yorum düzeni; etiketten sonra iki noktanın isteğe bağlı olması.',
    ),
    nasm('Bölüm 3.9 "Local Labels": nokta ile başlayan yerel etiketler.'),
    nasm(
      'Bölüm 2.2 "Quick Start for MASM Users" (2.2.1 büyük-küçük harf, 2.2.2 köşeli parantez, 2.2.3 boyut sözcükleri): MASM ile farklar.',
    ),
    nasm(
      'Bölüm 8.1 "BITS: Target Processor Mode" ve 8.11 "CPU: Defining CPU Dependencies".',
    ),
  ],
};

// ---------------------------------------------------------------------------
// A00.egitim-ortami
// ---------------------------------------------------------------------------

const TOOLS = [
  { t: "Assembler (çevirici)", j: "Assembly metnini makine koduna çevirir." },
  {
    t: "Bağlayıcı (linker)",
    j: "Ayrı çevrilmiş parçaları ve kütüphaneleri tek çalıştırılabilir dosyada birleştirir.",
  },
  {
    t: "Hata ayıklayıcı (debugger)",
    j: "Programı adım adım çalıştırıp yazmaçları ve belleği gösterir.",
  },
  {
    t: "Emülatör (emulator)",
    j: "Başka bir işlemciyi yazılımla taklit eder; 8086 kodunu bugünkü bilgisayarda çalıştırır.",
  },
  {
    t: "Derleyici (compiler)",
    j: "Yüksek seviyeli dilde yazılmış kodu makine koduna çevirir.",
  },
] as const;

const E_EASY = generator("kolay-araclar", 1, "Kolay", [
  {
    name: "araç-görev",
    make(r, first) {
      const it = choose(r, first, TOOLS);
      return {
        kind: "choice",
        title: "Hangi araç?",
        prompt: it.j,
        code: [],
        questions: [
          mcq(
            r,
            "s",
            "Araç",
            it.t,
            shuffle(
              r,
              TOOLS.filter((x) => x.t !== it.t),
            )
              .slice(0, 3)
              .map((x) => ({ text: x.t, why: `${x.t}: ${x.j}` })),
          ),
        ],
        hints: ["Aracın girdisi ve çıktısı ne?"],
        solution: [`${it.t}: ${it.j}`],
      };
    },
  },
  {
    name: "uygulama ne yapar",
    make(r, first) {
      const items = [
        {
          q: 'Bu uygulamadaki "Adım gösterimi" senin yazdığın kodu çalıştırır mı?',
          a: "Hayır; ders için hazırlanmış örneği adım adım gösterir",
          w: [
            {
              text: "Evet; gerçek bir 8086 emülatörüdür",
              why: "Laboratuvardan farklı olarak adım gösterimi önceden belirlenmiş bir örneği izler.",
            },
            {
              text: "Evet; kodu bilgisayarın işlemcisinde çalıştırır",
              why: "Ders gösterimi kendi yazdığın kodu çalıştırmaz; örnek değerleri ders için hesaplanmıştır.",
            },
          ],
        },
        {
          q: "Uygulamadaki alıştırmalar yazdığın satırı nasıl denetler?",
          a: "Satırı metin olarak okur ve sınırlı bir 8086 denetleyicisiyle sonucunu hesaplar",
          w: [
            {
              text: "Satırı gerçek bir 8086 işlemcisine gönderir",
              why: "Gerçek işlemci ya da emülatör kullanılmaz; yalnız 8086 kurallarıyla yazılmış küçük bir denetleyici kullanılır.",
            },
            {
              text: "Yalnız harf harf beklenen cevapla karşılaştırır",
              why: "Denetleyici sonucu hesaplar; bu yüzden aynı sonucu veren farklı doğru yazımlar da kabul edilir.",
            },
          ],
        },
      ];
      const it = choose(r, first, items);
      return {
        kind: "choice",
        title: "Bu uygulamanın yapabildikleri",
        prompt: it.q,
        code: [],
        questions: [mcq(r, "s", "Yanıt", it.a, it.w)],
        hints: ["Adım gösteriminin üstündeki açıklamayı oku."],
        solution: [it.a],
      };
    },
  },
  {
    name: "çıktı türü",
    make(r) {
      const items = [
        { q: "NASM'in girdisi nedir?", a: "Assembly metni (.asm dosyası)" },
        { q: "NASM'in çıktısı nedir?", a: "Makine kodu içeren dosya" },
      ];
      const it = pick(r, items);
      return {
        kind: "choice",
        title: "Girdi ve çıktı",
        prompt: it.q,
        code: [],
        questions: [
          mcq(
            r,
            "s",
            "Yanıt",
            it.a,
            [
              "Assembly metni (.asm dosyası)",
              "Makine kodu içeren dosya",
              "Yazmaç değerleri listesi",
            ]
              .filter((x) => x !== it.a)
              .map((x) => ({
                text: x,
                why:
                  x === "Yazmaç değerleri listesi"
                    ? "Yazmaç değerleri program çalışınca oluşur; çevirici programı çalıştırmaz."
                    : "Çevirici metni alır, makine kodu üretir; yönü karıştırma.",
              })),
          ),
        ],
        hints: ["Çevirici neyi neye çevirir?"],
        solution: [it.a],
      };
    },
  },
]);

const E_MEDIUM = generator("orta-hata-asamasi", 1, "Orta", [
  {
    name: "hata hangi aşamada",
    make(r, first) {
      const items = [
        {
          s: 'NASM "tanınmayan komut" diyerek dosyayı çevirmiyor.',
          a: "Çeviri (assembler) aşaması",
        },
        {
          s: "Program hatasız çevrildi ve çalıştı, ama toplam yanlış çıktı.",
          a: "Mantık hatası: kod çalışıyor ama yanlış şeyi yapıyor",
        },
        {
          s: "Başka bir dosyadaki yordamın adı bulunamadığı için tek dosya oluşturulamıyor.",
          a: "Bağlama (linker) aşaması",
        },
      ];
      const it = choose(r, first, items);
      return {
        kind: "choice",
        title: "Hata nerede?",
        prompt: it.s,
        code: [],
        questions: [
          mcq(
            r,
            "s",
            "Aşama",
            it.a,
            items
              .filter((x) => x.a !== it.a)
              .map((x) => ({
                text: x.a,
                why: "Hatanın ne zaman ortaya çıktığına bak: çeviri sırasında mı, birleştirirken mi, yoksa çalışırken mi?",
              })),
          ),
        ],
        hints: ["Program çevrildi mi? Çalıştı mı?"],
        solution: [it.a],
      };
    },
  },
  {
    name: "CPU 8086 koruması",
    make(r) {
      return {
        kind: "choice",
        title: "CPU 8086 neden?",
        badCode: true,
        prompt:
          "CPU 8086 yönergesi olan bir dosyada yanlışlıkla sonraki bir işlemcinin komutu yazıldı. Yönergenin amacı nedir?",
        code: ["CPU 8086", "BITS 16", "PUSHA   ; 80186 ile gelen bir komut"],
        questions: [
          mcq(
            r,
            "s",
            "Yanıt",
            "Çeviriciyi yalnız 8086'da bulunan komutlarla sınırlamak",
            [
              {
                text: "Programı daha hızlı çalıştırmak",
                why: "Yönerge hız ayarı değildir; hangi komutların kabul edileceğini belirler.",
              },
              {
                text: "Komutu 8086'ya uygun biçime kendiliğinden çevirmek",
                why: "Çevirici komutu dönüştürmez; 8086'da olmayan komutu kabul etmez.",
              },
            ],
          ),
        ],
        hints: ["Yönerge çeviriciye ne söyler?"],
        solution: [
          "NASM belgesine göre CPU yönergesi çeviriyi belirtilen işlemcide bulunan komutlarla sınırlar (Bölüm 8.11). Bu eğitim ayrıca kendi denetleyicisinde de 8086 dışı biçimleri reddeder.",
        ],
      };
    },
  },
  {
    name: "hata ayıklama adımı",
    make(r) {
      return {
        kind: "choice",
        title: "Adım adım hata ayıklama",
        prompt:
          "Programın sonunda CX yanlış çıkıyor. Adım adım hata ayıklamada ilk yapılacak en yararlı şey hangisi?",
        code: [],
        questions: [
          mcq(
            r,
            "s",
            "Yanıt",
            "Her satırdan sonra CX'in değerini izleyip ilk yanlış değişimi bulmak",
            [
              {
                text: "Programı baştan yeniden yazmak",
                why: "Hatanın yeri bilinmeden yeniden yazmak aynı hatayı tekrar ettirebilir.",
              },
              {
                text: "Yalnız son satıra bakmak",
                why: "Yanlış değer çok daha önce oluşmuş olabilir; ilk yanlış değişimi aramak gerekir.",
              },
            ],
          ),
        ],
        hints: ["Değerin nerede yanlışlaştığını bulmak için ne izlenmeli?"],
        solution: [
          "Hata ayıklamanın özü: beklediğin değer ile gerçek değeri her adımda karşılaştırıp ilk ayrıldıkları satırı bulmaktır.",
        ],
      };
    },
  },
]);

const E_HARD = generator("zor-elle-izleme", 1, "Zor", [
  {
    name: "değer tablosu",
    make(r, first) {
      const a = first ? 4 : int(r, 2, 9);
      const b = first ? 6 : int(r, 2, 9);
      return {
        kind: "predict",
        title: "Elle izleme",
        prompt: `Bir programın üç adımı Türkçe olarak anlatılıyor. 1) A kutusuna ${a} yaz. 2) B kutusuna ${b} yaz. 3) A kutusuna B'deki değeri ekle. Üçüncü adımdan sonra A ve B kutularında ne vardır?`,
        code: [],
        fields: [
          { key: "A", label: "A", answer: a + b },
          { key: "B", label: "B", answer: b },
        ],
        traps: [
          {
            values: { A: a + b, B: 0 },
            message:
              "Ekleme yapılırken B'deki değer kullanılır ama B boşalmaz; B aynen kalır.",
          },
          {
            values: { A: a, B: a + b },
            message: "Sonuç eklenen kutuya (A) yazılır, B'ye değil.",
          },
        ],
        hints: ["Her adımdan sonra iki kutunun değerini bir tabloya yaz."],
        solution: [
          `1) A = ${a}, B = 0. 2) A = ${a}, B = ${b}. 3) A = ${a + b}, B = ${b}. Hata ayıklayıcı da tam olarak bunu gösterir: her adımdan sonra değerler.`,
        ],
      };
    },
  },
  {
    name: "ilk yanlış adım",
    make(r) {
      const want = int(r, 10, 40);
      const bad = int(r, 2, 3);
      return {
        kind: "choice",
        title: "Hata hangi adımda?",
        prompt: `Bir sayaç her adımda 1 artmalı ve ${ek(want, "den")} başlamalı. İzleme tablosu: ${[
          0, 1, 2, 3,
        ]
          .map(
            (k) => `${k + 1}. adım → ${k + 1 >= bad ? want + k + 1 : want + k}`,
          )
          .join(", ")}. İlk yanlış değer hangi adımda ortaya çıkıyor?`,
        code: [],
        questions: [
          mcq(
            r,
            "s",
            "Adım",
            `${bad}. adım`,
            [1, 2, 3, 4]
              .filter((x) => x !== bad)
              .map((x) => ({
                text: `${x}. adım`,
                why:
                  x > bad
                    ? "Bu adımda değer yanlış ama yanlışlık daha önce başladı; ilk yanlışı ara."
                    : "Bu adımın değeri beklenenle aynı; bir önceki değere 1 eklenmiş mi diye kontrol et.",
              })),
          ),
        ],
        hints: ["Her adımı bir öncekiyle karşılaştır: fark 1 mi?"],
        solution: [
          `${bad}. adımda değer bir öncekinden 2 fazla. Sonraki adımlar doğru artsa da hatanın kaynağı burasıdır.`,
        ],
      };
    },
  },
  {
    name: "iskelet okuma",
    make(r) {
      return {
        kind: "choice",
        title: "Bu satırlar ne yapar?",
        prompt: "Aşağıdaki iskelette hangi satırlar makine koduna çevrilir?",
        code: [
          "CPU 8086      ; 1",
          "BITS 16       ; 2",
          "MOV AX, 5     ; 3",
          "MOV BX, AX    ; 4",
        ],
        questions: [
          mcq(r, "s", "Yanıt", "Yalnız 3 ve 4", [
            {
              text: "Hepsi",
              why: "CPU ve BITS yönergedir; çeviriciyi ayarlar ama makine koduna dönüşmez.",
            },
            {
              text: "Yalnız 1 ve 2",
              why: "1 ve 2 yönergedir; makine koduna dönüşenler işlemci komutlarıdır.",
            },
          ]),
        ],
        hints: ["Yönerge mi, işlemci komutu mu?"],
        solution: [
          "3 ve 4 MOV komutlarıdır ve makine koduna çevrilir. 1 ve 2 NASM yönergesidir.",
        ],
      };
    },
  },
]);

const L_ORTAM: LessonContent = {
  id: "asm8086.a00-egitim-ortami",
  topic: "asm8086.A00.egitim-ortami",
  why: "Yazdığın kodun nasıl çalıştırıldığını ve bu uygulamanın sana neyi gösterip neyi göstermediğini bilmek, sonuçları doğru yorumlamanı sağlar.",
  use: "Kendi bilgisayarında NASM ile program hazırlarken ve hata ayıklayıcıda adım adım ilerlerken.",
  intro: [
    {
      heading: "Araç zinciri",
      paragraphs: [
        "Bir assembly programı birkaç araçtan geçer. Assembler (çevirici) metni makine koduna çevirir. Bağlayıcı (linker) ayrı parçaları tek dosyada birleştirir. Hata ayıklayıcı (debugger) programı adım adım ilerletip yazmaçları gösterir. Emülatör (emulator) başka bir işlemciyi yazılımla taklit eder; 8086 programlarını bugünkü bilgisayarda çalıştırmak için kullanılır.",
        "Derleyici (compiler) ise yüksek seviyeli bir dili makine koduna çevirir; assembly için kullanılmaz ama aynı zincirin parçasıdır.",
      ],
    },
    {
      heading: "Bu uygulamada neler var?",
      paragraphs: [
        'Assembly laboratuvarında F7 ile NASM kodunu derler, F8 ile MartyPC emülatöründe bir komut yürütürsün. BIOS ve DOS hizmetleri hazır değildir. Derslerdeki "Adım gösterimi" ders için hazırlanmış bir örneği satır satır izler; senin kodunu çalıştırmaz.',
        "Alıştırmalarda yazdığın satırlar metin olarak okunur ve sınırlı bir 8086 denetleyicisiyle sonucu hesaplanır. Bu yüzden aynı sonucu veren farklı doğru yazımlar kabul edilir. Denetleyici yalnız derslerde öğretilen komutları tanır; ileri derslerdeki port ve kesme örnekleri eğitim modeliyle sınırlıdır. Fiziksel aygıta erişilmez.",
      ],
    },
    {
      heading: "Program iskeleti",
      paragraphs: [
        "Bu eğitimdeki örnekler NASM için yazılır. Dosyanın başında iki yönerge bulunur.",
      ],
      code: [
        "CPU 8086        ; yalnız 8086 komutlarına izin ver",
        "BITS 16         ; 16 bitlik kod üret",
        "",
        "; program komutları buraya",
        "MOV AX, 5",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "NASM’de bir veri etiketinin adresi ile içeriği nasıl ayırt edilir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "tablo bir sözcüğün etiketi olsun. MOV AX, tablo ofseti, MOV AX, [tablo] iki baytlık içeriği alır. MASM ve emu8086 derslerinde görebileceğin OFFSET tablo adresi belirtir. NASM’de adres için OFFSET ekleme.",
      ],
    },
    {
      heading: "Kendi bilgisayarında denemek istersen",
      paragraphs: [
        "NASM düz ikili (bin) biçimde çıktı üretirken varsayılan olarak 16 bitlik koddur; ORG yönergesi programın bellekte hangi adresten başlayacağını çeviriciye bildirir (NASM belgesi 9.1). Üretilen dosyayı çalıştırmak için bir 8086 ortamı (emülatör ya da DOS benzeri bir sistem) gerekir. Bu eğitimin temel dersleri bunların hiçbirini gerektirmez.",
      ],
    },
    {
      heading: "Adım adım hata ayıklama mantığı",
      paragraphs: [
        "Gerçek bir hata ayıklayıcıda her adımdan sonra yazmaçlara bakarsın. Aynı yöntemi kâğıtla da uygulayabilirsin: bir tablo çiz, her satırdan sonra değişen değerleri yaz ve beklediğin değerle karşılaştır. İlk ayrıldıkları satır hatanın yeridir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Bağlayıcı",
      en: "linker",
      meaning: "Ayrı parçaları tek çalıştırılabilir dosyada birleştiren araç.",
    },
    {
      tr: "Hata ayıklayıcı",
      en: "debugger",
      meaning: "Programı adım adım çalıştırıp durumu gösteren araç.",
    },
    {
      tr: "Emülatör",
      en: "emulator",
      meaning: "Bir işlemciyi yazılımla taklit eden program.",
    },
    {
      tr: "Derleyici",
      en: "compiler",
      meaning: "Yüksek seviyeli dili makine koduna çeviren program.",
    },
    {
      tr: "Mantık hatası",
      en: "logic error",
      meaning: "Program çalışır ama yanlış sonuç üretir.",
    },
  ],
  mistakes: [
    {
      mistake: "Adım gösterimini gerçek kod yürütme sanmak",
      why: "Ekranda satırlar ve değişen değerler görünür.",
      fix: "Adım gösterimi hazır bir örneği izler. Kendi programını Assembly laboratuvarında derle.",
    },
    {
      mistake: "Hatasız çevrilen programın doğru olduğunu sanmak",
      why: "Çevirici yalnız yazım kurallarını denetler.",
      fix: "Sonuçları elle ya da hata ayıklayıcıyla izleyerek mantık hatalarını ayrıca ara.",
    },
  ],
  realWorld: [
    "Gömülü sistem geliştiricileri kodu önce bilgisayarda bir emülatörde dener, sonra gerçek karta yükler. Böylece kartı bozma riski olmadan hata ayıklayabilirler.",
  ],
  exercises: [E_EASY, E_MEDIUM, E_HARD],
  sources: [
    nasm(
      'Bölüm 9.1 "bin: Flat-Form Binary Output": bin biçiminin varsayılan olarak 16 bitlik kod üretmesi; 9.1.1 ORG.',
    ),
    nasm('Bölüm 8.1 "BITS" ve 8.11 "CPU: Defining CPU Dependencies".'),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_PROGRAM.id]: L_PROGRAM,
  [L_YURUTME.id]: L_YURUTME,
  [L_SATIR.id]: L_SATIR,
  [L_ORTAM.id]: L_ORTAM,
};
