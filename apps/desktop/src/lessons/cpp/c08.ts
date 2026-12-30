/**
 * C08 Hata ayıklama temelleri (0.7.1C): derleyici iletilerini okuma, hata ayıklayıcı ile izleme,
 * assert ve basit sınama. Derlenmeyen örnekler compileError ile, hatalı ama derlenen programlar
 * gerçek çıktılarıyla MSVC /std:c++20 altında sınanır. Başarısız assert programı durdurduğu için
 * yalnız parça olarak gösterilir, çalıştırılmaz. Hata ayıklayıcı adımları uygulama içinde
 * çalıştırılmaz; izleme tablosu hata ayıklayıcının göstereceği değerleri ölçülmüş olarak verir.
 */
import type { LessonContent, TraceStep } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import { choice, ek, msvc, prog, ref } from "./common.ts";

const st = (
  line: number | null,
  vars: Record<string, string>,
  out: string[],
  note: string,
): TraceStep => ({ line, vars, out, note });

const output = (
  title: string,
  code: string[],
  expected: string[],
  solution: string[],
  hints: string[],
  traps: { output: string[]; message: string }[] = [],
) => ({
  kind: "output" as const,
  title,
  prompt: "Program ekrana ne yazar?",
  code,
  expected,
  traps: traps.filter((t) => t.output.join("\n") !== expected.join("\n")),
  hints,
  solution,
});

const fprog = (
  funcs: string[],
  body: string[],
  inc = ["#include <iostream>"],
) => prog(body, [...inc, "", ...funcs]);

const at = (code: string[], text: string, nth = 0): number => {
  let seen = 0;
  for (const [i, l] of code.entries())
    if (l.trim() === text && seen++ === nth) return i;
  throw new Error(`İzleme satırı bulunamadı: ${text}`);
};

type Q = { p: string; a: string; w: Record<string, string> };

const W_URL =
  "https://learn.microsoft.com/en-us/cpp/build/reference/compiler-option-warning-level";
const C2065_URL =
  "https://learn.microsoft.com/en-us/cpp/error-messages/compiler-errors-1/compiler-error-c2065";
const DBG_URL =
  "https://learn.microsoft.com/en-us/visualstudio/debugger/debugger-feature-tour";
const ZI_URL =
  "https://learn.microsoft.com/en-us/cpp/build/reference/z7-zi-zi-debug-information-format";

/* ================= Ders: Derleyici iletilerini okuma ================= */

/** Sık görülen iletiler: [kod, İngilizce metin, Türkçe açıklama, tür]. */
const MESSAGES: {
  code: string;
  text: string;
  tr: string;
  kind: "error" | "warning";
}[] = [
  {
    code: "C2065",
    text: "'toplm': undeclared identifier",
    tr: "tanımlanmamış ad: büyük olasılıkla yazım hatası ya da kapsam dışında kullanım",
    kind: "error",
  },
  {
    code: "C2143",
    text: "syntax error: missing ';' before '}'",
    tr: "bir önceki satırın sonunda noktalı virgül eksik",
    kind: "error",
  },
  {
    code: "C3861",
    text: "'yaz': identifier not found",
    tr: "fonksiyon çağrıldığı yerde henüz bildirilmemiş",
    kind: "error",
  },
  {
    code: "C2440",
    text: "'initializing': cannot convert from 'const char [4]' to 'int'",
    tr: "değer, değişkenin türüne dönüştürülemiyor",
    kind: "error",
  },
  {
    code: "C4700",
    text: "uninitialized local variable 'x' used",
    tr: "başlatılmamış değişken okunuyor",
    kind: "warning",
  },
  {
    code: "C4244",
    text: "'=': conversion from 'double' to 'int', possible loss of data",
    tr: "ondalıklı değer tamsayıya konuyor; kesir kaybolabilir",
    kind: "warning",
  },
  {
    code: "C4706",
    text: "assignment used as a condition",
    tr: "koşulda == yerine = yazılmış olabilir",
    kind: "warning",
  },
  {
    code: "C4100",
    text: "'adet': unreferenced parameter",
    tr: "parametre fonksiyonda hiç kullanılmıyor",
    kind: "warning",
  },
];

