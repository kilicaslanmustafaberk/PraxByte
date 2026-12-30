/**
 * C12 Sınıflar ve nesneler (0.7.1C): sınıf ve nesne, constructor ve destructor, kapsülleme,
 * static üyeler. İzlemeler üye fonksiyonların içine girer; yaşam süresi izlemesi destructor'ların
 * hangi sırayla çalıştığını program çıktısıyla birlikte ölçer. Parametre adları üye adlarından
 * farklı seçilmiştir (MSVC C4458 gölgeleme uyarısından kaçınmak için).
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

/* ================= Ders: Sınıflar ve nesneler ================= */

const CL_TRACE = fprog(
  [
    "class Sayac {",
    "public:",
    "    int deger = 0;",
    "",
    "    void artir(int adim) {",
    "        deger += adim;",
    "    }",
    "};",
  ],
  [
    "Sayac a;",
    "Sayac b;",
    "a.artir(3);",
    "b.artir(5);",
    "a.artir(2);",
    'std::cout << a.deger << " " << b.deger << "\\n";',
  ],
);

const clSteps = (): TraceStep[] => {
  const c = CL_TRACE;
  const L = at(c, "deger += adim;");
  return [
    st(
      null,
      {},
      [],
      "Sayac bir sınıftır (kalıp). a ve b bu kalıptan üretilen iki ayrı nesnedir; her birinin kendi deger üyesi vardır.",
    ),
    st(
      at(c, "Sayac a;"),
      { "a.deger": "0" },
      [],
      "a oluştu; deger varsayılan 0.",
    ),
    st(
      at(c, "Sayac b;"),
      { "a.deger": "0", "b.deger": "0" },
      [],
      "b oluştu; a'dan bağımsız.",
    ),
    st(
      L,
      { adim: "3", deger: "3" },
      [],
      "a.artir(3): fonksiyonun içinde deger, a'nın deger üyesidir (this->deger).",
    ),
    st(
      at(c, "a.artir(3);"),
      { "a.deger": "3", "b.deger": "0" },
      [],
      "Yalnız a değişti.",
    ),
    st(
      L,
      { adim: "5", deger: "5" },
      [],
      "b.artir(5): aynı fonksiyon, bu kez deger b'nin üyesidir.",
    ),
    st(at(c, "b.artir(5);"), { "a.deger": "3", "b.deger": "5" }, [], "b = 5."),
    st(
      L,
      { adim: "2", deger: "5" },
      [],
      "a.artir(2): a'nın değeri 3'ten 5'e çıkar.",
    ),
    st(
      at(c, "a.artir(2);"),
      { "a.deger": "5", "b.deger": "5" },
      [],
      "İki nesne aynı sayıya ulaştı ama yolları farklıydı.",
    ),
    st(
      at(c, 'std::cout << a.deger << " " << b.deger << "\\n";'),
      { "a.deger": "5", "b.deger": "5" },
      ["5 5"],
      "Her nesne kendi verisini taşır; üye fonksiyon hangi nesne üzerinden çağrıldıysa onun verisiyle çalışır.",
    ),
  ];
};

