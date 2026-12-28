import {
  ACILIS,
  bolum,
  ders,
  dersler,
  GUVENLI,
  int,
  pick,
  tablo,
  YALNIZ,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("d05-acilis", {
    neden:
      "Açılmayan bilgisayarda en değerli bilgi, nereye kadar geldiğidir. Sırayı bilirsen altı parça yerine bir parçaya bakarsın.",
    nerede:
      "Ekran boş kaldığında, “No bootable device” yazısında ve UEFI ayar ekranına girdiğinde.",
    hedefler: [
      "Düğmeden masaüstüne kadar olan adımları sıralamak",
      "Belirtiden, açılışın hangi adımda durduğunu çıkarmak",
      "Arıza ararken tek seferde tek şey değiştirmek",
    ],
    on: ["d04-uyum"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum("Düğmeye bastın: ilk komutu kim verir?", [
        "İşletim sistemi depolamadadır ve henüz bellekte değildir. İşlemci çalışmaya başlayınca ilk komutlarını anakarttaki küçük, kalıcı bir yongadan okur. Oradaki yazılıma UEFI denir; eski bilgisayarlardaki karşılığı BIOS’tur.",
        "UEFI donanımı tanır, sınar ve işletim sistemini başlatacak programı bulur. Sonra denetimi ona bırakır.",
      ]),
      bolum(
        "Altı adım",
        "Her adım bir öncekine dayanır. Sıra bir yerde durursa sonrakiler hiç denenmez.",
        tablo(
          ["Adım", "Ne olur?", "Burada durursa"],
          ["1 Güç", "Gerilimler kararlı olur", "Işık ve fan yok"],
          ["2 İşlemci", "UEFI’nin ilk komutları yürür", "Fan döner, ekran boş"],
          ["3 Bellek", "Bellek tanınır ve sınanır", "Bip ya da DRAM ışığı"],
          [
            "4 Görüntü",
            "Ekran kartı başlatılır",
            "Ekran boş, bilgisayar çalışır",
          ],
          ["5 Disk", "Başlatma programı aranır", "“No bootable device” yazısı"],
          [
            "6 İşletim sistemi",
            "Çekirdek belleğe yüklenir",
            "Logo görünür, masaüstü gelmez",
          ],
        ),
      ),
      bolum("Belirtiyi tersten oku", [
        "Ekranda üreticinin logosunu gördüysen ilk dört adım geçmiştir: güç, işlemci, bellek ve görüntü çalışıyor. Bakılacak yer disk ve işletim sistemidir.",
        "Hiç ışık yoksa sıra birinci adımdadır. Belleği ya da diski değiştirmek burada boşunadır; önce priz, kablo ve güç kaynağının arkasındaki anahtar denetlenir.",
      ]),
    ],
    ayrinti: [
      bolum("Arıza ararken dört kural", [
        "Belirtiyi yaz. En kolay ve en ucuz denemeyle başla. Tek seferde tek şeyi değiştir. Her denemenin sonucunu not al.",
        "Üç parçayı birden değiştirip düzelttiysen hangisinin bozuk olduğunu bilmezsin; sağlam iki parçayı çöpe atabilirsin.",
      ]),
      bolum("Kasayı açmadan önce", [
        "Bilgisayarı kapat, fişi çek, güç düğmesine birkaç saniye bas. Parçaya dokunmadan önce kasanın boyasız metaline dokun; üzerindeki durgun elektrik yongalara zarar verebilir.",
        "Güç kaynağının içini hiçbir zaman açma. Fişi çekiliyken bile içinde tehlikeli yük kalabilir. Garantisi süren bir aygıtta önce yetkili servise sor.",
      ]),
      bolum("Güvenli önyükleme", [
        "UEFI, başlatma programının imzasını denetleyebilir. İmza güvenilen bir yayıncıya ait değilse program çalıştırılmaz. Buna Güvenli Önyükleme (Secure Boot) denir.",
        "Amaç, işletim sisteminden önce araya giren kötü yazılımı durdurmaktır. “Bir şey açılmıyor” diye hemen kapatma; önce uyarının neyi reddettiğini oku.",
      ]),
      bolum("Laboratuvarda dört arıza", [
        "Donanım laboratuvarındaki arıza bölümünde dört hazır durum vardır. Belirtiyi oku, bir deneme seç, sonucuna göre nedeni bul. Bulduğun arızalar profiline kaydedilir.",
        "Yanıtı hemen seçme. Önce açılışın hangi adıma kadar geldiğini söyle; denemeyi o adıma göre seç.",
      ]),
    ],
    terimler: [
      [
        "UEFI",
        "Unified Extensible Firmware Interface",
        "Bilgisayar açılınca ilk çalışan, donanımı hazırlayıp işletim sistemini başlatan yazılım.",
      ],
      [
        "açılış sınaması",
        "power-on self-test",
        "Açılışta donanımın kısa denetimi; kısaca POST.",
      ],
      [
        "önyükleme sırası",
        "boot order",
        "UEFI’nin işletim sistemini hangi aygıtlarda, hangi sırayla arayacağı.",
      ],
      [
        "Güvenli Önyükleme",
        "Secure Boot",
        "Yalnız güvenilen imzalı başlatma programına izin veren UEFI denetimi.",
      ],
      [
        "belirti",
        "symptom",
        "Arızanın dışarıdan görülen sonucu; nedenin kendisi değildir.",
      ],
    ],
    hatalar: [
      [
        "Her açılış sorununda işletim sistemini yeniden kurmak",
        "Disk görünmüyorsa kurulacak yer de yoktur; dosyaların boşuna silinebilir.",
        "Önce UEFI’nin diski görüp görmediğine bak.",
      ],
      [
        "Aynı anda birkaç parçayı değiştirmek",
        "Düzelse bile nedeni öğrenemezsin.",
        "Bir şeyi değiştir, dene, yaz; sonra ötekine geç.",
      ],
      [
        "UEFI’de anlamını bilmediğin ayarı değiştirmek",
        "Yanlış değer bilgisayarı açılmaz duruma getirebilir.",
        "Değiştirmeden önce ekranın fotoğrafını çek; emin değilsen kaydetmeden çık.",
      ],
    ],
    gercek: [
      "Teknik destek “logoyu görüyor musunuz?” diye sorar; tek yanıt, altı adımın dördünü eler.",
      "Bilgisayar taşındıktan sonra açılmıyorsa ilk şüpheli yerinden oynamış bir kablo ya da bellektir; bozulmuş bir işlemci değil.",
    ],
    kavram: [
      {
        s: "Üreticinin logosu görünüyor, sonra “No bootable device” yazıyor. Hangisi kesinlikle çalışıyor?",
        d: "Bellek ve görüntü",
        y: {
          "Diskin içindeki işletim sistemi":
            "İleti, başlatılacak sistemin bulunamadığını söylüyor.",
          "Diskin veri kablosu": "Kablo çıkmış olabilir; şüphelilerden biri.",
          "Önyükleme sırası": "Yanlış aygıt ilk sırada olabilir.",
        },
        n: "Yazıyı görebiliyorsan güç, işlemci, bellek ve görüntü adımları geçmiştir. Sorun beşinci adımdadır.",
        i: "Ekrana yazı gelmesi için hangi adımlar bitmeli?",
      },
      {
        s: "Düğmeye basınca ışık yok, fan yok. İlk denemen ne olur?",
        d: "Priz, kablo ve kaynağın anahtarı",
        y: {
          "Yeni işlemci almak": "En pahalı deneme en son yapılır.",
          "İşletim sistemini yeniden kurmak":
            "Sıra işletim sistemine hiç gelmedi.",
          "Ekranı değiştirmek": "Kasada ışık yokken ekranın suçu olamaz.",
        },
        n: "Sıra birinci adımda durmuş. Hem en kolay hem en ucuz deneme güç yolunu izlemektir.",
        i: "Açılış hangi adımda?",
      },
      {
        s: "Belleği, diski ve kabloyu aynı anda değiştirdin; bilgisayar açıldı. Ne biliyorsun?",
        d: "Üçünden biri nedendi, ama hangisi belli değil",
        y: {
          "Üçü de bozuktu": "Birinin düzelmesi yetmiş olabilir.",
          "Bellek bozuktu": "Bunu ayıran bir deneme yapmadın.",
          "Hiçbiri bozuk değildi":
            "Değişiklikten sonra açıldıysa en az biri ilgilidir.",
        },
        n: "Tek seferde tek değişiklik, sonucu nedene bağlar. Üç değişiklik bu bağı koparır.",
        i: "Düzelmeyi hangi değişikliğe yazabilirsin?",
      },
    ],
    cikti: [
      (r) => {
        const x = pick(r, [
          ["Işık yok, fan yok", 1, "Güç gelmediği için hiçbir şey başlamıyor."],
          [
            "Fanlar dönüyor, DRAM ışığı yanık",
            3,
            "Işık bellek adımını gösteriyor.",
          ],
          [
            "Logo var, No bootable device yazıyor",
            5,
            "Başlatılacak disk bulunamıyor.",
          ],
        ] as [string, number, string][]);
        return {
          s: `Açılış tablodaki kaçıncı adımda durmuş? ${YALNIZ}`,
          k: `Adımlar : 1 güç, 2 işlemci, 3 bellek, 4 görüntü, 5 disk, 6 sistem\nBelirti : ${x[0]}`,
          c: String(x[1]),
          n: `${x[2]} Bu ${x[1]}. adımdır; sonrakiler hiç denenmemiştir.`,
          i: "Hangi adımların bittiğinden emin olabiliyorsun?",
        };
      },
      (r) => {
        const [a, b, c] = [int(r, 4, 9), int(r, 3, 8), int(r, 2, 6)];
        return {
          s: `Düğmeden masaüstüne kaç saniye geçer? ${YALNIZ}`,
          k: `UEFI            = ${a} sn\nSistem yükleme  = ${b} sn\nOturum hazırlığı = ${c} sn`,
          c: String(a + b + c),
          n: `Adımlar art arda yapılır: ${a} + ${b} + ${c} = ${a + b + c} saniye.`,
          i: "Adımlar aynı anda değil, sırayla.",
          t: [
            [
              String(Math.max(a, b, c)),
              "Adımlar aynı anda yürümez; en uzununu almak yetmez.",
            ],
          ],
        };
      },
      (r) => {
        const n = pick(r, [2, 4, 8]);
        return {
          s: `Her denemede yarısını ayırarak ararsan en çok kaç denemede bulursun? ${YALNIZ}`,
          k: `Şüpheli kablo sayısı = ${n}\nBozuk kablo          = 1`,
          c: String(Math.log2(n)),
          n: `Her deneme şüphelileri yarıya indirir; ${n} şüpheli ${Math.log2(n)} denemede bire iner.`,
          i: "Her denemeden sonra kaç şüpheli kaldığını yaz.",
        };
      },
    ],
    bosluk: [
      {
        s: "Açılış sırasını tamamla.",
        k: "güç -> işlemci -> ___ -> görüntü -> ___ -> işletim sistemi",
        a: [
          ["bellek", "Bellek", "RAM", "ram"],
          ["disk", "Disk", "depolama", "Depolama", "SSD", "ssd"],
        ],
        c: "güç -> işlemci -> bellek -> görüntü -> disk -> işletim sistemi",
        n: "Bellek hazır olmadan görüntü başlatılamaz; başlatma programı diskte aranır.",
        i: "İşletim sistemi nerede duruyor?",
        t: [
          [
            0,
            ["disk", "Disk", "depolama"],
            "Disk aranmadan önce bellek ve görüntü hazır olmalı.",
          ],
        ],
      },
      {
        s: "Bilgisayar açılınca ilk çalışan yazılımın kısa adını yaz.",
        k: "Anakarttaki yazılım = ___",
        a: [["UEFI", "uefi", "BIOS", "bios"]],
        c: "UEFI",
        n: "Güncel bilgisayarlarda UEFI, eskilerde BIOS. Günlük dilde ikisine de BIOS dendiği olur.",
        i: "Dört harflidir.",
        t: [
          [0, ["Windows", "windows"], "Windows bu yazılımdan sonra yüklenir."],
        ],
      },
      {
        s: "Arıza aramanın kuralını tamamla. Sayıyı rakamla yazabilirsin.",
        k: "Bir seferde ___ şeyi değiştir, sonucu ___.",
        a: [
          ["1", "bir", "tek"],
          ["yaz", "not al", "kaydet", "not et"],
        ],
        c: "Bir seferde bir şeyi değiştir, sonucu yaz.",
        n: "Böylece her sonucu tek bir nedene bağlayabilir, aynı denemeyi iki kez yapmazsın.",
        i: "Üç değişiklikten sonra ne bilemiyordun?",
      },
    ],
    kaynaklar: [ACILIS, GUVENLI],
  }),
);
