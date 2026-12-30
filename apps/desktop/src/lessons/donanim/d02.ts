import {
  bolum,
  DDR,
  ders,
  dersler,
  int,
  pick,
  SAAT,
  tablo,
  YALNIZ,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("d02-bellek", {
    neden:
      "“Bilgisayar çok yavaşladı” yakınmasının sık bir nedeni belleğin dolmasıdır. Dolduğunu görebilir ve doğru modülü seçebilirsen sorunu ucuza çözersin.",
    nerede:
      "Açık sekme sayısı artınca, bellek yükseltirken ve bir programın ne kadar yer istediğine bakarken.",
    hedefler: [
      "Belleğin neden geçici olduğunu açıklamak",
      "Bellek dolunca neden yavaşlandığını anlatmak",
      "Anakarta uygun bellek türünü seçmek",
    ],
    on: ["d00-parcalar"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum("İşlemcinin çalışma masası", [
        "İşlemci, depolamadaki dosya üzerinde doğrudan çalışmaz. Önce belleğe alınır. Bellek numaralı kutulardan oluşur; her kutunun bir adresi vardır ve işlemci istediği adrese doğrudan gider.",
        "Kutulardaki değer elektrikle tutulur. Güç kesilince silinir. Bu bir kusur değil, hızın karşılığıdır.",
      ]),
      bolum(
        "Hız büyüdükçe yer küçülür",
        "Hem çok hızlı hem çok büyük hem ucuz bir bellek yoktur. Bu yüzden katman katman kullanılır:",
        tablo(
          ["Katman", "Alışılmış büyüklük", "Elektrik kesilince"],
          ["Yazmaç (işlemcinin içinde)", "birkaç yüz bayt", "silinir"],
          ["Önbellek (işlemcinin içinde)", "birkaç MB – onlarca MB", "silinir"],
          ["Bellek (RAM)", "8–64 GB", "silinir"],
          ["SSD", "256 GB – 4 TB", "kalır"],
        ),
      ),
      bolum("Bellek dolunca ne olur?", [
        "İşletim sistemi, bir süredir kullanılmayan veriyi depolamadaki bir dosyaya taşır ve yer açar. O veri gerektiğinde geri okur. Buna sayfalama denir.",
        "Program kapanmaz ama her geri okuma belleğe göre çok yavaştır. Sekmeler arasında geçerken saniyelerce beklemen bundandır.",
      ]),
    ],
    ayrinti: [
      bolum("DDR4 ile DDR5 birbirinin yerine geçmez", [
        "Bellek modülleri nesil nesil çıkar. Alt kenardaki çentik her nesilde başka yerdedir; yanlış modül yuvaya girmez. Zorlamak yuvayı kırar.",
        "Hangi neslin takılacağını anakart belirler. Almadan önce anakartın kılavuzuna bak.",
      ]),
      bolum("Bir büyük mü, iki küçük mü?", [
        "Masaüstü anakartların çoğu belleği iki kanaldan okuyabilir. 1 × 16 GB yerine 2 × 8 GB takmak iki kanalı da kullandırır ve aynı anda taşınan veriyi artırır.",
        "Modülleri kılavuzun gösterdiği yuvalara tak; genellikle yan yana değil, bir atlayarak durur. Farklı hızda iki modül takarsan ikisi de yavaş olanın hızında çalışır.",
      ]),
      bolum("Boş bellek israf mıdır?", [
        "Windows, boş belleği yakında gerekebilecek dosyaları hazır tutmak için kullanır ve bir program isteyince hemen bırakır. Bu yüzden “kullanılan” sayısının yarıyı geçmesi tek başına sorun değildir.",
        "Sorun belirtisi, kullanılabilir belleğin sürekli çok az kalması ve depolamanın bu sırada durmadan çalışmasıdır.",
      ]),
    ],
    terimler: [
      [
        "uçucu bellek",
        "volatile memory",
        "Elektrik kesilince içeriğini kaybeden bellek.",
      ],
      [
        "adres",
        "memory address",
        "Bellekteki bir kutunun numarası; işlemci veriyi bununla bulur.",
      ],
      [
        "sayfalama",
        "paging",
        "Bellekte yer açmak için kullanılmayan verinin depolamaya taşınması.",
      ],
      [
        "bellek modülü",
        "memory module",
        "Anakarttaki yuvaya takılan, üzerinde bellek yongaları olan kart.",
      ],
      [
        "çift kanal",
        "dual channel",
        "Belleğin iki yoldan birden okunup yazılması.",
      ],
    ],
    hatalar: [
      [
        "DDR5 modülü “yeni olduğu için” DDR4 anakarta almak",
        "Çentik ve gerilim farklıdır; modül yuvaya girmez.",
        "Türü anakart belirler: DDR4 anakarta DDR4 al.",
      ],
      [
        "Yavaşlığı gidermek için “RAM temizleyici” kurmak",
        "Boşaltılan veri hemen yeniden okunur; bilgisayar daha çok bekler.",
        "Gereksiz programları kapat ya da belleği büyüt.",
      ],
      [
        "Belleği artırınca her şeyin hızlanacağını sanmak",
        "Bellek dolmuyorsa fazlası boş durur.",
        "Önce ağır kullanımda ne kadar dolduğuna bak.",
      ],
    ],
    gercek: [
      "Kırk sekme açan bir öğrenci, 8 GB’lık dizüstünü 16 GB’a çıkarınca sekmeler arasındaki beklemeden kurtulur; işlemci aynı kalmıştır.",
      "Fotoğraf düzenleyen kişi, 60 megapiksellik dosyalar bellekte açık hâlleriyle durduğu için bellek boyutuna işlemciden çok önem verir.",
    ],
    kavram: [
      {
        s: "Bellek doldu ama programlar kapanmadı, yalnız çok yavaşladı. Ne oldu?",
        d: "Kullanılmayan veri depolamaya taşındı",
        y: {
          "İşlemci çekirdekleri kapandı": "Bellek dolunca çekirdek kapanmaz.",
          "Bellek kendini büyüttü": "Modülün büyüklüğü değişmez.",
          "Ekran kartı belleği sildi": "Ekran kartı ana belleği silmez.",
        },
        n: "Sayfalama yer açar; ama depolamadan geri okumak bellekten okumaktan çok yavaştır.",
        i: "Yer açmak için veri nereye gidebilir?",
      },
      {
        s: "Anakartın kılavuzunda DDR4 yazıyor. Hangi modülü alırsın?",
        d: "DDR4",
        y: {
          "DDR5, çünkü daha yeni": "Çentiği farklıdır, yuvaya girmez.",
          "DDR3, çünkü daha ucuz": "O da başka nesildir ve girmez.",
          "Hangisi olursa": "Nesiller birbirinin yuvasına takılmaz.",
        },
        n: "Bellek neslini anakart belirler. Boyut ve hız ondan sonra seçilir.",
        i: "Yuva kimin üzerinde?",
      },
      {
        s: "3200 ve 2666 hızında iki DDR4 modülü birlikte taktın. Ne beklersin?",
        d: "İkisi de 2666 hızında çalışır",
        y: {
          "Toplanır, 5866 olur": "Hızlar toplanmaz.",
          "İkisi de 3200 çalışır":
            "Yavaş modül o hızı desteklemeyebilir; sistem güvenli olanı seçer.",
          "Her biri kendi hızında çalışır":
            "Modüller ortak bir hızda çalıştırılır.",
        },
        n: "Bellekler ortak hızda çalışır; ortak hız yavaş modülünkidir.",
        i: "İkisinin de yapabildiği hız hangisi?",
      },
    ],
    cikti: [
      (r) => {
        const [n, b] = [pick(r, [2, 4]), pick(r, [4, 8, 16])];
        return {
          s: `Toplam bellek kaç GB? ${YALNIZ}`,
          k: `Modül sayısı = ${n}\nBir modül    = ${b} GB`,
          c: String(n * b),
          n: `${n} × ${b} = ${n * b} GB. Kutuda çoğunlukla “${n} × ${b} GB” diye yazar.`,
          i: "Modülleri topla.",
          t: [[String(b), "Bu tek modülün boyutu."]],
        };
      },
      (r) => {
        const [ram, sis, sekme] = [
          pick(r, [8, 16]),
          pick(r, [3, 4]),
          pick(r, [200, 250, 500]),
        ];
        const n = Math.floor(((ram - sis) * 1000) / sekme);
        return {
          s: `Depolamaya taşma başlamadan en çok kaç sekme sığar? 1 GB’ı 1000 MB say. ${YALNIZ}`,
          k: `Bellek               = ${ram} GB\nSistem ve programlar = ${sis} GB\nBir sekme            = ${sekme} MB`,
          c: String(n),
          n: `Sekmelere ${ram - sis} GB, yani ${(ram - sis) * 1000} MB kalır. ${(ram - sis) * 1000} / ${sekme} = ${n}.`,
          i: "Önce sistemin payını düş, sonra MB’a çevir.",
          t: [
            [
              String(Math.floor((ram * 1000) / sekme)),
              "Sistemin kullandığı payı düşmedin.",
            ],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 5, 7), int(r, 2, 3)];
        const kul = a + b + 3;
        return {
          s: `8 GB bellekte kaç GB veri depolamaya taşınmak zorunda kalır? ${YALNIZ}`,
          k: `Bellek   = 8 GB\nSistem   = 3 GB\nOyun     = ${a} GB\nTarayıcı = ${b} GB`,
          c: String(kul - 8),
          n: `İstenen toplam ${kul} GB; 8 GB’a sığmayan ${kul - 8} GB’dır.`,
          i: "İstenen toplamdan belleği çıkar.",
          t: [[String(kul), "Bu istenen toplam; soru sığmayanı soruyor."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Hızlıdan yavaşa sırayı tamamla.",
        k: "yazmaç > önbellek > ___ > SSD",
        a: [["bellek", "Bellek", "RAM", "ram"]],
        c: "yazmaç > önbellek > bellek > SSD",
        n: "Aşağı indikçe yer büyür, hız düşer.",
        i: "SSD’den hızlı, önbellekten büyük olan katman.",
      },
      (r) => {
        const g = pick(r, [8, 16, 32]);
        return {
          s: "Aynı toplamı iki kanalı da kullanacak biçimde yaz.",
          k: `1 x ${g} GB  yerine  2 x ___ GB`,
          a: [[String(g / 2)]],
          c: `2 x ${g / 2} GB`,
          n: `Toplam yine ${g} GB olur, ama iki kanal birden kullanılır.`,
          i: "Toplam değişmemeli.",
          t: [
            [
              0,
              [String(g)],
              `O zaman toplam ${g * 2} GB olur; soru aynı toplamı istiyor.`,
            ],
          ],
        };
      },
      {
        s: "Elektrik kesilince ne olur? “silinir” ya da “kalır” yaz.",
        k: "RAM : ___\nSSD : ___",
        a: [
          ["silinir", "Silinir"],
          ["kalır", "Kalır"],
        ],
        c: "RAM silinir, SSD kalır",
        n: "RAM uçucudur; SSD veriyi elektrik olmadan da saklar.",
        i: "Kaydetmek neden gerekiyordu?",
      },
    ],
    kaynaklar: [DDR, SAAT],
  }),
);
