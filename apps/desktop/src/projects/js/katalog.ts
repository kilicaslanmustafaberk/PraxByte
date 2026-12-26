/** Bitirme projesi JavaScript 3 · Ürün kataloğu · Zor (0.9.5). */
import { api, js, kod } from "../../lessons/javascript/ortak.ts";
import type { ProjectContent } from "../types.ts";
import type { JsDegerlendirme } from "./degerlendir.ts";

const HTML =
  '<label for="ara">Ürün ara</label>\n<input id="ara">\n<p id="durum" role="status"></p>\n<ul id="urunler"></ul>';
const U = [
  "const u = [",
  "  { id: 1, ad: 'Defter', fiyat: 45, stok: 12 },",
  "  { id: 2, ad: 'Kalem', fiyat: 15, stok: 0 },",
  "  { id: 3, ad: 'Çanta', fiyat: 420, stok: 3 },",
  "  { id: 4, ad: 'ISI Matarası', fiyat: 300, stok: 5 },",
  "];",
  "const ad = (l) => l.map((x) => x.ad);",
];
const YARDIM = [
  "const satirlar = () => [...document.querySelectorAll('#urunler li')].map((x) => x.textContent);",
  "const durum = () => document.querySelector('#durum').textContent;",
];
const evaluation: JsDegerlendirme = {
  sinamalar: [
    {
      id: "getir",
      title: "Ürünler sunucudan alınır",
      group: "Veri",
      html: HTML,
      requirements: ["g1"],
      hazirlik: ["const l = await urunleriGetir('/urunler.json');"],
      bekle: [
        ["Ürün adları", "l.map((x) => x.ad)", ["Defter", "Kalem", "Çanta"]],
      ],
    },
    {
      id: "getir-hata",
      title: "Sunucu hatası bildirilir",
      group: "Veri",
      html: HTML,
      requirements: ["g1"],
      hazirlik: [
        "const dene = async (y) => { try { await urunleriGetir(y); return 'hata yok'; } catch (e) { return e.message; } };",
      ],
      bekle: [
        ["/hata", "dene('/hata')", "Ürünler alınamadı (500)"],
        ["/yok.json", "dene('/yok.json')", "Ürünler alınamadı (404)"],
      ],
    },
    {
      id: "suz",
      title: "Arama, fiyat ve stok süzgeci",
      group: "Süzme",
      html: HTML,
      requirements: ["g2"],
      hazirlik: U,
      bekle: [
        ["Ölçüt yok", "ad(suz(u, {})).length", 4],
        ["ara: 'çan'", "ad(suz(u, { ara: 'çan' }))", ["Çanta"]],
        ["enCok: 45", "ad(suz(u, { enCok: 45 }))", ["Defter", "Kalem"]],
        [
          "Stokta olanlar, en çok 100",
          "ad(suz(u, { enCok: 100, stokta: true }))",
          ["Defter"],
        ],
      ],
    },
    {
      id: "suz-gizli",
      title: "Türkçe harfler ve sınır değerler",
      group: "Süzme",
      html: HTML,
      hidden: true,
      requirements: ["g2"],
      hazirlik: U,
      bekle: [
        ["Türkçe küçük harf", "ad(suz(u, { ara: 'ısı' }))", ["ISI Matarası"]],
        ["Boşluklu arama", "ad(suz(u, { ara: '  kalem ' }))", ["Kalem"]],
        ["Fiyat sınırı 0", "suz(u, { enCok: 0 }).length", 0],
      ],
    },
    {
      id: "sirala",
      title: "Fiyat ve ada göre sıralama",
      group: "Sıralama",
      html: HTML,
      requirements: ["g3"],
      hazirlik: U,
      bekle: [
        [
          "Fiyat artan",
          "ad(sirala(u, 'fiyat'))",
          ["Kalem", "Defter", "ISI Matarası", "Çanta"],
        ],
        ["Fiyat azalan", "ad(sirala(u, 'fiyat', 'azalan'))[0]", "Çanta"],
        ["Asıl liste değişmedi", "u[0].ad", "Defter"],
      ],
    },
    {
      id: "sirala-gizli",
      title: "Türkçe ad sırası",
      group: "Sıralama",
      html: HTML,
      hidden: true,
      requirements: ["g3"],
      hazirlik: U,
      bekle: [
        [
          "Ada göre",
          "ad(sirala(u, 'ad'))",
          ["Çanta", "Defter", "ISI Matarası", "Kalem"],
        ],
      ],
    },
    {
      id: "ciz",
      title: "Liste ve durum yazısı",
      group: "Görünüm",
      html: HTML,
      requirements: ["g4"],
      hazirlik: [
        ...U,
        ...YARDIM,
        "ciz(u.slice(0, 2));",
        "const ilk = [satirlar(), durum()];",
        "ciz([]);",
      ],
      bekle: [
        [
          "İki ürün",
          "ilk",
          [["Defter: 45 TL", "Kalem: 15 TL (tükendi)"], "2 ürün"],
        ],
        ["Boş liste", "[satirlar(), durum()]", [[], "Aramana uyan ürün yok"]],
      ],
    },
    {
      id: "ciz-gizli",
      title: "Ürün adındaki işaretler",
      group: "Görünüm",
      html: HTML,
      hidden: true,
      requirements: ["g4"],
      hazirlik: [
        ...YARDIM,
        "ciz([{ id: 9, ad: '<b>Kupa</b>', fiyat: 5, stok: 1 }]);",
      ],
      bekle: [
        ["Ad düz metin olarak görünür", "satirlar()", ["<b>Kupa</b>: 5 TL"]],
        [
          "Ad etiket oluşturmaz",
          "document.querySelectorAll('#urunler b').length",
          0,
        ],
      ],
    },
    {
      id: "basla",
      title: "Yükleme ve arama birlikte çalışır",
      group: "Uygulama",
      html: HTML,
      requirements: ["g5"],
      hazirlik: [
        ...YARDIM,
        "await basla('/urunler.json');",
        "const ilk = satirlar().length;",
        "const alan = document.querySelector('#ara');",
        "alan.value = 'ka';",
        "alan.dispatchEvent(new Event('input', { bubbles: true }));",
      ],
      bekle: [
        ["Açılışta satır sayısı", "ilk", 3],
        ["'ka' arandıktan sonra", "satirlar()", ["Kalem: 15 TL (tükendi)"]],
        ["Durum yazısı", "durum()", "1 ürün"],
      ],
    },
    {
      id: "basla-hata",
      title: "Yükleme başarısız olunca",
      group: "Uygulama",
      html: HTML,
      requirements: ["g5"],
      hazirlik: [...YARDIM, "await basla('/hata');"],
      bekle: [["Durum yazısı", "durum()", "Ürünler alınamadı (500)"]],
    },
  ],
};

