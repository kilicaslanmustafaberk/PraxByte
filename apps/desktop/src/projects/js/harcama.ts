/** Bitirme projesi JavaScript 1 · Harcama takibi · Kolay (0.9.5). */
import { js, kod } from "../../lessons/javascript/ortak.ts";
import type { ProjectContent } from "../types.ts";
import type { JsDegerlendirme } from "./degerlendir.ts";

const LISTE = [
  "const l = [",
  "  { gun: '2026-11-28', tur: 'market', tutar: 210 },",
  "  { gun: '2026-12-01', tur: 'market', tutar: 320 },",
  "  { gun: '2026-12-02', tur: 'ulaşım', tutar: 60 },",
  "  { gun: '2026-12-09', tur: 'market', tutar: 180 },",
  "];",
];
const evaluation: JsDegerlendirme = {
  sinamalar: [
    {
      id: "ekle",
      title: "Geçerli harcama eklenir",
      group: "Ekleme",
      requirements: ["g1"],
      hazirlik: [
        "const eski = [];",
        "const yeni = harcamaEkle(eski, { gun: '2026-12-01', tur: 'market', tutar: 50 });",
      ],
      bekle: [
        ["Yeni listenin uzunluğu", "yeni.length", 1],
        ["Eklenen tutar", "yeni[0].tutar", 50],
        ["Eski listenin uzunluğu", "eski.length", 0],
      ],
    },
    {
      id: "gecersiz",
      title: "Geçersiz tutar reddedilir",
      group: "Ekleme",
      requirements: ["g2"],
      hazirlik: [
        "const dene = (h) => { try { harcamaEkle([], h); return 'eklendi'; } catch (e) { return e.message; } };",
      ],
      bekle: [
        [
          "Tutar 0",
          "dene({ gun: 'x', tur: 'market', tutar: 0 })",
          "Geçersiz harcama",
        ],
        [
          "Tutar -5",
          "dene({ gun: 'x', tur: 'market', tutar: -5 })",
          "Geçersiz harcama",
        ],
        [
          "Tür boş",
          "dene({ gun: 'x', tur: '  ', tutar: 5 })",
          "Geçersiz harcama",
        ],
      ],
    },
    {
      id: "gecersiz-gizli",
      title: "Sayı olmayan tutarlar",
      group: "Ekleme",
      hidden: true,
      requirements: ["g2"],
      hazirlik: [
        "const dene = (t) => { try { harcamaEkle([], { gun: 'x', tur: 'market', tutar: t }); return 'eklendi'; } catch (e) { return e.message; } };",
      ],
      bekle: [
        ["Metin tutar", "dene('50')", "Geçersiz harcama"],
        ["NaN tutar", "dene(NaN)", "Geçersiz harcama"],
        ["Sonsuz tutar", "dene(Infinity)", "Geçersiz harcama"],
      ],
    },
    {
      id: "toplam",
      title: "Toplam ve türlere göre toplam",
      group: "Hesap",
      requirements: ["g3"],
      hazirlik: LISTE,
      bekle: [
        ["toplam", "toplam(l)", 770],
        ["Boş listenin toplamı", "toplam([])", 0],
        ["tureGore", "tureGore(l)", { market: 710, ulaşım: 60 }],
      ],
    },
    {
      id: "tur-gizli",
      title: "Beklenmedik tür adları",
      group: "Hesap",
      hidden: true,
      requirements: ["g3"],
      bekle: [
        [
          "Hazır özellik adıyla çakışan tür",
          "tureGore([{ gun: 'x', tur: 'constructor', tutar: 5 }]).constructor",
          5,
        ],
        ["Boş liste", "tureGore([])", {}],
      ],
    },
    {
      id: "enbuyuk",
      title: "En büyük harcama",
      group: "Hesap",
      requirements: ["g4"],
      hazirlik: LISTE,
      bekle: [
        ["En büyük tutar", "enBuyuk(l).tutar", 320],
        ["Boş listede", "enBuyuk([])", null],
      ],
    },
    {
      id: "rapor",
      title: "Aralık raporu",
      group: "Rapor",
      requirements: ["g5"],
      hazirlik: LISTE,
      bekle: [
        [
          "2026-12 raporu",
          "aylikRapor(l, '2026-12')",
          ["2026-12: 560 TL", "market: 500 TL", "ulaşım: 60 TL"],
        ],
      ],
    },
    {
      id: "rapor-gizli",
      title: "Kaydı olmayan ay ve sıralama",
      group: "Rapor",
      hidden: true,
      requirements: ["g5"],
      hazirlik: [
        "const m = [{ gun: '2026-01-02', tur: 'a', tutar: 5 }, { gun: '2026-01-03', tur: 'b', tutar: 90 }, { gun: '2027-01-03', tur: 'c', tutar: 900 }];",
        "const once = JSON.stringify(m);",
      ],
      bekle: [
        ["Kayıtsız ay", "aylikRapor(m, '2026-05')", ["2026-05: 0 TL"]],
        [
          "Büyükten küçüğe sıra",
          "aylikRapor(m, '2026-01')",
          ["2026-01: 95 TL", "b: 90 TL", "a: 5 TL"],
        ],
        ["Asıl liste değişmedi", "JSON.stringify(m) === once", true],
      ],
    },
  ],
};

