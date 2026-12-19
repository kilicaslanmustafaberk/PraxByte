/**
 * C00 Programlama mantığı (0.7.1): algoritma ve derleme süreci.
 * Sözde kod satırları C++ değildir; kalite aracı yalnız `int main(` içeren kodları derler.
 */
import type { LessonContent } from "../types.ts";
import { generator, int, pick, pickDistinct, shuffle } from "../types.ts";
import { choice, core, iso, lit, msvc, prog, ref } from "./common.ts";

const STD_URL =
  "https://learn.microsoft.com/en-us/cpp/build/reference/std-specify-language-standard-version";

/* ---------------- Ders 1: Programlama ve algoritma mantığı ---------------- */

const SCENARIOS: { name: string; steps: string[] }[] = [
  {
    name: "Bardakta çay hazırlama",
    steps: [
      "Demliğe 500 mL su koy.",
      "Suyu kaynayana kadar ısıt.",
      "Demliğe 2 tatlı kaşığı çay ekle.",
      "10 dakika demlenmesini bekle.",
      "Çayı bardağa doldur.",
    ],
  },
  {
    name: "Bankamatikten para çekme",
    steps: [
      "Kartı yuvaya tak.",
      "Şifreyi gir.",
      "Çekilecek tutarı seç.",
      "Parayı al.",
      "Kartı geri al.",
    ],
  },
  {
    name: "Telefonla birini arama",
    steps: [
      "Telefonun kilidini aç.",
      "Rehberi aç.",
      "Aranacak kişiyi seç.",
      "Arama düğmesine bas.",
      "Karşı taraf açınca konuş.",
    ],
  },
  {
    name: "Bir sayfayı yazıcıdan çıkarma",
    steps: [
      "Belgeyi aç.",
      "Yazdır komutunu seç.",
      "Yazıcıyı seç.",
      "Sayfa aralığını belirle.",
      "Yazdır düğmesine bas.",
    ],
  },
];

const VAGUE = [
  "Biraz bekle.",
  "Uygun miktarda ekle.",
  "Gerekiyorsa bir şeyler yap.",
  "Yeterince ısıt.",
  "Doğru olanı seç.",
];

const IO: {
  problem: string;
  input: string;
  output: string;
  process: string;
}[] = [
  {
    problem: "dikdörtgenin alanını hesaplayan",
    input: "Kısa ve uzun kenar uzunlukları",
    output: "Dikdörtgenin alanı",
    process: "Kenarları çarpmak",
  },
  {
    problem: "üç sınav notunun ortalamasını bulan",
    input: "Üç sınav notu",
    output: "Not ortalaması",
    process: "Notları toplayıp 3'e bölmek",
  },
  {
    problem: "Celsius sıcaklığı Fahrenheit'a çeviren",
    input: "Celsius cinsinden sıcaklık",
    output: "Fahrenheit cinsinden sıcaklık",
    process: "Sıcaklığı 1,8 ile çarpıp 32 eklemek",
  },
  {
    problem: "market fişinin toplamını hesaplayan",
    input: "Ürünlerin fiyatları ve adetleri",
    output: "Ödenecek toplam tutar",
    process: "Fiyatları adetle çarpıp toplamak",
  },
];

