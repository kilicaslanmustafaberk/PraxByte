/** Bitirme projesi JavaScript 2 · Çevrimdışı quiz · Orta (0.9.5). */
import { js, kod, rehber } from "../../lessons/javascript/ortak.ts";
import type { ProjectContent } from "../types.ts";
import type { JsDegerlendirme } from "./degerlendir.ts";

const S = [
  "const s = [",
  "  { metin: '2 + 2', secenekler: ['3', '4'], dogru: 1 },",
  "  { metin: 'typeof 5', secenekler: ['number', 'string'], dogru: 0 },",
  "  { metin: '[].length', secenekler: ['1', '0'], dogru: 1 },",
  "];",
];
const evaluation: JsDegerlendirme = {
  sinamalar: [
    {
      id: "ilerle",
      title: "Sorular sırayla gelir",
      group: "Akış",
      requirements: ["g1"],
      hazirlik: [
        ...S,
        "const q = new Quiz(s);",
        "const ilk = q.soru.metin;",
        "const y = q.yanitla(1);",
      ],
      bekle: [
        ["İlk soru", "ilk", "2 + 2"],
        ["Doğru yanıtın sonucu", "y", true],
        ["Sıradaki soru", "q.soru.metin", "typeof 5"],
        ["Bitti mi", "q.bitti", false],
      ],
    },
    {
      id: "sonuc",
      title: "Sonuç ve yanlışlar",
      group: "Sonuç",
      requirements: ["g2"],
      hazirlik: [
        ...S,
        "const q = new Quiz(s);",
        "q.yanitla(1); q.yanitla(1); q.yanitla(1);",
      ],
      bekle: [
        ["Bitti mi", "q.bitti", true],
        ["Bitince soru", "q.soru", null],
        ["Sonuç", "q.sonuc()", { dogru: 2, toplam: 3, yuzde: 67 }],
        ["Yanlışlar", "q.yanlislar().map((x) => x.metin)", ["typeof 5"]],
      ],
    },
    {
      id: "gecersiz",
      title: "Geçersiz seçim yanıt sayılmaz",
      group: "Akış",
      requirements: ["g3"],
      hazirlik: [
        ...S,
        "const q = new Quiz(s);",
        "const dene = (f) => { try { f(); return 'kabul edildi'; } catch (e) { return e.message; } };",
      ],
      bekle: [
        ["Seçim 5", "dene(() => q.yanitla(5))", "Geçersiz seçim"],
        ["Soru değişmedi", "q.soru.metin", "2 + 2"],
      ],
    },
    {
      id: "gecersiz-gizli",
      title: "Quiz bittikten sonra ve boş quiz",
      group: "Akış",
      hidden: true,
      requirements: ["g3"],
      hazirlik: [
        ...S,
        "const q = new Quiz(s.slice(0, 1)); q.yanitla(0);",
        "const dene = (f) => { try { f(); return 'kabul edildi'; } catch (e) { return e.message; } };",
        "const bos = new Quiz([]);",
      ],
      bekle: [
        ["Bittikten sonra yanıt", "dene(() => q.yanitla(0))", "Geçersiz seçim"],
        ["Eksi seçim", "dene(() => new Quiz(s).yanitla(-1))", "Geçersiz seçim"],
        [
          "Metin seçim",
          "dene(() => new Quiz(s).yanitla('1'))",
          "Geçersiz seçim",
        ],
        ["Boş quiz bitmiş", "bos.bitti", true],
        ["Boş quiz sonucu", "bos.sonuc()", { dogru: 0, toplam: 0, yuzde: 0 }],
      ],
    },
    {
      id: "kayit",
      title: "Ara verip devam etme",
      group: "Kayıt",
      requirements: ["g4"],
      hazirlik: [
        ...S,
        "const q = new Quiz(s); q.yanitla(0);",
        "const metin = q.kaydet();",
        "const d = Quiz.ac(s, metin);",
        "d.yanitla(0); d.yanitla(1);",
      ],
      bekle: [
        ["Kayıt metin mi", "typeof metin", "string"],
        ["Devam edince sonuç", "d.sonuc()", { dogru: 2, toplam: 3, yuzde: 67 }],
        ["İlk quiz etkilenmedi", "q.soru.metin", "typeof 5"],
      ],
    },
    {
      id: "kayit-gizli",
      title: "Bozuk kayıt",
      group: "Kayıt",
      hidden: true,
      requirements: ["g5"],
      hazirlik: [...S],
      bekle: [
        [
          "Bozuk metin baştan başlar",
          "Quiz.ac(s, '{bozuk').soru.metin",
          "2 + 2",
        ],
        ["Kayıt yok", "Quiz.ac(s, null).soru.metin", "2 + 2"],
        ["Başka biçimde veri", "Quiz.ac(s, '{\"a\":1}').soru.metin", "2 + 2"],
      ],
    },
    {
      id: "kayit-ornek",
      title: "Okunamayan kayıtla açma",
      group: "Kayıt",
      requirements: ["g5"],
      hazirlik: [...S],
      bekle: [["Boş metin", "Quiz.ac(s, '').soru.metin", "2 + 2"]],
    },
  ],
};