const derleyiciIletileri: LessonContent = {
  id: "cpp.c08-derleyici-iletileri",
  topic: "cpp.C08.derleyici-iletileri",
  why: "Her programcı sürekli derleyici iletisi görür. İletiyi okumayı bilen biri hatanın yerini saniyeler içinde bulur; bilmeyen ise kodu rastgele değiştirir. Uyarılar da derlemeyi durdurmayan ama çoğu zaman gerçek bir hatayı haber veren ipuçlarıdır.",
  use: "Derleme hatasını düzeltmek, uyarılardan gizli hataları yakalamak ve takım projelerinde uyarısız kod kuralını (/WX) uygulamak bu becerilere dayanır.",
  intro: [
    {
      heading: "Hata ve uyarı",
      paragraphs: [
        "Derleyici iki tür ileti verir. Hata (error): kod C++ kurallarına uymuyor; program oluşmaz. Uyarı (warning): kod geçerli ama büyük olasılıkla istenmeyen bir şey yapıyor; program oluşur.",
        "Uyarıyı görmezden gelmek, çalışan ama yanlış sonuç veren bir programa yol açabilir. Bu derslerdeki bütün örnekler en yüksek önerilen düzeyde (/W4) sınandı.",
      ],
    },
    {
      heading: "İletinin parçaları",
      paragraphs: [
        "MSVC iletisi şu biçimdedir: dosya(satır): error C2065: 'toplm': undeclared identifier. Sırasıyla dosya adı, parantez içinde satır numarası, iletinin türü ve kodu, son olarak açıklama gelir. Kod (C2065) belgelerde aranarak ayrıntılı açıklama ve örnekler bulunur.",
        "Aşağıdaki program derlenmez: toplam yerine toplm yazılmış. İleti 6. satırı ve tanımlanmamış adı gösterir.",
      ],
      code: prog([
        "int toplam = 0;",
        "toplam += 5;",
        'std::cout << toplm << "\\n";',
      ]),
      compileError: true,
      table: {
        head: ["Parça", "Örnek", "Anlamı"],
        rows: [
          ["Dosya", "main.cpp", "Hatanın bulunduğu dosya"],
          ["Satır", "(6)", "Derleyicinin sorunu fark ettiği satır"],
          [
            "Tür ve kod",
            "error C2065",
            "Hata mı uyarı mı; belgelerde aranacak kod",
          ],
          ["Açıklama", "'toplm': undeclared identifier", "Sorunun kısa tarifi"],
        ],
      },
    },
    {
      heading: "İlk hatadan başla",
      paragraphs: [
        "Tek bir yanlışlık art arda birçok ileti üretebilir: eksik bir noktalı virgül ya da süslü parantez, derleyicinin sonraki satırları da yanlış anlamasına yol açar. Bu yüzden her zaman listenin en üstündeki ilk hatayı düzelt ve yeniden derle; sonrakilerin çoğu kendiliğinden kaybolur.",
        "Satır numarası her zaman hatanın kendisini değil, derleyicinin fark ettiği yeri gösterir. Eksik noktalı virgülde Clang o satırın sonunu, MSVC bir sonraki satırı gösterir; iletideki satırın hemen öncesine de bak.",
      ],
      code: prog(["int a = 3", 'std::cout << a << "\\n";']),
      compileError: true,
    },
  ],
  details: [
    {
      heading: "Uyarı düzeyleri",
      paragraphs: [
        "MSVC'de /W0 uyarıları kapatır, /W1–/W4 giderek daha çok uyarı gösterir; /W4 yeni projeler için önerilir. /Wall çok sayıda bilgi amaçlı uyarı da açar. /WX bütün uyarıları hata sayar; takımlar uyarısız kodu zorunlu kılmak için kullanır.",
        "Uyarıyı susturmak yerine nedenini düzelt: C4244 için açık bir static_cast yazmak, dönüşümün bilerek yapıldığını hem derleyiciye hem okuyana söyler.",
      ],
    },
    {
      heading: "Sık iletiler",
      paragraphs: [
        "Aşağıdaki iletiler başlangıçta en sık karşılaşılanlardır. İngilizce metinler MSVC'nin gösterdiği biçimdedir; derleyici dili Türkçe ayarlıysa aynı kodla Türkçe görünür.",
      ],
      table: {
        head: ["Kod", "İleti", "Olası neden"],
        rows: MESSAGES.map((m) => [`${m.kind} ${m.code}`, m.text, m.tr]),
      },
    },
    {
      heading: "PraxByte'ta göreceğin iletiler (Clang)",
      paragraphs: [
        "PraxByte kodunu Clang ile derler. Clang iletiyi dosya:satır:sütun: error: açıklama biçiminde yazar ve C2065 gibi bir kod kullanmaz. Örneğin main.cpp:6:18: error: use of undeclared identifier 'toplm' iletisi 6. satırın 18. karakterini gösterir. Altındaki note satırları hata değildir; \"did you mean 'toplam'?\" gibi bir öneri ya da ilgili satırı verir.",
        "Uyarının sonundaki köşeli parantez, uyarının adıdır: [-Wparentheses] gibi. Kod yerine bu adı aratabilirsin. Satırı, türü ve açıklamayı okuma yöntemi iki derleyicide de aynıdır.",
      ],
      table: {
        head: ["Clang iletisi", "MSVC karşılığı", "Olası neden"],
        rows: [
          [
            "error: use of undeclared identifier 'toplm'",
            "C2065, C3861",
            "ad yanlış yazılmış ya da bildirilmemiş",
          ],
          [
            "error: expected ';' at end of declaration",
            "C2146, C2143",
            "satırın sonunda noktalı virgül eksik",
          ],
          [
            "error: cannot initialize a variable of type 'int' with an lvalue of type 'const char[6]'",
            "C2440",
            "metin, tamsayı değişkenine konmuş",
          ],
          [
            "warning: using the result of an assignment as a condition without parentheses [-Wparentheses]",
            "C4706",
            "koşulda == yerine = yazılmış",
          ],
          [
            "warning: implicit conversion from 'double' to 'int' changes value from 3.7 to 3 [-Wliteral-conversion]",
            "C4244",
            "ondalıklı değerin kesri kayboluyor",
          ],
        ],
      },
    },
    {
      heading: "Uyarı veren ama çalışan program",
      paragraphs: [
        'Aşağıdaki program derlenir ve çalışır, ama = karşılaştırma değil atamadır: sayi 0 olur ve koşulun değeri de 0, yani yanlıştır. Bu yüzden "sifir" hiçbir zaman yazılmaz; üstelik 5 değeri kaybolur. /W4 bu satır için C4706 uyarısı verir; uyarıyı okumak hatayı çalıştırmadan bulmayı sağlar.',
      ],
      code: prog([
        "int sayi = 5;",
        "if (sayi = 0) {          // HATALI: == olmalı (C4706)",
        '    std::cout << "sifir\\n";',
        "} else {",
        '    std::cout << "sifir degil\\n";',
        "}",
        'std::cout << sayi << "\\n";',
      ]),
      output: ["sifir degil", "0"],
    },
  ],
  terms: [
    {
      tr: "Derleme hatası",
      en: "compile error",
      meaning:
        "Kodun dil kurallarına uymadığını bildiren, programın oluşmasını engelleyen ileti.",
    },
    {
      tr: "Uyarı",
      en: "warning",
      meaning: "Geçerli ama şüpheli kodu bildiren ileti; program yine oluşur.",
    },
    {
      tr: "Uyarı düzeyi",
      en: "warning level",
      meaning: "Derleyicinin ne kadar ayrıntılı uyarı vereceği (/W0–/W4).",
    },
    {
      tr: "Uyarıyı hata say",
      en: "treat warnings as errors (/WX)",
      meaning: "Her uyarının derlemeyi durdurması.",
    },
  ],
  mistakes: [
    {
      mistake: "Son iletiden başlamak",
      why: "Sonraki iletiler çoğu zaman ilk hatanın yan etkisidir.",
      fix: "İlk iletiyi düzelt, yeniden derle.",
    },
    {
      mistake: "Uyarıları önemsememek",
      why: "C4700 ya da C4706 gibi uyarılar çoğu zaman gerçek bir hatayı gösterir.",
      fix: "Uyarısız derlemeyi hedefle; her uyarının nedenini anla.",
    },
    {
      mistake: "Yalnız gösterilen satıra bakmak",
      why: "Eksik ; ya da } gibi hatalarda derleyici sorunu daha sonra fark edebilir; eksik } çoğu zaman dosyanın sonunda bildirilir.",
      fix: "Gösterilen satırın hemen öncesini de incele.",
    },
  ],
  realWorld: [
    "Yazılım şirketleri sürekli tümleştirme sunucularında /WX ile derleyip uyarı bırakan değişikliği kabul etmez.",
    "Büyük projelerde tek bir eksik başlık dosyası yüzlerce iletiye yol açar; ilk iletiyi bulan geliştirici sorunu dakikalar içinde çözer.",
  ],
  exercises: [
    generator("kolay-ileti", 1, "Kolay", [
      {
        name: "satır bul",
        make: (r, first) => {
          const line = first ? 12 : int(r, 3, 60);
          const m = first
            ? (MESSAGES[0] as (typeof MESSAGES)[number])
            : pick(r, MESSAGES);
          const file = pick(r, ["main.cpp", "kasa.cpp", "notlar.cpp"]);
          return {
            kind: "predict",
            title: "Hangi satır?",
            prompt: `Derleyici şu iletiyi verdi: ${file}(${line}): ${m.kind} ${m.code}: ${m.text}. İleti hangi satırı gösteriyor?`,
            code: [],
            fields: [
              { key: "satir", label: "satır", answer: line, format: "signed" },
            ],
            traps: [
              {
                values: { satir: Number(m.code.slice(1)) },
                message: `${m.code} iletinin kodudur; satır numarası dosya adından sonra parantez içindedir.`,
              },
            ],
            hints: ["Dosya adının hemen yanındaki parantezlere bak."],
            solution: [
              `(${line}) satır numarasıdır; ${m.code} ise belgelerde aranacak ileti kodudur.`,
            ],
          };
        },
      },
      {
        name: "hata mı uyarı mı",
        make: (r) => {
          const m = pick(r, MESSAGES);
          const err = m.kind === "error";
          return {
            kind: "choice",
            title: "Program oluşur mu?",
            prompt: `Derleme sonunda yalnız şu ileti var: ${m.kind} ${m.code}: ${m.text}. (/WX kullanılmıyor.) Program oluşur mu?`,
            code: [],
            questions: [
              choice(
                r,
                "Sonuç",
                err
                  ? "Hayır, hata düzeltilmeli"
                  : "Evet, ama ileti bir sorunu haber veriyor",
                {
                  [err
                    ? "Evet, ama ileti bir sorunu haber veriyor"
                    : "Hayır, hata düzeltilmeli"]: err
                    ? "error türündeki iletiler programın oluşmasını engeller."
                    : "warning programı durdurmaz; ama nedeni incelenmelidir.",
                  "Evet ve iletinin hiçbir önemi yok":
                    "Uyarılar da çoğu zaman gerçek hataları gösterir.",
                },
              ),
            ],
            hints: ["İleti error mı warning mi?"],
            solution: [`${m.code}: ${m.tr}.`],
          };
        },
      },
      {
        name: "neden",
        make: (r) => {
          const m = pick(r, MESSAGES);
          const others = MESSAGES.filter((x) => x.code !== m.code)
            .sort(() => r() - 0.5)
            .slice(0, 3);
          return {
            kind: "choice",
            title: "İletinin anlamı",
            prompt: `${m.kind} ${m.code}: ${m.text} iletisinin en olası nedeni nedir?`,
            code: [],
            questions: [
              choice(
                r,
                "Neden",
                m.tr,
                Object.fromEntries(
                  others.map((o) => [
                    o.tr,
                    `Bu, ${o.code} iletisinin nedenidir.`,
                  ]),
                ),
              ),
            ],
            hints: [
              "İletideki anahtar sözcüklere bak: undeclared, missing, conversion, uninitialized...",
            ],
            solution: [`${m.code}: ${m.tr}.`],
          };
        },
      },
    ]),
    generator("orta-ileti", 1, "Orta", [
      {
        name: "yazım hatası",
        make: (r) => {
          const name = pick(r, ["toplam", "fiyat", "sayac", "ortalama"]);
          const typo = name.slice(0, -1);
          const v = int(r, 2, 40);
          return {
            kind: "fill",
            title: "C2065'i düzelt",
            prompt: `Derleyici "'${typo}': undeclared identifier" diyor. Boşluğa doğru adı yazıp programı düzelt.`,
            code: prog([
              `int ${name} = ${v};`,
              `${name} += 1;`,
              'std::cout << ___ << "\\n";',
            ]),
            accept: [[name]],
            answer: [name],
            expected: [`${v + 1}`],
            traps: [
              {
                blank: 0,
                values: [typo],
                message: `Değişken ${name} adıyla tanımlandı; ${typo} diye bir ad yok.`,
              },
            ],
            hints: ["Tanımlanan adla kullanılan adı harf harf karşılaştır."],
            solution: [`${name} yazılınca program ${v + 1} yazar.`],
          };
        },
      },
      {
        name: "ilk hata",
        make: (r) => {
          const l = int(r, 4, 20);
          return {
            kind: "choice",
            title: "Hangisinden başlamalı?",
            prompt: `Derleme listesi: (${l}) error C2143: syntax error: missing ';' before 'return'; (${l + 3}) error C2065: 'sonuc': undeclared identifier; (${l + 7}) error C2065: 'sonuc': undeclared identifier. Önce hangisi düzeltilmeli?`,
            code: [],
            questions: [
              choice(r, "İleti", `${l}. satırdaki C2143`, {
                [`${l + 7}. satırdaki C2065`]:
                  "Son ileti çoğu zaman önceki bir hatanın sonucudur.",
                [`${l + 3}. satırdaki C2065`]:
                  "sonuc tanımı, eksik noktalı virgül yüzünden yanlış anlaşılmış olabilir; önce ilk hata.",
                "Hepsi aynı anda":
                  "Önce ilk hatayı düzeltip yeniden derlemek, gereksiz değişiklikleri önler.",
              }),
            ],
            hints: ["Derleyici dosyayı yukarıdan aşağı okur."],
            solution: [
              `İlk ileti (${l}. satır) düzeltilir ve yeniden derlenir; diğerleri büyük olasılıkla kaybolur.`,
            ],
          };
        },
      },
      {
        name: "uyarının anlamı",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "int adet; std::cout << adet; satırları C4700 uyarısı veriyor. Programı çalıştırınca ne olur?",
              a: "Belirsiz bir değer yazılabilir; davranış tanımsızdır",
              w: {
                "Her zaman 0 yazar": "Yerel değişkenler kendiliğinden 0 olmaz.",
                "Program derlenmez": "Uyarı derlemeyi durdurmaz.",
                "Derleyici değişkeni otomatik başlatır":
                  "Başlatma yapılmaz; uyarı tam da bunu söyler.",
              },
            },
            {
              p: "double fiyat = 12.75; int tl = fiyat; satırı C4244 veriyor. tl kaç olur?",
              a: "12: kesir atılır",
              w: {
                "13: yuvarlanır":
                  "double'dan int'e dönüşüm sıfıra doğru keser.",
                "12.75": "int kesir tutamaz.",
                Derlenmez: "Bu bir uyarıdır; dönüşüm yapılır.",
              },
            },
            {
              p: "if (x = 5) satırı C4706 veriyor. Ne kastedilmiş olabilir?",
              a: "x == 5 karşılaştırması",
              w: {
                "x'e 5 atanması":
                  "Atama koşulda yapılırsa koşul hep doğru olur; büyük olasılıkla karşılaştırma istenmiş.",
                "x'in 5'ten büyük olması": "Bunun için > kullanılır.",
                "Hiçbir şey; satır doğru":
                  "Uyarı şüpheli bir atamayı gösteriyor.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Uyarıyı yorumla",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Uyarı kodunun anlamını hatırla."],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("zor-ileti", 1, "Zor", [
      {
        name: "açık dönüşüm",
        make: (r) => {
          const v = int(r, 100, 999) + pick(r, [0.25, 0.5, 0.75, 0.9]);
          return {
            kind: "fill",
            title: "Uyarıyı doğru gider",
            prompt: `int'e dönüşümün bilerek yapıldığını göstermek için boşluğa açık dönüşüm yaz (C4244 uyarısı kaybolsun).`,
            code: prog([
              `double tutar = ${v};`,
              "int lira = ___;",
              'std::cout << lira << "\\n";',
            ]),
            accept: [["static_cast<int>(tutar)"]],
            answer: ["static_cast<int>(tutar)"],
            expected: [`${Math.trunc(v)}`],
            traps: [
              {
                blank: 0,
                values: ["tutar"],
                message: "Örtük dönüşüm çalışır ama C4244 uyarısı kalır.",
              },
              {
                blank: 0,
                values: ["(int)tutar", "int(tutar)"],
                message:
                  "C tarzı dönüşüm de çalışır, ama C++'ta amacı açıkça gösteren static_cast önerilir.",
              },
            ],
            hints: ["static_cast<hedefTür>(ifade)"],
            solution: [
              `static_cast<int>(tutar) kesri atar: ${Math.trunc(v)}. Dönüşüm artık bilinçli ve görünür.`,
            ],
          };
        },
      },
      {
        name: "zincir hata",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Bir fonksiyonun kapanış süslü parantezi } unutuldu. Derleyici nerede ve nasıl bir ileti verir?",
              a: "Çoğu zaman dosyanın sonunda ya da sonraki fonksiyonda, beklenmeyen dosya sonu ya da yerel fonksiyon tanımı iletisi",
              w: {
                "Tam olarak eksik } satırında 'missing }' iletisi":
                  "Derleyici eksik parantezi ancak blok kapanmadan başka bir şeyle karşılaşınca fark eder.",
                "Hiç ileti vermez": "Eksik parantez her zaman hata üretir.",
                "Yalnız bir uyarı verir": "Bu bir sözdizimi hatasıdır.",
              },
            },
            {
              p: "#include <string> unutuldu ve std::string kullanılıyor. MSVC ne bildirebilir?",
              a: "'string' is not a member of 'std' gibi bir hata, ardından o ada bağlı başka hatalar",
              w: {
                "Hiçbir şey; <iostream> her zaman yeter":
                  "Bazı derleyicilerde dolaylı olarak dahil olabilir ama buna güvenilmez; gereken başlık eklenmelidir.",
                "Yalnız C4700": "Bu başlatılmamış değişken uyarısıdır.",
                "Program çalışırken çöker":
                  "Sorun derleme sırasında ortaya çıkar.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "İleti nereden çıkar?",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Derleyici hatayı ne zaman fark edebilir?"],
            solution: [q.a],
          };
        },
      },
      {
        name: "uyarıdan hatayı bul",
        make: (r) => {
          const n = int(r, 1, 9);
          const lim = n + int(r, 1, 5);
          return output(
            "Parantezin gizlediği hata",
            prog([
              `int stok = ${n};`,
              "int uyari = 0;",
              `if ((stok = ${lim}) > 0) {`,
              "    uyari = 1;",
              "}",
              'std::cout << stok << " " << uyari << "\\n";',
            ]),
            [`${lim} 1`],
            [
              `Koşulda karşılaştırma yerine atama var: stok ${ek(lim, "e")} değişir ve sonuç ${lim} > 0 doğrudur.`,
              "Atama parantez içinde olduğu ve sonucu ayrıca karşılaştırıldığı için derleyici burada uyarı vermez; hatayı kodu okuyarak bulursun. Asıl istenen büyük olasılıkla stok < sinir gibi bir karşılaştırmaydı.",
            ],
            ["(stok = ...) ifadesi stok'a ne yapar?"],
            [
              {
                output: [`${n} 1`],
                message: `= bir atamadır: stok değeri ${lim} olur.`,
              },
            ],
          );
        },
      },
    ]),
  ],
  sources: [
    msvc("/w, /W0–/W4, /Wall, /WX (Uyarı düzeyi)", W_URL),
    msvc("Derleyici hatası C2065", C2065_URL),
  ],
};

