import {
  bolum,
  ders,
  dersler,
  int,
  pick,
  say,
  sparkfun,
  tablo,
  YALNIZ,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("e02-seri-baglanti", {
    neden:
      "Parçaları uç uca dizince akımın ve gerilimin nasıl davrandığını bilirsen, elindeki dirençlerle istediğin değeri kurar ve hangi parçada ne kadar gerilim olduğunu söylersin.",
    nerede:
      "LED’in önündeki dirençte, el fenerinin art arda duran pillerinde ve sigortanın devreye bağlanışında.",
    hedefler: [
      "Seri bağlantıyı tanımak",
      "Toplam direnci ve ortak akımı hesaplamak",
      "Gerilimin parçalar arasında nasıl bölüştüğünü bulmak",
    ],
    on: ["e01-ohm-kanunu"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum("Tek yol, tek akım", [
        "Parçalar uç uca dizilip akımın tek yolu kalıyorsa bu seri bağlantıdır. Birinciden geçen akım ikinciden de geçmek zorundadır; çatal yoktur.",
        "Bu yüzden seri devrede akım her yerde aynıdır. Parçanın pile yakın ya da uzak olması bir şey değiştirmez.",
      ]),
      bolum("Dirençler toplanır", [
        "Akım arka arkaya iki zorlukla karşılaşır. Toplam direnç, dirençlerin toplamıdır: 1 kΩ + 2,2 kΩ = 3,2 kΩ.",
        "9 volt altında akım 9 / 3200 = 0,0028 A, yani yaklaşık 2,8 mA olur.",
      ]),
      bolum(
        "Gerilim bölüşülür",
        "Her direncin üzerindeki gerilim akım × kendi direncidir. Toplamları pilin gerilimini verir. Değerleri değiştir: büyük direnç gerilimin büyük bölümünü alır, ama ikisinin akımı hep aynı kalır.",
        { sahne: "seri" },
      ),
    ],
    ayrinti: [
      bolum(
        "Adım adım bir örnek",
        "12 V pil, 100 Ω ve 200 Ω direnç seri bağlı.",
        tablo(
          ["Adım", "Hesap", "Sonuç"],
          ["Toplam direnç", "100 + 200", "300 Ω"],
          ["Akım (her yerde aynı)", "12 / 300", "0,04 A = 40 mA"],
          ["100 Ω üzerindeki gerilim", "0,04 × 100", "4 V"],
          ["200 Ω üzerindeki gerilim", "0,04 × 200", "8 V"],
          ["Denetim", "4 + 8", "12 V, pilin gerilimi"],
        ),
      ),
      bolum("Seri bağlı piller", [
        "Pilleri artıdan eksiye dizince gerilimleri toplanır: iki 1,5 voltluk pil 3 volt verir. Kumandadaki iki pil böyle durur.",
        "Biri ters takılırsa kendi gerilimini düşürür: 1,5 − 1,5 = 0 volt. Kumanda bu yüzden çalışmaz.",
      ]),
      bolum("Zayıf halka", [
        "Tek yol olduğundan bir parça kopunca hepsi durur. Sigorta bu özelliği kullanır: korunacak devreye seri bağlanır, fazla akımda kendisi erir ve yolu keser.",
        "Aynı özellik LED dizisinde sorundur: biri bozulunca hepsi söner.",
      ]),
    ],
    terimler: [
      [
        "seri bağlantı",
        "series circuit",
        "Parçaların uç uca dizilip akımın tek yoldan geçtiği bağlantı.",
      ],
      [
        "eşdeğer direnç",
        "equivalent resistance",
        "Birkaç direncin yerine geçen tek direnç değeri.",
      ],
      [
        "gerilim düşümü",
        "voltage drop",
        "Akım geçen bir parçanın iki ucu arasındaki gerilim farkı.",
      ],
    ],
    hatalar: [
      [
        "Akımın her dirençte biraz azaldığını düşünmek",
        "Akım harcanmaz; tek yolda giren kadar çıkar. Azalan gerilimdir.",
        "Seri devrede tek bir akım hesapla ve her parçada onu kullan.",
      ],
      [
        "Her dirence pilin tam gerilimini vermek",
        "Gerilim parçalar arasında bölüşülür.",
        "Önce toplam direnci ve akımı, sonra her parçanın gerilimini bul.",
      ],
      [
        "Direnci LED’den önce değil sonra koymanın yanlış olduğunu sanmak",
        "Tek yolda sıra akımı değiştirmez.",
        "Direnci LED’in hangi yanına koyarsan koy aynı akım geçer.",
      ],
    ],
    gercek: [
      "Araba sigortası, koruduğu devreyle seridir: far kısa devre yapınca sigorta erir, kablo yanmaz.",
      "24 voltluk makinede çalışmayan sensör aranırken, seri dizili güvenlik anahtarlarından hangisinin açık kaldığı uçlarındaki gerilimden anlaşılır.",
    ],
    kavram: [
      {
        s: "100 Ω ve 1 kΩ seri bağlı. Hangisinden daha çok akım geçer?",
        d: "İkisinden de aynı akım geçer",
        y: {
          "100 Ω’dan": "Tek yol var; akım kolay parçayı seçemez.",
          "1 kΩ’dan": "Büyük olan gerilim payıdır, akım değil.",
          "Pile yakın olandan": "Seri devrede sıra akımı etkilemez.",
        },
        n: "Seri bağlantıda çatal yoktur; aynı akım bütün parçalardan geçer.",
        i: "Akımın gidebileceği kaç yol var?",
      },
      {
        s: "Aynı iki dirençte gerilimin büyük bölümü hangisinin üzerindedir?",
        d: "1 kΩ’un",
        y: {
          "100 Ω’un": "Gerilim = akım × direnç; küçük dirençte küçük kalır.",
          "İkisinde eşit": "Eşit olması için dirençler eşit olmalıydı.",
          "Hiçbirinde, hepsi pildedir":
            "Pilin gerilimi parçalar arasında bölüşülür.",
        },
        n: "Akım ortak olduğundan gerilim dirençle orantılıdır: 1 kΩ, 100 Ω’un on katı gerilim alır.",
        i: "Akım aynıyken U = I × R neye bağlı?",
      },
      {
        s: "Kumandanın iki pilinden biri ters takıldı. Toplam gerilim kaçtır?",
        d: "Yaklaşık 0 V",
        y: {
          "3 V": "Bu, ikisi de aynı yöne bakınca olur.",
          "1,5 V": "Ters pil etkisiz kalmaz, ötekini götürür.",
          "−3 V": "İkisi birden ters olsaydı böyle olurdu.",
        },
        n: "Ters duran pilin gerilimi çıkarılır: 1,5 − 1,5 = 0.",
        i: "Biri iterken öteki ne yapıyor?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b, c] = [
          pick(r, [100, 220, 330]),
          pick(r, [470, 680]),
          pick(r, [1000, 2200]),
        ];
        return {
          s: `Üç direnç seri. Toplam kaç ohm? ${YALNIZ}`,
          k: `R1 = ${a} Ω\nR2 = ${b} Ω\nR3 = ${c} Ω`,
          c: String(a + b + c),
          n: `Seri dirençler toplanır: ${a} + ${b} + ${c} = ${a + b + c} Ω.`,
          i: "Akım üç zorlukla arka arkaya karşılaşır.",
        };
      },
      (r) => {
        const [a, b] = [pick(r, [100, 200, 300]), pick(r, [400, 500, 600])];
        const ma = pick(r, [10, 20]);
        return {
          s: `Devreden kaç mA geçer? ${YALNIZ}`,
          k: `Pil = ${say(((a + b) * ma) / 1000)} V\nR1 = ${a} Ω\nR2 = ${b} Ω (seri)`,
          c: String(ma),
          n: `Toplam ${a + b} Ω. ${say(((a + b) * ma) / 1000)} / ${a + b} = ${say(ma / 1000)} A = ${ma} mA.`,
          i: "Önce toplam direnci bul.",
        };
      },
      (r) => {
        const x = int(r, 1, 3);
        return {
          s: `R2’nin uçlarında kaç volt var? ${YALNIZ}`,
          k: `Pil = 12 V\nR1 = 100 Ω\nR2 = ${x * 100} Ω (seri)`,
          c: say((12 * x) / (1 + x)),
          n: `Gerilim dirençle orantılı bölüşülür: 12 × ${x * 100} / ${100 + x * 100} = ${say((12 * x) / (1 + x))} V.`,
          i: "R2, toplam direncin kaçta kaçı?",
          t:
            x === 1
              ? []
              : [[say(12 / (1 + x)), "Bu, R1’in üzerindeki gerilimdir."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Seri devre için tamamla: aynı ya da toplanır.",
        k: "Akım her parçada ___.\nDirenç değerleri ___.",
        a: [
          ["aynı", "aynıdır", "ayni"],
          ["toplanır", "toplanir"],
        ],
        c: "aynı, toplanır",
        n: "Tek yol olduğu için akım ortaktır; zorluklar toplanır.",
        i: "Ortak olan ile biriken şeyi ayır.",
        t: [
          [
            0,
            ["toplanır", "toplanir"],
            "Akım toplanmaz; tek yolda hep aynıdır.",
          ],
        ],
      },
      (r) => {
        const n = int(r, 2, 6);
        return {
          s: "Pillerin toplam gerilimini yaz.",
          k: `${n} adet 1,5 V pil, artıdan eksiye dizili: ___ V`,
          a: [[say(n * 1.5), String(n * 1.5)]],
          c: `${say(n * 1.5)} V`,
          n: `Seri pillerin gerilimi toplanır: ${n} × 1,5 = ${say(n * 1.5)} V.`,
          i: "Aynı yöne bakan piller birbirine yardım eder.",
        };
      },
      {
        s: "300 Ω istiyorsun, elinde 100 Ω’luk dirençler var.",
        k: "Seri bağlanacak 100 Ω sayısı: ___",
        a: [["3", "üç"]],
        c: "3",
        n: "Seri dirençler toplandığından 3 × 100 = 300 Ω olur.",
        i: "Toplamı 300 yapan sayı.",
      },
    ],
    kaynaklar: [
      sparkfun("series-and-parallel-circuits", "Series and Parallel Circuits"),
    ],
  }),
  ders("e02-paralel-baglanti", {
    neden:
      "Evdeki her lamba ötekilerden bağımsız yanar; çünkü paralel bağlıdır. Birden çok LED’i ya da motoru birlikte çalıştırırken kaynağa ne kadar yük bindiğini bu bağlantı belirler.",
    nerede:
      "Priz hatlarında, breadboard’un artı ve eksi sıralarında, karta bağlanan sensörlerin beslemesinde.",
    hedefler: [
      "Paralel bağlantıyı seri bağlantıdan ayırmak",
      "Toplam akımı kolların akımından bulmak",
      "İki paralel direncin eşdeğerini hesaplamak",
    ],
    on: ["e02-seri-baglanti"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum("Aynı iki noktaya bağlanan parçalar", [
        "İki parçanın birer ucu aynı noktada, öteki uçları da başka bir ortak noktadaysa paralel bağlıdırlar. Akımın önünde birden çok kol vardır.",
        "Uçları ortak olduğundan üzerlerindeki gerilim aynıdır. Her kolun akımı ise kendi direncine göre belirlenir.",
      ]),
      bolum(
        "Kollar birbirinden bağımsızdır",
        "Bir anahtarı aç, öteki LED yanmayı sürdürür. İkisi de yanarken pilden çekilen akım iki kolun toplamıdır.",
        { sahne: "paralel" },
      ),
      bolum(
        "Seri ile yan yana",
        "İki bağlantının farkını tek tabloda gör.",
        tablo(
          ["", "Seri", "Paralel"],
          ["Akım", "Her parçada aynı", "Kollarda ayrı, kaynakta toplanır"],
          ["Gerilim", "Bölüşülür", "Her kolda aynı"],
          ["Bir parça koparsa", "Hepsi durur", "Yalnız o kol durur"],
          ["Toplam direnç", "Büyür", "En küçük koldan da küçük olur"],
        ),
      ),
    ],
    ayrinti: [
      bolum("Toplam direnç neden küçülür?", [
        "Kasada ikinci bir kasiyer oturunca kuyruk hızlanır; kasiyerlerin ikisi de yavaş olsa bile. Paralel kol da akıma yeni bir yol açar, toplam zorluk azalır.",
        "Eşit iki direnç paralel bağlanınca eşdeğer direnç yarıya iner: 1 kΩ ile 1 kΩ, 500 Ω eder.",
      ]),
      bolum("İki farklı direnç", [
        "İki direnç için kural: çarpımları / toplamları. 300 Ω ile 600 Ω: 300 × 600 / 900 = 200 Ω.",
        "Sonuç hep iki dirençten de küçük olmalıdır. Büyük çıktıysa toplama ya da bölmede yanlışlık vardır.",
      ]),
      bolum("Breadboard’da paralel bağlantı", [
        "Breadboard, parçaları lehimlemeden denemeye yarayan delikli karttır. Kenardaki uzun artı ve eksi sıralarında bütün delikler birbirine bağlıdır; beslemeyi oradan dağıtırsın ve parçalar kendiliğinden paralel olur.",
        "Ortadaki kısa sıralarda beşer delik birbirine bağlıdır. Bir direncin iki bacağını aynı beşli sıraya takarsan uçları birleşir ve akım parçayı atlar; sık yapılan bir hatadır.",
      ]),
    ],
    terimler: [
      [
        "paralel bağlantı",
        "parallel circuit",
        "Parçaların aynı iki nokta arasına bağlandığı, akımın kollara ayrıldığı bağlantı.",
      ],
      ["kol", "branch", "Paralel devrede akımın geçebileceği yollardan biri."],
      [
        "breadboard",
        "breadboard",
        "Parçaların lehimsiz takıldığı, delikleri sıra sıra birbirine bağlı deneme kartı.",
      ],
    ],
    hatalar: [
      [
        "Paralel dirençleri toplamak",
        "Toplama seri bağlantı içindir; paralelde yeni yol açıldığından direnç azalır.",
        "Eşitse yarısını al, değilse çarpım / toplam uygula.",
      ],
      [
        "Tek dirençle iki LED’i paralel bağlamak",
        "LED’ler tıpatıp aynı değildir; akımın çoğunu biri alır ve erken bozulur.",
        "Her LED koluna kendi direncini koy.",
      ],
      [
        "Direncin iki bacağını breadboard’da aynı beşli sıraya takmak",
        "O beş delik zaten birbirine bağlıdır; direnç devreden çıkar.",
        "Bacakları farklı sıralara tak.",
      ],
    ],
    gercek: [
      "Uzatma kablosundaki üç cihaz paraleldir; akımları toplandığı için ısıtıcıyla ütüyü aynı uzatmaya takmak kabloyu eritebilir.",
      "Sunucularda iki güç kaynağı paralel çalışır: biri bozulunca öteki yükü tek başına taşır.",
    ],
    kavram: [
      {
        s: "Paralel iki koldan biri koptu. Öteki kola ne olur?",
        d: "Aynı akımla çalışmayı sürdürür",
        y: {
          "O da durur": "Bu seri bağlantıda olur.",
          "Akımı iki katına çıkar":
            "Üzerindeki gerilim değişmediği için akımı da değişmez.",
          "Akımı yarıya iner":
            "Kopan kolun akımı paylaşılmıyordu; her kol kendi akımını çeker.",
        },
        n: "Her kolun gerilimi kaynağınkine eşittir; bir kolun kopması ötekinin gerilimini ve akımını değiştirmez.",
        i: "Sağlam kolun uçları hâlâ nereye bağlı?",
      },
      {
        s: "Aynı kaynağa üçüncü bir kol eklendi. Kaynaktan çekilen toplam akım ne olur?",
        d: "Artar",
        y: {
          Azalır: "Yeni kol akıma ek yol açar.",
          "Aynı kalır": "Her kol kendi akımını çeker, kaynakta toplanır.",
          Sıfırlanır: "Kollar birbirini götürmez.",
        },
        n: "Toplam akım kolların toplamıdır; yeni kol toplamı büyütür. Kaynağın sınırı bu yüzden önemlidir.",
        i: "Uzatma kablosuna yeni cihaz takınca ne oluyor?",
      },
      {
        s: "200 Ω ile 1 kΩ paralel. Eşdeğer direnç için hangisi olabilir?",
        d: "Yaklaşık 167 Ω",
        y: {
          "1200 Ω": "Bu toplamdır, seri bağlantıda olur.",
          "600 Ω": "Ortalamaları; paralelde sonuç en küçükten de küçüktür.",
          "1000 Ω": "Akımın kolay yolu da var; sonuç 200’ün altında olmalı.",
        },
        n: "200 × 1000 / 1200 ≈ 167. Paralel eşdeğer her zaman en küçük dirençten küçüktür.",
        i: "En küçük dirençten küçük olan seçeneği ara.",
      },
    ],
    cikti: [
      (r) => {
        const R = pick(r, [100, 220, 470, 1000, 2200]);
        return {
          s: `İki eşit direnç paralel. Eşdeğeri kaç ohm? ${YALNIZ}`,
          k: `R1 = ${R} Ω\nR2 = ${R} Ω`,
          c: String(R / 2),
          n: `Eşit iki paralel direnç yarıya iner: ${R} / 2 = ${R / 2} Ω.`,
          i: "Akıma iki eşit yol var.",
          t: [[String(R * 2), "Topladın; bu seri bağlantının sonucu."]],
        };
      },
      (r) => {
        const [a, b, c] = pick(r, [
          [300, 600, 200],
          [200, 300, 120],
          [100, 400, 80],
          [600, 1200, 400],
        ] as [number, number, number][]);
        return {
          s: `Paralel eşdeğeri kaç ohm? ${YALNIZ}`,
          k: `R1 = ${a} Ω\nR2 = ${b} Ω`,
          c: String(c),
          n: `Çarpım / toplam: ${a} × ${b} / ${a + b} = ${c} Ω.`,
          i: "Sonuç ikisinden de küçük olmalı.",
          t: [[String(a + b), "Bu toplamdır; paralelde direnç azalır."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 5, 15), int(r, 16, 30)];
        return {
          s: `Paralel iki koldan bu akımlar geçiyor. Pilden kaç mA çekilir? ${YALNIZ}`,
          k: `1. kol: ${a} mA\n2. kol: ${b} mA`,
          c: String(a + b),
          n: `Kolların akımı kaynakta toplanır: ${a} + ${b} = ${a + b} mA.`,
          i: "İki kol da pilden besleniyor.",
        };
      },
    ],
    bosluk: [
      {
        s: "Bağlantının adını yaz: seri ya da paralel.",
        k: "Gerilim her kolda aynı: ___\nAkım her parçada aynı: ___",
        a: [["paralel"], ["seri"]],
        c: "paralel, seri",
        n: "Uçları ortak olanların gerilimi, tek yolda olanların akımı aynıdır.",
        i: "Ortak uç mu var, tek yol mu?",
        t: [[0, ["seri"], "Seri bağlantıda gerilim bölüşülür."]],
      },
      {
        s: "Kuralı tamamla (*, +).",
        k: "İki paralel direnç = (R1 ___ R2) / (R1 ___ R2)",
        a: [["*", "×", "x"], ["+"]],
        c: "(R1 × R2) / (R1 + R2)",
        n: "Üstte çarpım, altta toplam vardır.",
        i: "Eşit iki dirençle dene; sonuç yarısı çıkmalı.",
        t: [[0, ["+"], "Üstte de toplam olursa sonuç hep 1 çıkar."]],
      },
      (r) => {
        const n = int(r, 3, 8);
        return {
          s: "USB girişi en çok 500 mA verebiliyor.",
          k: `${n} LED, her biri 20 mA, paralel.\nToplam: ___ mA`,
          a: [[String(n * 20)]],
          c: `${n * 20} mA`,
          n: `${n} × 20 = ${n * 20} mA; 500 mA sınırının altındadır.`,
          i: "Kolların akımı toplanır.",
        };
      },
    ],
    kaynaklar: [
      sparkfun("series-and-parallel-circuits", "Series and Parallel Circuits"),
      sparkfun("how-to-use-a-breadboard", "How to Use a Breadboard"),
    ],
  }),
  ders("e02-gerilim-bolucu", {
    neden:
      "Kart yalnız gerilim okur. Işık ya da dönme açısı gibi bir değişimi karta anlatmanın en kolay yolu, onu iki dirençle gerilime çevirmektir.",
    nerede:
      "Potansiyometrede, ışık sensöründe, joystick’te ve 5 voltluk sinyali 3,3 volta indirirken.",
    hedefler: [
      "İki dirençle istenen gerilimi üretmek",
      "Potansiyometrenin orta ucundaki gerilimi yorumlamak",
      "Bölücünün neden güç kaynağı gibi kullanılmayacağını açıklamak",
    ],
    on: ["e02-seri-baglanti", "e02-paralel-baglanti"],
    sure: 20,
    zorluk: 3,
    giris: [
      bolum("Ortadan alınan gerilim", [
        "İki direnci seri bağla ve ikisinin birleştiği noktaya bir kablo tak. O noktanın gerilimi, girişin bir bölümüdür. Bu düzene gerilim bölücü denir.",
        "Kural, seri devreden gelir: çıkış = giriş × R2 / (R1 + R2). R2, çıkış ile toprak arasındaki dirençtir.",
      ]),
      bolum(
        "Potansiyometre hazır bir bölücüdür",
        "İçinde yarım daire biçiminde bir direnç ve üstünde kayan bir uç vardır. Düğmeyi çevirince orta uç, direnci iki parçaya ayırır. Aşağıda konumu değiştir: orta uca bağlı direncin gerilimi birlikte değişir.",
        { sahne: "gerilim-bolucu" },
      ),
      bolum(
        "Örnek hesap",
        "5 voltluk giriş, R1 = 1 kΩ.",
        tablo(
          ["R2", "Hesap", "Çıkış"],
          ["1 kΩ", "5 × 1000 / 2000", "2,5 V"],
          ["4 kΩ", "5 × 4000 / 5000", "4 V"],
          ["250 Ω", "5 × 250 / 1250", "1 V"],
        ),
      ),
    ],
    ayrinti: [
      bolum("5 volttan 3,3 volta", [
        "3,3 voltla çalışan bir sensörün giriş bacağına 5 volt vermek onu bozabilir. R1 = 1 kΩ, R2 = 2 kΩ ile 5 × 2 / 3 = 3,33 V elde edilir.",
        "Bu yöntem yavaş sinyaller için yeterlidir. Hızlı iletişim hatlarında seviye çevirici denilen parçalar kullanılır.",
      ]),
      bolum("Bölücü bir güç kaynağı değildir", [
        "Çıkışa akım çeken bir parça bağlarsan o parça R2’ye paralel olur, alttaki direnç küçülür ve gerilim düşer.",
        "Kartın analog girişi neredeyse hiç akım çekmez, bu yüzden okuma için uygundur. Motoru ya da LED’i bölücüden besleme.",
      ]),
      bolum("Sensör bir direnç gibi davranınca", [
        "Işık sensörünün direnci karanlıkta büyük, aydınlıkta küçüktür. Onu sabit bir dirençle seri bağlarsan ışık değişimi gerilim değişimine dönüşür.",
        "Sensörü üste mi alta mı koyduğun yönü belirler: üstteyse ışık artınca çıkış artar, alttaysa azalır.",
      ]),
    ],
    terimler: [
      [
        "gerilim bölücü",
        "voltage divider",
        "Seri iki direncin ortasından girişin bir bölümünü alan düzen.",
      ],
      [
        "potansiyometre",
        "potentiometer",
        "Kayan orta ucu olan, elle ayarlanan direnç.",
      ],
      [
        "yükleme etkisi",
        "loading effect",
        "Çıkışa bağlanan parçanın akım çekip gerilimi düşürmesi.",
      ],
    ],
    hatalar: [
      [
        "Formülde R1 ile R2’yi yer değiştirmek",
        "Çıkış, toprağa yakın direncin üzerindeki gerilimdir; ters yazınca kalanı bulursun.",
        "Üste, çıkış ile GND arasındaki direnci yaz.",
      ],
      [
        "Potansiyometrenin yalnız iki ucunu bağlamak",
        "Orta uç bölücü değil, yalnız ayarlı direnç olur ve okunan değer beklediğin gibi değişmez.",
        "Kenar uçları 5 V ve GND’ye, orta ucu girişe bağla.",
      ],
      [
        "Motoru gerilim bölücüyle beslemek",
        "Motor akım çekince bölücünün çıkışı çöker, dirençler de ısınır.",
        "Uygun gerilimli kaynak ya da regülatör kullan.",
      ],
    ],
    gercek: [
      "Oyun kolunun her çubuğunda iki potansiyometre vardır; orta uçlarının gerilimi çubuğun yatay ve dikey konumunu verir.",
      "Elektrikli bisikletin göstergesi, 36 voltluk pili bölücüyle 5 voltun altına indirip doluluk oranını hesaplar.",
    ],
    kavram: [
      {
        s: "Bölücüdeki iki direnç eşit. Çıkış, girişin ne kadarıdır?",
        d: "Yarısı",
        y: {
          Tamamı: "Tamamı olması için R1 sıfır olmalıydı.",
          "Dörtte biri": "Bunun için R1, R2’nin üç katı olmalıydı.",
          "İki katı": "Bölücü gerilimi artıramaz.",
        },
        n: "R2 / (R1 + R2) eşit dirençlerde 1/2 eder.",
        i: "Seri iki eşit direnç gerilimi nasıl bölüşür?",
      },
      {
        s: "Bölücünün çıkışına LED bağlayınca gerilim düştü. Neden?",
        d: "LED akım çekti; alttaki direnç küçülmüş gibi oldu",
        y: {
          "Pil bitti": "Pil aynı kalsa da bu olur.",
          "LED gerilim üretti": "LED gerilim üretmez, harcar.",
          "Dirençler yer değiştirdi": "Bağlantı değişmedi, yük eklendi.",
        },
        n: "Bağlanan parça R2’ye paraleldir; eşdeğer direnç azalınca çıkışın payı da azalır.",
        i: "Paralel bağlanınca direnç ne olur?",
      },
      {
        s: "Işık sensörü (LDR) üstte, 10 kΩ altta. Ortam aydınlanınca çıkış ne olur?",
        d: "Artar",
        y: {
          Azalır: "Bu, sensör alttayken olur.",
          Değişmez: "Sensörün direnci değişince oran da değişir.",
          "Önce artar, sonra sıfırlanır":
            "Işık arttıkça çıkış 5 volta yaklaşır.",
        },
        n: "Aydınlıkta üstteki direnç küçülür; toplam içindeki alt direncin payı ve çıkış büyür.",
        i: "Üstteki direnç küçülürse alttakinin payı nasıl değişir?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b, v] = pick(r, [
          [1, 1, 5],
          [1, 4, 5],
          [2, 1, 9],
          [1, 2, 9],
          [3, 1, 12],
          [1, 3, 12],
        ] as [number, number, number][]);
        const c = (v * b) / (a + b);
        return {
          s: `Çıkış kaç volttur? R2, çıkış ile GND arasında. ${YALNIZ}`,
          k: `Giriş = ${v} V\nR1 = ${a} kΩ\nR2 = ${b} kΩ`,
          c: say(c),
          n: `${v} × ${b} / (${a} + ${b}) = ${say(c)} V.`,
          i: "R2 toplamın kaçta kaçı?",
          t:
            a === b
              ? []
              : [[say(v - c), "Bu, R1’in üzerinde kalan gerilimdir."]],
        };
      },
      (r) => {
        const y = pick(r, [10, 20, 40, 60, 80]);
        return {
          s: `Potansiyometrenin uçları GND ve 5 V’a bağlı. Orta uçta kaç volt var? ${YALNIZ}`,
          k: `Düğme, GND ucundan yüzde ${y} uzakta`,
          c: say((5 * y) / 100),
          n: `Çıkış yolun yüzdesiyle orantılıdır: 5 × ${y} / 100 = ${say((5 * y) / 100)} V.`,
          i: "Yüzde 50’de 2,5 V olurdu.",
        };
      },
      {
        s: "Çıkış 2 V olsun istiyorsun. R2 kaç kΩ olmalı? Yalnız sayıyı yaz.",
        k: "Giriş = 6 V\nR1 = 2 kΩ",
        c: "1",
        n: "R1’in üzerinde 4 V, R2’nin üzerinde 2 V kalmalı. Gerilimler 2’ye 1 ise dirençler de 2’ye 1’dir: 1 kΩ.",
        i: "R1’e kaç volt kalıyor?",
        t: [["4", "Oranı ters kurdun; küçük gerilim küçük dirençte olur."]],
      },
    ],
    bosluk: [
      {
        s: "Bölücü kuralını tamamla.",
        k: "Çıkış = Giriş * ___ / (R1 + R2)",
        a: [["R2", "r2"]],
        c: "Çıkış = Giriş × R2 / (R1 + R2)",
        n: "Çıkış, GND’ye bağlı direncin (R2) üzerindeki gerilimdir.",
        i: "Çıkış hangi direncin uçları arasında?",
        t: [
          [
            0,
            ["R1", "r1"],
            "R1 üstteki dirençtir; o zaman kalan gerilimi bulursun.",
          ],
        ],
      },
      {
        s: "Potansiyometreyi bağla: 5V, GND, A0.",
        k: "Birinci kenar uç: ___\nOrta uç: ___\nİkinci kenar uç: 5V",
        a: [
          ["GND", "gnd"],
          ["A0", "a0"],
        ],
        c: "GND, A0, 5V",
        n: "Kenarlar beslemeye, orta uç kartın analog girişine gider.",
        i: "Değişen gerilim hangi uçtadır?",
        t: [
          [
            1,
            ["GND", "gnd"],
            "Orta ucu GND’ye bağlarsan düğmenin bir ucunda kısa devre olur.",
          ],
        ],
      },
      {
        s: "5 V’u yaklaşık 3,3 V’a indir.",
        k: "R1 = 1 kΩ\nR2 = ___ kΩ",
        a: [["2"]],
        c: "3,33 V",
        n: "5 × 2 / (1 + 2) = 3,33 V.",
        i: "3,3 V, 5 V’un yaklaşık üçte ikisidir.",
        t: [[0, ["1"], "Eşit dirençler 2,5 V verir."]],
      },
    ],
    kaynaklar: [sparkfun("voltage-dividers", "Voltage Dividers")],
  }),
);