export const PROJECT: ProjectContent = {
  id: "javascript.proje.harcama-takibi",
  version: 1,
  language: "javascript",
  scenario:
    "Ev arkadaşların ortak harcamaları bir deftere yazıyor ve ay sonunda toplamlar hep farklı çıkıyor. Harcamaları doğrulayıp ekleyen, türlere göre toplayan ve ay raporunu hazırlayan hesap bölümünü yazacaksın. Ekran daha sonra bu fonksiyonların üstüne kurulacak.",
  problem: [
    "Beş fonksiyon yaz: harcamaEkle, toplam, tureGore, enBuyuk ve aylikRapor. Fonksiyonlar değer döndürür; konsola yazdırmak zorunda değiller.",
    "Bir harcama şu biçimdedir: { gun: '2026-12-01', tur: 'market', tutar: 320 }. Tutar TL cinsinden sayıdır.",
  ],
  goals: [
    "Girdiyi eklemeden önce doğrulamak",
    "Dizi metotlarıyla toplamak ve gruplamak",
    "Verilen listeyi değiştirmeden yeni değer üretmek",
  ],
  io: {
    inputs: [
      "liste: harcama nesnelerinden oluşan dizi; boş olabilir.",
      "ay: '2026-12' biçiminde metin.",
    ],
    outputs: [
      "harcamaEkle(liste, harcama): yeni liste. Geçersizse “Geçersiz harcama” iletili bir hata fırlatır.",
      "toplam(liste): sayı. tureGore(liste): { market: 500, … } biçiminde nesne.",
      "enBuyuk(liste): tutarı en büyük harcama; liste boşsa null.",
      "aylikRapor(liste, ay): metin dizisi. İlk satır ayın toplamı, sonraki satırlar büyükten küçüğe türler.",
    ],
  },
  layoutTitle: "Veri ve sınırlar",
  layout: {
    head: ["Alan", "Tür", "Kural"],
    rows: [
      ["gun", "metin", "yıl-ay-gün: 2026-12-01"],
      ["tur", "metin", "Boşluktan ibaret olamaz"],
      ["tutar", "sayı", "Sonlu ve 0'dan büyük; metin kabul edilmez"],
    ],
  },
  allowed: [
    "Yardımcı fonksiyon ekleyebilirsin; beş fonksiyonun adı ve parametre sırası değişmez.",
    "Verilen liste ve içindeki nesneler değiştirilmez.",
  ],
  finish:
    "Beş fonksiyon da boş liste dahil bütün sınamalarda doğru değeri döndürür.",
  starter: kod(`
    // Bir harcama: { gun: '2026-12-01', tur: 'market', tutar: 320 }

    function harcamaEkle(liste, harcama) {
      // 1. Tutarı ve türü denetle; geçersizse new Error('Geçersiz harcama') fırlat.
      // 2. Eski listeyi değiştirmeden yeni liste döndür.
      return liste;
    }

    function toplam(liste) {
      return 0;
    }

    function tureGore(liste) {
      return {};
    }

    function enBuyuk(liste) {
      return null;
    }

    function aylikRapor(liste, ay) {
      return [];
    }

    // Kendi denemelerin:
    const deneme = harcamaEkle([], { gun: '2026-12-01', tur: 'market', tutar: 50 });
    console.log(deneme, toplam(deneme));
  `),
  requirements: [
    {
      id: "g1",
      text: "harcamaEkle yeni liste döndürür, verilen listeyi değiştirmez.",
    },
    {
      id: "g2",
      text: "Sayı olmayan, sıfır, eksi ya da sonsuz tutar ve boş tür reddedilir.",
    },
    { id: "g3", text: "toplam ve tureGore boş listede de doğru sonuç verir." },
    {
      id: "g4",
      text: "enBuyuk en yüksek tutarlı harcamayı, boş listede null döndürür.",
    },
    {
      id: "g5",
      text: "aylikRapor yalnız verilen ayı toplar ve türleri büyükten küçüğe sıralar.",
    },
  ],
  milestones: [
    {
      title: "1. Ekleme",
      text: "Önce geçerli harcamayı ekle, sonra geçersizleri reddet.",
      requirements: ["g1", "g2"],
    },
    {
      title: "2. Hesaplar",
      text: "Toplamı, türleri ve en büyük harcamayı hesapla.",
      requirements: ["g3", "g4"],
    },
    {
      title: "3. Rapor",
      text: "Ayı süz, hazır fonksiyonlarını kullanarak satırları oluştur.",
      requirements: ["g5"],
    },
  ],
  examples: [
    {
      title: "Örnek rapor",
      table: {
        head: ["Harcamalar", "aylikRapor(liste, '2026-12')"],
        rows: [
          ["2026-12-01 market 320", "2026-12: 560 TL"],
          ["2026-12-02 ulaşım 60", "market: 500 TL"],
          ["2026-12-09 market 180", "ulaşım: 60 TL"],
        ],
      },
    },
    {
      title: "Sınır durumları",
      table: {
        head: ["Durum", "Beklenen"],
        rows: [
          ["Boş liste", "toplam 0, tureGore {}, enBuyuk null"],
          ["tutar: '50'", "Geçersiz harcama"],
          ["Kaydı olmayan ay", "Tek satır: 2026-05: 0 TL"],
        ],
      },
    },
  ],
  related: [
    {
      lessonId: "javascript.j05-map-filter-reduce",
      title: "map, filter ve reduce",
    },
    { lessonId: "javascript.j06-yayma-ve-toplama", title: "Yayma ve toplama" },
    { lessonId: "javascript.j07-hata-yonetimi", title: "Hata yönetimi" },
    { lessonId: "javascript.j05-siralama", title: "Sıralama" },
  ],
  help: {
    hint: "aylikRapor yeni bir hesap değildir: ayı süz, sonra toplam ve tureGore fonksiyonlarını süzülmüş listeyle çağır.",
    concept: [
      "Number.isFinite yalnız gerçek ve sonlu sayılarda true verir; '50' metnini, NaN değerini ve sonsuzu tek denetimle reddeder.",
      "Gruplama, anahtarı tür olan bir nesnede biriktirmektir. Object.hasOwn, nesnenin kendisinde olan anahtarı prototipten gelen adlardan ayırır.",
    ],
    lessonsNote:
      "Toplama ve süzme için map, filter ve reduce dersine; sıralamada sayıların karşılaştırılması için sıralama dersine bak.",
    algorithm: [
      "Tutar sonlu ve pozitif değilse ya da tür boşsa hata fırlat; değilse yayma ile yeni liste döndür.",
      "Toplamı reduce ile 0'dan başlatarak hesapla.",
      "Türleri gezerken anahtar varsa üstüne ekle, yoksa tutarla başlat.",
      "En büyüğü bulurken null ile başla; ilk harcama her zaman yerini alır.",
      "Rapor için gun alanı ay ile başlayanları süz, türleri tutara göre azalan sırala, satırları yaz.",
    ],
    pseudocode: [
      "harcamaEkle: denetle; [...liste, harcama] döndür",
      "toplam: her h için t += h.tutar",
      "tureGore: g[h.tur] = (varsa eskisi, yoksa 0) + h.tutar",
      "enBuyuk: en = null; h.tutar daha büyükse en = h",
      "aylikRapor: secili = gun ay ile başlayanlar",
      "  satırlar = [ay toplamı] + türler (azalan)",
    ],
    solution: kod(`
      function harcamaEkle(liste, harcama) {
        const { tur, tutar } = harcama;
        if (!Number.isFinite(tutar) || tutar <= 0 || !tur?.trim()) {
          throw new Error('Geçersiz harcama');
        }
        return [...liste, harcama];
      }

      const toplam = (liste) => liste.reduce((t, h) => t + h.tutar, 0);

      function tureGore(liste) {
        const gruplar = {};
        for (const { tur, tutar } of liste) {
          const eski = Object.hasOwn(gruplar, tur) ? gruplar[tur] : 0;
          gruplar[tur] = eski + tutar;
        }
        return gruplar;
      }

      const enBuyuk = (liste) =>
        liste.reduce((en, h) => (en === null || h.tutar > en.tutar ? h : en), null);

      function aylikRapor(liste, ay) {
        const secili = liste.filter((h) => h.gun.startsWith(ay + '-'));
        const turler = Object.entries(tureGore(secili)).sort((a, b) => b[1] - a[1]);
        return [
          \`\${ay}: \${toplam(secili)} TL\`,
          ...turler.map(([tur, tutar]) => \`\${tur}: \${tutar} TL\`),
        ];
      }
    `),
    explained: [
      {
        line: 3,
        text: "Tek koşul üç geçersiz durumu yakalar. ?. tür hiç verilmemişse hata yerine undefined verir.",
      },
      { line: 6, text: "Yayma yeni dizi oluşturur; verilen liste aynı kalır." },
      {
        line: 14,
        text: "Object.hasOwn, 'constructor' gibi prototipte bulunan bir adın eski değer sanılmasını önler.",
      },
      {
        line: 21,
        text: "Başlangıç null olduğu için boş listede sonuç da null olur.",
      },
      {
        line: 24,
        text: "Ayın sonuna tire eklemek, '2026-1' gibi eksik bir metnin 10, 11 ve 12. ayları seçmesini önler.",
      },
      {
        line: 25,
        text: "entries her türü [ad, tutar] çifti yapar; b[1] - a[1] büyükten küçüğe sıralar.",
      },
    ],
  },
  sources: [
    js("Global_Objects/Array/reduce", "Array.prototype.reduce()"),
    js("Global_Objects/Object/hasOwn", "Object.hasOwn()"),
    js("Global_Objects/Number/isFinite", "Number.isFinite()"),
  ],
  evaluation,
};