const sinifNesne: LessonContent = {
  id: "cpp.c12-sinif-nesne",
  topic: "cpp.C12.sinif-nesne",
  why: 'struct verileri bir araya getirir; ama o verilerle yapılan işlemler ayrı fonksiyonlarda kalır. Sınıf, veriyi ve onu işleyen fonksiyonları tek bir yapıda birleştirir. Böylece "hesap" kavramı hem bakiyeyi hem de yatırma ve çekme işlemlerini içerir; kod gerçek dünyadaki kavramlara benzer.',
  use: "Banka hesabı, oyun karakteri, alışveriş sepeti, dosya ya da ağ bağlantısı gibi davranışı olan her kavram bir sınıfla modellenir. C++ standart kütüphanesinin std::string ve std::vector'ı da sınıftır.",
  intro: [
    {
      heading: "Sınıf tanımı ve nesne",
      paragraphs: [
        "class Sayac { ... }; yeni bir tür tanımlar: sınıf (class) bir kalıptır. Sayac a; bu kalıptan bir nesne (object) oluşturur. Bir sınıftan istediğin kadar nesne üretebilirsin; her nesnenin verileri kendine aittir.",
        "public: etiketi, ardından gelen üyelerin sınıf dışından kullanılabileceğini söyler. Erişim kuralları kapsülleme dersinde ayrıntılı işlenecek.",
      ],
    },
    {
      heading: "Üye fonksiyon",
      paragraphs: [
        "Sınıfın içinde tanımlanan fonksiyon üye fonksiyondur (member function, metot). a.artir(3) çağrısında fonksiyon a nesnesi için çalışır; içindeki deger a'nın deger üyesidir. Aynı fonksiyon b.artir(5) ile çağrılınca b'nin verisiyle çalışır.",
        "Adım adım izleme iki ayrı Sayac nesnesinin aynı üye fonksiyonla nasıl ayrı ayrı değiştiğini gösteriyor.",
      ],
    },
    {
      heading: "this",
      paragraphs: [
        "Her üye fonksiyonun içinde gizli bir this pointer'ı vardır: fonksiyonun hangi nesne için çağrıldığını gösterir. deger yazmak aslında this->deger yazmaktır. this, parametre adı ile üye adı çakıştığında ya da nesnenin kendisini döndürmek gerektiğinde açıkça yazılır.",
      ],
      code: fprog(
        [
          "class Kutu {",
          "public:",
          "    int en = 0;",
          "",
          "    Kutu& genislet(int miktar) {",
          "        this->en += miktar;",
          "        return *this;",
          "    }",
          "};",
        ],
        [
          "Kutu k;",
          "k.genislet(2).genislet(3);",
          'std::cout << k.en << "\\n";',
        ],
      ),
      output: ["5"],
    },
  ],
  details: [
    {
      heading: "struct ile class farkı",
      paragraphs: [
        "C++'ta struct ve class neredeyse aynıdır; tek fark varsayılan erişimdir: struct üyeleri varsayılan olarak public, class üyeleri private'tır. Gelenek olarak yalnız veri taşıyan basit türler için struct, kuralları ve davranışı olan türler için class kullanılır.",
      ],
    },
    {
      heading: "Üye fonksiyonu sınıf dışında tanımlamak",
      paragraphs: [
        "Büyük sınıflarda fonksiyon sınıf içinde bildirilir, gövdesi dışarıda Sinif::fonksiyon biçiminde yazılır. :: işleci fonksiyonun hangi sınıfa ait olduğunu belirtir.",
      ],
      code: fprog(
        [
          "class Daire {",
          "public:",
          "    double r = 1.0;",
          "    double cevre() const;",
          "};",
          "",
          "double Daire::cevre() const {",
          "    return 2 * 3.14 * r;",
          "}",
        ],
        ["Daire d;", "d.r = 2.0;", 'std::cout << d.cevre() << "\\n";'],
      ),
      output: ["12.56"],
    },
  ],
  trace: {
    code: CL_TRACE,
    vars: ["a.deger", "b.deger", "adim", "deger"],
    steps: clSteps(),
  },
  terms: [
    {
      tr: "Sınıf",
      en: "class",
      meaning:
        "Veri ve işlemleri birleştiren kullanıcı tanımlı tür; nesnelerin kalıbı.",
    },
    {
      tr: "Nesne",
      en: "object / instance",
      meaning: "Bir sınıftan oluşturulan somut değer.",
    },
    {
      tr: "Üye fonksiyon",
      en: "member function / method",
      meaning: "Sınıfa ait, bir nesne üzerinden çağrılan fonksiyon.",
    },
    {
      tr: "this",
      en: "this pointer",
      meaning: "Üye fonksiyonun çağrıldığı nesneyi gösteren pointer.",
    },
  ],
  mistakes: [
    {
      mistake: "Sınıfı nesne sanmak",
      why: "Sınıf yalnız bir kalıptır; veri, nesne oluşturulunca var olur.",
      fix: "Sayac::deger değil, a.deger gibi bir nesne üzerinden eriş.",
    },
    {
      mistake: "Üye fonksiyonu nesnesiz çağırmak",
      why: "artir(3) hangi nesnenin değişeceğini söylemez; derlenmez.",
      fix: "a.artir(3) biçiminde çağır.",
    },
    {
      mistake: "Sınıf tanımından sonra ; unutmak",
      why: "struct'ta olduğu gibi class tanımı da }; ile biter.",
      fix: "Kapanış süslü parantezinden sonra noktalı virgül koy.",
    },
  ],
  realWorld: [
    "Oyun motorlarında her düşman bir sınıfın nesnesidir; hepsi aynı hareket fonksiyonunu kendi konumlarıyla çalıştırır.",
    "std::string bir sınıftır: s.size() çağrısı s nesnesinin kendi uzunluğunu verir.",
  ],
  exercises: [
    generator("kolay-sinif", 1, "Kolay", [
      {
        name: "üye fonksiyon",
        make: (r, first) => {
          const k1 = first ? 3 : int(r, 1, 9);
          const k2 = first ? 4 : int(r, 1, 9);
          return {
            kind: "predict",
            title: "Nesnenin durumu",
            prompt: "Program sonunda s.toplam kaç olur?",
            code: fprog(
              [
                "class Sepet {",
                "public:",
                "    int toplam = 0;",
                "",
                "    void ekle(int fiyat) {",
                "        toplam += fiyat;",
                "    }",
                "};",
              ],
              [
                "Sepet s;",
                `s.ekle(${k1});`,
                `s.ekle(${k2});`,
                `s.ekle(${k1});`,
              ],
            ),
            fields: [
              {
                key: "s.toplam",
                label: "s.toplam",
                answer: 2 * k1 + k2,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { "s.toplam": k1 },
                message:
                  "Her çağrı aynı nesnenin toplam üyesine ekler; değer birikir.",
              },
            ],
            hints: ["toplam her çağrıda korunur."],
            solution: [`${k1} + ${k2} + ${k1} = ${2 * k1 + k2}.`],
          };
        },
      },
      {
        name: "ayrı nesneler",
        make: (r) => {
          const a = int(r, 1, 9);
          const b = int(r, 1, 9);
          return output(
            "İki nesne",
            fprog(
              [
                "class Lamba {",
                "public:",
                "    bool acik = false;",
                "    int kullanim = 0;",
                "",
                "    void bas() {",
                "        acik = !acik;",
                "        kullanim++;",
                "    }",
                "};",
              ],
              [
                "Lamba x;",
                "Lamba y;",
                `for (int i = 0; i < ${a}; i++) {`,
                "    x.bas();",
                "}",
                `for (int i = 0; i < ${b}; i++) {`,
                "    y.bas();",
                "}",
                'std::cout << x.acik << " " << x.kullanim << " " << y.acik << " " << y.kullanim << "\\n";',
              ],
            ),
            [`${a % 2} ${a} ${b % 2} ${b}`],
            [
              `x lambasına ${a} kez, y lambasına ${b} kez basıldı; tek sayıda basış lambayı açık bırakır. bool yazılınca 1 ya da 0 görünür.`,
            ],
            ["Her nesne kendi acik ve kullanim üyelerini taşır."],
          );
        },
      },
      {
        name: "kavram",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "class Araba { ... }; ve Araba a, b; satırlarında kaç nesne vardır?",
              a: "2 (a ve b)",
              w: {
                "1 (Araba)": "Araba bir sınıftır, nesne değil.",
                "3": "Sınıf tanımı nesne oluşturmaz.",
                "0": "a ve b birer nesnedir.",
              },
            },
            {
              p: "Üye fonksiyonun içinde deger yazmak neyle aynıdır?",
              a: "this->deger",
              w: {
                "Sinif::deger": "Bu static üye ya da kapsam belirtimidir.",
                "*deger": "deger bir pointer değil.",
                "global deger": "Üye, genel değişkenden önce bulunur.",
              },
            },
            {
              p: "struct ile class arasındaki tek fark nedir?",
              a: "Varsayılan erişim: struct'ta public, class'ta private",
              w: {
                "class'ta fonksiyon olabilir, struct'ta olamaz":
                  "İkisinde de olabilir.",
                "struct yığında, class öbekte durur":
                  "Yer, nasıl oluşturulduğuna bağlıdır.",
                "class daha hızlıdır": "Hız farkı yoktur.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Sınıf ve nesne",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: [
              q.p.startsWith("struct")
                ? "İkisinde de veri ve fonksiyon olabilir; etiket yazılmazsa ne olduğuna bak."
                : "Sınıf kalıp, nesne üründür.",
            ],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("orta-sinif", 1, "Orta", [
      {
        name: "çağrıyı yaz",
        make: (r) => {
          const v = int(r, 2, 20);
          return {
            kind: "fill",
            title: "Metodu çağır",
            prompt: `t nesnesinin hedef sıcaklığı ${ek(v, "e")} ayarlansın.`,
            code: fprog(
              [
                "class Termostat {",
                "public:",
                "    int hedef = 20;",
                "",
                "    void ayarla(int derece) {",
                "        hedef = derece;",
                "    }",
                "};",
              ],
              ["Termostat t;", `___(${v});`, 'std::cout << t.hedef << "\\n";'],
            ),
            accept: [["t.ayarla"]],
            answer: ["t.ayarla"],
            expected: [`${v}`],
            traps: [
              {
                blank: 0,
                values: ["ayarla", "Termostat::ayarla"],
                message:
                  "Üye fonksiyon bir nesne üzerinden çağrılır: t.ayarla.",
              },
            ],
            hints: ["nesne.fonksiyon(...)"],
            solution: [`t.ayarla(${v}) → hedef ${v}.`],
          };
        },
      },
      {
        name: "hesaplayan metot",
        make: (r) => {
          const w = int(r, 2, 15);
          const h = int(r, 2, 15);
          const k = int(r, 2, 3);
          return {
            kind: "predict",
            title: "Alan ve ölçek",
            prompt: "Program sonunda a ve b kaç olur?",
            code: fprog(
              [
                "class Dikdortgen {",
                "public:",
                "    int en = 0;",
                "    int boy = 0;",
                "",
                "    int alan() const {",
                "        return en * boy;",
                "    }",
                "",
                "    void olcekle(int kat) {",
                "        en *= kat;",
                "        boy *= kat;",
                "    }",
                "};",
              ],
              [
                "Dikdortgen d;",
                `d.en = ${w};`,
                `d.boy = ${h};`,
                "int a = d.alan();",
                `d.olcekle(${k});`,
                "int b = d.alan();",
              ],
            ),
            fields: [
              { key: "a", label: "a", answer: w * h, format: "signed" },
              { key: "b", label: "b", answer: w * h * k * k, format: "signed" },
            ],
            traps: [
              {
                values: { a: w * h, b: w * h * k },
                message: "İki kenar da ölçeklenir; alan kat × kat büyür.",
              },
            ],
            hints: ["olcekle iki üyeyi de değiştirir."],
            solution: [
              `a = ${w} × ${h} = ${w * h}; b = ${w * k} × ${h * k} = ${w * h * k * k}.`,
            ],
          };
        },
      },
      {
        name: "zincirleme",
        make: (r) => {
          const xs = Array.from({ length: 3 }, () => int(r, 1, 9));
          return output(
            "*this döndürmek",
            fprog(
              [
                "class Toplayici {",
                "public:",
                "    int t = 0;",
                "",
                "    Toplayici& ekle(int x) {",
                "        t += x;",
                "        return *this;",
                "    }",
                "};",
              ],
              [
                "Toplayici k;",
                `k.ekle(${xs[0]}).ekle(${xs[1]}).ekle(${xs[2]});`,
                'std::cout << k.t << "\\n";',
              ],
            ),
            [`${xs.reduce((a, b) => a + b, 0)}`],
            [
              "ekle nesnenin kendisini (referans olarak) döndürür; böylece sonraki ekle aynı nesne üzerinde çalışır.",
            ],
            ["return *this aynı nesneyi döndürür."],
            [
              {
                output: [`${xs[0]}`],
                message:
                  "Dönüş türü referans olduğu için zincir hep aynı nesneyle sürer.",
              },
            ],
          );
        },
      },
    ]),
    generator("zor-sinif", 1, "Zor", [
      {
        name: "nesne dizisi",
        make: (r) => {
          const hp = Array.from({ length: 3 }, () => int(r, 20, 60));
          const dmg = int(r, 10, 30);
          const alive = hp.filter((h) => h - dmg > 0).length;
          return output(
            "Herkese hasar",
            fprog(
              [
                "class Dusman {",
                "public:",
                "    int can = 0;",
                "",
                "    void vur(int hasar) {",
                "        can -= hasar;",
                "        if (can < 0) {",
                "            can = 0;",
                "        }",
                "    }",
                "",
                "    bool yasiyor() const {",
                "        return can > 0;",
                "    }",
                "};",
              ],
              [
                "Dusman d[3];",
                ...hp.map((h, i) => `d[${i}].can = ${h};`),
                "int sayi = 0;",
                "for (int i = 0; i < 3; i++) {",
                `    d[i].vur(${dmg});`,
                "    if (d[i].yasiyor()) {",
                "        sayi++;",
                "    }",
                "}",
                'std::cout << sayi << " " << d[0].can << "\\n";',
              ],
            ),
            [`${alive} ${Math.max(0, (hp[0] as number) - dmg)}`],
            [
              `Her düşman ${dmg} hasar alır; can 0'ın altına inmez. Canı kalan: ${alive}.`,
            ],
            ["Her nesnenin canı ayrı."],
          );
        },
      },
      {
        name: "this gerekliliği",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "void ayarla(int deger) { deger = deger; } üye fonksiyonunda (sınıfın da deger üyesi var) ne olur?",
              a: "Parametre kendine atanır; üye değişmez",
              w: {
                "Üye parametreye eşitlenir":
                  "İç kapsamdaki parametre üyeyi gizler; this->deger = deger yazılmalı.",
                Derlenmez: "Derlenir ama işe yaramaz.",
                "this kendiliğinden eklenir": "Parametre adı önce bulunur.",
              },
            },
            {
              p: "Kutu& genislet(int m) { en += m; return *this; } için k.genislet(1).genislet(2) ne yapar?",
              a: "k'nin en üyesini 3 artırır",
              w: {
                "Yalnız 1 artırır":
                  "Referans döndüğü için ikinci çağrı da k üzerinde çalışır.",
                Derlenmez: "Zincirleme çağrı geçerlidir.",
                "Bir kopya oluşturur": "Dönüş türü referanstır; kopya yoktur.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "this",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["this, çağrılan nesneyi gösterir."],
            solution: [q.a],
          };
        },
      },
      {
        name: "kopya mı referans mı",
        make: (r) => {
          const a = int(r, 1, 9);
          const k = int(r, 2, 9);
          const byRef = r() < 0.5;
          return {
            kind: "predict",
            title: "Nesneyi fonksiyona vermek",
            prompt: "Program sonunda s.deger kaç olur?",
            code: fprog(
              [
                "class Sayac {",
                "public:",
                "    int deger = 0;",
                "",
                "    void artir(int adim) {",
                "        deger += adim;",
                "    }",
                "};",
                "",
                `void ikiKez(Sayac${byRef ? "&" : ""} x, int adim) {`,
                "    x.artir(adim);",
                "    x.artir(adim);",
                "}",
              ],
              ["Sayac s;", `s.deger = ${a};`, `ikiKez(s, ${k});`],
            ),
            fields: [
              {
                key: "s.deger",
                label: "s.deger",
                answer: byRef ? a + 2 * k : a,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { "s.deger": byRef ? a : a + 2 * k },
                message: byRef
                  ? "Sayac& ile asıl nesne değişir."
                  : "Nesne değerle aktarıldı; kopya değişti.",
              },
            ],
            hints: ["Parametrede & var mı?"],
            solution: [
              byRef
                ? `${a} + 2 × ${k} = ${a + 2 * k}.`
                : `Kopya değişir; s.deger ${a} kalır.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/classes", "Sınıflar"),
    ref("language/member_functions", "Statik olmayan üye fonksiyonlar"),
  ],
};

/* ================= Ders: Constructor ve destructor ================= */

const CD_TRACE = fprog(
  [
    "class Kayit {",
    "public:",
    "    std::string ad;",
    "",
    "    Kayit(const std::string& isim) : ad(isim) {",
    '        std::cout << "+" << ad << "\\n";',
    "    }",
    "",
    "    ~Kayit() {",
    '        std::cout << "-" << ad << "\\n";',
    "    }",
    "};",
  ],
  [
    'Kayit x("A");',
    "{",
    '    Kayit y("B");',
    '    std::cout << "blok\\n";',
    "}",
    'std::cout << "son\\n";',
  ],
  STR,
);

const cdSteps = (): TraceStep[] => {
  const c = CD_TRACE;
  const ctor = at(c, 'std::cout << "+" << ad << "\\n";');
  const dtor = at(c, 'std::cout << "-" << ad << "\\n";');
  return [
    st(
      null,
      {},
      [],
      'Kayit nesnesi oluşurken constructor "+ad", yok olurken destructor "-ad" yazar. Böylece yaşam süresi çıktıda görülür.',
    ),
    st(
      ctor,
      { ad: '"A"' },
      ["+A"],
      'Kayit x("A"): constructor çalışır. Üye başlatma listesi (: ad(isim)) ad\'ı gövdeden önce kurar.',
    ),
    st(at(c, 'Kayit x("A");'), { "x.ad": '"A"' }, ["+A"], "x hazır."),
    st(ctor, { ad: '"B"' }, ["+A", "+B"], "İç blokta y oluşur."),
    st(
      at(c, 'std::cout << "blok\\n";'),
      {},
      ["+A", "+B", "blok"],
      "Blok içindeki iş.",
    ),
    st(
      dtor,
      { ad: '"B"' },
      ["+A", "+B", "blok", "-B"],
      "Blok bitti: y otomatik ömürlüdür, destructor kendiliğinden çalışır.",
    ),
    st(
      at(c, 'std::cout << "son\\n";'),
      { "x.ad": '"A"' },
      ["+A", "+B", "blok", "-B", "son"],
      "x hâlâ yaşıyor.",
    ),
    st(
      dtor,
      { ad: '"A"' },
      ["+A", "+B", "blok", "-B", "son", "-A"],
      "main biterken x yok olur. Nesneler oluşturuldukları sıranın tersiyle yok olur.",
    ),
  ];
};

const constructorDestructor: LessonContent = {
  id: "cpp.c12-constructor-destructor",
  topic: "cpp.C12.constructor-destructor",
  why: "Bir nesne oluşturulduğu anda geçerli bir durumda olmalıdır: başlatılmamış bakiye, boş isim gibi hatalar burada doğar. Constructor nesneyi oluştururken kurar; destructor yok olurken temizlik yapar. Bu ikili, C++'ın kaynakları (bellek, dosya, bağlantı) güvenle yönetmesinin temelidir.",
  use: "Dosya açan bir sınıf constructor'da dosyayı açar, destructor'da kapatır; nesne kapsamdan çıkınca dosya unutulmadan kapanır. std::vector ve std::unique_ptr belleği bu yolla kendiliğinden geri verir.",
  intro: [
    {
      heading: "Constructor",
      paragraphs: [
        'Constructor (kurucu), sınıfla aynı adı taşıyan ve dönüş türü olmayan özel bir üye fonksiyondur. Nesne oluşturulurken kendiliğinden çalışır: Kayit x("A"); satırı Kayit(const std::string&) constructor\'ını çağırır.',
      ],
    },
    {
      heading: "Üye başlatma listesi",
      paragraphs: [
        "Constructor'ın parametre listesinden sonra gelen : ad(isim) kısmı üye başlatma listesidir. Üyeler gövde çalışmadan önce burada doğrudan kurulur. Gövdede atama yapmak yerine başlatma listesi kullanmak hem daha verimlidir hem de const ve referans üyeler için zorunludur.",
        "Üyeler, listede yazılan sırayla değil, sınıfta bildirildikleri sırayla başlatılır.",
      ],
      code: fprog(
        [
          "class Nokta {",
          "public:",
          "    int x;",
          "    int y;",
          "",
          "    Nokta(int a, int b) : x(a), y(b) {",
          "    }",
          "};",
        ],
        ["Nokta p(3, 7);", 'std::cout << p.x + p.y << "\\n";'],
      ),
      output: ["10"],
    },
    {
      heading: "Destructor ve yaşam süresi sırası",
      paragraphs: [
        "Destructor (yıkıcı) ~SinifAdi() biçiminde yazılır; parametresi ve dönüş türü yoktur. Nesne yok olurken kendiliğinden çalışır: otomatik nesne için bloğun sonunda, dinamik nesne için delete ile.",
        'Aynı blokta oluşturulan nesneler oluşturulma sırasının tersiyle yok olur. Adım adım izleme bunu "+" ve "-" çıktılarıyla gösteriyor.',
      ],
    },
  ],
  details: [
    {
      heading: "Varsayılan constructor",
      paragraphs: [
        "Parametresiz çağrılabilen constructor varsayılan constructor'dır. Sınıfta hiç constructor yazılmazsa derleyici bir tane üretir. Ama parametreli bir constructor yazdığın anda bu kendiliğinden üretim durur: Nokta p; artık derlenmez. Gerekirse Nokta() = default; ya da kendi parametresiz constructor'ını ekle.",
      ],
      code: fprog(
        [
          "class Nokta {",
          "public:",
          "    int x;",
          "",
          "    Nokta(int a) : x(a) {",
          "    }",
          "};",
        ],
        ["Nokta p;", 'std::cout << p.x << "\\n";'],
      ),
      compileError: true,
    },
    {
      heading: "Birden çok constructor",
      paragraphs: [
        "Constructor'lar da aşırı yüklenebilir; çağrıdaki argümanlara göre biri seçilir.",
      ],
      code: fprog(
        [
          "class Saat {",
          "public:",
          "    int sa = 0;",
          "    int dk = 0;",
          "",
          "    Saat() {",
          "    }",
          "",
          "    Saat(int s, int d) : sa(s), dk(d) {",
          "    }",
          "};",
        ],
        [
          "Saat a;",
          "Saat b(9, 30);",
          'std::cout << a.sa << ":" << a.dk << " " << b.sa << ":" << b.dk << "\\n";',
        ],
      ),
      output: ["0:0 9:30"],
    },
    {
      heading: "RAII",
      paragraphs: [
        "Kaynağı constructor'da alıp destructor'da bırakmaya RAII (Resource Acquisition Is Initialization, kaynak edinimi başlatmadır) denir. Nesne nasıl yok olursa olsun (normal bitiş, erken return, istisna) destructor çalışır; kaynak unutulmaz. C++'ta elle delete yazma ihtiyacını ortadan kaldıran temel fikir budur.",
      ],
    },
  ],
  trace: { code: CD_TRACE, vars: ["ad", "x.ad"], steps: cdSteps() },
  terms: [
    {
      tr: "Kurucu",
      en: "constructor",
      meaning:
        "Nesne oluşurken çalışan, onu geçerli duruma getiren özel üye fonksiyon.",
    },
    {
      tr: "Yıkıcı",
      en: "destructor",
      meaning: "Nesne yok olurken çalışan temizlik fonksiyonu.",
    },
    {
      tr: "Üye başlatma listesi",
      en: "member initializer list",
      meaning: "Constructor gövdesinden önce üyeleri kuran : x(a), y(b) kısmı.",
    },
    {
      tr: "Varsayılan kurucu",
      en: "default constructor",
      meaning: "Argümansız çağrılabilen constructor.",
    },
    {
      tr: "RAII",
      en: "Resource Acquisition Is Initialization",
      meaning: "Kaynağın ömrünü bir nesnenin ömrüne bağlama ilkesi.",
    },
  ],
  mistakes: [
    {
      mistake: "Constructor'a dönüş türü yazmak",
      why: "void Kayit(...) bir constructor değil, sıradan (ve hatalı) bir fonksiyondur.",
      fix: "Constructor'ın dönüş türü yoktur.",
    },
    {
      mistake: "Parametreli constructor ekleyip Nokta p; yazmak",
      why: "Derleyici artık varsayılan constructor üretmez.",
      fix: "Nokta() = default; ekle ya da argüman ver.",
    },
    {
      mistake: "Başlatma listesinin sırasına güvenmek",
      why: "Üyeler sınıftaki bildirim sırasıyla başlatılır; listede önce yazılan önce kurulmaz.",
      fix: "Listeyi bildirim sırasıyla yaz; bir üyeyi diğerine dayandırırken dikkat et.",
    },
    {
      mistake: "Destructor'ı elle çağırmak",
      why: "Destructor kendiliğinden çalışır; elle çağırmak nesneyi iki kez yok eder.",
      fix: "Nesnenin ömrünü kapsam ya da delete ile yönet.",
    },
  ],
  realWorld: [
    "std::ifstream dosyayı constructor'da açar, destructor'da kapatır: dosyayı kapatmayı unutmak mümkün değildir.",
    "Veritabanı kütüphaneleri bağlantıyı bir nesneye bağlar; nesne kapsamdan çıkınca bağlantı kapanır.",
  ],
  exercises: [
    generator("kolay-kurucu", 1, "Kolay", [
      {
        name: "başlatma listesi",
        make: (r, first) => {
          const a = first ? 3 : int(r, 1, 20);
          const b = first ? 4 : int(r, 1, 20);
          return {
            kind: "predict",
            title: "Kurulan değerler",
            prompt: "Program sonunda u.en ve u.boy kaç olur?",
            code: fprog(
              [
                "class Ucgen {",
                "public:",
                "    int en;",
                "    int boy;",
                "",
                "    Ucgen(int e, int b) : en(e), boy(b * 2) {",
                "    }",
                "};",
              ],
              [`Ucgen u(${a}, ${b});`],
            ),
            fields: [
              { key: "u.en", label: "u.en", answer: a, format: "signed" },
              { key: "u.boy", label: "u.boy", answer: b * 2, format: "signed" },
            ],
            traps: [
              {
                values: { "u.en": a, "u.boy": b },
                message: "boy(b * 2): boy, argümanın iki katıyla kurulur.",
              },
            ],
            hints: ["Listedeki ifadeleri uygula."],
            solution: [`en = ${a}, boy = ${b} × 2 = ${b * 2}.`],
          };
        },
      },
      {
        name: "ne zaman çalışır",
        make: (r) => {
          const n = int(r, 2, 4);
          return output(
            "Kurucu ve yıkıcı mesajları",
            fprog(
              [
                "class Ses {",
                "public:",
                "    int no;",
                "",
                "    Ses(int n) : no(n) {",
                '        std::cout << "ac" << no << "\\n";',
                "    }",
                "",
                "    ~Ses() {",
                '        std::cout << "kapat" << no << "\\n";',
                "    }",
                "};",
              ],
              [`for (int i = 1; i <= ${n}; i++) {`, "    Ses s(i);", "}"],
            ),
            Array.from({ length: n }, (_, i) => [
              `ac${i + 1}`,
              `kapat${i + 1}`,
            ]).flat(),
            [
              "s döngü gövdesinde tanımlı: her turun sonunda yok olur, bir sonraki turda yeniden oluşur.",
            ],
            ["s'nin ömrü bir tur."],
            [
              {
                output: [
                  ...Array.from({ length: n }, (_, i) => `ac${i + 1}`),
                  ...Array.from({ length: n }, (_, i) => `kapat${n - i}`),
                ],
                message:
                  "Nesne döngü bloğunun içinde; her tur kendi nesnesini kurar ve yok eder.",
              },
            ],
          );
        },
      },
      {
        name: "kavram",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Constructor için hangisi doğrudur?",
              a: "Sınıfla aynı adı taşır ve dönüş türü yoktur",
              w: {
                "Dönüş türü void'dir": "Hiç dönüş türü yazılmaz.",
                "Elle çağrılması gerekir":
                  "Nesne oluşturulurken kendiliğinden çalışır.",
                "Her sınıfta yalnız bir tane olabilir": "Aşırı yüklenebilir.",
              },
            },
            {
              p: "~Dosya() nedir?",
              a: "Dosya sınıfının destructor'ı",
              w: {
                "Dosya'nın tersini alan işlem": "~ burada yıkıcıyı belirtir.",
                "Bit düzeyinde değil işlemi":
                  "Sınıf içinde ~Ad() destructor'dır.",
                "Kopyalama constructor'ı":
                  "O Dosya(const Dosya&) biçimindedir.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Özel üye fonksiyonlar",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Kurucu: sınıf adı; yıkıcı: ~sınıf adı."],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("orta-kurucu", 1, "Orta", [
      {
        name: "ters sıra",
        make: (r) => {
          const names = pick(r, [
            ["A", "B", "C"],
            ["x", "y", "z"],
            ["1", "2", "3"],
          ]);
          return output(
            "Yok olma sırası",
            fprog(
              [
                "class Iz {",
                "public:",
                "    std::string ad;",
                "",
                "    Iz(const std::string& isim) : ad(isim) {",
                "    }",
                "",
                "    ~Iz() {",
                "        std::cout << ad;",
                "    }",
                "};",
              ],
              [
                ...names.map((s, i) => `Iz n${i}("${s}");`),
                'std::cout << "|";',
              ],
              STR,
            ),
            [`|${[...names].reverse().join("")}`],
            [
              'Önce "|" yazılır; main bitince nesneler oluşturulma sırasının tersiyle yok olur.',
            ],
            ["Son oluşturulan ilk yok olur."],
            [
              {
                output: [`|${names.join("")}`],
                message: "Yok olma sırası oluşturulmanın tersidir.",
              },
            ],
          );
        },
      },
      {
        name: "listeyi tamamla",
        make: (r) => {
          const b = int(r, 10, 500);
          return {
            kind: "fill",
            title: "Üyeyi başlat",
            prompt: "Constructor bakiye üyesini parametreyle başlatsın.",
            code: fprog(
              [
                "class Cuzdan {",
                "public:",
                "    int bakiye;",
                "",
                "    Cuzdan(int ilk) : ___ {",
                "    }",
                "};",
              ],
              [`Cuzdan c(${b});`, 'std::cout << c.bakiye << "\\n";'],
            ),
            accept: [["bakiye(ilk)", "bakiye{ilk}"]],
            answer: ["bakiye(ilk)"],
            expected: [`${b}`],
            traps: [
              {
                blank: 0,
                values: ["bakiye = ilk"],
                message:
                  "Başlatma listesinde atama değil, üye(değer) biçimi kullanılır.",
              },
            ],
            hints: ["uye(deger)"],
            solution: [`: bakiye(ilk) → ${b}.`],
          };
        },
      },
      {
        name: "bildirim sırası",
        make: (r) => {
          const v = int(r, 2, 9);
          return output(
            "Hangi üye önce kurulur?",
            fprog(
              [
                "class Cift {",
                "public:",
                "    int a;",
                "    int b;",
                "",
                "    Cift(int x) : b(x), a(x * 10) {",
                "    }",
                "};",
              ],
              [`Cift c(${v});`, 'std::cout << c.a << " " << c.b << "\\n";'],
            ),
            [`${v * 10} ${v}`],
            [
              "Üyeler sınıftaki bildirim sırasıyla (önce a, sonra b) başlatılır; liste sırası bunu değiştirmez. Burada a, b'ye dayanmadığı için sonuç güvenlidir. Clang bu sıra farkını -Wreorder-ctor uyarısıyla bildirir; MSVC'de uyarı (C5038) varsayılan olarak kapalıdır.",
            ],
            ["Her üye kendi ifadesiyle kurulur."],
          );
        },
      },
    ]),
    generator("zor-kurucu", 1, "Zor", [
      {
        name: "iç içe bloklar",
        make: (r) => {
          const inner = r() < 0.5;
          return output(
            "Bloklar ve ömür",
            fprog(
              [
                "class T {",
                "public:",
                "    char c;",
                "",
                "    T(char k) : c(k) {",
                "        std::cout << c;",
                "    }",
                "",
                "    ~T() {",
                "        std::cout << static_cast<char>(c - 32);",
                "    }",
                "};",
              ],
              [
                "T a('a');",
                "{",
                "    T b('b');",
                ...(inner ? ["    {", "        T c('c');", "    }"] : []),
                "    T d('d');",
                "}",
                'std::cout << "\\n";',
              ],
            ),
            [inner ? "abcCdDB\nA" : "abdDB\nA"].join("").split("\n"),
            [
              "Her nesne kurulunca küçük, yok olunca büyük harfini yazar. İç blok bitince içindekiler ters sırayla yok olur; a main'in sonunda, satır sonundan sonra yok olur.",
            ],
            ["Hangi nesne hangi bloğun sonunda yok olur?"],
          );
        },
      },
      {
        name: "canlı nesne sayısı",
        make: (r) => {
          const n = int(r, 2, 5);
          const m = int(r, 1, n - 1);
          return {
            kind: "predict",
            title: "Kaç nesne yaşıyor?",
            prompt: "Program sonunda once ve sonra kaç olur?",
            code: fprog(
              [
                "int canli = 0;",
                "",
                "class Oge {",
                "public:",
                "    Oge() {",
                "        canli++;",
                "    }",
                "",
                "    ~Oge() {",
                "        canli--;",
                "    }",
                "};",
              ],
              [
                "int once = 0;",
                "{",
                `    Oge d[${n}];`,
                "    once = canli;",
                "}",
                `Oge* p = new Oge[${m}];`,
                "int sonra = canli;",
                "delete[] p;",
              ],
            ),
            fields: [
              { key: "once", label: "once", answer: n, format: "signed" },
              { key: "sonra", label: "sonra", answer: m, format: "signed" },
            ],
            traps: [
              {
                values: { once: n, sonra: n + m },
                message:
                  "Blok bitince dizideki nesnelerin destructor'ları çalışıp sayacı azalttı.",
              },
            ],
            hints: ["Her constructor +1, her destructor −1."],
            solution: [
              `Blokta ${n} nesne: once = ${n}. Blok bitince hepsi yok olur (0). new[] ile ${m} nesne: sonra = ${m}.`,
            ],
          };
        },
      },
      {
        name: "varsayılan kurucu",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "class P { public: P(int a) {} }; için P p; neden derlenmez?",
              a: "Parametreli constructor yazılınca derleyici varsayılan constructor üretmez",
              w: {
                "P küçük bir ad": "Ad uzunluğu önemli değildir.",
                "int parametre kullanılmıyor":
                  "Yalnız uyarı (C4100) olabilir; sorun bu değil.",
                "Sınıfın üyesi yok": "Üyesiz sınıf geçerlidir.",
              },
            },
            {
              p: "class P { public: P(int a) {} }; sınıfıyla P p; yazılabilmesi için en kısa ekleme hangisi?",
              a: "P() = default;",
              w: {
                "void P();": "Constructor'ın dönüş türü olmaz.",
                "~P();": "Bu destructor'dır.",
                "static P();": "Constructor static olamaz.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Varsayılan constructor",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Derleyici ne zaman kendisi üretir?"],
            solution: [q.a],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/constructor", "Constructor ve üye başlatma listesi"),
    ref("language/destructor", "Destructor"),
  ],
};

/* ================= Ders: Kapsülleme ================= */

const KP_TRACE = fprog(
  [
    "class Hesap {",
    "private:",
    "    int bakiye = 0;",
    "",
    "public:",
    "    bool yatir(int tutar) {",
    "        if (tutar <= 0) {",
    "            return false;",
    "        }",
    "        bakiye += tutar;",
    "        return true;",
    "    }",
    "",
    "    bool cek(int tutar) {",
    "        if (tutar <= 0 || tutar > bakiye) {",
    "            return false;",
    "        }",
    "        bakiye -= tutar;",
    "        return true;",
    "    }",
    "",
    "    int bakiyeGetir() const {",
    "        return bakiye;",
    "    }",
    "};",
  ],
  [
    "Hesap h;",
    "bool a = h.yatir(100);",
    "bool b = h.cek(150);",
    "bool c = h.cek(30);",
    'std::cout << a << b << c << " " << h.bakiyeGetir() << "\\n";',
  ],
);

const kapsulleme: LessonContent = {
  id: "cpp.c12-kapsulleme",
  topic: "cpp.C12.kapsulleme",
  why: "Bir banka hesabının bakiyesi hiçbir zaman eksi olmamalıdır. Bakiye herkesin değiştirebileceği bir değişken olursa bu kural her yerde ayrı ayrı denetlenmelidir ve bir yer unutulduğunda bozulur. Kapsülleme veriyi gizler ve yalnız kuralı denetleyen fonksiyonlar üzerinden değiştirilmesine izin verir.",
  use: "Kütüphaneler iç ayrıntılarını gizleyip yalnız güvenli bir arayüz sunar; böylece içerisi değişse de onları kullanan kod bozulmaz. Banka hesabı, envanter, oyun puanı gibi kuralları olan her veri kapsüllenir.",
  intro: [
    {
      heading: "public ve private",
      paragraphs: [
        "private: etiketinden sonraki üyelere yalnız sınıfın kendi üye fonksiyonları erişebilir; public: olanlar her yerden kullanılabilir. h.bakiye = -500; gibi bir satır, bakiye private olduğu için derlenmez.",
      ],
      code: fprog(
        ["class Hesap {", "private:", "    int bakiye = 0;", "};"],
        ["Hesap h;", "h.bakiye = -500;", 'std::cout << "olmaz\\n";'],
      ),
      compileError: true,
    },
    {
      heading: "Erişim fonksiyonları ve değişmez kural",
      paragraphs: [
        'Veriyi değiştirmek için public fonksiyonlar sunulur: yatir ve cek. Bu fonksiyonlar her değişiklikten önce kuralı denetler. Her zaman doğru kalması gereken bu kurala değişmez (invariant) denir: "bakiye hiçbir zaman eksi değildir".',
        "C++ Core Guidelines C.2: sınıfın bir değişmezi varsa class (ve private veri) kullan; yoksa struct yeterlidir.",
        "Adım adım izleme, kuralı bozacak bir çekme isteğinin reddedilmesini gösteriyor.",
      ],
    },
    {
      heading: "const üye fonksiyon",
      paragraphs: [
        "int bakiyeGetir() const { ... } fonksiyonundaki const, fonksiyonun nesneyi değiştirmeyeceğini söyler. Derleyici bunu denetler ve const nesneler (ya da const referanslar) üzerinden yalnız const fonksiyonların çağrılmasına izin verir. Yalnız okuyan her üye fonksiyon const yapılmalıdır.",
      ],
    },
  ],
  details: [
    {
      heading: "Okuyucu ve yazıcı",
      paragraphs: [
        'Bir üyeyi okuyan fonksiyona okuyucu (getter), değiştirene yazıcı (setter) denir. Her private üyeye körü körüne getter ve setter yazmak kapsüllemeyi anlamsız kılar. Yazıcılar kuralı denetlemeli; mümkünse "setBakiye" yerine "yatir" gibi anlamlı işlemler sunulmalıdır.',
      ],
    },
    {
      heading: "const nesne",
      paragraphs: [
        "const nesne üzerinden const olmayan bir üye fonksiyon çağrılamaz.",
      ],
      code: fprog(
        [
          "class Termometre {",
          "private:",
          "    int derece = 20;",
          "",
          "public:",
          "    int oku() const {",
          "        return derece;",
          "    }",
          "",
          "    void isit() {",
          "        derece++;",
          "    }",
          "};",
        ],
        ["const Termometre t;", "t.isit();", 'std::cout << t.oku() << "\\n";'],
      ),
      compileError: true,
    },
  ],
  trace: {
    code: KP_TRACE,
    vars: ["tutar", "bakiye", "a", "b", "c", "h.bakiyeGetir()"],
    steps: [
      st(
        null,
        {},
        [],
        "bakiye private: dışarıdan yalnız yatir, cek ve bakiyeGetir ile ulaşılabilir. Değişmez kural: bakiye ≥ 0.",
      ),
      st(
        at(KP_TRACE, "Hesap h;"),
        { "h.bakiyeGetir()": "0" },
        [],
        "Yeni hesap: bakiye 0.",
      ),
      st(
        at(KP_TRACE, "bakiye += tutar;"),
        { tutar: "100", bakiye: "100" },
        [],
        "yatir(100): tutar pozitif, kabul edildi.",
      ),
      st(
        at(KP_TRACE, "bool a = h.yatir(100);"),
        { a: "true", "h.bakiyeGetir()": "100" },
        [],
        "a = true.",
      ),
      st(
        null,
        {},
        [],
        "cek(150): 150 > 100, kural bozulacağı için false döner; bakiye değişmez.",
      ),
      st(
        at(KP_TRACE, "bool b = h.cek(150);"),
        { a: "true", b: "false", "h.bakiyeGetir()": "100" },
        [],
        "b = false. Dışarıdan bakiye -50 yapmanın yolu yok.",
      ),
      st(
        at(KP_TRACE, "bakiye -= tutar;"),
        { tutar: "30", bakiye: "70" },
        [],
        "cek(30): kurala uygun.",
      ),
      st(
        at(KP_TRACE, "bool c = h.cek(30);"),
        { a: "true", b: "false", c: "true", "h.bakiyeGetir()": "70" },
        [],
        "c = true.",
      ),
      st(
        at(
          KP_TRACE,
          'std::cout << a << b << c << " " << h.bakiyeGetir() << "\\n";',
        ),
        { "h.bakiyeGetir()": "70" },
        ["101 70"],
        "bool değerler 1 ve 0 olarak yazılır. Bakiye hiçbir anda eksiye düşmedi.",
      ),
    ],
  },
  terms: [
    {
      tr: "Kapsülleme",
      en: "encapsulation",
      meaning:
        "Veriyi gizleyip yalnız denetimli işlemlerle değiştirmeye izin verme.",
    },
    {
      tr: "Erişim belirteci",
      en: "access specifier (public/private)",
      meaning: "Üyelere kimlerin erişebileceğini belirleyen etiket.",
    },
    {
      tr: "Değişmez",
      en: "invariant",
      meaning: "Nesnenin her zaman sağlaması gereken kural.",
    },
    {
      tr: "const üye fonksiyon",
      en: "const member function",
      meaning: "Nesneyi değiştirmeyeceğini taahhüt eden üye fonksiyon.",
    },
    {
      tr: "Okuyucu / yazıcı",
      en: "getter / setter",
      meaning: "Üyeyi okuyan / değiştiren erişim fonksiyonları.",
    },
  ],
  mistakes: [
    {
      mistake: "Bütün üyeleri public yapmak",
      why: "Kural her yerden bozulabilir; hata kaynağı bulunamaz.",
      fix: "Veriyi private yap; işlemleri public fonksiyonlarla sun.",
    },
    {
      mistake: "Denetimsiz setter yazmak",
      why: "setBakiye(-500) kuralı yine bozar; kapsülleme yalnız görünüşte kalır.",
      fix: "Yazıcıda kuralı denetle ya da anlamlı işlemler (yatir, cek) sun.",
    },
    {
      mistake: "Okuyan fonksiyonu const yapmamak",
      why: "const nesneler ve const referanslar üzerinden çağrılamaz.",
      fix: "Nesneyi değiştirmeyen her üye fonksiyonun sonuna const ekle.",
    },
  ],
  realWorld: [
    "std::vector'ın iç dizisi ve boyutu private'tır; yalnız push_back, size gibi fonksiyonlarla kullanılır ve tutarlılık hep korunur.",
    "Oyunlarda can değeri private tutulur; hasar al fonksiyonu canın 0'ın altına inmesini engeller.",
  ],
  exercises: [
    generator("kolay-kapsul", 1, "Kolay", [
      {
        name: "hangi satır derlenmez",
        make: (r, first) => {
          const v = first ? 5 : int(r, 1, 50);
          return {
            kind: "choice",
            title: "Erişim kuralı",
            prompt:
              "class Not { private: int puan = 0; public: void ver(int p) { if (p >= 0 && p <= 100) puan = p; } int oku() const { return puan; } }; ve Not n; için hangi satır derlenmez?",
            code: [],
            questions: [
              choice(r, "Satır", `n.puan = ${v};`, {
                [`n.ver(${v});`]: "ver public'tir.",
                "int x = n.oku();": "oku public'tir.",
                "Not m = n;": "Kopyalamak serbesttir.",
              }),
            ],
            hints: ["private üyelere sınıf dışından erişilemez."],
            solution: [
              "puan private'tır; yalnız sınıfın kendi fonksiyonları erişebilir.",
            ],
          };
        },
      },
      {
        name: "kuralı koruyan yazıcı",
        make: (r) => {
          const xs = [
            int(r, 1, 99),
            pick(r, [-5, 150, 101, -1]),
            int(r, 1, 99),
          ];
          let p = 0;
          for (const x of xs) if (x >= 0 && x <= 100) p = x;
          return output(
            "Geçersiz değer reddedilir",
            fprog(
              [
                "class Not {",
                "private:",
                "    int puan = 0;",
                "",
                "public:",
                "    bool ver(int deger) {",
                "        if (deger < 0 || deger > 100) {",
                "            return false;",
                "        }",
                "        puan = deger;",
                "        return true;",
                "    }",
                "",
                "    int oku() const {",
                "        return puan;",
                "    }",
                "};",
              ],
              [
                "Not n;",
                "int red = 0;",
                `int girdi[3] = {${xs.join(", ")}};`,
                "for (int i = 0; i < 3; i++) {",
                "    if (!n.ver(girdi[i])) {",
                "        red++;",
                "    }",
                "}",
                'std::cout << n.oku() << " " << red << "\\n";',
              ],
            ),
            [`${p} 1`],
            [
              `${xs[1]} aralık dışında olduğu için reddedilir; puan son geçerli değer (${p}) olur.`,
            ],
            ["0–100 dışındaki değerler kabul edilmez."],
          );
        },
      },
      {
        name: "erişim belirteci",
        make: (r) => {
          const v = int(r, 1, 9);
          return {
            kind: "fill",
            title: "Gizle",
            prompt: "sifre üyesine yalnız sınıfın kendisi erişebilsin.",
            code: fprog(
              [
                "class Kasa {",
                "___:",
                `    int sifre = ${v}${v}${v};`,
                "",
                "public:",
                "    bool dogruMu(int deneme) const {",
                "        return deneme == sifre;",
                "    }",
                "};",
              ],
              ["Kasa k;", `std::cout << k.dogruMu(${v}${v}${v}) << "\\n";`],
            ),
            accept: [["private"]],
            answer: ["private"],
            expected: ["1"],
            traps: [
              {
                blank: 0,
                values: ["public"],
                message: "public üyeye herkes erişebilir; şifre gizlenmez.",
              },
              {
                blank: 0,
                values: ["protected"],
                message:
                  "protected üyeye bu sınıftan türetilen sınıflar da erişebilir; yalnız sınıfın kendisi için private gerekir.",
              },
            ],
            hints: ["Yalnız sınıfın kendisi erişebilsin."],
            solution: ["private: sifre yalnız dogruMu içinden okunur."],
          };
        },
      },
    ]),
    generator("orta-kapsul", 1, "Orta", [
      {
        name: "işlem dizisi",
        make: (r) => {
          const ops = Array.from({ length: 4 }, () => ({
            y: r() < 0.5,
            t: int(r, 1, 12) * 10,
          }));
          let b = 50;
          let ok = 0;
          for (const o of ops) {
            if (o.y) {
              b += o.t;
              ok++;
            } else if (o.t <= b) {
              b -= o.t;
              ok++;
            }
          }
          return {
            kind: "predict",
            title: "Kurala uyan işlemler",
            prompt: "Program sonunda son ve kabul kaç olur?",
            code: fprog(
              [
                "class Hesap {",
                "private:",
                "    int bakiye = 50;",
                "",
                "public:",
                "    bool yatir(int t) {",
                "        bakiye += t;",
                "        return true;",
                "    }",
                "",
                "    bool cek(int t) {",
                "        if (t > bakiye) {",
                "            return false;",
                "        }",
                "        bakiye -= t;",
                "        return true;",
                "    }",
                "",
                "    int oku() const {",
                "        return bakiye;",
                "    }",
                "};",
              ],
              [
                "Hesap h;",
                "int kabul = 0;",
                ...ops.map(
                  (o) => `kabul += h.${o.y ? "yatir" : "cek"}(${o.t});`,
                ),
                "int son = h.oku();",
              ],
            ),
            fields: [
              { key: "son", label: "son", answer: b, format: "signed" },
              { key: "kabul", label: "kabul", answer: ok, format: "signed" },
            ],
            traps: [],
            hints: ["bool true, int'e eklenince 1'dir."],
            solution: [
              `Başlangıç 50; ${ops.map((o) => `${o.y ? "+" : "−"}${o.t}`).join(", ")}. Bakiyeyi aşan çekmeler reddedilir: son ${b}, kabul ${ok}.`,
            ],
          };
        },
      },
      {
        name: "const metot",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "int oku() const { derece++; return derece; } neden derlenmez?",
              a: "const üye fonksiyon nesnenin üyelerini değiştiremez",
              w: {
                "oku adı ayrılmış bir sözcüktür": "oku sıradan bir addır.",
                "const yalnız değişkenlere yazılır":
                  "Üye fonksiyonlara da yazılır.",
                "return iki kez kullanılmış": "Tek return var.",
              },
            },
            {
              p: "void yaz(const Termometre& t) içinde hangi çağrı derlenir?",
              a: "t.oku() (const fonksiyon)",
              w: {
                "t.isit() (const olmayan)":
                  "const referans üzerinden yalnız const fonksiyonlar çağrılabilir.",
                "t.derece = 5": "derece private ve t const.",
                Hiçbiri: "const fonksiyonlar çağrılabilir.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "const üye fonksiyon",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["const: nesne değişmez."],
            solution: [q.a],
          };
        },
      },
      {
        name: "değişmez",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Bir Kesir sınıfında payda hiçbir zaman 0 olmamalı. Bu kural için en doğru tasarım hangisi?",
              a: "payda private; constructor ve yazıcılar 0'ı reddeder",
              w: {
                "payda public; kullanıcılar dikkat eder":
                  "Bir yer unutursa kural bozulur.",
                "Her bölmeden önce kullanıcı denetler":
                  "Denetim dağılır ve unutulur.",
                "struct kullanmak":
                  "C.2: değişmez varsa class ve private veri.",
              },
            },
            {
              p: "Core Guidelines C.2'ye göre ne zaman struct yerine class kullanılır?",
              a: "Üyeler arasında korunması gereken bir değişmez varsa",
              w: {
                "Sınıfta fonksiyon varsa":
                  "struct'ta da fonksiyon olabilir; ölçüt değişmezdir.",
                "Üye sayısı 3'ten fazlaysa": "Sayı ölçüt değildir.",
                "Her zaman":
                  "Değişmezi olmayan basit veriler için struct uygundur.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Değişmez kural",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Kuralı kim koruyor?"],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("zor-kapsul", 1, "Zor", [
      {
        name: "aralık",
        make: (r) => {
          const a = int(r, 1, 50);
          const b = int(r, 1, 50);
          const c = int(r, 1, 50);
          const lo0 = Math.min(a, b);
          const hi0 = Math.max(a, b);
          const lo = Math.min(lo0, c);
          const hi = Math.max(hi0, c);
          return output(
            "Değişmezi koruyan sınıf",
            fprog(
              [
                "class Aralik {",
                "private:",
                "    int alt;",
                "    int ust;",
                "",
                "public:",
                "    Aralik(int x, int y) : alt(x < y ? x : y), ust(x < y ? y : x) {",
                "    }",
                "",
                "    void kapsa(int d) {",
                "        if (d < alt) {",
                "            alt = d;",
                "        }",
                "        if (d > ust) {",
                "            ust = d;",
                "        }",
                "    }",
                "",
                "    int genislik() const {",
                "        return ust - alt;",
                "    }",
                "};",
              ],
              [
                `Aralik g(${a}, ${b});`,
                `g.kapsa(${c});`,
                'std::cout << g.genislik() << "\\n";',
              ],
            ),
            [`${hi - lo}`],
            [
              `Constructor değerleri sıraya koyar (alt ≤ ust); kapsa bu kuralı bozmadan genişletir. [${lo}, ${hi}] → ${hi - lo}.`,
            ],
            ["alt her zaman ust'ten küçük ya da eşit."],
          );
        },
      },
      {
        name: "const ekle",
        make: (r) => {
          const v = int(r, 1, 99);
          return {
            kind: "fill",
            title: "const nesneyle çalışsın",
            prompt:
              "goster fonksiyonu const referans alıyor. oku'nun bu durumda çağrılabilmesi için boşluğu doldur.",
            code: fprog(
              [
                "class Etiket {",
                "private:",
                `    int kod = ${v};`,
                "",
                "public:",
                "    int oku() ___ {",
                "        return kod;",
                "    }",
                "};",
                "",
                "void goster(const Etiket& e) {",
                '    std::cout << e.oku() << "\\n";',
                "}",
              ],
              ["Etiket e;", "goster(e);"],
            ),
            accept: [["const"]],
            answer: ["const"],
            expected: [`${v}`],
            traps: [],
            hints: ["Nesneyi değiştirmediğini belirt."],
            solution: [
              "int oku() const: const referans üzerinden çağrılabilir.",
            ],
          };
        },
      },
      {
        name: "kapsüllemenin yararı",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Hesap sınıfında bakiye int'ten long long'a değiştirildi; üyeler private ve dışarıya yalnız fonksiyonlar açık. Sınıfı kullanan kod ne kadar etkilenir?",
              a: "Fonksiyon imzaları aynı kaldıkça hiç etkilenmez",
              w: {
                "Her kullanım yeniden yazılmalı":
                  "Dışarıdan iç veriye doğrudan erişim olmadığı için gerekmez.",
                Derlenmez: "İç değişiklik arayüzü bozmuyorsa derlenir.",
                "Yalnız public üyeler değişir": "Değişen private üyedir.",
              },
            },
            {
              p: "Bir oyunda oyuncu.can public ve 30 farklı yerden değiştiriliyor. Can bazen eksiye düşüyor. Kalıcı çözüm nedir?",
              a: "can'ı private yapıp hasarAl fonksiyonunda sınırı korumak",
              w: {
                "30 yerin hepsine if eklemek":
                  "Yeni bir yer eklendiğinde yine unutulur.",
                "can'ı unsigned yapmak":
                  "Eksi değer çok büyük bir sayıya dönüşür; hata gizlenir.",
                "Hata ayıklayıcıyla izlemek":
                  "Hatayı bulur ama tekrarını engellemez.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Neden kapsülleme?",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Kural tek yerde korunur."],
            solution: [q.a],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/access", "Erişim belirteçleri"),
    core("C.2", "Değişmez kural varsa class, yoksa struct kullan"),
  ],
};

/* ================= Ders: static üyeler ================= */

const SU_TRACE = fprog(
  [
    "class Bilet {",
    "public:",
    "    inline static int satilan = 0;",
    "    int no;",
    "",
    "    Bilet() : no(++satilan) {",
    "    }",
    "",
    "    static int kalan(int kapasite) {",
    "        return kapasite - satilan;",
    "    }",
    "};",
  ],
  [
    "Bilet a;",
    "Bilet b;",
    "Bilet c;",
    'std::cout << a.no << b.no << c.no << " " << Bilet::satilan << " " << Bilet::kalan(10) << "\\n";',
  ],
);

const statikUyeler: LessonContent = {
  id: "cpp.c12-statik-uyeler",
  topic: "cpp.C12.statik-uyeler",
  why: "Bazı bilgiler tek bir nesneye değil, sınıfın tamamına aittir: kaç bilet satıldığı, bir sonraki müşteri numarası, bütün hesaplarda geçerli faiz oranı. Bunları her nesnede ayrı tutmak hem tutarsızlık yaratır hem de belleği boşa harcar. static üyeler sınıfa ait tek bir kopya tutar.",
  use: "Nesne sayacı, benzersiz kimlik üretimi, ortak ayarlar ve nesne oluşturmadan çağrılabilen yardımcı fonksiyonlar (ör. birim dönüştürme) static üyelerle yazılır.",
  intro: [
    {
      heading: "static veri üyesi",
      paragraphs: [
        "Sınıfta static olarak bildirilen veri üyesinin bütün nesneler için tek bir kopyası vardır. Hiç nesne oluşturulmasa bile vardır; statik ömürlüdür. Sınıf adıyla erişilir: Bilet::satilan.",
        "Adım adım izleme, her yeni Bilet'in ortak sayacı artırıp kendine bir numara almasını gösteriyor.",
      ],
    },
    {
      heading: "inline static",
      paragraphs: [
        "C++17'den beri inline static int satilan = 0; ile static üye doğrudan sınıfın içinde başlatılabilir. Eski yöntemde sınıfta yalnız bildirilir (static int satilan;) ve bir .cpp dosyasında bir kez tanımlanır: int Bilet::satilan = 0;",
      ],
      code: fprog(
        [
          "class Kimlik {",
          "public:",
          "    static int sonraki;",
          "};",
          "",
          "int Kimlik::sonraki = 100;",
        ],
        ["Kimlik::sonraki++;", 'std::cout << Kimlik::sonraki << "\\n";'],
      ),
      output: ["101"],
    },
    {
      heading: "static üye fonksiyon",
      paragraphs: [
        "static üye fonksiyon bir nesne olmadan çağrılır: Bilet::kalan(10). this pointer'ı olmadığı için yalnız static üyelere erişebilir; no gibi nesneye ait üyeleri okuyamaz.",
      ],
    },
  ],
  details: [
    {
      heading: "static fonksiyon nesne üyesine erişemez",
      paragraphs: [
        "Aşağıdaki program derlenmez: static fonksiyonun hangi nesnenin no üyesini okuyacağını bilmesinin yolu yoktur.",
      ],
      code: fprog(
        [
          "class Bilet {",
          "public:",
          "    int no = 0;",
          "",
          "    static int numara() {",
          "        return no;",
          "    }",
          "};",
        ],
        ['std::cout << Bilet::numara() << "\\n";'],
      ),
      compileError: true,
    },
    {
      heading: "Ne zaman kullanılmaz?",
      paragraphs: [
        "static veri, sınıf düzeyinde bir genel değişkendir; genel değişkenlerin sorunları (her yerden değiştirilme, sınamada zorluk) burada da geçerlidir. Yalnız gerçekten tüm nesnelerin paylaştığı bilgi için kullan ve mümkünse private tut.",
      ],
    },
  ],
  trace: {
    code: SU_TRACE,
    vars: ["Bilet::satilan", "a.no", "b.no", "c.no"],
    steps: [
      st(
        null,
        { "Bilet::satilan": "0" },
        [],
        "satilan sınıfa aittir; hiçbir nesne yokken bile vardır ve 0'dır.",
      ),
      st(
        at(SU_TRACE, "Bilet a;"),
        { "Bilet::satilan": "1", "a.no": "1" },
        [],
        "Constructor ortak sayacı 1 yapar; a.no = 1.",
      ),
      st(
        at(SU_TRACE, "Bilet b;"),
        { "Bilet::satilan": "2", "a.no": "1", "b.no": "2" },
        [],
        "Aynı sayaç 2 oldu; b.no = 2. a.no değişmedi: no her nesnenin kendisinindir.",
      ),
      st(
        at(SU_TRACE, "Bilet c;"),
        { "Bilet::satilan": "3", "c.no": "3" },
        [],
        "c.no = 3.",
      ),
      st(
        at(
          SU_TRACE,
          'std::cout << a.no << b.no << c.no << " " << Bilet::satilan << " " << Bilet::kalan(10) << "\\n";',
        ),
        { "Bilet::satilan": "3" },
        ["123 3 7"],
        "Bilet::kalan(10) nesnesiz çağrıldı: 10 − 3 = 7.",
      ),
    ],
  },
  terms: [
    {
      tr: "static veri üyesi",
      en: "static data member",
      meaning: "Sınıfın bütün nesnelerinin paylaştığı tek kopyalık üye.",
    },
    {
      tr: "static üye fonksiyon",
      en: "static member function",
      meaning: "Nesne olmadan çağrılan, this'i olmayan üye fonksiyon.",
    },
    {
      tr: "inline static",
      en: "inline static member",
      meaning: "Sınıf içinde başlatılabilen static üye (C++17).",
    },
    {
      tr: "Kapsam çözümleme işleci",
      en: "scope resolution operator (::)",
      meaning:
        "Bir adın hangi sınıfa ya da ad alanına ait olduğunu belirten işleç.",
    },
  ],
  mistakes: [
    {
      mistake: "static üyenin her nesnede ayrı olduğunu sanmak",
      why: "Tek kopya vardır; bir nesne üzerinden değiştirmek hepsini etkiler.",
      fix: "Nesneye özel bilgiyi static olmayan üyede tut.",
    },
    {
      mistake: "static fonksiyonda nesne üyesi kullanmak",
      why: "static fonksiyonun this'i yoktur.",
      fix: "Gereken nesneyi parametre olarak ver ya da fonksiyonu static yapma.",
    },
    {
      mistake: "Eski yöntemde tanımı unutmak",
      why: "static int sayac; yalnız bildirimdir; tanım yoksa bağlayıcı (linker) hatası çıkar.",
      fix: "inline static kullan ya da bir .cpp dosyasında int Sinif::sayac = 0; yaz.",
    },
  ],
  realWorld: [
    "Sipariş sistemleri her yeni siparişe static bir sayaçtan benzersiz numara verir.",
    "Matematik ve birim dönüştürme sınıfları nesne gerektirmeyen işlemleri static fonksiyon olarak sunar.",
  ],
  exercises: [
    generator("kolay-statik", 1, "Kolay", [
      {
        name: "ortak sayaç",
        make: (r, first) => {
          const n = first ? 3 : int(r, 2, 6);
          return {
            kind: "predict",
            title: "Kaç nesne oluştu?",
            prompt: "Program sonunda toplam kaç olur?",
            code: fprog(
              [
                "class Ziyaretci {",
                "public:",
                "    inline static int sayi = 0;",
                "",
                "    Ziyaretci() {",
                "        sayi++;",
                "    }",
                "};",
              ],
              [
                `Ziyaretci z[${n}];`,
                "Ziyaretci tek;",
                "int toplam = Ziyaretci::sayi;",
              ],
            ),
            fields: [
              {
                key: "toplam",
                label: "toplam",
                answer: n + 1,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { toplam: 1 },
                message: "sayi static'tir: bütün nesneler aynı sayacı artırır.",
              },
            ],
            hints: ["Dizideki her eleman da bir nesnedir."],
            solution: [`${n} dizi elemanı + 1 tek nesne = ${n + 1}.`],
          };
        },
      },
      {
        name: "paylaşılan değer",
        make: (r) => {
          const o = int(r, 10, 30);
          const n = int(r, 31, 50);
          return output(
            "Bir değişir, hepsi görür",
            fprog(
              [
                "class Hesap {",
                "public:",
                "    inline static int faiz = 0;",
                "    int bakiye = 1000;",
                "",
                "    int getiri() const {",
                "        return bakiye * faiz / 100;",
                "    }",
                "};",
              ],
              [
                "Hesap a;",
                "Hesap b;",
                `Hesap::faiz = ${o};`,
                'std::cout << a.getiri() << " ";',
                `b.faiz = ${n};`,
                'std::cout << a.getiri() << "\\n";',
              ],
            ),
            [`${(1000 * o) / 100} ${(1000 * n) / 100}`],
            [
              "faiz tek kopyadır: b.faiz = ... yazmak da Hesap::faiz'i değiştirir; a bunu görür.",
            ],
            ["b.faiz ile Hesap::faiz aynı değişken."],
            [
              {
                output: [`${(1000 * o) / 100} ${(1000 * o) / 100}`],
                message:
                  "static üye nesneye değil sınıfa aittir; b üzerinden yapılan değişiklik herkesi etkiler.",
              },
            ],
          );
        },
      },
      {
        name: "nesnesiz çağrı",
        make: (r) => {
          const c = int(r, -10, 40);
          return output(
            "static fonksiyon",
            fprog(
              [
                "class Birim {",
                "public:",
                "    static double fahrenheit(double c) {",
                "        return c * 9 / 5 + 32;",
                "    }",
                "};",
              ],
              [`std::cout << Birim::fahrenheit(${c}) << "\\n";`],
            ),
            [`${Number(((c * 9) / 5 + 32).toPrecision(6))}`],
            [
              `Nesne oluşturmadan Birim::fahrenheit çağrıldı: ${c} × 9 / 5 + 32.`,
            ],
            ["c * 9 / 5 + 32 (double)"],
          );
        },
      },
    ]),
    generator("orta-statik", 1, "Orta", [
      {
        name: "static yaz",
        make: (r) => {
          const n = int(r, 2, 5);
          return {
            kind: "fill",
            title: "Ortak sayaç",
            prompt: `Her Siparis ortak bir sayaçtan numara alsın; ${n} sipariş sonra son numara ${n} olsun.`,
            code: fprog(
              [
                "class Siparis {",
                "public:",
                "    inline ___ int sonNo = 0;",
                "    int no;",
                "",
                "    Siparis() : no(++sonNo) {",
                "    }",
                "};",
              ],
              [`Siparis s[${n}];`, `std::cout << s[${n - 1}].no << "\\n";`],
            ),
            accept: [["static"]],
            answer: ["static"],
            expected: [`${n}`],
            traps: [
              {
                blank: 0,
                values: ["const"],
                message: "const sayaç artırılamaz.",
              },
            ],
            hints: ["Sınıfa ait tek kopya."],
            solution: [
              `inline static: numaralar 1'den ${ek(n, "e")} kadar verilir.`,
            ],
          };
        },
      },
      {
        name: "static ve nesne üyesi",
        make: (r) => {
          const k = int(r, 2, 5);
          return {
            kind: "predict",
            title: "Hangisi paylaşılır?",
            prompt: "Program sonunda x, y ve t kaç olur?",
            code: fprog(
              [
                "class Oyuncu {",
                "public:",
                "    inline static int takim = 0;",
                "    int kisisel = 0;",
                "",
                "    void puanAl(int p) {",
                "        kisisel += p;",
                "        takim += p;",
                "    }",
                "};",
              ],
              [
                "Oyuncu a;",
                "Oyuncu b;",
                `a.puanAl(${k});`,
                `b.puanAl(${k + 1});`,
                `a.puanAl(${k});`,
                "int x = a.kisisel;",
                "int y = b.kisisel;",
                "int t = Oyuncu::takim;",
              ],
            ),
            fields: [
              { key: "x", label: "x", answer: 2 * k, format: "signed" },
              { key: "y", label: "y", answer: k + 1, format: "signed" },
              { key: "t", label: "t", answer: 3 * k + 1, format: "signed" },
            ],
            traps: [
              {
                values: { x: 2 * k, y: k + 1, t: 2 * k },
                message:
                  "takim static'tir; b'nin puanları da aynı takima eklenir.",
              },
            ],
            hints: ["kisisel her nesnede ayrı, takim tek."],
            solution: [`a: ${2 * k}, b: ${k + 1}, takım: ${3 * k + 1}.`],
          };
        },
      },
      {
        name: "kurallar",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "static int toplam(); üye fonksiyonu içinde hangisine erişilebilir?",
              a: "Sınıfın static veri üyelerine",
              w: {
                "this->no'ya": "static fonksiyonun this'i yoktur.",
                "Nesneye ait bütün üyelere": "Hangi nesne olduğu bilinmez.",
                "Hiçbir üyeye": "static üyelere erişebilir.",
              },
            },
            {
              p: "static int sayac; sınıfta bildirildi, program onu kullanıyor ama hiçbir .cpp dosyasında tanımlanmadı. Sonuç?",
              a: "Bağlayıcı (linker) hatası: tanımsız sembol",
              w: {
                "sayac kendiliğinden 0 olur":
                  "Önce bir yerde tanımlanması gerekir.",
                "Derleyici uyarısı": "Hata bağlama aşamasında çıkar.",
                "Her nesne kendi sayac'ını alır": "static üye tek kopyadır.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "static kuralları",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["static: nesneye değil sınıfa ait."],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("zor-statik", 1, "Zor", [
      {
        name: "canlı sayacı",
        make: (r) => {
          const a = int(r, 1, 3);
          const b = int(r, 1, 3);
          return output(
            "Kaç nesne yaşıyor?",
            fprog(
              [
                "class Baglanti {",
                "public:",
                "    inline static int acik = 0;",
                "",
                "    Baglanti() {",
                "        acik++;",
                "    }",
                "",
                "    ~Baglanti() {",
                "        acik--;",
                "    }",
                "};",
              ],
              [
                `Baglanti d1[${a}];`,
                "{",
                `    Baglanti d2[${b}];`,
                '    std::cout << Baglanti::acik << " ";',
                "}",
                'std::cout << Baglanti::acik << "\\n";',
              ],
            ),
            [`${a + b} ${a}`],
            [
              "Constructor sayacı artırır, destructor azaltır. İç blok bitince d2'nin nesneleri yok olur.",
            ],
            ["Blok sonunda kaç destructor çalışır?"],
            [
              {
                output: [`${a + b} ${a + b}`],
                message:
                  "Blok bitince d2 dizisindeki nesneler yok olur ve sayaç azalır.",
              },
            ],
          );
        },
      },
      {
        name: "benzersiz kimlik",
        make: (r) => {
          const start = int(r, 100, 900);
          const n = int(r, 2, 4);
          return output(
            "Numara dağıtımı",
            fprog(
              [
                "class Musteri {",
                "private:",
                `    inline static int sonraki = ${start};`,
                "",
                "public:",
                "    int id;",
                "",
                "    Musteri() : id(sonraki) {",
                "        sonraki += 10;",
                "    }",
                "",
                "    static int siradaki() {",
                "        return sonraki;",
                "    }",
                "};",
              ],
              [
                `Musteri m[${n}];`,
                `std::cout << m[0].id << " " << m[${n - 1}].id << " " << Musteri::siradaki() << "\\n";`,
              ],
            ),
            [`${start} ${start + (n - 1) * 10} ${start + n * 10}`],
            [
              "sonraki private ve static: yalnız sınıf değiştirebilir. Her yeni müşteri sıradaki numarayı alır ve sayacı 10 artırır.",
            ],
            ["İlk müşteri başlangıç numarasını alır."],
          );
        },
      },
      {
        name: "tasarım",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Her öğrencinin adı ve okuldaki toplam öğrenci sayısı tutulacak. Doğru tasarım hangisi?",
              a: "ad nesne üyesi, toplam static üye",
              w: {
                "İkisi de static": "Bütün öğrenciler aynı adı paylaşırdı.",
                "İkisi de nesne üyesi":
                  "Toplamın her nesnede ayrı ve tutarsız kopyası olurdu.",
                "ad static, toplam nesne üyesi": "Tam tersi gerekir.",
              },
            },
            {
              p: "static veri üyelerinin genel değişkenlerle ortak riski nedir?",
              a: "Program boyunca her yerden değişebilir; izlemesi ve sınaması zorlaşır",
              w: {
                "Bellek sızıntısı yaparlar":
                  "Statik ömürlüdürler; sızıntı yapmazlar.",
                "Yığın taşması yaparlar": "Yığında durmazlar.",
                "Derleme süresini uzatırlar": "Risk tasarımsaldır.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "static ne zaman?",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Bilgi tek nesneye mi, bütün sınıfa mı ait?"],
            solution: [q.a],
          };
        },
      },
    ]),
  ],
  sources: [ref("language/static", "static üyeler")],
};

export const LESSONS: Record<string, LessonContent> = {
  [sinifNesne.id]: sinifNesne,
  [constructorDestructor.id]: constructorDestructor,
  [kapsulleme.id]: kapsulleme,
  [statikUyeler.id]: statikUyeler,
};
