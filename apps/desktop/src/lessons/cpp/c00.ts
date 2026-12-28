/**
 * C00 Programlama mantığı (0.7.1): algoritma ve derleme süreci.
 * Sözde kod satırları C++ değildir; kalite aracı yalnız `int main(` içeren kodları derler.
 */
import type { LessonContent } from "../types.ts";
import { generator, int, pick, pickDistinct, shuffle } from "../types.ts";
import { choice, core, iso, lit, msvc, nist, prog, ref } from "./common.ts";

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
        'Sözde kod (pseudocode), bir algoritmayı herhangi bir dilin yazım kurallarına bağlı kalmadan ama kesin biçimde yazma yoludur. Bu derslerde OKU klavyeden bir değer almayı, YAZ ekrana yazmayı, ← oku ise "soldaki ad, sağdaki değeri alsın" anlamına gelir. * çarpma, / bölme işaretidir.',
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
            prompt: `Bir mağaza yüzde ${pct} indirim uyguluyor. Sözde kodu izle; son satırdan sonra indirim ve fiyat kaç olur?`,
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
    nist("algorithm", "Algoritma tanımı"),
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
    "Derleme hatası, yazım ya da tür kurallarına uymayan kodda olur ve derleyici programı hiç üretmez.",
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
        "Hatalar, ne zaman ortaya çıktıklarına ve nasıl fark edildiklerine göre dört türe ayrılır. Türünü bilmek, nerede arayacağını söyler.",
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
        "C++ laboratuvarında kendi yazdığın kodu derleyip çalıştırabilirsin; internet gerekmez. Laboratuvar, C ve C++ derleyici paketini kullanır. Paket kurulu değilse Ayarlar içindeki Bileşenler bölümünden kurulur; indirme yalnız bu adımda gerekir.",
        "Programın bilgisayarındaki öteki dosyalara dokunamayan ayrı bir alanda çalışır. Çıktı tahmini, değer hesaplama ve eksik kod soruları derleyici paketi olmadan da çözülür.",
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
    generator("orta-hata-turu", 2, "Orta", [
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
      {
        name: "eldeki dosyalardan aşama",
        make: (r) => {
          const ad = pick(r, ["fis", "notlar", "merhaba", "stok"]);
          const v = pick(r, [
            {
              kind: "Derleme hatası",
              files: [`${ad}.cpp`],
              ne: "Derleme komutu hata verip durdu.",
              iz: "Nesne dosyası (.obj) bile oluşmadı; demek ki derleyici kaynak kodu çeviremedi.",
              ilk: "Derleyicinin bildirdiği satırı ve bir öncekini incelemek",
            },
            {
              kind: "Bağlama hatası",
              files: [`${ad}.cpp`, `${ad}.obj`],
              ne: "Komut hata verip durdu; .exe dosyası oluşmadı.",
              iz: ".obj oluştuğu için derleme bitmiştir; .exe olmadığı için parçalar birleştirilememiştir.",
              ilk: "Bulunamayan parçanın (ör. main) adını ve yazımını kontrol etmek",
            },
            {
              kind: "Çalışma zamanı hatası",
              files: [`${ad}.cpp`, `${ad}.obj`, `${ad}.exe`],
              ne: "Program açıldı, ilk satırı yazdı ve işini bitiremeden kapandı.",
              iz: ".exe oluştuğu için derleme ve bağlama başarılıdır; program çalışırken durmuştur.",
              ilk: "Programı kapatan girdiyi bulup o andaki işlemi incelemek",
            },
            {
              kind: "Mantık hatası",
              files: [`${ad}.cpp`, `${ad}.obj`, `${ad}.exe`],
              ne: "Program sonuna kadar çalıştı; ama yazdığı toplam, elle hesaplanandan farklı.",
              iz: "Bütün aşamalar tamamlanmış ve program normal bitmiştir; yanlış olan yalnız sonuçtur.",
              ilk: "Hesabı örnek değerlerle elle yapıp koddaki formülle karşılaştırmak",
            },
          ]);
          const adimlar: Record<string, string> = {
            "Derleyicinin bildirdiği satırı ve bir öncekini incelemek":
              "Bu adım derleme hatasında işe yarar; burada derleyici işini bitirmiş.",
            "Bulunamayan parçanın (ör. main) adını ve yazımını kontrol etmek":
              "Bu adım bağlama hatasında işe yarar; önce .obj ve .exe dosyalarından hangisinin oluştuğuna bak.",
            "Programı kapatan girdiyi bulup o andaki işlemi incelemek":
              "Bu adım, çalışırken duran programda işe yarar.",
            "Hesabı örnek değerlerle elle yapıp koddaki formülle karşılaştırmak":
              "Bu adım, program sonuna kadar çalışıp yanlış sonuç verdiğinde işe yarar.",
          };
          return {
            kind: "choice",
            title: "Eldeki dosyalardan aşamayı bul",
            prompt: `${v.ne} Klasörde şu dosyalar var: ${v.files.join(", ")}. Hata hangi türdendir ve ilk ne yapılmalıdır?`,
            code: [],
            questions: [
              {
                id: "tur",
                label: "Hata türü",
                options: shuffle(r, Object.keys(KIND_WHY)),
                answer: v.kind,
                why: Object.fromEntries(
                  Object.keys(KIND_WHY)
                    .filter((k) => k !== v.kind)
                    .map((k) => [k, v.iz]),
                ),
              },
              {
                id: "adim",
                label: "İlk adım",
                options: shuffle(r, Object.keys(adimlar)),
                answer: v.ilk,
                why: Object.fromEntries(
                  Object.entries(adimlar).filter(([k]) => k !== v.ilk),
                ),
              },
            ],
            hints: [
              "Derleyici .obj dosyasını, bağlayıcı .exe dosyasını üretir. Hangisi eksikse sorun ondan önceki aşamadadır.",
            ],
            solution: [
              `${v.kind}. ${v.iz}`,
              `İlk adım: ${v.ilk.charAt(0).toLocaleLowerCase("tr")}${v.ilk.slice(1)}.`,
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
              "5. satırın sonunda noktalı virgül yok. Derleyici deyimin bittiğini anlayamaz. Clang (PraxByte’taki derleyici) 5. satırın sonunu, MSVC ise bir sonraki satırı (return 0;) gösterir.",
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

/* ---------------- Ders 3: Problem çözme ve akış ---------------- */

const STRUCT: { line: string; kind: "Sıra" | "Karar" | "Tekrar" }[] = [
  { line: "toplam ← fiyat * adet", kind: "Sıra" },
  { line: "YAZ ortalama", kind: "Sıra" },
  { line: "OKU bakiye", kind: "Sıra" },
  { line: 'EĞER not >= 50 İSE YAZ "Geçti"', kind: "Karar" },
  { line: 'EĞER bakiye < tutar İSE YAZ "Yetersiz bakiye"', kind: "Karar" },
  { line: "EĞER saat > 1 İSE ücret ← ücret + 10", kind: "Karar" },
  { line: "i ≤ 10 OLDUKÇA TEKRARLA", kind: "Tekrar" },
  { line: "stok > 0 OLDUKÇA TEKRARLA", kind: "Tekrar" },
  { line: "sayaç < öğrenciSayısı OLDUKÇA TEKRARLA", kind: "Tekrar" },
];

const STRUCT_WHY: Record<string, string> = {
  Sıra: "Bu satır koşulsuz, bir kez ve yazıldığı yerde çalışır; sıralı bir adımdır.",
  Karar:
    "EĞER ... İSE bir koşula göre adımın yapılıp yapılmayacağını seçer; bu bir karardır.",
  Tekrar:
    "OLDUKÇA TEKRARLA, koşul doğru kaldıkça aynı adımları yineler; bu bir tekrardır.",
};

const SHAPES: { step: string; shape: string }[] = [
  { step: "BAŞLA", shape: "Oval (başla / bitir)" },
  { step: "BİTİR", shape: "Oval (başla / bitir)" },
  { step: "OKU fiyat", shape: "Paralelkenar (girdi / çıktı)" },
  { step: "YAZ toplam", shape: "Paralelkenar (girdi / çıktı)" },
  { step: "toplam ← toplam + fiyat", shape: "Dikdörtgen (işlem)" },
  { step: "ücret ← saat * 15", shape: "Dikdörtgen (işlem)" },
  { step: "bakiye >= tutar ?", shape: "Eşkenar dörtgen (karar)" },
  { step: "sayı < 0 ?", shape: "Eşkenar dörtgen (karar)" },
];

const SHAPE_WHY: Record<string, string> = {
  "Oval (başla / bitir)":
    "Oval yalnız akışın başladığı ve bittiği yeri gösterir.",
  "Paralelkenar (girdi / çıktı)":
    "Paralelkenar dışarıdan veri alma (OKU) ya da ekrana yazma (YAZ) içindir.",
  "Dikdörtgen (işlem)": "Dikdörtgen bir hesaplama ya da atama işlemi içindir.",
  "Eşkenar dörtgen (karar)":
    "Eşkenar dörtgen evet/hayır cevabı olan bir soru içindir; iki çıkışı vardır.",
};

const PROBLEMS: { name: string; parts: string[] }[] = [
  {
    name: "Bankamatikten para çekme",
    parts: [
      "Şifrenin doğru olup olmadığını denetlemek",
      "Bakiyenin istenen tutara yetip yetmediğine karar vermek",
      "Para verildikten sonra bakiyeyi azaltmak",
    ],
  },
  {
    name: "Market sepetinin toplamını bulma",
    parts: [
      "Her ürün için fiyat ile adedi çarpmak",
      "Ara tutarları toplayıp sepet toplamını bulmak",
      "Toplam 500 TL'yi geçiyorsa indirimi uygulamak",
    ],
  },
  {
    name: "Otopark ücretini hesaplama",
    parts: [
      "Giriş ve çıkış saatinden kalış süresini bulmak",
      "Süreyi başlayan saatlere yuvarlamak",
      "Saat sayısını saatlik ücretle çarpmak",
    ],
  },
  {
    name: "Sınıfın not ortalamasını bulma",
    parts: [
      "Bütün notları tek tek okumak",
      "Notları toplamak",
      "Toplamı öğrenci sayısına bölmek",
    ],
  },
];

const problemCozme: LessonContent = {
  id: "cpp.c00-problem-cozme",
  topic: "cpp.C00.problem-cozme",
  why: "Gerçek problemler tek adımda çözülmez. Problemi küçük parçalara bölmek, her parçanın akışını çizmek ve örnek veriyle elle sınamak, kod yazmadan önce hataların çoğunu yakalamanı sağlar.",
  use: "Bankamatik, market kasası, otopark makinesi gibi her sistem önce parçalara ayrılır; her parça sıra, karar ve tekrar yapılarıyla tasarlanır, sonra koda dönüştürülür.",
  intro: [
    {
      heading: "Problemi parçalara bölmek",
      paragraphs: [
        "Büyük bir problem karşısında ilk iş, onu daha küçük ve tek başına çözülebilir alt problemlere (subproblem) bölmektir. Buna ayrıştırma (decomposition) denir.",
        'Örneğin "sınıfın not ortalamasını bul" problemi üç alt probleme ayrılır: notları okumak, notları toplamak ve toplamı öğrenci sayısına bölmek. Her parça kolaydır; birlikte asıl problemi çözerler.',
      ],
      table: {
        head: ["Problem", "Alt problemler"],
        rows: [
          [
            "Market sepeti toplamı",
            "Fiyat × adet; ara tutarları topla; indirim varsa uygula",
          ],
          [
            "Bankamatikten para çekme",
            "Şifreyi denetle; bakiye yeterli mi karar ver; bakiyeyi azalt",
          ],
          [
            "Otopark ücreti",
            "Kalış süresini bul; saate yuvarla; saatlik ücretle çarp",
          ],
        ],
      },
    },
    {
      heading: "Sıra, karar, tekrar",
      paragraphs: [
        "Her alt problem üç temel yapıyla yazılır. Sıra (sequence): adımlar yazıldığı sırayla bir kez yapılır. Karar (selection): bir koşula göre farklı adım seçilir. Tekrar (iteration): koşul doğru kaldıkça adımlar yinelenir.",
        "Koşullarda ≤ “küçük ya da eşit”, ≥ “büyük ya da eşit” demektir. Klavyede bu işaretler olmadığından programlama dillerinde <= ve >= yazılır; derslerde iki yazımı da göreceksin.",
        "Aşağıdaki sözde kod üçünü birden kullanır: 1'den n'ye kadar sayıların toplamını bulur ve toplam 100'ü geçerse uyarı yazar.",
      ],
      code: [
        "OKU n",
        "toplam ← 0",
        "i ← 1",
        "i ≤ n OLDUKÇA TEKRARLA:",
        "    toplam ← toplam + i",
        "    i ← i + 1",
        "YAZ toplam",
        'EĞER toplam > 100 İSE YAZ "Büyük toplam"',
      ],
    },
    {
      heading: "Akış şeması",
      paragraphs: [
        "Akış şeması (flowchart), algoritmayı şekillerle ve oklarla çizer. Her şeklin bir anlamı vardır; oklar hangi adımdan sonra hangisine geçildiğini gösterir.",
        "Karar şeklinden iki ok çıkar: biri koşul doğruysa (Evet), biri yanlışsa (Hayır). Tekrar, bir okun geriye, karar şekline dönmesiyle çizilir.",
      ],
      table: {
        head: ["Şekil", "Anlamı", "Örnek"],
        rows: [
          ["Oval", "Başla / bitir", "BAŞLA"],
          ["Paralelkenar", "Girdi / çıktı", "OKU fiyat, YAZ toplam"],
          ["Dikdörtgen", "İşlem", "toplam ← toplam + fiyat"],
          ["Eşkenar dörtgen", "Karar (Evet / Hayır)", "bakiye >= tutar ?"],
        ],
      },
    },
    {
      heading: "Örnek veriyle elle sınama",
      paragraphs: [
        "Algoritma yazıldıktan sonra küçük bir örnek girdi seçilir ve her adım bir tabloya işlenir. Sonuç elle hesaplanan doğru cevapla karşılaştırılır.",
        "Yukarıdaki toplam algoritması n = 4 ile şöyle ilerler. Her satır tekrarın bir turudur; koşul yanlış olunca tekrar biter.",
      ],
      table: {
        head: [
          "Tur",
          "i (tur başı)",
          "i ≤ n ?",
          "toplam (tur sonu)",
          "i (tur sonu)",
        ],
        rows: [
          ["1", "1", "Evet", "1", "2"],
          ["2", "2", "Evet", "3", "3"],
          ["3", "3", "Evet", "6", "4"],
          ["4", "4", "Evet", "10", "5"],
          ["–", "5", "Hayır: tekrar biter", "10", "5"],
        ],
      },
    },
  ],
  details: [
    {
      heading: "Sınır değerleriyle sınama",
      paragraphs: [
        'Bir algoritmayı yalnız "ortalama" bir girdiyle sınamak yetmez. Koşulun tam sınırındaki değerler (ör. geçme notu 50 ise 49, 50 ve 51) en çok hatanın çıktığı yerlerdir.',
        'Ayrıca en küçük girdi (n = 0, boş liste) ve olağan dışı girdiler (bütün sayıların negatif olması) da denenir. "En büyüğü bul" algoritması en büyük değeri 0 ile başlatırsa, bütün sayılar negatif olduğunda yanlış olarak 0 yazar.',
      ],
      code: [
        "enBüyük ← 0          // HATALI başlangıç",
        "HER sayı İÇİN:",
        "    EĞER sayı > enBüyük İSE enBüyük ← sayı",
        "YAZ enBüyük",
      ],
    },
    {
      heading: "Önce plan, sonra kod",
      paragraphs: [
        "Sözde kod ve akış şeması dilden bağımsızdır. Aynı plan C++, Python ya da başka bir dille yazılabilir. Hata planda ise hangi dilde yazılırsa yazılsın program yanlış çalışır.",
        "İlerleyen derslerde karar yapısı C++'ta if, tekrar yapısı while ve for olarak karşına çıkacak. Bu dersteki sözde kodlar o derslerin hazırlığıdır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Ayrıştırma",
      en: "decomposition",
      meaning:
        "Büyük bir problemi küçük, tek başına çözülebilir parçalara bölme.",
    },
    {
      tr: "Akış şeması",
      en: "flowchart",
      meaning: "Algoritmayı şekiller ve oklarla gösteren çizim.",
    },
    {
      tr: "Sıra",
      en: "sequence",
      meaning: "Adımların yazıldığı sırayla bir kez yapılması.",
    },
    {
      tr: "Karar",
      en: "selection, decision",
      meaning: "Bir koşula göre farklı adımların seçilmesi.",
    },
    {
      tr: "Tekrar",
      en: "iteration, loop",
      meaning: "Koşul doğru kaldıkça adımların yinelenmesi.",
    },
    {
      tr: "Sınır değeri",
      en: "boundary value",
      meaning: "Bir koşulun doğrudan yanlışa döndüğü noktadaki girdi.",
    },
  ],
  mistakes: [
    {
      mistake: "Problemi bölmeden tek parça çözmeye çalışmak",
      why: "Bütün adımlar aynı anda düşünülünce bir adım kolayca unutulur ve hatanın yeri bulunamaz.",
      fix: "Önce alt problemleri liste hâlinde yaz, sonra her birini ayrı ayrı çöz.",
    },
    {
      mistake: "Tekrarın sayacını artırmayı unutmak",
      why: "i ← i + 1 satırı yoksa i hep 1 kalır, i ≤ n koşulu hiç yanlış olmaz ve tekrar bitmez.",
      fix: "Her tekrarda durma koşuluna yaklaştıran bir adım olduğunu elle izleyerek denetle.",
    },
    {
      mistake: "Bir eksik ya da bir fazla tur",
      why: "i < n ile i ≤ n arasındaki fark bir turdur. Yanlış seçilirse son sayı toplanmaz ya da fazladan bir sayı eklenir.",
      fix: "Küçük bir n (ör. 3) ile tabloyu doldur ve son turda hangi i değerinin işlendiğine bak.",
    },
    {
      mistake: "Yalnız kolay girdiyle sınamak",
      why: "Hatalar çoğunlukla sınırda (50 notu, 0 adet, negatif sayılar) ortaya çıkar.",
      fix: "Sınama listene sınır değerlerini ve olağan dışı girdileri de ekle.",
    },
  ],
  realWorld: [
    "Otopark makineleri ilk saat için sabit ücret alır, sonraki her saat için ek ücret ekler; bu bir karar ve bir işlemden oluşan küçük bir algoritmadır.",
    "Fabrikalardaki üretim sayaçları her ürün geçtiğinde sayacı bir artırır ve hedefe ulaşınca uyarı verir; tekrar ve karar birlikte kullanılır.",
    "Yazılım ekipleri yeni bir özelliği planlarken akış şeması çizer ve test uzmanları sınır değerlerini ayrıca dener.",
  ],
  exercises: [
    generator("kolay-akis", 1, "Kolay", [
      {
        name: "yapı türü",
        make: (r, first) => {
          const s = first
            ? (STRUCT[3] as (typeof STRUCT)[number])
            : pick(r, STRUCT);
          const wrong = Object.fromEntries(
            (["Sıra", "Karar", "Tekrar"] as const)
              .filter((k) => k !== s.kind)
              .map((k) => [k, STRUCT_WHY[s.kind] as string]),
          );
          return {
            kind: "choice",
            title: "Yapıyı tanı",
            prompt: "Aşağıdaki sözde kod satırı hangi temel yapıya örnektir?",
            code: [s.line],
            questions: [choice(r, "Yapı türü", s.kind, wrong)],
            hints: [
              "EĞER bir karar, OLDUKÇA TEKRARLA bir tekrar işaretidir; ikisi de yoksa adım sıralıdır.",
            ],
            solution: [`Cevap: ${s.kind}.`, STRUCT_WHY[s.kind] as string],
          };
        },
      },
      {
        name: "akış şeması şekli",
        make: (r) => {
          const s = pick(r, SHAPES);
          const wrong = Object.fromEntries(
            Object.keys(SHAPE_WHY)
              .filter((k) => k !== s.shape)
              .map((k) => [k, SHAPE_WHY[k] as string]),
          );
          return {
            kind: "choice",
            title: "Doğru şekli seç",
            prompt: `Akış şemasında "${s.step}" adımı hangi şekille çizilir?`,
            code: [],
            questions: [choice(r, "Şekil", s.shape, wrong)],
            hints: [
              "Adım bir başlangıç/bitiş mi, veri alma/yazma mı, hesaplama mı, yoksa evet/hayır sorusu mu?",
            ],
            solution: [`Cevap: ${s.shape}.`, SHAPE_WHY[s.shape] as string],
          };
        },
      },
      {
        name: "alt problem",
        make: (r) => {
          const p = pick(r, PROBLEMS);
          const answer = pick(r, p.parts);
          const others = PROBLEMS.filter((q) => q !== p);
          const wrong = Object.fromEntries(
            pickDistinct(r, others, 2).map((q) => [
              pick(r, q.parts),
              `Bu adım "${q.name}" problemine ait; bu problemde böyle bir veri yok.`,
            ]),
          );
          return {
            kind: "choice",
            title: "Alt problemi bul",
            prompt: `"${p.name}" problemi alt problemlere bölünüyor. Aşağıdakilerden hangisi bu problemin bir alt problemidir?`,
            code: [],
            questions: [choice(r, "Alt problem", answer, wrong)],
            hints: [
              "Problemin girdisini ve çıktısını düşün; seçenek bu verilerle mi çalışıyor?",
            ],
            solution: [
              `Cevap: "${answer}".`,
              `"${p.name}" problemi şu parçalara ayrılır: ${p.parts.join("; ")}.`,
            ],
          };
        },
      },
    ]),
    generator("orta-sinama", 1, "Orta", [
      {
        name: "geçme kararı",
        make: (r, first) => {
          const limit = first ? 50 : pick(r, [45, 50, 60]);
          const note = first
            ? 50
            : pick(r, [limit - 1, limit, limit + 1, int(r, 0, 100)]);
          const pass = note >= limit;
          const answer = pass ? "Geçti" : "Kaldı";
          const other = pass ? "Kaldı" : "Geçti";
          return {
            kind: "choice",
            title: "Kararı izle",
            prompt: `not = ${note} girildiğinde algoritma ekrana ne yazar?`,
            code: [
              "OKU not",
              `EĞER not >= ${limit} İSE`,
              '    YAZ "Geçti"',
              "DEĞİLSE",
              '    YAZ "Kaldı"',
            ],
            questions: [
              choice(r, "Ekrana yazılan", answer, {
                [other]: `${note} >= ${limit} karşılaştırması ${pass ? "doğrudur" : "yanlıştır"}; >= işareti eşitliği de kapsar.`,
                "Hiçbir şey yazmaz":
                  "DEĞİLSE kolu sayesinde iki durumdan biri mutlaka yazılır.",
              }),
            ],
            hints: [
              `Önce ${note} >= ${limit} sorusunun cevabını bul; sonra hangi kolun çalıştığına bak.`,
            ],
            solution: [
              `${note} >= ${limit} ${pass ? "doğrudur" : "yanlıştır"}, bu yüzden ${pass ? "EĞER" : "DEĞİLSE"} kolu çalışır ve "${answer}" yazılır.`,
              "Sınırdaki değeri (ör. tam geçme notu) denemek, >= ile > arasındaki farkı yakalamanın en iyi yoludur.",
            ],
          };
        },
      },
      {
        name: "tekrarla toplam",
        make: (r) => {
          const n = int(r, 3, 7);
          const total = (n * (n + 1)) / 2;
          return {
            kind: "predict",
            title: "Tekrarı elle izle",
            prompt: `n = ${n} için algoritmayı izle. Tekrar bittiğinde toplam ve i kaç olur?`,
            code: [
              `n ← ${n}`,
              "toplam ← 0",
              "i ← 1",
              "i ≤ n OLDUKÇA TEKRARLA:",
              "    toplam ← toplam + i",
              "    i ← i + 1",
            ],
            fields: [
              {
                key: "toplam",
                label: "toplam",
                answer: total,
                format: "signed",
              },
              { key: "i", label: "i", answer: n + 1, format: "signed" },
            ],
            traps: [
              {
                values: { toplam: total - n },
                message: `Son tur da yapılır: i = ${n} iken i ≤ n doğrudur ve ${n} de toplama eklenir.`,
              },
              {
                values: { i: n },
                message: `Son turda i, ${n} değerinden ${n + 1} değerine artar; koşul ancak o zaman yanlış olur.`,
              },
            ],
            hints: [
              "Tur, i (tur başı), toplam ve i (tur sonu) sütunlarıyla bir tablo kur.",
            ],
            solution: [
              `toplam sırasıyla ${Array.from({ length: n }, (_, k) => ((k + 1) * (k + 2)) / 2).join(", ")} olur.`,
              `i = ${n + 1} olduğunda ${n + 1} ≤ ${n} yanlıştır ve tekrar biter. Sonuç: toplam = ${total}, i = ${n + 1}.`,
            ],
          };
        },
      },
      {
        name: "otopark ücreti",
        make: (r) => {
          const first = pick(r, [20, 25, 30]);
          const extra = pick(r, [10, 15]);
          const hours = int(r, 1, 6);
          const fee = hours > 1 ? first + (hours - 1) * extra : first;
          return {
            kind: "predict",
            title: "Otopark ücretini hesapla",
            prompt: `Araç ${hours} saat kaldı. Algoritmanın yazdığı ücret kaç TL olur?`,
            code: [
              `saat ← ${hours}`,
              `ücret ← ${first}`,
              "EĞER saat > 1 İSE",
              `    ücret ← ücret + (saat - 1) * ${extra}`,
              "YAZ ücret",
            ],
            fields: [
              { key: "ucret", label: "ücret", answer: fee, format: "signed" },
            ],
            traps: [
              {
                values: { ucret: first + hours * extra },
                message: `İlk saat ${first} TL'ye dahildir; ek ücret yalnız sonraki ${hours - 1} saat için eklenir.`,
              },
            ],
            hints: ["Önce koşulun (saat > 1) doğru olup olmadığına bak."],
            solution:
              hours > 1
                ? [
                    `${hours} > 1 doğrudur; ücret = ${first} + (${hours} - 1) × ${extra} = ${fee} TL.`,
                  ]
                : [
                    `1 > 1 yanlıştır; ek ücret eklenmez ve ücret ${first} TL kalır.`,
                  ],
          };
        },
      },
    ]),
    generator("zor-tasarim", 1, "Zor", [
      {
        name: "adımları sırala",
        make: (r) => {
          const right =
            "OKU notlar → toplam ← notların toplamı → ortalama ← toplam / adet → YAZ ortalama";
          return {
            kind: "choice",
            title: "Doğru akışı seç",
            prompt:
              "Bir sınıfın not ortalamasını bulan algoritmanın adımları hangi sırada olmalıdır?",
            code: [],
            questions: [
              choice(r, "Doğru sıra", right, {
                "toplam ← notların toplamı → OKU notlar → ortalama ← toplam / adet → YAZ ortalama":
                  "Notlar okunmadan toplanamaz; kullanılan veri daha önceki bir adımda üretilmiş olmalı.",
                "OKU notlar → ortalama ← toplam / adet → toplam ← notların toplamı → YAZ ortalama":
                  "Ortalama hesaplanırken toplam henüz bulunmamıştır.",
                "OKU notlar → toplam ← notların toplamı → YAZ ortalama → ortalama ← toplam / adet":
                  "Ortalama hesaplanmadan yazılırsa ekranda anlamlı bir değer olmaz.",
              }),
            ],
            hints: [
              "Her adım için şunu sor: bu adımın kullandığı değer daha önce üretildi mi?",
            ],
            solution: [
              "Doğru sıra girdi → işlem → işlem → çıktıdır: önce notlar okunur, sonra toplanır, sonra adede bölünür, en sonda yazılır.",
            ],
          };
        },
      },
      {
        name: "hatayı yakalayan girdi",
        make: (r) => {
          const neg = Array.from({ length: 3 }, () => -int(r, 1, 30));
          const mixA = [int(r, 1, 30), -int(r, 1, 30), int(r, 1, 30)];
          const mixB = [int(r, 1, 30), int(r, 1, 30), int(r, 1, 30)];
          const mixC = [0, int(r, 1, 30), -int(r, 1, 30)];
          const fmt = (a: number[]) => a.join(", ");
          const why =
            "Listede en az bir pozitif sayı var; enBüyük 0'dan başlasa da doğru değere ulaşılır.";
          const wrong: Record<string, string> = {};
          for (const a of [mixA, mixB, mixC]) wrong[fmt(a)] = why;
          return {
            kind: "choice",
            title: "Hatayı ortaya çıkaran girdi",
            prompt:
              'Aşağıdaki "en büyüğü bul" algoritmasında bir hata var. Hangi girdi listesi bu hatayı ortaya çıkarır (yanlış sonuç yazdırır)?',
            code: [
              "enBüyük ← 0",
              "HER sayı İÇİN:",
              "    EĞER sayı > enBüyük İSE enBüyük ← sayı",
              "YAZ enBüyük",
            ],
            questions: [choice(r, "Hatayı gösteren girdi", fmt(neg), wrong)],
            hints: [
              "enBüyük'ün başlangıç değeri listede olmayan bir sayı. Hangi listede hiçbir sayı bu değeri geçemez?",
            ],
            solution: [
              `Girdi ${fmt(neg)} iken hiçbir sayı 0'dan büyük değildir; algoritma listede olmayan 0 değerini yazar. Doğru cevap ${Math.max(...neg)} olmalıydı.`,
              "Düzeltme: enBüyük, listenin ilk sayısıyla başlatılır.",
            ],
          };
        },
      },
      {
        name: "yarılama sayacı",
        make: (r) => {
          const x0 = int(r, 6, 100);
          let x = x0;
          let count = 0;
          const seen: number[] = [];
          while (x > 0) {
            x = Math.floor(x / 2);
            count += 1;
            seen.push(x);
          }
          return {
            kind: "predict",
            title: "Kaç turda biter?",
            prompt: `x = ${x0} için algoritmayı izle. "tam bölme" kalanı atar (ör. 7 / 2 = 3). Tekrar bittiğinde sayaç kaç olur?`,
            code: [
              `x ← ${x0}`,
              "sayaç ← 0",
              "x > 0 OLDUKÇA TEKRARLA:",
              "    x ← x tam bölme 2",
              "    sayaç ← sayaç + 1",
              "YAZ sayaç",
            ],
            fields: [
              { key: "sayac", label: "sayaç", answer: count, format: "signed" },
            ],
            traps: [
              {
                values: { sayac: count - 1 },
                message: `x'in 1 olduğu tur da sayılır: 1 tam bölme 2 = 0 olur ve sayaç bir kez daha artar.`,
              },
            ],
            hints: ["x'in her turdan sonraki değerlerini sırayla yaz."],
            solution: [
              `x sırasıyla ${seen.join(", ")} olur.`,
              `x = 0 olduğunda x > 0 yanlıştır ve tekrar biter. Sayaç = ${count}.`,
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

export const LESSONS: Record<string, LessonContent> = {
  [programVeAlgoritma.id]: programVeAlgoritma,
  [problemCozme.id]: problemCozme,
  [derleme.id]: derleme,
};
