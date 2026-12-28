import {
  bolum,
  DDR,
  ders,
  dersler,
  GUC,
  M2,
  pick,
  tablo,
  YALNIZ,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("d04-uyum", {
    neden:
      "Parçaların her biri tek tek iyi olabilir ama birlikte çalışmayabilir. Uyumu kutuyu açmadan denetlersen iade ile uğraşmazsın.",
    nerede:
      "Bilgisayar toplarken, ikinci el parça alırken ve ekran kartı yükseltirken.",
    hedefler: [
      "Parça listesinde altı uyum denetimini sırayla yapmak",
      "Güç gereksinimini toplayıp pay bırakmak",
      "Uyumsuzluğun belirtisini önceden söylemek",
    ],
    on: ["d01-islemci", "d02-bellek", "d03-depolama"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum("Anakart kuralları koyar", [
        "Anakart, parçaların takıldığı ve birbirine bağlandığı karttır. İşlemcinin takıldığı yere soket denir. Soketin adı işlemcinin istediği adla aynı olmalıdır; benzemesi yetmez.",
        "Bu yüzden parça seçimi genellikle işlemci ve anakart çiftiyle başlar. Bellek türü, M.2 yuvası ve kart boyu onların ardından gelir.",
      ]),
      bolum(
        "Altı denetim",
        "Listeyi yukarıdan aşağı denetle. Bir satır tutmuyorsa sonrakine geçmeden değiştir.",
        tablo(
          ["Denetim", "Bakılan iki parça", "Tutmazsa"],
          ["Soket aynı mı?", "işlemci – anakart", "İşlemci yerine oturmaz"],
          ["Bellek türü aynı mı?", "bellek – anakart", "Modül yuvaya girmez"],
          ["Yuva ve yol var mı?", "SSD – anakart", "Disk görünmez"],
          ["Boy sığıyor mu?", "anakart, ekran kartı – kasa", "Kapak kapanmaz"],
          ["Güç yetiyor mu?", "hepsi – güç kaynağı", "Yük altında kapanır"],
          ["Görüntü birimi var mı?", "işlemci, ekran kartı", "Ekran boş kalır"],
        ),
      ),
      bolum("Gücü topla, üstüne pay bırak", [
        "Parçaların isteyebileceği en yüksek değerleri topla. İşlemci 65 W, ekran kartı 200 W, öteki parçalar 65 W ise toplam 330 W eder.",
        "Güç kaynağını tam 330 W seçme. Ani yükler ve ileride ekleyeceğin parça için pay bırak. 500 W’lık bir kaynak burada rahattır. Büyük kaynak daha çok elektrik harcatmaz: parçalar ne isterse onu çeker.",
      ]),
    ],
    ayrinti: [
      bolum("Watt yeter, ya uçlar?", [
        "Ekran kartı gücünün bir bölümünü ayrı kablolardan alır. Güç kaynağının wattı yetse bile kartın istediği uç yoksa kart çalışmaz.",
        "Uçları başka marka bir kaynağın kablosuyla değiştirme. Modüler kabloların kaynak tarafındaki dizilimi markadan markaya değişir ve parçayı yakabilir.",
      ]),
      bolum("Darboğaz ne demektir?", [
        "Bir iş, en yavaş kalan parçanın hızında ilerler. O işte bekleten parçaya darboğaz denir. Oyunda ekran kartı, çok sekmede bellek, dosya aramada depolama olabilir.",
        "Darboğaz bir bilgisayarın değil, bir işin özelliğidir. “Bu bilgisayarda darboğaz var mı?” yerine “hangi işte neyi bekliyorum?” diye sor.",
      ]),
      bolum("Laboratuvarda dene", [
        "Donanım laboratuvarında yedi parçayı seç. Uymayan çift hemen yazılır, güç toplamı hesaplanır ve açılışın hangi adımda duracağı gösterilir.",
        "Bilerek bozmayı dene: DDR5 belleği DDR4 anakarta seç, açılışın nerede durduğuna bak. Ürünler uydurmadır; soket, bellek türü ve boy kuralları gerçektir.",
      ]),
    ],
    terimler: [
      [
        "anakart",
        "motherboard",
        "Bütün parçaların takıldığı ve birbirine bağlandığı ana kart.",
      ],
      [
        "soket",
        "CPU socket",
        "Anakartta işlemcinin takıldığı yer; adı işlemcininkiyle aynı olmalıdır.",
      ],
      [
        "güç kaynağı",
        "power supply unit",
        "Priz gerilimini parçaların kullandığı düşük gerilimlere çeviren birim; kısaca PSU.",
      ],
      [
        "PCIe",
        "PCI Express",
        "Ekran kartı ve NVMe SSD gibi hızlı parçaların işlemciye bağlandığı yol.",
      ],
      ["darboğaz", "bottleneck", "Bir işte ötekileri bekleten en yavaş parça."],
    ],
    hatalar: [
      [
        "“Aynı marka, uyar” demek",
        "Aynı markanın nesilleri farklı soket kullanabilir.",
        "Soket adını iki ürünün sayfasında da harf harf karşılaştır.",
      ],
      [
        "Güç kaynağını toplam gereksinime eşit seçmek",
        "Ani yükte sınır aşılır ve bilgisayar birden kapanır.",
        "Toplamın belirgin biçimde üstünde, uçları yeten bir kaynak seç.",
      ],
      [
        "Ekran kartının uzunluğuna bakmamak",
        "Büyük kartlar 30 cm’yi aşar; küçük kasaya girmez.",
        "Kartın uzunluğunu kasanın sınırıyla karşılaştır.",
      ],
    ],
    gercek: [
      "Bilgisayar toplayan bir dükkân, siparişi onaylamadan önce bu denetimleri bir listeyle tek tek işaretler.",
      "İkinci el anakart alan kişi önce işlemcisinin soketini, sonra kartın desteklediği işlemciler listesini kontrol eder.",
    ],
    kavram: [
      {
        s: "İşlemci AM5, anakart AM4. İkisi de aynı marka. Ne olur?",
        d: "İşlemci sokete oturmaz",
        y: {
          "Çalışır ama yavaş kalır": "Oturmayan işlemci hiç çalışmaz.",
          "Sürücü kurunca çalışır": "Sorun yazılımda değil, takılacağı yerde.",
          "Yalnız ekran kartı çalışmaz":
            "İşlemci olmadan açılış ilk adımda durur.",
        },
        n: "Soket adı birebir aynı olmalıdır; marka ortaklığı yetmez.",
        i: "Denetimin ilk satırı neydi?",
      },
      {
        s: "330 W isteyen bilgisayara 650 W’lık kaynak taktın. Boşta prizden ne çeker?",
        d: "Parçaların o anda istediği kadarını, biraz da kayıp",
        y: {
          "Sürekli 650 W": "650 W verebileceği sınırdır, tükettiği değil.",
          "Sürekli 330 W": "330 W en yüksek gereksinimdir; boşta çok azı.",
          "Hiç güç çekmez": "Açık bilgisayar boşta da güç kullanır.",
        },
        n: "Etiketteki watt üst sınırdır. Çekilen güç parçaların o andaki gereksinimidir; dönüştürme sırasında bir bölümü ısı olur.",
        i: "Büyük bir musluktan az su akıtabilir misin?",
      },
      {
        s: "Oyunda ekran kartı %99, işlemci %40 dolu. Kareler az geliyor. Hangisi sınırlıyor?",
        d: "Ekran kartı",
        y: {
          İşlemci: "İşlemcinin boş yeri var, bekliyor.",
          Depolama: "Kare hesabı sürerken depolama az kullanılır.",
          "Güç kaynağı": "Güç yetmeseydi yavaşlamak yerine kapanma beklerdin.",
        },
        n: "Tamamen dolu olan parça ötekileri bekletir. Bu işte darboğaz ekran kartıdır; görüntü ayarını düşürmek işe yarar.",
        i: "Hangisinin boş yeri kalmamış?",
      },
    ],
    cikti: [
      (r) => {
        const [i, e, d] = [
          pick(r, [65, 95, 105]),
          pick(r, [120, 200, 320]),
          pick(r, [50, 60, 70]),
        ];
        return {
          s: `Parçalar en çok kaç watt isteyebilir? ${YALNIZ}`,
          k: `İşlemci      = ${i} W\nEkran kartı  = ${e} W\nÖtekiler     = ${d} W`,
          c: String(i + e + d),
          n: `${i} + ${e} + ${d} = ${i + e + d} W. Kaynağı bunun üstünde, pay bırakarak seçersin.`,
          i: "Üçünü topla.",
          t: [[String(i + e), "Öteki parçaları unuttun."]],
        };
      },
      (r) => {
        const [g, y] = [pick(r, [500, 600, 750]), pick(r, [60, 70, 80])];
        return {
          s: `Kaynağın yüzde ${y} dolması için parçalar en çok kaç watt isteyebilir? ${YALNIZ}`,
          k: `Güç kaynağı = ${g} W\nHedef       = yüzde ${y}`,
          c: String((g * y) / 100),
          n: `${g} × ${y} / 100 = ${(g * y) / 100} W. Kalan ${g - (g * y) / 100} W paydır.`,
          i: "Yüzdeyi yüze bölüp çarp.",
          t: [
            [
              String(g - (g * y) / 100),
              "Bu kalan pay; soru dolu bölümü soruyor.",
            ],
          ],
        };
      },
      (r) => {
        const [k, e] = [pick(r, [280, 330, 380]), pick(r, [245, 265, 270])];
        return {
          s: `Kartın ucunda kaç mm boşluk kalır? ${YALNIZ}`,
          k: `Kasanın aldığı kart = ${k} mm\nEkran kartı         = ${e} mm`,
          c: String(k - e),
          n: `${k} − ${e} = ${k - e} mm. Güç kablosunun bükülmesi için de yer gerekir; ucu ucuna seçme.`,
          i: "Büyükten küçüğü çıkar.",
          t: [[String(k + e), "Uzunlukları toplamak yerine çıkar."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Uyan parçaları seçmek için listeyi tamamla.",
        k: "Anakart : soket AM4, bellek DDR4\nİşlemci : soket ___\nBellek  : ___",
        a: [
          ["AM4", "am4"],
          ["DDR4", "ddr4"],
        ],
        c: "AM4, DDR4",
        n: "Soketi de bellek türünü de anakart belirler; adlar birebir aynı olur.",
        i: "Yanıtlar ilk satırda duruyor.",
        t: [
          [0, ["AM5", "am5"], "AM5 başka bir sokettir; AM4’e oturmaz."],
          [1, ["DDR5", "ddr5"], "DDR5’in çentiği başka yerdedir."],
        ],
      },
      (r) => {
        const [i, e] = [pick(r, [65, 105]), pick(r, [200, 320])];
        return {
          s: "Güç toplamını tamamla.",
          k: `${i} W + ${e} W + 50 W = ___ W`,
          a: [[String(i + e + 50)]],
          c: `${i + e + 50} W`,
          n: `Toplam ${i + e + 50} W. Kaynağın wattı bundan belirgin biçimde büyük olmalıdır.`,
          i: "Son 50 W anakart, fan ve USB aygıtları içindir.",
          t: [[0, [String(i + e)], "Son 50 W’ı da ekle."]],
        };
      },
      {
        s: "Hangi parçaya bakılır? Eksik adı yaz.",
        k: "Ekran kartı sığar mı? -> ekran kartı ve ___\nGüç yeter mi?         -> bütün parçalar ve ___",
        a: [
          ["kasa", "Kasa"],
          ["güç kaynağı", "Güç kaynağı", "PSU", "psu"],
        ],
        c: "kasa, güç kaynağı",
        n: "Boy kasayla, watt güç kaynağıyla karşılaştırılır.",
        i: "Kart nerenin içine giriyor?",
        t: [
          [
            0,
            ["anakart", "Anakart"],
            "Anakart yuvayı verir; uzunluğu kasa sınırlar.",
          ],
        ],
      },
    ],
    kaynaklar: [GUC, DDR, M2],
  }),
);
