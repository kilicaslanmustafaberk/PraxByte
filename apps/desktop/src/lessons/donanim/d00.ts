import {
  ACILIS,
  bolum,
  ders,
  dersler,
  int,
  pick,
  SAAT,
  tablo,
  YALNIZ,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("d00-parcalar", {
    neden:
      "Yavaşlayan ya da bozulan bir bilgisayarda doğru parçaya bakabilmek için önce hangi parçanın hangi işi yaptığını bilmen gerekir.",
    nerede:
      "Bilgisayar alırken, parça yükseltirken, bir programın sistem gereksinimini okurken ve arıza ararken.",
    hedefler: [
      "Yedi temel parçayı ve görevini tanımak",
      "Bir program açılırken verinin izlediği yolu anlatmak",
      "Geçici bellek ile kalıcı depolamayı ayırmak",
    ],
    on: [],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum("Bilgisayar yedi parçanın iş bölümüdür", [
        "Masaüstü, dizüstü, telefon: hepsi aynı işleri yapan parçalardan oluşur. Biri hesaplar, biri geçici olarak tutar, biri kalıcı olarak saklar, biri görüntüyü hazırlar.",
        "Dizüstünde ve telefonda bu parçaların çoğu tek karta lehimlidir; masaüstünde ayrı ayrı takılır. Görevleri değişmez.",
      ]),
      bolum(
        "Hangi parça ne yapar?",
        "Tabloyu ezberleme. Her satırı “bu olmasaydı ne eksik kalırdı?” diye oku.",
        tablo(
          ["Parça", "Görevi", "Olmasaydı"],
          [
            "İşlemci (CPU)",
            "Programların komutlarını yürütür",
            "Hiçbir hesap yapılamazdı",
          ],
          [
            "Bellek (RAM)",
            "Çalışan programların verisini tutar",
            "İşlemcinin çalışacağı yer olmazdı",
          ],
          [
            "Depolama (SSD, sabit disk)",
            "Dosyaları elektrik yokken de saklar",
            "Kapatınca her şey giderdi",
          ],
          ["Ekran kartı (GPU)", "Görüntüyü hesaplar", "Ekran boş kalırdı"],
          ["Anakart", "Parçaları birbirine bağlar", "Parçalar konuşamazdı"],
          [
            "Güç kaynağı (PSU)",
            "Priz gerilimini parçalara uygun hâle getirir",
            "Hiçbiri çalışmazdı",
          ],
          [
            "Kasa ve soğutma",
            "Parçaları taşır, ısıyı dışarı atar",
            "Parçalar ısınıp yavaşlardı",
          ],
        ),
      ),
      bolum("Bir program açılırken ne olur?", [
        "Simgeye çift tıkladın. Program dosyası depolamadan okunup belleğe kopyalanır. İşlemci komutları bellekten alıp yürütür. Çıkan görüntüyü ekran kartı hazırlar.",
        "Yazdığın metin kaydedene kadar yalnız bellektedir. “Kaydet” dediğinde depolamaya yazılır. Elektrik kesilince kaydetmediğin metnin gitmesi bundandır.",
      ]),
    ],
    ayrinti: [
      bolum("Mutfak benzetmesi ve sınırı", [
        "Depolama kiler, bellek tezgâh, işlemci aşçıdır. Malzeme kilerden tezgâha gelmeden pişmez; tezgâh küçükse aşçı durmadan kilere gider.",
        "Benzetme bir yerde biter: kilerden aldığın malzeme kilerde azalır, dosya ise belleğe kopyalanır, depolamadaki aslı yerinde kalır.",
      ]),
      bolum("Donanım, yazılım ve sürücü", [
        "Dokunabildiğin parçalar donanımdır. İşlemciye ne yapacağını söyleyen programlar yazılımdır.",
        "İşletim sisteminin bir parçayla konuşmasını sağlayan küçük programa sürücü denir. Sağlam bir yazıcının “bulunamadı” görünmesi çoğu zaman eksik sürücüdendir.",
      ]),
      bolum("Ekran kartı her bilgisayarda ayrı mıdır?", [
        "Hayır. Pek çok işlemcinin içinde bir görüntü birimi vardır; yazı, tarayıcı ve video için yeter. Ayrı ekran kartı oyun, üç boyutlu çizim ve bazı hesaplar içindir.",
        "Görüntü birimi olmayan işlemciler de satılır. Böyle bir işlemciyle ayrı kart takmazsan bilgisayar çalışır ama ekrana görüntü gelmez.",
      ]),
    ],
    terimler: [
      ["donanım", "hardware", "Bilgisayarın dokunabildiğin parçaları."],
      [
        "işlemci",
        "central processing unit",
        "Program komutlarını sırayla yürüten parça; kısaca CPU.",
      ],
      [
        "bellek",
        "random-access memory",
        "Çalışan programların verisini tutan, elektrik kesilince boşalan yer; kısaca RAM.",
      ],
      [
        "ekran kartı",
        "graphics processing unit",
        "Görüntüyü hesaplayan birim; kısaca GPU.",
      ],
      [
        "sürücü",
        "device driver",
        "İşletim sisteminin bir donanım parçasıyla konuşmasını sağlayan program.",
      ],
    ],
    hatalar: [
      [
        "“Bilgisayarımda 512 GB bellek var” demek",
        "512 GB çoğunlukla depolamadır. Bellek (RAM) 8, 16 ya da 32 GB gibi çok daha küçük olur.",
        "İki sayıyı ayrı söyle: 16 GB bellek, 512 GB depolama.",
      ],
      [
        "Kasanın tamamına “CPU” demek",
        "CPU yalnız işlemcidir; kasada başka altı parça daha vardır.",
        "Kutunun adına kasa, içindeki hesap birimine işlemci de.",
      ],
      [
        "Yavaşlayan bilgisayara hemen yeni işlemci almak",
        "Darboğaz bellek, depolama ya da ısı da olabilir.",
        "Önce Görev Yöneticisi’nde hangi parçanın dolduğuna bak.",
      ],
    ],
    gercek: [
      "Bir oyunun sayfasındaki sistem gereksinimi bu parçaları tek tek sayar: işlemci, bellek, ekran kartı ve boş depolama.",
      "Destek görevlisi ilk konuşmada “kaydetmiş miydin?” diye sorar: yanıt, verinin bellekte mi depolamada mı kaldığını söyler.",
    ],
    kavram: [
      {
        s: "Yazdığın metni kaydetmeden elektrik kesildi. Metin neden gitti?",
        d: "Yalnız bellekteydi; bellek elektrik kesilince boşalır",
        y: {
          "İşlemci bozulduğu için":
            "Elektrik kesilmesi işlemciyi silmez; işlemci zaten dosya saklamaz.",
          "Depolama elektrik kesilince silindiği için":
            "Depolama elektriksiz de saklar; metin oraya hiç yazılmamıştı.",
          "Ekran kartı görüntüyü sildiği için":
            "Ekran kartı yalnız gösterir, metnin aslını tutmaz.",
        },
        n: "Kaydet, veriyi bellekten depolamaya yazar. Kaydedilmeyen metin yalnız geçici bellektedir.",
        i: "Hangi parça elektrik olmadan da saklar?",
      },
      {
        s: "Bir program açılırken ilk hangi yol izlenir?",
        d: "Depolamadan belleğe",
        y: {
          "Bellekten depolamaya": "Bu yön kaydetmenin yönüdür.",
          "Ekran kartından işlemciye": "Program dosyası ekran kartında durmaz.",
          "İşlemciden güç kaynağına": "Güç kaynağı veri taşımaz.",
        },
        n: "Program dosyası depolamada durur. Çalışabilmesi için önce belleğe kopyalanır, sonra işlemci onu bellekten okur.",
        i: "Program kapalıyken dosyası nerede duruyor?",
      },
      {
        s: "Bilgisayarda ayrı ekran kartı yok ama görüntü geliyor. Nasıl olur?",
        d: "İşlemcinin içinde görüntü birimi vardır",
        y: {
          "Görüntüyü bellek hesaplar": "Bellek hesap yapmaz, veri tutar.",
          "Ekran görüntüyü kendisi üretir":
            "Ekran gelen görüntüyü gösterir, hesaplamaz.",
          "Bu olanaksızdır": "Çoğu dizüstü tam olarak böyle çalışır.",
        },
        n: "Pek çok işlemcide yerleşik görüntü birimi bulunur. Ayrı kart, daha ağır işler için gerekir.",
        i: "Dizüstülerin çoğunda ayrı kart yoktur.",
      },
    ],
    cikti: [
      (r) => {
        const [ram, disk] = [pick(r, [8, 16, 32]), pick(r, [256, 512, 1000])];
        return {
          s: `Bu bilgisayarda çalışan programlara kaç GB yer vardır? ${YALNIZ}`,
          k: `İşlemci   = 8 çekirdek\nBellek    = ${ram} GB\nDepolama  = ${disk} GB`,
          c: String(ram),
          n: `Çalışan programlar bellekte durur: ${ram} GB. ${disk} GB dosyaların saklandığı yerdir.`,
          i: "Programlar çalışırken hangi parçada durur?",
          t: [[String(disk), "Bu depolama; dosyalar orada saklanır."]],
        };
      },
      (r) => {
        const [bos, dosya, adet] = [
          pick(r, [40, 60, 80]),
          pick(r, [2, 4, 5]),
          int(r, 3, 6),
        ];
        return {
          s: `Dosyalar kopyalanınca depolamada kaç GB boş kalır? ${YALNIZ}`,
          k: `Boş yer     = ${bos} GB\nBir dosya   = ${dosya} GB\nDosya sayısı = ${adet}`,
          c: String(bos - dosya * adet),
          n: `${adet} × ${dosya} = ${adet * dosya} GB yazılır; ${bos} − ${adet * dosya} = ${bos - dosya * adet} GB kalır.`,
          i: "Önce toplam kaç GB yazılacağını bul.",
          t: [[String(bos - dosya), "Yalnız bir dosyayı düştün."]],
        };
      },
      (r) => {
        const [a, b, c] = [int(r, 2, 4), int(r, 1, 3), int(r, 1, 2)];
        const ram = pick(r, [16, 32]);
        return {
          s: `Bellekte kaç GB boş kalır? ${YALNIZ}`,
          k: `Bellek          = ${ram} GB\nİşletim sistemi = ${a} GB\nTarayıcı        = ${b} GB\nOyun            = ${c} GB`,
          c: String(ram - a - b - c),
          n: `Üçünün toplamı ${a + b + c} GB; ${ram} − ${a + b + c} = ${ram - a - b - c} GB.`,
          i: "İşletim sistemi de bellek kullanır.",
          t: [[String(ram - b - c), "İşletim sisteminin payını unuttun."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Program açılırken izlenen yolu tamamla. Parçanın kısa ya da uzun adını yazabilirsin.",
        k: "depolama -> ___ -> işlemci",
        a: [["bellek", "Bellek", "RAM", "ram"]],
        c: "depolama -> bellek -> işlemci",
        n: "İşlemci komutları depolamadan değil bellekten alır.",
        i: "Çalışan programların durduğu yer.",
        t: [
          [
            0,
            ["anakart", "Anakart"],
            "Anakart yolu sağlar ama programı tutmaz.",
          ],
        ],
      },
      {
        s: "Görevine göre parçanın adını yaz.",
        k: "Komutları yürütür = ___\nDosyaları elektriksiz de saklar = ___",
        a: [
          ["işlemci", "İşlemci", "CPU", "cpu"],
          ["depolama", "Depolama", "SSD", "ssd", "disk", "Disk", "sabit disk"],
        ],
        c: "işlemci, depolama",
        n: "Yürütmek işlemcinin, kalıcı saklamak depolamanın işidir.",
        i: "İkinci satırda “elektriksiz” sözcüğüne dikkat et.",
        t: [
          [
            1,
            ["bellek", "Bellek", "RAM", "ram"],
            "Bellek elektrik kesilince boşalır.",
          ],
        ],
      },
      {
        s: "Kaydetmenin yönünü yaz.",
        k: "Aç     : depolama -> bellek\nKaydet : bellek -> ___",
        a: [["depolama", "Depolama", "SSD", "ssd", "disk", "Disk"]],
        c: "bellek -> depolama",
        n: "Kaydetmek, geçici bellekteki veriyi kalıcı yere yazmaktır; açmanın tersidir.",
        i: "Veri kapatınca kaybolmayacağı yere gitmeli.",
      },
    ],
    kaynaklar: [SAAT, ACILIS],
  }),
);
