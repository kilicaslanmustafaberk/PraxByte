import {
  bolum,
  ders,
  dersler,
  int,
  M2,
  NVME,
  pick,
  say,
  tablo,
  YALNIZ,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("d03-depolama", {
    neden:
      "Fotoğrafların, ödevlerin ve işletim sistemin burada durur. Türünü ve bağlantısını bilmek hem hızı hem verinin güvenliğini etkiler.",
    nerede:
      "Disk alırken, eski bilgisayarı hızlandırırken ve “1 TB aldım, neden 931 GB görünüyor?” diye sorarken.",
    hedefler: [
      "SSD ile sabit diski çalışma biçiminden ayırmak",
      "M.2, SATA ve NVMe sözcüklerinin neyi anlattığını bilmek",
      "Boyut ve hızdan kopyalama süresini bulmak",
    ],
    on: ["d02-bellek"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum("Elektrik olmadan saklamanın iki yolu", [
        "Sabit diskte dönen manyetik plakalar ve üzerlerinde gezen okuma kafaları vardır. Aranan veri kafanın altına gelene kadar beklenir. Düşürülürse kafa plakaya çarpabilir.",
        "SSD’de hareketli parça yoktur; veri yongalarda elektrik yükü olarak saklanır. Beklenecek bir dönüş olmadığından özellikle çok sayıda küçük dosyada kat kat hızlıdır.",
      ]),
      bolum(
        "Üç sözcük, üç ayrı soru",
        "Ürün adında yan yana geçen bu sözcükler aynı şeyi anlatmaz:",
        tablo(
          ["Sözcük", "Yanıtladığı soru"],
          ["M.2", "Biçimi nasıl? Anakarta takılan ince uzun kart"],
          ["SATA", "Hangi yoldan bağlı? Saniyede en çok 600 MB’lık eski yol"],
          ["NVMe", "Hangi dili konuşuyor? PCIe yolunu kullanan hızlı düzen"],
        ),
      ),
      bolum("M.2 tek başına hız demek değildir", [
        "M.2 biçimindeki bir SSD, SATA ile de NVMe ile de çalışabilir. Yuva da ikisinden yalnız birini destekliyor olabilir. Almadan önce iki tarafın kılavuzuna da bak.",
        "SATA SSD’den NVMe’ye geçince büyük dosya kopyalamak belirgin hızlanır. İnternette gezinirken farkı çoğu zaman anlamazsın; sabit diskten SSD’ye geçişi ise herkes anlar.",
      ]),
    ],
    ayrinti: [
      bolum("1 TB neden 931 GB görünür?", [
        "Üretici 1 TB’ı bir trilyon bayt sayar. Windows ise 1 GB’ı 1024 × 1024 × 1024 bayt, yani 1.073.741.824 bayt sayar ve yine “GB” yazar.",
        "1.000.000.000.000 / 1.073.741.824 yaklaşık 931 eder. Eksik yer yoktur; aynı uzunluğu iki ayrı cetvelle ölçmek gibidir.",
      ]),
      bolum("Silinen dosya gerçekten gider mi?", [
        "Çöp kutusunu boşaltınca çoğu zaman yalnız “bu yer artık boş” diye işaretlenir. Üzerine yazılana kadar kurtarma programları veriyi bulabilir.",
        "Bunun iki sonucu vardır: yanlışlıkla sildiysen diske yeni şey yazmayı hemen bırak; bilgisayarını satacaksan yalnız silmekle yetinme, sıfırlarken verileri temizleme seçeneğini kullan.",
      ]),
      bolum("Disk bozulur, yedek kalır", [
        "SSD de sabit disk de bir gün bozulur; bazıları hiç uyarı vermez. Önemli dosyanın en az bir kopyası başka bir aygıtta durmalıdır.",
        "Aynı diskteki ikinci klasör yedek sayılmaz: disk bozulunca ikisi birlikte gider.",
      ]),
    ],
    terimler: [
      [
        "katı hâl sürücüsü",
        "solid-state drive",
        "Veriyi yongalarda saklayan, hareketli parçası olmayan depolama; kısaca SSD.",
      ],
      [
        "sabit disk",
        "hard disk drive",
        "Veriyi dönen manyetik plakalarda saklayan depolama; kısaca HDD.",
      ],
      [
        "NVMe",
        "Non-Volatile Memory Express",
        "SSD’lerin PCIe yolu üzerinden hızlı konuşması için tanımlanmış düzen.",
      ],
      [
        "SATA",
        "Serial ATA",
        "Disklerin bağlandığı, en çok 600 MB/s taşıyan eski ve yaygın yol.",
      ],
      [
        "yedek",
        "backup",
        "Verinin başka bir aygıtta duran, geri yüklenebilen kopyası.",
      ],
    ],
    hatalar: [
      [
        "“M.2 aldım, mutlaka çok hızlıdır” demek",
        "M.2 yalnız biçimdir; içindeki SSD SATA olabilir.",
        "Ürün sayfasında NVMe sözcüğünü ve yuvanın desteklediği türü ara.",
      ],
      [
        "Yedeği aynı diskin başka klasörüne almak",
        "Disk bozulunca iki kopya da kaybolur.",
        "Kopyayı başka bir aygıtta ya da güvendiğin bir bulut hizmetinde tut.",
      ],
      [
        "MB/s ile Mb/s’yi aynı saymak",
        "Büyük B bayt, küçük b bittir; 1 bayt 8 bittir.",
        "İnternet hızını (Mb/s) disk hızıyla (MB/s) karşılaştırmadan önce 8’e böl.",
      ],
    ],
    gercek: [
      "On yıllık bir dizüstünün sabit diskini SSD ile değiştirmek, açılışı dakikalardan saniyelere indirebilir; işlemci aynı kalır.",
      "Bir muhasebeci her akşam kayıtları harici diske kopyalar ve ayda bir kopyayı açıp gerçekten okunduğuna bakar.",
    ],
    kavram: [
      {
        s: "Anakartındaki M.2 yuvası yalnız SATA destekliyor. NVMe SSD takarsan ne olur?",
        d: "SSD görünmez; yuva onun yolunu taşımıyor",
        y: {
          "Tam hızda çalışır": "Yuvada PCIe yolu yoksa NVMe konuşamaz.",
          "Bellek olarak çalışır": "Depolama, bellek yuvasının işini yapmaz.",
          "İşlemci hızlanır": "Depolama işlemcinin saatini değiştirmez.",
        },
        n: "Biçimin uyması yetmez; yuvanın o bağlantı yolunu da taşıması gerekir.",
        i: "M.2 biçimi mi, yolu mu anlatır?",
      },
      {
        s: "Önemli dosyaların D: sürücüsünde de kopyası var. C: ve D: aynı diskin iki bölümü. Yedeğin var mı?",
        d: "Hayır, disk bozulursa ikisi de gider",
        y: {
          "Evet, iki ayrı harf iki ayrı disktir":
            "Harfler bölümleri gösterir; ikisi tek diskte olabilir.",
          "Evet, D: bozulmaz": "Bölümler aynı fiziksel diski paylaşır.",
          "Hayır, çünkü yedek yalnız internette olur":
            "Harici disk de yedek olabilir; önemli olan ayrı aygıt olması.",
        },
        n: "Yedek, aynı kazada birlikte kaybolmayan kopyadır. Bu yüzden ayrı bir aygıtta durmalıdır.",
        i: "Hangi tek olay ikisini birden yok eder?",
      },
      {
        s: "Yanlışlıkla bir klasörü silip çöp kutusunu boşalttın. İlk ne yaparsın?",
        d: "Diske yeni bir şey yazmayı bırakırım",
        y: {
          "Aynı diske bir sürü program kurarım":
            "Kurulum, silinen verinin üzerine yazabilir.",
          "Diski biçimlendiririm":
            "Biçimlendirme kurtarmayı daha da zorlaştırır.",
          "Bilgisayarı birkaç kez yeniden başlatırım":
            "Her açılış diske yazar.",
        },
        n: "Silinen yer yalnız boş işaretlenir. Üzerine yazılmadıkça kurtarma şansı sürer; SSD’lerde bu süre daha kısadır.",
        i: "Boş işaretlenen yere sonra ne olur?",
      },
    ],
    cikti: [
      (r) => {
        const [h, s] = [pick(r, [100, 500, 2000]), int(r, 4, 12)];
        return {
          s: `Kopyalama en az kaç saniye sürer? 1 GB’ı 1000 MB say. ${YALNIZ}`,
          k: `Dosya = ${say((h * s) / 1000)} GB\nHız   = ${h} MB/s`,
          c: String(s),
          n: `${say((h * s) / 1000)} GB = ${h * s} MB; ${h * s} / ${h} = ${s} saniye. Gerçekte hız dalgalandığı için biraz uzar.`,
          i: "Önce GB’ı MB’a çevir.",
        };
      },
      (r) => {
        const b = pick(r, [40, 80, 100, 200, 400]);
        return {
          s: `İnternetten saniyede en çok kaç MB iner? ${YALNIZ}`,
          k: `Bağlantı = ${b} Mb/s\n1 bayt   = 8 bit`,
          c: say(b / 8),
          n: `Küçük b bittir: ${b} / 8 = ${say(b / 8)} MB/s.`,
          i: "Mb ile MB arasında 8 kat vardır.",
          t: [
            [String(b), "Bu saniyedeki megabit; soru megabayt istiyor."],
            [String(b * 8), "Çarpmak yerine bölmen gerekir."],
          ],
        };
      },
      (r) => {
        const [gun, kac] = [pick(r, [2, 4, 5]), pick(r, [50, 100, 200])];
        return {
          s: `Boş yer kaç günde dolar? ${YALNIZ}`,
          k: `Boş yer      = ${kac} GB\nGünlük video = ${gun} GB`,
          c: String(kac / gun),
          n: `${kac} / ${gun} = ${kac / gun} gün.`,
          i: "Her gün aynı miktar yazılıyor.",
          t: [[String(kac * gun), "Bölmek yerine çarptın."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Hangi sözcük hangi soruyu yanıtlar? SATA, NVMe ya da M.2 yaz.",
        k: "Kartın biçimi = ___\n600 MB/s sınırı olan yol = ___",
        a: [
          ["M.2", "m.2", "M2", "m2"],
          ["SATA", "sata"],
        ],
        c: "M.2, SATA",
        n: "M.2 biçimdir. SATA ve NVMe verinin nasıl taşındığını anlatır.",
        i: "Biri dokunup görebildiğin bir şeydir.",
        t: [[0, ["NVMe", "nvme"], "NVMe biçim değil, konuşma düzenidir."]],
      },
      (r) => {
        const n = pick(r, [2, 3, 4, 5]);
        return {
          s: "Bite çevir.",
          k: `${n} bayt = ___ bit`,
          a: [[String(n * 8)]],
          c: `${n * 8} bit`,
          n: `1 bayt 8 bittir; ${n} × 8 = ${n * 8}.`,
          i: "Bayt, bitten büyüktür.",
          t: [[0, [String(n * 10)], "Kat 10 değil 8’dir."]],
        };
      },
      {
        s: "Üreticinin 1 TB’ı kaç milyar bayttır?",
        k: "1 TB = ___ milyar bayt",
        a: [["1000", "1.000", "bin"]],
        c: "1000 milyar bayt",
        n: "Üretici tera için trilyon, yani 1000 milyar kullanır. Windows’un böleni daha büyük olduğu için ekranda 931 görünür.",
        i: "Tera, giganın bin katıdır.",
        t: [
          [
            0,
            ["1024", "1.024"],
            "1024 kat sayan Windows’tur; üretici 1000 kat sayar.",
          ],
        ],
      },
    ],
    kaynaklar: [NVME, M2],
  }),
);
