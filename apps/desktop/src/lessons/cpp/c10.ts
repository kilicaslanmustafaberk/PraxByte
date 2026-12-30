/**
 * C10 Bellek yönetimi (0.7.1C): bellek bölgeleri ve yaşam süreleri, new ve delete, bellek
 * hataları. Adresler temsilîdir ve ölçülmez. Sızıntı, sallanan pointer, çift silme ve sınır dışı
 * erişim gibi hatalar yalnız main içermeyen parçalar olarak gösterilir; çalıştırılan bütün
 * programlar ayırdıkları belleği doğru biçimde geri verir.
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

/* ================= Ders: Bellek bölgeleri ================= */

const REG_TRACE = fprog(
  [
    "int toplamCagri = 0;",
    "",
    "int say() {",
    "    static int kendi = 0;",
    "    int gecici = 0;",
    "    kendi++;",
    "    gecici++;",
    "    toplamCagri++;",
    "    return kendi * 10 + gecici;",
    "}",
  ],
  [
    "int a = say();",
    "int b = say();",
    'std::cout << a << " " << b << " " << toplamCagri << "\\n";',
  ],
);

const regSteps = (): TraceStep[] => {
  const c = REG_TRACE;
  const steps: TraceStep[] = [
    st(
      null,
      { toplamCagri: "0" },
      [],
      "toplamCagri genel (global) bir değişkendir: program başlamadan oluşur, program bitene kadar yaşar.",
    ),
  ];
  for (const k of [1, 2]) {
    steps.push(
      st(
        at(c, "static int kendi = 0;"),
        { toplamCagri: `${k - 1}`, kendi: `${k - 1}` },
        [],
        k === 1
          ? "İlk çağrı: statik yerel kendi bir kez 0 ile başlatılır."
          : "İkinci çağrı: kendi yeniden başlatılmaz; önceki değeri (1) korunur.",
      ),
    );
    steps.push(
      st(
        at(c, "int gecici = 0;"),
        { kendi: `${k - 1}`, gecici: "0" },
        [],
        "gecici otomatik ömürlüdür: her çağrıda yeniden oluşur ve 0 olur.",
      ),
    );
    steps.push(
      st(
        at(c, "kendi++;"),
        { kendi: `${k}`, gecici: "0" },
        [],
        `kendi = ${k}.`,
      ),
    );
    steps.push(
      st(at(c, "gecici++;"), { kendi: `${k}`, gecici: "1" }, [], "gecici = 1."),
    );
    steps.push(
      st(
        at(c, "toplamCagri++;"),
        { toplamCagri: `${k}`, kendi: `${k}`, gecici: "1" },
        [],
        `toplamCagri = ${k}.`,
      ),
    );
    steps.push(
      st(
        at(c, "return kendi * 10 + gecici;"),
        { kendi: `${k}`, gecici: "1" },
        [],
        `${k * 10 + 1} döner. Fonksiyon bitince gecici yok olur; kendi ve toplamCagri yaşamaya devam eder.`,
      ),
    );
    steps.push(
      st(
        at(c, k === 1 ? "int a = say();" : "int b = say();"),
        k === 1
          ? { a: "11", toplamCagri: "1" }
          : { a: "11", b: "21", toplamCagri: "2" },
        [],
        k === 1 ? "a = 11." : "b = 21.",
      ),
    );
  }
  steps.push(
    st(
      at(c, 'std::cout << a << " " << b << " " << toplamCagri << "\\n";'),
      { a: "11", b: "21", toplamCagri: "2" },
      ["11 21 2"],
      "gecici her seferinde 1'den başladı; kendi ve toplamCagri çağrılar arasında birikti.",
    ),
  );
  return steps;
};