const programVeAlgoritma: LessonContent = {
  id: "cpp.c00-program-ve-algoritma",
  topic: "cpp.C00.program-ve-algoritma",
  why: "Bilgisayar ne yapacağını kendisi bilmez; yalnız açık, sıralı ve kesin talimatları uygular. Bir problemi bu tür adımlara bölmek, hangi dili öğrenirsen öğren programlamanın asıl becerisidir.",
  use: "Bir uygulamanın her özelliği (ör. sepet toplamını hesaplamak, şifreyi denetlemek) önce bir algoritma olarak düşünülür, sonra C++ gibi bir programlama diliyle yazılır.",
  intro: [
    {
      heading: "Program nedir?",
      paragraphs: [
        "Program (program), bilgisayara ne yapacağını adım adım söyleyen talimatlar dizisidir. Bilgisayar bu talimatları çok hızlı uygular ama yorum yapamaz.",
        '"Biraz bekle" ya da "uygun bir sayı seç" gibi bir talimat insana yeter, bilgisayara yetmez: ne kadar beklenecek, hangi sayı uygundur? Bu yüzden program yazarken her adımın açık ve kesin olması gerekir.',
      ],
    },
    {
      heading: "Algoritma nedir?",
      paragraphs: [
        "Algoritma (algorithm), bir problemi çözmek için izlenen, sonlu sayıda ve kesin adımdan oluşan yöntemdir. Program ise bir algoritmanın bir programlama diliyle yazılmış hâlidir.",
        "Algoritma bilgisayara özgü değildir. Aşağıdaki çay tarifi de bir algoritmadır: adımlar bellidir, sırası önemlidir ve sonunda bir sonuç çıkar.",
      ],
      code: [
        "1. Demliğe 500 mL su koy.",
        "2. Suyu kaynayana kadar ısıt.",
        "3. Demliğe 2 tatlı kaşığı çay ekle.",
        "4. 10 dakika demlenmesini bekle.",
        "5. Çayı bardağa doldur.",
      ],
    },
    {
      heading: "Girdi, işlem, çıktı",
      paragraphs: [
        "Çoğu algoritma üç parçaya ayrılır. Girdi (input) algoritmanın dışarıdan aldığı veridir. İşlem (process) bu veriyle yapılan hesaplama ya da karardır. Çıktı (output) algoritmanın sonunda ürettiği sonuçtur.",
        "Bir problemi çözmeye başlamadan önce bu üç parçayı yazmak, neyin eksik olduğunu erkenden gösterir.",
      ],
      table: {
        head: ["Problem", "Girdi", "İşlem", "Çıktı"],
        rows: [
          ["İki sayının ortalaması", "İki sayı", "Topla, 2'ye böl", "Ortalama"],
          [
            "Market fişi",
            "Fiyatlar ve adetler",
            "Fiyat × adet, hepsini topla",
            "Toplam tutar",
          ],
          [
            "Sıcaklık dönüştürme",
            "Celsius değeri",
            "1,8 ile çarp, 32 ekle",
            "Fahrenheit değeri",
          ],
        ],
      },
    },
    {
      heading: "Sözde kod",
      paragraphs: [
        'Sözde kod (pseudocode), bir algoritmayı herhangi bir dilin yazım kurallarına bağlı kalmadan ama kesin biçimde yazma yoludur. Bu derslerde OKU klavyeden bir değer almayı, YAZ ekrana yazmayı, ← oku ise "soldaki ad, sağdaki değeri alsın" anlamına gelir.',
        "Aşağıdaki sözde kod iki sayının ortalamasını bulur. İlerleyen derslerde aynı algoritmayı C++ ile yazacağız; her sözde kod satırı bir ya da birkaç C++ satırına karşılık gelecek.",
      ],
      code: [
        "OKU a",
        "OKU b",
        "toplam ← a + b",
        "ortalama ← toplam / 2",
        "YAZ ortalama",
      ],
    },
    {
      heading: "Algoritmayı elle izlemek",
      paragraphs: [
        "Bir algoritmanın doğru olup olmadığını anlamanın en kolay yolu, örnek bir girdiyle her adımı sırayla uygulamak ve değerleri bir tabloya yazmaktır. Buna elle izleme (tracing) denir.",
        "a = 8 ve b = 5 girildiğinde ortalama algoritması şöyle ilerler. Henüz değeri olmayan ad için tire kullanıldı.",
      ],
      table: {
        head: ["Adım", "a", "b", "toplam", "ortalama", "Ekran"],
        rows: [
          ["OKU a", "8", "–", "–", "–", ""],
          ["OKU b", "8", "5", "–", "–", ""],
          ["toplam ← a + b", "8", "5", "13", "–", ""],
          ["ortalama ← toplam / 2", "8", "5", "13", "6,5", ""],
          ["YAZ ortalama", "8", "5", "13", "6,5", "6,5"],
        ],
      },
    },
  ],
  details: [
    {
      heading: "İyi bir algoritmanın özellikleri",
      paragraphs: [
        "Sonluluk: Algoritma bir noktada biter. \"Sayı 10 olana kadar 2 ekle\" adımı 1'den başlarsa hiçbir zaman 10'a ulaşmaz ve bitmez.",
        'Kesinlik: Her adımın tek bir anlamı vardır. "Biraz su ekle" kesin değildir, "200 mL su ekle" kesindir.',
        "Girdi ve çıktı: Algoritmanın hangi veriyle başladığı ve ne ürettiği bellidir.",
        'Etkinlik: Her adım gerçekten yapılabilir. "En büyük asal sayıyı yaz" yapılamaz; çünkü en büyük asal sayı yoktur.',
      ],
    },
    {
      heading: "Aynı problem, farklı algoritmalar",
      paragraphs: [
        "1'den n'ye kadar sayıların toplamını bulmak için sayıları tek tek toplayabilirsin; bu n adım sürer. Aynı sonucu n × (n + 1) / 2 formülüyle tek adımda da bulabilirsin.",
        "İkisi de doğrudur ama n = 1 000 000 olduğunda biri bir milyon toplama, diğeri birkaç işlem yapar. Algoritmaların ne kadar iş yaptığını karşılaştırmaya karmaşıklık analizi denir; ileri seviyede ayrıca işlenecek.",
      ],
    },
    {
      heading: "Üç temel yapı: sıra, karar, tekrar",
      paragraphs: [
        'Sıra: Adımlar yazıldığı sırayla yapılır. Karar: Bir koşula göre farklı adım seçilir ("EĞER sayı < 0 İSE ..."). Tekrar: Bir adım grubu bir koşul sağlandıkça yinelenir ("sayaç < 10 OLDUKÇA ...").',
        "Her algoritma bu üç yapının birleşimiyle yazılabilir. C++ dersleri de bu sırayı izler: önce sıralı programlar, sonra karar yapıları (if), sonra döngüler (while, for).",
      ],
      code: [
        "OKU sayı",
        "EĞER sayı < 0 İSE",
        "    sayı ← 0 - sayı",
        "YAZ sayı",
      ],
    },
    {
      heading: "Takas: sıranın neden önemli olduğu",
      paragraphs: [
        "İki değişkenin değerini değiştirmek (takas) için \"a ← b, b ← a\" yazmak yetmez: ilk adımda a'nın eski değeri kaybolur ve ikisi de b'nin değerini alır.",
        "Doğru algoritma, eski değeri geçici bir adda saklar: g ← a, a ← b, b ← g. Bu küçük örnek, adımların sırasının sonucu nasıl değiştirdiğini gösterir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Program",
      en: "program",
      meaning:
        "Bilgisayara ne yapacağını adım adım söyleyen talimatlar dizisi.",
    },
    {
      tr: "Algoritma",
      en: "algorithm",
      meaning:
        "Bir problemi çözen, sonlu sayıda ve kesin adımdan oluşan yöntem.",
    },
    {
      tr: "Girdi",
      en: "input",
      meaning: "Algoritmanın dışarıdan aldığı veri.",
    },
    {
      tr: "Çıktı",
      en: "output",
      meaning: "Algoritmanın sonunda ürettiği sonuç.",
    },
    {
      tr: "Sözde kod",
      en: "pseudocode",
      meaning:
        "Algoritmayı belirli bir dilin kurallarına bağlı kalmadan ama kesin biçimde yazma yolu.",
    },
    {
      tr: "Elle izleme",
      en: "tracing, dry run",
      meaning:
        "Algoritmayı örnek bir girdiyle adım adım uygulayıp değerleri tabloya yazma.",
    },
  ],
  mistakes: [
    {
      mistake: "Belirsiz adım yazmak",
      why: '"Sayıları topla" gibi bir adım hangi sayıların toplanacağını söylemez. İnsan bunu tahmin eder, bilgisayar edemez.',
      fix: "Her adımda hangi verinin kullanıldığını ve sonucun nereye yazıldığını açıkça belirt: toplam ← a + b.",
    },
    {
      mistake: "Adımların sırasını karıştırmak",
      why: "Ortalamayı toplamı bulmadan önce hesaplamaya çalışmak, henüz değeri olmayan bir veriyi kullanmaktır.",
      fix: "Her adımda kullanılan değerin daha önceki bir adımda üretildiğini elle izleyerek denetle.",
    },
    {
      mistake: "Bitmeyen tekrar",
      why: "Tekrarın durma koşulu hiç sağlanmıyorsa algoritma sonlu olmaz.",
      fix: "Durma koşuluna her turda gerçekten yaklaşıldığını bir örnekle izle.",
    },
    {
      mistake: "Takasta geçici değeri unutmak",
      why: "a ← b adımından sonra a'nın eski değeri kaybolur.",
      fix: "Önce eski değeri sakla: g ← a, a ← b, b ← g.",
    },
  ],
  realWorld: [
    "Navigasyon uygulaması, iki nokta arasındaki en kısa yolu bulmak için bir algoritma izler; girdi harita ve konumlar, çıktı rotadır.",
    "Bankamatik para verirken sabit bir adım sırası uygular: kartı doğrula, şifreyi denetle, bakiyeyi kontrol et, parayı ver, hesabı güncelle. Sıra değişirse bakiye yetersizken para verilebilir.",
    "Yazılım ekipleri yeni bir özelliğe başlamadan önce çoğu zaman sözde kod ya da akış şemasıyla algoritmayı tartışır; hatayı kod yazmadan bulmak daha ucuzdur.",
  ],
  exercises: [
    generator("kolay-algoritma", 1, "Kolay", [
      {
        name: "eksik adım",
        make: (r, first) => {
          const sc = first
            ? (SCENARIOS[0] as (typeof SCENARIOS)[number])
            : pick(r, SCENARIOS);
          const miss = first ? 2 : int(r, 1, sc.steps.length - 2);
          const missing = sc.steps[miss] as string;
          const others = SCENARIOS.filter((s) => s !== sc).flatMap(
            (s) => s.steps,
          );
          const wrong = Object.fromEntries(
            pickDistinct(r, others, 2).map((w) => [
              w,
              "Bu adım başka bir işe ait; bu algoritmadaki sıraya bak.",
            ]),
          );
          wrong["Hiçbir adım eksik değil."] =
            "Adımları sırayla uygulamayı dene: aradaki bir işlem yapılmadan sonraki adıma geçilemiyor.";
          return {
            kind: "choice",
            title: "Eksik adımı bul",
            prompt: `"${sc.name}" algoritmasından bir adım silindi. Adımlar sırayla uygulandığında hangi adımın eksik olduğunu bul.`,
            code: sc.steps
              .filter((_, i) => i !== miss)
              .map((s, i) => `${i + 1}. ${s}`),
            questions: [
              choice(r, "Eksik adım hangisi?", missing, wrong, first),
            ],
            hints: [
              "Adımları sırayla uygula; hangi adımdan sonrakine geçerken bir işlem atlanıyor?",
            ],
            solution: [
              `Eksik adım: "${missing}".`,
              `Bu adım olmadan ${miss + 1}. sıradaki işlem için gereken hazırlık yapılmamış olur. Algoritmada her adım, önceki adımların ürettiği duruma dayanır.`,
            ],
          };
        },
      },
      {
        name: "belirsiz adım",
        make: (r) => {
          const sc = pick(r, SCENARIOS);
          const vague = pick(r, VAGUE);
          const at = int(r, 1, sc.steps.length - 1);
          const steps = [...sc.steps];
          steps.splice(at, 0, vague);
          const wrong = Object.fromEntries(
            pickDistinct(r, sc.steps, 3).map((s) => [
              s,
              "Bu adımda ne yapılacağı tek anlamlı olarak belli.",
            ]),
          );
          return {
            kind: "choice",
            title: "Kesin olmayan adımı bul",
            prompt: `"${sc.name}" algoritmasındaki adımlardan biri bilgisayarın uygulayamayacağı kadar belirsiz. Hangisi?`,
            code: steps.map((s, i) => `${i + 1}. ${s}`),
            questions: [choice(r, "Belirsiz adım hangisi?", vague, wrong)],
            hints: [
              "Her adım için şunu sor: iki farklı kişi bu adımı aynı biçimde mi uygular?",
            ],
            solution: [
              `Belirsiz adım: "${vague}".`,
              "Bu adım ne kadar, ne zaman ya da hangisi sorularına cevap vermez. Kesin bir algoritmada miktar, süre ya da seçim ölçütü açıkça yazılır.",
            ],
          };
        },
      },
      {
        name: "girdi mi çıktı mı",
        make: (r) => {
          const p = pick(r, IO);
          const askInput = r() < 0.5;
          const answer = askInput ? p.input : p.output;
          const wrong: Record<string, string> = {
            [askInput ? p.output : p.input]: askInput
              ? "Bu, algoritmanın sonunda üretilen sonuçtur; yani çıktıdır."
              : "Bu, algoritmanın başında dışarıdan alınan veridir; yani girdidir.",
            [p.process]: "Bu bir işlemdir; veri değil, veriyle yapılan iştir.",
          };
          return {
            kind: "choice",
            title: askInput ? "Girdiyi bul" : "Çıktıyı bul",
            prompt: `Bir ${p.problem} algoritma düşün.`,
            code: [],
            questions: [
              choice(
                r,
                askInput
                  ? "Algoritmanın girdisi hangisi?"
                  : "Algoritmanın çıktısı hangisi?",
                answer,
                wrong,
              ),
            ],
            hints: [
              "Girdi başta dışarıdan gelir, çıktı sonda üretilir, işlem ise ikisinin arasında yapılan iştir.",
            ],
            solution: [
              `Girdi: ${p.input}. İşlem: ${p.process}. Çıktı: ${p.output}.`,
            ],
          };
        },
      },
    ]),
    generator("orta-izleme", 1, "Orta", [
      {
        name: "ardışık atama",
        make: (r, first) => {
          const a = first ? 4 : int(r, 2, 9);
          const b = first ? 3 : int(r, 1, 9);
          const y = a + b;
          const x = y * 2;
          return {
            kind: "predict",
            title: "Sözde kodu izle",
            prompt: "Sözde kodu elle izle. Son satırdan sonra x ve y kaç olur?",
            code: [`x ← ${a}`, `y ← x + ${b}`, "x ← y * 2", "YAZ x, y"],
            fields: [
              { key: "x", label: "x", answer: x, format: "signed" },
              { key: "y", label: "y", answer: y, format: "signed" },
            ],
            traps: [
              {
                values: { x: a * 2 },
                message: `x ← y * 2 satırında y'nin o anki değeri kullanılır (${y}); x'in ilk değeri (${a}) değil.`,
              },
            ],
            hints: ["Her satırdan sonra x ve y'nin değerini bir tabloya yaz."],
            solution: [
              `1. satır: x = ${a}.`,
              `2. satır: y = x + ${b} = ${a} + ${b} = ${y}.`,
              `3. satır: x = y * 2 = ${y} * 2 = ${x}. x'in eski değeri (${a}) artık kullanılmaz.`,
              `Sonuç: x = ${x}, y = ${y}.`,
            ],
          };
        },
      },
      {
        name: "takas",
        make: (r) => {
          const p = int(r, 1, 9);
          let q = int(r, 1, 9);
          if (q === p) q = (p % 9) + 1;
          return {
            kind: "predict",
            title: "Takas algoritmasını izle",
            prompt:
              "Sözde kodu elle izle. Son satırdan sonra a, b ve g kaç olur?",
            code: [`a ← ${p}`, `b ← ${q}`, "g ← a", "a ← b", "b ← g"],
            fields: [
              { key: "a", label: "a", answer: q, format: "signed" },
              { key: "b", label: "b", answer: p, format: "signed" },
              { key: "g", label: "g", answer: p, format: "signed" },
            ],
            traps: [
              {
                values: { a: q, b: q },
                message:
                  "b ← g satırında b, g'deki değeri alır; g ise a'nın eski değerini saklıyordu.",
              },
            ],
            hints: ["g, a'nın değişmeden önceki değerini saklar."],
            solution: [
              `g ← a: g = ${p} (a'nın eski değeri saklandı).`,
              `a ← b: a = ${q}.`,
              `b ← g: b = ${p}. Böylece a ile b yer değiştirdi; g eski a değerini (${p}) taşımaya devam eder.`,
            ],
          };
        },
      },
      {
        name: "indirim",
        make: (r) => {
          const price = int(r, 2, 15) * 20;
          const pct = pick(r, [10, 20, 25, 50]);
          const off = (price * pct) / 100;
          return {
            kind: "predict",
            title: "İndirim algoritmasını izle",
            prompt: `Bir mağaza ${pct} yüzde indirim uyguluyor. Sözde kodu izle; son satırdan sonra indirim ve fiyat kaç olur?`,
            code: [
              `fiyat ← ${price}`,
              `indirim ← fiyat * ${pct} / 100`,
              "fiyat ← fiyat - indirim",
              "YAZ fiyat",
            ],
            fields: [
              {
                key: "indirim",
                label: "indirim",
                answer: off,
                format: "signed",
              },
              {
                key: "fiyat",
                label: "fiyat",
                answer: price - off,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { fiyat: price },
                message:
                  "Üçüncü satır fiyatı değiştirir: fiyat ← fiyat - indirim, eski fiyattan indirimi çıkarıp sonucu yeniden fiyata yazar.",
              },
            ],
            hints: ["Önce indirimi hesapla, sonra fiyattan çıkar."],
            solution: [
              `indirim = ${price} * ${pct} / 100 = ${off}.`,
              `fiyat = ${price} - ${off} = ${price - off}. Ad aynı kalsa da değer değişti; eski değer artık yok.`,
            ],
          };
        },
      },
    ]),
    generator("zor-algoritma", 1, "Zor", [
      {
        name: "en büyüğü bul",
        make: (r, first) => {
          const right =
            "enb ← a; EĞER b > enb İSE enb ← b; EĞER c > enb İSE enb ← c; YAZ enb";
          const wrong = {
            "EĞER a > b İSE enb ← a DEĞİLSE enb ← b; YAZ enb":
              "c hiç karşılaştırılmıyor; en büyük c olduğunda yanlış sonuç verir.",
            "enb ← a; EĞER b < enb İSE enb ← b; EĞER c < enb İSE enb ← c; YAZ enb":
              "< ile karşılaştırınca her seferinde daha küçüğü saklanır; bu en küçüğü bulur.",
            "enb ← a; EĞER b > a İSE enb ← b; EĞER c > a İSE enb ← c; YAZ enb":
              "c, enb ile değil a ile karşılaştırılıyor. Örneğin a = 1, b = 9, c = 5 için 5 yazar.",
          };
          return {
            kind: "choice",
            title: "Doğru algoritmayı seç",
            prompt:
              "a, b ve c sayılarından en büyüğünü yazan algoritma hangisi? Her seçeneği birkaç örnek sayıyla izle.",
            code: [],
            questions: [choice(r, "Doğru algoritma", right, wrong, first)],
            hints: [
              "Her seçeneği a = 1, b = 9, c = 5 ve a = 3, b = 2, c = 8 ile elle izle.",
            ],
            solution: [
              "Doğru algoritma, o ana kadar görülen en büyüğü enb adında saklar ve her yeni sayıyı enb ile karşılaştırır.",
              "a = 1, b = 9, c = 5 için: enb = 1, 9 > 1 olduğu için enb = 9, 5 > 9 yanlış olduğu için enb 9 kalır. Sonuç 9.",
              'Bu kalıba "en büyüğü bulma" denir; döngüler dersinde aynı fikri yüzlerce sayıya uygulayacağız.',
            ],
          };
        },
      },
      {
        name: "sonluluk",
        make: (r) => {
          const start = int(r, 0, 5);
          const step = pick(r, [2, 3, 4]);
          const ends = r() < 0.5;
          const turns = int(r, 2, 5);
          const limit = ends ? start + step * turns : start + step * turns + 1;
          const answer = ends ? `${turns} kez` : "Hiç bitmez";
          const opts: Record<string, string> = {};
          for (const n of [turns - 1, turns + 1, turns])
            if (`${n} kez` !== answer)
              opts[`${n} kez`] = ends
                ? "Her turdan sonra sayacın değerini bir tabloya yaz ve tekrarın durduğu anı bul."
                : `Sayaç ${start}, ${start + step}, ${start + 2 * step}, ... diye gider; ${limit} değerine hiç eşit olmaz.`;
          if (!ends) delete opts[answer];
          else
            opts["Hiç bitmez"] =
              `Sayaç ${start + step * turns} olduğunda koşul yanlış olur ve tekrar durur.`;
          return {
            kind: "choice",
            title: "Algoritma biter mi?",
            prompt: "Sözde kodu izle. Tekrarlanan iki satır kaç kez çalışır?",
            code: [
              `sayaç ← ${start}`,
              `sayaç ≠ ${limit} OLDUKÇA TEKRARLA:`,
              `    sayaç ← sayaç + ${step}`,
              "    YAZ sayaç",
            ],
            questions: [choice(r, "Tekrar sayısı", answer, opts)],
            hints: [
              "sayaç değerlerini sırayla yaz: her turda ne kadar artıyor ve sınıra tam olarak ulaşıyor mu?",
            ],
            solution: ends
              ? [
                  `sayaç ${start} değerinden başlar ve her turda ${step} artar: ${Array.from({ length: turns }, (_, i) => start + step * (i + 1)).join(", ")}.`,
                  `${limit} değerine ulaştığında koşul (sayaç ≠ ${limit}) yanlış olur ve tekrar durur. Toplam ${turns} tur.`,
                ]
              : [
                  `sayaç ${start} değerinden başlar ve her turda ${step} artar: ${start + step}, ${start + 2 * step}, ${start + 3 * step}, ...`,
                  `${limit} ile ${start} arasındaki fark ${limit - start}, ${step} ile tam bölünmez; sayaç ${limit} değerini atlar ve koşul hep doğru kalır. Algoritma sonlu değildir.`,
                  "Bu yüzden durma koşulunda ≠ yerine < kullanmak daha güvenlidir: sayaç sınırı geçince yine durur.",
                ],
          };
        },
      },
      {
        name: "takas sırası",
        make: (r) => {
          const right = "g ← a; a ← b; b ← g";
          const wrong = {
            "a ← b; b ← a":
              "İlk adımda a'nın eski değeri kaybolur; sonunda ikisi de b'nin eski değerini taşır.",
            "g ← a; b ← g; a ← b":
              "b ← g adımı b'yi a'nın eski değeri yapar; sonra a ← b aynı değeri a'ya yazar. İkisi de a'nın eski değeri olur.",
            "g ← b; a ← g; b ← a":
              "a, b'nin değerini alır; ardından b ← a aynı değeri geri yazar. a'nın eski değeri kaybolur.",
          };
          const [a, b] = pickDistinct(r, [2, 3, 4, 5, 6, 7, 8, 9], 2) as [
            number,
            number,
          ];
          return {
            kind: "choice",
            title: "Doğru takas sırası",
            prompt: `a = ${a} ve b = ${b} iken iki değişkenin değerini yer değiştirmek isteniyor. Hangi adım sırası doğrudur?`,
            code: [],
            questions: [choice(r, "Doğru sıra", right, wrong)],
            hints: [
              `Her seçeneği a = ${a}, b = ${b} ile izle; sonunda a = ${b} ve b = ${a} olmalı.`,
            ],
            solution: [
              `g ← a: g = ${a}. a ← b: a = ${b}. b ← g: b = ${a}.`,
              "Geçici ad (g) olmadan değerlerden biri ilk atamada kaybolur.",
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    core("P.1", "Fikirleri doğrudan kodda ifade et (ilgili ilke)"),
    core("P.3", "Amacı açıkça göster (ilgili ilke)"),
  ],
};

/* ---------------- Ders 2: Kaynak koddan çalışan programa ---------------- */

const TOOLS = [
  {
    tool: "Ön işlemci",
    task: "#include ile istenen başlık dosyasının içeriğini kaynak koda ekler.",
  },
  {
    tool: "Derleyici",
    task: "C++ kaynak kodunu denetler ve makine koduna çevirip nesne dosyası üretir.",
  },
  {
    tool: "Bağlayıcı",
    task: "Nesne dosyalarını ve kütüphaneleri birleştirip çalıştırılabilir dosyayı (.exe) üretir.",
  },
  {
    tool: "İşletim sistemi",
    task: "Çalıştırılabilir dosyayı belleğe yükleyip başlatır.",
  },
];

const ERRORS: { what: string; kind: string; code?: string[] }[] = [
  {
    what: "Bir satırın sonundaki noktalı virgül unutuldu.",
    kind: "Derleme hatası",
    code: ['std::cout << "Merhaba"', "return 0;"],
  },
  {
    what: "std::cout yerine std::cuot yazıldı.",
    kind: "Derleme hatası",
    code: ['std::cuot << "Merhaba";'],
  },
  {
    what: "Program, iki sayının ortalaması için (a + b) / 2 yerine a + b / 2 hesaplıyor; derlenip çalışıyor ama sonuç yanlış.",
    kind: "Mantık hatası",
    code: ["ortalama = a + b / 2;"],
  },
  {
    what: "main fonksiyonu Main diye yazıldı; dosya derlendi ama .exe üretilemedi.",
    kind: "Bağlama hatası",
    code: ["int Main() {"],
  },
  {
    what: "Program derlendi; çalışırken kullanıcı 0 girince bir tamsayı sıfıra bölündü.",
    kind: "Çalışma zamanı hatası",
    code: ["int sonuc = 100 / bolen;"],
  },
  {
    what: "Bir metnin başındaki tırnak açıldı ama kapatılmadı.",
    kind: "Derleme hatası",
    code: ['std::cout << "Merhaba;'],
  },
];

const KIND_WHY: Record<string, string> = {
  "Derleme hatası":
    "Derleme hatası, yazım kurallarına uymayan kodda olur ve derleyici programı hiç üretmez.",
  "Bağlama hatası":
    "Bağlama hatası, her dosya ayrı ayrı derlendiği hâlde gereken bir parça (ör. main) bulunamadığında olur.",
  "Çalışma zamanı hatası":
    "Çalışma zamanı hatası, program üretildikten sonra çalışırken ortaya çıkar.",
  "Mantık hatası":
    "Mantık hatasında program derlenir ve çalışır ama yanlış sonuç verir; araçlar bunu fark edemez.",
};

const MSGS = ["Merhaba", "Hoş geldin", "Derleme tamam", "Ders başladı"];

const derleme: LessonContent = {
  id: "cpp.c00-derleme",
  topic: "cpp.C00.derleme",
  why: "Yazdığın C++ kodu doğrudan çalışmaz; önce bir dizi araçtan geçip makine koduna çevrilir. Bu yolu bilmek, bir hata iletisinin hangi aşamadan geldiğini ve nasıl düzeltileceğini anlamanı sağlar.",
  use: 'Her C++ projesinde kod derlenir ve bağlanır. Bir hata çıktığında ilk soru "derleme mi, bağlama mı, çalışma mı, mantık mı?" olur; cevap, nereye bakacağını belirler.',
  intro: [
    {
      heading: "Bilgisayar C++ bilmez",
      paragraphs: [
        "İşlemci yalnız makine kodunu (machine code), yani sayılarla kodlanmış komutları çalıştırır. Bizim yazdığımız kaynak kod (source code) ise insanın okuyacağı metindir ve .cpp uzantılı bir dosyada durur.",
        'Kaynak kodun çalışabilmesi için önce makine koduna çevrilmesi gerekir. Bu işi yapan araçların bütününe derleme araç zinciri (toolchain) denir; günlük dilde kısaca "derlemek" (compile) deriz.',
      ],
    },
    {
      heading: "Kaynak koddan .exe dosyasına",
      paragraphs: [
        "Çeviri birkaç aşamada olur. Her aşamanın aracı, girdisi ve çıktısı farklıdır. Windows'ta sonuç, çift tıklanabilen ya da komut satırından başlatılabilen bir .exe dosyasıdır.",
      ],
      table: {
        head: ["Aşama", "Araç", "Girdi", "Çıktı"],
        rows: [
          [
            "Ön işleme (preprocessing)",
            "Ön işlemci",
            "program.cpp",
            "#include'ları eklenmiş kaynak metin",
          ],
          [
            "Derleme (compilation)",
            "Derleyici (compiler)",
            "Ön işlenmiş metin",
            "Nesne dosyası (program.obj)",
          ],
          [
            "Bağlama (linking)",
            "Bağlayıcı (linker)",
            "Nesne dosyaları ve kütüphaneler",
            "Çalıştırılabilir dosya (program.exe)",
          ],
          [
            "Çalıştırma",
            "İşletim sistemi",
            "program.exe",
            "Ekran çıktısı, dosyalar",
          ],
        ],
      },
    },
    {
      heading: "Dört tür hata",
      paragraphs: [
        "Bir programda hata dört farklı aşamada ortaya çıkabilir. Hangi aşamada olduğunu bilmek, nerede arayacağını söyler.",
      ],
      table: {
        head: ["Hata türü", "Ne zaman", "Kim fark eder", "Örnek"],
        rows: [
          [
            "Derleme hatası",
            "Derlerken",
            "Derleyici",
            "Eksik noktalı virgül, yanlış yazılmış ad",
          ],
          [
            "Bağlama hatası",
            "Bağlarken",
            "Bağlayıcı",
            "main fonksiyonu bulunamıyor",
          ],
          [
            "Çalışma zamanı hatası",
            "Program çalışırken",
            "Çoğu zaman hiç kimse; program çöker ya da garip davranır",
            "Tamsayıyı sıfıra bölmek",
          ],
          [
            "Mantık hatası",
            "Program çalışırken",
            "Yalnız sonucu denetleyen kişi ya da test",
            "Ortalama formülünü yanlış yazmak",
          ],
        ],
      },
    },
    {
      heading: "Bir derleme hatası örneği",
      paragraphs: [
        "Aşağıdaki programın 4. satırının sonunda noktalı virgül yok. Derleyici programı üretmez ve bir hata iletisi verir. MSVC bu örnekte 5. satırı gösterir: Türkçe dil paketinde \"sözdizimi hatası: ';' eksik ('return' öncesinde)\", İngilizcede \"syntax error: missing ';' before 'return'\" der. Yani hatayı, eksikliği fark ettiği bir sonraki satırda bildirir.",
        "İletinin biçimi derleyiciye göre değişir (MSVC, GCC, Clang) ama hepsi dosya adını, satır numarasını ve nedeni verir. Hatayı bulurken iletideki satırın hemen üstüne de bak.",
      ],
      code: prog(['std::cout << "Merhaba"']),
      compileError: true,
    },
    {
      heading: "C++ standartları",
      paragraphs: [
        "C++ dili bir uluslararası standartla (ISO/IEC 14882) tanımlanır ve yaklaşık üç yılda bir yeni sürüm çıkar. Derleyiciye hangi sürüme göre derleyeceğini söyleyebilirsin.",
        "Bu eğitimde ana standart C++20'dir. MSVC'de /std:c++20, GCC ve Clang'da -std=c++20 seçeneği kullanılır. C++23 ile gelen özellikler derslerde ayrıca işaretlenir; çünkü her derleyici henüz hepsini desteklemez.",
      ],
      table: {
        head: ["Standart", "Örnek yenilikler"],
        rows: [
          ["C++98/03", "İlk ISO standardı: sınıflar, şablonlar, STL"],
          ["C++11", "auto, lambda, nullptr, akıllı pointer'lar, taşıma"],
          ["C++14", "Küçük iyileştirmeler, sayılarda ' ayırıcısı"],
          ["C++17", "Yapısal bağlama, std::optional, if içinde başlatma"],
          ["C++20", "Concepts, ranges, <=> işleci, modüller, std::span"],
          ["C++23", "std::print, std::expected (ayrı işaretlenir)"],
        ],
      },
    },
  ],
  details: [
    {
      heading: "Ön işlemci ne yapar?",
      paragraphs: [
        "# ile başlayan satırlar (ör. #include <iostream>) derleyiciye değil ön işlemciye (preprocessor) verilen yönergelerdir. #include, adı verilen başlık dosyasının içeriğini o satırın yerine ekler.",
        "Bu yüzden #include satırının sonunda noktalı virgül olmaz: o satır bir C++ deyimi değildir.",
      ],
    },
    {
      heading: "Uyarılar da önemlidir",
      paragraphs: [
        'Derleyici bazen programı üretir ama bir uyarı (warning) verir: "bu kod büyük olasılıkla istediğin şeyi yapmıyor". Örneğin bir ondalıklı sayıyı tamsayıya atarken kesir kaybolacağını söyler.',
        "Uyarıları açık tutmak (MSVC'de /W4, GCC ve Clang'da -Wall -Wextra) ve her birinin nedenini düzeltmek iyi bir alışkanlıktır. Uyarıyı susturmak hatayı ortadan kaldırmaz.",
      ],
    },
    {
      heading: "Derlenmesi doğru olduğunu göstermez",
      paragraphs: [
        "Derleyici yalnız yazım ve tür kurallarını denetler. Formül yanlışsa ya da program çalışırken bir tamsayıyı sıfıra bölüyorsa derleme yine başarılı olabilir.",
        "C++ bazı hatalı işlemlerin sonucunu hiç tanımlamaz; buna tanımsız davranış (undefined behavior) denir. Böyle bir durumda program çökebilir, yanlış sonuç verebilir ya da doğru çalışıyor gibi görünebilir. İlerleyen derslerde her tanımsız durumu ayrıca göstereceğiz.",
      ],
    },
    {
      heading: "Yorumlanan dillerden farkı",
      paragraphs: [
        "Python gibi dillerde kod çoğu zaman bir yorumlayıcı (interpreter) tarafından satır satır okunup çalıştırılır. C++ ise önceden bütünüyle makine koduna çevrilir.",
        "Bunun iki sonucu vardır: derlenmiş program genellikle hızlı çalışır, ama başka bir işletim sistemi ya da işlemci için yeniden derlenmesi gerekir.",
      ],
    },
    {
      heading: "Bu uygulamada derleme",
      paragraphs: [
        "PraxByte şu aşamada senin yazdığın C++ kodunu derlemez ve çalıştırmaz. Derslerde gösterilen örnek programlar ve beklenen çıktılar, yazarlar tarafından MSVC 14.44 ile /std:c++20 seçeneğiyle derlenip denendi.",
        "Gerçek, çevrimdışı ve güvenli bir C++ laboratuvarı sonraki aşamada eklenecek. O zamana kadar çıktı tahmini, değer hesaplama ve eksik kod soruları sınırlı denetimle çalışır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Kaynak kod",
      en: "source code",
      meaning: "İnsanın okuyup yazdığı program metni; C++ için .cpp dosyası.",
    },
    {
      tr: "Derleyici",
      en: "compiler",
      meaning: "Kaynak kodu denetleyip makine koduna çeviren araç.",
    },
    {
      tr: "Ön işlemci",
      en: "preprocessor",
      meaning:
        "# ile başlayan yönergeleri (ör. #include) derlemeden önce işleyen araç.",
    },
    {
      tr: "Bağlayıcı",
      en: "linker",
      meaning:
        "Nesne dosyalarını ve kütüphaneleri birleştirip çalıştırılabilir dosya üreten araç.",
    },
    {
      tr: "Nesne dosyası",
      en: "object file",
      meaning:
        "Tek bir kaynak dosyanın derlenmiş, henüz bağlanmamış hâli (.obj, .o).",
    },
    {
      tr: "Çalıştırılabilir dosya",
      en: "executable",
      meaning: "İşletim sisteminin başlatabildiği program dosyası (.exe).",
    },
    {
      tr: "Derleme zamanı",
      en: "compile time",
      meaning:
        "Programın derlendiği an; bu sırada bulunan hatalar program üretilmeden bildirilir.",
    },
    {
      tr: "Çalışma zamanı",
      en: "run time",
      meaning: "Programın çalıştığı an.",
    },
    {
      tr: "Tanımsız davranış",
      en: "undefined behavior",
      meaning: "Standardın sonucunu tanımlamadığı işlem; sonuç öngörülemez.",
    },
  ],
  mistakes: [
    {
      mistake: "Derlendiyse doğru çalışır sanmak",
      why: "Derleyici yalnız yazım ve tür kurallarını denetler; formül ya da mantık hatasını göremez.",
      fix: "Programı bilinen cevabı olan örnek girdilerle dene ve sonucu elle hesapladığınla karşılaştır.",
    },
    {
      mistake: "En alttaki hata iletisinden başlamak",
      why: "Tek bir eksik noktalı virgül, arkasından gelen satırlarda da hata iletisi doğurabilir.",
      fix: "İlk hata iletisini düzelt ve yeniden derle; sonraki iletilerin çoğu kendiliğinden kaybolur.",
    },
    {
      mistake: "Değişiklikten sonra yeniden derlemeyi unutmak",
      why: "Eski .exe dosyası, kaynak koddaki son değişikliği içermez.",
      fix: "Kodu her değiştirdiğinde önce derle, sonra çalıştır.",
    },
    {
      mistake: "Uyarıları önemsememek",
      why: "Uyarı, programın büyük olasılıkla istemediğin bir şey yaptığını söyler.",
      fix: "Uyarıları açık tut ve nedenini düzelterek kaldır.",
    },
  ],
  realWorld: [
    "Oyunlar, web tarayıcıları ve veritabanları gibi büyük C++ projeleri her işletim sistemi için ayrı derlenir. Büyük bir projenin tamamını derlemek dakikalar, hatta saatler sürebilir.",
    "Yazılım şirketlerinde her kod değişikliği otomatik olarak derlenir ve sınanır (sürekli tümleştirme). Derleme hatası olan değişiklik ana koda alınmaz.",
  ],
  exercises: [
    generator("kolay-arac", 1, "Kolay", [
      {
        name: "aracın görevi",
        make: (r, first) => {
          const t = first
            ? (TOOLS[1] as (typeof TOOLS)[number])
            : pick(r, TOOLS);
          const wrong = Object.fromEntries(
            TOOLS.filter((x) => x !== t).map((x) => [
              x.tool,
              `${x.tool}: ${x.task}`,
            ]),
          );
          return {
            kind: "choice",
            title: "Hangi araç?",
            prompt: `Şu işi hangi araç yapar? "${t.task}"`,
            code: [],
            questions: [choice(r, "Araç", t.tool, wrong, first)],
            hints: [
              "Sıra: ön işlemci, derleyici, bağlayıcı, işletim sistemi. İşin hangi dosyayı ürettiğine bak.",
            ],
            solution: [`${t.tool}: ${t.task}`],
          };
        },
      },
      {
        name: "dosya türü",
        make: (r) => {
          const qs = [
            {
              q: "Senin yazdığın C++ kaynak kodu hangi dosyada durur?",
              a: "program.cpp",
            },
            {
              q: "Derleyicinin ürettiği, henüz bağlanmamış dosya hangisi?",
              a: "program.obj",
            },
            {
              q: "Bağlayıcının ürettiği ve çalıştırılan dosya hangisi?",
              a: "program.exe",
            },
          ];
          const item = pick(r, qs);
          const files: Record<string, string> = {
            "program.cpp": "Kaynak kod dosyasıdır; insan yazar.",
            "program.obj":
              "Derleyicinin ürettiği nesne dosyasıdır; henüz çalıştırılamaz.",
            "program.exe": "Bağlayıcının ürettiği çalıştırılabilir dosyadır.",
            iostream: "Bu bir başlık dosyasıdır; #include ile koda eklenir.",
          };
          delete files[item.a];
          return {
            kind: "choice",
            title: "Hangi dosya?",
            prompt: item.q,
            code: [],
            questions: [choice(r, "Dosya", item.a, files)],
            hints: [".cpp kaynak, .obj nesne, .exe çalıştırılabilir dosyadır."],
            solution: [
              "program.cpp → (ön işlemci + derleyici) → program.obj → (bağlayıcı) → program.exe.",
            ],
          };
        },
      },
      {
        name: "aşama sırası",
        make: (r) => {
          const right = "Ön işleme → Derleme → Bağlama → Çalıştırma";
          return {
            kind: "choice",
            title: "Aşamaların sırası",
            prompt:
              "Bir C++ programı kaynak koddan çalışan programa hangi sırayla ulaşır?",
            code: [],
            questions: [
              choice(r, "Doğru sıra", right, {
                "Derleme → Ön işleme → Bağlama → Çalıştırma":
                  "#include satırları derleyiciden önce işlenmeli; yoksa derleyici std::cout gibi adları tanımaz.",
                "Ön işleme → Bağlama → Derleme → Çalıştırma":
                  "Bağlayıcı, derleyicinin ürettiği nesne dosyalarını birleştirir; derlemeden önce birleştirecek bir şey yoktur.",
                "Derleme → Çalıştırma → Bağlama":
                  "Bağlanmamış nesne dosyası çalıştırılamaz; önce .exe üretilmelidir.",
              }),
            ],
            hints: ["Her aşamanın girdisi bir önceki aşamanın çıktısıdır."],
            solution: [
              "Ön işlemci #include'ları ekler, derleyici makine koduna çevirir (.obj), bağlayıcı parçaları birleştirir (.exe), işletim sistemi programı çalıştırır.",
            ],
          };
        },
      },
    ]),
    generator("orta-hata-turu", 1, "Orta", [
      {
        name: "belirtiden tür",
        make: (r, first) => {
          const e = first
            ? (ERRORS[0] as (typeof ERRORS)[number])
            : pick(r, ERRORS);
          const wrong = Object.fromEntries(
            Object.keys(KIND_WHY)
              .filter((k) => k !== e.kind)
              .map((k) => [k, `${KIND_WHY[e.kind]}`]),
          );
          return {
            kind: "choice",
            title: "Hata türünü belirle",
            prompt: `Durum: ${e.what}`,
            code: e.code ?? [],
            badCode: true,
            questions: [
              choice(r, "Bu hangi tür hatadır?", e.kind, wrong, first),
            ],
            hints: [
              "Şunu sor: program hiç üretildi mi? Üretildiyse çalışırken mi bozuldu, yoksa yalnız sonuç mu yanlış?",
            ],
            solution: [`${e.kind}. ${KIND_WHY[e.kind]}`],
          };
        },
      },
      {
        name: "iki durum",
        make: (r) => {
          const [a, b] = pickDistinct(r, ERRORS, 2) as [
            (typeof ERRORS)[number],
            (typeof ERRORS)[number],
          ];
          const q = (id: string, e: (typeof ERRORS)[number]) => ({
            id,
            label: e.what,
            options: shuffle(r, Object.keys(KIND_WHY)),
            answer: e.kind,
            why: Object.fromEntries(
              Object.keys(KIND_WHY)
                .filter((k) => k !== e.kind)
                .map((k) => [k, KIND_WHY[e.kind] as string]),
            ),
          });
          return {
            kind: "choice",
            title: "İki hatayı sınıflandır",
            prompt: "Her durum için hata türünü seç.",
            code: [],
            questions: [q("a", a), q("b", b)],
            hints: [
              "Derleme ve bağlama hatasında .exe hiç oluşmaz; diğer ikisinde program çalışır.",
            ],
            solution: [
              `1: ${a.kind}. ${KIND_WHY[a.kind]}`,
              `2: ${b.kind}. ${KIND_WHY[b.kind]}`,
            ],
          };
        },
      },
    ]),
    generator("zor-hatali-satir", 1, "Zor", [
      {
        name: "eksik noktalı virgül",
        make: (r, first) => {
          const [m1, m2] = first
            ? ["Merhaba", "Hoş geldin"]
            : (pickDistinct(r, MSGS, 2) as [string, string]);
          const code = prog([
            `std::cout << ${lit(m1)} << "\\n";`,
            `std::cout << ${lit(m2)} << "\\n"`,
          ]);
          return {
            kind: "choice",
            title: "Derlenmeyen satırı bul",
            prompt:
              "Bu program derlenmiyor. Hatanın asıl kaynağı hangi satırda ve nasıl düzeltilir?",
            code,
            badCode: true,
            compileError: true,
            questions: [
              choice(
                r,
                "Hata",
                "5. satır: sonda noktalı virgül eksik",
                {
                  "6. satır: return 0; hatalı":
                    "Derleyici eksikliği bu satırda fark eder, ama asıl eksik bir önceki satırın sonundadır.",
                  "1. satır: #include sonunda noktalı virgül eksik":
                    "#include bir ön işlemci yönergesidir; sonuna noktalı virgül konmaz.",
                  "4. satır: \\n yanlış yazılmış":
                    "\\n doğru bir kaçış dizisidir: yeni satıra geçirir.",
                },
                first,
              ),
            ],
            hints: [
              "Her C++ deyimi noktalı virgülle biter. Satır sonlarına tek tek bak.",
            ],
            solution: [
              "5. satırın sonunda noktalı virgül yok. Derleyici deyimin bittiğini anlayamaz ve hatayı çoğu zaman bir sonraki satırda (return 0;) bildirir.",
              `Düzeltme: std::cout << ${lit(m2)} << "\\n";`,
            ],
          };
        },
      },
      {
        name: "yanlış ad",
        make: (r) => {
          const [m1, m2] = pickDistinct(r, MSGS, 2) as [string, string];
          const bad = pick(r, ["cuot", "Cout", "count"]);
          const row = int(r, 0, 1);
          const lines = [
            `std::cout << ${lit(m1)} << "\\n";`,
            `std::cout << ${lit(m2)} << "\\n";`,
          ];
          lines[row] = (lines[row] as string).replace("cout", bad);
          const n = row + 4;
          return {
            kind: "choice",
            title: "Derlenmeyen satırı bul",
            prompt: "Bu program derlenmiyor. Hata hangi satırda?",
            code: prog(lines),
            badCode: true,
            compileError: true,
            questions: [
              choice(r, "Hatalı satır", `${n}. satır`, {
                [`${n === 4 ? 5 : 4}. satır`]:
                  "Bu satırdaki ad doğru yazılmış: std::cout.",
                "1. satır":
                  "#include <iostream> doğru; std::cout bu başlıktan gelir.",
                "3. satır": "int main() { doğru bir main tanımıdır.",
              }),
            ],
            hints: [
              "C++ büyük-küçük harfe duyarlıdır ve adlar harfi harfine doğru yazılmalıdır.",
            ],
            solution: [
              `${n}. satırda std::${bad} yazılmış. <iostream> içinde bu adda bir şey yok; doğrusu std::cout.`,
              "Derleyici tanımadığı bir ad gördüğünde derleme hatası verir. Ad yanlış yazıldığında hata, adın geçtiği satırda bildirilir.",
            ],
          };
        },
      },
      {
        name: "Main",
        make: (r) => {
          const m1 = pick(r, MSGS);
          const code = prog([`std::cout << ${lit(m1)} << "\\n";`]);
          code[2] = "int Main() {";
          return {
            kind: "choice",
            title: "Hangi aşamada hata?",
            prompt:
              "Bu dosya derleyiciden geçiyor ama .exe dosyası oluşmuyor. Neden?",
            code,
            badCode: true,
            compileError: true,
            questions: [
              choice(
                r,
                "Neden",
                "Bağlama hatası: programın başlangıç noktası main bulunamıyor",
                {
                  "Derleme hatası: Main geçersiz bir fonksiyon adı":
                    "Main geçerli bir addır; derleyici onu sıradan bir fonksiyon olarak derler.",
                  "Çalışma zamanı hatası: program açılınca çöküyor":
                    ".exe hiç oluşmadığı için program çalıştırılamaz bile.",
                  "Mantık hatası: çıktı yanlış":
                    "Program üretilmediği için ortada bir çıktı yok.",
                },
              ),
            ],
            hints: [
              "C++ büyük-küçük harfe duyarlıdır. Her programın başlaması için hangi adda bir fonksiyon gerekir?",
            ],
            solution: [
              "Her C++ programı main adlı fonksiyondan başlar. Main ile main farklı adlardır.",
              "Derleyici Main fonksiyonunu sorunsuz derler; .exe'yi oluşturacak bağlayıcı ise main'i bulamaz ve bağlama hatası verir (MSVC'de LNK1561: giriş noktası tanımlanmalıdır).",
            ],
          };
        },
      },
    ]),
  ],
  labLater: [
    "Bir programı bilerek bozup (ör. noktalı virgülü sil) derleyici iletisini oku ve satır numarasını bul.",
    "Aynı programı uyarı düzeyi düşükken ve /W4 ile derleyip çıkan uyarıları karşılaştır.",
  ],
  sources: [
    ref("language/translation_phases", "Çeviri aşamaları"),
    iso("[lex.phases]", "Çeviri aşamaları"),
    msvc("/std (Dil standardı sürümünü belirt)", STD_URL),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [programVeAlgoritma.id]: programVeAlgoritma,
  [derleme.id]: derleme,
};
