/**
 * C11 Kullanıcı tanımlı türler (0.7.1C): struct, enum ve enum class, union ve std::variant.
 * enum class değerleri doğrudan yazdırılamadığı için izleme ve tahmin anahtarları
 * static_cast<int>(...) biçimindedir. union'ın etkin olmayan üyesini okumak tanımsız davranış
 * olduğundan yalnız çalıştırılmayan parça olarak gösterilir.
 */
import type { LessonContent, TraceStep } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import { choice, core, ek, prog, ref } from "./common.ts";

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

const STR = ["#include <iostream>", "#include <string>"];

/* ================= Ders: struct ================= */

const ST_TRACE = fprog(
  [
    "struct Ogrenci {",
    "    std::string ad;",
    "    int vize;",
    "    int sinav;",
    "};",
    "",
    "double ortalama(const Ogrenci& o) {",
    "    return o.vize * 0.4 + o.sinav * 0.6;",
    "}",
  ],
  [
    'Ogrenci a = {"Ece", 70, 85};',
    'Ogrenci b = {"Can", 90, 60};',
    "b.sinav += 10;",
    "const Ogrenci& iyi = (ortalama(a) >= ortalama(b)) ? a : b;",
    'std::cout << iyi.ad << " " << ortalama(iyi) << "\\n";',
  ],
  STR,
);