export const PROJECT: ProjectContent = {
  id: "javascript.proje.cevrimdisi-quiz",
  version: 1,
  language: "javascript",
  scenario:
    "Bir kurs, internetin zayıf olduğu sınıflarda kullanılacak bir quiz istiyor. Öğrenci ara verip kaldığı yerden sürdürebilmeli, bitince hangi sorularda yanıldığını görmeli. Sen quizin beynini, yani Quiz sınıfını yazacaksın.",
  problem: [
    "Quiz sınıfı soruları sırayla verir, yanıtı değerlendirir, sonucu hesaplar ve durumunu metin olarak saklar.",
    "Bir soru şu biçimdedir: { metin: '2 + 2', secenekler: ['3', '4'], dogru: 1 }. dogru, doğru seçeneğin sırasıdır ve 0'dan başlar.",
  ],
  goals: [
    "Durumu sınıfın içinde tutmak",
    "Geçersiz kullanımı reddetmek",
    "Durumu metne çevirip geri açmak",
  ],
  io: {
    inputs: [
      "sorular: soru nesnelerinden oluşan dizi; boş olabilir.",
      "secim: seçilen seçeneğin sırası.",
      "metin: daha önce kaydet() ile alınmış kayıt; bozuk ya da null olabilir.",
    ],
    outputs: [
      "soru: sıradaki soru, bittiyse null. bitti: true ya da false. İkisi de parantezsiz okunur.",
      "yanitla(secim): doğruysa true, yanlışsa false; sonraki soruya geçer. Geçersizse “Geçersiz seçim” hatası.",
      "sonuc(): { dogru, toplam, yuzde }. Yüzde en yakın tam sayıya yuvarlanır.",
      "yanlislar(): yanlış yanıtlanan soruların dizisi.",
      "kaydet(): metin. Quiz.ac(sorular, metin): kaldığı yerden süren Quiz.",
    ],
  },
  layoutTitle: "Veri ve sınırlar",
  layout: {
    head: ["Değer", "Kural"],
    rows: [
      ["secim", "0 ile secenekler.length - 1 arasında tam sayı"],
      ["yuzde", "Soru yoksa 0"],
      ["Kayıt", "Okunamazsa ya da biçimi yanlışsa quiz baştan başlar"],
    ],
  },
  allowed: [
    "Sınıfa özel alan ve metot ekleyebilirsin; yazılı adlar değişmez.",
    "Verilen soru dizisi değiştirilmez.",
  ],
  finish:
    "Quiz baştan sona oynanır, ara verilip sürdürülür ve bozuk kayıt programı durdurmaz.",
  starter: kod(`
    class Quiz {
      constructor(sorular) {
        this.sorular = sorular;
        // Verilen yanıtları nerede tutacaksın?
      }

      get soru() {
        return null;
      }

      get bitti() {
        return false;
      }

      yanitla(secim) {
        return false;
      }

      sonuc() {
        return { dogru: 0, toplam: this.sorular.length, yuzde: 0 };
      }

      yanlislar() {
        return [];
      }

      kaydet() {
        return '';
      }

      static ac(sorular, metin) {
        return new Quiz(sorular);
      }
    }

    // Kendi denemelerin:
    const q = new Quiz([{ metin: '2 + 2', secenekler: ['3', '4'], dogru: 1 }]);
    console.log(q.soru, q.bitti);
  `),
  requirements: [
    {
      id: "g1",
      text: "Sorular sırayla gelir; yanitla doğruluğu bildirir ve sonrakine geçer.",
    },
    { id: "g2", text: "Sonuç ve yanlış yanıtlanan sorular doğru hesaplanır." },
    {
      id: "g3",
      text: "Aralık dışı, tam sayı olmayan ya da quiz bittikten sonra gelen seçim reddedilir.",
    },
    {
      id: "g4",
      text: "Kaydedilen quiz kaldığı yerden sürer ve ilk quizden bağımsızdır.",
    },
    { id: "g5", text: "Bozuk, boş ya da eksik kayıtla quiz baştan başlar." },
  ],
  milestones: [
    {
      title: "1. Akış",
      text: "Yanıtları bir dizide tut; soru ve bitti bu dizinin uzunluğundan çıksın.",
      requirements: ["g1", "g3"],
    },
    {
      title: "2. Sonuç",
      text: "Doğru sayısını ve yanlışları yanıtlardan hesapla.",
      requirements: ["g2"],
    },
    {
      title: "3. Kayıt",
      text: "Yanıtları metne çevir, açarken doğrula.",
      requirements: ["g4", "g5"],
    },
  ],
  examples: [
    {
      title: "Üç soruluk quiz",
      table: {
        head: ["Çağrı", "Sonuç"],
        rows: [
          ["q.yanitla(1)", "true"],
          ["q.yanitla(1)", "false"],
          ["q.yanitla(1)", "true"],
          ["q.sonuc()", "{ dogru: 2, toplam: 3, yuzde: 67 }"],
        ],
      },
    },
    {
      title: "Sınır durumları",
      table: {
        head: ["Durum", "Beklenen"],
        rows: [
          ["Soru listesi boş", "bitti true, yuzde 0"],
          ["Quiz.ac(s, '{bozuk')", "Baştan başlar"],
          ["yanitla(5)", "Geçersiz seçim; soru değişmez"],
        ],
      },
    },
  ],
  related: [
    { lessonId: "javascript.j10-siniflar", title: "Sınıflar" },
    { lessonId: "javascript.j07-json", title: "JSON" },
    { lessonId: "javascript.j07-hata-yonetimi", title: "Hata yönetimi" },
  ],
  help: {
    hint: "Kaçıncı soruda olduğunu ayrıca saklama. Yanıtlar dizisinin uzunluğu zaten sıradaki sorunun numarasıdır.",
    concept: [
      "Aynı bilgiyi iki yerde tutarsan biri unutulduğunda uyuşmazlık çıkar. Yanıtlar dizisi tek kaynak olursa soru, bitti ve sonuç ondan hesaplanır.",
      "Dışarıdan gelen kayıt güvenilir değildir. JSON.parse hata verebilir; çözülen veri de beklediğin dizi olmayabilir.",
    ],
    lessonsNote:
      "get, static ve gizli alanlar için sınıflar dersine, bozuk metin için hata yönetimi ve JSON derslerine bak.",
    algorithm: [
      "Yanıtları gizli bir dizide tut.",
      "soru: sorular[yanıt sayısı], yoksa null. bitti: yanıt sayısı soru sayısına ulaştı mı?",
      "yanitla: sıradaki soru yoksa ya da seçim aralık dışındaysa hata; değilse yanıtı ekle.",
      "sonuc: yanıtı doğru olanları say; toplam 0 ise yüzde 0.",
      "ac: metni çöz, dizi değilse baştan başla; değilse yanıtları sırayla yeniden uygula.",
    ],
    pseudocode: [
      "yanitlar = []",
      "soru = sorular[yanitlar.length] ya da null",
      "yanitla(s): geçersizse hata; yanitlar.push(s); s == soru.dogru",
      "sonuc: dogru = eşleşen yanıtlar; yuzde = yuvarla(100 * dogru / toplam)",
      "ac: dene { her yanıt için q.yanitla } hata olursa yeni Quiz",
    ],
    solution: kod(`
      class Quiz {
        #yanitlar = [];

        constructor(sorular) {
          this.sorular = sorular;
        }

        get soru() {
          return this.sorular[this.#yanitlar.length] ?? null;
        }

        get bitti() {
          return this.soru === null;
        }

        yanitla(secim) {
          const soru = this.soru;
          if (!soru || !Number.isInteger(secim) || !(secim in soru.secenekler)) {
            throw new Error('Geçersiz seçim');
          }
          this.#yanitlar.push(secim);
          return secim === soru.dogru;
        }

        yanlislar() {
          return this.sorular.filter(
            (s, i) => i < this.#yanitlar.length && this.#yanitlar[i] !== s.dogru,
          );
        }

        sonuc() {
          const toplam = this.sorular.length;
          const dogru = this.#yanitlar.length - this.yanlislar().length;
          const yuzde = toplam ? Math.round((100 * dogru) / toplam) : 0;
          return { dogru, toplam, yuzde };
        }

        kaydet() {
          return JSON.stringify(this.#yanitlar);
        }

        static ac(sorular, metin) {
          const quiz = new Quiz(sorular);
          try {
            for (const secim of JSON.parse(metin)) quiz.yanitla(secim);
            return quiz;
          } catch {
            return new Quiz(sorular);
          }
        }
      }
    `),
    explained: [
      {
        line: 2,
        text: "Yanıtlar gizli; dışarıdan değiştirilemez ve bütün bilgiler buradan hesaplanır.",
      },
      {
        line: 9,
        text: "Sıradaki sorunun numarası yanıt sayısıdır. Liste bitince undefined gelir, ?? onu null yapar.",
      },
      {
        line: 18,
        text: "in, dizide bu sıra numarasının olup olmadığını sorar; -1 ve 5 reddedilir. Metin seçimi tam sayı denetimi eler.",
      },
      { line: 34, text: "Boş quizde 0'a bölme NaN verirdi; koşul bunu önler." },
      {
        line: 45,
        text: "Yanıtlar yanitla ile yeniden uygulanır; böylece kayıttaki geçersiz seçim de yakalanır. null ve nesne for...of içinde hata verir.",
      },
    ],
  },
  sources: [
    js("Classes/Private_elements", "Private elements"),
    js("Global_Objects/JSON/parse", "JSON.parse()"),
    rehber("Using_classes", "Using classes"),
  ],
  evaluation,
};