export const PROJECT: ProjectContent = {
  id: "javascript.proje.urun-katalogu",
  version: 1,
  language: "javascript",
  scenario:
    "Küçük bir kırtasiye, ürünlerini aranabilir bir sayfada göstermek istiyor. Ürünler sunucudan geliyor; bağlantı bazen hata veriyor ve bazı ürünler tükenmiş olabiliyor. Sayfanın HTML'yi hazır, davranışını sen yazacaksın.",
  problem: [
    "Veri alan, süzen, sıralayan ve sayfaya yazan fonksiyonları ayrı ayrı yaz; basla fonksiyonunda birleştir.",
    "Sayfada #ara arama kutusu, #durum durum yazısı ve #urunler listesi vardır. Ürün: { id, ad, fiyat, stok }.",
    "Sunucunun adresi https://ornek.praxbyte. Bu adres uygulamanın içindedir; internet gerekmez.",
  ],
  goals: [
    "Ağ hatasını kullanıcıya anlaşılır biçimde bildirmek",
    "Hesaplayan kodu sayfadan ayırmak",
    "Olaydan görünüme giden tek yolu kurmak",
  ],
  io: {
    inputs: [
      "yol: '/urunler.json' gibi adresin son bölümü.",
      "olcut: { ara, enCok, stokta }; verilmeyen ölçüt uygulanmaz.",
      "alan: 'fiyat' ya da 'ad'; yon: verilmezse artan, 'azalan' ise tersi.",
    ],
    outputs: [
      "urunleriGetir(yol): ürün dizisiyle sonuçlanan Promise. Başarısız yanıtta “Ürünler alınamadı (500)” iletili hata.",
      "suz(urunler, olcut) ve sirala(urunler, alan, yon): yeni dizi.",
      "ciz(urunler): her ürün için “Defter: 45 TL” satırı; stok 0 ise sonuna “(tükendi)”. Durum: “2 ürün” ya da “Aramana uyan ürün yok”.",
      "basla(yol): ürünleri getirir, çizer ve aramayı dinler. Hata olursa iletiyi #durum içine yazar.",
    ],
  },
  layoutTitle: "Sayfa",
  layout: {
    head: ["Öğe", "Görevi"],
    rows: [
      ["input#ara", "Arama metni; her tuşta liste yenilenir"],
      ["p#durum", "Ürün sayısı, boş sonuç ya da hata"],
      ["ul#urunler", "Her ürün bir li"],
    ],
  },
  allowed: [
    "Beş fonksiyonun adı ve parametre sırası değişmez; yardımcı fonksiyon ekleyebilirsin.",
    "Sayfanın HTML'yi değişmez.",
  ],
  finish:
    "Açılışta liste gelir, arama listeyi daraltır, sunucu hatasında sayfa anlaşılır bir ileti gösterir.",
  starter: kod(`
    const KOK = 'https://ornek.praxbyte';

    async function urunleriGetir(yol) {
      // fetch, yanit.ok denetimi, json()
      return [];
    }

    function suz(urunler, { ara = '', enCok = Infinity, stokta = false }) {
      return urunler;
    }

    function sirala(urunler, alan, yon) {
      return urunler;
    }

    function ciz(urunler) {
      const liste = document.querySelector('#urunler');
      const durum = document.querySelector('#durum');
    }

    async function basla(yol) {
      // Getir, çiz, #ara değişince yeniden çiz. Hatayı #durum içinde göster.
    }
  `),
  requirements: [
    {
      id: "g1",
      text: "Ürünler alınır; başarısız yanıt durum koduyla hataya çevrilir.",
    },
    {
      id: "g2",
      text: "Arama Türkçe harflere duyarlı, baştaki ve sondaki boşluğa duyarsızdır; ölçütler birlikte çalışır.",
    },
    {
      id: "g3",
      text: "Sıralama yeni dizi döndürür; adlar Türkçe alfabeye göre sıralanır.",
    },
    {
      id: "g4",
      text: "Liste ve durum yazısı doğru; ürün adındaki işaretler etiket sayılmaz.",
    },
    {
      id: "g5",
      text: "basla yükler, aramayı dinler ve hatayı kullanıcıya gösterir.",
    },
  ],
  milestones: [
    {
      title: "1. Hesaplar",
      text: "Önce sayfasız sınanabilen suz ve sirala.",
      requirements: ["g2", "g3"],
    },
    {
      title: "2. Görünüm",
      text: "Örnek bir diziyle ciz.",
      requirements: ["g4"],
    },
    {
      title: "3. Ağ ve birleştirme",
      text: "Veriyi getir, aramayı bağla, hatayı göster.",
      requirements: ["g1", "g5"],
    },
  ],
  examples: [
    {
      title: "Sayfada görünen",
      table: {
        head: ["Durum", "Liste", "#durum"],
        rows: [
          [
            "Açılış",
            "Defter: 45 TL · Kalem: 15 TL (tükendi) · Çanta: 420 TL",
            "3 ürün",
          ],
          ["“ka” yazıldı", "Kalem: 15 TL (tükendi)", "1 ürün"],
          ["“xyz” yazıldı", "Boş", "Aramana uyan ürün yok"],
        ],
      },
    },
    {
      title: "Sınır durumları",
      table: {
        head: ["Durum", "Beklenen"],
        rows: [
          ["Sunucu 500 döndürdü", "Ürünler alınamadı (500)"],
          ["Arama “ısı”, ürün “ISI Matarası”", "Bulunur"],
          ["Ad “<b>Kupa</b>”", "Olduğu gibi yazılır, kalın olmaz"],
        ],
      },
    },
  ],
  related: [
    { lessonId: "javascript.j09-fetch", title: "fetch" },
    { lessonId: "javascript.j08-dom", title: "DOM" },
    { lessonId: "javascript.j08-olaylar", title: "Olaylar" },
    {
      lessonId: "javascript.j11-uygulama-kurmak",
      title: "Gerçek uygulama kurmak",
    },
  ],
  help: {
    hint: "Arama olayında yalnız ciz(suz(hepsi, { ara: alan.value })) çağrılır. Ürünleri yeniden indirmene gerek yok.",
    concept: [
      "fetch 404 ve 500 yanıtlarında hata fırlatmaz; yanit.ok denetlenmezse hata sayfası veri sanılır.",
      "toLocaleLowerCase('tr') I harfini ı, İ harfini i yapar. Yalnız toLowerCase kullanılırsa “ISI” araması başarısız olur.",
    ],
    lessonsNote:
      "fetch dersindeki yanit.ok denetimine, DOM dersindeki textContent farkına ve uygulama kurma dersindeki tek yönlü akışa bak.",
    algorithm: [
      "urunleriGetir: yanıtı bekle, ok değilse durum koduyla hata fırlat, gövdeyi çöz.",
      "suz: aranan metni küçült ve kırp; üç koşulu birlikte uygula.",
      "sirala: kopyala; ad için localeCompare, fiyat için çıkarma; azalan ise işareti çevir.",
      "ciz: listeyi boşalt, her ürüne li ekle, durum yazısını seç.",
      "basla: try içinde getir ve çiz, input olayını dinle; catch içinde iletiyi yaz.",
    ],
    pseudocode: [
      "getir: y = await fetch; y.ok değilse hata; y.json()",
      "suz: ad içerir ve fiyat <= enCok ve (stokta değilse her stok)",
      "sirala: kopya.sort(kıyas * yön)",
      "ciz: replaceChildren(li...); durum = sayı ya da boş iletisi",
      "basla: hepsi = getir; ciz(hepsi); ara değişince ciz(suz(hepsi))",
    ],
    solution: kod(`
      const KOK = 'https://ornek.praxbyte';

      async function urunleriGetir(yol) {
        const yanit = await fetch(KOK + yol);
        if (!yanit.ok) throw new Error(\`Ürünler alınamadı (\${yanit.status})\`);
        return yanit.json();
      }

      function suz(urunler, { ara = '', enCok = Infinity, stokta = false }) {
        const kucuk = (s) => s.toLocaleLowerCase('tr');
        const aranan = kucuk(ara.trim());
        return urunler.filter(
          (u) =>
            kucuk(u.ad).includes(aranan) && u.fiyat <= enCok && (!stokta || u.stok > 0),
        );
      }

      function sirala(urunler, alan, yon) {
        const isaret = yon === 'azalan' ? -1 : 1;
        const kiyas = (a, b) =>
          alan === 'ad' ? a.ad.localeCompare(b.ad, 'tr') : a[alan] - b[alan];
        return [...urunler].sort((a, b) => isaret * kiyas(a, b));
      }

      function ciz(urunler) {
        const satirlar = urunler.map((u) => {
          const li = document.createElement('li');
          li.textContent = \`\${u.ad}: \${u.fiyat} TL\${u.stok === 0 ? ' (tükendi)' : ''}\`;
          return li;
        });
        document.querySelector('#urunler').replaceChildren(...satirlar);
        document.querySelector('#durum').textContent = urunler.length
          ? \`\${urunler.length} ürün\`
          : 'Aramana uyan ürün yok';
      }

      async function basla(yol) {
        try {
          const hepsi = await urunleriGetir(yol);
          const alan = document.querySelector('#ara');
          alan.addEventListener('input', () => ciz(suz(hepsi, { ara: alan.value })));
          ciz(hepsi);
        } catch (e) {
          document.querySelector('#durum').textContent = e.message;
        }
      }
    `),
    explained: [
      {
        line: 5,
        text: "ok denetimi, 404 ve 500 yanıtlarını catch ile yakalanabilir bir hataya çevirir.",
      },
      {
        line: 9,
        text: "Varsayılan değerler sayesinde verilmeyen ölçüt hiçbir ürünü elemez.",
      },
      {
        line: 10,
        text: "'tr' yazılmasaydı I harfi noktalı i olurdu ve “ısı” bulunamazdı.",
      },
      {
        line: 22,
        text: "Kopya sıralanır; sort asıl diziyi yerinde değiştirir.",
      },
      {
        line: 28,
        text: "textContent, ürün adındaki işaretlerin etiket olarak çalışmasını önler.",
      },
      {
        line: 31,
        text: "replaceChildren eski satırları kaldırıp yenilerini tek adımda koyar.",
      },
      {
        line: 41,
        text: "Ürünler bir kez indirilir; arama yalnız eldeki listeyi süzer.",
      },
    ],
  },
  sources: [
    api("Response/ok", "Response.ok"),
    js(
      "Global_Objects/String/localeCompare",
      "String.prototype.localeCompare()",
    ),
    api("Element/replaceChildren", "Element.replaceChildren()"),
  ],
  evaluation,
};
