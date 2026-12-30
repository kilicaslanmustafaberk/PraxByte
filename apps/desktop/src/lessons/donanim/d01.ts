import {
  bolum,
  ders,
  dersler,
  int,
  pick,
  SAAT,
  say,
  tablo,
  YALNIZ,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("d01-islemci", {
    neden:
      "İşlemci kutusundaki sayılar yan yana yazılır ama aynı şeyi ölçmez. Hangisinin senin işine yaradığını bilmezsen gereksiz para verirsin.",
    nerede:
      "İşlemci karşılaştırırken, “program neden tek çekirdeği dolduruyor” diye bakarken ve ısınma sorununu anlarken.",
    hedefler: [
      "Çekirdek, iş parçacığı ve saat hızını ayırmak",
      "Saat hızından saniyedeki çevrim sayısını bulmak",
      "Çekirdek artınca her programın hızlanmadığını açıklamak",
    ],
    on: ["d00-parcalar"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum("İşlemci tek bir döngüyü durmadan yineler", [
        "Bellekten sıradaki komutu al, ne istediğini çöz, yap. İşlemci bütün gün bunu yineler. “İki sayıyı topla” ya da “şu adresteki değeri getir” gibi küçük komutlardır bunlar.",
        "Assembly eğitiminde bu komutları tek tek yazarsın. Python, C++ ve JavaScript’le yazdıkların da sonunda bu komutlarla yürütülür.",
      ]),
      bolum(
        "Üç sayı, üç ayrı anlam",
        "Bir işlemcinin tanıtımında şunları görürsün:",
        tablo(
          ["Yazan", "Anlamı", "Neyi etkiler?"],
          [
            "8 çekirdek",
            "Aynı anda komut yürüten 8 ayrı birim",
            "Aynı anda yapılan iş sayısını",
          ],
          [
            "16 iş parçacığı",
            "İşletim sisteminin gördüğü iş yeri sayısı",
            "Çekirdeğin boş kalan bölümlerinin kullanılmasını",
          ],
          [
            "4 GHz",
            "Saniyede 4 milyar saat çevrimi",
            "Tek bir işin ne kadar hızlı ilerlediğini",
          ],
        ),
      ),
      bolum("Çevrim ile komut aynı şey değildir", [
        "Saat, çekirdeğin adım atma temposudur. 1 GHz saniyede bir milyar çevrimdir. Bir komut birkaç çevrim sürebilir; yeni çekirdekler bir çevrimde birden çok komutu da bitirebilir.",
        "Bu yüzden 4 GHz’lik eski bir işlemci, 3 GHz’lik yeni bir işlemciden yavaş kalabilir. GHz’i yalnız aynı nesildeki modeller arasında karşılaştır.",
      ]),
    ],
    ayrinti: [
      bolum("Çekirdek iki katına çıkınca hız da çıkar mı?", [
        "Yalnız iş bölünebiliyorsa. Dört fotoğrafı küçültmek dört çekirdeğe dağılır. Sonucu bir öncekine bağlı bir hesap dağılmaz; tek çekirdekte sırayla yürür.",
        "Sekiz iş parçacıklı bir işlemcide böyle bir program Görev Yöneticisi’nde yaklaşık yüzde 12 görünür: sekizde biri dolu, kalanı bekliyordur.",
      ]),
      bolum("Önbellek: işlemcinin cebi", [
        "Bellek işlemciye göre yavaştır. İşlemci, sık kullandığı veriyi kendi içindeki küçük ve hızlı önbellekte tutar. Aradığı veri oradaysa belleği beklemez.",
        "Önbellek katmanlıdır: L1 en küçük ve en hızlı, L3 en büyük ve bunların en yavaşıdır.",
      ]),
      bolum("Isı neden hızı düşürür?", [
        "Çalışan her çevrim ısı üretir. Soğutma yetmezse işlemci önce saat hızını düşürür; yine yetmezse zarar görmemek için bilgisayarı kapatır.",
        "“Yeni açınca hızlı, on dakika sonra yavaş” belirtisi çoğu zaman tozlu bir soğutucudur.",
      ]),
    ],
    terimler: [
      [
        "çekirdek",
        "core",
        "İşlemcinin, komutları tek başına yürütebilen her bir birimi.",
      ],
      [
        "iş parçacığı",
        "hardware thread",
        "İşletim sisteminin bir çekirdekte gördüğü iş yeri; bazı çekirdeklerde iki tane vardır.",
      ],
      [
        "saat hızı",
        "clock speed",
        "Çekirdeğin saniyedeki çevrim sayısı; GHz ile yazılır.",
      ],
      [
        "önbellek",
        "CPU cache",
        "İşlemcinin içindeki, sık kullanılan veriyi tutan küçük ve hızlı bellek.",
      ],
      [
        "ısıl kısma",
        "thermal throttling",
        "Isınan işlemcinin kendini korumak için saat hızını düşürmesi.",
      ],
    ],
    hatalar: [
      [
        "Yalnız GHz’e bakıp işlemci seçmek",
        "Farklı nesiller bir çevrimde farklı miktarda iş yapar.",
        "Aynı işi yapan ölçüm sonuçlarını karşılaştır; GHz’i aynı nesil içinde kullan.",
      ],
      [
        "“8 çekirdek, 4 GHz; öyleyse 32 GHz” demek",
        "Çekirdeklerin saat hızı toplanmaz; her biri 4 GHz çalışır.",
        "Çekirdek sayısını ve hızı ayrı ayrı oku.",
      ],
      [
        "İşlemci yüzde 12 doluysa sorun başka yerdedir demek",
        "Sekiz iş parçacığından biri tamamen dolu olabilir.",
        "Görev Yöneticisi’nde çekirdekleri ayrı ayrı göster.",
      ],
    ],
    gercek: [
      "Video dönüştürme görüntüyü parçalara böler ve bütün çekirdekleri doldurur; çekirdek sayısı burada işe yarar.",
      "Tek akışlı eski bir muhasebe programı, 16 çekirdekli sunucuda da tek çekirdeğin hızıyla çalışır.",
    ],
    kavram: [
      {
        s: "Programın yalnız tek iş parçacığı kullanıyor. Hangisi onu daha çok hızlandırır?",
        d: "Aynı nesilden, tek çekirdeği daha hızlı işlemci",
        y: {
          "Çekirdek sayısını iki katına çıkarmak":
            "Tek iş parçacığı ek çekirdekleri kullanamaz.",
          "Daha büyük depolama almak": "Depolama hesabı hızlandırmaz.",
          "Daha büyük güç kaynağı takmak":
            "Yeterli güç varken fazlası hız vermez.",
        },
        n: "Bölünmeyen iş tek çekirdekte sırayla yürür; süreyi o çekirdeğin hızı belirler.",
        i: "İş kaç çekirdeğe dağılıyor?",
      },
      {
        s: "4 GHz’lik eski işlemci, 3 GHz’lik yenisinden yavaş çıktı. Neden olabilir?",
        d: "Yenisi bir çevrimde daha çok iş bitiriyor",
        y: {
          "GHz büyüdükçe işlemci yavaşlar":
            "Aynı nesilde büyük GHz daha hızlıdır.",
          "3 GHz saniyede daha çok çevrimdir":
            "3 milyar, 4 milyardan küçüktür.",
          "Ölçüm mutlaka yanlıştır":
            "GHz tek başına hız değildir; bu sonuç olağandır.",
        },
        n: "Hız, çevrim sayısı ile çevrim başına yapılan işin çarpımıdır. Nesil değişince ikincisi değişir.",
        i: "Çevrim ile komut aynı şey miydi?",
      },
      {
        s: "Bilgisayar açılınca hızlı, ağır işte on dakika sonra yavaşlıyor. İlk neye bakarsın?",
        d: "Sıcaklığa ve soğutucuya",
        y: {
          "Klavye sürücüsüne": "Klavye hesap hızını etkilemez.",
          "Ekranın boyutuna": "Ekran boyutu on dakikada değişmez.",
          "Depolamanın boş yerine":
            "Boş yer yükle ve süreyle birlikte böyle değişmez.",
        },
        n: "Zamanla ve yükle gelen yavaşlama ısının işaretidir: işlemci kendini korumak için saat hızını düşürür.",
        i: "On dakikada ne birikir?",
      },
    ],
    cikti: [
      (r) => {
        const g = pick(r, [2, 2.5, 3, 3.5, 4]);
        return {
          s: `Bir çekirdek saniyede kaç milyar çevrim yapar? ${YALNIZ}`,
          k: `Saat hızı = ${say(g)} GHz\nÇekirdek  = 6`,
          c: say(g),
          n: `1 GHz saniyede bir milyar çevrimdir; her çekirdek ${say(g)} milyar çevrim yapar. Çekirdekler toplanmaz.`,
          i: "Giga, milyar demektir.",
          t: [[say(g * 6), "Çekirdeklerin saat hızı toplanmaz."]],
        };
      },
      (r) => {
        const [cek, dk] = [pick(r, [2, 4, 8]), int(r, 2, 5)];
        return {
          s: `Bütünüyle bölünebilen iş bütün çekirdeklerle en az kaç dakika sürer? ${YALNIZ}`,
          k: `Tek çekirdekte süre = ${cek * dk} dakika\nÇekirdek sayısı     = ${cek}`,
          c: String(dk),
          n: `İş eşit bölünürse ${cek * dk} / ${cek} = ${dk} dakika. Bu en iyi durumdur; gerçekte bölme ve birleştirme de zaman alır.`,
          i: "İşi çekirdeklere eşit paylaştır.",
          t: [
            [String(cek * dk), "Bu tek çekirdekteki süre; iş bölünebiliyor."],
          ],
        };
      },
      (r) => {
        const p = pick(r, [4, 5, 10, 20]);
        return {
          s: `Bir iş parçacığını tamamen dolduran program toplamda yüzde kaç görünür? ${YALNIZ}`,
          k: `İş parçacığı sayısı = ${p}\nDolu olan           = 1`,
          c: String(100 / p),
          n: `Toplam yüzde 100, ${p} yere bölünür: 100 / ${p} = ${100 / p}.`,
          i: "Görev Yöneticisi’nin toplamı bütün iş parçacıklarının ortalamasıdır.",
          t: [["100", "Yalnız bir iş parçacığı dolu; ötekiler boş."]],
        };
      },
    ],
    bosluk: [
      {
        s: "İşlemcinin durmadan yinelediği üç adımı tamamla.",
        k: "komutu al -> çöz -> ___",
        a: [["yürüt", "yap", "çalıştır", "uygula"]],
        c: "komutu al -> çöz -> yürüt",
        n: "Al, çöz, yürüt: her program bu döngüyle ilerler.",
        i: "Ne istendiği anlaşıldı; sıra işi yapmakta.",
      },
      (r) => {
        const g = pick(r, [2, 3, 4, 5]);
        return {
          s: "MHz’e çevir.",
          k: `${g} GHz = ___ MHz`,
          a: [[String(g * 1000), `${g}.000`]],
          c: `${g * 1000} MHz`,
          n: `1 GHz = 1000 MHz; ${g} × 1000 = ${g * 1000}.`,
          i: "Giga, megadan bin kat büyüktür.",
          t: [[0, [String(g * 100)], "Aradaki kat 100 değil 1000."]],
        };
      },
      {
        s: "Önbellekleri hızlıdan yavaşa sırala.",
        k: "L1, ___, L3, bellek",
        a: [["L2", "l2"]],
        c: "L1, L2, L3, bellek",
        n: "Sayı büyüdükçe önbellek büyür ve yavaşlar; bellek hepsinden büyük ve yavaştır.",
        i: "Eksik olan ortadaki katman.",
      },
    ],
    kaynaklar: [SAAT],
  }),
);