/* ================= Ders: Hata ayıklayıcı ile izleme ================= */

const DBG_TRACE = prog([
  "int n = 4;",
  "int toplam = 0;",
  "for (int i = 1; i < n; i++) {",
  "    toplam += i;",
  "}",
  'std::cout << "1.." << n << " toplami: " << toplam << "\\n";',
]);

const hataAyiklayici: LessonContent = {
  id: "cpp.c08-hata-ayiklayici",
  topic: "cpp.C08.hata-ayiklayici",
  why: "Derlenen bir program yanlış sonuç verdiğinde derleyici yardımcı olamaz. Hata ayıklayıcı (debugger) programı istediğin satırda durdurup değişkenlerin o andaki değerlerini gösterir; böylece tahmin yerine gözlemle hatanın yerini daraltırsın.",
  use: "Yanlış hesaplanan bir faturanın hangi satırda bozulduğunu bulmak, bir döngünün neden bir tur eksik döndüğünü görmek ve çöken bir programın hangi fonksiyon zincirinde çöktüğünü öğrenmek hata ayıklayıcıyla yapılır.",
  intro: [
    {
      heading: "Kesme noktası",
      paragraphs: [
        "Kesme noktası (breakpoint), programın çalışırken duracağı satırdır. Visual Studio ve VS Code'da satır numarasının solundaki boşluğa tıklayarak ya da F9 ile konur. Program hata ayıklayıcıyla başlatılınca (F5) o satıra gelince, satır çalışmadan önce durur.",
        "Durunca bütün yerel değişkenlerin o anki değerleri görülebilir. Kesme noktasını hatanın ortaya çıktığından şüphelendiğin bölgenin hemen öncesine koy.",
      ],
    },
    {
      heading: "Adım adım ilerleme",
      paragraphs: [
        "Durduktan sonra program satır satır ilerletilir. Step Over (F10) bulunduğun satırı çalıştırıp bir sonrakine geçer; satırda bir fonksiyon çağrısı varsa onu tek adımda bitirir. Step Into (F11) çağrılan fonksiyonun içine girer. Step Out (Shift+F11) içinde bulunduğun fonksiyonun kalanını çalıştırıp çağırana döner. Continue (F5) bir sonraki kesme noktasına kadar devam eder.",
      ],
      table: {
        head: ["Komut", "Kısayol (Visual Studio)", "Ne yapar?"],
        rows: [
          ["Step Over", "F10", "Satırı çalıştır; çağrıların içine girme"],
          ["Step Into", "F11", "Satırdaki çağrının içine gir"],
          ["Step Out", "Shift+F11", "Fonksiyonu bitirip çağırana dön"],
          ["Continue", "F5", "Sonraki kesme noktasına kadar çalış"],
        ],
      },
    },
    {
      heading: "Değişken izleme",
      paragraphs: [
        "Locals (yerel değişkenler) penceresi o anki fonksiyonun değişkenlerini, Watch (izleme) penceresi senin yazdığın ifadeleri (ör. toplam, i < n) gösterir. Her adımda değişen değerler vurgulanır. Bu, derslerdeki adım adım izleme tablolarının aynısıdır; tek fark, değerleri programın kendisinin göstermesidir.",
        "Adım adım izleme bu derste hatalı bir programı ele alıyor: 1'den 4'e kadar toplam 10 olmalıyken program 6 yazıyor. Değerleri izleyerek hatanın döngü koşulunda olduğu bulunuyor.",
      ],
    },
  ],
  details: [
    {
      heading: "Çağrı yığını penceresi",
      paragraphs: [
        "Call Stack (çağrı yığını) penceresi, durulan noktaya hangi fonksiyon zinciriyle gelindiğini gösterir: en üstte o an çalışan fonksiyon, altında onu çağıranlar. Bir satıra çift tıklamak o fonksiyonun değişkenlerini gösterir. Çökme anında çağrı yığını, hatanın nereden kaynaklandığını gösteren en değerli bilgidir.",
      ],
    },
    {
      heading: "Hatayı daraltma yöntemi",
      paragraphs: [
        "1) Hatayı her seferinde tekrarlayan küçük bir girdi bul. 2) Doğru sonucu elle hesapla. 3) Programın ortasına bir kesme noktası koy ve değerleri karşılaştır: değerler doğruysa hata sonradır, yanlışsa öncedir. 4) Aralığı yarıya indirerek ilk yanlış değerin oluştuğu satıra in.",
        "Hata ayıklayıcı yoksa geçici çıktı satırlarıyla (std::cerr << ...) aynı yöntem uygulanabilir; iş bitince bu satırlar silinir.",
      ],
    },
    {
      heading: "Hata ayıklama derlemesi",
      paragraphs: [
        "Değişkenlerin ve satırların hata ayıklayıcıda doğru görünmesi için program hata ayıklama bilgisiyle ve iyileştirme (optimizasyon) kapalıyken derlenir: Visual Studio'da Debug yapılandırması, MSVC komut satırında /Zi ve /Od. Release derlemesinde bazı değişkenler görünmeyebilir ve satırlar atlanmış gibi görünebilir.",
      ],
    },
  ],
  trace: {
    code: DBG_TRACE,
    vars: ["n", "toplam", "i", "i<n"],
    steps: [
      st(
        null,
        {},
        [],
        "Beklenen sonuç: 1 + 2 + 3 + 4 = 10. Program 6 yazıyor. for satırına bir kesme noktası konup adım adım ilerleniyor.",
      ),
      st(3, { n: "4" }, [], "n = 4."),
      st(
        4,
        { n: "4", toplam: "0" },
        [],
        "toplam = 0. Buraya kadar değerler doğru.",
      ),
      st(
        5,
        { n: "4", toplam: "0", i: "1", "i<n": "true" },
        [],
        "Kesme noktası: i = 1, Watch penceresinde i < n doğru.",
      ),
      st(6, { n: "4", toplam: "1", i: "1" }, [], "F10: toplam = 1. Doğru."),
      st(5, { n: "4", toplam: "1", i: "2", "i<n": "true" }, [], "i = 2."),
      st(6, { n: "4", toplam: "3", i: "2" }, [], "toplam = 3. Doğru."),
      st(5, { n: "4", toplam: "3", i: "3", "i<n": "true" }, [], "i = 3."),
      st(
        6,
        { n: "4", toplam: "6", i: "3" },
        [],
        "toplam = 6. Doğru. Sırada 4 eklenmeli.",
      ),
      st(
        5,
        { n: "4", toplam: "6", i: "4" },
        [],
        "i = 4 ama i < n yani 4 < 4 yanlış: döngü bitiyor! 4 hiç eklenmeyecek. Hata burada: koşul i <= n olmalı.",
      ),
      st(
        8,
        { n: "4", toplam: "6" },
        ["1..4 toplami: 6"],
        "Program 6 yazar. Değerler izlenerek hatanın toplama satırında değil döngü koşulunda olduğu bulundu.",
      ),
    ],
  },
  terms: [
    {
      tr: "Hata ayıklayıcı",
      en: "debugger",
      meaning:
        "Programı durdurup adım adım çalıştıran ve değerleri gösteren araç.",
    },
    {
      tr: "Kesme noktası",
      en: "breakpoint",
      meaning: "Programın duracağı satır.",
    },
    {
      tr: "Adım atla / adım gir",
      en: "step over / step into",
      meaning:
        "Satırı tek adımda çalıştırma / çağrılan fonksiyonun içine girme.",
    },
    {
      tr: "İzleme penceresi",
      en: "watch window",
      meaning: "Seçilen ifadelerin değerlerini gösteren pencere.",
    },
    {
      tr: "Çağrı yığını",
      en: "call stack",
      meaning: "O an bekleyen fonksiyon çağrılarının listesi.",
    },
  ],
  mistakes: [
    {
      mistake: "Tahminle kod değiştirmek",
      why: "Neden bilinmeden yapılan değişiklik yeni hatalar ekler ve asıl hatayı gizleyebilir.",
      fix: "Önce gözlemle: ilk yanlış değerin oluştuğu satırı bul.",
    },
    {
      mistake: "Step Into ile kütüphane koduna dalmak",
      why: "std::cout gibi çağrılara girmek, yüzlerce ilgisiz satırda kaybolmaya yol açar.",
      fix: "Kendi fonksiyonların için F11, diğerleri için F10 kullan; yanlışlıkla girersen Shift+F11.",
    },
    {
      mistake: "Release derlemesinde hata ayıklamak",
      why: "İyileştirme yüzünden değişkenler görünmez, satırlar sıra dışı çalışır gibi görünür.",
      fix: "Debug yapılandırmasıyla derle.",
    },
  ],
  realWorld: [
    "Bankacılık yazılımında yanlış faiz hesabı, hesap fonksiyonuna kesme noktası konup ara değerler izlenerek bulunur.",
    "Oyun geliştiriciler bir karakterin duvardan geçtiği anı koşullu kesme noktasıyla (ör. konum.x > 100 olduğunda) yakalar.",
  ],
  exercises: [
    generator("kolay-ayiklama", 1, "Kolay", [
      {
        name: "hangi komut",
        make: (r, first) => {
          const q = first
            ? {
                p: "Bulunduğun satırda hesapla(x) çağrısı var ve fonksiyonun içinde neler olduğunu görmek istiyorsun. Hangi komutu kullanırsın?",
                a: "Step Into (F11)",
              }
            : pick(r, [
                {
                  p: "Bulunduğun satırda hesapla(x) çağrısı var ve fonksiyonun içinde neler olduğunu görmek istiyorsun. Hangi komutu kullanırsın?",
                  a: "Step Into (F11)",
                },
                {
                  p: "Satırda std::cout çağrısı var; içine girmeden bir sonraki satıra geçmek istiyorsun. Hangi komut?",
                  a: "Step Over (F10)",
                },
                {
                  p: "Yanlışlıkla uzun bir fonksiyonun içine girdin; kalanını çalıştırıp çağırana dönmek istiyorsun. Hangi komut?",
                  a: "Step Out (Shift+F11)",
                },
                {
                  p: "Bir sonraki kesme noktasına kadar programın kesintisiz çalışmasını istiyorsun. Hangi komut?",
                  a: "Continue (F5)",
                },
              ]);
          const NE_YAPAR: Record<string, string> = {
            "Step Into (F11)": "satırdaki fonksiyonun içine girer.",
            "Step Over (F10)":
              "satırı bütünüyle çalıştırır, fonksiyonun içine girmeden sonraki satırda durur.",
            "Step Out (Shift+F11)":
              "bulunduğun fonksiyonun kalanını çalıştırır ve çağıran yere döner.",
            "Continue (F5)": "sonraki kesme noktasına kadar durmadan çalışır.",
          };
          const all = Object.keys(NE_YAPAR);
          return {
            kind: "choice",
            title: "Doğru adım",
            prompt: q.p,
            code: [],
            questions: [
              choice(
                r,
                "Komut",
                q.a,
                Object.fromEntries(
                  all
                    .filter((x) => x !== q.a)
                    .map((x) => [x, `${x.split(" (")[0]}: ${NE_YAPAR[x]}`]),
                ),
              ),
            ],
            hints: ["Into: içine gir. Over: üstünden geç. Out: dışarı çık."],
            solution: [q.a],
          };
        },
      },
      {
        name: "değer izle",
        make: (r) => {
          const a = int(r, 1, 9);
          const k = int(r, 2, 5);
          const n = int(r, 2, 5);
          let x = a;
          for (let i = 0; i < n; i++) x = x * 2 - k;
          return {
            kind: "predict",
            title: "Watch penceresi",
            prompt: `Döngüden sonraki satıra kesme noktası kondu. Durulduğunda x kaç görünür?`,
            code: prog([
              `int x = ${a};`,
              `for (int i = 0; i < ${n}; i++) {`,
              `    x = x * 2 - ${k};`,
              "}",
            ]),
            fields: [{ key: "x", label: "x", answer: x, format: "signed" }],
            traps: [],
            hints: ["Her turdan sonra x'i yaz."],
            solution: [
              `x: ${Array.from({ length: n + 1 }, (_, i) => {
                let v = a;
                for (let j = 0; j < i; j++) v = v * 2 - k;
                return v;
              }).join(" → ")}.`,
            ],
          };
        },
      },
      {
        name: "kesme noktası yeri",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Program ortalamayı yanlış yazıyor. Toplamın doğru olup olmadığını görmek için kesme noktası nereye konmalı?",
              a: "Ortalamanın hesaplandığı satıra (toplama döngüsünden hemen sonra)",
              w: {
                "main'in ilk satırına":
                  "Oradan adım adım gitmek çok uzun sürer; şüpheli bölgenin hemen öncesi yeterli.",
                "return 0; satırına":
                  "O noktada hata çoktan oluşmuş ve ekrana yazılmıştır.",
                "#include satırına":
                  "Bu satırlar çalışan kod değildir; kesme noktası konamaz.",
              },
            },
            {
              p: "Bir döngü bazen bir tur fazla dönüyor. En yararlı kesme noktası hangisi?",
              a: "Döngü koşulunun bulunduğu satır",
              w: {
                "Döngüden sonraki ilk satır":
                  "Orada yalnız sonuç görülür; turların nasıl değiştiği görülmez.",
                "Programın son satırı": "Çok geç.",
                "Bir yorum satırı": "Yorum satırları çalışmaz.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Nerede durmalı?",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Yer", q.a, q.w)],
            hints: ["Şüphelenilen bölgenin hemen öncesi."],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("orta-ayiklama", 1, "Orta", [
      {
        name: "ortalama hatası",
        make: (r) => {
          const a = int(r, 50, 99);
          const b = a + 2 * int(r, 0, 10) + 1;
          return output(
            "Gözlemle hatayı bul",
            prog([
              `int a = ${a};`,
              `int b = ${b};`,
              "double ortalama = (a + b) / 2;",
              'std::cout << ortalama << "\\n";',
            ]),
            [`${Math.trunc((a + b) / 2)}`],
            [
              `(a + b) / 2 iki int'in bölmesidir: ${a + b} / 2 = ${Math.trunc((a + b) / 2)}; kesir sonuç double'a konmadan önce atılır.`,
              `Hata ayıklayıcıda ortalama = ${Math.trunc((a + b) / 2)} görülür; beklenen ${(a + b) / 2}. Düzeltme: (a + b) / 2.0.`,
            ],
            ["Bölmenin iki tarafının türü ne?"],
            [
              {
                output: [`${(a + b) / 2}`],
                message:
                  "İki int bölünürse kesir atılır; double'a atamak bunu geri getirmez.",
              },
            ],
          );
        },
      },
      {
        name: "çağrı yığını",
        make: (r) => {
          const names = pick(r, [
            ["main", "raporYaz", "satirYaz"],
            ["main", "hesapla", "vergi"],
            ["main", "oyunDongusu", "carpismaVar"],
          ]);
          return {
            kind: "choice",
            title: "Yığında ne var?",
            prompt: `${names[0]}, ${ek(names[1] as string, "i")}; ${names[1]} de ${ek(names[2] as string, "i")} çağırıyor. ${names[2]} içindeki bir kesme noktasında durulunca Call Stack penceresinin en üstünde hangisi görünür?`,
            code: [],
            questions: [
              choice(r, "En üst", names[2] as string, {
                [names[0] as string]: `${names[0]} en altta durur; ilk çağrılandır.`,
                [names[1] as string]: `${names[1]}, ${ek(names[2] as string, "in")} bitmesini bekliyor; ikinci sırada.`,
                "Yalnız kesme noktasının satırı, fonksiyon yok":
                  "Call Stack fonksiyon zincirini gösterir.",
              }),
            ],
            hints: ["En üstte o anda çalışan fonksiyon."],
            solution: [`Yukarıdan aşağı: ${[...names].reverse().join(" → ")}.`],
          };
        },
      },
      {
        name: "koşulu düzelt",
        make: (r) => {
          const n = int(r, 3, 9);
          return {
            kind: "fill",
            title: "Eksik tur",
            prompt: `Program 1'den ${ek(n, "e")} kadar (${n} dahil) toplamalı ama izlemede son turun dönmediği görüldü. Döngü koşulunu düzelt.`,
            code: prog([
              "int toplam = 0;",
              "for (int i = 1; ___; i++) {",
              "    toplam += i;",
              "}",
              'std::cout << toplam << "\\n";',
            ]),
            accept: [[`i <= ${n}`, `i < ${n + 1}`, `i<=${n}`]],
            answer: [`i <= ${n}`],
            expected: [`${(n * (n + 1)) / 2}`],
            traps: [
              {
                blank: 0,
                values: [`i < ${n}`],
                message: `i < ${n} ile ${n} eklenmez; izlemede görülen hata bu.`,
              },
            ],
            hints: ["Son değer de dahil olmalı."],
            solution: [`i <= ${n}: toplam ${(n * (n + 1)) / 2}.`],
          };
        },
      },
    ]),
    generator("zor-ayiklama", 1, "Zor", [
      {
        name: "ilk yanlış değer",
        make: (r) => {
          const p = int(r, 2, 9) * 100;
          const d = pick(r, [10, 20, 25]);
          return {
            kind: "choice",
            title: "Hata hangi satırda?",
            prompt: `indirim = fiyat * ${d} / 100; satırından sonra indirim = ${(p * d) / 100} (doğru), sonra son = fiyat + indirim; satırından sonra son = ${p + (p * d) / 100} görüldü. Beklenen indirimli fiyat ${p - (p * d) / 100}. Hata nerede?`,
            code: [],
            questions: [
              choice(r, "Satır", "son = fiyat + indirim; (çıkarma olmalı)", {
                [`indirim = fiyat * ${d} / 100;`]:
                  "Bu satırdan sonraki değer doğruydu.",
                "Ekrana yazdırma satırı":
                  "Yazdırılan değer zaten yanlış hesaplanmıştı.",
                "fiyat değişkeninin tanımı":
                  "fiyat doğru değerle başlamış; indirim doğru hesaplandı.",
              }),
            ],
            hints: ["Değerin ilk yanlış olduğu satır hatanın yeridir."],
            solution: [
              "İlk yanlış değer son satırında oluştu: + yerine − olmalı.",
            ],
          };
        },
      },
      {
        name: "ara çıktı",
        make: (r) => {
          const xs = Array.from({ length: 4 }, () => int(r, 1, 9));
          const outs: string[] = [];
          let m = 0;
          xs.forEach((x, i) => {
            if (x > m) m = x;
            outs.push(`[${i}] ${x} -> ${m}`);
          });
          return output(
            "Ara çıktılarla izle",
            prog([
              `int d[4] = {${xs.join(", ")}};`,
              "int enBuyuk = 0;",
              "for (int i = 0; i < 4; i++) {",
              "    if (d[i] > enBuyuk) {",
              "        enBuyuk = d[i];",
              "    }",
              '    std::cout << "[" << i << "] " << d[i] << " -> " << enBuyuk << "\\n";',
              "}",
            ]),
            outs,
            [
              "Her turda geçici bir çıktı satırı o anki elemanı ve enBuyuk'u gösterir: hata ayıklayıcının Watch penceresiyle aynı bilgi.",
            ],
            ["enBuyuk her turda güncellenir mi?"],
          );
        },
      },
      {
        name: "Debug mı Release mı",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Hata ayıklayıcıda bazı yerel değişkenler 'optimized away' (iyileştirmeyle kaldırıldı) diye görünüyor. Neden?",
              a: "Program iyileştirme açık (Release, /O2) derlenmiş",
              w: {
                "Değişkenler hiç tanımlanmamış":
                  "Tanımlı ama iyileştirme onları yazmaçlarda tutmuş ya da kaldırmış.",
                "Hata ayıklayıcı bozuk": "Bu beklenen bir davranıştır.",
                "Kesme noktası yanlış satırda":
                  "Satır değil derleme yapılandırması belirleyicidir.",
              },
            },
            {
              p: "Hata ayıklamaya uygun MSVC seçenekleri hangileridir?",
              a: "/Zi (hata ayıklama bilgisi) ve /Od (iyileştirme kapalı)",
              w: {
                "/O2 ve /DNDEBUG": "Bunlar Release içindir.",
                "/W0": "Uyarıları kapatır; hata ayıklamayla ilgisi yok.",
                "/WX": "Uyarıları hata sayar; hata ayıklama bilgisi eklemez.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Derleme yapılandırması",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["İyileştirme kodu yeniden düzenler."],
            solution: [q.a],
          };
        },
      },
    ]),
  ],
  labLater: [
    "C++20 laboratuvarı hazır olunca: kesme noktası koyup Step Over, Step Into ve Watch penceresiyle bu dersteki hatalı toplamı uygulamalı bul.",
  ],
  sources: [
    msvc("Visual Studio hata ayıklayıcısına genel bakış", DBG_URL),
    msvc("/Z7, /Zi, /ZI (Hata ayıklama bilgisi biçimi)", ZI_URL),
  ],
};

/* ================= Ders: assert ve basit sınama ================= */

const TEST_TRACE = fprog(
  [
    "int mutlak(int x) {",
    "    if (x < -1) {",
    "        return -x;",
    "    }",
    "    return x;",
    "}",
  ],
  [
    "int girdi[4] = {5, 0, -1, -7};",
    "int beklenen[4] = {5, 0, 1, 7};",
    "int gecen = 0;",
    "for (int i = 0; i < 4; i++) {",
    "    int gozlenen = mutlak(girdi[i]);",
    "    if (gozlenen == beklenen[i]) {",
    "        gecen++;",
    "    } else {",
    '        std::cout << "KALDI: mutlak(" << girdi[i] << ") = " << gozlenen << ", beklenen " << beklenen[i] << "\\n";',
    "    }",
    "}",
    'std::cout << gecen << "/4 test gecti\\n";',
  ],
);

const testSteps = (): TraceStep[] => {
  const c = TEST_TRACE;
  const IN = [5, 0, -1, -7];
  const EX = [5, 0, 1, 7];
  const fail = "KALDI: mutlak(-1) = -1, beklenen 1";
  const steps: TraceStep[] = [
    st(
      null,
      {},
      [],
      "mutlak fonksiyonu dört girdiyle sınanacak. Girdiler sınır değerlerini de içeriyor: 0 ve -1.",
    ),
    st(
      at(c, "int gecen = 0;"),
      { gecen: "0" },
      [],
      "Sınama tablosu hazır: girdi ve beklenen değerler.",
    ),
  ];
  let g = 0;
  let out: string[] = [];
  IN.forEach((x, i) => {
    const obs = x < -1 ? -x : x;
    const base = {
      i: `${i}`,
      "girdi[i]": `${x}`,
      "beklenen[i]": `${EX[i]}`,
      gecen: `${g}`,
    };
    steps.push(
      st(
        at(c, "for (int i = 0; i < 4; i++) {"),
        base,
        out,
        `${i + 1}. sınama: girdi ${x}, beklenen ${EX[i]}.`,
      ),
    );
    steps.push(
      st(
        at(c, "int gozlenen = mutlak(girdi[i]);"),
        { ...base, gozlenen: `${obs}` },
        out,
        `Gözlenen: mutlak(${x}) = ${obs}.`,
      ),
    );
    if (obs === EX[i]) {
      steps.push(
        st(
          at(c, "if (gozlenen == beklenen[i]) {"),
          { ...base, gozlenen: `${obs}` },
          out,
          "Beklenen ile gözlenen aynı.",
        ),
      );
      g++;
      steps.push(
        st(
          at(c, "gecen++;"),
          { ...base, gozlenen: `${obs}`, gecen: `${g}` },
          out,
          "Sınama geçti.",
        ),
      );
    } else {
      steps.push(
        st(
          at(c, "if (gozlenen == beklenen[i]) {"),
          { ...base, gozlenen: `${obs}` },
          out,
          `${obs} ≠ ${EX[i]}: sınama kaldı.`,
        ),
      );
      steps.push(
        st(
          at(c, "} else {"),
          { ...base, gozlenen: `${obs}` },
          out,
          "else koluna girilir.",
        ),
      );
      out = [...out, fail];
      steps.push(
        st(
          at(
            c,
            'std::cout << "KALDI: mutlak(" << girdi[i] << ") = " << gozlenen << ", beklenen " << beklenen[i] << "\\n";',
          ),
          { ...base, gozlenen: `${obs}` },
          out,
          "Kalan sınama ayrıntısıyla yazılır: fonksiyondaki koşul x < -1, -1'i dışarıda bırakıyor; x < 0 olmalı.",
        ),
      );
    }
  });
  steps.push(
    st(
      at(c, "for (int i = 0; i < 4; i++) {"),
      { i: "4", gecen: `${g}` },
      out,
      "Bütün sınamalar bitti.",
    ),
  );
  steps.push(
    st(
      at(c, 'std::cout << gecen << "/4 test gecti\\n";'),
      { gecen: `${g}` },
      [...out, `${g}/4 test gecti`],
      "Özet. Yalnız 5 ve -7 ile sınansaydı hata hiç görülmeyecekti; sınır değeri -1 hatayı yakaladı.",
    ),
  );
  return steps;
};

const assertTest: LessonContent = {
  id: "cpp.c08-assert-ve-test",
  topic: "cpp.C08.assert-ve-test",
  why: "Bir programın birkaç girdide doğru çalışması, her girdide doğru çalıştığı anlamına gelmez. Varsayımları assert ile denetlemek ve fonksiyonları seçilmiş girdilerle sınamak, hataları kullanıcıdan önce bulmayı sağlar.",
  use: 'Fatura hesaplayan bir fonksiyonun sıfır tutarda, en yüksek indirimde ve negatif girişte doğru davrandığını göstermek; kodda "bu noktada liste boş olamaz" gibi varsayımları yazıya dökmek için kullanılır.',
  intro: [
    {
      heading: "assert",
      paragraphs: [
        '<cassert> başlığındaki assert(kosul), koşul doğruysa hiçbir şey yapmaz. Yanlışsa dosya adını, satırı ve koşulu ekrana yazıp programı hemen durdurur. Böylece "burada bu her zaman doğru olmalı" dediğin bir varsayım bozulduğu anda fark edilir.',
        "assert kullanıcı hatalarını yakalamak için değil, programcının kendi yanlışlarını yakalamak içindir.",
      ],
      code: prog(
        ["int adet = 3;", "assert(adet > 0);", 'std::cout << "Adet uygun\\n";'],
        ["#include <cassert>", "#include <iostream>"],
      ),
      output: ["Adet uygun"],
    },
    {
      heading: "Başarısız assert",
      paragraphs: [
        "Koşul yanlışsa MSVC şu biçimde bir ileti yazar ve program anormal sonlanır: Assertion failed: adet > 0, file main.cpp, line 6. Aşağıdaki program bilerek durur; bu yüzden derste çalıştırılmaz.",
      ],
      code: [
        "#include <cassert>",
        "#include <iostream>",
        "",
        "int main() {",
        "    int adet = 0;",
        "    assert(adet > 0);    // program burada durur",
        '    std::cout << "Buraya gelinmez\\n";',
        "    return 0;",
        "}",
      ],
    },
    {
      heading: "Beklenen ve gözlenen",
      paragraphs: [
        "Bir sınama (test) üç parçadır: girdi, beklenen sonuç (elle hesaplanan) ve gözlenen sonuç (programın verdiği). İkisi aynıysa sınama geçer. Sınamaları bir tabloda toplayıp döngüyle çalıştırmak, her değişiklikten sonra hepsini yeniden denemeyi kolaylaştırır.",
        "Adım adım izleme, mutlak değer fonksiyonundaki bir hatayı sınır değeri sınamasıyla yakalıyor.",
      ],
    },
  ],
  details: [
    {
      heading: "Sınır değerleri",
      paragraphs: [
        'Hataların çoğu aralıkların kenarlarında saklanır: < ile <= karışıklığı, 0, boş liste, en büyük değer. Bu yüzden her koşul için sınırın hemen altı, kendisi ve hemen üstü sınanır. "18 yaş ve üstü" kuralı için 17, 18 ve 19 iyi seçimlerdir; 5 ve 40 ise sınır hatasını göstermez.',
      ],
      table: {
        head: ["Kural", "İyi sınama girdileri"],
        rows: [
          ["puan >= 50 geçer", "49, 50, 51"],
          ["0 ile 100 arası geçerli", "-1, 0, 100, 101"],
          ["Liste toplamı", "boş liste, tek eleman, çok eleman"],
        ],
      },
    },
    {
      heading: "NDEBUG",
      paragraphs: [
        "NDEBUG makrosu tanımlıysa (Release derlemelerinde genellikle /DNDEBUG) bütün assert'ler koddan çıkar ve hiçbir şey denetlenmez. Bu yüzden assert içine programın çalışması için gereken bir işlem yazılmaz: assert(++sayac < 10) Release'te sayac'ı hiç artırmaz.",
      ],
    },
    {
      heading: "static_assert",
      paragraphs: [
        'static_assert(kosul, "ileti") derleme sırasında denetlenir; koşul yanlışsa program hiç derlenmez. Yalnız derleme zamanında bilinen değerlerle kullanılır: static_assert(sizeof(int) == 4, "int 4 bayt olmalı").',
      ],
      code: prog([
        'static_assert(sizeof(int) >= 2, "int en az 2 bayt");',
        'std::cout << "Derlendi\\n";',
      ]),
      output: ["Derlendi"],
    },
  ],
  trace: {
    code: TEST_TRACE,
    vars: ["i", "girdi[i]", "beklenen[i]", "gozlenen", "gecen"],
    steps: testSteps(),
  },
  terms: [
    {
      tr: "Doğrulama ifadesi",
      en: "assertion",
      meaning: "Doğru olması gereken bir koşulun programda denetlenmesi.",
    },
    {
      tr: "Sınama",
      en: "test",
      meaning: "Girdi verip gözlenen sonucu beklenenle karşılaştırma.",
    },
    {
      tr: "Sınır değeri",
      en: "boundary value",
      meaning:
        "Bir koşulun değiştiği noktadaki ve hemen çevresindeki değerler.",
    },
    {
      tr: "Derleme zamanı doğrulaması",
      en: "static_assert",
      meaning: "Derleme sırasında denetlenen koşul.",
    },
  ],
  mistakes: [
    {
      mistake: "assert içinde iş yapmak",
      why: "NDEBUG tanımlıyken assert ve içindeki işlem tamamen kaybolur.",
      fix: "İşlemi önce ayrı bir satırda yap, sonucu assert ile denetle.",
    },
    {
      mistake: "Kullanıcı girdisini assert ile denetlemek",
      why: "Kullanıcının yanlış girişi programcı hatası değildir; program çökmemeli, uyarmalıdır.",
      fix: "Kullanıcı girdisini if ile denetle ve anlaşılır bir ileti ver.",
    },
    {
      mistake: "Yalnız kolay girdilerle sınamak",
      why: "Sınır hataları ortadaki değerlerde görünmez.",
      fix: "Her koşulun sınırını, sıfırı ve uç değerleri de sına.",
    },
    {
      mistake: "Beklenen sonucu programdan almak",
      why: 'Programın çıktısını "beklenen" diye yazmak hatayı da doğru kabul eder.',
      fix: "Beklenen değeri elle ya da başka bir yoldan hesapla.",
    },
  ],
  realWorld: [
    "Yazılım ekipleri her değişiklikte binlerce otomatik sınamayı çalıştırır; biri kalırsa değişiklik kabul edilmez.",
    "Oyun motorları geliştirme sürümlerinde yoğun assert kullanır; yayımlanan sürümde bu denetimler kapatılır.",
    "Ödeme sistemleri tutar hesaplarını 0, kuruş yuvarlaması ve en yüksek tutar gibi sınırlarda sınar.",
  ],
  exercises: [
    generator("kolay-sinama", 1, "Kolay", [
      {
        name: "hangi assert durdurur",
        make: (r, first) => {
          const x = first ? 0 : int(r, -3, 10);
          const conds = [`x > 0`, `x >= 0`, `x != 5`, `x < 10`, `x % 2 == 0`];
          const evalC = (c: string) => {
            switch (c) {
              case "x > 0":
                return x > 0;
              case "x >= 0":
                return x >= 0;
              case "x != 5":
                return x !== 5;
              case "x < 10":
                return x < 10;
              default:
                return x % 2 === 0;
            }
          };
          const failing = conds.filter((c) => !evalC(c));
          const passing = conds.filter((c) => evalC(c));
          if (!failing.length || passing.length < 3) {
            return {
              kind: "choice" as const,
              title: "assert geçer mi?",
              prompt: `int x = ${x}; için assert(x < 10) ne yapar?`,
              code: [],
              questions: [
                choice(
                  r,
                  "Sonuç",
                  x < 10 ? "Hiçbir şey; program sürer" : "Programı durdurur",
                  {
                    [x < 10
                      ? "Programı durdurur"
                      : "Hiçbir şey; program sürer"]:
                      `${x} < 10 ${x < 10 ? "doğru" : "yanlış"}.`,
                    "Derleme hatası verir":
                      "assert çalışma sırasında denetlenir.",
                  },
                ),
              ],
              hints: ["Koşulu x yerine değeri koyarak hesapla."],
              solution: [
                `${x} < 10 ${x < 10 ? "doğrudur; assert sessiz kalır" : "yanlıştır; program durur"}.`,
              ],
            };
          }
          const f = pick(r, failing);
          return {
            kind: "choice" as const,
            title: "Hangisi durdurur?",
            prompt: `int x = ${x}; tanımından sonra hangi assert programı durdurur?`,
            code: [],
            questions: [
              choice(
                r,
                "assert",
                `assert(${f})`,
                Object.fromEntries(
                  passing
                    .slice(0, 3)
                    .map((p) => [
                      `assert(${p})`,
                      `${p} x = ${x} için doğrudur; assert sessiz kalır.`,
                    ]),
                ),
              ),
            ],
            hints: ["assert, koşul yanlışken durdurur."],
            solution: [`${f} x = ${x} için yanlıştır.`],
          };
        },
      },
      {
        name: "sınama tablosu",
        make: (r) => {
          const lim = pick(r, [50, 60, 70]);
          const xs = [lim - 1, lim, lim + 1, int(r, 0, 100)];
          const strict = r() < 0.5;
          const res = xs.map((x) => (strict ? x > lim : x >= lim));
          const exp = xs.map((x) => x >= lim);
          const outs = xs.map(
            (x, i) => `${x}: ${res[i] === exp[i] ? "GECTI" : "KALDI"}`,
          );
          return output(
            "Sınır sınaması",
            fprog(
              [
                "bool gectiMi(int puan) {",
                `    return puan ${strict ? ">" : ">="} ${lim};`,
                "}",
              ],
              [
                `int girdi[4] = {${xs.join(", ")}};`,
                `bool beklenen[4] = {${exp.join(", ")}};`,
                "for (int i = 0; i < 4; i++) {",
                "    bool g = gectiMi(girdi[i]);",
                '    std::cout << girdi[i] << ": " << (g == beklenen[i] ? "GECTI" : "KALDI") << "\\n";',
                "}",
              ],
            ),
            outs,
            [
              `Kural: ${lim} ve üstü geçer. Fonksiyon ${strict ? `> kullandığı için tam ${lim} yanlış değerlendirilir` : "doğru (>=) yazılmış"}.`,
            ],
            ["Her girdi için fonksiyonun sonucunu beklenenle karşılaştır."],
          );
        },
      },
      {
        name: "NDEBUG",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Program /DNDEBUG ile derlenirse assert(x > 0) satırı ne yapar?",
              a: "Hiçbir şey; satır koddan çıkarılır",
              w: {
                "Her zaman programı durdurur": "NDEBUG assert'leri kapatır.",
                "Derleme hatası verir": "assert boş bir ifadeye dönüşür.",
                "Yalnız uyarı yazar": "Hiçbir denetim yapılmaz.",
              },
            },
            {
              p: "assert(++sayac < 10); satırının sorunu nedir?",
              a: "NDEBUG tanımlıyken ++sayac hiç çalışmaz",
              w: {
                "Hiçbir sorun yoktur":
                  "Release derlemesinde sayac artmaz; program farklı davranır.",
                "assert yalnız sabitlerle kullanılabilir":
                  "Değişkenler kullanılabilir; sorun yan etkidir.",
                "++ assert içinde derlenmez":
                  "Derlenir; sorun Release'te ortaya çıkar.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "assert ve NDEBUG",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["NDEBUG tanımlıyken assert ne olur?"],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("orta-sinama", 1, "Orta", [
      {
        name: "iyi girdiler",
        make: (r) => {
          const lim = int(r, 10, 90);
          const ctx = pick(r, ["yaş", "puan", "sıcaklık", "stok"]);
          return {
            kind: "choice",
            title: "Sınır değerleri",
            prompt: `Kural: ${ctx} ${lim} ve üstüyse "uygun". Bu kuralı en iyi sınayan girdi kümesi hangisi?`,
            code: [],
            questions: [
              choice(r, "Girdiler", `${lim - 1}, ${lim}, ${lim + 1}`, {
                [`${lim - 20}, ${lim + 20}`]:
                  "Sınırdan uzak değerler < ile <= karışıklığını göstermez.",
                [`${lim + 1}, ${lim + 2}, ${lim + 3}`]:
                  "Hepsi kuralın aynı tarafında; sınır hiç sınanmıyor.",
                [`${lim}`]: "Tek değer; hemen altı ve üstü de sınanmalı.",
              }),
            ],
            hints: ["Sınırın kendisi, hemen altı ve hemen üstü."],
            solution: [
              `${lim - 1} (uygun değil), ${lim} (uygun), ${lim + 1} (uygun): > / >= hatası hemen görülür.`,
            ],
          };
        },
      },
      {
        name: "kaç sınama geçer",
        make: (r) => {
          const xs = Array.from({ length: 5 }, () => int(r, -5, 5));
          const bug = (a: number) => a * a - 1;
          const ok = (a: number) => a * a;
          const pass = xs.filter((x) => bug(x) === ok(x)).length;
          return {
            kind: "predict",
            title: "Gözlenen ve beklenen",
            prompt:
              "kare fonksiyonunda bir hata var. Döngüden sonra gecen kaç olur?",
            code: fprog(
              ["int kare(int x) {", "    return x * x - 1;", "}"],
              [
                `int girdi[5] = {${xs.join(", ")}};`,
                "int gecen = 0;",
                "for (int i = 0; i < 5; i++) {",
                "    if (kare(girdi[i]) == girdi[i] * girdi[i]) {",
                "        gecen++;",
                "    }",
                "}",
              ],
            ),
            fields: [
              { key: "gecen", label: "gecen", answer: pass, format: "signed" },
            ],
            traps: [{ values: { gecen: 5 } }].map((t) => ({
              ...t,
              message:
                "Fonksiyon her zaman 1 eksik döndürüyor; hiçbir girdide doğru değildir.",
            })),
            hints: ["kare(x) ile x * x her zaman 1 farklıdır."],
            solution: [
              "Hiçbir sınama geçmez: gecen = 0. Hata her girdide görünür, bu yüzden kolayca yakalanır.",
            ],
          };
        },
      },
      {
        name: "assert yaz",
        make: (r) => {
          const xs = Array.from({ length: 4 }, () => int(r, 1, 20));
          const t = xs.reduce((a, b) => a + b, 0);
          return {
            kind: "fill",
            title: "Varsayımı yaz",
            prompt: `Toplamın ${t} olduğunu assert ile denetle (koşul doğruysa program sürer).`,
            code: prog(
              [
                `int d[4] = {${xs.join(", ")}};`,
                "int toplam = 0;",
                "for (int i = 0; i < 4; i++) {",
                "    toplam += d[i];",
                "}",
                "assert(___);",
                'std::cout << "Toplam dogru: " << toplam << "\\n";',
              ],
              ["#include <cassert>", "#include <iostream>"],
            ),
            accept: [[`toplam == ${t}`, `${t} == toplam`, `toplam==${t}`]],
            answer: [`toplam == ${t}`],
            expected: [`Toplam dogru: ${t}`],
            traps: [
              {
                blank: 0,
                values: [`toplam = ${t}`],
                message: "= atamadır; karşılaştırma için == gerekir.",
              },
            ],
            hints: ["Karşılaştırma işleci =="],
            solution: [
              `assert(toplam == ${t}) koşul doğru olduğu için sessiz kalır.`,
            ],
          };
        },
      },
    ]),
    generator("zor-sinama", 1, "Zor", [
      {
        name: "artık yıl",
        make: (r) => {
          const years = [2024, 1900, 2000, 2023];
          const exp = years.map(
            (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0,
          );
          const bug = pick(r, ["y % 4 == 0", "y % 4 == 0 && y % 100 != 0"]);
          const got = years.map((y) =>
            bug === "y % 4 == 0" ? y % 4 === 0 : y % 4 === 0 && y % 100 !== 0,
          );
          return output(
            "Hangi sınama kalır?",
            fprog(
              ["bool artikMi(int y) {", `    return ${bug};`, "}"],
              [
                `int yil[4] = {${years.join(", ")}};`,
                `bool beklenen[4] = {${exp.join(", ")}};`,
                "for (int i = 0; i < 4; i++) {",
                "    if (artikMi(yil[i]) != beklenen[i]) {",
                '        std::cout << "KALDI " << yil[i] << "\\n";',
                "    }",
                "}",
                'std::cout << "bitti\\n";',
              ],
            ),
            [
              ...years
                .filter((_, i) => got[i] !== exp[i])
                .map((y) => `KALDI ${y}`),
              "bitti",
            ],
            [
              "Kural: 4'e bölünen yıllar artıktır; 100'e bölünenler değildir; 400'e bölünenler yine artıktır.",
              bug === "y % 4 == 0"
                ? "Fonksiyon 100 ve 400 kuralını bilmiyor: 1900 yanlış."
                : "Fonksiyon 400 kuralını bilmiyor: 2000 yanlış.",
            ],
            ["Her yıl için fonksiyonun sonucunu kurala göre denetle."],
          );
        },
      },
      {
        name: "hatanın yeri",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "indirim(fiyat) fonksiyonu 99 için doğru, 100 için yanlış, 101 için doğru sonuç veriyor. En olası neden?",
              a: "100 sınırındaki koşulda > ile >= karışmış",
              w: {
                "Fonksiyon her girdide yanlış": "99 ve 101 doğru çıktı.",
                "Tamsayı taşması": "Bu kadar küçük değerlerde taşma olmaz.",
                "Derleyici hatası":
                  "Derleyici hataları böyle tek bir girdide görünmez.",
              },
            },
            {
              p: "ortalama fonksiyonu {2, 4} için 3, {2, 3} için 2 veriyor (beklenen 2.5). En olası neden?",
              a: "Tamsayı bölmesi: kesir atılıyor",
              w: {
                "Toplama yanlış": "{2, 4} için sonuç doğru; toplama çalışıyor.",
                "Dizi sınır dışı erişim":
                  "Sonuçlar tutarlı; belirtisi bu değil.",
                "assert devre dışı": "assert sonucu değiştirmez.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Sınamadan tanıya",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Neden", q.a, q.w)],
            hints: [
              "Hangi girdiler doğru, hangileri yanlış? Aralarındaki fark ne?",
            ],
            solution: [q.a],
          };
        },
      },
      {
        name: "boş liste",
        make: (r) => {
          const n = pick(r, [0, int(r, 1, 4)]);
          const xs = Array.from({ length: n }, () => int(r, 1, 9));
          const t = xs.reduce((a, b) => a + b, 0);
          return output(
            "Uç durum: eleman yok",
            fprog(
              [
                "double ortalama(const int d[], int adet) {",
                "    if (adet == 0) {",
                "        return 0.0;",
                "    }",
                "    int toplam = 0;",
                "    for (int i = 0; i < adet; i++) {",
                "        toplam += d[i];",
                "    }",
                "    return static_cast<double>(toplam) / adet;",
                "}",
              ],
              [
                `int d[5] = {${xs.join(", ")}};`,
                `std::cout << ortalama(d, ${n}) << "\\n";`,
              ],
            ),
            [n === 0 ? "0" : `${Number((t / n).toPrecision(6))}`],
            [
              n === 0
                ? "adet = 0 için fonksiyon sıfıra bölmeden 0.0 döndürür; bu uç durum ayrıca sınanmalıdır."
                : `toplam ${t}, adet ${n}: ${Number((t / n).toPrecision(6))}.`,
            ],
            ["adet 0 mı?"],
          );
        },
      },
    ]),
  ],
  sources: [
    ref("error/assert", "assert"),
    ref("language/static_assert", "static_assert"),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [derleyiciIletileri.id]: derleyiciIletileri,
  [hataAyiklayici.id]: hataAyiklayici,
  [assertTest.id]: assertTest,
};
