/**
 * C03 İşlemler (0.7.1): aritmetik, tür dönüşümleri, öncelik ve değerlendirme sırası.
 * Tanımsız davranış örnekleri çalıştırılmaz ve çıktıları verilmez; yalnız neden tanımsız oldukları anlatılır.
 */
import type { LessonContent } from "../types.ts";
import { generator, int } from "../types.ts";
import { choice, core, iso, prog, ref } from "./common.ts";

/* ---------------- Ders 10: Aritmetik işlemler ---------------- */

const ARIT_TRACE = prog([
  "int fiyat = 37;",
  "int odenen = 50;",
  "int ustu = odenen - fiyat;",
  "int onluk = ustu / 10;",
  "int birlik = ustu % 10;",
  'std::cout << onluk << " onluk, " << birlik << " birlik\\n";',
]);

const aritmetik: LessonContent = {
  id: "cpp.c03-aritmetik",
  topic: "cpp.C03.aritmetik",
  why: "Programların büyük bölümü bir şey hesaplar: toplam, ortalama, kalan süre, para üstü. Aritmetik işleçlerin C++'taki kurallarını bilmek, özellikle tamsayı bölmesinde, doğru sonucun ön koşuludur.",
  use: "Fatura ve stok hesapları, saat ve tarih dönüşümleri, oyunlarda puan ve konum güncellemeleri, bir sayının tek mi çift mi olduğunu anlamak gibi işler bu işleçlerle yapılır.",
  intro: [
    {
      heading: "Dört işlem",
      paragraphs: [
        "C++'ta toplama +, çıkarma -, çarpma * ve bölme / ile yapılır. İki tamsayıyla yapılan işlemin sonucu da tamsayıdır; iki işlenenden biri double ise sonuç double olur.",
      ],
      code: prog([
        'std::cout << 7 + 2 << " " << 7 - 2 << " " << 7 * 2 << "\\n";',
        'std::cout << 7 / 2 << " " << 7.0 / 2 << "\\n";',
      ]),
      output: ["9 5 14", "3 3.5"],
    },
    {
      heading: "Tamsayı bölmesi",
      paragraphs: [
        "İki tamsayı bölündüğünde sonuçtaki kesir atılır: 7 / 2 sonucu 3'tür, 3.5 değil. Atma işlemi sıfıra doğru yapılır (C++11'den beri standart): -7 / 2 sonucu -3'tür.",
        "Ondalıklı sonuç istiyorsan işlenenlerden en az birinin double olması gerekir: 7.0 / 2 ya da 7 / 2.0. Değişkenlerle çalışırken bunun nasıl yapılacağını tür dönüşümleri dersinde göreceğiz.",
      ],
    },
    {
      heading: "Kalan: %",
      paragraphs: [
        "% işleci (mod) tamsayı bölmesinden kalanı verir: 7 % 3 sonucu 1'dir. Yalnız tamsayılarla kullanılır; double ile kullanmak derleme hatasıdır.",
        "Kalanın işareti bölünenin işaretiyle aynıdır: -7 % 3 sonucu -1'dir. Her zaman (a / b) * b + a % b == a eşitliği sağlanır.",
        "Kalan çok kullanışlıdır: n % 2 sıfırsa n çifttir; n % 10 bir sayının son basamağını verir; toplam saniye % 60 dakikadan artan saniyeyi verir.",
      ],
      code: prog([
        'std::cout << 7 % 3 << " " << -7 % 3 << " " << 7 % -3 << "\\n";',
        'std::cout << -7 / 2 << " " << 1234 % 10 << "\\n";',
      ]),
      output: ["1 -1 1", "-3 4"],
    },
    {
      heading: "Bileşik atama",
      paragraphs: [
        "x = x + 5; yerine kısaca x += 5; yazılabilir. Aynı kısaltma -=, *=, /= ve %= için de vardır. Bunlara bileşik atama (compound assignment) denir.",
        "Aşağıdaki örnekte x sırayla 15, 30, 26, 8 (26 / 3 tamsayı bölmesi) ve 0 (8 % 4) olur.",
      ],
      code: prog([
        "int x = 10;",
        "x += 5;",
        "x *= 2;",
        "x -= 4;",
        "x /= 3;",
        "x %= 4;",
        'std::cout << x << "\\n";',
      ]),
      output: ["0"],
    },
    {
      heading: "Artırma ve azaltma",
      paragraphs: [
        "++x ve x++ ikisi de x'i 1 artırır; --x ve x-- 1 azaltır. Tek başına bir deyim olarak yazıldıklarında (x++;) aralarında fark yoktur.",
        "Bir ifadenin içinde kullanıldıklarında fark ortaya çıkar: önek (prefix) ++x önce artırır, sonra yeni değeri verir; sonek (postfix) x++ eski değeri verir, sonra artırır. Karışıklığı önlemek için başlangıçta ++ ve -- işleçlerini tek başına deyim olarak kullan.",
      ],
      code: prog([
        "int a = 5;",
        "int b = a++;",
        "int c = ++a;",
        'std::cout << a << " " << b << " " << c << "\\n";',
      ]),
      output: ["7 5 7"],
    },
  ],
  details: [
    {
      heading: "Sıfıra bölme",
      paragraphs: [
        "Bir tamsayıyı sıfıra bölmek ya da % 0 almak tanımsız davranıştır. Windows'ta program çoğu zaman bir hata iletisiyle kapanır, ama standart hiçbir sonucu güvenceye almaz. Bölen kullanıcıdan geliyorsa bölmeden önce sıfır olup olmadığı denetlenmelidir (karar yapıları dersinde).",
        "double ile 0.0'a bölmek yaygın sistemlerde (IEEE 754 kuralları) sonsuz (inf) ya da tanımsız sayı (nan) üretir; bu da çoğu zaman bir hatanın işaretidir.",
      ],
    },
    {
      heading: "Taşma",
      paragraphs: [
        "İşlemin sonucu türün aralığını aşarsa işaretli tamsayılarda tanımsız davranış oluşur. 32 bitlik int ile 50000 * 50000 sonucu sığmaz. Böyle değerlerde işlenenlerden birini long long yap: 50000LL * 50000.",
      ],
      code: prog([
        "long long buyuk = 50000LL * 50000;",
        'std::cout << buyuk << "\\n";',
      ]),
      output: ["2500000000"],
    },
    {
      heading: "Tekli eksi ve artı",
      paragraphs: [
        "-x, x'in işaretini değiştirir; +x değeri olduğu gibi verir. 5 - -3 geçerli bir ifadedir ve 8 sonucunu verir; okunurluk için 5 - (-3) yazmak daha iyidir.",
      ],
    },
    {
      heading: "Ondalıklı işlemlerde küçük farklar",
      paragraphs: [
        "double ile yapılan işlemler küçük yuvarlama farkları içerebilir: 0.1 * 3 tam olarak 0.3 değildir. Ekranda varsayılan 6 anlamlı basamakla 0.3 görünür, ama karşılaştırmalarda fark ortaya çıkabilir.",
      ],
    },
  ],
  trace: {
    code: ARIT_TRACE,
    vars: ["fiyat", "odenen", "ustu", "onluk", "birlik"],
    steps: [
      {
        line: null,
        vars: {},
        out: [],
        note: "37 TL'lik ürün için 50 TL ödeniyor; para üstü onluk ve birlik olarak hesaplanacak.",
      },
      { line: 3, vars: { fiyat: "37" }, out: [], note: "fiyat = 37." },
      {
        line: 4,
        vars: { fiyat: "37", odenen: "50" },
        out: [],
        note: "odenen = 50.",
      },
      {
        line: 5,
        vars: { fiyat: "37", odenen: "50", ustu: "13" },
        out: [],
        note: "ustu = 50 - 37 = 13.",
      },
      {
        line: 6,
        vars: { fiyat: "37", odenen: "50", ustu: "13", onluk: "1" },
        out: [],
        note: "13 / 10 tamsayı bölmesidir: 1.3 değil 1. Kesir atıldı.",
      },
      {
        line: 7,
        vars: {
          fiyat: "37",
          odenen: "50",
          ustu: "13",
          onluk: "1",
          birlik: "3",
        },
        out: [],
        note: "13 % 10 = 3: onluk ayrıldıktan sonra kalan.",
      },
      {
        line: 8,
        vars: {
          fiyat: "37",
          odenen: "50",
          ustu: "13",
          onluk: "1",
          birlik: "3",
        },
        out: ["1 onluk, 3 birlik"],
        note: "Sonuç yazıldı.",
      },
      {
        line: 9,
        vars: {
          fiyat: "37",
          odenen: "50",
          ustu: "13",
          onluk: "1",
          birlik: "3",
        },
        out: ["1 onluk, 3 birlik"],
        note: "Program bitti.",
      },
    ],
  },
  terms: [
    {
      tr: "İşleç",
      en: "operator",
      meaning: "Bir işlem yapan simge (+, -, *, /, %).",
    },
    {
      tr: "İşlenen",
      en: "operand",
      meaning: "İşlecin üzerinde çalıştığı değer.",
    },
    {
      tr: "Tamsayı bölmesi",
      en: "integer division",
      meaning: "İki tamsayının bölümü; kesir sıfıra doğru atılır.",
    },
    {
      tr: "Kalan",
      en: "remainder, modulo",
      meaning: "% işlecinin sonucu; tamsayı bölmesinden artan.",
    },
    {
      tr: "Bileşik atama",
      en: "compound assignment",
      meaning: "x += 5 gibi işlem ve atamayı birleştiren yazım.",
    },
    {
      tr: "Önek ve sonek artırma",
      en: "prefix and postfix increment",
      meaning:
        "++x önce artırıp yeni değeri, x++ eski değeri verip sonra artırır.",
    },
  ],
  mistakes: [
    {
      mistake: "Tamsayı bölmesinde ondalıklı sonuç beklemek",
      why: "İki int'in bölümü int'tir; kesir atılır.",
      fix: "İşlenenlerden birini double yap: toplam / 2.0.",
    },
    {
      mistake: "% işlecini double ile kullanmak",
      why: "% yalnız tamsayı türleri için tanımlıdır; derleme hatası verir.",
      fix: "Ondalıklı kalan gerekiyorsa <cmath> içindeki std::fmod kullanılır.",
    },
    {
      mistake: "Böleni denetlemeden bölmek",
      why: "Tamsayının sıfıra bölünmesi tanımsız davranıştır.",
      fix: "Bölen kullanıcıdan geliyorsa önce sıfır olup olmadığını denetle.",
    },
    {
      mistake: "++ işlecini ifadenin içinde kullanıp sırayı karıştırmak",
      why: "x++ eski değeri, ++x yeni değeri verir; aynı ifadede aynı değişkeni iki kez değiştirmek tanımsız olabilir.",
      fix: "++ ve -- işleçlerini tek başına deyim olarak yaz.",
    },
  ],
  realWorld: [
    "Saat uygulamaları toplam saniyeyi / ve % ile saat, dakika ve saniyeye ayırır: 3725 saniye = 1 saat, 2 dakika, 5 saniye.",
    "Kasalar para üstünü banknot ve bozukluklara aynı yöntemle ayırır: önce büyük birime böl, kalanla küçük birime devam et.",
    "Bir tablonun satırlarını sırayla iki renkle boyamak için satır numarasının % 2 değeri kullanılır.",
  ],
  exercises: [
    generator("kolay-bolme", 1, "Kolay", [
      {
        name: "bölüm ve kalan",
        make: (r, first) => {
          const a = first ? 17 : int(r, 10, 99);
          const b = first ? 5 : int(r, 2, 9);
          return {
            kind: "predict",
            title: "Bölüm ve kalan",
            prompt: "Program bittiğinde bolum ve kalan kaç olur?",
            code: prog([
              `int a = ${a};`,
              `int b = ${b};`,
              "int bolum = a / b;",
              "int kalan = a % b;",
              'std::cout << bolum << " " << kalan << "\\n";',
            ]),
            fields: [
              {
                key: "bolum",
                label: "bolum",
                answer: Math.trunc(a / b),
                format: "signed",
              },
              { key: "kalan", label: "kalan", answer: a % b, format: "signed" },
            ],
            traps: [],
            hints: [
              "Tamsayı bölmesinde kesir atılır; kalan, bölüm × bölen çıkarıldıktan sonra artandır.",
            ],
            solution: [
              `${a} / ${b} = ${Math.trunc(a / b)} (kesir atıldı).`,
              `${a} % ${b} = ${a} - ${Math.trunc(a / b)} * ${b} = ${a % b}.`,
            ],
          };
        },
      },
      {
        name: "negatif bölme",
        make: (r) => {
          const a = int(r, 7, 49);
          const b = int(r, 2, 6);
          const q = Math.trunc(-a / b);
          const m = -a % b;
          return {
            kind: "predict",
            title: "Eksi sayıyla bölme",
            prompt: "Program bittiğinde q ve m kaç olur?",
            code: prog([
              `int a = -${a};`,
              `int b = ${b};`,
              "int q = a / b;",
              "int m = a % b;",
              'std::cout << q << " " << m << "\\n";',
            ]),
            fields: [
              { key: "q", label: "q", answer: q, format: "signed" },
              {
                key: "m",
                label: "m",
                answer: m === 0 ? 0 : m,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { q: Math.floor(-a / b) },
                message:
                  "C++ bölmede kesri sıfıra doğru atar; aşağı yuvarlamaz.",
              },
            ],
            hints: [
              "Kesir sıfıra doğru atılır; kalanın işareti bölünenin işaretidir.",
            ],
            solution: [
              `-${a} / ${b} = ${(-a / b).toFixed(2)}…; sıfıra doğru atınca ${q}.`,
              `Kalan: -${a} - (${q} * ${b}) = ${m === 0 ? 0 : m}. İşareti bölünen gibi eksidir (ya da 0).`,
            ],
          };
        },
      },
      {
        name: "ondalıklı bölme",
        make: (r) => {
          const a = int(r, 3, 49) * 2 + 1;
          const half = a / 2;
          return {
            kind: "predict",
            title: "Hangi bölme?",
            prompt: "Program bittiğinde d ve e kaç olur?",
            code: prog([
              `int a = ${a};`,
              "double d = a / 2;",
              "double e = a / 2.0;",
              'std::cout << d << " " << e << "\\n";',
            ]),
            fields: [
              {
                key: "d",
                label: "d",
                answer: Math.trunc(half),
                format: "real",
              },
              { key: "e", label: "e", answer: half, format: "real" },
            ],
            traps: [
              {
                values: { d: half },
                message:
                  "a / 2 iki tamsayının bölümüdür; kesir atılır. Sonucun double değişkene yazılması bunu değiştirmez.",
              },
            ],
            hints: [
              "Bölmenin türünü işlenenler belirler, sonucun yazıldığı değişken değil.",
            ],
            solution: [
              `a / 2: iki int bölünür, sonuç ${Math.trunc(half)}; sonra double'a çevrilir.`,
              `a / 2.0: 2.0 double olduğu için bölme ondalıklı yapılır: ${half}.`,
            ],
          };
        },
      },
    ]),
    generator("orta-problem", 1, "Orta", [
      {
        name: "saniye",
        make: (r, first) => {
          const s = first ? 135 : int(r, 61, 3599);
          return {
            kind: "output",
            title: "Saniyeyi dakikaya çevir",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int toplam = ${s};`,
              "int dk = toplam / 60;",
              "int sn = toplam % 60;",
              'std::cout << dk << " dk " << sn << " sn\\n";',
            ]),
            expected: [`${Math.trunc(s / 60)} dk ${s % 60} sn`],
            traps: [],
            hints: ["Bölüm dakikayı, kalan saniyeyi verir."],
            solution: [
              `${s} / 60 = ${Math.trunc(s / 60)}, ${s} % 60 = ${s % 60}.`,
            ],
          };
        },
      },
      {
        name: "ortalama tuzağı",
        make: (r) => {
          const xs = [int(r, 40, 100), int(r, 40, 100), int(r, 40, 100)];
          let sum = xs.reduce((a, b) => a + b, 0);
          if (sum % 3 === 0) {
            xs[0] = (xs[0] as number) + 1;
            sum += 1;
          }
          return {
            kind: "output",
            title: "Not ortalaması",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int n1 = ${xs[0]};`,
              `int n2 = ${xs[1]};`,
              `int n3 = ${xs[2]};`,
              "int ort = (n1 + n2 + n3) / 3;",
              'std::cout << "Ortalama: " << ort << "\\n";',
            ]),
            expected: [`Ortalama: ${Math.trunc(sum / 3)}`],
            traps: [
              {
                output: [`Ortalama: ${Math.round((sum / 3) * 100) / 100}`],
                message:
                  "ort bir int ve bölme iki tamsayı arasında; kesir atılır.",
              },
            ],
            hints: ["Toplamı bul, 3'e tamsayı bölmesiyle böl."],
            solution: [
              `Toplam ${sum}. ${sum} / 3 tamsayı bölmesiyle ${Math.trunc(sum / 3)} olur; gerçek ortalama ${(sum / 3).toFixed(2)}… olduğu hâlde kesir kaybolur.`,
            ],
          };
        },
      },
      {
        name: "basamaklar",
        make: (r) => {
          const n = int(r, 100, 999);
          return {
            kind: "output",
            title: "Basamaklara ayır",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int n = ${n};`,
              "int yuzler = n / 100;",
              "int onlar = n / 10 % 10;",
              "int birler = n % 10;",
              'std::cout << yuzler << " " << onlar << " " << birler << "\\n";',
            ]),
            expected: [
              `${Math.trunc(n / 100)} ${Math.trunc(n / 10) % 10} ${n % 10}`,
            ],
            traps: [],
            hints: [
              "n / 10 % 10: önce 10'a böl, sonra kalanı al (soldan sağa).",
            ],
            solution: [
              `${n} / 100 = ${Math.trunc(n / 100)}.`,
              `${n} / 10 = ${Math.trunc(n / 10)}, ${Math.trunc(n / 10)} % 10 = ${Math.trunc(n / 10) % 10}.`,
              `${n} % 10 = ${n % 10}.`,
            ],
          };
        },
      },
    ]),
    generator("zor-atama", 1, "Zor", [
      {
        name: "bileşik atama zinciri",
        make: (r, first) => {
          const p = first ? 10 : int(r, 2, 30);
          const q = first ? 5 : int(r, 1, 9);
          let x = p + q;
          x *= 2;
          x -= Math.trunc(x / 4);
          const before = x;
          x %= 7;
          return {
            kind: "predict",
            title: "Bileşik atamaları izle",
            prompt: "Program bittiğinde x kaç olur?",
            code: prog([
              `int x = ${p};`,
              `x += ${q};`,
              "x *= 2;",
              "x -= x / 4;",
              "x %= 7;",
              'std::cout << x << "\\n";',
            ]),
            fields: [{ key: "x", label: "x", answer: x, format: "signed" }],
            traps: [
              {
                values: { x: before },
                message: "Son satır x %= 7; kalanı alıp x'e yazar.",
              },
            ],
            hints: [
              "x -= x / 4; satırında sağ taraf x'in o anki değeriyle hesaplanır.",
            ],
            solution: [
              `${p} + ${q} = ${p + q}; * 2 = ${(p + q) * 2}; ${(p + q) * 2} - ${(p + q) * 2} / 4 = ${(p + q) * 2} - ${Math.trunc(((p + q) * 2) / 4)} = ${before}; ${before} % 7 = ${x}.`,
            ],
          };
        },
      },
      {
        name: "önek ve sonek",
        make: (r) => {
          const p = int(r, 1, 20);
          return {
            kind: "predict",
            title: "++ nerede?",
            prompt: "Program bittiğinde a, b ve c kaç olur?",
            code: prog([
              `int a = ${p};`,
              "int b = a++;",
              "int c = ++a;",
              'std::cout << a << " " << b << " " << c << "\\n";',
            ]),
            fields: [
              { key: "a", label: "a", answer: p + 2, format: "signed" },
              { key: "b", label: "b", answer: p, format: "signed" },
              { key: "c", label: "c", answer: p + 2, format: "signed" },
            ],
            traps: [
              {
                values: { b: p + 1 },
                message:
                  "a++ (sonek) önce eski değeri verir, sonra artırır; b eski değeri alır.",
              },
            ],
            hints: [
              "Sonek eski değeri, önek yeni değeri verir. Her iki satır da a'yı artırır.",
            ],
            solution: [
              `b = a++: b = ${p}, a = ${p + 1}.`,
              `c = ++a: önce a = ${p + 2}, sonra c = ${p + 2}.`,
            ],
          };
        },
      },
      {
        name: "kalanla döngüsel sayı",
        make: (r) => {
          const now = int(r, 0, 6);
          const add = int(r, 3, 40);
          const days = [
            "Pazartesi",
            "Salı",
            "Çarşamba",
            "Perşembe",
            "Cuma",
            "Cumartesi",
            "Pazar",
          ];
          const res = (now + add) % 7;
          return {
            kind: "predict",
            title: "Haftanın günü",
            prompt: `Günler 0 = Pazartesi … 6 = Pazar diye numaralanıyor. Bugün ${days[now]} (${now}). ${add} gün sonra hangi gün olur? Program bittiğinde gun kaç olur?`,
            code: prog([
              `int bugun = ${now};`,
              `int eklenen = ${add};`,
              "int gun = (bugun + eklenen) % 7;",
              'std::cout << gun << "\\n";',
            ]),
            fields: [
              { key: "gun", label: "gun", answer: res, format: "signed" },
            ],
            traps: [
              {
                values: { gun: now + add },
                message: "% 7 sonucu 0–6 arasına getirir; hafta başa sarar.",
              },
            ],
            hints: ["Önce topla, sonra 7'ye bölümünden kalanı al."],
            solution: [
              `(${now} + ${add}) % 7 = ${now + add} % 7 = ${res}: ${days[res]}.`,
            ],
          };
        },
      },
    ]),
  ],
  labLater: [
    "Kullanıcıdan alınan toplam saniyeyi saat, dakika ve saniyeye ayıran programı yaz.",
    "Bir tamsayıyı sıfıra bölen programı derleyip Windows'taki davranışını gözlemle (tanımsız davranış: başka sistemde farklı olabilir).",
  ],
  sources: [
    ref("language/operator_arithmetic", "Aritmetik işleçler"),
    ref("language/operator_incdec", "Artırma ve azaltma"),
    ref("language/operator_assignment", "Atama işleçleri"),
    iso("[expr.mul]", "Çarpma işleçleri"),
    core("ES.105", "Tamsayıyı sıfıra bölme"),
  ],
};

/* ---------------- Ders 11: Tür dönüşümleri ---------------- */

const CONV_TRACE = prog([
  "int toplam = 17;",
  "int adet = 4;",
  "double yanlis = toplam / adet;",
  "double dogru = static_cast<double>(toplam) / adet;",
  "int tam = static_cast<int>(dogru);",
  'std::cout << yanlis << " " << dogru << " " << tam << "\\n";',
]);

const turDonusumleri: LessonContent = {
  id: "cpp.c03-tur-donusumleri",
  topic: "cpp.C03.tur-donusumleri",
  why: "Farklı türdeki değerler aynı işlemde buluştuğunda C++ birini diğerine çevirir. Bu dönüşümleri bilmezsen ortalama yanlış çıkar, kesirler kaybolur ya da karşılaştırmalar beklenmedik sonuç verir.",
  use: "Ortalama, yüzde ve oran hesaplarında, sensörden gelen ondalıklı değeri tamsayı göstergeye yazarken ve farklı kütüphanelerin türlerini birleştirirken dönüşüm yapılır.",
  intro: [
    {
      heading: "Örtük dönüşüm",
      paragraphs: [
        "Örtük dönüşüm (implicit conversion), derleyicinin sen istemeden yaptığı dönüşümdür. Bir işlemde int ile double buluşursa int, double'a çevrilir ve sonuç double olur. Buna olağan aritmetik dönüşümler (usual arithmetic conversions) denir.",
        "Dönüşüm işlem işlem yapılır. 5 / 2 * 2.0 ifadesinde önce 5 / 2 iki int arasında hesaplanır (2), sonra 2 * 2.0 = 4.0 olur. 5 / 2.0 * 2 ifadesinde ise ilk bölme ondalıklıdır ve sonuç 5'tir.",
      ],
      code: prog([
        'std::cout << 5 / 2 * 2.0 << " " << 5 / 2.0 * 2 << "\\n";',
        'std::cout << 3 + 0.5 << " " << \'A\' + 1 << "\\n";',
      ]),
      output: ["4 5", "3.5 66"],
    },
    {
      heading: "Ondalıklıdan tamsayıya",
      paragraphs: [
        "Bir double değeri int'e atanırken kesir sıfıra doğru atılır: 7.9 → 7, -7.9 → -7. Yuvarlama yapılmaz. Derleyici bu satır için genellikle bir uyarı verir, çünkü bilgi kaybolur.",
        "double değeri int'in aralığına sığmıyorsa (ör. 3e10) dönüşüm tanımsız davranıştır.",
      ],
      code: prog([
        "int a = 7.9;",
        "int b = -7.9;",
        'std::cout << a << " " << b << "\\n";',
      ]),
      output: ["7 -7"],
    },
    {
      heading: "static_cast ile açık dönüşüm",
      paragraphs: [
        'static_cast<hedef_tür>(değer), dönüşümü açıkça yazmanın yoludur: static_cast<double>(toplam) / adet bölmeyi ondalıklı yapar. Açık dönüşüm, okuyana "burada bilerek tür değiştiriyorum" der.',
        "Eski C tarzı (double)toplam yazımı da derlenir ama farklı türde dönüşümleri ayırt etmez ve kodda aranması zordur. C++ Core Guidelines adlandırılmış dönüşümleri önerir (ES.49).",
      ],
    },
    {
      heading: "Daraltma ve {} ile başlatma",
      paragraphs: [
        "Bilgi kaybettiren dönüşüme daraltma (narrowing conversion) denir: double'dan int'e, büyük tamsayıdan küçüğüne. = ile başlatmada daraltmaya izin verilir; {} ile başlatmada ise derleme hatasıdır.",
        "Bu yüzden {} ile başlatma güvenlidir: int a{7.9}; yanlışlıkla yazılsa derleyici durdurur. Bilerek dönüştürüyorsan static_cast yaz.",
      ],
      code: prog(["int a{7.9};", 'std::cout << a << "\\n";']),
      compileError: true,
    },
  ],
  details: [
    {
      heading: "İşaretli ile işaretsizi karşılaştırmak",
      paragraphs: [
        "int ile unsigned int karşılaştırıldığında int işaretsize çevrilir. -1 işaretsize çevrilince çok büyük bir sayı (32 bitte 4294967295) olur; bu yüzden -1 < 1u sonucu false çıkar. Derleyici /W4 ile bu satırda uyarı verir.",
        "C++20 bu sorun için <utility> başlığında std::cmp_less gibi güvenli karşılaştırma fonksiyonları getirdi: std::cmp_less(-1, 1u) doğru sonucu (true) verir.",
      ],
      code: prog(
        [
          "int a = -1;",
          "unsigned int b = 1;",
          'std::cout << (a < b) << " " << std::cmp_less(a, b) << "\\n";',
        ],
        ["#include <iostream>", "#include <utility>"],
      ),
      output: ["0 1"],
    },
    {
      heading: "Yuvarlama istiyorsan",
      paragraphs: [
        "static_cast<int> keser, yuvarlamaz. Yuvarlamak için <cmath> başlığındaki std::round kullanılır; sonucu yine double'dır. std::round yarımları sıfırdan uzağa yuvarlar: 2.5 → 3, -2.5 → -3.",
      ],
      code: prog(
        [
          'std::cout << std::round(2.5) << " " << std::round(-2.5) << " " << static_cast<int>(2.9) << "\\n";',
        ],
        ["#include <cmath>", "#include <iostream>"],
      ),
      output: ["3 -3 2"],
    },
    {
      heading: "Kayan nokta ve kesme birlikte",
      paragraphs: [
        "19.99 * 100 işlemi ikilik tabanda tam 1999 değil, ona çok yakın ama biraz küçük bir değer üretir. static_cast<int> keserek 1998 verir. Para gibi kesin olması gereken değerleri tamsayı kuruş olarak saklamak ya da kesmeden önce yuvarlamak bu yüzden önemlidir.",
      ],
      code: prog(
        [
          "double fiyat = 19.99;",
          'std::cout << static_cast<int>(fiyat * 100) << " " << std::lround(fiyat * 100) << "\\n";',
        ],
        ["#include <cmath>", "#include <iostream>"],
      ),
      output: ["1998 1999"],
    },
    {
      heading: "char, bool ve int",
      paragraphs: [
        "char ve bool, aritmetik işlemde int'e yükseltilir (integral promotion): 'A' + 1 sonucu 66'dır ve türü int'tir. char c = 'A' + 1; yazınca 66 yeniden char'a dönüşür ve c 'B' olur.",
        "Bir sayı bool'a çevrilirken 0 false, diğer her değer true olur; bool sayıya çevrilirken true 1, false 0 olur.",
      ],
    },
  ],
  trace: {
    code: CONV_TRACE,
    vars: ["toplam", "adet", "yanlis", "dogru", "tam"],
    steps: [
      {
        line: null,
        vars: {},
        out: [],
        note: "17 puan 4 kişiye paylaştırılıyor; ortalama hesaplanacak.",
      },
      { line: 3, vars: { toplam: "17" }, out: [], note: "toplam bir int." },
      {
        line: 4,
        vars: { toplam: "17", adet: "4" },
        out: [],
        note: "adet de int.",
      },
      {
        line: 5,
        vars: { toplam: "17", adet: "4", yanlis: "4" },
        out: [],
        note: "toplam / adet iki int'in bölümüdür: 4 (kesir atıldı). Sonuç sonra double'a çevrilir ama kaybolan 0.25 geri gelmez.",
      },
      {
        line: 6,
        vars: { toplam: "17", adet: "4", yanlis: "4", dogru: "4.25" },
        out: [],
        note: "static_cast<double>(toplam) ile bölme ondalıklı yapıldı: 4.25.",
      },
      {
        line: 7,
        vars: { toplam: "17", adet: "4", yanlis: "4", dogru: "4.25", tam: "4" },
        out: [],
        note: "static_cast<int>(4.25) kesirli kısmı atar: 4. Yuvarlama değildir.",
      },
      {
        line: 8,
        vars: { toplam: "17", adet: "4", yanlis: "4", dogru: "4.25", tam: "4" },
        out: ["4 4.25 4"],
        note: "double değeri 4 olan yanlis ekrana 4 olarak yazılır.",
      },
      {
        line: 9,
        vars: { toplam: "17", adet: "4", yanlis: "4", dogru: "4.25", tam: "4" },
        out: ["4 4.25 4"],
        note: "Program bitti.",
      },
    ],
  },
  terms: [
    {
      tr: "Örtük dönüşüm",
      en: "implicit conversion",
      meaning: "Derleyicinin kendiliğinden yaptığı tür dönüşümü.",
    },
    {
      tr: "Açık dönüşüm",
      en: "explicit conversion, cast",
      meaning: "Programcının yazdığı dönüşüm; C++'ta static_cast.",
    },
    {
      tr: "Daraltma",
      en: "narrowing conversion",
      meaning: "Bilgi kaybettirebilen dönüşüm (double → int gibi).",
    },
    {
      tr: "Olağan aritmetik dönüşümler",
      en: "usual arithmetic conversions",
      meaning: "Farklı türdeki işlenenlerin ortak türe çevrilme kuralları.",
    },
    {
      tr: "Yükseltme",
      en: "promotion",
      meaning: "char ve bool gibi küçük türlerin işlemde int'e çevrilmesi.",
    },
  ],
  mistakes: [
    {
      mistake:
        "Sonucu double değişkene yazınca bölmenin ondalıklı olacağını sanmak",
      why: "Bölmenin türünü işlenenler belirler; sonuç değişkene yazılmadan önce hesaplanır.",
      fix: "Bölmeden önce işlenenlerden birini dönüştür: static_cast<double>(a) / b.",
    },
    {
      mistake: "static_cast'i yanlış yere koymak",
      why: "static_cast<double>(a / b) önce tamsayı bölmesini yapar, sonra sonucu çevirir; kesir zaten kaybolmuştur.",
      fix: "Dönüşümü bölmeden önce, işlenene uygula.",
    },
    {
      mistake: "Kesmeyi yuvarlama sanmak",
      why: "double → int dönüşümü kesri atar: 2.9 → 2.",
      fix: "Yuvarlamak için std::round ya da std::lround kullan.",
    },
    {
      mistake: "İşaretli ve işaretsiz değerleri karşılaştırmak",
      why: "İşaretli değer işaretsize çevrilir; eksi sayılar çok büyük görünür.",
      fix: "Aynı türleri karşılaştır ya da C++20 std::cmp_less gibi fonksiyonları kullan; derleyici uyarısını önemse.",
    },
  ],
  realWorld: [
    "Not ortalaması hesaplayan bir okul programında toplam / ders_sayisi tamsayı bölmesi yapılırsa öğrencilerin ortalaması aşağı kesilir; birkaç öğrenci yanlışlıkla sınıfta kalabilir.",
    "Grafik programları ondalıklı koordinatları ekran pikseline çevirirken keser ya da yuvarlar; yanlış seçim, şekillerin bir piksel kaymasına yol açar.",
  ],
  exercises: [
    generator("kolay-donusum", 1, "Kolay", [
      {
        name: "kesme",
        make: (r, first) => {
          const w = first ? 7 : int(r, 1, 30);
          const f = first ? 9 : int(r, 1, 9);
          const neg = !first && r() < 0.5;
          const v = neg ? -w : w;
          return {
            kind: "predict",
            title: "Ondalıklıdan tamsayıya",
            prompt: "Program bittiğinde x kaç olur?",
            code: prog([
              `double d = ${neg ? "-" : ""}${w}.${f};`,
              "int x = static_cast<int>(d);",
              'std::cout << x << "\\n";',
            ]),
            fields: [{ key: "x", label: "x", answer: v, format: "signed" }],
            traps: [
              {
                values: { x: neg ? -(w + 1) : w + 1 },
                message: neg
                  ? "Kesir sıfıra doğru atılır: eksi sayılar aşağı yuvarlanmaz, yuvarlama da yapılmaz."
                  : "Dönüşüm yuvarlamaz; kesirli kısmı atar.",
              },
              {
                values: { x: -v },
                message: "Sayının işareti korunur.",
              },
            ],
            hints: ["Kesirli kısmı at; sayının işaretini koru."],
            solution: [
              `${neg ? "-" : ""}${w}.${f} sayısının kesri atılır: ${v}.`,
            ],
          };
        },
      },
      {
        name: "tamsayı bölmesi double'a",
        make: (r) => {
          const a = int(r, 5, 40);
          let b = int(r, 2, 7);
          while (a % b === 0) b += 1;
          return {
            kind: "predict",
            title: "Sonuç değişkeni double",
            prompt: "Program bittiğinde s kaç olur?",
            code: prog([
              `int a = ${a};`,
              `int b = ${b};`,
              "double s = a / b;",
              'std::cout << s << "\\n";',
            ]),
            fields: [
              {
                key: "s",
                label: "s",
                answer: Math.trunc(a / b),
                format: "real",
              },
            ],
            traps: [
              {
                values: { s: Math.round((a / b) * 1e6) / 1e6 },
                message:
                  "a / b iki int arasında yapılır; kesir, sonuç double'a yazılmadan önce kaybolur.",
              },
            ],
            hints: ["Bölme mi önce olur, atama mı?"],
            solution: [
              `a / b = ${a} / ${b} = ${Math.trunc(a / b)} (tamsayı bölmesi), sonra ${Math.trunc(a / b)}.0 olarak s'ye yazılır.`,
            ],
          };
        },
      },
      {
        name: "karakter",
        make: (r) => {
          const k = int(r, 1, 25);
          return {
            kind: "predict",
            title: "char ve int",
            prompt:
              "Varsayım: ASCII kodlaması ('a' = 97). Program bittiğinde k kaç olur?",
            code: prog([
              `char c = 'a' + ${k};`,
              "int k = c - 'a';",
              'std::cout << c << " " << k << "\\n";',
            ]),
            fields: [{ key: "k", label: "k", answer: k, format: "signed" }],
            traps: [
              {
                values: { k: 97 + k },
                message: "c - 'a' iki kodun farkıdır; 'a' kadar geri gidilir.",
              },
            ],
            hints: ["c'nin kodu 97 + k'dir."],
            solution: [
              `c = 'a' + ${k}, kodu ${97 + k} ('${String.fromCharCode(97 + k)}').`,
              `k = ${97 + k} - 97 = ${k}.`,
            ],
          };
        },
      },
    ]),
    generator("orta-donusum-cikti", 1, "Orta", [
      {
        name: "işlem sırası ve tür",
        make: (r, first) => {
          const a = first ? 5 : int(r, 3, 19) * 2 + 1;
          return {
            kind: "output",
            title: "Hangi adımda ondalıklı olur?",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `std::cout << ${a} / 2 * 2.0 << "\\n";`,
              `std::cout << ${a} / 2.0 * 2 << "\\n";`,
              `std::cout << ${a} / 2 * 2 << "\\n";`,
            ]),
            expected: [
              `${Math.trunc(a / 2) * 2}`,
              `${a}`,
              `${Math.trunc(a / 2) * 2}`,
            ],
            traps: [
              {
                output: [`${a}`, `${a}`, `${a - 1}`],
                message: `İlk satırda ${a} / 2 iki tamsayı arasında önce hesaplanır; 2.0 ile çarpma daha sonra gelir.`,
              },
            ],
            hints: ["Soldan sağa: her işlemde iki işlenenin türüne bak."],
            solution: [
              `1: ${a} / 2 = ${Math.trunc(a / 2)} (int), × 2.0 = ${Math.trunc(a / 2) * 2}.0 → ekranda ${Math.trunc(a / 2) * 2}.`,
              `2: ${a} / 2.0 = ${a / 2} (double), × 2 = ${a}.`,
              `3: hepsi int: ${Math.trunc(a / 2)} × 2 = ${Math.trunc(a / 2) * 2}.`,
            ],
          };
        },
      },
      {
        name: "static_cast nerede",
        make: (r) => {
          const a = int(r, 5, 40);
          let b = int(r, 2, 8);
          while (a % b === 0) b += 1;
          const exact = a / b;
          const shown = Number(exact.toPrecision(6));
          return {
            kind: "output",
            title: "Dönüşümün yeri",
            prompt:
              "Program ekrana ne yazar? (Ondalıklı sayılar en fazla 6 anlamlı basamakla yazılır.)",
            code: prog([
              `int a = ${a};`,
              `int b = ${b};`,
              'std::cout << static_cast<double>(a / b) << "\\n";',
              'std::cout << static_cast<double>(a) / b << "\\n";',
            ]),
            expected: [`${Math.trunc(a / b)}`, `${shown}`],
            traps: [
              {
                output: [`${shown}`, `${shown}`],
                message:
                  "static_cast<double>(a / b) önce tamsayı bölmesini yapar; dönüşüm iş işten geçtikten sonra uygulanır.",
              },
            ],
            hints: ["Parantez içindeki işlem dönüşümden önce yapılır."],
            solution: [
              `1: a / b = ${Math.trunc(a / b)} (int), sonra double'a: ${Math.trunc(a / b)}.`,
              `2: a önce double olur, sonra bölünür: ${shown}.`,
            ],
          };
        },
      },
      {
        name: "işaretli işaretsiz",
        make: (r) => {
          const a = -int(r, 1, 9);
          const b = int(r, 1, 9);
          return {
            kind: "output",
            title: "Karşılaştırma tuzağı",
            prompt:
              "Varsayım: unsigned int 32 bittir. Program ekrana ne yazar? (true 1, false 0 yazılır.)",
            code: prog([
              `int a = ${a};`,
              `unsigned int b = ${b};`,
              'std::cout << (a < b) << "\\n";',
              'std::cout << (a < static_cast<int>(b)) << "\\n";',
            ]),
            expected: ["0", "1"],
            traps: [
              {
                output: ["1", "1"],
                message:
                  "a < b karşılaştırmasında a işaretsize çevrilir; eksi sayı çok büyük bir pozitif sayı olur.",
              },
            ],
            hints: [
              "int ile unsigned int karşılaştırılınca int hangi türe çevrilir?",
            ],
            solution: [
              `1: a işaretsize çevrilir: ${a} → ${4294967296 + a}. Bu sayı b'den (${b}) büyük olduğu için sonuç false (0).`,
              `2: b int'e çevrilir; ${a} < ${b} doğrudur (1).`,
            ],
          };
        },
      },
    ]),
    generator("zor-donusum", 1, "Zor", [
      {
        name: "doğru ortalama",
        make: (r, first) => {
          const t = first ? 17 : int(r, 10, 99);
          let n = first ? 4 : int(r, 2, 9);
          while (t % n === 0) n += 1;
          const shown = Number((t / n).toPrecision(6));
          return {
            kind: "fill",
            title: "Ortalamayı doğru hesapla",
            prompt: `toplam = ${t}, adet = ${n}. Ekrana gerçek ortalama (${shown}) yazılmalı. Boşluğa ortalamayı hesaplayan ifadeyi yaz; tür dönüşümünü static_cast ile yap.`,
            code: prog([
              `int toplam = ${t};`,
              `int adet = ${n};`,
              "double ort = ___;",
              'std::cout << ort << "\\n";',
            ]),
            accept: [
              [
                "static_cast<double>(toplam) / adet",
                "toplam / static_cast<double>(adet)",
                "static_cast<double>(toplam) / static_cast<double>(adet)",
                "1.0 * toplam / adet",
                "toplam * 1.0 / adet",
              ],
            ],
            answer: ["static_cast<double>(toplam) / adet"],
            expected: [`${shown}`],
            traps: [
              {
                blank: 0,
                values: ["toplam / adet"],
                message:
                  "İki int bölünür; kesir, sonuç ort'a yazılmadan kaybolur.",
              },
              {
                blank: 0,
                values: ["static_cast<double>(toplam / adet)"],
                message:
                  "Dönüşüm bölmeden sonra yapılıyor; tamsayı bölmesi zaten kesri atmıştır.",
              },
              {
                blank: 0,
                values: ["(double)toplam / adet", "double(toplam) / adet"],
                message:
                  "Bu yazım da çalışır, ama bu derslerde adlandırılmış dönüşüm (static_cast) isteniyor: niyet daha açık görünür.",
              },
            ],
            hints: ["Bölmeden önce işlenenlerden birini double yap."],
            solution: [
              "static_cast<double>(toplam) / adet: toplam önce double'a çevrilir, adet de işlemde double'a yükseltilir ve bölme ondalıklı yapılır.",
            ],
          };
        },
      },
      {
        name: "derlenir mi",
        make: (r) => ({
          kind: "choice",
          title: "Hangisi derlenmez?",
          prompt:
            "Aşağıdaki başlatmalardan hangisi C++20'de derleme hatası verir?",
          code: [],
          questions: [
            choice(r, "Derlenmeyen", "int a{3.5};", {
              "int a = 3.5;":
                "= ile başlatmada daraltmaya izin verilir; a 3 olur ve derleyici yalnız uyarı verir.",
              "int a = static_cast<int>(3.5);":
                "Açık dönüşüm her zaman geçerlidir.",
              "double a{3};":
                "int'ten double'a dönüşüm bilgi kaybettirmez; daraltma değildir.",
            }),
          ],
          hints: ["{} ile başlatmada hangi dönüşümler yasaktır?"],
          solution: [
            "int a{3.5}; bir daraltmadır (double → int) ve {} ile başlatmada derleme hatasıdır. Bu, yanlışlıkla bilgi kaybını derleme anında yakalar.",
          ],
        }),
      },
      {
        name: "tanımsız dönüşüm",
        make: (r) => ({
          kind: "choice",
          title: "Hangisi tanımsız davranış?",
          prompt:
            "Varsayım: int 32 bittir. Aşağıdakilerden hangisi tanımsız davranıştır?",
          code: [],
          questions: [
            choice(r, "Tanımsız olan", "int x = static_cast<int>(3e10);", {
              "unsigned int u = -1;":
                "İşaretsize dönüşüm modüler kurala göre tanımlıdır: 4294967295.",
              "int y = static_cast<int>(-7.9);":
                "Değer int'e sığar; kesir atılır ve -7 olur.",
              "double d = 2147483647;":
                "Bu değer double ile tam gösterilebilir.",
            }),
          ],
          hints: [
            "Ondalıklı bir değer, sığmayacağı bir tamsayı türüne çevrilirse ne olur?",
          ],
          solution: [
            "3e10 (30 milyar) 32 bitlik int'e sığmaz. Ondalıklıdan tamsayıya dönüşümde değer hedefe sığmıyorsa davranış tanımsızdır.",
          ],
        }),
      },
    ]),
  ],
  labLater: [
    "Aynı ortalama hesabını önce int / int, sonra static_cast ile yazıp derleyici uyarılarını ve sonuçları karşılaştır.",
  ],
  sources: [
    ref("language/implicit_conversion", "Örtük dönüşümler"),
    ref("language/static_cast", "static_cast"),
    ref("language/list_initialization", "Liste ile başlatma ve daraltma"),
    iso("[conv.fpint]", "Kayan nokta ile tamsayı arası dönüşüm"),
    core("ES.46", "Kayıplı aritmetik dönüşümlerden kaçın"),
    core("ES.49", "Dönüşüm gerekiyorsa adlandırılmış dönüşüm kullan"),
  ],
};