const structDers: LessonContent = {
  id: "cpp.c11-struct",
  topic: "cpp.C11.struct",
  why: "Gerçek dünyadaki şeyler birden çok bilgiden oluşur: bir öğrencinin adı, vize ve sınav notu vardır. Bunları ayrı ayrı değişkenlerde tutmak hem karışıklık yaratır hem de fonksiyonlara aktarmayı zorlaştırır. struct, birbirine ait bilgileri tek bir türde toplar.",
  use: "Öğrenci kaydı, ürün kartı, koordinat, tarih ya da oyun karakteri gibi her veri modeli struct ile başlar. Dosyalardan okunan kayıtlar ve ağdan gelen mesajlar da çoğunlukla struct'lara yerleştirilir.",
  intro: [
    {
      heading: "struct tanımı",
      paragraphs: [
        "struct Ogrenci { std::string ad; int vize; int sinav; }; yeni bir tür tanımlar. Süslü parantezlerin içindekiler üyelerdir (member). Tanımın sonundaki noktalı virgül zorunludur.",
        "Tür tanımlandıktan sonra int gibi kullanılır: Ogrenci a; bir değişken oluşturur ve a'nın içinde ad, vize ve sinav adlı üç üye bulunur.",
      ],
    },
    {
      heading: "Üye erişimi ve toplu başlatma",
      paragraphs: [
        'Üyelere nokta işleciyle ulaşılır: a.vize = 70;. Değişken oluşturulurken üyeler süslü parantezle sırayla verilebilir: Ogrenci a = {"Ece", 70, 85}; Buna toplu başlatma (aggregate initialization) denir.',
        "Adım adım izleme iki öğrenciyi oluşturuyor, birinin notunu güncelliyor ve ortalaması yüksek olanı buluyor.",
      ],
      code: fprog(
        ["struct Nokta {", "    int x;", "    int y;", "};"],
        [
          "Nokta p = {3, 4};",
          "p.x += 2;",
          'std::cout << p.x << "," << p.y << "\\n";',
        ],
      ),
      output: ["5,4"],
    },
    {
      heading: "struct dizisi",
      paragraphs: [
        "Aynı türden birçok kayıt dizide tutulabilir: Ogrenci sinif[30]; Her eleman bir Ogrenci'dir: sinif[2].ad.",
      ],
      code: fprog(
        ["struct Urun {", "    std::string ad;", "    int adet;", "};"],
        [
          'Urun depo[3] = {{"kalem", 12}, {"silgi", 5}, {"defter", 8}};',
          "int toplam = 0;",
          "for (int i = 0; i < 3; i++) {",
          "    toplam += depo[i].adet;",
          "}",
          'std::cout << depo[1].ad << " " << toplam << "\\n";',
        ],
        STR,
      ),
      output: ["silgi 25"],
    },
  ],
  details: [
    {
      heading: "Kopyalama",
      paragraphs: [
        "Ogrenci b = a; bütün üyeleri kopyalar; ikisi ayrı nesnelerdir. Bu yüzden struct'ı değerle alan fonksiyon kopya üzerinde çalışır. Okumak için const referans, değiştirmek için referans kullanılır.",
      ],
      code: fprog(
        [
          "struct Hesap {",
          "    int bakiye;",
          "};",
          "",
          "void yatir(Hesap& h, int tutar) {",
          "    h.bakiye += tutar;",
          "}",
        ],
        [
          "Hesap h = {100};",
          "Hesap kopya = h;",
          "yatir(h, 50);",
          'std::cout << h.bakiye << " " << kopya.bakiye << "\\n";',
        ],
      ),
      output: ["150 100"],
    },
    {
      heading: "Pointer ile erişim: ->",
      paragraphs: [
        "Bir struct'ı gösteren pointer üzerinden üyeye ulaşmak için (*p).x yerine kısaca p->x yazılır.",
      ],
      code: fprog(
        ["struct Nokta {", "    int x;", "    int y;", "};"],
        [
          "Nokta n = {1, 2};",
          "Nokta* p = &n;",
          "p->y = 9;",
          'std::cout << n.y << "\\n";',
        ],
      ),
      output: ["9"],
    },
    {
      heading: "Varsayılan üye değerleri",
      paragraphs: [
        "Üyelere tanımda varsayılan değer verilebilir: struct Ayar { int ses = 50; bool acik = true; }; Ayar a; yazınca ses 50 olur. Varsayılan değer verilmeyen int üye, yerel bir değişkende başlatılmadan kalır.",
      ],
    },
  ],
  trace: {
    code: ST_TRACE,
    vars: ["a.ad", "a.vize", "a.sinav", "b.ad", "b.sinav", "iyi.ad"],
    steps: [
      st(
        null,
        {},
        [],
        "Ogrenci türü üç üyeden oluşur. ortalama fonksiyonu öğrenciyi const referansla alır: kopyalamaz, değiştirmez.",
      ),
      st(
        at(ST_TRACE, 'Ogrenci a = {"Ece", 70, 85};'),
        { "a.ad": '"Ece"', "a.vize": "70", "a.sinav": "85" },
        [],
        "Toplu başlatma: üyeler tanımdaki sırayla dolar.",
      ),
      st(
        at(ST_TRACE, 'Ogrenci b = {"Can", 90, 60};'),
        { "a.ad": '"Ece"', "b.ad": '"Can"', "b.sinav": "60" },
        [],
        "İkinci öğrenci.",
      ),
      st(
        at(ST_TRACE, "b.sinav += 10;"),
        { "b.ad": '"Can"', "b.sinav": "70" },
        [],
        "Yalnız b'nin sinav üyesi değişti.",
      ),
      st(
        at(
          ST_TRACE,
          "const Ogrenci& iyi = (ortalama(a) >= ortalama(b)) ? a : b;",
        ),
        { "iyi.ad": '"Ece"' },
        [],
        "Ece: 70 × 0.4 + 85 × 0.6 = 79. Can: 90 × 0.4 + 70 × 0.6 = 78. iyi, a'ya bağlanır.",
      ),
      st(
        at(ST_TRACE, 'std::cout << iyi.ad << " " << ortalama(iyi) << "\\n";'),
        { "iyi.ad": '"Ece"' },
        ["Ece 79"],
        "En yüksek ortalama Ece'nin.",
      ),
    ],
  },
  terms: [
    {
      tr: "Yapı",
      en: "struct",
      meaning:
        "Birbirine ait verileri tek türde toplayan kullanıcı tanımlı tür.",
    },
    { tr: "Üye", en: "member", meaning: "struct'ın içindeki değişken." },
    {
      tr: "Toplu başlatma",
      en: "aggregate initialization",
      meaning: "Üyeleri süslü parantezle sırayla verme.",
    },
    {
      tr: "Ok işleci",
      en: "arrow operator (->)",
      meaning: "Pointer üzerinden üyeye erişim.",
    },
  ],
  mistakes: [
    {
      mistake: "Tanımın sonundaki ; işaretini unutmak",
      why: "struct tanımı bir bildirimdir ve noktalı virgülle biter; yoksa sonraki satırda anlaşılmaz hatalar çıkar.",
      fix: "}; ile bitir.",
    },
    {
      mistake: "Değerle alıp değiştirmeyi beklemek",
      why: "Değerle aktarılan struct kopyadır; değişiklik çağırana yansımaz.",
      fix: "Değiştirmek için Ogrenci&, okumak için const Ogrenci& kullan.",
    },
    {
      mistake: "Toplu başlatmada sırayı karıştırmak",
      why: "Değerler tanımdaki üye sırasıyla eşleşir.",
      fix: "Üye sırasını kontrol et ya da üyeleri tek tek ata.",
    },
  ],
  realWorld: [
    "Navigasyon uygulamaları her konumu enlem ve boylam üyeli bir struct ile tutar.",
    "Oyunlarda her mermi konum, hız ve hasar üyeli bir struct'tır; binlercesi bir dizide güncellenir.",
  ],
  exercises: [
    generator("kolay-struct", 1, "Kolay", [
      {
        name: "üye güncelle",
        make: (r, first) => {
          const x = first ? 3 : int(r, -9, 9);
          const y = first ? 4 : int(r, -9, 9);
          const dx = int(r, 1, 9);
          const dy = int(r, 1, 9);
          return {
            kind: "predict",
            title: "Noktayı taşı",
            prompt: "Program sonunda p.x ve p.y kaç olur?",
            code: fprog(
              ["struct Nokta {", "    int x;", "    int y;", "};"],
              [
                `Nokta p = {${x}, ${y}};`,
                `p.x += ${dx};`,
                `p.y -= ${dy};`,
                "p.x = p.x * 2;",
              ],
            ),
            fields: [
              {
                key: "p.x",
                label: "p.x",
                answer: (x + dx) * 2,
                format: "signed",
              },
              { key: "p.y", label: "p.y", answer: y - dy, format: "signed" },
            ],
            traps: [{ values: { "p.x": y, "p.y": x } }].map((t) => ({
              ...t,
              message:
                "Toplu başlatmada ilk değer x'e, ikinci değer y'ye gider.",
            })),
            hints: ["Her üyeyi ayrı bir değişken gibi izle."],
            solution: [
              `p.x = (${x} + ${dx}) × 2 = ${(x + dx) * 2}; p.y = ${y} − ${dy} = ${y - dy}.`,
            ],
          };
        },
      },
      {
        name: "kayıt yazdır",
        make: (r) => {
          const ad = pick(r, ["Ayse", "Mert", "Zeynep", "Kerem"]);
          const yas = int(r, 18, 60);
          const s = pick(r, ["Ankara", "Izmir", "Bursa"]);
          return output(
            "Üyeleri yazdır",
            fprog(
              [
                "struct Kisi {",
                "    std::string ad;",
                "    int yas;",
                "    std::string sehir;",
                "};",
              ],
              [
                `Kisi k = {"${ad}", ${yas}, "${s}"};`,
                "k.yas++;",
                'std::cout << k.ad << " (" << k.yas << ") " << k.sehir << "\\n";',
              ],
              STR,
            ),
            [`${ad} (${yas + 1}) ${s}`],
            [`Üyeler sırayla dolar; k.yas++ yaşı ${ek(yas + 1, "e")} çıkarır.`],
            ["Değerler hangi sırayla verildi?"],
          );
        },
      },
      {
        name: "erişim işleci",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Nokta n; değişkeninin x üyesine nasıl ulaşılır?",
              a: "n.x",
              w: {
                "n->x": "-> pointer içindir.",
                "n::x": ":: kapsam işlecidir; nesne üyesi için kullanılmaz.",
                "x.n": "Sıra ters.",
              },
            },
            {
              p: "Nokta* p = &n; ile x üyesine nasıl ulaşılır?",
              a: "p->x",
              w: {
                "p.x": "p bir pointer'dır; önce gösterilen nesneye gidilmeli.",
                "*p.x":
                  "Öncelik yüzünden *(p.x) anlamına gelir; derlenmez. (*p).x yazılmalı.",
                "&p.x": "Adres alma işlecidir.",
              },
            },
            {
              p: "struct Urun { int adet; } tanımındaki hata nedir?",
              a: "Kapanış süslü parantezinden sonra ; eksik",
              w: {
                "struct küçük harfle yazılmaz":
                  "struct anahtar sözcüğü küçük harflidir.",
                "Üye int olamaz": "Her tür üye olabilir.",
                "Hata yok": "Tanım }; ile bitmelidir.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "struct sözdizimi",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: [
              q.p.startsWith("struct")
                ? "Tanımın en sonundaki karaktere bak."
                : "Nesne için nokta, pointer için ok.",
            ],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("orta-struct", 1, "Orta", [
      {
        name: "toplam stok",
        make: (r) => {
          const n = int(r, 3, 4);
          const names = ["kalem", "silgi", "defter", "cetvel"].slice(0, n);
          const qs = names.map(() => int(r, 0, 20));
          const prices = names.map(() => int(r, 2, 15));
          const total = qs.reduce(
            (a, q, i) => a + q * (prices[i] as number),
            0,
          );
          return output(
            "Depo değeri",
            fprog(
              [
                "struct Urun {",
                "    std::string ad;",
                "    int adet;",
                "    int fiyat;",
                "};",
              ],
              [
                `Urun d[${n}] = {${names.map((s, i) => `{"${s}", ${qs[i]}, ${prices[i]}}`).join(", ")}};`,
                "int deger = 0;",
                `for (int i = 0; i < ${n}; i++) {`,
                "    deger += d[i].adet * d[i].fiyat;",
                "}",
                'std::cout << deger << "\\n";',
              ],
              STR,
            ),
            [`${total}`],
            [
              names.map((s, i) => `${s}: ${qs[i]} × ${prices[i]}`).join(", ") +
                ` → ${total}.`,
            ],
            ["Her ürün için adet × fiyat."],
          );
        },
      },
      {
        name: "değerle mi referansla mı",
        make: (r) => {
          const b = int(r, 5, 50) * 10;
          const k = int(r, 1, 9) * 10;
          const byRef = r() < 0.5;
          return {
            kind: "predict",
            title: "Fonksiyon struct'ı değiştirir mi?",
            prompt: "Program sonunda h.bakiye kaç olur?",
            code: fprog(
              [
                "struct Hesap {",
                "    int bakiye;",
                "};",
                "",
                `void cek(Hesap${byRef ? "&" : ""} h, int tutar) {`,
                "    h.bakiye -= tutar;",
                "}",
              ],
              [`Hesap h = {${b}};`, `cek(h, ${k});`, `cek(h, ${k});`],
            ),
            fields: [
              {
                key: "h.bakiye",
                label: "h.bakiye",
                answer: byRef ? b - 2 * k : b,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { "h.bakiye": byRef ? b : b - 2 * k },
                message: byRef
                  ? "Hesap& ile asıl nesne değişir."
                  : "Hesap h değerle aktarılır; yalnız kopya değişir.",
              },
            ],
            hints: ["Parametrede & var mı?"],
            solution: [
              byRef
                ? `${b} − 2 × ${k} = ${b - 2 * k}.`
                : `Kopya değişir; h.bakiye ${b} kalır.`,
            ],
          };
        },
      },
      {
        name: "üyeyi doldur",
        make: (r) => {
          const w = int(r, 2, 20);
          const h = int(r, 2, 20);
          return {
            kind: "fill",
            title: "Alan hesabı",
            prompt: "Dikdörtgenin alanını yazdır.",
            code: fprog(
              ["struct Dikdortgen {", "    int en;", "    int boy;", "};"],
              [
                `Dikdortgen d = {${w}, ${h}};`,
                'std::cout << d.en * ___ << "\\n";',
              ],
            ),
            accept: [["d.boy"]],
            answer: ["d.boy"],
            expected: [`${w * h}`],
            traps: [
              {
                blank: 0,
                values: ["boy"],
                message:
                  "boy tek başına tanımlı değil; hangi nesnenin üyesi olduğu yazılmalı: d.boy.",
              },
            ],
            hints: ["nesne.üye"],
            solution: [`${w} × ${h} = ${w * h}.`],
          };
        },
      },
    ]),
    generator("zor-struct", 1, "Zor", [
      {
        name: "en iyi kayıt",
        make: (r) => {
          const names = ["Ece", "Can", "Deniz", "Ali"];
          const ps = names.map(() => int(r, 40, 100));
          const best = ps.indexOf(Math.max(...ps));
          return output(
            "En yüksek puanlı kayıt",
            fprog(
              [
                "struct Oyuncu {",
                "    std::string ad;",
                "    int puan;",
                "};",
                "",
                "int enIyi(const Oyuncu d[], int n) {",
                "    int en = 0;",
                "    for (int i = 1; i < n; i++) {",
                "        if (d[i].puan > d[en].puan) {",
                "            en = i;",
                "        }",
                "    }",
                "    return en;",
                "}",
              ],
              [
                `Oyuncu t[4] = {${names.map((s, i) => `{"${s}", ${ps[i]}}`).join(", ")}};`,
                "int i = enIyi(t, 4);",
                'std::cout << t[i].ad << " " << t[i].puan << "\\n";',
              ],
              STR,
            ),
            [`${names[best]} ${ps[best]}`],
            [
              "Fonksiyon en yüksek puanın indisini döndürür; eşitlikte ilk bulunan kalır (> kullanıldığı için).",
            ],
            ["Karşılaştırma d[i].puan > d[en].puan"],
          );
        },
      },
      {
        name: "kopya bağımsız",
        make: (r) => {
          const a = int(r, 1, 30);
          const k = int(r, 2, 9);
          return {
            kind: "predict",
            title: "Atama kopyalar",
            prompt: "Program sonunda s1.deger ve s2.deger kaç olur?",
            code: fprog(
              ["struct Sayac {", "    int deger;", "};"],
              [
                `Sayac s1 = {${a}};`,
                "Sayac s2 = s1;",
                `s2.deger += ${k};`,
                "s1.deger -= 1;",
              ],
            ),
            fields: [
              {
                key: "s1.deger",
                label: "s1.deger",
                answer: a - 1,
                format: "signed",
              },
              {
                key: "s2.deger",
                label: "s2.deger",
                answer: a + k,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { "s1.deger": a + k - 1, "s2.deger": a + k - 1 },
                message: "s2 = s1 bir kopyadır; ikisi ayrı nesnelerdir.",
              },
            ],
            hints: ["s2 = s1 satırından sonra iki ayrı nesne var."],
            solution: [`s1: ${a} − 1 = ${a - 1}; s2: ${a} + ${k} = ${a + k}.`],
          };
        },
      },
      {
        name: "iç içe struct",
        make: (r) => {
          const g = int(r, 1, 28);
          const m = int(r, 1, 12);
          const y = int(r, 2000, 2030);
          return output(
            "Tarih içinde tarih",
            fprog(
              [
                "struct Tarih {",
                "    int gun;",
                "    int ay;",
                "    int yil;",
                "};",
                "",
                "struct Odunc {",
                "    std::string kitap;",
                "    Tarih iade;",
                "};",
              ],
              [
                `Odunc o = {"Sefiller", {${g}, ${m}, ${y}}};`,
                "o.iade.yil++;",
                'std::cout << o.kitap << " " << o.iade.gun << "." << o.iade.ay << "." << o.iade.yil << "\\n";',
              ],
              STR,
            ),
            [`Sefiller ${g}.${m}.${y + 1}`],
            [
              "Bir struct başka bir struct'ı üye olarak içerebilir. o.iade.yil, iç içe iki nokta ile ulaşılır.",
            ],
            ["İç süslü parantezler Tarih üyesini başlatır."],
          );
        },
      },
    ]),
  ],
  sources: [
    ref("language/class", "Sınıf bildirimi (struct)"),
    ref("language/aggregate_initialization", "Toplu başlatma"),
  ],
};

/* ================= Ders: enum ve enum class ================= */

const EN_TRACE = fprog(
  [
    "enum class Isik { Kirmizi, Sari, Yesil };",
    "",
    "Isik sonraki(Isik i) {",
    "    switch (i) {",
    "        case Isik::Kirmizi:",
    "            return Isik::Yesil;",
    "        case Isik::Yesil:",
    "            return Isik::Sari;",
    "        case Isik::Sari:",
    "            return Isik::Kirmizi;",
    "    }",
    "    return Isik::Kirmizi;",
    "}",
  ],
  [
    "Isik i = Isik::Kirmizi;",
    "for (int adim = 0; adim < 3; adim++) {",
    "    i = sonraki(i);",
    '    std::cout << static_cast<int>(i) << "\\n";',
    "}",
  ],
);

const enSteps = (): TraceStep[] => {
  const c = EN_TRACE;
  const K = "static_cast<int>(i)";
  const seq = [2, 1, 0];
  const names = ["Kirmizi", "Sari", "Yesil"];
  const steps: TraceStep[] = [
    st(
      null,
      {},
      [],
      "Trafik ışığı üç durumdan birindedir. enum class değerleri tamsayı değildir; yazdırmak için static_cast<int> gerekir. Kirmizi = 0, Sari = 1, Yesil = 2.",
    ),
    st(
      at(c, "Isik i = Isik::Kirmizi;"),
      { [K]: "0" },
      [],
      "Başlangıç: Kirmizi.",
    ),
  ];
  const out: string[] = [];
  seq.forEach((v, a) => {
    steps.push(
      st(
        at(c, "for (int adim = 0; adim < 3; adim++) {"),
        { adim: `${a}` },
        [...out],
        `adim = ${a}.`,
      ),
    );
    steps.push(
      st(
        at(c, "i = sonraki(i);"),
        { adim: `${a}`, [K]: `${v}` },
        [...out],
        `switch durumu seçer: yeni durum ${names[v]} (${v}).`,
      ),
    );
    out.push(`${v}`);
    steps.push(
      st(
        at(c, 'std::cout << static_cast<int>(i) << "\\n";'),
        { adim: `${a}`, [K]: `${v}` },
        [...out],
        "Sayısal değer yazılır.",
      ),
    );
  });
  steps.push(
    st(
      null,
      {},
      [...out],
      "adim = 3: döngü biter. Işık Kirmizi → Yesil → Sari → Kirmizi sırasıyla döndü.",
    ),
  );
  return steps;
};

const enumDers: LessonContent = {
  id: "cpp.c11-enum",
  topic: "cpp.C11.enum",
  why: "Bir değişken yalnız birkaç belirli değerden birini alabiliyorsa (trafik ışığı, sipariş durumu, haftanın günü) bunları 0, 1, 2 gibi sayılarla tutmak okunaksızdır ve yanlış değer girmeye açıktır. enum, bu değerlere ad verir; enum class ise ayrıca yanlış karıştırmaları derleyiciye yakalatır.",
  use: "Sipariş durumları (Hazirlaniyor, Kargoda, Teslim), oyun karakterinin hâlleri (Bekliyor, Kosuyor, Zipliyor) ve menü seçenekleri enum ile ifade edilir; switch ile birlikte durum makinelerinin temelini oluşturur.",
  intro: [
    {
      heading: "Kapsamsız enum",
      paragraphs: [
        "enum Gun { Pazartesi, Sali, Carsamba }; tanımında değerler sırayla 0, 1, 2 olur. Bu eski biçimde adlar çevreleyen kapsama yayılır (Pazartesi doğrudan yazılabilir) ve değerler kendiliğinden int'e dönüşür; bu yüzden yanlışlıkla sayılarla karıştırılabilir.",
      ],
      code: prog([
        "enum Gun { Pazartesi, Sali, Carsamba };",
        "Gun g = Sali;",
        'std::cout << g << "\\n";',
      ]),
      output: ["1"],
    },
    {
      heading: "enum class",
      paragraphs: [
        "enum class Isik { Kirmizi, Sari, Yesil }; kapsamlı numaralandırmadır: değerler Isik::Kirmizi diye yazılır, kendiliğinden int'e dönüşmez ve başka bir enum ile karıştırılamaz. C++ Core Guidelines (Enum.3) düz enum yerine enum class önerir.",
        "Sayısal değere gerçekten ihtiyaç varsa static_cast<int>(i) ile açıkça dönüştürülür.",
      ],
    },
    {
      heading: "switch ile kullanım",
      paragraphs: [
        "enum değerleri switch ile çok iyi çalışır: her durum için bir case yazılır. Adım adım izleme bir trafik ışığını üç kez bir sonraki duruma geçiriyor.",
      ],
    },
  ],
  details: [
    {
      heading: "Değer atama ve alttaki tür",
      paragraphs: [
        "Değerler elle verilebilir: enum class Hata { Yok = 0, Ag = 10, Disk = 20 }; Değer verilmeyen bir ad bir öncekinin bir fazlası olur. Alttaki tür (underlying type) de seçilebilir: enum class Renk : unsigned char { ... }; her değer 1 bayt yer kaplar.",
      ],
      code: prog([
        "enum class Seviye : unsigned char { Dusuk = 1, Orta, Yuksek = 10 };",
        'std::cout << static_cast<int>(Seviye::Orta) << " " << sizeof(Seviye) << "\\n";',
      ]),
      output: ["2 1"],
    },
    {
      heading: "enum class kendiliğinden int olmaz",
      paragraphs: [
        "Aşağıdaki program derlenmez: enum class değeri int'e örtük olarak dönüşmez.",
      ],
      code: prog([
        "enum class Isik { Kirmizi, Sari, Yesil };",
        "int x = Isik::Sari;",
        'std::cout << x << "\\n";',
      ]),
      compileError: true,
    },
  ],
  trace: {
    code: EN_TRACE,
    vars: ["adim", "static_cast<int>(i)"],
    steps: enSteps(),
  },
  terms: [
    {
      tr: "Numaralandırma",
      en: "enumeration (enum)",
      meaning: "Adlandırılmış sabit değerler kümesi olan tür.",
    },
    {
      tr: "Kapsamlı numaralandırma",
      en: "scoped enum (enum class)",
      meaning:
        "Adları türün içinde kalan ve int'e kendiliğinden dönüşmeyen enum.",
    },
    {
      tr: "Alttaki tür",
      en: "underlying type",
      meaning: "enum değerlerinin bellekte tutulduğu tamsayı türü.",
    },
    {
      tr: "Durum makinesi",
      en: "state machine",
      meaning: "Belirli durumlar ve aralarındaki geçişlerle çalışan model.",
    },
  ],
  mistakes: [
    {
      mistake: "enum class değerini doğrudan yazdırmak",
      why: "std::cout << Isik::Sari derlenmez; enum class int'e kendiliğinden dönüşmez.",
      fix: "static_cast<int>(deger) ile yazdır ya da adını döndüren bir fonksiyon yaz.",
    },
    {
      mistake: "enum class değerini kapsamsız yazmak",
      why: "Sari tek başına tanımlı değildir; Isik::Sari yazılmalıdır.",
      fix: "Tür adını önüne ekle.",
    },
    {
      mistake: "Sayılarla durum tutmak",
      why: "durum = 7 gibi anlamsız değerler kolayca girilir.",
      fix: "enum class ile yalnız geçerli değerleri mümkün kıl.",
    },
  ],
  realWorld: [
    "Kargo takip sistemlerinde her gönderinin durumu bir enum değeridir ve geçişler switch ile denetlenir.",
    "Ağ kütüphaneleri hata türlerini enum class ile döndürür; böylece hata kodları başka sayılarla karışmaz.",
  ],
  exercises: [
    generator("kolay-enum", 1, "Kolay", [
      {
        name: "sayısal değer",
        make: (r, first) => {
          const start = first ? 0 : int(r, 0, 5);
          const names = ["Bekliyor", "Hazirlaniyor", "Kargoda", "Teslim"];
          const k = first ? 2 : int(r, 0, 3);
          return {
            kind: "predict",
            title: "enum değeri",
            prompt: `static_cast<int>(Durum::${names[k]}) kaçtır?`,
            code: prog([
              `enum class Durum { ${names[0]} = ${start}, ${names.slice(1).join(", ")} };`,
              `Durum d = Durum::${names[k]};`,
            ]),
            fields: [
              {
                key: "static_cast<int>(d)",
                label: `Durum::${names[k]}`,
                answer: start + k,
                format: "signed",
              },
            ],
            traps:
              k > 0 && start > 0
                ? [
                    {
                      values: { "static_cast<int>(d)": k },
                      message: `İlk değer ${start} olarak verildi; sonrakiler ondan devam eder.`,
                    },
                  ]
                : [],
            hints: ["Değer verilmeyen ad, öncekinin bir fazlasıdır."],
            solution: [
              `${names[0]} = ${start}, sonra birer artar: ${names[k]} = ${start + k}.`,
            ],
          };
        },
      },
      {
        name: "switch",
        make: (r) => {
          const opts = ["Kucuk", "Orta", "Buyuk"];
          const prices = [int(r, 10, 20), int(r, 21, 30), int(r, 31, 45)];
          const k = int(r, 0, 2);
          return output(
            "Boyuta göre fiyat",
            fprog(
              [
                `enum class Boy { ${opts.join(", ")} };`,
                "",
                "int fiyat(Boy b) {",
                "    switch (b) {",
                ...opts.flatMap((o, i) => [
                  `        case Boy::${o}:`,
                  `            return ${prices[i]};`,
                ]),
                "    }",
                "    return 0;",
                "}",
              ],
              [
                `Boy secim = Boy::${opts[k]};`,
                'std::cout << fiyat(secim) << " TL\\n";',
              ],
            ),
            [`${prices[k]} TL`],
            [`Boy::${opts[k]} için ${prices[k]} döner.`],
            ["Hangi case eşleşir?"],
          );
        },
      },
      {
        name: "enum mı enum class mı",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "enum class Renk { Kirmizi, Mavi }; tanımından sonra hangisi derlenir?",
              a: "Renk r = Renk::Mavi;",
              w: {
                "Renk r = Mavi;": "enum class adları kapsamlıdır: Renk::Mavi.",
                "int x = Renk::Mavi;":
                  "enum class int'e kendiliğinden dönüşmez.",
                "Renk r = 1;": "int, enum class'a kendiliğinden dönüşmez.",
              },
            },
            {
              p: "C++ Core Guidelines Enum.3 neden enum class önerir?",
              a: "Adlar kapsam dışına taşmaz ve değerler sayılarla kendiliğinden karışmaz",
              w: {
                "Daha az bellek kullanır": "Bellek alttaki türe bağlıdır.",
                "Daha hızlıdır": "Hız farkı yoktur.",
                "switch ile yalnız enum class çalışır":
                  "İkisi de switch ile çalışır.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Kapsamlı enum",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["enum class: kapsamlı ve güçlü türlü."],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("orta-enum", 1, "Orta", [
      {
        name: "kapsamı yaz",
        make: (r) => {
          const k = int(r, 0, 2);
          const names = ["Ilkbahar", "Yaz", "Kis"];
          return {
            kind: "fill",
            title: "Doğru ad",
            prompt: `secim değişkeni ${names[k]} olsun.`,
            code: prog([
              `enum class Mevsim { ${names.join(", ")} };`,
              "Mevsim secim = ___;",
              'std::cout << static_cast<int>(secim) << "\\n";',
            ]),
            accept: [[`Mevsim::${names[k]}`]],
            answer: [`Mevsim::${names[k]}`],
            expected: [`${k}`],
            traps: [
              {
                blank: 0,
                values: [names[k] as string],
                message: "enum class adı tür adıyla birlikte yazılır.",
              },
            ],
            hints: ["TurAdi::Deger"],
            solution: [`Mevsim::${names[k]} → ${k}.`],
          };
        },
      },
      {
        name: "sayım",
        make: (r) => {
          const xs = Array.from({ length: 6 }, () => int(r, 0, 2));
          const cnt = [0, 1, 2].map((v) => xs.filter((x) => x === v).length);
          const names = ["Bos", "Dolu", "Bakimda"];
          return output(
            "Durumları say",
            prog([
              `enum class Koltuk { ${names.join(", ")} };`,
              `Koltuk s[6] = {${xs.map((x) => `Koltuk::${names[x]}`).join(", ")}};`,
              "int bos = 0;",
              "int dolu = 0;",
              "for (int i = 0; i < 6; i++) {",
              "    if (s[i] == Koltuk::Bos) {",
              "        bos++;",
              "    } else if (s[i] == Koltuk::Dolu) {",
              "        dolu++;",
              "    }",
              "}",
              'std::cout << bos << " bos, " << dolu << " dolu\\n";',
            ]),
            [`${cnt[0]} bos, ${cnt[1]} dolu`],
            [`Bakimda olanlar (${cnt[2]}) iki sayaca da girmez.`],
            ["enum class değerleri == ile karşılaştırılabilir."],
          );
        },
      },
      {
        name: "kapsamsız enum aritmetiği",
        make: (r) => {
          const k = int(r, 0, 4);
          const m = int(r, 2, 5);
          return {
            kind: "predict",
            title: "Eski enum int'e dönüşür",
            prompt: "Program sonunda x kaç olur?",
            code: prog([
              "enum Gun { Pzt, Sal, Car, Per, Cum };",
              `Gun g = static_cast<Gun>(${k});`,
              `int x = g * ${m} + Cum;`,
            ]),
            fields: [
              { key: "x", label: "x", answer: k * m + 4, format: "signed" },
            ],
            traps: [
              {
                values: { x: k * m + 5 },
                message: "İlk değer 0'dır; Cum = 4.",
              },
            ],
            hints: ["Kapsamsız enum aritmetikte int gibi davranır."],
            solution: [
              `g = ${k}, Cum = 4: ${k} × ${m} + 4 = ${k * m + 4}. enum class olsaydı bu satır derlenmezdi.`,
            ],
          };
        },
      },
    ]),
    generator("zor-enum", 2, "Zor", [
      {
        name: "durum makinesi",
        make: (r) => {
          const events = Array.from({ length: 4 }, () => int(r, 0, 1));
          if (!events.includes(1)) events[int(r, 0, 2)] = 1;
          const names = ["Kilitli", "Acik"];
          let s = 0;
          let coins = 0;
          for (const e of events) {
            if (e === 1) {
              if (s === 0) coins++;
              s = 1;
            } else s = 0;
          }
          return output(
            "Turnike",
            fprog(
              [`enum class Durum { ${names.join(", ")} };`],
              [
                "Durum d = Durum::Kilitli;",
                "int jeton = 0;",
                `int olay[4] = {${events.join(", ")}};`,
                "for (int i = 0; i < 4; i++) {",
                "    if (olay[i] == 1) {",
                "        if (d == Durum::Kilitli) {",
                "            jeton++;",
                "        }",
                "        d = Durum::Acik;",
                "    } else {",
                "        d = Durum::Kilitli;",
                "    }",
                "}",
                'std::cout << jeton << " " << (d == Durum::Acik ? "acik" : "kilitli") << "\\n";',
              ],
            ),
            [`${coins} ${s === 1 ? "acik" : "kilitli"}`],
            [
              "1 jeton atmaktır: kilitliyse jeton sayılır ve açılır, açıksa jeton boşa gider (sayılmaz). 0 geçiştir: turnike kilitlenir.",
            ],
            ["Her olayda önce durumu yaz."],
          );
        },
      },
      {
        name: "elle verilen değerler",
        make: (r) => {
          const a = int(r, 1, 5);
          const b = int(r, 10, 20);
          return {
            kind: "predict",
            title: "Atlanan değerler",
            prompt: "Program sonunda x ve y kaç olur?",
            code: prog([
              `enum class Kod { A = ${a}, B, C = ${b}, D };`,
              "int x = static_cast<int>(Kod::B);",
              "int y = static_cast<int>(Kod::D);",
            ]),
            fields: [
              { key: "x", label: "x", answer: a + 1, format: "signed" },
              { key: "y", label: "y", answer: b + 1, format: "signed" },
            ],
            traps: [
              {
                values: { x: 1, y: 3 },
                message: "Değer verilen addan sonra sayım oradan devam eder.",
              },
            ],
            hints: ["Değer verilmeyen ad = önceki + 1."],
            solution: [`B = ${a} + 1 = ${a + 1}; D = ${b} + 1 = ${b + 1}.`],
          };
        },
      },
      {
        name: "alttaki tür",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "enum class Bayrak : unsigned char { A, B, C }; için sizeof(Bayrak) kaçtır?",
              a: "1",
              w: {
                "4": "Alttaki tür unsigned char seçildi; 1 bayt.",
                "3": "Değer sayısı boyutu belirlemez.",
                "8": "Pointer boyutu değildir.",
              },
            },
            {
              p: "enum class Sicaklik : unsigned char { Dusuk = 300 }; neden derlenmez?",
              a: "300, unsigned char'ın aralığına (0–255) sığmaz",
              w: {
                "enum class değer alamaz": "Değer verilebilir.",
                "Tek değerli enum olmaz": "Tek değer geçerlidir.",
                Derlenir: "Daraltan değer hatadır.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Alttaki tür",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["İki nokta üst üsteden sonraki tür."],
            solution: [q.a],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/enum", "Numaralandırma bildirimi"),
    core("Enum.3", "Düz enum yerine enum class kullan"),
  ],
};

/* ================= Ders: union ve std::variant ================= */

const VAR_TRACE = prog(
  [
    "std::variant<int, std::string> deger = 42;",
    "int sayi = std::get<int>(deger);",
    'deger = std::string("kirk iki");',
    "std::size_t tur = deger.index();",
    'std::cout << sayi << " " << tur << " " << std::get<std::string>(deger) << "\\n";',
  ],
  ["#include <iostream>", "#include <string>", "#include <variant>"],
);

const unionVariant: LessonContent = {
  id: "cpp.c11-union-variant",
  topic: "cpp.C11.union-variant",
  why: "Bazen bir değer birkaç türden biri olabilir: bir hücre sayı ya da metin, bir sonuç değer ya da hata. union bunu bellekten tasarruf ederek yapar ama hangi türün saklandığını izlemeyi programcıya bırakır. std::variant aynı işi güvenli yapar: hangi türü tuttuğunu kendisi bilir.",
  use: "Hesap tablosu hücreleri, ayar dosyalarındaki değerler (sayı, metin, doğru/yanlış) ve ağ mesajlarının farklı türleri variant ile modellenir. union ise gömülü sistemlerde ve eski C kütüphanelerinde karşımıza çıkar.",
  intro: [
    {
      heading: "union",
      paragraphs: [
        "union, bütün üyelerinin aynı bellek alanını paylaştığı bir türdür. Boyutu en büyük üyesi kadardır. Aynı anda yalnız bir üye etkindir (active member): en son yazılan.",
      ],
      code: prog([
        "union Sayi {",
        "    int tam;",
        "    double ondalik;",
        "};",
        "Sayi s;",
        "s.tam = 7;",
        'std::cout << s.tam << "\\n";',
        "s.ondalik = 2.5;",
        'std::cout << s.ondalik << "\\n";',
      ]),
      output: ["7", "2.5"],
    },
    {
      heading: "Etkin üye kuralı",
      paragraphs: [
        "Etkin olmayan üyeyi okumak tanımsız davranıştır: s.ondalik = 2.5; yazdıktan sonra s.tam okunamaz. union hangi üyenin etkin olduğunu kendisi tutmaz; bunu izlemek programcının işidir. Aşağıdaki parça bilerek hatalıdır ve çalıştırılmaz.",
      ],
      code: [
        "Sayi s;",
        "s.ondalik = 2.5;",
        "std::cout << s.tam;   // HATALI: etkin üye ondalik",
      ],
    },
    {
      heading: "std::variant",
      paragraphs: [
        "<variant> başlığındaki std::variant<int, std::string> ya bir int ya da bir std::string tutar ve hangisini tuttuğunu bilir. index() tutulan türün sırasını (0'dan başlayarak), std::holds_alternative<T>(v) belirli bir türü tutup tutmadığını verir. std::get<T>(v) değeri alır; yanlış tür istenirse tanımsız davranış yerine std::bad_variant_access istisnası fırlatılır.",
        "Adım adım izleme, aynı variant'ın önce int, sonra metin tutmasını izliyor.",
      ],
    },
  ],
  details: [
    {
      heading: "std::visit (giriş)",
      paragraphs: [
        "std::visit, variant hangi türü tutuyorsa ona uygun kodu çalıştırır. Aşağıdaki örnek bir lambda (yerinde tanımlanan küçük fonksiyon) kullanır; lambdalar ileride ayrıntılı işlenecek. auto parametre, lambdanın her türle çalışmasını sağlar.",
      ],
      code: prog(
        [
          "std::variant<int, double, std::string> h = 3.5;",
          'std::visit([](const auto& x) { std::cout << x << "\\n"; }, h);',
          'h = std::string("metin");',
          'std::visit([](const auto& x) { std::cout << x << "\\n"; }, h);',
        ],
        ["#include <iostream>", "#include <string>", "#include <variant>"],
      ),
      output: ["3.5", "metin"],
    },
    {
      heading: "union mı variant mı?",
      paragraphs: [
        "Yeni kodda std::variant tercih edilir. union yalnız çok sıkı bellek kısıtlarında ya da C ile uyumluluk gerektiğinde, etkin üye ayrı bir alanda izlenerek kullanılır.",
      ],
      table: {
        head: ["Özellik", "union", "std::variant"],
        rows: [
          ["Hangi tür tutuluyor?", "Programcı izler", "index() bilir"],
          [
            "Yanlış türü okumak",
            "Tanımsız davranış",
            "İstisna (std::bad_variant_access)",
          ],
          ["std::string gibi üyeler", "Elle yönetim gerekir", "Sorunsuz"],
          ["Boyut", "En büyük üye", "En büyük üye + tür bilgisi"],
        ],
      },
    },
  ],
  trace: {
    code: VAR_TRACE,
    vars: ["deger.index()", "sayi", "tur"],
    steps: [
      st(
        null,
        {},
        [],
        "deger ya int ya da std::string tutabilir. int sıra 0, std::string sıra 1.",
      ),
      st(
        at(VAR_TRACE, "std::variant<int, std::string> deger = 42;"),
        { "deger.index()": "0" },
        [],
        "42 bir int'tir: index() = 0.",
      ),
      st(
        at(VAR_TRACE, "int sayi = std::get<int>(deger);"),
        { "deger.index()": "0", sayi: "42" },
        [],
        "Tutulan tür int olduğu için std::get<int> güvenle çalışır.",
      ),
      st(
        at(VAR_TRACE, 'deger = std::string("kirk iki");'),
        { "deger.index()": "1", sayi: "42" },
        [],
        "Artık metin tutuyor: index() = 1. Eski int değeri yok oldu; sayi ise ayrı bir kopya olduğu için 42 kalır.",
      ),
      st(
        at(VAR_TRACE, "std::size_t tur = deger.index();"),
        { "deger.index()": "1", tur: "1" },
        [],
        "tur = 1.",
      ),
      st(
        at(
          VAR_TRACE,
          'std::cout << sayi << " " << tur << " " << std::get<std::string>(deger) << "\\n";',
        ),
        { sayi: "42", tur: "1" },
        ["42 1 kirk iki"],
        "std::get<int>(deger) burada istense std::bad_variant_access fırlatılırdı.",
      ),
    ],
  },
  terms: [
    {
      tr: "Birlik",
      en: "union",
      meaning:
        "Üyeleri aynı belleği paylaşan, aynı anda tek üyesi etkin olan tür.",
    },
    {
      tr: "Etkin üye",
      en: "active member",
      meaning: "union'a en son yazılan üye.",
    },
    {
      tr: "Tür güvenli birlik",
      en: "std::variant",
      meaning: "Hangi türü tuttuğunu bilen birlik.",
    },
    {
      tr: "Ziyaret",
      en: "std::visit",
      meaning: "variant'ın tuttuğu türe uygun kodu çalıştırma.",
    },
  ],
  mistakes: [
    {
      mistake: "union'ın etkin olmayan üyesini okumak",
      why: "Tanımsız davranıştır; bellekteki baytlar başka türde yorumlanır.",
      fix: "Hangi üyenin etkin olduğunu ayrı bir değişkende tut ya da std::variant kullan.",
    },
    {
      mistake: "std::get ile yanlış türü istemek",
      why: "std::bad_variant_access istisnası fırlatılır; yakalanmazsa program sonlanır.",
      fix: "Önce std::holds_alternative<T>(v) ya da index() ile denetle.",
    },
    {
      mistake: "index() sırasını karıştırmak",
      why: "Sıra şablondaki türlerin yazılış sırasıdır ve 0'dan başlar.",
      fix: "std::variant<int, std::string> için int = 0, std::string = 1.",
    },
  ],
  realWorld: [
    "JSON okuyucuları bir değeri sayı, metin, dizi ya da nesne olabilen variant benzeri türlerde tutar.",
    "Derleyiciler sözdizimi ağacındaki farklı düğüm türlerini variant ve visit ile işler.",
  ],
  exercises: [
    generator("kolay-variant", 1, "Kolay", [
      {
        name: "index",
        make: (r, first) => {
          const seq = first
            ? [0, 1]
            : Array.from({ length: int(r, 1, 3) }, () => int(r, 0, 2));
          const lit = ["5", "2.5", 'std::string("a")'];
          return {
            kind: "predict",
            title: "Hangi tür tutuluyor?",
            prompt: "Program sonunda v.index() kaç olur?",
            code: prog(
              [
                "std::variant<int, double, std::string> v;",
                ...seq.map((k) => `v = ${lit[k]};`),
              ],
              [
                "#include <iostream>",
                "#include <string>",
                "#include <variant>",
              ],
            ),
            fields: [
              {
                key: "v.index()",
                label: "v.index()",
                answer: seq[seq.length - 1] as number,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { "v.index()": seq.length },
                message:
                  "index() atama sayısını değil, son tutulan türün sırasını verir.",
              },
            ].filter((t) => t.values["v.index()"] !== seq[seq.length - 1]),
            hints: ["int = 0, double = 1, std::string = 2"],
            solution: [
              `Son atama ${lit[seq[seq.length - 1] as number]}: index ${seq[seq.length - 1]}.`,
            ],
          };
        },
      },
      {
        name: "holds_alternative",
        make: (r) => {
          const isInt = r() < 0.5;
          const v = int(r, 1, 99);
          return output(
            "Türü denetle",
            prog(
              [
                `std::variant<int, std::string> h = ${isInt ? `${v}` : `std::string("hucre${v}")`};`,
                "if (std::holds_alternative<int>(h)) {",
                '    std::cout << "sayi " << std::get<int>(h) * 2 << "\\n";',
                "} else {",
                '    std::cout << "metin " << std::get<std::string>(h).size() << "\\n";',
                "}",
              ],
              [
                "#include <iostream>",
                "#include <string>",
                "#include <variant>",
              ],
            ),
            [isInt ? `sayi ${v * 2}` : `metin ${`hucre${v}`.length}`],
            [
              isInt
                ? `h int tutuyor: ${v} × 2.`
                : `h metin tutuyor: "hucre${v}" ${`hucre${v}`.length} karakter.`,
            ],
            ["holds_alternative<int>(h) doğru mu?"],
          );
        },
      },
      {
        name: "etkin üye",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "union U { int a; float b; }; U u; u.b = 1.5f; satırlarından sonra u.a okunursa ne olur?",
              a: "Tanımsız davranış: etkin üye b",
              w: {
                "1 okunur": "Baytlar int olarak yorumlanır; sonuç tanımsızdır.",
                "Derleme hatası": "Derleyici bunu yakalamaz.",
                "0 okunur": "Hiçbir değer garanti edilmez.",
              },
            },
            {
              p: "union'ın boyutu nasıl belirlenir?",
              a: "En büyük üyesinin boyutu (ve hizalaması) kadar",
              w: {
                "Üyelerin boyutları toplamı":
                  "Bu struct'ın yaklaşık boyutudur; union'da üyeler aynı yeri paylaşır.",
                "Her zaman 8 bayt": "Üyelere bağlıdır.",
                "En küçük üyesi kadar": "Her üye sığmalıdır.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "union kuralları",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Üyeler aynı belleği paylaşır."],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("orta-variant", 1, "Orta", [
      {
        name: "get türü",
        make: (r) => {
          const v = int(r, 2, 50);
          return {
            kind: "fill",
            title: "Doğru türü iste",
            prompt: "variant bir double tutuyor. Değeri al.",
            code: prog(
              [
                `std::variant<int, double> olcum = ${v}.5;`,
                "double x = std::get<___>(olcum);",
                'std::cout << x * 2 << "\\n";',
              ],
              ["#include <iostream>", "#include <variant>"],
            ),
            accept: [["double", "1"]],
            answer: ["double"],
            expected: [`${(v + 0.5) * 2}`],
            traps: [
              {
                blank: 0,
                values: ["int"],
                message:
                  "olcum double tutuyor; std::get<int> std::bad_variant_access fırlatır.",
              },
            ],
            hints: ["Tutulan tür ya da sırası."],
            solution: [
              `std::get<double>(olcum) (ya da std::get<1>) → ${v}.5 × 2 = ${(v + 0.5) * 2}.`,
            ],
          };
        },
      },
      {
        name: "karışık liste",
        make: (r) => {
          const items = Array.from({ length: 5 }, () =>
            r() < 0.5
              ? { t: 0, v: int(r, 1, 20) }
              : { t: 1, v: pick(r, ["elma", "kiraz", "nar"]) },
          );
          const sum = items
            .filter((x) => x.t === 0)
            .reduce((a, x) => a + (x.v as number), 0);
          const ch = items
            .filter((x) => x.t === 1)
            .reduce((a, x) => a + (x.v as string).length, 0);
          return output(
            "Sayılar ve metinler",
            prog(
              [
                `std::variant<int, std::string> d[5] = {${items.map((x) => (x.t === 0 ? `${x.v}` : `std::string("${x.v}")`)).join(", ")}};`,
                "int toplam = 0;",
                "std::size_t harf = 0;",
                "for (int i = 0; i < 5; i++) {",
                "    if (d[i].index() == 0) {",
                "        toplam += std::get<int>(d[i]);",
                "    } else {",
                "        harf += std::get<std::string>(d[i]).size();",
                "    }",
                "}",
                'std::cout << toplam << " " << harf << "\\n";',
              ],
              [
                "#include <iostream>",
                "#include <string>",
                "#include <variant>",
              ],
            ),
            [`${sum} ${ch}`],
            [
              "index() 0 ise int, 1 ise std::string. Sayılar toplanır, metinlerin harf sayıları toplanır.",
            ],
            ["Her elemanın türüne bak."],
          );
        },
      },
      {
        name: "union mı variant mı",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Bir ayar değeri sayı ya da metin olabilir ve yanlış türün okunması güvenle yakalanmalı. Hangisi uygundur?",
              a: "std::variant<int, std::string>",
              w: {
                "union { int; std::string; }":
                  "union türü izlemez; std::string üyesi elle yönetim gerektirir.",
                "struct { int; std::string; }":
                  'Her ikisini de tutar; "biri" kısıtını ifade etmez.',
                int: "Metni tutamaz.",
              },
            },
            {
              p: "std::variant<int, std::string> v = 3; için std::get<std::string>(v) ne yapar?",
              a: "std::bad_variant_access istisnası fırlatır",
              w: {
                "Boş metin döndürür": "Yanlış tür sessizce kabul edilmez.",
                '"3" döndürür': "Otomatik dönüşüm yapılmaz.",
                "Tanımsız davranış": "variant bunu güvenli biçimde bildirir.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Güvenli seçim",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["variant türünü bilir."],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("zor-variant", 1, "Zor", [
      {
        name: "visit",
        make: (r) => {
          const kind = int(r, 0, 2);
          const v = int(r, 2, 40);
          const lit = [`${v}`, `${v}.25`, `std::string("kod${v}")`][kind];
          const exp = [`${v}`, `${v}.25`, `kod${v}`][kind];
          return output(
            "Türe göre çalış",
            prog(
              [
                `std::variant<int, double, std::string> x = ${lit};`,
                'std::visit([](const auto& d) { std::cout << "[" << d << "]"; }, x);',
                'std::cout << " " << x.index() << "\\n";',
              ],
              [
                "#include <iostream>",
                "#include <string>",
                "#include <variant>",
              ],
            ),
            [`[${exp}] ${kind}`],
            [
              "std::visit tutulan değeri lambdaya verir; auto sayesinde her tür için çalışır. index() türün sırasını verir.",
            ],
            ["x hangi türü tutuyor?"],
          );
        },
      },
      {
        name: "etkin üyeyi izle",
        make: (r) => {
          const useInt = r() < 0.5;
          const v = int(r, 2, 50);
          return output(
            "Etiketli union",
            fprog(
              [
                "struct Deger {",
                "    bool tamMi;",
                "    union {",
                "        int tam;",
                "        double ondalik;",
                "    };",
                "};",
                "",
                "double sayiyaCevir(const Deger& d) {",
                "    if (d.tamMi) {",
                "        return d.tam;",
                "    }",
                "    return d.ondalik;",
                "}",
              ],
              [
                "Deger d;",
                ...(useInt
                  ? ["d.tamMi = true;", `d.tam = ${v};`]
                  : ["d.tamMi = false;", `d.ondalik = ${v}.5;`]),
                'std::cout << sayiyaCevir(d) * 2 << "\\n";',
              ],
            ),
            [`${useInt ? v * 2 : (v + 0.5) * 2}`],
            [
              "tamMi alanı hangi üyenin etkin olduğunu kaydeder; fonksiyon yalnız etkin üyeyi okur. std::variant bu işi kendiliğinden yapar.",
            ],
            ["tamMi doğru mu?"],
          );
        },
      },
      {
        name: "sıra",
        make: (r) => {
          const types = pick(r, [
            ["double", "int", "std::string"],
            ["std::string", "int", "bool"],
            ["char", "double", "int"],
          ]);
          const lit: Record<string, string> = {
            double: "1.5",
            int: "7",
            "std::string": 'std::string("x")',
            bool: "true",
            char: "'c'",
          };
          const k = int(r, 0, 2);
          return {
            kind: "predict",
            title: "Şablon sırası",
            prompt: `v = ${lit[types[k] as string]}; atamasından sonra v.index() kaçtır?`,
            code: prog(
              [
                `std::variant<${types.join(", ")}> v;`,
                `v = ${lit[types[k] as string]};`,
              ],
              [
                "#include <iostream>",
                "#include <string>",
                "#include <variant>",
              ],
            ),
            fields: [
              {
                key: "v.index()",
                label: "v.index()",
                answer: k,
                format: "signed",
              },
            ],
            traps: [],
            hints: ["Sıra, şablon argümanlarının yazılış sırasıdır."],
            solution: [`${types[k]} şablonda ${k + 1}. sırada: index ${k}.`],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/union", "union bildirimi"),
    ref("utility/variant", "std::variant"),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [structDers.id]: structDers,
  [enumDers.id]: enumDers,
  [unionVariant.id]: unionVariant,
};