const bellekBolgeleri: LessonContent = {
  id: "cpp.c10-bellek-bolgeleri",
  topic: "cpp.C10.bellek-bolgeleri",
  why: "Her değişkenin bir yaşam süresi vardır: ne zaman oluşur, ne zaman yok olur. Bunu bilmeyen programcı yok olmuş bir değişkene erişir ya da değerinin korunacağını sanır. Bellek bölgeleri, pointer hatalarının ve performans sorunlarının çoğunu anlamanın anahtarıdır.",
  use: "Bir fonksiyonun kaç kez çağrıldığını saymak, büyük verileri yığın taşmasına yol açmadan tutmak ve fonksiyondan güvenle sonuç döndürmek için değişkenin hangi bölgede yaşadığını bilmek gerekir.",
  intro: [
    {
      heading: "Otomatik yaşam süresi",
      paragraphs: [
        "Fonksiyonun ya da bir { } bloğunun içinde tanımlanan sıradan değişkenler otomatik ömürlüdür: tanımlandıkları satırda oluşur, bloğun sonunda kendiliğinden yok olur. Fonksiyon her çağrıldığında yeniden oluşturulurlar.",
        "Bu değişkenler genellikle yığın (stack) denen bellek bölgesinde durur. Yığın hızlıdır ama küçüktür: Windows'ta varsayılan olarak 1 MB civarındadır.",
      ],
    },
    {
      heading: "Statik yaşam süresi",
      paragraphs: [
        "Genel (global) değişkenler ve static anahtar sözcüğüyle tanımlanan yerel değişkenler statik ömürlüdür: program boyunca yaşarlar. static yerel değişken yalnız bir kez, ilk karşılaşmada başlatılır; sonraki çağrılarda önceki değerini korur.",
        "Adım adım izleme, aynı fonksiyondaki otomatik ve statik değişkenlerin iki çağrı boyunca nasıl farklı davrandığını gösteriyor.",
      ],
    },
    {
      heading: "Dinamik yaşam süresi",
      paragraphs: [
        "new ile oluşturulan nesneler dinamik ömürlüdür: programcı delete ile silene kadar yaşar, blok bitse bile yok olmaz. Bu nesneler öbek (heap, serbest bellek) denen büyük bölgede durur. Boyutu çalışma sırasında belli olan ya da çok büyük veriler için kullanılır; ayrıntısı bir sonraki derstedir.",
      ],
      table: {
        head: [
          "Tür",
          "Örnek",
          "Ne zaman oluşur?",
          "Ne zaman yok olur?",
          "Genellikle nerede?",
        ],
        rows: [
          [
            "Otomatik",
            "int x = 0; (fonksiyon içinde)",
            "Tanım satırında",
            "Blok sonunda",
            "Yığın",
          ],
          [
            "Statik",
            "int sayac; (global), static int n;",
            "Program başında / ilk karşılaşmada",
            "Program sonunda",
            "Statik veri bölgesi",
          ],
          [
            "Dinamik",
            "new int(5)",
            "new çalışınca",
            "delete çalışınca",
            "Öbek",
          ],
        ],
      },
    },
  ],
  details: [
    {
      heading: "Yığın ve öbek",
      paragraphs: [
        "C++ standardı yaşam sürelerini tanımlar; yığın ve öbek ise derleyici ve işletim sisteminin bunları gerçekleştirme biçimidir. Yığın, fonksiyon çağrıldıkça büyüyüp döndükçe küçülen bir bellek alanıdır; ayırma ve geri verme neredeyse bedavadır. Öbekten bellek almak daha yavaştır ama boyut sınırı çok daha geniştir.",
        "Yığına büyük bir dizi koymak (int dev[1000000]; yaklaşık 4 MB) ya da sonu gelmeyen özyineleme, yığın taşmasına (stack overflow) yol açar ve program çöker.",
      ],
    },
    {
      heading: "Blok sonunda yok olma",
      paragraphs: [
        "İç bloktaki değişken blok bitince yok olur; dışarıdan kullanılamaz.",
      ],
      code: prog([
        "int toplam = 0;",
        "{",
        "    int ara = 7;",
        "    toplam += ara;",
        "}",
        'std::cout << toplam << "\\n";',
      ]),
      output: ["7"],
    },
    {
      heading: "Genel değişkenlerin bedeli",
      paragraphs: [
        "Genel değişken her yerden değiştirilebilir; bu yüzden bir hata çıktığında kimin değiştirdiğini bulmak zordur. Sayaç gibi küçük işler için static yerel değişken ya da parametre olarak aktarılan değerler tercih edilir.",
      ],
    },
  ],
  trace: {
    code: REG_TRACE,
    vars: ["toplamCagri", "kendi", "gecici", "a", "b"],
    steps: regSteps(),
  },
  terms: [
    {
      tr: "Yaşam süresi",
      en: "lifetime / storage duration",
      meaning: "Bir nesnenin var olduğu zaman aralığı.",
    },
    {
      tr: "Otomatik ömür",
      en: "automatic storage duration",
      meaning: "Blokla başlayıp blokla biten ömür.",
    },
    {
      tr: "Statik ömür",
      en: "static storage duration",
      meaning: "Program boyunca süren ömür.",
    },
    {
      tr: "Dinamik ömür",
      en: "dynamic storage duration",
      meaning: "new ile başlayıp delete ile biten ömür.",
    },
    {
      tr: "Yığın / öbek",
      en: "stack / heap",
      meaning:
        "Otomatik ve dinamik nesnelerin genellikle durduğu bellek bölgeleri.",
    },
  ],
  mistakes: [
    {
      mistake: "Yerel değişkenin değerini koruyacağını sanmak",
      why: "Otomatik değişken her çağrıda yeniden oluşur.",
      fix: "Çağrılar arası değer gerekiyorsa static yerel ya da parametre kullan.",
    },
    {
      mistake: "Yığına çok büyük dizi koymak",
      why: "Yığın küçüktür; taşarsa program çöker.",
      fix: "Büyük veriler için std::vector kullan (verisi öbektedir).",
    },
    {
      mistake: "Her şeyi genel değişken yapmak",
      why: "Kimin neyi değiştirdiği izlenemez.",
      fix: "Değişkeni kullanıldığı en dar kapsamda tanımla.",
    },
  ],
  realWorld: [
    "Web sunucuları her istek için otomatik değişkenler kullanır; istek bitince bellek kendiliğinden temizlenir.",
    "Oyunlar seviye verilerini öbekte tutar; yığın bu büyüklükte veriyi taşıyamaz.",
  ],
  exercises: [
    generator("kolay-bolge", 1, "Kolay", [
      {
        name: "hangi ömür",
        make: (r, first) => {
          const items = [
            { d: "Fonksiyon içinde int x = 0;", a: "Otomatik" },
            { d: "Fonksiyon içinde static int n = 0;", a: "Statik" },
            { d: "Bütün fonksiyonların dışında int sayac = 0;", a: "Statik" },
            { d: "int* p = new int(5); ile oluşan int", a: "Dinamik" },
            {
              d: "for döngüsünün içinde tanımlanan int kare = i * i;",
              a: "Otomatik",
            },
          ];
          const it = first
            ? (items[0] as (typeof items)[number])
            : pick(r, items);
          const all = ["Otomatik", "Statik", "Dinamik"];
          return {
            kind: "choice",
            title: "Yaşam süresi",
            prompt: `${it.d} hangi yaşam süresine sahiptir?`,
            code: [],
            questions: [
              choice(
                r,
                "Ömür",
                it.a,
                Object.fromEntries(
                  all
                    .filter((x) => x !== it.a)
                    .map((x) => [
                      x,
                      "Tanımın yerine ve static/new kullanımına bak.",
                    ]),
                ),
              ),
            ],
            hints: ["static mi, new mi, yoksa sıradan yerel mi?"],
            solution: [`${it.a} ömür.`],
          };
        },
      },
      {
        name: "statik sayaç",
        make: (r) => {
          const n = int(r, 2, 6);
          const s = int(r, 1, 5);
          return {
            kind: "predict",
            title: "Kaç kez çağrıldı?",
            prompt: "Program sonunda son kaç olur?",
            code: fprog(
              [
                "int ziyaret() {",
                `    static int sayac = ${s};`,
                "    sayac++;",
                "    return sayac;",
                "}",
              ],
              [
                "int son = 0;",
                `for (int i = 0; i < ${n}; i++) {`,
                "    son = ziyaret();",
                "}",
              ],
            ),
            fields: [
              { key: "son", label: "son", answer: s + n, format: "signed" },
            ],
            traps: [
              {
                values: { son: s + 1 },
                message:
                  "static yerel değişken her çağrıda yeniden başlatılmaz.",
              },
            ],
            hints: ["sayac yalnız bir kez başlatılır."],
            solution: [
              `${s} değerinden başlar, ${n} çağrıda ${n} artar: ${s + n}.`,
            ],
          };
        },
      },
      {
        name: "otomatik mi statik mi",
        make: (r) => {
          const isStatic = r() < 0.5;
          const n = int(r, 2, 4);
          return output(
            "Her çağrıda yeniden mi?",
            fprog(
              [
                "int adim() {",
                `    ${isStatic ? "static " : ""}int k = 0;`,
                "    k += 5;",
                "    return k;",
                "}",
              ],
              [
                `for (int i = 0; i < ${n}; i++) {`,
                '    std::cout << adim() << " ";',
                "}",
                'std::cout << "\\n";',
              ],
            ),
            [
              `${Array.from({ length: n }, (_, i) => (isStatic ? 5 * (i + 1) : 5)).join(" ")} `,
            ],
            [
              isStatic
                ? "static k değerini korur: 5, 10, 15..."
                : "k otomatik ömürlüdür; her çağrıda 0'dan başlar.",
            ],
            ["k'nin tanımında static var mı?"],
          );
        },
      },
    ]),
    generator("orta-bolge", 1, "Orta", [
      {
        name: "static ekle",
        make: (r) => {
          const n = int(r, 3, 6);
          return {
            kind: "fill",
            title: "Değeri koru",
            prompt: `numaraVer her çağrıda bir sonraki numarayı vermeli. ${n} çağrıdan sonra ${ek(n, "i")} yazmalı.`,
            code: fprog(
              [
                "int numaraVer() {",
                "    ___ int son = 0;",
                "    son++;",
                "    return son;",
                "}",
              ],
              [
                "int x = 0;",
                `for (int i = 0; i < ${n}; i++) {`,
                "    x = numaraVer();",
                "}",
                'std::cout << x << "\\n";',
              ],
            ),
            accept: [["static"]],
            answer: ["static"],
            expected: [`${n}`],
            traps: [
              {
                blank: 0,
                values: ["const"],
                message: "const son değiştirilemez; son++ derlenmez.",
              },
            ],
            hints: ["Yaşam süresini program sonuna kadar uzatan sözcük."],
            solution: [
              `static son yalnız bir kez başlatılır: ${n} çağrıdan sonra ${n}.`,
            ],
          };
        },
      },
      {
        name: "genel değişken",
        make: (r) => {
          const a = int(r, 1, 9);
          const b = int(r, 1, 9);
          const g = int(r, 0, 20);
          return {
            kind: "predict",
            title: "İki fonksiyon, bir değişken",
            prompt: "Program sonunda sonuc kaç olur?",
            code: fprog(
              [
                `int stok = ${g};`,
                "",
                "void gelen(int n) {",
                "    stok += n;",
                "}",
                "",
                "void giden(int n) {",
                "    stok -= n;",
                "}",
              ],
              [
                `gelen(${a});`,
                `giden(${b});`,
                `gelen(${a});`,
                "int sonuc = stok;",
              ],
            ),
            fields: [
              {
                key: "sonuc",
                label: "sonuc",
                answer: g + 2 * a - b,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { sonuc: g },
                message:
                  "stok genel değişkendir; iki fonksiyon da aynı stok'u değiştirir.",
              },
            ],
            hints: ["stok program boyunca tek bir değişkendir."],
            solution: [`${g} + ${a} − ${b} + ${a} = ${g + 2 * a - b}.`],
          };
        },
      },
      {
        name: "ne zaman yok olur",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Fonksiyonda tanımlanan int toplam = 0; ne zaman yok olur?",
              a: "Fonksiyon (blok) bitince",
              w: {
                "Program bitince": "Bu statik ömürdür.",
                "delete çağrılınca": "Bu dinamik ömürdür.",
                "Hiçbir zaman": "Her nesnenin ömrü biter.",
              },
            },
            {
              p: "new int[10] ile oluşan dizi ne zaman yok olur?",
              a: "delete[] çağrılınca",
              w: {
                "Fonksiyon bitince": "Pointer değişkeni yok olur, dizi kalır.",
                "Bir sonraki new çağrısında":
                  "Bellek kendiliğinden geri verilmez.",
                "Dizi doldurulunca": "Doluluk ömrü etkilemez.",
              },
            },
            {
              p: "Fonksiyon içindeki static int n; ne zaman yok olur?",
              a: "Program bitince",
              w: {
                "Fonksiyon bitince":
                  "static yerel değişken fonksiyondan sonra da yaşar.",
                "delete çağrılınca": "static değişkenler delete ile silinmez.",
                "Bir sonraki çağrıda": "Önceki değerini korur.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Ömrün sonu",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Tanım biçimine bak: sıradan, static, new."],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("zor-bolge", 1, "Zor", [
      {
        name: "en derin çağrı",
        make: (r) => {
          const n = int(r, 3, 7);
          return output(
            "Özyinelemede statik kayıt",
            fprog(
              [
                "int enDerin = 0;",
                "",
                "void in(int derinlik, int hedef) {",
                "    if (derinlik > enDerin) {",
                "        enDerin = derinlik;",
                "    }",
                "    if (derinlik < hedef) {",
                "        in(derinlik + 1, hedef);",
                "    }",
                "}",
              ],
              [
                `in(1, ${n});`,
                `in(1, ${n - 2});`,
                'std::cout << enDerin << "\\n";',
              ],
            ),
            [`${n}`],
            [
              `Her çağrının kendi derinlik değişkeni vardır (otomatik); enDerin ise tek ve kalıcıdır (statik). İlk çağrı zinciri ${ek(n, "e")} iner; ikinci zincir ${ek(n - 2, "de")} kalır, enDerin değişmez.`,
            ],
            ["enDerin çağrılar arası korunur."],
          );
        },
      },
      {
        name: "yığın taşması",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Bir fonksiyonda int dizi[2000000]; tanımlandı (yaklaşık 8 MB). Windows'ta en olası sonuç nedir?",
              a: "Yığın taşması: program çöker",
              w: {
                "Sorunsuz çalışır": "Varsayılan yığın yaklaşık 1 MB'dir.",
                "Derleme hatası":
                  "Derleyici genellikle izin verir; sorun çalışırken çıkar.",
                "Dizi kendiliğinden öbeğe taşınır":
                  "Otomatik değişkenler taşınmaz.",
              },
            },
            {
              p: "Büyük ve boyutu çalışırken belli olan bir veri için en uygun seçim hangisi?",
              a: "std::vector (verisi öbekte tutulur)",
              w: {
                "Yerel sabit boyutlu dizi":
                  "Boyut derleme zamanında bilinmeli ve yığına sığmalı.",
                "Genel değişken dizi":
                  "Boyut yine sabit olmalı ve her yerden değiştirilebilir.",
                "static yerel dizi": "Boyut sabit olmalı.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Yığının sınırı",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Yığın küçüktür."],
            solution: [q.a],
          };
        },
      },
      {
        name: "blok ömrü",
        make: (r) => {
          const xs = Array.from({ length: 3 }, () => int(r, 1, 9));
          return {
            kind: "predict",
            title: "Her turda yeni değişken",
            prompt: "Program sonunda toplam kaç olur?",
            code: prog([
              "int toplam = 0;",
              "for (int i = 0; i < 3; i++) {",
              "    int adim = 0;",
              `    int d[3] = {${xs.join(", ")}};`,
              "    adim += d[i];",
              "    toplam += adim;",
              "}",
            ]),
            fields: [
              {
                key: "toplam",
                label: "toplam",
                answer: xs.reduce((a, b) => a + b, 0),
                format: "signed",
              },
            ],
            traps: [
              {
                values: {
                  toplam:
                    (xs[0] as number) +
                    (xs[0] as number) +
                    (xs[1] as number) +
                    (xs[0] as number) +
                    (xs[1] as number) +
                    (xs[2] as number),
                },
                message:
                  "adim her turda yeniden 0 ile oluşur; önceki turdan birikmez.",
              },
            ],
            hints: ["adim döngü bloğunun içinde tanımlı."],
            solution: [
              `adim her tur 0'dan başlar; toplam = ${xs.join(" + ")} = ${xs.reduce((a, b) => a + b, 0)}.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [ref("language/storage_duration", "Saklama süresi ve bağlantı")],
};

/* ================= Ders: new ve delete ================= */

const DYN_TRACE = prog([
  "int n = 0;",
  "std::cin >> n;",
  "int* notlar = new int[n];",
  "for (int i = 0; i < n; i++) {",
  "    notlar[i] = (i + 1) * 20;",
  "}",
  "int toplam = 0;",
  "for (int i = 0; i < n; i++) {",
  "    toplam += notlar[i];",
  "}",
  "delete[] notlar;",
  "notlar = nullptr;",
  'std::cout << n << " not, toplam " << toplam << "\\n";',
]);

const dynSteps = (): TraceStep[] => {
  const c = DYN_TRACE;
  const steps: TraceStep[] = [
    st(
      null,
      {},
      [],
      "Not sayısı programı yazarken bilinmiyor; çalışırken okunacak. Girdi: 3.",
    ),
    st(at(c, "int n = 0;"), { n: "0" }, [], "n otomatik bir değişkendir."),
    st(at(c, "std::cin >> n;"), { n: "3" }, [], "n = 3 okundu."),
    st(
      at(c, "int* notlar = new int[n];"),
      { n: "3", notlar: "0x00A1F0 (temsili, öbekte)" },
      [],
      "new int[3] öbekten 3 int'lik yer ayırır ve ilk elemanın adresini döndürür. notlar pointer'ı yığında, gösterdiği dizi öbekte durur.",
    ),
  ];
  for (let i = 0; i < 3; i++) {
    steps.push(
      st(
        at(c, "for (int i = 0; i < n; i++) {"),
        { n: "3", i: `${i}` },
        [],
        `i = ${i} < 3.`,
      ),
    );
    steps.push(
      st(
        at(c, "notlar[i] = (i + 1) * 20;"),
        { i: `${i}`, "notlar[i]": `${(i + 1) * 20}` },
        [],
        `notlar[${i}] = ${(i + 1) * 20}.`,
      ),
    );
  }
  steps.push(st(null, { n: "3" }, [], "Dizi doldu."));
  steps.push(
    st(at(c, "int toplam = 0;"), { toplam: "0" }, [], "Toplam hesaplanacak."),
  );
  let t = 0;
  for (let i = 0; i < 3; i++) {
    steps.push(
      st(
        at(c, "for (int i = 0; i < n; i++) {", 1),
        { i: `${i}`, toplam: `${t}` },
        [],
        `i = ${i}.`,
      ),
    );
    t += (i + 1) * 20;
    steps.push(
      st(
        at(c, "toplam += notlar[i];"),
        { i: `${i}`, "notlar[i]": `${(i + 1) * 20}`, toplam: `${t}` },
        [],
        `toplam = ${t}.`,
      ),
    );
  }
  steps.push(st(null, { toplam: `${t}` }, [], "Okuma bitti."));
  steps.push(
    st(
      at(c, "delete[] notlar;"),
      { toplam: `${t}`, notlar: "0x00A1F0 (temsili, artık geçersiz)" },
      [],
      "new[] ile alınan bellek delete[] ile geri verilir. notlar hâlâ eski adresi tutar ama orası artık kullanılamaz.",
    ),
  );
  steps.push(
    st(
      at(c, "notlar = nullptr;"),
      { toplam: `${t}`, "!notlar": "true" },
      [],
      "Sallanan pointer kalmasın diye notlar boşaltılır.",
    ),
  );
  steps.push(
    st(
      at(c, 'std::cout << n << " not, toplam " << toplam << "\\n";'),
      { n: "3", toplam: `${t}` },
      [`3 not, toplam ${t}`],
      "Her new[] için bir delete[] çalıştı: sızıntı yok.",
    ),
  );
  return steps;
};

const dinamikBellek: LessonContent = {
  id: "cpp.c10-dinamik-bellek",
  topic: "cpp.C10.dinamik-bellek",
  why: "Sabit boyutlu diziler programı yazarken boyutu bilmeyi gerektirir. Kullanıcının kaç not gireceği ise ancak çalışırken belli olur. new ile bellek çalışırken ayrılır, delete ile geri verilir. Bu mekanizmayı anlamak, std::vector gibi araçların içini ve bellek hatalarının kaynağını anlamayı sağlar.",
  use: "Dosyadan okunan kayıt sayısı kadar yer ayırmak, oyun sırasında yeni düşman nesneleri oluşturmak ve fonksiyon bittikten sonra da yaşaması gereken nesneler için dinamik bellek kullanılır. Modern C++ bunu çoğunlukla std::vector ve akıllı pointer'larla yapar.",
  intro: [
    {
      heading: "new ve delete",
      paragraphs: [
        "new int(5) öbekte bir int oluşturur, 5 ile başlatır ve adresini döndürür. Bu nesneyle işin bitince delete p; ile bellek geri verilir. delete çağrılmazsa bellek program bitene kadar boşa kalır: buna bellek sızıntısı (memory leak) denir.",
      ],
      code: prog([
        "int* p = new int(5);",
        "*p += 2;",
        'std::cout << *p << "\\n";',
        "delete p;",
      ]),
      output: ["7"],
    },
    {
      heading: "new[] ve delete[]",
      paragraphs: [
        "new int[n] n elemanlı bir dizi ayırır; n çalışma sırasında belli olabilir. Dizi delete[] ile geri verilir. new ile alınan delete, new[] ile alınan delete[] ile verilmelidir; karıştırmak tanımsız davranıştır.",
        "Adım adım izleme, sayısı kullanıcıdan okunan notlar için yer ayırıp toplamı hesaplıyor ve belleği doğru biçimde geri veriyor.",
      ],
    },
    {
      heading: "Sahiplik",
      paragraphs: [
        "Dinamik bir nesneyi kimin sileceği açık olmalıdır: buna sahiplik (ownership) denir. Bir nesnenin tek bir sahibi olur ve yalnız o siler. İki yer aynı nesneyi silerse çift silme, hiçbir yer silmezse sızıntı olur.",
      ],
    },
  ],
  details: [
    {
      heading: "Neden kaçınılır?",
      paragraphs: [
        "C++ Core Guidelines R.11, new ve delete'i doğrudan çağırmaktan kaçınmayı önerir. Bir fonksiyon delete'e ulaşmadan return ya da istisna ile çıkarsa bellek sızar. Bunun yerine belleği kendiliğinden yöneten araçlar kullanılır: diziler için std::vector, tek nesne için std::unique_ptr. Bunlar kapsamdan çıkınca belleği kendileri geri verir.",
        "Koddaki auto, p'nin türünü (std::unique_ptr<int>) derleyicinin sağdaki ifadeden belirlemesini sağlar. std::vector C16, akıllı pointer'lar C19 modülünde ayrıntılı işlenir; burada yalnız elle delete yazmadıklarına bak.",
      ],
      code: prog(
        [
          "int n = 4;",
          "std::vector<int> v(n, 0);",
          "for (int i = 0; i < n; i++) {",
          "    v[i] = i * i;",
          "}",
          "auto p = std::make_unique<int>(10);",
          'std::cout << v[3] << " " << *p << "\\n";',
        ],
        ["#include <iostream>", "#include <memory>", "#include <vector>"],
      ),
      output: ["9 10"],
    },
    {
      heading: "Fonksiyondan dinamik bellek döndürmek",
      paragraphs: [
        "Bir fonksiyon new ile oluşturduğu diziyi döndürürse sahiplik çağırana geçer ve silmek çağıranın görevidir. Bu sorumluluk kolayca unutulur; std::vector döndürmek daha güvenlidir.",
      ],
      code: fprog(
        [
          "int* kareler(int n) {",
          "    int* d = new int[n];",
          "    for (int i = 0; i < n; i++) {",
          "        d[i] = (i + 1) * (i + 1);",
          "    }",
          "    return d;",
          "}",
        ],
        [
          "int* k = kareler(3);",
          'std::cout << k[0] + k[1] + k[2] << "\\n";',
          "delete[] k;",
        ],
      ),
      output: ["14"],
    },
    {
      heading: "nullptr silmek",
      paragraphs: [
        "delete nullptr; hiçbir şey yapmaz ve güvenlidir. Bu yüzden sildikten sonra pointer'ı nullptr yapmak, yanlışlıkla ikinci kez silmeyi zararsız kılar.",
      ],
    },
  ],
  trace: {
    code: DYN_TRACE,
    input: ["3"],
    vars: ["n", "notlar", "i", "notlar[i]", "toplam", "!notlar"],
    steps: dynSteps(),
  },
  terms: [
    {
      tr: "Dinamik bellek ayırma",
      en: "dynamic allocation (new)",
      meaning: "Çalışma sırasında öbekten bellek alma.",
    },
    {
      tr: "Belleği geri verme",
      en: "deallocation (delete)",
      meaning:
        "new ile alınan belleği işletim sistemine ya da ayırıcıya bırakma.",
    },
    {
      tr: "Bellek sızıntısı",
      en: "memory leak",
      meaning: "Ayrılan belleğin hiç geri verilmemesi.",
    },
    {
      tr: "Sahiplik",
      en: "ownership",
      meaning: "Bir nesneyi silme sorumluluğu.",
    },
    {
      tr: "Akıllı pointer",
      en: "smart pointer (std::unique_ptr)",
      meaning:
        "Gösterdiği nesneyi kapsamdan çıkınca kendiliğinden silen pointer.",
    },
  ],
  mistakes: [
    {
      mistake: "delete'i unutmak",
      why: "Bellek program bitene kadar geri verilmez; uzun çalışan programlarda bellek tükenir.",
      fix: "std::vector ya da std::unique_ptr kullan; elle new yazdıysan her çıkış yolunda delete olduğundan emin ol.",
    },
    {
      mistake: "new[] ile alınanı delete ile silmek",
      why: "Eşleşmeyen biçimler tanımsız davranıştır.",
      fix: "new ↔ delete, new[] ↔ delete[].",
    },
    {
      mistake: "Sildikten sonra pointer'ı kullanmak",
      why: "Pointer eski adresi tutmaya devam eder ama orası artık geçersizdir.",
      fix: "Sildikten sonra pointer'ı nullptr yap.",
    },
  ],
  realWorld: [
    "Metin düzenleyiciler belge büyüdükçe yeni bellek ayırır; std::vector ve std::string bunu içeride new ve delete ile yapar.",
    "Uzun süre çalışan sunucularda küçük bir sızıntı bile günler içinde belleği doldurur; bu yüzden ekipler elle new yazmayı kısıtlar.",
  ],
  exercises: [
    generator("kolay-dinamik", 1, "Kolay", [
      {
        name: "tek nesne",
        make: (r, first) => {
          const v = first ? 5 : int(r, 1, 30);
          const k = first ? 2 : int(r, 2, 9);
          return {
            kind: "predict",
            title: "new ile oluşan int",
            prompt: "Program sonunda x kaç olur?",
            code: prog([
              `int* p = new int(${v});`,
              `*p = *p * ${k};`,
              "int x = *p;",
              "delete p;",
              "p = nullptr;",
            ]),
            fields: [{ key: "x", label: "x", answer: v * k, format: "signed" }],
            traps: [
              {
                values: { x: v },
                message:
                  "*p, new ile oluşan nesnedir; değişiklik ona uygulanır.",
              },
            ],
            hints: ["new int(v) değeri v olan bir int oluşturur."],
            solution: [
              `${v} × ${k} = ${v * k}. x bir kopya olduğu için delete'ten sonra da geçerlidir.`,
            ],
          };
        },
      },
      {
        name: "eşleşen silme",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "int* d = new int[50]; ile alınan bellek nasıl geri verilir?",
              a: "delete[] d;",
              w: {
                "delete d;": "new[] ile alınan delete[] ile verilmelidir.",
                "free(d);": "free yalnız malloc ile alınan bellek içindir.",
                "d = nullptr;": "Bu yalnız pointer'ı boşaltır; bellek sızar.",
              },
            },
            {
              p: "int* p = new int(7); ile alınan bellek nasıl geri verilir?",
              a: "delete p;",
              w: {
                "delete[] p;": "Tek nesne için delete kullanılır.",
                "p = nullptr;": "Bellek geri verilmez; sızar.",
                "Hiçbir şey; kendiliğinden silinir":
                  "Dinamik nesneler kendiliğinden silinmez.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Doğru eşleşme",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["new ↔ delete, new[] ↔ delete[]"],
            solution: [q.a],
          };
        },
      },
      {
        name: "vector ile",
        make: (r) => {
          const n = int(r, 2, 5);
          const k = int(r, 1, 3);
          const vals = Array.from({ length: n }, () => int(r, 1, 9));
          return output(
            "Kendiliğinden büyüyen dizi",
            prog(
              [
                "std::vector<int> v;",
                ...vals.map((x) => `v.push_back(${x});`),
                `v.resize(v.size() + ${k}, 0);`,
                'std::cout << v.size() << " " << v[0] << " " << v.back() << "\\n";',
              ],
              ["#include <iostream>", "#include <vector>"],
            ),
            [`${n + k} ${vals[0]} 0`],
            [
              `push_back her seferinde bir eleman ekler (${n}); resize ${k} sıfır daha ekler. Bellek vector tarafından ayrılır ve geri verilir.`,
            ],
            ["resize yeni elemanları 0 ile doldurur."],
          );
        },
      },
    ]),
    generator("orta-dinamik", 1, "Orta", [
      {
        name: "delete[] yaz",
        make: (r) => {
          const n = int(r, 3, 6);
          return {
            kind: "fill",
            title: "Diziyi geri ver",
            prompt: "Dinamik diziyi doğru biçimde geri ver.",
            code: prog([
              `int* d = new int[${n}];`,
              `for (int i = 0; i < ${n}; i++) {`,
              "    d[i] = i + 1;",
              "}",
              `int son = d[${n - 1}];`,
              "___ d;",
              'std::cout << son << "\\n";',
            ]),
            accept: [["delete[]", "delete []"]],
            answer: ["delete[]"],
            expected: [`${n}`],
            traps: [
              {
                blank: 0,
                values: ["delete"],
                message:
                  "new[] ile alınan dizi delete[] ile verilmelidir; delete tanımsız davranıştır.",
              },
            ],
            hints: ["new[] ile eşleşen biçim."],
            solution: [`delete[] d; son = ${n}.`],
          };
        },
      },
      {
        name: "çalışırken boyut",
        make: (r) => {
          const n = int(r, 3, 7);
          const sq = Array.from({ length: n }, (_, i) => i * i).reduce(
            (a, b) => a + b,
            0,
          );
          return {
            kind: "predict",
            title: "Girdi kadar yer",
            prompt: `Girdi ${n}. Program sonunda toplam kaç olur?`,
            input: [`${n}`],
            code: prog([
              "int n = 0;",
              "std::cin >> n;",
              "int* d = new int[n];",
              "for (int i = 0; i < n; i++) {",
              "    d[i] = i * i;",
              "}",
              "int toplam = 0;",
              "for (int i = 0; i < n; i++) {",
              "    toplam += d[i];",
              "}",
              "delete[] d;",
            ]),
            fields: [
              { key: "toplam", label: "toplam", answer: sq, format: "signed" },
            ],
            traps: [],
            hints: ["d[i] = i * i, i 0'dan başlar."],
            solution: [
              `${Array.from({ length: n }, (_, i) => i * i).join(" + ")} = ${sq}.`,
            ],
          };
        },
      },
      {
        name: "kim siler",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "int* olustur() { return new int[10]; } fonksiyonunu çağıran kod ne yapmalıdır?",
              a: "Dönen pointer'ı işi bitince delete[] ile silmeli",
              w: {
                "Hiçbir şey; fonksiyon bitince silinir":
                  "Dinamik bellek fonksiyonla birlikte yok olmaz.",
                "delete ile silmeli":
                  "new[] ile alındığı için delete[] gerekir.",
                "İki kez silmeli": "Çift silme tanımsız davranıştır.",
              },
            },
            {
              p: "int* a = new int(1); int* b = a; satırlarından sonra kaç kez delete yapılmalıdır?",
              a: "Bir kez (a ya da b'den yalnız biriyle)",
              w: {
                "İki kez: a ve b için":
                  "İki pointer tek nesneyi gösterir; iki kez silmek çift silmedir.",
                Hiç: "Bellek sızar.",
                "b oluşturulduğu için otomatik silinir":
                  "Pointer kopyalamak nesneyi kopyalamaz.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Sahiplik",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Her new için tam bir delete."],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("zor-dinamik", 1, "Zor", [
      {
        name: "fonksiyondan dizi",
        make: (r) => {
          const n = int(r, 3, 5);
          const b = int(r, 2, 9);
          const xs = Array.from({ length: n }, (_, i) => b + i * 3);
          return output(
            "Sahiplik çağırana geçer",
            fprog(
              [
                "int* dizi(int n, int bas) {",
                "    int* d = new int[n];",
                "    for (int i = 0; i < n; i++) {",
                "        d[i] = bas + i * 3;",
                "    }",
                "    return d;",
                "}",
              ],
              [
                `int* s = dizi(${n}, ${b});`,
                `std::cout << s[0] << " " << s[${n - 1}] << "\\n";`,
                "delete[] s;",
                "s = nullptr;",
              ],
            ),
            [`${xs[0]} ${xs[n - 1]}`],
            [
              "Fonksiyon dizi için yer ayırır ve adresini döndürür. Silme görevi çağırana (main) geçer; main delete[] ile verir.",
            ],
            ["d[i] = bas + i * 3"],
          );
        },
      },
      {
        name: "unique_ptr",
        make: (r) => {
          const v = int(r, 2, 30);
          const k = int(r, 2, 5);
          return output(
            "Kendini silen pointer",
            prog(
              [
                `auto p = std::make_unique<int>(${v});`,
                `*p *= ${k};`,
                "{",
                "    auto q = std::make_unique<int>(*p + 1);",
                '    std::cout << *q << " ";',
                "}",
                'std::cout << *p << "\\n";',
              ],
              ["#include <iostream>", "#include <memory>"],
            ),
            [`${v * k + 1} ${v * k}`],
            [
              "q iç bloğun sonunda kendiliğinden silinir; p main bitince silinir. Hiç delete yazılmadı, sızıntı yok.",
            ],
            ["*q = *p + 1"],
          );
        },
      },
      {
        name: "neden kaçın",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "C++ Core Guidelines R.11 new ve delete'i doğrudan çağırmaktan neden kaçınmayı önerir?",
              a: "Her çıkış yolunda delete'i garanti etmek zordur; sızıntı ve çift silme kolaylaşır",
              w: {
                "new yavaştır": "Hız asıl gerekçe değildir.",
                "delete artık standartta yoktur": "delete standartta vardır.",
                "Derleyiciler uyarı verir": "Gerekçe hatalara açıklıktır.",
              },
            },
            {
              p: "Fonksiyon new ile bellek aldı, sonra erken bir return ile delete'e ulaşmadan çıktı. Sonuç?",
              a: "Bellek sızıntısı",
              w: {
                "Çift silme": "Hiç silinmedi.",
                "Derleme hatası": "Derleyici bunu yakalamaz.",
                "Bellek kendiliğinden geri verilir":
                  "Dinamik bellek kendiliğinden geri verilmez.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "R.11",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Elle yönetim hataya açıktır."],
            solution: [q.a],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/new", "new ifadesi"),
    ref("language/delete", "delete ifadesi"),
    core("R.11", "new ve delete'i açıkça çağırmaktan kaçın"),
  ],
};

/* ================= Ders: Bellek hataları ve tanımsız davranış ================= */

const ERR_TRACE = prog([
  "int* a = new int(5);",
  "int* b = a;",
  "*b += 1;",
  'std::cout << *a << "\\n";',
  "delete a;",
  "a = nullptr;",
  "b = nullptr;",
  "delete a;",
  'std::cout << (a == nullptr) << (b == nullptr) << "\\n";',
]);

const BUGS = [
  {
    name: "Bellek sızıntısı",
    frag: [
      "void f() {",
      "    int* p = new int[100];",
      "    // delete[] p; unutuldu",
      "}",
    ],
    why: "Ayrılan bellek hiç geri verilmiyor; her çağrıda 100 int kaybolur.",
  },
  {
    name: "Sallanan pointer",
    frag: [
      "int* p = new int(3);",
      "delete p;",
      "std::cout << *p;    // silinmiş belleği okur",
    ],
    why: "p, geri verilmiş belleği gösteriyor.",
  },
  {
    name: "Çift silme",
    frag: [
      "int* a = new int(1);",
      "int* b = a;",
      "delete a;",
      "delete b;           // aynı nesne ikinci kez",
    ],
    why: "Aynı nesne iki kez siliniyor.",
  },
  {
    name: "Sınır dışı erişim",
    frag: [
      "int d[3] = {1, 2, 3};",
      "for (int i = 0; i <= 3; i++) {",
      "    d[i] = 0;       // d[3] dizinin dışı",
      "}",
    ],
    why: "Döngü d[3]'e yazıyor; dizinin dışı.",
  },
  {
    name: "Başlatılmamış değişken",
    frag: [
      "int toplam;",
      "for (int i = 0; i < 3; i++) {",
      "    toplam += i;    // toplam'ın ilk değeri belirsiz",
      "}",
    ],
    why: "toplam başlatılmadan okunuyor.",
  },
];

const bellekHatalari: LessonContent = {
  id: "cpp.c10-bellek-hatalari",
  topic: "cpp.C10.bellek-hatalari",
  why: "C++ belleği programcıya bırakır; karşılığında bazı hatalar derleyici tarafından yakalanmaz ve tanımsız davranışa yol açar. Bu hatalar çoğu zaman sessizdir: program bir bilgisayarda çalışır, ötekinde çöker. Hataların türlerini ve nasıl önleneceğini bilmek güvenli C++ yazmanın temelidir.",
  use: "Güvenlik açıklarının önemli bir kısmı sınır dışı yazma ve silinmiş belleği kullanma gibi bellek hatalarından doğar. Tarayıcılar, işletim sistemleri ve oyun motorları bu hataları özel araçlarla arar.",
  intro: [
    {
      heading: "Tanımsız davranış",
      paragraphs: [
        "Tanımsız davranış (undefined behavior, UB), C++ standardının sonucu hakkında hiçbir şey söylemediği durumdur. Program doğru görünebilir, yanlış sonuç verebilir, çökebilir ya da derleyici iyileştirmesi yüzünden beklenmedik biçimde davranabilir. En tehlikelisi, bugün çalışıp yarın bozulmasıdır. Bu yüzden UB içeren programlar bu derslerde çalıştırılmaz; yalnız parça olarak gösterilir.",
      ],
    },
    {
      heading: "Beş sık bellek hatası",
      paragraphs: [
        "Aşağıdaki tablo hataları ve önlemlerini özetler. Sızıntı dışındakiler tanımsız davranıştır.",
      ],
      table: {
        head: ["Hata", "Ne olur?", "Önlem"],
        rows: [
          [
            "Bellek sızıntısı",
            "Ayrılan bellek geri verilmez",
            "std::vector, std::unique_ptr",
          ],
          [
            "Sallanan pointer",
            "Silinmiş ya da yok olmuş nesneye erişilir",
            "Sildikten sonra nullptr; yerele referans döndürme",
          ],
          [
            "Çift silme",
            "Aynı nesne iki kez silinir",
            "Tek sahip; sildikten sonra nullptr",
          ],
          [
            "Sınır dışı erişim",
            "Dizinin dışına okunur ya da yazılır",
            "< ile sınır; .at() ya da std::span",
          ],
          [
            "Başlatılmamış değişken",
            "Belirsiz değer okunur",
            "Her değişkeni tanımlarken başlat",
          ],
        ],
      },
    },
    {
      heading: "Güvenli kalıp",
      paragraphs: [
        "Adım adım izleme, iki pointer'ın aynı nesneyi gösterdiği bir durumda belleğin bir kez silinmesini, ardından iki pointer'ın da boşaltılmasını gösteriyor. nullptr silmek zararsız olduğu için ikinci delete hiçbir şey yapmaz.",
      ],
    },
  ],
  details: [
    {
      heading: "Hatalı parçalar",
      paragraphs: [
        "Aşağıdaki parçalar bilerek hatalıdır ve çalıştırılmaz. Her birinin altında neden hatalı olduğu yazılıdır.",
      ],
      code: BUGS.flatMap((b) => [`// ${b.name}: ${b.why}`, ...b.frag, ""]),
    },
    {
      heading: "Hataları bulmak",
      paragraphs: [
        "Derleyici uyarıları başlatılmamış değişken (MSVC'de C4700, Clang'de -Wuninitialized) ve yerele referans döndürme (MSVC'de C4172, Clang'de -Wreturn-stack-address) gibi bazı hataları derleme sırasında gösterir. Diğerleri çalışırken ortaya çıkar: MSVC'deki AddressSanitizer (/fsanitize=address) sınır dışı erişim, silinmiş belleği kullanma ve çift silmeyi çalıştırma sırasında yakalayıp raporlar. Hata ayıklayıcının çağrı yığını hatanın nereden geldiğini gösterir.",
        "En iyi yol hatayı hiç yapmamaktır: elle new/delete yerine std::vector ve std::unique_ptr, indis yerine aralık tabanlı for, her değişkeni başlatmak.",
      ],
    },
    {
      heading: "Sınır denetimli erişim",
      paragraphs: [
        "std::vector'ın at() fonksiyonu sınırı denetler; dışarıda bir indis verilirse tanımsız davranış yerine std::out_of_range istisnası fırlatır. İstisnalar ileride ayrıntılı işlenecek.",
      ],
      code: prog(
        [
          "std::vector<int> v = {4, 8, 15};",
          'std::cout << v.at(2) << " " << v.size() << "\\n";',
        ],
        ["#include <iostream>", "#include <vector>"],
      ),
      output: ["15 3"],
    },
  ],
  trace: {
    code: ERR_TRACE,
    vars: ["*a", "*b", "a", "!a", "!b"],
    steps: [
      st(
        null,
        {},
        [],
        "İki pointer aynı dinamik nesneyi gösterecek. Hedef: tek silme, sallanan pointer bırakmamak.",
      ),
      st(
        at(ERR_TRACE, "int* a = new int(5);"),
        { "*a": "5", a: "0x00B210 (temsili)" },
        [],
        "a öbekteki yeni int'i gösterir.",
      ),
      st(
        at(ERR_TRACE, "int* b = a;"),
        { "*a": "5", "*b": "5" },
        [],
        "b = a adresi kopyalar; nesne tek.",
      ),
      st(
        at(ERR_TRACE, "*b += 1;"),
        { "*a": "6", "*b": "6" },
        [],
        "b üzerinden yapılan değişiklik a'dan da görülür.",
      ),
      st(
        at(ERR_TRACE, 'std::cout << *a << "\\n";'),
        { "*a": "6" },
        ["6"],
        "Nesne 6.",
      ),
      st(
        at(ERR_TRACE, "delete a;"),
        { a: "0x00B210 (temsili, artık geçersiz)" },
        ["6"],
        "Nesne silindi. a ve b hâlâ eski adresi tutuyor: ikisi de sallanan pointer. *a ya da *b okumak artık tanımsız davranıştır; bu yüzden bundan sonra okunmuyor.",
      ),
      st(
        at(ERR_TRACE, "a = nullptr;"),
        { "!a": "true" },
        ["6"],
        "a boşaltıldı.",
      ),
      st(
        at(ERR_TRACE, "b = nullptr;"),
        { "!a": "true", "!b": "true" },
        ["6"],
        "b de boşaltıldı. b unutulsaydı, sonradan delete b; çift silme olurdu.",
      ),
      st(
        at(ERR_TRACE, "delete a;", 1),
        { "!a": "true", "!b": "true" },
        ["6"],
        "a nullptr olduğu için bu delete hiçbir şey yapmaz; güvenlidir.",
      ),
      st(
        at(
          ERR_TRACE,
          'std::cout << (a == nullptr) << (b == nullptr) << "\\n";',
        ),
        { "!a": "true", "!b": "true" },
        ["6", "11"],
        "İki pointer da boş (1 = doğru). Bellek bir kez geri verildi, sallanan pointer kalmadı.",
      ),
    ],
  },
  terms: [
    {
      tr: "Tanımsız davranış",
      en: "undefined behavior (UB)",
      meaning:
        "Standardın sonucunu tanımlamadığı, her şeyin olabileceği durum.",
    },
    {
      tr: "Sallanan pointer",
      en: "dangling pointer",
      meaning: "Yok olmuş nesneyi gösteren pointer.",
    },
    {
      tr: "Çift silme",
      en: "double free / double delete",
      meaning: "Aynı belleği iki kez geri verme.",
    },
    {
      tr: "Silindikten sonra kullanım",
      en: "use-after-free",
      meaning: "Geri verilmiş belleğe erişme.",
    },
    {
      tr: "Adres temizleyici",
      en: "AddressSanitizer",
      meaning: "Bellek hatalarını çalışırken yakalayan derleyici aracı.",
    },
  ],
  mistakes: [
    {
      mistake: '"Bende çalışıyor" diye UB\'yi kabul etmek',
      why: "Tanımsız davranış başka bilgisayarda, başka derleyicide ya da Release derlemesinde farklı sonuç verir.",
      fix: "UB'yi her zaman düzelt; AddressSanitizer ile sına.",
    },
    {
      mistake: "Pointer kopyasını unutmak",
      why: "Bir pointer'ı nullptr yapmak, aynı nesneyi gösteren diğer kopyaları boşaltmaz.",
      fix: "Tek sahip belirle; mümkünse std::unique_ptr kullan.",
    },
    {
      mistake: "Döngü sınırında <= yazmak",
      why: "Son turda dizinin bir ötesine erişilir.",
      fix: "i < n; ya da aralık tabanlı for.",
    },
    {
      mistake: "Değişkeni başlatmadan bırakmak",
      why: "Yerel değişkenin ilk değeri belirsizdir.",
      fix: "int toplam = 0; gibi her zaman başlat.",
    },
  ],
  realWorld: [
    "Büyük tarayıcı ve işletim sistemi projelerinde bildirilen ciddi güvenlik açıklarının önemli bir bölümü bellek güvenliği hatalarıdır.",
    "Oyun stüdyoları ve bankalar sürekli tümleştirmede AddressSanitizer ile sınama yaparak bu hataları kullanıcıya ulaşmadan yakalar.",
  ],
  exercises: [
    generator("kolay-hata", 2, "Kolay", [
      {
        name: "hatanın adı",
        make: (r, first) => {
          const b = first ? (BUGS[2] as (typeof BUGS)[number]) : pick(r, BUGS);
          return {
            kind: "choice",
            title: "Hangi hata?",
            prompt:
              "Aşağıdaki parçadaki hata hangisidir? (Parça çalıştırılmaz.)",
            code: b.frag,
            questions: [
              choice(
                r,
                "Hata",
                b.name,
                Object.fromEntries(
                  BUGS.filter(
                    (x) =>
                      x.name !== b.name &&
                      // Çift silmede ikinci pointer zaten sallanan pointer'dır; ikisi birlikte seçenek olursa iki doğru çıkar.
                      !(
                        b.name === "Çift silme" && x.name === "Sallanan pointer"
                      ),
                  )
                    .slice(0, 3)
                    .map((x) => [
                      x.name,
                      "Parçada bu hatanın belirtisi yok; satırları yeniden oku.",
                    ]),
                ),
              ),
            ],
            hints: ["Parçada new/delete, dizi sınırı ve başlatma var mı?"],
            solution: [`${b.name}: ${b.why}`],
          };
        },
      },
      {
        name: "UB mi",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Hangisi tanımsız davranış DEĞİLDİR?",
              a: "delete nullptr; çalıştırmak",
              w: {
                "Silinmiş bir int'i okumak":
                  "Silindikten sonra kullanım UB'dir.",
                "int d[3]; d[3] = 1;": "Sınır dışı yazma UB'dir.",
                "Başlatılmamış int'i okumak": "Belirsiz değer okumak UB'dir.",
              },
            },
            {
              p: "Tanımsız davranış içeren bir program için hangisi doğrudur?",
              a: "Her şey olabilir; doğru görünmesi güvenli olduğunu göstermez",
              w: {
                "Her zaman çöker": "Bazen çalışıyor gibi görünür.",
                "Derleyici her zaman hata verir":
                  "Çoğu UB derleme sırasında yakalanmaz.",
                "Yalnız Debug derlemesinde görülür":
                  "Release'te farklı ve daha şaşırtıcı davranabilir.",
              },
            },
            {
              p: "Bellek sızıntısı ile çift silme arasındaki fark nedir?",
              a: "Sızıntıda bellek hiç geri verilmez; çift silmede iki kez geri verilir",
              w: {
                "İkisi aynı şeydir": "Biri eksik, öteki fazla silmedir.",
                "Sızıntı UB'dir, çift silme değildir":
                  "Tersi: çift silme UB'dir.",
                "Çift silme belleği hızlandırır": "Program çökebilir.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Tanımsız davranış",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["UB: standardın hiçbir şey söylemediği durum."],
            solution: [q.a],
          };
        },
      },
      {
        name: "güvenli sürüm",
        make: (r) => {
          const v = int(r, 1, 40);
          const k = int(r, 2, 9);
          return output(
            "Düzeltilmiş program",
            prog([
              `int* p = new int(${v});`,
              `*p -= ${k};`,
              "int kopya = *p;",
              "delete p;",
              "p = nullptr;",
              "if (p == nullptr) {",
              '    std::cout << "silindi ";',
              "}",
              'std::cout << kopya << "\\n";',
            ]),
            [`silindi ${v - k}`],
            [
              "Değer silmeden önce kopyalandı; silinen belleğe bir daha dokunulmadı. p nullptr olduğu için sallanan pointer yok.",
            ],
            ["kopya bir int değişkenidir; delete onu etkilemez."],
          );
        },
      },
    ]),
    generator("orta-hata", 1, "Orta", [
      {
        name: "sınırı düzelt",
        make: (r) => {
          const n = int(r, 3, 7);
          const xs = Array.from({ length: n }, () => int(r, 1, 9));
          return {
            kind: "fill",
            title: "Sınır dışına çıkma",
            prompt: `Döngü dizinin bütün ${n} elemanını toplamalı ama dışarı taşmamalı. Karşılaştırma işlecini yaz.`,
            code: prog([
              `int d[${n}] = {${xs.join(", ")}};`,
              "int t = 0;",
              `for (int i = 0; i ___ ${n}; i++) {`,
              "    t += d[i];",
              "}",
              'std::cout << t << "\\n";',
            ]),
            accept: [["<", "!="]],
            answer: ["<"],
            expected: [`${xs.reduce((a, b) => a + b, 0)}`],
            traps: [
              {
                blank: 0,
                values: ["<="],
                message: `<= ile son turda d[${n}] okunur: dizinin dışı, tanımsız davranış.`,
              },
            ],
            hints: [`Geçerli indisler 0 ile ${n - 1} arası.`],
            solution: [`i < ${n}: toplam ${xs.reduce((a, b) => a + b, 0)}.`],
          };
        },
      },
      {
        name: "değerle döndür",
        make: (r) => {
          const a = int(r, 2, 20);
          const b = int(r, 2, 20);
          return {
            kind: "fill",
            title: "Sallanan referanstan kurtul",
            prompt:
              "Fonksiyon yerel bir değişkeni döndürüyor. Dönüş türünü güvenli hâle getir.",
            code: fprog(
              [
                "___ topla(int x, int y) {",
                "    int sonuc = x + y;",
                "    return sonuc;",
                "}",
              ],
              [`std::cout << topla(${a}, ${b}) << "\\n";`],
            ),
            accept: [["int", "auto"]],
            answer: ["int"],
            expected: [`${a + b}`],
            traps: [
              {
                blank: 0,
                values: ["int&"],
                message:
                  "Yerel değişkene referans döndürmek sallanan referans üretir (C4172).",
              },
            ],
            hints: [
              "int gibi bir değeri kopyayla döndürmek güvenlidir; yerel değişken yok olsa da kopya kalır.",
            ],
            solution: [`int ile sonucun kopyası döner: ${a + b}.`],
          };
        },
      },
      {
        name: "hangi araç",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "Bir program bazen silinmiş belleği okuyor. Çalışırken bunu yakalayıp hangi satırda olduğunu raporlayan MSVC aracı hangisidir?",
              a: "AddressSanitizer (/fsanitize=address)",
              w: {
                "/W4":
                  "Uyarılar derleme sırasındadır; bu hata çalışırken oluşur.",
                "/O2": "İyileştirme hataları gizleyebilir.",
                static_assert: "Derleme zamanı denetimidir.",
              },
            },
            {
              p: "int x; std::cout << x; için MSVC /W4 düzeyinde hangi uyarıyı verir?",
              a: "C4700: başlatılmamış yerel değişken kullanıldı",
              w: {
                C2065: "Bu tanımlanmamış ad hatasıdır.",
                C4244: "Bu veri kaybı olabilecek dönüşüm uyarısıdır.",
                "Hiçbir uyarı": "/W4 bu durumu bildirir.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Hatayı bul",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Araç", q.a, q.w)],
            hints: ["Derleme zamanı mı, çalışma zamanı mı?"],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("zor-hata", 1, "Zor", [
      {
        name: "iki sahip",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "int* a = new int(4); int* b = a; delete a; a = nullptr; delete b; parçasının sorunu nedir?",
              a: "Çift silme: b hâlâ silinmiş nesneyi gösteriyor",
              w: {
                "Sorun yok: a nullptr yapıldı":
                  "a'yı boşaltmak b'yi boşaltmaz.",
                Sızıntı: "Nesne bir kez silindi; sorun ikinci silmede.",
                "a = nullptr derlenmez": "Geçerli bir atamadır.",
              },
            },
            {
              p: "İki pointer aynı nesneyi gösteriyor ve ikisi de delete çağırıyor. Bu iki sahip sorununu kökünden çözen yaklaşım hangisi?",
              a: "Tek sahip: nesneyi bir std::unique_ptr'de tutmak",
              w: {
                "Her delete'ten önce if (p) yazmak":
                  "Sallanan pointer nullptr değildir; denetim işe yaramaz.",
                "delete'leri kaldırmak": "Sızıntı olur.",
                "Pointer'ı static yapmak": "Sahiplik sorununu çözmez.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Sahiplik hatası",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Kaç pointer aynı nesneyi gösteriyor?"],
            solution: [q.a],
          };
        },
      },
      {
        name: "at ile güvenli",
        make: (r) => {
          const xs = Array.from({ length: 4 }, () => int(r, 1, 50));
          const k = int(r, 0, 3);
          return output(
            "Sınır denetimli okuma",
            prog(
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `std::size_t i = ${k};`,
                "if (i < v.size()) {",
                '    std::cout << v.at(i) << " ";',
                "}",
                'std::cout << v.size() << "\\n";',
              ],
              ["#include <iostream>", "#include <vector>"],
            ),
            [`${xs[k]} 4`],
            [
              "İndis önce boyutla karşılaştırılır; at() da sınırı ayrıca denetler. Sınır dışı bir indis tanımsız davranış yerine güvenle reddedilir.",
            ],
            ["v.size() 4'tür."],
          );
        },
      },
      {
        name: "başlat",
        make: (r) => {
          const n = int(r, 3, 6);
          return {
            kind: "fill",
            title: "Belirsiz başlangıç",
            prompt: `toplam başlatılmamış (C4700). 1'den ${ek(n, "e")} kadar toplam doğru çıksın.`,
            code: prog([
              "int toplam ___;",
              `for (int i = 1; i <= ${n}; i++) {`,
              "    toplam += i;",
              "}",
              'std::cout << toplam << "\\n";',
            ]),
            accept: [["= 0", "=0", "{0}", "{}", " = 0"]],
            answer: ["= 0"],
            expected: [`${(n * (n + 1)) / 2}`],
            traps: [
              {
                blank: 0,
                values: ["= 1"],
                message: "1 ile başlarsa sonuç bir fazla çıkar.",
              },
            ],
            hints: ["Toplama işleminin etkisiz elemanı."],
            solution: [`int toplam = 0; sonuç ${(n * (n + 1)) / 2}.`],
          };
        },
      },
    ]),
  ],
  sources: [ref("language/ub", "Tanımsız davranış")],
};

export const LESSONS: Record<string, LessonContent> = {
  [bellekBolgeleri.id]: bellekBolgeleri,
  [dinamikBellek.id]: dinamikBellek,
  [bellekHatalari.id]: bellekHatalari,
};