/* ---------------- Ders 12: Operatör öncelikleri ---------------- */

const PREC_TRACE = prog([
  "int a = 3 * 4;",
  "int b = 8 / 2;",
  "int r = 2 + a - b;",
  "int s = 2 + 3 * 4 - 8 / 2;",
  'std::cout << r << " " << s << "\\n";',
]);

const oncelik: LessonContent = {
  id: "cpp.c03-oncelik",
  topic: "cpp.C03.oncelik",
  why: "Birden çok işleç içeren bir ifadenin sonucu, işlemlerin hangi sırayla gruplandığına bağlıdır. Öncelik kurallarını bilmek, formülleri doğru yazmayı ve başkasının kodunu doğru okumayı sağlar.",
  use: "Fiyat, vergi ve indirim formülleri; fizik ve geometri hesapları; koşullardaki karşılaştırmalar her gün öncelik kurallarına göre hesaplanır. Parantez unutmak en yaygın formül hatalarındandır.",
  intro: [
    {
      heading: "Öncelik",
      paragraphs: [
        "Öncelik (precedence), bir ifadede hangi işlecin işlenenlerini önce alacağını belirler. Matematikteki gibi * / % işleçleri + ve -'den önce gelir: 2 + 3 * 4 sonucu 14'tür, 20 değil.",
        "Aşağıdaki tablo, şimdiye kadar gördüğümüz ve yakında göreceğimiz işleçleri yüksekten düşüğe sıralar. Aynı satırdakiler eşit önceliklidir.",
      ],
      table: {
        head: ["Öncelik", "İşleçler", "Birleşme yönü"],
        rows: [
          ["1 (en yüksek)", "() çağrı, x++ x-- (sonek)", "Soldan sağa"],
          ["2", "++x --x (önek), tekli - ve +, !", "Sağdan sola"],
          ["3", "* / %", "Soldan sağa"],
          ["4", "+ -", "Soldan sağa"],
          ["5", "<< >>", "Soldan sağa"],
          ["6", "< <= > >=", "Soldan sağa"],
          ["7", "== !=", "Soldan sağa"],
          ["8", "&&", "Soldan sağa"],
          ["9", "||", "Soldan sağa"],
          ["10 (en düşük)", "= += -= *= /= %=", "Sağdan sola"],
        ],
      },
    },
    {
      heading: "Birleşme yönü",
      paragraphs: [
        "Aynı öncelikteki işleçler yan yana gelince birleşme yönü (associativity) karar verir. Aritmetik işleçler soldan sağa birleşir: 100 / 10 / 2 = (100 / 10) / 2 = 5; 10 - 4 - 3 = (10 - 4) - 3 = 3.",
        "Atama işleçleri sağdan sola birleşir: a = b = 5; önce b'ye 5 atanır, sonra bu sonuç a'ya atanır.",
      ],
      code: prog([
        'std::cout << 100 / 10 / 2 << " " << 10 - 4 - 3 << "\\n";',
        "int a = 0;",
        "int b = 0;",
        "a = b = 5;",
        'std::cout << a << " " << b << "\\n";',
      ]),
      output: ["5 3", "5 5"],
    },
    {
      heading: "Parantez",
      paragraphs: [
        "Parantez, öncelik sırasını değiştirir: (2 + 3) * 4 sonucu 20'dir. Kuraldan emin olmadığında ya da ifade uzunsa parantez kullan; okuyanın da kuralı hatırlamasına gerek kalmaz (Core Guidelines ES.41).",
        "İki sayının ortalaması için a + b / 2 yazmak yaygın bir hatadır: bölme önce yapılır. Doğrusu (a + b) / 2.",
      ],
    },
    {
      heading: "<< ile karışım",
      paragraphs: [
        "std::cout << 3 + 4; doğru çalışır, çünkü + işleci << işlecinden önce gelir. Ama karşılaştırma işleçleri <<'den sonra gelir: std::cout << a < b; yazılırsa önce std::cout << a gruplanır ve sonuç b ile karşılaştırılmaya çalışılır; bu derleme hatasıdır. Karşılaştırmayı yazdırırken parantez kullan: std::cout << (a < b);",
      ],
    },
    {
      heading: "Öncelik ile değerlendirme sırası farklıdır",
      paragraphs: [
        "Öncelik yalnız hangi işlenenlerin birlikte gruplandığını söyler; işlenenlerin hangi sırayla hesaplanacağını söylemez. f() + g() ifadesinde önce f'nin mi g'nin mi çağrılacağı belirtilmemiştir (unspecified): derleyici istediğini seçebilir.",
        "Aynı değişkeni bir ifadede değiştirip aynı ifadede başka yerde de kullanmak tehlikelidir. i++ + i++ gibi bir ifade, i'yi aynı işlemin iki tarafında sırasız (unsequenced) değiştirdiği için tanımsız davranıştır. Kural: bir değişkeni değiştiren ifadede o değişkeni ikinci kez kullanma (ES.43).",
      ],
    },
  ],
  details: [
    {
      heading: "C++17 ile değişen kural",
      paragraphs: [
        "C++17'den önce std::cout << i++ << i; gibi bir satırın sonucu belirsizdi. C++17 standardı << ve >> işleçlerinde sol işlenenin sağdakinden önce hesaplanmasını şart koştu; bu yüzden C++17 ve C++20'de satır önce eski değeri, sonra yeni değeri yazar.",
        "Kural netleşse de bu tür satırları okumak zordur ve eski standartla derlenen kodda farklı davranabilir. Artırmayı ayrı bir deyim olarak yazmak her standartta açıktır.",
      ],
      code: prog(["int i = 1;", 'std::cout << i++ << " " << i << "\\n";']),
      output: ["1 2"],
    },
    {
      heading: "Tekli eksi",
      paragraphs: [
        "Tekli eksi, çarpma ve bölmeden önce gelir: -2 * 3 = (-2) * 3 = -6. 2 - -3 ifadesinde ilk - çıkarma, ikincisi tekli eksidir ve sonuç 5'tir.",
      ],
    },
    {
      heading: "Kısa devre ve koşul işleci",
      paragraphs: [
        "&& ve || işleçleri öncelik tablosunun alt sıralarındadır ve sol işlenen sonucu belirliyorsa sağ işleneni hiç hesaplamaz (kısa devre). Bunları ve ?: koşul işlecini karar yapıları modülünde ayrıntılı göreceğiz.",
      ],
    },
  ],
  trace: {
    code: PREC_TRACE,
    vars: ["a", "b", "r", "s"],
    steps: [
      {
        line: null,
        vars: {},
        out: [],
        note: "Aynı ifadeyi önce parçalara bölerek, sonra tek satırda hesaplayacağız.",
      },
      {
        line: 3,
        vars: { a: "12" },
        out: [],
        note: "Çarpma önceliklidir: 3 * 4 = 12.",
      },
      {
        line: 4,
        vars: { a: "12", b: "4" },
        out: [],
        note: "Bölme de önceliklidir: 8 / 2 = 4.",
      },
      {
        line: 5,
        vars: { a: "12", b: "4", r: "10" },
        out: [],
        note: "Kalan toplama ve çıkarma soldan sağa: 2 + 12 = 14, 14 - 4 = 10.",
      },
      {
        line: 6,
        vars: { a: "12", b: "4", r: "10", s: "10" },
        out: [],
        note: "Tek satırlık ifade aynı sırayla gruplanır: 2 + (3 * 4) - (8 / 2) = 10.",
      },
      {
        line: 7,
        vars: { a: "12", b: "4", r: "10", s: "10" },
        out: ["10 10"],
        note: "İki sonuç aynı.",
      },
      {
        line: 8,
        vars: { a: "12", b: "4", r: "10", s: "10" },
        out: ["10 10"],
        note: "Program bitti.",
      },
    ],
  },
  terms: [
    {
      tr: "Öncelik",
      en: "precedence",
      meaning:
        "Bir ifadede hangi işlecin önce gruplanacağını belirleyen kural.",
    },
    {
      tr: "Birleşme yönü",
      en: "associativity",
      meaning:
        "Eşit öncelikli işleçlerin soldan sağa mı sağdan sola mı gruplanacağı.",
    },
    {
      tr: "Değerlendirme sırası",
      en: "order of evaluation",
      meaning:
        "İşlenenlerin hangi sırayla hesaplandığı; çoğu zaman belirtilmemiştir.",
    },
    {
      tr: "Belirtilmemiş davranış",
      en: "unspecified behavior",
      meaning:
        "Standardın birkaç olası sonuçtan birini derleyiciye bıraktığı durum.",
    },
    {
      tr: "Sırasız değişiklik",
      en: "unsequenced modification",
      meaning:
        "Aynı nesnenin aynı ifadede sıra belirtilmeden iki kez değiştirilmesi; tanımsız davranıştır.",
    },
  ],
  mistakes: [
    {
      mistake: "Ortalamayı a + b / 2 diye yazmak",
      why: "Bölme toplamadan önce yapılır; yalnız b ikiye bölünür.",
      fix: "(a + b) / 2 yaz.",
    },
    {
      mistake: "Karşılaştırmayı parantezsiz yazdırmak",
      why: "<< işleci < işlecinden önce gruplanır; std::cout << a < b derlenmez.",
      fix: "std::cout << (a < b);",
    },
    {
      mistake: "Önceliği değerlendirme sırası sanmak",
      why: "Öncelik gruplamayı belirler; f() ile g()'nin hangi sırayla çağrılacağını belirlemez.",
      fix: "Sıra önemliyse çağrıları ayrı deyimlere böl.",
    },
    {
      mistake: "Aynı değişkeni bir ifadede iki kez değiştirmek",
      why: "i++ + i++ tanımsız davranıştır.",
      fix: "Artırmaları ayrı satırlara yaz.",
    },
  ],
  realWorld: [
    "Elektronik tablo formülleri de öncelik kurallarına uyar; parantezi unutulmuş bir indirim formülü (fiyat * (100 - oran) / 100 yerine fiyat * 100 - oran / 100 gibi) bütün raporu yanlış yapar.",
    "Kod inceleme sırasında uzun ifadelere parantez eklenmesi sık istenen bir düzeltmedir; amaç derleyiciyi değil, kodu okuyan insanı yanılgıdan korumaktır.",
  ],
  exercises: [
    generator("kolay-oncelik", 1, "Kolay", [
      {
        name: "çarpma önce",
        make: (r, first) => {
          const a = first ? 2 : int(r, 1, 9);
          const b = first ? 3 : int(r, 2, 9);
          const c = first ? 4 : int(r, 2, 9);
          return {
            kind: "predict",
            title: "İfadeyi hesapla",
            prompt: "Program bittiğinde x ve y kaç olur?",
            code: prog([
              `int x = ${a} + ${b} * ${c};`,
              `int y = (${a} + ${b}) * ${c};`,
              'std::cout << x << " " << y << "\\n";',
            ]),
            fields: [
              { key: "x", label: "x", answer: a + b * c, format: "signed" },
              { key: "y", label: "y", answer: (a + b) * c, format: "signed" },
            ],
            traps: [
              {
                values: { x: (a + b) * c },
                message:
                  "Çarpma toplamadan önce yapılır; soldan sağa okumak yanlış sonuç verir.",
              },
            ],
            hints: ["Parantez yoksa * işlemi + işleminden önce gelir."],
            solution: [
              `x = ${a} + (${b} * ${c}) = ${a} + ${b * c} = ${a + b * c}.`,
              `y = (${a} + ${b}) * ${c} = ${a + b} * ${c} = ${(a + b) * c}.`,
            ],
          };
        },
      },
      {
        name: "bölme ve kalan önce",
        make: (r) => {
          const a = int(r, 10, 50);
          const b = int(r, 2, 6);
          const c = int(r, 1, 9);
          const x = a - Math.trunc(a / b) + c;
          const y = a + (c % b);
          return {
            kind: "predict",
            title: "Bölme ve kalan",
            prompt: "Program bittiğinde x ve y kaç olur?",
            code: prog([
              `int x = ${a} - ${a} / ${b} + ${c};`,
              `int y = ${a} + ${c} % ${b};`,
              'std::cout << x << " " << y << "\\n";',
            ]),
            fields: [
              { key: "x", label: "x", answer: x, format: "signed" },
              { key: "y", label: "y", answer: y, format: "signed" },
            ],
            traps: [
              {
                values: { y: (a + c) % b },
                message: "% işleci + işleminden önce gelir.",
              },
            ],
            hints: ["/ ve % önce, sonra + ve - soldan sağa."],
            solution: [
              `x = ${a} - (${a} / ${b}) + ${c} = ${a} - ${Math.trunc(a / b)} + ${c} = ${x}.`,
              `y = ${a} + (${c} % ${b}) = ${a} + ${c % b} = ${y}.`,
            ],
          };
        },
      },
      {
        name: "tekli eksi",
        make: (r) => {
          const a = int(r, 2, 9);
          const b = int(r, 2, 9);
          const c = int(r, 2, 9);
          return {
            kind: "predict",
            title: "Tekli eksi",
            prompt: "Program bittiğinde x ve y kaç olur?",
            code: prog([
              `int x = -${a} * ${b} + ${c};`,
              `int y = ${c} - -${a};`,
              'std::cout << x << " " << y << "\\n";',
            ]),
            fields: [
              { key: "x", label: "x", answer: -a * b + c, format: "signed" },
              { key: "y", label: "y", answer: c + a, format: "signed" },
            ],
            traps: [
              {
                values: { x: -(a * b + c) },
                message:
                  "Tekli eksi yalnız hemen yanındaki sayıya uygulanır ve çarpmadan önce gelir.",
              },
            ],
            hints: ["-a * b = (-a) * b."],
            solution: [
              `x = (-${a}) * ${b} + ${c} = ${-a * b} + ${c} = ${-a * b + c}.`,
              `y = ${c} - (-${a}) = ${c + a}.`,
            ],
          };
        },
      },
    ]),
    generator("orta-birlesme", 1, "Orta", [
      {
        name: "soldan sağa",
        make: (r, first) => {
          const c = first ? 2 : int(r, 2, 5);
          const b = first ? 10 : int(r, 2, 5) * c;
          const a = first ? 100 : b * int(r, 2, 9);
          return {
            kind: "predict",
            title: "Aynı öncelik",
            prompt: "Program bittiğinde x ve y kaç olur?",
            code: prog([
              `int x = ${a} / ${b} / ${c};`,
              `int y = ${a} / (${b} / ${c});`,
              'std::cout << x << " " << y << "\\n";',
            ]),
            fields: [
              {
                key: "x",
                label: "x",
                answer: Math.trunc(Math.trunc(a / b) / c),
                format: "signed",
              },
              {
                key: "y",
                label: "y",
                answer: Math.trunc(a / Math.trunc(b / c)),
                format: "signed",
              },
            ],
            traps: [
              {
                values: { x: Math.trunc(a / Math.trunc(b / c)) },
                message:
                  "Bölme soldan sağa birleşir: önce soldaki bölme yapılır.",
              },
            ],
            hints: ["a / b / c = (a / b) / c."],
            solution: [
              `x = (${a} / ${b}) / ${c} = ${Math.trunc(a / b)} / ${c} = ${Math.trunc(Math.trunc(a / b) / c)}.`,
              `y = ${a} / (${b} / ${c}) = ${a} / ${Math.trunc(b / c)} = ${Math.trunc(a / Math.trunc(b / c))}.`,
            ],
          };
        },
      },
      {
        name: "zincirleme atama",
        make: (r) => {
          const p = int(r, 1, 9);
          const q = int(r, 1, 9);
          const b2 = q * 2;
          return {
            kind: "predict",
            title: "Sağdan sola",
            prompt: "Program bittiğinde a, b ve c kaç olur?",
            code: prog([
              `int a = ${p};`,
              `int b = ${q};`,
              "int c = 0;",
              "c = a += b *= 2;",
              'std::cout << a << " " << b << " " << c << "\\n";',
            ]),
            fields: [
              { key: "a", label: "a", answer: p + b2, format: "signed" },
              { key: "b", label: "b", answer: b2, format: "signed" },
              { key: "c", label: "c", answer: p + b2, format: "signed" },
            ],
            traps: [
              {
                values: { a: p + q },
                message:
                  "Atamalar sağdan sola gruplanır: önce b *= 2, sonra a += b (yeni b ile).",
              },
            ],
            hints: ["c = (a += (b *= 2))."],
            solution: [
              `b *= 2 → b = ${b2}.`,
              `a += b → a = ${p} + ${b2} = ${p + b2}.`,
              `c = a → c = ${p + b2}. Okunurluk için bu tür zincirleri ayrı satırlara bölmek daha iyidir.`,
            ],
          };
        },
      },
      {
        name: "çıkarma zinciri",
        make: (r) => {
          const a = int(r, 20, 60);
          const b = int(r, 2, 9);
          const c = int(r, 2, 9);
          return {
            kind: "predict",
            title: "Çıkarmanın yönü",
            prompt: "Program bittiğinde x ve y kaç olur?",
            code: prog([
              `int x = ${a} - ${b} - ${c};`,
              `int y = ${a} - (${b} - ${c});`,
              'std::cout << x << " " << y << "\\n";',
            ]),
            fields: [
              { key: "x", label: "x", answer: a - b - c, format: "signed" },
              { key: "y", label: "y", answer: a - (b - c), format: "signed" },
            ],
            traps: [
              {
                values: { x: a - (b - c) },
                message: "Çıkarma soldan sağa birleşir: (a - b) - c.",
              },
            ],
            hints: ["Parantez yoksa soldaki çıkarma önce yapılır."],
            solution: [
              `x = (${a} - ${b}) - ${c} = ${a - b - c}.`,
              `y = ${a} - (${b - c}) = ${a - (b - c)}.`,
            ],
          };
        },
      },
    ]),
    generator("zor-ifade", 1, "Zor", [
      {
        name: "ortalama parantezi",
        make: (r, first) => {
          const a = first ? 70 : int(r, 40, 100);
          const b = first ? 90 : int(r, 40, 100);
          return {
            kind: "fill",
            title: "Formülü düzelt",
            prompt: `İki sınavın ortalaması hesaplanıyor; çıktı ${Math.trunc((a + b) / 2)} olmalı (tamsayı ortalama). Boşluğa doğru ifadeyi yaz.`,
            code: prog([
              `int a = ${a};`,
              `int b = ${b};`,
              "int ort = ___;",
              'std::cout << ort << "\\n";',
            ]),
            accept: [["(a + b) / 2", "(b + a) / 2"]],
            answer: ["(a + b) / 2"],
            expected: [`${Math.trunc((a + b) / 2)}`],
            traps: [
              {
                blank: 0,
                values: ["a + b / 2", "b + a / 2"],
                message:
                  "Bölme toplamadan önce yapılır; yalnız bir sınav ikiye bölünür. Toplamı parantez içine al.",
              },
              {
                blank: 0,
                values: [`${Math.trunc((a + b) / 2)}`],
                message: "Sonucu elle yazdın; ifade a ve b'den hesaplanmalı.",
              },
            ],
            hints: ["Önce toplama yapılmalı."],
            solution: [
              `(a + b) / 2 = ${a + b} / 2 = ${Math.trunc((a + b) / 2)}. Parantez toplamayı bölmeden önce yaptırır.`,
            ],
          };
        },
      },
      {
        name: "tanımlı mı",
        make: (r) => ({
          kind: "choice",
          title: "Hangi ifade tanımsız?",
          prompt:
            "int i = 1; tanımından sonra yazılan aşağıdaki deyimlerden hangisi tanımsız davranıştır?",
          code: [],
          questions: [
            choice(r, "Tanımsız olan", "int x = i++ + i++;", {
              "int x = i++ + 5;":
                "i bir kez değiştiriliyor; x = 6, i = 2 olur.",
              "int x = (i + 1) * (i + 2);":
                "i hiç değiştirilmiyor; yalnız okunuyor.",
              "i += 2;": "Tek bir değişiklik; tamamen tanımlıdır.",
            }),
          ],
          hints: [
            "Aynı değişkeni aynı ifadede sırasız olarak iki kez değiştiren var mı?",
          ],
          solution: [
            "i++ + i++ ifadesinde i, + işlecinin iki işleneninde sırasız biçimde iki kez değiştirilir. Bu tanımsız davranıştır; derleyiciler farklı sonuçlar üretebilir.",
          ],
        }),
      },
      {
        name: "karşılaştırma yazdırma",
        make: (r) => {
          const a = int(r, 1, 9);
          const b = int(r, 1, 9);
          const c = int(r, 2, 5);
          return {
            kind: "output",
            title: "Parantezli çıktı",
            prompt: "Program ekrana ne yazar? (true 1, false 0 yazılır.)",
            code: prog([
              `int a = ${a};`,
              `int b = ${b};`,
              `std::cout << (a < b) << " " << a + b * ${c} << " " << (a + b) * ${c} << "\\n";`,
            ]),
            expected: [`${a < b ? 1 : 0} ${a + b * c} ${(a + b) * c}`],
            traps: [
              {
                output: [`${a < b ? 1 : 0} ${(a + b) * c} ${(a + b) * c}`],
                message: "a + b * c ifadesinde çarpma önce yapılır.",
              },
            ],
            hints: [
              "Karşılaştırma parantez içinde; diğer iki ifadede çarpmanın yerine bak.",
            ],
            solution: [
              `(a < b): ${a} < ${b} → ${a < b ? "true (1)" : "false (0)"}.`,
              `a + b * ${c} = ${a} + ${b * c} = ${a + b * c}.`,
              `(a + b) * ${c} = ${a + b} * ${c} = ${(a + b) * c}.`,
            ],
          };
        },
      },
    ]),
  ],
  labLater: [
    "Aynı formülü parantezli ve parantezsiz yazıp çıktıları derleyerek karşılaştır; /W4 uyarılarını incele.",
  ],
  sources: [
    ref("language/operator_precedence", "İşleç önceliği"),
    ref("language/eval_order", "Değerlendirme sırası"),
    iso("[intro.execution]", "Sıralama kuralları"),
    core("ES.41", "Öncelikten emin değilsen parantez kullan"),
    core("ES.43", "Değerlendirme sırası belirsiz ifadelerden kaçın"),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [aritmetik.id]: aritmetik,
  [turDonusumleri.id]: turDonusumleri,
  [oncelik.id]: oncelik,
};
